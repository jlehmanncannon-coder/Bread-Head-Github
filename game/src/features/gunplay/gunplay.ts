/**
 * The gunplay runtime: one place that wires input, the rules (weapons arms layer, ballistics, damage via
 * the characters feature), the world query, effects, the viewmodel, third-person weapons, sound and HUD.
 *
 * Per fixed step (60 Hz, world time):
 *   read latched input -> stepArms (rules) for the player and every NPC shooter -> fireShot (ballistics) for each
 *   shot in the SAME step the trigger arrived -> stepBallistics once (world time) -> hit events -> damage/targets/fx.
 * Per rendered frame:
 *   camera offsets (sway + transient recoil + shake), FOV and look scale -> viewmodel / third-person pose ->
 *   effects (world time) -> streaks -> HUD -> the viewmodel pass after the main render.
 */
import * as THREE from 'three';
import type { Game } from '../../game/game';
import type { System } from '../../sim/entities';
import type { Vec3 } from '../../sim/math';
import type { GunplayApi, ShooterIntent, WeaponHudState } from './api';
import { Arsenals } from './catalog';
import { WeaponInputReader, type PlayerGunInput } from './input';
import { Effects } from './fx/effects';
import { ShootingHud } from './feedback/hud';
import { Rumble } from './feedback/rumble';
import { Viewmodel } from './view/viewmodel';
import { HeldWeapon } from './view/thirdperson';
import { kitModels, type GunModel, type ModelPort } from './ports/models';
import { PlaceholderSound, type SoundPort } from './ports/sound';
import { PackageAudio } from './ports/audio';
import { ClientWorldQuery } from './ports/world';
import type { RangeTargets } from './world/targets';
import { THIRD_PERSON, FX } from './tuning';
import type { Rng, EventBus as RulesBus } from '@rules/core';
import {
  createArms, stepArms, toShotRequestFields, createLoadout, createWeapon, equip as equipSlot, addAmmo, resolveDrawPoint, roundsInGun, capacityOf, carrySlotOf, slotAccepts,
  type ArmsState, type ArmsOutput, type ArmsInput, type HolsterSlot, type DrawPoint, type WeaponState, type WeaponPose, type MoveKey, type Shot,
} from '@rules/weapons';
import {
  createBallisticsSim, fireShot, stepBallistics, liveCount,
  type BallisticsSim, type ProjectileHitEvent, type ProjectileRicochetedEvent, type ProjectileNearMissEvent, type ProjectileSpawnedEvent, type ProjectilePenetratedEvent, type StepContext,
} from '@rules/ballistics';
import { toHitZone } from './ports/world';
import { createGildedHour, stepGildedHour, weaponModifiers, resolveShot, simpleNervePool, type GildedState, type GildedConfig, type GildedModifiers, type NervePool, type TrickKind } from '@rules/gildedhour';

const DEG = Math.PI / 180;

/** One armed figure. The player is one of these, driven by input; NPCs are driven by setIntent. */
export interface ShooterRec {
  id: number;
  isPlayer: boolean;
  arms: ArmsState;
  out: ArmsOutput | null;
  intent: ShooterIntent | null;
  mountSway: number;
  nearMisses: number;
  held: HeldWeapon | null;
  /** Which weapon (def id) the in-hand model shows. */
  modelFor: string | null;
  /** The pose of the gun in hand (from the last step). */
  pose: WeaponPose | null;
  /** Aim offset (deg) at the previous and the latest step, for smooth camera interpolation. */
  offPrev: { pitch: number; yaw: number };
  offCur: { pitch: number; yaw: number };
  /** Time since last shot (s), for the third-person hip raise. */
  sinceShot: number;
  /** Rules shooter name ('player' or 'npc:<id>'). */
  name: string;
  rng: Rng;
}

/** A shot the frame must present (flash, smoke, case) after the fixed steps. Preallocated ring. */
interface MuzzleEvent { shooterId: number; chargeG: number; smokeMult: number; impulse: number; casing: boolean; flash: number; px: number; py: number; pz: number; dx: number; dy: number; dz: number }

/** What the lab shows about the last shot. */
export interface ShotReport {
  weaponId: string;
  ammoId: string;
  shotId: number;
  /** Fixed-step tick the trigger press was read, and the tick the shot spawned. */
  pressTick: number;
  shotTick: number;
  /** Milliseconds from the DOM event (or script inject) to the shot request. */
  inputToShotMs: number;
  origin: Vec3;
  aim: Vec3;
  speedMps: number;
  spreadDeg: number;
  zeroElevationRad: number;
  /** First impact, if any yet. */
  hit: null | { point: Vec3; distanceM: number; flightS: number; energyJ: number; speedMps: number; material: string; what: string; zone: string | null; dropM: number; poiM: number; outcome: string };
  spawnTimeS: number;
}

export class Gunplay {
  readonly arsenals = new Arsenals();
  readonly sim: BallisticsSim;
  readonly worldQuery: ClientWorldQuery;
  readonly fx = new Effects();
  readonly hud: ShootingHud;
  readonly rumble = new Rumble();
  readonly vm: Viewmodel;
  readonly input: WeaponInputReader;
  sound: SoundPort = new PlaceholderSound();
  models: ModelPort = kitModels;
  readonly shooters = new Map<number, ShooterRec>();
  player!: ShooterRec;
  targets: RangeTargets | null = null;
  readonly bus: RulesBus;
  private readonly stepCtx: StepContext;
  /** Lab/designer multipliers (the tuning panel). Applied on the client side only to presentation and to the
   * rules' inputs that are explicitly per-user options (FOV, sensitivity). Recoil/sway/aim-time multipliers go
   * through the weapon's mods (upgrades path), never by editing rules numbers. */
  readonly tuning = { recoil: 1, sway: 1, aimTime: 1, fov: 1, sensitivity: 1, adsSensitivity: 1, shake: 1, smoke: 1 };
  readonly reports: ShotReport[] = [];
  lastReport: ShotReport | null = null;
  /** Ticks at which fire was pressed and shots spawned (latency checks). */
  readonly latency = { pressTick: -1, samples: [] as number[] };
  /** Bore-level mode for the lab's drop check (zero range 0, no sight offset). */
  boreLevel = false;
  private muzzles: MuzzleEvent[] = Array.from({ length: 32 }, () => ({ shooterId: 0, chargeG: 0, smokeMult: 1, impulse: 0, casing: false, flash: 1, px: 0, py: 0, pz: 0, dx: 0, dy: 0, dz: -1 }));
  private muzzleN = 0;
  private tracers = new Float64Array(64 * 6);
  private tracerN = 0;
  private applied = { pitch: 0, yaw: 0, roll: 0, fov: 1, look: 1 };
  private shakeT = 0;
  private lastYaw = 0;
  private lastPitch = 0;
  private readonly tmpV = new THREE.Vector3();
  private readonly tmpV2 = new THREE.Vector3();
  private readonly tmpQ = new THREE.Quaternion();
  private readonly playerIntent: ArmsInput = { fire: false };
  private reloadPhaseT = 0;
  private realTime = 0;

  constructor(readonly game: Game) {
    const rules = game.api.rules;
    if (!rules) throw new Error('gunplay requires the rules feature');
    this.bus = rules.bus;
    this.sim = createBallisticsSim();
    this.worldQuery = new ClientWorldQuery(game);
    this.stepCtx = { world: this.worldQuery, wind: null, playerPos: { x: 0, y: 0, z: 0 }, playerId: game.player.id, bus: this.bus } as StepContext;
    this.hud = new ShootingHud(game.hud);
    this.vm = new Viewmodel(game.container.clientWidth / Math.max(1, game.container.clientHeight));
    this.input = new WeaponInputReader(game);
    // real sound from the audio package; the beep placeholder only if Web Audio is unavailable
    try {
      const a = new PackageAudio();
      a.actionOf = (id) => this.arsenals.catalog.weapons[id]?.action_type ?? '';
      this.sound = a;
    } catch { this.sound = new PlaceholderSound(); }
  }

  install(): void {
    const g = this.game;
    this.fx.attach(g.worldRoot, g.scene);
    g.api.gunplay = this.api();
    g.world.addSystem(new GunplaySystem(this));
    g.afterRender.push((r) => { if (g.cameraRig.mode === 'fp' && this.vm.visible) this.vm.render(r); });
    window.addEventListener('resize', () => this.vm.setAspect(g.container.clientWidth / Math.max(1, g.container.clientHeight)));
    window.addEventListener('mousedown', () => this.sound.resume(), { once: false });
    // ballistics events -> world
    this.bus.on('projectile_hit', (e) => this.onHit(e));
    this.bus.on('projectile_ricocheted', (e) => this.onRicochet(e));
    this.bus.on('projectile_near_miss', (e) => this.onNearMiss(e));
    this.bus.on('projectile_spawned', (e) => this.onSpawned(e));
    this.bus.on('projectile_penetrated', (e) => this.onPenetrated(e));
    this.bus.on('gunplay.tick_hit', (e: { chain: number }) => this.sound.play('gilded_chain', { chain: e.chain }, null));
    this.bus.on('projectile_expired', (e) => { if (e.ownerId === this.game.player.id && e.reason !== 'stopped') this.resolveGilded(e.shotId, false, null, false); });
    // the player's shooter, with a starter loadout (holstered)
    this.player = this.addShooter(g.player.id, true);
    this.giveWeapon(this.player, 'bellweather_arbiter', { select: false });
    this.giveWeapon(this.player, 'thackeray_m73_homesteader', { select: false });
    g.events.on('camera:mode', () => this.refreshModels(this.player));
  }

  // ------------------------------------------------------------------ shooters and loadouts

  addShooter(id: number, isPlayer: boolean): ShooterRec {
    const existing = this.shooters.get(id);
    if (existing) return existing;
    const e = this.game.world.entities.get(id);
    const avatar = e?.components.avatar;
    const rec: ShooterRec = {
      id, isPlayer, arms: createArms(createLoadout()), out: null, intent: null, mountSway: 0, nearMisses: 0,
      held: avatar ? new HeldWeapon(avatar) : null, modelFor: null, pose: null,
      offPrev: { pitch: 0, yaw: 0 }, offCur: { pitch: 0, yaw: 0 }, sinceShot: 99,
      name: isPlayer ? 'player' : `npc:${id}`,
      rng: this.game.api.rules!.rng.fork(isPlayer ? 'gunplay.player' : `gunplay.npc.${id}`),
    };
    this.shooters.set(id, rec);
    return rec;
  }

  /** Which loadout slot a weapon goes in (sidearms to the right hip, long guns to back A...). */
  slotFor(w: WeaponState, prefer?: HolsterSlot): HolsterSlot {
    const cat = this.arsenals.catalog;
    if (prefer && slotAccepts(cat, prefer, w)) return prefer;
    switch (carrySlotOf(cat, w)) {
      case 'sidearm': return cat.weapons[w.defId]!.tags.includes('derringer') ? 'sleeve' : 'right_hip';
      case 'long': return 'back_a';
      case 'thrown': return 'throwables';
      case 'melee': return 'belt_melee';
      case 'tool': return 'belt_lasso';
      default: return 'back_a';
    }
  }

  /**
   * Give a shooter a weapon instance and ammunition. `select` draws it (the player sees the draw).
   * Emplaced weapons (the battery gun) are carried as a long gun in the range so they can be fired.
   */
  giveWeapon(rec: ShooterRec, weaponId: string, o: { ammoId?: string; rounds?: number; upgrades?: string[]; select?: boolean; slot?: HolsterSlot; drawn?: boolean } = {}): HolsterSlot {
    const cat = this.arsenals.catalog;
    const def = cat.weapons[weaponId];
    if (!def) throw new Error(`unknown weapon ${weaponId}`);
    const mods = def.slot === 'emplaced' ? { slot_override: 'long' as const } : {};
    const w = createWeapon(cat, weaponId, { ammoId: o.ammoId ?? def.default_ammo_id, mods, parts: o.upgrades ?? [], drawn: !!o.drawn });
    const slot = this.slotFor(w, o.slot);
    const lo = rec.arms.loadout;
    // a weapon leaving the hand is dropped from the arms state cleanly
    if (rec.arms.main === slot) rec.arms.main = null;
    if (rec.arms.off === slot) rec.arms.off = null;
    rec.arms.leaving = rec.arms.leaving.filter((s) => s !== slot);
    equipSlot(cat, lo, slot, w);
    if (w.ammoId) {
      const want = o.rounds ?? 999;
      addAmmo(cat, lo, w.ammoId, want);
      if (rec.isPlayer === false) lo.ammo[w.ammoId] = Math.max(lo.ammo[w.ammoId] ?? 0, 999);
    }
    if (rec.isPlayer) this.applyTuning();
    if (o.drawn) { rec.arms.main = slot; rec.arms.off = null; }
    else if (o.select) rec.arms.pending = { slot, drawFire: false };
    this.refreshModels(rec);
    this.game.events.emit('weapon:equipped', { entityId: rec.id, weaponId });
    return slot;
  }

  /** Designer multipliers on the player's weapons go in through the instance mods, the same path as upgrades. */
  applyTuning(): void {
    for (const w of Object.values(this.player.arms.loadout.slots)) {
      if (!w) continue;
      const set = (k: 'kick_mult' | 'sway_mult' | 'ads_time_mult', v: number) => { if (v === 1) delete w.mods[k]; else w.mods[k] = v; };
      set('kick_mult', this.tuning.recoil);
      set('sway_mult', this.tuning.sway);
      set('ads_time_mult', this.tuning.aimTime);
    }
  }

  /** Refill every weapon's reserve (and optionally the gun itself) for the range. */
  refill(rec: ShooterRec): void {
    const cat = this.arsenals.catalog;
    const lo = rec.arms.loadout;
    for (const w of Object.values(lo.slots)) if (w?.ammoId) { lo.ammo[w.ammoId] = 0; addAmmo(cat, lo, w.ammoId, 999); }
  }

  mainWeapon(rec: ShooterRec): WeaponState | null {
    return rec.arms.main ? rec.arms.loadout.slots[rec.arms.main] ?? null : null;
  }

  // ------------------------------------------------------------------ fixed step

  fixedStep(dt: number): void {
    const g = this.game;
    const realDt = dt / Math.max(0.05, g.timeScale);
    const tick = g.stepper.tick;
    const inp = this.input.read(realDt);
    if (inp.zeroSteps) this.adjustZero(this.player, inp.zeroSteps);
    // player
    const p = this.player;
    if (inp.firePressed) { this.latency.pressTick = tick; this.pressTime = Number.isNaN(inp.fireEventTime) ? performance.now() : inp.fireEventTime; }
    // the Gilded Hour first (real seconds), then the arms with its modifiers
    const gho = stepGildedHour(this.gh, { togglePressed: inp.gildedPressed, shots: this.ghShots }, realDt, this.ghCfg, this.nerve, this.bus);
    this.ghShots.length = 0;
    this.ghMods = gho.mods;
    g.timeScale = gho.mods.worldScale;
    this.goldenStreaks = gho.mods.goldenStreaks;
    if (gho.started || gho.ended) {
      g.events.emit('gilded_hour:changed', { active: gho.mods.active });
      this.sound.play(gho.started ? 'gilded_hour_enter' : 'gilded_hour_exit', {}, null);
    }
    for (let i = 0; i < gho.ticks.length; i++) { this.hud.tickPulse(); this.rumble.tick(); this.sound.play('gilded_tick', {}, null); }
    for (const ef of gho.effects) g.api.rules?.apply(ef);
    const arms = this.playerArmsInput(inp, p);
    this.stepShooter(p, arms, realDt, tick, weaponModifiers(gho.mods));
    // NPCs
    for (const rec of this.shooters.values()) {
      if (rec.isPlayer) continue;
      const it = rec.intent;
      const ai: ArmsInput = { fire: !!it?.trigger, ads: !!it?.aim, reload: !!it?.reload, reloadPressed: !!it?.reload };
      this.stepShooter(rec, ai, realDt, tick);
    }
    // projectiles: once per step on world time, after every weapon fired this step (point-blank resolves now)
    const pp = g.player.transform.pos;
    const ctxPos = this.stepCtx.playerPos!;
    ctxPos.x = pp.x; ctxPos.y = pp.y; ctxPos.z = pp.z;
    const t0 = performance.now();
    stepBallistics(this.sim, dt, this.stepCtx);
    this.ballisticsMs += ((performance.now() - t0) - this.ballisticsMs) * 0.1;
    this.lastBallisticsMs = performance.now() - t0;
  }
  ballisticsMs = 0;
  lastBallisticsMs = 0;
  private pressTime = 0;

  private playerArmsInput(inp: PlayerGunInput, p: ShooterRec): ArmsInput {
    const a = this.playerIntent;
    a.fire = inp.fireHeld || inp.firePressed;
    a.firePressed = inp.firePressed;
    a.alt = inp.altHeld;
    a.altPressed = inp.altPressed;
    a.reload = inp.reloadHeld;
    a.reloadPressed = inp.reloadPressed;
    a.altReloadPressed = inp.altReloadPressed;
    a.cockPressed = inp.cockPressed;
    a.ads = inp.aimHeld;
    a.steady = inp.steady;
    a.quickMelee = inp.meleePressed;
    a.nearMisses = p.nearMisses;
    p.nearMisses = 0;
    a.select = undefined;
    const cat = this.arsenals.catalog, lo = p.arms.loadout;
    let dp: DrawPoint | null = null;
    switch (inp.drawPoint) {
      case 1: dp = 'right_hip'; break;
      case 2: dp = 'left_hip'; break;
      case 3: dp = 'back_a'; break;
      case 4: dp = 'back_b'; break;
      case 5: dp = 'throwables'; break;
      case 6: dp = 'melee'; break;
      case 7: dp = 'lasso'; break;
    }
    if (inp.holsterPressed) dp = 'holster';
    if (inp.lastPressed) dp = 'last';
    if (inp.dualDraw) dp = 'dual';
    if (dp) {
      const cur = p.arms.main;
      const r = resolveDrawPoint(cat, lo, dp, cur, p.arms.last, false);
      // tapping the drawn weapon's Draw Point again holsters it (controls.json, pad)
      if (r && r !== 'holster' && r !== 'dual' && r === cur && dp !== 'throwables') a.select = 'holster';
      else if (r) a.select = r;
    }
    return a;
  }

  private stepShooter(rec: ShooterRec, inp: ArmsInput, realDt: number, tick: number, gilded?: ReturnType<typeof weaponModifiers>): void {
    const g = this.game;
    const e = g.world.entities.get(rec.id);
    if (!e) return;
    const cat = this.arsenals.catalog;
    const rig = g.cameraRig;
    // eye and look angles: the player's from the camera (what you see is where it goes), NPCs' from intent
    let lookYaw: number, lookPitch: number;
    const eye = this.eyeTmp;
    const motor = e.components.motor;
    if (rec.isPlayer) {
      lookYaw = -rig.yaw; // the rules turn +yaw east; the engine turns +yaw west
      lookPitch = rig.pitch;
      this.playerEye(eye, lookYaw, lookPitch);
      if (rig.mode === 'tp') {
        // E.6: aim from the eye-line origin at what the camera ray hits (the rules add sway and recoil on top)
        const a = this.tpAimAngles(eye, true);
        lookYaw = a.yaw; lookPitch = a.pitch;
      }
    } else {
      const d = rec.intent?.aimDir ?? { x: -Math.sin(e.transform.yaw), y: 0, z: -Math.cos(e.transform.yaw) };
      lookYaw = Math.atan2(d.x, -d.z);
      lookPitch = Math.asin(Math.max(-1, Math.min(1, d.y / (Math.hypot(d.x, d.y, d.z) || 1))));
      eye.x = e.transform.pos.x + Math.cos(e.transform.yaw) * 0.15; eye.y = e.transform.pos.y + 1.55; eye.z = e.transform.pos.z - Math.sin(e.transform.yaw) * 0.15;
    }
    const speed = motor ? Math.hypot(motor.vel.x, motor.vel.z) : 0;
    const grounded = motor ? motor.grounded || motor.airTime < 0.08 : true;
    const move: MoveKey = !grounded ? 'airborne' : speed > 1.7 ? 'running' : speed > 0.3 ? 'walking' : motor?.crouching ? 'crouched' : 'standing';
    const sprinting = !!motor && speed > 5.5 && grounded;
    const out = stepArms(rec.arms, inp, realDt, {
      catalog: cat, rng: rec.rng, shooter: rec.name, eye, lookYaw, lookPitch, move, crouched: !!motor?.crouching,
      sprinting: rec.isPlayer ? sprinting && !inp.ads && !inp.fire : false, speed_mps: speed, thirdPerson: rec.isPlayer && rig.mode === 'tp',
      hipVfov: rig.settings.fov, userAdsSens: this.tuning.adsSensitivity, bus: this.bus, outOfCombat: true,
      mount: null,
      ...(gilded ? { gilded } : {}),
    });
    rec.out = out;
    rec.offPrev.pitch = rec.offCur.pitch; rec.offPrev.yaw = rec.offCur.yaw;
    rec.offCur.pitch = out.aimOffset.pitch; rec.offCur.yaw = out.aimOffset.yaw;
    rec.pose = out.main?.pose ?? null;
    rec.sinceShot += realDt;
    if (rec.isPlayer) {
      // residual recoil goes into the player's own aim once; he pulls it back down himself (E.1)
      rig.pitch += out.lookDelta.pitch * DEG;
      rig.yaw -= out.lookDelta.yaw * DEG;
      // fire or ADS during a sprint cancels the sprint for this step; aiming strafes (A.2 #3)
      if ((out.cancelSprint || out.ads > 0.05) && e.components.motorInput) e.components.motorInput.sprint = false;
    }
    for (const shot of out.shots) {
      this.fire(rec, shot, tick);
      if (rec.isPlayer) this.ghShots.push({ id: shot.id, onTick: !!shot.flags.onTick });
    }
    for (const c of out.cues) this.onCue(rec, c.type, c.slot);
    for (const ev of out.events) {
      const wid = rec.arms.loadout.slots[ev.slot]?.defId ?? '';
      if (ev.type === 'dry_fire') { g.events.emit('weapon:dry_fire', { shooterId: rec.id, weaponId: wid }); }
      else if (ev.type === 'reload_started') g.events.emit('weapon:reload', { shooterId: rec.id, weaponId: wid, phase: 'start' });
      else if (ev.type === 'round_loaded') { g.events.emit('weapon:reload', { shooterId: rec.id, weaponId: wid, phase: 'round' }); if (rec.isPlayer) this.rumble.insert(); }
      else if (ev.type === 'reload_finished') g.events.emit('weapon:reload', { shooterId: rec.id, weaponId: wid, phase: ev.cancelled ? 'cancel' : 'done' });
    }
    if (out.swapped) {
      g.events.emit('weapon:equipped', { entityId: rec.id, weaponId: out.swapped.to });
    }
  }
  private readonly eyeTmp = { x: 0, y: 0, z: 0 };
  private readonly fwdTmp = { x: 0, y: 0, z: 0 };

  /** First person: the camera. Third person: the E.6 eye-line origin, aimed at what the camera ray hits. */
  private playerEye(out: Vec3, _lookYaw: number, _lookPitch: number): void {
    const g = this.game, rig = g.cameraRig;
    if (rig.mode !== 'tp') { out.x = rig.pos.x; out.y = rig.pos.y; out.z = rig.pos.z; return; }
    const p = g.player.transform.pos;
    const crouch = g.player.components.animator?.crouch ?? 0;
    const rx = Math.cos(rig.yaw), rz = -Math.sin(rig.yaw);
    out.x = p.x + rx * THIRD_PERSON.eyeSide * rig.shoulder;
    out.y = p.y + 1.64 - 0.5 * crouch;
    out.z = p.z + rz * THIRD_PERSON.eyeSide * rig.shoulder;
  }

  /** Third person: P = first hit of the camera ray (ignoring the player) or 1500 m. Rewrites look angles. */
  private tpAimAngles(eye: Vec3, intentOnly = false): { yaw: number; pitch: number } {
    const rig = this.game.cameraRig;
    // the player's intent (without the offsets the rules add again) or the view as drawn
    const f = intentOnly ? rig.forward(this.fwdTmp) : rig.aimForward(this.fwdTmp);
    const body = this.game.player.components.body?.collider;
    // start the camera ray at the player's head plane so nothing between camera and player counts
    const c = rig.pos;
    const toHead = (eye.x - c.x) * f.x + (eye.y - c.y) * f.y + (eye.z - c.z) * f.z;
    const s = Math.max(0, toHead);
    const ox = c.x + f.x * s, oy = c.y + f.y * s, oz = c.z + f.z * s;
    const hit = this.game.physics.raycast(ox, oy, oz, f.x, f.y, f.z, 1500, body);
    const d = hit ?? 1500;
    const px = ox + f.x * d - eye.x, py = oy + f.y * d - eye.y, pz = oz + f.z * d - eye.z;
    const l = Math.hypot(px, py, pz) || 1;
    return { yaw: Math.atan2(px / l, -pz / l), pitch: Math.asin(py / l) };
  }

  // ------------------------------------------------------------------ firing

  private fire(rec: ShooterRec, shot: Shot, tick: number): void {
    const g = this.game;
    rec.sinceShot = 0;
    const secondary = !!shot.flags.secondary;
    const load = this.arsenals.load(shot.weaponId, shot.ammoId, secondary);
    const w = this.mainWeapon(rec);
    let speedMps = 0, theta = 0, shotId = -1;
    if (load) {
      // the rules' shot fields as they are (ballistics samples the cone from spreadDeg + seed: shot.projectiles is ignored)
      const res = fireShot(this.sim, {
        ...toShotRequestFields(shot, rec.isPlayer),
        load, ownerId: rec.id,
        // third person (and NPCs) shoot from the E.6 eye-line origin: no sight-height offset there
        ...(!rec.isPlayer || g.cameraRig.mode === 'tp' ? { applySightOffset: false } : {}),
        ...(w && this.zeros.has(w) ? { zeroRangeM: this.zeros.get(w)! } : {}),
        ...(this.boreLevel && rec.isPlayer ? { zeroRangeM: 0, applySightOffset: false, spreadDeg: 0 } : {}),
      }, { bus: this.bus, playerId: g.player.id });
      if (rec.isPlayer) this.pendingShots.set(res.shotId, shot.id);
      speedMps = res.speedMps; theta = res.zeroElevationRad; shotId = res.shotId;
    }
    // world-facing event (sound, AI hearing, law witnesses, horses)
    g.events.emit('weapon:fired', { shooterId: rec.id, weaponId: shot.weaponId, pos: shot.origin, dir: shot.aimDir, loudness_m: shot.noise_radius_m });
    g.api.horse?.scare(shot.origin, Math.min(1, shot.noise_radius_m / 400), 'gunshot');
    // present it this frame
    if (this.muzzleN < this.muzzles.length) {
      const m = this.muzzles[this.muzzleN++]!;
      const cal = shot.projectile_mass_kg;
      m.shooterId = rec.id; m.chargeG = this.chargeGrams(shot); m.smokeMult = shot.smoke_mult; m.impulse = shot.impulse_ns;
      m.casing = shot.weapon_category !== 'bow' && shot.weapon_category !== 'thrown' && !!cal;
      m.flash = shot.weapon_category === 'bow' || shot.weapon_category === 'thrown' ? 0 : 1;
      m.px = shot.origin.x; m.py = shot.origin.y; m.pz = shot.origin.z;
      m.dx = shot.aimDir.x; m.dy = shot.aimDir.y; m.dz = shot.aimDir.z;
    }
    if (rec.isPlayer) {
      this.rumble.shot(shot.impulse_ns);
      this.sound.play('gun_shot', { weapon: shot.weaponId }, shot.origin);
      const pressTick = this.latency.pressTick;
      if (pressTick >= 0) { this.latency.samples.push(tick - pressTick); if (this.latency.samples.length > 200) this.latency.samples.shift(); }
      const rep: ShotReport = {
        weaponId: shot.weaponId, ammoId: shot.ammoId, shotId, pressTick, shotTick: tick,
        inputToShotMs: pressTick >= 0 ? performance.now() - this.pressTime : NaN,
        origin: { ...shot.origin }, aim: { ...shot.aimDir }, speedMps, spreadDeg: shot.spread_deg, zeroElevationRad: theta, hit: null,
        spawnTimeS: this.sim.substep / 120,
      };
      this.latency.pressTick = -1;
      this.lastReport = rep;
      this.reports.push(rep);
      if (this.reports.length > 600) this.reports.shift();
    } else this.sound.play('gun_shot', { weapon: shot.weaponId }, shot.origin);
  }
  /** Adjustable-sight zero per weapon instance (B.3), set with the wheel while aiming. */
  readonly zeros = new WeakMap<WeaponState, number>();

  /** Step the zero of the weapon in hand (ladder and tang sights only). Returns the new zero or null. */
  adjustZero(rec: ShooterRec, steps: number): number | null {
    const w = this.mainWeapon(rec);
    const def = w ? this.arsenals.catalog.weapons[w.defId] : null;
    const adj = w?.mods.zero_adjustable ?? def?.ballistics?.zero_adjustable ?? null;
    if (!w || !def?.ballistics || !adj) return null;
    const cur = this.zeros.get(w) ?? def.ballistics.zero_range_m;
    const next = Math.max(adj.min_m, Math.min(adj.max_m, cur + steps * adj.step_m));
    if (next !== cur) { this.zeros.set(w, next); this.sound.play('weapon_sight_click', {}, null); }
    return next;
  }

  /** Black-powder charge in grams (J.3 smoke count), from the calibre data. */
  private chargeGrams(shot: Shot): number {
    const cat = this.arsenals.catalog;
    const ammo = cat.ammo[shot.ammoId];
    const cal = ammo ? cat.calibers[ammo.caliber_id] : undefined;
    const kg = (cal as { charge_mass_kg?: number } | undefined)?.charge_mass_kg ?? 0.002;
    return kg * 1000;
  }

  private onCue(rec: ShooterRec, type: string, _slot: HolsterSlot): void {
    const pos = rec.isPlayer ? null : this.game.world.entities.get(rec.id)?.transform.pos ?? null;
    if (type === 'shot') return;
    this.sound.play(`weapon_${type}`, { weapon: this.mainWeapon(rec)?.defId ?? '' }, pos);
    if (!rec.isPlayer) return;
    if (type === 'lever_in' || type === 'pump_forward' || type === 'bolt_close') this.rumble.cycle();
    else if (type === 'hammer_cock') this.rumble.cock();
    if (type === 'eject' || type === 'shell_drop') this.pendingEject++;
  }
  private pendingEject = 0;

  // ------------------------------------------------------------------ projectile events

  private onSpawned(e: ProjectileSpawnedEvent): void {
    if (!e.tracer || this.tracerN >= 64) return;
    const k = this.tracerN++ * 6;
    const s = 1 / (e.speedMps || 1);
    this.tracers[k] = e.pos.x; this.tracers[k + 1] = e.pos.y; this.tracers[k + 2] = e.pos.z;
    this.tracers[k + 3] = e.vel.x * s; this.tracers[k + 4] = e.vel.y * s; this.tracers[k + 5] = e.vel.z * s;
  }

  private onHit(e: ProjectileHitEvent): void {
    const g = this.game;
    const mine = e.ownerId === g.player.id;
    let what = e.material;
    let zone: string | null = e.zone;
    if (e.targetId >= 0) {
      // a figure: the characters feature applies the damage rules and plays the reaction
      const ch = g.api.characters;
      const status = ch?.damage({
        targetId: e.targetId, sourceId: e.ownerId, zone: toHitZone(e.zone), energy_j: e.energyJ, nonlethal: e.nonlethal,
        kind: e.pellet ? 'pellet' : e.kind === 'arrow' ? 'arrow' : 'bullet', point: e.point, direction: e.dir, weaponId: e.weaponId, ammoId: e.ammoId,
      }) ?? null;
      this.fx.figureHit(e.point, e.dir, 0xe9dcc0);
      what = `figure ${e.targetId}`;
      if (mine) {
        const kind = status && !status.alive ? 'kill' : e.zone === 'head' ? 'head' : 'body';
        this.hud.hitConfirm(kind);
        this.sound.play(kind === 'kill' ? 'kill_confirm' : kind === 'head' ? 'hit_confirm_head' : 'hit_confirm', {}, null);
        if (kind === 'kill') this.rumble.kill(); else this.rumble.hit();
      }
    } else {
      const t = this.targets?.hit(e.colliderId, e.point, e.dir, e.normal, e.energyJ) ?? null;
      if (t) {
        what = t.part ? `${t.target}.${t.part}` : t.target;
        zone = t.zone;
        if (mine && t.part) { this.hud.hitConfirm(t.zone === 'head' ? 'head' : 'body'); this.rumble.hit(); }
      } else {
        const meta = g.physics.world.getCollider(e.colliderId);
        const d = meta ? g.physics.metaOf(meta).data : undefined;
        if (d && typeof d.board === 'string') what = d.board;
      }
      const decal = e.outcome !== 'shattered' && !(t && t.reaction !== 'mark' && t.reaction !== 'none');
      if (e.fx !== 'shatter') this.fx.impact(e.point, e.normal, e.dir, fxMaterial(e.fx, e.material), e.energyJ, decal && e.outcome !== 'passed');
      this.sound.play(`impact_${e.fx}`, { energy: e.energyJ }, e.point);
      g.events.emit('projectile:impact', { point: e.point, normal: e.normal, material: e.material, energy_j: e.energyJ, ricochet: false, shooterId: e.ownerId });
    }
    // the lab's last-shot readout: the first impact of the player's latest shot
    if (mine) this.resolveGilded(e.shotId, e.targetId >= 0 || !!(zone && what.includes('dummy')), zone, e.ricocheted);
    const rep = this.lastReport;
    if (mine && rep && rep.shotId === e.shotId && !rep.hit) {
      const o = rep.origin, a = rep.aim;
      const rx = e.point.x - o.x, ry = e.point.y - o.y, rz = e.point.z - o.z;
      const al = Math.hypot(a.x, a.y, a.z) || 1;
      const along = (rx * a.x + ry * a.y + rz * a.z) / al;
      const lineY = o.y + (a.y / al) * along;
      rep.hit = {
        point: { ...e.point }, distanceM: e.distanceM, flightS: e.timeS - rep.spawnTimeS, energyJ: e.energyJ, speedMps: e.speedMps,
        material: e.material, what, zone, poiM: e.point.y - lineY, dropM: lineY - e.point.y, outcome: e.outcome,
      };
    }
  }

  /** First resolution of a player shot: chain and style Nerve (F.1a, F.2). */
  private resolveGilded(shotId: number, hit: boolean, zone: string | null, ricochet: boolean): void {
    const id = this.pendingShots.get(shotId);
    if (id === undefined) return;
    this.pendingShots.delete(shotId);
    if (this.pendingShots.size > 256) this.pendingShots.clear();
    const trick: TrickKind | null = !hit ? null : zone === 'head' ? 'head_shot' : zone === 'hat' ? 'hat' : zone === 'buckle' ? 'buckle'
      : zone === 'hand_l' || zone === 'hand_r' || zone === 'held_weapon' ? 'disarm' : ricochet ? null : null;
    resolveShot(this.gh, { shotId: id, hit, trick }, this.nerve, this.bus);
  }

  private onPenetrated(e: ProjectilePenetratedEvent): void {
    // an exit puff on the far side of thin cover
    this.fx.impact(e.exit, { x: -0, y: 1, z: 0 }, { x: 0, y: 0, z: 0 }, fxMaterial(e.fx, e.material), e.energyOutJ * 0.5, false);
  }

  private onRicochet(e: ProjectileRicochetedEvent): void {
    if (e.spark) this.fx.ricochet(e.point, e.outDir);
    this.fx.impact(e.point, e.normal, e.inDir, fxMaterial(e.fx, e.material), 200, false);
    this.sound.play('ricochet', {}, e.point);
    this.game.events.emit('projectile:impact', { point: e.point, normal: e.normal, material: e.material, energy_j: 0, ricochet: true, shooterId: e.ownerId });
  }

  private onNearMiss(e: ProjectileNearMissEvent): void {
    this.game.events.emit('projectile:near_miss', { entityId: e.figureId, point: e.point, shooterId: e.ownerId });
    const rec = this.shooters.get(e.figureId);
    if (rec && e.ownerId !== e.figureId) {
      rec.nearMisses++;
      if (rec.isPlayer) { this.hud.edgeFlash(0.15); this.sound.play(e.supersonic ? 'bullet_crack' : 'bullet_flyby', {}, e.point); }
    }
  }

  // ------------------------------------------------------------------ per frame

  frameUpdate(dt: number, alpha: number): void {
    const g = this.game, rig = g.cameraRig;
    this.realTime += dt;
    const ghOn = this.ghMods?.active ? 1 : 0;
    this.ghGrade += (ghOn - this.ghGrade) * Math.min(1, dt * 6);
    this.sound.setTimeScale(this.ghMods?.worldScale ?? 1);
    this.input.frame();
    const p = this.player;
    const out = p.out;
    const fp = rig.mode === 'fp';
    // --- camera: sway + transient recoil (interpolated between steps) + trauma shake, applied as deltas
    const offP = (p.offPrev.pitch + (p.offCur.pitch - p.offPrev.pitch) * alpha) * DEG;
    const offY = -(p.offPrev.yaw + (p.offCur.yaw - p.offPrev.yaw) * alpha) * DEG;
    this.shakeT += dt;
    const sh = (out?.shakeDeg ?? 0) * DEG * this.tuning.shake;
    const shP = sh * smoothNoise(this.shakeT * 18, 0.0), shY = sh * smoothNoise(this.shakeT * 18, 7.3), shR = sh * 0.5 * smoothNoise(this.shakeT * 18, 3.1);
    const wantP = offP + shP, wantY = offY + shY, wantR = shR;
    rig.offsetPitch += wantP - this.applied.pitch;
    rig.offsetYaw += wantY - this.applied.yaw;
    rig.offsetRoll += wantR - this.applied.roll;
    this.applied.pitch = wantP; this.applied.yaw = wantY; this.applied.roll = wantR;
    const hip = rig.settings.fov;
    const fovWant = ((out?.fovV ?? hip) - (out?.fovPunchDeg ?? 0)) / hip;
    rig.fovScale *= fovWant / this.applied.fov;
    this.applied.fov = fovWant;
    const lookWant = (out?.sensMult ?? 1) * this.tuning.sensitivity;
    rig.lookScale *= lookWant / this.applied.look;
    this.applied.look = lookWant;

    // --- third-person aim camera (E.6): pull in to the shoulder while aiming
    if (rig.mode === 'tp') {
      const a = easeAds(out?.ads ?? 0);
      const r = rig as unknown as { zoom: number; distance: number };
      if (a > 0.001 && this.userZoom === null) { this.userZoom = r.zoom; this.userShoulder = rig.settings.shoulderOffset; }
      if (this.userZoom !== null) {
        r.zoom = this.userZoom + (THIRD_PERSON.adsZoomM - this.userZoom) * a;
        if (r.distance > r.zoom) r.distance = r.zoom;
        rig.settings.shoulderOffset = this.userShoulder + (THIRD_PERSON.adsShoulderM - this.userShoulder) * a;
        if (a <= 0.001) { r.zoom = this.userZoom; rig.settings.shoulderOffset = this.userShoulder; this.userZoom = null; }
      }
    }
    // --- models and poses
    const pose = p.pose;
    const main = this.mainWeapon(p);
    this.refreshModels(p);
    const carry = pose ? (pose.carry === 'ready' ? 1 : pose.carry === 'holstered' ? 0 : pose.carry === 'drawing' ? pose.carryProgress : 1 - pose.carryProgress) : 0;
    if (pose?.reloading) this.reloadPhaseT += dt * 2.2; else this.reloadPhaseT = 0;
    const lookDx = wrap(rig.yaw - this.lastYaw), lookDy = rig.pitch - this.lastPitch;
    this.lastYaw = rig.yaw; this.lastPitch = rig.pitch;
    const sky = g.sky;
    const motor = g.player.components.motor;
    this.vm.visible = fp && !!main;
    if (fp) {
      rig.camera.getWorldQuaternion(this.tmpQ);
      this.vm.update({
        ads: easeAds(out?.ads ?? 0), carry, reloading: !!pose?.reloading, reloadPhase: this.reloadPhaseT % 1,
        dipDeg: pose?.viewmodelDip_deg ?? 0, kickM: out?.visualKick_m ?? 0, recoilPitchDeg: p.offCur.pitch,
        speed: motor ? Math.hypot(motor.vel.x, motor.vel.z) : 0, grounded: !!motor?.grounded,
        lookDx, lookDy, dt, sunDir: sky.sunDir, sunColor: sky.sun.color, sunIntensity: sky.sun.intensity,
        hemiSky: sky.hemi.color, hemiGround: sky.hemi.groundColor, hemiIntensity: sky.hemi.intensity, cameraQuat: this.tmpQ, gilded: this.ghGrade,
      });
      if (main && pose) this.posePart(this.vmGun, pose);
    }
    // third person (all shooters): hand models and the aim arm layer
    for (const rec of this.shooters.values()) this.poseThirdPerson(rec, rec.isPlayer && fp);

    // --- muzzle effects (flash, smoke, cases) for this frame's shots
    const night = 1 - Math.min(1, sky.sun.intensity / 1.5);
    for (let i = 0; i < this.muzzleN; i++) {
      const m = this.muzzles[i]!;
      const pos = this.muzzleWorld(m.shooterId, fp, this.tmpV, this.tmpV2);
      const mp = pos ? { x: this.tmpV.x, y: this.tmpV.y, z: this.tmpV.z } : { x: m.px + m.dx * 0.4, y: m.py + m.dy * 0.4 - 0.1, z: m.pz + m.dz * 0.4 };
      const md = { x: m.dx, y: m.dy, z: m.dz };
      // first person: the cloud starts a little past the muzzle so it never fogs the sights for longer than a puff
      const sp = m.shooterId === p.id && fp ? { x: mp.x + md.x * 0.5, y: mp.y + md.y * 0.5, z: mp.z + md.z * 0.5 } : mp;
      if (m.flash) {
        if (m.shooterId === p.id && fp) this.vm.flash(1 + m.chargeG * 0.08);
        else this.fx.muzzle(mp, md, 0, 0, 1 + m.chargeG * 0.05, night);
        // smoke in the world either way
        this.fx.muzzle(sp, md, m.chargeG, m.smokeMult * this.tuning.smoke, 0, night);
      }
      if (m.casing && this.caseOnShot(m.shooterId)) this.ejectCase(m.shooterId, fp, mp);
    }
    this.muzzleN = 0;
    while (this.pendingEject > 0) { this.pendingEject--; const mp = this.muzzleWorld(p.id, fp, this.tmpV, this.tmpV2) ? { x: this.tmpV.x, y: this.tmpV.y, z: this.tmpV.z } : null; if (mp) this.ejectCase(p.id, fp, mp); }

    // --- effects on world time, streaks
    const wdt = dt * g.timeScale;
    this.fx.update(wdt, (x, z) => g.terrain.height(x, z), g.origin.x, g.origin.z, this.smokeLight(sky));
    this.fx.beginStreaks();
    const ox = g.origin.x, oz = g.origin.z;
    for (let i = 0; i < this.tracerN; i++) {
      const k = i * 6;
      // J.4: from the visual muzzle along the shot, 8 m, one frame, faint
      const vis = this.muzzleWorld(p.id, fp, this.tmpV, this.tmpV2);
      const sx = vis ? this.tmpV.x : this.tracers[k]!, sy = vis ? this.tmpV.y : this.tracers[k + 1]!, sz = vis ? this.tmpV.z : this.tracers[k + 2]!;
      const L = FX.streakLenM;
      this.fx.addStreak(sx - ox, sy, sz - oz, sx + this.tracers[k + 3]! * L - ox, sy + this.tracers[k + 4]! * L, sz + this.tracers[k + 5]! * L - oz, false, FX.streakAlpha);
    }
    this.tracerN = 0;
    if (this.goldenStreaks) {
      const s = this.sim.store;
      for (let i = 0; i < s.count; i++) {
        const k = s.live[i]!;
        const vx = s.vx[k]!, vy = s.vy[k]!, vz = s.vz[k]!;
        const sp = Math.hypot(vx, vy, vz) || 1, L = FX.goldenLenM / sp;
        this.fx.addStreak(s.px[k]! - vx * L - ox, s.py[k]! - vy * L, s.pz[k]! - vz * L - oz, s.px[k]! - ox, s.py[k]!, s.pz[k]! - oz, true, 1);
      }
    }
    this.fx.endStreaks();
    this.targets?.update(wdt);

    // --- HUD
    const st = this.hudState();
    this.hud.update({
      spreadRad: st.spread_rad, vfovDeg: rig.camera.fov, ads: out?.ads ?? 0, firstPerson: fp, drawn: carry > 0.5,
      blocked: rig.mode === 'tp' && carry > 0.5 && this.blockedShot(), gilded: this.ghGrade, dt,
    });
    if (!g.api.hud) this.hud.updateAmmo(st);
    // --- sound listener
    rig.aimForward(this.fwdTmp);
    this.sound.listener(rig.pos, this.fwdTmp, UP);
  }
  goldenStreaks = false;
  private userZoom: number | null = null;
  private userShoulder = 0.55;
  /** The Gilded Hour (rules): state, config, the Nerve port and this step's modifiers. */
  readonly gh: GildedState = createGildedHour();
  ghCfg: GildedConfig = { tier: 1, preset: 'hand' };
  /** Systems owns the player's Nerve pool; until a feature publishes it, a plain pool stands in (lab: P refills). */
  nerve: NervePool = simpleNervePool(100, 100);
  ghMods: GildedModifiers | null = null;
  private ghShots: { id: string; onTick: boolean }[] = [];
  private ghGrade = 0;
  /** Ballistics shot id -> rules shot id, for resolveShot (player shots only). */
  readonly pendingShots = new Map<number, string>();
  private vmGun: GunModel | null = null;

  private smokeLight(sky: Game['sky']): THREE.Color {
    const c = this.lightTmp;
    c.copy(sky.hemi.color).multiplyScalar(sky.hemi.intensity * 0.55);
    c.r += sky.sun.color.r * sky.sun.intensity * 0.28; c.g += sky.sun.color.g * sky.sun.intensity * 0.28; c.b += sky.sun.color.b * sky.sun.intensity * 0.28;
    c.r = Math.min(1.15, c.r + 0.06); c.g = Math.min(1.15, c.g + 0.06); c.b = Math.min(1.15, c.b + 0.06);
    return c;
  }
  private readonly lightTmp = new THREE.Color();

  /** Revolvers keep their empties until the reload; everything else throws a case per shot (lever, bolt, pump, semi). */
  private caseOnShot(shooterId: number): boolean {
    const rec = this.shooters.get(shooterId);
    const w = rec ? this.mainWeapon(rec) : null;
    const at = w ? this.arsenals.catalog.weapons[w.defId]?.action_type : '';
    return at === 'semi_auto_pistol' || at === 'crank_gun';
  }

  private ejectCase(shooterId: number, fp: boolean, fallback: Vec3): void {
    const rig = this.game.cameraRig;
    const q = rig.camera.quaternion;
    const right = this.tmpV2.set(1, 0, 0).applyQuaternion(q);
    const r = { x: right.x, y: right.y, z: right.z };
    const up = { x: 0, y: 1, z: 0 };
    const f = rig.aimForward(this.fwdTmp);
    const back = { x: -f.x * 0.3, y: 0, z: -f.z * 0.3 };
    let pos = fallback;
    if (shooterId === this.player.id && fp && this.vm.anchorView('ejection', this.tmpV)) {
      this.tmpV.applyMatrix4(rig.camera.matrixWorld);
      pos = { x: this.tmpV.x + this.game.origin.x, y: this.tmpV.y, z: this.tmpV.z + this.game.origin.z };
    }
    this.fx.ejectCase(pos, r, up, back);
  }

  /** World position of a shooter's visual muzzle (viewmodel in first person, hand model otherwise). */
  private muzzleWorld(id: number, fp: boolean, out: THREE.Vector3, dir: THREE.Vector3): boolean {
    const g = this.game;
    if (id === this.player.id && fp) {
      if (!this.vm.muzzleView(out, dir)) return false;
      // view space -> world: the viewmodel camera sits at the main camera with identity orientation
      out.z *= 0.92; // the narrower viewmodel FOV puts it a touch further out on screen
      out.applyMatrix4(g.cameraRig.camera.matrixWorld);
      out.x += g.origin.x; out.z += g.origin.z;
      return true;
    }
    const rec = this.shooters.get(id);
    const m = rec?.held?.inHand?.anchors.muzzle;
    if (!m) return false;
    m.getWorldPosition(out);
    out.x += g.origin.x; out.z += g.origin.z;
    return true;
  }

  /** The E.6 blocked-shot test: eye-line origin to the aim point, first 2 m. */
  private blockedShot(): boolean {
    const eye = this.eyeTmp;
    this.playerEye(eye, 0, 0);
    const a = this.tpAimAngles(eye);
    const cp = Math.cos(a.pitch);
    const body = this.game.player.components.body?.collider;
    const d = this.game.physics.raycast(eye.x, eye.y, eye.z, Math.sin(a.yaw) * cp, Math.sin(a.pitch), -Math.cos(a.yaw) * cp, THIRD_PERSON.blockedTestM, body);
    return d !== null;
  }

  /** Make sure the right gun models exist (viewmodel copy and third-person copies). */
  refreshModels(rec: ShooterRec): void {
    const cat = this.arsenals.catalog;
    const main = this.mainWeapon(rec);
    const id = main?.defId ?? null;
    if (rec.modelFor !== id) {
      rec.modelFor = id;
      const def = id ? cat.weapons[id] : null;
      const info = def ? { category: def.category, handedness: def.handedness, barrel_length_m: def.barrel_length_m } : null;
      if (rec.held) rec.held.setInHand(id && info ? this.models.build(id, info, rec.id) : null);
      if (rec.isPlayer) {
        this.vmGun = id && info ? this.models.build(id, info, 1) : null;
        this.vm.setGun(this.vmGun, def?.handedness === 'two_handed');
      }
    }
    // holstered copies for the slots not in hand (hip and back), built once per weapon
    if (rec.held) {
      for (const slot of ['right_hip', 'left_hip', 'back_a', 'back_b'] as HolsterSlot[]) {
        const w = rec.arms.loadout.slots[slot];
        const key = `${slot}:${w?.defId ?? ''}`;
        const have = rec.held.holsters.get(slot);
        if (!w) { if (have) rec.held.setHolstered(slot, null, 'hip'); continue; }
        if (!have || (have.meta as { _key?: string })._key !== key) {
          const def = cat.weapons[w.defId]!;
          const m = this.models.build(w.defId, { category: def.category, handedness: def.handedness, barrel_length_m: def.barrel_length_m }, rec.id + 7);
          (m.meta as { _key?: string })._key = key;
          rec.held.setHolstered(slot, m, slot.startsWith('back') ? 'back' : 'hip');
        }
        const inHand = (slot === rec.arms.main || slot === rec.arms.off) && rec.pose?.carry !== 'holstered';
        rec.held.setHolsterVisible(slot, !inHand && !(rec.isPlayer && this.game.cameraRig.mode === 'fp' && slot.startsWith('back')));
      }
    }
  }

  private poseThirdPerson(rec: ShooterRec, firstPerson: boolean): void {
    const held = rec.held;
    if (!held) return;
    this.refreshModels(rec);
    const pose = rec.pose;
    const carry = pose ? (pose.carry === 'ready' ? 1 : pose.carry === 'holstered' ? 0 : pose.carry === 'drawing' ? pose.carryProgress : 1 - pose.carryProgress) : 0;
    if (held.inHand) {
      held.inHand.root.visible = carry > 0.3 && !firstPerson;
      if (pose) this.posePart(held.inHand, pose);
    }
    if (firstPerson) return;
    const e = this.game.world.entities.get(rec.id);
    if (!e) return;
    const def = this.mainWeapon(rec) ? this.arsenals.catalog.weapons[this.mainWeapon(rec)!.defId] : null;
    let pitch = 0, yawRel = 0;
    if (rec.isPlayer) { pitch = this.game.cameraRig.pitch; yawRel = wrap(this.game.cameraRig.yaw - e.transform.yaw); }
    else if (rec.intent) { const d = rec.intent.aimDir; pitch = Math.asin(Math.max(-1, Math.min(1, d.y))); yawRel = wrap(Math.atan2(-d.x, -d.z) - e.transform.yaw); }
    const raise = Math.max(rec.out?.ads ?? 0, rec.sinceShot < 0.6 ? 1 : 0, rec.isPlayer ? 0.55 : 0.4);
    held.applyPose({ carry, raise, pitch, yawRel: Math.max(-0.8, Math.min(0.8, yawRel)), twoHanded: def?.handedness === 'two_handed', reloading: !!pose?.reloading, kick: rec.out?.visualKick_m ?? 0 });
  }

  /** Drive the model's named moving parts from the rules' normalised pose. */
  private posePart(m: GunModel | null, pose: WeaponPose): void {
    if (!m || m.placeholder) return;
    for (const k in pose.parts) m.setPart(k, pose.parts[k]!);
    if (pose.cylinderIndex !== undefined) m.setPart('cylinder', (pose.cylinderIndex + (pose.cylinderRotation ?? 0)));
  }

  // ------------------------------------------------------------------ HUD state and API

  hudState(rec: ShooterRec = this.player): WeaponHudState {
    const w = this.mainWeapon(rec);
    const s = this.hudTmp;
    const cat = this.arsenals.catalog;
    if (!w) {
      s.weaponId = null; s.name = ''; s.loaded = 0; s.capacity = 0; s.reserve = 0; s.ammoId = null; s.aiming = false; s.reloading = false; s.spread_rad = 0;
      return s;
    }
    const def = cat.weapons[w.defId]!;
    s.weaponId = w.defId;
    s.name = def.name;
    s.loaded = roundsInGun(w);
    s.capacity = capacityOf(def, w.mods);
    s.ammoId = w.ammoId;
    s.reserve = w.ammoId ? rec.arms.loadout.ammo[w.ammoId] ?? 0 : 0;
    s.aiming = (rec.out?.ads ?? 0) > 0.5;
    s.reloading = !!rec.pose?.reloading;
    s.spread_rad = (this.currentSpreadDeg(rec) * Math.PI) / 180;
    s.gildedHour.active = !!this.ghMods?.active;
    s.gildedHour.charge = this.nerve.value() / Math.max(1, this.nerve.cap());
    return s;
  }
  private readonly hudTmp: WeaponHudState = { weaponId: null, name: '', loaded: 0, capacity: 0, reserve: 0, ammoId: null, aiming: false, reloading: false, spread_rad: 0, gildedHour: { active: false, charge: 0 } };

  /** Current spread cone (deg) for the crosshair: the rules' spread for the present stance, ADS and bloom. */
  currentSpreadDeg(rec: ShooterRec): number {
    const w = this.mainWeapon(rec);
    if (!w) return 0;
    return spreadFor(this, rec, w);
  }

  api(): GunplayApi {
    return {
      equip: (entityId, weaponId, options) => {
        const rec = this.addShooter(entityId, entityId === this.game.player.id);
        this.giveWeapon(rec, weaponId, { ...(options?.ammoId ? { ammoId: options.ammoId } : {}), ...(options?.rounds !== undefined ? { rounds: options.rounds } : {}), ...(options?.upgrades ? { upgrades: options.upgrades } : {}), select: true });
      },
      unequip: (entityId) => {
        const rec = this.shooters.get(entityId);
        if (!rec) return;
        rec.arms.main = null; rec.arms.off = null; rec.arms.pending = null; rec.arms.leaving = [];
        this.refreshModels(rec);
        this.game.events.emit('weapon:equipped', { entityId, weaponId: null });
      },
      setIntent: (entityId, intent) => {
        const rec = this.shooters.get(entityId) ?? this.addShooter(entityId, false);
        rec.intent = intent;
      },
      hud: () => this.hudState(),
      muzzle: (entityId) => {
        const rec = this.shooters.get(entityId);
        if (!rec || !this.mainWeapon(rec)) return null;
        const fp = entityId === this.player.id && this.game.cameraRig.mode === 'fp';
        if (!this.muzzleWorld(entityId, fp, this.tmpV, this.tmpV2)) return null;
        const d = rec.out?.aimDir ?? { x: 0, y: 0, z: -1 };
        return { pos: { x: this.tmpV.x, y: this.tmpV.y, z: this.tmpV.z }, dir: { x: d.x, y: d.y, z: d.z } };
      },
      setMountSway: (entityId, sway) => {
        const rec = this.shooters.get(entityId);
        if (rec) rec.mountSway = sway;
      },
    };
  }

  /** Lab and test statistics. */
  stats(): Record<string, number> {
    return { live: liveCount(this.sim), ballisticsMs: this.ballisticsMs, segments: this.worldQuery.segments, ...this.fx.stats() };
  }
}

import { spreadDeg as rulesSpreadDeg, defaultEnv } from '@rules/weapons';
function spreadFor(gp: Gunplay, rec: ShooterRec, w: WeaponState): number {
  const def = gp.arsenals.catalog.weapons[w.defId]!;
  if (!def.spread) return 0;
  const env = gp.envTmp;
  Object.assign(env, defaultEnv());
  env.ads = rec.out?.ads ?? 0;
  const ammo = w.ammoId ? gp.arsenals.catalog.ammo[w.ammoId] ?? null : null;
  return rulesSpreadDeg(def, w.mods, w.condition, w.bloom ?? 0, env, ammo);
}

export interface Gunplay { envTmp: ReturnType<typeof defaultEnv> }
Gunplay.prototype.envTmp = defaultEnv();

class GunplaySystem implements System<Game> {
  readonly name = 'gunplay';
  constructor(private readonly gp: Gunplay) {}
  fixedUpdate(_g: Game, dt: number): void { this.gp.fixedStep(dt); }
  frameUpdate(_g: Game, dt: number, alpha: number): void { this.gp.frameUpdate(dt, alpha); }
}

const UP = { x: 0, y: 1, z: 0 };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const easeAds = (a: number) => a * a * (3 - 2 * a);
/** Smooth value noise in [-1, 1] (sum of sines: cheap and continuous). */
function smoothNoise(t: number, seed: number): number {
  return (Math.sin(t * 1.0 + seed) * 0.5 + Math.sin(t * 2.3 + seed * 1.7) * 0.3 + Math.sin(t * 4.1 + seed * 2.9) * 0.2);
}
/** Map the rules' impact family onto our effect material table. */
function fxMaterial(fx: string, material: string): string {
  switch (fx) {
    case 'dirt': return material === 'adobe' ? 'adobe' : 'dirt';
    case 'wood': return material === 'hardwood' ? 'hardwood' : 'wood';
    case 'metal': return 'metal';
    case 'stone': return material === 'brick' ? 'brick' : 'stone';
    case 'figure': return 'flesh';
    default: return fx;
  }
}
