import { PAL, shade } from '../../core';
import type { ModelBuilder, PartBuilder, Rng } from '../../core';
import type { Colors, Treatment } from './colors';
import { Frame, boxF, decal, decalTri, freeSegments, solidRects } from './prim';
import type { Rect } from './prim';

/**
 * Kinds of hole in a wall.
 * Passable (leave a gap in the wall colliders): door, double_door, swing, big_door, heavy_door, open, loft.
 * Glazed (wall collider gap filled by a 'window' collider): window, shop, barred, french, arched.
 */
export type OpeningKind =
  | 'door'
  | 'double_door'
  | 'swing'
  | 'big_door'
  | 'heavy_door'
  | 'open'
  | 'loft'
  | 'window'
  | 'shop'
  | 'barred'
  | 'french'
  | 'arched';

export interface Opening {
  kind: OpeningKind;
  /** Centre along the wall, frame-local metres. */
  x: number;
  /** Bottom of the hole, metres above the ground. */
  y: number;
  w: number;
  h: number;
  shutters?: boolean;
  /** Glass transom over a door. */
  transom?: boolean;
  /** Door part name override (default 'door' or 'door_l'/'door_r'). */
  part?: string;
  /** Boarded-up window (wear). */
  boarded?: boolean;
}

export const PASSABLE: ReadonlySet<OpeningKind> = new Set(['door', 'double_door', 'swing', 'big_door', 'heavy_door', 'open', 'loft']);
export const HAS_LEAF: ReadonlySet<OpeningKind> = new Set(['door', 'double_door', 'swing', 'big_door', 'heavy_door', 'loft']);

export interface WallCtx {
  m: ModelBuilder;
  pb: PartBuilder;
  rng: Rng;
  col: Colors;
}

export interface WallSpec {
  frame: Frame;
  length: number;
  height: number;
  thickness: number;
  outer: number;
  inner: number;
  line: number;
  treat: Treatment;
  openings: Opening[];
  /** Interior partition: both faces inner colour, no trim, no treatment. */
  partition?: boolean;
  /** Bottom of the wall (default 0). */
  bottom?: number;
  /** Draw the end faces at +-length/2 (false when the wall butts into other walls). */
  ends?: boolean;
  /** The inside will be seen (interior on): glass gets a back face. */
  inside?: boolean;
  /** Multiplier on plank/line spacing (backs of buildings use fewer lines). */
  lineScale?: number;
  /** Collider material for the solid wall ('wood', 'stone', 'brick'...). Default from the treatment. */
  material?: string;
}

/** Bullet/sound material for a wall treatment. */
export function treatMaterial(t: Treatment): string {
  return t === 'stone' ? 'stone' : t === 'brick' ? 'brick' : 'wood';
}

/** The area around an opening that its frame and shutters cover (so plank lines stop short of it). */
export function decoRect(op: Opening): Rect {
  const side = op.shutters ? op.w * 0.5 + 0.12 : 0.1;
  const top = op.kind === 'arched' ? op.w * 0.5 + 0.15 : op.transom ? 0.55 : 0.16;
  return { x0: op.x - op.w / 2 - side, x1: op.x + op.w / 2 + side, y0: op.y - 0.1, y1: op.y + op.h + top };
}

/** Draw a wall with holes, its surface treatment, and every opening's trim. Adds wall/window colliders. */
export function drawWall(c: WallCtx, s: WallSpec): void {
  const { pb, m } = c;
  const t = s.thickness;
  const y0 = s.bottom ?? 0;
  const holes: Rect[] = s.openings.map((o) => ({ x0: o.x - o.w / 2, x1: o.x + o.w / 2, y0: o.y, y1: o.y + o.h }));
  const outer = s.partition ? s.inner : s.outer;
  const rev = shade(outer, -0.14);
  s.frame.begin(pb);
  const e = 1e-3;
  const L2 = s.length / 2;
  const yOver = (h: Rect, r: Rect): boolean => h.y0 < r.y1 - e && h.y1 > r.y0 + e;
  const xOver = (h: Rect, r: Rect): boolean => h.x0 < r.x1 - e && h.x1 > r.x0 + e;
  for (const r of solidRects(s.length, y0, s.height, holes)) {
    const size: [number, number, number] = [r.x1 - r.x0, r.y1 - r.y0, t];
    const ctr: [number, number, number] = [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, 0];
    // Only faces someone can see: outside, inside, reveals next to holes, exposed ends and tops.
    let faces = 'Zz';
    if (r.x1 >= L2 - e ? s.ends !== false : holes.some((h) => Math.abs(h.x0 - r.x1) < e && yOver(h, r))) faces += 'X';
    if (r.x0 <= -L2 + e ? s.ends !== false : holes.some((h) => Math.abs(h.x1 - r.x0) < e && yOver(h, r))) faces += 'x';
    if (r.y1 >= s.height - e || holes.some((h) => Math.abs(h.y0 - r.y1) < e && xOver(h, r))) faces += 'Y';
    if (r.y0 > y0 + e && holes.some((h) => Math.abs(h.y1 - r.y0) < e && xOver(h, r))) faces += 'y';
    boxF(pb, size, ctr, outer, faces, { X: rev, x: rev, Y: rev, y: rev, Z: s.inner, z: outer });
  }
  if (!s.partition) {
    treatment(c, s, outer);
    for (const o of s.openings) drawOpening(c, s, o);
  }
  s.frame.end(pb);
  for (const r of solidRects(s.length, y0, s.height, holes)) {
    s.frame.collider(m, [(r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2, 0], [r.x1 - r.x0, r.y1 - r.y0, t], 'wall', s.material ?? treatMaterial(s.treat));
  }
  // windows: their own thin collider in the wall plane (bullets and sight pass, bodies do not)
  for (const o of s.openings) {
    if (!PASSABLE.has(o.kind)) s.frame.collider(m, [o.x, o.y + o.h / 2, 0], [o.w, o.h, Math.min(0.06, t)], 'window', o.boarded ? 'wood' : 'glass');
  }
}

function treatment(c: WallCtx, s: WallSpec, outer: number): void {
  const { pb } = c;
  const z = -s.thickness / 2 - 0.004;
  const L = s.length;
  const y0 = (s.bottom ?? 0) + 0.02;
  const top = s.height - 0.02;
  const deco = s.openings.map(decoRect);
  const hLines = (step: number, th: number, color: number, start: number): void => {
    for (let y = start; y < top - th; y += step) {
      const blocks = deco.filter((d) => d.y0 < y + th && d.y1 > y).map((d): [number, number] => [d.x0, d.x1]);
      for (const [a, b] of freeSegments(-L / 2 + 0.02, L / 2 - 0.02, blocks)) decal(pb, a, b, y, y + th, z, color);
    }
  };
  switch (s.treat) {
    case 'clapboard':
      hLines(0.34 * (s.lineScale ?? 1), 0.035, s.line, y0 + 0.3);
      break;
    case 'log':
      hLines(0.3, 0.05, s.line, y0 + 0.28);
      break;
    case 'brick':
      hLines(0.36 * (s.lineScale ?? 1), 0.03, s.line, y0 + 0.3);
      break;
    case 'board': {
      const step = 0.46 * (s.lineScale ?? 1);
      const n = Math.floor(L / step);
      for (let i = 1; i < n; i++) {
        const x = -L / 2 + (L - (n - 1) * step) / 2 + (i - 0.5) * step;
        const blocks = deco.filter((d) => d.x0 < x + 0.02 && d.x1 > x - 0.02).map((d): [number, number] => [d.y0, d.y1]);
        for (const [a, b] of freeSegments(y0, top, blocks)) decal(pb, x - 0.018, x + 0.018, a, b, z, s.line);
      }
      break;
    }
    case 'stone': {
      const r = c.rng.fork('stone' + L.toFixed(2));
      const n = Math.round((L * (top - y0)) / 2.0);
      let placed = 0;
      for (let k = 0; k < n * 3 && placed < n; k++) {
        const w = r.range(0.35, 0.7), h = r.range(0.2, 0.34);
        const x = r.range(-L / 2 + w / 2 + 0.25, L / 2 - w / 2 - 0.25);
        const y = r.range(y0 + 0.4, top - h - 0.1);
        if (deco.some((d) => x + w / 2 > d.x0 - 0.05 && x - w / 2 < d.x1 + 0.05 && y + h > d.y0 - 0.05 && y < d.y1 + 0.05)) continue;
        decal(pb, x - w / 2, x + w / 2, y, y + h, z, shade(outer, r.pick([-0.1, -0.06, 0.08])));
        placed++;
      }
      break;
    }
    case 'plain':
      break;
  }
}

function drawOpening(c: WallCtx, s: WallSpec, o: Opening): void {
  const { pb, col } = c;
  const t = s.thickness;
  const zf = -t / 2;
  const { x, y, w, h } = o;
  const masonry = s.treat === 'stone' || s.treat === 'brick';
  const lintel = s.treat === 'brick' ? PAL.stoneLight : shade(s.outer, -0.22);
  const trim = masonry ? lintel : col.trim;
  const glassy = !PASSABLE.has(o.kind);
  if (glassy) {
    const rec = Math.min(0.08, t * 0.4);
    const gz = zf + rec;
    if (o.boarded) {
      boxF(pb, [w, h, 0.03], [x, y + h / 2, gz + 0.015], PAL.ink, 'zZ');
      for (const f of [0.25, 0.6]) {
        pb.box([w * 1.1, 0.16, 0.03], [x, y + h * f, zf - 0.02], PAL.woodWeathered, { rot: [0, 0, f > 0.5 ? 0.18 : -0.12] });
      }
    } else {
      boxF(pb, [w, h, 0.03], [x, y + h / 2, gz + 0.015], col.glass, s.inside ? 'zZ' : 'z');
      const mz = gz - 0.004;
      const mc = masonry ? col.trim : shade(col.trim, 0);
      if (o.kind === 'shop') {
        const cols = Math.max(2, Math.round(w / 0.75));
        for (let i = 1; i < cols; i++) {
          const xi = x - w / 2 + (w * i) / cols;
          decal(pb, xi - 0.03, xi + 0.03, y, y + h * 0.72, mz, mc);
        }
        decal(pb, x - w / 2, x + w / 2, y + h * 0.72, y + h * 0.72 + 0.07, mz, mc);
      } else if (o.kind === 'french') {
        decal(pb, x - 0.03, x + 0.03, y, y + h, mz, mc);
        for (const f of [0.33, 0.66]) decal(pb, x - w / 2, x + w / 2, y + h * f, y + h * f + 0.05, mz, mc);
      } else {
        decal(pb, x - 0.025, x + 0.025, y, y + h, mz, mc);
        decal(pb, x - w / 2, x + w / 2, y + h * 0.5 - 0.03, y + h * 0.5 + 0.03, mz, mc);
      }
      if (o.kind === 'barred') {
        const n = Math.max(3, Math.round(w / 0.16));
        for (let i = 0; i < n; i++) {
          const xi = x - w / 2 + (w * (i + 0.5)) / n;
          boxF(pb, [0.04, h, 0.04], [xi, y + h / 2, zf + 0.03], PAL.ironDark, 'XxZz');
        }
        boxF(pb, [w, 0.05, 0.05], [x, y + h * 0.5, zf + 0.0], PAL.ironDark, 'YyZz');
      }
    }
    // casing, head and sill
    if (!masonry) {
      decal(pb, x - w / 2 - 0.08, x - w / 2, y - 0.02, y + h + 0.02, zf - 0.004, trim);
      decal(pb, x + w / 2, x + w / 2 + 0.08, y - 0.02, y + h + 0.02, zf - 0.004, trim);
    }
    if (o.kind === 'arched') {
      const ah = w * 0.45;
      decalTri(pb, [x - w / 2, y + h], [x + w / 2, y + h], [x, y + h + ah], zf - 0.005, col.glass);
      decal(pb, x - 0.025, x + 0.025, y + h, y + h + ah, zf - 0.006, col.trim);
      const len = Math.hypot(w / 2, ah) + 0.12;
      const a = Math.atan2(ah, w / 2);
      pb.box([len, 0.1, 0.06], [x - w / 4, y + h + ah / 2 + 0.03, zf - 0.03], trim, { rot: [0, 0, a] });
      pb.box([len, 0.1, 0.06], [x + w / 4, y + h + ah / 2 + 0.03, zf - 0.03], trim, { rot: [0, 0, -a] });
    } else {
      boxF(pb, [w + (masonry ? 0.3 : 0.28), masonry ? 0.22 : 0.12, 0.08], [x, y + h + (masonry ? 0.11 : 0.06), zf - 0.04], trim, 'Yyz');
    }
    if (o.kind !== 'french') boxF(pb, [w + 0.2, 0.07, 0.13], [x, y - 0.035, zf - 0.065 + 0.03], trim, 'Yyz');
    if (o.shutters && !o.boarded) {
      const sw = w * 0.5;
      for (const sgn of [-1, 1]) {
        const sx = x + sgn * (w / 2 + 0.1 + sw / 2);
        boxF(pb, [sw, h, 0.04], [sx, y + h / 2, zf - 0.02], col.shutter, sgn < 0 ? 'xz' : 'Xz');
        for (const f of [0.25, 0.75]) decal(pb, sx - sw / 2 + 0.05, sx + sw / 2 - 0.05, y + h * f - 0.03, y + h * f + 0.03, zf - 0.042, shade(col.shutter, -0.25));
      }
    }
    return;
  }
  // Doorways: casing and head. Leaves are moving parts added by the building.
  if (o.kind === 'open') return;
  const ct = o.kind === 'big_door' || o.kind === 'loft' ? 0.14 : 0.1;
  if (masonry && o.kind !== 'loft') {
    boxF(pb, [0.22, h + 0.1, 0.1], [x - w / 2 - 0.11, y + h / 2 + 0.05, zf - 0.05], lintel, 'XxYz');
    boxF(pb, [0.22, h + 0.1, 0.1], [x + w / 2 + 0.11, y + h / 2 + 0.05, zf - 0.05], lintel, 'XxYz');
    boxF(pb, [w + 0.6, 0.3, 0.12], [x, y + h + 0.15, zf - 0.06], lintel, 'XxYyz');
  } else {
    decal(pb, x - w / 2 - ct, x - w / 2, y, y + h, zf - 0.004, col.trim);
    decal(pb, x + w / 2, x + w / 2 + ct, y, y + h, zf - 0.004, col.trim);
    boxF(pb, [w + ct * 2 + 0.12, 0.12, 0.08], [x, y + h + 0.06, zf - 0.04], col.trim, 'XxYyz');
  }
  if (o.transom) {
    const ty = y + h + 0.16;
    decal(pb, x - w / 2, x + w / 2, ty, ty + 0.32, zf - 0.004, col.glass);
    decal(pb, x - 0.02, x + 0.02, ty, ty + 0.32, zf - 0.006, col.trim);
    boxF(pb, [w + ct * 2 + 0.12, 0.08, 0.06], [x, ty + 0.36, zf - 0.03], col.trim, 'XxYyz');
  }
}
