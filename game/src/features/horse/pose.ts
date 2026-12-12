/**
 * Procedural horse pose (pure: no three, no DOM). Turns a stride clock plus motion state into joint
 * angles for the box rig (rig.ts applies them). Design: design/horses.md §c.2 to §c.5.
 *
 * Frames: the horse faces -Z, +X is its right, +Y up. "fwd" below means toward -Z.
 * Rotations about X: a bone hanging down that rotates by +a swings its far end FORWARD.
 * Body pitch > 0 lifts the nose. Body roll > 0 lifts the right (+X) side (leaning left).
 */
import { GAITS, type AnimGait, type GaitClock, type GaitDef, frac, isFore } from './gait';

/** Where one hoof should be this frame, relative to its hip's rest spot (m). */
export interface LegDrive {
  /** Offset along travel from the hip (m, + = forward). */
  along: number;
  /** Hoof height above the ground (m). */
  lift: number;
  stance: boolean;
  /** Leg's own phase 0..1 (0 = plant). */
  phase: number;
}

/** Gait state of the stride (from the rules' anim frame, or a GaitClock). */
export interface GaitDrive {
  gait: AnimGait;
  prevGait: AnimGait;
  blend: number;
  phase: number;
  hz: number;
}

/**
 * Hoof targets from a GaitClock (the client's own stride clock, used by the placeholder driver,
 * the lab's speed slider and the footfall tests). The rules' anim frame gives the same numbers.
 */
export function legsFromClock(clock: GaitClock, speed: number, dims: HorseDims, out: LegDrive[]): LegDrive[] {
  const s = dims.s;
  const g = GAITS[clock.gait === 'halt' ? 'walk' : clock.gait];
  const moving = clock.gait !== 'halt';
  const speedAbs = Math.abs(speed);
  const strideLen = clock.hz > 0 ? speedAbs / clock.hz : 0;
  const fwdSign = speed < 0 ? -1 : 1;
  for (let i = 0; i < 4; i++) {
    const fore = isFore(i);
    const L = dims.upper[i]! + dims.lower[i]! + dims.hoof[i]!;
    const sweep = Math.min(strideLen * clock.duty, 1.15 * L);
    const local = clock.local[i];
    let f = 0, lift = 0;
    const stance = !moving || local < clock.duty;
    if (moving) {
      if (stance) {
        const u = local / Math.max(clock.duty, 1e-3);
        f = (sweep / 2 - sweep * u) * fwdSign;
      } else {
        const u = (local - clock.duty) / Math.max(1 - clock.duty, 1e-3);
        const reach = smooth(clamp((u - 0.1) / 0.85, 0, 1));
        f = (-sweep / 2 + sweep * reach) * fwdSign;
        lift = g.apex * s * Math.pow(Math.sin(Math.PI * clamp(u * 1.05, 0, 1)), fore ? 0.8 : 1.1);
      }
      f += (fore ? 0.05 : -0.03) * s * clamp(speedAbs / 10, 0, 1);
    }
    const o = out[i] ?? (out[i] = { along: 0, lift: 0, stance: true, phase: 0 });
    o.along = f; o.lift = lift; o.stance = stance; o.phase = local;
  }
  return out;
}

/** Body build, from the breed: changes widths, head, feathering and ears. */
export type Build = 'light' | 'stock' | 'draft' | 'pony' | 'donkey';

export interface HorseDims {
  H: number;
  /** Uniform scale of the body relative to the 1.6 m reference. */
  s: number;
  /** Extra leg length factor (foals 1.15). */
  legScale: number;
  build: Build;
  /** Barrel centre height above the ground at rest. */
  bodyY: number;
  /** Width multiplier for the barrel and quarters. */
  girth: number;
  /** Hip/shoulder pivots in the body bone frame [x, y, z] for LH, LF, RH, RF. */
  pivots: [number, number, number][];
  /** Segment lengths per leg: upper, lower (to fetlock), hoof (fetlock to ground). */
  upper: number[];
  lower: number[];
  hoof: number[];
  /** Neck base (in body frame), segment length, head length. */
  neckBase: [number, number, number];
  neckLen: number;
  headLen: number;
  tailBase: [number, number, number];
  tailSeg: number;
  /** Saddle seat point in the body frame. */
  seat: [number, number, number];
  earLen: number;
}

const BUILD: Record<Build, { girth: number; head: number; leg: number; ear: number; neck: number }> = {
  light: { girth: 0.92, head: 0.96, leg: 1.04, ear: 1.0, neck: 1.05 },
  stock: { girth: 1.0, head: 1.0, leg: 1.0, ear: 1.0, neck: 1.0 },
  draft: { girth: 1.18, head: 1.08, leg: 0.97, ear: 0.9, neck: 0.95 },
  pony: { girth: 1.12, head: 1.12, leg: 0.88, ear: 0.95, neck: 0.9 },
  donkey: { girth: 1.0, head: 1.15, leg: 0.95, ear: 1.9, neck: 0.85 },
};

/**
 * Dimensions for a horse of withers height H. Our own toy proportions: a chunky barrel, a big
 * friendly head, slightly short legs. Everything scales by H / 1.6; foals stretch the legs.
 */
export function makeDims(H: number, build: Build = 'stock', legScale = 1): HorseDims {
  const s = H / 1.6;
  const b = BUILD[build];
  const legF = s * b.leg * legScale;
  // leg length (elbow / stifle pivot to ground) for the 1.6 m reference: fore 0.94, hind 1.0
  const foreUpper = 0.44 * legF, foreLower = 0.4 * legF, foreHoof = 0.1 * legF;
  const hindUpper = 0.5 * legF, hindLower = 0.42 * legF, hindHoof = 0.1 * legF;
  // the body sits on the legs: a little bend left in each leg at rest
  const foreRest = foreUpper + foreLower + foreHoof - 0.015 * s;
  const hindRest = hindUpper + hindLower + hindHoof - 0.05 * s;
  const pivotForeY = -0.16 * s, pivotHindY = -0.12 * s;
  const bodyY = Math.max(foreRest - pivotForeY, hindRest - pivotHindY);
  const w = 0.2 * s * b.girth;
  return {
    H, s, legScale, build, bodyY, girth: b.girth,
    pivots: [
      [-w, bodyY - hindRest > 0 ? pivotHindY : pivotHindY, 0.56 * s],
      [-w, pivotForeY, -0.6 * s],
      [w, pivotHindY, 0.56 * s],
      [w, pivotForeY, -0.6 * s],
    ],
    upper: [hindUpper, foreUpper, hindUpper, foreUpper],
    lower: [hindLower, foreLower, hindLower, foreLower],
    hoof: [hindHoof, foreHoof, hindHoof, foreHoof],
    neckBase: [0, 0.22 * s, -0.68 * s],
    neckLen: 0.36 * s * b.neck,
    headLen: 0.56 * s * b.head,
    tailBase: [0, 0.27 * s, 0.82 * s],
    tailSeg: 0.17 * s,
    seat: [0, 0.37 * s, -0.08 * s],
    earLen: 0.2 * s * b.ear,
  };
}

export interface LegPose { upper: number; lower: number; hoof: number; spread: number }

export interface HorsePose {
  bodyY: number; bodyPitch: number; bodyRoll: number; bodyYawTwist: number;
  breathe: number;
  neck1Pitch: number; neck1Yaw: number; neck2Pitch: number; neck2Yaw: number;
  headPitch: number; headYaw: number; headRoll: number;
  jaw: number;
  earYaw: [number, number]; earPitch: [number, number];
  blink: number;
  nostril: number;
  tailPitch: number[]; tailYaw: number[];
  legs: LegPose[];
  /** Shoulder skin twitch offset (m). */
  twitch: number;
}

export function restHorsePose(): HorsePose {
  return {
    bodyY: 0, bodyPitch: 0, bodyRoll: 0, bodyYawTwist: 0, breathe: 1,
    neck1Pitch: 0, neck1Yaw: 0, neck2Pitch: 0, neck2Yaw: 0, headPitch: 0, headYaw: 0, headRoll: 0, jaw: 0,
    earYaw: [0, 0], earPitch: [0, 0], blink: 0, nostril: 0,
    tailPitch: [0, 0, 0, 0], tailYaw: [0, 0, 0, 0],
    legs: [0, 1, 2, 3].map(() => ({ upper: 0, lower: 0, hoof: 0, spread: 0 })),
    twitch: 0,
  };
}

/** Motion and mood for one frame. Angles in radians. */
export interface PoseInput {
  dt: number;
  /** Signed forward speed (m/s). */
  speed: number;
  yawRate: number;
  /** Body roll (rad, > 0 leans left) and ground pitch (rad, > 0 nose up), already smoothed by the sim. */
  lean: number;
  groundPitch: number;
  /** Per-hoof ground height relative to the root's ground (m), LH LF RH RF. */
  ground: [number, number, number, number];
  /** Set pieces. */
  action: 'none' | 'jump' | 'rear' | 'refuse' | 'startle' | 'stagger' | 'buck' | 'fall';
  /** 0..1 progress of the action. */
  actionU: number;
  airborne: boolean;
  /** 0..100. */
  fear: number;
  /** 0..1 exertion (breathing rate and depth). */
  exertion: number;
  /** World-relative yaw (rad, in the horse's frame, + = left) the horse wants to look at, or null. */
  lookYaw: number | null;
  /** Ear targets (rad, + = left) or null for idle. */
  attentionYaw: number | null;
  ridden: boolean;
  grazing: boolean;
  /** 0..1 low stamina: head carriage drops 8°. */
  tired: number;
  /** Swimming: head up, body low. */
  swimming: boolean;
}

export const DEG = Math.PI / 180;
function clamp(x: number, a: number, b: number): number { return x < a ? a : x > b ? b : x; }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const damp = (tau: number, dt: number) => 1 - Math.exp(-dt / Math.max(1e-4, tau));
function smooth(t: number): number { return t * t * (3 - 2 * t); }
const TAU = Math.PI * 2;

/** Small seeded generator (mulberry32) for idle timers, so idle life is deterministic per horse. */
export class IdleRng {
  constructor(private s: number) {}
  next(): number {
    let t = (this.s = (this.s + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a: number, b: number): number { return a + (b - a) * this.next(); }
}

/** Blended gait presentation values (between the previous and current gait during a swap). */
function gaitBlend(clock: GaitDrive): GaitDef {
  const a = GAITS[clock.prevGait === 'halt' ? 'walk' : clock.prevGait];
  const b = GAITS[clock.gait === 'halt' ? 'walk' : clock.gait];
  const k = smooth(clock.blend);
  const out = { ...b };
  for (const key of ['apex', 'bob', 'pitchDeg', 'nodDeg', 'neckStretchDeg', 'riderPitchDeg', 'sway'] as const) {
    (out as Record<string, unknown>)[key] = lerp(a[key] as number, b[key] as number, k);
  }
  return out;
}

/**
 * Stateful pose solver: one per horse. Holds the smoothed values, the tail spring and idle timers.
 */
export class HorsePoser {
  readonly pose = restHorsePose();
  private rng: IdleRng;
  private t = 0;
  // idle timers (seconds until next) and running animations
  private nextBlink: number; private blinkT = -1;
  private nextSwish: number; private swishT = -1; private swishDir = 1;
  private nextShift: number; private cocked = -1; private cockK = 0;
  private nextEar: number; private earIdle: [number, number] = [0, 0];
  private nextLook: number; private lookIdle = 0;
  private nextTwitch: number; private twitchT = -1;
  private nextSnort: number;
  // smoothed state
  private moveK = 0;
  private stretch = 0;
  private headLow = 0;
  private gallopLift = 0;
  private earY: [number, number] = [0, 0];
  private earP: [number, number] = [0, 0];
  private lookY = 0;
  private tailA = [0, 0, 0, 0]; private tailV = [0, 0, 0, 0];
  private tailYA = [0, 0, 0, 0]; private tailYV = [0, 0, 0, 0];
  private lastBodyY = 0; private lastBodyV = 0;
  private legF: number[] = [0, 0, 0, 0];
  private legLift: number[] = [0, 0, 0, 0];
  private breathPhase = 0;
  private breathRate = 0.25;
  private exert = 0;
  /** Set when an idle snort should play (audio/VFX), cleared by the reader. */
  snort = false;

  constructor(readonly dims: HorseDims, seed: number) {
    this.rng = new IdleRng(seed | 0);
    const r = this.rng;
    this.nextBlink = r.range(1, 5); this.nextSwish = r.range(2, 9); this.nextShift = r.range(4, 15);
    this.nextEar = r.range(0.5, 3); this.nextLook = r.range(2, 6); this.nextTwitch = r.range(5, 20); this.nextSnort = r.range(8, 20);
  }

  update(clock: GaitDrive, legs: readonly LegDrive[], inp: PoseInput): HorsePose {
    const P = this.pose, d = this.dims, dt = inp.dt, s = d.s;
    this.t += dt;
    const g = gaitBlend(clock);
    const speedAbs = Math.abs(inp.speed);
    const moving = clock.gait !== 'halt';
    this.moveK = lerp(this.moveK, moving ? clamp(speedAbs / 1.2, 0, 1) : 0, damp(0.15, dt));
    const mk = this.moveK;
    const ph = clock.phase;

    // ---------- idle life (always ticking; most of it fades out while moving) ----------
    this.idle(dt, moving, inp);

    // ---------- body: bob, gait pitch, lean ----------
    const nB = g.bobsPerStride;
    const bobPhase = clock.gait === 'trot' || clock.gait === 'reverse' ? 0.22 : clock.gait === 'walk' || clock.gait === 'amble' ? 0.12 : 0.42;
    let bodyY = -g.bob * Math.cos(TAU * nB * (ph - bobPhase)) * mk;
    const pitchCycle = Math.sin(TAU * (ph + 0.15));
    let pitch = inp.groundPitch + g.pitchDeg * DEG * (nB === 1 ? pitchCycle : Math.sin(TAU * 2 * (ph - bobPhase))) * mk;
    let roll = clamp(inp.lean, -12 * DEG, 12 * DEG);
    // idle weight shift: the body sinks a touch toward the cocked hind
    const cockSide = this.cocked === 0 ? 1 : this.cocked === 2 ? -1 : 0;
    roll += cockSide * 0.025 * this.cockK * (1 - mk);
    bodyY -= 0.012 * s * this.cockK * (1 - mk);
    if (inp.swimming) bodyY -= 0.35 * s;

    // ---------- legs: targets from the drive (rules LegFrame or legsFromClock) ----------
    const legTargets: [number, number][] = [];
    for (let i = 0; i < 4; i++) {
      const L = legs[i]!;
      let f = L.along, lift = L.lift;
      if (inp.swimming) { // paddle: legs cycle in a loop below the body
        const a = TAU * L.phase;
        f = Math.sin(a) * 0.25 * s; lift = (1 + Math.cos(a)) * 0.12 * s;
      }
      // settle smoothly into a square stance when halting, and out of it when starting
      const k = damp(moving ? 0.02 : 0.12, dt);
      this.legF[i] = lerp(this.legF[i], f, k);
      this.legLift[i] = lerp(this.legLift[i], lift, moving ? 1 : k);
      legTargets.push([this.legF[i], this.legLift[i]]);
    }
    // cocked hind at rest: lift the heel, toe resting
    if (this.cocked >= 0) {
      const t = legTargets[this.cocked];
      t[1] += 0.06 * s * this.cockK * (1 - mk);
      t[0] += 0.04 * s * this.cockK * (1 - mk);
    }

    // ---------- set pieces ----------
    const u = inp.actionU;
    let foreTuck = 0, hindTuck = 0, rear = 0;
    if (inp.action === 'jump' || inp.airborne) {
      const a = inp.action === 'jump' ? Math.sin(Math.PI * clamp(u, 0, 1)) : 1;
      pitch += (inp.action === 'jump' ? 0.32 * Math.cos(Math.PI * clamp(u, 0, 1)) : 0) ;
      foreTuck = a; hindTuck = a * smooth(clamp((u - 0.15) / 0.6, 0, 1));
    } else if (inp.action === 'rear') {
      rear = Math.sin(Math.PI * clamp(u, 0, 1));
      rear = clamp(rear * 1.6, 0, 1);
      pitch += 0.85 * rear;
      bodyY += 0.5 * s * Math.sin(0.85 * rear) * 0.9;
    } else if (inp.action === 'refuse') {
      const a = Math.sin(Math.PI * clamp(u, 0, 1));
      pitch -= 0.12 * a; bodyY -= 0.06 * s * a;
    } else if (inp.action === 'startle') {
      const a = Math.sin(Math.PI * clamp(u, 0, 1));
      bodyY += 0.12 * s * a; roll += 0.1 * a;
    } else if (inp.action === 'stagger') {
      roll += 0.12 * Math.sin(TAU * 2 * u) * (1 - u);
    }

    P.bodyY = bodyY;
    P.bodyPitch = pitch;
    P.bodyRoll = roll;
    P.bodyYawTwist = 0;

    // solve each leg with the body pose
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    for (let i = 0; i < 4; i++) {
      const fore = isFore(i);
      const piv = d.pivots[i];
      // hip pivot in the root frame (body at bodyY + rest height), pitch about X; fwd = -z
      const pz = piv[2] * cp + piv[1] * sp; // z after rotation: z' = y sin + z cos (rotation.x = pitch)
      const py = d.bodyY + bodyY + piv[1] * cp - piv[2] * sp;
      const hipF = -pz;
      // roll lifts one side: adjust hip height a little
      const sideY = (i >= 2 ? 1 : -1) * Math.sin(roll) * Math.abs(piv[0]);
      let [tf, ty] = legTargets[i];
      ty += clamp(inp.ground[i], -0.25 * s, 0.35 * s);
      // fetlock target: above the hoof
      let fx = (-piv[2] + tf) - hipF; // fwd from the hip to the hoof (tf is relative to the hip's rest spot)
      let fy = py + sideY - (ty + d.hoof[i]); // down from hip
      // tuck for jumps: fold the legs up under the body; rear: fore paddle, hinds planted
      if (foreTuck > 0 && fore) { fy = lerp(fy, 0.42 * s, foreTuck); fx = lerp(fx, 0.12 * s, foreTuck); }
      if (hindTuck > 0 && !fore) { fy = lerp(fy, 0.6 * s, hindTuck); fx = lerp(fx, -0.18 * s, hindTuck); }
      if (rear > 0 && fore) {
        const paddle = Math.sin(this.t * 9 + i) * 0.12 * s;
        fy = lerp(fy, 0.45 * s, rear); fx = lerp(fx, 0.35 * s + paddle, rear);
      }
      const a = d.upper[i], b = d.lower[i];
      const dist = clamp(Math.hypot(fx, fy), Math.abs(a - b) + 1e-3, a + b - 1e-4);
      const tv = Math.atan2(fx, fy);
      const alpha = Math.acos(clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1));
      const t1 = fore ? tv + alpha : tv - alpha;
      const kx = a * Math.sin(t1), ky = a * Math.cos(t1);
      const t2 = Math.atan2(fx - kx, fy - ky);
      // hoof: flat on the ground in stance (follows the slope a little), curled in swing
      const swingK = legs[i]!.stance ? 0 : clamp(legTargets[i][1] / (g.apex * s + 1e-3), 0, 1);
      let t3 = inp.groundPitch * 0.5;
      t3 -= (fore ? 1.6 : 0.7) * swingK * mk;
      if (foreTuck > 0 && fore) t3 -= 1.2 * foreTuck;
      if (hindTuck > 0 && !fore) t3 -= 0.6 * hindTuck;
      if (this.cocked === i) t3 -= 0.6 * this.cockK * (1 - mk);
      const L = P.legs[i];
      L.upper = t1 - pitch;
      L.lower = t2 - t1;
      L.hoof = t3 - t2;
      L.spread = (i >= 2 ? 1 : -1) * 0.02 - roll * 0.3 * (i >= 2 ? 1 : -1) * 0;
    }

    // ---------- neck and head ----------
    const fearK = clamp((inp.fear - 30) / 50, 0, 1);
    this.stretch = lerp(this.stretch, g.neckStretchDeg * DEG * mk, damp(0.3, dt));
    this.headLow = lerp(this.headLow, inp.grazing && !moving ? 1 : 0, damp(0.6, dt));
    this.gallopLift = lerp(this.gallopLift, clock.gait === 'gallop' || clock.gait === 'push' ? 1 : 0, damp(0.4, dt));
    let nod: number;
    if (g.nodsPerStride === 2) nod = Math.cos(TAU * 2 * (ph - 0.25)) * g.nodDeg * DEG;
    else nod = -pitchCycle * g.nodDeg * DEG; // counter-phase to the body's rocking
    nod *= mk;
    const graze = this.headLow;
    const chew = graze > 0.5 ? Math.sin(this.t * TAU * 1.2) : 0;
    // neck: base pitch is measured from vertical-forward; > 0 raises (rotation.x on a bone pointing up-forward)
    const tiredDrop = 8 * DEG * inp.tired;
    const alert = fearK * 14 * DEG;
    P.neck1Pitch = -this.stretch * 0.6 - nod * 0.4 - graze * 0.85 - tiredDrop * 0.5 + alert - pitch * 0.5 + (inp.swimming ? 0.35 : 0);
    P.neck2Pitch = -this.stretch * 0.4 - nod * 0.6 - graze * 0.35 - tiredDrop * 0.5 + alert * 0.5;
    P.headPitch = this.stretch * 0.5 + graze * 0.7 - alert * 0.6 + nod * 0.2 - pitch * 0.4;
    P.jaw = graze > 0.5 ? (0.5 + 0.5 * chew) * 0.18 : 0;
    // look: head and neck turn toward a target (max 50°); idle glances otherwise
    let look = inp.lookYaw ?? (moving ? 0 : this.lookIdle);
    look = clamp(look, -50 * DEG, 50 * DEG) * (1 - mk * 0.7);
    // in turns the head leads into the turn a little
    look += clamp(inp.yawRate * 0.12, -0.25, 0.25);
    this.lookY = lerp(this.lookY, look, damp(0.25, dt));
    P.neck1Yaw = this.lookY * 0.35; P.neck2Yaw = this.lookY * 0.3; P.headYaw = this.lookY * 0.35;
    P.headRoll = -this.lookY * 0.15;

    // ---------- ears ----------
    const pinned = inp.fear >= 50;
    for (let e = 0; e < 2; e++) {
      const sign = e === 0 ? 1 : -1; // left ear yaws +, right ear yaws -
      let ty = this.earIdle[e];
      if (inp.attentionYaw !== null) ty = clamp(inp.attentionYaw, -1.6, 1.6);
      else if (inp.ridden && e === 1) ty = -60 * DEG; // one ear back on the rider (right ear)
      else if (moving && speedAbs > 3) ty = sign * 5 * DEG;
      let tp = pinned ? -80 * DEG : moving && speedAbs > 8 ? -20 * DEG : 0;
      if (graze > 0.5) tp = -10 * DEG;
      const maxStep = 400 * DEG * dt;
      this.earY[e] += clamp(ty - this.earY[e], -maxStep, maxStep);
      this.earP[e] += clamp(tp - this.earP[e], -maxStep, maxStep);
      P.earYaw[e] = this.earY[e];
      P.earPitch[e] = this.earP[e];
    }

    // ---------- breathing ----------
    this.exert = lerp(this.exert, clamp(inp.exertion, 0, 1), damp(1.5, dt));
    this.breathRate = lerp(0.25, 1.6, this.exert);
    this.breathPhase = frac(this.breathPhase + this.breathRate * dt);
    P.breathe = 1 + lerp(0.015, 0.04, this.exert) * Math.sin(TAU * this.breathPhase);
    P.nostril = this.exert > 0.5 ? (0.5 + 0.5 * Math.sin(TAU * this.breathPhase)) * this.exert : 0;

    // ---------- tail: spring chain (k 40, damping 6), lifted at gallop, idle swishes ----------
    const bodyV = (bodyY - this.lastBodyY) / Math.max(dt, 1e-4);
    const bodyA = (bodyV - this.lastBodyV) / Math.max(dt, 1e-4);
    this.lastBodyY = bodyY; this.lastBodyV = bodyV;
    const swish = this.swishT >= 0 ? Math.sin(Math.PI * 2 * this.swishT / 0.9) * 0.6 * this.swishDir * (1 - this.swishT / 0.9) : 0;
    const flagged = fearK > 0.5 ? 0.6 : 0;
    for (let k = 0; k < 4; k++) {
      const restP = k === 0 ? -0.55 : 0.18; // the root lifts off the croup, the rest droop
      const target = restP + (k === 0 ? (15 * DEG * this.gallopLift + 0.25 * mk + flagged) : -0.05 * mk) - pitch * (k === 0 ? 0.6 : 0);
      const accel = 40 * (target - this.tailA[k]) - 6 * this.tailV[k] + clamp(bodyA, -40, 40) * 0.02 * (k + 1);
      this.tailV[k] += accel * dt; this.tailA[k] += this.tailV[k] * dt;
      const yt = swish * (k === 0 ? 0.4 : 0.6) - inp.yawRate * 0.08 * (k + 1);
      const ay = 40 * (yt - this.tailYA[k]) - 6 * this.tailYV[k];
      this.tailYV[k] += ay * dt; this.tailYA[k] += this.tailYV[k] * dt;
      P.tailPitch[k] = this.tailA[k];
      P.tailYaw[k] = this.tailYA[k];
    }

    // ---------- blink, twitch ----------
    P.blink = this.blinkT >= 0 ? Math.sin(Math.PI * clamp(this.blinkT / 0.12, 0, 1)) : 0;
    P.twitch = this.twitchT >= 0 ? Math.sin(this.twitchT * 120) * 0.02 * s * (1 - this.twitchT / 0.15) : 0;
    return P;
  }

  private idle(dt: number, moving: boolean, inp: PoseInput): void {
    const r = this.rng;
    // blink every 3 to 7 s, 0.12 s
    this.nextBlink -= dt;
    if (this.nextBlink <= 0) { this.blinkT = 0; this.nextBlink = r.range(3, 7); }
    if (this.blinkT >= 0) { this.blinkT += dt; if (this.blinkT > 0.12) this.blinkT = -1; }
    // tail swish every 4 to 9 s
    this.nextSwish -= dt;
    if (this.nextSwish <= 0) { this.swishT = 0; this.swishDir = r.next() < 0.5 ? -1 : 1; this.nextSwish = r.range(4, 9); }
    if (this.swishT >= 0) { this.swishT += dt; if (this.swishT > 0.9) this.swishT = -1; }
    // weight shift: cock one hind every 6 to 15 s (only at rest)
    this.nextShift -= dt;
    if (this.nextShift <= 0) {
      this.cocked = this.cocked >= 0 ? -1 : r.next() < 0.5 ? 0 : 2;
      this.nextShift = r.range(6, 15);
    }
    this.cockK = lerp(this.cockK, this.cocked >= 0 && !moving ? 1 : 0, damp(0.35, dt));
    // ear flicks
    this.nextEar -= dt;
    if (this.nextEar <= 0) {
      const e = r.next() < 0.5 ? 0 : 1;
      this.earIdle[e] = (e === 0 ? 1 : -1) * r.range(-0.3, 1.2);
      this.nextEar = r.range(0.8, 3.5);
    }
    // glances
    this.nextLook -= dt;
    if (this.nextLook <= 0) { this.lookIdle = r.next() < 0.4 ? 0 : r.range(-0.7, 0.7); this.nextLook = r.range(2.5, 7); }
    // skin twitch every 5 to 20 s
    this.nextTwitch -= dt;
    if (this.nextTwitch <= 0) { this.twitchT = 0; this.nextTwitch = r.range(5, 20); }
    if (this.twitchT >= 0) { this.twitchT += dt; if (this.twitchT > 0.15) this.twitchT = -1; }
    this.nextSnort -= dt;
    if (this.nextSnort <= 0) { this.snort = !moving && inp.fear < 30; this.nextSnort = r.range(10, 25); }
  }
}

/** Rider torso pitch (rad) for the gait (§c.5). */
export function riderPitch(g: AnimGait): number { return GAITS[g].riderPitchDeg * DEG; }
