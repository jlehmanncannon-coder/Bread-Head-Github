/**
 * The pause book: index tabs across the top (Paused, Map, Journal, Satchel, Horse, Pedigree, Settings), a page,
 * and a footer of glyph hints. Every page works with a gamepad alone and closes with B or Esc (spec 19.1.6).
 */
import type { ControlsManager } from '../controls/manager';
import { actionGlyph } from '../ui/glyph';
import { domStats, h } from '../ui/dom';
import { icon } from '../ui/icons';

export interface Page {
  id: string;
  title: string;
  root: HTMLElement;
  /** Footer hints for this page. */
  hints?: () => (HTMLElement | string)[];
  open?(): void;
  close?(): void;
  /** Per frame while showing (navigation lives here). */
  step?(dt: number): void;
  /** Back pressed: return true if the page handled it (closing a dialog, leaving capture). */
  back?(): boolean;
}

/** Up/down list with a highlighted row; mouse hover selects, click confirms. */
export class ListNav {
  sel = 0;
  constructor(public items: HTMLElement[], private readonly onConfirm: (i: number) => void, private readonly cls = 'sel') {
    this.bind();
  }
  bind(): void {
    this.items.forEach((el, i) => {
      el.onmouseenter = () => this.set(i);
      el.onclick = () => { this.set(i); this.onConfirm(i); };
    });
    this.set(Math.min(this.sel, Math.max(0, this.items.length - 1)));
  }
  set(i: number): void {
    if (!this.items.length) return;
    this.sel = (i + this.items.length) % this.items.length;
    this.items.forEach((el, j) => el.classList.toggle(this.cls, j === this.sel));
    this.items[this.sel]!.scrollIntoView?.({ block: 'nearest' });
    domStats.writes++;
  }
  step(controls: ControlsManager): void {
    const ui = controls.ui;
    if (ui.pressed('menu_up')) this.set(this.sel - 1);
    if (ui.pressed('menu_down')) this.set(this.sel + 1);
    if (ui.pressed('menu_confirm')) this.onConfirm(this.sel);
  }
}

export class Book {
  readonly el: HTMLElement;
  private tabsEl: HTMLElement;
  private pageEl: HTMLElement;
  private footEl: HTMLElement;
  private pages: Page[] = [];
  private current: Page | null = null;
  isOpen = false;
  /** Seconds since opening (ignore the key that opened it). */
  private t = 0;
  onOpenChange: (open: boolean, page: string | null) => void = () => {};

  constructor(private readonly controls: ControlsManager) {
    this.tabsEl = h('div.tabs', { role: 'tablist' });
    this.pageEl = h('div.page');
    this.footEl = h('div.book-foot');
    this.el = h('div.book', { role: 'dialog', 'aria-label': 'Pause book', hidden: true }, this.tabsEl, this.pageEl, this.footEl);
  }

  add(page: Page): void {
    const existing = this.pages.findIndex((p) => p.id === page.id);
    if (existing >= 0) this.pages[existing] = page; else this.pages.push(page);
    this.renderTabs();
  }
  has(id: string): boolean { return this.pages.some((p) => p.id === id); }
  get page(): string | null { return this.isOpen ? this.current?.id ?? null : null; }

  private renderTabs(): void {
    const tabs = this.pages.map((p) => h('div.tab', { cls: this.current === p ? 'on' : '', role: 'tab', 'aria-selected': this.current === p ? 'true' : 'false', onclick: () => this.show(p.id), text: p.title }));
    this.tabsEl.replaceChildren(...tabs,
      h('div.tab-hints', null, actionGlyph(this.controls, 'menu_tab_prev', { showMode: false }), icon('arrow', 'small'), actionGlyph(this.controls, 'menu_tab_next', { showMode: false })));
  }

  private renderFoot(): void {
    const extra = this.current?.hints?.() ?? [];
    this.footEl.replaceChildren(
      ...extra.map((x) => (typeof x === 'string' ? h('span', { text: x }) : x)),
      h('span', null, actionGlyph(this.controls, 'menu_back', { showMode: false }), this.current?.id === 'front' ? 'Resume' : 'Close'),
      h('span.right', { text: 'The Territory waits. It is very patient.' }));
  }

  show(id: string): void {
    const p = this.pages.find((x) => x.id === id);
    if (!p) return;
    if (this.current && this.current !== p) this.current.close?.();
    const changed = this.current !== p;
    this.current = p;
    if (changed || !this.pageEl.firstChild) this.pageEl.replaceChildren(p.root);
    if (!this.isOpen) {
      this.isOpen = true;
      this.el.hidden = false;
      this.t = 0;
    }
    this.renderTabs();
    this.renderFoot();
    if (changed) p.open?.();
    this.onOpenChange(true, p.id);
  }

  /** Re-render the footer (a page changed its hints). */
  refreshFoot(): void { if (this.isOpen) this.renderFoot(); }

  close(): void {
    if (!this.isOpen) return;
    this.current?.close?.();
    this.isOpen = false;
    this.el.hidden = true;
    this.current = null;
    this.onOpenChange(false, null);
  }

  step(dt: number): void {
    if (!this.isOpen || !this.current) return;
    this.t += dt;
    const ui = this.controls.ui;
    const armed = this.t > 0.15;
    if (this.capturing) { this.current.step?.(dt); return; }
    if (armed && ui.pressed('menu_tab_prev')) { this.cycle(-1); return; }
    if (armed && ui.pressed('menu_tab_next')) { this.cycle(1); return; }
    if (armed && (ui.pressed('menu_back') || ui.pressed('pause'))) {
      if (this.current.back?.()) return;
      this.close();
      return;
    }
    const hot: [string, string][] = [['map', 'map'], ['journal', 'journal'], ['satchel', 'satchel'], ['horse_panel', 'horse'], ['pedigree_book', 'pedigree']];
    if (armed) for (const [action, page] of hot) {
      if (ui.pressed(action)) { if (this.current.id === page) this.close(); else this.show(page); return; }
    }
    if (armed) this.current.step?.(dt);
  }

  /** A page sets this while it is capturing a key (rebinding) so hotkeys do not steal it. */
  capturing = false;

  cycle(d: number): void {
    const i = this.pages.findIndex((p) => p === this.current);
    const next = this.pages[(i + d + this.pages.length) % this.pages.length]!;
    this.show(next.id);
  }
}

/** The front page: resume, jump to pages, a deadpan note. */
export function frontPage(controls: ControlsManager, actions: { label: string; run: () => void }[], note: () => { head: string; text: string }): Page {
  const btns = actions.map((a) => h('button.mbtn', { type: 'button', text: a.label }));
  const noteEl = h('div.front-note');
  const nav = new ListNav(btns, (i) => actions[i]!.run());
  const root = h('div.front', null,
    h('div', null, h('div.page-title', { text: 'Paused' }), h('div.page-sub', { text: 'The world holds its breath. The cattle do not notice.' }), h('div.front-menu', null, ...btns)),
    h('div', { style: { marginTop: 'calc(var(--u) * 64)' } }, noteEl));
  return {
    id: 'front', title: 'Paused', root,
    open() {
      const n = note();
      noteEl.replaceChildren(h('span.display', { text: n.head }), n.text);
      nav.set(0);
    },
    step() { nav.step(controls); },
    hints: () => [h('span', null, actionGlyph(controls, 'menu_confirm', { showMode: false }), 'Select')],
  };
}

/** A tabbed side list with a ledger page: the Journal shell. */
export function journalPage(controls: ControlsManager, sections: { id: string; title: string; empty: string; render?: (root: HTMLElement) => void }[]): Page {
  const tabs = sections.map((s) => h('div.subtab', { text: s.title }));
  const body = h('div.ledger');
  const show = (i: number) => {
    const s = sections[i]!;
    body.replaceChildren(h('div.page-title', { text: s.title, style: { fontSize: 'calc(var(--u) * 20 * var(--t))', marginBottom: 'calc(var(--u) * 6)' } }));
    if (s.render) s.render(body); else body.append(h('div.empty', { text: s.empty }));
  };
  const nav = new ListNav(tabs, show, 'on');
  nav.items.forEach((el, i) => { el.onmouseenter = null; el.onclick = () => { nav.set(i); show(i); }; });
  const root = h('div', null, h('div.page-title', { text: 'Journal' }), h('div.page-sub', { text: 'Kept in pencil, in case of revisions.' }),
    h('div.shell', null, h('div.shell-side', null, ...tabs), body));
  return {
    id: 'journal', title: 'Journal', root,
    open() { show(nav.sel); },
    step() {
      const ui = controls.ui;
      if (ui.pressed('menu_up')) { nav.set(nav.sel - 1); show(nav.sel); }
      if (ui.pressed('menu_down')) { nav.set(nav.sel + 1); show(nav.sel); }
    },
    hints: () => [h('span', null, actionGlyph(controls, 'menu_up', { showMode: false }), actionGlyph(controls, 'menu_down', { showMode: false }), 'Section')],
  };
}

/** The Satchel shell (spec 19.6): pockets as tabs, empty slots, cash in the footer. */
export function satchelPage(controls: ControlsManager, money: () => number | null, format: (c: number) => string): Page {
  const pockets = ['Consumables', 'Valuables', 'Pelts', 'Documents', 'Keepsakes'];
  const tabs = pockets.map((p) => h('div.subtab', { text: p }));
  const slots = h('div.slots');
  const desc = h('div.row-help', { style: { minHeight: 'calc(var(--u) * 50)', fontSize: 'calc(var(--u) * 14 * var(--t))' } });
  const cash = h('span');
  let sel = 0;
  const show = () => {
    tabs.forEach((t, i) => t.classList.toggle('on', i === sel));
    slots.replaceChildren(...Array.from({ length: 18 }, () => h('div.slot')));
    desc.textContent = sel === 4 ? 'Nothing in here that could identify you. Keep it that way.' : `No ${pockets[sel]!.toLowerCase()}. The satchel is, frankly, embarrassing.`;
    const m = money();
    cash.textContent = m === null ? 'Cash —' : `Cash ${format(m)}`;
  };
  tabs.forEach((t, i) => { t.onclick = () => { sel = i; show(); }; });
  const root = h('div', null, h('div.page-title', { text: 'Satchel' }), h('div.page-sub', { text: 'Carried items can be found in a satchel search.' }),
    h('div.subtabs', null, ...tabs), slots, desc,
    h('div.satchel-foot', null, cash, h('span', { text: 'Quick slots: 8 9 0' })));
  return {
    id: 'satchel', title: 'Satchel', root,
    open: show,
    step() {
      const ui = controls.ui;
      if (ui.pressed('menu_left')) { sel = (sel + pockets.length - 1) % pockets.length; show(); }
      if (ui.pressed('menu_right')) { sel = (sel + 1) % pockets.length; show(); }
    },
    hints: () => [h('span', null, actionGlyph(controls, 'menu_left', { showMode: false }), actionGlyph(controls, 'menu_right', { showMode: false }), 'Pocket')],
  };
}

/** A framed page another feature can draw in (spec 19.7: Horse and Pedigree). */
export function panelPage(id: string, title: string, sub: string, empty: string): Page & { setRender(r: ((root: HTMLElement) => void | (() => void)) | null): void } {
  const frame = h('div.frame-empty', null, h('div', { text: empty }));
  const root = h('div', null, h('div.page-title', { text: title }), h('div.page-sub', { text: sub }), frame);
  let render: ((root: HTMLElement) => void | (() => void)) | null = null;
  let cleanup: (() => void) | void;
  return {
    id, title, root,
    setRender(r) { render = r; },
    open() {
      if (!render) return;
      const host = h('div', { style: { height: '100%', width: '100%' } });
      frame.replaceChildren(host);
      frame.style.display = 'block';
      cleanup = render(host);
    },
    close() { if (cleanup) cleanup(); cleanup = undefined; },
  };
}
