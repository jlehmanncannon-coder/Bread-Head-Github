/** Toasts (telegram strips), objective ticket, banners, subtitles and interaction prompts. */
import type { PromptOptions } from '../api';
import type { ControlsManager } from '../controls/manager';
import { actionGlyph } from '../ui/glyph';
import { classCell, domStats, h, showCell, textCell, translateCell, varCell } from '../ui/dom';
import { icon } from '../ui/icons';

export class Toasts {
  readonly el = h('div.toasts', { 'aria-live': 'polite' });
  private items: { el: HTMLElement; until: number; gone: boolean }[] = [];
  private t = 0;
  push(text: string, opts: { kind?: string; seconds?: number; icon?: string; why?: string } = {}): void {
    const el = h('div.toast', { cls: `k-${opts.kind ?? 'info'}` }, opts.icon ? icon(opts.icon) : null, h('span', null, text), opts.why ? h('span.why', { text: opts.why }) : null);
    this.el.append(el);
    this.items.push({ el, until: this.t + (opts.seconds ?? 4), gone: false });
    domStats.writes++;
    while (this.items.filter((i) => !i.gone).length > 6) this.expire(this.items.find((i) => !i.gone)!);
  }
  private expire(i: { el: HTMLElement; gone: boolean }): void {
    i.gone = true;
    i.el.classList.add('out');
    domStats.writes++;
    setTimeout(() => i.el.remove(), 450);
  }
  update(dt: number): void {
    this.t += dt;
    for (const i of this.items) if (!i.gone && this.t >= i.until) this.expire(i);
    if (this.items.length > 20) this.items = this.items.filter((i) => !i.gone);
  }
  clear(): void { for (const i of this.items) if (!i.gone) this.expire(i); }
}

export class Objective {
  readonly el: HTMLElement;
  private text: (s: string) => void;
  private show: (on: boolean) => void;
  constructor() {
    const t = h('div.objective-text');
    this.el = h('div.objective.paper', { hidden: true, 'aria-live': 'polite' }, h('span.objective-kind', { text: 'JOB' }), t);
    this.text = textCell(t);
    this.show = showCell(this.el);
  }
  set(text: string | null): void {
    this.show(!!text);
    if (!text) return;
    this.text(text);
    this.el.classList.remove('new');
    void this.el.offsetWidth;
    this.el.classList.add('new');
  }
}

export class Banner {
  readonly el: HTMLElement;
  private title: (s: string) => void;
  private sub: (s: string) => void;
  private until = -1;
  private t = 0;
  private out: (on: boolean) => void;
  private show: (on: boolean) => void;
  private kind: (on: boolean) => void;
  constructor() {
    const title = h('div.placard-title'), sub = h('div.placard-sub');
    this.el = h('div.placard', { hidden: true, role: 'status' }, h('div.placard-rule'), title, h('div.placard-rule'), sub);
    this.title = textCell(title);
    this.sub = textCell(sub);
    this.out = classCell(this.el, 'out');
    this.show = showCell(this.el);
    this.kind = classCell(this.el, 'k-wanted');
  }
  set(title: string, subtitle = '', seconds = 4): void {
    this.title(title);
    this.sub(subtitle);
    this.kind(/^wanted\b/i.test(title));
    this.until = this.t + seconds;
    this.show(true);
    this.out(false);
  }
  update(dt: number): void {
    this.t += dt;
    if (this.until < 0) return;
    if (this.t > this.until) this.out(true);
    if (this.t > this.until + 0.9) { this.show(false); this.until = -1; }
  }
}

export class Subtitles {
  readonly el: HTMLElement;
  private who: (s: string) => void;
  private whoShow: (on: boolean) => void;
  private text: (s: string) => void;
  private line: HTMLElement;
  private show: (on: boolean) => void;
  private until = -1;
  private t = 0;
  enabled = true;
  speakers = true;
  constructor() {
    const who = h('span.who'), text = h('span');
    this.line = h('div.subtitle', null, who, text);
    this.el = h('div.subtitles', { hidden: true, 'aria-live': 'polite' }, this.line);
    this.who = textCell(who);
    this.whoShow = showCell(who);
    this.text = textCell(text);
    this.show = showCell(this.el);
  }
  set(line: { speaker?: string; text: string; seconds?: number } | null): void {
    if (!line) { this.show(false); this.until = -1; return; }
    this.who(line.speaker ?? '');
    this.whoShow(!!line.speaker && this.speakers);
    this.text(line.text);
    this.show(this.enabled);
    this.until = this.t + (line.seconds ?? Math.max(2.2, 0.9 + line.text.length * 0.055));
  }
  update(dt: number): void {
    this.t += dt;
    if (this.until >= 0 && this.t > this.until) { this.show(false); this.until = -1; }
  }
}

interface PromptEntry { id: string; opts: PromptOptions; order: number; heldT: number }
interface Tag { el: HTMLElement; glyphHost: HTMLElement; ring: HTMLElement; action: string; label: (s: string) => void; hold: (s: string) => void; show: (on: boolean) => void; pos: (x: number, y: number) => void; p: (n: number) => void; noRing: (on: boolean) => void; hostile: (on: boolean) => void; sec: (on: boolean) => void }

/**
 * Interaction prompts (spec 19.1.4, 20.4): world-anchored paper tags, at most two on screen, highest priority
 * first, tap or hold with a filling ring. In first person the tags hang under the reticle.
 */
export class Prompts {
  readonly el = h('div.prompts');
  private entries = new Map<string, PromptEntry>();
  private tags: Tag[] = [];
  private order = 0;
  constructor(private readonly controls: ControlsManager) {
    for (let i = 0; i < 2; i++) {
      const glyphHost = h('span.ring');
      const label = h('span.ptag-label'), hold = h('span.ptag-hold');
      const el = h('div.ptag', { hidden: true }, glyphHost, label, hold);
      this.el.append(el);
      this.tags.push({ el, glyphHost, ring: glyphHost, action: '', label: textCell(label), hold: textCell(hold), show: showCell(el), pos: translateCell(el), p: varCell(glyphHost, '--p', 2), noRing: classCell(glyphHost, 'none'), hostile: classCell(el, 'hostile'), sec: classCell(el, 'secondary') });
    }
  }
  set(id: string, opts: PromptOptions): () => void {
    const prev = this.entries.get(id);
    this.entries.set(id, { id, opts, order: prev?.order ?? ++this.order, heldT: prev?.heldT ?? 0 });
    return () => { if (this.entries.get(id)?.opts === opts) this.entries.delete(id); };
  }
  remove(id: string): void { this.entries.delete(id); }
  get count(): number { return this.entries.size; }
  ids(): string[] { return [...this.entries.keys()]; }

  update(dt: number, project: (p: { x: number; y: number; z: number }) => { x: number; y: number } | null, viewW: number, viewH: number, ui: number, fp: boolean, suppressed: boolean): void {
    const list = [...this.entries.values()].sort((a, b) => (b.opts.priority ?? 0) - (a.opts.priority ?? 0) || b.order - a.order);
    for (const e of list) {
      const held = this.controls.physicallyHeld(e.opts.action);
      e.heldT = held ? e.heldT + dt : 0;
    }
    for (let i = 0; i < this.tags.length; i++) {
      const tag = this.tags[i]!;
      const e = suppressed ? undefined : list[i];
      tag.show(!!e);
      if (!e) continue;
      const o = e.opts;
      if (tag.action !== o.action) {
        tag.action = o.action;
        tag.glyphHost.replaceChildren(actionGlyph(this.controls, o.action, { showMode: false }));
        domStats.writes++;
      }
      tag.label(o.disabledReason ? `${o.label} — ${o.disabledReason}` : o.label);
      const holdS = o.hold_s ?? 0;
      tag.hold(holdS > 0 ? '(hold)' : '');
      tag.noRing(holdS <= 0 && !o.progress);
      const prog = o.progress ? o.progress() : holdS > 0 ? Math.min(1, e.heldT / holdS) : 0;
      tag.p(prog);
      tag.hostile(!!o.hostile);
      tag.sec(i > 0);
      const at = typeof o.at === 'function' ? o.at() : o.at;
      let x: number, y: number;
      const s = !fp && at ? project(at) : null;
      if (s && s.x > 0 && s.x < viewW && s.y > 0 && s.y < viewH) { x = s.x + 26 * ui; y = s.y - 16 * ui + i * 44 * ui; }
      else if (fp) { x = viewW / 2 - 60 * ui; y = viewH / 2 + 34 * ui + i * 44 * ui; }
      else { x = viewW / 2 + 70 * ui; y = viewH / 2 + 40 * ui + i * 44 * ui; }
      tag.pos(x, y);
    }
  }
}
