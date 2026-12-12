/**
 * DOM input: keyboard, mouse (pointer lock with raw/unadjusted movement where supported),
 * wheel and gamepad. Produces a RawInput snapshot per frame for the pure ActionMap.
 */
import type { RawInput } from '../sim/actions';

export class InputManager {
  private keys = new Set<string>();
  private mouseButtons = new Set<number>();
  private mouseDx = 0;
  private mouseDy = 0;
  private wheel = 0;
  /** When false (e.g. console open) keyboard input is ignored. */
  enabled = true;
  rawMouse = false;
  private listeners: [EventTarget, string, EventListener][] = [];

  constructor(private readonly element: HTMLElement) {
    const on = <K extends keyof WindowEventMap>(t: EventTarget, type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions) => {
      t.addEventListener(type, fn as EventListener, opts);
      this.listeners.push([t, type, fn as EventListener]);
    };
    on(window, 'keydown', (e) => {
      if (!this.enabled) return;
      this.keys.add(e.code);
      // keep the page from scrolling / browser shortcuts stealing game keys
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'F3', 'F4', 'AltLeft', 'Backquote'].includes(e.code)) e.preventDefault();
    });
    on(window, 'keyup', (e) => { this.keys.delete(e.code); });
    on(window, 'blur', () => { this.keys.clear(); this.mouseButtons.clear(); });
    on(element, 'mousedown', (e) => {
      if (!this.locked) { this.requestLock(); return; }
      this.mouseButtons.add(e.button);
    });
    on(window, 'mouseup', (e) => { this.mouseButtons.delete(e.button); });
    on(window, 'mousemove', (e) => {
      if (!this.locked) return;
      this.mouseDx += e.movementX;
      this.mouseDy += e.movementY;
    });
    on(element, 'wheel', (e) => { this.wheel += Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120); e.preventDefault(); }, { passive: false });
    on(element, 'contextmenu', (e) => e.preventDefault());
  }

  get locked(): boolean { return document.pointerLockElement === this.element; }

  requestLock(): void {
    // Prefer raw (unaccelerated) mouse input; fall back where unsupported.
    const el = this.element as HTMLElement & { requestPointerLock(opts?: { unadjustedMovement?: boolean }): Promise<void> | void };
    try {
      const p = el.requestPointerLock({ unadjustedMovement: true });
      if (p && typeof (p as Promise<void>).then === 'function') {
        (p as Promise<void>).then(() => { this.rawMouse = true; }).catch(() => {
          this.rawMouse = false;
          const p2 = el.requestPointerLock();
          if (p2 && typeof (p2 as Promise<void>).catch === 'function') (p2 as Promise<void>).catch(() => undefined);
        });
      }
    } catch {
      el.requestPointerLock();
    }
  }

  /** Collect this frame's raw state and reset per-frame deltas. */
  snapshot(): RawInput {
    const padButtons: number[] = [], padAxes: number[] = [];
    const pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      for (const b of pad.buttons) padButtons.push(b.value);
      for (const a of pad.axes) padAxes.push(a);
      break; // first connected pad
    }
    const raw: RawInput = {
      keys: this.enabled ? this.keys : new Set(), mouseButtons: this.mouseButtons,
      mouseDx: this.mouseDx, mouseDy: this.mouseDy, wheel: this.wheel, padButtons, padAxes,
    };
    this.mouseDx = 0; this.mouseDy = 0; this.wheel = 0;
    return raw;
  }

  dispose(): void {
    for (const [t, type, fn] of this.listeners) t.removeEventListener(type, fn);
    this.listeners = [];
  }
}
