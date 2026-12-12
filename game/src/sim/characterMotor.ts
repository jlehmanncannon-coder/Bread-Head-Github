/**
 * Character locomotion logic (pure). Turns intent into a desired displacement per fixed step;
 * the physics adapter (physics/characterController.ts + game/player.ts) resolves collisions and reports back.
 *
 * Spec: design/systems.md 2.3 (numbers mirrored in data/systems/player.json; the movement feature
 * rebuilds MotorParams from that file at install, DEFAULT_MOTOR below is the same table in code).
 *
 * THE INPUT-FIRST RULE: every press changes velocity on the same fixed step. Animation reads the motor's
 * state and catches up; it never drives it. Weight lives in lean, camera and sound, never in input delay.
 *
 * Modes (MotorState.mode):
 *   ground   walk / jog / run / sprint / crouch / aim-walk / wade, slopes, steep-slope sliding
 *   air      jump (variable height), coyote time, jump buffer, 50% air control, two gravities
 *   slide    crouch-slide from a sprint (8.5 -> 3.5 m/s over 0.6 s; keeps going down slopes > 20 deg)
 *   roll     dive roll (3 m in 0.55 s)
 *   traverse scripted path (vault, hop-up, climb, shelter snap); the adapter moves the body without collision
 *   climb    ladder / climbable surface (2 m/s up and down, 6 m/s slide down)
 *   swim     floating at the surface (1.8 / 2.8 m/s), dive under with crouch
 *   shelter  ducked behind low or high cover: slide along it, peek, leave on any move away
 *   stagger  pushed by an impulse; no own input until it ends
 *   down     knocked flat (tumble) or downed by the characters feature; then a get-up
 *
 * Everything other figures need is in MotorInput; NPC controllers write it exactly as the player's input does.
 */
import { approach, clamp, lerp, lerpAngle, wrapAngle, type Vec3 } from './math';

export type SpeedTierId = 'walk' | 'jog' | 'run' | 'sprint' | 'crouch' | 'aim_walk' | 'wade' | 'deep_wade' | 'swim' | 'fast_swim';

/** One row of systems.md 2.3.1: top speed, seconds 0 -> top, seconds top -> 0, turn rate (deg/s, -1 = camera-locked). */
export interface SpeedTier { speed: number; accelS: number; stopS: number; turnDps: number }

export interface MotorParams {
  // ---- original fields (kept; still used) ----
  walkSpeed: number; runSpeed: number; sprintSpeed: number; crouchSpeed: number;
  /** Legacy single accelerations (m/s^2). The tier table below now decides; these remain for callers that read them. */
  groundAccel: number; groundDecel: number;
  /** Air acceleration, m/s^2 (= airControl x the run tier's acceleration). */
  airAccel: number;
  /** Takeoff speed, m/s: sqrt(2 x gravity x maxJumpHeight). */
  jumpSpeed: number;
  /** Rise gravity, m/s^2 (systems.md 2.3.3: 25). */
  gravity: number;
  /** Terminal fall speed, m/s. */
  maxFallSpeed: number;
  /** Visual body turn catch-up, rad/s (the body leans and follows the velocity; the velocity never waits for it). */
  turnRate: number;
  coyoteTime: number; jumpBuffer: number;
  standHeight: number; crouchHeight: number;
  // ---- spec additions ----
  jogSpeed: number; aimSpeed: number;
  tiers: Record<SpeedTierId, SpeedTier>;
  /** Fall gravity, m/s^2 (32): falls read as weight, not float. */
  fallGravity: number;
  /** Releasing jump before the apex cuts the jump to at least this height, m. */
  minJumpHeight: number;
  /** Air control as a fraction of ground acceleration. */
  airControl: number;
  /** Analogue stick: below walkStick walks, below runStick jogs, above runs. */
  walkStick: number; runStick: number;
  /** Reversal pivot: a flip of at least pivotAngleDeg at >= pivotMinSpeed keeps pivotKeep of the speed, pivotTime long. */
  pivotAngleDeg: number; pivotTime: number; pivotKeep: number; pivotMinSpeed: number;
  /** Slopes: full speed to slopeFullDeg, scaled to slopeScaledMin by slopeScaledDeg, walk only to slopeWalkDeg, slide above. */
  slopeFullDeg: number; slopeScaledDeg: number; slopeScaledMin: number; slopeWalkDeg: number; steepSlideSpeed: number;
  /** Crouch-slide from a sprint. */
  slideStartSpeed: number; slideEndSpeed: number; slideTime: number; slideCommit: number; slideHeight: number;
  slideMinSpeed: number; slideSlopeDeg: number;
  /** Dive roll. */
  rollDistance: number; rollTime: number; rollCommit: number;
  /** Press buffered during a commit window, s. */
  cancelBuffer: number;
  /** Water depth bands (m) and the float height (feet below the surface while swimming). */
  shallowWaterMult: number; wadeDepth: number; deepWadeDepth: number; swimDepth: number;
  swimFloat: number; diveDepth: number;
  /** Landings. */
  softLandMax: number; hardLandMax: number; softLandTime: number; hardLandCommit: number; hardLandTime: number;
  landRollCommit: number; landRollTime: number; rollWindow: number; rollBonus: number;
  /** Fall damage curve: [height m, fraction of max health], piecewise linear (systems.md 2.6). */
  fallPoints: [number, number][];
  tumbleFromHeight: number; waterSafeHeight: number; waterSafeDepth: number;
  tumbleTime: number; getUpTime: number; getUpCommit: number;
  /** Impulses: body mass (kg); velocity change that staggers, and that knocks flat. */
  mass: number; staggerMinDv: number; knockdownDv: number;
  /** Shelter (physical cover). */
  shelterSpeed: number; shelterPeekOffset: number; shelterLeaveDot: number; shelterEnterSpeed: number;
  /** Mantle family (systems.md 2.3.4): durations and commit windows. */
  vaultTime: number; vaultCommit: number; vaultKeep: number; hopTime: number; climbTime: number; climbCommit: number;
  ladderSpeed: number; ladderSlideSpeed: number;
}

const T = (speed: number, accelS: number, stopS: number, turnDps: number): SpeedTier => ({ speed, accelS, stopS, turnDps });

/** systems.md 2.3 as code. The movement feature overwrites this per entity from data/systems/player.json. */
export const DEFAULT_MOTOR: MotorParams = {
  walkSpeed: 1.5, runSpeed: 5, sprintSpeed: 7, crouchSpeed: 2.2,
  groundAccel: 5 / 0.15, groundDecel: 5 / 0.12, airAccel: 0.5 * (5 / 0.15),
  jumpSpeed: Math.sqrt(2 * 25 * 1.25), gravity: 25, maxFallSpeed: 45,
  turnRate: 20, coyoteTime: 0.12, jumpBuffer: 0.15,
  standHeight: 1.8, crouchHeight: 1.1,
  jogSpeed: 3.5, aimSpeed: 2.8,
  tiers: {
    walk: T(1.5, 0.1, 0.08, 720), jog: T(3.5, 0.12, 0.1, 720), run: T(5, 0.15, 0.12, 540), sprint: T(7, 0.25, 0.22, 360),
    crouch: T(2.2, 0.1, 0.08, 540), aim_walk: T(2.8, 0.1, 0.1, -1), wade: T(3.3, 0.2, 0.15, 540), deep_wade: T(2, 0.2, 0.15, 540),
    swim: T(1.8, 0.4, 0.5, 270), fast_swim: T(2.8, 0.4, 0.5, 270),
  },
  fallGravity: 32, minJumpHeight: 0.6, airControl: 0.5,
  walkStick: 0.4, runStick: 0.9,
  pivotAngleDeg: 150, pivotTime: 0.12, pivotKeep: 0.6, pivotMinSpeed: 4.2,
  slopeFullDeg: 30, slopeScaledDeg: 45, slopeScaledMin: 0.6, slopeWalkDeg: 55, steepSlideSpeed: 6,
  slideStartSpeed: 8.5, slideEndSpeed: 3.5, slideTime: 0.6, slideCommit: 0.1, slideHeight: 0.8, slideMinSpeed: 5.6, slideSlopeDeg: 20,
  rollDistance: 3, rollTime: 0.55, rollCommit: 0.15,
  cancelBuffer: 0.2,
  shallowWaterMult: 0.9, wadeDepth: 0.6, deepWadeDepth: 1.2, swimDepth: 1.6, swimFloat: 1.05, diveDepth: 2.6,
  softLandMax: 2, hardLandMax: 4, softLandTime: 0.1, hardLandCommit: 0.1, hardLandTime: 0.25,
  landRollCommit: 0.15, landRollTime: 0.45, rollWindow: 0.2, rollBonus: 2,
  fallPoints: [[4, 0], [6, 0.13], [8, 0.35], [10, 0.65], [12, 1]],
  tumbleFromHeight: 6, waterSafeHeight: 25, waterSafeDepth: 2,
  tumbleTime: 1.0, getUpTime: 0.6, getUpCommit: 0.35,
  mass: 80, staggerMinDv: 1.5, knockdownDv: 6,
  shelterSpeed: 2.2, shelterPeekOffset: 0.6, shelterLeaveDot: 0.5, shelterEnterSpeed: 7,
  vaultTime: 0.35, vaultCommit: 0.2, vaultKeep: 0.8, hopTime: 0.3, climbTime: 0.6, climbCommit: 0.3,
  ladderSpeed: 2, ladderSlideSpeed: 6,
};

export interface MotorInput {
  /** Stick/keys: x right, y forward, each -1..1. */
  moveX: number; moveY: number;
  /** Camera yaw the move is relative to. */
  viewYaw: number;
  sprint: boolean; walk: boolean;
  /** Wants to be crouched (the player's toggle state, or an NPC's wish). A rising edge while sprinting slides. */
  crouch: boolean;
  /** True on the step the jump was pressed (from PressLatch). */
  jump: boolean;
  /** Body faces the view direction (first person / aiming) instead of the move direction. */
  faceView: boolean;
  /** Jump button still held (variable jump height). Omitted = held (full jump). */
  jumpHeld?: boolean;
  /** Aiming a weapon: aim-walk speed, sprint cancelled on the same step, strafe acceleration. */
  aim?: boolean;
  /** True on the step dive roll was pressed. */
  roll?: boolean;
  /** True on the step "duck behind" (take cover) was pressed. The movement feature finds the shelter. */
  shelter?: boolean;
  /** False when stamina is empty: sprint drops to run. Omitted = true. */
  canSprint?: boolean;
}

export type MotorMode = 'ground' | 'air' | 'slide' | 'roll' | 'traverse' | 'climb' | 'swim' | 'shelter' | 'stagger' | 'down';

/** What the world looks like around the feet. Written by the physics adapter / movement feature before each step. */
export interface MotorEnv {
  /** Ground normal under the feet (from a short ray), and its distance below the feet (Infinity if none). */
  groundNx: number; groundNy: number; groundNz: number;
  groundDist: number;
  /** Physics metadata of the ground (tag/material) for footsteps. */
  groundTag: string; groundMaterial: string;
  /** Water surface minus the feet height (m); <= 0 when dry. */
  waterAboveFeet: number;
  /** Water surface minus the bottom under the figure (m); 0 when dry. */
  waterDepth: number;
}

export type TraverseKind = 'vault' | 'hop' | 'climb' | 'ladder_top' | 'shelter_in';

export interface Traverse {
  kind: TraverseKind;
  t: number; dur: number; commit: number;
  /** Offsets from the start position, world metres, at normalised times (first key t = 0 at 0,0,0). */
  keys: { t: number; x: number; y: number; z: number }[];
  /** Velocity when it ends. */
  exitVel: Vec3;
  facing: number;
  /** Mode to enter at the end ('ground' when landing on top, 'air' when dropping, 'shelter'). */
  then: 'ground' | 'air' | 'shelter';
  /** May be abandoned (dropping back) before the commit time by pulling away or pressing crouch. */
  canDrop: boolean;
  /** Where the traversal is headed horizontally (unit), for drop-back. */
  dirX: number; dirZ: number;
}

export interface ShelterState {
  kind: 'low' | 'high';
  /** Unit normal of the cover face, pointing out of the cover toward the figure (horizontal). */
  nx: number; nz: number;
  /** Set by the adapter each step: can the figure keep sliding toward -tangent / +tangent? */
  canNeg: boolean; canPos: boolean;
  /** At an end of the cover (-1 / +1), for peeking around high cover; 0 in the middle. */
  edge: -1 | 0 | 1;
  /** 0..1, raised while aiming (peek over low cover, step out from high cover at an edge). */
  peek: number;
  /** Lateral peek offset along the tangent, metres (high cover at an edge). */
  peekOffset: number;
  /** Seconds in shelter. */
  time: number;
  /** Collider handle of the cover, for the adapter. */
  coverHandle: number;
}

export interface LandingInfo {
  height: number; speed: number;
  kind: 'soft' | 'hard' | 'roll' | 'tumble' | 'water';
  /** Fraction of max health (0..1+). */
  damage: number;
}

export type MotorEvent =
  | 'jump' | 'land' | 'pivot' | 'slide' | 'slide_end' | 'roll' | 'vault' | 'hop' | 'climb' | 'drop_back'
  | 'ladder_on' | 'ladder_off' | 'swim_in' | 'swim_out' | 'shelter_in' | 'shelter_out' | 'stagger' | 'knockdown' | 'get_up'
  | 'foot_l' | 'foot_r';

export interface MotorState {
  vel: Vec3;
  grounded: boolean;
  crouching: boolean;
  /** Body yaw, radians (see Transform.yaw). */
  facing: number;
  timeSinceGrounded: number;
  jumpBufferLeft: number;
  /** Set by the physics adapter when there is no headroom to stand. */
  standBlocked: boolean;
  /** Seconds in the air (0 when grounded). */
  airTime: number;
  // ---- additions ----
  mode: MotorMode;
  modeTime: number;
  /** Per-entity tuning; the adapter uses DEFAULT_MOTOR when absent. */
  params?: MotorParams;
  env: MotorEnv;
  /** Capsule height this step wants (stand / crouch / slide). The adapter applies it. */
  height: number;
  /** Which tier the motor is driving toward (for stamina, sound and animation). */
  tier: SpeedTierId | 'idle';
  sprinting: boolean;
  aiming: boolean;
  /** Displacement this step should ignore collisions (scripted traversal already checked for clearance). */
  freeMove: boolean;
  /** Latched braking rate while slowing down, m/s^2. */
  brakeRate: number;
  pivotLeft: number;
  /** Visual lean: roll into turns (+ = left), pitch from acceleration (+ = forward). Radians. */
  leanRoll: number; leanPitch: number;
  jumping: boolean; jumpRise: number;
  /** Height relative to takeoff while airborne, and the highest point reached. */
  airY: number; airPeak: number;
  /** Seconds since a roll (or crouch) press while airborne (for the landing roll window). */
  rollPressAge: number;
  rollBufferLeft: number;
  prevCrouch: boolean;
  landKind: LandingInfo['kind'] | null; landLeft: number; landCommitLeft: number;
  /** Set on the step a landing happens; the adapter reads it (fall damage) and clears it. */
  landing: LandingInfo | null;
  traverse: Traverse | null;
  /** Ladder / climbable surface normal (horizontal, out of the surface). */
  climbNx: number; climbNz: number;
  shelter: ShelterState | null;
  rollDirX: number; rollDirZ: number;
  slideDirX: number; slideDirZ: number; slideSpeed: number;
  staggerLeft: number;
  lockLeft: number; lockReason: string;
  /** Knocked flat: tumble seconds left, then get-up seconds left. */
  downLeft: number; getUpLeft: number;
  /** Held down by the characters feature (HP 0 / downed). */
  downed: boolean;
  /** Steep ground: sliding down at up to steepSlideSpeed. */
  steep: boolean;
  slopeDeg: number;
  /** Gait phase 0..1 (two steps per cycle; left foot plants at 0.25, right at 0.75) for animation and footsteps. */
  gaitPhase: number;
  /** Events raised during the last motorStep + motorPostMove pair. */
  events: MotorEvent[];
}

const freshEnv = (): MotorEnv => ({
  groundNx: 0, groundNy: 1, groundNz: 0, groundDist: Infinity, groundTag: 'terrain', groundMaterial: 'dirt', waterAboveFeet: 0, waterDepth: 0,
});

export const newMotorState = (): MotorState => ({
  vel: { x: 0, y: 0, z: 0 }, grounded: false, crouching: false, facing: 0,
  timeSinceGrounded: 0, jumpBufferLeft: 0, standBlocked: false, airTime: 0,
  mode: 'ground', modeTime: 0, env: freshEnv(), height: DEFAULT_MOTOR.standHeight, tier: 'idle', sprinting: false, aiming: false,
  freeMove: false, brakeRate: 0, pivotLeft: 0, leanRoll: 0, leanPitch: 0, jumping: false, jumpRise: 0, airY: 0, airPeak: 0,
  rollPressAge: Infinity, rollBufferLeft: 0, prevCrouch: false, landKind: null, landLeft: 0, landCommitLeft: 0, landing: null,
  traverse: null, climbNx: 0, climbNz: 1, shelter: null, rollDirX: 0, rollDirZ: -1, slideDirX: 0, slideDirZ: -1, slideSpeed: 0,
  staggerLeft: 0, lockLeft: 0, lockReason: '', downLeft: 0, getUpLeft: 0, downed: false, steep: false, slopeDeg: 0,
  gaitPhase: 0, events: [],
});

export const emptyMotorInput = (): MotorInput => ({
  moveX: 0, moveY: 0, viewYaw: 0, sprint: false, walk: false, crouch: false, jump: false, faceView: false,
});

const DEG = Math.PI / 180;

/** Horizontal speed the input asks for, ignoring water, slopes and stamina (the legacy helper). */
export function targetSpeed(input: MotorInput, crouching: boolean, p: MotorParams = DEFAULT_MOTOR): number {
  return baseTarget(input, crouching, p).speed;
}

function baseTarget(input: MotorInput, crouching: boolean, p: MotorParams): { speed: number; tier: SpeedTierId | 'idle' } {
  const mag = Math.min(1, Math.hypot(input.moveX, input.moveY));
  if (mag < 0.01) return { speed: 0, tier: 'idle' };
  // a light touch below the walk band still walks (slowly) instead of creeping at 0.1 m/s
  const soft = Math.min(1, 0.45 + mag / p.walkStick);
  if (crouching) return { speed: p.tiers.crouch.speed * (mag < p.walkStick ? soft : 1), tier: 'crouch' };
  if (input.aim) return { speed: p.tiers.aim_walk.speed * (mag < p.walkStick ? soft : 1), tier: 'aim_walk' };
  if (input.walk) return { speed: p.walkSpeed * Math.min(1, soft), tier: 'walk' };
  if (input.sprint && mag > 0.5 && input.canSprint !== false) return { speed: p.sprintSpeed, tier: 'sprint' };
  if (mag < p.walkStick) return { speed: p.walkSpeed * soft, tier: 'walk' };
  if (mag < p.runStick) return { speed: p.jogSpeed, tier: 'jog' };
  return { speed: p.runSpeed, tier: 'run' };
}

/** Full target: base input speed, then water bands and the uphill slope rule. */
function targetFor(s: MotorState, input: MotorInput, wx: number, wz: number, p: MotorParams): { speed: number; tier: SpeedTierId | 'idle' } {
  const t = baseTarget(input, s.crouching, p);
  if (t.speed <= 0) return t;
  const d = s.env.waterDepth;
  if (d > p.deepWadeDepth) { if (t.speed > p.tiers.deep_wade.speed) { t.speed = p.tiers.deep_wade.speed; t.tier = 'deep_wade'; } }
  else if (d > p.wadeDepth) { if (t.speed > p.tiers.wade.speed) { t.speed = p.tiers.wade.speed; t.tier = 'wade'; } }
  else if (d > 0.15) t.speed *= p.shallowWaterMult;
  // slopes: only uphill costs speed
  const sl = s.slopeDeg;
  if (sl > p.slopeFullDeg && s.grounded) {
    const hl = Math.hypot(s.env.groundNx, s.env.groundNz);
    const ux = hl > 1e-6 ? -s.env.groundNx / hl : 0, uz = hl > 1e-6 ? -s.env.groundNz / hl : 0;
    const up = Math.max(0, wx * ux + wz * uz);
    if (up > 0) {
      if (sl <= p.slopeScaledDeg) {
        const m = lerp(1, p.slopeScaledMin, (sl - p.slopeFullDeg) / (p.slopeScaledDeg - p.slopeFullDeg));
        t.speed *= lerp(1, m, up);
      } else {
        const capped = Math.min(t.speed, p.walkSpeed);
        t.speed = lerp(t.speed, capped, up);
        if (up > 0.5 && t.tier !== 'crouch') t.tier = 'walk';
      }
    }
  }
  return t;
}

function tierForSpeed(sp: number, p: MotorParams): SpeedTier {
  const t = p.tiers;
  if (sp <= t.walk.speed + 0.05) return t.walk;
  if (sp <= t.jog.speed + 0.05) return t.jog;
  if (sp <= t.run.speed + 0.05) return t.run;
  return t.sprint;
}

/** Acceleration (m/s^2) toward a tier's speed from the current speed. Sprint is "0.25 s from run". */
function accelRate(tier: SpeedTierId | 'idle', sp: number, p: MotorParams): number {
  if (tier === 'idle') return p.tiers.run.speed / p.tiers.run.accelS;
  if (tier === 'sprint') {
    if (sp < p.runSpeed - 0.01) return p.tiers.run.speed / p.tiers.run.accelS;
    return (p.sprintSpeed - p.runSpeed) / p.tiers.sprint.accelS;
  }
  const d = p.tiers[tier];
  return d.speed / d.accelS;
}

function brakeRateFor(sp: number, tier: SpeedTierId | 'idle', p: MotorParams): number {
  if (tier === 'swim' || tier === 'fast_swim') return p.tiers.swim.speed / p.tiers.swim.stopS;
  if (tier === 'wade' || tier === 'deep_wade') return p.tiers[tier].speed / p.tiers[tier].stopS;
  if (tier === 'crouch' || tier === 'aim_walk') return Math.max(p.tiers[tier].speed / p.tiers[tier].stopS, tierForSpeed(sp, p).speed / tierForSpeed(sp, p).stopS);
  const td = tierForSpeed(sp, p);
  return td.speed / td.stopS;
}

/** Fall damage as a fraction of max health for a fall of h metres (systems.md 2.6). */
export function fallDamageFraction(h: number, p: MotorParams = DEFAULT_MOTOR, bonus = 0): number {
  const pts = p.fallPoints;
  const x = h - bonus;
  if (x <= pts[0][0]) return 0;
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  }
  return pts[pts.length - 1][1];
}

/** Capsule height the current mode wants. */
export function motorWantedHeight(s: MotorState, p: MotorParams = DEFAULT_MOTOR): number {
  switch (s.mode) {
    case 'slide': return p.slideHeight;
    case 'roll': return p.crouchHeight;
    case 'down': return p.crouchHeight;
    case 'shelter': return s.shelter && s.shelter.kind === 'low' && s.shelter.peek < 0.5 ? p.crouchHeight : p.standHeight;
    case 'traverse': return s.traverse?.kind === 'shelter_in' && s.crouching ? p.crouchHeight : p.standHeight;
    case 'swim': case 'climb': case 'stagger': return p.standHeight;
    default: return s.crouching ? p.crouchHeight : p.standHeight;
  }
}

function setMode(s: MotorState, m: MotorMode): void {
  if (s.mode === m) return;
  s.mode = m;
  s.modeTime = 0;
}

function approachAngle(a: number, b: number, maxStep: number): number {
  const d = wrapAngle(b - a);
  if (Math.abs(d) <= maxStep) return b;
  return a + Math.sign(d) * maxStep;
}

/** Start a scripted traversal (the adapter has checked the path is clear). */
export function beginTraverse(s: MotorState, t: Traverse): void {
  s.traverse = t;
  s.jumping = false;
  s.jumpBufferLeft = 0;
  s.grounded = false;
  setMode(s, 'traverse');
  if (t.kind === 'vault' || t.kind === 'hop' || t.kind === 'climb') s.events.push(t.kind);
}

/** Attach to a ladder / climbable surface whose outward normal is (nx, nz). */
export function beginClimb(s: MotorState, nx: number, nz: number): void {
  const l = Math.hypot(nx, nz) || 1;
  s.climbNx = nx / l; s.climbNz = nz / l;
  s.vel.x = s.vel.y = s.vel.z = 0;
  s.facing = Math.atan2(s.climbNx, s.climbNz); // face into the surface: forward = -normal
  s.jumping = false;
  s.jumpBufferLeft = 0;
  setMode(s, 'climb');
  s.events.push('ladder_on');
}

/** Enter shelter directly (no snap path). */
export function beginShelter(s: MotorState, sh: Omit<ShelterState, 'peek' | 'peekOffset' | 'time' | 'canNeg' | 'canPos' | 'edge'>): void {
  s.shelter = { ...sh, peek: 0, peekOffset: 0, time: 0, canNeg: true, canPos: true, edge: 0 };
  s.vel.x = s.vel.z = 0;
  s.facing = Math.atan2(sh.nx, sh.nz);
  s.crouching = sh.kind === 'low';
  setMode(s, 'shelter');
  s.events.push('shelter_in');
}

/** Leave shelter at once (never costs anything). */
export function endShelter(s: MotorState): void {
  if (s.mode !== 'shelter' && !(s.mode === 'traverse' && s.traverse?.kind === 'shelter_in')) return;
  s.shelter = null;
  s.traverse = null;
  s.crouching = false;
  setMode(s, s.grounded ? 'ground' : 'air');
  s.events.push('shelter_out');
}

/** Push a figure. impulse in N*s (world axes). Returns the velocity change in m/s. */
export function applyImpulse(s: MotorState, impulse: Vec3, p: MotorParams = DEFAULT_MOTOR): number {
  const dvx = impulse.x / p.mass, dvy = impulse.y / p.mass, dvz = impulse.z / p.mass;
  const dv = Math.hypot(dvx, dvy, dvz);
  s.vel.x += dvx; s.vel.z += dvz;
  if (dvy > 0.5) { s.vel.y = Math.max(s.vel.y, 0) + dvy; s.grounded = false; s.jumping = false; }
  if (dv < p.staggerMinDv) return dv;
  // anything scripted or ducking is interrupted by a real shove
  s.traverse = null; s.shelter = null;
  if (dv >= p.knockdownDv) {
    s.downLeft = p.tumbleTime; s.getUpLeft = p.getUpTime;
    setMode(s, 'down');
    s.events.push('knockdown');
  } else {
    s.staggerLeft = Math.max(s.staggerLeft, clamp(0.2 + 0.06 * dv, 0.2, 0.8));
    setMode(s, 'stagger');
    s.events.push('stagger');
  }
  return dv;
}

/** Stop the figure's own movement for a while (stun, scripted moments). Gravity and pushes still apply. */
export function lockMotor(s: MotorState, seconds: number, reason: string): void {
  if (seconds >= s.lockLeft) { s.lockLeft = seconds; s.lockReason = reason; }
}

/** Stride length (one full cycle = two steps) for a horizontal speed; matches the Animator's gait table. */
export function strideLength(speed: number, crouching: boolean): number {
  const sp = [0, 1.5, 5, 7], st = [1.0, 1.45, 2.5, 3.1];
  let v = st[st.length - 1];
  if (speed <= sp[0]) v = st[0];
  else for (let i = 1; i < sp.length; i++) if (speed <= sp[i]) { v = lerp(st[i - 1], st[i], (speed - sp[i - 1]) / (sp[i] - sp[i - 1])); break; }
  return crouching ? v * 0.8 : v;
}

/**
 * Advance the motor by dt and return the desired displacement for this step.
 * Call `motorPostMove` afterwards with the collision result.
 */
export function motorStep(s: MotorState, input: MotorInput, dt: number, p: MotorParams = DEFAULT_MOTOR): Vec3 {
  s.events.length = 0;
  s.freeMove = false;
  s.landing = null;
  s.modeTime += dt;
  s.pivotLeft = Math.max(0, s.pivotLeft - dt);
  s.landLeft = Math.max(0, s.landLeft - dt);
  s.landCommitLeft = Math.max(0, s.landCommitLeft - dt);
  if (s.landLeft <= 0) s.landKind = null;
  s.lockLeft = Math.max(0, s.lockLeft - dt);
  s.rollPressAge += dt;

  // slope from the ground probe
  s.slopeDeg = s.env.groundDist < 0.6 ? Math.acos(clamp(s.env.groundNy, -1, 1)) / DEG : 0;

  // own input is ignored while locked, staggered, knocked down, or inside a hard landing's commit
  const blocked = s.lockLeft > 0 || s.mode === 'stagger' || s.mode === 'down' || s.landCommitLeft > 0;
  const mx = blocked ? 0 : input.moveX, my = blocked ? 0 : input.moveY;
  const sin = Math.sin(input.viewYaw), cos = Math.cos(input.viewYaw);
  // forward = (-sin, -cos), right = (cos, -sin)
  let wx = mx * cos - my * sin;
  let wz = -mx * sin - my * cos;
  const mag = Math.min(1, Math.hypot(mx, my));
  const wl = Math.hypot(wx, wz);
  if (wl > 1e-6) { wx /= wl; wz /= wl; }

  const committing = (s.mode === 'traverse' && s.traverse !== null && s.traverse.t < s.traverse.commit) ||
    (s.mode === 'slide' && s.modeTime < p.slideCommit) || (s.mode === 'roll' && s.modeTime < p.rollCommit) || s.landCommitLeft > 0;
  if (input.jump && !blocked) s.jumpBufferLeft = committing ? Math.max(p.cancelBuffer, p.jumpBuffer) : p.jumpBuffer;
  else s.jumpBufferLeft = Math.max(0, s.jumpBufferLeft - dt);
  if (input.roll && !blocked) s.rollBufferLeft = p.cancelBuffer; else s.rollBufferLeft = Math.max(0, s.rollBufferLeft - dt);
  const crouchEdge = input.crouch && !s.prevCrouch && !blocked;
  s.prevCrouch = input.crouch;
  if (!s.grounded && (input.roll || crouchEdge)) s.rollPressAge = 0;
  s.aiming = !!input.aim && !blocked;

  // knocked down / downed
  if (s.downed && s.mode !== 'down') { s.traverse = null; s.shelter = null; s.downLeft = Infinity; s.getUpLeft = p.getUpTime; setMode(s, 'down'); }
  if (s.mode === 'down') return stepDown(s, input, mag, wx, wz, dt, p);
  if (s.mode === 'stagger') {
    s.staggerLeft -= dt;
    frictionH(s, 9, dt);
    if (s.staggerLeft <= 0) setMode(s, s.grounded ? 'ground' : 'air');
    return vertical(s, input, dt, p, false);
  }
  if (s.mode === 'traverse' && s.traverse) return stepTraverse(s, input, mag, wx, wz, crouchEdge, dt, p);
  if (s.mode === 'climb') return stepClimb(s, input, my, mx, crouchEdge, dt, p);

  // water: float when deep enough
  if (s.mode !== 'swim' && s.env.waterDepth > p.swimDepth && s.env.waterAboveFeet > p.swimFloat - 0.15) {
    s.shelter = null; s.crouching = false; s.jumping = false;
    if (s.vel.y < 0) s.vel.y *= 0.25;
    setMode(s, 'swim');
    s.events.push('swim_in');
  }
  if (s.mode === 'swim') {
    if (s.env.waterDepth < p.swimDepth - 0.2 || s.env.waterAboveFeet < p.swimFloat - 0.6) { setMode(s, s.grounded ? 'ground' : 'air'); s.events.push('swim_out'); }
    else return stepSwim(s, input, mag, wx, wz, crouchEdge, dt, p);
  }

  if (s.mode === 'shelter' && s.shelter) {
    const out = stepShelter(s, input, mag, wx, wz, dt, p);
    if (out) return out;
  }
  if (s.mode === 'roll') return stepRoll(s, input, mag, wx, wz, dt, p);
  if (s.mode === 'slide') {
    const out = stepSlide(s, input, mag, wx, wz, crouchEdge, dt, p);
    if (out) return out;
  }

  // ---- ground and air locomotion
  setMode(s, s.grounded ? 'ground' : 'air');
  s.crouching = input.crouch || (s.crouching && s.standBlocked);
  const sp0 = Math.hypot(s.vel.x, s.vel.z);

  // dive roll (needs ground and stamina is the feature's business)
  if (s.rollBufferLeft > 0 && s.grounded && s.landCommitLeft <= 0) {
    s.rollBufferLeft = 0;
    let dx = wx, dz = wz;
    if (mag < 0.2) { dx = -Math.sin(s.facing); dz = -Math.cos(s.facing); }
    s.rollDirX = dx; s.rollDirZ = dz;
    s.facing = Math.atan2(-dx, -dz);
    setMode(s, 'roll');
    s.events.push('roll');
    return stepRoll(s, input, mag, wx, wz, dt, p);
  }
  // crouch-slide from a sprint
  if (crouchEdge && s.grounded && sp0 >= p.slideMinSpeed && !s.aiming) {
    s.slideDirX = s.vel.x / sp0; s.slideDirZ = s.vel.z / sp0;
    s.slideSpeed = Math.max(p.slideStartSpeed, sp0);
    s.facing = Math.atan2(-s.slideDirX, -s.slideDirZ);
    setMode(s, 'slide');
    s.events.push('slide');
    const out = stepSlide(s, input, mag, wx, wz, false, dt, p);
    if (out) return out;
  }

  const tgt = targetFor(s, input, wx, wz, p);
  s.tier = tgt.tier;
  s.sprinting = tgt.tier === 'sprint';
  const direct = input.faceView || s.aiming;
  const steep = s.grounded && s.slopeDeg > p.slopeWalkDeg;
  s.steep = steep;
  const h0 = Math.atan2(-s.vel.x, -s.vel.z);

  if (steep) {
    // too steep to stand: slide down the fall line, a little lateral control, can jump off
    const hl = Math.hypot(s.env.groundNx, s.env.groundNz) || 1;
    const dx = s.env.groundNx / hl, dz = s.env.groundNz / hl;
    const lat = mag > 0.05 ? (wx * -dz + wz * dx) * 1.5 : 0;
    const tx = dx * p.steepSlideSpeed + -dz * lat, tz = dz * p.steepSlideSpeed + dx * lat;
    approachVec(s, tx, tz, 14 * dt);
  } else if (s.grounded) {
    groundVelocity(s, wx, wz, tgt.speed, tgt.tier, direct, dt, p);
  } else {
    // air: correct, not fly. Keep momentum; steer with airControl x ground acceleration.
    if (mag > 0.05) {
      const want = Math.max(tgt.speed, Math.min(sp0, p.sprintSpeed + 1.5));
      approachVec(s, wx * want, wz * want, p.airAccel * dt);
    }
  }
  const sp1 = Math.hypot(s.vel.x, s.vel.z);

  // facing: the body follows the velocity at a visual rate (never the other way round)
  if (direct) s.facing = input.viewYaw;
  else if (sp1 > 0.3 && (s.grounded || mag > 0.05)) {
    const want = Math.atan2(-s.vel.x, -s.vel.z);
    const rate = s.pivotLeft > 0 ? Math.PI / p.pivotTime : p.turnRate;
    s.facing = approachAngle(s.facing, want, rate * dt);
  } else if (mag > 0.05 && sp1 <= 0.3) {
    s.facing = approachAngle(s.facing, Math.atan2(-wx, -wz), p.turnRate * dt);
  }
  lean(s, h0, sp0, sp1, dt);
  gait(s, sp1, dt);
  return vertical(s, input, dt, p, true);
}

function groundVelocity(s: MotorState, wx: number, wz: number, T: number, tier: SpeedTierId | 'idle', direct: boolean, dt: number, p: MotorParams): void {
  const vx = s.vel.x, vz = s.vel.z;
  const sp = Math.hypot(vx, vz);
  if (T < 0.01) {
    if (s.brakeRate <= 0) s.brakeRate = brakeRateFor(sp, tier, p);
    const n = Math.max(0, sp - s.brakeRate * dt);
    if (sp > 1e-6) { s.vel.x = (vx / sp) * n; s.vel.z = (vz / sp) * n; }
    if (n === 0) s.brakeRate = 0;
    return;
  }
  const acc = accelRate(tier, sp, p);
  if (T < sp - 0.02) { if (s.brakeRate <= 0) s.brakeRate = brakeRateFor(sp, tier, p); } else s.brakeRate = 0;
  const rate = T < sp ? s.brakeRate : acc;
  if (sp < 0.25) {
    const n = approach(sp, T, rate * dt);
    s.vel.x = wx * n; s.vel.z = wz * n;
    return;
  }
  const dirx = vx / sp, dirz = vz / sp;
  const cosA = clamp(dirx * wx + dirz * wz, -1, 1);
  const ang = Math.acos(cosA);
  if (ang >= p.pivotAngleDeg * DEG && sp >= p.pivotMinSpeed && s.pivotLeft <= 0) {
    // reversal at run or sprint: a short pivot keeping 60% of the speed, in the new direction at once
    const n = sp * p.pivotKeep;
    s.vel.x = wx * n; s.vel.z = wz * n;
    s.pivotLeft = p.pivotTime;
    s.brakeRate = 0;
    s.events.push('pivot');
    return;
  }
  if (direct || ang >= p.pivotAngleDeg * DEG) {
    // aiming / first person (camera-locked strafing), or a slow reversal: straight vector approach
    const r = Math.max(acc, brakeRateFor(Math.max(sp, T), tier, p));
    approachVec(s, wx * T, wz * T, r * dt);
    return;
  }
  // exploration: turn the velocity toward the input at the tier's turn rate, change speed along it
  const turnDps = tier === 'idle' ? 720 : p.tiers[tier].turnDps > 0 ? p.tiers[tier].turnDps : 720;
  const h = Math.atan2(dirx, dirz), hw = Math.atan2(wx, wz);
  const nh = approachAngle(h, hw, turnDps * DEG * dt);
  let n = s.pivotLeft > 0 ? sp : approach(sp, T, rate * dt);
  // turning sharply bleeds a little speed (reads as a plant, never as a delay)
  if (ang > 60 * DEG) n = Math.max(Math.min(n, T), n - 2 * dt);
  s.vel.x = Math.sin(nh) * n; s.vel.z = Math.cos(nh) * n;
}

function approachVec(s: MotorState, tx: number, tz: number, maxDv: number): void {
  const dvx = tx - s.vel.x, dvz = tz - s.vel.z;
  const dl = Math.hypot(dvx, dvz);
  if (dl <= maxDv) { s.vel.x = tx; s.vel.z = tz; } else { s.vel.x += (dvx / dl) * maxDv; s.vel.z += (dvz / dl) * maxDv; }
}

function frictionH(s: MotorState, decel: number, dt: number): void {
  const sp = Math.hypot(s.vel.x, s.vel.z);
  if (sp < 1e-6) return;
  const n = Math.max(0, sp - decel * dt);
  s.vel.x *= n / sp; s.vel.z *= n / sp;
}

function lean(s: MotorState, h0: number, sp0: number, sp1: number, dt: number): void {
  const h1 = Math.atan2(-s.vel.x, -s.vel.z);
  const w = sp0 > 0.8 && sp1 > 0.8 && s.pivotLeft <= 0 ? wrapAngle(h1 - h0) / dt : 0;
  const latAcc = w * sp1;
  const roll = clamp((latAcc / 9.81) * 0.55, -0.32, 0.32);
  const along = (sp1 - sp0) / dt;
  const pitch = clamp((along / 9.81) * 0.3, -0.22, 0.3) + (s.sprinting ? 0.05 : 0);
  const k = 1 - Math.exp(-dt / 0.07);
  s.leanRoll += (roll - s.leanRoll) * k;
  s.leanPitch += (pitch - s.leanPitch) * k;
}

function gait(s: MotorState, sp: number, dt: number): void {
  if (!s.grounded || sp < 0.2) return;
  const stride = strideLength(sp, s.crouching);
  const prev = s.gaitPhase;
  s.gaitPhase = (s.gaitPhase + (sp * dt) / stride) % 1;
  const crossed = (a: number) => (prev < a && s.gaitPhase >= a) || (prev > s.gaitPhase && (a > prev || s.gaitPhase >= a));
  if (crossed(0.25)) s.events.push('foot_l');
  if (crossed(0.75)) s.events.push('foot_r');
}

/** Vertical velocity: jump (buffer + coyote), variable height, two gravities. Returns the displacement. */
function vertical(s: MotorState, input: MotorInput, dt: number, p: MotorParams, mayJump: boolean): Vec3 {
  const canJump = mayJump && (s.grounded || s.timeSinceGrounded < p.coyoteTime) && !(s.crouching && s.standBlocked) && s.landCommitLeft <= 0;
  if (s.jumpBufferLeft > 0 && canJump && s.vel.y <= 0.01) {
    s.vel.y = p.jumpSpeed;
    s.grounded = false;
    s.timeSinceGrounded = p.coyoteTime; // consume coyote time
    s.jumpBufferLeft = 0;
    s.jumping = true;
    s.jumpRise = 0;
    s.crouching = false;
    s.steep = false;
    setMode(s, 'air');
    s.events.push('jump');
    // takeoff step: integrate the first step under rise gravity
    const vy1 = s.vel.y - p.gravity * dt;
    const dy = ((s.vel.y + vy1) / 2) * dt;
    s.vel.y = vy1;
    return { x: s.vel.x * dt, y: dy, z: s.vel.z * dt };
  }
  if (s.grounded) {
    s.vel.y = -1; // keep contact so snap-to-ground works on slopes
    return { x: s.vel.x * dt, y: s.vel.y * dt, z: s.vel.z * dt };
  }
  if (s.jumping && s.vel.y > 0 && input.jumpHeld === false) {
    // released before the apex: cut to the minimum height
    const remaining = Math.max(0, p.minJumpHeight - s.jumpRise);
    s.vel.y = Math.min(s.vel.y, Math.sqrt(2 * p.gravity * remaining));
  }
  const g = s.vel.y > 0 ? p.gravity : p.fallGravity;
  const vy1 = Math.max(-p.maxFallSpeed, s.vel.y - g * dt);
  const dy = ((s.vel.y + vy1) / 2) * dt;
  s.vel.y = vy1;
  return { x: s.vel.x * dt, y: dy, z: s.vel.z * dt };
}

function stepDown(s: MotorState, input: MotorInput, mag: number, wx: number, wz: number, dt: number, p: MotorParams): Vec3 {
  frictionH(s, s.grounded ? 10 : 2, dt);
  if (s.downed) {
    s.downLeft = Infinity;
    return vertical(s, input, dt, p, false);
  }
  if (s.downLeft > 0) {
    s.downLeft = s.downLeft === Infinity ? 0 : s.downLeft - dt;
  } else {
    if (s.getUpLeft === p.getUpTime) s.events.push('get_up');
    s.getUpLeft -= dt;
    const elapsed = p.getUpTime - s.getUpLeft;
    // after the get-up commit, a move input cancels the rest
    if (s.getUpLeft <= 0 || (elapsed >= p.getUpCommit && mag > 0.3 && s.lockLeft <= 0)) {
      s.getUpLeft = 0; s.downLeft = 0;
      setMode(s, s.grounded ? 'ground' : 'air');
      if (mag > 0.3) { s.vel.x = wx * 1.5; s.vel.z = wz * 1.5; }
    }
  }
  return vertical(s, input, dt, p, false);
}

function sampleKeys(keys: Traverse['keys'], u: number, out: Vec3): Vec3 {
  if (u <= keys[0].t) { out.x = keys[0].x; out.y = keys[0].y; out.z = keys[0].z; return out; }
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (u <= b.t) {
      const k = (u - a.t) / Math.max(1e-6, b.t - a.t);
      const e = k * k * (3 - 2 * k) * 0.5 + k * 0.5; // half eased: no stop at each key
      out.x = lerp(a.x, b.x, e); out.y = lerp(a.y, b.y, e); out.z = lerp(a.z, b.z, e);
      return out;
    }
  }
  const l = keys[keys.length - 1];
  out.x = l.x; out.y = l.y; out.z = l.z;
  return out;
}

const _a: Vec3 = { x: 0, y: 0, z: 0 }, _b: Vec3 = { x: 0, y: 0, z: 0 };

function stepTraverse(s: MotorState, input: MotorInput, mag: number, wx: number, wz: number, crouchEdge: boolean, dt: number, p: MotorParams): Vec3 {
  const t = s.traverse!;
  // drop back down before the commit: pull away from the ledge, or press crouch
  if (t.canDrop && t.t < t.commit && ((mag > 0.3 && wx * t.dirX + wz * t.dirZ < -0.3) || crouchEdge)) {
    s.traverse = null;
    s.vel.x = -t.dirX * 1.0; s.vel.z = -t.dirZ * 1.0; s.vel.y = 0;
    s.airY = 0; s.airPeak = 0;
    setMode(s, 'air');
    s.events.push('drop_back');
    return vertical(s, input, dt, p, false);
  }
  const u0 = t.t / t.dur;
  t.t = Math.min(t.dur, t.t + dt);
  const u1 = t.t / t.dur;
  sampleKeys(t.keys, u0, _a);
  sampleKeys(t.keys, u1, _b);
  s.facing = approachAngle(s.facing, t.facing, 18 * dt);
  s.freeMove = true;
  s.vel.x = (_b.x - _a.x) / dt; s.vel.z = (_b.z - _a.z) / dt; s.vel.y = (_b.y - _a.y) / dt;
  const d = { x: _b.x - _a.x, y: _b.y - _a.y, z: _b.z - _a.z };
  if (t.t >= t.dur) {
    s.traverse = null;
    s.vel.x = t.exitVel.x; s.vel.y = t.exitVel.y; s.vel.z = t.exitVel.z;
    s.airY = 0; s.airPeak = 0;
    if (t.then === 'shelter' && s.shelter) {
      setMode(s, 'shelter');
      s.events.push('shelter_in');
    } else {
      s.shelter = null;
      setMode(s, t.then === 'ground' ? 'ground' : 'air');
      s.grounded = t.then === 'ground';
      s.timeSinceGrounded = 0;
    }
  }
  return d;
}

function stepClimb(s: MotorState, input: MotorInput, my: number, mx: number, crouchEdge: boolean, dt: number, p: MotorParams): Vec3 {
  const nx = s.climbNx, nz = s.climbNz;
  if (s.jumpBufferLeft > 0) {
    // jump off backwards
    s.jumpBufferLeft = 0;
    s.vel.x = nx * 3; s.vel.z = nz * 3; s.vel.y = 4.5;
    s.jumping = false;
    s.airY = 0; s.airPeak = 0;
    setMode(s, 'air');
    s.events.push('ladder_off');
    return { x: s.vel.x * dt, y: s.vel.y * dt, z: s.vel.z * dt };
  }
  const sliding = input.crouch || crouchEdge;
  let vy = sliding ? -p.ladderSlideSpeed : my * p.ladderSpeed;
  if (Math.abs(my) < 0.2 && !sliding) vy = 0;
  // at the bottom, stepping down lets go
  if (vy < 0 && s.grounded && s.modeTime > 0.2) {
    setMode(s, 'ground');
    s.events.push('ladder_off');
    s.vel.x = s.vel.z = 0; s.vel.y = -1;
    return { x: 0, y: -1 * dt, z: 0 };
  }
  const tx = -nz, tz = nx; // tangent
  const lat = Math.abs(mx) > 0.2 ? mx * 0.8 : 0;
  s.vel.x = -nx * 0.3 + tx * lat; s.vel.z = -nz * 0.3 + tz * lat; s.vel.y = vy;
  s.facing = Math.atan2(nx, nz);
  if (vy !== 0) s.gaitPhase = (s.gaitPhase + (Math.abs(vy) * dt) / 1.2) % 1;
  return { x: s.vel.x * dt, y: vy * dt, z: s.vel.z * dt };
}

function stepSwim(s: MotorState, input: MotorInput, mag: number, wx: number, wz: number, crouchEdge: boolean, dt: number, p: MotorParams): Vec3 {
  s.crouching = false;
  const fast = input.sprint && input.canSprint !== false;
  const tier: SpeedTierId = fast ? 'fast_swim' : 'swim';
  const T = mag > 0.05 ? p.tiers[tier].speed * Math.min(1, mag / 0.6) : 0;
  s.tier = mag > 0.05 ? tier : 'idle';
  s.sprinting = false;
  const sp = Math.hypot(s.vel.x, s.vel.z);
  const h0 = Math.atan2(-s.vel.x, -s.vel.z);
  if (T > 0) {
    const turn = p.tiers[tier].turnDps * DEG;
    if (sp < 0.3) { const n = approach(sp, T, (T / p.tiers[tier].accelS) * dt); s.vel.x = wx * n; s.vel.z = wz * n; }
    else {
      const nh = approachAngle(Math.atan2(s.vel.x, s.vel.z), Math.atan2(wx, wz), turn * dt);
      const n = approach(sp, T, (T > sp ? T / p.tiers[tier].accelS : p.tiers[tier].speed / p.tiers[tier].stopS) * dt);
      s.vel.x = Math.sin(nh) * n; s.vel.z = Math.cos(nh) * n;
    }
  } else frictionH(s, p.tiers.swim.speed / p.tiers.swim.stopS, dt);
  // float at the surface, or dive while crouch is held
  const wantAbove = input.crouch ? p.diveDepth : p.swimFloat;
  const err = s.env.waterAboveFeet - wantAbove; // > 0: too deep, rise
  const vyT = clamp(err * 4, -2.5, 2.5);
  s.vel.y = approach(s.vel.y, vyT, 12 * dt);
  // climb out: jump with the head above water pops up a little (ledge grabs are the feature's job)
  if (s.jumpBufferLeft > 0 && err > -0.2 && !input.crouch) { s.vel.y = 3.2; s.jumpBufferLeft = 0; }
  const sp1 = Math.hypot(s.vel.x, s.vel.z);
  if (input.faceView || input.aim) s.facing = input.viewYaw;
  else if (sp1 > 0.2) s.facing = approachAngle(s.facing, Math.atan2(-s.vel.x, -s.vel.z), p.tiers.swim.turnDps * 1.5 * DEG * dt);
  lean(s, h0, sp, sp1, dt);
  s.gaitPhase = (s.gaitPhase + dt * (0.6 + sp1 * 0.25)) % 1;
  void crouchEdge;
  return { x: s.vel.x * dt, y: s.vel.y * dt, z: s.vel.z * dt };
}

/** Returns null when the figure left shelter this step (locomotion continues normally). */
function stepShelter(s: MotorState, input: MotorInput, mag: number, wx: number, wz: number, dt: number, p: MotorParams): Vec3 | null {
  const sh = s.shelter!;
  sh.time += dt;
  const away = mag > 0.3 && wx * sh.nx + wz * sh.nz > p.shelterLeaveDot;
  // one input always gets out: move away, press duck again, sprint, roll, or jump (vaulting low cover is the feature's)
  if (away || input.shelter || (input.sprint && mag > 0.3 && !input.aim) || s.rollBufferLeft > 0 || s.jumpBufferLeft > 0 || s.airTime > 0.15) {
    endShelter(s);
    return null;
  }
  const tx = -sh.nz, tz = sh.nx; // tangent (right of the normal when looking into the cover)
  let along = mag > 0.2 ? (wx * tx + wz * tz) : 0;
  if (Math.abs(along) < 0.3) along = 0;
  if (along < 0 && !sh.canNeg) along = 0;
  if (along > 0 && !sh.canPos) along = 0;
  const peekWant = input.aim ? 1 : 0;
  sh.peek = approach(sh.peek, peekWant, dt / 0.12);
  const offWant = input.aim && sh.kind === 'high' && sh.edge !== 0 ? sh.edge * p.shelterPeekOffset : 0;
  const prevOff = sh.peekOffset;
  sh.peekOffset = approach(sh.peekOffset, offWant, 6 * dt);
  const v = along * p.shelterSpeed * (input.aim ? 0.6 : 1);
  s.vel.x = tx * v - sh.nx * 0.4; s.vel.z = tz * v - sh.nz * 0.4;
  s.crouching = sh.kind === 'low' && sh.peek < 0.5;
  s.tier = v !== 0 ? 'crouch' : 'idle';
  s.sprinting = false;
  if (input.faceView || input.aim) s.facing = input.viewYaw;
  else s.facing = approachAngle(s.facing, Math.atan2(sh.nx, sh.nz), 14 * dt);
  gait(s, Math.abs(v), dt);
  const d = vertical(s, input, dt, p, false);
  const dOff = sh.peekOffset - prevOff;
  d.x += tx * dOff; d.z += tz * dOff;
  return d;
}

function stepRoll(s: MotorState, input: MotorInput, mag: number, wx: number, wz: number, dt: number, p: MotorParams): Vec3 {
  const u = s.modeTime / p.rollTime;
  // speed profile front-loaded; integrates to rollDistance over rollTime
  const v0 = p.rollDistance / (p.rollTime * 0.7);
  const v = v0 * (1 - 0.6 * clamp(u, 0, 1));
  s.vel.x = s.rollDirX * v; s.vel.z = s.rollDirZ * v;
  s.crouching = true;
  s.sprinting = false;
  s.tier = 'run';
  const cancel = s.modeTime >= p.rollCommit && (s.aiming || s.jumpBufferLeft > 0 || (mag > 0.3 && wx * s.rollDirX + wz * s.rollDirZ < 0));
  if (u >= 1 || cancel || !s.grounded && s.modeTime > 0.15) {
    const keep = Math.min(v, p.runSpeed);
    if (mag > 0.3) { s.vel.x = wx * keep; s.vel.z = wz * keep; }
    s.crouching = input.crouch;
    setMode(s, s.grounded ? 'ground' : 'air');
    return vertical(s, input, dt, p, true);
  }
  return vertical(s, input, dt, p, false);
}

/** Returns null when the slide ended this step. */
function stepSlide(s: MotorState, input: MotorInput, mag: number, wx: number, wz: number, crouchEdge: boolean, dt: number, p: MotorParams): Vec3 | null {
  const t = s.modeTime;
  // keep sliding while going down a slope steeper than slideSlopeDeg
  const hl = Math.hypot(s.env.groundNx, s.env.groundNz);
  const downhill = hl > 1e-6 && s.slopeDeg > p.slideSlopeDeg && (s.env.groundNx * s.slideDirX + s.env.groundNz * s.slideDirZ) / hl > 0.3;
  if (downhill) s.slideSpeed = Math.min(p.slideStartSpeed + 1.5, s.slideSpeed + 9.81 * Math.sin(s.slopeDeg * DEG) * 0.5 * dt);
  else s.slideSpeed = Math.max(p.slideEndSpeed, s.slideSpeed - ((p.slideStartSpeed - p.slideEndSpeed) / p.slideTime) * dt);
  // gentle steering
  if (mag > 0.2) {
    const nh = approachAngle(Math.atan2(s.slideDirX, s.slideDirZ), Math.atan2(wx, wz), 90 * DEG * dt);
    s.slideDirX = Math.sin(nh); s.slideDirZ = Math.cos(nh);
  }
  s.vel.x = s.slideDirX * s.slideSpeed; s.vel.z = s.slideDirZ * s.slideSpeed;
  s.facing = Math.atan2(-s.slideDirX, -s.slideDirZ);
  s.crouching = true;
  s.sprinting = false;
  s.tier = 'run';
  const committed = t >= p.slideCommit;
  const ended = (!downhill && t >= p.slideTime) || (committed && crouchEdge) || (committed && s.aiming && t > 0.3) || (!s.grounded && t > 0.1);
  if (committed && s.jumpBufferLeft > 0 && !s.standBlocked) {
    // cancel into a jump, keeping the slide's momentum
    setMode(s, 'ground');
    s.crouching = false;
    s.events.push('slide_end');
    return vertical(s, input, dt, p, true);
  }
  if (ended) {
    // stand back up into the run if sprint is still held and there is headroom; otherwise stay crouched
    const standUp = input.sprint && mag > 0.5 && !s.standBlocked && !crouchEdge;
    s.crouching = !standUp;
    const keep = Math.min(s.slideSpeed, standUp ? p.runSpeed : p.crouchSpeed);
    s.vel.x = s.slideDirX * keep; s.vel.z = s.slideDirZ * keep;
    setMode(s, s.grounded ? 'ground' : 'air');
    s.events.push('slide_end');
    return null;
  }
  return vertical(s, input, dt, p, false);
}

/** Feed back the collision outcome: grounded flag and the displacement actually applied. */
export function motorPostMove(s: MotorState, grounded: boolean, desired: Vec3, actual: Vec3, dt: number, p: MotorParams = DEFAULT_MOTOR): void {
  const wasGrounded = s.grounded;
  // blocked horizontally: bleed velocity so we do not keep pushing into walls
  if (dt > 0 && !s.freeMove) {
    if (Math.abs(desired.x) > 1e-6) s.vel.x = approach(s.vel.x, actual.x / dt, Math.abs(s.vel.x));
    if (Math.abs(desired.z) > 1e-6) s.vel.z = approach(s.vel.z, actual.z / dt, Math.abs(s.vel.z));
    if (s.vel.y > 0 && actual.y < desired.y * 0.5) { s.vel.y = 0; s.jumping = false; } // bumped head
  }
  if (s.mode === 'traverse' || s.mode === 'climb') {
    s.grounded = s.mode === 'climb' ? grounded : false;
    s.airTime = 0;
    return;
  }
  if (s.mode === 'swim') {
    s.grounded = false; s.timeSinceGrounded = 1; s.airTime = 0; s.airY = 0; s.airPeak = 0; s.jumping = false;
    return;
  }
  if (grounded && s.vel.y <= 0.01) {
    if (!wasGrounded) land(s, p);
    s.grounded = true;
    s.timeSinceGrounded = 0;
    s.airTime = 0;
    s.jumping = false;
    s.airY = 0; s.airPeak = 0;
  } else {
    if (wasGrounded) { s.airY = 0; s.airPeak = 0; }
    s.grounded = false;
    s.timeSinceGrounded += dt;
    s.airTime += dt;
    s.airY += actual.y;
    if (s.airY > s.airPeak) s.airPeak = s.airY;
    if (s.jumping) s.jumpRise = Math.max(s.jumpRise, s.airY);
    // falling into deep water: the splash is the landing
    if (s.env.waterDepth > p.swimDepth && s.env.waterAboveFeet > 0.2 && s.vel.y < -2) land(s, p, true);
  }
}

function land(s: MotorState, p: MotorParams, water = false): void {
  const h = Math.max(0, s.airPeak - s.airY);
  const speed = Math.max(0, -s.vel.y);
  if (s.airTime < 0.05 && h < 0.3) return; // walking off a kerb
  const rolled = s.rollPressAge <= p.rollWindow;
  let kind: LandingInfo['kind'];
  let damage: number;
  if (water || s.env.waterDepth >= p.waterSafeDepth) {
    kind = 'water';
    damage = h <= p.waterSafeHeight ? 0 : fallDamageFraction(h - p.waterSafeHeight + p.fallPoints[0][0], p);
  } else {
    damage = fallDamageFraction(h, p, rolled ? p.rollBonus : 0);
    const bonus = rolled ? p.rollBonus : 0;
    if (h >= p.tumbleFromHeight + bonus) kind = 'tumble';
    else if (rolled && h >= 1) kind = 'roll';
    else if (h >= p.softLandMax) kind = 'hard';
    else kind = 'soft';
  }
  s.landing = { height: h, speed, kind, damage };
  s.landKind = kind;
  s.events.push('land');
  s.rollPressAge = Infinity;
  if (kind === 'soft') { s.landLeft = p.softLandTime; }
  else if (kind === 'hard') {
    s.landLeft = p.hardLandTime; s.landCommitLeft = p.hardLandCommit;
    s.vel.x *= 0.5; s.vel.z *= 0.5;
  } else if (kind === 'roll') {
    s.landLeft = p.landRollTime;
    const sp = Math.hypot(s.vel.x, s.vel.z);
    if (sp > 0.5) { s.rollDirX = s.vel.x / sp; s.rollDirZ = s.vel.z / sp; } else { s.rollDirX = -Math.sin(s.facing); s.rollDirZ = -Math.cos(s.facing); }
    setMode(s, 'roll');
    s.modeTime = p.rollTime - p.landRollTime;
  } else if (kind === 'tumble') {
    s.downLeft = p.tumbleTime; s.getUpLeft = p.getUpTime;
    s.traverse = null; s.shelter = null;
    setMode(s, 'down');
    s.events.push('knockdown');
  }
}

/** The motor's mode as the movement API's stance (seated is decided by the horse feature). */
export function motorStance(s: MotorState): 'stand' | 'crouch' | 'slide' | 'shelter' | 'mantle' | 'climb' | 'swim' | 'air' | 'downed' | 'roll' | 'stagger' {
  switch (s.mode) {
    case 'ground': return s.steep ? 'slide' : s.crouching ? 'crouch' : 'stand';
    case 'air': return 'air';
    case 'slide': return 'slide';
    case 'roll': return 'roll';
    case 'traverse': return s.traverse?.kind === 'shelter_in' ? 'shelter' : 'mantle';
    case 'climb': return 'climb';
    case 'swim': return 'swim';
    case 'shelter': return 'shelter';
    case 'stagger': return 'stagger';
    case 'down': return 'downed';
  }
}
