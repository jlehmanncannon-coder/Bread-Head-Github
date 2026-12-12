/**
 * Procedural character animation (pure). Produces joint angles for the blocky rig from
 * locomotion state; render/characterRig.ts applies them. Gaits (idle, walk, run, sprint)
 * blend continuously by speed; jump/fall, crouch and sit (horse riding) are blend layers.
 *
 * Sign conventions (rig faces -Z): swing > 0 moves a limb forward; bend > 0 is the natural
 * bend of an elbow/knee; spread > 0 moves a limb away from the body's centre line.
 */
import { clamp, dampFactor, lerp, smoothstep } from './math';

export interface LimbPose { swing: number; spread: number; bend: number }

export interface Pose {
  /** Vertical offset of the hips from their rest height, metres. */
  hipsY: number;
  hipsTwist: number;
  torsoPitch: number; // > 0 leans forward
  torsoTwist: number;
  torsoRoll: number;
  headPitch: number; // > 0 looks down
  headYaw: number;
  armL: LimbPose; armR: LimbPose;
  legL: LimbPose & { foot: number }; legR: LimbPose & { foot: number };
}

export const restPose = (): Pose => ({
  hipsY: 0, hipsTwist: 0, torsoPitch: 0, torsoTwist: 0, torsoRoll: 0, headPitch: 0, headYaw: 0,
  armL: { swing: 0, spread: 0.08, bend: 0.1 }, armR: { swing: 0, spread: 0.08, bend: 0.1 },
  legL: { swing: 0, spread: 0.02, bend: 0, foot: 0 }, legR: { swing: 0, spread: 0.02, bend: 0, foot: 0 },
});

export interface AnimInput {
  /** Horizontal speed, m/s. */
  speed: number;
  grounded: boolean;
  /** Vertical velocity, m/s. */
  vy: number;
  crouching: boolean;
  /** Seated (e.g. on a horse). Overrides locomotion. */
  seated: boolean;
  /** Camera pitch for head look, radians (> 0 looks down). */
  lookPitch: number;
  /**
   * 0..1: raise both forearms into view, following lookPitch (first-person "ready" hands,
   * and the base for an aiming pose). Optional; defaults to 0.
   */
  armsForward?: number;
}

/** Gait keyframes by speed: idle, walk, run, sprint. */
const GAIT = {
  speed: [0, 1.5, 5, 7],
  stride: [1.0, 1.45, 2.5, 3.1], // metres per full cycle (two steps)
  leg: [0, 0.42, 0.85, 1.0],
  knee: [0, 0.45, 1.25, 1.55],
  arm: [0, 0.32, 0.9, 1.15],
  elbow: [0.1, 0.25, 1.3, 1.45],
  bounce: [0, 0.025, 0.06, 0.075],
  lean: [0, 0.03, 0.14, 0.28],
};

/** Piecewise-linear lookup into a GAIT row by speed. */
export function gaitValue(row: number[], speed: number): number {
  const s = GAIT.speed;
  if (speed <= s[0]) return row[0];
  for (let i = 1; i < s.length; i++) {
    if (speed <= s[i]) return lerp(row[i - 1], row[i], (speed - s[i - 1]) / (s[i] - s[i - 1]));
  }
  return row[row.length - 1];
}

export class Animator {
  /** Gait cycle phase in [0,1). */
  phase = 0;
  /** Smoothed blend weights. */
  air = 0;
  crouch = 0;
  seat = 0;
  armsFwd = 0;
  speed = 0;
  private time = 0;
  readonly pose: Pose = restPose();

  update(inp: AnimInput, dt: number): Pose {
    this.time += dt;
    this.speed = lerp(this.speed, inp.speed, dampFactor(0.06, dt));
    const sp = this.speed;
    const stride = gaitValue(GAIT.stride, sp);
    this.phase = (this.phase + (sp * dt) / stride) % 1;
    this.air = lerp(this.air, inp.grounded ? 0 : 1, dampFactor(inp.grounded ? 0.04 : 0.08, dt));
    this.crouch = lerp(this.crouch, inp.crouching ? 1 : 0, dampFactor(0.07, dt));
    this.seat = lerp(this.seat, inp.seated ? 1 : 0, dampFactor(0.1, dt));
    this.armsFwd = lerp(this.armsFwd, inp.armsForward ?? 0, dampFactor(0.05, dt));

    const P = this.pose;
    const a = this.phase * Math.PI * 2;
    const s = Math.sin(a), c = Math.cos(a);
    const moving = smoothstep(0.05, 0.6, sp);

    const legAmp = gaitValue(GAIT.leg, sp) * (1 - 0.35 * this.crouch);
    const kneeAmp = gaitValue(GAIT.knee, sp);
    const armAmp = gaitValue(GAIT.arm, sp);
    const elbow = gaitValue(GAIT.elbow, sp);
    const breathe = Math.sin(this.time * 2.1) * (1 - moving);

    // --- locomotion layer
    P.hipsY = -Math.abs(c) * gaitValue(GAIT.bounce, sp) + gaitValue(GAIT.bounce, sp) * 0.5 * moving;
    P.hipsTwist = s * 0.12 * moving;
    P.torsoPitch = gaitValue(GAIT.lean, sp) + breathe * 0.015;
    P.torsoTwist = -s * 0.16 * moving * (armAmp / 1.15);
    P.torsoRoll = 0;
    P.headPitch = clamp(inp.lookPitch * 0.6, -0.6, 0.6) - P.torsoPitch * 0.6;
    P.headYaw = -P.torsoTwist * 0.8;
    // legs: L leads with sin, R opposite; knee bends while the leg swings forward
    P.legL.swing = s * legAmp; P.legR.swing = -s * legAmp;
    P.legL.bend = Math.max(0, c) * kneeAmp + 0.08 * moving;
    P.legR.bend = Math.max(0, -c) * kneeAmp + 0.08 * moving;
    P.legL.foot = -P.legL.swing * 0.3; P.legR.foot = -P.legR.swing * 0.3;
    P.legL.spread = 0.03; P.legR.spread = 0.03;
    // arms counter-swing
    P.armL.swing = -s * armAmp; P.armR.swing = s * armAmp;
    P.armL.bend = elbow + Math.max(0, -s) * 0.3 * moving; P.armR.bend = elbow + Math.max(0, s) * 0.3 * moving;
    P.armL.spread = 0.1 + breathe * 0.02; P.armR.spread = 0.1 + breathe * 0.02;

    // --- crouch layer
    const k = this.crouch;
    if (k > 0.001) {
      P.hipsY = lerp(P.hipsY, -0.36, k);
      P.torsoPitch = lerp(P.torsoPitch, 0.42, k);
      for (const [leg, sign] of [[P.legL, 1], [P.legR, -1]] as const) {
        leg.swing = lerp(leg.swing, 1.05 + sign * s * 0.35 * moving, k);
        leg.bend = lerp(leg.bend, 1.75 - Math.max(0, sign * c) * 0.25 * moving, k);
        leg.foot = lerp(leg.foot, 0.6, k);
        leg.spread = lerp(leg.spread, 0.12, k);
      }
      P.armL.bend = lerp(P.armL.bend, 1.1, k); P.armR.bend = lerp(P.armR.bend, 1.1, k);
      P.armL.swing = lerp(P.armL.swing, 0.35, k); P.armR.swing = lerp(P.armR.swing, 0.35, k);
    }

    // --- airborne layer (jump up: tuck; falling: flail a little)
    const air = this.air;
    if (air > 0.001) {
      const rising = smoothstep(-2, 2, inp.vy);
      P.legL.swing = lerp(P.legL.swing, 0.65 * rising + 0.25, air);
      P.legR.swing = lerp(P.legR.swing, -0.25 + 0.2 * rising, air);
      P.legL.bend = lerp(P.legL.bend, 1.1, air); P.legR.bend = lerp(P.legR.bend, 0.5, air);
      P.armL.swing = lerp(P.armL.swing, 0.4, air); P.armR.swing = lerp(P.armR.swing, 0.4, air);
      P.armL.spread = lerp(P.armL.spread, 0.9 - 0.4 * rising, air); P.armR.spread = lerp(P.armR.spread, 0.9 - 0.4 * rising, air);
      P.armL.bend = lerp(P.armL.bend, 0.5, air); P.armR.bend = lerp(P.armR.bend, 0.5, air);
      P.torsoPitch = lerp(P.torsoPitch, 0.08, air);
      P.hipsY = lerp(P.hipsY, 0, air);
    }

    // --- seated layer (horse): thighs forward and apart, knees bent, hands forward on reins
    const st = this.seat;
    if (st > 0.001) {
      P.hipsY = lerp(P.hipsY, 0, st);
      P.torsoPitch = lerp(P.torsoPitch, 0.08, st);
      for (const leg of [P.legL, P.legR]) {
        leg.swing = lerp(leg.swing, 1.25, st); leg.spread = lerp(leg.spread, 0.38, st);
        leg.bend = lerp(leg.bend, 1.3, st); leg.foot = lerp(leg.foot, 0.2, st);
      }
      for (const arm of [P.armL, P.armR]) {
        arm.swing = lerp(arm.swing, 0.7, st); arm.bend = lerp(arm.bend, 0.9, st); arm.spread = lerp(arm.spread, 0.05, st);
      }
    }
    // --- arms-forward layer (first-person hands / aim base): forearms follow the view pitch
    const af = this.armsFwd;
    if (af > 0.001) {
      const pitch = clamp(inp.lookPitch, -1.2, 1.2);
      for (const [arm, side] of [[P.armL, -1], [P.armR, 1]] as const) {
        arm.swing = lerp(arm.swing, 1.25 - pitch + side * s * 0.05 * moving, af);
        arm.bend = lerp(arm.bend, 0.75, af);
        arm.spread = lerp(arm.spread, -0.12, af);
      }
    }
    return P;
  }
}
