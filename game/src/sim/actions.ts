/**
 * Action mapping: device-agnostic actions from raw input + data-driven bindings.
 * Pure (the DOM side fills a RawInput snapshot each frame; see engine/input.ts).
 *
 * Action types:
 *  - button: held if any binding is active; `pressed`/`released` are edges since the last update.
 *  - axis:   value in [-1, 1] = positive bindings - negative bindings (e.g. move_x).
 *  - delta:  unbounded per-frame amount for camera look: mouse pixels * scale + stick * rate * dt.
 */

export interface RawInput {
  /** KeyboardEvent.code values currently held. */
  keys: ReadonlySet<string>;
  /** MouseEvent.button values currently held. */
  mouseButtons: ReadonlySet<number>;
  /** Mouse movement since the last frame, pixels. */
  mouseDx: number;
  mouseDy: number;
  /** Wheel delta since the last frame (positive = toward the user / zoom out). */
  wheel: number;
  /** Gamepad button values 0..1 (standard mapping). Empty if no pad. */
  padButtons: ReadonlyArray<number>;
  /** Gamepad axes -1..1 (standard mapping). */
  padAxes: ReadonlyArray<number>;
}

export type Binding =
  | { key: string }
  | { mouseButton: number }
  | { padButton: number; threshold?: number }
  /** Gamepad axis half: value = max(0, axis * sign) after deadzone. */
  | { padAxis: number; sign: 1 | -1 }
  /** Mouse motion (delta actions only): value = movement * scale. */
  | { mouseAxis: 'x' | 'y' | 'wheel'; scale: number }
  /**
   * A named virtual input 0..1 set from outside with `ActionMap.setVirtual` (for example by a pre-update hook
   * that recognises taps, holds, double-taps, chords and toggles). Added for the HUD's control-map layer.
   */
  | { virtual: string };

/** Runs at the start of `ActionMap.update`; may return a replacement RawInput (for example an empty one while a menu is open). */
export type PreUpdateHook = (raw: RawInput, dt: number) => RawInput | void;

export interface ActionDef {
  id: string;
  type: 'button' | 'axis' | 'delta';
  /** button: any of these; axis/delta: contributes positively. */
  bindings: Binding[];
  /** axis/delta: contributes negatively. */
  negative?: Binding[];
  /** delta: multiplier for gamepad axes, units per second at full deflection. */
  padRate?: number;
}

export interface BindingSet {
  /** Gamepad stick deadzone, 0..1. */
  deadzone: number;
  actions: ActionDef[];
}

export const emptyRawInput = (): RawInput => ({
  keys: new Set(), mouseButtons: new Set(), mouseDx: 0, mouseDy: 0, wheel: 0, padButtons: [], padAxes: [],
});

interface ActionRuntime { def: ActionDef; held: boolean; pressed: boolean; released: boolean; value: number }

export class ActionMap {
  private actions = new Map<string, ActionRuntime>();
  private deadzone: number;
  private virtuals = new Map<string, number>();
  private preUpdate: PreUpdateHook[] = [];

  constructor(set: BindingSet) {
    this.deadzone = set.deadzone;
    for (const def of set.actions) {
      if (this.actions.has(def.id)) throw new Error(`duplicate action id "${def.id}"`);
      this.actions.set(def.id, { def, held: false, pressed: false, released: false, value: 0 });
    }
  }

  /** Register more actions at runtime (features add their own). Throws on a duplicate id. */
  add(...defs: ActionDef[]): void {
    for (const def of defs) {
      if (this.actions.has(def.id)) throw new Error(`duplicate action id "${def.id}"`);
      this.actions.set(def.id, { def, held: false, pressed: false, released: false, value: 0 });
    }
  }

  /** Replace an action's bindings at runtime (rebinding UI). */
  rebind(id: string, bindings: Binding[], negative?: Binding[]): void {
    const a = this.mustGet(id);
    a.def = { ...a.def, bindings, negative: negative ?? a.def.negative };
  }

  /** The definition currently in force for an action (read-only view). */
  definition(id: string): Readonly<ActionDef> { return this.mustGet(id).def; }

  /** Change an action's gamepad rate (look sensitivity) without touching its bindings. */
  configure(id: string, patch: { padRate?: number }): void {
    const a = this.mustGet(id);
    a.def = { ...a.def, ...patch };
  }

  /** Gamepad stick deadzone, 0..1. */
  getDeadzone(): number { return this.deadzone; }
  setDeadzone(v: number): void { this.deadzone = Math.max(0, Math.min(0.9, v)); }

  /** Set a virtual input read by `{ virtual: name }` bindings. 0 = released. */
  setVirtual(name: string, value: number): void { this.virtuals.set(name, value); }
  getVirtual(name: string): number { return this.virtuals.get(name) ?? 0; }

  /** Register a hook that sees (and may replace) each frame's raw input before actions are evaluated. Returns a remover. */
  addPreUpdate(fn: PreUpdateHook): () => void {
    this.preUpdate.push(fn);
    return () => { const i = this.preUpdate.indexOf(fn); if (i >= 0) this.preUpdate.splice(i, 1); };
  }

  /** Evaluate all actions against this frame's raw input. Call exactly once per rendered frame. */
  update(raw: RawInput, dt: number): void {
    for (const hook of this.preUpdate) raw = hook(raw, dt) ?? raw;
    for (const a of this.actions.values()) {
      const { def } = a;
      if (def.type === 'button') {
        const held = def.bindings.some((b) => this.digital(b, raw));
        a.pressed = held && !a.held;
        a.released = !held && a.held;
        a.held = held;
        a.value = held ? 1 : 0;
      } else {
        const sum = (bs: Binding[] | undefined): number => {
          let s = 0;
          if (bs) for (const b of bs) s += def.type === 'delta' ? this.delta(b, raw, def.padRate ?? 0, dt) : this.analog(b, raw);
          return s;
        };
        let v = sum(def.bindings) - sum(def.negative);
        if (def.type === 'axis') v = Math.max(-1, Math.min(1, v));
        const held = Math.abs(v) > 1e-6;
        a.pressed = held && !a.held;
        a.released = !held && a.held;
        a.held = held;
        a.value = v;
      }
    }
  }

  held(id: string): boolean { return this.mustGet(id).held; }
  pressed(id: string): boolean { return this.mustGet(id).pressed; }
  released(id: string): boolean { return this.mustGet(id).released; }
  value(id: string): number { return this.mustGet(id).value; }
  has(id: string): boolean { return this.actions.has(id); }
  ids(): string[] { return [...this.actions.keys()]; }

  private mustGet(id: string): ActionRuntime {
    const a = this.actions.get(id);
    if (!a) throw new Error(`unknown action "${id}"`);
    return a;
  }

  private axisValue(raw: RawInput, axis: number, sign: number): number {
    const v = (raw.padAxes[axis] ?? 0) * sign;
    if (v <= this.deadzone) return 0;
    return (v - this.deadzone) / (1 - this.deadzone); // rescale so output starts at 0
  }

  private digital(b: Binding, raw: RawInput): boolean {
    if ('key' in b) return raw.keys.has(b.key);
    if ('mouseButton' in b) return raw.mouseButtons.has(b.mouseButton);
    if ('padButton' in b) return (raw.padButtons[b.padButton] ?? 0) > (b.threshold ?? 0.5);
    if ('padAxis' in b) return this.axisValue(raw, b.padAxis, b.sign) > 0.5;
    if ('virtual' in b) return (this.virtuals.get(b.virtual) ?? 0) > 0.5;
    return false;
  }

  private analog(b: Binding, raw: RawInput): number {
    if ('padAxis' in b) return this.axisValue(raw, b.padAxis, b.sign);
    if ('padButton' in b) return raw.padButtons[b.padButton] ?? 0;
    if ('mouseAxis' in b) return 0;
    if ('virtual' in b) return this.virtuals.get(b.virtual) ?? 0;
    return this.digital(b, raw) ? 1 : 0;
  }

  private delta(b: Binding, raw: RawInput, padRate: number, dt: number): number {
    if ('mouseAxis' in b) return (b.mouseAxis === 'x' ? raw.mouseDx : b.mouseAxis === 'y' ? raw.mouseDy : raw.wheel) * b.scale;
    if ('padAxis' in b) {
      const v = this.axisValue(raw, b.padAxis, b.sign);
      return v * v * padRate * dt; // squared response curve for fine aim
    }
    return (this.digital(b, raw) ? 1 : 0) * padRate * dt;
  }
}

/**
 * Latches button presses between fixed steps, so a tap that happens on a frame with zero
 * fixed steps is still seen by the simulation exactly once.
 */
export class PressLatch {
  private pending = new Set<string>();
  constructor(private readonly ids: string[]) {}
  /** Latch more button actions (features add their own). */
  watch(...ids: string[]): void { for (const id of ids) if (!this.ids.includes(id)) this.ids.push(id); }
  /** Call once per frame after ActionMap.update. */
  capture(map: ActionMap): void { for (const id of this.ids) if (map.pressed(id)) this.pending.add(id); }
  /** Consume inside the fixed step. Returns true once per press. */
  consume(id: string): boolean { return this.pending.delete(id); }
  clear(): void { this.pending.clear(); }
}
