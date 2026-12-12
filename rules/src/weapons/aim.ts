/**
 * Aim modelling as pure functions (design/gunplay.md E.1 to E.8, G.3, J.6).
 * Angles in degrees unless a name says _rad. First and third person share every number here;
 * only cosmetic shake (trauma, FOV punch) is scaled for third person (E.4).
 */
import type { Rng, Vec3 } from '../core';
import { DEG, clamp, cross, lerp, normalize, smoothstep } from '../core';
import type { AmmoDef, WeaponDef, WeaponMods } from './types';
import { a0, effectValue, m1 } from './types';
import * as T from './tuning';

// ---------------------------------------------------------------- environment

export type MoveKey = 'standing' | 'crouched' | 'walking' | 'running' | 'airborne' | 'landing';
export type Gait = 'standing' | 'walk' | 'trot' | 'canter' | 'gallop';

export interface MountEnv {
  gait: Gait;
  /** Stride frequency from the horse area (Hz). */
  strideHz: number;
  /** Stride phase 0..1 (the bob is sin(2π phase)); top of the stride is where its velocity is near zero. */
  stridePhase: number;
  /**
   * Extra aim offset the horse area supplies (degrees), added to sway. If absent we synthesise the
   * vertical bob from the E.7 table.
   */
  mountSway?: { pitch_deg: number; yaw_deg: number };
}

/** Everything about the shooter's body that changes spread, sway and kick. */
export interface SpreadEnv {
  /** ADS progress a in [0,1]. */
  ads: number;
  move: MoveKey;
  crouched: boolean;
  mount: MountEnv | null;
  /** Dual wielding: which hand this gun is in. */
  dual: 'left' | 'right' | null;
  /** Dual-wield focus (replaces ADS: spread ×0.8, FOV −10%). */
  focus: boolean;
  wet: boolean;
  blindFire: boolean;
  armWound: boolean;
}

export const defaultEnv = (): SpreadEnv => ({ ads: 0, move: 'standing', crouched: false, mount: null, dual: null, focus: false, wet: false, blindFire: false, armWound: false });

// ---------------------------------------------------------------- spread (E.2)

/** Ease for the ADS lerp of spread. */
export const adsEase = (a: number): number => smoothstep(0, 1, a);

/** Condition multipliers (H.5): 70 → 30 maps ADS spread 1.0 → 1.25 and cycle 1.0 → 1.1. */
export function conditionAdsSpreadMult(condition: number): number {
  const t = clamp((T.CONDITION_GOOD - condition) / (T.CONDITION_GOOD - T.CONDITION_BAD), 0, 1);
  return lerp(1, T.CONDITION_ADS_SPREAD_MAX, t);
}
export function conditionCycleMult(condition: number): number {
  const t = clamp((T.CONDITION_GOOD - condition) / (T.CONDITION_GOOD - T.CONDITION_BAD), 0, 1);
  return lerp(1, T.CONDITION_CYCLE_MAX, t);
}

/** Stride apex (E.7): bob vertical velocity within 20% of its peak magnitude. */
export function atStrideApex(mount: MountEnv | null): boolean {
  if (!mount || mount.gait === 'standing') return false;
  return Math.abs(Math.cos(2 * Math.PI * mount.stridePhase)) <= T.STRIDE_APEX_VEL_FRAC;
}

export interface SpreadAdds {
  /** Draw-fire, DA, fanning, slam-fire... (degrees, added after multipliers). */
  addDeg?: number;
  /** Multiplier for this shot only (longbow club form). */
  mult?: number;
  /** Set trigger engaged. */
  setTrigger?: boolean;
  /** Ignore bloom for this shot (on-tick in the Gilded Hour). */
  noBloom?: boolean;
}

/**
 * sigma = lerp(hip, ads, ease(a)) × M_move × M_stance × M_condition × M_ammo × M_upgrades × M_mounted + bloom + adds.
 * M_stance is folded into the movement table (crouched row). Returns the cone half-angle in degrees.
 */
export function spreadDeg(def: WeaponDef, mods: WeaponMods, condition: number, bloom: number, env: SpreadEnv, ammo: AmmoDef | null, adds: SpreadAdds = {}): number {
  const sp = def.spread;
  if (!sp) return 0;
  const cond = conditionAdsSpreadMult(condition);
  let adsDeg = sp.ads_deg * m1(mods.spread_ads_mult) * cond;
  if (adds.setTrigger) adsDeg *= m1(mods.set_trigger_spread_mult);
  let hipDeg = sp.hip_deg * m1(mods.hip_spread_mult);
  let a = env.ads;
  if (env.dual) {
    hipDeg *= T.DUAL_HIP_SPREAD_MULT;
    a = 0;
  }
  let base = lerp(hipDeg, adsDeg, adsEase(a));
  if (env.dual && env.focus) base *= T.DUAL_FOCUS_SPREAD_MULT;
  const moveKey: MoveKey = env.crouched && (env.move === 'standing' || env.move === 'crouched') ? 'crouched' : env.move;
  const mv = T.MOVE_SPREAD[moveKey] ?? T.MOVE_SPREAD.standing!;
  if (!env.mount) base *= lerp(mv.hip, mv.ads, a);
  if (env.mount) {
    const g = T.MOUNT_SPREAD[env.mount.gait] ?? T.MOUNT_SPREAD.standing!;
    base *= lerp(g.hip, g.ads, a) * m1(mods.mounted_spread_mult);
    if (atStrideApex(env.mount)) base *= T.STRIDE_APEX_SPREAD_MULT;
  }
  if (ammo) base *= ammo.spread_mult;
  if (env.armWound) base *= T.ARM_WOUND_SPREAD_MULT;
  base *= adds.mult ?? 1;
  let add = adds.addDeg ?? 0;
  if (env.blindFire) add += T.BLIND_FIRE_SPREAD_ADD_DEG;
  if (env.wet) add += T.WET_GRIP_SPREAD_ADD_DEG * m1(mods.wet_spread_penalty_mult);
  return base + (adds.noBloom ? 0 : bloom) + add;
}

/** Bloom after a shot (E.2): += per-shot × bloom_mult, capped. */
export function addBloom(def: WeaponDef, mods: WeaponMods, bloom: number): number {
  const sp = def.spread;
  if (!sp) return bloom;
  return Math.min(sp.bloom_max_deg, bloom + sp.bloom_per_shot_deg * m1(mods.bloom_mult));
}

/** Decay bloom by dt, honouring the 0.08 s hold after each shot. Returns [bloom, hold]. */
export function decayBloom(def: WeaponDef, bloom: number, hold: number, dt: number): [number, number] {
  const sp = def.spread;
  if (!sp || bloom <= 0) return [0, Math.max(0, hold - dt)];
  const h = hold - dt;
  if (h >= 0) return [bloom, h];
  return [Math.max(0, bloom - sp.bloom_decay_dps * -h), 0];
}

// ---------------------------------------------------------------- direction sampling (E.2)

/** Orthonormal basis around a direction (right, up). Y is up. */
export function basis(dir: Vec3): [Vec3, Vec3] {
  const d = normalize(dir);
  let right = cross(d, { x: 0, y: 1, z: 0 });
  if (Math.hypot(right.x, right.y, right.z) < 1e-6) right = { x: 1, y: 0, z: 0 };
  right = normalize(right);
  const up = normalize(cross(right, d));
  return [right, up];
}

/** Rotate `dir` by `angleDeg` toward the axis at `phi` around it. */
export function deflect(dir: Vec3, angleDeg: number, phi: number): Vec3 {
  const d = normalize(dir);
  const [r, u] = basis(d);
  const th = angleDeg * DEG;
  const c = Math.cos(th);
  const s = Math.sin(th);
  const cp = Math.cos(phi);
  const sp = Math.sin(phi);
  return normalize({
    x: d.x * c + (r.x * cp + u.x * sp) * s,
    y: d.y * c + (r.y * cp + u.y * sp) * s,
    z: d.z * c + (r.z * cp + u.z * sp) * s,
  });
}

/** Bullet: phi = 2π u1, r = |u2 + u3 − 1| (centre-weighted). */
export function sampleBullet(dir: Vec3, sigmaDeg: number, rng: Rng): Vec3 {
  const phi = 2 * Math.PI * rng.next();
  const r = Math.abs(rng.next() + rng.next() - 1);
  return deflect(dir, sigmaDeg * r, phi);
}

/** Pellet: uniform disk r = sqrt(u2). */
export function samplePellet(dir: Vec3, coneDeg: number, rng: Rng): Vec3 {
  const phi = 2 * Math.PI * rng.next();
  const r = Math.sqrt(rng.next());
  return deflect(dir, coneDeg * r, phi);
}

/** Direction from yaw/pitch (radians). yaw 0 looks north (−Z), positive yaw turns east (+X). */
export function dirFromAngles(yaw: number, pitch: number): Vec3 {
  const cp = Math.cos(pitch);
  return { x: Math.sin(yaw) * cp, y: Math.sin(pitch), z: -Math.cos(yaw) * cp };
}

export function anglesFromDir(d: Vec3): { yaw: number; pitch: number } {
  const n = normalize(d);
  return { yaw: Math.atan2(n.x, -n.z), pitch: Math.asin(clamp(n.y, -1, 1)) };
}

// ---------------------------------------------------------------- recoil (E.1)

export function ammoKickMult(ammo: AmmoDef | null, variants?: Record<string, { effects: string[] }>): number {
  if (!ammo) return 1;
  const own = effectValue(ammo.effects, 'kick_mult');
  if (typeof own === 'number') return own;
  const v = variants?.[ammo.variant];
  const fromVar = v ? effectValue(v.effects, 'kick_mult') : undefined;
  return typeof fromVar === 'number' ? fromVar : 1;
}

/** Per-shot pitch kick in degrees (before the yaw sample): kick × M_ads × M_stance × M_mount × M_dual × M_ammo × M_upgrades × extra. */
export function kickPitchDeg(def: WeaponDef, mods: WeaponMods, env: SpreadEnv, ammoMult: number, extra = 1): number {
  const rc = def.recoil;
  if (!rc) return 0;
  const hand = mods.handedness_override ?? def.handedness;
  const adsM = lerp(1, hand === 'one_handed' ? T.M_ADS_KICK_ONE_HANDED : T.M_ADS_KICK_LONG, env.dual ? 0 : env.ads);
  const stance = env.crouched ? T.M_STANCE_KICK_CROUCH : 1;
  const mount = env.mount ? T.M_MOUNT_KICK : 1;
  const dual = env.dual ? T.M_DUAL_KICK : 1;
  return rc.kick_pitch_deg * adsM * stance * mount * dual * ammoMult * m1(mods.kick_mult) * extra;
}

/** Critically damped recoil spring state plus the permanent residual, per actor. */
export interface RecoilState {
  /** Transient offset (deg) and its velocity (deg/s). */
  pitch: number;
  yaw: number;
  vPitch: number;
  vYaw: number;
  omega: number;
  /** Cosmetic. */
  trauma: number;
  fovPunch: number;
  visualKick: number;
}

export const newRecoil = (): RecoilState => ({ pitch: 0, yaw: 0, vPitch: 0, vYaw: 0, omega: 10, trauma: 0, fovPunch: 0, visualKick: 0 });

/**
 * Apply one kick. Returns the residual (deg) the client adds to the player's look angles once:
 * the player pulls it down himself; the game never fights his input (E.1).
 * The transient decays on a critically damped spring with omega = 3 / recovery_time_s, started with
 * the velocity that makes the return monotonic (x(t) = x0 e^(−ωt)): no overshoot and 95% gone by
 * recovery_time_s, meeting the A.1 target of at least 85%.
 */
export function applyKick(r: RecoilState, pitchDeg: number, yawDeg: number, recoveryFrac: number, recoveryTimeS: number, recoveryMult = 1): { pitch: number; yaw: number } {
  const omega = (T.RECOIL_OMEGA_K / Math.max(1e-3, recoveryTimeS)) * recoveryMult;
  const tp = pitchDeg * recoveryFrac;
  const ty = yawDeg * recoveryFrac;
  r.omega = omega;
  r.pitch += tp;
  r.yaw += ty;
  r.vPitch += -omega * tp;
  r.vYaw += -omega * ty;
  return { pitch: pitchDeg * (1 - recoveryFrac), yaw: yawDeg * (1 - recoveryFrac) };
}

/** Exact critically damped step (frame-rate independent). */
export function stepRecoil(r: RecoilState, dt: number): void {
  const w = r.omega;
  const e = Math.exp(-w * dt);
  const stepAxis = (x: number, v: number): [number, number] => {
    const c = v + w * x;
    return [(x + c * dt) * e, (v - w * c * dt) * e];
  };
  [r.pitch, r.vPitch] = stepAxis(r.pitch, r.vPitch);
  [r.yaw, r.vYaw] = stepAxis(r.yaw, r.vYaw);
  r.trauma = Math.max(0, r.trauma - T.TRAUMA_DECAY * dt);
  r.fovPunch = r.fovPunch * Math.exp((-dt / T.FOV_PUNCH_RECOVER_S) * 3);
  r.visualKick = r.visualKick * Math.exp((-dt / T.VISUAL_KICK_S) * 3);
}

/** J.6 trauma shake magnitude (deg) for the current trauma, scaled for third person. */
export function shakeDeg(trauma: number, thirdPerson: boolean, userScale = 1): number {
  return trauma * trauma * T.TRAUMA_SHAKE_DEG * (thirdPerson ? T.TP_SHAKE_MULT : 1) * userScale;
}

// ---------------------------------------------------------------- ADS (D.1 AimSM)

export function adsInS(def: WeaponDef, mods: WeaponMods): number {
  const base = def.timings.ads_in_s;
  const v = base * m1(mods.ads_time_mult);
  return v < base ? Math.max(v, Math.min(base, 0.08)) : v;
}
export function adsOutS(def: WeaponDef, mods: WeaponMods): number {
  const base = def.timings.ads_out_s;
  const v = base * m1(mods.ads_time_mult);
  return v < base ? Math.max(v, Math.min(base, 0.08)) : v;
}

/** Move a toward target (1 when ADS wanted) at 1/ads_in_s in, 1/ads_out_s out. */
export function stepAds(a: number, want: boolean, inS: number, outS: number, dt: number): number {
  if (want) return inS <= 0 ? 1 : Math.min(1, a + dt / inS);
  return outS <= 0 ? 0 : Math.max(0, a - dt / outS);
}

// ---------------------------------------------------------------- sway (E.3)

export interface SwayState {
  t: number;
  adsTime: number;
  outOfAds: number;
  breath: number;
  steadying: boolean;
  exhausted: number;
  suppression: number;
  suppressedFor: number;
}

export const newSway = (): SwayState => ({ t: 0, adsTime: 0, outOfAds: 10, breath: T.STEADY_BREATH_S, steadying: false, exhausted: 0, suppression: 0, suppressedFor: 0 });

export interface SwayInputs {
  ads: number;
  steady: boolean;
  crouched: boolean;
  longGun: boolean;
  /** Stamina 0..1 from movement/systems (1 when absent). */
  stamina?: number;
  /** Extra multiplier for wounds (doc gives no number; default 1). */
  woundMult?: number;
  /** Bow hold shake, hot barrel, Gilded Hour tier 2 etc. */
  extraMult?: number;
  mount?: MountEnv | null;
  /** Enemy projectiles that passed within 1.5 m this step. */
  nearMisses?: number;
}

/** Advance sway timers; returns the aim offset in degrees (pitch, yaw). ADS only; mount bob applies always. */
export function stepSway(s: SwayState, def: WeaponDef, mods: WeaponMods, inp: SwayInputs, dt: number): { pitch: number; yaw: number; amp: number } {
  s.t += dt;
  // suppression
  s.suppression = clamp(s.suppression + (inp.nearMisses ?? 0) * T.PLAYER_SUPPRESSION_PER_NEAR_MISS, 0, 1);
  if (s.suppression >= 1) s.suppressedFor = T.PLAYER_SUPPRESSION_HOLD_S;
  s.suppression = Math.max(0, s.suppression - T.PLAYER_SUPPRESSION_DECAY * dt);
  s.suppressedFor = Math.max(0, s.suppressedFor - dt);
  // fatigue clock
  const aiming = inp.ads > 0.5;
  if (aiming) {
    s.adsTime += dt;
    s.outOfAds = 0;
  } else {
    s.outOfAds += dt;
    if (s.outOfAds >= T.SWAY_FATIGUE_RESET_S) s.adsTime = 0;
  }
  // steady breath
  s.exhausted = Math.max(0, s.exhausted - dt);
  const wantSteady = inp.steady && aiming && s.exhausted <= 0 && s.breath > 0;
  if (wantSteady) {
    s.steadying = true;
    s.breath -= dt;
    if (s.breath <= 0) {
      s.breath = 0;
      s.steadying = false;
      s.exhausted = T.STEADY_EXHAUST_S;
    }
  } else {
    s.steadying = false;
    s.breath = Math.min(T.STEADY_BREATH_S, s.breath + dt);
  }
  const fatigue = inp.longGun ? 1 + (T.SWAY_FATIGUE_MAX - 1) * clamp((s.adsTime - T.SWAY_FATIGUE_START_S) / T.SWAY_FATIGUE_RAMP_S, 0, 1) : 1;
  const stamina = 1 + 1.5 * (1 - clamp(inp.stamina ?? 1, 0, 1));
  const supp = s.suppressedFor > 0 ? T.PLAYER_SUPPRESSION_SWAY_MULT : 1;
  const breath = s.steadying ? T.STEADY_MULT : s.exhausted > 0 ? T.STEADY_EXHAUST_MULT : 1;
  const sw = def.sway;
  let pitch = 0;
  let yaw = 0;
  let amp = 0;
  if (sw) {
    amp = sw.ads_amp_deg * (inp.crouched ? T.SWAY_CROUCH_MULT : 1) * fatigue * stamina * supp * breath * m1(mods.sway_mult) * (inp.woundMult ?? 1) * (inp.extraMult ?? 1);
    if (inp.mount) amp *= (T.MOUNT_SPREAD[inp.mount.gait]?.ads ?? 1);
    const a = clamp(inp.ads, 0, 1) * amp;
    const P = sw.period_s;
    yaw = a * Math.sin((2 * Math.PI * s.t) / P);
    pitch = a * 0.5 * Math.sin((4 * Math.PI * s.t) / P + 0.7);
  }
  if (inp.mount) {
    if (inp.mount.mountSway) {
      pitch += inp.mount.mountSway.pitch_deg;
      yaw += inp.mount.mountSway.yaw_deg;
    } else {
      pitch += (T.MOUNT_SPREAD[inp.mount.gait]?.bob_deg ?? 0) * Math.sin(2 * Math.PI * inp.mount.stridePhase);
    }
  }
  return { pitch, yaw, amp };
}

// ---------------------------------------------------------------- FOV and sensitivity (E.4, G.3)

export function adsFovV(def: WeaponDef, mods: WeaponMods, hipVfov = T.FOV_HIP_V): number {
  const mag = mods.scope_magnification ?? def.ballistics?.scope_magnification ?? 1;
  if (mag > 1) return hipVfov / mag;
  return def.handedness === 'one_handed' && def.slot === 'sidearm' ? T.FOV_ADS_PISTOL_V : T.FOV_ADS_V;
}

/** Current vertical FOV for ADS progress a (eased); dual focus narrows by 10%. */
export function currentFovV(def: WeaponDef, mods: WeaponMods, a: number, hipVfov = T.FOV_HIP_V, dualFocus = false): number {
  if (dualFocus) return hipVfov * T.DUAL_FOCUS_FOV_MULT;
  return lerp(hipVfov, adsFovV(def, mods, hipVfov), adsEase(a));
}

/** Focal-length matched sensitivity multiplier (G.3). `mode` 'monitor75' matches 75% of screen height. */
export function fovSensitivityMult(vfovDeg: number, hipVfovDeg: number, userAdsMult = 1, mode: 'focal' | 'monitor75' = 'focal'): number {
  const h = (hipVfovDeg * DEG) / 2;
  const v = (vfovDeg * DEG) / 2;
  if (mode === 'monitor75') return (Math.atan(0.75 * Math.tan(v)) / Math.atan(0.75 * Math.tan(h))) * userAdsMult;
  return (Math.tan(v) / Math.tan(h)) * userAdsMult;
}

/** Mouse: degrees per count = sens × 0.01 × FOV scaling. No smoothing, no acceleration. */
export function mouseDegrees(counts: number, sens: number, fovMult = 1): number {
  return counts * sens * 0.01 * fovMult;
}

/** cm/360 for an options screen. */
export function cmPer360(sens: number, dpi: number): number {
  const counts = 360 / (sens * 0.01);
  return (counts / dpi) * 2.54;
}

export { a0 };
