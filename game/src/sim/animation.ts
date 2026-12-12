/**
 * Procedural character animation (pure). Produces joint angles for the blocky rig from
 * locomotion state; render/characterRig.ts applies them. Gaits (idle, walk, run, sprint)
 * blend continuously by speed; jump/fall, crouch and sit (horse riding) are blend layers.
 * The motor's states add more layers (all optional inputs, all blended so nothing pops):
 * slide, dive roll, vault / hop-up / climb, ladder, swim, shelter and peeks, stagger, knocked flat
 * and get-up, landing dips and reversal pivots. Animation only ever reads the motor; it never
 * holds the figure back (systems.md 2.3, the input-first rule).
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
  /** Whole-body pitch about the hips (> 0 pitches forward): swimming, rolls, tumbles. Optional; 0 when absent. */
  bodyPitch?: number;
  /** Whole-body roll about the hips (> 0 tilts to the figure's left): vaults, peeks. Optional. */
  bodyRoll?: number;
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
  /** Motor mode (characterMotor MotorMode). Optional; locomotion only when absent. */
  mode?: string;
  /** Scripted traversal kind while mode is 'traverse' (vault, hop, climb, ladder_top, shelter_in). */
  action?: string;
  /** 0..1 progress through the current action / roll / get-up. */
  actionT?: number;
  /** Gait phase from the motor (0..1); the animation phase locks onto it so feet and footsteps agree. */
  phase?: number;
  /** 0..1 while a reversal pivot plays (1 at its start). */
  pivot?: number;
  /** Landing being absorbed: kind and 0..1 progress. */
  land?: string | null;
  landT?: number;
  /** Shelter: 'low' | 'high' | null, peek 0..1, and which side a high-cover peek leans to (-1, 0, +1; + = left). */
  shelter?: string | null;
  peek?: number;
  peekSide?: number;
  /** Knocked flat: 0..1 how far down; getUp 0..1 progress of standing back up. */
  down?: number;
  getUp?: number;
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
  /** Smoothed weights of the motor-state layers. */
  slideW = 0;
  rollW = 0;
  swimW = 0;
  ladderW = 0;
  shelterW = 0;
  staggerW = 0;
  downW = 0;
  actionW = 0;
  landDip = 0;
  pivotW = 0;
  private rollSpin = 0;
  private time = 0;
  readonly pose: Pose = restPose();

  update(inp: AnimInput, dt: number): Pose {
    this.time += dt;
    this.speed = lerp(this.speed, inp.speed, dampFactor(0.06, dt));
    const sp = this.speed;
    const stride = gaitValue(GAIT.stride, sp);
    this.phase = (this.phase + (sp * dt) / stride) % 1;
    if (inp.phase !== undefined) {
      // phase-lock softly to the motor's gait so feet land on the footstep events
      let d = inp.phase - this.phase;
      d -= Math.round(d);
      this.phase = (this.phase + d * dampFactor(0.08, dt) + 1) % 1;
    }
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
    this.motorLayers(inp, dt, s, c);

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

  /** Layers for the motor's states (no-ops when AnimInput carries no mode). */
  private motorLayers(inp: AnimInput, dt: number, s: number, c: number): void {
    const P = this.pose;
    const mode = inp.mode ?? '';
    const t = clamp(inp.actionT ?? 0, 0, 1);
    const fast = (target: number, cur: number, hl: number) => lerp(cur, target, dampFactor(hl, dt));
    this.slideW = fast(mode === 'slide' ? 1 : 0, this.slideW, 0.04);
    this.rollW = fast(mode === 'roll' ? 1 : 0, this.rollW, 0.03);
    this.swimW = fast(mode === 'swim' ? 1 : 0, this.swimW, 0.12);
    this.ladderW = fast(mode === 'climb' ? 1 : 0, this.ladderW, 0.06);
    this.shelterW = fast(mode === 'shelter' || (mode === 'traverse' && inp.action === 'shelter_in') ? 1 : 0, this.shelterW, 0.05);
    this.staggerW = fast(mode === 'stagger' ? 1 : 0, this.staggerW, 0.05);
    this.downW = fast(mode === 'down' ? 1 : 0, this.downW, 0.03);
    const acting = mode === 'traverse' && (inp.action === 'vault' || inp.action === 'hop' || inp.action === 'climb' || inp.action === 'ladder_top');
    this.actionW = fast(acting ? 1 : 0, this.actionW, 0.025);
    this.pivotW = fast(clamp(inp.pivot ?? 0, 0, 1), this.pivotW, 0.03);
    const landTarget = inp.land === 'hard' ? 1 - clamp(inp.landT ?? 1, 0, 1) : inp.land === 'soft' ? 0.35 * (1 - clamp(inp.landT ?? 1, 0, 1)) : 0;
    this.landDip = landTarget > this.landDip ? landTarget : fast(landTarget, this.landDip, 0.06);
    P.bodyPitch = 0; P.bodyRoll = 0;

    // reversal pivot: plant, twist and swing the arms out for balance
    const pv = this.pivotW;
    if (pv > 0.001) {
      P.torsoTwist = lerp(P.torsoTwist, 0.45, pv);
      P.hipsY = lerp(P.hipsY, -0.12, pv);
      P.legL.swing = lerp(P.legL.swing, 0.55, pv); P.legL.bend = lerp(P.legL.bend, 0.5, pv);
      P.legR.swing = lerp(P.legR.swing, -0.35, pv); P.legR.bend = lerp(P.legR.bend, 0.7, pv);
      P.armL.spread = lerp(P.armL.spread, 0.8, pv); P.armR.spread = lerp(P.armR.spread, 0.5, pv);
    }
    // landing: knees take the weight
    const ld = this.landDip;
    if (ld > 0.001) {
      P.hipsY -= 0.28 * ld;
      P.torsoPitch += 0.3 * ld;
      for (const leg of [P.legL, P.legR]) { leg.swing += 0.45 * ld; leg.bend += 0.9 * ld; leg.foot += 0.45 * ld; }
      P.armL.spread += 0.35 * ld; P.armR.spread += 0.35 * ld;
    }
    // crouch-slide: lean back on one hip, lead leg out straight, the other tucked, a hand trailing
    const sl = this.slideW;
    if (sl > 0.001) {
      P.hipsY = lerp(P.hipsY, -0.58, sl);
      P.bodyPitch = lerp(P.bodyPitch, -0.55, sl);
      P.bodyRoll = lerp(P.bodyRoll, 0.12, sl);
      P.torsoPitch = lerp(P.torsoPitch, 0.25, sl);
      P.torsoTwist = lerp(P.torsoTwist, 0, sl);
      P.headPitch = lerp(P.headPitch, -0.25, sl);
      P.legL.swing = lerp(P.legL.swing, 1.35, sl); P.legL.bend = lerp(P.legL.bend, 0.15, sl); P.legL.foot = lerp(P.legL.foot, -0.2, sl);
      P.legR.swing = lerp(P.legR.swing, 0.55, sl); P.legR.bend = lerp(P.legR.bend, 1.9, sl); P.legR.spread = lerp(P.legR.spread, 0.25, sl);
      P.armL.swing = lerp(P.armL.swing, 0.2, sl); P.armL.spread = lerp(P.armL.spread, 0.75, sl); P.armL.bend = lerp(P.armL.bend, 0.2, sl);
      P.armR.swing = lerp(P.armR.swing, 0.9, sl); P.armR.spread = lerp(P.armR.spread, 0.35, sl); P.armR.bend = lerp(P.armR.bend, 0.6, sl);
    }
    // dive roll: tuck and turn over once
    const rw = this.rollW;
    if (mode === 'roll') this.rollSpin = t; else this.rollSpin = 0;
    if (rw > 0.001) {
      const e = this.rollSpin * this.rollSpin * (3 - 2 * this.rollSpin);
      P.hipsY = lerp(P.hipsY, -0.42 + 0.12 * Math.cos(e * Math.PI * 2), rw);
      P.bodyPitch = lerp(P.bodyPitch, e * Math.PI * 2, rw);
      P.torsoPitch = lerp(P.torsoPitch, 0.9, rw);
      P.headPitch = lerp(P.headPitch, 0.6, rw);
      for (const leg of [P.legL, P.legR]) { leg.swing = lerp(leg.swing, 1.7, rw); leg.bend = lerp(leg.bend, 2.2, rw); leg.spread = lerp(leg.spread, 0.08, rw); }
      for (const arm of [P.armL, P.armR]) { arm.swing = lerp(arm.swing, 1.1, rw); arm.bend = lerp(arm.bend, 1.5, rw); arm.spread = lerp(arm.spread, 0.15, rw); }
    }
    // vault / hop-up / climb / ladder top
    const aw = this.actionW;
    if (aw > 0.001) {
      const a = inp.action;
      if (a === 'vault') {
        const k = Math.sin(t * Math.PI);
        P.torsoPitch = lerp(P.torsoPitch, 0.45, aw);
        P.bodyRoll = lerp(P.bodyRoll, -0.4 * k, aw);
        P.hipsY = lerp(P.hipsY, -0.1, aw);
        P.legL.swing = lerp(P.legL.swing, 1.45, aw); P.legL.bend = lerp(P.legL.bend, 1.5, aw); P.legL.spread = lerp(P.legL.spread, 0.35 * k, aw);
        P.legR.swing = lerp(P.legR.swing, 1.0, aw); P.legR.bend = lerp(P.legR.bend, 1.0, aw); P.legR.spread = lerp(P.legR.spread, 0.5 * k, aw);
        // right hand planted on the obstacle, left arm out for balance
        P.armR.swing = lerp(P.armR.swing, 0.7 - 0.5 * t, aw); P.armR.bend = lerp(P.armR.bend, 0.05, aw); P.armR.spread = lerp(P.armR.spread, -0.05, aw);
        P.armL.swing = lerp(P.armL.swing, 0.5, aw); P.armL.spread = lerp(P.armL.spread, 1.3, aw); P.armL.bend = lerp(P.armL.bend, 0.3, aw);
      } else {
        // reach up (first half), then press down and bring a knee up onto the ledge
        const reach = 1 - smoothstep(0.35, 0.7, t);
        const press = 1 - reach;
        const armSwing = 2.9 * reach + 0.35 * press, armBend = 0.25 * reach + 1.7 * press;
        for (const arm of [P.armL, P.armR]) { arm.swing = lerp(arm.swing, armSwing, aw); arm.bend = lerp(arm.bend, armBend, aw); arm.spread = lerp(arm.spread, 0.18, aw); }
        P.torsoPitch = lerp(P.torsoPitch, 0.1 * reach + 0.65 * press * (1 - smoothstep(0.85, 1, t)), aw);
        P.headPitch = lerp(P.headPitch, -0.4 * reach + 0.2 * press, aw);
        P.legL.swing = lerp(P.legL.swing, 0.4 * reach + 1.5 * press, aw); P.legL.bend = lerp(P.legL.bend, 0.6 * reach + 1.9 * press, aw);
        P.legR.swing = lerp(P.legR.swing, -0.1 * reach + 0.6 * press, aw); P.legR.bend = lerp(P.legR.bend, 0.3 + 0.6 * press, aw);
      }
    }
    // ladder: hand over hand, knees alternate
    const lw = this.ladderW;
    if (lw > 0.001) {
      const ph = (inp.phase ?? this.phase) * Math.PI * 2;
      const ls = Math.sin(ph);
      P.torsoPitch = lerp(P.torsoPitch, 0.05, lw);
      P.hipsY = lerp(P.hipsY, -0.05, lw);
      P.armL.swing = lerp(P.armL.swing, 2.55 + 0.4 * ls, lw); P.armR.swing = lerp(P.armR.swing, 2.55 - 0.4 * ls, lw);
      P.armL.bend = lerp(P.armL.bend, 0.7 - 0.3 * ls, lw); P.armR.bend = lerp(P.armR.bend, 0.7 + 0.3 * ls, lw);
      P.armL.spread = lerp(P.armL.spread, 0.12, lw); P.armR.spread = lerp(P.armR.spread, 0.12, lw);
      P.legL.swing = lerp(P.legL.swing, 0.55 + 0.45 * ls, lw); P.legR.swing = lerp(P.legR.swing, 0.55 - 0.45 * ls, lw);
      P.legL.bend = lerp(P.legL.bend, 0.9 + 0.6 * Math.max(0, ls), lw); P.legR.bend = lerp(P.legR.bend, 0.9 + 0.6 * Math.max(0, -ls), lw);
      P.legL.foot = lerp(P.legL.foot, 0.3, lw); P.legR.foot = lerp(P.legR.foot, 0.3, lw);
    }
    // swim: crawl when moving, tread water when still
    const sw = this.swimW;
    if (sw > 0.001) {
      const move = smoothstep(0.2, 1.2, this.speed);
      const ph = (inp.phase ?? this.phase) * Math.PI * 2;
      const st = Math.sin(ph), ct = Math.cos(ph);
      P.hipsY = lerp(P.hipsY, 0, sw);
      P.bodyPitch = lerp(P.bodyPitch, lerp(0.25, 1.3, move), sw);
      P.torsoPitch = lerp(P.torsoPitch, 0, sw);
      P.torsoTwist = lerp(P.torsoTwist, 0.25 * st * move, sw);
      P.headPitch = lerp(P.headPitch, lerp(-0.2, -1.05, move), sw);
      P.headYaw = lerp(P.headYaw, 0, sw);
      P.armL.swing = lerp(P.armL.swing, lerp(0.5, 1.6 + 1.5 * st, move), sw);
      P.armR.swing = lerp(P.armR.swing, lerp(0.5, 1.6 - 1.5 * st, move), sw);
      P.armL.spread = lerp(P.armL.spread, lerp(1.0 + 0.35 * st, 0.15, move), sw);
      P.armR.spread = lerp(P.armR.spread, lerp(1.0 - 0.35 * st, 0.15, move), sw);
      P.armL.bend = lerp(P.armL.bend, lerp(0.6, 0.35 + 0.3 * Math.max(0, ct), move), sw);
      P.armR.bend = lerp(P.armR.bend, lerp(0.6, 0.35 + 0.3 * Math.max(0, -ct), move), sw);
      const kick = Math.sin(ph * 3);
      P.legL.swing = lerp(P.legL.swing, lerp(0.3 + 0.3 * st, 0.25 * kick, move), sw);
      P.legR.swing = lerp(P.legR.swing, lerp(0.3 - 0.3 * st, -0.25 * kick, move), sw);
      P.legL.bend = lerp(P.legL.bend, lerp(0.8 + 0.4 * st, 0.2, move), sw); P.legR.bend = lerp(P.legR.bend, lerp(0.8 - 0.4 * st, 0.2, move), sw);
      P.legL.foot = lerp(P.legL.foot, -0.4 * move, sw); P.legR.foot = lerp(P.legR.foot, -0.4 * move, sw);
    }
    // shelter: low = crouched with hands on the cover; high = back straight against it; peeks blend toward ready
    const shw = this.shelterW;
    if (shw > 0.001) {
      const peek = clamp(inp.peek ?? 0, 0, 1);
      if (inp.shelter === 'low') {
        const k = shw * (1 - peek);
        P.torsoPitch = lerp(P.torsoPitch, 0.5, k);
        P.headPitch = lerp(P.headPitch, -0.15, k);
        P.armL.swing = lerp(P.armL.swing, 0.95, k); P.armR.swing = lerp(P.armR.swing, 0.95, k);
        P.armL.bend = lerp(P.armL.bend, 0.9, k); P.armR.bend = lerp(P.armR.bend, 0.9, k);
        P.armL.spread = lerp(P.armL.spread, -0.05, k); P.armR.spread = lerp(P.armR.spread, -0.05, k);
      } else {
        const side = inp.peekSide ?? 0;
        P.torsoPitch = lerp(P.torsoPitch, 0.08, shw);
        P.bodyRoll = lerp(P.bodyRoll, 0.18 * side * peek, shw);
        P.torsoRoll = lerp(P.torsoRoll, 0.22 * side * peek, shw);
        P.armL.swing = lerp(P.armL.swing, 0.55, shw * (1 - peek)); P.armR.swing = lerp(P.armR.swing, 0.55, shw * (1 - peek));
        P.armL.bend = lerp(P.armL.bend, 1.2, shw * (1 - peek)); P.armR.bend = lerp(P.armR.bend, 1.2, shw * (1 - peek));
      }
    }
    // stagger: knocked back, arms windmilling
    const sg = this.staggerW;
    if (sg > 0.001) {
      const w = Math.sin(this.time * 17);
      P.torsoPitch = lerp(P.torsoPitch, -0.35, sg);
      P.headPitch = lerp(P.headPitch, -0.35, sg);
      P.torsoRoll = lerp(P.torsoRoll, 0.12 * w, sg);
      P.armL.swing = lerp(P.armL.swing, 1.0 + 0.8 * w, sg); P.armR.swing = lerp(P.armR.swing, 1.0 - 0.8 * w, sg);
      P.armL.spread = lerp(P.armL.spread, 1.1, sg); P.armR.spread = lerp(P.armR.spread, 1.1, sg);
      P.legL.swing = lerp(P.legL.swing, -0.3, sg); P.legR.swing = lerp(P.legR.swing, 0.35, sg);
      P.legL.bend = lerp(P.legL.bend, 0.3, sg); P.legR.bend = lerp(P.legR.bend, 0.5, sg);
      P.hipsY = lerp(P.hipsY, -0.08, sg);
    }
    // knocked flat (a comic block tumble onto the back), then the get-up: roll forward to a crouch and rise
    const dw = this.downW;
    if (dw > 0.001) {
      const down = clamp(inp.down ?? 1, 0, 1);
      const up = clamp(inp.getUp ?? 0, 0, 1);
      // flat: body tipped onto its back; get-up: sit up through a crouch
      const sit = smoothstep(0, 0.45, up), rise = smoothstep(0.45, 1, up);
      const flatPitch = -Math.PI / 2 * down;
      const pitch = lerp(lerp(flatPitch, 0.55, sit), 0, rise);
      const hips = lerp(lerp(-0.74 * down, -0.5, sit), 0, rise);
      const k = dw;
      P.bodyPitch = lerp(P.bodyPitch, pitch, k);
      P.hipsY = lerp(P.hipsY, hips, k);
      P.torsoPitch = lerp(P.torsoPitch, lerp(0, 0.3, sit) * (1 - rise), k);
      P.headPitch = lerp(P.headPitch, lerp(-0.3, 0.1, sit), k);
      const splay = (1 - sit) * down;
      P.armL.spread = lerp(P.armL.spread, lerp(0.15, 1.3, splay), k); P.armR.spread = lerp(P.armR.spread, lerp(0.15, 1.3, splay), k);
      P.armL.swing = lerp(P.armL.swing, lerp(0.6, 0.2, splay), k); P.armR.swing = lerp(P.armR.swing, lerp(0.6, 0.2, splay), k);
      const kneeUp = sit * (1 - rise);
      P.legL.swing = lerp(P.legL.swing, lerp(0.15, 1.6, kneeUp), k); P.legR.swing = lerp(P.legR.swing, lerp(-0.05, 1.4, kneeUp), k);
      P.legL.bend = lerp(P.legL.bend, lerp(0.1, 2.0, kneeUp), k); P.legR.bend = lerp(P.legR.bend, lerp(0.3, 1.9, kneeUp), k);
      P.legL.spread = lerp(P.legL.spread, 0.25 * splay, k); P.legR.spread = lerp(P.legR.spread, 0.25 * splay, k);
    }
    void s; void c;
  }
}
