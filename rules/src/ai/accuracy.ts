/**
 * Accuracy and reaction model (h): the hit-intent roll with every multiplier, the reference hit-probability table,
 * lead from a flight-time table, deliberate near-miss placement and reaction delays. Pure functions.
 */
import type { Vec3 } from '../core';
import { gaussianOf, weightedKey } from './aiRng';
import type { AccuracyFile, AiData, ArchetypeDef, DifficultyPreset, WeaponDef } from './data';
import { DEG2RAD, dexp, pointSegmentDist, rotateDir, vadd, vdist, vnorm, vscale, vsub } from './detMath';
import type { BallisticTable } from './ports';
import type { MissKind } from './types';

// ------------------------------------------------------------------------------------------------- the roll

export interface HitRollInput {
  d: number;
  effectiveRange_m: number;
  skill: number;
  tTrack: number;
  aimSettle_s: number;
  aimSettleMult: number;
  first: boolean;
  /** gunplay m_move_target key: standing, walking, running, sprinting, mounted_* ... */
  targetMove: string;
  /** gunplay m_cover_target key or null when in the open: full_cover, peeking, leaning, blind_firing. */
  targetCover: string | null;
  /** m_visibility key: clear, smoke, night_unlit. */
  visibility: string;
  /** Flinch multiplier currently active on the shooter (1 if none). */
  flinch: number;
  mDiff: number;
  /** Target visible fraction (m_occlusion applies when partly hidden and not in a cover state). */
  visFrac: number;
  suppression: number;
  wound: { armWing: boolean; limp: boolean; downed: boolean; bleedStacks: number; backupAfterDisarm: boolean };
  /** still, walking, running, sprinting */
  selfMove: string;
  /** standing (not mounted), walk, trot, canter, gallop */
  mount: string;
  strideApex: boolean;
  peekSpotAdd: number;
  mercy: number;
  cap: number;
}

export interface HitRollResult {
  p: number;
  terms: Record<string, number>;
}

export function pBase(acc: AccuracyFile, d: number, effectiveRange_m: number): number {
  const r0 = acc.p_base.r0_m_per_effective_m * effectiveRange_m;
  return acc.p_base.amplitude * dexp(-d / r0);
}

export function mTrack(tTrack: number, settle: number, settleMult: number): number {
  return 1 - 0.5 * dexp(-tTrack / (settle * settleMult));
}

/** h.1: P_hit = min(cap, P_base × m_skill × m_track × m_first × ... × (1 + m_peek_spot) × m_mercy). */
export function hitProbability(acc: AccuracyFile, i: HitRollInput): HitRollResult {
  const g = acc.gunplay_multipliers;
  const a = acc.ai_multipliers;
  const t: Record<string, number> = {};
  t['p_base'] = pBase(acc, i.d, i.effectiveRange_m);
  t['m_skill'] = i.skill;
  t['m_track'] = mTrack(i.tTrack, i.aimSettle_s, i.aimSettleMult);
  t['m_first'] = i.first ? a.m_first.value : 1;
  t['m_move'] = g.m_move_target[i.targetMove] ?? 1;
  t['m_cover'] = i.targetCover ? (g.m_cover_target[i.targetCover] ?? 1) : 1;
  t['m_visibility'] = g.m_visibility[i.visibility] ?? 1;
  t['m_flinch'] = i.flinch;
  t['m_diff'] = i.mDiff;
  t['m_occlusion'] = i.targetCover ? 1 : Math.min(1, Math.max(0.25, 0.25 + 0.75 * i.visFrac));
  t['m_suppressed'] = 1 - 0.5 * i.suppression;
  let w = 1;
  if (i.wound.armWing) w *= a.m_wound.arm_wing;
  if (i.wound.limp) w *= a.m_wound.limp;
  if (i.wound.downed) w *= a.m_wound.downed;
  for (let k = 0; k < i.wound.bleedStacks; k++) w *= a.m_wound.bleeding_per_stack;
  if (i.wound.backupAfterDisarm) w *= a.m_wound.disarmed_backup;
  t['m_wound'] = w;
  t['m_self_move'] = a.m_self_move[i.selfMove] ?? 1;
  t['m_mount'] = (a.m_mount_self[i.mount] ?? 1) * (i.mount !== 'standing' && i.strideApex ? (a.m_mount_self['stride_apex_bonus'] ?? 1) : 1);
  t['m_peek_spot'] = 1 + i.peekSpotAdd;
  t['m_mercy'] = i.mercy;
  let p = 1;
  for (const k in t) p *= t[k]!;
  return { p: Math.min(i.cap, p), terms: t };
}

// ------------------------------------------------------------------------------------------------- reference table

export interface ReferenceRow {
  archetype: string;
  weapon: string;
  standing: number[];
  running: number[];
  peeking: number[];
  first: number[];
}

/**
 * Reproduce h.6 / accuracy.json reference_table: the given preset, clear day, target in the open, shooter still,
 * settled (t_track 2 s), no flinch. Running = target m_move running; peeking = m_cover peeking; first = the first
 * hit-intent shot right after the telegraph (t_track = telegraph 0.6 s, m_first).
 */
export function referenceHitTable(data: AiData, presetId: string, ranges?: number[], telegraph_s = 0.6): ReferenceRow[] {
  const preset = data.presetById[presetId];
  if (!preset) throw new Error(`unknown preset ${presetId}`);
  const acc = data.accuracy;
  const rs = ranges ?? acc.reference_table.ranges_m;
  return acc.reference_table.rows.map((row) => {
    const a = data.archetypeById[row.archetype]!;
    const weaponId = row.weapon.split(' ')[0]!;
    const w = data.weaponById[weaponId];
    const eff = w?.effective_range_m ?? 45;
    const base = (d: number, over: Partial<HitRollInput>): number =>
      hitProbability(acc, {
        d,
        effectiveRange_m: eff,
        skill: a.combat.accuracy_skill,
        tTrack: 2,
        aimSettle_s: a.combat.aim_settle_s,
        aimSettleMult: preset.aim_settle_mult,
        first: false,
        targetMove: 'standing',
        targetCover: null,
        visibility: 'clear',
        flinch: 1,
        mDiff: preset.gunplay_mirror.m_diff,
        visFrac: 1,
        suppression: 0,
        wound: { armWing: false, limp: false, downed: false, bleedStacks: 0, backupAfterDisarm: false },
        selfMove: 'still',
        mount: 'standing',
        strideApex: false,
        peekSpotAdd: 0,
        mercy: 1,
        cap: preset.p_hit_cap,
        ...over,
      }).p;
    return {
      archetype: row.archetype,
      weapon: weaponId,
      standing: rs.map((d) => base(d, {})),
      running: rs.map((d) => base(d, { targetMove: 'running' })),
      peeking: rs.map((d) => base(d, { targetCover: 'peeking' })),
      first: rs.map((d) => base(d, { tTrack: telegraph_s, first: true })),
    };
  });
}

// ------------------------------------------------------------------------------------------------- reaction

export function reactionTime(acc: AccuracyFile, a: ArchetypeDef, preset: DifficultyPreset, peripheral: boolean, surprised: boolean, suppression: number): number {
  const t = a.combat.reaction_s * preset.reaction_mult + (peripheral ? acc.reaction.peripheral_add_s : 0) + (surprised ? acc.reaction.surprise_add_s : 0) + 0.2 * suppression;
  return t < acc.reaction.min_s ? acc.reaction.min_s : t;
}

// ------------------------------------------------------------------------------------------------- ballistic tables and lead

/**
 * Fallback flight table when the ballistics area has none for a weapon: exponential velocity decay
 * v(x) = v0·e^(−kx), so tof(x) = (e^(kx) − 1)/(k·v0); drop from gravity over that time, zeroed at `zero_m`.
 */
export function simpleBallisticTable(mv: number, zero_m: number, sightHeight_m: number, k = 0.0011, step_m = 5, max_m = 800): BallisticTable {
  const g = 9.81;
  const tof: number[] = [];
  const drop: number[] = [];
  for (let x = 0; x <= max_m; x += step_m) {
    const t = k > 0 ? (dexp(k * x) - 1) / (k * mv) : x / mv;
    tof.push(t);
    drop.push(0.5 * g * t * t);
  }
  const zi = Math.min(drop.length - 1, Math.round(zero_m / step_m));
  const zeroDrop = drop[zi]!;
  const poi = drop.map((dr, i) => {
    const x = i * step_m;
    // Line of sight crosses the bore line at the zero: rise = (zeroDrop + sightHeight) × x / zero − sightHeight.
    const rise = zero_m > 0 ? ((zeroDrop + sightHeight_m) * x) / zero_m - sightHeight_m : 0;
    return rise - dr;
  });
  return { step_m, tof_s: tof, poi_m: poi };
}

export function tableAt(arr: readonly number[], step: number, d: number): number {
  if (!arr.length) return 0;
  const f = d / step;
  const i = Math.floor(f);
  if (i >= arr.length - 1) return arr[arr.length - 1]!;
  if (i < 0) return arr[0]!;
  const u = f - i;
  return arr[i]! * (1 - u) + arr[i + 1]! * u;
}

/**
 * h.3 lead: two iterations of aimPt = aimPt0 + v_est × tof(d) × lead_skill, then holdover aim = aimPt − up × poi(d).
 * Returns the aim point (what the sights are put on) and the predicted flight time.
 */
export function solveLead(table: BallisticTable, muzzle: Vec3, aimPt0: Vec3, vEst: Vec3, leadSkill: number, iterations = 2): { aim: Vec3; tof: number; impact: Vec3 } {
  let aimPt = aimPt0;
  let tof = 0;
  for (let k = 0; k < iterations; k++) {
    const d = vdist(aimPt, muzzle);
    tof = tableAt(table.tof_s, table.step_m, d);
    aimPt = vadd(aimPt0, vscale(vEst, tof * leadSkill));
  }
  const d = vdist(aimPt, muzzle);
  const poi = tableAt(table.poi_m, table.step_m, d);
  return { aim: { x: aimPt.x, y: aimPt.y - poi, z: aimPt.z }, tof, impact: aimPt };
}

/** Perturb a direction by a cone sample (gaussian, sigma = halfAngle/2), clamped to `clampDeg` if given. */
export function coneSample(dir: Vec3, halfAngleDeg: number, u1: number, u2: number, u3: number, u4: number, clampDeg?: number): Vec3 {
  let yaw = gaussianOf(u1, u2) * (halfAngleDeg / 2);
  let pitch = gaussianOf(u3, u4) * (halfAngleDeg / 2);
  if (clampDeg !== undefined) {
    yaw = Math.max(-clampDeg, Math.min(clampDeg, yaw));
    pitch = Math.max(-clampDeg, Math.min(clampDeg, pitch));
  }
  return vnorm(rotateDir(dir, yaw * DEG2RAD, pitch * DEG2RAD));
}

// ------------------------------------------------------------------------------------------------- zones

export function zoneWeights(acc: AccuracyFile, bias: 'torso' | 'legs' | 'nonlethal', legsShare = 0.5, u = 0): Record<string, number> {
  if (bias === 'nonlethal') return acc.hit_shot.zone_weights_nonlethal;
  if (bias === 'legs') return u < legsShare ? acc.hit_shot.zone_weights_legs_bias : acc.hit_shot.zone_weights_default;
  return acc.hit_shot.zone_weights_default;
}

export const ZONE_KEYS = ['torso', 'head', 'arm', 'leg'] as const;

export function pickZone(weights: Record<string, number>, u: number): string {
  return weightedKey(ZONE_KEYS, weights, u);
}

/** Aim point for a zone on a figure standing at `pos` with height scale (crouch 0.65). */
export function zonePoint(pos: Vec3, zone: string, heightScale: number, lateral: { x: number; z: number }, side: number): Vec3 {
  const y = zone === 'head' ? 1.66 : zone === 'torso' ? 1.15 : zone === 'arm' ? 1.15 : 0.45;
  const off = zone === 'arm' ? 0.27 * side : zone === 'leg' ? 0.1 * side : 0;
  return { x: pos.x + lateral.x * off, y: pos.y + y * heightScale, z: pos.z + lateral.z * off };
}

// ------------------------------------------------------------------------------------------------- miss placement

export interface MissContext {
  shooterMuzzle: Vec3;
  targetPos: Vec3;
  targetHeight: number;
  targetInCover: boolean;
  coverNormal: { x: number; z: number } | null;
  drama: boolean;
  /** Uniforms. */
  u: number[];
}

export interface MissPlacement {
  kind: MissKind;
  point: Vec3;
}

/** Distance from a shot (muzzle -> point, extended) to the target's body axis (feet to head). */
export function chordClearance(muzzle: Vec3, point: Vec3, targetPos: Vec3, targetHeight: number): number {
  // Sample the target axis and measure to the extended chord (2x the muzzle-to-point length).
  const end = vadd(muzzle, vscale(vsub(point, muzzle), 2));
  let best = 1e9;
  for (let k = 0; k <= 6; k++) {
    const p = { x: targetPos.x, y: targetPos.y + (targetHeight * k) / 6, z: targetPos.z };
    const d = pointSegmentDist(p, muzzle, end);
    if (d < best) best = d;
  }
  return best;
}

/**
 * h.4: a visible near-miss point. Ground in front (0.40), the player's cover face (0.35), a surface behind (0.20),
 * air whizz (0.05). Clearance from the body's hit boxes >= 0.5 m (body radius 0.3 m added), shifted outward if not.
 */
export function placeMiss(acc: AccuracyFile, m: MissContext): MissPlacement {
  const ms = acc.miss_shot;
  const weights: Record<string, number> = { ...ms.candidate_weights };
  if (!m.targetInCover) weights['player_cover_face'] = 0;
  const keys: MissKind[] = ['ground_in_front', 'player_cover_face', 'surface_behind_in_view', 'air_whizz'];
  const kind = weightedKey(keys, weights, m.u[0] ?? 0.5);
  const toShooter = vnorm({ x: m.shooterMuzzle.x - m.targetPos.x, y: 0, z: m.shooterMuzzle.z - m.targetPos.z });
  const lat = { x: -toShooter.z, y: 0, z: toShooter.x };
  const side = (m.u[1] ?? 0.5) < 0.5 ? -1 : 1;
  const [lo, hi] = m.drama ? ms.drama_near_miss_m : ms.near_miss_m;
  const near = lo + (hi - lo) * (m.u[2] ?? 0.5);
  let point: Vec3;
  switch (kind) {
    case 'ground_in_front': {
      const ahead = 0.8 + 1.2 * (m.u[3] ?? 0.5);
      const lateral = (0.5 + 1.0 * (m.u[4] ?? 0.5)) * side;
      point = { x: m.targetPos.x + toShooter.x * ahead + lat.x * lateral, y: m.targetPos.y, z: m.targetPos.z + toShooter.z * ahead + lat.z * lateral };
      break;
    }
    case 'player_cover_face': {
      const n = m.coverNormal ?? { x: toShooter.x, z: toShooter.z };
      // The face toward the shooter is in front of the player along -normal... the normal points into his cover.
      point = { x: m.targetPos.x + n.x * 0.5 + lat.x * (m.u[4]! - 0.5), y: m.targetPos.y + m.targetHeight * 0.55, z: m.targetPos.z + n.z * 0.5 + lat.z * (m.u[4]! - 0.5) };
      break;
    }
    case 'surface_behind_in_view': {
      const back = 2 + 2 * (m.u[3] ?? 0.5);
      point = { x: m.targetPos.x - toShooter.x * back + lat.x * near * side, y: m.targetPos.y + 0.5 + 1.2 * (m.u[4] ?? 0.5), z: m.targetPos.z - toShooter.z * back + lat.z * near * side };
      break;
    }
    default: {
      point = { x: m.targetPos.x + lat.x * (near + 0.3) * side, y: m.targetPos.y + m.targetHeight + 0.1, z: m.targetPos.z + lat.z * (near + 0.3) * side };
    }
  }
  // Clearance: shift outward laterally until the chord clears the body by min_clearance (+ body radius 0.3).
  const need = ms.min_clearance_from_hitboxes_m + 0.3;
  for (let k = 0; k < 8 && chordClearance(m.shooterMuzzle, point, m.targetPos, m.targetHeight) < need; k++) {
    point = { x: point.x + lat.x * 0.25 * side, y: point.y, z: point.z + lat.z * 0.25 * side };
  }
  return { kind, point };
}

/** Burst size by weapon class (accuracy.json fire_cadence.max_burst_shots). */
export function maxBurst(acc: AccuracyFile, w: WeaponDef | null | undefined, cls: string): number {
  if (!w) return 1;
  return acc.fire_cadence.max_burst_shots[cls] ?? 1;
}
