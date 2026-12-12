/**
 * From the parsed control map to engine actions: which ids to register, which existing engine actions to rebind,
 * the expansions of compound entries ("1 / 2 / 3" becomes fib_choice_1..3), the gesture virtuals for taps,
 * holds, double-taps, chords and toggles, and the conflict analysis. Pure: unit-tested in tests/hud.
 */
import type { ActionDef, Binding } from '../../../sim/actions';
import { bindingLabel, contextsOverlap, gestureLabel, type ControlMap, type Gesture, type Mode, type ParsedEntry, parseControlMap } from './parse';

export interface PlannedAction {
  id: string;
  /** The control-map action this came from ('engine' for engine-only actions). */
  source: string;
  type: 'button' | 'axis' | 'delta';
  context: string;
  owner: string;
  kbm: Gesture[];
  pad: Gesture[];
  /** axis/delta: the negative side. */
  kbmNeg?: Gesture[];
  padNeg?: Gesture[];
  /** A compound parent registered for completeness (its children carry the real meanings). */
  union?: boolean;
  /** Shown in the controls screen. */
  label: string;
}

/** Control-map ids that the engine already has under another name. */
export const ENGINE_ALIASES: Record<string, string> = {
  jump_vault_climb: 'jump',
  crouch_slide_dive_under: 'crouch',
  walk_toggle: 'walk',
  camera_toggle: 'toggle_camera',
  shoulder_swap: 'toggle_shoulder',
};

/** Engine-only actions (not in the control map) and the context they live in. */
export const ENGINE_ONLY: Record<string, { context: string; label: string }> = {
  zoom: { context: 'on_foot', label: 'Camera zoom' },
  toggle_fly: { context: 'dev', label: 'Fly camera (dev)' },
  toggle_debug: { context: 'dev', label: 'Debug overlay (dev)' },
  toggle_console: { context: 'dev', label: 'Console (dev)' },
  fly_up: { context: 'fly', label: 'Fly up (dev)' },
  fly_down: { context: 'fly', label: 'Fly down (dev)' },
  time_forward: { context: 'dev', label: 'Time +1 h (dev)' },
  time_back: { context: 'dev', label: 'Time −1 h (dev)' },
};

const LABELS: Record<string, string> = {
  move_x: 'Move left / right', move_y: 'Move forward / back', look_x: 'Look left / right', look_y: 'Look up / down',
  jump: 'Jump / vault / climb', crouch: 'Crouch / slide', walk: 'Walk', sprint: 'Sprint', toggle_camera: 'First / third person',
  toggle_shoulder: 'Swap shoulder', take_cover: 'Duck behind', palaver: 'Palaver', use_mount: 'Use / mount',
  dive_roll: 'Dive roll', grapple_hogtie: 'Grapple / hogtie', bandana: 'Bandana', emote_wheel: 'Emotes', lantern: 'Lantern',
  binoculars: 'Binoculars', fire: 'Fire', aim: 'Aim', reload: 'Reload', holster: 'Holster', hands_up: 'Hands up',
  weapon_last: 'Last weapon', weapon_glance: 'Draw Points glance', focus_ability: 'The Gilded Hour', alt_fire: 'Alt-fire',
  alt_reload_ammo_type: 'Ammunition type', quick_melee: 'Quick melee', steady_breath: 'Steady breath', manual_cock: 'Cock hammer',
  pocket_wheel: 'Pocket wheel', horse_whistle: 'Whistle for horse', horse_panel: 'Horse', pedigree_book: 'Pedigree book',
  horse_menu: 'Horse menu', map: 'Map', journal: 'Journal', satchel: 'Satchel', pause: 'Pause', reflex_stifle: 'Stifle',
  reflex_indulge: 'Indulge', menu_confirm: 'Confirm', menu_back: 'Back', menu_secondary: 'Secondary', menu_details: 'Details',
  mounted_spur: 'Spur (gait up)', mounted_spur_push: 'Spur (push)', mounted_jump: 'Horse jump', mounted_brake: 'Rein in',
  mounted_cruise: 'Cruise', mounted_dismount: 'Dismount', mounted_cinematic_travel: 'Ride to waypoint', mounted_calm: 'Calm horse',
  mounted_pat: 'Pat horse', mounted_gait_wheel: 'Gait', mounted_pace_steer: 'Pace and steer', train_throttle: 'Throttle',
  train_brake: 'Brake', train_reverser: 'Reverser', train_whistle: 'Train whistle', train_shovel: 'Shovel coal',
  train_junction: 'Junction', weapon_cycle: 'Cycle weapons', zero_up: 'Sight up', zero_down: 'Sight down',
};
export const actionLabel = (id: string): string =>
  LABELS[id] ?? ENGINE_ONLY[id]?.label ?? id.replace(/_(\d)$/, ' $1').split('_').map((w, i) => (i ? w : w[0]!.toUpperCase() + w.slice(1))).join(' ');

const g = (inputs: Binding[], mode: Mode = 'press', extra: Partial<Gesture> = {}): Gesture => ({ inputs, mode, text: extra.text ?? '', ...extra });
const pick = (gs: Gesture[], pred: (b: Binding) => boolean): Gesture[] => gs.filter((x) => x.inputs.length === 1 && pred(x.inputs[0]!));
const isKey = (k: string) => (b: Binding) => 'key' in b && b.key === k;
const isPadBtn = (n: number) => (b: Binding) => 'padButton' in b && b.padButton === n;
const stickHalf = (axis: number, sign: 1 | -1): Gesture => g([{ padAxis: axis, sign }]);

/** Split a compound entry into the actions features actually read. Returns null to use the entry as one button. */
function expand(e: ParsedEntry): PlannedAction[] | null {
  const base = { source: e.action, context: e.context, owner: e.owner };
  const btn = (id: string, kbm: Gesture[], pad: Gesture[]): PlannedAction => ({ ...base, id, type: 'button', kbm, pad, label: actionLabel(id) });
  switch (e.action) {
    case 'move':
    case 'look':
      return []; // handled with the engine axes
    case 'weapon_slots': {
      const digits = e.kbm.filter((x) => 'key' in x.inputs[0]! && /^Digit/.test((x.inputs[0] as { key: string }).key));
      const out = digits.map((d, i) => btn(`weapon_slot_${i + 1}`, [d], []));
      const pad = ['Right', 'Up', 'Left'] as const;
      const padNames = ['draw_point_sidearms', 'draw_point_long_guns', 'draw_point_throwables'];
      pad.forEach((_, i) => { const p = e.pad[i]; if (p) out.push(btn(padNames[i]!, [], [p])); });
      const wheel = e.kbm.find((x) => 'mouseAxis' in x.inputs[0]!);
      if (wheel) out.push({ ...base, id: 'weapon_cycle', type: 'delta', kbm: [g([{ mouseAxis: 'wheel', scale: 1 / 120 }], 'press', { qualifier: wheel.qualifier, text: wheel.text })], pad: [], label: actionLabel('weapon_cycle') });
      return out;
    }
    case 'quick_items':
      return e.kbm.map((k, i) => btn(`quick_item_${i + 1}`, [k], e.pad));
    case 'fib_choice':
      return e.kbm.map((k, i) => btn(`fib_choice_${i + 1}`, [k], e.pad[i] ? [e.pad[i]!] : []));
    case 'menu_nav': {
      const dirs: [string, string[], number][] = [['up', ['KeyW', 'ArrowUp'], 12], ['left', ['KeyA', 'ArrowLeft'], 14], ['down', ['KeyS', 'ArrowDown'], 13], ['right', ['KeyD', 'ArrowRight'], 15]];
      const sticks: Record<string, Gesture> = { up: stickHalf(1, -1), down: stickHalf(1, 1), left: stickHalf(0, -1), right: stickHalf(0, 1) };
      return dirs.map(([d, keys, pb]) => btn(`menu_${d}`, e.kbm.filter((x) => keys.some((k) => isKey(k)(x.inputs[0]!))), [...pick(e.pad, isPadBtn(pb)), sticks[d]!]));
    }
    case 'menu_tabs':
      return [btn('menu_tab_prev', e.kbm.slice(0, 1), e.pad.slice(0, 1)), btn('menu_tab_next', e.kbm.slice(1, 2), e.pad.slice(1, 2))];
    case 'melee_punch_guard':
      return [btn('melee_punch', e.kbm.slice(0, 1), e.pad.slice(0, 1)), btn('melee_guard', e.kbm.slice(1, 2), e.pad.slice(1, 2))];
    case 'struggle':
      return [btn('struggle_left', pick(e.kbm, isKey('KeyA')), [stickHalf(0, -1)]), btn('struggle_right', pick(e.kbm, isKey('KeyD')), [stickHalf(0, 1)])];
    case 'zero_up_down': {
      const out = [btn('zero_up', [], pick(e.pad, isPadBtn(12))), btn('zero_down', [], pick(e.pad, isPadBtn(13)))];
      const wheel = e.kbm.find((x) => 'mouseAxis' in x.inputs[0]!);
      if (wheel) out.push({ ...base, id: 'zero_wheel', type: 'delta', kbm: [g([{ mouseAxis: 'wheel', scale: 1 / 120 }], 'press', { qualifier: wheel.qualifier, text: wheel.text })], pad: [], label: 'Sight up / down (wheel)' });
      return out;
    }
    case 'mounted_sidestep':
      return [btn('mounted_sidestep_left', e.kbm.slice(0, 1), e.pad.slice(0, 1)), btn('mounted_sidestep_right', e.kbm.slice(1, 2), e.pad.slice(1, 2))];
    case 'mounted_calm_pat':
      return [btn('mounted_calm', e.kbm.filter((x) => x.mode === 'hold'), e.pad.filter((x) => x.mode === 'hold')), btn('mounted_pat', e.kbm.filter((x) => x.mode === 'tap'), e.pad.filter((x) => x.mode === 'tap'))];
    case 'mounted_spur':
      return [btn('mounted_spur', e.kbm.filter((x) => x.mode === 'tap'), e.pad.filter((x) => x.mode === 'tap')), btn('mounted_spur_push', e.kbm.filter((x) => x.mode === 'hold'), e.pad.filter((x) => x.mode === 'hold'))];
    case 'weapon_wheel':
      return [btn('weapon_last', e.kbm.filter((x) => x.mode === 'tap'), []), btn('weapon_glance', e.kbm.filter((x) => x.mode === 'hold'), [])];
    case 'holster': {
      // "X (hold 1 s = hands up)": the hold lives in a parenthesis, so the tap becomes holster and the hold hands_up
      const x = e.kbm[0];
      const kbmTap = x ? [{ ...x, mode: 'tap' as Mode }] : [];
      const kbmHold = x ? [{ ...x, mode: 'hold' as Mode, hold_s: 1, qualifier: 'hands up' }] : [];
      return [btn('holster', kbmTap, []), btn('hands_up', kbmHold, e.pad.filter((p) => p.mode === 'hold'))];
    }
    case 'train_throttle':
      return [{ ...base, id: 'train_throttle', type: 'axis', kbm: e.kbm.slice(0, 1), kbmNeg: e.kbm.slice(1, 2), pad: e.pad.slice(0, 1), padNeg: e.pad.slice(1, 2), label: actionLabel('train_throttle') }];
    default:
      return null;
  }
}

export interface EngineDefs { actions: ActionDef[] }

export interface Plan {
  actions: PlannedAction[];
  byId: Map<string, PlannedAction>;
  /** control-map id -> engine ids it became */
  resolved: Map<string, string[]>;
  parsed: ParsedEntry[];
  /** What changed on engine actions that already existed. */
  rebinds: { id: string; removed: string[]; added: string[] }[];
  /** Presses turned into taps because a timed hold shares the input. */
  tapped: string[];
}

export interface PlanOptions {
  /** Look sensitivities (mouse scale per pixel, pad rates) carried from the engine defaults and settings. */
  mouseScale?: number;
  padRateX?: number;
  padRateY?: number;
  /** Actions whose primary press binding becomes a toggle (settings: toggle instead of hold). */
  toggles?: Partial<Record<'sprint' | 'crouch' | 'aim' | 'walk', boolean>>;
  /** Player rebinding: replaces an action's gestures for one device. */
  overrides?: Record<string, { kbm?: Gesture[]; pad?: Gesture[] }>;
}

/** Build the full plan. `engine` is the engine's current action list (ids and bindings). */
export function buildPlan(map: ControlMap, engine: ActionDef[], opts: PlanOptions = {}): Plan {
  const parsed = parseControlMap(map);
  const actions: PlannedAction[] = [];
  const resolved = new Map<string, string[]>();
  const engineIds = new Set(engine.map((a) => a.id));
  const entry = (id: string) => parsed.find((p) => p.action === id);

  // movement and look axes
  const move = entry('move');
  if (move) {
    const [w, a, s, d] = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].map((k) => pick(move.kbm, isKey(k)));
    actions.push({ id: 'move_x', source: 'move', type: 'axis', context: move.context, owner: move.owner, kbm: d!, kbmNeg: a!, pad: [stickHalf(0, 1)], padNeg: [stickHalf(0, -1)], label: actionLabel('move_x') });
    actions.push({ id: 'move_y', source: 'move', type: 'axis', context: move.context, owner: move.owner, kbm: w!, kbmNeg: s!, pad: [stickHalf(1, -1)], padNeg: [stickHalf(1, 1)], label: actionLabel('move_y') });
    resolved.set('move', ['move_x', 'move_y']);
  }
  const look = entry('look');
  if (look) {
    const ms = opts.mouseScale ?? 0.0022;
    actions.push({ id: 'look_x', source: 'look', type: 'delta', context: look.context, owner: look.owner, kbm: [g([{ mouseAxis: 'x', scale: ms }])], pad: [stickHalf(2, 1)], padNeg: [stickHalf(2, -1)], label: actionLabel('look_x') });
    actions.push({ id: 'look_y', source: 'look', type: 'delta', context: look.context, owner: look.owner, kbm: [g([{ mouseAxis: 'y', scale: ms }])], pad: [stickHalf(3, 1)], padNeg: [stickHalf(3, -1)], label: actionLabel('look_y') });
    resolved.set('look', ['look_x', 'look_y']);
  }

  for (const e of parsed) {
    if (e.action === 'move' || e.action === 'look') continue;
    const ex = expand(e);
    const ids: string[] = [];
    if (ex) {
      for (const a of ex) { actions.push(a); ids.push(a.id); }
      // the compound parent is registered too, as the union, so every control-map id exists
      if (!ex.some((a) => a.id === e.action)) {
        actions.push({ id: e.action, source: e.action, type: 'button', context: e.context, owner: e.owner, kbm: e.kbm.filter((x) => !('mouseAxis' in x.inputs[0]!)), pad: e.pad, union: true, label: actionLabel(e.action) });
        ids.push(e.action);
      }
    } else {
      const id = ENGINE_ALIASES[e.action] ?? e.action;
      actions.push({ id, source: e.action, type: 'button', context: e.context, owner: e.owner, kbm: e.kbm, pad: e.pad, label: actionLabel(id) });
      ids.push(id);
    }
    resolved.set(e.action, ids);
  }

  // settings: toggle instead of hold
  for (const [id, o] of Object.entries(opts.overrides ?? {})) {
    const a = actions.find((x) => x.id === id);
    if (!a) continue;
    if (o.kbm) a.kbm = o.kbm.map((x) => ({ ...x, inputs: [...x.inputs] }));
    if (o.pad) a.pad = o.pad.map((x) => ({ ...x, inputs: [...x.inputs] }));
  }
  const toggles = opts.toggles ?? {};
  for (const [id, on] of Object.entries(toggles)) {
    const a = actions.find((x) => x.id === id);
    if (!a) continue;
    // keyboard always; the pad too for crouch (spec 20.1 "Crouch (toggle)"); pad sprint is a toggle in the map already
    const lists = id === 'crouch' || id === 'aim' ? [a.kbm, a.pad] : [a.kbm];
    for (const list of lists) for (const gs of list) {
      if (gs.inputs.length !== 1 || 'padAxis' in gs.inputs[0]! || 'virtual' in gs.inputs[0]!) continue;
      if (gs.mode === 'press' || gs.mode === 'toggle') gs.mode = on ? 'toggle' : 'press';
    }
  }

  // tap versus hold (spec 20.4): a plain press that shares its input with a timed hold in an overlapping context
  // becomes a tap, so "R" reload and "R hold 0.4 s" ammunition type, or F mount and F-hold horse menu, coexist.
  const tapped: string[] = [];
  for (const a of actions) for (const dev of ['kbm', 'pad'] as const) for (const x of a[dev]) {
    if (x.mode !== 'press' || 'virtual' in x.inputs[0]! || 'padAxis' in x.inputs[0]! || 'mouseAxis' in x.inputs[0]!) continue;
    const k = JSON.stringify(x.inputs);
    const hold = actions.find((o) => o !== a && contextsOverlap(o.context, a.context) && o[dev].some((y) => y.mode === 'hold' && JSON.stringify(y.inputs) === k));
    if (hold) { x.mode = 'tap'; tapped.push(`${a.id} ${gestureLabel(x).replace(/ tap$/, '')} -> tap (hold is ${hold.id})`); }
  }

  // engine-only actions keep their bindings, minus keys the control map reserves or pad buttons it uses
  const unbound = new Set((map.unbound_by_default ?? []).flatMap((k) => (k === 'LeftCtrl' ? ['ControlLeft'] : /^[A-Z]$/.test(k) ? [`Key${k}`] : [k])));
  const usedPad = new Set<number>();
  for (const a of actions) for (const x of [...a.pad, ...(a.padNeg ?? [])]) for (const b of x.inputs) if ('padButton' in b) usedPad.add(b.padButton);
  const rebinds: Plan['rebinds'] = [];
  for (const def of engine) {
    const planned = actions.find((a) => a.id === def.id);
    if (planned) {
      const before = [...def.bindings, ...(def.negative ?? [])].map(bindingLabel);
      const after = [...planned.kbm, ...planned.pad, ...(planned.kbmNeg ?? []), ...(planned.padNeg ?? [])].map(gestureLabel);
      const removed = before.filter((b) => !after.includes(b));
      const added = after.filter((x) => !before.includes(x));
      if (removed.length || added.length) rebinds.push({ id: def.id, removed, added });
      continue;
    }
    const info = ENGINE_ONLY[def.id] ?? { context: 'dev', label: def.id };
    const keep = (b: Binding) => !('key' in b && unbound.has(b.key)) && !('padButton' in b && usedPad.has(b.padButton) && info.context !== 'fly');
    const conv = (bs: Binding[] | undefined, dev: 'kbm' | 'pad') =>
      (bs ?? []).filter(keep).filter((b) => (dev === 'pad') === ('padButton' in b || 'padAxis' in b)).map((b) => g([b]));
    const dropped = [...def.bindings, ...(def.negative ?? [])].filter((b) => !keep(b)).map(bindingLabel);
    if (dropped.length) rebinds.push({ id: def.id, removed: dropped, added: [] });
    actions.push({ id: def.id, source: 'engine', type: def.type, context: info.context, owner: 'engine', kbm: conv(def.bindings, 'kbm'), pad: conv(def.bindings, 'pad'), kbmNeg: def.negative ? conv(def.negative, 'kbm') : undefined, padNeg: def.negative ? conv(def.negative, 'pad') : undefined, label: info.label });
  }
  void engineIds;
  const byId = new Map(actions.map((a) => [a.id, a]));
  return { actions, byId, resolved, parsed, rebinds, tapped };
}

/** A gesture that needs evaluating outside the ActionMap, published as a virtual input. */
export interface GestureSpec { name: string; inputs: Binding[]; mode: Mode; hold_s: number; tapMax_s: number }

const needsVirtual = (x: Gesture): boolean => x.mode !== 'press' || (x.inputs.length > 1 && !x.inputs.every((b) => 'padAxis' in b || 'mouseAxis' in b));
const inputsKey = (bs: Binding[]): string => bs.map((b) => JSON.stringify(b)).sort().join('|');

/** Engine ActionDefs for the plan, plus the gesture specs to evaluate. Look scales and pad rates come from opts. */
export function toActionDefs(plan: Plan, opts: PlanOptions = {}): { defs: ActionDef[]; gestures: GestureSpec[] } {
  const gestures: GestureSpec[] = [];
  const byKey = new Map<string, string>();
  // tap windows: the shortest timed hold sharing the same inputs anywhere
  const holdTimes = new Map<string, number>();
  for (const a of plan.actions) for (const x of [...a.kbm, ...a.pad]) {
    if (x.mode === 'hold') { const k = inputsKey(x.inputs); holdTimes.set(k, Math.min(holdTimes.get(k) ?? Infinity, x.hold_s ?? 0.4)); }
  }
  const toBindings = (a: PlannedAction, gs: Gesture[] | undefined): Binding[] => {
    const out: Binding[] = [];
    for (const x of gs ?? []) {
      const first = x.inputs[0]!;
      if ('virtual' in first) { out.push({ virtual: `${first.virtual}:${a.id}` }); continue; }
      if (!needsVirtual(x)) { out.push(...x.inputs); continue; }
      const k = inputsKey(x.inputs);
      const sig = `${k}#${x.mode}#${x.hold_s ?? ''}`;
      let name = byKey.get(sig);
      if (!name) {
        name = `g${gestures.length}:${x.mode}:${x.inputs.map(bindingLabel).join('+')}`;
        byKey.set(sig, name);
        const hold = holdTimes.get(k);
        gestures.push({ name, inputs: x.inputs, mode: x.mode, hold_s: x.hold_s ?? 0.4, tapMax_s: x.mode === 'tap' ? (hold ?? 0) : 0 });
      }
      out.push({ virtual: name });
    }
    return out;
  };
  const defs: ActionDef[] = plan.actions.map((a) => {
    const def: ActionDef = { id: a.id, type: a.type, bindings: [...toBindings(a, a.kbm), ...toBindings(a, a.pad)] };
    if (a.kbmNeg || a.padNeg) def.negative = [...toBindings(a, a.kbmNeg), ...toBindings(a, a.padNeg)];
    if (a.id === 'look_x') def.padRate = opts.padRateX ?? 3.2;
    if (a.id === 'look_y') def.padRate = opts.padRateY ?? 2.4;
    if (a.id === 'zoom') def.padRate = 0;
    return def;
  });
  return { defs, gestures };
}

export interface Conflict {
  input: string;
  device: 'kbm' | 'pad';
  a: string; b: string;
  contexts: [string, string];
  /** conflict: both fire in the same situation. qualified: same input, told apart by a stated condition. subcontext: aiming/melee reuse on-foot inputs by design. */
  kind: 'conflict' | 'qualified' | 'subcontext';
  detail: string;
}

const modesClash = (m1: Gesture, m2: Gesture): boolean => {
  if ((m1.mode === 'tap' && m2.mode === 'hold') || (m1.mode === 'hold' && m2.mode === 'tap')) return false;
  if (m1.mode === 'hold' && m2.mode === 'hold') return m1.hold_s === m2.hold_s;
  if ((m1.mode === 'double') !== (m2.mode === 'double')) return m1.mode === 'press' || m2.mode === 'press' || m1.mode === 'toggle' || m2.mode === 'toggle' || m1.mode === 'tap' || m2.mode === 'tap';
  return true;
};

/** Every pair of actions that share an input in overlapping contexts. Union parents are skipped. */
export function findConflicts(plan: Plan): Conflict[] {
  const out: Conflict[] = [];
  const ctx = (c: string) => (c === 'dev' ? 'any' : c);
  const list = plan.actions.filter((a) => !a.union);
  for (const dev of ['kbm', 'pad'] as const) {
    const items: { a: PlannedAction; x: Gesture }[] = [];
    for (const a of list) for (const x of [...a[dev], ...((dev === 'kbm' ? a.kbmNeg : a.padNeg) ?? [])]) {
      if ('virtual' in x.inputs[0]!) continue;
      for (const b of x.inputs) items.push({ a, x: { ...x, inputs: x.inputs.length > 1 && !x.inputs.every((i) => 'padAxis' in i) ? x.inputs : [b] } });
    }
    const seen = new Set<string>();
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const p = items[i]!, q = items[j]!;
      if (p.a.id === q.a.id) continue;
      if (inputsKey(p.x.inputs) !== inputsKey(q.x.inputs)) continue;
      if (!contextsOverlap(ctx(p.a.context), ctx(q.a.context))) continue;
      if (!modesClash(p.x, q.x)) continue;
      const pair = [p.a.id, q.a.id].sort().join('/') + inputsKey(p.x.inputs);
      if (seen.has(pair)) continue;
      seen.add(pair);
      const sub = p.a.context !== q.a.context && [p.a.context, q.a.context].some((c) => c === 'aiming' || c === 'melee');
      const qualified = (p.x.qualifier ?? '') !== (q.x.qualifier ?? '') && !!(p.x.qualifier || q.x.qualifier);
      out.push({
        input: p.x.inputs.map(bindingLabel).join('+'), device: dev, a: p.a.id, b: q.a.id, contexts: [p.a.context, q.a.context],
        kind: sub ? 'subcontext' : qualified ? 'qualified' : 'conflict',
        detail: `${gestureLabel(p.x)}${p.x.qualifier ? ` (${p.x.qualifier})` : ''} vs ${gestureLabel(q.x)}${q.x.qualifier ? ` (${q.x.qualifier})` : ''}`,
      });
    }
  }
  return out;
}
