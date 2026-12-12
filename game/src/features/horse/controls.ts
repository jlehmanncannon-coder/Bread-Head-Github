/**
 * Mounted controls from the master control map (data/systems/controls.json, owner H rows) in the
 * doc's scheme (§b.9): you choose a gait and the horse holds it; no button mashing.
 *
 *   keyboard + mouse                         gamepad (standard mapping)
 *   W/A/S/D  camera-relative heading         left stick direction; magnitude picks the gait tier
 *   hold W   ride at the selected gait       <0.25 halt, <0.55 walk, <0.85 trot, else canter
 *   wheel / Shift tap  gait up               A tap: canter -> gallop (holds while stick > 0.85)
 *   Ctrl tap / S tap   gait down
 *   Shift hold 0.3 s   push (galloping)      A hold 0.3 s
 *   S hold   brake; at halt reverse          B hold
 *   C (or double-tap W) cruise               L3
 *   Alt + A/D sidestep (halt, walk)          D-pad left / right
 *   Space    jump / Hold On                  RB
 *   F tap    mount / dismount; F hold calm   Y tap; D-pad down hold = calm
 *   G        pat                             D-pad down tap
 *   H        whistle (hold: follow me)       D-pad down tap on foot
 *
 * `RideControls` is pure: give it the action values each fixed step and it returns a RideInput.
 */
import type { ActionDef } from '../../sim/actions';
import { mapGamepad, mapKeyboard, type HorseInput, type PadMemory } from '@rules/horse';
import { emptyRideInput, type RideInput } from './driver';

export const HORSE_ACTIONS: ActionDef[] = [
  { id: 'horse_use', type: 'button', bindings: [{ key: 'KeyF' }, { padButton: 3 }] },
  { id: 'horse_pat', type: 'button', bindings: [{ key: 'KeyG' }] },
  { id: 'horse_calm_pad', type: 'button', bindings: [{ padButton: 13 }] },
  { id: 'horse_whistle', type: 'button', bindings: [{ key: 'KeyH' }, { padButton: 12 }] },
  { id: 'horse_cruise', type: 'button', bindings: [{ key: 'KeyC' }, { padButton: 10 }] },
  { id: 'horse_spur', type: 'button', bindings: [{ key: 'ShiftLeft' }, { key: 'ShiftRight' }, { padButton: 0 }] },
  { id: 'horse_gait_down', type: 'button', bindings: [{ key: 'ControlLeft' }] },
  { id: 'horse_brake_pad', type: 'button', bindings: [{ padButton: 1 }] },
  { id: 'horse_jump', type: 'button', bindings: [{ key: 'Space' }, { padButton: 5 }] },
  { id: 'horse_side_mod', type: 'button', bindings: [{ key: 'AltLeft' }] },
  { id: 'horse_side_l', type: 'button', bindings: [{ padButton: 14 }] },
  { id: 'horse_side_r', type: 'button', bindings: [{ padButton: 15 }] },
  { id: 'horse_stick_x', type: 'axis', bindings: [{ padAxis: 0, sign: 1 }], negative: [{ padAxis: 0, sign: -1 }] },
  { id: 'horse_stick_y', type: 'axis', bindings: [{ padAxis: 1, sign: -1 }], negative: [{ padAxis: 1, sign: 1 }] },
];
/** Buttons whose presses a 60 Hz step must never miss. */
export const HORSE_LATCHED = ['horse_use', 'horse_pat', 'horse_whistle', 'horse_cruise', 'horse_spur', 'horse_gait_down', 'horse_jump'];

/** One step's raw readings (from ActionMap + PressLatch). */
export interface ControlReadings {
  moveX: number; moveY: number;
  stickX: number; stickY: number;
  cameraYaw: number;
  spurHeld: boolean; spurPressed: boolean;
  gaitDownPressed: boolean;
  brakePad: boolean;
  jumpPressed: boolean;
  cruisePressed: boolean;
  sideMod: boolean; sideL: boolean; sideR: boolean;
  calmHeld: boolean;
  aiming: boolean;
  /** Mouse wheel notches since the last step (+ = gait up). */
  wheel: number;
  /** Current gait the horse is in, for the pad's A-tap rule. */
  currentGait: string;
}

export const emptyReadings = (): ControlReadings => ({
  moveX: 0, moveY: 0, stickX: 0, stickY: 0, cameraYaw: 0, spurHeld: false, spurPressed: false, gaitDownPressed: false,
  brakePad: false, jumpPressed: false, cruisePressed: false, sideMod: false, sideL: false, sideR: false, calmHeld: false,
  aiming: false, wheel: 0, currentGait: 'halt',
});

const TAP_S = 0.25;
const PUSH_HOLD_S = 0.3;
const DOUBLE_TAP_S = 0.3;

/**
 * Classifies taps, holds and double-taps (the client's job), then shapes the input with the rules'
 * `mapKeyboard` / `mapGamepad` (stick curve, keyboard ramp, stick gait tiers, A tap to gallop).
 * The rules use the opposite yaw sign (+ = east); headings are converted on the way in and out.
 */
export class RideControls {
  readonly input: RideInput = emptyRideInput();
  private sHeldT = 0;
  private shiftT = 0;
  private wWasDown = false;
  private lastWTap = -10;
  private t = 0;
  private steerRamp = 0;
  private pad: PadMemory = { galloping: false };
  /** Last device that steered: 'kbm' or 'pad'. */
  device: 'kbm' | 'pad' = 'kbm';

  step(r: ControlReadings, dt: number): RideInput {
    this.t += dt;
    const stickMag = Math.hypot(r.stickX, r.stickY);
    if (stickMag > 0.2) this.device = 'pad';
    else if (Math.abs(r.moveX) + Math.abs(r.moveY) > 0.5 && stickMag < 0.05) this.device = 'kbm';
    const rulesCam = -r.cameraYaw;
    let out: HorseInput;
    if (this.device === 'pad') {
      const m = mapGamepad({
        stickX: r.stickX, stickY: r.stickY, cameraYaw: rulesCam, aPressed: r.spurPressed, aHeld: r.spurHeld, bHeld: r.brakePad,
        rbPressed: r.jumpPressed, l3Pressed: r.cruisePressed, dpadDownHeld: r.calmHeld, dpadLeft: r.sideL, dpadRight: r.sideR,
        aiming: r.aiming, cinematic: false, weaponDrawn: false,
      }, this.pad);
      this.pad = m.mem;
      out = m.input;
    } else {
      const sOnly = r.moveY < -0.5 && Math.abs(r.moveX) < 0.5;
      let sTapped = false;
      if (sOnly) this.sHeldT += dt;
      else { if (this.sHeldT > 0 && this.sHeldT < TAP_S) sTapped = true; this.sHeldT = 0; }
      const sHeld = sOnly && this.sHeldT >= TAP_S;
      if (r.spurHeld) this.shiftT += dt;
      const shiftTapped = r.spurPressed;
      const shiftHeld = r.spurHeld && this.shiftT >= PUSH_HOLD_S;
      if (!r.spurHeld) this.shiftT = 0;
      const wDown = r.moveY > 0.5;
      let wDoubleTap = false;
      if (wDown && !this.wWasDown) {
        if (this.t - this.lastWTap < DOUBLE_TAP_S) { wDoubleTap = true; this.lastWTap = -10; } else this.lastWTap = this.t;
      }
      this.wWasDown = wDown;
      const m = mapKeyboard({
        w: wDown, a: r.moveX < -0.5, s: r.moveY < -0.5, d: r.moveX > 0.5,
        shiftTapped, shiftHeld, sTapped: sTapped || r.gaitDownPressed, sHeld,
        wheelUp: r.wheel > 0, wheelDown: r.wheel < 0, space: r.jumpPressed, fHeld: r.calmHeld, cPressed: r.cruisePressed, wDoubleTap,
        altA: r.sideMod && r.moveX < -0.5, altD: r.sideMod && r.moveX > 0.5, cameraYaw: rulesCam, aiming: r.aiming, cinematic: false,
      }, this.steerRamp, dt);
      this.steerRamp = m.steerRamp;
      out = m.input;
    }
    const inp = this.input;
    Object.assign(inp, out);
    inp.gait = out.gait as RideInput['gait'];
    inp.desiredHeading = out.desiredHeading === null ? null : -out.desiredHeading;
    return inp;
  }
}
