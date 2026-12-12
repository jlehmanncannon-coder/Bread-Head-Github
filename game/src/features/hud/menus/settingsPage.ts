/**
 * Settings (spec 19.8, 21): sub-tabs Controls (rebinding), Camera, Interface, Accessibility, Gameplay.
 * Row 0 is the sub-tab strip, so a gamepad reaches everything with up/down, left/right and confirm.
 */
import type { Binding } from '../../../sim/actions';
import type { ControlsManager } from '../controls/manager';
import type { Device } from '../controls/parse';
import { actionLabel, type PlannedAction } from '../controls/plan';
import { bindingGlyph } from '../controls/glyphs';
import { DIFFICULTY_PRESETS, RANGES, type Settings, type SettingsStore } from '../settings';
import { actionGlyph, glyphEl } from '../ui/glyph';
import { domStats, h } from '../ui/dom';
import type { Book, Page } from './book';

type Row =
  | { kind: 'slider'; key: keyof Settings; label: string; help?: string; fmt: (v: number) => string }
  | { kind: 'toggle'; key: keyof Settings; label: string; help?: string }
  | { kind: 'choice'; key: keyof Settings; label: string; help?: string; options: [string, string][] }
  | { kind: 'button'; label: string; help?: string; run: () => void }
  | { kind: 'group'; label: string }
  | { kind: 'bind'; action: PlannedAction }
  | { kind: 'note'; label: string; help?: string };

const pct = (v: number) => `${Math.round(v * 100)}%`;
const x = (v: number) => `×${v.toFixed(2)}`;

function sections(store: SettingsStore, controls: ControlsManager, extra: { showHint: () => void }): Record<string, Row[]> {
  return {
    Camera: [
      { kind: 'group', label: 'MOUSE' },
      { kind: 'slider', key: 'mouseSensitivity', label: 'Mouse sensitivity', fmt: x },
      { kind: 'slider', key: 'aimSensitivity', label: 'Aiming sensitivity', help: 'Applied while aiming down the barrel.', fmt: x },
      { kind: 'toggle', key: 'invertY', label: 'Invert look up and down' },
      { kind: 'group', label: 'GAMEPAD' },
      { kind: 'slider', key: 'padSensitivity', label: 'Stick sensitivity', fmt: x },
      { kind: 'slider', key: 'padDeadzone', label: 'Stick dead zone', help: 'Raise it if the view drifts on its own.', fmt: pct },
      { kind: 'choice', key: 'padGlyphs', label: 'Button pictures', options: [['auto', 'Automatic'], ['xbox', 'Letters'], ['ps', 'Shapes']] },
      { kind: 'group', label: 'VIEW' },
      { kind: 'slider', key: 'fov', label: 'Field of view', help: 'Degrees, vertical.', fmt: (v) => `${Math.round(v)}°` },
      { kind: 'toggle', key: 'reduceShake', label: 'Reduce camera shake' },
      { kind: 'toggle', key: 'reduceHeadBob', label: 'Reduce head bob' },
    ],
    Interface: [
      { kind: 'slider', key: 'uiScale', label: 'Interface scale', fmt: pct },
      { kind: 'slider', key: 'textScale', label: 'Text size', help: 'All interface and menu text, 100 to 200%.', fmt: pct },
      { kind: 'choice', key: 'compass', label: 'Compass', options: [['on', 'Always'], ['auto', 'Fade on foot'], ['off', 'Off']] },
      { kind: 'choice', key: 'vitals', label: 'Vitals', options: [['on', 'Always'], ['auto', 'When it matters'], ['off', 'Off']] },
      { kind: 'toggle', key: 'pocketMapPinned', label: 'Pin the pocket map', help: 'A small map in the corner, permanently. We will not judge.' },
      { kind: 'toggle', key: 'exactValues', label: 'Show exact values', help: 'Numbers for Hunch, Polish, Trail and Decency.' },
      { kind: 'group', label: 'SUBTITLES' },
      { kind: 'toggle', key: 'subtitles', label: 'Subtitles' },
      { kind: 'choice', key: 'subtitleSize', label: 'Subtitle size', options: [['S', 'S'], ['M', 'M'], ['L', 'L'], ['XL', 'XL']] },
      { kind: 'slider', key: 'subtitleBackground', label: 'Subtitle background', fmt: pct },
      { kind: 'toggle', key: 'subtitleSpeaker', label: 'Speaker names' },
      { kind: 'button', label: 'Show the controls card again', run: extra.showHint },
    ],
    Accessibility: [
      { kind: 'choice', key: 'palette', label: 'Colour palette', help: 'Danger red becomes orange; good becomes blue. Eyes use shapes, not colour.', options: [['standard', 'Standard'], ['orange_blue', 'Orange and blue'], ['high_contrast', 'High contrast']] },
      { kind: 'toggle', key: 'reduceMotion', label: 'Reduce motion', help: 'No interface animation, no camera shake, no Drowsy blur.' },
      { kind: 'group', label: 'HOLD OR TOGGLE' },
      { kind: 'toggle', key: 'toggleSprint', label: 'Sprint toggles' },
      { kind: 'toggle', key: 'toggleCrouch', label: 'Crouch toggles' },
      { kind: 'toggle', key: 'toggleAim', label: 'Aim toggles' },
      { kind: 'toggle', key: 'toggleWalk', label: 'Walk toggles' },
      { kind: 'toggle', key: 'toggleBrimDial', label: 'Brim Dial opens on tap' },
      { kind: 'toggle', key: 'toggleShelter', label: 'Ducking behind things toggles' },
      { kind: 'group', label: 'PROMPTS' },
      { kind: 'choice', key: 'reflexMode', label: 'The Reflex', options: [['gauge', 'Composure gauge'], ['one_press', 'One press'], ['auto_stifle', 'Always stifle']] },
      { kind: 'toggle', key: 'relaxedTimers', label: 'Relaxed timers', help: 'Every prompt window ×1.5: Reflex, Fib, Hush, surrender, timed choices.' },
      { kind: 'toggle', key: 'holdInsteadOfMash', label: 'Hold instead of mash', help: 'Struggle, arm wrestling, shovelling coal, uncoupling.' },
    ],
    Gameplay: [
      { kind: 'choice', key: 'difficulty', label: 'Difficulty preset', help: 'Presets only set defaults. No achievement is locked by difficulty.', options: DIFFICULTY_PRESETS.map((p) => [p.id, p.name]) },
      ...DIFFICULTY_PRESETS.map((p): Row => ({ kind: 'note', label: p.name, help: `${p.blurb} Health ${p.healthRegen ? `${p.healthRegen.hp_per_s} HP/s after ${p.healthRegen.delay_s} s` : 'does not regenerate'}; gossip ×${p.gossip}; pursuit ×${p.pursuit}; law ×${p.law}; income ×${p.economy}.` })),
      { kind: 'button', label: 'Restore every setting to default', run: () => store.reset() },
      { kind: 'button', label: 'Restore every binding to the control map', run: () => controls.resetBindings() },
    ],
  };
}

const CONTEXT_GROUPS: [string, string[]][] = [
  ['ON FOOT', ['on_foot']], ['FIGHTING', ['aiming', 'melee']], ['HORSEBACK', ['mounted']], ['TRAIN CAB', ['train_cab']],
  ['ANYWHERE', ['any', 'restrained']], ['THE REFLEX AND FIBS', ['modal_reflex', 'modal_fib']], ['MENUS', ['menu']], ['DEVELOPER', ['dev', 'fly']],
];

export function settingsPage(book: Book, store: SettingsStore, controls: ControlsManager, extra: { showHint: () => void; toast: (t: string) => void }): Page {
  const tabNames = ['Controls', 'Camera', 'Interface', 'Accessibility', 'Gameplay'];
  let tab = 0;
  let rows: Row[] = [];
  let els: HTMLElement[] = [];
  let sel = 0;
  let col: Device = 'kbm';
  let capture: { action: string; device: Device; t: number } | null = null;
  let dialog: { el: HTMLElement; action: string; device: Device; binding: Binding; clashes: string[] } | null = null;
  const tabEls = tabNames.map((n, i) => h('div.subtab', { text: n, onclick: () => { tab = i; sel = 0; build(); } }));
  const strip = h('div.subtabs', null, ...tabEls);
  const list = h('div.rows', { role: 'list' });
  const head = h('div.ctrl-head', null, h('span', { text: 'ACTION' }), h('span', { text: 'KEYBOARD AND MOUSE' }), h('span', { text: 'GAMEPAD' }));
  const root = h('div', { style: { height: '100%', position: 'relative' } }, h('div.page-title', { text: 'Settings' }), h('div.page-sub', { text: 'Saved as you go, in this browser.' }), strip, head, list);
  const secs = () => sections(store, controls, extra);

  const controlRows = (): Row[] => {
    const out: Row[] = [];
    const acts = controls.plan.actions.filter((a) => !a.union && a.source !== 'feature');
    for (const [label, ctxs] of CONTEXT_GROUPS) {
      const these = acts.filter((a) => ctxs.includes(a.context));
      if (!these.length) continue;
      out.push({ kind: 'group', label });
      for (const a of these) out.push({ kind: 'bind', action: a });
    }
    const foreign = controls.plan.actions.filter((a) => a.source === 'feature');
    if (foreign.length) { out.push({ kind: 'group', label: 'OTHER FEATURES (NOT IN THE CONTROL MAP)' }); for (const a of foreign) out.push({ kind: 'bind', action: a }); }
    const real = controls.conflicts.filter((c) => c.kind === 'conflict');
    out.push({ kind: 'group', label: 'NOTES ON THE CONTROL MAP' });
    for (const c of real) out.push({ kind: 'note', label: `Shared input: ${c.input}`, help: `${actionLabel(c.a)} and ${actionLabel(c.b)} (${c.detail}).` });
    for (const e of controls.plan.parsed) for (const i of e.issues) out.push({ kind: 'note', label: actionLabel(e.action), help: i });
    return out;
  };

  const value = (k: keyof Settings) => store.get()[k];

  function rowEl(r: Row): HTMLElement {
    switch (r.kind) {
      case 'group': return h('div.row-group', { text: r.label });
      case 'note': return h('div.row', { style: { cursor: 'default' } }, h('div', null, h('div.row-label', { text: r.label }), r.help ? h('div.row-help', { text: r.help }) : null));
      case 'button': return h('div.row', null, h('div', null, h('div.row-label', { text: r.label }), r.help ? h('div.row-help', { text: r.help }) : null), h('div.ctl', null, actionGlyph(controls, 'menu_confirm', { showMode: false })));
      case 'bind': {
        const a = r.action;
        const fixed = a.type !== 'button';
        const cell = (d: Device) => {
          const c = h('div.bind-cell', { cls: `${col === d ? 'cur' : ''}`, 'data-dev': d });
          if (capture && capture.action === a.id && capture.device === d) { c.classList.add('capturing'); c.textContent = d === 'kbm' ? 'Press a key or button… (Esc cancels)' : 'Press a button… (Esc cancels)'; }
          else c.append(actionGlyph(controls, a.id, { device: d, all: true }));
          c.onclick = (e) => { e.stopPropagation(); col = d; startCapture(a, d); };
          return c;
        };
        const clash = controls.conflicts.filter((c) => c.kind === 'conflict' && (c.a === a.id || c.b === a.id));
        return h('div.row', { 'data-action': a.id }, h('div', null, h('div.row-label', { text: a.label }), fixed ? h('div.row-help', { text: 'Fixed (an axis).' }) : clash.length ? h('div.bind-warn', { text: `Shares ${clash[0]!.input} with ${actionLabel(clash[0]!.a === a.id ? clash[0]!.b : clash[0]!.a)}` }) : null), cell('kbm'), cell('pad'));
      }
      case 'slider': {
        const [lo, hi] = RANGES[r.key]!;
        const v = value(r.key) as number;
        const slider = h('div.slider', { '--v': String((v - lo) / (hi - lo)) }, h('div.fill'), h('div.knob'));
        slider.onclick = (e) => { const b = slider.getBoundingClientRect(); setNum(r.key, lo + ((e.clientX - b.left) / b.width) * (hi - lo)); };
        return h('div.row', null, h('div', null, h('div.row-label', { text: r.label }), r.help ? h('div.row-help', { text: r.help }) : null), h('div.ctl', null, slider, h('span.val', { text: r.fmt(v) })));
      }
      case 'toggle': {
        const on = !!value(r.key);
        return h('div.row', null, h('div', null, h('div.row-label', { text: r.label }), r.help ? h('div.row-help', { text: r.help }) : null), h('div.ctl', null, h('div.check', { cls: on ? 'on' : '' }), h('span', { text: on ? 'On' : 'Off' })));
      }
      case 'choice': {
        const v = value(r.key);
        const box = h('div.choicebox', null, ...r.options.map(([val, lbl]) => h('b', { cls: val === v ? 'on' : '', text: lbl, onclick: (e: Event) => { e.stopPropagation(); store.set({ [r.key]: val } as Partial<Settings>); } })));
        return h('div.row', null, h('div', null, h('div.row-label', { text: r.label }), r.help ? h('div.row-help', { text: r.help }) : null), h('div.ctl', null, box));
      }
    }
  }

  const selectable = (r: Row | undefined) => !!r && r.kind !== 'group' && r.kind !== 'note';

  function build(): void {
    tabEls.forEach((t, i) => t.classList.toggle('on', i === tab));
    head.hidden = tab !== 0;
    rows = tab === 0 ? controlRows() : secs()[tabNames[tab]!]!;
    const top = list.scrollTop;
    els = rows.map(rowEl);
    els.forEach((el, i) => { el.onmouseenter = () => { if (selectable(rows[i])) { sel = i; mark(); } }; el.onclick = () => { if (selectable(rows[i])) { sel = i; mark(); activate(); } }; });
    list.replaceChildren(...els);
    list.scrollTop = top;
    if (!selectable(rows[sel])) sel = rows.findIndex(selectable);
    mark();
    domStats.writes++;
  }
  function mark(): void {
    els.forEach((el, i) => el.classList.toggle('sel', i === sel));
    els[sel]?.querySelectorAll('.bind-cell').forEach((c) => c.classList.toggle('cur', (c as HTMLElement).dataset.dev === col));
    els[sel]?.scrollIntoView?.({ block: 'nearest' });
    tabEls.forEach((t, i) => t.classList.toggle('on', i === tab));
  }
  function setNum(k: keyof Settings, v: number): void {
    const [lo, hi, step] = RANGES[k]!;
    store.set({ [k]: Math.min(hi, Math.max(lo, Math.round(v / step) * step)) } as Partial<Settings>);
  }
  function adjust(d: number): void {
    const r = rows[sel];
    if (!r) return;
    if (r.kind === 'slider') { const [, , step] = RANGES[r.key]!; setNum(r.key, (value(r.key) as number) + d * step); }
    else if (r.kind === 'toggle') store.set({ [r.key]: !value(r.key) } as Partial<Settings>);
    else if (r.kind === 'choice') { const i = r.options.findIndex(([v]) => v === value(r.key)); store.set({ [r.key]: r.options[(i + d + r.options.length) % r.options.length]![0] } as Partial<Settings>); }
    else if (r.kind === 'bind') { col = col === 'kbm' ? 'pad' : 'kbm'; mark(); }
  }
  function activate(): void {
    const r = rows[sel];
    if (!r) return;
    if (r.kind === 'button') r.run();
    else if (r.kind === 'toggle') adjust(1);
    else if (r.kind === 'choice') adjust(1);
    else if (r.kind === 'bind') startCapture(r.action, col);
  }
  function startCapture(a: PlannedAction, d: Device): void {
    if (a.type !== 'button') { extra.toast('That one is an axis. It stays where it is.'); return; }
    capture = { action: a.id, device: d, t: 0 };
    book.capturing = true;
    controls.resetCapture();
    build();
  }
  function endCapture(): void { capture = null; book.capturing = false; build(); }
  function openDialog(action: string, device: Device, binding: Binding, clashes: string[]): void {
    const g = h('span.glyph', null, glyphEl(bindingGlyph(binding, controls.padStyle)));
    const el = h('div.dialog.paper', { role: 'alertdialog' },
      h('div.dialog-title', { text: 'Already spoken for' }),
      h('div.dialog-text', null, g, ` is already ${clashes.map(actionLabel).join(' and ')}. Give it to ${actionLabel(action)} anyway?`),
      h('div.choice-foot', { style: { justifyContent: 'flex-start' } },
        h('span', null, actionGlyph(controls, 'menu_confirm', { showMode: false }), 'Swap them'),
        h('span', null, actionGlyph(controls, 'menu_secondary', { showMode: false }), 'Keep both'),
        h('span', null, actionGlyph(controls, 'menu_back', { showMode: false }), 'Cancel')));
    dialog = { el, action, device, binding, clashes };
    root.append(el);
  }
  function closeDialog(): void { dialog?.el.remove(); dialog = null; endCapture(); }

  store.on(() => { if (book.page === 'settings') build(); });
  controls.onBindings(() => { if (book.page === 'settings' && !capture) build(); });

  return {
    id: 'settings', title: 'Settings', root,
    open() { build(); },
    close() { if (dialog) closeDialog(); if (capture) endCapture(); },
    back() {
      if (dialog) { closeDialog(); return true; }
      if (capture) { endCapture(); return true; }
      return false;
    },
    step(dt) {
      const ui = controls.ui;
      if (dialog) {
        if (ui.pressed('menu_confirm')) { const d = dialog; closeDialog(); controls.rebind(d.action, d.device, [d.binding], d.clashes[0]); extra.toast(`${actionLabel(d.action)} rebound; ${actionLabel(d.clashes[0]!)} took the old one.`); }
        else if (ui.pressed('menu_secondary')) { const d = dialog; closeDialog(); controls.rebind(d.action, d.device, [d.binding]); extra.toast(`${actionLabel(d.action)} rebound. Both share it now.`); }
        else if (ui.pressed('menu_back') || controls.lastRaw.keys.has('Escape')) closeDialog();
        return;
      }
      if (capture) {
        capture.t += dt;
        const b = controls.capture(capture.device);
        if (controls.lastRaw.keys.has('Escape') || capture.t > 8) { endCapture(); return; }
        if (b && capture.t > 0.12) {
          if ('key' in b && b.key === 'Escape') { endCapture(); return; }
          const clashes = controls.clashes(capture.action, capture.device, [b]);
          const { action, device } = capture;
          if (clashes.length) { openDialog(action, device, b, clashes); return; }
          capture = null;
          book.capturing = false;
          controls.rebind(action, device, [b]);
        }
        return;
      }
      if (ui.pressed('menu_up')) { let i = sel; do { i--; } while (i >= 0 && !selectable(rows[i])); if (i >= 0) { sel = i; mark(); } }
      if (ui.pressed('menu_down')) { let i = sel; do { i++; } while (i < rows.length && !selectable(rows[i])); if (i < rows.length) { sel = i; mark(); } }
      if (ui.pressed('menu_left')) adjust(-1);
      if (ui.pressed('menu_right')) adjust(1);
      if (ui.pressed('menu_confirm')) activate();
      if (ui.pressed('menu_details')) { tab = (tab + 1) % tabNames.length; sel = 0; build(); }
      if (ui.pressed('menu_secondary') && tab === 0) { const r = rows[sel]; if (r?.kind === 'bind') { controls.resetOne(r.action.id); extra.toast(`${r.action.label}: back to the control map.`); } }
    },
    hints: () => [
      h('span', null, actionGlyph(controls, 'menu_details', { showMode: false }), 'Next section'),
      h('span', null, actionGlyph(controls, 'menu_left', { showMode: false }), actionGlyph(controls, 'menu_right', { showMode: false }), 'Adjust'),
      h('span', null, actionGlyph(controls, 'menu_confirm', { showMode: false }), 'Change'),
      h('span', null, actionGlyph(controls, 'menu_secondary', { showMode: false }), 'Reset binding'),
    ],
  };
}
