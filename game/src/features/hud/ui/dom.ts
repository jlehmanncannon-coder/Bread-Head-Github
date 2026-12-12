/**
 * The HUD's tiny component layer: element creation plus cached "cells" that only touch the DOM when a value
 * actually changes. Every per-frame write in the HUD goes through a cell, so `domStats.writes` counts them all
 * (the lab checks it stays at zero when nothing changes).
 */

export const domStats = { writes: 0 };

type Child = Node | string | number | null | undefined | false;

/**
 * Create an element. `sel` is a tag with optional classes, `div.card.paper`. Attributes starting with `on`
 * and holding functions become listeners; `style` may be an object; `text` sets textContent.
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  sel: K | `${K}.${string}`,
  attrs?: Record<string, unknown> | null,
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const [tag, ...classes] = sel.split('.');
  const el = document.createElement(tag as K);
  if (classes.length) el.className = classes.join(' ');
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'text') el.textContent = String(v);
      else if (k === 'cls') el.className = [el.className, String(v)].filter(Boolean).join(' ');
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
      else if (k.startsWith('--')) el.style.setProperty(k, String(v));
      else el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    el.append(typeof c === 'object' ? c : String(c));
  }
  return el;
}

/** Cached textContent writer. */
export function textCell(el: Element): (v: string) => void {
  let last: string | null = null;
  return (v) => {
    if (v === last) return;
    last = v;
    el.textContent = v;
    domStats.writes++;
  };
}

/** Cached CSS custom property writer (numbers are rounded to `digits` decimals to avoid jitter writes). */
export function varCell(el: HTMLElement, name: string, digits = 3, unit = ''): (v: number) => void {
  let last: string | null = null;
  const k = 10 ** digits;
  return (v) => {
    const s = (Math.round(v * k) / k) + unit;
    if (s === last) return;
    last = s;
    el.style.setProperty(name, s);
    domStats.writes++;
  };
}

/** Cached class toggle. */
export function classCell(el: Element, cls: string): (on: boolean) => void {
  let last: boolean | null = null;
  return (on) => {
    if (on === last) return;
    last = on;
    el.classList.toggle(cls, on);
    domStats.writes++;
  };
}

/** Cached attribute writer; null removes the attribute. */
export function attrCell(el: Element, name: string): (v: string | null) => void {
  let last: string | null | undefined;
  return (v) => {
    if (v === last) return;
    last = v;
    if (v === null) el.removeAttribute(name);
    else el.setAttribute(name, v);
    domStats.writes++;
  };
}

/** Cached visibility (the `hidden` attribute, which the stylesheet turns into display: none). */
export function showCell(el: HTMLElement): (on: boolean) => void {
  let last: boolean | null = null;
  return (on) => {
    if (on === last) return;
    last = on;
    el.hidden = !on;
    domStats.writes++;
  };
}

/** Cached transform writer for positioned markers (pixels, rounded to 0.5 px). */
export function translateCell(el: HTMLElement): (x: number, y: number) => void {
  let lx = NaN, ly = NaN;
  return (x, y) => {
    const rx = Math.round(x * 2) / 2, ry = Math.round(y * 2) / 2;
    if (rx === lx && ry === ly) return;
    lx = rx; ly = ry;
    el.style.transform = `translate(${rx}px, ${ry}px)`;
    domStats.writes++;
  };
}

/** Replace an element's children (not per-frame: used when a menu or card is built). */
export function setChildren(el: Element, ...children: Child[]): void {
  el.replaceChildren(...children.filter((c): c is Node | string | number => c !== null && c !== undefined && c !== false).map((c) => (typeof c === 'object' ? c : String(c))));
}

/** "Fade when irrelevant" (spec 19.1): visible while `active`, then for `linger` seconds after. */
export class Linger {
  private t = Infinity;
  constructor(private readonly linger: number) {}
  /** Returns whether the element should be visible this frame. */
  step(dt: number, active: boolean): boolean {
    if (active) this.t = 0;
    else this.t += dt;
    return this.t <= this.linger;
  }
  poke(): void { this.t = 0; }
}

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Money in cents as "$4.20" with a real minus sign. */
export function formatMoney(cents: number, signed = false): string {
  const neg = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const s = `$${Math.floor(abs / 100).toLocaleString('en-US')}.${String(abs % 100).padStart(2, '0')}`;
  return neg ? `−${s}` : signed ? `+${s}` : s;
}

/** A signed integer with a real minus sign: "+5", "−3". */
export function signed(n: number): string {
  const r = Math.round(n * 10) / 10;
  return r < 0 ? `−${Math.abs(r)}` : `+${r}`;
}

/** "chr_captain" -> "Captain"; "pickaxe_gulch" -> "Pickaxe Gulch". */
export function prettyId(id: string): string {
  return id.replace(/^(chr|npc|poi|item)_/, '').split('_').filter(Boolean).map((w) => w[0]!.toUpperCase() + w.slice(1)).join(' ');
}
