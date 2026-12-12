/**
 * The core display panels: vitals, Decency hat, horse, weapon label, Cover and tintypes, wanted bill,
 * agency monocle, money, reticle and damage direction. Each builds its DOM once and updates through cells.
 */
import type { CoverReading, CrosshairState, PoolReading, WantedReading } from '../api';
import type { WeaponHudState } from '../../gunplay/api';
import type { HorseHudState } from '../../horse/api';
import { Linger, classCell, clamp01, formatMoney, h, prettyId, showCell, textCell, varCell, attrCell, domStats } from '../ui/dom';
import { icon } from '../ui/icons';
import { DECENCY_BANDS, HAT_SHADES, HUNCH_WORDS, TIER_NAMES, coverBand, decencyBand, hunchBand, polishWord } from './readings';

export interface FrameCtx {
  dt: number;
  /** Seconds since the HUD started. */
  t: number;
  fp: boolean;
  /** Status glance held (J hold): show everything that fades. */
  glance: boolean;
  exact: boolean;
  vitalsMode: 'on' | 'auto' | 'off';
  inCombat: boolean;
}

// ---------------- vitals ----------------
class PoolRow {
  readonly el: HTMLElement;
  private v: (n: number) => void;
  private n: (n: number) => void;
  private num: (s: string) => void;
  private low: (on: boolean) => void;
  private notchShow: (on: boolean) => void;
  last = -1;
  constructor(ico: string, cls: string, label: string) {
    const meter = h('div.meter', { cls }, h('div.fill'), h('div.seg'), h('i.notch', { hidden: true }));
    const num = h('span.num');
    this.el = h('div.vrow', { title: label, 'aria-label': label }, icon(ico), meter, num);
    this.v = varCell(meter, '--v');
    this.n = varCell(meter, '--n');
    this.num = textCell(num);
    this.low = classCell(this.el, 'low');
    this.notchShow = showCell(meter.querySelector('.notch') as HTMLElement);
  }
  update(p: PoolReading | null, exact: boolean): boolean {
    if (!p) return false;
    const f = clamp01(p.value / p.max);
    this.v(f);
    this.num(exact ? String(Math.round(p.value)) : '');
    this.low(f < 0.25);
    this.notchShow(p.ceiling !== undefined && p.ceiling < 1);
    if (p.ceiling !== undefined) this.n(clamp01(p.ceiling));
    const changed = this.last >= 0 && Math.abs(f - this.last) > 0.002;
    this.last = f;
    return changed;
  }
}

export class Vitals {
  readonly el: HTMLElement;
  readonly hp = new PoolRow('heart', 'red', 'Health');
  readonly st = new PoolRow('boot', '', 'Stamina');
  readonly nv = new PoolRow('watch', 'gilt', 'Nerve');
  readonly hat: HTMLElement;
  private linger = new Linger(5);
  private show: (on: boolean) => void;
  private faded: (on: boolean) => void;
  private compact: (on: boolean) => void;
  private hatShow: (on: boolean) => void;
  private hatShade: (s: string | null) => void;
  private hatBand: (s: string) => void;
  private hatFlash: (on: boolean) => void;
  private hatLinger = new Linger(6);
  private band = -1;
  private lastDecency: number | null = null;
  constructor() {
    const hatIco = icon('hat');
    const band = h('span.band');
    this.hat = h('div.hatbox', { title: 'Decency' }, hatIco, h('span', null, h('span.sc', { text: 'Decency ' }), band));
    this.el = h('div.vitals.paper', null, h('div.vitals-title', null, h('span', { text: 'CONSTITUTION' })), this.hp.el, this.st.el, this.nv.el, h('div.status', null, this.hat));
    this.show = showCell(this.el);
    this.faded = classCell(this.el, 'faded');
    this.compact = classCell(this.el, 'compact');
    this.hatShow = showCell(this.hat);
    this.hatShade = attrCell(hatIco, 'style');
    this.hatBand = textCell(band);
    this.hatFlash = classCell(this.hat, 'flash');
  }
  update(ctx: FrameCtx, hp: PoolReading | null, st: PoolReading | null, nv: PoolReading | null, decency: number | null): void {
    const any = !!(hp || st || nv || decency !== null);
    this.show(any && ctx.vitalsMode !== 'off');
    if (!any) return;
    let moving = false;
    if (this.hp.update(hp, ctx.exact)) moving = true;
    if (this.st.update(st, ctx.exact)) moving = true;
    if (this.nv.update(nv, ctx.exact)) moving = true;
    const notFull = [hp, st, nv].some((p) => p && p.value < p.max - 0.5);
    let decencyChanged = false;
    if (decency !== null) {
      const b = decencyBand(decency, this.band);
      if (this.lastDecency !== null && Math.round(decency) !== Math.round(this.lastDecency)) decencyChanged = true;
      this.lastDecency = decency;
      if (b !== this.band) this.band = b;
      this.hatShade(`--hat:${HAT_SHADES[b]}`);
      this.hatBand(ctx.exact ? `${DECENCY_BANDS[b]!.name} (${Math.round(decency)})` : DECENCY_BANDS[b]!.name);
    }
    const hatOn = this.hatLinger.step(ctx.dt, decencyChanged || ctx.glance);
    this.hatShow(decency !== null && hatOn);
    this.hatFlash(decencyChanged);
    const visible = ctx.vitalsMode === 'on' || this.linger.step(ctx.dt, moving || notFull || ctx.inCombat || ctx.glance || hatOn);
    this.faded(!visible);
    this.compact(ctx.fp);
  }
}

// ---------------- horse ----------------
export class HorsePanel {
  readonly el: HTMLElement;
  private show: (on: boolean) => void;
  private name: (s: string) => void;
  private gait: (s: string) => void;
  private stam: (n: number) => void;
  private fear: (n: number) => void;
  private bond: HTMLElement[];
  private bondLevel = -1;
  constructor() {
    const name = h('span.horse-name'), gait = h('span.horse-gait');
    const stam = h('div.meter', null, h('div.fill'), h('div.seg'));
    const fear = h('div.meter.red', null, h('div.fill'));
    this.bond = [0, 1, 2, 3, 4].map(() => h('i'));
    this.el = h('div.horsebox.paper', null,
      h('div.horse-head', null, icon('horse'), name, gait),
      h('div.horse-row', null, h('span.sc', { text: 'wind' }), stam),
      h('div.horse-row', null, h('span.sc', { text: 'nerves' }), fear),
      h('div.horse-row', null, h('span.sc', { text: 'bond' }), h('div.horse-bond', null, ...this.bond)));
    this.show = showCell(this.el);
    this.name = textCell(name);
    this.gait = textCell(gait);
    this.stam = varCell(stam, '--v');
    this.fear = varCell(fear, '--v');
  }
  update(s: HorseHudState | null, mounted: boolean, glance: boolean): void {
    this.show(!!s && (mounted || glance));
    if (!s) return;
    this.name(s.name);
    this.gait(s.gait ? s.gait[0]!.toUpperCase() + s.gait.slice(1) : '');
    this.stam(clamp01(s.stamina / (s.maxStamina || 1)));
    this.fear(clamp01(s.fear / 100));
    const lvl = Math.max(0, Math.min(5, Math.round(s.bondLevel)));
    if (lvl !== this.bondLevel) { this.bondLevel = lvl; this.bond.forEach((b, i) => b.classList.toggle('on', i < lvl)); domStats.writes++; }
  }
}

// ---------------- weapon: a cartridge-box label ----------------
export class WeaponPanel {
  readonly el: HTMLElement;
  private show: (on: boolean) => void;
  private faded: (on: boolean) => void;
  private name: (s: string) => void;
  private ammo: (s: string) => void;
  private count: (s: string) => void;
  private reserve: (s: string) => void;
  private gv: (n: number) => void;
  private gOn: (on: boolean) => void;
  private stateShow: (on: boolean) => void;
  private stateText: (s: string) => void;
  private pips: HTMLElement;
  private pipKey = '';
  private linger = new Linger(4);
  constructor() {
    const name = h('div.weapon-name'), ammo = h('div.weapon-ammo');
    const count = h('span'), reserve = h('small');
    this.pips = h('div.weapon-pips');
    const gilded = h('div.gilded', null, h('i.gilded-crown'));
    const state = h('span.stamp', { text: 'Reloading' });
    const stateWrap = h('div.weapon-state', null, state);
    this.el = h('div.weapon.paper', null,
      h('div.weapon-band', null, name, ammo),
      h('div.weapon-body', null,
        h('div', null, h('div.weapon-count', null, count, reserve), this.pips),
        h('div', { title: 'The Gilded Hour' }, gilded, h('div.gilded-label', { text: 'GILDED HOUR' }))),
      stateWrap);
    this.show = showCell(this.el);
    this.faded = classCell(this.el, 'faded');
    this.name = textCell(name);
    this.ammo = textCell(ammo);
    this.count = textCell(count);
    this.reserve = textCell(reserve);
    this.gv = varCell(gilded, '--v');
    this.gOn = classCell(this.el, 'gilded-on');
    this.stateShow = showCell(stateWrap);
    this.stateText = textCell(state);
  }
  update(ctx: FrameCtx, w: WeaponHudState | null): void {
    const has = !!w && !!w.weaponId;
    this.show(!!w);
    if (!w) return;
    this.name(has ? w.name : 'Bare Hands');
    this.ammo(has && w.ammoId ? prettyId(w.ammoId) : has ? '' : 'Fists of Fury (Moderate)');
    this.count(has ? `${w.loaded}` : '—');
    this.reserve(has ? `/ ${w.reserve}` : '');
    const key = has && w.capacity <= 16 ? `${w.loaded}/${w.capacity}` : '';
    if (key !== this.pipKey) {
      this.pipKey = key;
      const kids: HTMLElement[] = [];
      if (key) for (let i = 0; i < w.capacity; i++) kids.push(icon(i < w.loaded ? 'bullet' : 'bulletEmpty'));
      this.pips.replaceChildren(...kids);
      domStats.writes++;
    }
    this.gv(clamp01(w.gildedHour?.charge ?? 0));
    this.gOn(!!w.gildedHour?.active);
    const dry = has && w.loaded === 0 && !w.reloading;
    this.stateShow(w.reloading || dry);
    this.stateText(w.reloading ? 'Reloading' : 'Empty');
    this.faded(!this.linger.step(ctx.dt, has || ctx.glance || !!w.gildedHour?.active));
  }
}

// ---------------- Cover: the false moustache and the tintype row ----------------
export class CoverPanel {
  readonly el: HTMLElement;
  private show: (on: boolean) => void;
  private faded: (on: boolean) => void;
  private v: (n: number) => void;
  private band: (s: string) => void;
  private value: (s: string) => void;
  private row: HTMLElement;
  private collarV: (n: number) => void;
  private collarText: (s: string) => void;
  private collarShow: (on: boolean) => void;
  private rowKey = '';
  private tintypes = new Map<string, { el: HTMLElement; band: (s: string | null) => void; num: (s: string) => void; rose: (on: boolean) => void; title: (s: string | null) => void; conf: (on: boolean) => void; last: number }>();
  private linger = new Linger(6);
  private last: number | null = null;
  constructor() {
    const band = h('span.cover-band'), value = h('span.cover-value');
    const seam = h('div.cover-seam', null, h('div.fill'), h('div.stitch'));
    const face = h('div.cover-face', null, icon('moustache'), seam, value);
    this.row = h('div.tintypes');
    const collar = h('div.collar-ico'), collarText = h('span');
    const collarRow = h('div.collar', null, collar, collarText);
    this.el = h('div.coverbox.paper', { title: 'Cover: how well the gang believes you are who you say you are' },
      h('div.cover-head', null, h('span.cover-title', { text: 'COVER' }), band), face, this.row, collarRow);
    this.show = showCell(this.el);
    this.faded = classCell(this.el, 'faded');
    this.v = varCell(this.el, '--v');
    this.band = textCell(band);
    this.value = textCell(value);
    this.collarV = varCell(collar, '--v');
    this.collarText = textCell(collarText);
    this.collarShow = showCell(collarRow);
  }
  update(ctx: FrameCtx, c: CoverReading | null): void {
    this.show(!!c);
    if (!c) return;
    const changed = this.last !== null && Math.round(c.value) !== Math.round(this.last);
    this.last = c.value;
    this.v(clamp01(c.value / 100));
    this.band(coverBand(c.value));
    this.value(ctx.exact ? String(Math.round(c.value)) : '');
    const members = c.members ?? [];
    const near = members.some((m) => m.near);
    const key = members.map((m) => m.id).join(',');
    if (key !== this.rowKey) {
      this.rowKey = key;
      this.tintypes.clear();
      this.row.replaceChildren(...members.map((m) => {
        const num = h('div.tintype-num');
        const el = h('div.tintype', { title: m.name ?? prettyId(m.id) }, h('div.tintype-plate', null, h('div.tintype-eye')), h('div.tintype-name', { text: m.name ?? prettyId(m.id) }), num);
        this.tintypes.set(m.id, { el, band: attrCell(el, 'data-band'), num: textCell(num), rose: classCell(el, 'rose'), title: attrCell(el, 'title'), conf: classCell(el, 'confidant'), last: m.hunch });
        return el;
      }));
      domStats.writes++;
    }
    let rose = false;
    for (const m of members) {
      const t = this.tintypes.get(m.id);
      if (!t) continue;
      t.band(hunchBand(m.hunch, m.status));
      t.num(ctx.exact ? String(Math.round(m.hunch)) : '');
      t.title(`${m.name ?? prettyId(m.id)}: ${HUNCH_WORDS[hunchBand(m.hunch, m.status)]}`);
      t.conf(m.status === 'confidant');
      const up = m.hunch > t.last + 0.5;
      t.rose(up);
      if (up) rose = true;
      t.last = m.hunch;
    }
    this.collarShow(c.polish !== undefined);
    if (c.polish !== undefined) {
      this.collarV(clamp01(c.polish / 100));
      this.collarText(`Collar: ${polishWord(c.polish)}${ctx.exact ? ` (${Math.round(c.polish)})` : ''}`);
    }
    this.faded(!this.linger.step(ctx.dt, changed || rose || near || !!c.inCamp || ctx.glance));
  }
}

// ---------------- wanted bill, agency monocle, money ----------------
export class TopRight {
  readonly el: HTMLElement;
  private monoShow: (on: boolean) => void;
  private lensV: (n: number) => void;
  private rivets: HTMLElement[];
  private rivetN = -1;
  private posterShow: (on: boolean) => void;
  private amt: (s: string) => void;
  private tierName: (s: string) => void;
  private stars: HTMLElement[];
  private starN = -1;
  private doodle: (s: string | null) => void;
  private alarm: (on: boolean) => void;
  private moneyShow: (on: boolean) => void;
  private money: (s: string) => void;
  private moneyLinger = new Linger(6);
  private lastMoney: number | null = null;
  private lastTier = 0;
  private alarmT = 0;
  constructor() {
    this.rivets = [0, 1, 2, 3, 4].map(() => h('i'));
    const lens = h('div.monocle-lens');
    const mono = h('div.monocle', { title: 'Plunkett Trail in this region; rivets: Dossier tier' }, lens, h('div.monocle-rivets', null, ...this.rivets), h('div.monocle-name', { text: 'PLUNKETT' }));
    const amt = h('div.poster-amt'), tier = h('div.poster-tier');
    this.stars = [0, 1, 2, 3].map(() => icon('star'));
    const face = h('div.poster-face', null, icon('outlaw'), h('div.doodle'));
    const poster = h('div.poster.paper', { title: 'Region bounty and Response Tier' }, h('div.poster-head', { text: 'WANTED' }), face, amt, h('div.poster-stars', null, ...this.stars), tier);
    const money = h('span');
    const moneyEl = h('div.money.paper', { title: 'Cash on hand' }, icon('coin'), money);
    this.el = h('div.topright', null, h('div.topright-col', null, mono, moneyEl), poster);
    this.monoShow = showCell(mono);
    this.lensV = varCell(lens, '--v');
    this.posterShow = showCell(poster);
    this.amt = textCell(amt);
    this.tierName = textCell(tier);
    this.doodle = attrCell(face, 'class');
    this.alarm = classCell(poster, 'alarm');
    this.moneyShow = showCell(moneyEl);
    this.money = textCell(money);
  }
  update(ctx: FrameCtx, w: WantedReading | null, money: number | null, decency: number | null, menusOpen: boolean): void {
    const trail = w?.trail ?? 0;
    this.monoShow(!!w && (trail > 0 || ctx.glance));
    if (w) {
      this.lensV(clamp01(trail / 100));
      const n = Math.max(0, Math.min(5, Math.round(w.agencyTier ?? 0)));
      if (n !== this.rivetN) { this.rivetN = n; this.rivets.forEach((r, i) => r.classList.toggle('on', i < n)); domStats.writes++; }
    }
    const tier = Math.max(0, Math.min(4, Math.round(w?.tier ?? 0)));
    const wanted = !!w && (w.bounty_c > 0 || tier > 0);
    this.posterShow(wanted || (!!w && ctx.glance));
    if (w) {
      this.amt(formatMoney(w.bounty_c));
      this.tierName(TIER_NAMES[tier]!);
      if (tier !== this.starN) { this.starN = tier; this.stars.forEach((s, i) => s.classList.toggle('off', i >= tier)); domStats.writes++; }
      const doodle = decency === null ? '' : DECENCY_BANDS[decencyBand(decency)]!.doodle;
      this.doodle(`poster-face${doodle ? ` d-${doodle}` : ''}`);
      if (tier > this.lastTier) this.alarmT = 1;
      this.lastTier = tier;
    }
    this.alarmT = Math.max(0, this.alarmT - ctx.dt);
    this.alarm(this.alarmT > 0);
    const changed = money !== null && this.lastMoney !== null && money !== this.lastMoney;
    if (money !== null) this.lastMoney = money;
    this.moneyShow(money !== null && this.moneyLinger.step(ctx.dt, changed || ctx.glance || menusOpen));
    if (money !== null) this.money(formatMoney(money));
  }
}

// ---------------- reticle and damage direction ----------------
export class Reticle {
  readonly el: HTMLElement;
  private show: (on: boolean) => void;
  private gap: (n: number) => void;
  private hit: (on: boolean) => void;
  private dot: (on: boolean) => void;
  constructor() {
    this.el = h('div.reticle', { hidden: true }, h('i.r-t'), h('i.r-b'), h('i.r-l'), h('i.r-r'), h('i.r-dot'));
    this.show = showCell(this.el);
    this.gap = varCell(this.el, '--gap', 1, 'px');
    this.hit = classCell(this.el, 'hit');
    this.dot = classCell(this.el, 'dot-only');
  }
  /** fovY in degrees, viewport height in px, ui scale for the minimum gap. */
  update(s: CrosshairState | null, fovY: number, viewH: number, ui: number): void {
    const on = !!s && s.visible && s.style !== 'none';
    this.show(on);
    if (!s || !on) return;
    const px = (Math.tan(Math.max(0, s.spread_rad)) / Math.tan((fovY * Math.PI) / 360)) * (viewH / 2);
    this.gap(Math.max(5 * ui, Math.min(px, viewH * 0.3)));
    this.hit(!!s.hit);
    this.dot(s.style === 'dot');
  }
}

export class DamageIndicator {
  readonly el: HTMLElement;
  private arcs: { el: HTMLElement; t: number; ang: number; str: number; rot: (s: string | null) => void }[] = [];
  private next = 0;
  constructor() {
    this.el = h('div.dmg');
    for (let i = 0; i < 6; i++) {
      const el = h('i.dmg-arc');
      this.el.append(el);
      this.arcs.push({ el, t: 0, ang: 0, str: 0, rot: attrCell(el, 'style') });
    }
  }
  /** World-space source bearing (deg clockwise from north). */
  add(bearing: number, strength: number): void {
    const a = this.arcs[this.next++ % this.arcs.length]!;
    a.ang = bearing; a.t = 1.3; a.str = Math.max(0.35, Math.min(1, strength));
  }
  update(dt: number, heading: number): void {
    for (const a of this.arcs) {
      if (a.t <= 0) { a.rot(null); continue; }
      a.t -= dt;
      const rel = Math.round(a.ang - heading);
      const op = Math.max(0, Math.min(1, a.t / 0.8)) * a.str;
      a.rot(`transform: rotate(${rel}deg); opacity: ${op.toFixed(2)}`);
    }
  }
}
