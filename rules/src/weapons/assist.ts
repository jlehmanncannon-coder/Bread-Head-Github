/**
 * Gamepad stick processing and aim assist (design/gunplay.md G.1, G.2). Pure functions over plain state.
 * Assist is friction and adhesion only and needs player input. No bullet magnetism, and on the Standard preset
 * no snap of any kind; the ADS settle exists only in the Relaxed preset. It turns off within 0.5 s of mouse input.
 */
import type { Vec3 } from '../core';
import { DEG, clamp, dot, lerp, normalize, sub, length, add, scale } from '../core';
import { anglesFromDir } from './aim';

export type AssistPresetId = 'off' | 'precision' | 'standard' | 'relaxed';

export interface AssistPreset {
  frictionHip: number;
  frictionAds: number;
  adhesionHip: number;
  adhesionAds: number;
  settle: boolean;
  settleConeDeg?: number;
}

export const ASSIST_PRESETS: Record<AssistPresetId, AssistPreset> = {
  off: { frictionHip: 1, frictionAds: 1, adhesionHip: 0, adhesionAds: 0, settle: false },
  precision: { frictionHip: 0.8, frictionAds: 0.72, adhesionHip: 0, adhesionAds: 0, settle: false },
  standard: { frictionHip: 0.6, frictionAds: 0.45, adhesionHip: 0.35, adhesionAds: 0.5, settle: false },
  relaxed: { frictionHip: 0.45, frictionAds: 0.35, adhesionHip: 0.45, adhesionAds: 0.6, settle: true, settleConeDeg: 8 },
};

export const STICK = {
  deadzoneIn: 0.1,
  deadzoneOut: 0.97,
  gamma: 2.0,
  yawMaxDps: 300,
  pitchFrac: 0.65,
  boostAfterS: 0.2,
  boostThreshold: 0.95,
  boostRampS: 0.25,
  boostMult: 1.6,
};
export const ADHESION_CAP_DPS = 30;
export const HEAD_BUBBLE_FRAC = 0.6;
export const BUBBLE_MIN_DEG = 0.6;
export const BUBBLE_MAX_DEG = 4.0;
export const SETTLE_FRAC = 0.65;
export const SETTLE_COOLDOWN_S = 1.0;
export const SETTLE_SPAM_GUARD_S = 0.3;
export const MOUSE_DISABLES_ASSIST_S = 0.5;
export const SETTLE_SCOPE_MAX_RANGE_M = 150;

export interface StickSettings {
  deadzoneIn?: number;
  gamma?: number;
}

/** Radial deadzone (inner, outer 0.97) rescaled to [0,1], then out = in^γ. */
export function processStick(x: number, y: number, s: StickSettings = {}): { x: number; y: number; mag: number } {
  const dz = clamp(s.deadzoneIn ?? STICK.deadzoneIn, 0.03, 0.25);
  const g = clamp(s.gamma ?? STICK.gamma, 1, 3);
  const m = Math.hypot(x, y);
  if (m <= dz) return { x: 0, y: 0, mag: 0 };
  const r = clamp((m - dz) / (STICK.deadzoneOut - dz), 0, 1);
  const c = Math.pow(r, g);
  return { x: (x / m) * c, y: (y / m) * c, mag: c };
}

export interface TurnBoost {
  held: number;
  boost: number;
}
export const newTurnBoost = (): TurnBoost => ({ held: 0, boost: 0 });

/**
 * Stick to look rates (deg/s). `rawMag` is the deflection before the curve (for the turn boost test).
 * ADS rates scale by the focal ratio (G.3 m). The Gilded Hour passes turnMult 0.8.
 */
export function stickRates(stick: { x: number; y: number }, rawMag: number, ads: boolean, adsFocalMult: number, tb: TurnBoost, dt: number, turnMult = 1): { yaw: number; pitch: number } {
  if (!ads && rawMag > STICK.boostThreshold) {
    tb.held += dt;
    if (tb.held >= STICK.boostAfterS) tb.boost = Math.min(1, tb.boost + dt / STICK.boostRampS);
  } else {
    tb.held = 0;
    tb.boost = 0;
  }
  const yawMax = STICK.yawMaxDps * (ads ? adsFocalMult : 1) * turnMult;
  const boost = 1 + (STICK.boostMult - 1) * tb.boost;
  return { yaw: stick.x * yawMax * boost, pitch: stick.y * yawMax * STICK.pitchFrac };
}

export interface AssistTarget {
  id: string;
  torso: Vec3;
  head: Vec3;
  /** World velocity (m/s), for adhesion. */
  vel?: Vec3;
  hostile: boolean;
  alive: boolean;
  visible: boolean;
  surrendered?: boolean;
  downed?: boolean;
  /** Horses are never assist targets (their riders are). */
  isHorse?: boolean;
}

/** Angular bubble radius: clamp(atan(0.5 m / d), 0.6°, 4.0°), in degrees. */
export function bubbleDeg(distance: number): number {
  return clamp(Math.atan(0.5 / Math.max(1e-3, distance)) / DEG, BUBBLE_MIN_DEG, BUBBLE_MAX_DEG);
}

export function validTarget(t: AssistTarget, eye: Vec3, maxRange: number): boolean {
  return t.hostile && t.alive && t.visible && !t.surrendered && !t.downed && !t.isHorse && length(sub(t.torso, eye)) <= maxRange;
}

/** Angle (deg) between the look direction and the direction to p. */
export function angleTo(eye: Vec3, look: Vec3, p: Vec3): number {
  const d = normalize(sub(p, eye));
  return Math.acos(clamp(dot(d, normalize(look)), -1, 1)) / DEG;
}

export interface AssistState {
  sinceMouse: number;
  adsWas: boolean;
  sinceAdsRelease: number;
  settleCooldown: number;
  settle: { yaw: number; pitch: number; t: number; dur: number } | null;
}
export const newAssist = (): AssistState => ({ sinceMouse: 99, adsWas: false, sinceAdsRelease: 99, settleCooldown: 0, settle: null });

export interface AssistInput {
  preset: AssistPresetId;
  eye: Vec3;
  look: Vec3;
  ads: boolean;
  /** Processed stick deflection (0..1) and rates before assist (deg/s). */
  deflection: number;
  rates: { yaw: number; pitch: number };
  playerMoving: boolean;
  playerVel?: Vec3;
  targets: readonly AssistTarget[];
  maxRange_m: number;
  /** Mouse counts this step (any nonzero disables assist for 0.5 s). */
  mouseActive: boolean;
  /** Settle cone class: pistol 6°, rifle 5°, long/scoped 3°; Relaxed preset overrides with 8°. */
  settleConeDeg?: number;
  adsInS: number;
  scopeMag?: number;
}

export interface AssistResult {
  yaw: number;
  pitch: number;
  /** Extra rotation this step from the Relaxed ADS settle (degrees), zero otherwise. */
  settleYaw: number;
  settlePitch: number;
  friction: number;
  targetId: string | null;
}

/** Apply friction, adhesion and (Relaxed only) the ADS settle. Returns adjusted rates in deg/s. */
export function applyAssist(st: AssistState, inp: AssistInput, dt: number): AssistResult {
  const p = ASSIST_PRESETS[inp.preset];
  st.sinceMouse = inp.mouseActive ? 0 : st.sinceMouse + dt;
  st.settleCooldown = Math.max(0, st.settleCooldown - dt);
  if (!inp.ads && st.adsWas) st.sinceAdsRelease = 0;
  else if (!inp.ads) st.sinceAdsRelease += dt;
  const adsEntered = inp.ads && !st.adsWas;
  st.adsWas = inp.ads;
  const res: AssistResult = { yaw: inp.rates.yaw, pitch: inp.rates.pitch, settleYaw: 0, settlePitch: 0, friction: 1, targetId: null };
  if (st.sinceMouse < MOUSE_DISABLES_ASSIST_S) {
    st.settle = null;
    return res;
  }
  // best target: smallest angle relative to its bubble
  let best: AssistTarget | null = null;
  let bestRel = Number.POSITIVE_INFINITY;
  let bestAng = 0;
  let bestBubble = 0;
  for (const t of inp.targets) {
    if (!validTarget(t, inp.eye, inp.maxRange_m)) continue;
    const d = length(sub(t.torso, inp.eye));
    const b = bubbleDeg(d);
    const aT = angleTo(inp.eye, inp.look, t.torso);
    const aH = angleTo(inp.eye, inp.look, t.head);
    const relT = aT / b;
    const relH = aH / (b * HEAD_BUBBLE_FRAC);
    const rel = Math.min(relT, relH);
    if (rel < bestRel) {
      bestRel = rel;
      best = t;
      bestAng = relT <= relH ? aT : aH;
      bestBubble = relT <= relH ? b : b * HEAD_BUBBLE_FRAC;
    }
  }
  const fC = inp.ads ? p.frictionAds : p.frictionHip;
  const aC = inp.ads ? p.adhesionAds : p.adhesionHip;
  if (best && bestRel <= 1) {
    res.targetId = best.id;
    res.friction = lerp(fC, 1, clamp(bestAng / bestBubble, 0, 1));
    res.yaw *= res.friction;
    res.pitch *= res.friction;
    if (aC > 0 && (inp.deflection > 0.1 || inp.playerMoving)) {
      const w = targetAngularVelocity(inp.eye, best.torso, best.vel ?? { x: 0, y: 0, z: 0 }, inp.playerVel ?? { x: 0, y: 0, z: 0 });
      res.yaw += clamp(aC * w.yaw, -ADHESION_CAP_DPS, ADHESION_CAP_DPS);
      res.pitch += clamp(aC * w.pitch, -ADHESION_CAP_DPS, ADHESION_CAP_DPS);
    }
  }
  // Relaxed-only ADS settle
  if (p.settle && adsEntered && st.settleCooldown <= 0 && st.sinceAdsRelease >= SETTLE_SPAM_GUARD_S) {
    const cone = p.settleConeDeg ?? inp.settleConeDeg ?? 5;
    let pick: AssistTarget | null = null;
    let pickAng = cone;
    for (const t of inp.targets) {
      if (!validTarget(t, inp.eye, inp.maxRange_m)) continue;
      if ((inp.scopeMag ?? 1) >= 4 && length(sub(t.torso, inp.eye)) > SETTLE_SCOPE_MAX_RANGE_M) continue;
      const a = angleTo(inp.eye, inp.look, t.torso);
      if (a <= pickAng) {
        pickAng = a;
        pick = t;
      }
    }
    if (pick) {
      const cur = anglesFromDir(inp.look);
      const want = anglesFromDir(sub(pick.torso, inp.eye));
      let dy = (want.yaw - cur.yaw) / DEG;
      dy = ((dy + 540) % 360) - 180;
      const dp = (want.pitch - cur.pitch) / DEG;
      st.settle = { yaw: dy * SETTLE_FRAC, pitch: dp * SETTLE_FRAC, t: 0, dur: Math.max(1e-3, inp.adsInS) };
      st.settleCooldown = SETTLE_COOLDOWN_S;
    }
  }
  if (st.settle) {
    const s = st.settle;
    const step = Math.min(dt, s.dur - s.t);
    const f = step / s.dur;
    res.settleYaw = s.yaw * f;
    res.settlePitch = s.pitch * f;
    s.t += step;
    if (s.t >= s.dur - 1e-9 || !inp.ads) st.settle = null;
  }
  return res;
}

/** Angular velocity (deg/s) of a point relative to the camera, from both velocities. */
export function targetAngularVelocity(eye: Vec3, p: Vec3, vTarget: Vec3, vPlayer: Vec3): { yaw: number; pitch: number } {
  const h = 0.05;
  const a0 = anglesFromDir(sub(p, eye));
  const p1 = add(p, scale(vTarget, h));
  const e1 = add(eye, scale(vPlayer, h));
  const a1 = anglesFromDir(sub(p1, e1));
  let dy = a1.yaw - a0.yaw;
  if (dy > Math.PI) dy -= 2 * Math.PI;
  if (dy < -Math.PI) dy += 2 * Math.PI;
  return { yaw: dy / h / DEG, pitch: (a1.pitch - a0.pitch) / h / DEG };
}
