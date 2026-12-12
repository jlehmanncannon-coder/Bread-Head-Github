import { describe, expect, it } from 'vitest';
import map from '../../../data/systems/controls.json';
import bindings from '../../src/data/bindings.json';
import { parseControlMap, parseDeviceString, contextsOverlap, type ControlMap } from '../../src/features/hud/controls/parse';
import { buildPlan, findConflicts, toActionDefs, ENGINE_ALIASES } from '../../src/features/hud/controls/plan';
import { GestureEvaluator } from '../../src/features/hud/controls/gestures';
import { emptyRawInput, ActionMap, type ActionDef, type RawInput } from '../../src/sim/actions';

const CM = map as unknown as ControlMap;
const ENGINE = (bindings as unknown as { actions: ActionDef[] }).actions;

describe('control map parser', () => {
  it('parses every entry with at least one binding per device, except the documented gaps', () => {
    const parsed = parseControlMap(CM);
    expect(parsed.length).toBe(CM.bindings.length);
    const noKbm = parsed.filter((e) => !e.kbm.length).map((e) => e.action);
    const noPad = parsed.filter((e) => !e.pad.length).map((e) => e.action);
    expect(noKbm).toEqual(['pocket_wheel']);
    expect(noPad).toEqual(['weapon_wheel']);
  });
  it('reads keys, mouse buttons, pad buttons, holds, taps, chords and toggles', () => {
    const issues: string[] = [];
    expect(parseDeviceString('E (hold = Brim Dial, tap = ASK)', 'kbm', issues)).toMatchObject([{ inputs: [{ key: 'KeyE' }], mode: 'press' }]);
    expect(parseDeviceString('RB hold 0.25 s', 'pad', issues)).toMatchObject([{ inputs: [{ padButton: 5 }], mode: 'hold', hold_s: 0.25 }]);
    expect(parseDeviceString('L3 tap (toggle; option: hold A)', 'pad', issues)).toMatchObject([{ inputs: [{ padButton: 10 }], mode: 'toggle' }]);
    expect(parseDeviceString('L3+R3', 'pad', issues)[0]!.inputs).toEqual([{ padButton: 10 }, { padButton: 11 }]);
    expect(parseDeviceString('LeftAlt + A / D (halt or walk)', 'kbm', issues).map((g) => g.inputs)).toEqual([[{ key: 'AltLeft' }, { key: 'KeyA' }], [{ key: 'AltLeft' }, { key: 'KeyD' }]]);
    expect(parseDeviceString('Enter / Space / LMB', 'kbm', issues).map((g) => g.inputs[0])).toEqual([{ key: 'Enter' }, { key: 'Space' }, { mouseButton: 0 }]);
    expect(parseDeviceString('D-pad Left / Up / Right', 'pad', issues).map((g) => g.inputs[0])).toEqual([{ padButton: 14 }, { padButton: 12 }, { padButton: 15 }]);
    expect(parseDeviceString('Mouse3 (middle)', 'kbm', issues)[0]!.inputs).toEqual([{ mouseButton: 1 }]);
    expect(parseDeviceString('8 9 0', 'kbm', issues).map((g) => g.inputs[0])).toEqual([{ key: 'Digit8' }, { key: 'Digit9' }, { key: 'Digit0' }]);
    expect(parseDeviceString('tap the drawn weapon\'s Draw Point again; hands up = hold B 1 s while holstered', 'pad', issues)).toMatchObject([{ inputs: [{ padButton: 1 }], mode: 'hold', hold_s: 1 }]);
    expect(issues.some((i) => /no input recognised/.test(i))).toBe(true);
    expect(parseDeviceString('-', 'pad', issues)).toEqual([]);
  });
  it('turns a bare "hold" into a timed hold when a tap shares the input', () => {
    const journal = parseControlMap(CM).find((e) => e.action === 'journal')!;
    expect(journal.pad[0]).toMatchObject({ mode: 'hold', hold_s: 0.4 });
  });
  it('treats modal layers and menus as exclusive contexts', () => {
    expect(contextsOverlap('on_foot', 'aiming')).toBe(true);
    expect(contextsOverlap('any', 'mounted')).toBe(true);
    expect(contextsOverlap('modal_fib', 'on_foot')).toBe(false);
    expect(contextsOverlap('mounted', 'on_foot')).toBe(false);
  });
});

describe('plan', () => {
  const plan = buildPlan(CM, ENGINE, { toggles: { crouch: true, walk: true } });
  it('resolves every control-map action to registered ids', () => {
    for (const e of plan.parsed) expect(plan.resolved.get(e.action)?.length, e.action).toBeGreaterThan(0);
    for (const [mapId, engineId] of Object.entries(ENGINE_ALIASES)) expect(plan.resolved.get(mapId)).toEqual([engineId]);
  });
  it('rebinds engine actions to the map (shoulder swap leaves Q to Duck behind)', () => {
    expect(plan.byId.get('toggle_shoulder')!.kbm.map((g) => g.inputs)).toEqual([[{ key: 'KeyY' }]]);
    expect(plan.byId.get('take_cover')!.kbm.map((g) => g.inputs)).toEqual([[{ key: 'KeyQ' }]]);
    expect(plan.byId.get('crouch')!.kbm.some((g) => JSON.stringify(g.inputs).includes('ControlLeft'))).toBe(false);
  });
  it('makes a press that shares an input with a timed hold into a tap', () => {
    expect(plan.byId.get('reload')!.kbm[0]!.mode).toBe('tap');
    expect(plan.byId.get('use_mount')!.pad[0]!.mode).toBe('tap');
  });
  it('expands compound entries', () => {
    for (const id of ['fib_choice_1', 'fib_choice_3', 'weapon_slot_7', 'quick_item_3', 'menu_up', 'menu_tab_next', 'melee_guard', 'mounted_calm', 'hands_up', 'train_throttle']) expect(plan.byId.has(id), id).toBe(true);
  });
  it('builds engine defs that an ActionMap accepts, and every control-map id exists', () => {
    const { defs } = toActionDefs(plan);
    const m = new ActionMap({ deadzone: 0.15, actions: defs });
    for (const ids of plan.resolved.values()) for (const id of ids) expect(m.has(id)).toBe(true);
  });
  it('finds only the two real clashes in the current control map', () => {
    const real = findConflicts(plan).filter((c) => c.kind === 'conflict').map((c) => `${c.device}:${c.input}:${[c.a, c.b].sort().join('/')}`);
    expect(real.sort()).toEqual(['kbm:KeyS:mounted_brake/mounted_pace_steer', 'pad:L3:sprint/walk']);
  });
  it('honours player overrides', () => {
    const p = buildPlan(CM, ENGINE, { overrides: { reload: { kbm: [{ inputs: [{ key: 'KeyT' }], mode: 'press', text: '' }] } } });
    expect(p.byId.get('reload')!.kbm[0]!.inputs).toEqual([{ key: 'KeyT' }]);
  });
});

describe('gestures', () => {
  const raw = (keys: string[] = [], pad: number[] = []): RawInput => ({ ...emptyRawInput(), keys: new Set(keys), padButtons: pad });
  it('tap fires on release before the hold time, hold fires after it', () => {
    const ev = new GestureEvaluator([
      { name: 'tap', inputs: [{ key: 'KeyR' }], mode: 'tap', hold_s: 0.4, tapMax_s: 0.4 },
      { name: 'hold', inputs: [{ key: 'KeyR' }], mode: 'hold', hold_s: 0.4, tapMax_s: 0 },
    ]);
    const step = (k: string[], dt = 0.1) => ev.step(raw(k), dt, 0.15);
    step(['KeyR']); step(['KeyR']);
    let o = step([]);
    expect(o.get('tap')).toBe(1);
    expect(o.get('hold')).toBe(0);
    for (let i = 0; i < 5; i++) o = step(['KeyR']);
    expect(o.get('hold')).toBe(1);
    o = step([]);
    expect(o.get('tap')).toBe(0);
  });
  it('toggles flip on press; chords consume their members', () => {
    const ev = new GestureEvaluator([
      { name: 't', inputs: [{ padButton: 10 }], mode: 'toggle', hold_s: 0.4, tapMax_s: 0 },
      { name: 'c', inputs: [{ padButton: 10 }, { padButton: 11 }], mode: 'press', hold_s: 0.4, tapMax_s: 0 },
    ]);
    const pads = (a: number, b: number) => { const p = new Array(17).fill(0); p[10] = a; p[11] = b; return p; };
    expect(ev.step(raw([], pads(1, 0)), 0.016, 0.15).get('t')).toBe(1);
    ev.step(raw([], pads(0, 0)), 0.016, 0.15);
    const o = ev.step(raw([], pads(1, 1)), 0.016, 0.15);
    expect(o.get('c')).toBe(1);
    expect(o.get('t')).toBe(1); // stays as it was: the chord consumed the press
  });
  it('double fires on the second press within 0.3 s', () => {
    const ev = new GestureEvaluator([{ name: 'd', inputs: [{ key: 'KeyB' }], mode: 'double', hold_s: 0.4, tapMax_s: 0 }]);
    ev.step(raw(['KeyB']), 0.05, 0.15); ev.step(raw([]), 0.05, 0.15);
    expect(ev.step(raw(['KeyB']), 0.05, 0.15).get('d')).toBe(1);
  });
});

describe('engine additions used by the HUD (ActionMap)', () => {
  it('reads virtual bindings, runs pre-update hooks that may replace the input, and adjusts dead zone and pad rate', () => {
    const m = new ActionMap({ deadzone: 0.15, actions: [
      { id: 'v', type: 'button', bindings: [{ virtual: 'g0' }] },
      { id: 'k', type: 'button', bindings: [{ key: 'KeyK' }] },
      { id: 'look', type: 'delta', padRate: 3, bindings: [{ padAxis: 2, sign: 1 }] },
    ] });
    m.setVirtual('g0', 1);
    m.update(emptyRawInput(), 1 / 60);
    expect(m.pressed('v')).toBe(true);
    const remove = m.addPreUpdate(() => emptyRawInput());
    m.update({ ...emptyRawInput(), keys: new Set(['KeyK']) }, 1 / 60);
    expect(m.held('k')).toBe(false); // blocked by the hook
    remove();
    m.update({ ...emptyRawInput(), keys: new Set(['KeyK']) }, 1 / 60);
    expect(m.held('k')).toBe(true);
    m.setDeadzone(0.5);
    expect(m.getDeadzone()).toBe(0.5);
    m.configure('look', { padRate: 6 });
    expect(m.definition('look').padRate).toBe(6);
  });
});
