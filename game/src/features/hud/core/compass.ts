/**
 * The compass ribbon (spec 19.1/19.2): a timetable-header strip. The tape of ticks and letters is one element
 * translated by the heading (one write per frame at most); markers are a fixed pool positioned by bearing.
 */
import type { CompassMarker } from '../api';
import { attrCell, domStats, h, showCell, textCell, translateCell, classCell } from '../ui/dom';
import { iconSvg } from '../ui/icons';
import { bearingTo, distanceText, relBearing, type MapData } from '../world/mapData';

const SPAN_DEG = 170; // degrees visible across the strip
const POOL = 20;
const KIND_ICON: Record<CompassMarker['kind'], string> = {
  mission: 'diamond', waypoint: 'cross', gang: 'hat', witness: 'skull', agent: 'monocle', camp: 'tent', settlement: 'house', poi: 'dot', search: 'eye',
};
const KIND_RANK: Record<CompassMarker['kind'], number> = { mission: 0, waypoint: 1, agent: 2, witness: 3, search: 4, gang: 5, camp: 6, settlement: 7, poi: 8 };

interface Slot { el: HTMLElement; pos: (x: number, y: number) => void; show: (on: boolean) => void; kind: (s: string | null) => void; html: string; op: (s: string | null) => void }

export class Compass {
  readonly el: HTMLElement;
  private tape: HTMLElement;
  private tapePos: (x: number, y: number) => void;
  private slots: Slot[] = [];
  private caption: HTMLElement;
  private capShow: (on: boolean) => void;
  private capDist: (s: string) => void;
  private capName: (s: string) => void;
  private capIcon: HTMLElement;
  private capIconHtml = '';
  private fpCls: (on: boolean) => void;
  private show: (on: boolean) => void;
  private width = 600;
  private candidates: CompassMarker[] = [];
  private scanT = 0;

  constructor(private readonly data: MapData | null) {
    this.tape = h('div.compass-tape');
    const marks = h('div.compass-marks');
    for (let i = 0; i < POOL; i++) {
      const el = h('div.compass-mark', { hidden: true });
      marks.append(el);
      this.slots.push({ el, pos: translateCell(el), show: showCell(el), kind: attrCell(el, 'class'), html: '', op: attrCell(el, 'data-o') });
    }
    const strip = h('div.compass-strip', null, this.tape, marks);
    this.capIcon = h('span.ico');
    const dist = h('span.dist'), name = h('span');
    this.caption = h('div.compass-caption', null, this.capIcon, dist, name);
    this.el = h('div.compass', { role: 'img', 'aria-label': 'Compass' }, strip, h('i.compass-pointer'), this.caption);
    this.tapePos = translateCell(this.tape);
    this.capShow = showCell(this.caption);
    this.capDist = textCell(dist);
    this.capName = textCell(name);
    this.fpCls = classCell(this.el, 'fp');
    this.show = showCell(this.el);
  }

  /** Build the tape for a strip width in CSS pixels (called on resize / scale change). */
  layout(widthPx: number): void {
    this.width = widthPx;
    const ppd = widthPx / SPAN_DEG;
    const kids: HTMLElement[] = [];
    // tape covers -180..540 degrees so any heading has 180 on each side
    for (let d = -180; d <= 540; d += 5) {
      const x = (d + 180) * ppd;
      const norm = ((d % 360) + 360) % 360;
      if (norm % 45 === 0) {
        const lbl = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][norm / 45]!;
        kids.push(h('span.compass-lbl', { cls: `${norm % 90 === 0 ? 'card' : ''} ${norm === 0 ? 'n' : ''}`, style: { left: `${x}px` }, text: lbl }));
      } else if (norm % 15 === 0) {
        kids.push(h('i.compass-tick.mid', { style: { left: `${x}px` } }));
        kids.push(h('span.compass-lbl', { style: { left: `${x}px`, fontSize: '0.62em', top: '0.5em', opacity: '0.7' }, text: String(norm) }));
      } else kids.push(h('i.compass-tick', { style: { left: `${x}px` } }));
    }
    this.tape.replaceChildren(...kids);
    this.tape.style.width = `${720 * ppd}px`;
  }

  /** Markers near the player: settlements within 3 km and points of interest within 600 m, refreshed twice a second. */
  private scan(px: number, pz: number, extra: CompassMarker[]): void {
    const out: CompassMarker[] = [...extra];
    if (this.data) {
      for (const s of this.data.settlements) {
        const d2 = (s.x - px) ** 2 + (s.z - pz) ** 2;
        if (d2 < 3000 * 3000 && d2 > s.radius * s.radius) out.push({ x: s.x, z: s.z, kind: 'settlement', label: s.name });
      }
      for (const p of this.data.pois) {
        const d2 = (p.x - px) ** 2 + (p.z - pz) ** 2;
        if (d2 < 600 * 600 && d2 > 15 * 15) out.push({ x: p.x, z: p.z, kind: 'poi', label: p.name });
      }
    }
    out.sort((a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind] || ((a.x - px) ** 2 + (a.z - pz) ** 2) - ((b.x - px) ** 2 + (b.z - pz) ** 2));
    this.candidates = out.slice(0, POOL);
  }

  update(dt: number, heading: number, px: number, pz: number, markers: CompassMarker[], fp: boolean, visible: boolean): void {
    this.show(visible);
    if (!visible) return;
    this.fpCls(fp);
    const ppd = this.width / SPAN_DEG;
    this.tapePos(this.width / 2 - (heading + 180) * ppd, 0);
    this.scanT -= dt;
    if (this.scanT <= 0) { this.scanT = 0.5; this.scan(px, pz, markers); }
    let best: { m: CompassMarker; rel: number; d: number } | null = null;
    for (let i = 0; i < POOL; i++) {
      const s = this.slots[i]!;
      const m = this.candidates[i];
      if (!m) { s.show(false); continue; }
      const rel = relBearing(bearingTo(px, pz, m.x, m.z), heading);
      const inView = Math.abs(rel) <= SPAN_DEG / 2 - 4;
      s.show(inView || m.kind === 'mission' || m.kind === 'waypoint');
      const clamped = Math.max(-SPAN_DEG / 2 + 5, Math.min(SPAN_DEG / 2 - 5, rel));
      s.pos(this.width / 2 + clamped * ppd, 0);
      s.kind(`compass-mark k-${m.kind}`);
      const ico = KIND_ICON[m.kind];
      if (s.html !== ico) { s.html = ico; domStats.writes++; s.el.innerHTML = iconSvg(ico).replace('<svg', '<i class="ico"><svg').replace('</svg>', '</svg></i>'); }
      s.op(inView ? null : 'edge');
      const d = Math.hypot(m.x - px, m.z - pz);
      if (Math.abs(rel) < 9 && (!best || KIND_RANK[m.kind] < KIND_RANK[best.m.kind] || (KIND_RANK[m.kind] === KIND_RANK[best.m.kind] && Math.abs(rel) < Math.abs(best.rel)))) best = { m, rel, d };
    }
    this.capShow(!!best);
    if (best) {
      this.capDist(distanceText(best.d));
      this.capName(best.m.label ?? '');
      const ico = KIND_ICON[best.m.kind];
      if (ico !== this.capIconHtml) { this.capIconHtml = ico; domStats.writes++; this.capIcon.innerHTML = iconSvg(ico); }
    }
  }

  /** Force a rescan (markers added or removed). */
  rescan(): void { this.scanT = 0; }
}
