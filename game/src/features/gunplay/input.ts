/**
 * Weapon input: the combat actions of the master control map (data/systems/controls.json, owner G),
 * on keyboard + mouse and gamepad, latched so the fixed step never misses a tap.
 *
 * Rules that matter for feel (design/gunplay.md A.1, D.1):
 * - A press is seen by the FIRST fixed step after the frame that sampled it, and the shot is requested
 *   in that same step (the rules then place it at its sub-step time).
 * - The engine's ActionMap samples held state once per frame, so a click that goes down and up inside
 *   one frame would be lost. We also listen for the DOM down events ourselves (with their timestamps)
 *   and merge them, so a tap of any length always counts exactly once.
 * - Fire, aim and reload are never context-sensitive (A.2 #4).
 *
 * `fire` (LMB/RT) and `aim` (RMB/LT) already exist in the engine bindings; everything else is ours.
 */
import type { Game } from '../../game/game';
import type { ActionDef, Binding } from '../../sim/actions';

/** Gamepad standard mapping indices. */
export const PAD = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, BACK: 8, START: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 } as const;

/** Our actions. Ids are the control map's where it has one (holster, alt_fire, focus_ability...). */
export const GUN_ACTIONS: ActionDef[] = [
  { id: 'reload', type: 'button', bindings: [{ key: 'KeyR' }, { padButton: PAD.X }] },
  { id: 'alt_fire', type: 'button', bindings: [{ mouseButton: 1 }, { padButton: PAD.LB }] },
  { id: 'holster', type: 'button', bindings: [{ key: 'KeyX' }] },
  { id: 'focus_ability', type: 'button', bindings: [{ key: 'KeyZ' }] },
  { id: 'manual_cock', type: 'button', bindings: [{ mouseButton: 3 }] },
  { id: 'quick_melee', type: 'button', bindings: [{ key: 'KeyG' }] },
  { id: 'weapon_last', type: 'button', bindings: [{ key: 'Tab' }, { padButton: PAD.Y }] },
  { id: 'draw_1', type: 'button', bindings: [{ key: 'Digit1' }] },
  { id: 'draw_2', type: 'button', bindings: [{ key: 'Digit2' }] },
  { id: 'draw_3', type: 'button', bindings: [{ key: 'Digit3' }] },
  { id: 'draw_4', type: 'button', bindings: [{ key: 'Digit4' }] },
  { id: 'draw_5', type: 'button', bindings: [{ key: 'Digit5' }] },
  { id: 'draw_6', type: 'button', bindings: [{ key: 'Digit6' }] },
  { id: 'draw_7', type: 'button', bindings: [{ key: 'Digit7' }] },
  // gamepad Draw Points (I.2): tap toggles within the body location; hold handled in code
  { id: 'pad_dpad_right', type: 'button', bindings: [{ padButton: PAD.RIGHT }] },
  { id: 'pad_dpad_up', type: 'button', bindings: [{ padButton: PAD.UP }] },
  { id: 'pad_dpad_left', type: 'button', bindings: [{ padButton: PAD.LEFT }] },
  { id: 'pad_dpad_down', type: 'button', bindings: [{ padButton: PAD.DOWN }] },
  // L3 + R3 chord = the Gilded Hour on the pad (controls.json C2)
  { id: 'pad_l3', type: 'button', bindings: [{ padButton: PAD.L3 }] },
  { id: 'pad_r3', type: 'button', bindings: [{ padButton: PAD.R3 }] },
];

/** Buttons the fixed step consumes once per press. */
export const LATCHED = ['fire', 'aim', 'reload', 'alt_fire', 'holster', 'focus_ability', 'manual_cock', 'quick_melee', 'weapon_last',
  'draw_1', 'draw_2', 'draw_3', 'draw_4', 'draw_5', 'draw_6', 'draw_7', 'pad_dpad_right', 'pad_dpad_up', 'pad_dpad_left', 'pad_dpad_down'];

/** Seconds R must be held for the alternate reload (ammo type, cut-off, Grapeshot barrel). */
export const ALT_RELOAD_HOLD_S = 0.4;
/** Seconds a D-pad Draw Point must be held for its second meaning (dual draw, melee, lasso, holster). */
export const PAD_HOLD_S = 0.3;

/** One step's worth of weapon input for the local player, built by WeaponInputReader.read(). */
export interface PlayerGunInput {
  fireHeld: boolean;
  firePressed: boolean;
  altHeld: boolean;
  altPressed: boolean;
  aimHeld: boolean;
  reloadPressed: boolean;
  altReloadPressed: boolean;
  reloadHeld: boolean;
  holsterPressed: boolean;
  gildedPressed: boolean;
  cockPressed: boolean;
  meleePressed: boolean;
  lastPressed: boolean;
  /** Draw Point 1..7 tapped this step (0 = none). */
  drawPoint: number;
  /** Pad: dual draw requested (D-pad Right held 0.3 s). */
  dualDraw: boolean;
  /** Steady breath: sprint key held while aiming. */
  steady: boolean;
  /** Zero adjustment steps this frame (mouse wheel while aiming): +1 up, -1 down. */
  zeroSteps: number;
  /** performance.now() of the earliest DOM fire event behind this press, or NaN. */
  fireEventTime: number;
}

export const emptyGunInput = (): PlayerGunInput => ({
  fireHeld: false, firePressed: false, altHeld: false, altPressed: false, aimHeld: false, reloadPressed: false, altReloadPressed: false,
  reloadHeld: false, holsterPressed: false, gildedPressed: false, cockPressed: false, meleePressed: false, lastPressed: false,
  drawPoint: 0, dualDraw: false, steady: false, zeroSteps: 0, fireEventTime: NaN,
});

/**
 * Registers the actions and turns frames of input into per-step PlayerGunInput.
 * Scripts (the lab, tests) inject presses with `inject()`; they go through exactly the same path.
 */
export class WeaponInputReader {
  private readonly out = emptyGunInput();
  /** DOM-level taps since the last consume, keyed by action id, with the earliest event time. */
  private taps = new Map<string, number>();
  /** Synthetic held state from scripts (lab helpers). */
  readonly scripted = { fire: false, aim: false, alt: false, reload: false, steady: false };
  private reloadHeldFor = 0;
  private reloadAltSent = false;
  private padRightHeld = 0;
  private padDualSent = false;
  private chordWasDown = false;
  private wheelAccum = 0;
  private zeroPending = 0;
  enabled = true;

  constructor(private readonly game: Game) {
    const add = GUN_ACTIONS.filter((a) => !game.actions.has(a.id));
    game.actions.add(...add);
    game.latch.watch(...LATCHED);
    const canvas = game.renderer.domElement;
    // sub-frame taps (see the header): mouse buttons and keys, only while the pointer is locked
    const onDown = (match: (b: Binding) => boolean, t: number) => {
      for (const id of LATCHED) {
        if (!game.actions.has(id)) continue;
        if (this.bindingsOf(id).some(match) && !this.taps.has(id)) this.taps.set(id, t);
      }
    };
    canvas.addEventListener('mousedown', (e) => {
      if (document.pointerLockElement !== canvas || !this.enabled) return;
      onDown((b) => 'mouseButton' in b && b.mouseButton === e.button, e.timeStamp);
    });
    window.addEventListener('keydown', (e) => {
      if (e.repeat || !this.enabled || game.consoleOpen) return;
      if (e.code === 'Tab' || e.code === 'KeyZ' || e.code === 'KeyX') e.preventDefault();
      onDown((b) => 'key' in b && b.key === e.code, e.timeStamp);
    });
  }

  private bindingsOf(id: string): Binding[] {
    // ActionMap does not expose its definitions; keep a local copy for ours and the engine's two
    if (id === 'fire') return [{ mouseButton: 0 }];
    if (id === 'aim') return [{ mouseButton: 2 }];
    return GUN_ACTIONS.find((a) => a.id === id)?.bindings ?? [];
  }

  /** Script a press (lab helpers, tests). Counts as a tap in the next fixed step. */
  inject(id: string): void { if (!this.taps.has(id)) this.taps.set(id, performance.now()); }

  private took(id: string): boolean {
    const a = this.game.latch.consume(id);
    const b = this.taps.delete(id);
    return a || b;
  }

  /** Call once per rendered frame (the wheel is a per-frame delta). Wheel while aiming adjusts the zero. */
  frame(): void {
    const a = this.game.actions;
    if (a.held('aim') || this.scripted.aim) {
      this.wheelAccum += a.value('zoom');
      while (this.wheelAccum <= -0.2) { this.zeroPending++; this.wheelAccum += 0.4; }
      while (this.wheelAccum >= 0.2) { this.zeroPending--; this.wheelAccum -= 0.4; }
    } else this.wheelAccum = 0;
  }

  /** Call once per fixed step. The returned object is reused. */
  read(dt: number): PlayerGunInput {
    const g = this.game, a = g.actions, o = this.out, s = this.scripted;
    const active = this.enabled && !g.consoleOpen && g.cameraRig.mode !== 'fly';
    o.fireEventTime = this.taps.get('fire') ?? NaN;
    o.firePressed = this.took('fire') && active;
    o.fireHeld = active && (a.held('fire') || s.fire);
    o.aimHeld = active && (a.held('aim') || s.aim);
    this.took('aim');
    o.altPressed = this.took('alt_fire') && active;
    o.altHeld = active && (a.held('alt_fire') || s.alt);
    // reload: tap = reload (on release before the hold time), hold 0.4 s = alternate reload
    const reloadTap = this.took('reload') && active;
    o.reloadHeld = active && (a.held('reload') || s.reload);
    o.reloadPressed = false;
    o.altReloadPressed = false;
    if (o.reloadHeld) {
      this.reloadHeldFor += dt;
      if (this.reloadHeldFor >= ALT_RELOAD_HOLD_S && !this.reloadAltSent) { o.altReloadPressed = true; this.reloadAltSent = true; }
    }
    // reload acts on press (never waits for release: no input mush); the long hold adds the alt action
    if (reloadTap) o.reloadPressed = true;
    if (!o.reloadHeld) { this.reloadHeldFor = 0; this.reloadAltSent = false; }
    o.holsterPressed = this.took('holster') && active;
    o.cockPressed = this.took('manual_cock') && active;
    o.meleePressed = this.took('quick_melee') && active;
    o.lastPressed = this.took('weapon_last') && active;
    o.drawPoint = 0;
    for (let i = 1; i <= 7; i++) if (this.took(`draw_${i}`) && active) o.drawPoint = i;
    // gamepad Draw Points
    if (this.took('pad_dpad_up') && active) o.drawPoint = 3;
    if (this.took('pad_dpad_left') && active) o.drawPoint = 5;
    if (this.took('pad_dpad_down') && active) o.holsterPressed = true;
    o.dualDraw = false;
    const rightTap = this.took('pad_dpad_right');
    if (a.held('pad_dpad_right')) {
      this.padRightHeld += dt;
      if (this.padRightHeld >= PAD_HOLD_S && !this.padDualSent) { o.dualDraw = true; this.padDualSent = true; }
    } else {
      if (this.padRightHeld > 0 && this.padRightHeld < PAD_HOLD_S && active) o.drawPoint = 1;
      else if (rightTap && this.padRightHeld === 0 && active) o.drawPoint = 1;
      this.padRightHeld = 0; this.padDualSent = false;
    }
    // Gilded Hour: Z, or L3+R3 together
    const chord = a.held('pad_l3') && a.held('pad_r3');
    o.gildedPressed = (this.took('focus_ability') || (chord && !this.chordWasDown)) && active;
    this.chordWasDown = chord;
    o.steady = active && o.aimHeld && (a.held('sprint') || s.steady);
    o.zeroSteps = this.zeroPending;
    this.zeroPending = 0;
    return o;
  }
}
