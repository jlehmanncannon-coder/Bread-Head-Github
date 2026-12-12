import { PAL, shade } from '../../core';
import type { Vec3 } from '../../core';
import type { TownBuilding } from './building';
import { Frame, boxF, decal, decalTri, hipSolid } from './prim';

/**
 * Roofs. All sit on the wall top (b.Ht) unless y0 is given, and add stepped 'roof' colliders
 * (three terraces approximating the slope, since colliders are boxes).
 */

export interface GableOpts {
  /** 'z': ridge runs front-to-back, the gable end faces the street. 'x': ridge along the street. */
  ridge: 'z' | 'x';
  /** Rise over half-span. */
  pitch?: number;
  /** Eave overhang at the sides. */
  ov?: number;
  /** Overhang at the gable ends (front / back). 0 at the front when a false front hides it. */
  ovFront?: number;
  ovBack?: number;
  y0?: number;
  /** Override span/extent/centre to roof only part of a building (wings, towers). */
  w?: number;
  d?: number;
  cx?: number;
  cz?: number;
  color?: number;
  /** Trim boards along the gable-end slopes. */
  barge?: boolean;
  /** Small attic window on the street-facing gable end. */
  atticWindow?: boolean;
}

export function gableRoof(b: TownBuilding, o: GableOpts): { ridgeY: number; rise: number } {
  const { pb, col } = b;
  const pitch = o.pitch ?? 0.5;
  const ov = o.ov ?? 0.35;
  const y0 = o.y0 ?? b.Ht;
  const cx = o.cx ?? 0;
  const cz = o.cz ?? b.zc;
  const along = o.ridge === 'z';
  const w = o.w ?? (along ? b.W : b.D);
  const d = o.d ?? (along ? b.D : b.W);
  const ovF = o.ovFront ?? ov;
  const ovB = o.ovBack ?? ov;
  const roofC = o.color ?? col.roof;
  const r = (w / 2) * pitch;
  const a = Math.atan2(r, w / 2);
  const th = 0.13;
  const f = new Frame([cx, 0, cz], along ? 0 : Math.PI / 2);
  const endC = col.side;
  f.begin(pb);
  // attic infill: ends in wall colour, underside is the top-floor ceiling
  pb.gable([d, r, w], [0, y0 + r / 2, 0], col.inner, { rot: [0, Math.PI / 2, 0], endColor: endC });
  if (along && col.side !== col.front) decalTri(pb, [-w / 2, y0], [w / 2, y0], [0, y0 + r], -d / 2 - 0.003, col.front);
  const len = Math.hypot(w / 2 + ov, r + ov * Math.tan(a)) + 0.06;
  const dl = d + ovF + ovB;
  const zc = (ovB - ovF) / 2;
  for (const s of [-1, 1]) {
    const ex = s * (w / 2 + ov), ey = y0 - ov * Math.tan(a);
    const mx = ex / 2, my = (ey + y0 + r) / 2;
    const nx = s * Math.sin(a), ny = Math.cos(a);
    const dx = -s * Math.cos(a) * 0.03, dy = Math.sin(a) * 0.03;
    pb.box([len, th, dl], [mx + nx * (th / 2) + dx, my + ny * (th / 2) + dy, zc], roofC, {
      rot: [0, 0, -s * a],
      faceColors: [undefined, undefined, undefined, shade(roofC, -0.35)],
    });
    // shingle courses: a couple of darker lines on each slope
    {
      for (const tt of [0.33, 0.66]) {
        const px = ex * tt, py = y0 + r - (r + ov * Math.tan(a)) * tt;
        pb.box([0.05, 0.02, dl + 0.01], [px + nx * (th + 0.005), py + ny * (th + 0.005), zc], shade(roofC, -0.2), { rot: [0, 0, -s * a] });
      }
    }
    if (o.barge) {
      for (const ez of [-d / 2 - ovF - 0.02, d / 2 + ovB + 0.02]) {
        pb.box([len, 0.22, 0.06], [mx + nx * 0.02, my + ny * 0.02 - 0.06, ez], col.trim, { rot: [0, 0, -s * a] });
      }
    }
  }
  pb.box([0.28, 0.14, dl + 0.04], [0, y0 + r + th * 0.75, zc], shade(roofC, -0.25));
  if (o.atticWindow) {
    const ay = y0 + r * 0.35;
    const az = -d / 2 - 0.005;
    const s = Math.min(0.7, r * 0.45);
    decal(pb, -s / 2 - 0.07, s / 2 + 0.07, ay - 0.07, ay + s + 0.07, az, col.trim);
    decal(pb, -s / 2, s / 2, ay, ay + s, az - 0.003, col.glass);
    decal(pb, -0.025, 0.025, ay, ay + s, az - 0.006, col.trim);
  }
  f.end(pb);
  for (let i = 0; i < 3; i++) {
    const bw = w * (1 - (i + 0.5) / 3);
    f.collider(b.m, [0, y0 + (r * (i + 0.5)) / 3, zc], [bw, r / 3, d], 'roof');
  }
  b.top = Math.max(b.top, y0 + r + 0.2);
  return { ridgeY: y0 + r, rise: r };
}

export interface HipOpts {
  pitch?: number;
  ov?: number;
  y0?: number;
  w?: number;
  d?: number;
  cx?: number;
  cz?: number;
  color?: number;
}

export function hipRoof(b: TownBuilding, o: HipOpts = {}): { ridgeY: number } {
  const { pb, col } = b;
  const ov = o.ov ?? 0.4;
  const y0 = o.y0 ?? b.Ht;
  let w = (o.w ?? b.W) + ov * 2;
  let d = (o.d ?? b.D) + ov * 2;
  const rot = w > d;
  if (rot) [w, d] = [d, w];
  const r = (Math.min(w, d) / 2) * (o.pitch ?? 0.55);
  const f = new Frame([o.cx ?? 0, 0, o.cz ?? b.zc], rot ? Math.PI / 2 : 0);
  const roofC = o.color ?? col.roof;
  f.begin(pb);
  boxF(pb, [w, 0.16, d], [0, y0 + 0.08, 0], col.trim, 'XxYyZz', { y: col.inner });
  hipSolid(pb, w - 0.02, d - 0.02, y0 + 0.16, r, roofC, col.inner);
  pb.box([0.22, 0.1, Math.max(0.22, d - w)], [0, y0 + 0.16 + r + 0.02, 0], shade(roofC, -0.25));
  f.end(pb);
  for (let i = 0; i < 3; i++) {
    const k = 1 - (i + 0.5) / 3;
    f.collider(b.m, [0, y0 + 0.16 + (r * (i + 0.5)) / 3, 0], [w * k, r / 3, d - w + w * k], 'roof');
  }
  b.top = Math.max(b.top, y0 + 0.16 + r + 0.1);
  return { ridgeY: y0 + 0.16 + r };
}

export interface ShedOpts {
  rise?: number;
  ov?: number;
  y0?: number;
  /** Which end is high. Default 'front' (high behind a false front, draining to the back). */
  high?: 'front' | 'back';
  w?: number;
  d?: number;
  cx?: number;
  cz?: number;
  color?: number;
  /** Fill the triangle under the slope with wall (false for open sheds). */
  infill?: boolean;
}

export function shedRoof(b: TownBuilding, o: ShedOpts = {}): { highY: number } {
  const { pb, col } = b;
  const ov = o.ov ?? 0.35;
  const y0 = o.y0 ?? b.Ht;
  const w = o.w ?? b.W;
  const d = o.d ?? b.D;
  const rise = o.rise ?? Math.max(0.6, d * 0.12);
  const a = Math.atan2(rise, d);
  const th = 0.12;
  const f = new Frame([o.cx ?? 0, 0, o.cz ?? b.zc], o.high === 'back' ? Math.PI : 0);
  const roofC = o.color ?? col.roof;
  f.begin(pb);
  if (o.infill !== false) pb.wedge([w, rise, d], [0, y0 + rise / 2, 0], col.side);
  const zF = -d / 2 - ov, yF = y0 + rise + ov * Math.tan(a);
  const zB = d / 2 + ov, yB = y0 - ov * Math.tan(a);
  const L = Math.hypot(zB - zF, yF - yB);
  pb.box([w + ov * 2, th, L], [0, (yF + yB) / 2 + Math.cos(a) * (th / 2), Math.sin(a) * (th / 2)], roofC, {
    rot: [a, 0, 0],
    faceColors: [undefined, undefined, undefined, shade(roofC, -0.35)],
  });
  f.end(pb);
  for (let i = 0; i < 3; i++) {
    const zz = -d / 2 + (d * (i + 0.5)) / 3;
    const hh = rise * (1 - (i + 0.5) / 3);
    f.collider(b.m, [0, y0 + hh / 2, zz], [w, Math.max(hh, 0.1), d / 3], 'roof');
  }
  b.top = Math.max(b.top, yF + th);
  return { highY: y0 + rise };
}

/** Flat roof inside parapet walls (raise the walls with sideTop/frontTop first). */
export function flatRoof(b: TownBuilding, o: { y0?: number; parapetTop?: number } = {}): void {
  const { pb, col, m } = b;
  const y0 = o.y0 ?? b.Ht;
  const r = b.inside;
  const s: Vec3 = [r.x1 - r.x0, 0.2, r.z1 - r.z0];
  const c: Vec3 = [(r.x0 + r.x1) / 2, y0 + 0.1, (r.z0 + r.z1) / 2];
  boxF(pb, s, c, shade(PAL.coal, 0.25), 'Yy', { y: col.inner });
  m.collider(c, s, 'roof');
  if (o.parapetTop) {
    const pt = o.parapetTop;
    ladder(b, b.W / 2 - 1.0, pt);
    const t = b.t;
    const cap = shade(col.side, -0.2);
    pb.box([b.W + 0.08, 0.1, t + 0.08], [0, pt + 0.05, b.zB - t / 2], cap);
    for (const sx of [-1, 1]) pb.box([t + 0.08, 0.1, b.D + 0.08], [sx * (b.W / 2 - t / 2), pt + 0.05, b.zc], cap);
    b.top = Math.max(b.top, pt + 0.1);
  }
}

/** Pyramid cap for towers, cupolas and steeples. */
export function spire(b: TownBuilding, cx: number, cz: number, y0: number, w: number, h: number, color: number): void {
  b.pb.prism((w / 2) * Math.SQRT2, h, 4, [cx, y0 + h / 2, cz], color, { radiusTop: 0 });
  b.top = Math.max(b.top, y0 + h);
}

/**
 * Iron ladder up the back wall to a flat roof. Adds a thin 'ladder' collider on the wall face and
 * anchors ladder_bottom, ladder_top and roof_access (standing spot on the roof).
 */
export function ladder(b: TownBuilding, x: number, top: number): void {
  const { pb, m } = b;
  const z = b.zB + 0.18;
  const h = top + 0.9;
  for (const s of [-0.22, 0.22]) boxF(pb, [0.05, h, 0.05], [x + s, h / 2, z], PAL.iron, 'XxZz');
  for (let y = 0.35; y < h - 0.1; y += 0.4) boxF(pb, [0.44, 0.04, 0.04], [x, y, z], PAL.iron, 'YZ');
  for (const y of [1.0, top - 0.3]) boxF(pb, [0.04, 0.04, 0.2], [x, y, z - 0.1], PAL.iron, 'XxYy');
  m.collider([x, h / 2, z], [0.5, h, 0.1], 'ladder', undefined, 'metal');
  m.anchor('ladder_bottom', [x, 0, z + 0.5], [0, Math.PI, 0]);
  m.anchor('ladder_top', [x, b.Ht + 0.2, z - 0.6]);
  m.anchor('roof_access', [x, b.Ht + 0.2, z - 1.2]);
  b.doorMeta.push({ anchor: 'ladder_bottom', width_m: 0.5, leads: 'roof' });
}
