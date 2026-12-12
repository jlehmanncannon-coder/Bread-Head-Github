/**
 * Evaluates taps, timed holds, double-taps, chords and toggles from raw input, once per frame, before the
 * ActionMap reads them as virtual inputs. Pure (takes a RawInput), unit-tested.
 *
 * - press (chord): on while every input is held.
 * - hold: on once held for hold_s, until release.
 * - tap: a one-frame pulse on release if released before tapMax_s (when a hold shares the input); with no such
 *   hold it pulses on press, so there is no added latency.
 * - double: on while held after a second press within 0.3 s.
 * - toggle: flips on each press.
 * A chord that fires "consumes" its member inputs: their taps, holds and toggles stay quiet until released.
 */
import type { Binding, RawInput } from '../../../sim/actions';
import type { GestureSpec } from './plan';

export const DOUBLE_WINDOW_S = 0.3;

export function digitalOf(b: Binding, raw: RawInput, deadzone: number): boolean {
  if ('key' in b) return raw.keys.has(b.key);
  if ('mouseButton' in b) return raw.mouseButtons.has(b.mouseButton);
  if ('padButton' in b) return (raw.padButtons[b.padButton] ?? 0) > (b.threshold ?? (b.padButton === 6 || b.padButton === 7 ? 0.3 : 0.5));
  if ('padAxis' in b) {
    const v = (raw.padAxes[b.padAxis] ?? 0) * b.sign;
    return v > deadzone && (v - deadzone) / (1 - deadzone) > 0.5;
  }
  return false;
}

interface St { held: boolean; t: number; lastPress: number; second: boolean; toggled: boolean; consumed: boolean; pulse: boolean; out: number }

export class GestureEvaluator {
  private st: St[];
  private now = 0;
  constructor(readonly specs: GestureSpec[]) {
    this.st = specs.map(() => ({ held: false, t: 0, lastPress: -1, second: false, toggled: false, consumed: false, pulse: false, out: 0 }));
  }

  /** Advance one frame; returns name -> value for every spec. */
  step(raw: RawInput, dt: number, deadzone: number, out: Map<string, number> = new Map()): Map<string, number> {
    this.now += dt;
    const consumed = new Set<string>();
    // chords first, so they can consume their members
    this.specs.forEach((s, i) => {
      if (s.inputs.length < 2 || s.mode !== 'press') return;
      const all = s.inputs.every((b) => digitalOf(b, raw, deadzone));
      this.st[i]!.out = all ? 1 : 0;
      if (all) for (const b of s.inputs) consumed.add(JSON.stringify(b));
    });
    this.specs.forEach((s, i) => {
      const st = this.st[i]!;
      if (s.inputs.length >= 2 && s.mode === 'press') { out.set(s.name, st.out); return; }
      const held = s.inputs.every((b) => digitalOf(b, raw, deadzone));
      if (s.inputs.some((b) => consumed.has(JSON.stringify(b)))) st.consumed = true;
      const pressed = held && !st.held;
      const released = !held && st.held;
      if (pressed) { st.t = 0; st.second = this.now - st.lastPress <= DOUBLE_WINDOW_S; st.lastPress = this.now; }
      else if (held) st.t += dt;
      let v = 0;
      if (!st.consumed) {
        switch (s.mode) {
          case 'hold': v = held && st.t >= s.hold_s ? 1 : 0; break;
          case 'tap':
            if (s.tapMax_s > 0) v = released && st.t < s.tapMax_s ? 1 : 0;
            else v = pressed ? 1 : 0;
            break;
          case 'double': v = held && st.second ? 1 : 0; break;
          case 'toggle': if (pressed) st.toggled = !st.toggled; v = st.toggled ? 1 : 0; break;
          default: v = held ? 1 : 0;
        }
      } else if (s.mode === 'toggle') v = st.toggled ? 1 : 0;
      if (!held && released) st.consumed = false;
      if (!held && !released) st.consumed = false;
      st.held = held;
      out.set(s.name, v);
    });
    return out;
  }

  /** Clear toggles and timers (on rebinding, or when a menu takes input). */
  reset(): void { for (const st of this.st) { st.held = false; st.t = 0; st.toggled = false; st.consumed = false; } }
}
