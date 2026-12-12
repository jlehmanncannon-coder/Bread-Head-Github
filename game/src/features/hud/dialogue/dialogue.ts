/**
 * Dialogue choices (tickets on a counter, with a burning fuse for timed ones), the Reflex card with its
 * wobbling Composure gauge, and the Fib slips. Presentational: the rules decide; these draw and report input.
 */
import type { ChoiceOption, ChoiceSettings, FibExcuse, ReflexCardView, ReflexHandle, ReflexInput, Witness } from '../api';
import type { ControlsManager } from '../controls/manager';
import { actionGlyph } from '../ui/glyph';
import { classCell, domStats, h, prettyId, varCell } from '../ui/dom';
import { icon } from '../ui/icons';

/** "CAPTAIN: Where have you been?" -> speaker and line. */
export function splitSpeaker(prompt: string): { speaker: string | null; line: string } {
  const m = prompt.match(/^\s*([A-Z][A-Z .'’-]{1,30}):\s*(.+)$/s);
  return m ? { speaker: m[1]!.trim(), line: m[2]!.trim() } : { speaker: null, line: prompt.trim() };
}

const TAG_WORDS: Record<string, string> = { blame: 'Blame', deflect: 'Deflect', half_truth: 'Half-truth', confess: 'Confess', rough: 'Rough', refined: 'Refined', kind: 'Kind', cruel: 'Cruel' };

export function witnessList(ws: (string | Witness)[] | undefined): Witness[] {
  return (ws ?? []).map((w) => (typeof w === 'string' ? { id: w, name: prettyId(w) } : { ...w, name: w.name ?? prettyId(w.id) }));
}

function listening(ws: Witness[]): HTMLElement {
  const kids: HTMLElement[] = [h('div.listening-label', { text: 'LISTENING' })];
  if (!ws.length) kids.push(h('div.listener.nobody', { text: 'Nobody. Say what you like.' }));
  for (const w of ws.slice(0, 8)) kids.push(h('div.listener', { title: w.name }, h('div.tintype-plate', null, h('div.tintype-eye')), h('div.tintype-name', { text: w.name })));
  if (ws.length > 8) kids.push(h('div.listener.nobody', { text: `+${ws.length - 8}` }));
  return h('div.listening', null, ...kids);
}

interface Pointer { dy: number; locked: boolean }

/** One open dialogue choice. `step` is called every frame by the HUD; resolves through `done`. */
export class ChoiceView {
  readonly el: HTMLElement;
  private opts: HTMLElement[] = [];
  private sel = 0;
  private t = 0;
  private fuse: ((n: number) => void) | null = null;
  private settled = false;
  private mouseAcc = 0;
  private closeT = -1;
  readonly key: Promise<string>;
  private resolve!: (k: string) => void;
  private selCells: ((on: boolean) => void)[] = [];
  private enabled: boolean[];

  constructor(private readonly controls: ControlsManager, prompt: string, private readonly options: ChoiceOption[], private readonly settings: ChoiceSettings) {
    this.key = new Promise((r) => { this.resolve = r; });
    const { speaker, line } = splitSpeaker(prompt);
    const who = settings.speaker ?? speaker;
    this.enabled = options.map((o) => !o.disabled);
    const def = settings.defaultKey;
    const optEls = options.map((o, i) => {
      const kb = h('span.k', null, actionGlyph(controls, `choice_${i + 1}`, { device: 'kbm' }));
      const pd = h('span.p', null, actionGlyph(controls, 'menu_confirm', { device: 'pad', index: 0 }));
      const el = h('div.opt', {
        cls: `${o.disabled ? 'disabled' : ''} ${o.key === def ? 'default' : ''}`, role: 'option', 'aria-disabled': o.disabled ? 'true' : null,
        onmouseenter: () => { if (!o.disabled) this.select(i); },
        onclick: (e: Event) => { e.stopPropagation(); if (!o.disabled) this.pick(i); },
      },
      h('span.hand', null, icon('hand')),
      h('span.opt-num', null, kb, pd),
      h('span', null, h('span.opt-label', { text: o.label }), o.disabled && o.reason ? h('span.opt-reason', { text: o.reason }) : null),
      o.tag ? h('span.stamp', { cls: `t-${o.tag}`, text: TAG_WORDS[o.tag] ?? o.tag }) : h('span'));
      this.selCells.push(classCell(el, 'sel'));
      return el;
    });
    this.opts = optEls;
    const fuseEl = settings.timer_s ? h('div.fuse') : null;
    if (fuseEl) this.fuse = varCell(fuseEl, '--v');
    this.el = h('div.choice', { role: 'dialog', 'aria-label': 'Dialogue choice' },
      h('div.choice-card.paper', null,
        h('div.choice-head', null,
          h('div', null, who ? h('div.choice-who', { text: who }) : null, h('div.choice-line', { text: speaker || who ? `“${line}”` : line })),
          listening(witnessList(settings.witnesses))),
        fuseEl,
        h('div.options', { role: 'listbox' }, ...optEls),
        h('div.choice-foot', null,
          h('span', null, actionGlyph(controls, 'menu_up', { showMode: false }), actionGlyph(controls, 'menu_down', { showMode: false }), 'choose'),
          h('span', null, actionGlyph(controls, 'menu_confirm', { showMode: false }), 'say it'))));
    this.sel = Math.max(0, this.enabled.indexOf(true));
    this.select(this.sel);
  }

  private select(i: number): void {
    if (this.settled || !this.enabled[i]) return;
    this.sel = i;
    this.selCells.forEach((c, j) => c(j === i));
  }

  private move(d: number): void {
    const n = this.options.length;
    for (let k = 1; k <= n; k++) {
      const j = (this.sel + d * k + n * 4) % n;
      if (this.enabled[j]) { this.select(j); return; }
    }
  }

  pick(i: number): void {
    if (this.settled || !this.enabled[i]) return;
    this.settled = true;
    this.select(i);
    this.opts[i]!.classList.add('chosen');
    domStats.writes++;
    this.closeT = 0.45;
    this.resolve(this.options[i]!.key);
  }

  /** Per frame. Returns false once it has finished its closing beat and should be removed. */
  step(dt: number, ptr: Pointer): boolean {
    this.t += dt;
    if (this.settled) { this.closeT -= dt; return this.closeT > 0; }
    const ui = this.controls.ui;
    const armed = this.t > 0.25; // ignore a key still held from whatever opened the choice
    if (ui.pressed('menu_up') || ui.pressed('menu_left')) this.move(-1);
    if (ui.pressed('menu_down') || ui.pressed('menu_right')) this.move(1);
    for (let k = 1; k <= Math.min(4, this.options.length); k++) {
      const id = k <= 3 ? `fib_choice_${k}` : 'choice_4';
      // number keys only (the fib ids also carry the d-pad, which navigates here)
      if (ui.pressed(id) && this.controls.lastRaw.keys.has(`Digit${k}`) && armed) { this.pick(k - 1); return true; }
    }
    if (ptr.locked) {
      this.mouseAcc += ptr.dy;
      if (Math.abs(this.mouseAcc) > 46) { this.move(Math.sign(this.mouseAcc)); this.mouseAcc = 0; }
    }
    if (armed && ui.pressed('menu_confirm')) { this.pick(this.sel); return true; }
    const total = this.settings.timer_s ?? 0;
    if (total > 0) {
      const rem = Math.max(0, 1 - this.t / total);
      this.fuse?.(rem);
      if (rem <= 0) {
        const def = this.options.findIndex((o) => o.key === this.settings.defaultKey && !o.disabled);
        this.pick(def >= 0 ? def : Math.max(0, this.enabled.indexOf(true)));
      }
    }
    return true;
  }

  /** Lab and tests: choose by key without input. */
  pickKey(key: string): boolean {
    const i = this.options.findIndex((o) => o.key === key);
    if (i < 0 || !this.enabled[i]) return false;
    this.pick(i);
    return true;
  }
  get selected(): string { return this.options[this.sel]?.key ?? ''; }
}

/** The Reflex card (spec 6.5.2): urge, Composure gauge with the breeding line, Stifle (hold) and Indulge (tap). */
export class ReflexView implements ReflexHandle {
  readonly el: HTMLElement;
  private m: (n: number) => void;
  private timer: (n: number) => void;
  private stifling: (on: boolean) => void;
  private ok: (on: boolean) => void;
  private bad: (on: boolean) => void;
  closed = false;
  private closeT = -1;
  private t = 0;
  constructor(private readonly controls: ControlsManager, card: ReflexCardView) {
    const gauge = h('div.gauge', null, h('div.gauge-fill'), h('div.gauge-line'), h('i.gauge-marker'));
    const timer = h('div.reflex-timer');
    const dots = (card.witnesses ?? []).map((w) => h('i.wdot', { cls: w.sight, title: w.name ?? prettyId(w.id) }));
    const onePress = card.mode === 'one_press';
    this.el = h('div.reflex.paper', { cls: `${onePress ? 'one-press' : ''} ${(card.tier ?? 1) >= 2 ? 'wobble' : ''}`, role: 'alertdialog', 'aria-label': 'The Reflex' },
      h('div.reflex-band', { text: 'THE REFLEX' }),
      h('div.reflex-body', null,
        h('div.reflex-urge', { text: `“${card.urge}”` }),
        gauge,
        h('div.gauge-label', null, h('span', { text: 'COMPOSURE' }), h('span', { text: 'URGE ▶' })),
        timer,
        h('div.reflex-actions', null,
          h('span', { style: card.canStifle === false ? { opacity: '0.4' } : undefined, title: card.canStifle === false ? 'Not enough Nerve' : undefined },
            onePress ? null : h('span.gl-mode', { text: 'hold' }), actionGlyph(controls, 'reflex_stifle', { showMode: false }), onePress ? 'Stifle (press)' : 'Stifle'),
          h('span', null, actionGlyph(controls, 'reflex_indulge', { showMode: false }), 'Indulge'),
          h('span.witnesses', null, dots.length ? 'seen by ' : 'nobody looking', ...dots))));
    this.m = varCell(this.el, '--m', 1);
    this.timer = varCell(timer, '--v');
    this.stifling = classCell(this.el, 'stifling');
    this.ok = classCell(this.el, 'done-ok');
    this.bad = classCell(this.el, 'done-bad');
  }
  update(marker: number, remaining: number): ReflexInput {
    this.m(Math.max(0, Math.min(100, marker)));
    this.timer(Math.max(0, Math.min(1, remaining)));
    const ui = this.controls.ui;
    const armed = this.t > 0.15;
    const stifleHeld = !this.closed && ui.held('reflex_stifle');
    this.stifling(stifleHeld);
    return { stifleHeld, indulge: !this.closed && armed && ui.pressed('reflex_indulge'), pressed: !this.closed && armed && ui.pressed('reflex_stifle') };
  }
  close(outcome: 'stifled' | 'failed' | 'indulged' | null): void {
    if (this.closed) return;
    this.closed = true;
    this.ok(outcome === 'stifled');
    this.bad(outcome === 'failed' || outcome === 'indulged');
    const band = this.el.querySelector('.reflex-band');
    if (band && outcome) band.textContent = outcome === 'stifled' ? 'STIFLED' : outcome === 'indulged' ? 'INDULGED' : 'IT HAPPENED';
    this.closeT = outcome ? 0.9 : 0;
  }
  /** HUD frame step: false when it should be removed. */
  step(dt: number): boolean {
    this.t += dt;
    if (!this.closed) return true;
    this.closeT -= dt;
    return this.closeT > 0;
  }
}

/** The Fib window (spec 6.5.3): three paper slips, 1/2/3 or D-pad left/up/right, "say nothing" on time-out. */
export class FibView {
  readonly el: HTMLElement;
  readonly result: Promise<string | null>;
  private resolve!: (k: string | null) => void;
  private slips: HTMLElement[];
  private sel = -1;
  private t = 0;
  private fuse: (n: number) => void;
  private settled = false;
  private closeT = 0;
  constructor(private readonly controls: ControlsManager, private readonly excuses: FibExcuse[], private readonly timer: number, witnesses: Witness[]) {
    this.result = new Promise((r) => { this.resolve = r; });
    this.slips = excuses.slice(0, 3).map((e, i) => h('div.slip.paper', { onclick: () => this.pick(i), onmouseenter: () => this.hover(i) },
      actionGlyph(controls, `fib_choice_${i + 1}`, { showMode: false }),
      h('div.slip-text', { text: `“${e.text}”` }),
      e.plausibility !== undefined ? h('div.slip-plaus', { text: plausWord(e.plausibility) }) : null));
    const fuse = h('div.fuse');
    this.fuse = varCell(fuse, '--v');
    this.el = h('div.fib', { role: 'dialog', 'aria-label': 'Cover story' },
      h('div.fib-title', { text: witnesses.length ? `QUICK, A STORY — ${witnesses.map((w) => w.name).join(', ')} saw that` : 'QUICK, A STORY' }),
      h('div.fib-slips', null, ...this.slips),
      fuse,
      h('div.fib-none', { text: 'Or say nothing, and let it hang there.' }));
  }
  private hover(i: number): void { this.sel = i; this.slips.forEach((s, j) => s.classList.toggle('sel', j === i)); domStats.writes++; }
  pick(i: number | null): void {
    if (this.settled) return;
    this.settled = true;
    if (i !== null) this.hover(i);
    this.closeT = 0.4;
    this.resolve(i === null ? null : this.excuses[i]?.key ?? null);
  }
  step(dt: number): boolean {
    this.t += dt;
    if (this.settled) { this.closeT -= dt; return this.closeT > 0; }
    const ui = this.controls.ui;
    if (this.t > 0.2) for (let k = 1; k <= Math.min(3, this.slips.length); k++) if (ui.pressed(`fib_choice_${k}`)) { this.pick(k - 1); return true; }
    if (this.sel >= 0 && ui.pressed('menu_confirm') && this.t > 0.2) { this.pick(this.sel); return true; }
    const rem = Math.max(0, 1 - this.t / this.timer);
    this.fuse(rem);
    if (rem <= 0) this.pick(null);
    return true;
  }
}

function plausWord(p: number): string {
  if (p >= 0.75) return 'Believable';
  if (p >= 0.5) return 'Plausible';
  if (p >= 0.3) return 'A stretch';
  return 'Nobody will buy it';
}

