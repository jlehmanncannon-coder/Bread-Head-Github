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

export class RideControls {
  readonly input: RideInput = emptyRideInput();
  private sHeldT = 0;
  private spurT = 0;
  private wDownT = -1;
  private wWasDown = false;
  private lastWTap = -10;
  private t = 0;
  private padGallop = false;
  /** Last device that steered: 'kbm' or 'pad'. */
  device: 'kbm' | 'pad' = 'kbm';

  step(r: ControlReadings, dt: number): RideInput {
    this.t += dt;
    const inp = this.input;
    inp.gaitUp = false; inp.gaitDown = false; inp.jump = false; inp.holdOn = false; inp.cruiseToggle = false; inp.gait = null;
    inp.aiming = r.aiming;
    inp.calm = r.calmHeld;
    const stickMag = Math.hypot(r.stickX, r.stickY);
    if (stickMag > 0.2) this.device = 'pad';
    else if (Math.abs(r.moveX) + Math.abs(r.moveY) > 0.5 && stickMag < 0.05) this.device = 'kbm';

    // ---- sidestep: Alt + A/D, or D-pad left/right
    inp.sidestep = r.sideMod ? Math.sign(r.moveX) : r.sideL ? -1 : r.sideR ? 1 : 0;
    const mx = r.sideMod ? 0 : r.moveX;

    if (this.device === 'pad') {
      // stick direction is the heading; magnitude picks the gait tier
      inp.moveHeld = stickMag >= 0.25;
      inp.desiredHeading = inp.moveHeld ? r.cameraYaw - Math.atan2(r.stickX, r.stickY) : null;
      const tier = stickMag < 0.25 ? 'halt' : stickMag < 0.55 ? 'walk' : stickMag < 0.85 ? 'trot' : 'canter';
      if (tier !== 'canter') this.padGallop = false;
      if (r.spurPressed && tier === 'canter') this.padGallop = true;
      inp.gait = this.padGallop ? 'gallop' : tier === 'halt' ? null : tier;
      inp.brake = r.brakePad;
      inp.steer = Math.sign(r.stickX) * Math.pow(Math.abs(r.stickX), 1.6);
    } else {
      // S alone: tap = gait down, hold = brake (and reverse at halt)
      const sOnly = r.moveY < -0.5 && Math.abs(mx) < 0.5;
      if (sOnly) this.sHeldT += dt;
      else {
        if (this.sHeldT > 0 && this.sHeldT < TAP_S) inp.gaitDown = true;
        this.sHeldT = 0;
      }
      inp.brake = sOnly && this.sHeldT >= TAP_S;
      const dirHeld = !sOnly && (Math.abs(mx) > 0.2 || r.moveY > 0.2);
      inp.moveHeld = dirHeld;
      inp.desiredHeading = dirHeld ? r.cameraYaw - Math.atan2(mx, Math.max(r.moveY, mx === 0 ? 0 : -0.0)) : null;
      // rein-mode steer value with the 0.25 s keyboard ramp handled by the rules; give the raw direction
      inp.steer = Math.sign(mx);
      // double-tap W engages cruise
      const wDown = r.moveY > 0.5;
      if (wDown && !this.wWasDown) {
        if (this.t - this.lastWTap < DOUBLE_TAP_S) { inp.cruiseToggle = true; this.lastWTap = -10; }
        else this.lastWTap = this.t;
        this.wDownT = this.t;
      }
      this.wWasDown = wDown;
      if (r.gaitDownPressed) inp.gaitDown = true;
    }
    // ---- spur: tap = gait up, hold 0.3 s = push (only meaningful while galloping)
    if (r.spurHeld) this.spurT += dt;
    if (r.spurPressed && this.device === 'kbm') inp.gaitUp = true;
    if (!r.spurHeld) this.spurT = 0;
    inp.push = r.spurHeld && this.spurT >= PUSH_HOLD_S;
    // ---- wheel steps the gait ladder (not while aiming: the wheel is the gunplay's then)
    if (!r.aiming && r.wheel !== 0) { if (r.wheel > 0) inp.gaitUp = true; else inp.gaitDown = true; }
    if (r.cruisePressed) inp.cruiseToggle = true;
    if (r.jumpPressed) { inp.jump = true; inp.holdOn = true; }
    return inp;
  }
}
