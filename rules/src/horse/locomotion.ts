/**
 * Locomotion (design/horses.md §b): gait ladder, speed and acceleration, turning with the shared grip budget and
 * skid, slopes, surfaces and water, stamina, jumps and drops, auto-avoid, cliff refusal, collisions, trips,
 * throws and trample. One fixed sub-step per call; stepHorse (step.ts) sub-steps and orchestrates.
 *
 * Mutates the HorseState it is given.
 */
import { clamp, wrapAngle, DEG, type Vec3 } from '../core';
import type { GroundSample, HorseStats, Obstacle, TerrainProbe } from './ports';
import type { HorseState } from './state';
import type { HorseContext, HorseCue, HorseInput, ThrowReason } from './types';
import type { TackEffects } from './tack';
import { shoeGripMult, shoeSpeedMult } from './tack';
import { gaitSpeed, maxGap, type Derived } from './derive';
import { GAIT_LADDER, GAIT_RANK, SURFACES, type Gait, type HorseTunables } from './tunables';
import { approachAngle, depthAlong, fwd, right, segmentToShape, sweepCircle, widthAcross, yawOf } from './geom';

export interface Env {
  stats: HorseStats;
  tack: TackEffects;
  tun: HorseTunables;
  d: Derived;
  terrain: TerrainProbe;
  ctx: HorseContext;
  cues: HorseCue[];
  bond: number;
  /** A rider is in the saddle and steering (mounted, not mid-mount). */
  ridden: boolean;
  /** The input came from the brain, not a player (AI horse). */
  ai: boolean;
}

/** Ground and environment around the horse this step. */
export interface Surroundings {
  ground: GroundSample;
  G: number;
  speedMult: number;
  accelMult: number;
  staminaMult: number;
  waterRatio: number;
  grade: number;
  crossSlopeDeg: number;
  downhillYaw: number;
}

const minGait = (a: Gait, b: Gait): Gait => (GAIT_RANK[a] <= GAIT_RANK[b] ? a : b);

export function sense(h: HorseState, env: Env): Surroundings {
  const { tun, terrain, d, tack, stats } = env;
  const g = terrain.sample(h.pos.x, h.pos.z);
  const row = SURFACES[g.surface] ?? SURFACES.grass;
  const w = clamp(g.wetness ?? 0, 0, 1);
  const dirtLike = g.surface === 'road' || g.surface === 'grass' || g.surface === 'tall_grass' || g.surface === 'forest';
  const wetSpeed = dirtLike ? 1 - tun.wetness.speedPer * w : 1;
  const wetGrip = dirtLike ? 1 - tun.wetness.gripPer * w : 1;
  const unshodPenalty = stats.special.ironfoot ? 1 : shoeSpeedMult(tack, g.surface);
  const G = row.grip * shoeGripMult(tack, g.surface) * wetGrip;
  // grade along travel: sample 1 m ahead and behind along the direction of travel
  const dir = h.speed < 0 ? h.heading + Math.PI : h.velYaw;
  const f = fwd(dir);
  const ha = terrain.sample(h.pos.x + f.x, h.pos.z + f.z).height;
  const hb = terrain.sample(h.pos.x - f.x, h.pos.z - f.z).height;
  const grade = (ha - hb) / 2;
  const n = g.normal;
  const crossSlopeDeg = Math.acos(clamp(n.y, -1, 1)) / DEG;
  const downhillYaw = yawOf(n.x, n.z);
  void d;
  return {
    ground: g,
    G,
    speedMult: row.speed * wetSpeed * unshodPenalty,
    accelMult: row.accel,
    staminaMult: row.stamina,
    waterRatio: g.waterDepth / env.d.H,
    grade,
    crossSlopeDeg,
    downhillYaw,
  };
}

/** The highest gait the conditions allow, and why (§b.4, §b.5, §d.6, §e.3). */
export function gaitCap(h: HorseState, env: Env, s: Surroundings): Gait {
  const { tun, d, stats } = env;
  let cap: Gait = 'push';
  const row = SURFACES[s.ground.surface];
  if (row?.cap) cap = minGait(cap, row.cap);
  if ((s.ground.snowDepth ?? 0) > 0.5) cap = minGait(cap, 'walk');
  if (s.grade > tun.slope.gallopCapUp) cap = minGait(cap, 'canter');
  if (s.grade < tun.slope.walkCapDown) cap = minGait(cap, 'walk');
  else if (s.grade < tun.slope.canterCapDown) cap = minGait(cap, 'canter');
  for (const band of tun.water) {
    if (s.waterRatio <= band.maxRatio) {
      cap = minGait(cap, band.cap);
      break;
    }
  }
  if (h.windedT > 0 || h.gallopLocked) cap = minGait(cap, 'canter');
  if (h.pushLocked) cap = minGait(cap, 'gallop');
  const hpFrac = h.hp / d.hpMax;
  if (hpFrac < tun.hp.lameFrac || h.injuries.lame) cap = minGait(cap, 'canter');
  if (h.avoidBlocked) cap = minGait(cap, 'canter');
  if (h.brain.mode === 'led') cap = minGait(cap, 'canter');
  void stats;
  return cap;
}

/** Multiplier on v_target from slope, water, HP band, cross slope, night blindness (§b.4, §d.6). */
function speedMultipliers(h: HorseState, env: Env, s: Surroundings, gait: Gait): number {
  const { tun, d } = env;
  let m = s.speedMult;
  if (s.grade > tun.slope.uphillStart) m *= Math.max(tun.slope.uphillSpeedMin, 1 - tun.slope.uphillSpeedPer * (s.grade - tun.slope.uphillStart));
  for (const band of tun.water) {
    if (s.waterRatio <= band.maxRatio) {
      m *= band.speedMult;
      break;
    }
  }
  if (s.crossSlopeDeg > tun.slope.crossSlopeDeg && Math.abs(s.grade) < Math.tan(s.crossSlopeDeg * DEG) * 0.7) m *= tun.slope.crossSlopeSpeed;
  const hpFrac = h.hp / d.hpMax;
  if (hpFrac < tun.hp.lameFrac) {
    if (GAIT_RANK[gait] >= GAIT_RANK.canter) m *= tun.hp.lameCanter;
  } else if (hpFrac < tun.hp.soreFrac && GAIT_RANK[gait] >= GAIT_RANK.gallop) m *= tun.hp.soreGallop;
  return m;
}

export function hpBand(h: HorseState, d: Derived, tun: HorseTunables): 'normal' | 'sore' | 'lame' | 'downed' {
  const f = h.hp / d.hpMax;
  if (h.hp <= 0) return 'downed';
  if (f < tun.hp.lameFrac) return 'lame';
  if (f < tun.hp.soreFrac) return 'sore';
  return 'normal';
}

/** Animated gait from actual speed, with band edges halfway between adjacent gait speeds and ±0.4 m/s hysteresis (§b.8). */
export function bandGait(current: Gait, speed: number, d: Derived, swimming: boolean, amble: boolean, tun: HorseTunables): Gait {
  if (swimming) return 'swim';
  if (speed < -0.05) return 'reverse';
  const mid = amble && d.amble > 0 ? 'amble' : 'trot';
  const ladder: Gait[] = ['halt', 'walk', mid, 'canter', 'gallop', 'push'];
  const speeds = [0, d.walk, mid === 'amble' ? d.amble : d.trot, d.canter, d.gallop, d.push];
  const edges: number[] = [];
  for (let i = 0; i < ladder.length - 1; i++) edges.push(i === 0 ? 0.25 : (speeds[i]! + speeds[i + 1]!) / 2);
  const hyst = tun.hysteresis;
  let idx = ladder.indexOf(current === 'amble' || current === 'trot' ? mid : current);
  if (idx < 0) {
    idx = 0;
    while (idx < edges.length && speed > edges[idx]!) idx++;
    return ladder[idx]!;
  }
  // move up while above the next edge + hysteresis; down while below the lower edge − hysteresis
  const hy = (i: number) => (i === 0 ? 0.05 : hyst);
  while (idx < edges.length && speed > edges[idx]! + hy(idx)) idx++;
  while (idx > 0 && speed < edges[idx - 1]! - hy(idx - 1)) idx--;
  return ladder[idx]!;
}

function ladderIndex(g: Gait): number {
  if (g === 'amble') return 2;
  if (g === 'push') return 4;
  const i = GAIT_LADDER.indexOf(g);
  return i < 0 ? 0 : i;
}

/** Throw the rider (§b.7.8). */
export function throwRider(h: HorseState, env: Env, reason: ThrowReason): void {
  if (h.rider.phase !== 'mounted' && h.rider.phase !== 'mounting' && h.rider.phase !== 'dismounting') return;
  const { tun } = env;
  const f = fwd(h.velYaw);
  const v = h.speed;
  const launch: Vec3 = { x: f.x * v * tun.rider.launchMult, y: h.vy * tun.rider.launchMult + tun.rider.launchUp, z: f.z * v * tun.rider.launchMult };
  if (reason === 'swim_exhausted') {
    launch.x = 0;
    launch.y = 0;
    launch.z = 0;
  }
  h.rider.phase = 'thrown';
  h.rider.variant = null;
  h.rider.thrownT = 0;
  h.rider.thrownFastGetUp = false;
  h.cruise = false;
  env.cues.push({ type: 'rider_thrown', reason, launch });
}

function staminaMax(env: Env): number {
  return env.d.sMax;
}

function addCollisionDamage(h: HorseState, amount: number, env: Env): void {
  h.hp = Math.max(0, h.hp - amount * (1.1 - 0.002 * env.stats.conformation));
}

/** Landing / fall damage table (§b.7.5) for a drop of h metres. Forced is true when the player held through a refusal. */
function applyDrop(hs: HorseState, env: Env, dropM: number, forced: boolean, intoWater: boolean): void {
  const { tun, d } = env;
  const c = tun.cliff;
  if (intoWater || dropM < c.jumpDown) {
    env.cues.push({ type: 'landed', dropM, hard: false });
    return;
  }
  const confMult = 1.1 - 0.002 * env.stats.conformation;
  if (dropM <= c.refuse) {
    const frac = c.hpPerMetre * (dropM - c.jumpDown);
    hs.hp = Math.max(0, hs.hp - frac * d.hpMax * confMult);
    if (dropM > c.jumpDown) {
      hs.injuries.lame = true;
      env.cues.push({ type: 'injury', injury: 'lameness' });
    }
    env.cues.push({ type: 'landed', dropM, hard: true });
    if (dropM > c.throwAbove) throwRider(hs, env, forced ? 'forced_drop' : 'fall');
    if (dropM > c.throwAbove) startAction(hs, 'fall', tun.rider.horseRecoverS);
    return;
  }
  const frac = c.fallBase + c.fallPer * (dropM - c.refuse);
  hs.hp = Math.max(0, hs.hp - frac * d.hpMax * confMult);
  hs.injuries.lame = true;
  env.cues.push({ type: 'injury', injury: 'lameness' });
  env.cues.push({ type: 'landed', dropM, hard: true });
  throwRider(hs, env, 'fall');
  startAction(hs, 'fall', tun.rider.horseRecoverS);
}

export function startAction(h: HorseState, kind: HorseState['action']['kind'], dur: number, extra: Partial<HorseState['action']> = {}): void {
  h.action = { kind, t: 0, dur, ...extra };
}

// -------------------------------------------------------------------------------------------------
// Probes

interface ProbeObstacle {
  o: Obstacle;
  /** Height of the top above the horse's ground. */
  height: number;
}

function relevantObstacles(h: HorseState, env: Env, radius: number): ProbeObstacle[] {
  const list = env.terrain.obstacles(h.pos.x, h.pos.z, radius);
  const out: ProbeObstacle[] = [];
  for (const o of list) out.push({ o, height: o.topY - h.pos.y });
  return out;
}

/** Does an obstacle block a probe band [y+lo, y+hi] above the horse's ground? */
function inBand(p: ProbeObstacle, h: HorseState, lo: number, hi: number): boolean {
  return p.o.topY > h.pos.y + lo && p.o.baseY < h.pos.y + hi;
}

function isJumpable(p: ProbeObstacle, env: Env): boolean {
  return p.o.jumpable !== false && (p.o.kind === 'solid' || p.o.kind === 'soft') && p.height <= env.d.maxJump + 1e-9;
}

export interface AvoidResult {
  offset: number;
  blocked: boolean;
  obstacleId: string | null;
  obstacleDist: number;
  personNear: boolean;
}

/**
 * Auto-avoid (§b.7.2). Three capsule probes (centre, ±20°) detect; then the smallest heading correction within
 * ±25° (12° at push) whose corridor is clear (gap ≥ 1.6 m) is chosen. Only solids under 1.5 m wide are corrected for.
 */
export function autoAvoid(h: HorseState, env: Env, courseYaw: number, pushing: boolean, skipIds: readonly string[]): AvoidResult {
  const { tun } = env;
  const a = tun.avoid;
  const v = Math.max(Math.abs(h.speed), 0.1);
  const L = v * a.lookAheadS * env.tack.autoAvoidProbeMult;
  const Lp = L * (env.ctx.inTown ? a.townPersonProbeMult : 1);
  const near = relevantObstacles(h, env, Math.max(L, Lp) + 3);
  const res: AvoidResult = { offset: 0, blocked: false, obstacleId: null, obstacleDist: Infinity, personNear: false };
  const cand = near.filter(
    (p) =>
      p.o.kind !== 'soft' &&
      !skipIds.includes(p.o.id) &&
      inBand(p, h, a.probeLow, a.probeHigh) &&
      !(p.height < tun.jump.stepHeight) &&
      !(isJumpable(p, env) && p.o.kind === 'solid' && GAIT_RANK[h.anim.gait] >= GAIT_RANK.canter && h.runUp >= tun.jump.minRunUp && approachAngle(p.o, courseYaw) <= tun.jump.maxApproachDeg * DEG),
  );
  if (!cand.length) return res;
  // probe from where the horse will be once a new heading has taken hold (yaw lag), not from where it is
  const lead = fwd(h.velYaw);
  const leadM = Math.abs(h.speed) * a.leadS;
  const ox = h.pos.x + lead.x * leadM;
  const oz = h.pos.z + lead.z * leadM;
  const lenFor = (p: ProbeObstacle) => (p.o.kind === 'person' ? Lp : L);
  // detection: three probes from the horse along heading
  let first: { p: ProbeObstacle; d: number } | null = null;
  for (const off of [0, -a.probeSideDeg, a.probeSideDeg]) {
    for (const p of cand) {
      const d = sweepCircle(ox, oz, courseYaw + off * DEG, lenFor(p), a.probeRadius, p.o);
      if (d !== null && (!first || d < first.d)) first = { p, d };
    }
  }
  // town: slow to canter when someone stands within 6 m of the path
  if (env.ctx.inTown) {
    const f = fwd(courseYaw);
    for (const p of near) {
      if (p.o.kind !== 'person') continue;
      const seg = segmentToShape(ox, oz, ox + f.x * Lp, oz + f.z * Lp, p.o);
      if (seg.d < a.townSlowRadius && seg.t > 0) res.personNear = true;
    }
  }
  if (!first) return res;
  res.obstacleId = first.p.o.id;
  res.obstacleDist = first.d;
  // corridor test at the gap width: free distance along a direction, ignoring what is already beside or behind us
  const corridorR = a.minGap / 2 - 1e-3;
  let hitBy: ProbeObstacle | null = null;
  const bodyR = tun.body.radius * (env.d.H / 1.6) + 0.1;
  const px = h.pos.x;
  const pz = h.pos.z;
  const freeDist = (yaw: number): number => {
    hitBy = null;
    // the next leadM metres are committed (the heading cannot change yet)
    let best = Infinity;
    for (const p of cand) {
      const c = p.o.shape;
      if ((c.x - px) * lead.x + (c.z - pz) * lead.z < 0.3) continue;
      const d = sweepCircle(px, pz, h.velYaw, leadM, bodyR, p.o);
      if (d !== null && d < best) {
        best = d;
        hitBy = p;
      }
    }
    if (best < Infinity) return best;
    const f = fwd(yaw);
    for (const p of cand) {
      const c = p.o.shape;
      if ((c.x - px) * f.x + (c.z - pz) * f.z < 0.3) continue;
      const d = sweepCircle(ox, oz, yaw, lenFor(p), corridorR, p.o);
      if (d !== null && leadM + d < best) {
        best = leadM + d;
        hitBy = p;
      }
    }
    return best;
  };
  if (freeDist(courseYaw) === Infinity) return res;
  // Only narrow obstacles on the course line get a correction.
  const blocker: ProbeObstacle = hitBy ?? first.p;
  res.obstacleId = blocker.o.id;
  const width = widthAcross(blocker.o, courseYaw);
  if (width >= a.maxWidth) {
    res.blocked = true;
    return res;
  }
  const maxDeg = pushing ? a.pushCorrectionDeg : a.correctionDeg;
  // go round the side away from the blocker, unless already committed to a side
  const bc = blocker.o.shape;
  const rr = right(courseYaw);
  const blockerSide = Math.sign((bc.x - ox) * rr.x + (bc.z - oz) * rr.z) || 1;
  const prefer = Math.abs(h.avoidOffset) > 1 * DEG ? Math.sign(h.avoidOffset) : -blockerSide;
  let bestOff = 0;
  let bestFree = freeDist(courseYaw);
  // search the preferred side fully first so a committed swerve never flips sides mid-manoeuvre
  for (const sgn of [prefer, -prefer]) {
    for (let deg = a.searchStepDeg; deg <= maxDeg + 1e-9; deg += a.searchStepDeg) {
      const off = sgn * deg * DEG;
      const fd = freeDist(courseYaw + off);
      if (fd === Infinity) {
        res.offset = off;
        // having to swap sides mid-swerve means the line is closing: treat as no gap (brake to canter)
        if (Math.abs(h.avoidOffset) > 3 * DEG && Math.sign(off) !== Math.sign(h.avoidOffset)) {
          res.blocked = true;
          res.obstacleDist = freeDist(courseYaw);
        }
        return res;
      }
      if (fd > bestFree + 0.25) {
        bestFree = fd;
        bestOff = off;
      }
    }
  }
  // no gap inside the probe: take the line with the most room and brake (to canter, or to a stop if needed)
  res.offset = bestOff;
  res.blocked = true;
  res.obstacleDist = bestFree;
  return res;
}

export interface JumpProbe {
  /** First obstacle (or terrain ledge) on the line of travel within the look distance. */
  kind: 'obstacle' | 'ledge' | 'none';
  dist: number;
  height: number;
  depth: number;
  jumpable: boolean;
  wide: boolean;
  approachOk: boolean;
  id: string | null;
}

/** Look along the line of travel for something to jump or refuse (§b.6). */
export function probeAhead(h: HorseState, env: Env, look: number): JumpProbe {
  const { tun } = env;
  const yaw = h.velYaw;
  const f = fwd(yaw);
  const body = env.d.H / 1.6;
  const near = relevantObstacles(h, env, look + 3);
  let best: JumpProbe = { kind: 'none', dist: Infinity, height: 0, depth: 0, jumpable: false, wide: false, approachOk: false, id: null };
  for (const p of near) {
    if (p.o.kind === 'person' || p.o.kind === 'horse') continue;
    if (p.o.kind === 'soft') continue;
    if (p.height < tun.jump.stepHeight) continue;
    if (!inBand(p, h, 0, env.d.H + 0.3)) continue;
    const chest = (tun.body.length / 2 - tun.body.radius) * body;
    const d = sweepCircle(h.pos.x + f.x * chest, h.pos.z + f.z * chest, yaw, look, tun.body.radius * body, p.o);
    if (d === null) continue;
    if (d < best.dist) {
      const depth = depthAlong(p.o, yaw);
      best = {
        kind: 'obstacle',
        dist: d,
        height: p.height,
        depth,
        jumpable: isJumpable(p, env),
        wide: widthAcross(p.o, yaw) >= tun.avoid.maxWidth,
        approachOk: approachAngle(p.o, yaw) <= tun.jump.maxApproachDeg * DEG,
        id: p.o.id,
      };
    }
  }
  // terrain ledges up (blocky terrain): a rise steeper than 45° and higher than the step height
  const step = tun.cliff.scanStep;
  let prev = h.pos.y;
  let rise = 0;
  let riseStart = -1;
  for (let s = step; s <= Math.min(look, best.dist); s += step) {
    const y = env.terrain.sample(h.pos.x + f.x * s, h.pos.z + f.z * s).height;
    if (y - prev > step * tun.cliff.edgeGrade && y > h.pos.y + tun.jump.stepHeight) {
      // a steep rise whose top stands above the horse's own ground (not the far side of a gap)
      if (riseStart < 0) riseStart = s - step;
      rise = y - h.pos.y;
    } else if (riseStart >= 0) break;
    prev = y;
  }
  if (riseStart >= 0 && rise > tun.jump.stepHeight && riseStart < best.dist) {
    best = { kind: 'ledge', dist: riseStart, height: rise, depth: 0.5, jumpable: rise <= env.d.maxJump, wide: true, approachOk: true, id: null };
  }
  return best;
}

export interface DropProbe {
  found: boolean;
  /** Distance to the edge along the line of travel, drop height, and gap width if the far side comes back. */
  edgeDist: number;
  drop: number;
  gap: number | null;
  water: boolean;
}

/** Cliff and drop probe (§b.7.5): scans from the horse to d_stop + 2 m (and on to find a gap's far side). */
export function probeDrop(h: HorseState, env: Env, yaw: number, G: number): DropProbe {
  const { tun, d } = env;
  const c = tun.cliff;
  const v = Math.abs(h.speed);
  const dStop = (v * v) / (2 * tun.decelBrake * Math.max(G, 0.05));
  const reach = dStop + c.margin + 1;
  const f = fwd(yaw);
  const step = c.scanStep;
  let prev = h.pos.y;
  let edge = -1;
  let drop = 0;
  let descending = false;
  let bottomX = 0;
  let bottomZ = 0;
  const gapLimit = Math.max(maxGap(env.stats.agility, v, tun), step);
  for (let s = step; ; s += step) {
    if (edge < 0 && s > reach + 1e-9) break;
    if (edge >= 0 && s > edge + gapLimit + 1e-9) break;
    const x = h.pos.x + f.x * s;
    const z = h.pos.z + f.z * s;
    const y = env.terrain.sample(x, z).height;
    const steepDown = prev - y > step * c.edgeGrade;
    if (edge < 0) {
      if (steepDown) {
        edge = s - step;
        drop = prev - y;
        descending = true;
        bottomX = x;
        bottomZ = z;
      }
    } else if (descending && steepDown) {
      drop += prev - y;
      bottomX = x;
      bottomZ = z;
    } else {
      descending = false;
      if (y >= h.pos.y - c.rideDown) return { found: true, edgeDist: edge, drop, gap: s - edge, water: false };
    }
    prev = y;
  }
  if (edge < 0) return { found: false, edgeDist: Infinity, drop: 0, gap: null, water: false };
  const bottom = env.terrain.sample(bottomX, bottomZ);
  const water = bottom.waterDepth / d.H > c.swimRatio;
  return { found: true, edgeDist: edge, drop, gap: null, water };
}

// -------------------------------------------------------------------------------------------------
// Main locomotion sub-step

export interface Intent {
  gait: Gait;
  brake: boolean;
  hardPlant: boolean;
  /** Target yaw for the heading controller, or null to use `steer` as a yaw-rate command. */
  targetYaw: number | null;
  steer: number;
  sidestep: number;
  forward: boolean;
  courseYaw: number;
  /** Player steering intent sign for the auto-avoid override (−1, 0, +1). */
  steerSign: number;
  whip: boolean;
}

/** Interpret the rider's input through the gait ladder (§b.9). Updates selection, cruise and hold timers. */
export function interpretInput(h: HorseState, inp: HorseInput, dt: number, env: Env): Intent {
  const { tun, d } = env;
  const canAmble = env.stats.amble_quality > 0 && (inp.ambleEnabled ?? h.ambleEnabled);
  h.ambleEnabled = inp.ambleEnabled ?? h.ambleEnabled;
  const fix = (g: Gait): Gait => (g === 'trot' && canAmble ? 'amble' : g === 'amble' && !canAmble ? 'trot' : g);
  if (inp.gait) h.selectedGait = fix(inp.gait);
  if (inp.gaitUp) h.selectedGait = fix(GAIT_LADDER[Math.min(GAIT_LADDER.length - 1, ladderIndex(h.selectedGait) + 1)]!);
  if (inp.gaitDown) h.selectedGait = fix(GAIT_LADDER[Math.max(0, ladderIndex(h.selectedGait) - 1)]!);
  if (inp.moveHeld && h.selectedGait === 'halt') h.selectedGait = 'walk';
  if (inp.cruiseToggle) {
    h.cruise = !h.cruise && h.selectedGait !== 'halt';
    env.cues.push({ type: 'cruise', on: h.cruise });
  }
  let brake = inp.brake;
  if (brake && h.cruise) {
    h.cruise = false;
    env.cues.push({ type: 'cruise', on: false });
  }
  const moving = inp.moveHeld || h.cruise || inp.cinematic;
  let gait: Gait = moving ? h.selectedGait : 'halt';
  // push: hold ≥ 0.3 s while galloping
  if (inp.push && h.selectedGait === 'gallop' && moving) h.pushHeldT += dt;
  else h.pushHeldT = 0;
  // entering push needs S ≥ 40 (§b.8); once pushing it runs until S = 0 or release
  const pushOk = h.gait === 'push' ? h.stamina > 0 : h.stamina >= tun.stamina.pushReallow;
  if (h.pushHeldT >= tun.stamina.pushHoldS && GAIT_RANK[h.anim.gait] >= GAIT_RANK.gallop && pushOk && !h.pushLocked) gait = 'push';
  // steering
  const aimingCam = inp.aiming && inp.steerMode === 'camera';
  let targetYaw: number | null = null;
  let steer = inp.steer;
  let steerSign = 0;
  let whip = false;
  const v = Math.abs(h.speed);
  if (inp.steerMode === 'camera' && !aimingCam) {
    if (inp.desiredHeading !== null && (inp.moveHeld || h.cruise)) {
      const err = wrapAngle(inp.desiredHeading - h.heading);
      targetYaw = inp.desiredHeading;
      // override intent: the player moves the stick toward the obstacle side after an avoidance began, i.e. the
      // desired heading changes from where it was when the correction started (not the horse's own deviation)
      if (Math.abs(h.avoidOffset) < 0.5 * DEG) h.course = inp.desiredHeading;
      const turnReq = wrapAngle(inp.desiredHeading - h.course);
      if (Math.abs(turnReq) > 5 * DEG) steerSign = Math.sign(turnReq);
      if (Math.abs(err) > tun.cameraReverseDeg * DEG && v >= d.walk * 0.75) {
        // "more than 135° away at walk or faster means slow down"; Whip-Around at bond 3 from canter or faster
        if (env.bond >= 3 && GAIT_RANK[h.anim.gait] >= GAIT_RANK.canter) whip = true;
        else brake = true;
      }
    } else targetYaw = null;
    steer = 0;
  } else {
    if (Math.abs(steer) >= 0.2) steerSign = Math.sign(steer);
  }
  // reverse: brake held at halt
  if (brake && v < 0.3 && h.speed > -0.05) h.reverseHeldT += dt;
  else if (!brake) h.reverseHeldT = 0;
  if (brake && h.reverseHeldT > 0.3) {
    gait = 'reverse';
    brake = false;
  }
  const hardPlant = brake && env.bond >= 3 && GAIT_RANK[h.anim.gait] >= GAIT_RANK.canter;
  // sidestep: halt and walk; trot needs bond 2
  let sidestep = 0;
  if (inp.sidestep && (GAIT_RANK[gait] <= GAIT_RANK.walk || (env.bond >= 2 && GAIT_RANK[gait] <= GAIT_RANK.trot))) sidestep = clamp(inp.sidestep, -1, 1);
  const courseYaw = targetYaw ?? h.heading - h.avoidOffset;
  return { gait, brake, hardPlant, targetYaw, steer, sidestep, forward: moving && !brake, courseYaw, steerSign, whip };
}

/**
 * Advance locomotion one sub-step with the given (already interpreted) intent.
 */
export function stepLocomotion(h: HorseState, intent: Intent, inp: HorseInput, dt: number, env: Env): void {
  const { tun, d, tack } = env;
  const s = sense(h, env);
  const G = s.G;
  const prevGait = h.gait;
  // ---- water state
  const r = s.waterRatio;
  const wasSwim = h.waterState === 'swim';
  let swimming = wasSwim ? !(r < tun.swim.exitRatio && s.crossSlopeDeg < tun.swim.exitBankDeg) : r > tun.swim.enterRatio;
  if (wasSwim && r < tun.swim.exitRatio && s.crossSlopeDeg >= tun.swim.exitBankDeg) swimming = true;
  if (swimming !== wasSwim) env.cues.push({ type: 'swim', on: swimming });
  if (swimming) h.waterState = 'swim';
  else {
    let st: HorseState['waterState'] = 'dry';
    for (const band of tun.water) if (r <= band.maxRatio) {
      st = band.state as HorseState['waterState'];
      break;
    }
    if (r > tun.water[tun.water.length - 1]!.maxRatio) st = 'transition';
    h.waterState = st;
  }
  if (r > 0.75 && !tack.sealedBags && !h.cargo.wet && env.ridden) {
    h.cargo.wet = true;
    env.cues.push({ type: 'bags_wet' });
  }

  h.jumpBufferT = Math.max(0, h.jumpBufferT - dt);
  // ---- action machine timers
  const act = h.action;
  act.t += dt;
  let control = 1; // fraction of steering the rider has
  let forcedGait: Gait | null = null;
  let forcedBrake = false;
  let forcedYaw: number | null = null;
  switch (act.kind) {
    case 'rear':
      control = 0;
      forcedBrake = true;
      if (act.t >= act.dur) {
        const away = h.fear.source ? yawOf(h.pos.x - h.fear.source.x, h.pos.z - h.fear.source.z) : h.heading;
        startAction(h, 'bolt', tun.fear.boltS, { yaw: away });
        env.cues.push({ type: 'spooked', level: 'bolt', fear: h.fear.value });
      }
      break;
    case 'bolt':
      control = tun.fear.boltSteer;
      forcedGait = 'gallop';
      forcedYaw = act.yaw ?? h.heading;
      if (act.t >= act.dur || (h.fear.value < tun.fear.bolt && inp.calm && env.bond >= 2)) {
        if (h.fear.value < tun.fear.bolt) h.fear.boltRecovered = true;
        startAction(h, 'none', 0);
      }
      break;
    case 'startle':
      if (act.t >= act.dur) {
        h.lateral = 0;
        startAction(h, 'none', 0);
      }
      break;
    case 'refuse':
    case 'jolt':
      forcedBrake = true;
      control = 0.5;
      if (act.t >= act.dur) startAction(h, 'none', 0);
      break;
    case 'stagger':
      control = 0.5;
      if (act.t >= act.dur) startAction(h, 'none', 0);
      break;
    case 'stumble':
      control = 0.3;
      if (act.t >= act.dur) startAction(h, 'none', 0);
      break;
    case 'crash':
    case 'fall':
      control = 0;
      forcedBrake = true;
      if (act.t >= act.dur) startAction(h, 'none', 0);
      break;
    default:
      break;
  }

  // ---- gait and caps
  const cap = swimming ? 'swim' : gaitCap(h, env, s);
  let gait: Gait = forcedGait ?? intent.gait;
  if (swimming) gait = GAIT_RANK[gait] >= GAIT_RANK.walk || intent.forward ? 'swim' : 'halt';
  else if (gait !== 'reverse' && gait !== 'halt') gait = minGait(gait, cap);
  if (gait === 'push' && (h.stamina <= 0 || h.pushLocked)) gait = 'gallop';
  if (env.ctx.stats.night_speed_cap_mps && env.ctx.isNight && !env.stats.special.owl_eye) {
    /* applied to v_target below */
  }
  h.gait = gait;
  if (GAIT_RANK[gait] < GAIT_RANK[prevGait] && h.cruise && cap !== 'push' && GAIT_RANK[cap] < GAIT_RANK[h.selectedGait]) {
    h.cruise = false;
    env.cues.push({ type: 'cruise', on: false });
  }

  // ---- probes: auto-avoid, jumps, drops (grounded, not in a set piece that owns the root)
  const airborne = !h.grounded;
  let brake = (intent.brake || forcedBrake) && act.kind !== 'bolt';
  let decelOverride: number | null = null;
  let vCap = Infinity;
  const pushing = gait === 'push';
  const ownsRoot = act.kind === 'jump' || act.kind === 'drop' || act.kind === 'whip_around' || airborne;

  // Auto-avoid
  let avoidOffsetTarget = 0;
  h.avoidBlocked = false;
  if (!ownsRoot && !swimming && Math.abs(h.speed) >= d.trot * 0.9 && h.speed > 0) {
    const course = forcedYaw ?? intent.courseYaw;
    const skip = h.avoidOverrideId ? [h.avoidOverrideId] : [];
    const av = autoAvoid(h, env, course, pushing, skip);
    // override: steering into the obstacle (opposite the correction) for 0.3 s
    if (av.offset !== 0 && intent.steerSign !== 0 && intent.steerSign === -Math.sign(av.offset) && !env.ai) {
      h.avoidOverrideT += dt;
      if (h.avoidOverrideT >= tun.avoid.overrideS) {
        h.avoidOverrideId = av.obstacleId;
        h.avoidOverrideT = 0;
      }
    } else if (av.offset === 0) h.avoidOverrideT = 0;
    if (h.avoidOverrideId) {
      // keep the override until that obstacle is behind the horse (or far away)
      const o = env.terrain.obstacles(h.pos.x, h.pos.z, 30).find((x) => x.id === h.avoidOverrideId);
      const f = fwd(h.heading);
      if (!o || (o.shape.x - h.pos.x) * f.x + (o.shape.z - h.pos.z) * f.z < -2) h.avoidOverrideId = null;
    }
    avoidOffsetTarget = av.offset;
    if (av.blocked) {
      h.avoidBlocked = true;
      // brake to canter; if still on collision course within canter stopping distance, balk to a stop
      const dStopNow = (h.speed * h.speed) / (2 * tun.decelBrake * G);
      if (av.obstacleDist < dStopNow + 1 && h.speed > 0.5) brake = true;
      else if (h.speed > d.canter) decelOverride = tun.decelBrake * G; // brake down to canter, not a coast
      if (GAIT_RANK[gait] > GAIT_RANK.canter) gait = 'canter';
    }
    if (av.personNear) vCap = Math.min(vCap, d.canter);
  } else {
    h.avoidOverrideT = 0;
  }
  // Jumps and refusals
  const band = h.anim.gait;
  const vAbs = Math.abs(h.speed);
  if (!ownsRoot && !swimming && h.speed >= 0 && (act.kind === 'none' || act.kind === 'refuse' || act.kind === 'jolt')) {
    const lame = h.injuries.lame || h.hp / d.hpMax < tun.hp.lameFrac;
    const airT = GAIT_RANK[band] >= GAIT_RANK.canter ? tun.jump.airFast : tun.jump.airTrot;
    const dStop = (vAbs * vAbs) / (2 * tun.decelBrake * G);
    // far enough to buffer a manual press up to 0.6 s early (the player never needs exact timing)
    const look = Math.max(dStop + 2, vAbs * (airT * 0.5 + 0.6) + 2.5, 4);
    const jp = probeAhead(h, env, look);
    const bodyFront = (tun.body.length / 2) * (d.H / 1.6);
    const takeoffDist = Math.max(0.3, vAbs * airT * 0.5 - jp.depth / 2 - (bodyFront - tun.body.radius * (d.H / 1.6)));
    const manual = inp.jump && h.fear.tellT <= 0;
    if (jp.kind !== 'none') {
      const fast = GAIT_RANK[band] >= GAIT_RANK.canter;
      const canAuto = fast && h.runUp >= tun.jump.minRunUp && jp.approachOk;
      const canManual = GAIT_RANK[band] >= GAIT_RANK.trot;
      // a press anywhere in the look window is buffered until the take-off point
      if (manual && canManual) h.jumpBufferT = Math.max(0.6, (jp.dist - takeoffDist) / Math.max(vAbs, 0.5) + 0.2);
      const wantsJump = canAuto || (h.jumpBufferT > 0 && canManual);
      const slowRefuse = vAbs < tun.jump.refuseSlowSpeed && jp.height > tun.jump.refuseSlowHeight;
      const tooHigh = !jp.jumpable;
      const refuses = tooHigh || slowRefuse || lame;
      if (wantsJump && !refuses && jp.dist <= takeoffDist + vAbs * dt) {
        startJump(h, env, jp.height + tun.jump.clearance, airT, h.jumpBufferT > 0, false);
        h.jumpedId = jp.id;
        h.jumpedT = h.t;
        h.jumpBufferT = 0;
      } else if (refuses && (jp.wide || jp.kind === 'ledge') && (((fast || h.jumpBufferT > 0 || env.ai) && jp.dist <= dStop + 1.5) || jp.dist <= 1.5)) {
        // refusal: plant and stop at the base (1.0 s), no throw (§b.6); then it stands there until turned away
        brake = jp.dist <= dStop + 1.5;
        if (jp.dist <= 1.5) vCap = 0;
        if (h.action.kind === 'none' && vAbs > 0.5) {
          startAction(h, 'refuse', vAbs / (tun.decelBrake * G) + tun.jump.refuseS);
          env.cues.push({ type: 'refuse', reason: lame ? 'lame' : tooHigh ? 'too_high' : 'too_slow' });
          h.runUp = 0;
          h.jumpBufferT = 0;
          const jolt = tun.jump.jolt;
          if (env.bond <= jolt.maxBond && env.d.courageEff < jolt.maxCourage && env.ridden) env.cues.push({ type: 'rider_jolt' });
        }
      } else if (!wantsJump && !refuses && fast && jp.wide && jp.dist <= dStop + 1) {
        // a jumpable fence but no valid auto-jump (short run-up or a bad angle): stop at the base rather than hit it
        brake = true;
      }
    } else if (manual) {
      // free jump with nothing ahead: full jump at trot or faster, hop at walk
      if (GAIT_RANK[band] >= GAIT_RANK.trot) startJump(h, env, tun.jump.freeJumpHeight, airT, true, false);
      else if (band === 'walk' || band === 'halt') startJump(h, env, tun.jump.hopHeight, tun.jump.hopAir, true, true);
    }
  }

  // Cliff and drop probe (§b.7.5)
  if (!ownsRoot && !swimming && (h.speed > 0.05 || h.action.kind === 'cliff_refuse' || h.forcedDrop) && h.action.kind !== 'jump') {
    const dp = probeDrop(h, env, h.speed >= 0 ? h.velYaw : h.heading, G);
    const c = tun.cliff;
    const refusesAll = env.stats.species_mods?.refuses_unsafe_terrain ?? false;
    let refusing = false;
    if (dp.found && !dp.water && h.speed >= -0.05) {
      const gapLimit = maxGap(env.stats.agility, vAbs, tun);
      if (dp.gap !== null && dp.gap <= gapLimit && GAIT_RANK[band] >= GAIT_RANK.trot) {
        // a gap the horse can clear: jump it at the edge
        const airT = GAIT_RANK[band] >= GAIT_RANK.canter ? tun.jump.airFast : tun.jump.airTrot;
        if (dp.edgeDist <= vAbs * dt + 0.3 && (GAIT_RANK[band] >= GAIT_RANK.canter || inp.jump)) startJump(h, env, 0.4, Math.max(airT, (dp.gap + 1) / Math.max(vAbs, 1)), inp.jump, false);
      } else if (dp.drop >= c.jumpDown && !h.forcedDrop) {
        // refuse with a sliding stop before the edge (rears if at gallop); force only by holding forward 1.0 s
        const always = dp.drop > c.refuse || refusesAll;
        const dStopHp = (vAbs * vAbs) / (2 * tun.decelHardPlant * G);
        if (dp.edgeDist <= dStopHp + c.margin + 0.5 || h.action.kind === 'cliff_refuse') {
          refusing = true;
          brake = true;
          decelOverride = tun.decelHardPlant * G;
          if (h.action.kind !== 'cliff_refuse') {
            startAction(h, 'cliff_refuse', 1e9, { hop: GAIT_RANK[band] >= GAIT_RANK.gallop });
            env.cues.push({ type: 'refuse', reason: 'cliff', dropM: dp.drop });
          }
          if (dp.edgeDist <= c.margin + 0.6) vCap = 0;
          const pushing = env.ridden && inp.moveHeld && Math.abs(wrapAngle((intent.targetYaw ?? h.heading) - h.heading)) < 30 * DEG && !inp.brake;
          if (!always && pushing && vAbs < 0.6) {
            h.forwardHoldT += dt;
            if (h.forwardHoldT >= c.forceHoldS) {
              // forced: the horse steps off the edge at a walk; the landing table applies
              h.forwardHoldT = 0;
              h.forcedDrop = true;
              h.bond.forcedDropsToday += 1;
              startAction(h, 'none', 0);
              refusing = false;
              vCap = Infinity;
              brake = false;
            }
          } else h.forwardHoldT = 0;
        }
      } else if (dp.drop >= c.rideDown && dp.drop < c.jumpDown && dp.edgeDist <= vAbs * dt + 0.3 && dp.gap === null) {
        if (GAIT_RANK[band] >= GAIT_RANK.canter) {
          startJump(h, env, 0.3, tun.jump.airFast, false, false);
          h.stamina = Math.max(0, h.stamina - tun.stamina.dropJumpCost);
        }
      } else if (dp.drop >= c.rideDown && dp.drop < c.jumpDown && GAIT_RANK[band] < GAIT_RANK.canter) {
        vCap = Math.min(vCap, d.walk); // picks its way down at walk/trot
      }
    }
    if (h.forcedDrop) vCap = Math.min(vCap, d.walk);
    if (!refusing && h.action.kind === 'cliff_refuse') startAction(h, 'none', 0);
  }

  // ---- Whip-Around (bond 3, 180° rollback from canter in 0.8 s)
  if (intent.whip && act.kind === 'none' && !ownsRoot) {
    if (vAbs <= d.canter + tun.hysteresis + 0.5) {
      const sgn = Math.sign(wrapAngle((intent.targetYaw ?? h.heading) - h.heading)) || 1;
      startAction(h, 'whip_around', 0.8, { yaw: h.heading, v0: h.speed, arc: sgn });
      env.cues.push({ type: 'whip_around' });
    } else brake = true;
  }

  // ---- target speed
  let vTarget: number;
  if (gait === 'reverse') vTarget = -tun.reverseSpeed;
  else if (gait === 'swim') vTarget = gaitSpeed(d, 'swim', env.bond, tun) * (h.stamina <= 0 ? tun.swim.exhaustedSpeedMult : 1);
  else vTarget = gaitSpeed(d, gait, env.bond, tun) * speedMultipliers(h, env, s, gait);
  if (intent.gait === 'halt' && gait !== 'reverse') vTarget = 0;
  if (forcedGait === 'gallop') vTarget = gaitSpeed(d, minGait('gallop', cap === 'swim' ? 'gallop' : cap), env.bond, tun) * s.speedMult;
  if (env.stats.night_speed_cap_mps && env.ctx.isNight && !env.stats.special.owl_eye) vTarget = Math.min(vTarget, env.stats.night_speed_cap_mps);
  vTarget = Math.min(vTarget, vCap);
  // road follow bend slowdown and cinematic handled in step.ts via intent; current refusal:
  if (!swimming && h.speed >= 0) {
    const f = fwd(h.heading);
    const ahead = env.terrain.sample(h.pos.x + f.x * 1.5, h.pos.z + f.z * 1.5);
    const cur = ahead.current ? Math.hypot(ahead.current.x, ahead.current.z) : 0;
    if (ahead.waterDepth / d.H > tun.swim.currentRefuseRatio && cur > tun.swim.currentRefuseMps && env.bond < tun.swim.currentBondOk && s.waterRatio <= tun.swim.currentRefuseRatio) {
      vTarget = Math.min(vTarget, 0);
      if (h.speed > 0.5) brake = true;
    }
  }
  // slopes: refuse to climb past the limit; slide back if already on it
  const refuseUp = env.d.maxSlopeGrade;
  h.slideBack = false;
  if (!swimming && s.grade > refuseUp && h.speed >= 0) {
    vTarget = Math.min(vTarget, 0);
    h.slideBack = true;
  }
  if (!swimming && s.grade < -refuseUp && h.speed > 0 && GAIT_RANK[gait] > GAIT_RANK.walk) vTarget = Math.min(vTarget, d.walk);
  if (brake) vTarget = 0;

  // ---- longitudinal dynamics
  if (act.kind === 'whip_around') {
    const u = clamp(act.t / act.dur, 0, 1);
    const v0w = act.v0 ?? 0;
    const sgn = act.arc ?? 1;
    h.heading = wrapAngle((act.yaw ?? 0) + sgn * Math.PI * (u * u * (3 - 2 * u)));
    if (u < 0.5) {
      h.speed = v0w * (1 - 2 * u);
      h.velYaw = act.yaw ?? h.heading;
    } else {
      h.speed = v0w * (2 * u - 1) * 0.6;
      h.velYaw = h.heading;
    }
    h.yawRate = (sgn * Math.PI * 6 * u * (1 - u)) / act.dur;
    h.aLong = 0;
    if (u >= 1) {
      startAction(h, 'none', 0);
      h.velYaw = h.heading;
      h.avoidOffset = 0;
    }
  } else if (!airborne) {
    const a0 = d.a0 * s.accelMult;
    let a: number;
    const v = h.speed;
    if (v < vTarget) {
      const up = a0 * (1 - tun.accelFalloff * Math.max(0, v) / Math.max(d.gallop, 1));
      a = Math.min(vTarget - v, Math.max(up, 0.2) * dt) / dt;
    } else {
      let D = tun.decelCoast;
      if (brake) D = (intent.hardPlant ? tun.decelHardPlant : tun.decelBrake) * G * tack.brakeDecelMult;
      if (decelOverride !== null) D = Math.max(D, decelOverride);
      if (h.skidT > 0) D += tun.skid.scrubDecel * G;
      a = -Math.min(v - vTarget, D * dt) / dt;
    }
    if (h.skidT > 0 && a > 0) a = Math.max(0, a - tun.skid.scrubDecel * G);
    if (h.slideBack && h.speed <= 0.05) {
      h.speed = -tun.slope.slideBack;
      a = 0;
    }
    h.speed += a * dt;
    h.aLong = a;
  }

  // ---- yaw with the grip circle and skid (§b.3)
  if (act.kind !== 'whip_around') {
    const turnGait: Gait = swimming ? 'swim' : act.kind === 'none' || act.kind === 'bolt' ? (h.speed < -0.05 ? 'reverse' : band === 'halt' && vAbs < 0.25 ? 'halt' : band) : band;
    const omegaGait = (tun.omegaMaxDeg[turnGait] ?? 55) * DEG * d.handling;
    const aMax = tun.gripBudget * G;
    const aLat = Math.sqrt(Math.max(0, aMax * aMax - h.aLong * h.aLong));
    const omegaGrip = aLat / Math.max(Math.abs(h.speed), 1);
    const omegaCap = Math.min(omegaGait, omegaGrip);
    const tau = tun.yawTau * tack.turnTauMult;
    // avoidance offset follows its target at the gait's turn rate
    const prevOffset = h.avoidOffset;
    const maxOffStep = omegaCap * dt;
    h.avoidOffset += clamp(avoidOffsetTarget - h.avoidOffset, -maxOffStep, maxOffStep);
    let omegaPlayer: number;
    let omegaReq: number;
    const yawTarget = forcedYaw !== null ? forcedYaw + (intent.targetYaw !== null ? wrapAngle(intent.targetYaw - forcedYaw) * control : intent.steer * control * 0.5) : intent.targetYaw;
    if (yawTarget !== null) {
      const err = wrapAngle(yawTarget - h.heading - h.yawRate * tau * 0.5);
      omegaPlayer = clamp(tun.headingGain * err, -omegaGait, omegaGait) * (forcedYaw !== null ? 1 : control);
      const errAv = wrapAngle(yawTarget + h.avoidOffset - h.heading - h.yawRate * tau * 0.5);
      omegaReq = clamp(tun.headingGain * errAv, -omegaGait, omegaGait) * (forcedYaw !== null ? 1 : control);
    } else {
      omegaPlayer = intent.steer * omegaGait * control;
      omegaReq = omegaPlayer + (h.avoidOffset - prevOffset) / dt;
      omegaReq = clamp(omegaReq, -omegaGait, omegaGait);
    }
    if (act.kind === 'rear' || act.kind === 'crash' || act.kind === 'fall' || airborne) {
      omegaReq = 0;
      omegaPlayer = 0;
    }
    // skid: the player's own request beyond the grip cap above 6 m/s
    // one skid per over-ask: re-armed once the request comes back inside the cap (interpretation; see README)
    if (Math.abs(omegaPlayer) <= omegaCap + 1e-6 && h.skidT <= 0) h.skidCooldown = 0;
    if (h.skidT <= 0 && Math.abs(omegaPlayer) > omegaCap + 1e-6 && Math.abs(h.speed) > tun.skid.minSpeed && !airborne && h.skidCooldown <= 0) {
      h.skidT = tun.skid.duration;
      h.skidCooldown = 1;
      const cost = Math.max(0, tun.skid.staminaCost + tack.skidCostAdd);
      h.stamina = Math.max(0, h.stamina - cost);
      h.regenDelay = tun.stamina.regenDelay;
      env.cues.push({ type: 'skid', speed: Math.abs(h.speed), surface: s.ground.surface });
      if (tack.fearOnSkidBelowBond4 > 0 && env.bond < 4) {
        h.fear.value = Math.min(100, h.fear.value + tack.fearOnSkidBelowBond4);
        h.fear.sinceEvent = 0;
      }
    }
    const omegaTarget = clamp(omegaReq, -omegaCap, omegaCap);
    h.yawRate += (omegaTarget - h.yawRate) * (1 - Math.exp(-dt / tau));
    h.heading = wrapAngle(h.heading + h.yawRate * dt);
    // velocity direction: lags in a skid, realigns at 60°/s after
    const maxSlip = tun.skid.maxSlipDeg * DEG;
    if (h.skidT > 0) {
      h.velYaw = wrapAngle(h.velYaw + h.yawRate * (1 - tun.skid.lag) * dt);
      const slip = wrapAngle(h.heading - h.velYaw);
      if (Math.abs(slip) > maxSlip) h.velYaw = wrapAngle(h.heading - Math.sign(slip) * maxSlip);
      h.skidT -= dt;
    } else {
      // velocity turns with the heading; leftover slip from a skid realigns at 60°/s
      h.velYaw = wrapAngle(h.velYaw + h.yawRate * dt);
      const slip = wrapAngle(h.heading - h.velYaw);
      const step = tun.skid.realignDegPerS * DEG * dt;
      h.velYaw = Math.abs(slip) <= step ? h.heading : wrapAngle(h.velYaw + Math.sign(slip) * step);
    }
    if (h.speed < 0) h.velYaw = h.heading;
  }

  // ---- lateral (sidestep, startle hop)
  if (act.kind === 'startle') {
    // hop already set
  } else {
    const latTarget = intent.sidestep * tun.sidestepSpeed;
    h.lateral += clamp(latTarget - h.lateral, -6 * dt, 6 * dt);
  }

  // ---- integrate position
  const fv = fwd(h.velYaw);
  const rv = right(h.heading);
  let vx = fv.x * h.speed + rv.x * h.lateral;
  let vz = fv.z * h.speed + rv.z * h.lateral;
  if (!swimming && s.crossSlopeDeg > tun.slope.crossSlopeDeg && h.grounded) {
    const dy = fwd(s.downhillYaw);
    vx += dy.x * tun.slope.crossSlopeSlip;
    vz += dy.z * tun.slope.crossSlopeSlip;
  }
  if (swimming && s.ground.current) {
    vx += s.ground.current.x * tun.swim.driftFrac;
    vz += s.ground.current.z * tun.swim.driftFrac;
  }
  const prevX = h.pos.x;
  const prevZ = h.pos.z;
  h.pos.x += vx * dt;
  h.pos.z += vz * dt;

  // ---- vertical
  verticalStep(h, env, dt, swimming);

  // ---- collisions
  collide(h, env, prevX, prevZ, intent);

  // ---- hazards (stumble), brambles
  const g2 = env.terrain.sample(h.pos.x, h.pos.z);
  if (g2.hazard && h.grounded && GAIT_RANK[h.anim.gait] >= GAIT_RANK.gallop && h.action.kind === 'none') {
    h.speed *= 1 - tun.collision.stumbleSpeedLoss;
    startAction(h, 'stumble', 0.6);
    env.cues.push({ type: 'stumble', hazard: g2.hazard });
    if (env.ridden && env.bond === 0 && env.d.throwResist < tun.collision.stumbleThrowResist) throwRider(h, env, 'stumble');
  }
  if (g2.thorns && h.speed > 1 && h.injuries.brambleGameS <= 0 && tack.brushDamageMult > 0) {
    h.injuries.brambleGameS = 300;
    env.cues.push({ type: 'injury', injury: 'bramble' });
  }

  // ---- distance bookkeeping
  const moved = Math.hypot(h.pos.x - prevX, h.pos.z - prevZ);
  if (h.grounded && act.kind !== 'refuse') h.runUp += moved;
  h.odo.total += moved;
  if (GAIT_RANK[h.anim.gait] >= GAIT_RANK.canter) h.odo.fast += moved;

  // ---- stamina
  staminaStep(h, env, dt, s, swimming);
}

export function startJump(h: HorseState, env: Env, arc: number, air: number, manual: boolean, hop: boolean): void {
  const { tun } = env;
  startAction(h, 'jump', air, { takeoffY: h.pos.y, arc, hop, v0: h.speed });
  h.grounded = false;
  // effective gravity so the arc peaks at `arc` at air/2 and returns to take-off height at `air`
  h.vy = (4 * arc) / air;
  h.runUp = 0;
  h.stamina = Math.max(0, h.stamina - tun.stamina.jumpCost);
  h.regenDelay = tun.stamina.regenDelay;
  env.cues.push({ type: 'jump', height: arc, manual, hop });
}

function verticalStep(h: HorseState, env: Env, dt: number, swimming: boolean): void {
  const { tun } = env;
  const g = env.terrain.sample(h.pos.x, h.pos.z);
  const groundY = g.height;
  const act = h.action;
  if (swimming) {
    // float: root rides at water surface minus withers depth
    const surfaceY = g.height + g.waterDepth;
    h.pos.y = Math.max(groundY, surfaceY - env.d.H * 0.9);
    h.grounded = true;
    h.vy = 0;
    return;
  }
  if (!h.grounded) {
    let gEff = 9.81;
    if (act.kind === 'jump' && act.t < act.dur) gEff = (8 * (act.arc ?? 0.5)) / (act.dur * act.dur);
    h.vy -= gEff * dt;
    h.pos.y += h.vy * dt;
    if (h.pos.y <= groundY) {
      const takeoff = act.takeoffY ?? h.pos.y;
      const drop = takeoff - groundY;
      h.pos.y = groundY;
      h.grounded = true;
      h.vy = 0;
      const forced = h.forcedDrop;
      h.forcedDrop = false;
      const intoWater = g.waterDepth / env.d.H > tun.cliff.swimRatio;
      startAction(h, 'none', 0);
      h.runUp = 0;
      applyDrop(h, env, Math.max(0, drop), forced, intoWater);
      // springy landing
      h.anim.springV -= Math.min(3, Math.sqrt(2 * 9.81 * Math.max(0, drop)) * 0.5);
    }
    return;
  }
  // grounded: follow the ground, or start falling off a step down
  if (groundY < h.pos.y - tun.jump.stepHeight) {
    h.grounded = false;
    h.vy = 0;
    if (act.kind === 'none') startAction(h, 'drop', 1e9, { takeoffY: h.pos.y, v0: h.speed });
    else h.action.takeoffY = h.pos.y;
    return;
  }
  h.pos.y = groundY;
}

function collide(h: HorseState, env: Env, prevX: number, prevZ: number, intent: Intent): void {
  const { tun, d } = env;
  const bodyScale = d.H / 1.6;
  const radius = tun.body.radius * bodyScale;
  const half = (tun.body.length / 2 - tun.body.radius) * bodyScale;
  const f = fwd(h.heading);
  const near = env.terrain.obstacles(h.pos.x, h.pos.z, half + radius + 2);
  const c = tun.collision;
  for (const o of near) {
    const height = o.topY - h.pos.y;
    // vertical overlap with the body (hooves at pos.y, back at H)
    if (o.topY <= h.pos.y + 0.02 || o.baseY >= h.pos.y + d.H + 0.3) continue;
    if (h.grounded && height < tun.jump.stepHeight && o.kind !== 'person' && o.kind !== 'horse') continue;
    // the obstacle the horse is jumping (or just jumped) is cleared: hooves follow the arc, the root does not
    if (o.id === h.jumpedId && h.t - h.jumpedT < 1.2) continue;
    const seg = segmentToShape(h.pos.x - f.x * half, h.pos.z - f.z * half, h.pos.x + f.x * half, h.pos.z + f.z * half, o);
    const pen = radius - seg.d;
    if (pen <= 0) continue;
    const fv = fwd(h.velYaw);
    const vx = fv.x * h.speed + right(h.heading).x * h.lateral - (o.vel?.x ?? 0);
    const vz = fv.z * h.speed + right(h.heading).z * h.lateral - (o.vel?.z ?? 0);
    const vN = Math.max(0, -(vx * seg.nx + vz * seg.nz));
    const overridden = h.avoidOverrideId === o.id || (intent.steerSign !== 0 && h.avoidOverrideT > 0);
    if (o.kind === 'person') {
      const last = h.trampled[o.id];
      if (last !== undefined && h.t - last < 1.0) continue;
      h.trampled[o.id] = h.t;
      trample(h, env, o.id, vN);
      continue;
    }
    if (o.kind === 'soft') {
      if (!h.brokenSoft.includes(o.id)) {
        h.brokenSoft.push(o.id);
        h.speed *= 1 - c.softSpeedLoss;
        env.cues.push({ type: 'soft_break', id: o.id });
        env.cues.push({ type: 'collision', kind: 'soft', vN, speed: Math.abs(h.speed), obstacleId: o.id, overridden });
      }
      continue;
    }
    // push out
    h.pos.x += seg.nx * pen;
    h.pos.z += seg.nz * pen;
    if (vN < 0.05) continue;
    // a continuing contact with the same obstacle is one collision, not one per frame
    const sameContact = h.contactId === o.id && h.t - h.lastCollisionT < 0.5;
    h.contactId = o.id;
    h.lastCollisionT = h.t;
    if (sameContact && vN < c.bumpBelow) {
      projectOff(h, seg.nx, seg.nz);
      continue;
    }
    const speedBefore = Math.abs(h.speed);
    if (o.kind === 'horse') {
      h.speed *= 1 - c.horseBumpLoss;
      env.cues.push({ type: 'collision', kind: 'horse', vN, speed: speedBefore, obstacleId: o.id, overridden });
      continue;
    }
    const vmag = Math.hypot(vx, vz) || 1;
    const cosA = clamp(-(vx * seg.nx + vz * seg.nz) / vmag, -1, 1);
    const angle = Math.acos(cosA);
    if (vN < c.bumpBelow) {
      projectOff(h, seg.nx, seg.nz);
      env.cues.push({ type: 'collision', kind: 'bump', vN, speed: speedBefore, obstacleId: o.id, overridden });
    } else if (vN <= c.crashAbove) {
      addCollisionDamage(h, c.staggerHpPer * (vN - c.bumpBelow), env);
      projectOff(h, seg.nx, seg.nz);
      startAction(h, 'stagger', c.staggerS);
      env.cues.push({ type: 'collision', kind: 'stagger', vN, speed: speedBefore, obstacleId: o.id, overridden });
    } else if (angle < c.crashFrontalDeg * DEG) {
      const dmg = c.crashHpBase + c.crashHpPer * (vN - c.crashAbove);
      addCollisionDamage(h, dmg, env);
      h.speed = 0;
      startAction(h, 'crash', c.crashStumbleS);
      env.cues.push({ type: 'collision', kind: 'crash', vN, speed: speedBefore, obstacleId: o.id, overridden });
      throwRider(h, env, 'crash');
    } else {
      h.speed *= 1 - c.glancingSpeedLoss;
      projectOff(h, seg.nx, seg.nz);
      startAction(h, 'stagger', c.staggerS);
      env.cues.push({ type: 'collision', kind: 'glancing', vN, speed: speedBefore, obstacleId: o.id, overridden });
    }
  }
  void prevX;
  void prevZ;
}

function projectOff(h: HorseState, nx: number, nz: number): void {
  const fv = fwd(h.velYaw);
  const vx = fv.x * h.speed;
  const vz = fv.z * h.speed;
  const vn = vx * nx + vz * nz;
  if (vn >= 0) return;
  const tx = vx - vn * nx;
  const tz = vz - vn * nz;
  const hf = fwd(h.heading);
  h.speed = Math.max(0, tx * hf.x + tz * hf.z);
}

/** Trample table (§b.7.7): damage on a 100-HP adult-human scale. */
export function trampleDamage(vN: number, courage: number, tun: HorseTunables): { damage: number; result: 'shove' | 'knockdown' | 'ragdoll' | 'launch' } {
  const t = tun.trample;
  let damage: number;
  let result: 'shove' | 'knockdown' | 'ragdoll' | 'launch';
  if (vN < t.shove) {
    damage = 0;
    result = 'shove';
  } else if (vN < t.knock) {
    damage = Math.min(24, 6 * (vN - t.shove));
    result = 'knockdown';
  } else if (vN < t.ragdoll) {
    damage = Math.min(48, 24 + 6 * (vN - t.knock));
    result = 'ragdoll';
  } else {
    damage = Math.min(t.maxDamage, 48 + 8 * (vN - t.ragdoll));
    result = 'launch';
  }
  if (courage >= t.braveCourage) damage *= t.braveMult;
  return { damage, result };
}

function trample(h: HorseState, env: Env, victim: string, vN: number): void {
  const { damage, result } = trampleDamage(vN, env.d.courageEff, env.tun);
  if (vN >= env.tun.trample.shove) h.speed *= 1 - env.tun.trample.speedLoss;
  env.cues.push({ type: 'trample', victim, vN, damage, result });
}

function staminaStep(h: HorseState, env: Env, dt: number, s: Surroundings, swimming: boolean): void {
  const { tun, tack, stats, ctx } = env;
  const sMax = staminaMax(env);
  const band = h.anim.gait;
  let g: Gait = swimming ? 'swim' : band;
  if (!swimming && h.gait === 'push' && GAIT_RANK[band] >= GAIT_RANK.gallop) g = 'push';
  if (band === 'push') g = 'push';
  let rate = tun.stamina.rates[g] ?? 0;
  if (!h.grounded && h.action.kind === 'jump') rate = 0;
  const tonic = h.care.tonicT > h.t;
  if (rate < 0) {
    if (g === 'gallop' || g === 'push') {
      const loadKg = h.rider.riderMassKg * (h.rider.phase === 'mounted' ? 1 : 0) + tack.massKg + h.cargo.inventoryKg + (h.cargo.stowed?.massKg ?? 0);
      const loadMult = 1 + tun.stamina.loadPer * Math.max(0, loadKg / env.d.carryKg - tun.stamina.loadFree);
      const slopeMult = s.grade > tun.slope.uphillStart ? 1 + tun.slope.uphillDrainPer * s.grade : 1;
      let weather = 1;
      if (ctx.hot) weather *= tun.heatDrainMult * tack.staminaDrainHotMult;
      if (ctx.cold) weather *= tack.staminaDrainColdMult;
      const drain = s.staminaMult * slopeMult * loadMult * weather * tack.staminaDrainMult * (stats.special.glass_wind ? 1.25 : 1);
      rate *= drain;
    }
    if (tonic) rate = 0;
    if (rate < 0) {
      h.stamina += rate * dt;
      h.regenDelay = tun.stamina.regenDelay;
    }
  } else if (rate > 0) {
    if (h.regenDelay > 0) h.regenDelay = Math.max(0, h.regenDelay - dt);
    else {
      let mult = (stats.special.bellows ? tun.stamina.bellows : 1) * tack.staminaRegenMult;
      if (h.injuries.snakebiteGameS > 0) mult *= 0.5;
      if (h.injuries.brambleGameS > 0) mult *= 0.95;
      h.stamina += rate * mult * dt;
    }
  }
  if (h.stamina <= 0 && rate < 0) {
    h.stamina = 0;
    const secondWindReady = env.bond >= 5 && ctx.gameTime - h.bond.secondWindGameS >= tun.stamina.secondWindCooldownGameS;
    if (secondWindReady) {
      h.bond.secondWindGameS = ctx.gameTime;
      h.stamina = sMax * tun.stamina.secondWindRefill;
      env.cues.push({ type: 'second_wind' });
    } else if (h.windedT <= 0 && !swimming) {
      h.windedT = tun.stamina.windedS;
      h.gallopLocked = true;
      h.pushLocked = true;
      if (h.cruise) {
        h.cruise = false;
        env.cues.push({ type: 'cruise', on: false });
      }
      env.cues.push({ type: 'winded' });
    }
  }
  h.stamina = clamp(h.stamina, 0, sMax);
  if (h.windedT > 0) h.windedT = Math.max(0, h.windedT - dt);
  if (h.windedT <= 0) {
    if (h.gallopLocked && h.stamina >= tun.stamina.gallopReallow) h.gallopLocked = false;
    if (h.pushLocked && h.stamina >= tun.stamina.pushReallow) h.pushLocked = false;
  }
  // push is never allowed below 40 once it has run dry
  if (swimming && h.stamina <= 0) {
    h.swimZeroT += dt;
    h.hp = Math.max(0, h.hp - tun.swim.exhaustedHpPerS * dt);
    if (h.swimZeroT >= tun.swim.exhaustedSlideOffS && env.ridden) throwRider(h, env, 'swim_exhausted');
  } else h.swimZeroT = 0;
}
