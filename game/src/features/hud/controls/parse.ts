/**
 * Pure parser for the master control map (data/systems/controls.json). Its bindings are written for people
 * ("E (hold = Brim Dial, tap = ASK)", "L3 tap (toggle; option: hold A)"), so this turns each string into
 * gestures the engine can bind, and records everything it had to guess as an issue for the report.
 * No DOM, no engine imports beyond types: unit-tested in tests/hud.
 */
import type { Binding } from '../../../sim/actions';

export type Device = 'kbm' | 'pad';
/** press: held while down. tap: a pulse on release before the hold time. hold: on after hold_s. double: second press. toggle: flips on press. */
export type Mode = 'press' | 'tap' | 'hold' | 'double' | 'toggle';

export interface Gesture {
  /** More than one input means a chord (all held together). */
  inputs: Binding[];
  mode: Mode;
  hold_s?: number;
  /** Extra condition from the text: "while aiming", "weapon drawn", "with direction"... */
  qualifier?: string;
  /** The word "hold" with no duration (held, not a timed hold). Turned into a timed hold when a tap shares the input. */
  bareHold?: boolean;
  /** The fragment this came from. */
  text: string;
}

export interface ControlEntry { action: string; kbm: string; pad: string; owner: string; context: string; note?: string }

export interface ParsedEntry {
  action: string;
  owner: string;
  context: string;
  note?: string;
  kbm: Gesture[];
  pad: Gesture[];
  issues: string[];
}

export interface ControlMap {
  bindings: ControlEntry[];
  unbound_by_default?: string[];
  browser_reserved_never_bind?: string[];
  prompt_rules?: { hold_s?: number };
  options?: { toggle_or_hold?: string[] };
}

/** Standard-mapping gamepad buttons. */
export const PAD = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, View: 8, Menu: 9, L3: 10, R3: 11, Up: 12, Down: 13, Left: 14, Right: 15 } as const;
export const PAD_NAMES: Record<number, string> = Object.fromEntries(Object.entries(PAD).map(([k, v]) => [v, k]));

const KEY_WORDS: Record<string, string> = {
  LeftShift: 'ShiftLeft', Shift: 'ShiftLeft', RightShift: 'ShiftRight', LeftAlt: 'AltLeft', Alt: 'AltLeft', LeftCtrl: 'ControlLeft',
  Ctrl: 'ControlLeft', CapsLock: 'CapsLock', Space: 'Space', Enter: 'Enter', Esc: 'Escape', Escape: 'Escape', Backspace: 'Backspace',
  Tab: 'Tab', Backquote: 'Backquote',
};
const MOUSE_WORDS: Record<string, number> = { LMB: 0, RMB: 2, Mouse3: 1, Mouse4: 3, Mouse5: 4 };

/** Convert one word to inputs for a device, or null if it is not an input word. */
export function wordToInputs(word: string, device: Device): Binding[] | null {
  const w = word.replace(/[.:]+$/, '');
  if (device === 'kbm') {
    if (KEY_WORDS[w]) return [{ key: KEY_WORDS[w]! }];
    if (MOUSE_WORDS[w] !== undefined) return [{ mouseButton: MOUSE_WORDS[w]! }];
    if (/^[A-Z]$/.test(w)) return [{ key: `Key${w}` }];
    if (/^[0-9]$/.test(w)) return [{ key: `Digit${w}` }];
    if (/^F([1-9]|1[0-2])$/.test(w)) return [{ key: w }];
    if (w === 'MouseWheel') return [{ mouseAxis: 'wheel', scale: 1 }];
    if (w === 'Mouse') return [{ mouseAxis: 'x', scale: 1 }, { mouseAxis: 'y', scale: 1 }];
    if (w === 'WASD') return ['W', 'A', 'S', 'D'].map((k) => ({ key: `Key${k}` }));
    if (w === 'arrows') return ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].map((key) => ({ key }));
    return null;
  }
  if (w in PAD && !['Up', 'Down', 'Left', 'Right'].includes(w)) return [{ padButton: PAD[w as keyof typeof PAD] }];
  if (['Up', 'Down', 'Left', 'Right'].includes(w)) return [{ padButton: PAD[w as 'Up'] }];
  if (w === 'LS') return [{ padAxis: 0, sign: 1 }, { padAxis: 0, sign: -1 }, { padAxis: 1, sign: 1 }, { padAxis: 1, sign: -1 }];
  if (w === 'RS') return [{ padAxis: 2, sign: 1 }, { padAxis: 2, sign: -1 }, { padAxis: 3, sign: 1 }, { padAxis: 3, sign: -1 }];
  if (w === 'D-pad') return [PAD.Up, PAD.Down, PAD.Left, PAD.Right].map((padButton) => ({ padButton }));
  return null;
}

const isStick = (b: Binding[]): boolean => b.length === 4 && 'padAxis' in b[0]!;
const isMulti = (word: string, b: Binding[]): boolean => b.length > 1 && !isStick(b) && word !== 'Mouse';

/** Split on top-level separators, keeping parenthesised text attached to its fragment. */
function splitTop(s: string, seps: RegExp): string[] {
  const out: string[] = [];
  let depth = 0, cur = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c === '(') depth++;
    if (c === ')') depth = Math.max(0, depth - 1);
    if (depth === 0) {
      const m = s.slice(i).match(seps);
      if (m && m.index === 0) { out.push(cur); cur = ''; i += m[0].length - 1; continue; }
    }
    cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}

interface Frag { inputs: Binding[] | null; multi: boolean; mode: Mode; hold_s?: number; bareHold?: boolean; qualifier: string[]; text: string; chordWithModifier?: Binding }

function parseFragment(text: string, device: Device): Frag {
  const paren = [...text.matchAll(/\(([^)]*)\)/g)].map((m) => m[1]!.trim());
  let main = text.replace(/\([^)]*\)/g, ' ').trim();
  const qualifier: string[] = [];
  // "label = binding" or "binding = label"
  if (main.includes('=')) {
    const [l, r] = main.split('=').map((x) => x.trim()) as [string, string];
    const lw = l.split(/\s+/).some((w) => wordToInputs(w, device));
    const rw = r.split(/\s+/).some((w) => wordToInputs(w, device));
    if (lw || (!rw && /\b(tap|hold|double)/.test(l))) { main = l; qualifier.push(r); } else { main = r; qualifier.push(l); }
  }
  let mode: Mode = 'press';
  let hold_s: number | undefined;
  let bareHold = false;
  const holdM = main.match(/hold\s+(?:([A-Za-z][\w-]*)\s+)?([\d.]+)\s*s\b/);
  if (holdM) { mode = 'hold'; hold_s = Number(holdM[2]); main = main.replace(holdM[0], ` ${holdM[1] ?? ''} `); }
  else if (/\bhold\b/.test(main)) { bareHold = true; main = main.replace(/\bhold\b/, ' '); }
  if (/double-(tap|click)/.test(main)) { mode = 'double'; main = main.replace(/double-(tap|click)/, ' '); }
  if (/\btap\b/.test(main)) { mode = mode === 'press' ? 'tap' : mode; main = main.replace(/\btap\b/, ' '); }
  if (/\btoggle\b/.test(main)) { mode = 'toggle'; main = main.replace(/\btoggle\b/, ' '); }
  if (mode === 'tap' && paren.some((p) => /^toggle\b/.test(p))) mode = 'toggle';
  for (const p of paren) {
    if (/while aiming|not aiming|weapon drawn|no weapon|enemy within|melee|fists|while galloping|halt or walk|on foot|optional mode|needs waypoint/.test(p)) qualifier.push(p);
  }
  // inputs: words, "D-pad X" pairs and "A + B" chords
  const chordParts = main.split(/\s*\+\s*/);
  const words = (part: string) => part.replace(/D-pad\s+(Up|Down|Left|Right)/g, '$1').split(/\s+/).filter(Boolean);
  let inputs: Binding[] | null = null;
  let multi = false;
  let chordWithModifier: Binding | undefined;
  if (chordParts.length > 1) {
    const sides = chordParts.map((p) => words(p).flatMap((w) => wordToInputs(w, device) ?? []));
    const nonWords = chordParts.filter((_, i) => sides[i]!.length === 0);
    if (nonWords.length) qualifier.push(`with ${nonWords.join(', ')}`);
    inputs = sides.filter((s) => s.length).map((s) => s[0]!);
    if (inputs.length > 1) chordWithModifier = inputs[0];
    if (!inputs.length) inputs = null;
  } else {
    const found: Binding[] = [];
    for (const w of words(main)) {
      const b = wordToInputs(w, device);
      if (!b) { if (/^[a-z]/.test(w) && !/^(s|and|on|the|a|of|while)$/.test(w)) qualifier.push(w); continue; }
      if (isMulti(w, b) || found.length) multi = true;
      found.push(...b);
    }
    if (found.length) inputs = found;
  }
  if (/\balternate\b/.test(text)) qualifier.push('alternate');
  return { inputs, multi, mode, hold_s, bareHold, qualifier: [...new Set(qualifier)], text, chordWithModifier };
}

const sameBinding = (a: Binding, b: Binding): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Parse one device string into gestures. */
export function parseDeviceString(raw: string, device: Device, issues: string[]): Gesture[] {
  const s = raw.trim();
  if (!s || s === '-') return [];
  if (/^pocket wheel/.test(s)) return [{ inputs: [{ virtual: 'pocket' }], mode: 'press', qualifier: 'pocket wheel (LB hold, no weapon drawn)', text: s }];
  if (/^pause menu tab/.test(s)) return [{ inputs: [{ virtual: 'menu_tab' }], mode: 'press', qualifier: 'pause menu tab', text: s }];
  // "Tab: tap = last weapon, hold = ..." and "Draw Points: 1/2 sidearms, ..."
  let prefixInputs: Binding[] | null = null;
  let body = s;
  const colon = s.match(/^([^:(]+):\s*(.*)$/);
  if (colon) {
    const pre = parseFragment(colon[1]!, device);
    prefixInputs = pre.inputs;
    body = colon[2]!;
  }
  const frags = splitTop(body, /^(\s*\/\s*|\s*,\s*|\s*;\s*|\s+or\s+)/).map((f) => parseFragment(f, device));
  const out: Gesture[] = [];
  let last: Binding[] | null = prefixInputs;
  let modifier: Binding | undefined;
  for (const f of frags) {
    let inputs = f.inputs;
    if (!inputs) {
      if (last) inputs = last; // "hold = brake", "right alternate": the previous input carries
      else { issues.push(`${device}: no input recognised in "${f.text}"`); continue; }
    } else if (modifier && !f.chordWithModifier && inputs.length === 1) {
      inputs = [modifier, inputs[0]!]; // "LeftAlt + A / D": the modifier carries to D
    }
    if (f.chordWithModifier) modifier = f.chordWithModifier;
    last = inputs;
    const qualifier = f.qualifier.length ? f.qualifier.join('; ') : undefined;
    if (f.multi && !f.chordWithModifier) {
      // "W A S D", "8 9 0", "1/2": separate alternatives, not a chord
      for (const b of inputs) out.push({ inputs: [b], mode: f.mode, hold_s: f.hold_s, bareHold: f.bareHold || undefined, qualifier, text: f.text });
    } else if (isStick(inputs) || (inputs.length === 2 && 'mouseAxis' in inputs[0]!)) {
      out.push({ inputs, mode: 'press', qualifier, text: f.text }); // a whole stick or the mouse: an analogue source, not a chord
    } else {
      out.push({ inputs, mode: f.mode, hold_s: f.hold_s, bareHold: f.bareHold || undefined, qualifier, text: f.text });
    }
  }
  // de-duplicate identical gestures
  return out.filter((g, i) => out.findIndex((o) => o.mode === g.mode && o.hold_s === g.hold_s && o.inputs.length === g.inputs.length && o.inputs.every((b, j) => sameBinding(b, g.inputs[j]!))) === i);
}

/** Parse the whole control map. Timed holds replace bare "hold" where a tap shares the input in the same context. */
export function parseControlMap(map: ControlMap): ParsedEntry[] {
  const defaultHold = map.prompt_rules?.hold_s ?? 0.4;
  const entries: ParsedEntry[] = map.bindings.map((b) => {
    const issues: string[] = [];
    const kbm = parseDeviceString(b.kbm, 'kbm', issues);
    const pad = parseDeviceString(b.pad, 'pad', issues);
    if (!kbm.length) issues.push('no keyboard/mouse binding');
    if (!pad.length) issues.push('no gamepad binding');
    return { action: b.action, owner: b.owner, context: b.context, note: b.note, kbm, pad, issues };
  });
  const key = (g: Gesture) => JSON.stringify(g.inputs);
  for (const dev of ['kbm', 'pad'] as const) {
    for (const e of entries) {
      for (const g of e[dev]) {
        if (!g.bareHold) continue;
        const tapSibling = entries.some((o) => contextsOverlap(o.context, e.context) && o[dev].some((t) => t !== g && t.mode === 'tap' && key(t) === key(g)));
        if (tapSibling) {
          g.mode = 'hold';
          g.hold_s = defaultHold;
          e.issues.push(`${dev}: "${g.text}" says hold with no duration while a tap shares the input; using ${defaultHold} s (prompt_rules.hold_s)`);
        }
      }
    }
  }
  return entries;
}

/**
 * Do two contexts apply at the same time? 'any' overlaps the play contexts; aiming and melee are sub-contexts
 * of on_foot (reported separately as intended sharing). Modal layers and menus take input exclusively.
 */
export function contextsOverlap(a: string, b: string): boolean {
  if (a === b) return true;
  const exclusive = (c: string) => c === 'menu' || c.startsWith('modal_');
  if (exclusive(a) || exclusive(b)) return false;
  if (a === 'any' || b === 'any') return true;
  const parent = (c: string) => (c === 'aiming' || c === 'melee' ? 'on_foot' : c);
  return parent(a) === parent(b);
}

export function bindingLabel(b: Binding): string {
  if ('key' in b) return b.key;
  if ('mouseButton' in b) return `Mouse${b.mouseButton}`;
  if ('padButton' in b) return PAD_NAMES[b.padButton] ?? `Pad${b.padButton}`;
  if ('padAxis' in b) return `Axis${b.padAxis}${b.sign > 0 ? '+' : '-'}`;
  if ('mouseAxis' in b) return `Mouse-${b.mouseAxis}`;
  return `virtual:${b.virtual}`;
}

export function gestureLabel(g: Gesture): string {
  const ins = g.inputs.map(bindingLabel).join('+');
  const m = g.mode === 'press' ? '' : g.mode === 'hold' ? ` hold ${g.hold_s}s` : ` ${g.mode}`;
  return ins + m;
}
