/**
 * Reactions: how a figure shows what the damage rules decided. All procedural, all on top of the pose the
 * Animator already produced this frame (AvatarSystem runs first), so locomotion, aiming and wounds blend.
 *
 *   hit-stop       the target alone holds its pose 33/50/60 ms (body/head/kill, gunplay J.1)
 *   kick springs   the struck part snaps along the bullet, then wobbles back like a sprung toy
 *   layers         clutching, limp, "my hat!", trousers round the ankles, kneel, knocked flat, downed and
 *                  crawling, surrender, aim, cower; eased in and out so they never pop
 *   death          the toy topple: tips stiffly about the feet along the bullet, bounces, settles, freezes
 *
 * Variation: every hit picks a reaction variant different from the figure's previous one, and every death
 * a topple variant different from the previous death anywhere, with seeded jitter on top.
 */
import * as THREE from 'three';
import { Rng } from '@rules/core';
import { restPose, type Pose } from '../../sim/animation';
import { clamp, lerp, smoothstep } from '../../sim/math';
import type { HitZone } from './api';
import type { DeathAnim, FigureState } from './figure';

/** Spring channels. */
const enum C { TorsoPitch, TorsoRoll, TorsoTwist, HeadPitch, HeadYaw, ArmLSwing, ArmLSpread, ArmRSwing, ArmRSpread, LegLSwing, LegRSwing, HipsY, LegLBend, LegRBend, ElbowL, ElbowR }

const SPRING_W = 15;
const SPRING_ZETA = 0.32;

export function copyPose(dst: Pose, src: Pose): Pose {
  dst.hipsY = src.hipsY; dst.hipsTwist = src.hipsTwist; dst.torsoPitch = src.torsoPitch; dst.torsoTwist = src.torsoTwist; dst.torsoRoll = src.torsoRoll;
  dst.headPitch = src.headPitch; dst.headYaw = src.headYaw;
  for (const k of ['armL', 'armR'] as const) { dst[k].swing = src[k].swing; dst[k].spread = src[k].spread; dst[k].bend = src[k].bend; }
  for (const k of ['legL', 'legR'] as const) { dst[k].swing = src[k].swing; dst[k].spread = src[k].spread; dst[k].bend = src[k].bend; dst[k].foot = src[k].foot; }
  return dst;
}

/** Context the reaction code needs from the game. */
export interface ReactCtx {
  time: number;
  terrainHeight(x: number, z: number): number;
  origin: { x: number; z: number };
  /** Called once when a toppled body lands (dust puff). */
  onLand(f: FigureState, at: THREE.Vector3, strength: number): void;
}

const rng = new Rng(0x70a57);
let lastDeathVariant = -1;

// ------------------------------------------------------------------------------------ hits

/**
 * Start the visible reaction to a hit. `dir` is the bullet's world direction (unit), `yaw` the figure's
 * facing, `px/pz` the hit point relative to the hips in the figure's local frame (x right, z back).
 */
export function reactToHit(f: FigureState, zone: HitZone, dir: THREE.Vector3, yaw: number, damage: number, localX: number, killed: boolean, headshot: boolean): void {
  const r = f.react;
  // target-pose freeze (J.1): only this figure holds; nobody's input waits
  r.freezeS = killed ? 0.06 : headshot ? 0.05 : 0.033;
  r.flash = killed ? 0.7 : 0.55;
  // local push: fb > 0 pushes the figure backward, fr > 0 pushes it to its right
  const s = Math.sin(yaw), c = Math.cos(yaw);
  const fb = dir.x * s + dir.z * c;
  const fr = dir.x * c - dir.z * s;
  let variant = rng.int(0, 3);
  if (variant === r.lastVariant) variant = (variant + 1 + rng.int(0, 2)) % 4;
  r.lastVariant = variant;
  const A = clamp(1.6 + damage / 16, 1.8, 7.5) * rng.range(0.8, 1.25);
  const v = r.sv;
  const kickArm = (side: 'l' | 'r', k: number) => {
    const sw = side === 'l' ? C.ArmLSwing : C.ArmRSwing, sp = side === 'l' ? C.ArmLSpread : C.ArmRSpread, el = side === 'l' ? C.ElbowL : C.ElbowR;
    v[sw] -= fb * A * 1.6 * k;
    v[sp] += (side === 'r' ? fr : -fr) * A * 1.2 * k + A * 0.4 * k;
    v[el] += A * 0.6 * k;
  };
  switch (zone) {
    case 'head':
      v[C.HeadPitch] -= fb * A * 1.8; v[C.HeadYaw] += fr * A * 1.2 + (variant === 1 ? A * 0.8 : 0);
      v[C.TorsoPitch] -= fb * A * 0.5;
      break;
    case 'hat':
      v[C.HeadPitch] += A * 0.25; v[C.HeadYaw] += fr * A * 0.3;
      break;
    case 'arm_l': case 'arm_r': case 'hand_l': case 'hand_r': case 'weapon': {
      const side: 'l' | 'r' = zone.endsWith('_l') ? 'l' : 'r';
      kickArm(side, zone.startsWith('hand') || zone === 'weapon' ? 1.3 : 1);
      v[C.TorsoTwist] -= (side === 'r' ? 1 : -1) * fb * A * 0.5;
      v[C.TorsoRoll] -= fr * A * 0.2;
      break;
    }
    case 'leg_l': case 'leg_r': {
      const L = zone === 'leg_l';
      v[L ? C.LegLSwing : C.LegRSwing] -= fb * A * 1.4 + A * 0.3;
      v[L ? C.LegLBend : C.LegRBend] += A * 1.2;
      v[C.HipsY] -= A * 0.05;
      v[C.TorsoPitch] += A * 0.45;
      v[C.TorsoRoll] += (L ? 1 : -1) * A * 0.25;
      break;
    }
    default: { // torso, buckle
      if (variant === 3 && !killed) { v[C.TorsoPitch] += A * 0.9; v[C.HeadPitch] += A * 0.6; } // doubled over
      else { v[C.TorsoPitch] -= fb * A; v[C.HeadPitch] -= fb * A * 0.6; }
      v[C.TorsoRoll] -= fr * A * 0.6;
      v[C.TorsoTwist] -= localX * fb * A * 3;
      if (variant === 2) { kickArm('l', 0.6); kickArm('r', 0.6); }
      break;
    }
  }
  if (variant === 1) v[C.HeadYaw] += (rng.chance(0.5) ? 1 : -1) * A * 0.4;
  // a visible shove the body springs back from (the capsule's real knockback is tiny)
  r.shove[2] += -fb * clamp(damage / 40, 0.3, 1.6) * 1.6;
  r.shove[3] += -fr * clamp(damage / 40, 0.3, 1.6) * 1.6;
  // hold the wound
  if (!killed && damage >= 8 && zone !== 'hat' && zone !== 'weapon') {
    r.clutchS = rng.range(1.6, 3.0);
    r.clutchZone = zone;
  }
}

// ------------------------------------------------------------------------------------ per frame

const P = restPose();
const ease = (cur: number, target: number, dt: number, up = 0.12, down = 0.3) => {
  const tau = target > cur ? up : down;
  return cur + (target - cur) * (1 - Math.exp(-dt / tau));
};

export interface LiveInputs {
  /** The Animator's pose for this frame. */
  base: Pose;
  /** Animator gait phase and speed (for limp and crawl). */
  phase: number;
  speed: number;
  yaw: number;
  /** Hat stun and trousers waddle seconds left (from the rules effects). */
  hatStunS: number;
  trousersS: number;
}

/** Pose an alive (or downed) figure for this frame: write the rig and root. */
export function poseAlive(f: FigureState, inp: LiveInputs, dt: number, ctx: ReactCtx): void {
  const r = f.react, d = f.dmg, w = r.w;
  r.flash = Math.max(0, r.flash - dt * 9);
  if (r.freezeS > 0) {
    r.freezeS -= dt;
    f.rig.applyPose(r.frozen);
    applyRoot(f, inp.yaw, r, dt, true);
    return;
  }
  copyPose(P, inp.base);
  const t = ctx.time;
  // ---- layer weights
  const downedNow = d.status === 'downed' || d.crawlOnly;
  w.downed = ease(w.downed, downedNow ? 1 : 0, dt, 0.08, 0.5);
  r.downS = downedNow ? r.downS + dt : 0;
  w.kneel = ease(w.kneel, d.kneelS > 0 && !downedNow ? 1 : 0, dt, 0.15, 0.4);
  w.knock = ease(w.knock, d.knockdownS > 0 ? 1 : 0, dt, 0.18, 0.6);
  w.surrender = ease(w.surrender, (d.surrendered || f.pose.handsUp > 0) && !downedNow ? Math.max(f.pose.handsUp, d.surrendered ? 1 : 0) : 0, dt, 0.25, 0.4);
  w.hatStun = ease(w.hatStun, inp.hatStunS > 0 ? 1 : 0, dt, 0.1, 0.35);
  w.trousers = ease(w.trousers, inp.trousersS > 0 ? 1 : 0, dt, 0.1, 0.5);
  w.aim = ease(w.aim, f.pose.aim, dt, 0.06, 0.15);
  w.cower = ease(w.cower, f.pose.cower, dt, 0.15, 0.4);
  r.clutchS = Math.max(0, r.clutchS - dt);
  w.clutch = ease(w.clutch, r.clutchS > 0 ? 1 : 0, dt, 0.12, 0.45);

  // ---- aim: weapon arm up toward the pitch, support hand for long guns
  if (w.aim > 0.001) {
    const k = w.aim, pitch = f.pose.aimPitch;
    P.armR.swing = lerp(P.armR.swing, 1.5 - pitch, k); P.armR.bend = lerp(P.armR.bend, 0.12, k); P.armR.spread = lerp(P.armR.spread, -0.1, k);
    if (f.holding === 'long' || f.weaponLength > 0.6) {
      P.armL.swing = lerp(P.armL.swing, 1.4 - pitch, k); P.armL.bend = lerp(P.armL.bend, 0.95, k); P.armL.spread = lerp(P.armL.spread, -0.6, k);
    }
    P.headPitch = lerp(P.headPitch, pitch * 0.8, k);
  }
  // ---- clutch the wound
  if (w.clutch > 0.001 && r.clutchZone) clutch(P, f, r.clutchZone, w.clutch * (1 - 0.6 * w.aim), t);
  // ---- arm wing: the struck arm hangs
  if (d.armWingS > 0) {
    const arm = r.armWingSide === 'l' ? P.armL : P.armR, k = Math.min(1, d.armWingS) * 0.7;
    arm.swing = lerp(arm.swing, 0.1 + Math.sin(t * 2.3) * 0.08, k); arm.bend = lerp(arm.bend, 0.08, k); arm.spread = lerp(arm.spread, 0.06, k);
  }
  // ---- limp: the hurt leg stays stiff and the body dips onto it
  if (d.limpS > 0 && !downedNow) {
    const L = r.limpSide === 'l', leg = L ? P.legL : P.legR;
    const k = Math.min(1, d.limpS / 0.5) * smoothstep(0.1, 1.0, inp.speed);
    const planted = Math.max(0, -leg.swing) / 0.5;
    leg.bend *= 1 - 0.75 * k;
    P.hipsY -= 0.07 * k * clamp(planted, 0, 1);
    P.torsoRoll += (L ? 1 : -1) * 0.16 * k * clamp(planted, 0, 1);
    P.torsoPitch += 0.08 * k;
    const hand = L ? P.armL : P.armR;
    hand.swing = lerp(hand.swing, 0.3, 0.6 * k); hand.bend = lerp(hand.bend, 0.35, 0.6 * k);
  }
  // ---- "My hat!": hands to the bare head, eyes on the hat
  if (w.hatStun > 0.001) {
    const k = w.hatStun;
    for (const arm of [P.armL, P.armR]) { arm.swing = lerp(arm.swing, 2.7, k); arm.bend = lerp(arm.bend, 1.9, k); arm.spread = lerp(arm.spread, 0.2, k); }
    let look = 0;
    if (r.hatLook) {
      const fx = -Math.sin(inp.yaw), fz = -Math.cos(inp.yaw);
      const p = f.rig.root.position;
      const hx = r.hatLook.x - ctx.origin.x - p.x, hz = r.hatLook.z - ctx.origin.z - p.z;
      look = Math.atan2(fx * hz - fz * hx, fx * hx + fz * hz);
    }
    P.headYaw = lerp(P.headYaw, clamp(-look, -1.1, 1.1), k);
    P.torsoTwist = lerp(P.torsoTwist, clamp(-look * 0.35, -0.5, 0.5), k);
    P.headPitch = lerp(P.headPitch, 0.35, k);
  }
  // ---- trousers round the ankles: bent double, hands at the knees, knees together
  if (w.trousers > 0.001) {
    const k = w.trousers;
    P.torsoPitch = lerp(P.torsoPitch, 0.8, k); P.headPitch = lerp(P.headPitch, -0.5, k); P.hipsY = lerp(P.hipsY, P.hipsY - 0.12, k);
    for (const arm of [P.armL, P.armR]) { arm.swing = lerp(arm.swing, 0.95, k); arm.bend = lerp(arm.bend, 0.15, k); arm.spread = lerp(arm.spread, -0.2, k); }
    for (const leg of [P.legL, P.legR]) { leg.spread = lerp(leg.spread, -0.05, k); leg.bend += 0.35 * k; leg.swing *= 1 - 0.6 * k; }
    P.torsoRoll += Math.sin(inp.phase * Math.PI * 2) * 0.18 * k;
  }
  // ---- kneel on one knee (second leg wound)
  if (w.kneel > 0.001) kneel(P, w.kneel);
  // ---- knocked flat on the backside, seeing stars (nonlethal knockdown)
  if (w.knock > 0.001) {
    const k = w.knock;
    P.hipsY = lerp(P.hipsY, -0.72, k); P.torsoPitch = lerp(P.torsoPitch, -0.35, k);
    for (const leg of [P.legL, P.legR]) { leg.swing = lerp(leg.swing, 1.45, k); leg.bend = lerp(leg.bend, 0.15, k); leg.foot = lerp(leg.foot, 0.3, k); leg.spread = lerp(leg.spread, 0.18, k); }
    for (const arm of [P.armL, P.armR]) { arm.swing = lerp(arm.swing, -0.55, k); arm.spread = lerp(arm.spread, 0.35, k); arm.bend = lerp(arm.bend, 0.1, k); }
    P.headYaw = lerp(P.headYaw, Math.sin(t * 3.1) * 0.4, k); P.headPitch = lerp(P.headPitch, 0.15 * Math.sin(t * 2.2), k);
  }
  // ---- surrender / hands up
  if (w.surrender > 0.001) {
    const k = w.surrender;
    for (const arm of [P.armL, P.armR]) { arm.swing = lerp(arm.swing, 2.85, k); arm.bend = lerp(arm.bend, 0.55, k); arm.spread = lerp(arm.spread, 0.45, k); }
  }
  // ---- cower
  if (w.cower > 0.001) {
    const k = w.cower;
    P.hipsY = lerp(P.hipsY, -0.38, k); P.torsoPitch = lerp(P.torsoPitch, 0.6, k); P.headPitch = lerp(P.headPitch, 0.5, k);
    for (const leg of [P.legL, P.legR]) { leg.swing = lerp(leg.swing, 1.0, k); leg.bend = lerp(leg.bend, 1.8, k); leg.foot = lerp(leg.foot, 0.6, k); }
    for (const arm of [P.armL, P.armR]) { arm.swing = lerp(arm.swing, 2.5, k); arm.bend = lerp(arm.bend, 2.1, k); arm.spread = lerp(arm.spread, 0.1, k); }
  }
  // ---- downed: drop to the knees, fall flat, crawl with one arm reaching
  if (w.downed > 0.001) downed(P, f, w.downed, r.downS, inp, t);

  // ---- additive kick springs
  stepSprings(r.sv, r.sx, dt);
  const x = r.sx;
  P.torsoPitch += x[C.TorsoPitch]; P.torsoRoll += x[C.TorsoRoll]; P.torsoTwist += x[C.TorsoTwist];
  P.headPitch += x[C.HeadPitch]; P.headYaw += x[C.HeadYaw];
  P.armL.swing += x[C.ArmLSwing]; P.armL.spread += x[C.ArmLSpread]; P.armR.swing += x[C.ArmRSwing]; P.armR.spread += x[C.ArmRSpread];
  P.legL.swing += x[C.LegLSwing]; P.legR.swing += x[C.LegRSwing]; P.hipsY += x[C.HipsY];
  P.legL.bend = Math.max(0, P.legL.bend + x[C.LegLBend]); P.legR.bend = Math.max(0, P.legR.bend + x[C.LegRBend]);
  P.armL.bend = Math.max(0, P.armL.bend + x[C.ElbowL]); P.armR.bend = Math.max(0, P.armR.bend + x[C.ElbowR]);
  f.rig.applyPose(P);
  copyPose(r.frozen, P);
  applyRoot(f, inp.yaw, r, dt, false);
}

function clutch(P: Pose, f: FigureState, zone: HitZone, k: number, t: number): void {
  const rightBusy = f.holding !== null || f.dmg.holdsWeapon && f.weaponLength > 0;
  const set = (arm: Pose['armL'], swing: number, bend: number, spread: number) => {
    arm.swing = lerp(arm.swing, swing, k); arm.bend = lerp(arm.bend, bend, k); arm.spread = lerp(arm.spread, spread, k);
  };
  switch (zone) {
    case 'torso': case 'buckle': {
      set(rightBusy ? P.armL : P.armR, 0.55, 1.75, -0.5);
      P.torsoPitch += 0.2 * k; P.headPitch += 0.2 * k;
      break;
    }
    case 'arm_l': case 'arm_r': {
      const L = zone === 'arm_l';
      set(L ? P.armL : P.armR, 0.08, 0.05, 0.04);
      set(L ? P.armR : P.armL, 0.65, 1.55, -0.85);
      P.torsoRoll += (L ? -1 : 1) * 0.1 * k;
      break;
    }
    case 'hand_l': case 'hand_r': {
      const L = zone === 'hand_l';
      set(L ? P.armL : P.armR, 0.75 + Math.sin(t * 24) * 0.15, 1.25, -0.2);
      set(L ? P.armR : P.armL, 0.8, 1.4, -0.65);
      break;
    }
    case 'leg_l': case 'leg_r': {
      const L = zone === 'leg_l';
      set(L ? P.armL : P.armR, 0.35, 0.45, -0.05);
      P.torsoPitch += 0.35 * k;
      break;
    }
    case 'head': {
      set(P.armL, 2.3, 1.95, 0.05); set(P.armR, 2.3, 1.95, 0.05);
      P.headPitch += 0.3 * k;
      break;
    }
    default: break;
  }
}

function kneel(P: Pose, k: number): void {
  P.hipsY = lerp(P.hipsY, -0.42, k); P.torsoPitch = lerp(P.torsoPitch, 0.18, k);
  P.legL.swing = lerp(P.legL.swing, 1.35, k); P.legL.bend = lerp(P.legL.bend, 1.45, k); P.legL.foot = lerp(P.legL.foot, 0.1, k);
  P.legR.swing = lerp(P.legR.swing, -0.1, k); P.legR.bend = lerp(P.legR.bend, 1.6, k); P.legR.foot = lerp(P.legR.foot, 0.9, k);
  P.armL.swing = lerp(P.armL.swing, 0.6, k); P.armL.bend = lerp(P.armL.bend, 0.7, k);
}

function downed(P: Pose, f: FigureState, k: number, downS: number, inp: LiveInputs, t: number): void {
  // first onto the knees, then forward onto the belly
  const k1 = smoothstep(0, 0.3, downS > 0 ? downS : 1) * k;
  const k2 = smoothstep(0.22, 0.7, downS > 0 ? downS : 1) * k;
  kneel(P, k1 * (1 - k2));
  const crawl = smoothstep(0.05, 0.4, inp.speed);
  const cp = Math.sin(inp.phase * Math.PI * 2 * 1.6);
  P.hipsY = lerp(P.hipsY, 0, k2);
  P.torsoPitch = lerp(P.torsoPitch, 0, k2); P.torsoRoll = lerp(P.torsoRoll, 0.1 * cp * crawl, k2);
  P.headPitch = lerp(P.headPitch, -0.95, k2);
  const reach = 2.75;
  P.armL.swing = lerp(P.armL.swing, reach + 0.45 * cp * crawl, k2); P.armL.bend = lerp(P.armL.bend, 0.35 + 0.4 * Math.max(0, -cp) * crawl, k2); P.armL.spread = lerp(P.armL.spread, 0.3, k2);
  // one arm raised, pleading, when not crawling
  const raise = (1 - crawl) * (0.5 + 0.5 * Math.sin(t * 1.7 + f.id));
  P.armR.swing = lerp(P.armR.swing, reach - 0.45 * cp * crawl - 0.9 * raise, k2); P.armR.bend = lerp(P.armR.bend, 0.35 + 0.4 * Math.max(0, cp) * crawl, k2); P.armR.spread = lerp(P.armR.spread, 0.3 + 0.5 * raise, k2);
  P.legL.swing = lerp(P.legL.swing, 0.05, k2); P.legR.swing = lerp(P.legR.swing, 0.05, k2);
  P.legL.bend = lerp(P.legL.bend, 0.15 + 0.6 * Math.max(0, cp) * crawl, k2); P.legR.bend = lerp(P.legR.bend, 0.15 + 0.6 * Math.max(0, -cp) * crawl, k2);
  P.legL.spread = lerp(P.legL.spread, 0.12, k2); P.legR.spread = lerp(P.legR.spread, 0.12, k2);
  f.react.sx[16] = k2; // stash the prone weight for applyRoot (spare channel slot)
}

function stepSprings(v: Float32Array, x: Float32Array, dt: number): void {
  const K = SPRING_W * SPRING_W, D = 2 * SPRING_ZETA * SPRING_W;
  let left = Math.min(dt, 0.1);
  while (left > 1e-6) {
    const h = Math.min(left, 1 / 120);
    for (let i = 0; i < 16; i++) {
      v[i] += (-K * x[i] - D * v[i]) * h;
      x[i] += v[i] * h;
    }
    left -= h;
  }
}

const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);

/** Root: prone pitch, the springy shove. AvatarSystem placed the root before us. */
function applyRoot(f: FigureState, yaw: number, r: FigureState['react'], dt: number, frozen: boolean): void {
  const root = f.rig.root;
  const prone = r.sx[16] ?? 0;
  if (!frozen) {
    // shove spring (visual only)
    const K = 140, D = 16;
    for (let i = 0; i < 2; i++) {
      r.shove[2 + i] += (-K * r.shove[i] - D * r.shove[2 + i]) * dt;
      r.shove[i] += r.shove[2 + i] * dt;
      r.shove[i] = clamp(r.shove[i], -0.35, 0.35);
    }
  }
  const s = Math.sin(yaw), c = Math.cos(yaw);
  // local back (s, c), right (c, -s)
  root.position.x += s * r.shove[0] + c * r.shove[1];
  root.position.z += c * r.shove[0] - s * r.shove[1];
  if (prone > 0.001) {
    qa.setFromAxisAngle(Y, root.rotation.y);
    qb.setFromAxisAngle(X, -1.42 * prone);
    root.quaternion.copy(qa).multiply(qb);
    root.position.y += 0.15 * prone;
  }
  if (r.w.downed < 0.001) r.sx[16] = 0;
}

// ------------------------------------------------------------------------------------ death

/** Begin the toy topple. `dir` is the killing push (world, unit); `yaw` the facing at death. */
export function startDeath(f: FigureState, dir: THREE.Vector3, yaw: number, feet: THREE.Vector3, damage: number, headshot: boolean, ctx: ReactCtx, base: Pose): DeathAnim {
  let variant = rng.int(0, 3);
  if (variant === lastDeathVariant) variant = (variant + 1 + rng.int(0, 2)) % 4;
  lastDeathVariant = variant;
  const fall = new THREE.Vector3(dir.x, 0, dir.z);
  if (fall.lengthSq() < 1e-6) fall.set(-Math.sin(yaw + Math.PI), 0, -Math.cos(yaw + Math.PI));
  fall.normalize();
  if (variant === 1) fall.set(-Math.sin(yaw), 0, -Math.cos(yaw)); // crumple falls forward onto the face
  // tip a little off the line so no two bodies lie parallel
  fall.applyAxisAngle(Y, rng.range(-0.35, 0.35)).normalize();
  const axis = new THREE.Vector3().crossVectors(Y, fall).normalize();
  // where the head lands decides the final angle (slopes)
  const L = 1.5;
  const dh = ctx.terrainHeight(feet.x + fall.x * L, feet.z + fall.z * L) - feet.y;
  const thetaLand = clamp(Math.PI / 2 - Math.atan2(dh, L), 1.15, 2.0);
  const d: DeathAnim = {
    variant, t: 0, theta: 0.04, omega: clamp(0.7 + damage / 70 + (headshot ? 0.8 : 0), 0.7, 2.6) * rng.range(0.85, 1.2), thetaLand,
    dir: fall, axis, yaw0: yaw, twist: 0, twistTarget: variant === 2 ? rng.pick([-1, 1]) * rng.range(1.1, 2.2) : rng.range(-0.25, 0.25),
    pivot: feet.clone(), slide: 0, slideTarget: variant === 3 ? rng.range(0.35, 0.6) : 0, bounces: 0, settled: false, settledS: 0,
    base: copyPose(restPose(), base), arms: rng.next(), headKick: 0, headKickV: 0,
  };
  f.react.death = d;
  return d;
}

const DP = restPose();
const qy = new THREE.Quaternion(), qt = new THREE.Quaternion();

/** Advance the topple and pose the body. Returns true while still moving. */
export function poseDead(f: FigureState, dt: number, ctx: ReactCtx, force = false): boolean {
  const d = f.react.death;
  if (!d) return false;
  if (d.settled && !force) return false;
  const r = f.react;
  r.flash = Math.max(0, r.flash - dt * 6);
  if (r.freezeS > 0) { r.freezeS -= dt; return true; }
  if (!d.settled) d.t += dt;
  const pre = d.variant === 1 ? 0.28 : d.variant === 3 ? 0.32 : 0;
  const preK = pre > 0 ? smoothstep(0, pre, d.t) : 1;
  if (d.t >= pre && !d.settled) {
    // a rod tipping about its foot: omega' = k sin(theta), a touch floatier than real for readability
    let left = dt;
    while (left > 1e-6) {
      const h = Math.min(left, 1 / 240);
      d.omega += 7.2 * Math.sin(d.theta) * h;
      d.theta += d.omega * h;
      if (d.theta >= d.thetaLand && d.omega > 0) {
        d.theta = d.thetaLand;
        const hit = d.omega;
        if (d.bounces < 2 && hit > 0.9) {
          d.omega = -hit * (d.bounces === 0 ? 0.24 : 0.12);
          d.headKickV += hit * 2.2;
          if (d.bounces === 0) {
            const at = new THREE.Vector3(d.pivot.x + d.dir.x * 0.9, d.pivot.y, d.pivot.z + d.dir.z * 0.9);
            ctx.onLand(f, at, clamp(hit / 3, 0.3, 1));
          }
          d.bounces++;
        } else {
          d.omega = 0;
          d.settled = true;
          if (d.bounces === 0) ctx.onLand(f, new THREE.Vector3(d.pivot.x + d.dir.x * 0.9, d.pivot.y, d.pivot.z + d.dir.z * 0.9), 0.4);
        }
      }
      left -= h;
    }
  }
  const fallK = clamp(d.theta / d.thetaLand, 0, 1);
  d.twist = lerp(0, d.twistTarget, smoothstep(0, 0.8, fallK));
  d.slide = d.slideTarget * smoothstep(0, pre || 1, d.t);
  // head nod spring
  d.headKickV += (-170 * d.headKick - 14 * d.headKickV) * dt;
  d.headKick += d.headKickV * dt;
  // ---- pose
  copyPose(DP, d.base);
  const stiff = d.arms;
  DP.hipsY = 0; DP.hipsTwist = 0; DP.torsoTwist = 0;
  DP.torsoPitch = d.variant === 1 ? lerp(0.3, 0.05, fallK) * preK : 0.05 * Math.sin(fallK * Math.PI);
  DP.torsoRoll = 0;
  DP.headPitch = clamp(d.headKick, -0.6, 0.6) + (d.variant === 1 ? 0.2 : -0.15) * fallK;
  DP.headYaw = (stiff - 0.5) * 0.6 * fallK;
  // arms: toy soldier (stiff at the sides), flung up, or one up one down
  const flung = stiff < 0.35 ? 0.2 : stiff < 0.7 ? 1 : 0.6;
  DP.armL.swing = lerp(0.05, (stiff < 0.7 ? 1.9 : 0.3) * flung, fallK); DP.armL.spread = lerp(0.12, 0.6 * flung + 0.1, fallK); DP.armL.bend = lerp(0.2, 0.3, fallK);
  DP.armR.swing = lerp(0.05, (stiff < 0.7 ? 1.7 : 2.4) * flung, fallK); DP.armR.spread = lerp(0.12, 0.5 * flung + 0.1, fallK); DP.armR.bend = lerp(0.2, 0.45, fallK);
  for (const [leg, sgn] of [[DP.legL, 1], [DP.legR, -1]] as const) {
    leg.spread = lerp(0.03, 0.14 + 0.05 * sgn * (stiff - 0.5), fallK);
    leg.foot = 0;
    if (d.variant === 1) { leg.swing = lerp(0.5 * preK, 0.1, fallK); leg.bend = lerp(1.1 * preK, 0.25, fallK); }
    else if (d.variant === 3) { const step = Math.sin(d.t * 14) * (1 - preK) * 0.5 + 0.0; leg.swing = sgn * step * (1 - fallK); leg.bend = lerp(0.2, 0.05, fallK); }
    else { leg.swing = lerp(0, 0.06 * sgn, fallK); leg.bend = lerp(leg.bend, 0.05, Math.min(1, d.t * 6)); }
  }
  if (d.variant === 1) DP.hipsY = lerp(-0.3 * preK, 0, fallK);
  f.rig.applyPose(DP);
  // ---- root: rotate about the feet along the fall, twist, slide
  const root = f.rig.root;
  qy.setFromAxisAngle(Y, d.yaw0 + d.twist);
  qt.setFromAxisAngle(d.axis, d.theta);
  root.quaternion.copy(qt).multiply(qy);
  root.position.set(
    d.pivot.x - ctx.origin.x + d.dir.x * d.slide,
    d.pivot.y + 0.15 * Math.sin(Math.min(d.theta, Math.PI / 2)) + (d.variant === 1 ? -0.0 : 0),
    d.pivot.z - ctx.origin.z + d.dir.z * d.slide,
  );
  if (d.settled && !d.settledS) d.settledS = ctx.time;
  return !d.settled;
}

/** Re-place a settled body after the floating origin moved. */
export function placeSettled(f: FigureState, origin: { x: number; z: number }): void {
  const d = f.react.death;
  if (!d) return;
  const root = f.rig.root;
  root.position.x = d.pivot.x - origin.x + d.dir.x * d.slide;
  root.position.z = d.pivot.z - origin.z + d.dir.z * d.slide;
}
