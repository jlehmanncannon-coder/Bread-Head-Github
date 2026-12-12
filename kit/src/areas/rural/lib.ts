import { ModelBuilder, PAL, PartBuilder, Rng, shade } from '../../core';
import type { KitModel, Vec3 } from '../../core';

/**
 * Rural area building helpers. Everything here is local to the `rural` area.
 * Conventions: metres, Y up, front / main door faces -Z, origin on the ground at the footprint centre.
 */

export type Side = 'front' | 'back' | 'left' | 'right';

export type RegionStyle =
  | 'big_lonesome'
  | 'buttermilk_valley'
  | 'hollerhorn'
  | 'whisperpines'
  | 'mudcat_bayou'
  | 'scorch'
  | 'hickory_hollows'
  | 'territory';

/** Moving-part description put in meta.movers so the game knows how to animate each part. */
export interface Mover {
  kind: 'hinge' | 'spin' | 'slide';
  axis: 'x' | 'y' | 'z';
  /** For hinges: the rotation (radians, about `axis`) that fully opens it. */
  open_rad?: number;
  /** For spinners: a sensible idle speed. */
  rate_rad_s?: number;
  /** For slides: travel in metres along `axis` when fully open. */
  travel_m?: number;
}

export type Material = 'wood' | 'metal' | 'glass' | 'stone' | 'brick' | 'adobe' | 'cloth' | 'straw' | 'paper' | 'dirt';

const MAT_OF: Partial<Record<keyof typeof PAL, Material>> = {
  brickRed: 'brick', brickBrown: 'brick', brickYellow: 'brick',
  stoneLight: 'stone', stoneGrey: 'stone', stoneDark: 'stone', slate: 'stone', chalk: 'stone', coal: 'stone',
  adobe: 'adobe', plaster: 'adobe',
  iron: 'metal', ironDark: 'metal', steel: 'metal', gunBlue: 'metal', brass: 'metal', copper: 'metal', tin: 'metal', rust: 'metal', gold: 'metal', nickel: 'metal', tinRoof: 'metal',
  canvas: 'cloth', cloth: 'cloth', velvet: 'cloth', leather: 'cloth', leatherDark: 'cloth', rope: 'cloth',
  hay: 'straw', thatch: 'straw',
  glass: 'glass', glassLit: 'glass', glassDark: 'glass',
};
const PAL_RGB = Object.entries(PAL).map(([k, v]) => [k, (v >> 16) & 255, (v >> 8) & 255, v & 255] as [string, number, number, number]);
const matCache = new Map<number, Material>();

/** Material for a collider from its colour: nearest palette entry, then its family (default wood). */
export function matOf(color: number): Material {
  const hit = matCache.get(color);
  if (hit) return hit;
  const r = (color >> 16) & 255;
  const g = (color >> 8) & 255;
  const b = color & 255;
  let best = 'woodWarm';
  let bd = Infinity;
  for (const [k, pr, pg, pb] of PAL_RGB) {
    const dd = (pr - r) ** 2 + (pg - g) ** 2 + (pb - b) ** 2;
    if (dd < bd) {
      bd = dd;
      best = k;
    }
  }
  const m = MAT_OF[best as keyof typeof PAL] ?? 'wood';
  matCache.set(color, m);
  return m;
}

export interface DoorMeta {
  anchor: string;
  width_m: number;
  leads: 'outside' | 'room' | 'roof' | 'stairs';
}

export class Bld {
  readonly m: ModelBuilder;
  readonly b = new PartBuilder();
  readonly rng: Rng;
  readonly movers: Record<string, Mover> = {};
  /** Door widths by part name, recorded by door(). */
  readonly doorWidths: Record<string, number> = {};
  readonly doors: DoorMeta[] = [];
  ladders = 0;
  stairs = 0;

  constructor(
    readonly name: string,
    seed: number,
  ) {
    this.m = new ModelBuilder(name);
    this.rng = new Rng(seed);
  }

  /** Static box, optionally with a matching collider. */
  box(size: Vec3, center: Vec3, color: number, tag?: string, rot?: Vec3, material?: Material): this {
    this.b.box(size, center, color, rot ? { rot } : undefined);
    if (tag) this.m.collider(center, size, tag, undefined, material ?? matOf(color));
    return this;
  }

  /** Collider only. Without a material it falls back to meta.material. */
  col(center: Vec3, size: Vec3, tag: string, rotY?: number, material?: Material): this {
    this.m.collider(center, size, tag, rotY, material);
    return this;
  }

  /** Describe a door anchor for the AI (meta.doors). */
  doorMeta(anchor: string, width_m: number, leads: DoorMeta['leads'] = 'outside'): this {
    this.doors.push({ anchor, width_m, leads });
    return this;
  }

  /** Register a stair run: anchors stairs_N_bottom / stairs_N_top. */
  stairRun(bottom: Vec3, top: Vec3): this {
    this.stairs++;
    this.anchor(`stairs_${this.stairs}_bottom`, bottom);
    this.anchor(`stairs_${this.stairs}_top`, top);
    return this;
  }

  anchor(name: string, pos: Vec3, rot: Vec3 = [0, 0, 0]): this {
    this.m.anchor(name, pos, rot);
    return this;
  }

  /** Upright square post from y0 to y1. */
  post(x: number, z: number, y0: number, y1: number, s: number, color: number, tag?: string): this {
    return this.box([s, y1 - y0, s], [x, (y0 + y1) / 2, z], color, tag);
  }

  /** A beam between two points (any direction) of square section s. Visual only. */
  beam(p0: Vec3, p1: Vec3, s: number, color: number, pb: PartBuilder = this.b): this {
    beam(pb, p0, p1, s, color);
    return this;
  }

  part(name: string, pb: PartBuilder, pivot: Vec3, mover: Mover, parent?: import('three').Object3D) {
    const holder = this.m.part(name, pb.build(name), pivot, parent);
    this.movers[name] = mover;
    return holder;
  }

  finish(meta: Record<string, unknown>): KitModel {
    this.m.add(this.b.build('body'), this.m.root);
    // body first in the child list keeps things tidy
    this.m.root.children.unshift(this.m.root.children.pop()!);
    if (Object.keys(this.movers).length) meta.movers = this.movers;
    meta.material ??= 'wood';
    meta.storey_height_m ??= 3;
    // doors: explicit ones first, then every door-ish anchor not yet described
    const doors = [...this.doors];
    const known = new Set(doors.map((d) => d.anchor));
    const dw = this.doorWidths;
    for (const a of Object.keys(this.m.anchors)) {
      if (known.has(a) || !(a === 'door' || a.startsWith('door_') || a.endsWith('_door'))) continue;
      const part = a.endsWith('_door') && !a.startsWith('loft') ? a.replace(/^(.*)_door$/, '$1_door').replace(/^stall_(\d+)_door$/, 'stall_door_$1') : a;
      let width = dw[part] ?? 0;
      if (!width && a === 'door') width = (dw.door_l ?? 0) + (dw.door_r ?? 0);
      doors.push({ anchor: a, width_m: Math.round((width || 1.0) * 100) / 100, leads: a.startsWith('loft') ? 'roof' : 'outside' });
    }
    if (doors.length) meta.doors = doors;
    return this.m.finish(meta);
  }
}

/** Oriented beam between two points into a PartBuilder. */
export function beam(pb: PartBuilder, p0: Vec3, p1: Vec3, s: number, color: number, s2?: number): void {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const L = Math.hypot(dx, dy, dz);
  if (L < 1e-4) return;
  const yaw = Math.atan2(dx, dz);
  const pitch = -Math.asin(dy / L);
  pb.push([(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], [0, yaw, 0]);
  pb.box([s, s2 ?? s, L], [0, 0, 0], color, { rot: [pitch, 0, 0] });
  pb.pop();
}

// ---------------------------------------------------------------- walls

export interface Opening {
  side: Side;
  /** Centre along the wall: the X coordinate for front/back walls, the Z coordinate for left/right. */
  at: number;
  w: number;
  h: number;
  /** Height of the opening's bottom above the wall base. 0 for doors. */
  sill?: number;
  kind?: 'door' | 'window' | 'gap';
  /** Draw shutters beside a window. */
  shutters?: boolean;
}

export type Siding = 'clap' | 'board' | 'log' | 'logflat' | 'plain' | 'stone' | 'plank';

export interface ShellOpts {
  w: number;
  d: number;
  h: number;
  y0?: number;
  t?: number;
  color: number;
  siding?: Siding;
  lineColor?: number;
  /** Corner boards colour (clap / board siding). */
  trim?: number;
  openings?: Opening[];
  glass?: number;
  frame?: number;
  shutter?: number;
  /** Sides not built at all (open sheds). */
  skip?: Side[];
  /** Log rows: chance a row is missing (abandoned look). Upper rows only. */
  missing?: number;
  /** Override per side wall height (e.g. burnt ruins). */
  sideH?: Partial<Record<Side, number>>;
  /** Spacing of siding lines. */
  lineStep?: number;
  /** No colliders (for decorative partial walls). */
  noCollide?: boolean;
  /** Extra log overhang at the corners. */
  logExt?: number;
  /** Collider material (defaults from the wall colour). */
  mat?: Material;
}

interface SideFrame {
  side: Side;
  /** usable u range of the wall box */
  u0: number;
  u1: number;
  /** full outer face range (for siding lines) */
  f0: number;
  f1: number;
}

/** Map side-local (u along wall, y, n outward from outer face) to world. */
export function sidePoint(side: Side, w: number, d: number, u: number, y: number, n: number): Vec3 {
  switch (side) {
    case 'front':
      return [u, y, -d / 2 - n];
    case 'back':
      return [u, y, d / 2 + n];
    case 'left':
      return [-w / 2 - n, y, u];
    case 'right':
      return [w / 2 + n, y, u];
  }
}

/** Box in side-local coordinates: u0..u1 along the wall, y0..y1, n0..n1 normal (outer face is n=0, inside negative). */
export function sideBox(side: Side, w: number, d: number, u0: number, u1: number, y0: number, y1: number, n0: number, n1: number): { c: Vec3; s: Vec3 } {
  const c = sidePoint(side, w, d, (u0 + u1) / 2, (y0 + y1) / 2, (n0 + n1) / 2);
  const along = Math.abs(u1 - u0);
  const deep = Math.abs(n1 - n0);
  const s: Vec3 = side === 'front' || side === 'back' ? [along, Math.abs(y1 - y0), deep] : [deep, Math.abs(y1 - y0), along];
  return { c, s };
}

/** Flat quad on a wall's outer face at offset n, facing outward. */
export function sideQuad(pb: PartBuilder, side: Side, w: number, d: number, u0: number, u1: number, y0: number, y1: number, n: number, color: number): void {
  const p = (u: number, y: number) => sidePoint(side, w, d, u, y, n);
  // Counter-clockwise seen from outside.
  if (side === 'front' || side === 'right') pb.quad(p(u1, y0), p(u0, y0), p(u0, y1), p(u1, y1), color);
  else pb.quad(p(u0, y0), p(u1, y0), p(u1, y1), p(u0, y1), color);
}

/**
 * Four walls with openings. Geometry goes into B.b, colliders tagged `wall` leave real gaps at
 * doors and windows. Front/back walls span the full width; side walls sit between them.
 */
export function shell(B: Bld, o: ShellOpts): void {
  const { w, d } = o;
  const t = o.t ?? 0.16;
  const y0 = o.y0 ?? 0;
  const siding = o.siding ?? 'clap';
  const line = o.lineColor ?? shade(o.color, -0.18);
  const glass = o.glass ?? PAL.glassDark;
  const frame = o.frame ?? PAL.paintWhite;
  const openings = o.openings ?? [];
  const rng = B.rng.fork('shell');
  const logH = siding === 'logflat' ? 0.4 : 0.3;
  const ext = o.logExt ?? 0.22;
  const sides: SideFrame[] = [
    { side: 'front', u0: -w / 2, u1: w / 2, f0: -w / 2, f1: w / 2 },
    { side: 'back', u0: -w / 2, u1: w / 2, f0: -w / 2, f1: w / 2 },
    { side: 'left', u0: -d / 2 + t, u1: d / 2 - t, f0: -d / 2, f1: d / 2 },
    { side: 'right', u0: -d / 2 + t, u1: d / 2 - t, f0: -d / 2, f1: d / 2 },
  ];
  for (const sf of sides) {
    if (o.skip?.includes(sf.side)) continue;
    const H = o.sideH?.[sf.side] ?? o.h;
    const ops = openings.filter((op) => op.side === sf.side).sort((a, b) => a.at - b.at);
    // Solid rectangles (u0,u1,ya,yb) relative to y0.
    const rects: [number, number, number, number][] = [];
    // group openings whose u ranges overlap (stacked windows on two storeys)
    const groups: Opening[][] = [];
    for (const op of ops) {
      const g = groups[groups.length - 1];
      const ge = g ? Math.max(...g.map((q) => q.at + q.w / 2)) : -Infinity;
      if (g && op.at - op.w / 2 < ge - 1e-6) g.push(op);
      else groups.push([op]);
    }
    let cur = sf.u0;
    for (const g of groups) {
      const ga = Math.min(...g.map((q) => q.at - q.w / 2));
      const gb = Math.max(...g.map((q) => q.at + q.w / 2));
      if (ga - cur > 0.01) rects.push([cur, ga, 0, H]);
      let yc = 0;
      for (const op of [...g].sort((p, q) => (p.sill ?? 0) - (q.sill ?? 0))) {
        const sill = op.sill ?? 0;
        if (sill - yc > 0.01) rects.push([ga, gb, yc, Math.min(sill, H)]);
        const a = op.at - op.w / 2;
        const bb = op.at + op.w / 2;
        const top = Math.min(H, sill + op.h);
        if (a - ga > 0.01) rects.push([ga, a, sill, top]);
        if (gb - bb > 0.01) rects.push([bb, gb, sill, top]);
        yc = Math.max(yc, top);
      }
      if (H - yc > 0.01) rects.push([ga, gb, yc, H]);
      cur = Math.max(cur, gb);
    }
    if (sf.u1 - cur > 0.01) rects.push([cur, sf.u1, 0, H]);

    for (const [ua, ub, ya, yb] of rects) {
      if (!o.noCollide) {
        const { c, s } = sideBox(sf.side, w, d, ua, ub, y0 + ya, y0 + yb, -t, 0);
        B.col(c, s, 'wall', undefined, o.mat ?? matOf(o.color));
      }
      if (siding === 'log') {
        const isFB = sf.side === 'front' || sf.side === 'back';
        const k0 = Math.floor(ya / logH + 1e-6);
        const k1 = Math.ceil(yb / logH - 1e-6);
        for (let k = k0; k < k1; k++) {
          const ra = Math.max(ya, k * logH);
          const rb = Math.min(yb, (k + 1) * logH);
          if (rb - ra < 0.02) continue;
          if (o.missing && k > 2 && rng.chance(o.missing)) continue;
          let a = ua;
          let bb = ub;
          const even = k % 2 === 0;
          // corner overhang: front/back extend on even rows, sides on odd rows
          if (isFB && even) {
            if (Math.abs(ua - sf.u0) < 1e-6) a = sf.u0 - ext;
            if (Math.abs(ub - sf.u1) < 1e-6) bb = sf.u1 + ext;
          } else if (isFB && !even) {
            if (Math.abs(ua - sf.u0) < 1e-6) a = sf.u0 + t;
            if (Math.abs(ub - sf.u1) < 1e-6) bb = sf.u1 - t;
          } else if (!isFB && !even) {
            if (Math.abs(ua - sf.u0) < 1e-6) a = sf.f0 - ext;
            if (Math.abs(ub - sf.u1) < 1e-6) bb = sf.f1 + ext;
          }
          const col = shade(o.color, ((k * 7) % 3) * 0.05 - 0.05);
          const bulge = 0.03;
          const { c, s } = sideBox(sf.side, w, d, a, bb, y0 + ra, y0 + rb - 0.015, -t + 0.01, bulge);
          B.b.box(s, c, col);
          // chink line
          sideQuad(B.b, sf.side, w, d, a + 0.01, bb - 0.01, y0 + rb - 0.022, y0 + rb, 0.004, PAL.plaster);
        }
      } else {
        const { c, s } = sideBox(sf.side, w, d, ua, ub, y0 + ya, y0 + yb, -t, 0);
        B.b.box(s, c, siding === 'logflat' ? shade(o.color, -0.3) : o.color);
        if (siding === 'logflat') {
          const k0 = Math.floor(ya / logH + 1e-6);
          const k1 = Math.ceil(yb / logH - 1e-6);
          const fa = Math.abs(ua - sf.u0) < 1e-6 ? sf.f0 : ua;
          const fb = Math.abs(ub - sf.u1) < 1e-6 ? sf.f1 : ub;
          for (let k = k0; k < k1; k++) {
            const ra = Math.max(ya, k * logH + 0.025);
            const rb = Math.min(yb, (k + 1) * logH - 0.01);
            if (rb - ra < 0.02) continue;
            sideQuad(B.b, sf.side, w, d, fa, fb, y0 + ra, y0 + rb, 0.005, shade(o.color, ((k * 7) % 3) * 0.05 - 0.05));
          }
        }
      }
    }
    if (siding === 'logflat' && (sf.side === 'front' || sf.side === 'back')) {
      // crossed log ends at the two corners of this wall
      const zc = sf.side === 'front' ? -d / 2 + t / 2 : d / 2 - t / 2;
      const zo = sf.side === 'front' ? -d / 2 - ext / 2 : d / 2 + ext / 2;
      for (const sx of [-1, 1]) {
        for (let k = 0; k * logH < H - 0.05; k++) {
          const lh = Math.min(logH, H - k * logH);
          const yy = y0 + k * logH + lh / 2;
          const col = shade(o.color, ((k * 5) % 3) * 0.06 - 0.02);
          if (k % 2 === 0) B.b.box([ext, lh - 0.03, t + 0.04], [sx * (w / 2 + ext / 2), yy, zc], col);
          else B.b.box([t + 0.04, lh - 0.03, ext], [sx * (w / 2 - t / 2), yy, zo], col);
        }
      }
    }

    // Siding lines, clipped around openings.
    const inOpening = (u: number, y: number, pad: number) =>
      ops.some((op) => {
        const sill = op.sill ?? 0;
        return u > op.at - op.w / 2 - pad && u < op.at + op.w / 2 + pad && y > sill - pad && y < sill + op.h + pad;
      });
    const n = 0.006;
    if (siding === 'clap') {
      const step = o.lineStep ?? 0.32;
      for (let y = step; y < H - 0.05; y += step) {
        // intervals along u not inside an opening
        const cuts = ops
          .filter((op) => y > (op.sill ?? 0) - 0.08 && y < (op.sill ?? 0) + op.h + 0.1)
          .map((op) => [op.at - op.w / 2 - 0.08, op.at + op.w / 2 + 0.08] as [number, number]);
        let u = sf.f0;
        for (const [a, bb] of cuts) {
          if (a - u > 0.05) sideQuad(B.b, sf.side, w, d, u, a, y0 + y - 0.035, y0 + y, n, line);
          u = Math.max(u, bb);
        }
        if (sf.f1 - u > 0.05) sideQuad(B.b, sf.side, w, d, u, sf.f1, y0 + y - 0.035, y0 + y, n, line);
      }
    } else if (siding === 'board' || siding === 'plank') {
      const step = o.lineStep ?? (siding === 'board' ? 0.45 : 0.25);
      const bw = siding === 'board' ? 0.07 : 0.025;
      for (let u = sf.f0 + step; u < sf.f1 - 0.05; u += step) {
        const hits = ops.filter((op) => u > op.at - op.w / 2 - 0.06 && u < op.at + op.w / 2 + 0.06);
        const segs = subtract(
          [0, H],
          hits.map((op) => [(op.sill ?? 0) - 0.06, (op.sill ?? 0) + op.h + 0.08] as [number, number]),
        );
        for (const [ya, yb] of segs) {
          if (yb - ya > 0.05) sideQuad(B.b, sf.side, w, d, u - bw / 2, u + bw / 2, y0 + ya, y0 + yb, n, line);
        }
      }
    } else if (siding === 'stone') {
      const count = Math.round(((sf.f1 - sf.f0) * H) / 0.9);
      for (let i = 0; i < count; i++) {
        const sw = rng.range(0.25, 0.55);
        const sh = rng.range(0.18, 0.32);
        const u = rng.range(sf.f0 + sw / 2 + 0.05, sf.f1 - sw / 2 - 0.05);
        const y = rng.range(sh / 2 + 0.05, H - sh / 2 - 0.05);
        if (inOpening(u, y, Math.max(sw, sh) / 2 + 0.1)) continue;
        sideQuad(B.b, sf.side, w, d, u - sw / 2, u + sw / 2, y0 + y - sh / 2, y0 + y + sh / 2, n, rng.chance(0.5) ? line : shade(o.color, 0.12));
      }
    }

    // Corner boards on painted siding.
    if ((siding === 'clap' || siding === 'board') && o.trim !== undefined && (sf.side === 'front' || sf.side === 'back')) {
      for (const sx of [-1, 1]) {
        const c = sidePoint(sf.side, w, d, sx * (w / 2 - 0.05), y0 + H / 2, 0.012);
        B.b.box([0.14, H, 0.04], [c[0], c[1], c[2]], o.trim);
        const c2 = sidePoint(sx < 0 ? 'left' : 'right', w, d, sf.side === 'front' ? -d / 2 + 0.05 : d / 2 - 0.05, y0 + H / 2, 0.012);
        B.b.box([0.04, H, 0.14], c2, o.trim);
      }
    }

    // Window and door dressing.
    for (const op of ops) {
      const sill = op.sill ?? 0;
      const kind = op.kind ?? (sill > 0 ? 'window' : 'door');
      const a = op.at - op.w / 2;
      const bb = op.at + op.w / 2;
      if (kind === 'window') {
        if (!o.noCollide) {
          const wc = sideBox(sf.side, w, d, a, bb, y0 + sill, y0 + Math.min(H, sill + op.h), -t * 0.6, -t * 0.4);
          B.col(wc.c, wc.s, 'window', undefined, 'glass');
        }
        const g = sideBox(sf.side, w, d, a, bb, y0 + sill, y0 + sill + op.h, -t * 0.6, -t * 0.4);
        B.b.box(g.s, g.c, glass);
        sideQuad(B.b, sf.side, w, d, op.at - 0.03, op.at + 0.03, y0 + sill, y0 + sill + op.h, -t * 0.4 + 0.004, frame);
        sideQuad(B.b, sf.side, w, d, a, bb, y0 + sill + op.h / 2 - 0.03, y0 + sill + op.h / 2 + 0.03, -t * 0.4 + 0.006, frame);
        const sl = sideBox(sf.side, w, d, a - 0.08, bb + 0.08, y0 + sill - 0.07, y0 + sill, -0.02, 0.07);
        B.b.box(sl.s, sl.c, frame);
        const hd = sideBox(sf.side, w, d, a - 0.08, bb + 0.08, y0 + sill + op.h, y0 + sill + op.h + 0.1, -0.02, 0.04);
        if (sill + op.h + 0.1 <= H) B.b.box(hd.s, hd.c, frame);
        if (op.shutters) {
          const sc = o.shutter ?? PAL.paintGreen;
          for (const [ua, ub] of [
            [a - op.w / 2 - 0.02, a - 0.02],
            [bb + 0.02, bb + op.w / 2 + 0.02],
          ] as [number, number][]) {
            const sh = sideBox(sf.side, w, d, ua, ub, y0 + sill, y0 + sill + op.h, 0, 0.04);
            B.b.box(sh.s, sh.c, sc);
            sideQuad(B.b, sf.side, w, d, ua + 0.04, ub - 0.04, y0 + sill + op.h * 0.47, y0 + sill + op.h * 0.53, 0.045, shade(sc, -0.25));
          }
        }
      } else if (kind === 'door' && sill + op.h + 0.1 <= H) {
        const hd = sideBox(sf.side, w, d, a - 0.08, bb + 0.08, y0 + sill + op.h, y0 + sill + op.h + 0.1, -0.02, 0.04);
        B.b.box(hd.s, hd.c, frame);
        for (const u of [a - 0.04, bb + 0.04]) {
          const j = sideBox(sf.side, w, d, u - 0.04, u + 0.04, y0 + sill, y0 + sill + op.h, -0.02, 0.03);
          B.b.box(j.s, j.c, frame);
        }
      }
    }
  }
}

// ---------------------------------------------------------------- doors

export interface DoorOpts {
  name?: string;
  side?: Side;
  w: number;
  d: number;
  at: number;
  y0: number;
  dw?: number;
  dh?: number;
  /** wall thickness */
  t?: number;
  color: number;
  trim?: number;
  /** Which end of the opening the hinge is on (along +u). */
  hinge?: 'min' | 'max';
  /** 0 closed .. 1 fully open (outward). */
  open?: number;
  style?: 'plank' | 'panel' | 'barn' | 'half' | 'crescent';
  /** Skip the `door` collider (e.g. a half-door you can shoot over). */
  noCollider?: boolean;
  /** Outward swing angle when fully open. */
  swing?: number;
}

/**
 * A hinged door as a moving part. Pivot sits on the hinge edge at the floor; rotation.y = 0 is
 * closed. meta.movers[name].open_rad gives the rotation that swings it fully open outward.
 */
export function door(B: Bld, o: DoorOpts): string {
  const name = o.name ?? 'door';
  const side = o.side ?? 'front';
  const dw = o.dw ?? 1.0;
  const dh = o.dh ?? 2.1;
  const t = o.t ?? 0.16;
  const hinge = o.hinge ?? 'min';
  const uh = hinge === 'min' ? o.at - dw / 2 : o.at + dw / 2;
  const pivot = sidePoint(side, o.w, o.d, uh, o.y0, -0.05);
  const outward: Vec3 = side === 'front' ? [0, 0, -1] : side === 'back' ? [0, 0, 1] : side === 'left' ? [-1, 0, 0] : [1, 0, 0];
  const uAxis: Vec3 = side === 'front' || side === 'back' ? [1, 0, 0] : [0, 0, 1];
  const sgn = hinge === 'min' ? 1 : -1;
  const dir: Vec3 = [uAxis[0] * sgn, 0, uAxis[2] * sgn];
  const yaw = side === 'front' ? 0 : side === 'back' ? Math.PI : side === 'left' ? Math.PI / 2 : -Math.PI / 2;
  const rx: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)];
  const mirror = rx[0] * dir[0] + rx[2] * dir[2] < 0;
  const pb = new PartBuilder();
  pb.push([0, 0, 0], [0, yaw, 0], [mirror ? -1 : 1, 1, 1]);
  const c = o.color;
  const tr = o.trim ?? shade(c, -0.25);
  const lw = dw - 0.04;
  const style = o.style ?? 'plank';
  pb.box([lw, dh - 0.02, 0.05], [dw / 2, dh / 2, 0], c);
  if (style === 'plank' || style === 'barn' || style === 'crescent' || style === 'half') {
    // Z-brace on the outside face (-Z in canonical frame)
    pb.box([lw, 0.12, 0.03], [dw / 2, dh * 0.18, -0.04], tr);
    pb.box([lw, 0.12, 0.03], [dw / 2, dh * 0.82, -0.04], tr);
    const L = Math.hypot(lw - 0.1, dh * 0.64);
    const ang = Math.atan2(dh * 0.64, lw - 0.1);
    pb.box([L, 0.1, 0.03], [dw / 2, dh / 2, -0.04], tr, { rot: [0, 0, style === 'barn' ? -ang : ang] });
    if (style === 'barn') {
      const ang2 = Math.atan2(dh * 0.64, lw - 0.1);
      pb.box([L, 0.1, 0.03], [dw / 2, dh / 2, -0.045], tr, { rot: [0, 0, ang2] });
    }
  } else {
    pb.box([lw * 0.7, dh * 0.3, 0.03], [dw / 2, dh * 0.72, -0.035], tr);
    pb.box([lw * 0.7, dh * 0.3, 0.03], [dw / 2, dh * 0.3, -0.035], tr);
  }
  if (style === 'crescent') {
    // the outhouse moon: a little dark crescent from two boxes
    for (let k = 0; k < 7; k++) {
      const a = -1.75 + (k * 3.5) / 6;
      const th = 0.035 * Math.cos(a * 0.85) + 0.015;
      pb.box([th, 0.05, 0.02], [dw / 2 - Math.cos(a) * 0.09, dh * 0.85 + Math.sin(a) * 0.1, -0.06], PAL.ink, { rot: [0, 0, -a] });
    }
  }
  if (style !== 'barn') pb.box([0.06, 0.06, 0.08], [dw - 0.14, dh * 0.47, -0.05], PAL.iron);
  pb.pop();
  // outward swing sign: cross(dir, outward).y
  const cy = dir[2] * outward[0] - dir[0] * outward[2];
  const openRad = (o.swing ?? 1.65) * Math.sign(cy || 1);
  const holder = B.part(name, pb, pivot, { kind: 'hinge', axis: 'y', open_rad: openRad });
  B.doorWidths[name] = dw;
  holder.rotation.y = openRad * (o.open ?? 0);
  if (!o.noCollider) {
    const db = sideBox(side, o.w, o.d, o.at - dw / 2, o.at + dw / 2, o.y0, o.y0 + dh, -t, 0);
    B.col(db.c, db.s, 'door', undefined, matOf(o.color));
  }
  return name;
}

// ---------------------------------------------------------------- roofs

export interface RoofOpts {
  w: number;
  d: number;
  /** Top of the walls. */
  y: number;
  rise: number;
  over?: number;
  overEnd?: number;
  color: number;
  /** Gable end infill colour; omit for none. */
  gableColor?: number;
  axis?: 'x' | 'z';
  thick?: number;
  ridgeColor?: number;
  /** Fraction of slope strips missing (abandoned). */
  holes?: number;
  /** Strips per slope when holes > 0 or for a seamed look. */
  strips?: number;
  /** Extra stripe lines (tin seams / shingles courses). */
  courses?: number;
  courseColor?: number;
  noCollide?: boolean;
  pb?: PartBuilder;
}

/** Pitched roof with slabs, gable-end infill and a ridge cap. Ridge runs along `axis` (default x). */
export function gableRoof(B: Bld, o: RoofOpts): void {
  const pb = o.pb ?? B.b;
  const zAxis = o.axis === 'z';
  const W = zAxis ? o.d : o.w;
  const D = zAxis ? o.w : o.d;
  const over = o.over ?? 0.35;
  const overEnd = o.overEnd ?? 0.3;
  const th = o.thick ?? 0.12;
  const run = D / 2;
  const rise = o.rise;
  const a = Math.atan2(rise, run);
  const runO = run + over;
  const L = runO / Math.cos(a);
  const len = W + overEnd * 2;
  const rng = B.rng.fork('roof');
  if (zAxis) pb.push([0, 0, 0], [0, Math.PI / 2, 0]);
  if (o.gableColor !== undefined) pb.gable([W, rise, D], [0, o.y + rise / 2, 0], o.gableColor);
  for (const s of [-1, 1]) {
    // eave point and ridge point in (z, y)
    const ez = s * runO;
    const ey = o.y - over * Math.tan(a);
    const rz = 0;
    const ry = o.y + rise;
    const mz = (ez + rz) / 2;
    const my = (ey + ry) / 2;
    const theta = s < 0 ? -a : a;
    // slab normal is (0, cos theta, sin theta) for a rotation theta about X
    const cz = mz + (Math.sin(theta) * th) / 2;
    const cy = my + (Math.cos(theta) * th) / 2;
    const strips = o.holes ? Math.max(o.strips ?? 8, 3) : 1;
    const gone = new Set<number>();
    if (o.holes) {
      const want = Math.max(1, Math.round((strips - 2) * o.holes));
      while (gone.size < want) gone.add(rng.int(1, strips - 2));
    }
    for (let i = 0; i < strips; i++) {
      if (gone.has(i)) {
        // exposed rafter where the boards are gone
        const sw = len / strips;
        const x = -len / 2 + sw * (i + 0.5);
        pb.box([0.1, 0.12, L * 0.95], [x, my - Math.cos(theta) * 0.06, mz - Math.sin(theta) * 0.06], PAL.woodDark, { rot: [theta, 0, 0] });
        continue;
      }
      const sw = len / strips;
      const x = -len / 2 + sw * (i + 0.5);
      pb.box([sw - (o.holes ? 0.03 : 0), th, L], [x, cy, cz], shade(o.color, o.holes ? rng.range(-0.08, 0.06) : 0), { rot: [theta, 0, 0] });
    }
    if (o.courses && !o.holes) {
      const cc = o.courseColor ?? shade(o.color, -0.2);
      // lines across the slope (parallel to the ridge)
      for (let k = 1; k <= o.courses; k++) {
        const f = k / (o.courses + 1);
        const z = ez + (rz - ez) * f;
        const y = ey + (ry - ey) * f;
        const pz = z + Math.sin(theta) * (th + 0.004);
        const py = y + Math.cos(theta) * (th + 0.004);
        pb.box([len, 0.004, 0.05], [0, py, pz], cc, { rot: [theta, 0, 0] });
      }
    }
  }
  pb.box([len + 0.02, 0.12, 0.2], [0, o.y + rise + th * 0.9, 0], o.ridgeColor ?? shade(o.color, -0.25));
  if (zAxis) pb.pop();
  if (!o.noCollide) {
    B.col([0, o.y + rise * 0.35, 0], [o.w, rise * 0.7, o.d], 'roof', undefined, matOf(o.color));
  }
}

/** Single-slope roof: high edge at the back (+Z) by default, low edge at the front. */
export function shedRoof(
  B: Bld,
  o: { w: number; d: number; yLow: number; yHigh: number; over?: number; color: number; thick?: number; holes?: number; noCollide?: boolean; flip?: boolean; pb?: PartBuilder },
): void {
  const pb = o.pb ?? B.b;
  const over = o.over ?? 0.3;
  const th = o.thick ?? 0.1;
  const rise = o.yHigh - o.yLow;
  const a = Math.atan2(rise, o.d);
  const zl = o.flip ? o.d / 2 + over : -o.d / 2 - over;
  const zh = o.flip ? -o.d / 2 - over * 0.5 : o.d / 2 + over * 0.5;
  const yl = o.yLow - over * Math.tan(a);
  const yh = o.yHigh + over * 0.5 * Math.tan(a);
  const L = Math.hypot(zh - zl, yh - yl);
  const theta = o.flip ? a : -a;
  const cz = (zl + zh) / 2 + (Math.sin(theta) * th) / 2;
  const cy = (yl + yh) / 2 + (Math.cos(theta) * th) / 2;
  const rng = B.rng.fork('shed');
  const strips = o.holes ? 7 : 1;
  const len = o.w + over * 2;
  for (let i = 0; i < strips; i++) {
    if (o.holes && i > 0 && rng.chance(o.holes)) continue;
    const sw = len / strips;
    pb.box([sw - (o.holes ? 0.03 : 0), th, L], [-len / 2 + sw * (i + 0.5), cy, cz], shade(o.color, o.holes ? rng.range(-0.1, 0.05) : 0), { rot: [theta, 0, 0] });
  }
  if (!o.noCollide) B.col([0, (o.yLow + o.yHigh) / 2, 0], [o.w, Math.max(0.2, rise), o.d], 'roof', undefined, matOf(o.color));
}

/** Triangle infill for the walls under a shed roof (left and right sides). */
export function shedInfill(B: Bld, w: number, d: number, yLow: number, yHigh: number, t: number, color: number, flip = false): void {
  const rise = yHigh - yLow;
  if (rise < 0.02) return;
  for (const sx of [-1, 1]) {
    const x = sx * (w / 2 - t / 2);
    // wedge: full height at -Z edge. We want high at +Z (or -Z if flip).
    B.b.wedge([t, rise, d], [x, yLow + rise / 2, 0], color, { rot: [0, flip ? 0 : Math.PI, 0] });
  }
}

// ---------------------------------------------------------------- bits

export function chimney(B: Bld, x: number, z: number, y0: number, y1: number, color: number, s = 0.6, anchorName = 'chimney_smoke'): void {
  B.box([s, y1 - y0, s], [x, (y0 + y1) / 2, z], color, 'wall');
  B.box([s + 0.12, 0.14, s + 0.12], [x, y1 - 0.07, z], shade(color, -0.2));
  B.box([s - 0.2, 0.04, s - 0.2], [x, y1 + 0.005, z], PAL.coal);
  B.anchor(anchorName, [x, y1 + 0.15, z]);
}

export function stovePipe(B: Bld, x: number, z: number, y0: number, y1: number, anchorName = 'chimney_smoke'): void {
  B.b.prism(0.1, y1 - y0, 6, [x, (y0 + y1) / 2, z], PAL.iron);
  B.b.prism(0.16, 0.12, 6, [x, y1 + 0.06, z], PAL.ironDark, { radiusTop: 0.06 });
  B.anchor(anchorName, [x, y1 + 0.2, z]);
}

/** Steps from ground up to height h, climbing toward +Z, front edge at z0. Colliders tagged `stairs`. */
export function steps(B: Bld, x: number, z0: number, h: number, w: number, color: number, dir: 1 | -1 = 1, rise = 0.2): void {
  const n = Math.max(1, Math.round(h / rise));
  const r = h / n;
  const tread = 0.28;
  for (let i = 0; i < n; i++) {
    const top = r * (i + 1);
    const depth = tread * (n - i);
    const zc = z0 + dir * (tread * i + depth / 2);
    B.box([w, r, depth], [x, top - r / 2, zc], shade(color, i % 2 ? -0.06 : 0), 'stairs');
  }
  B.stairRun([x, 0, z0 - dir * 0.3], [x, h, z0 + dir * (tread * n + 0.2)]);
}

/** Steps along X (climbing toward +X if dir 1). */
export function stepsX(B: Bld, x0: number, z: number, h: number, w: number, color: number, dir: 1 | -1 = 1): void {
  const n = Math.max(1, Math.round(h / 0.2));
  const r = h / n;
  const tread = 0.28;
  for (let i = 0; i < n; i++) {
    const top = r * (i + 1);
    const depth = tread * (n - i);
    const xc = x0 + dir * (tread * i + depth / 2);
    B.box([depth, r, w], [xc, top - r / 2, z], shade(color, i % 2 ? -0.06 : 0), 'stairs');
  }
  B.stairRun([x0 - dir * 0.3, 0, z], [x0 + dir * (tread * n + 0.2), h, z]);
}

/** Ladder in the XY plane at z, from y0 to y1. Visual plus a thin `stairs` collider. */
export function ladder(B: Bld, x: number, z: number, y0: number, y1: number, color: number, alongZ = false): void {
  const h = y1 - y0;
  for (const s of [-0.22, 0.22]) {
    if (alongZ) B.box([0.06, h, 0.06], [x, y0 + h / 2, z + s], color);
    else B.box([0.06, h, 0.06], [x + s, y0 + h / 2, z], color);
  }
  for (let y = y0 + 0.3; y < y1 - 0.05; y += 0.32) {
    if (alongZ) B.box([0.04, 0.04, 0.44], [x, y, z], color);
    else B.box([0.44, 0.04, 0.04], [x, y, z], color);
  }
  B.col([x, y0 + h / 2, z], alongZ ? [0.1, h, 0.5] : [0.5, h, 0.1], 'ladder', undefined, matOf(color));
  B.ladders++;
  B.anchor(`ladder_${B.ladders}_bottom`, [x, y0, z]);
  B.anchor(`ladder_${B.ladders}_top`, [x, y1, z]);
}

/** Simple fence between two points (axis-aligned or not): posts plus two rails. */
export function fence(B: Bld, x0: number, z0: number, x1: number, z1: number, h: number, color: number, tag = 'cover_low', gaps?: [number, number][]): void {
  const L = Math.hypot(x1 - x0, z1 - z0);
  const n = Math.max(1, Math.round(L / 2.2));
  const yaw = Math.atan2(x1 - x0, z1 - z0);
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    B.b.box([0.12, h + 0.1, 0.12], [x0 + (x1 - x0) * f, (h + 0.1) / 2, z0 + (z1 - z0) * f], shade(color, -0.12));
  }
  const ranges = gaps ? subtract([0, L], gaps) : [[0, L] as [number, number]];
  for (const [a, b] of ranges) {
    const p0: Vec3 = [x0 + ((x1 - x0) * a) / L, 0, z0 + ((z1 - z0) * a) / L];
    const p1: Vec3 = [x0 + ((x1 - x0) * b) / L, 0, z0 + ((z1 - z0) * b) / L];
    for (const y of [h * 0.45, h * 0.9]) beam(B.b, [p0[0], y, p0[2]], [p1[0], y, p1[2]], 0.07, color, 0.12);
    const cx = (p0[0] + p1[0]) / 2;
    const cz = (p0[2] + p1[2]) / 2;
    const ax = Math.abs(Math.sin(yaw)) > 0.999 || Math.abs(Math.cos(yaw)) > 0.999;
    if (ax) {
      const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      B.col([cx, h / 2, cz], alongX ? [b - a, h, 0.15] : [0.15, h, b - a], tag, undefined, 'wood');
    } else B.col([cx, h / 2, cz], [0.15, h, b - a], tag, yaw, 'wood');
  }
}

function subtract(r: [number, number], gaps: [number, number][]): [number, number][] {
  const out: [number, number][] = [];
  let cur = r[0];
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (a > cur) out.push([cur, Math.min(a, r[1])]);
    cur = Math.max(cur, b);
  }
  if (cur < r[1]) out.push([cur, r[1]]);
  return out;
}

/** Grid of stilts under a raised floor, with cross bracing. */
export function stilts(B: Bld, w: number, d: number, floorY: number, color: number, opts: { step?: number; s?: number; brace?: boolean; tag?: string; skew?: number } = {}): void {
  const step = opts.step ?? 2.2;
  const s = opts.s ?? 0.2;
  const nx = Math.max(1, Math.round(w / step));
  const nz = Math.max(1, Math.round(d / step));
  const rng = B.rng.fork('stilts');
  for (let i = 0; i <= nx; i++) {
    for (let k = 0; k <= nz; k++) {
      const x = -w / 2 + s / 2 + ((w - s) * i) / nx;
      const z = -d / 2 + s / 2 + ((d - s) * k) / nz;
      const sk = opts.skew ? rng.range(-opts.skew, opts.skew) : 0;
      B.b.prism(s * 0.6, floorY, 6, [x, floorY / 2, z], shade(color, rng.range(-0.08, 0.06)), { rot: [sk, 0, sk * 0.7] });
      B.col([x, floorY / 2, z], [s, floorY, s], opts.tag ?? 'prop');
    }
  }
  if (opts.brace) {
    for (const zs of [-1, 1]) {
      const z = (zs * (d - s)) / 2;
      for (let i = 0; i < nx; i++) {
        const xa = -w / 2 + s / 2 + ((w - s) * i) / nx;
        const xb = -w / 2 + s / 2 + ((w - s) * (i + 1)) / nx;
        beam(B.b, [xa, 0.3, z + zs * 0.12], [xb, floorY - 0.25, z + zs * 0.12], 0.08, shade(color, -0.1));
      }
    }
  }
}

/** Plank deck (floor slab with seam lines on top). Collider tagged `floor`. */
export function deck(B: Bld, cx: number, cz: number, w: number, d: number, topY: number, color: number, th = 0.12, seamsAlongZ = true, tag = 'floor'): void {
  B.box([w, th, d], [cx, topY - th / 2, cz], color, tag);
  const step = 0.3;
  const line = shade(color, -0.22);
  if (seamsAlongZ) {
    for (let x = cx - w / 2 + step; x < cx + w / 2 - 0.05; x += step) {
      B.b.quad([x + 0.012, topY + 0.004, cz - d / 2], [x - 0.012, topY + 0.004, cz - d / 2], [x - 0.012, topY + 0.004, cz + d / 2], [x + 0.012, topY + 0.004, cz + d / 2], line);
    }
  } else {
    for (let z = cz - d / 2 + step; z < cz + d / 2 - 0.05; z += step) {
      B.b.quad([cx - w / 2, topY + 0.004, z - 0.012], [cx - w / 2, topY + 0.004, z + 0.012], [cx + w / 2, topY + 0.004, z + 0.012], [cx + w / 2, topY + 0.004, z - 0.012], line);
    }
  }
}

/** Porch with roof placed correctly (wrapper that offsets the roof to the porch's z). */
export function frontPorch(
  B: Bld,
  o: { w: number; z: number; depth: number; floorY: number; roofY: number; wallTopY?: number; color: number; post: number; roof: number; railColor?: number; stepsAt?: number; rail?: boolean; x?: number; raised?: boolean; noSteps?: boolean },
): void {
  const x = o.x ?? 0;
  const zc = o.z - o.depth / 2;
  if (o.floorY > 0.05) deck(B, x, zc, o.w, o.depth, o.floorY, o.color, Math.min(o.floorY, 0.2), false);
  if (o.raised) {
    for (const sx of [-1, 1]) B.post(x + sx * (o.w / 2 - 0.15), o.z - o.depth + 0.15, 0, o.floorY - 0.2, 0.18, shade(o.post, -0.2), 'prop');
  } else if (o.floorY > 0.25) B.box([o.w - 0.3, o.floorY - 0.2, o.depth - 0.3], [x, (o.floorY - 0.2) / 2, zc], shade(o.color, -0.45));
  const n = Math.max(2, Math.round(o.w / 2.4) + 1);
  for (let i = 0; i < n; i++) {
    const px = x - o.w / 2 + 0.1 + ((o.w - 0.2) * i) / (n - 1);
    B.post(px, o.z - o.depth + 0.12, o.floorY, o.roofY, 0.14, o.post, 'prop');
  }
  B.box([o.w, 0.16, 0.14], [x, o.roofY - 0.08, o.z - o.depth + 0.12], o.post);
  const yHigh = o.wallTopY ?? o.roofY + 0.4;
  B.b.push([x, 0, zc]);
  shedRoof(B, { w: o.w, d: o.depth, yLow: o.roofY, yHigh, color: o.roof, over: 0.18, noCollide: true });
  B.b.pop();
  B.col([x, (o.roofY + yHigh) / 2 + 0.05, zc], [o.w, yHigh - o.roofY + 0.1, o.depth], 'roof', undefined, matOf(o.roof));
  const sx = o.stepsAt ?? x;
  const nSteps = Math.max(1, Math.round(o.floorY / 0.2));
  if (o.floorY > 0.1 && !o.noSteps) steps(B, sx, o.z - o.depth - 0.28 * nSteps, o.floorY, 1.4, o.color);
  if (o.rail) {
    const rc = o.railColor ?? o.post;
    const zf = o.z - o.depth + 0.12;
    const gap: [number, number] = [sx - 0.8, sx + 0.8];
    for (const [a, b] of subtract([x - o.w / 2 + 0.17, x + o.w / 2 - 0.17], [gap])) {
      if (b - a < 0.2) continue;
      B.box([b - a, 0.08, 0.1], [(a + b) / 2, o.floorY + 0.85, zf], rc);
      B.box([b - a, 0.06, 0.06], [(a + b) / 2, o.floorY + 0.2, zf], rc);
      B.col([(a + b) / 2, o.floorY + 0.45, zf], [b - a, 0.9, 0.12], 'cover_low', undefined, 'wood');
      for (let u = a + 0.25; u < b - 0.05; u += 0.5) B.b.box([0.045, 0.62, 0.045], [u, o.floorY + 0.53, zf], rc);
    }
  }
}

/** A 1.8 m grey block figure for scale. Visual only. */
export function figure(pb: PartBuilder, x: number, z: number, y = 0, yaw = 0): void {
  const g = 0x9a9a9a;
  const g2 = 0x7d7d7d;
  pb.push([x, y, z], [0, yaw, 0]);
  pb.box([0.16, 0.85, 0.18], [-0.11, 0.425, 0], g2);
  pb.box([0.16, 0.85, 0.18], [0.11, 0.425, 0], g2);
  pb.box([0.44, 0.62, 0.24], [0, 1.16, 0], g);
  pb.box([0.13, 0.6, 0.15], [-0.29, 1.15, 0], g);
  pb.box([0.13, 0.6, 0.15], [0.29, 1.15, 0], g);
  pb.box([0.26, 0.28, 0.26], [0, 1.66, 0], shade(g, 0.15));
  pb.pop();
}

/** Simple interior props, cheap. */
export function bed(B: Bld, x: number, z: number, y: number, rotY = 0, blanket: number = PAL.paintRed): void {
  B.b.push([x, y, z], [0, rotY, 0]);
  B.b.box([0.9, 0.35, 1.9], [0, 0.3, 0], PAL.woodDark);
  B.b.box([0.86, 0.12, 1.4], [0, 0.53, 0.2], blanket);
  B.b.box([0.7, 0.1, 0.35], [0, 0.52, -0.7], PAL.paintCream);
  B.b.pop();
  const sz: Vec3 = Math.abs(Math.sin(rotY)) > 0.5 ? [1.9, 0.6, 0.9] : [0.9, 0.6, 1.9];
  B.col([x, y + 0.3, z], sz, 'prop');
}

export function table(B: Bld, x: number, z: number, y: number, w = 1.2, d = 0.8, color: number = PAL.woodWarm): void {
  B.b.box([w, 0.06, d], [x, y + 0.75, z], color);
  for (const sx of [-1, 1]) B.b.box([0.08, 0.72, d * 0.7], [x + sx * (w / 2 - 0.12), y + 0.36, z], shade(color, -0.2));
  B.col([x, y + 0.39, z], [w, 0.78, d], 'flippable', undefined, 'wood');
}

export function stove(B: Bld, x: number, z: number, y: number, roofY: number, anchorName = 'chimney_smoke'): void {
  B.box([0.7, 0.75, 0.55], [x, y + 0.45, z], PAL.ironDark, 'prop');
  B.b.box([0.3, 0.2, 0.02], [x, y + 0.45, z - 0.28], PAL.rust);
  for (const sx of [-1, 1]) B.b.box([0.06, 0.1, 0.06], [x + sx * 0.3, y + 0.05, z], PAL.ironDark);
  stovePipe(B, x, z, y + 0.8, roofY, anchorName);
}

export function barrel(B: Bld, x: number, z: number, y = 0, color: number = PAL.woodWarm, tag = 'cover_low'): void {
  B.b.prism(0.3, 0.9, 8, [x, y + 0.45, z], color, { capColor: shade(color, -0.15) });
  B.b.prism(0.31, 0.06, 8, [x, y + 0.2, z], PAL.iron);
  B.b.prism(0.31, 0.06, 8, [x, y + 0.72, z], PAL.iron);
  B.col([x, y + 0.45, z], [0.6, 0.9, 0.6], tag);
}

export function crate(B: Bld, x: number, z: number, y = 0, s = 0.7, color: number = PAL.woodHoney, rotY = 0): void {
  B.b.box([s, s, s], [x, y + s / 2, z], color, { rot: [0, rotY, 0] });
  B.b.box([s + 0.02, 0.06, s + 0.02], [x, y + s * 0.5, z], shade(color, -0.25), { rot: [0, rotY, 0] });
  B.col([x, y + s / 2, z], [s, s, s], 'cover_low', rotY || undefined);
}

export function hayBale(B: Bld, x: number, z: number, y = 0, rotY = 0): void {
  B.b.box([1.0, 0.45, 0.5], [x, y + 0.225, z], PAL.hay, { rot: [0, rotY, 0] });
  B.b.box([1.02, 0.46, 0.04], [x, y + 0.225, z], shade(PAL.hay, -0.25), { rot: [0, rotY, 0] });
  B.col([x, y + 0.225, z], [1.0, 0.45, 0.5], 'cover_low', rotY || undefined);
}

export function woodpile(B: Bld, x: number, z: number, w: number, h: number, rotY = 0): void {
  const rng = B.rng.fork('wood' + x);
  B.b.push([x, 0, z], [0, rotY, 0]);
  const rows = Math.max(1, Math.round(h / 0.22));
  const hh = rows * 0.21;
  B.b.box([w, hh, 0.55], [0, hh / 2, 0], shade(PAL.woodWarm, -0.25));
  const n = Math.max(1, Math.floor((w - 0.04) / 0.24));
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < n; i++) {
      const cx = -w / 2 + 0.13 + i * 0.24 + (r % 2) * 0.05;
      if (cx > w / 2 - 0.1) continue;
      const cy = 0.11 + r * 0.21;
      const c = shade(PAL.woodPale, rng.range(-0.15, 0.05));
      for (const zz of [-0.276, 0.276]) {
        const p = (u: number, v: number): Vec3 => [cx + u, cy + v, zz];
        if (zz < 0) B.b.quad(p(0.09, -0.09), p(-0.09, -0.09), p(-0.09, 0.09), p(0.09, 0.09), c);
        else B.b.quad(p(-0.09, -0.09), p(0.09, -0.09), p(0.09, 0.09), p(-0.09, 0.09), c);
      }
    }
  }
  B.b.pop();
  B.col([x, hh / 2, z], Math.abs(Math.sin(rotY)) > 0.5 ? [0.55, hh, w] : [w, hh, 0.55], 'cover_low');
}

/** Water trough. */
export function trough(B: Bld, x: number, z: number, len = 2, rotY = 0): void {
  B.b.push([x, 0, z], [0, rotY, 0]);
  B.b.box([len, 0.5, 0.6], [0, 0.35, 0], PAL.woodWeathered);
  B.b.box([len - 0.12, 0.02, 0.46], [0, 0.58, 0], PAL.paintTeal);
  for (const s of [-1, 1]) B.b.box([0.1, 0.2, 0.7], [s * (len / 2 - 0.15), 0.1, 0], PAL.woodDark);
  B.b.pop();
  B.col([x, 0.3, z], Math.abs(Math.sin(rotY)) > 0.5 ? [0.6, 0.6, len] : [len, 0.6, 0.6], 'cover_low');
}

export function pickColor<T>(rng: Rng, list: readonly T[]): T {
  return rng.pick(list);
}

/** Mark a board on a wall: a darker or lighter plank patch (wear). */
export function patch(B: Bld, side: Side, w: number, d: number, u: number, y: number, pw: number, ph: number, color: number): void {
  sideQuad(B.b, side, w, d, u - pw / 2, u + pw / 2, y - ph / 2, y + ph / 2, 0.009, color);
}

export function withMeta(base: { footprint_m: [number, number]; storeys: number; type: string; region_style: RegionStyle; enterable: boolean }, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return { ...base, ...extra };
}

/** Convex polygon (fan) facing `normal`. Pass `twoSided` to also draw the back face, `gap` metres behind. */
export function poly(pb: PartBuilder, pts: Vec3[], normal: Vec3, color: number, twoSided = false, gap = 0): void {
  const p0 = pts[0]!;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = p0;
    let b = pts[i]!;
    let c = pts[i + 1]!;
    const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
    if (n[0]! * normal[0] + n[1]! * normal[1] + n[2]! * normal[2] < 0) [b, c] = [c, b];
    pb.tri(a, b, c, color);
    if (twoSided) {
      const off = (p: Vec3): Vec3 => [p[0] - normal[0] * gap, p[1] - normal[1] * gap, p[2] - normal[2] * gap];
      pb.tri(off(a), off(c), off(b), color);
    }
  }
}

/** A blocky chicken (about 0.35 m). Visual only. */
export function chicken(pb: PartBuilder, x: number, z: number, yaw: number, color: number = PAL.paintWhite, y = 0): void {
  pb.push([x, y, z], [0, yaw, 0]);
  pb.box([0.18, 0.16, 0.26], [0, 0.16, 0], color);
  pb.box([0.12, 0.14, 0.12], [0, 0.3, -0.12], color);
  pb.box([0.04, 0.04, 0.05], [0, 0.3, -0.2], PAL.paintMustard);
  pb.box([0.03, 0.05, 0.06], [0, 0.39, -0.12], PAL.paintRed);
  pb.box([0.14, 0.12, 0.06], [0, 0.24, 0.14], shade(color, -0.1));
  pb.box([0.03, 0.08, 0.03], [0, 0.04, 0], PAL.paintMustard);
  pb.pop();
}
