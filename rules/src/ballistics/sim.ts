/**
 * The live projectile simulation: firing (zeroing, spread, pellet patterns), the fixed 120 Hz step with swept-segment
 * hit detection, and terminal behaviour (B.6 penetration, B.7 ricochet, flesh over-penetration, thin props,
 * incendiary, explosive, net and thrown rounds). State is plain data plus typed arrays; see snapshot/restore.
 */
import { Rng, type Vec3 } from '../core';
import { baseImpactDamage } from '../damage/formula';
import { POWDER_KEG_DAMAGE, POWDER_KEG_RADIUS_M } from '../damage/tuning';
import { zoneInfo } from '../damage/zones';
import type { ProjectileKind, ProjectileLoad } from './data';
import './events';
import type { ExpireReason, HitOutcome } from './events';
import { material, type MaterialDef } from './materials';
import { makeWorldHit, type NearFigure, type StepContext, type SweepQuery, type WorldHit } from './ports';
import {
  allocSlot,
  createStore,
  freeSlot,
  PF_NONLETHAL,
  PF_PELLET,
  PF_PLAYER,
  PF_RESTING,
  PF_RICOCHETED,
  PF_TRACER,
  restoreStore,
  snapshotStore,
  type ProjectileStore,
  type StoreSnapshot,
} from './store';
import { integrateStep, solveZeroElevation, zeroKey } from './trajectory';
import {
  DESPAWN_BELOW_TERRAIN_M,
  DESPAWN_DISTANCE_FROM_PLAYER_M,
  KEG_BLOCK_HP,
  MAX_INTERACTIONS_PER_SUBSTEP,
  MAX_PENETRATED_SURFACES,
  MAX_SWEEP_HITS,
  NEAR_MISS_RADIUS_M,
  OVERPEN_MIN_J,
  PEN_DEFLECT_BASE_DEG,
  PEN_DEFLECT_PER_COST_DEG,
  PEN_K,
  POOL_CAPACITY,
  RICOCHET_FLATTEN_FRAC,
  RICOCHET_PROB_MAX,
  RICOCHET_SPEED_BASE,
  RICOCHET_SPEED_GAIN,
  RICOCHET_YAW_DEG,
  ROPE_PELLET_HITS_TO_CUT,
  SCOPE_SIGHT_HEIGHT_M,
  SPEED_OF_SOUND_MPS,
  SUBSTEP_S,
  VOLUME_EXIT_MAX_M,
  WIND_SAMPLE_EVERY_SUBSTEPS,
} from './tuning';

const DEG = Math.PI / 180;

/* ------------------------------------------------------------------ state */

export interface BallisticsSim {
  store: ProjectileStore;
  /** Registered loads; projectiles reference them by index. */
  loads: ProjectileLoad[];
  loadIndex: Record<string, number>;
  /** B.3 zero solutions by key (lazily filled). */
  zeroCache: Record<string, number>;
  /** Unconsumed world time, s (0 <= acc < 1/120). */
  accumulatorS: number;
  /** Substeps run since creation. */
  substep: number;
  nextId: number;
  nextShotId: number;
}

export function createBallisticsSim(capacity = POOL_CAPACITY): BallisticsSim {
  return { store: createStore(capacity), loads: [], loadIndex: {}, zeroCache: {}, accumulatorS: 0, substep: 0, nextId: 1, nextShotId: 1 };
}

/** World time of the simulation, s. */
export const simTimeS = (sim: BallisticsSim): number => sim.substep * SUBSTEP_S;

/** Render interpolation factor between the previous (q*) and current (p*) positions. */
export const renderAlpha = (sim: BallisticsSim): number => sim.accumulatorS / SUBSTEP_S;

export interface BallisticsSnapshot {
  store: StoreSnapshot;
  loads: ProjectileLoad[];
  zeroCache: Record<string, number>;
  accumulatorS: number;
  substep: number;
  nextId: number;
  nextShotId: number;
}

/** Plain JSON-safe snapshot, valid mid-flight. */
export function snapshotBallistics(sim: BallisticsSim): BallisticsSnapshot {
  return {
    store: snapshotStore(sim.store),
    loads: sim.loads.map((l) => ({ ...l, effects: { ...l.effects } })),
    zeroCache: { ...sim.zeroCache },
    accumulatorS: sim.accumulatorS,
    substep: sim.substep,
    nextId: sim.nextId,
    nextShotId: sim.nextShotId,
  };
}

export function restoreBallistics(snap: BallisticsSnapshot): BallisticsSim {
  const loads = snap.loads.map((l) => ({ ...l, effects: { ...l.effects } }));
  const loadIndex: Record<string, number> = {};
  loads.forEach((l, i) => (loadIndex[l.key] = i));
  return {
    store: restoreStore(snap.store),
    loads,
    loadIndex,
    zeroCache: { ...snap.zeroCache },
    accumulatorS: snap.accumulatorS,
    substep: snap.substep,
    nextId: snap.nextId,
    nextShotId: snap.nextShotId,
  };
}

/** Register a load (idempotent by key) and return its index. */
export function registerLoad(sim: BallisticsSim, load: ProjectileLoad): number {
  const i = sim.loadIndex[load.key];
  if (i !== undefined) return i;
  sim.loads.push({ ...load, effects: { ...load.effects } });
  return (sim.loadIndex[load.key] = sim.loads.length - 1);
}

/* ------------------------------------------------------------------ firing */

export interface ShotRequest {
  load: ProjectileLoad;
  /** Line-of-sight origin (eye or sight), m. First person: the sight; third person: the E.6 eye-line origin. */
  origin: Vec3;
  /** Line-of-sight direction after sway and recoil, before spread. Need not be unit length. */
  aim: Vec3;
  /** Camera up (defines "up" for zeroing and the sight-height offset). Default world +Y. */
  up?: Vec3;
  /** E.2 sigma: cone half-angle for the shot centre, deg (computed by the weapons module). */
  spreadDeg?: number;
  /** Choke and barrel upgrades on the pellet pattern cone. */
  patternMult?: number;
  /** Upgrade velocity multiplier (barrels): changes the zero solution too. */
  velocityMult?: number;
  /** Bow draw or throw windup factor (D.11, D.12): scales launch speed but not the zero. */
  launchSpeedMult?: number;
  /** Current zero for adjustable sights, m. Default the weapon's. */
  zeroRangeM?: number;
  /** Scoped weapons use a 0.045 m sight height (B.3). */
  scoped?: boolean;
  /** Offset the origin down by the sight height along `up` (first person). Default true. */
  applySightOffset?: boolean;
  ownerId: number;
  /** Seed for the spread and pellet pattern; same seed, same pattern. */
  seed: number;
  /** Force nonlethal (the agency's weapons), in addition to nonlethal ammo. */
  nonlethal?: boolean;
  /** The player's faint streak (J.4). */
  tracer?: boolean;
  isPlayer?: boolean;
  /** Coach Gun both barrels: 2 (pellets x2). */
  pelletCountMult?: number;
  /** Remaining fuse for a cooked blasting stick, s. Default the load's. */
  fuseS?: number;
}

export interface ShotResult {
  shotId: number;
  /** Ids firstId .. firstId + count - 1. */
  firstId: number;
  count: number;
  zeroElevationRad: number;
  /** Launch speed, m/s. */
  speedMps: number;
}

const ZERO_CACHE_MAX = 512;

/** B.3: launch elevation for a load at a zero distance (cached). */
export function zeroElevation(sim: BallisticsSim | null, load: ProjectileLoad, speedMps: number, sightHeightM: number, zeroRangeM: number): number {
  if (!(zeroRangeM > 0)) return 0;
  const key = zeroKey(speedMps, load.kd, sightHeightM, zeroRangeM);
  const hit = sim?.zeroCache[key];
  if (hit !== undefined) return hit;
  let th = solveZeroElevation(speedMps, load.kd, sightHeightM, zeroRangeM);
  if (!Number.isFinite(th)) th = 0;
  if (sim && Object.keys(sim.zeroCache).length < ZERO_CACHE_MAX) sim.zeroCache[key] = th;
  return th;
}

/** Rotate unit vector d by `angle` (rad) away from itself, around the perpendicular axis at azimuth `phi`. */
function coneDir(d: Vec3, angle: number, phi: number, ref: Vec3): Vec3 {
  if (angle === 0) return { x: d.x, y: d.y, z: d.z };
  // Basis perpendicular to d, built from a reference (camera up) so azimuth 0 is "up" on screen.
  let ex = ref.x - d.x * (ref.x * d.x + ref.y * d.y + ref.z * d.z);
  let ey = ref.y - d.y * (ref.x * d.x + ref.y * d.y + ref.z * d.z);
  let ez = ref.z - d.z * (ref.x * d.x + ref.y * d.y + ref.z * d.z);
  let el = Math.hypot(ex, ey, ez);
  if (el < 1e-9) {
    // ref parallel to d: use world X.
    ex = 1 - d.x * d.x;
    ey = -d.x * d.y;
    ez = -d.x * d.z;
    el = Math.hypot(ex, ey, ez) || 1;
  }
  ex /= el;
  ey /= el;
  ez /= el;
  const fx = d.y * ez - d.z * ey;
  const fy = d.z * ex - d.x * ez;
  const fz = d.x * ey - d.y * ex;
  const c = Math.cos(phi);
  const s = Math.sin(phi);
  const ox = ex * c + fx * s;
  const oy = ey * c + fy * s;
  const oz = ez * c + fz * s;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  return { x: d.x * ca + ox * sa, y: d.y * ca + oy * sa, z: d.z * ca + oz * sa };
}

/**
 * Fire one shot: spawns 1 projectile, or one per pellet. Emits projectile_spawned per projectile.
 * Call before stepBallistics in the same frame so a point-blank hit resolves in the firing frame (B.9 item 3).
 */
export function fireShot(sim: BallisticsSim, req: ShotRequest, ctx?: Pick<StepContext, 'bus' | 'playerId'>): ShotResult {
  const load = req.load;
  const li = registerLoad(sim, load);
  const rng = new Rng(req.seed);
  const vZero = load.muzzleVelocityMps * (req.velocityMult ?? 1);
  const speed = vZero * (req.launchSpeedMult ?? 1);
  const sightH = req.scoped ? SCOPE_SIGHT_HEIGHT_M : load.sightHeightM;
  const zeroR = req.zeroRangeM ?? load.zeroRangeM;
  const theta = zeroElevation(sim, load, vZero, sightH, zeroR);

  // Aim basis.
  const al = Math.hypot(req.aim.x, req.aim.y, req.aim.z) || 1;
  const a = { x: req.aim.x / al, y: req.aim.y / al, z: req.aim.z / al };
  const up0 = req.up ?? { x: 0, y: 1, z: 0 };
  const ud = up0.x * a.x + up0.y * a.y + up0.z * a.z;
  let ux = up0.x - a.x * ud;
  let uy = up0.y - a.y * ud;
  let uz = up0.z - a.z * ud;
  const ul = Math.hypot(ux, uy, uz);
  if (ul < 1e-9) {
    ux = 0;
    uy = 0;
    uz = 1;
  } else {
    ux /= ul;
    uy /= ul;
    uz /= ul;
  }
  const u = { x: ux, y: uy, z: uz };
  const ct = Math.cos(theta);
  const st = Math.sin(theta);
  const bore = { x: a.x * ct + ux * st, y: a.y * ct + uy * st, z: a.z * ct + uz * st };
  const off = req.applySightOffset === false ? 0 : sightH;
  const ox = req.origin.x - ux * off;
  const oy = req.origin.y - uy * off;
  const oz = req.origin.z - uz * off;

  // E.2 shot centre: centre-weighted radius |u2 + u3 - 1|.
  const sigma = (req.spreadDeg ?? 0) * DEG;
  const phiC = 2 * Math.PI * rng.next();
  const rC = Math.abs(rng.next() + rng.next() - 1);
  const centre = coneDir(bore, sigma * rC, phiC, u);

  const count = Math.max(1, Math.round(load.projectilesPerShot * (load.projectilesPerShot > 1 ? (req.pelletCountMult ?? 1) : 1)));
  const cone = load.patternDeg * (req.patternMult ?? 1) * DEG;
  const shotId = sim.nextShotId++;
  const firstId = sim.nextId;
  const s = sim.store;
  let flags = 0;
  if (req.isPlayer) flags |= PF_PLAYER;
  if (req.tracer) flags |= PF_TRACER;
  if (req.nonlethal || load.nonlethal) flags |= PF_NONLETHAL;
  if (count > 1 || load.kind === 'pellet') flags |= PF_PELLET;
  for (let k = 0; k < count; k++) {
    let dir = centre;
    if (count > 1) {
      // Pellets: uniform disk, r = sqrt(u2).
      const phi = 2 * Math.PI * rng.next();
      const r = Math.sqrt(rng.next());
      dir = coneDir(centre, cone * r, phi, u);
    }
    const projSeed = Math.floor(rng.next() * 4294967296) >>> 0;
    let slot = allocSlot(s);
    if (slot < 0) {
      slot = recycleOldest(sim, ctx?.playerId ?? -1, ctx?.bus ?? null);
      if (slot < 0) break;
    }
    const id = sim.nextId++;
    s.id[slot] = id;
    s.shotId[slot] = shotId;
    s.px[slot] = s.qx[slot] = ox;
    s.py[slot] = s.qy[slot] = oy;
    s.pz[slot] = s.qz[slot] = oz;
    s.vx[slot] = dir.x * speed;
    s.vy[slot] = dir.y * speed;
    s.vz[slot] = dir.z * speed;
    s.kd[slot] = load.kd;
    s.mass[slot] = load.massKg;
    s.diam[slot] = load.diameterM;
    s.pen[slot] = load.penetrationMult;
    s.age[slot] = 0;
    s.ttl[slot] = load.ttlS;
    s.fuse[slot] = load.explosive && load.fuseS > 0 ? (req.fuseS ?? load.fuseS) : 0;
    s.dist[slot] = 0;
    s.wx[slot] = s.wy[slot] = s.wz[slot] = 0;
    s.ownerId[slot] = req.ownerId;
    s.lastTarget[slot] = -1;
    s.ignoreCollider[slot] = -1;
    s.spawnStep[slot] = sim.substep;
    s.load[slot] = li;
    s.flags[slot] = flags;
    s.bounces[slot] = 0;
    s.surfaces[slot] = 0;
    s.ignoreTtl[slot] = 0;
    s.pellet[slot] = k;
    s.rng[slot] = projSeed;
    ctx?.bus?.emit('projectile_spawned', {
      id,
      shotId,
      pelletIndex: k,
      pelletCount: count,
      ownerId: req.ownerId,
      weaponId: load.weaponId,
      ammoId: load.ammoId,
      kind: load.kind,
      pos: { x: ox, y: oy, z: oz },
      vel: { x: s.vx[slot]!, y: s.vy[slot]!, z: s.vz[slot]! },
      speedMps: speed,
      tracer: !!req.tracer,
      tracerVisible: load.tracerVisible,
      nonlethal: (flags & PF_NONLETHAL) !== 0,
      zeroElevationRad: theta,
      timeS: simTimeS(sim),
    });
  }
  return { shotId, firstId, count: sim.nextId - firstId, zeroElevationRad: theta, speedMps: speed };
}

/** B.8: when full, recycle the oldest non-player projectile (or the oldest of all if every one is the player's). */
function recycleOldest(sim: BallisticsSim, playerId: number, bus: StepContext['bus'] | null): number {
  const s = sim.store;
  let best = -1;
  let bestAny = -1;
  for (let i = 0; i < s.count; i++) {
    const slot = s.live[i]!;
    if (bestAny < 0 || s.spawnStep[slot]! < s.spawnStep[bestAny]!) bestAny = slot;
    const isPlayer = (s.flags[slot]! & PF_PLAYER) !== 0 || s.ownerId[slot] === playerId;
    if (!isPlayer && (best < 0 || s.spawnStep[slot]! < s.spawnStep[best]!)) best = slot;
  }
  const victim = best >= 0 ? best : bestAny;
  if (victim < 0) return -1;
  expire(sim, victim, 'recycled', bus ?? null);
  return allocSlot(s);
}

/* ------------------------------------------------------------------ stepping */

/** Module scratch (never part of state). */
const HITS: WorldHit[] = Array.from({ length: MAX_SWEEP_HITS }, makeWorldHit);
const NEAR: NearFigure[] = Array.from({ length: 32 }, () => ({ id: -1, x: 0, y: 0, z: 0, isPlayer: false }));
const Q: SweepQuery = { ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0, dx: 0, dy: 0, dz: 0, length: 0, ownerId: -1, projectileId: -1, radiusM: 0 };
const INT = new Float64Array(6);
const WIND = new Float64Array(3);
const RNG = new Rng(1);

/**
 * Advance by dt seconds of world time (time-scaled during the Gilded Hour). Runs whole 120 Hz substeps and keeps the
 * remainder, so results do not depend on how time is batched. Returns the number of substeps run.
 */
export function stepBallistics(sim: BallisticsSim, dt: number, ctx: StepContext): number {
  if (!(dt > 0)) return 0;
  sim.accumulatorS += dt;
  let n = 0;
  while (sim.accumulatorS >= SUBSTEP_S - 1e-9) {
    sim.accumulatorS -= SUBSTEP_S;
    substep(sim, ctx);
    n++;
  }
  if (sim.accumulatorS < 0) sim.accumulatorS = 0;
  return n;
}

/** Run exactly one 120 Hz substep. */
export function substep(sim: BallisticsSim, ctx: StepContext): void {
  sim.substep++;
  const s = sim.store;
  const windTick = sim.substep % WIND_SAMPLE_EVERY_SUBSTEPS === 0;
  let i = 0;
  while (i < s.count) {
    const slot = s.live[i]!;
    if (updateOne(sim, slot, ctx, windTick)) i++;
    // else: swap-removed; the slot now at i is new and must be processed too.
  }
}

function expire(sim: BallisticsSim, slot: number, reason: ExpireReason, bus: StepContext['bus'] | null): void {
  const s = sim.store;
  bus?.emit('projectile_expired', {
    id: s.id[slot]!,
    shotId: s.shotId[slot]!,
    ownerId: s.ownerId[slot]!,
    reason,
    pos: { x: s.px[slot]!, y: s.py[slot]!, z: s.pz[slot]! },
    timeS: simTimeS(sim),
  });
  freeSlot(s, slot);
}

/** Returns false if the projectile was removed. */
function updateOne(sim: BallisticsSim, slot: number, ctx: StepContext, windTick: boolean): boolean {
  const s = sim.store;
  const load = sim.loads[s.load[slot]!]!;
  const bus = ctx.bus ?? null;
  const h = SUBSTEP_S;
  s.age[slot]! += h;
  if (s.ignoreTtl[slot]! > 0 && --s.ignoreTtl[slot]! === 0) s.ignoreCollider[slot] = -1;

  if (s.fuse[slot]! > 0) {
    s.fuse[slot]! -= h;
    if (s.fuse[slot]! <= 0) {
      s.fuse[slot] = 0;
      bus?.emit('projectile_exploded', {
        id: s.id[slot]!,
        ownerId: s.ownerId[slot]!,
        weaponId: load.weaponId,
        ammoId: load.ammoId,
        pos: { x: s.px[slot]!, y: s.py[slot]!, z: s.pz[slot]! },
        radiusM: load.blastRadiusM,
        centreDamage: load.blastDamage,
        cause: 'fuse',
        timeS: simTimeS(sim),
      });
      expire(sim, slot, 'exploded', bus);
      return false;
    }
  }
  if (s.flags[slot]! & PF_RESTING) {
    s.qx[slot] = s.px[slot]!;
    s.qy[slot] = s.py[slot]!;
    s.qz[slot] = s.pz[slot]!;
    if (s.age[slot]! > s.ttl[slot]!) {
      expire(sim, slot, 'ttl', bus);
      return false;
    }
    return true;
  }

  // B.4: wind sampled per 60 Hz tick (and on the first substep of a new projectile).
  if (ctx.wind && (windTick || s.age[slot]! <= h * 1.5)) {
    ctx.wind.sample(s.px[slot]!, s.py[slot]!, s.pz[slot]!, simTimeS(sim), WIND);
    s.wx[slot] = WIND[0]!;
    s.wy[slot] = WIND[1]!;
    s.wz[slot] = WIND[2]!;
  }

  const ax = s.px[slot]!;
  const ay = s.py[slot]!;
  const az = s.pz[slot]!;
  s.qx[slot] = ax;
  s.qy[slot] = ay;
  s.qz[slot] = az;
  integrateStep(ax, ay, az, s.vx[slot]!, s.vy[slot]!, s.vz[slot]!, s.kd[slot]!, s.wx[slot]!, s.wy[slot]!, s.wz[slot]!, h, INT);
  if (!resolveSegment(sim, slot, load, ctx, INT[0]!, INT[1]!, INT[2]!, INT[3]!, INT[4]!, INT[5]!)) return false;

  // B.8 despawn rules.
  const vx = s.vx[slot]!;
  const vy = s.vy[slot]!;
  const vz = s.vz[slot]!;
  const sp2 = vx * vx + vy * vy + vz * vz;
  if (s.age[slot]! > s.ttl[slot]!) {
    expire(sim, slot, 'ttl', bus);
    return false;
  }
  if (sp2 < load.despawnSpeedMps * load.despawnSpeedMps) {
    if (s.fuse[slot]! > 0) {
      // A lit stick that has stopped waits for its fuse.
      s.flags[slot]! |= PF_RESTING;
      s.vx[slot] = s.vy[slot] = s.vz[slot] = 0;
      return true;
    }
    expire(sim, slot, 'slow', bus);
    return false;
  }
  if (load.despawnEnergyJ > 0 && 0.5 * s.mass[slot]! * sp2 < load.despawnEnergyJ) {
    expire(sim, slot, 'low_energy', bus);
    return false;
  }
  if (ctx.world.terrainHeight) {
    const ty = ctx.world.terrainHeight(s.px[slot]!, s.pz[slot]!);
    if (s.py[slot]! < ty - DESPAWN_BELOW_TERRAIN_M) {
      expire(sim, slot, 'below_terrain', bus);
      return false;
    }
  }
  if (ctx.playerPos) {
    const dx = s.px[slot]! - ctx.playerPos.x;
    const dy = s.py[slot]! - ctx.playerPos.y;
    const dz = s.pz[slot]! - ctx.playerPos.z;
    if (dx * dx + dy * dy + dz * dz > DESPAWN_DISTANCE_FROM_PLAYER_M * DESPAWN_DISTANCE_FROM_PLAYER_M) {
      expire(sim, slot, 'too_far', bus);
      return false;
    }
  }
  return true;
}

/* ------------------------------------------------------------------ terminal behaviour */

/** Outcome of one interaction. */
type Act = 0 | 1 | 2;
const Act = { Skip: 0, Stop: 1, Continue: 2 } as const;

/** Scratch describing how the projectile continues after an interaction. */
const NEXT = { x: 0, y: 0, z: 0, dx: 0, dy: 0, dz: 0, speed: 0, advance: 0, resting: false, reason: 'stopped' as ExpireReason };

/**
 * Sweep the segment a -> b (from the integrator) and resolve every interaction in order. Updates the slot's position,
 * velocity and path length. Returns false if the projectile was removed.
 */
function resolveSegment(sim: BallisticsSim, slot: number, load: ProjectileLoad, ctx: StepContext, bx: number, by: number, bz: number, v1x: number, v1y: number, v1z: number): boolean {
  const s = sim.store;
  const bus = ctx.bus ?? null;
  let ax = s.px[slot]!;
  let ay = s.py[slot]!;
  let az = s.pz[slot]!;
  let v0x = s.vx[slot]!;
  let v0y = s.vy[slot]!;
  let v0z = s.vz[slot]!;
  let interactions = 0;
  for (;;) {
    const sx = bx - ax;
    const sy = by - ay;
    const sz = bz - az;
    const len = Math.sqrt(sx * sx + sy * sy + sz * sz);
    if (len < 1e-9) break;
    const dx = sx / len;
    const dy = sy / len;
    const dz = sz / len;
    Q.ax = ax;
    Q.ay = ay;
    Q.az = az;
    Q.bx = bx;
    Q.by = by;
    Q.bz = bz;
    Q.dx = dx;
    Q.dy = dy;
    Q.dz = dz;
    Q.length = len;
    Q.ownerId = s.ownerId[slot]!;
    Q.projectileId = s.id[slot]!;
    Q.radiusM = s.diam[slot]! * 0.5;
    const n = Math.min(ctx.world.sweep(Q, HITS), HITS.length);
    let act: Act = Act.Skip;
    let hitDist = len;
    let hitTarget = -1;
    let speedIn = 0;
    for (let k = 0; k < n; k++) {
      const hit = HITS[k]!;
      if (hit.distance > len + 1e-9) break;
      if (hit.distance < 0) continue;
      if (s.ignoreTtl[slot]! > 0 && hit.colliderId === s.ignoreCollider[slot]) continue;
      if (hit.targetId >= 0) {
        if (hit.targetId === s.lastTarget[slot]) continue;
        if (hit.targetId === s.ownerId[slot] && !(s.flags[slot]! & PF_RICOCHETED)) continue;
      }
      const f = hit.distance / len;
      const ivx = v0x + (v1x - v0x) * f;
      const ivy = v0y + (v1y - v0y) * f;
      const ivz = v0z + (v1z - v0z) * f;
      speedIn = Math.sqrt(ivx * ivx + ivy * ivy + ivz * ivz);
      act = interact(sim, slot, load, hit, dx, dy, dz, speedIn, ctx);
      if (act !== Act.Skip) {
        hitDist = hit.distance;
        hitTarget = hit.targetId;
        break;
      }
    }
    // Near misses along the travelled piece.
    if (ctx.world.figuresNear && bus) nearMisses(sim, slot, load, ctx, ax, ay, az, dx, dy, dz, hitDist, v0x, v0y, v0z, hitTarget);
    if (act === Act.Skip) {
      s.dist[slot]! += len;
      break;
    }
    s.dist[slot]! += hitDist + NEXT.advance;
    if (act === Act.Stop) {
      s.px[slot] = NEXT.x;
      s.py[slot] = NEXT.y;
      s.pz[slot] = NEXT.z;
      if (NEXT.resting) {
        s.vx[slot] = s.vy[slot] = s.vz[slot] = 0;
        s.flags[slot]! |= PF_RESTING;
        return true;
      }
      expire(sim, slot, NEXT.reason, bus);
      return false;
    }
    // Continue from NEXT along its direction with the remaining time of this substep.
    const ratio = speedIn > 0 ? NEXT.speed / speedIn : 0;
    const remaining = Math.max(0, len - hitDist - NEXT.advance) * ratio;
    const v1 = Math.sqrt(v1x * v1x + v1y * v1y + v1z * v1z) * ratio;
    ax = NEXT.x;
    ay = NEXT.y;
    az = NEXT.z;
    v0x = NEXT.dx * NEXT.speed;
    v0y = NEXT.dy * NEXT.speed;
    v0z = NEXT.dz * NEXT.speed;
    bx = ax + NEXT.dx * remaining;
    by = ay + NEXT.dy * remaining;
    bz = az + NEXT.dz * remaining;
    v1x = NEXT.dx * v1;
    v1y = NEXT.dy * v1;
    v1z = NEXT.dz * v1;
    if (++interactions >= MAX_INTERACTIONS_PER_SUBSTEP) break;
  }
  s.px[slot] = bx;
  s.py[slot] = by;
  s.pz[slot] = bz;
  s.vx[slot] = v1x;
  s.vy[slot] = v1y;
  s.vz[slot] = v1z;
  return true;
}

function rand(slot: number, s: ProjectileStore): number {
  RNG.state = s.rng[slot]!;
  const r = RNG.next();
  s.rng[slot] = RNG.state;
  return r;
}

/** Deflect (dx,dy,dz) randomly within a cone of half-angle `maxDeg` (uniform disk), using the projectile's own rng. */
function deflect(slot: number, s: ProjectileStore, dx: number, dy: number, dz: number, maxDeg: number): void {
  const phi = 2 * Math.PI * rand(slot, s);
  const r = Math.sqrt(rand(slot, s));
  const d = coneDir({ x: dx, y: dy, z: dz }, maxDeg * DEG * r, phi, { x: 0, y: 1, z: 0 });
  NEXT.dx = d.x;
  NEXT.dy = d.y;
  NEXT.dz = d.z;
}

function emitHit(sim: BallisticsSim, slot: number, load: ProjectileLoad, hit: WorldHit, mat: MaterialDef, dx: number, dy: number, dz: number, speed: number, outcome: HitOutcome, ctx: StepContext, blockDamage: number, ropeCutWeight: number): void {
  const bus = ctx.bus;
  if (!bus) return;
  const s = sim.store;
  const flags = s.flags[slot]!;
  const m = s.mass[slot]!;
  bus.emit('projectile_hit', {
    id: s.id[slot]!,
    shotId: s.shotId[slot]!,
    ownerId: s.ownerId[slot]!,
    weaponId: load.weaponId,
    ammoId: load.ammoId,
    kind: load.kind,
    point: { x: hit.px, y: hit.py, z: hit.pz },
    normal: { x: hit.nx, y: hit.ny, z: hit.nz },
    dir: { x: dx, y: dy, z: dz },
    material: String(hit.material),
    fx: mat.fx,
    colliderId: hit.colliderId,
    targetId: hit.targetId,
    zone: hit.zone,
    outcome,
    speedMps: speed,
    energyJ: 0.5 * m * speed * speed,
    impulseNs: m * speed,
    distanceM: s.dist[slot]! + hit.distance,
    supersonic: speed > SPEED_OF_SOUND_MPS,
    woundFactor: load.woundFactor,
    damageMult: load.damageMult,
    pellet: (flags & PF_PELLET) !== 0,
    ricocheted: (flags & PF_RICOCHETED) !== 0,
    nonlethal: (flags & PF_NONLETHAL) !== 0,
    ...(load.nonlethalBeyondM >= 0 ? { nonlethalBeyondM: load.nonlethalBeyondM } : {}),
    bleedChanceAdd: load.bleedChanceAdd,
    staggerAdd: load.staggerAdd,
    hatKnockMult: load.hatKnockMult,
    moraleHitAdd: load.moraleHitAdd,
    blockDamage,
    blockDestroyed: hit.blockHp >= 0 && blockDamage >= hit.blockHp,
    effects: load.effects,
    ropeCutWeight,
    timeS: simTimeS(sim),
  });
  if (hit.blockHp >= 0 && blockDamage >= hit.blockHp) {
    bus.emit('gunplay.block_destroyed', { block_id: hit.colliderId, pos: { x: hit.px, y: hit.py, z: hit.pz }, by: s.ownerId[slot]! });
  }
  if (ropeCutWeight >= 1) bus.emit('gunplay.trick', { kind: 'rope', target: hit.colliderId, by: s.ownerId[slot]! });
}

function emitIgnite(sim: BallisticsSim, slot: number, hit: WorldHit, ctx: StepContext, cause: 'incendiary' | 'firebomb' | 'lantern' | 'oil_lamp', strength: number, radiusM: number, durationS: number): void {
  const s = sim.store;
  ctx.bus?.emit('projectile_ignited', {
    id: s.id[slot]!,
    ownerId: s.ownerId[slot]!,
    pos: { x: hit.px, y: hit.py, z: hit.pz },
    material: String(hit.material),
    targetId: hit.targetId,
    radiusM,
    durationS,
    strength,
    cause,
    timeS: simTimeS(sim),
  });
}

function setNext(x: number, y: number, z: number, dx: number, dy: number, dz: number, speed: number, advance: number): void {
  NEXT.x = x;
  NEXT.y = y;
  NEXT.z = z;
  NEXT.dx = dx;
  NEXT.dy = dy;
  NEXT.dz = dz;
  NEXT.speed = speed;
  NEXT.advance = advance;
  NEXT.resting = false;
  NEXT.reason = 'stopped';
}

function interact(sim: BallisticsSim, slot: number, load: ProjectileLoad, hit: WorldHit, dx: number, dy: number, dz: number, speed: number, ctx: StepContext): Act {
  const s = sim.store;
  const bus = ctx.bus ?? null;
  const m = s.mass[slot]!;
  const E = 0.5 * m * speed * speed;
  const flags = s.flags[slot]!;
  const kind: ProjectileKind = load.kind;
  const mat = material(String(hit.material));
  const blockDamage = baseImpactDamage({ energyJ: E, woundFactor: load.woundFactor, damageMult: load.damageMult, pellet: (flags & PF_PELLET) !== 0, ricocheted: (flags & PF_RICOCHETED) !== 0 });
  setNext(hit.px, hit.py, hit.pz, dx, dy, dz, speed, 0);

  /* ---------- figures (rig zones) ---------- */
  if (hit.targetId >= 0 && hit.zone) {
    const info = zoneInfo(hit.zone);
    if (load.entangleS > 0) {
      emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'stopped', ctx, 0, 0);
      bus?.emit('projectile_netted', { id: s.id[slot]!, ownerId: s.ownerId[slot]!, pos: { x: hit.px, y: hit.py, z: hit.pz }, targetId: hit.targetId, radiusM: load.netRadiusM, entangleS: load.entangleS, timeS: simTimeS(sim) });
      NEXT.reason = 'netted';
      return Act.Stop;
    }
    if (info?.passEnergyFrac !== undefined) {
      // Hat, saddlebag, tack: the projectile carries on with a little less energy.
      emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'passed', ctx, 0, 0);
      s.ignoreCollider[slot] = hit.colliderId;
      s.ignoreTtl[slot] = 2;
      NEXT.speed = speed * Math.sqrt(info.passEnergyFrac);
      return Act.Continue;
    }
    if (load.ignite > 0 && !load.shatterOnImpact) emitIgnite(sim, slot, hit, ctx, 'incendiary', load.ignite, 0, load.fireDurationS);
    if (load.shatterOnImpact) {
      emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'shattered', ctx, 0, 0);
      if (load.ignite > 0 || load.fireRadiusM > 0) emitIgnite(sim, slot, hit, ctx, 'firebomb', load.ignite || 1, load.fireRadiusM, load.fireDurationS);
      NEXT.reason = 'shattered';
      return Act.Stop;
    }
    const cost = info ? info.fleshCostJ : 600;
    const left = E - cost;
    if (left >= OVERPEN_MIN_J && kind !== 'thrown' && kind !== 'arrow') {
      emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'overpenetrated', ctx, 0, 0);
      s.lastTarget[slot] = hit.targetId;
      NEXT.speed = Math.sqrt((2 * left) / m);
      bus?.emit('projectile_penetrated', {
        id: s.id[slot]!,
        shotId: s.shotId[slot]!,
        ownerId: s.ownerId[slot]!,
        entry: { x: hit.px, y: hit.py, z: hit.pz },
        exit: { x: hit.px, y: hit.py, z: hit.pz },
        material: String(hit.material),
        fx: mat.fx,
        thicknessM: 0,
        targetId: hit.targetId,
        zone: hit.zone,
        energyInJ: E,
        energyOutJ: left,
        surfaces: s.surfaces[slot]!,
        timeS: simTimeS(sim),
      });
      return Act.Continue;
    }
    if (load.bounceRestitution > 0) return bounce(sim, slot, load, hit, mat, dx, dy, dz, speed, ctx);
    emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, kind === 'arrow' || kind === 'thrown' ? 'stuck' : 'stopped', ctx, 0, 0);
    return Act.Stop;
  }

  /* ---------- world surfaces ---------- */
  const isRope = mat.id === 'rope';
  if (isRope) {
    emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'passed', ctx, 0, flags & PF_PELLET ? 1 / ROPE_PELLET_HITS_TO_CUT : 1);
    s.ignoreCollider[slot] = hit.colliderId;
    s.ignoreTtl[slot] = 2;
    return Act.Continue;
  }
  if (load.entangleS > 0) {
    emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'stopped', ctx, 0, 0);
    bus?.emit('projectile_netted', { id: s.id[slot]!, ownerId: s.ownerId[slot]!, pos: { x: hit.px, y: hit.py, z: hit.pz }, targetId: -1, radiusM: load.netRadiusM, entangleS: load.entangleS, timeS: simTimeS(sim) });
    NEXT.reason = 'netted';
    return Act.Stop;
  }
  if (load.shatterOnImpact) {
    emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'shattered', ctx, blockDamage, 0);
    if (load.ignite > 0 || load.fireRadiusM > 0) emitIgnite(sim, slot, hit, ctx, 'firebomb', load.ignite || 1, load.fireRadiusM, load.fireDurationS);
    NEXT.reason = 'shattered';
    return Act.Stop;
  }
  // Props that react to any hit.
  if (mat.id === 'lantern' || mat.id === 'oil_lamp') emitIgnite(sim, slot, hit, ctx, mat.id, 1, 0, 0);
  if (load.ignite > 0 && mat.flammable) emitIgnite(sim, slot, hit, ctx, 'incendiary', load.ignite, 0, load.fireDurationS);
  if (mat.id === 'powder_keg' && blockDamage >= (hit.blockHp >= 0 ? hit.blockHp : KEG_BLOCK_HP)) {
    bus?.emit('projectile_exploded', {
      id: s.id[slot]!,
      ownerId: s.ownerId[slot]!,
      weaponId: load.weaponId,
      ammoId: load.ammoId,
      pos: { x: hit.px, y: hit.py, z: hit.pz },
      radiusM: POWDER_KEG_RADIUS_M,
      centreDamage: POWDER_KEG_DAMAGE,
      cause: 'keg',
      timeS: simTimeS(sim),
    });
  }

  // Thrown and arrows: bounce or stick.
  if (load.bounceRestitution > 0) return bounce(sim, slot, load, hit, mat, dx, dy, dz, speed, ctx, blockDamage);

  // B.7 ricochet.
  const dn = dx * hit.nx + dy * hit.ny + dz * hit.nz;
  const grazingDeg = Math.asin(Math.min(1, Math.abs(dn))) / DEG;
  const acp = mat.ricochetDeg * load.ricochetMult;
  if (acp > 0 && grazingDeg < acp && s.bounces[slot]! < load.maxRicochets && kind !== 'arrow' && kind !== 'thrown') {
    const frac = 1 - grazingDeg / acp;
    if (rand(slot, s) < RICOCHET_PROB_MAX * frac) {
      // Reflect about the normal, then flatten toward the plane by 0.4 alpha, then yaw +-5 deg about the normal.
      let rx = dx - 2 * dn * hit.nx;
      let ry = dy - 2 * dn * hit.ny;
      let rz = dz - 2 * dn * hit.nz;
      const outElev = grazingDeg * (1 - RICOCHET_FLATTEN_FRAC) * DEG;
      // Tangential component of the reflected direction.
      const rn = rx * hit.nx + ry * hit.ny + rz * hit.nz;
      let tx = rx - rn * hit.nx;
      let ty = ry - rn * hit.ny;
      let tz = rz - rn * hit.nz;
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl;
      ty /= tl;
      tz /= tl;
      const yaw = (rand(slot, s) * 2 - 1) * RICOCHET_YAW_DEG * DEG;
      // Rotate the tangent about the normal by yaw.
      const bx = hit.ny * tz - hit.nz * ty;
      const by = hit.nz * tx - hit.nx * tz;
      const bz = hit.nx * ty - hit.ny * tx;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const qx = tx * cy + bx * sy;
      const qy = ty * cy + by * sy;
      const qz = tz * cy + bz * sy;
      const ce = Math.cos(outElev);
      const se = Math.sin(outElev);
      rx = qx * ce + hit.nx * se;
      ry = qy * ce + hit.ny * se;
      rz = qz * ce + hit.nz * se;
      const speedOut = speed * (RICOCHET_SPEED_BASE + RICOCHET_SPEED_GAIN * frac);
      s.bounces[slot]!++;
      s.flags[slot]! |= PF_RICOCHETED;
      emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'ricocheted', ctx, blockDamage, 0);
      bus?.emit('projectile_ricocheted', {
        id: s.id[slot]!,
        shotId: s.shotId[slot]!,
        ownerId: s.ownerId[slot]!,
        point: { x: hit.px, y: hit.py, z: hit.pz },
        normal: { x: hit.nx, y: hit.ny, z: hit.nz },
        inDir: { x: dx, y: dy, z: dz },
        outDir: { x: rx, y: ry, z: rz },
        material: String(hit.material),
        fx: mat.fx,
        grazingDeg,
        speedInMps: speed,
        speedOutMps: speedOut,
        spark: mat.fx === 'stone' || mat.fx === 'metal',
        timeS: simTimeS(sim),
      });
      s.ignoreCollider[slot] = hit.colliderId;
      s.ignoreTtl[slot] = 2;
      setNext(hit.px + hit.nx * 1e-4, hit.py + hit.ny * 1e-4, hit.pz + hit.nz * 1e-4, rx, ry, rz, speedOut, 0);
      return Act.Continue;
    }
  }

  // B.6 through-penetration.
  if (kind === 'arrow' || kind === 'thrown') {
    emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'stuck', ctx, blockDamage, 0);
    return Act.Stop;
  }
  let T = hit.thicknessM;
  if (!(T > 0)) {
    const ve = ctx.world.volumeExit;
    T = ve ? ve.call(ctx.world, hit.px, hit.py, hit.pz, dx, dy, dz, VOLUME_EXIT_MAX_M, hit.colliderId) : -1;
    if (!(T > 0) && mat.defaultThicknessM !== undefined && !ve) T = mat.defaultThicknessM;
  }
  const dMm = s.diam[slot]! * 1000;
  const P = (PEN_K * E) / Math.max(dMm, 1e-3) * s.pen[slot]!;
  const C = mat.resistance * Math.max(0, T) * 1000;
  const fragile = mat.fx === 'shatter' || mat.fx === 'glass';
  if (T > 0 && !mat.neverPenetrate && C < P && s.surfaces[slot]! < MAX_PENETRATED_SURFACES) {
    const Eout = E * (1 - C / P);
    const speedOut = speed * Math.sqrt(Eout / E);
    s.surfaces[slot]!++;
    emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, fragile ? 'shattered' : 'penetrated', ctx, blockDamage, 0);
    const exx = hit.px + dx * T;
    const exy = hit.py + dy * T;
    const exz = hit.pz + dz * T;
    bus?.emit('projectile_penetrated', {
      id: s.id[slot]!,
      shotId: s.shotId[slot]!,
      ownerId: s.ownerId[slot]!,
      entry: { x: hit.px, y: hit.py, z: hit.pz },
      exit: { x: exx, y: exy, z: exz },
      material: String(hit.material),
      fx: mat.fx,
      thicknessM: T,
      targetId: -1,
      zone: null,
      energyInJ: E,
      energyOutJ: Eout,
      surfaces: s.surfaces[slot]!,
      timeS: simTimeS(sim),
    });
    s.ignoreCollider[slot] = hit.colliderId;
    s.ignoreTtl[slot] = 2;
    setNext(exx, exy, exz, dx, dy, dz, speedOut, T);
    if (C > 0) deflect(slot, s, dx, dy, dz, PEN_DEFLECT_BASE_DEG + (PEN_DEFLECT_PER_COST_DEG * C) / P);
    return Act.Continue;
  }
  emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'stopped', ctx, blockDamage, 0);
  return Act.Stop;
}

/** Thrown objects with a restitution bounce off surfaces and figures and come to rest (B.8 slow despawn waits for fuses). */
function bounce(sim: BallisticsSim, slot: number, load: ProjectileLoad, hit: WorldHit, mat: MaterialDef, dx: number, dy: number, dz: number, speed: number, ctx: StepContext, blockDamage = 0): Act {
  const s = sim.store;
  const dn = dx * hit.nx + dy * hit.ny + dz * hit.nz;
  let rx = dx - 2 * dn * hit.nx;
  let ry = dy - 2 * dn * hit.ny;
  let rz = dz - 2 * dn * hit.nz;
  // Restitution on the normal component, mild friction on the tangent.
  const vn = -dn * speed * load.bounceRestitution;
  const vt = speed * 0.6;
  const tx = (dx - dn * hit.nx) * vt;
  const ty = (dy - dn * hit.ny) * vt;
  const tz = (dz - dn * hit.nz) * vt;
  rx = tx + hit.nx * vn;
  ry = ty + hit.ny * vn;
  rz = tz + hit.nz * vn;
  const out = Math.hypot(rx, ry, rz);
  emitHit(sim, slot, load, hit, mat, dx, dy, dz, speed, 'bounced', ctx, blockDamage, 0);
  s.ignoreCollider[slot] = hit.colliderId;
  s.ignoreTtl[slot] = 2;
  if (out < load.despawnSpeedMps || hit.ny > 0.7 && out < 2 * load.despawnSpeedMps) {
    setNext(hit.px + hit.nx * 0.01, hit.py + hit.ny * 0.01, hit.pz + hit.nz * 0.01, dx, dy, dz, 0, 0);
    if (s.fuse[slot]! > 0) {
      NEXT.resting = true;
      return Act.Stop;
    }
    return Act.Stop;
  }
  setNext(hit.px + hit.nx * 1e-3, hit.py + hit.ny * 1e-3, hit.pz + hit.nz * 1e-3, rx / out, ry / out, rz / out, out, 0);
  return Act.Continue;
}

function nearMisses(sim: BallisticsSim, slot: number, load: ProjectileLoad, ctx: StepContext, ax: number, ay: number, az: number, dx: number, dy: number, dz: number, len: number, vx: number, vy: number, vz: number, exclude: number): void {
  const s = sim.store;
  const n = Math.min(ctx.world.figuresNear!(ax, ay, az, ax + dx * len, ay + dy * len, az + dz * len, NEAR_MISS_RADIUS_M, NEAR), NEAR.length);
  for (let i = 0; i < n; i++) {
    const f = NEAR[i]!;
    if (f.id === s.ownerId[slot] || f.id === s.lastTarget[slot] || f.id === exclude) continue;
    const px = f.x - ax;
    const py = f.y - ay;
    const pz = f.z - az;
    const t = px * dx + py * dy + pz * dz;
    // Report once: in the piece that contains the closest approach.
    if (t < 0 || t >= len) continue;
    const cx = px - dx * t;
    const cy = py - dy * t;
    const cz = pz - dz * t;
    const d = Math.sqrt(cx * cx + cy * cy + cz * cz);
    if (d > NEAR_MISS_RADIUS_M) continue;
    const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
    ctx.bus!.emit('projectile_near_miss', {
      id: s.id[slot]!,
      ownerId: s.ownerId[slot]!,
      figureId: f.id,
      isPlayer: f.isPlayer,
      distanceM: d,
      point: { x: ax + dx * t, y: ay + dy * t, z: az + dz * t },
      dir: { x: dx, y: dy, z: dz },
      speedMps: speed,
      supersonic: speed > SPEED_OF_SOUND_MPS,
      weaponId: load.weaponId,
      ammoId: load.ammoId,
      timeS: simTimeS(sim),
    });
    ctx.bus!.emit('gunplay.near_miss', { projectile_id: s.id[slot]!, shooter: s.ownerId[slot]!, target: f.id, pos: { x: ax + dx * t, y: ay + dy * t, z: az + dz * t }, closest_m: d });
  }
}

/* ------------------------------------------------------------------ reading */

/** A readable view of one live projectile (allocates; for tools and tests, not per-frame rendering). */
export interface ProjectileView {
  id: number;
  shotId: number;
  ownerId: number;
  pos: Vec3;
  prevPos: Vec3;
  vel: Vec3;
  ageS: number;
  distanceM: number;
  weaponId: string;
  ammoId: string;
  kind: ProjectileKind;
  ricochets: number;
  surfaces: number;
  resting: boolean;
}

export function listProjectiles(sim: BallisticsSim): ProjectileView[] {
  const s = sim.store;
  const out: ProjectileView[] = [];
  for (let i = 0; i < s.count; i++) {
    const k = s.live[i]!;
    const load = sim.loads[s.load[k]!]!;
    out.push({
      id: s.id[k]!,
      shotId: s.shotId[k]!,
      ownerId: s.ownerId[k]!,
      pos: { x: s.px[k]!, y: s.py[k]!, z: s.pz[k]! },
      prevPos: { x: s.qx[k]!, y: s.qy[k]!, z: s.qz[k]! },
      vel: { x: s.vx[k]!, y: s.vy[k]!, z: s.vz[k]! },
      ageS: s.age[k]!,
      distanceM: s.dist[k]!,
      weaponId: load.weaponId,
      ammoId: load.ammoId,
      kind: load.kind,
      ricochets: s.bounces[k]!,
      surfaces: s.surfaces[k]!,
      resting: (s.flags[k]! & PF_RESTING) !== 0,
    });
  }
  return out;
}

export const liveCount = (sim: BallisticsSim): number => sim.store.count;
