/**
 * The pause map (spec 19.4): the Territory on a canvas with pan and zoom (mouse, keys, stick), a waypoint,
 * hover tooltips for regions, settlements and points of interest, a legend and layer filters.
 */
import type { CompassMarker } from '../api';
import type { ControlsManager } from '../controls/manager';
import { actionGlyph } from '../ui/glyph';
import { h, prettyId, translateCell } from '../ui/dom';
import { icon } from '../ui/icons';
import { distanceText, regionAt, type MapData } from '../world/mapData';
import { RAIL_STYLE, drawMap, toScreen, toWorld, type MapDrawStats, type MapLayers, type MapView } from '../world/mapRender';
import type { Page } from './book';

export interface MapContext {
  player(): { x: number; z: number; heading: number } | null;
  markers(): CompassMarker[];
  waypoint(): { x: number; z: number } | null;
  setWaypoint(p: { x: number; z: number } | null): void;
  discovered: ReadonlySet<string>;
  ui(): number;
  fonts: { display: string; text: string };
}

export class MapPage implements Page {
  readonly id = 'map';
  readonly title = 'Map';
  readonly root: HTMLElement;
  private canvas: HTMLCanvasElement;
  private viewEl: HTMLElement;
  private tip: HTMLElement;
  private tipPos: (x: number, y: number) => void;
  private cursorEl: HTMLElement;
  private cursorPos: (x: number, y: number) => void;
  private view: MapView = { cx: 7000, cz: 6000, scale: 0.05, w: 800, h: 600 };
  private fit = 0.05;
  private dirty = true;
  private mouse: { x: number; y: number } | null = null;
  private drag: { x: number; y: number; cx: number; cz: number; moved: boolean } | null = null;
  private pinned = false;
  layers: MapLayers = { roads: true, rails: true, pois: true, labels: true, regions: true };
  lastStats: MapDrawStats | null = null;
  private dpr = 1;
  private legendScale: HTMLElement;

  constructor(private readonly data: MapData, private readonly controls: ControlsManager, private readonly ctx: MapContext) {
    this.canvas = h('canvas');
    this.tip = h('div.map-tip.paper', { hidden: true });
    this.tipPos = translateCell(this.tip);
    this.cursorEl = h('div.map-cursor', { hidden: true });
    this.cursorPos = translateCell(this.cursorEl);
    this.viewEl = h('div.mapview', { role: 'img', 'aria-label': 'Map of the Territory' }, this.canvas, this.cursorEl, this.tip);
    this.legendScale = h('div.scale');
    this.root = h('div.mapwrap', null, this.viewEl, this.legend());
    const v = this.viewEl;
    v.addEventListener('wheel', (e) => { e.preventDefault(); const r = v.getBoundingClientRect(); this.zoomAt(Math.exp(-Math.sign(e.deltaY) * 0.25), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    v.addEventListener('mousedown', (e) => { if (e.button === 0) this.drag = { x: e.clientX, y: e.clientY, cx: this.view.cx, cz: this.view.cz, moved: false }; v.classList.add('dragging'); });
    window.addEventListener('mouseup', (e) => {
      v.classList.remove('dragging');
      const d = this.drag;
      this.drag = null;
      if (d && !d.moved && e.button === 0 && this.mouse) this.toggleWaypoint(this.mouse.x, this.mouse.y);
    });
    v.addEventListener('mousemove', (e) => {
      const r = v.getBoundingClientRect();
      this.mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
      if (this.drag) {
        const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) this.drag.moved = true;
        this.view.cx = this.drag.cx - dx / this.view.scale;
        this.view.cz = this.drag.cz - dy / this.view.scale;
        this.dirty = true;
      }
    });
    v.addEventListener('mouseleave', () => { this.mouse = null; });
    v.addEventListener('contextmenu', (e) => { e.preventDefault(); this.pinned = !this.pinned; });
  }

  private legend(): HTMLElement {
    const sw = (style: string) => {
      const st = RAIL_STYLE[style]!;
      return h('span.sw', { style: { borderTop: `${Math.max(2, st.width)}px ${st.dash.length ? 'dashed' : 'solid'} ${st.color}`, height: '0', background: st.casing ?? 'transparent' } });
    };
    const filter = (key: keyof MapLayers, label: string) => {
      const box = h('div.check', { cls: this.layers[key] ? 'on' : '' });
      return h('div.li', { style: { cursor: 'pointer' }, onclick: () => { this.layers[key] = !this.layers[key]; box.classList.toggle('on', this.layers[key]); this.dirty = true; } }, box, label);
    };
    return h('div.legend', null,
      h('h4', { text: 'LEGEND' }),
      h('div.li', null, icon('diamond'), 'Job'),
      h('div.li', null, icon('cross'), 'Waypoint'),
      h('div.li', null, icon('house'), 'Town'),
      h('div.li', null, icon('dot'), 'Point of interest'),
      h('div.li', null, icon('tent'), 'Camp'),
      h('div.li', null, icon('arrow'), 'You'),
      h('hr'),
      ...this.data.companies.map((c) => h('div.li', null, sw(c.style), c.short === 'H.T.' ? 'Harrowgate Transcontinental' : c.name.replace(/ \(.*\)$/, ''))),
      h('div.li', null, h('span.sw', { style: { height: '4px', background: '#6b4a2b', borderTop: '1px solid #efd9a6' } }), 'Main road'),
      h('div.li', null, h('span.sw', { style: { borderTop: '2px dashed #7a5a36', height: '0' } }), 'Wagon trail'),
      h('div.li', null, h('span.sw', { style: { height: '5px', background: '#7d9fae', border: '1px solid #1c1712' } }), 'River'),
      h('hr'),
      h('h4', { text: 'FILTERS' }),
      filter('pois', 'Points of interest'), filter('roads', 'Roads'), filter('rails', 'Railways'), filter('labels', 'Names'),
      h('hr'),
      this.legendScale);
  }

  open(): void {
    const r = this.viewEl.getBoundingClientRect();
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.view.w = Math.max(100, r.width);
    this.view.h = Math.max(100, r.height);
    this.canvas.width = Math.round(this.view.w * this.dpr);
    this.canvas.height = Math.round(this.view.h * this.dpr);
    const b = this.data.bounds;
    this.fit = Math.min(this.view.w / (b.x1 - b.x0), this.view.h / (b.z1 - b.z0)) * 0.96;
    this.view.scale = this.fit;
    this.view.cx = (b.x0 + b.x1) / 2;
    this.view.cz = (b.z0 + b.z1) / 2;
    this.pinned = false;
    this.dirty = true;
    this.draw();
  }

  /** Centre on a world point at a zoom (scripts and the lab). */
  focus(x: number, z: number, scale?: number): void {
    this.view.cx = x; this.view.cz = z;
    if (scale) this.view.scale = Math.max(this.fit, Math.min(1.5, scale));
    this.dirty = true;
  }

  zoomAt(f: number, sx = this.view.w / 2, sy = this.view.h / 2): void {
    const [wx, wz] = toWorld(this.view, sx, sy);
    const s = Math.max(this.fit, Math.min(1.5, this.view.scale * f));
    this.view.scale = s;
    this.view.cx = wx - (sx - this.view.w / 2) / s;
    this.view.cz = wz - (sy - this.view.h / 2) / s;
    this.dirty = true;
  }

  private cursor(): { x: number; y: number } {
    return this.controls.device === 'pad' || !this.mouse ? { x: this.view.w / 2, y: this.view.h / 2 } : this.mouse;
  }

  private toggleWaypoint(sx: number, sy: number): void {
    const wp = this.ctx.waypoint();
    if (wp) {
      const [px, py] = toScreen(this.view, wp.x, wp.z);
      if (Math.hypot(px - sx, py - sy) < 14 * this.ctx.ui()) { this.ctx.setWaypoint(null); this.dirty = true; return; }
    }
    const [x, z] = toWorld(this.view, sx, sy);
    const b = this.data.bounds;
    if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) return;
    this.ctx.setWaypoint({ x, z });
    this.dirty = true;
  }

  step(dt: number): void {
    const ui = this.controls.ui;
    const pan = 520 * dt / this.view.scale * this.ctx.ui();
    const raw = this.controls.lastRaw;
    let dx = (ui.held('menu_right') ? 1 : 0) - (ui.held('menu_left') ? 1 : 0);
    let dz = (ui.held('menu_down') ? 1 : 0) - (ui.held('menu_up') ? 1 : 0);
    // the left stick pans smoothly too
    const ax = raw.padAxes[0] ?? 0, az = raw.padAxes[1] ?? 0;
    if (Math.abs(ax) > 0.2) dx = ax;
    if (Math.abs(az) > 0.2) dz = az;
    if (dx || dz) { this.view.cx += dx * pan; this.view.cz += dz * pan; this.dirty = true; }
    const zin = (raw.padButtons[7] ?? 0) - (raw.padButtons[6] ?? 0) + (raw.keys.has('Equal') || raw.keys.has('NumpadAdd') ? 1 : 0) - (raw.keys.has('Minus') || raw.keys.has('NumpadSubtract') ? 1 : 0);
    if (Math.abs(zin) > 0.1) this.zoomAt(Math.exp(zin * dt * 2.2));
    if (raw.keys.has('Tab') && !this.tabHeld) this.zoomAt(this.view.scale > this.fit * 3 ? this.fit / this.view.scale : 4);
    this.tabHeld = raw.keys.has('Tab');
    // clamp to the world box
    const b = this.data.bounds;
    this.view.cx = Math.max(b.x0, Math.min(b.x1, this.view.cx));
    this.view.cz = Math.max(b.z0, Math.min(b.z1, this.view.cz));
    const c = this.cursor();
    if (ui.pressed('menu_confirm')) this.toggleWaypoint(c.x, c.y);
    if (ui.pressed('menu_details')) this.pinned = !this.pinned;
    this.cursorEl.hidden = this.controls.device !== 'pad';
    this.cursorPos(c.x, c.y);
    if (this.dirty) this.draw();
    if (!this.pinned) this.updateTip(c.x, c.y);
  }
  private tabHeld = false;

  private updateTip(sx: number, sy: number): void {
    const v = this.view, u = this.ctx.ui();
    let title = '', sub = '';
    let best = 16 * u;
    for (const s of this.data.settlements) {
      const [x, y] = toScreen(v, s.x, s.z);
      const d = Math.hypot(x - sx, y - sy);
      if (d < best) { best = d; title = s.name; sub = `“${s.motto}”\n${s.archetype[0]!.toUpperCase()}${s.archetype.slice(1)}, pop. ${s.population.toLocaleString('en-US')}`; }
    }
    if (!title && this.layers.pois) {
      best = 10 * u;
      for (const p of this.data.pois) {
        if (!this.ctx.discovered.has(p.id)) continue;
        const [x, y] = toScreen(v, p.x, p.z);
        const d = Math.hypot(x - sx, y - sy);
        if (d < best) { best = d; title = p.name; sub = p.description; }
      }
    }
    const [wx, wz] = toWorld(v, sx, sy);
    if (!title) {
      const { region, sub: sr } = regionAt(this.data, wx, wz);
      if (region) { title = region.name; sub = `${sr ? `${sr.name}. ` : ''}${prettyId(region.biome)}.\nBounty — · Trail ○○○○○ · Standing —`; }
    }
    const pl = this.ctx.player();
    if (title && pl) sub += `\n${distanceText(Math.hypot(wx - pl.x, wz - pl.z))} from you`;
    this.tip.hidden = !title;
    if (!title) return;
    const key = `${title}|${sub}`;
    if (this.tip.dataset.key !== key) {
      this.tip.dataset.key = key;
      this.tip.replaceChildren(h('div.t', { text: title }), ...sub.split('\n').map((l) => h('div.s', { text: l })));
    }
    const x = Math.min(sx + 18 * u, v.w - 230 * u), y = Math.min(sy + 18 * u, v.h - 110 * u);
    this.tipPos(x, y);
  }

  draw(): void {
    const g = this.canvas.getContext('2d');
    if (!g) return;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.lastStats = drawMap(g, this.data, this.view, {
      layers: this.layers, discovered: this.ctx.discovered, markers: this.ctx.markers(), waypoint: this.ctx.waypoint(), player: this.ctx.player(), ui: this.ctx.ui(), font: this.ctx.fonts,
    });
    this.dirty = false;
    const m = 120 / this.view.scale;
    this.legendScale.textContent = `120 px = ${distanceText(m)}`;
  }

  hints(): HTMLElement[] {
    const c = this.controls;
    return [
      h('span', null, actionGlyph(c, 'menu_confirm', { showMode: false }), 'Waypoint'),
      h('span', null, actionGlyph(c, 'menu_details', { showMode: false }), 'Pin details'),
      h('span', null, actionGlyph(c, 'menu_up', { showMode: false }), 'Pan'),
      h('span', { text: c.device === 'pad' ? 'LT / RT zoom' : 'Wheel, + / − or Tab: zoom' }),
    ];
  }

  markDirty(): void { this.dirty = true; }
  get viewState(): Readonly<MapView> { return this.view; }
}
