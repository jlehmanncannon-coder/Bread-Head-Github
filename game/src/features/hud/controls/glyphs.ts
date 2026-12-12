/**
 * Glyph mapping: which key cap or button to draw for a binding. Pure; the DOM side (ui/glyph.ts) draws them in CSS.
 * Pad styles: 'xbox' uses letter labels (the control map is written in them), 'ps' uses the shape family.
 */
import type { Binding } from '../../../sim/actions';
import type { Gesture } from './parse';

export type PadStyle = 'xbox' | 'ps';
export type GlyphKind = 'key' | 'mouse' | 'wheel' | 'mousemove' | 'face' | 'shoulder' | 'trigger' | 'stick' | 'dpad' | 'small' | 'virtual';

export interface GlyphDesc {
  kind: GlyphKind;
  /** Text printed on the glyph (may be empty when the shape says it all). */
  label: string;
  /** Variant for CSS: mouse button (l, r, m, 4, 5), d-pad arm (up, down...), face (a, b, x, y), ps shape (cross...). */
  variant?: string;
  /** Wider key cap (Space, Shift...). */
  wide?: boolean;
}

const KEY_LABELS: Record<string, string> = {
  ShiftLeft: 'Shift', ShiftRight: 'Shift', AltLeft: 'Alt', AltRight: 'Alt', ControlLeft: 'Ctrl', ControlRight: 'Ctrl',
  Space: 'Space', Enter: 'Enter', Escape: 'Esc', Backspace: 'Back', Tab: 'Tab', CapsLock: 'Caps', Backquote: '`',
  BracketLeft: '[', BracketRight: ']', Minus: '−', Equal: '=', Semicolon: ';', Quote: "'", Comma: ',', Period: '.',
  Slash: '/', Backslash: '\\', ArrowUp: '▲', ArrowDown: '▼', ArrowLeft: '◀', ArrowRight: '▶',
  Delete: 'Del', Insert: 'Ins', Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn',
};
const WIDE = new Set(['Space', 'ShiftLeft', 'ShiftRight', 'CapsLock', 'Enter', 'Backspace', 'Tab', 'ControlLeft', 'ControlRight', 'Escape', 'AltLeft', 'AltRight']);

export function keyLabel(code: string): string {
  if (KEY_LABELS[code]) return KEY_LABELS[code]!;
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (/^Numpad/.test(code)) return `N${code.slice(6)}`;
  return code;
}

const FACE_XBOX = ['A', 'B', 'X', 'Y'];
const FACE_PS = ['cross', 'circle', 'square', 'triangle'];
const PS_NAMES: Record<number, string> = { 4: 'L1', 5: 'R1', 6: 'L2', 7: 'R2', 8: 'Pad', 9: 'Opt', 10: 'L3', 11: 'R3' };
const XB_NAMES: Record<number, string> = { 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'View', 9: 'Menu', 10: 'L3', 11: 'R3' };

export function bindingGlyph(b: Binding, style: PadStyle): GlyphDesc {
  if ('key' in b) return { kind: 'key', label: keyLabel(b.key), wide: WIDE.has(b.key) };
  if ('mouseButton' in b) return { kind: 'mouse', label: '', variant: ['l', 'm', 'r', '4', '5'][b.mouseButton] ?? String(b.mouseButton) };
  if ('mouseAxis' in b) return b.mouseAxis === 'wheel' ? { kind: 'wheel', label: '' } : { kind: 'mousemove', label: '' };
  if ('padButton' in b) {
    const n = b.padButton;
    if (n <= 3) return style === 'ps' ? { kind: 'face', label: '', variant: FACE_PS[n] } : { kind: 'face', label: FACE_XBOX[n]!, variant: FACE_XBOX[n]!.toLowerCase() };
    if (n === 4 || n === 5) return { kind: 'shoulder', label: (style === 'ps' ? PS_NAMES : XB_NAMES)[n]!, variant: n === 4 ? 'l' : 'r' };
    if (n === 6 || n === 7) return { kind: 'trigger', label: (style === 'ps' ? PS_NAMES : XB_NAMES)[n]!, variant: n === 6 ? 'l' : 'r' };
    if (n === 10 || n === 11) return { kind: 'stick', label: n === 10 ? 'L' : 'R', variant: 'click' };
    if (n >= 12 && n <= 15) return { kind: 'dpad', label: '', variant: ['up', 'down', 'left', 'right'][n - 12] };
    return { kind: 'small', label: (style === 'ps' ? PS_NAMES : XB_NAMES)[n] ?? `B${n}` };
  }
  if ('padAxis' in b) return { kind: 'stick', label: b.padAxis < 2 ? 'L' : 'R', variant: b.padAxis % 2 === 0 ? (b.sign > 0 ? 'right' : 'left') : (b.sign > 0 ? 'down' : 'up') };
  return { kind: 'virtual', label: b.virtual.startsWith('pocket') ? 'Pocket' : b.virtual.startsWith('menu') ? 'Menu tab' : b.virtual };
}

/** Glyphs for a gesture (a chord gives several) plus the word printed after them. */
export function gestureGlyphs(gs: Gesture, style: PadStyle): { glyphs: GlyphDesc[]; mode: string } {
  const isStick = gs.inputs.length === 4 && 'padAxis' in gs.inputs[0]!;
  const isMouse = gs.inputs.length === 2 && 'mouseAxis' in gs.inputs[0]!;
  const glyphs = isStick ? [{ kind: 'stick' as const, label: (gs.inputs[0] as { padAxis: number }).padAxis < 2 ? 'L' : 'R' }]
    : isMouse ? [{ kind: 'mousemove' as const, label: '' }]
    : gs.inputs.map((b) => bindingGlyph(b, style));
  const mode = gs.mode === 'hold' ? 'hold' : gs.mode === 'double' ? '×2' : gs.mode === 'toggle' ? 'toggle' : gs.mode === 'tap' ? '' : '';
  return { glyphs, mode };
}

/** Which device a raw input event belongs to. */
export function detectPadStyle(id: string): PadStyle {
  return /054c|playstation|dualshock|dualsense|wireless controller/i.test(id) ? 'ps' : 'xbox';
}
