/**
 * Helpers that turn raw keyboard and gamepad state into HorseInput, following the bindings settled in
 * data/systems/controls.json and quoted in design/horses.md §b.9 (DECISIONS D17). The client owns key reading;
 * these only do the shaping rules the horse doc owns (stick curve, keyboard ramp, stick-magnitude gait tiers).
 */
import { clamp, wrapAngle } from '../core';
import { emptyInput, type HorseInput } from './types';
import type { Gait } from './tunables';
import { HORSE_TUNABLES } from './tunables';

/** Gamepad stick x → steer: sign(x) × |x|^1.6 (fine control near centre). */
export function shapeStickSteer(x: number, exponent = HORSE_TUNABLES.stickSteerExponent): number {
  return Math.sign(x) * Math.pow(Math.min(1, Math.abs(x)), exponent);
}

/** Keyboard A/D in rein mode: ramps 0 → ±1 over 0.25 s while held; taps give small corrections. Returns the new ramp. */
export function keyboardSteerRamp(ramp: number, left: boolean, right: boolean, dt: number, rampS = HORSE_TUNABLES.keyboardSteerRamp): number {
  const target = (right ? 1 : 0) - (left ? 1 : 0);
  if (target === 0) return 0;
  if (Math.sign(ramp) !== target) ramp = 0;
  return clamp(ramp + (target * dt) / rampS, -1, 1);
}

/** Stick magnitude → gait tier: under 0.25 halt, 0.25 to 0.55 walk, 0.55 to 0.85 trot, over 0.85 canter. */
export function stickGait(magnitude: number): Gait {
  if (magnitude < 0.25) return 'halt';
  if (magnitude < 0.55) return 'walk';
  if (magnitude < 0.85) return 'trot';
  return 'canter';
}

export interface PadState {
  stickX: number;
  stickY: number;
  /** Camera yaw (rad) for camera-relative steering. */
  cameraYaw: number;
  /** A tap this frame (gait up canter → gallop) and A held (push). */
  aPressed: boolean;
  aHeld: boolean;
  bHeld: boolean;
  rbPressed: boolean;
  l3Pressed: boolean;
  dpadDownHeld: boolean;
  dpadLeft: boolean;
  dpadRight: boolean;
  aiming: boolean;
  /** Y held 1 s with a waypoint (the client times the hold). */
  cinematic: boolean;
  weaponDrawn: boolean;
}

/** Small memory the gamepad mapper keeps between frames: "stays in gallop while stick > 0.85". */
export interface PadMemory {
  galloping: boolean;
}

export function mapGamepad(p: PadState, mem: PadMemory, steerMode: 'camera' | 'rein' = 'camera'): { input: HorseInput; mem: PadMemory } {
  const inp = emptyInput();
  const mag = Math.hypot(p.stickX, p.stickY);
  let tier = stickGait(mag);
  let galloping = mem.galloping;
  if (tier === 'canter' && p.aPressed) galloping = true;
  if (tier !== 'canter') galloping = false;
  if (galloping) tier = 'gallop';
  inp.steerMode = steerMode;
  inp.moveHeld = mag >= 0.25;
  inp.gait = inp.moveHeld ? tier : null;
  inp.push = galloping && p.aHeld;
  inp.brake = p.bHeld;
  inp.jump = p.rbPressed;
  inp.holdOn = p.rbPressed;
  inp.calm = p.dpadDownHeld;
  inp.cruiseToggle = p.l3Pressed && !p.aiming;
  inp.sidestep = p.weaponDrawn ? 0 : (p.dpadRight ? 1 : 0) - (p.dpadLeft ? 1 : 0);
  inp.aiming = p.aiming;
  inp.cinematic = p.cinematic;
  if (steerMode === 'camera' && inp.moveHeld) inp.desiredHeading = wrapAngle(p.cameraYaw + Math.atan2(p.stickX, p.stickY));
  inp.steer = shapeStickSteer(p.stickX);
  return { input: inp, mem: { galloping } };
}

export interface KeyState {
  w: boolean;
  a: boolean;
  s: boolean;
  d: boolean;
  /** Tap events and holds the client classifies (S tap = gait down, S hold = brake; Shift tap = up, hold = push). */
  shiftTapped: boolean;
  shiftHeld: boolean;
  sTapped: boolean;
  sHeld: boolean;
  wheelUp: boolean;
  wheelDown: boolean;
  space: boolean;
  fHeld: boolean;
  cPressed: boolean;
  /** W double-tap engages cruise too. */
  wDoubleTap: boolean;
  altA: boolean;
  altD: boolean;
  cameraYaw: number;
  aiming: boolean;
  cinematic: boolean;
}

export function mapKeyboard(k: KeyState, steerRamp: number, dt: number, steerMode: 'camera' | 'rein' = 'camera'): { input: HorseInput; steerRamp: number } {
  const inp = emptyInput();
  inp.steerMode = steerMode;
  const fx = (k.d ? 1 : 0) - (k.a ? 1 : 0);
  const fz = (k.w ? 1 : 0) - (k.s && !k.sHeld && !k.sTapped ? 1 : 0);
  inp.moveHeld = k.w || (steerMode === 'camera' && (k.a || k.d));
  inp.gaitUp = k.shiftTapped || (k.wheelUp && !k.aiming);
  inp.gaitDown = k.sTapped || (k.wheelDown && !k.aiming);
  inp.push = k.shiftHeld;
  inp.brake = k.sHeld;
  inp.jump = k.space;
  inp.holdOn = k.space;
  inp.calm = k.fHeld;
  inp.cruiseToggle = k.cPressed || k.wDoubleTap;
  inp.sidestep = (k.altD ? 1 : 0) - (k.altA ? 1 : 0);
  inp.aiming = k.aiming;
  inp.cinematic = k.cinematic;
  const ramp = keyboardSteerRamp(steerRamp, k.a && !k.altA, k.d && !k.altD, dt);
  inp.steer = ramp;
  if (steerMode === 'camera' && (fx !== 0 || fz > 0)) inp.desiredHeading = wrapAngle(k.cameraYaw + Math.atan2(fx, Math.max(fz, 0)));
  return { input: inp, steerRamp: ramp };
}
