/**
 * The movement feature's per-figure logic, run inside the engine's CharacterMovementSystem through its hooks:
 *   sense  (before the motor)  water depth, downed status, verbs that need the world: vault / hop / climb,
 *                              ladders, shelter snap / edges / vault-over, auto-vault
 *   after  (after the body)    events (footsteps, jump, land, stance), fall damage, stamina, camera trauma
 * It also implements MovementApi. Works for every figure with motor + motorInput + body, player or not.
 */
import type { Game } from '../../game/game';
import type { CharacterEntity, CharacterHooks } from '../../game/player';
import {
  DEFAULT_MOTOR, applyImpulse, beginClimb, beginTraverse, endShelter, fallDamageFraction, lockMotor, motorStance,
  type MotorParams, type MotorState, type ShelterState,
} from '../../sim/characterMotor';
import { TerrainSample } from '../../sim/terrain';
import type { Vec3 } from '../../sim/math';
import type { MovementApi, MovementState, ShelterInfo, Stance } from './api';
import { featureNumbers, PLAYER_MOTOR } from './params';
import { findClimbable, findLedge, findShelter, Prober, updateShelterEdges, type LedgeResult } from './probes';
import { DEFAULT_SETTINGS, type MovementSettings } from './settings';
import { defaultStamina, type StaminaSource } from './stamina';
import { WaterMap } from './water';

const NUM = featureNumbers();

/** Footstep surface from region biome keywords when walking on terrain. */
export function surfaceFor(biome: string | undefined, road: number, rail: number, altitude: number): string {
  if (rail > 0.5) return 'gravel';
  if (road > 0.5) return 'dirt_road';
  const b = biome ?? '';
  if (/desert|mesa|canyon|beach/.test(b)) return 'sand';
  if (/alpine|mountain|peaks/.test(b)) return altitude > 900 ? 'snow' : 'stone';
  if (/swamp|bayou|marsh|delta/.test(b)) return 'mud';
  if (/conifer|pine/.test(b)) return 'needles';
  if (/forest|wood/.test(b)) return 'leaves';
  if (/prairie|farm|orchard|grass|meadow|valley/.test(b)) return 'grass';
  return 'dirt';
}

export class MovementRuntime implements CharacterHooks, MovementApi {
  readonly name = 'movement';
  readonly settings: MovementSettings = { ...DEFAULT_SETTINGS };
  readonly water: WaterMap;
  readonly prober: Prober;
  stamina: StaminaSource = defaultStamina();
  /** Camera trauma 0..1 (the camera feel system reads and decays it). */
  trauma = 0;
  /** Set by the camera feel system: last landing impact for the dip. */
  landImpact = 0;
  /** Last ledge probe per entity (lab / tests). */
  readonly lastLedge = new Map<number, LedgeResult>();
  /** Per-step CPU cost of the hooks, ms (smoothed). */
  costMs = 0;
  private stances = new Map<number, Stance>();
  private wq = { surface: -Infinity, bottom: 0 };
  private ts: TerrainSample;
  private feet: Vec3 = { x: 0, y: 0, z: 0 };

  constructor(private g: Game) {
    this.water = new WaterMap(g.terrain);
    this.ts = new TerrainSample(g.terrain.regions.length);
    this.prober = new Prober(g.physics);
  }

  private ent(id: number): CharacterEntity | null {
    const e = this.g.world.entities.get(id);
    if (!e || !e.components.motor || !e.components.motorInput || !e.components.body) return null;
    return e as CharacterEntity;
  }
  private params(m: MotorState): MotorParams { return m.params ?? DEFAULT_MOTOR; }

  // ------------------------------------------------------------------ hooks
  sense(g: Game, e: CharacterEntity, _dt: number): void {
    const t0 = performance.now();
    const { motor: m, motorInput: inp, body } = e.components;
    const p = this.params(m);
    const feet = e.transform.pos;
    // water
    const w = this.water.query(feet.x, feet.z, this.wq);
    const env = m.env;
    if (w.surface > -Infinity) {
      env.waterAboveFeet = w.surface - feet.y;
      const groundUnder = Number.isFinite(env.groundDist) ? feet.y - env.groundDist : w.bottom;
      env.waterDepth = env.waterAboveFeet > 0 ? w.surface - Math.max(w.bottom, Math.min(groundUnder, feet.y)) : 0;
      if (m.mode === 'swim') env.waterDepth = w.surface - Math.max(w.bottom, Number.isFinite(env.groundDist) ? feet.y - env.groundDist : w.bottom);
    } else { env.waterAboveFeet = 0; env.waterDepth = 0; }
    // downed by the characters feature
    const ch = g.api.characters;
    if (ch) { const st = ch.status(e.id); m.downed = !!st && (!st.alive || st.downed); }

    const mag = Math.min(1, Math.hypot(inp.moveX, inp.moveY));
    const sin = Math.sin(inp.viewYaw), cos = Math.cos(inp.viewYaw);
    let wx = inp.moveX * cos - inp.moveY * sin, wz = -inp.moveX * sin - inp.moveY * cos;
    const wl = Math.hypot(wx, wz); if (wl > 1e-6) { wx /= wl; wz /= wl; }
    const free = m.lockLeft <= 0 && m.mode !== 'stagger' && m.mode !== 'down' && m.mode !== 'traverse';
    const speed = Math.hypot(m.vel.x, m.vel.z);
    const consumeJump = () => { inp.jump = false; m.jumpBufferLeft = 0; };

    // ---- shelter
    if (m.mode === 'shelter' && m.shelter) {
      const sh = m.shelter;
      const upd = updateShelterEdges(this.prober, body, feet, sh.nx, sh.nz, sh.peekOffset);
      if (!upd) endShelter(m);
      else {
        sh.canNeg = upd.canNeg; sh.canPos = upd.canPos;
        sh.nx = sh.nx * 0.7 + upd.nx * 0.3; sh.nz = sh.nz * 0.7 + upd.nz * 0.3;
        const l = Math.hypot(sh.nx, sh.nz) || 1; sh.nx /= l; sh.nz /= l;
        sh.edge = !upd.canNeg ? -1 : !upd.canPos ? 1 : 0;
        // vault over low shelter: jump while pushing toward it
        if (inp.jump && sh.kind === 'low' && mag > 0.3 && -(wx * sh.nx + wz * sh.nz) > 0.5) {
          const res = this.ledge(e, -sh.nx, -sh.nz, speed, false);
          if (res.traverse) { endShelter(m); beginTraverse(m, res.traverse); consumeJump(); }
        }
      }
    } else if (inp.shelter && free && m.grounded && (m.mode === 'ground' || m.mode === 'slide' || m.mode === 'roll')) {
      // ---- duck behind: one press snaps in from up to 2.5 m
      const spot = findShelter(this.prober, body, feet, inp.viewYaw, NUM.shelterRange, NUM.lowCoverMax, p.crouchHeight);
      if (spot) {
        const dur = Math.min(0.4, Math.max(0.1, spot.dist / p.shelterEnterSpeed));
        const sh: ShelterState = { kind: spot.kind, nx: spot.nx, nz: spot.nz, canNeg: true, canPos: true, edge: 0, peek: 0, peekOffset: 0, time: 0, coverHandle: spot.coverHandle };
        m.shelter = sh;
        m.crouching = spot.kind === 'low';
        beginTraverse(m, {
          kind: 'shelter_in', t: 0, dur, commit: 0, canDrop: false, dirX: 0, dirZ: 0, facing: Math.atan2(spot.nx, spot.nz),
          keys: [{ t: 0, x: 0, y: 0, z: 0 }, { t: 1, x: spot.x - feet.x, y: spot.y - feet.y, z: spot.z - feet.z }],
          exitVel: { x: 0, y: 0, z: 0 }, then: 'shelter',
        });
        inp.shelter = false;
      }
    }

    // ---- ledges and ladders: only with jump pressed while moving toward them (or auto-vault at sprint)
    if (free && m.mode !== 'shelter' && m.mode !== 'climb' && m.mode !== 'swim' || (m.mode === 'swim' && inp.jump)) {
      const jumpNow = inp.jump || (m.jumpBufferLeft > 0 && !m.grounded);
      const toward = mag > 0.3;
      if (jumpNow && toward) {
        const lad = findClimbable(this.prober, body, feet, wx, wz);
        if (lad) { beginClimb(m, lad.nx, lad.nz); consumeJump(); }
        else {
          const res = this.ledge(e, wx, wz, speed, !m.grounded);
          if (res.traverse) { beginTraverse(m, res.traverse); consumeJump(); }
        }
      } else if (!m.grounded && m.mode === 'air' && inp.jumpHeld !== false && toward && m.airTime > 0.05 && m.vel.y < 4) {
        // catch a ledge in the air while jump is held
        const lad = findClimbable(this.prober, body, feet, wx, wz);
        if (lad) beginClimb(m, lad.nx, lad.nz);
        else {
          const res = this.ledge(e, wx, wz, speed, true);
          if (res.traverse && res.kind !== 'vault') beginTraverse(m, res.traverse);
        }
      } else if (this.settings.autoVault && e.components.localPlayer && m.grounded && m.sprinting && speed > 5.5 && m.mode === 'ground') {
        const quick = this.prober.cast(feet.x, feet.y + 0.6, feet.z, wx, 0, wz, body.p.radius + 0.7, body.collider);
        if (quick) {
          const res = findLedge(this.prober, body, feet, wx, wz, p, { ...this.ledgeOpts(m, feet, speed, false), vaultOnly: true });
          if (res.traverse) beginTraverse(m, res.traverse);
        }
      }
    }

    // ---- on a ladder: reach the top -> climb over; lose it -> let go
    if (m.mode === 'climb') {
      const dx = -m.climbNx, dz = -m.climbNz;
      const chest = findClimbable(this.prober, body, feet, dx, dz, [1.5]);
      const low = findClimbable(this.prober, body, feet, dx, dz, [0.4, 0.9]);
      if (!chest && inp.moveY > 0.2) {
        const res = findLedge(this.prober, body, feet, dx, dz, p, { ...this.ledgeOpts(m, feet, 0, true), groundY: feet.y - 0.3 });
        if (res.traverse) { res.traverse.kind = 'ladder_top'; beginTraverse(m, res.traverse); }
        else if (!low) { m.mode = 'air'; m.modeTime = 0; m.events.push('ladder_off'); }
        else inp.moveY = 0; // hold at the top of a ladder with nothing to climb onto
      } else if (!chest && !low) { m.mode = 'air'; m.modeTime = 0; m.events.push('ladder_off'); }
    }
    this.costMs += (performance.now() - t0 - this.costMs) * 0.05;
  }

  private ledgeOpts(m: MotorState, feet: Vec3, speed: number, airborne: boolean) {
    return {
      groundY: airborne ? feet.y - Math.max(0, m.airY) : feet.y, airborne, speed,
      vaultMin: NUM.vaultMin, vaultMax: NUM.vaultMax, vaultDepthMax: NUM.vaultDepthMax, climbMax: NUM.climbMax,
      ahead: NUM.ledgeAhead, angleDeg: NUM.ledgeAngleDeg,
    };
  }

  private ledge(e: CharacterEntity, dx: number, dz: number, speed: number, airborne: boolean): LedgeResult {
    const m = e.components.motor;
    const res = findLedge(this.prober, e.components.body, e.transform.pos, dx, dz, this.params(m), this.ledgeOpts(m, e.transform.pos, speed, airborne));
    this.lastLedge.set(e.id, res);
    return res;
  }

  after(g: Game, e: CharacterEntity, dt: number): void {
    const { motor: m } = e.components;
    const p = this.params(m);
    const pos = e.transform.pos;
    const isPlayer = !!e.components.localPlayer;
    for (const ev of m.events) {
      if (ev === 'foot_l' || ev === 'foot_r') {
        const sp = Math.hypot(m.vel.x, m.vel.z);
        const pace = m.crouching ? 'crouch' : sp > p.runSpeed + 0.3 ? 'sprint' : sp > (p.walkSpeed + p.jogSpeed) / 2 ? 'run' : 'walk';
        g.events.emit('move:footstep', { entityId: e.id, point: { x: pos.x, y: pos.y, z: pos.z }, surface: this.surface(e), pace, foot: ev === 'foot_l' ? 'l' : 'r' });
      } else if (ev === 'jump') {
        g.events.emit('move:jump', { entityId: e.id });
      } else if (ev === 'land' && m.landing) {
        const L = m.landing;
        const st = g.api.characters?.status(e.id);
        const maxHp = st?.maxHealth ?? NUM.healthBase;
        const hp = L.damage * maxHp;
        if (hp > 0 && g.api.characters) {
          g.api.characters.damage({ targetId: e.id, zone: 'torso', damage: hp, kind: 'fall', point: { x: pos.x, y: pos.y, z: pos.z }, direction: { x: 0, y: -1, z: 0 } });
        }
        g.events.emit('move:land', { entityId: e.id, speed_mps: L.speed, damage: hp });
        if (isPlayer) {
          const k = L.kind === 'tumble' ? 0.55 : L.kind === 'hard' ? 0.3 : L.kind === 'water' ? 0.12 : L.kind === 'roll' ? 0.12 : Math.min(0.08, L.speed * 0.01);
          this.shake(k);
          this.landImpact = Math.max(this.landImpact, L.kind === 'water' ? 0.4 : L.speed);
        }
        if (L.kind !== 'soft' && L.kind !== 'water') g.events.emit('move:footstep', { entityId: e.id, point: { x: pos.x, y: pos.y, z: pos.z }, surface: this.surface(e), pace: 'run', foot: 'l' });
      } else if (ev === 'roll' && isPlayer) {
        this.stamina.spend('dive_roll');
      } else if ((ev === 'knockdown') && isPlayer) {
        this.shake(0.4);
      }
    }
    const stance = this.stanceOf(e);
    if (this.stances.get(e.id) !== stance) {
      this.stances.set(e.id, stance);
      g.events.emit('move:stance', { entityId: e.id, stance });
    }
    if (isPlayer) {
      const sp = Math.hypot(m.vel.x, m.vel.z);
      this.stamina.tick(dt, {
        sprinting: m.sprinting && sp > p.runSpeed * 0.8 && m.mode === 'ground',
        swimming: m.mode === 'swim', fastSwimming: m.mode === 'swim' && m.tier === 'fast_swim',
        submerged: m.mode === 'swim' && m.env.waterAboveFeet > 1.65,
      });
    }
  }

  surface(e: CharacterEntity): string {
    const m = e.components.motor;
    if (m.env.waterAboveFeet > 0.05) return 'water';
    if (m.env.groundTag !== 'terrain' && m.env.groundTag !== 'none') return m.env.groundMaterial || 'wood';
    const p = e.transform.pos;
    const s = this.g.terrain.sample(p.x, p.z, this.ts);
    return surfaceFor(this.g.terrain.biome(p.x, p.z).biome ?? this.g.terrain.biome(p.x, p.z).id, s.road, s.rail, p.y);
  }

  private stanceOf(e: CharacterEntity): Stance {
    if (this.g.api.horse?.mountOf(e.id) != null) return 'seated';
    return motorStance(e.components.motor);
  }

  // ------------------------------------------------------------------ MovementApi
  stance(entityId: number): Stance {
    const e = this.ent(entityId);
    return e ? this.stanceOf(e) : 'stand';
  }
  speed(entityId: number): number {
    const m = this.ent(entityId)?.components.motor;
    return m ? Math.hypot(m.vel.x, m.vel.z) : 0;
  }
  grounded(entityId: number): boolean { return !!this.ent(entityId)?.components.motor.grounded; }
  impulse(entityId: number, impulse: Vec3): void {
    const e = this.ent(entityId);
    if (!e) return;
    const dv = applyImpulse(e.components.motor, impulse, this.params(e.components.motor));
    if (e.components.localPlayer) this.shake(Math.min(0.6, dv * 0.06));
  }
  lock(entityId: number, seconds: number, reason: string): void {
    const e = this.ent(entityId);
    if (e) lockMotor(e.components.motor, seconds, reason);
  }
  shake(trauma: number): void {
    if (!(trauma > 0)) return;
    this.trauma = Math.min(1, this.trauma + trauma);
  }
  shelter(entityId: number): { kind: 'low' | 'high'; normal: Vec3 } | null {
    const sh = this.ent(entityId)?.components.motor;
    if (!sh || sh.mode !== 'shelter' || !sh.shelter) return null;
    return { kind: sh.shelter.kind, normal: { x: sh.shelter.nx, y: 0, z: sh.shelter.nz } };
  }
  shelterInfo(entityId: number): ShelterInfo | null {
    const m = this.ent(entityId)?.components.motor;
    if (!m || m.mode !== 'shelter' || !m.shelter) return null;
    const sh = m.shelter;
    const out = sh.kind === 'low' ? sh.peek > 0.5 : Math.abs(sh.peekOffset) > 0.3;
    return { kind: sh.kind, normal: { x: sh.nx, y: 0, z: sh.nz }, peeking: out, edge: sh.edge, exposure: out ? 0.3 : 0, seconds: sh.time };
  }
  state(entityId: number): MovementState | null {
    const e = this.ent(entityId);
    if (!e) return null;
    const m = e.components.motor;
    return {
      stance: this.stanceOf(e), mode: m.mode, speed: Math.hypot(m.vel.x, m.vel.z), vel: { ...m.vel }, grounded: m.grounded,
      tier: m.tier, sprinting: m.sprinting, crouching: m.crouching, aiming: m.aiming, action: m.traverse?.kind ?? null,
      waterDepth: m.env.waterDepth, slopeDeg: m.slopeDeg, locked: m.lockLeft > 0, lockReason: m.lockLeft > 0 ? m.lockReason : null,
      landing: m.landKind, rolling: m.mode === 'roll',
    };
  }
  staminaLevel(): { value: number; cap: number } { return { value: this.stamina.value, cap: this.stamina.cap }; }
  setStaminaSource(src: StaminaSource): void { this.stamina = src; }
  fallDamage(heightM: number, rolled = false): number {
    return fallDamageFraction(heightM, PLAYER_MOTOR, rolled ? PLAYER_MOTOR.rollBonus : 0) * NUM.healthBase;
  }
  addWater(volume: { minX: number; maxX: number; minZ: number; maxZ: number; surfaceY: number; bottomY: number; id: string }): () => void {
    return this.water.add(volume);
  }
  /** Feet of an entity (for tools). */
  feetOf(entityId: number): Vec3 | null {
    const e = this.ent(entityId);
    return e ? e.components.body.feet(this.feet) : null;
  }
}
