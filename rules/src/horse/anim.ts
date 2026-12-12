/**
 * Procedural gait and body-language data for a box-built quadruped (design/horses.md §c), plus camera rig values
 * and the mount sway for gunplay (§b.9). The renderer poses the rig from HorseAnimFrame without inventing anything.
 */
import { clamp, wrapAngle, DEG, Rng, type Vec3 } from '../core';
import type { HorseState, Lead } from './state';
import type { TerrainProbe } from './ports';
import type { Derived } from './derive';
import { gaitSpeed } from './derive';
import { GAIT_RANK, HORSE_TUNABLES, type Gait, type HorseTunables } from './tunables';
import type { HoofId, HorseCue } from './types';
import { bandGait } from './locomotion';
import { fwd, right, yawOf } from './geom';

export const LEGS: readonly HoofId[] = ['LH', 'LF', 'RH', 'RF'];

export interface GaitAnimRow {
  /** Footfall (plant) phase per leg LH, LF, RH, RF for the right lead. */
  offsets: [number, number, number, number];
  duty: number;
  /** Suspension window [start, end] in stride phase, or null. */
  suspension: [number, number][] | null;
  bobsPerStride: number;
  bobM: number;
  pitchDeg: number;
  fRef: number;
  apex: number;
  headNodDeg: number;
  headNodsPerStride: number;
  neckStretchDeg: number;
  riderTorsoDeg: number;
  intensity: number;
}

/** §c.3 footfall table, §c.5 rider posture. Swim and halt are ours (paddle and stand). */
export const GAIT_ANIM: Record<Gait, GaitAnimRow> = {
  halt: { offsets: [0, 0, 0, 0], duty: 1, suspension: null, bobsPerStride: 0, bobM: 0, pitchDeg: 0, fRef: 0, apex: 0, headNodDeg: 0, headNodsPerStride: 0, neckStretchDeg: 0, riderTorsoDeg: 0, intensity: 0 },
  walk: { offsets: [0, 0.25, 0.5, 0.75], duty: 0.65, suspension: null, bobsPerStride: 2, bobM: 0.02, pitchDeg: 1, fRef: 0.95, apex: 0.12, headNodDeg: 6, headNodsPerStride: 2, neckStretchDeg: 0, riderTorsoDeg: 0, intensity: 0.2 },
  trot: { offsets: [0, 0.5, 0.5, 0], duty: 0.45, suspension: [[0.45, 0.5], [0.95, 1.0]], bobsPerStride: 2, bobM: 0.05, pitchDeg: 1, fRef: 1.4, apex: 0.22, headNodDeg: 1, headNodsPerStride: 2, neckStretchDeg: 0, riderTorsoDeg: 5, intensity: 0.45 },
  amble: { offsets: [0, 0.25, 0.5, 0.75], duty: 0.55, suspension: null, bobsPerStride: 2, bobM: 0.008, pitchDeg: 0.5, fRef: 1.55, apex: 0.15, headNodDeg: 3, headNodsPerStride: 2, neckStretchDeg: 0, riderTorsoDeg: 0, intensity: 0.3 },
  canter: { offsets: [0, 0.3, 0.3, 0.55], duty: 0.4, suspension: [[0.75, 1.0]], bobsPerStride: 1, bobM: 0.08, pitchDeg: 4, fRef: 1.7, apex: 0.3, headNodDeg: 8, headNodsPerStride: 1, neckStretchDeg: 0, riderTorsoDeg: 10, intensity: 0.6 },
  gallop: { offsets: [0, 0.42, 0.12, 0.54], duty: 0.3, suspension: [[0.72, 1.0]], bobsPerStride: 1, bobM: 0.06, pitchDeg: 6, fRef: 2.2, apex: 0.35, headNodDeg: 10, headNodsPerStride: 1, neckStretchDeg: 12, riderTorsoDeg: 25, intensity: 0.8 },
  push: { offsets: [0, 0.42, 0.12, 0.54], duty: 0.3, suspension: [[0.72, 1.0]], bobsPerStride: 1, bobM: 0.06, pitchDeg: 6, fRef: 2.2, apex: 0.35, headNodDeg: 10, headNodsPerStride: 1, neckStretchDeg: 14, riderTorsoDeg: 35, intensity: 0.9 },
  reverse: { offsets: [0, 0.5, 0.5, 0], duty: 0.6, suspension: null, bobsPerStride: 2, bobM: 0.01, pitchDeg: 0, fRef: 0.8, apex: 0.1, headNodDeg: 2, headNodsPerStride: 2, neckStretchDeg: 0, riderTorsoDeg: 0, intensity: 0.15 },
  swim: { offsets: [0, 0.25, 0.5, 0.75], duty: 0.5, suspension: null, bobsPerStride: 2, bobM: 0.03, pitchDeg: 2, fRef: 0.9, apex: 0.25, headNodDeg: 4, headNodsPerStride: 2, neckStretchDeg: 8, riderTorsoDeg: 5, intensity: 0 },
};

/** Mirror the right-lead offsets for the left lead: swap left and right legs. */
export function legOffsets(gait: Gait, lead: Lead): [number, number, number, number] {
  const o = GAIT_ANIM[gait].offsets;
  if (lead === 'right') return [...o];
  return [o[2], o[3], o[0], o[1]];
}

/** §c.3: f = f_ref × sqrt(1.6 / H) × (v / v_ref)^0.35. */
export function strideHz(gait: Gait, speed: number, d: Derived, tun: HorseTunables = HORSE_TUNABLES): number {
  const row = GAIT_ANIM[gait];
  if (row.fRef === 0) return 0;
  const vRef = Math.max(0.1, gaitSpeed(d, gait === 'push' ? 'gallop' : gait, 0, tun));
  const v = Math.max(0.05, Math.abs(speed));
  return row.fRef * Math.sqrt(1.6 / d.H) * Math.pow(v / vRef, 0.35);
}

function leadingFore(gait: Gait, lead: Lead): number {
  if (gait === 'canter' || gait === 'gallop' || gait === 'push') return lead === 'right' ? 3 : 1;
  return 1; // left fore if no lead
}

const frac = (x: number): number => x - Math.floor(x);

function rngNext(h: HorseState): Rng {
  return new Rng(h.rng);
}

/**
 * Advance the animation state one sub-step and emit hoofbeat cues (inside stepHorse).
 */
export function advanceAnim(h: HorseState, d: Derived, dt: number, terrain: TerrainProbe, cues: HorseCue[], tun: HorseTunables = HORSE_TUNABLES, ridden = false): void {
  const a = h.anim;
  // gait band from actual speed (hysteresis) and the pending swap at the next plant of the leading fore hoof
  const want = h.grounded || h.waterState === 'swim' ? bandGait(a.pending ?? a.gait, h.speed, d, h.waterState === 'swim', h.gait === 'amble', tun) : a.pending ?? a.gait;
  const wantFinal: Gait = want === 'gallop' && h.gait === 'push' && h.speed > d.gallop * 1.02 ? 'push' : want;
  if (wantFinal !== a.gait) {
    if (a.pending !== wantFinal) {
      a.pending = wantFinal;
      a.blend = -1; // waiting time marker
    }
  } else if (a.pending) {
    a.pending = null;
    if (a.blend < 0) a.blend = 1;
  }
  // lead follows the sign of the sustained turn (0.6 s); change on the next suspension
  const sgn = Math.abs(h.yawRate) > 5 * DEG ? Math.sign(h.yawRate) : 0;
  if (sgn !== 0 && sgn === a.turnSign) a.turnHoldT += dt;
  else {
    a.turnSign = sgn;
    a.turnHoldT = 0;
  }
  if (a.turnHoldT >= tun.leadHoldS) {
    const lead: Lead = a.turnSign > 0 ? 'right' : 'left';
    if (lead !== a.lead) a.pendingLead = lead;
  }
  const f = strideHz(a.gait, h.speed, d, tun);
  a.strideHz = f;
  const prevPhase = a.phase;
  a.phase = frac(a.phase + f * dt);
  const offs = currentOffsets(h);
  const row = GAIT_ANIM[a.gait];
  // plant events: a leg plants when its local phase wraps through 0
  let foreplant = false;
  const lf = leadingFore(a.gait, a.lead);
  const g = terrain.sample(h.pos.x, h.pos.z);
  for (let i = 0; i < 4; i++) {
    const before = frac(prevPhase - offs[i]!);
    const after = frac(a.phase - offs[i]!);
    const planted = f > 0 && after < before && h.grounded && h.waterState !== 'swim';
    if (planted) {
      if (i === lf) foreplant = true;
      const leg = LEGS[i]!;
      const pos = footWorld(h, d, i, offs, terrain);
      const loud = g.surface === 'boardwalk' || g.surface === 'bridge' || g.surface === 'stone';
      cues.push({ type: 'hoofbeat', leg, surface: g.surface, intensity: clamp(row.intensity * (d.mass / 550) * (0.6 + 0.4 * Math.min(1, Math.abs(h.speed) / Math.max(1, d.gallop))), 0, 1.5), pos, loud });
    }
  }
  // swap waits for the leading fore plant, capped at 0.3 s (§b.8)
  if (a.pending) {
    if (a.blend < 0) a.blend -= dt; // negative counts waiting time
    const waited = -a.blend - 1;
    const wasHalt = a.gait === 'halt' || a.pending === 'halt';
    if (foreplant || waited >= 0.3 || wasHalt) {
      const from = a.gait;
      a.prevGait = from;
      a.gait = a.pending;
      a.pending = null;
      a.blend = 0;
      cues.push({ type: 'gait_changed', from, to: a.gait });
    }
  } else if (a.blend < 1) a.blend = Math.min(1, Math.max(0, a.blend) + dt / 0.25);
  // flying lead change during suspension
  if (a.pendingLead && (isSuspended(a.gait, a.phase) || !(a.gait === 'canter' || a.gait === 'gallop' || a.gait === 'push'))) {
    a.lead = a.pendingLead;
    a.pendingLead = null;
  }
  // lean and pitch (§b.3, §c.3): smoothed τ = 0.12 s
  const leanTarget = clamp(Math.atan((h.speed * h.yawRate) / 9.81), -tun.maxLeanDeg * DEG, tun.maxLeanDeg * DEG);
  const k = 1 - Math.exp(-dt / tun.leanTau);
  a.lean += (leanTarget - a.lean) * k;
  a.riderLean += (leanTarget * tun.riderLeanMult - a.riderLean) * k;
  const s = d.H / 1.6;
  const hf = fwd(h.heading);
  const half = 0.75 * s;
  const yF = terrain.sample(h.pos.x + hf.x * half, h.pos.z + hf.z * half).height;
  const yH = terrain.sample(h.pos.x - hf.x * half, h.pos.z - hf.z * half).height;
  const groundPitch = h.grounded ? Math.atan2(yF - yH, 2 * half) : 0;
  a.pitch += (groundPitch - a.pitch) * (1 - Math.exp(-dt / tun.pitchTau));
  // support spring (§b.8): ω_n = 2π·3 Hz, ζ = 0.7
  const wn = 2 * Math.PI * tun.spring.hz;
  const acc = -wn * wn * a.springY - 2 * tun.spring.zeta * wn * a.springV;
  a.springV += acc * dt;
  a.springY += a.springV * dt;
  // ears: priority threat, loud sound in the last 2 s, rider, forward; slew 400°/s
  a.soundT += dt;
  let targetL = 0;
  let targetR = 0;
  const threatYaw = h.fear.source && h.fear.value > 5 ? wrapAngle(yawOf(h.fear.source.x - h.pos.x, h.fear.source.z - h.pos.z) - h.heading) / DEG : null;
  if (threatYaw !== null) {
    targetL = clamp(threatYaw, -120, 120);
    targetR = targetL;
  } else if (a.soundT < 2) {
    targetL = clamp(a.soundYaw / DEG, -120, 120);
    targetR = targetL;
  } else if (ridden) {
    targetL = 0;
    targetR = 60; // one ear rotates back toward the rider
  }
  const slew = 400 * dt;
  a.earL += clamp(targetL - a.earL, -slew, slew);
  a.earR += clamp(targetR - a.earR, -slew, slew);
  // idle timers, seeded
  const rng = rngNext(h);
  const atRest = Math.abs(h.speed) < 0.2;
  a.blinkT = Math.max(0, a.blinkT - dt);
  a.swishT = Math.max(0, a.swishT - dt);
  a.shiverT = Math.max(0, a.shiverT - dt);
  a.nextBlink -= dt;
  if (a.nextBlink <= 0) {
    a.blinkT = 0.12;
    a.nextBlink = rng.range(3, 7);
  }
  if (atRest) {
    a.nextSwish -= dt;
    if (a.nextSwish <= 0) {
      a.swishT = 0.6;
      a.nextSwish = rng.range(4, 9);
    }
    a.nextShift -= dt;
    if (a.nextShift <= 0) {
      a.cockedHind = a.cockedHind === 'LH' ? 'RH' : a.cockedHind === 'RH' ? null : rng.chance(0.5) ? 'LH' : 'RH';
      a.nextShift = rng.range(6, 15);
    }
    a.nextTwitch -= dt;
    if (a.nextTwitch <= 0) a.nextTwitch = rng.range(5, 20);
  } else a.cockedHind = null;
  if (GAIT_RANK[a.gait] >= GAIT_RANK.gallop) a.postGallopT = 0;
  else a.postGallopT += dt;
  h.rng = rng.state;
}

function isSuspended(gait: Gait, phase: number): boolean {
  const sus = GAIT_ANIM[gait].suspension;
  if (!sus) return false;
  for (const [s, e] of sus) if (phase >= s && phase < e) return true;
  return false;
}

function currentOffsets(h: HorseState): number[] {
  const a = h.anim;
  const cur = legOffsets(a.gait, a.lead);
  const b = clamp(a.blend, 0, 1);
  if (b >= 1) return cur;
  const prev = legOffsets(a.prevGait, a.lead);
  return cur.map((c, i) => {
    let p = prev[i]!;
    // blend along the shortest way around the cycle
    let dlt = c - p;
    if (dlt > 0.5) dlt -= 1;
    if (dlt < -0.5) dlt += 1;
    p = frac(p + dlt * b);
    return p;
  });
}

/** Hip anchor positions in body frame (m, x right, z forward), scaled by H/1.6. */
export function hipAnchor(i: number, d: Derived): { x: number; z: number } {
  const s = d.H / 1.6;
  const fore = i === 1 || i === 3;
  const left = i === 0 || i === 1;
  return { x: (left ? -0.22 : 0.22) * s, z: (fore ? 0.72 : -0.72) * s };
}

interface LegPose {
  local: number;
  stance: boolean;
  /** Foot offset from the hip along travel (m) and lift above ground (m). */
  along: number;
  lift: number;
}

function legPose(h: HorseState, d: Derived, i: number, offs: number[]): LegPose {
  const a = h.anim;
  const row = GAIT_ANIM[a.gait];
  const s = d.H / 1.6;
  if (row.fRef === 0 || a.strideHz <= 0) return { local: 0, stance: true, along: 0, lift: 0 };
  const local = frac(a.phase - offs[i]!);
  const stride = Math.abs(h.speed) / a.strideHz;
  const Lst = stride * row.duty;
  const dirSign = h.speed < 0 ? -1 : 1;
  if (local < row.duty) {
    return { local, stance: true, along: dirSign * (Lst / 2 - Lst * (local / row.duty)), lift: 0 };
  }
  const u = (local - row.duty) / (1 - row.duty);
  const sm = u * u * (3 - 2 * u);
  return { local, stance: false, along: dirSign * (-Lst / 2 + Lst * sm), lift: row.apex * s * Math.sin(Math.PI * u) };
}

function footWorld(h: HorseState, d: Derived, i: number, offs: number[], terrain: TerrainProbe | null): Vec3 {
  const hip = hipAnchor(i, d);
  const lp = legPose(h, d, i, offs);
  const f = fwd(h.heading);
  const r = right(h.heading);
  const x = h.pos.x + r.x * hip.x + f.x * (hip.z + lp.along);
  const z = h.pos.z + r.z * hip.x + f.z * (hip.z + lp.along);
  const gy = terrain ? terrain.sample(x, z).height : h.pos.y;
  return { x, y: gy + lp.lift, z };
}

export interface LegFrame {
  id: HoofId;
  /** Leg's own phase 0..1 (0 = plant), stance flag, swing progress 0..1. */
  phase: number;
  stance: boolean;
  swing: number;
  /** Hoof lift above ground (m) and offset from the hip along travel (m). */
  lift: number;
  along: number;
  /** World foot-placement target (IK goal); during stance the client locks the hoof to its plant point. */
  target: Vec3;
  /** Hip anchor in body frame (m). */
  hip: { x: number; z: number };
  /** Idle: this hind hoof is cocked (resting). */
  cocked: boolean;
}

/** Everything a renderer needs to pose the 39-box rig (§c.2-§c.5). Angles in degrees, distances in m. */
export interface HorseAnimFrame {
  gait: Gait;
  prevGait: Gait;
  blend: number;
  phase: number;
  strideHz: number;
  strideLengthM: number;
  lead: Lead;
  suspension: boolean;
  legs: LegFrame[];
  bodyBobM: number;
  bodySpringM: number;
  bodyPitchDeg: number;
  bodyRollDeg: number;
  headPitchDeg: number;
  neckStretchDeg: number;
  headYawDeg: number;
  /** Head carriage drop when tired (8° below 25% stamina). */
  headDropDeg: number;
  tailLiftDeg: number;
  tailSwish: number;
  earYawLDeg: number;
  earYawRDeg: number;
  earPitchDeg: number;
  earsPinned: boolean;
  blink: number;
  breathingHz: number;
  breathingAmp: number;
  nostrilFlare: boolean;
  lather: boolean;
  grazing: boolean;
  jawChewHz: number;
  shiver: number;
  riderTorsoPitchDeg: number;
  riderRollDeg: number;
  riderPostUp: boolean;
  scale: number;
}

/** Read-only pose for the renderer. Pass the terrain to get ground-snapped foot targets. */
export function poseHorse(h: HorseState, d: Derived, terrain: TerrainProbe | null = null, tun: HorseTunables = HORSE_TUNABLES, sMax = 150, lookAt: Vec3 | null = null): HorseAnimFrame {
  const a = h.anim;
  const row = GAIT_ANIM[a.gait];
  const offs = currentOffsets(h);
  const legs: LegFrame[] = LEGS.map((id, i) => {
    const lp = legPose(h, d, i, offs);
    const cocked = (a.cockedHind === id && Math.abs(h.speed) < 0.2) || false;
    return {
      id,
      phase: lp.local,
      stance: lp.stance,
      swing: lp.stance ? 0 : (lp.local - row.duty) / (1 - row.duty),
      lift: cocked ? 0.06 * (d.H / 1.6) : lp.lift,
      along: lp.along,
      target: footWorld(h, d, i, offs, terrain),
      hip: hipAnchor(i, d),
      cocked,
    };
  });
  const ph = a.phase * 2 * Math.PI;
  const bob = row.bobsPerStride ? -row.bobM * Math.cos(ph * row.bobsPerStride) : 0;
  const gaitPitch = row.pitchDeg * Math.sin(ph);
  const nod = row.headNodsPerStride ? row.headNodDeg * Math.sin(ph * row.headNodsPerStride + (row.bobsPerStride === 1 ? Math.PI : 0)) : 0;
  const staminaFrac = h.stamina / Math.max(1, sMax);
  const exertion = clamp(a.gait === 'push' ? 1 : a.gait === 'gallop' ? 0.75 : a.gait === 'canter' ? 0.45 : a.gait === 'trot' || a.gait === 'amble' ? 0.25 : a.gait === 'swim' ? 0.6 : 0.05 + (1 - staminaFrac) * 0.3, 0, 1);
  const grazing = h.brain.mode === 'grazing';
  let headYaw = 0;
  if (lookAt) {
    const yaw = wrapAngle(yawOf(lookAt.x - h.pos.x, lookAt.z - h.pos.z) - h.heading) / DEG;
    headYaw = clamp(yaw, -50, 50);
  }
  const fearPinned = h.fear.value >= tun.fear.startle || h.fear.tellT > 0;
  let tailLift = 0;
  if (GAIT_RANK[a.gait] >= GAIT_RANK.gallop) tailLift = 15;
  let postUp = false;
  if (a.gait === 'trot') postUp = frac(a.phase - offs[1]!) < 0.5; // rise with the LF beat
  return {
    gait: a.gait,
    prevGait: a.prevGait,
    blend: clamp(a.blend, 0, 1),
    phase: a.phase,
    strideHz: a.strideHz,
    strideLengthM: a.strideHz > 0 ? Math.abs(h.speed) / a.strideHz : 0,
    lead: a.lead,
    suspension: isSuspended(a.gait, a.phase) || !h.grounded,
    legs,
    bodyBobM: bob * (d.H / 1.6),
    bodySpringM: a.springY,
    bodyPitchDeg: a.pitch / DEG + gaitPitch,
    bodyRollDeg: a.lean / DEG,
    headPitchDeg: nod + (grazing ? 60 : 0),
    neckStretchDeg: row.neckStretchDeg,
    headYawDeg: headYaw,
    headDropDeg: staminaFrac < 0.25 ? 8 : 0,
    tailLiftDeg: tailLift,
    tailSwish: a.swishT > 0 ? Math.sin((a.swishT / 0.6) * Math.PI * 2) : 0,
    earYawLDeg: a.earL,
    earYawRDeg: a.earR,
    earPitchDeg: fearPinned ? -80 : 0,
    earsPinned: fearPinned,
    blink: a.blinkT > 0 ? 1 : 0,
    breathingHz: 0.25 + (1.6 - 0.25) * exertion,
    breathingAmp: 0.015 + (0.04 - 0.015) * exertion,
    nostrilFlare: a.postGallopT < 10,
    lather: staminaFrac < 0.25,
    grazing,
    jawChewHz: grazing ? 1.2 : 0,
    shiver: a.shiverT > 0 ? 1 - a.shiverT / 1.2 : 0,
    riderTorsoPitchDeg: row.riderTorsoDeg,
    riderRollDeg: a.riderLean / DEG,
    riderPostUp: postUp,
    scale: d.H / 1.6,
  };
}

// -------------------------------------------------------------------------------------------------
// Camera (§c.1)

export interface CameraRig {
  distanceM: number;
  heightOverSaddleM: number;
  fovDeg: number;
  lookAheadM: number;
  /** Auto-recenter delay (s) or null for off. */
  recenterDelayS: number | null;
  yawLagS: number;
  /** Per-hoofbeat shake amplitude (m) for the current gait; multiply by hoofbeat intensity. */
  shakeM: number;
  /** First-person residual bob after 85% head stabilisation. */
  fpResidualBobM: number;
  fpStabilise: number;
}

/** Camera values blended continuously by speed between gait rows (halt/walk, trot, canter, gallop, push). */
export function cameraRig(h: HorseState, d: Derived, tun: HorseTunables = HORSE_TUNABLES, reduceMotion = false): CameraRig {
  const c = tun.camera;
  const v = Math.abs(h.speed);
  const knots = [d.walk, d.trot, d.canter, d.gallop, d.push];
  let x = 0;
  if (v <= knots[0]!) x = 0;
  else if (v >= knots[4]!) x = 4;
  else
    for (let i = 0; i < 4; i++)
      if (v <= knots[i + 1]!) {
        x = i + (v - knots[i]!) / (knots[i + 1]! - knots[i]!);
        break;
      }
  const lerpRow = (arr: number[]) => {
    const i = Math.min(3, Math.floor(x));
    const t = x - i;
    return arr[i]! + (arr[i + 1]! - arr[i]!) * t;
  };
  const gi = Math.round(x);
  const g = h.anim.gait;
  return {
    distanceM: lerpRow(c.distance),
    heightOverSaddleM: lerpRow(c.height),
    fovDeg: lerpRow(c.fov),
    lookAheadM: lerpRow(c.lookAhead),
    recenterDelayS: c.recenter[gi] ?? null,
    yawLagS: c.yawLagS,
    shakeM: reduceMotion ? 0 : c.shake[g] ?? 0,
    fpResidualBobM: c.fpResidualBob[g] ?? 0,
    fpStabilise: c.fpStabilise,
  };
}

/** §b.9 mount sway 0..1 for gunplay's accuracy model. */
export function mountSway(h: HorseState, bondLevel: number, tun: HorseTunables = HORSE_TUNABLES): number {
  if (!h.grounded && h.waterState !== 'swim') return tun.swayAirborne;
  const base = tun.sway[h.anim.gait] ?? 0;
  let sway = base + tun.swayPerDegS * Math.abs(h.yawRate / DEG);
  if (bondLevel >= 4) sway *= tun.swaySteadyDeck;
  return clamp(sway, 0, 1);
}

/** For a smooth chase camera the client may also want the yaw lag filter; this is the same damp the doc asks for. */
export function cameraYawFollow(cameraYaw: number, horseYaw: number, dt: number, playerLooking: boolean, tun: HorseTunables = HORSE_TUNABLES): number {
  if (playerLooking) return cameraYaw;
  const err = wrapAngle(horseYaw - cameraYaw);
  return wrapAngle(cameraYaw + err * (1 - Math.exp(-dt / tun.camera.yawLagS)));
}
