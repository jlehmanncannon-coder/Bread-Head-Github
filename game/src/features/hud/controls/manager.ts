/**
 * Applies the master control map to the engine's ActionMap and keeps it the truth:
 * registers every action the map defines, rebinds existing engine actions to match, evaluates gestures,
 * tracks the active device for glyphs, blocks gameplay input while menus or modal cards are up, offers a
 * UI action map for menu navigation, and handles player rebinding (saved in localStorage).
 */
import { ActionMap, emptyRawInput, type ActionDef, type Binding, type RawInput } from '../../../sim/actions';
import type { Game } from '../../../game/game';
import controlMapJson from '../../../../../data/systems/controls.json';
import { contextsOverlap, type ControlMap, type Device, type Gesture } from './parse';
import { buildPlan, findConflicts, toActionDefs, type Conflict, type Plan } from './plan';
import { GestureEvaluator, digitalOf } from './gestures';
import { detectPadStyle, type PadStyle } from './glyphs';
import type { SettingsStore } from '../settings';

export const CONTROL_MAP = controlMapJson as unknown as ControlMap;
import bindingsJson from '../../../data/bindings.json';

const STORAGE_KEY = 'otr.controls.v1';
const ENGINE_IDS = new Set((bindingsJson as { actions: { id: string }[] }).actions.map((x) => x.id));

type Overrides = Record<string, { kbm?: Gesture[]; pad?: Gesture[] }>;

/** UI navigation actions, read while menus and modal cards are up (they never reach gameplay). Taps become plain presses here. */
const UI_IDS = ['menu_up', 'menu_down', 'menu_left', 'menu_right', 'menu_confirm', 'menu_back', 'menu_tab_prev', 'menu_tab_next', 'menu_secondary', 'menu_details',
  'fib_choice_1', 'fib_choice_2', 'fib_choice_3', 'reflex_stifle', 'reflex_indulge', 'pause', 'map', 'journal', 'satchel', 'horse_panel', 'pedigree_book'];
function uiActionDefs(plan: Plan): ActionDef[] {
  const defs: ActionDef[] = [];
  for (const id of UI_IDS) {
    const a = plan.byId.get(id);
    if (!a) continue;
    const bindings: Binding[] = [];
    for (const g of [...a.kbm, ...a.pad]) {
      if (g.inputs.length !== 1 || 'virtual' in g.inputs[0]! || g.mode === 'hold' || g.mode === 'double') continue;
      bindings.push(g.inputs[0]!);
    }
    defs.push({ id, type: 'button', bindings });
  }
  // the dialogue choice's fourth key, and the choice keys by number
  defs.push({ id: 'choice_4', type: 'button', bindings: [{ key: 'Digit4' }] });
  return defs;
}

export class ControlsManager {
  plan!: Plan;
  conflicts: Conflict[] = [];
  /** Actions other features registered that the control map does not mention. */
  foreign: { id: string; bindings: string[] }[] = [];
  /** Actions another feature registered under a control-map id before the map was applied (their bindings were replaced). */
  featureRebinds: { id: string; before: string[] }[] = [];
  private ownIds = new Set<string>();
  device: Device = 'kbm';
  padStyle: PadStyle = 'xbox';
  /** Menu and modal navigation, fed with the unblocked raw input every frame. */
  ui!: ActionMap;
  /** Raw input of the last frame before blocking (for rebinding capture). */
  lastRaw: RawInput = emptyRawInput();
  private evaluator = new GestureEvaluator([]);
  private virtualOut = new Map<string, number>();
  private blockers = new Set<string>();
  private applied = false;
  private overrides: Overrides;
  private deviceListeners = new Set<() => void>();
  private bindingListeners = new Set<() => void>();
  private engineDefaults = new Map<string, ActionDef>();
  private forced: { device: Device; style?: PadStyle } | null = null;
  private uiPadDeadzone = 0.35;
  /** A wheel-or-tab chooser (pocket wheel, pause menu tab) sets these. */
  private pulses = new Map<string, number>();

  constructor(private readonly game: Game, private readonly settings: SettingsStore) {
    let raw: unknown = null;
    try { raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'); } catch { raw = null; }
    this.overrides = raw && typeof raw === 'object' ? (raw as { overrides?: Overrides }).overrides ?? {} : {};
    game.actions.addPreUpdate((r, dt) => this.preUpdate(r, dt));
    const kbm = () => this.setDevice('kbm');
    window.addEventListener('keydown', kbm, { capture: true });
    window.addEventListener('mousedown', kbm, { capture: true });
    window.addEventListener('mousemove', (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 3) kbm(); }, { capture: true });
    window.addEventListener('gamepadconnected', (e) => { this.padStyle = this.styleFor((e as GamepadEvent).gamepad.id); this.emitDevice(); });
  }

  /** Apply the control map now (idempotent; also runs on the first frame so late registrations are covered). */
  apply(): void {
    const a = this.game.actions;
    if (!this.applied) for (const id of a.ids()) this.engineDefaults.set(id, structuredClone(a.definition(id)) as ActionDef);
    const s = this.settings.get();
    const engineDefs = [...this.engineDefaults.values()].filter((d) => ENGINE_IDS.has(d.id));
    const plan = buildPlan(CONTROL_MAP, engineDefs, {
      toggles: { sprint: s.toggleSprint, crouch: s.toggleCrouch, aim: s.toggleAim, walk: s.toggleWalk },
      overrides: this.overrides,
    });
    // actions other features registered: in the map -> rebound to it (and the difference reported);
    // not in the map -> left alone, but checked for clashes
    this.foreign = [];
    this.featureRebinds = [];
    for (const id of a.ids()) {
      if (ENGINE_IDS.has(id)) continue;
      const def = this.engineDefaults.get(id) ?? a.definition(id);
      const planned = plan.byId.get(id);
      if (planned) {
        if (this.engineDefaults.has(id)) this.featureRebinds.push({ id, before: def.bindings.map((b) => JSON.stringify(b)) });
        continue;
      }
      if (this.ownIds.has(id)) continue;
      this.foreign.push({ id, bindings: def.bindings.map((b) => JSON.stringify(b)) });
      const isPad = (b: Binding) => 'padButton' in b || 'padAxis' in b;
      const entry = { id, source: 'feature', type: def.type, context: 'any', owner: 'feature', label: id,
        kbm: def.bindings.filter((b) => !isPad(b)).map((b): Gesture => ({ inputs: [b], mode: 'press', text: 'feature' })),
        pad: def.bindings.filter(isPad).map((b): Gesture => ({ inputs: [b], mode: 'press', text: 'feature' })) };
      plan.actions.push(entry);
      plan.byId.set(id, entry);
    }
    const looks = this.lookRates();
    const { defs, gestures } = toActionDefs({ ...plan, actions: plan.actions.filter((x) => x.source !== 'feature') }, { padRateX: looks.x, padRateY: looks.y });
    for (const d of defs) {
      if (!a.has(d.id)) this.ownIds.add(d.id);
      if (d.id === 'look_x' || d.id === 'look_y') for (const b of d.bindings) if ('mouseAxis' in b) b.scale = looks.mouse;
      if (a.has(d.id)) { a.rebind(d.id, d.bindings, d.negative ?? []); if (d.padRate !== undefined) a.configure(d.id, { padRate: d.padRate }); }
      else a.add(d);
    }
    for (const id of ['jump', ...defs.filter((d) => d.type === 'button').map((d) => d.id)]) this.game.latch.watch(id);
    a.setDeadzone(s.padDeadzone);
    this.evaluator = new GestureEvaluator(gestures);
    this.plan = plan;
    this.conflicts = findConflicts(plan);
    this.ui = new ActionMap({ deadzone: this.uiPadDeadzone, actions: uiActionDefs(plan) });
    this.applied = true;
    for (const fn of this.bindingListeners) fn();
  }

  /** Look sensitivities from settings: mouse rad/px and pad rad/s at full deflection. */
  lookRates(): { mouse: number; x: number; y: number } {
    const s = this.settings.get();
    const bx = this.engineDefaults.get('look_x'), by = this.engineDefaults.get('look_y');
    const baseScale = (bx?.bindings.find((b) => 'mouseAxis' in b) as { scale: number } | undefined)?.scale ?? 0.0022;
    return { mouse: baseScale * s.mouseSensitivity, x: (bx?.padRate ?? 3.2) * s.padSensitivity, y: (by?.padRate ?? 2.4) * s.padSensitivity };
  }

  /** Update look sensitivity, dead zone (cheap; no re-plan). */
  applyLook(): void {
    if (!this.applied) return;
    const a = this.game.actions, r = this.lookRates();
    for (const id of ['look_x', 'look_y'] as const) {
      if (!a.has(id)) continue;
      const def = a.definition(id);
      a.rebind(id, def.bindings.map((b) => ('mouseAxis' in b ? { ...b, scale: r.mouse } : b)), def.negative ? [...def.negative] : []);
      a.configure(id, { padRate: id === 'look_x' ? r.x : r.y });
    }
    a.setDeadzone(this.settings.get().padDeadzone);
  }

  private preUpdate(raw: RawInput, dt: number): RawInput {
    if (!this.applied) this.apply();
    this.lastRaw = raw;
    // device detection from the pad
    if (!this.forced) {
      let padActive = false;
      for (const v of raw.padButtons) if (v > 0.5) { padActive = true; break; }
      if (!padActive) for (const v of raw.padAxes) if (Math.abs(v) > 0.45) { padActive = true; break; }
      if (padActive) this.setDevice('pad');
    }
    // gestures -> virtual inputs (computed from the unblocked input so holds survive a brief menu)
    const blocked = this.blockers.size > 0;
    this.evaluator.step(blocked ? emptyRawInput() : raw, dt, this.game.actions.getDeadzone(), this.virtualOut);
    for (const [k, v] of this.virtualOut) this.game.actions.setVirtual(k, v);
    for (const [k, frames] of this.pulses) {
      this.game.actions.setVirtual(k, frames > 0 ? 1 : 0);
      if (frames <= 0) this.pulses.delete(k); else this.pulses.set(k, frames - 1);
    }
    this.ui.update(raw, dt);
    return blocked ? emptyRawInput() : raw;
  }

  /** Fire a virtual binding for one frame (pocket wheel choice, pause-menu tab shortcut). */
  pulse(virtual: string): void { this.pulses.set(virtual, 1); }

  /** While any blocker is set, gameplay sees no input (menus, dialogue choices, modal cards). */
  block(reason: string, on: boolean): void {
    if (on) this.blockers.add(reason); else this.blockers.delete(reason);
  }
  get blocked(): boolean { return this.blockers.size > 0; }

  private styleFor(id: string): PadStyle {
    const pref = this.settings.get().padGlyphs;
    return pref === 'auto' ? detectPadStyle(id) : pref;
  }

  setDevice(d: Device): void {
    if (this.forced) return;
    let style = this.padStyle;
    if (d === 'pad') {
      const pads = typeof navigator.getGamepads === 'function' ? navigator.getGamepads() : [];
      const pad = [...pads].find((p) => p && p.connected);
      style = this.styleFor(pad?.id ?? '');
    }
    if (d === this.device && style === this.padStyle) return;
    this.device = d;
    this.padStyle = style;
    this.emitDevice();
  }

  /** Lab and tests: pin the device (null releases). */
  force(device: Device | null, style?: PadStyle): void {
    this.forced = null;
    if (device) {
      this.device = device;
      if (style) this.padStyle = style;
      this.forced = { device, style };
    }
    this.emitDevice();
  }

  refreshPadStyle(): void { this.padStyle = this.styleFor(''); if (this.settings.get().padGlyphs === 'auto') this.padStyle = 'xbox'; this.emitDevice(); }

  private emitDevice(): void { for (const fn of this.deviceListeners) fn(); }
  onDevice(fn: () => void): () => void { this.deviceListeners.add(fn); return () => this.deviceListeners.delete(fn); }
  onBindings(fn: () => void): () => void { this.bindingListeners.add(fn); return () => this.bindingListeners.delete(fn); }

  /** Gestures to show for an action on a device (first is primary). Accepts control-map ids and engine ids. */
  gestures(action: string, device: Device = this.device): Gesture[] {
    if (!this.plan) return [];
    const choice = action.match(/^choice_(\d)$/);
    if (choice) return device === 'kbm' ? [{ inputs: [{ key: `Digit${choice[1]}` }], mode: 'press', text: 'choice' }] : [];
    const id = this.plan.byId.has(action) ? action : this.plan.resolved.get(action)?.[0] ?? action;
    const a = this.plan.byId.get(id);
    if (!a) return [];
    const list = device === 'kbm' ? [...a.kbm, ...(a.kbmNeg ?? [])] : [...a.pad, ...(a.padNeg ?? [])];
    return list;
  }

  /** Actions that would clash if `inputs` were bound to `action` on `device`. */
  clashes(action: string, device: Device, inputs: Binding[]): string[] {
    const a = this.plan.byId.get(action);
    if (!a) return [];
    const k = JSON.stringify(inputs);
    return this.plan.actions.filter((o) => o.id !== action && !o.union && contextsOverlap(o.context, a.context) &&
      o[device].some((g) => JSON.stringify(g.inputs) === k && g.mode !== 'hold')).map((o) => o.id);
  }

  /** Bind `inputs` as the primary gesture of `action` on `device` (keeps the gesture's mode). Optionally swap with a clashing action. */
  rebind(action: string, device: Device, inputs: Binding[], swapWith?: string): void {
    const a = this.plan.byId.get(action);
    if (!a) return;
    const list = (device === 'kbm' ? a.kbm : a.pad).map((g) => ({ ...g, inputs: [...g.inputs] }));
    const old = list[0]?.inputs;
    if (list.length) list[0] = { ...list[0]!, inputs, text: 'rebound' };
    else list.push({ inputs, mode: 'press', text: 'rebound' });
    this.overrides[action] = { ...this.overrides[action], [device]: list };
    if (swapWith && old) {
      const b = this.plan.byId.get(swapWith);
      if (b) {
        const k = JSON.stringify(inputs);
        const bl = (device === 'kbm' ? b.kbm : b.pad).map((g) => (JSON.stringify(g.inputs) === k ? { ...g, inputs: [...old], text: 'swapped' } : { ...g, inputs: [...g.inputs] }));
        this.overrides[swapWith] = { ...this.overrides[swapWith], [device]: bl };
      }
    }
    this.save();
    this.apply();
  }

  resetOne(action: string): void { delete this.overrides[action]; this.save(); this.apply(); }
  resetBindings(): void { this.overrides = {}; this.save(); this.apply(); }
  get overridden(): string[] { return Object.keys(this.overrides); }

  private save(): void {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ overrides: this.overrides })); } catch { /* private mode */ }
  }

  /** Next newly-pressed input on a device in this frame's raw input (rebinding capture), or null. */
  private prevHeld = new Set<string>();
  capture(device: Device): Binding | null {
    const raw = this.lastRaw;
    const now: [string, Binding][] = [];
    if (device === 'kbm') {
      for (const k of raw.keys) now.push([`k:${k}`, { key: k }]);
      for (const m of raw.mouseButtons) now.push([`m:${m}`, { mouseButton: m }]);
    } else {
      raw.padButtons.forEach((v, i) => { if (v > 0.5) now.push([`p:${i}`, { padButton: i }]); });
    }
    let hit: Binding | null = null;
    for (const [k, b] of now) if (!this.prevHeld.has(k) && !hit) hit = b;
    this.prevHeld = new Set(now.map(([k]) => k));
    return hit;
  }
  resetCapture(): void { this.prevHeld = new Set(['k:Enter', 'k:Space', 'm:0', 'p:0', ...[...this.lastRaw.keys].map((k) => `k:${k}`)]); }

  /** Is a UI action held this frame (for hold rings and the stifle gauge). */
  uiHeld(id: string): boolean { return this.ui?.has(id) ? this.ui.held(id) : false; }
  /** Is a gameplay binding of `action` physically held, ignoring blocking (for prompt hold rings). */
  physicallyHeld(action: string): boolean {
    const dz = this.game.actions.getDeadzone();
    return this.gestures(action, this.device).some((g) => g.inputs.every((b) => !('virtual' in b) && digitalOf(b, this.lastRaw, dz)));
  }
}
