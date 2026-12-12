/**
 * Riding presentation: the rider's seated pose that moves with the gait (§c.5), the mount and
 * dismount moves (§c.6) and the riding camera (§c.1). Pure functions plus a small camera helper.
 */
import { restPose, type Pose } from '../../sim/animation';
import { GAITS, type AnimGait } from './gait';
import { DEG } from './pose';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
const smooth = (t: number) => t * t * (3 - 2 * t);

export interface RiderPoseInput {
  gait: AnimGait;
  /** Stride phase 0..1 and whether the trot post is up this beat. */
  phase: number;
  postUp: boolean;
  /** Rider roll (rad, + leans left) and the horse's body pitch (rad). */
  riderLean: number;
  bodyRoll: number;
  bodyPitch: number;
  /** Look pitch (rad, + looks down) for the head. */
  lookPitch: number;
  /** 0..1 mount progress (1 = seated); side the rider swings from. */
  seat: number;
  side: 'left' | 'right' | 'rear' | 'above' | null;
  /** First person: forearms forward to frame the reins. */
  fp: boolean;
  /** Seconds, for small idle motion. */
  t: number;
  /** Override torso pitch from the rules' anim frame, rad. */
  torsoPitch?: number | null;
}

/** Rider pose: hips and legs follow the horse; torso pitch per gait; posting trot; two-point gallop. */
export function riderPose(inp: RiderPoseInput, out: Pose = restPose()): Pose {
  const P = out;
  const g = GAITS[inp.gait] ?? GAITS.halt;
  const gallop = inp.gait === 'gallop' || inp.gait === 'push' ? 1 : 0;
  const trot = inp.gait === 'trot' ? 1 : 0;
  const canter = inp.gait === 'canter' ? 1 : 0;
  const tp = inp.torsoPitch ?? g.riderPitchDeg * DEG;
  // hips: posting rise in trot, two-point stand in gallop, a sway with the barrel at walk
  const post = trot && inp.postUp ? 0.07 : 0;
  P.hipsY = post + gallop * 0.06;
  P.hipsTwist = 0;
  // the horse's body pitch tilts the saddle; shoulders stay steadier than the hips (canter rocking)
  P.torsoPitch = tp - inp.bodyPitch * (canter ? 0.7 : 0.5);
  P.torsoTwist = 0;
  P.torsoRoll = -(inp.riderLean - inp.bodyRoll);
  P.headPitch = clamp(inp.lookPitch * 0.6, -0.6, 0.6) - P.torsoPitch * 0.7;
  P.headYaw = 0;
  for (const [leg, sign] of [[P.legL, -1], [P.legR, 1]] as const) {
    // heels down: thighs forward and apart, knees bent; standing in the stirrups at gallop
    leg.swing = lerp(1.2, 0.85, gallop) + tp * 0.4;
    leg.spread = 0.4;
    leg.bend = lerp(1.25, 1.0, gallop) + post * 2;
    leg.foot = lerp(0.25, 0.45, gallop);
    void sign;
  }
  // hands forward on the reins; further forward in the two-point seat
  for (const arm of [P.armL, P.armR]) {
    arm.swing = lerp(0.75, 1.1, gallop) + (inp.fp ? 0.25 : 0) + tp * 0.3;
    arm.bend = lerp(0.95, 0.7, gallop);
    arm.spread = 0.04;
  }
  // mount / dismount: from standing at the side to seated, the off leg swinging over the croup
  const s = clamp(inp.seat, 0, 1);
  if (s < 0.999) {
    const k = smooth(s);
    const st = restPose();
    const over = Math.sin(Math.PI * clamp((s - 0.25) / 0.6, 0, 1));
    const offLeg = inp.side === 'right' ? P.legL : P.legR;
    const nearLeg = inp.side === 'right' ? P.legR : P.legL;
    for (const key of ['hipsY', 'torsoPitch', 'torsoRoll', 'headPitch'] as const) P[key] = lerp(st[key], P[key], k);
    for (const [a, b] of [[P.legL, st.legL], [P.legR, st.legR], [P.armL, st.armL], [P.armR, st.armR]] as const) {
      a.swing = lerp(b.swing, a.swing, k); a.spread = lerp(b.spread, a.spread, k); a.bend = lerp(b.bend, a.bend, k);
    }
    // near foot in the stirrup early, the off leg swings high and wide over the croup
    nearLeg.swing += (1 - k) * 0.9 * Math.min(1, s * 4);
    nearLeg.bend += (1 - k) * 1.2 * Math.min(1, s * 4);
    offLeg.spread += over * 1.1;
    offLeg.swing -= over * 0.5;
    P.torsoPitch += over * 0.45;
    if (inp.side === 'rear') { P.legL.spread += over * 0.6; P.legR.spread += over * 0.6; P.armL.swing = lerp(2.4, P.armL.swing, k); P.armR.swing = lerp(2.4, P.armR.swing, k); }
  }
  return P;
}

/** Path of the rider's feet during a mount (u 0..1) from a ground point to the seated feet point. */
export function mountPath(u: number, from: { x: number; y: number; z: number }, to: { x: number; y: number; z: number }, out: { x: number; y: number; z: number }): { x: number; y: number; z: number } {
  const k = smooth(clamp(u, 0, 1));
  // rise first (foot in the stirrup), then across: an arc above the straight line
  const lateral = smooth(clamp((u - 0.2) / 0.8, 0, 1));
  out.x = lerp(from.x, to.x, lateral);
  out.z = lerp(from.z, to.z, lateral);
  out.y = lerp(from.y, to.y, Math.min(1, k * 1.25)) + Math.sin(Math.PI * clamp(u, 0, 1)) * 0.25;
  return out;
}

/** Riding camera rows (§c.1), blended by speed between gait reference speeds. */
export const CAMERA_ROWS = {
  speed: [1.8, 3.8, 6.8, 14.25, 15.7],
  distance: [5.0, 5.5, 6.2, 7.2, 7.8],
  height: [1.1, 1.1, 1.0, 0.9, 0.85],
  fov: [70, 71, 73, 76, 79],
  lookAhead: [0, 0.5, 1.0, 2.0, 2.5],
  recenter: [null, 2.5, 2.0, 1.5, 1.5] as (number | null)[],
  shake: { halt: 0, walk: 0.002, trot: 0.01, amble: 0.003, canter: 0.006, gallop: 0.008, push: 0.008, reverse: 0.002, swim: 0 } as Record<string, number>,
  fpResidualBob: { halt: 0, walk: 0.01, trot: 0.03, amble: 0.01, canter: 0.02, gallop: 0.03, push: 0.03, reverse: 0.01, swim: 0.01 } as Record<string, number>,
};

export function cameraRow(speed: number): { distance: number; height: number; fov: number; lookAhead: number; recenter: number | null } {
  const v = Math.abs(speed), k = CAMERA_ROWS.speed;
  let x = 0;
  if (v >= k[4]!) x = 4;
  else if (v > k[0]!) for (let i = 0; i < 4; i++) if (v <= k[i + 1]!) { x = i + (v - k[i]!) / (k[i + 1]! - k[i]!); break; }
  const i = Math.min(3, Math.floor(x)), t = x - i;
  const row = (a: number[]) => a[i]! + (a[i + 1]! - a[i]!) * t;
  return {
    distance: row(CAMERA_ROWS.distance), height: row(CAMERA_ROWS.height), fov: row(CAMERA_ROWS.fov), lookAhead: row(CAMERA_ROWS.lookAhead),
    recenter: CAMERA_ROWS.recenter[Math.round(x)] ?? null,
  };
}
