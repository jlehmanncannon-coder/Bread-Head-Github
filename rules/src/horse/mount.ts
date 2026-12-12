/**
 * Mounting and dismounting as timed states (design/horses.md §c.6), the rider's throw recovery (§b.7.8),
 * and the wagon-team rules (§j). Mutating helpers; api.ts wraps them with a clone.
 */
import { clamp, wrapAngle, DEG, type Vec3 } from '../core';
import type { HorseState, MountVariant } from './state';
import type { HorseStats } from './ports';
import type { TackEffects } from './tack';
import type { Derived } from './derive';
import { HORSE_TUNABLES, type HorseTunables } from './tunables';
import { fwd, yawOf } from './geom';
import { setMode } from './brain';

export interface RiderApproach {
  /** Player position (feet) and velocity. */
  pos: Vec3;
  vel: Vec3;
  facing: number;
}

export type MountFailure = 'too_far' | 'unavailable' | 'not_rideable' | 'horse_too_fast' | 'already_mounted' | 'too_high';

export interface MountResult {
  ok: boolean;
  variant?: MountVariant;
  side?: 'left' | 'right' | 'rear' | 'above';
  durationS?: number;
  reason?: MountFailure;
}

/** Saddle height above the horse root (m). */
export function saddleHeight(d: Derived, tun: HorseTunables = HORSE_TUNABLES): number {
  return d.H * tun.mount.saddleHeightFrac;
}

/** Pick the mount variant for the rider's approach, or explain why not (§c.6). Pure. */
export function chooseMount(h: HorseState, rider: RiderApproach, stats: HorseStats, tack: TackEffects, d: Derived, tun: HorseTunables = HORSE_TUNABLES): MountResult {
  const m = tun.mount;
  if (h.rider.phase === 'mounted' || h.rider.phase === 'mounting') return { ok: false, reason: 'already_mounted' };
  const mode = h.brain.mode;
  if (mode === 'downed' || mode === 'dead' || mode === 'carted' || mode === 'stabled') return { ok: false, reason: 'unavailable' };
  if (stats.rideable === false || !tack.riderAllowed) return { ok: false, reason: 'not_rideable' };
  const dx = rider.pos.x - h.pos.x;
  const dz = rider.pos.z - h.pos.z;
  const dist = Math.hypot(dx, dz);
  const above = rider.pos.y - (h.pos.y + saddleHeight(d, tun));
  const bearing = wrapAngle(yawOf(dx, dz) - h.heading);
  const mult = tack.mountTimeMult;
  // drop-in from above: up to 3 m above the saddle
  if (above > 0.3) {
    if (above > m.dropIn.maxAbove) return { ok: false, reason: 'too_high' };
    if (dist <= m.dropIn.range) return { ok: true, variant: 'drop_in', side: 'above', durationS: m.dropIn.s * mult };
    return { ok: false, reason: 'too_far' };
  }
  const pSpeed = Math.hypot(rider.vel.x, rider.vel.z);
  const vH = Math.abs(h.speed);
  const canterMax = d.canter + tun.hysteresis;
  // running mount: player jogging or faster, horse at canter or slower, within 2.5 m, headings within 45°
  if (pSpeed >= m.running.minPlayerSpeed - 1e-9) {
    const pYaw = yawOf(rider.vel.x, rider.vel.z);
    const headDiff = Math.abs(wrapAngle(pYaw - h.heading));
    if (vH > canterMax) return { ok: false, reason: 'horse_too_fast' };
    if (dist <= m.running.range && headDiff <= m.running.maxHeadingDeg * DEG)
      return { ok: true, variant: 'running', side: bearing < 0 ? 'left' : 'right', durationS: m.running.s * mult };
  }
  if (vH > 0.6) return { ok: false, reason: dist <= m.running.range ? 'horse_too_fast' : 'too_far' };
  if (dist > m.standard.range) return { ok: false, reason: 'too_far' };
  if (Math.abs(bearing) > 135 * DEG && h.bond.level >= m.rearVault.bond) return { ok: true, variant: 'rear_vault', side: 'rear', durationS: m.rearVault.s * mult };
  return { ok: true, variant: 'standard', side: bearing < 0 ? 'left' : 'right', durationS: m.standard.s * mult };
}

/** Begin mounting. The horse keeps its speed for a running mount; otherwise it stands. */
export function beginMount(h: HorseState, res: MountResult, riderMassKg: number): void {
  if (!res.ok || !res.variant) return;
  h.rider = { ...h.rider, phase: 'mounting', variant: res.variant, side: res.side ?? null, t: 0, dur: res.durationS ?? 0.6, riderMassKg };
  if (res.variant !== 'running') {
    h.cruise = false;
  }
  setMode(h, 'ridden');
}

export type DismountKind = 'tap' | 'hold';
export type DismountFailure = 'not_mounted' | 'too_fast';

export interface DismountResult {
  ok: boolean;
  variant?: MountVariant;
  durationS?: number;
  reason?: DismountFailure;
  /** Rider exit velocity for a bail-out (roll on landing; no damage under 10 m/s). */
  exitVel?: Vec3;
  /** Combat hop-off: the rider lands facing this yaw with the weapon ready. */
  faceYaw?: number;
}

/** Dismount (tap at trot or slower; hold 0.4 s to bail out at canter or faster; combat hop-off). */
export function chooseDismount(h: HorseState, kind: DismountKind, combatActive: boolean, cameraYaw: number, d: Derived, tun: HorseTunables = HORSE_TUNABLES): DismountResult {
  if (h.rider.phase !== 'mounted') return { ok: false, reason: 'not_mounted' };
  const m = tun.mount;
  const v = Math.abs(h.speed);
  const fast = v > (d.trot + d.canter) / 2 + tun.hysteresis;
  if (kind === 'hold' && fast) {
    const f = fwd(h.velYaw);
    return { ok: true, variant: 'bail_out', durationS: m.bailOut.s, exitVel: { x: f.x * h.speed * tun.rider.launchMult, y: 1.0, z: f.z * h.speed * tun.rider.launchMult } };
  }
  if (fast) return { ok: false, reason: 'too_fast' };
  if (combatActive) return { ok: true, variant: 'combat_hop', durationS: m.combatHop.s, faceYaw: cameraYaw };
  return { ok: true, variant: 'dismount', durationS: m.dismount.s };
}

export function beginDismount(h: HorseState, res: DismountResult): void {
  if (!res.ok || !res.variant) return;
  h.rider = { ...h.rider, phase: 'dismounting', variant: res.variant, t: 0, dur: res.durationS ?? 0.5 };
  h.cruise = false;
}

/** Transfer leap onto a train car or wagon: speed match within 3 m/s, gap ≤ 2.5 m (0.8 s). */
export function canTransfer(h: HorseState, targetSpeed: number, gapM: number, tun: HorseTunables = HORSE_TUNABLES): DismountResult {
  if (h.rider.phase !== 'mounted') return { ok: false, reason: 'not_mounted' };
  if (Math.abs(Math.abs(h.speed) - targetSpeed) > tun.mount.transfer.speedMatch || gapM > tun.mount.transfer.gap) return { ok: false, reason: 'too_fast' };
  return { ok: true, variant: 'transfer', durationS: tun.mount.transfer.s };
}

/**
 * Rider recovery after a throw (§b.7.8): the ragdoll lasts at least 0.8 s and until the body is under 1 m/s,
 * get-up takes 0.7 s (0.5 s if the player presses any input), and throw-to-control is capped at 2.5 s.
 * Returns seconds from the throw until control returns.
 */
export function throwToControlS(ragdollSettleS: number, inputPressed: boolean, tun: HorseTunables = HORSE_TUNABLES): number {
  const r = tun.rider;
  const rag = Math.max(r.ragdollMinS, ragdollSettleS);
  return Math.min(r.controlCapS, rag + (inputPressed ? r.getUpFastS : r.getUpS));
}

/** Landing damage hook: equivalent height for the on-foot fall formula, 0 under 10 m/s (rolling dismount). */
export function riderLandingHeight(launch: Vec3, tun: HorseTunables = HORSE_TUNABLES): number {
  const v = Math.hypot(launch.x, launch.y, launch.z);
  if (v < tun.rider.safeRollSpeed) return 0;
  return (v * v) / (2 * 9.81);
}

// -------------------------------------------------------------------------------------------------
// Wagon teams (§j)

export interface TeamMember {
  id: string;
  gallopMps: number;
  pullN: number;
  /** Fear 0..100: a spooked member adds lateral jerk. */
  fear: number;
  /** Downed or dead members drop out of the team. */
  out?: boolean;
}

export interface TeamResult {
  ok: boolean;
  reason?: 'too_few' | 'too_many' | 'unknown_vehicle';
  topSpeedMps: number;
  pullN: number;
  /** Lateral jerk (m/s²) the vehicle physics should add from spooked members. */
  lateralJerk: number;
  activeMembers: number;
}

/** Team speed = min over members of gallop × 0.6, capped by the vehicle; if load force exceeds pull, × pull/load. */
export function teamPerformance(vehicle: string, members: readonly TeamMember[], loadN: number, tun: HorseTunables = HORSE_TUNABLES): TeamResult {
  const v = tun.vehicles[vehicle];
  const active = members.filter((m) => !m.out);
  if (!v) return { ok: false, reason: 'unknown_vehicle', topSpeedMps: 0, pullN: 0, lateralJerk: 0, activeMembers: active.length };
  if (active.length > v.maxAnimals) return { ok: false, reason: 'too_many', topSpeedMps: 0, pullN: 0, lateralJerk: 0, activeMembers: active.length };
  if (active.length < 1) return { ok: false, reason: 'too_few', topSpeedMps: 0, pullN: 0, lateralJerk: 0, activeMembers: 0 };
  let speed = Math.min(v.topSpeed, ...active.map((m) => m.gallopMps * tun.team.speedFrac));
  const pull = active.reduce((s, m) => s + m.pullN, 0);
  if (loadN > pull) speed *= pull / loadN;
  // fewer animals than the vehicle wants also slows it (a killed member drops the team's speed)
  if (active.length < v.minAnimals) speed *= active.length / v.minAnimals;
  const jerk = active.reduce((s, m) => s + (m.fear >= 50 ? clamp((m.fear - 50) / 50, 0, 1) * 1.5 : 0), 0);
  return { ok: true, topSpeedMps: speed, pullN: pull, lateralJerk: jerk, activeMembers: active.length };
}

/** Cutting a horse loose from a team takes 1.5 s; then it is a normal riderless horse that can be mounted. */
export const CUT_LOOSE_S = HORSE_TUNABLES.team.cutLooseS;
