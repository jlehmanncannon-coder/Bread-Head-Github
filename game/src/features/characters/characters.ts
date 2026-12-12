/**
 * The characters service: implements CharactersApi and runs the figure systems.
 *
 *   fixed step, before character_movement ('characters_wounds'):
 *     lab brains -> wound filter on motorInput (limp, stun, stagger, downed crawl) -> simulation LOD
 *     (capsule near the player, terrain-only mover far away) -> damage rules timers (bleed, downed) ->
 *     player pools (regen, Knocked Flat) -> loose hats and guns -> tidy bodies away
 *   frame, after the avatar system ('characters'):
 *     reactions on top of the Animator pose -> bone matrices -> crowd renderer, wardrobe batch, particles
 */
import * as THREE from 'three';
import { Rng } from '@rules/core';
import type { EventBus as RulesBus, Effect, EffectSink } from '@rules/core';
import { BoxRigHitTester } from '@rules/ballistics/geometry';
import type { FigureRig } from '@rules/ballistics/geometry';
import type { WorldHit } from '@rules/ballistics';
import { createPlayerSink } from '@rules/player';
import { npcDamageScale, type DamageProfile } from '@rules/damage';
import difficultyJson from '../../../../data/ai/difficulty.json';
import { motorPostMove, motorStep, targetSpeed, DEFAULT_MOTOR, type MotorInput } from '../../sim/characterMotor';
import type { Entity, System } from '../../sim/entities';
import type { Vec3 } from '../../sim/math';
import { CharacterRig, DEFAULT_PALETTE } from '../../render/characterRig';
import type { Game } from '../../game/game';
import type { CharactersApi, DamageEvent, FigureHit, FigureStatus, FigureWounds, HitZone, LooseHat, SpawnFigureOptions } from './api';
import { brainHelpers } from './labShot';
import { makeBrain, runBrain, type Brain, type BrainCtx } from './brains';
import { CrowdRenderer, type CrowdItem } from './crowd/crowdRenderer';
import { GROUP, SLOT } from './crowd/rigParts';
import { DamageModel, defaultProfile, hatChaseChance, resolveProfile } from './damageModel';
import { LONG_JOHNS, makeLooks, roleForFaction, type Looks } from './dressing';
import { addBody, addLocomotion, boneWorld, contractZone, createFigureState, ensureZones, removeBody, rigPalette, tagBody, updateMats, type FigureState, type Loose } from './figure';
import { FigureGrid } from './grid';
import { kick, makeLoose, segmentVsLoose, stepLoose } from './loose';
import { Particles } from './particles';
import { KNOCKED_FLAT_LINES, PlayerHealth } from './playerHealth';
import { placeSettled, poseAlive, poseDead, reactToHit, startDeath, type ReactCtx } from './reactions';
import { applyOutfit, dressRig, hatBoxOf, pickOutfit, WardrobeBatch, type PieceUse } from './wardrobe';
import { B, pointSegmentDist2, segmentNearSphere } from './zones';

/** Simulation LOD: capsule within this distance of the player (hysteresis to the second number). */
const BODY_NEAR_M = 55, BODY_FAR_M = 65;
const MAX_BODIES_LYING = 24;
/** PLACEHOLDER (no rules number yet): HP fraction a revived downed figure gets back up with. */
const REVIVE_HP_FRACTION = 0.25;
const KNOCKED_FLAT_SLUMP_S = 1.5, KNOCKED_FLAT_CARD_S = 2.6;

interface Rec { e: Entity; f: FigureState; item: CrowdItem }

type Presets = Parameters<typeof npcDamageScale>[0];

export class Characters implements CharactersApi {
  readonly playerId: number;
  readonly recs = new Map<number, Rec>();
  readonly grid = new FigureGrid();
  readonly crowd = new CrowdRenderer();
  readonly wardrobe = new WardrobeBatch();
  readonly particles = new Particles();
  readonly brains = new Map<number, Brain>();
  readonly dm: DamageModel;
  readonly health: PlayerHealth;
  private tester = new BoxRigHitTester();
  private hitBuf: WorldHit[] = [];
  private rigTmp: FigureRig = { targetId: 0, kind: 'human', boxes: [], prevBoxes: null };
  frame = 0;
  time = 0;
  private rng = new Rng(0xf16);
  private alarms: BrainCtx['alarms'] = [];
  private hits: { angle: number; age: number; strength: number; dir: Vec3 }[] = [];
  private loose: Loose[] = [];
  private card: HTMLDivElement | null = null;
  private stepCount = 0;
  private readonly presets: Presets;
  private readonly sink: EffectSink;
  private drawn = new Set<number>();
  /** Last frame's CPU cost of the frame system, ms (for the lab's table). */
  frameMs = 0;
  fixedMs = 0;
  /** Exposed for the lab and the README: what the rules say a revived figure keeps is a placeholder. */
  readonly reviveFraction = REVIVE_HP_FRACTION;

  constructor(readonly game: Game) {
    const rulesBus: RulesBus | null = game.api.rules?.bus ?? null;
    const rulesRng = game.api.rules?.rng;
    this.dm = new DamageModel(rulesRng ? rulesRng.fork('damage') : new Rng(1893), rulesBus);
    this.health = new PlayerHealth(rulesBus);
    this.presets = (difficultyJson as { presets: Presets }).presets;
    // Player HP loss leaves the damage rules as a `health` Effect (systems owns the pool). The pool's sink
    // is registered on the shared rules bridge, or used directly when there is no rules feature.
    const playerSink = createPlayerSink(this.health.state, this.health.cfg, rulesBus ?? undefined);
    if (game.api.rules) { game.api.rules.addSink(playerSink); this.sink = { apply: (e: Effect) => game.api.rules!.apply(e) }; }
    else this.sink = playerSink;
    for (let i = 0; i < 16; i++) this.hitBuf.push({ distance: 0, px: 0, py: 0, pz: 0, nx: 0, ny: 0, nz: 0, material: 'flesh', thicknessM: 0, colliderId: -1, targetId: -1, zone: null, blockHp: -1 });
    game.scene.add(this.crowd.group, this.wardrobe.mesh, this.particles.mesh);
    this.playerId = this.adoptPlayer();
    game.events.on('origin:rebased', () => { for (const r of this.recs.values()) if (r.f.react.death) { placeSettled(r.f, game.origin); r.f.still = false; } });
    game.events.on('weapon:equipped', ({ entityId, weaponId }) => {
      const r = this.recs.get(entityId);
      if (!r) return;
      r.f.gunplayArmed = weaponId !== null;
      if (weaponId !== null) { r.f.holding = null; this.attach(r); r.f.dmg.holdsWeapon = true; }
    });
    game.events.on('weapon:fired', ({ pos, shooterId }) => {
      const p = this.recs.get(shooterId)?.e.transform.pos ?? pos;
      this.alarms.push({ x: pos.x, z: pos.z, from: { x: p.x, z: p.z } });
    });
  }

  // ------------------------------------------------------------------------------------ spawning

  private adoptPlayer(): number {
    const g = this.game, e = g.player;
    const looks = makeLooks('gang', 1893);
    const uses = applyOutfit(looks, pickOutfit('player', 1) ?? '', 1);
    const old = e.components.avatar!;
    g.scene.remove(old.root);
    old.dispose();
    const rig = new CharacterRig({ ...DEFAULT_PALETTE, ...rigPalette(looks), sleeves: looks.colors.sleeves, mouth: '#6e3226' }, { separateHat: true, bare: uses.length > 0, brows: !!(looks.mask & (1 << GROUP.brows)) });
    rig.root.rotation.order = 'YXZ';
    g.scene.add(rig.root);
    e.components.avatar = rig;
    if (uses.length) dressRig(rig, uses);
    const dmg = this.dm.create(e.id, resolveProfile('player', true, true), this.health.health);
    dmg.maxHp = this.health.cap;
    const f = createFigureState(e.id, { name: 'Cash Calloway', faction: 'player', role: 'player', profile: 'player', isPlayer: true, dmg, looks, rig, crowd: false, holding: null, tags: ['player'], seed: 1 });
    f.inScene = true;
    f.hatBox = hatBoxOf(uses);
    f.sim = 'body';
    e.components.figure = f;
    tagBody(g, e, f);
    const rec = this.makeRec(e, f);
    this.recs.set(e.id, rec);
    return e.id;
  }

  private makeRec(e: Entity, f: FigureState): Rec {
    return { e, f, item: { mats: f.mats, palette: f.palette, mask: f.mask, flash: 0, cx: 0, cy: 0, cz: 0 } };
  }

  spawn(o: SpawnFigureOptions): number {
    const g = this.game;
    const faction = o.faction ?? 'civilian';
    const role = o.role ?? roleForFaction(faction);
    const seed = o.seed ?? this.rng.int(1, 1e9);
    const y = o.at.y ?? g.terrain.height(o.at.x, o.at.z) + 0.05;
    const feet = { x: o.at.x, y, z: o.at.z };
    const e = g.world.create(o.name ?? `figure_${role}`, feet, ['character', 'npc', ...(o.tags ?? [])]);
    const looks = makeLooks(role, seed);
    const outfit = o.outfit ?? (o.outfit === undefined ? pickOutfit(role, seed) : null);
    const uses: PieceUse[] = outfit ? applyOutfit(looks, outfit, seed) : [];
    const detailed = !!o.detailed;
    const rig = detailed
      ? new CharacterRig({ ...rigPalette(looks), sleeves: looks.colors.sleeves, mouth: '#6e3226' }, { separateHat: true, bare: uses.length > 0, brows: !!(looks.mask & (1 << GROUP.brows)) })
      : new CharacterRig(DEFAULT_PALETTE, { meshes: false });
    rig.root.rotation.order = 'YXZ';
    rig.root.scale.setScalar(looks.height);
    // wider figures get their shoulders and hips set out so arms and legs do not sink into the body
    const spread = (looks.girth - 1) * 0.24;
    rig.bones.armL.position.x -= spread; rig.bones.armR.position.x += spread;
    rig.bones.legL.position.x -= spread * 0.35; rig.bones.legR.position.x += spread * 0.35;
    const yaw = o.yaw ?? 0;
    addLocomotion(g, e, yaw, rig);
    const hasHat = uses.length ? uses.some((u) => u.slot === 'hat') : !!(looks.mask & (1 << GROUP.hat));
    const holding = o.holding ?? null;
    const profileId = o.profile ?? defaultProfile(faction);
    const prof: DamageProfile = resolveProfile(profileId, hasHat, holding !== null);
    const dmg = this.dm.create(e.id, prof, o.health);
    if (o.health !== undefined) dmg.maxHp = Math.max(dmg.maxHp, o.health);
    const f = createFigureState(e.id, { name: o.name ?? role, faction, role, profile: profileId, isPlayer: false, dmg, looks, rig, crowd: !detailed, holding, tags: o.tags ?? [], seed });
    f.hatBox = hatBoxOf(uses);
    if (!hasHat) f.mask &= ~(1 << GROUP.hat);
    e.components.figure = f;
    if (detailed) { if (uses.length) dressRig(rig, uses); this.attach({ e, f } as Rec); }
    else if (uses.length) this.wardrobe.dress(e.id, uses);
    const dist = this.distToPlayer(feet);
    if (dist < BODY_NEAR_M && g.physics.hasTileAt(feet.x, feet.z)) addBody(g, e, f);
    else f.sim = 'light';
    rig.root.position.set(feet.x - g.origin.x, feet.y, feet.z - g.origin.z);
    rig.root.rotation.set(0, yaw, 0);
    updateMats(f, g.origin, this.frame);
    const rec = this.makeRec(e, f);
    this.recs.set(e.id, rec);
    this.grid.insert(e.id, feet.x, feet.z);
    g.events.emit('figure:spawned', { entityId: e.id, faction });
    return e.id;
  }

  /** Put a rig's root in the scene (detailed rigs, or gunplay hung a weapon on its sockets). */
  private attach(r: Pick<Rec, 'f'>): void {
    if (r.f.inScene) return;
    this.game.scene.add(r.f.rig.root);
    r.f.inScene = true;
  }

  despawn(id: number): void {
    const r = this.recs.get(id);
    if (!r || r.f.isPlayer) return;
    const g = this.game;
    removeBody(g, r.e, r.f);
    if (r.f.inScene) g.scene.remove(r.f.rig.root);
    r.f.rig.dispose();
    this.wardrobe.undress(id);
    for (const l of [r.f.hat, r.f.dropped]) if (l) this.dropLoose(l);
    this.recs.delete(id);
    this.brains.delete(id);
    g.world.destroy(id);
    g.events.emit('figure:despawned', { entityId: id });
  }

  private distToPlayer(p: Vec3): number {
    const q = this.game.player.transform.pos;
    return Math.hypot(p.x - q.x, p.z - q.z);
  }

  // ------------------------------------------------------------------------------------ queries

  private ensure(r: Rec): void {
    if (r.f.matsFrame !== this.frame) updateMats(r.f, this.game.origin, this.frame);
    ensureZones(r.f, this.game.origin, this.frame);
  }

  sweepAll(a: Vec3, b: Vec3, exclude?: number, max = 8): FigureHit[] {
    const out: FigureHit[] = [];
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
    const len = Math.hypot(dx, dy, dz);
    if (len < 1e-9) return out;
    const ux = dx / len, uy = dy / len, uz = dz / len;
    this.grid.segment(a.x, a.z, b.x, b.z, 0.5, (id) => {
      if (id === exclude) return;
      const r = this.recs.get(id);
      if (!r) return;
      this.ensure(r);
      const s = r.f.sphere;
      if (!segmentNearSphere(s, 0.35, a.x, a.y, a.z, b.x, b.y, b.z)) return;
      const rig = this.rigTmp;
      rig.targetId = id; rig.boxes = r.f.live; rig.prevBoxes = r.f.hasPrev ? r.f.prevLive : null;
      const n = this.tester.sweepRig(rig, a.x, a.y, a.z, ux, uy, uz, len, this.hitBuf, 0);
      for (let i = 0; i < n; i++) {
        const h = this.hitBuf[i]!;
        out.push({ entityId: id, zone: contractZone(h.zone), t: h.distance / len, point: { x: h.px, y: h.py, z: h.pz }, normal: { x: h.nx, y: h.ny, z: h.nz } });
      }
    });
    // hats lying loose (they can be shot again)
    for (const l of this.loose) {
      if (l.kind !== 'hat' || l.ownerId === exclude) continue;
      const t = segmentVsLoose(l, a.x, a.y, a.z, b.x, b.y, b.z, 0.2);
      if (t >= 0) out.push({ entityId: l.ownerId, zone: 'hat', t, point: { x: a.x + dx * t, y: a.y + dy * t, z: a.z + dz * t }, normal: { x: -ux, y: -uy, z: -uz }, loose: true });
    }
    out.sort((p, q) => p.t - q.t);
    if (out.length > max) out.length = max;
    return out;
  }

  sweep(a: Vec3, b: Vec3, exclude?: number): FigureHit | null {
    return this.sweepAll(a, b, exclude, 1)[0] ?? null;
  }

  /**
   * For gunplay's ballistics WorldQuery port: append every figure's WorldHits on segment (o, unit d, len)
   * into `out` from `start` (BoxRigHitTester, current and previous pose). Returns the count appended.
   */
  sweepRigs(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, len: number, ownerId: number, out: WorldHit[], start: number): number {
    let n = 0;
    const bx = ox + dx * len, by = oy + dy * len, bz = oz + dz * len;
    this.grid.segment(ox, oz, bx, bz, 0.5, (id) => {
      if (id === ownerId || start + n >= out.length) return;
      const r = this.recs.get(id);
      if (!r) return;
      this.ensure(r);
      if (!segmentNearSphere(r.f.sphere, 0.35, ox, oy, oz, bx, by, bz)) return;
      const rig = this.rigTmp;
      rig.targetId = id; rig.boxes = r.f.live; rig.prevBoxes = r.f.hasPrev ? r.f.prevLive : null;
      n += this.tester.sweepRig(rig, ox, oy, oz, dx, dy, dz, len, out, start + n);
    });
    return n;
  }

  near(a: Vec3, b: Vec3, radius: number): number[] {
    const out: number[] = [];
    this.grid.segment(a.x, a.z, b.x, b.z, radius, (id) => {
      const r = this.recs.get(id);
      if (!r || r.f.dmg.status === 'dead') return;
      const p = r.e.transform.pos;
      const rr = (radius + 0.3) ** 2;
      for (const h of [0.3, 0.95, 1.6]) {
        if (pointSegmentDist2(p.x, p.y + h, p.z, a.x, a.y, a.z, b.x, b.y, b.z) <= rr) { out.push(id); return; }
      }
    });
    return out;
  }

  around(point: Vec3, radius: number): number[] {
    const out: { id: number; d: number }[] = [];
    this.grid.around(point.x, point.z, radius, (id) => {
      const r = this.recs.get(id);
      if (!r || r.f.dmg.status === 'dead') return;
      const p = r.e.transform.pos;
      const d = Math.hypot(p.x - point.x, p.y - point.y, p.z - point.z);
      if (d <= radius) out.push({ id, d });
    });
    return out.sort((x, y) => x.d - y.d).map((x) => x.id);
  }

  status(id: number): FigureStatus | null {
    const r = this.recs.get(id);
    if (!r) return null;
    const s = r.f.dmg;
    return { entityId: id, alive: s.status !== 'dead', downed: s.status === 'downed', health: r.f.isPlayer ? this.health.health : s.hp, maxHealth: r.f.isPlayer ? this.health.cap : s.maxHp, faction: r.f.faction, wounds: this.dm.wounds(s) };
  }

  wounds(id: number): FigureWounds | null {
    const r = this.recs.get(id);
    return r ? this.dm.wounds(r.f.dmg) : null;
  }

  setPose(id: number, pose: { aim?: number; aimPitch?: number; handsUp?: number; cower?: number }): void {
    const r = this.recs.get(id);
    if (r) Object.assign(r.f.pose, pose);
  }

  looseHats(): LooseHat[] {
    return this.loose.filter((l) => l.kind === 'hat').map((l) => ({ ownerId: l.ownerId, pos: { x: l.pos.x, y: l.pos.y, z: l.pos.z }, resting: l.resting }));
  }

  hitIndicators(): { angle: number; age: number; strength: number }[] {
    const yaw = this.game.cameraRig.yaw;
    return this.hits.map((h) => {
      // angle of the source relative to the camera's forward, clockwise positive
      const a = Math.atan2(-h.dir.x, -h.dir.z) - yaw;
      return { angle: Math.atan2(Math.sin(-a), Math.cos(-a)), age: h.age, strength: h.strength };
    });
  }

  setAgencyEncounter(active: boolean): void { this.health.agencyEncounter = active; }

  renderStats() {
    const c = this.crowd.stats;
    return { figures: c.figures, drawn: [...c.drawn], drawCalls: c.drawCalls + (this.wardrobe.drawn > 0 ? 1 : 0), triangles: c.triangles + this.wardrobe.triangles, cpuMs: c.cpuMs };
  }

  // ------------------------------------------------------------------------------------ harm

  damage(ev: DamageEvent): FigureStatus | null {
    const r = this.recs.get(ev.targetId);
    if (!r) return null;
    const f = r.f, s = f.dmg, g = this.game;
    const dir = new THREE.Vector3(ev.direction.x, ev.direction.y, ev.direction.z);
    if (dir.lengthSq() < 1e-9) dir.set(0, 0, 1); else dir.normalize();
    // a hat lying in the dirt: knock it about, nobody is hurt
    if (ev.zone === 'hat' && f.hat && f.hat.kind === 'hat') {
      kick(f.hat, dir, 3.5, 2.5, 14);
      this.particles.hit(ev.point.x, ev.point.y, ev.point.z, dir, this.slotColor(f, SLOT.hat), 0.2);
      return this.status(ev.targetId);
    }
    if (s.status === 'dead') {
      this.particles.hit(ev.point.x, ev.point.y, ev.point.z, dir, this.zoneColor(f, ev.zone), 0.3);
      return this.status(ev.targetId);
    }
    if (f.isPlayer) { s.hp = this.health.health; s.maxHp = this.health.cap; }
    const before = { status: s.status as string, hp: s.hp };
    const npcVsPlayer = f.isPlayer && ev.sourceId !== undefined && ev.sourceId !== f.id;
    const preset = this.health.difficulty;
    const difficultyMult = npcVsPlayer ? npcDamageScale(this.presets, preset) : 1;
    const { out, got } = this.dm.apply(s, ev, { difficultyMult, npcVsPlayer }, f.isPlayer ? this.sink : undefined);
    f.lastHitS = this.time;
    const zone = ev.zone;
    // the rules' effects become what people see and what other systems hear
    for (const fx of got.effects) {
      const fz = fx.zone ? contractZone(fx.zone) : null;
      g.events.emit('figure:effect', { entityId: f.id, sourceId: ev.sourceId, effect: fx.effect, zone: fz, durationS: fx.durationS, value: fx.value });
      switch (fx.effect) {
        case 'hat_off': this.knockHat(r, dir, ev.point, false); f.timers.hatStun = fx.durationS; break;
        case 'disarm': case 'weapon_dropped': this.dropWeapon(r, dir, fx.effect === 'disarm'); break;
        case 'limp': case 'kneel': f.react.limpSide = zone === 'leg_l' ? 'l' : 'r'; break;
        case 'arm_wing': f.react.armWingSide = zone === 'arm_l' || zone === 'hand_l' ? 'l' : 'r'; break;
        case 'trousers_down': f.timers.trousers = fx.durationS; f.timers.trousersShow = fx.durationS + 6; break;
        case 'stagger': {
          f.timers.lock = Math.max(f.timers.lock, fx.durationS);
          g.api.movement?.lock(f.id, fx.durationS, 'stagger');
          this.knockback(r, dir, fx.value);
          break;
        }
        default: break;
      }
    }
    if (f.isPlayer) {
      // the pool already took the loss through the `health` Effect; keep the rules state in step with it
      if ((s.status as string) !== 'dead') s.hp = this.health.health;
      const lost = before.hp - s.hp;
      if (ev.nonlethal && before.hp <= 1 + 1e-6 && out.damage > 0) g.events.emit('figure:snared', { entityId: f.id, amount: out.damage, sourceId: ev.sourceId });
      if (lost > 0 || out.killed) {
        const from = new THREE.Vector3(-dir.x, 0, -dir.z).normalize();
        this.hits.push({ angle: 0, age: 0, strength: Math.min(1, Math.max(0.25, lost / 40)), dir: { x: from.x, y: 0, z: from.z } });
        g.events.emit('player:hurt', { damage: lost, health: this.health.health, direction: { x: from.x, y: 0, z: from.z }, sourceId: ev.sourceId, zone });
      }
    }
    const now = s.status as string;
    const killed = now === 'dead' && before.status !== 'dead';
    const downed = now === 'downed' && before.status !== 'downed';
    // reaction: a kick along the bullet, then whatever layers the effects asked for
    const yaw = r.e.transform.yaw;
    const hips = boneWorld(f, B.hips, g.origin, new THREE.Vector3());
    const lx = (ev.point.x - hips.x) * Math.cos(yaw) - (ev.point.z - hips.z) * Math.sin(yaw);
    reactToHit(f, zone, dir, yaw, out.damage, lx, killed, out.headshot);
    if (zone !== 'hat') this.particles.hit(ev.point.x, ev.point.y, ev.point.z, dir, this.zoneColor(f, zone), Math.min(1, out.damage / 60));
    else this.particles.hit(ev.point.x, ev.point.y, ev.point.z, dir, this.slotColor(f, SLOT.hat), 0.25);
    g.events.emit('figure:hit', { targetId: f.id, sourceId: ev.sourceId, zone, damage: out.damage, lethal: killed, point: ev.point });
    if (downed) g.events.emit('figure:downed', { entityId: f.id, sourceId: ev.sourceId });
    if (killed) this.die(r, dir, zone, ev.sourceId, out.damage, out.headshot);
    if (!f.isPlayer) {
      const p = r.e.transform.pos;
      this.alarms.push({ x: p.x, z: p.z, from: ev.sourceId !== undefined ? { ...(this.recs.get(ev.sourceId)?.e.transform.pos ?? { x: p.x - dir.x * 10, z: p.z - dir.z * 10 }) } : { x: p.x - dir.x * 10, z: p.z - dir.z * 10 } });
    }
    return this.status(f.id);
  }

  kill(id: number, direction?: Vec3, sourceId?: number): void {
    const r = this.recs.get(id);
    if (!r || r.f.dmg.status === 'dead') return;
    const dir = new THREE.Vector3(direction?.x ?? 0, direction?.y ?? 0, direction?.z ?? 0);
    if (dir.lengthSq() < 1e-9) { const y = r.e.transform.yaw; dir.set(Math.sin(y), 0, Math.cos(y)); } else dir.normalize();
    // scripted: straight to dead through the rules state
    r.f.dmg.hp = 0; r.f.dmg.status = 'dead'; r.f.dmg.killedBy = sourceId ?? -1;
    if (r.f.isPlayer) this.sink.apply({ kind: 'health', delta: -this.health.health });
    reactToHit(r.f, 'torso', dir, r.e.transform.yaw, 60, 0, true, false);
    this.die(r, dir, 'torso', sourceId, 60, false);
  }

  revive(id: number): FigureStatus | null {
    const r = this.recs.get(id);
    if (!r) return null;
    const f = r.f, s = f.dmg;
    if (f.isPlayer) { this.getUpPlayer(r); return this.status(id); }
    const wasDead = s.status === 'dead';
    s.status = 'alive'; s.downedS = 0; s.crawlOnly = false; s.kneelS = 0; s.knockdownS = 0; s.surrendered = false; s.bleeds.length = 0; s.hogtied = false;
    s.hp = Math.max(1, Math.round(s.maxHp * REVIVE_HP_FRACTION));
    if (wasDead) {
      // from a lying body: get up from flat
      const g = this.game, e = r.e;
      const d = f.react.death;
      const at = d ? d.pivot : new THREE.Vector3(e.transform.pos.x, e.transform.pos.y, e.transform.pos.z);
      e.transform.pos = { x: at.x, y: at.y, z: at.z }; e.transform.prevPos = { ...e.transform.pos };
      addLocomotion(g, e, d ? d.yaw0 + d.twist : e.transform.yaw, f.rig);
      if (this.distToPlayer(e.transform.pos) < BODY_NEAR_M && g.physics.hasTileAt(at.x, at.z)) addBody(g, e, f); else f.sim = 'light';
      f.react.death = null; f.still = false;
      f.react.w.downed = 1; f.react.downS = 1; f.react.sx[16] = 1;
      f.rig.root.quaternion.identity();
    }
    this.game.events.emit('figure:revived', { entityId: id });
    return this.status(id);
  }

  private die(r: Rec, dir: THREE.Vector3, zone: HitZone, sourceId: number | undefined, damage: number, headshot: boolean): void {
    const f = r.f, e = r.e, g = this.game;
    const feet = new THREE.Vector3(e.transform.pos.x, e.transform.pos.y, e.transform.pos.z);
    const ctx = this.reactCtx();
    startDeath(f, dir, f.rig.root.rotation.y, feet, damage, headshot, ctx, f.react.frozen);
    f.diedAtS = this.time;
    f.pose.aim = 0;
    // the hat pops up and spins; the gun drops
    if (f.dmg.hatOn && !f.hat) this.knockHat(r, dir, null, true);
    if ((f.holding || f.gunplayArmed) && !f.dropped) this.dropWeapon(r, dir, false);
    if (!f.isPlayer) {
      removeBody(g, e, f);
      f.sim = 'none';
      delete e.components.motor;
      delete e.components.motorInput;
    } else {
      const out = this.health.knockFlat();
      this.health.flatS = KNOCKED_FLAT_SLUMP_S + KNOCKED_FLAT_CARD_S;
      g.events.emit('player:knocked_flat', { outcome: out.outcome, respawnAt: out.respawn_at, doctorFeeC: out.doctor_fee_c, timeSkipH: out.time_skip_game_h });
    }
    g.events.emit('figure:died', { entityId: f.id, sourceId, zone });
  }

  private knockback(r: Rec, dir: THREE.Vector3, metres: number): void {
    const g = this.game;
    if (g.api.movement) { g.api.movement.impulse(r.f.id, { x: dir.x * metres * 500, y: 0, z: dir.z * metres * 500 }); return; }
    const m = r.e.components.motor;
    if (!m || r.f.isPlayer) return;
    const v = Math.sqrt(2 * DEFAULT_MOTOR.groundDecel * Math.max(0, metres));
    m.vel.x += dir.x * v; m.vel.z += dir.z * v;
  }

  // ------------------------------------------------------------------------------------ loose things

  private knockHat(r: Rec, dir: THREE.Vector3, point: Vec3 | null, death: boolean): void {
    const f = r.f, g = this.game;
    if (f.hat) return;
    this.ensure(r);
    const m = new THREE.Matrix4().fromArray(f.mats, B.hat * 16);
    const pos = new THREE.Vector3(0, 0.48, 0).applyMatrix4(m);
    pos.x += g.origin.x; pos.z += g.origin.z;
    const q = new THREE.Quaternion().setFromRotationMatrix(m);
    const l = makeLoose('hat', f.id, pos, q);
    kick(l, dir, death ? 1.6 : 2.6, death ? this.rng.range(3, 4.5) : 4, death ? 9 : 13);
    f.hat = l;
    this.loose.push(l);
    f.react.hatLook = l.pos;
    if (!f.crowd && f.rig.hat) { g.scene.add(f.rig.hat); }
    g.events.emit('figure:hat_off', { entityId: f.id, point: point ?? { x: pos.x, y: pos.y, z: pos.z } });
  }

  private dropWeapon(r: Rec, dir: THREE.Vector3, disarm: boolean): void {
    const f = r.f, g = this.game;
    if (f.dropped) return;
    if (f.gunplayArmed) g.api.gunplay?.unequip(f.id);
    if (!f.holding) { f.weaponLength = 0; if (disarm) g.events.emit('figure:disarmed', { entityId: f.id }); return; }
    this.ensure(r);
    const m = new THREE.Matrix4().fromArray(f.mats, B.weapon * 16);
    const pos = new THREE.Vector3(0, 0.03, -0.1).applyMatrix4(m);
    pos.x += g.origin.x; pos.z += g.origin.z;
    const l = makeLoose('weapon', f.id, pos, new THREE.Quaternion().setFromRotationMatrix(m));
    kick(l, dir, disarm ? 3.2 : 1.2, disarm ? 2.6 : 1, disarm ? 16 : 6);
    f.dropped = l;
    f.weaponLength = 0;
    this.loose.push(l);
    if (disarm || !f.dmg.holdsWeapon) g.events.emit('figure:disarmed', { entityId: f.id });
  }

  private dropLoose(l: Loose): void {
    const i = this.loose.indexOf(l);
    if (i >= 0) this.loose.splice(i, 1);
  }

  pickUpHat(id: number, reach = 1.5): boolean {
    const r = this.recs.get(id);
    if (!r || !r.f.hat || r.f.dmg.status === 'dead') return false;
    const p = r.e.transform.pos, h = r.f.hat.pos;
    if (Math.hypot(h.x - p.x, h.z - p.z) > reach) return false;
    this.dropLoose(r.f.hat);
    r.f.hat = null;
    r.f.dmg.hatOn = true;
    r.f.react.hatLook = null;
    if (!r.f.crowd && r.f.rig.hat) {
      const hat = r.f.rig.hat;
      r.f.rig.bones.neck.add(hat);
      hat.position.set(0, 0, 0); hat.quaternion.identity();
    }
    return true;
  }

  // ------------------------------------------------------------------------------------ colours

  private slotColor(f: FigureState, slot: number): THREE.Color {
    const p = f.palette;
    return new THREE.Color(p[slot * 3], p[slot * 3 + 1], p[slot * 3 + 2]);
  }

  private zoneColor(f: FigureState, zone: HitZone): THREE.Color {
    switch (zone) {
      case 'head': return this.slotColor(f, SLOT.skin);
      case 'hat': return this.slotColor(f, SLOT.hat);
      case 'arm_l': case 'arm_r': return this.slotColor(f, SLOT.sleeves);
      case 'hand_l': case 'hand_r': return this.slotColor(f, SLOT.skin);
      case 'leg_l': case 'leg_r': return this.slotColor(f, SLOT.pants);
      case 'buckle': return this.slotColor(f, SLOT.buckle);
      case 'weapon': return new THREE.Color('#5a5a62');
      default: return this.slotColor(f, f.mask & (1 << GROUP.vest) ? SLOT.vest : SLOT.shirt);
    }
  }

  // ------------------------------------------------------------------------------------ systems

  reactCtx(): ReactCtx {
    const g = this.game;
    return {
      time: this.time, origin: g.origin, terrainHeight: (x, z) => g.terrain.height(x, z),
      onLand: (_f, at, k) => { this.particles.dust(at.x, g.terrain.height(at.x, at.z), at.z, k); },
    };
  }

  /** Fixed step, before character_movement. */
  fixed(dt: number): void {
    const t0 = performance.now();
    const g = this.game;
    this.time += dt;
    this.stepCount++;
    const player = g.player.transform.pos;
    // ---- lab brains
    if (this.brains.size) {
      const ctx: BrainCtx = {
        dt, rng: this.rng, player, alarms: this.alarms,
        hatAt: (f) => (f.hat ? { x: f.hat.pos.x, z: f.hat.pos.z, resting: f.hat.resting } : null),
        pickUpHat: (id) => this.pickUpHat(id, 0.9),
        ...brainHelpers(this),
      };
      for (const [id, b] of this.brains) { const r = this.recs.get(id); if (r) runBrain(b, r.e, r.f, ctx); }
    }
    this.alarms.length = 0;
    for (const r of this.recs.values()) {
      const f = r.f, e = r.e;
      const tm = f.timers;
      tm.hatStun = Math.max(0, tm.hatStun - dt); tm.trousers = Math.max(0, tm.trousers - dt);
      tm.trousersShow = Math.max(0, tm.trousersShow - dt); tm.lock = Math.max(0, tm.lock - dt);
      // ---- damage rules timers: bleed, downed countdown, morale
      const wasDead = f.dmg.status === 'dead';
      if (!wasDead) {
        if (f.isPlayer) f.dmg.hp = this.health.health;
        this.dm.step(f.dmg, dt, this.time - f.lastHitS < 10);
        if (f.dmg.status === 'dead') {
          const y = e.transform.yaw;
          this.die(r, new THREE.Vector3(Math.sin(y), 0, Math.cos(y)), 'torso', f.dmg.killedBy >= 0 ? f.dmg.killedBy : undefined, 20, false);
        }
      }
      // ---- wounds shape what the figure's controller asked for (NPCs; the player is never slowed by hits)
      const inp = e.components.motorInput;
      if (inp && !f.isPlayer && f.dmg.status !== 'dead') this.filterInput(f, inp, e.components.motor?.crouching ?? false);
      if (f.isPlayer && inp && (this.health.flatS > 0 || f.dmg.status === 'dead')) { inp.moveX = inp.moveY = 0; inp.jump = false; inp.sprint = false; }
      // ---- simulation LOD
      if (!f.isPlayer && f.dmg.status !== 'dead' && (this.stepCount + f.id) % 15 === 0) {
        const d = this.distToPlayer(e.transform.pos);
        if (f.sim === 'light' && d < BODY_NEAR_M && g.physics.hasTileAt(e.transform.pos.x, e.transform.pos.z)) {
          e.components.body = undefined;
          addBody(g, e, f);
          e.components.body!.teleport(e.transform.pos);
        } else if (f.sim === 'body' && d > BODY_FAR_M) removeBody(g, e, f);
      }
      if (f.sim === 'light' && e.components.motor && inp) this.lightMove(e, inp, dt);
      if (f.sim === 'body' && e.components.body) tagBody(g, e, f); // the crouch swap makes a new collider
    }
    // ---- player: pools, Knocked Flat
    const pr = this.recs.get(this.playerId)!;
    const sprinting = !!pr.e.components.motorInput?.sprint;
    this.health.tick(dt, sprinting);
    if (this.health.flatS > 0) {
      this.health.flatS -= dt;
      if (this.health.flatS < KNOCKED_FLAT_CARD_S) this.showCard(true);
      if (this.health.flatS <= 0) this.getUpPlayer(pr);
    } else if (pr.f.dmg.status !== 'dead') pr.f.dmg.hp = this.health.health;
    // ---- loose hats and guns
    for (const l of this.loose) {
      stepLoose(l, dt, (x, z) => g.terrain.height(x, z));
      if (l.kind === 'hat' && l.ownerId === this.playerId && l.resting && pr.f.dmg.status !== 'dead') this.pickUpHat(this.playerId, 0.8);
    }
    // ---- tidy bodies away, out of sight
    if (this.stepCount % 60 === 0) this.tidyBodies();
    for (const h of this.hits) h.age += dt;
    this.hits = this.hits.filter((h) => h.age < 1.6);
    this.fixedMs = performance.now() - t0;
  }

  private filtered = new Map<number, [number, number, boolean]>();

  private filterInput(f: FigureState, inp: MotorInput, crouching: boolean): void {
    // input we already scaled last step and nobody rewrote: leave it (scaling again would compound)
    const last = this.filtered.get(f.id);
    if (last && last[0] === inp.moveX && last[1] === inp.moveY && last[2] === inp.walk) return;
    this.filtered.delete(f.id);
    const d = f.dmg;
    let mult = d.status === 'dead' ? 0 : d.stunS > 0 || d.knockdownS > 0 || d.kneelS > 0 || f.timers.lock > 0 ? 0 : d.status === 'downed' || d.crawlOnly ? 0.2 : d.limpS > 0 ? 0.6 : 1;
    if (f.timers.trousers > 0) mult = Math.min(mult, 0.25);
    if (mult >= 1) return;
    const want = targetSpeed(inp, crouching);
    if (want < 0.01 || mult <= 0) { inp.moveX = 0; inp.moveY = 0; inp.jump = false; return; }
    setInputSpeed(inp, want * mult, crouching);
    this.filtered.set(f.id, [inp.moveX, inp.moveY, inp.walk]);
  }

  /** Far figures: motor plus terrain height, no capsule (systems.md 3.1 L1). */
  private lightMove(e: Entity, inp: MotorInput, dt: number): void {
    const m = e.components.motor!, t = e.transform.pos;
    const d = motorStep(m, inp, dt);
    const x = t.x + d.x, z = t.z + d.z;
    const y = this.game.terrain.height(x, z);
    const actual = { x: d.x, y: y - t.y, z: d.z };
    motorPostMove(m, true, d, actual, dt);
    t.x = x; t.y = y; t.z = z;
    e.transform.yaw = m.facing;
  }

  private tidyBodies(): void {
    const g = this.game, cam = g.cameraRig.camera;
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
    const dead = [...this.recs.values()].filter((r) => !r.f.isPlayer && r.f.dmg.status === 'dead').sort((a, b) => a.f.diedAtS - b.f.diedAtS);
    let excess = dead.length - MAX_BODIES_LYING;
    for (const r of dead) {
      const old = this.time - r.f.diedAtS > r.f.bodyLifeS;
      if (!old && excess <= 0) continue;
      const p = r.e.transform.pos;
      const to = new THREE.Vector3(p.x - g.origin.x - cam.position.x, p.y + 0.5 - cam.position.y, p.z - g.origin.z - cam.position.z);
      const dist = to.length();
      const inView = dist < 4 || (to.normalize().dot(fwd) > 0.45 && dist < 150);
      if (inView) continue;
      this.despawn(r.f.id);
      excess--;
    }
  }

  private getUpPlayer(r: Rec): void {
    const g = this.game, f = r.f, e = r.e;
    const out = this.health.outcome;
    this.health.getUp();
    this.health.flatS = 0;
    this.showCard(false);
    f.dmg = this.dm.create(f.id, resolveProfile('player', true, true), this.health.health);
    f.dmg.maxHp = this.health.cap;
    f.dmg.hatOn = !f.hat;
    f.react.death = null;
    f.rig.root.quaternion.identity();
    if (f.hat) { this.pickUpHat(f.id, 1e9); }
    // STUB respawn: no doctors, camps or road waypoints exist yet, so he gets up where he fell.
    if (out) g.clock.hours = (g.clock.hours + out.time_skip_game_h) % 24;
    const p = e.transform.pos;
    g.events.emit('player:respawned', { x: p.x, y: p.y, z: p.z });
  }

  private showCard(on: boolean): void {
    if (on && !this.card) {
      const el = document.createElement('div');
      el.className = 'characters-knocked-flat';
      el.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(112,82,46,0.78);' +
        'color:#f3e6c8;font:italic 28px Georgia,serif;text-align:center;padding:10%;pointer-events:none;mix-blend-mode:normal;z-index:20;';
      el.textContent = KNOCKED_FLAT_LINES[this.health.state.deaths % KNOCKED_FLAT_LINES.length]!;
      (this.game.hud ?? document.body).appendChild(el);
      this.card = el;
    } else if (!on && this.card) { this.card.remove(); this.card = null; }
  }

  /** Per rendered frame, after the avatar system. */
  frameUpdate(dt: number): void {
    const t0 = performance.now();
    const g = this.game, origin = g.origin;
    const ctx = this.reactCtx();
    const cam = g.cameraRig.camera.position;
    this.grid.clear();
    for (const r of this.recs.values()) {
      const f = r.f, e = r.e;
      const p = e.transform.pos;
      this.grid.insert(f.id, p.x, p.z, f.weaponLength > 0.6 ? 2.2 : 1.4);
      let moving = true;
      if (f.dmg.status === 'dead' && f.react.death) {
        moving = poseDead(f, dt, ctx, f.isPlayer);
        if (f.still && !f.isPlayer) moving = false;
      } else {
        const anim = e.components.animator;
        const root = f.rig.root;
        if (!e.components.motor) { root.position.set(p.x - origin.x, p.y, p.z - origin.z); }
        const yaw = root.rotation.y;
        root.rotation.set(0, yaw, 0);
        poseAlive(f, {
          base: anim ? anim.pose : f.react.frozen, phase: anim?.phase ?? 0, speed: anim?.speed ?? 0, yaw,
          hatStunS: f.timers.hatStun, trousersS: f.timers.trousers,
        }, dt, ctx);
      }
      // hats of detailed rigs (the player) tumble as real objects
      if (!f.crowd && f.hat && f.rig.hat) {
        const h = f.rig.hat, l = f.hat;
        h.quaternion.copy(l.q);
        h.position.set(0, -0.48, 0).applyQuaternion(l.q).multiplyScalar(f.rig.root.scale.x);
        h.position.x += l.pos.x - origin.x; h.position.y += l.pos.y; h.position.z += l.pos.z - origin.z;
      }
      // matrices: near and moving every frame, far ones every fourth, settled bodies once
      const dCam = Math.hypot(p.x - origin.x - cam.x, p.z - origin.z - cam.z);
      const due = !f.crowd || moving && (dCam < 110 || (this.frame + f.id) % 4 === 0) || f.hat !== null && !f.hat.resting || f.dropped !== null && !f.dropped.resting;
      if (due || f.matsFrame < 0) updateMats(f, origin, this.frame + 1);
      if (f.dmg.status === 'dead' && f.react.death?.settled && !f.isPlayer) f.still = true;
      // what the renderer reads
      const it = r.item;
      it.cx = f.mats[B.hips * 16 + 12]!; it.cy = f.mats[B.hips * 16 + 13]!; it.cz = f.mats[B.hips * 16 + 14]!;
      let mask = f.mask;
      if (f.holding && !f.gunplayArmed && (f.dmg.holdsWeapon || f.dropped)) mask |= 1 << (f.holding === 'long' ? GROUP.heldLong : GROUP.heldPistol);
      if (f.timers.trousersShow > 0) mask |= 1 << GROUP.trousersDown;
      if (f.hat === null && !f.dmg.hatOn) mask &= ~(1 << GROUP.hat);
      it.mask = mask;
      it.flash = f.react.flash;
      if (f.timers.trousersShow > 0) {
        const c = new THREE.Color(LONG_JOHNS);
        f.palette[SLOT.pants * 3] = c.r; f.palette[SLOT.pants * 3 + 1] = c.g; f.palette[SLOT.pants * 3 + 2] = c.b;
      } else {
        for (let k = 0; k < 3; k++) f.palette[SLOT.pants * 3 + k] = f.looks.linear[SLOT.pants * 3 + k]!;
      }
    }
    this.frame++;
    const crowdItems: CrowdItem[] = [];
    for (const r of this.recs.values()) if (r.f.crowd) crowdItems.push(r.item);
    g.cameraRig.camera.updateMatrixWorld();
    this.crowd.update(crowdItems, g.cameraRig.camera);
    // the wardrobe batch shows pieces of figures the crowd drew (same LOD range)
    this.drawn.clear();
    const lim = this.crowd.lod.far;
    for (const r of this.recs.values()) {
      if (!r.f.crowd) continue;
      if (Math.hypot(r.item.cx - cam.x, r.item.cy - cam.y, r.item.cz - cam.z) < Math.min(lim, 140)) this.drawn.add(r.f.id);
    }
    this.wardrobe.update((function* (recs) { for (const r of recs.values()) yield r.f; })(this.recs), this.drawn);
    this.particles.update(dt, origin, (x, z) => g.terrain.height(x, z));
    this.frameMs = performance.now() - t0;
  }

  /** Register the two systems. */
  install(): void {
    const self = this;
    const pre: System<Game> = { name: 'characters_wounds', fixedUpdate: (_g, dt) => self.fixed(dt) };
    const post: System<Game> = { name: 'characters', frameUpdate: (_g, dt) => self.frameUpdate(dt) };
    this.game.world.addSystem(pre, 'character_movement');
    this.game.world.addSystem(post);
  }

  /** For the brains: a figure entity by id. */
  rec(id: number): Rec | undefined { return this.recs.get(id); }
  looks(id: number): Looks | undefined { return this.recs.get(id)?.f.looks; }
  addBrain(id: number, b: Brain): void { this.brains.set(id, b); }
  makeBrain = makeBrain;
  hatChance(id: number): number { const r = this.recs.get(id); return r ? hatChaseChance(r.f.profile) : 0; }
}

/** Rewrite an input so the motor asks for `speed` m/s in the same direction (limp, crawl). */
export function setInputSpeed(inp: MotorInput, speed: number, crouching: boolean): void {
  const P = DEFAULT_MOTOR;
  const mag = Math.hypot(inp.moveX, inp.moveY) || 1;
  const nx = inp.moveX / mag, ny = inp.moveY / mag;
  let m: number;
  inp.sprint = false; inp.jump = false;
  if (crouching || inp.crouch) m = Math.min(1, speed / P.crouchSpeed);
  else if (speed <= P.walkSpeed) { inp.walk = true; m = speed / P.walkSpeed; }
  else { inp.walk = false; m = 0.25 + 0.35 * Math.min(1, (speed - P.walkSpeed) / (P.runSpeed - P.walkSpeed)); }
  inp.moveX = nx * m; inp.moveY = ny * m;
}
