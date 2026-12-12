/**
 * Steering and the doc's "simple avoidance" (ai.md d.7, d.9): follow the look-ahead target, arrive, keep a
 * formation slot, sample 8 candidate velocities around the desired one and score them by deviation and
 * time-to-collision with up to 6 neighbours within 4 m, never step where the probe says the ground ends, and
 * turn riders and wagons no tighter than r = v² / a. Output is a desired velocity and facing for the same
 * character motor the player uses. Arithmetic only (b.5 rule 5): bit-identical everywhere.
 */
import { datan2, dcos, dsin } from './detmath';

export interface SteerAgent {
  /** Slot or uid: ties break toward the lower id. */
  id: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  radius_m: number;
  maxSpeed_mps: number;
  /** Lateral acceleration limit (riders 6, wagons 2.5); 0 turns on the spot. */
  latAccel_mps2?: number;
  /** Current heading (yaw, radians; forward is -Z at yaw 0) for riders and wagons. */
  yaw?: number;
}

export interface SteerNeighbour {
  id: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  radius_m: number;
}

export interface SteerGoal {
  /** Look-ahead target (Navigator.nextTarget) or the final point. */
  x: number;
  z: number;
  /** Cruise speed (default the agent's max). */
  speed_mps?: number;
  /** Distance left along the corridor: arrival slows down near the end. */
  remaining_m?: number;
  /** Slow to a stop at the end of the corridor. */
  arrive?: boolean;
  /** Speed cap before a bend (SteerTarget.speedCap_mps). */
  speedCap_mps?: number;
  /** Keep a formation slot instead: offset in the leader's frame (right, back), metres. */
  formation?: { leaderX: number; leaderZ: number; leaderYaw: number; leaderSpeed_mps: number; right_m: number; back_m: number };
}

/** Ground probe: may the agent move straight from (x0, z0) to (x1, z1)? (walls, ledges, deep water). */
export type SteerProbe = (x0: number, z0: number, x1: number, z1: number) => boolean;

export interface SteerOptions {
  dt?: number;
  /** Time horizon for collisions (s). */
  horizon_s?: number;
  maxNeighbours?: number;
  neighbourRadius_m?: number;
  /** Extra personal space added to the sum of radii. */
  margin_m?: number;
}

export interface SteerOutput {
  vx: number;
  vz: number;
  speed_mps: number;
  /** Yaw to face (forward -Z at 0), and the same as a unit vector. */
  yaw: number;
  faceX: number;
  faceZ: number;
  /** Every candidate was rejected: the agent stops (stuck counter should run). */
  blocked: boolean;
  /** Index of the chosen candidate (0 desired, 8 stop): for tests and the debug overlay. */
  choice: number;
}

/** Candidate rotations (radians) of the desired velocity, plus a half-speed one and stop. */
const ROT = [0, 0.4363323, -0.4363323, 0.8726646, -0.8726646, 1.3962634, -1.3962634];
const ROT_C = ROT.map((a) => dcos(a));
const ROT_S = ROT.map((a) => dsin(a));

/** Earliest t in [0, horizon] with |p - w t| <= R, or Infinity. */
function timeToCollision(px: number, pz: number, wx: number, wz: number, R: number, horizon: number): number {
  const c = px * px + pz * pz - R * R;
  if (c <= 0) return 0;
  const a = wx * wx + wz * wz;
  if (a < 1e-12) return Infinity;
  const b = px * wx + pz * wz;
  if (b <= 0) return Infinity;
  const disc = b * b - a * c;
  if (disc <= 0) return Infinity;
  const t = (b - Math.sqrt(disc)) / a;
  return t >= 0 && t <= horizon ? t : Infinity;
}

export function steer(agent: SteerAgent, goal: SteerGoal, neighbours: readonly SteerNeighbour[], probe?: SteerProbe | null, opts: SteerOptions = {}): SteerOutput {
  const dt = opts.dt ?? 1 / 60;
  const horizon = opts.horizon_s ?? 2.5;
  const margin = opts.margin_m ?? 0.05;
  const maxN = opts.maxNeighbours ?? 6;
  const nR = opts.neighbourRadius_m ?? 4;
  const lat = agent.latAccel_mps2 ?? 0;

  // 1. desired velocity
  let tx = goal.x;
  let tz = goal.z;
  let cruise = Math.min(goal.speed_mps ?? agent.maxSpeed_mps, agent.maxSpeed_mps);
  if (goal.formation) {
    const f = goal.formation;
    // leader frame: forward = (-sin yaw, -cos yaw), right = (cos yaw, -sin yaw)
    const fx = -dsin(f.leaderYaw);
    const fz = -dcos(f.leaderYaw);
    const rx = dcos(f.leaderYaw);
    const rz = -dsin(f.leaderYaw);
    tx = f.leaderX + rx * f.right_m - fx * f.back_m;
    tz = f.leaderZ + rz * f.right_m - fz * f.back_m;
    const gap = Math.hypot(tx - agent.x, tz - agent.z);
    // match the leader's speed, catch up when behind the slot (gain 1/s)
    cruise = Math.min(agent.maxSpeed_mps, f.leaderSpeed_mps + gap * 1.0);
    if (gap < 0.15) cruise = Math.min(cruise, f.leaderSpeed_mps);
  }
  let dx = tx - agent.x;
  let dz = tz - agent.z;
  const dist = Math.hypot(dx, dz);
  if (dist > 1e-9) {
    dx /= dist;
    dz /= dist;
  } else {
    dx = 0;
    dz = 0;
  }
  let speed = cruise;
  if (goal.speedCap_mps !== undefined && goal.speedCap_mps < speed) speed = Math.max(0, goal.speedCap_mps);
  const remaining = goal.remaining_m ?? dist;
  if (goal.arrive || goal.formation) {
    // slow so we can stop: foot over 1.5 m, riders and wagons over v²/(2·a)
    const slowR = lat > 0 ? Math.max(3, (speed * speed) / (2 * lat)) : 1.5;
    const d = goal.formation ? dist : remaining;
    if (d < slowR) speed = Math.max(goal.formation ? 0 : 0, speed * (d / slowR));
    if (d < 0.05) speed = 0;
  }
  // 2. riders and wagons: limit the turn rate to a / v
  if (lat > 0 && speed > 0.1 && (agent.vx !== 0 || agent.vz !== 0 || agent.yaw !== undefined)) {
    const curYaw = agent.yaw ?? datan2(-agent.vx, -agent.vz);
    const want = datan2(-dx, -dz);
    let diff = want - curYaw;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    const v = Math.max(1, Math.hypot(agent.vx, agent.vz));
    const maxTurn = (lat / v) * dt * 6; // per think step (steering runs every tick; motor smooths further)
    if (Math.abs(diff) > maxTurn) {
      const yaw = curYaw + (diff > 0 ? maxTurn : -maxTurn);
      dx = -dsin(yaw);
      dz = -dcos(yaw);
      // tighter than r = v²/a: slow down so the next ticks can make the turn
      const ratio = maxTurn / Math.abs(diff);
      speed = Math.max(speed * Math.max(0.3, ratio), Math.min(speed, 1));
    }
  }
  const v0x = dx * speed;
  const v0z = dz * speed;

  // 3. neighbours: nearest first (ties by id), within range, capped
  const near: { n: SteerNeighbour; d2: number }[] = [];
  for (const n of neighbours) {
    if (n.id === agent.id) continue;
    const ex = n.x - agent.x;
    const ez = n.z - agent.z;
    const d2 = ex * ex + ez * ez;
    if (d2 <= nR * nR) near.push({ n, d2 });
  }
  near.sort((a, b) => a.d2 - b.d2 || a.n.id - b.n.id);
  if (near.length > maxN) near.length = maxN;

  // 4. candidates
  const cand: [number, number][] = [];
  for (let k = 0; k < ROT.length; k++) cand.push([v0x * ROT_C[k]! - v0z * ROT_S[k]!, v0x * ROT_S[k]! + v0z * ROT_C[k]!]);
  cand.push([v0x * 0.5, v0z * 0.5]);
  cand.push([0, 0]); // stop, always last
  let best = cand.length - 1;
  let bestScore = Infinity;
  const look = Math.max(0.6, agent.radius_m + 0.3);
  for (let k = 0; k < cand.length; k++) {
    const [cx, cz] = cand[k]!;
    const cs = Math.hypot(cx, cz);
    // deviation from the desired velocity
    let score = Math.hypot(cx - v0x, cz - v0z) / Math.max(0.5, speed);
    // pass on the right: a small, fixed bias breaks head-on symmetry deterministically
    if (k > 0 && k < 7 && k % 2 === 1) score += 0.04;
    let reject = false;
    for (const { n } of near) {
      const px = n.x - agent.x;
      const pz = n.z - agent.z;
      const R = agent.radius_m + n.radius_m + margin;
      const dNow = Math.hypot(px, pz);
      if (dNow < R) {
        // already too close: only candidates that open the gap are allowed
        const open = -(px * cx + pz * cz);
        if (cs > 1e-6 && open < 0) {
          reject = true;
          break;
        }
        continue;
      }
      // reciprocal: each agent takes half the avoidance (2c - v_self - v_other)
      const wx = 2 * cx - agent.vx - n.vx;
      const wz = 2 * cz - agent.vz - n.vz;
      const ttc = timeToCollision(px, pz, wx, wz, R, horizon);
      // and the plain prediction (the neighbour may not cooperate)
      const ttc2 = timeToCollision(px, pz, cx - n.vx, cz - n.vz, R, horizon);
      if (ttc2 < 0.35 || ttc < 0.2) {
        reject = true;
        break;
      }
      const t = Math.min(ttc, ttc2 * 1.5);
      if (t < Infinity) score += 1.2 / t;
    }
    if (reject && k !== cand.length - 1) continue;
    if (reject) score += 100;
    // ground probe: no walking off ledges, into walls or deep water
    if (probe && cs > 1e-6) {
      const s = Math.max(look, cs * 0.5) / cs;
      if (!probe(agent.x, agent.z, agent.x + cx * s, agent.z + cz * s)) continue;
    }
    if (score < bestScore - 1e-12) {
      bestScore = score;
      best = k;
    }
  }
  const [vx, vz] = cand[best]!;
  const sp = Math.hypot(vx, vz);
  // facing: along the velocity, else toward the target, else keep
  let fx = vx;
  let fz = vz;
  if (sp < 0.05) {
    fx = dx;
    fz = dz;
  }
  const fl = Math.hypot(fx, fz);
  let yaw = agent.yaw ?? 0;
  let faceX = -dsin(yaw);
  let faceZ = -dcos(yaw);
  if (fl > 1e-6) {
    faceX = fx / fl;
    faceZ = fz / fl;
    yaw = datan2(-faceX, -faceZ);
  }
  return { vx, vz, speed_mps: sp, yaw, faceX, faceZ, blocked: best === cand.length - 1 && speed > 0.05, choice: best };
}

/**
 * Stuck detector (d.9): progress under 0.3 m over 2 s while moving -> repath; three repaths in 10 s -> mark the
 * corridor bad for 30 s; stuck 8 s and not on screen -> snap to the nearest walkable cell within 3 m.
 * Plain data so it can live in the NPC's saved state.
 */
export interface StuckState {
  anchorX: number;
  anchorZ: number;
  anchorT: number;
  stuckSince: number;
  repaths: number[];
}

export function newStuckState(x: number, z: number, t: number): StuckState {
  return { anchorX: x, anchorZ: z, anchorT: t, stuckSince: -1, repaths: [] };
}

export type StuckAction = 'none' | 'repath' | 'mark_bad' | 'snap';

export function updateStuck(s: StuckState, x: number, z: number, t: number, moving: boolean, onScreen: boolean, cfg = { progress_m: 0.3, window_s: 2, snap_s: 8 }): StuckAction {
  if (!moving || Math.hypot(x - s.anchorX, z - s.anchorZ) >= cfg.progress_m) {
    s.anchorX = x;
    s.anchorZ = z;
    s.anchorT = t;
    s.stuckSince = -1;
    return 'none';
  }
  if (t - s.anchorT < cfg.window_s) return 'none';
  if (s.stuckSince < 0) s.stuckSince = s.anchorT;
  if (!onScreen && t - s.stuckSince >= cfg.snap_s) return 'snap';
  // one repath per window
  s.anchorT = t;
  s.repaths = s.repaths.filter((r) => t - r < 10);
  s.repaths.push(t);
  return s.repaths.length >= 3 ? 'mark_bad' : 'repath';
}
