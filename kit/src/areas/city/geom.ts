import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { Vec3 } from '../../core';

/**
 * Low-level geometry helpers for the city area. Facade helpers work in a "facade frame":
 * the wall surface is the plane z = 0, outward is -Z, the building is at z > 0.
 */

export const FACE = { px: 1, nx: 2, py: 4, ny: 8, pz: 16, nz: 32 } as const;
export const ALL = 63;
/** Everything but the +Z face (the face buried in the wall in a facade frame). */
export const NO_BACK = ALL & ~FACE.pz;
export const NO_BOTTOM = ALL & ~FACE.ny;
/** Front, top and bottom only: thin ledges whose ends nobody looks at. */
export const LEDGE = FACE.nz | FACE.py | FACE.ny;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Triangle wound so that it faces direction `n`. */
export function otri(b: PartBuilder, a: Vec3, c1: Vec3, c2: Vec3, color: number, n: Vec3): void {
  if (dot(cross(sub(c1, a), sub(c2, a)), n) >= 0) b.tri(a, c1, c2, color);
  else b.tri(a, c2, c1, color);
}

/** Planar convex quad (a,b,c,d in order around the edge) facing `n`. */
export function oquad(b: PartBuilder, a: Vec3, c1: Vec3, c2: Vec3, d: Vec3, color: number, n: Vec3): void {
  otri(b, a, c1, c2, color, n);
  otri(b, a, c2, d, color, n);
}

const FWD: Vec3 = [0, 0, -1];

/** Axis-aligned box with a face mask (FACE bits) and optional per-face colours [+x,-x,+y,-y,+z,-z]. */
export function slab(b: PartBuilder, size: Vec3, center: Vec3, color: number, faces = ALL, fc?: (number | undefined)[]): void {
  const [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
  const [cx, cy, cz] = center;
  const v = (x: number, y: number, z: number): Vec3 => [cx + x * hx, cy + y * hy, cz + z * hz];
  const c = (i: number) => fc?.[i] ?? color;
  if (faces & FACE.px) b.quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), c(0));
  if (faces & FACE.nx) b.quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), c(1));
  if (faces & FACE.py) b.quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), c(2));
  if (faces & FACE.ny) b.quad(v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), c(3));
  if (faces & FACE.pz) b.quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), c(4));
  if (faces & FACE.nz) b.quad(v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), c(5));
}

/** Box from min/max corners. */
export function slabMM(b: PartBuilder, min: Vec3, max: Vec3, color: number, faces = ALL, fc?: (number | undefined)[]): void {
  slab(b, [max[0] - min[0], max[1] - min[1], max[2] - min[2]], [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], color, faces, fc);
}

/** Flat rectangle in the plane z, facing -Z. */
export function rect(b: PartBuilder, x0: number, y0: number, x1: number, y1: number, z: number, color: number): void {
  oquad(b, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], color, FWD);
}

/** Same rectangle seen from +Z (for the inside of thin panes). */
export function rectBack(b: PartBuilder, x0: number, y0: number, x1: number, y1: number, z: number, color: number): void {
  oquad(b, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], color, [0, 0, 1]);
}

/** Half (or partial) disc fan facing -Z, angles from +X counter-clockwise (0..PI is the top half). */
export function fan(b: PartBuilder, cx: number, cy: number, r: number, segs: number, z: number, color: number, a0 = 0, a1 = Math.PI): void {
  for (let i = 0; i < segs; i++) {
    const t0 = a0 + ((a1 - a0) * i) / segs;
    const t1 = a0 + ((a1 - a0) * (i + 1)) / segs;
    otri(b, [cx, cy, z], [cx + Math.cos(t0) * r, cy + Math.sin(t0) * r, z], [cx + Math.cos(t1) * r, cy + Math.sin(t1) * r, z], color, FWD);
  }
}

/** Arch ring between radii r0 < r1, facing -Z. */
export function ring(b: PartBuilder, cx: number, cy: number, r0: number, r1: number, segs: number, z: number, color: number, a0 = 0, a1 = Math.PI): void {
  for (let i = 0; i < segs; i++) {
    const t0 = a0 + ((a1 - a0) * i) / segs;
    const t1 = a0 + ((a1 - a0) * (i + 1)) / segs;
    oquad(
      b,
      [cx + Math.cos(t0) * r0, cy + Math.sin(t0) * r0, z],
      [cx + Math.cos(t0) * r1, cy + Math.sin(t0) * r1, z],
      [cx + Math.cos(t1) * r1, cy + Math.sin(t1) * r1, z],
      [cx + Math.cos(t1) * r0, cy + Math.sin(t1) * r0, z],
      color,
      FWD,
    );
  }
}

/**
 * Surface of revolution about the Y axis through `center`. `profile` is [radius, y] from bottom to top
 * (y relative to center). Optional per-band colours. Closes the top if the last radius is > 0.
 */
export function lathe(
  b: PartBuilder,
  profile: [number, number][],
  sides: number,
  center: Vec3,
  color: number | number[],
  opts: { phase?: number; capTop?: boolean; capBottom?: boolean; capColor?: number } = {},
): void {
  const ph = opts.phase ?? Math.PI / sides;
  const [cx, cy, cz] = center;
  const col = (i: number) => (Array.isArray(color) ? color[Math.min(i, color.length - 1)]! : color);
  const pt = (r: number, y: number, a: number): Vec3 => [cx + Math.sin(a) * r, cy + y, cz + Math.cos(a) * r];
  for (let i = 0; i < profile.length - 1; i++) {
    const [r0, y0] = profile[i]!;
    const [r1, y1] = profile[i + 1]!;
    for (let s = 0; s < sides; s++) {
      const a0 = ph + (s / sides) * Math.PI * 2;
      const a1 = ph + ((s + 1) / sides) * Math.PI * 2;
      const am = (a0 + a1) / 2;
      const n: Vec3 = [Math.sin(am) * (y1 - y0), r0 - r1, Math.cos(am) * (y1 - y0)];
      if (r0 < 1e-6) otri(b, pt(0, y0, a0), pt(r1, y1, a0), pt(r1, y1, a1), col(i), n);
      else if (r1 < 1e-6) otri(b, pt(r0, y0, a0), pt(r0, y0, a1), pt(0, y1, a0), col(i), n);
      else oquad(b, pt(r0, y0, a0), pt(r0, y0, a1), pt(r1, y1, a1), pt(r1, y1, a0), col(i), n);
    }
  }
  const last = profile[profile.length - 1]!;
  const first = profile[0]!;
  const cap = (r: number, y: number, up: boolean) => {
    for (let s = 0; s < sides; s++) {
      const a0 = ph + (s / sides) * Math.PI * 2;
      const a1 = ph + ((s + 1) / sides) * Math.PI * 2;
      otri(b, [cx, cy + y, cz], pt(r, y, a0), pt(r, y, a1), opts.capColor ?? col(up ? profile.length : 0), [0, up ? 1 : -1, 0]);
    }
  };
  if ((opts.capTop ?? true) && last[0] > 1e-6) cap(last[0], last[1], true);
  if (opts.capBottom && first[0] > 1e-6) cap(first[0], first[1], false);
}

/** Full disc facing -Z. */
export function disc(b: PartBuilder, cx: number, cy: number, z: number, r: number, segs: number, color: number): void {
  fan(b, cx, cy, r, segs, z, color, 0, Math.PI * 2);
}

export interface WinOpts {
  wall: number;
  trim: number;
  glass: number;
  arched?: boolean;
  sill?: boolean;
  lintel?: boolean;
  bars?: boolean;
  blind?: number;
}

/**
 * Facade window: dark reveal, inset glass, glazing bars, stone sill and lintel (or arch hood).
 * Square: 20 triangles. Arched: 24. `h` is the rectangular part; an arch adds w/2 on top.
 */
export function windowF(b: PartBuilder, x: number, y0: number, w: number, h: number, o: WinOpts): void {
  const rev = shade(o.wall, -0.5);
  const x0 = x - w / 2;
  const x1 = x + w / 2;
  const i = Math.min(0.08, w * 0.08);
  rect(b, x0, y0, x1, y0 + h, -0.01, rev);
  rect(b, x0 + i, y0 + i, x1 - i, y0 + h, -0.02, o.glass);
  if (o.blind !== undefined) rect(b, x0 + i, y0 + h * 0.62, x1 - i, y0 + h, -0.025, o.blind);
  if (o.bars ?? true) {
    rect(b, x - 0.035, y0 + i, x + 0.035, y0 + h, -0.03, o.trim === o.wall ? PAL.paintWhite : shade(o.trim, 0.1));
    rect(b, x0 + i, y0 + h * 0.52, x1 - i, y0 + h * 0.52 + 0.06, -0.03, o.trim === o.wall ? PAL.paintWhite : shade(o.trim, 0.1));
  }
  if (o.arched) {
    fan(b, x, y0 + h, w / 2, 3, -0.01, rev);
    fan(b, x, y0 + h, w / 2 - i, 3, -0.02, o.glass);
    ring(b, x, y0 + h, w / 2, w / 2 + 0.14, 3, -0.035, o.trim);
  } else if (o.lintel ?? true) {
    slab(b, [w + 0.24, 0.16, 0.1], [x, y0 + h + 0.08, -0.05], o.trim, LEDGE);
  }
  if (o.sill ?? true) slab(b, [w + 0.2, 0.08, 0.16], [x, y0 - 0.04, -0.08], o.trim, LEDGE);
}

/** Cheapest window: reveal and glass only (4 triangles). For backs, sides and distant walls. */
export function plainWindow(b: PartBuilder, x: number, y0: number, w: number, h: number, wall: number, glass: number): void {
  rect(b, x - w / 2, y0, x + w / 2, y0 + h, -0.01, shade(wall, -0.5));
  rect(b, x - w / 2 + 0.07, y0 + 0.07, x + w / 2 - 0.07, y0 + h - 0.07, -0.02, glass);
}

/** Classical column standing on y0: square base, 8-sided shaft, square capital. */
export function column(b: PartBuilder, x: number, y0: number, z: number, h: number, r: number, color: number, cap = color): void {
  slab(b, [r * 2.6, h * 0.06, r * 2.6], [x, y0 + h * 0.03, z], cap, NO_BOTTOM);
  lathe(b, [[r, h * 0.06], [r * 0.86, h * 0.93]], 8, [x, y0, z], color, { capTop: false });
  slab(b, [r * 2.6, h * 0.07, r * 2.6], [x, y0 + h * 0.965, z], cap);
}

/** Triangular pediment facing -Z, base centred at (cx, y, cz). */
export function pediment(b: PartBuilder, cx: number, y: number, cz: number, width: number, height: number, depth: number, color: number, face?: number): void {
  b.gable([depth, height, width], [cx, y + height / 2, cz], color, { rot: [0, Math.PI / 2, 0], endColor: face ?? color });
}

/** Signboard facing -Z, its back on z = 0 (facade frame), with centred lettering. */
export function board(
  b: PartBuilder,
  text: string,
  cx: number,
  cy: number,
  w: number,
  h: number,
  bg: number,
  fg: number,
  opts: { depth?: number; z?: number; textH?: number; border?: number } = {},
): void {
  const d = opts.depth ?? 0.1;
  const z = opts.z ?? 0;
  slab(b, [w, h, d], [cx, cy, z - d / 2], bg, NO_BACK);
  if (opts.border !== undefined) {
    rect(b, cx - w / 2 + 0.05, cy - h / 2 + 0.05, cx + w / 2 - 0.05, cy + h / 2 - 0.05, z - d - 0.004, opts.border);
    rect(b, cx - w / 2 + 0.11, cy - h / 2 + 0.11, cx + w / 2 - 0.11, cy + h / 2 - 0.11, z - d - 0.008, bg);
  }
  if (text) drawText(b, text, { height: opts.textH ?? h * 0.55, center: [cx, cy, z - d - 0.012], color: fg, maxWidth: w - 0.3 });
}

/** Flagpole with a two-tone flag streaming toward +X. */
export function flagpole(b: PartBuilder, x: number, y: number, z: number, h: number, c1: number, c2: number, flagW = 1.6): void {
  lathe(b, [[0.07, 0], [0.04, h]], 6, [x, y, z], PAL.paintWhite);
  slab(b, [0.16, 0.16, 0.16], [x, y + h + 0.06, z], PAL.gold);
  const fh = flagW * 0.62;
  slab(b, [flagW, fh / 2, 0.03], [x + flagW / 2 + 0.05, y + h - 0.15 - fh / 4, z], c1);
  slab(b, [flagW, fh / 2, 0.03], [x + flagW / 2 + 0.05, y + h - 0.15 - (3 * fh) / 4, z], c2);
}

/** Ladder in a facade frame: rails at x±0.25, from y0 to y1, standing off the wall by `off`. */
export function ladder(b: PartBuilder, x: number, y0: number, y1: number, off: number, color: number): void {
  for (const s of [-0.25, 0.25]) slab(b, [0.06, y1 - y0, 0.06], [x + s, (y0 + y1) / 2, -off], color, FACE.px | FACE.nx | FACE.nz | FACE.pz);
  for (let y = y0 + 0.3; y < y1 - 0.1; y += 0.35) rect(b, x - 0.25, y - 0.025, x + 0.25, y + 0.025, -off - 0.02, color);
}

/** Tapered round smokestack; returns the height of its mouth above y0. */
export function smokestack(b: PartBuilder, x: number, y0: number, z: number, h: number, r: number, color: number): number {
  lathe(b, [[r * 1.25, 0], [r * 1.25, h * 0.08], [r, h * 0.1], [r * 0.72, h * 0.92], [r * 0.9, h * 0.94], [r * 0.9, h], [r * 0.6, h]], 8, [x, y0, z], [shade(color, -0.1), color, color, color, PAL.ironDark, PAL.ironDark], { capTop: true, capColor: PAL.coal });
  return h;
}

/** Wall lamp (bracket + lantern) in a facade frame. */
export function wallLamp(b: PartBuilder, x: number, y: number, lit: boolean): void {
  slab(b, [0.06, 0.06, 0.35], [x, y + 0.35, -0.17], PAL.ironDark, NO_BACK);
  slab(b, [0.24, 0.34, 0.24], [x, y + 0.15, -0.36], lit ? PAL.lampGlow : shade(PAL.lampGlow, -0.25));
  b.prism(0.2, 0.14, 4, [x, y + 0.39, -0.36], PAL.ironDark, { radiusTop: 0.02, phase: Math.PI / 4 });
}

/** A blocky standing figure (statues, the 1.8 m scale figure). Faces -Z. */
export function figure(b: PartBuilder, x: number, y: number, z: number, scale: number, color: number, opts: { hat?: boolean; point?: boolean; coat?: number } = {}): void {
  const s = scale;
  const coat = opts.coat ?? color;
  slab(b, [0.17 * s, 0.82 * s, 0.2 * s], [x - 0.1 * s, y + 0.41 * s, z], shade(color, -0.1));
  slab(b, [0.17 * s, 0.82 * s, 0.2 * s], [x + 0.1 * s, y + 0.41 * s, z], shade(color, -0.1));
  slab(b, [0.44 * s, 0.6 * s, 0.26 * s], [x, y + 1.12 * s, z], coat);
  slab(b, [0.26 * s, 0.26 * s, 0.26 * s], [x, y + 1.56 * s, z], color);
  slab(b, [0.13 * s, 0.56 * s, 0.15 * s], [x - 0.29 * s, y + 1.14 * s, z], coat);
  if (opts.point) slab(b, [0.13 * s, 0.15 * s, 0.6 * s], [x + 0.29 * s, y + 1.36 * s, z - 0.25 * s], coat);
  else slab(b, [0.13 * s, 0.56 * s, 0.15 * s], [x + 0.29 * s, y + 1.14 * s, z], coat);
  if (opts.hat) {
    slab(b, [0.38 * s, 0.03 * s, 0.38 * s], [x, y + 1.7 * s, z], shade(color, -0.25));
    slab(b, [0.24 * s, 0.26 * s, 0.24 * s], [x, y + 1.84 * s, z], shade(color, -0.25));
  }
}

/** Panelled door leaf built relative to its hinge (pivot). `dir` +1 extends toward +X. */
export function doorLeaf(w: number, h: number, color: number, dir: 1 | -1, glass: number | null = PAL.glassDark): PartBuilder {
  const p = new PartBuilder();
  const cx = (dir * w) / 2;
  slab(p, [w - 0.02, h, 0.07], [cx, h / 2, 0], color);
  const pc = shade(color, -0.2);
  const iw = w - 0.24;
  if (glass !== null) {
    rect(p, cx - iw / 2, h * 0.5, cx + iw / 2, h - 0.15, -0.04, glass);
    rectBack(p, cx - iw / 2, h * 0.5, cx + iw / 2, h - 0.15, 0.04, glass);
  } else {
    rect(p, cx - iw / 2, h * 0.55, cx + iw / 2, h - 0.15, -0.04, pc);
  }
  rect(p, cx - iw / 2, 0.15, cx + iw / 2, h * 0.42, -0.04, pc);
  slab(p, [0.06, 0.06, 0.1], [dir * (w - 0.12), h * 0.47, 0], PAL.brass);
  return p;
}

/** Hipped / pyramid roof: 4-sided cone aligned to the axes. */
export function pyramid(b: PartBuilder, cx: number, y0: number, cz: number, sx: number, sz: number, h: number, color: number): void {
  const x0 = cx - sx / 2, x1 = cx + sx / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
  const apex: Vec3 = [cx, y0 + h, cz];
  otri(b, [x0, y0, z0], [x1, y0, z0], apex, color, [0, h, -sz / 2]);
  otri(b, [x1, y0, z0], [x1, y0, z1], apex, color, [sx / 2, h, 0]);
  otri(b, [x1, y0, z1], [x0, y0, z1], apex, color, [0, h, sz / 2]);
  otri(b, [x0, y0, z1], [x0, y0, z0], apex, color, [-sx / 2, h, 0]);
}

/** Hipped roof over a rectangle with a ridge along the longer axis. */
export function hipRoof(b: PartBuilder, cx: number, y0: number, cz: number, sx: number, sz: number, h: number, color: number): void {
  const x0 = cx - sx / 2, x1 = cx + sx / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
  if (sx >= sz) {
    const r0: Vec3 = [x0 + sz / 2, y0 + h, cz], r1: Vec3 = [x1 - sz / 2, y0 + h, cz];
    oquad(b, [x0, y0, z0], [x1, y0, z0], r1, r0, color, [0, 1, -1]);
    oquad(b, [x1, y0, z1], [x0, y0, z1], r0, r1, color, [0, 1, 1]);
    otri(b, [x0, y0, z0], [x0, y0, z1], r0, color, [-1, 1, 0]);
    otri(b, [x1, y0, z1], [x1, y0, z0], r1, color, [1, 1, 0]);
  } else {
    const r0: Vec3 = [cx, y0 + h, z0 + sx / 2], r1: Vec3 = [cx, y0 + h, z1 - sx / 2];
    oquad(b, [x0, y0, z0], [x0, y0, z1], r1, r0, color, [-1, 1, 0]);
    oquad(b, [x1, y0, z1], [x1, y0, z0], r0, r1, color, [1, 1, 0]);
    otri(b, [x0, y0, z0], [x1, y0, z0], r0, color, [0, 1, -1]);
    otri(b, [x1, y0, z1], [x0, y0, z1], r1, color, [0, 1, 1]);
  }
}

/** Clock face facing -Z at (cx, cy, z): rim, dial, 4 hour marks. 36 triangles. */
export function clockFace(b: PartBuilder, cx: number, cy: number, z: number, r: number, rim = PAL.gold): void {
  disc(b, cx, cy, z, r, 12, rim);
  disc(b, cx, cy, z - 0.01, r * 0.86, 12, PAL.paintWhite);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const mx = cx + Math.cos(a) * r * 0.72;
    const my = cy + Math.sin(a) * r * 0.72;
    rect(b, mx - r * 0.06, my - r * 0.06, mx + r * 0.06, my + r * 0.06, z - 0.02, PAL.ink);
  }
}

/** One clock hand (pointing up at rotation 0) built about its pivot, facing -Z. Rotate the part about Z. */
export function clockHand(len: number, width: number): PartBuilder {
  const p = new PartBuilder();
  slab(p, [width, len, 0.03], [0, len / 2 - width, -0.015], PAL.ink);
  return p;
}

/** Fills the corners between a semicircular arch (centre cx, cy, radius r) and a flat top at y = top. Faces dir z (-1 front, +1 back). */
export function spandrel(b: PartBuilder, cx: number, cy: number, r: number, top: number, segs: number, z: number, color: number, dir: -1 | 1 = -1): void {
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI;
    const a1 = ((i + 1) / segs) * Math.PI;
    const p0: Vec3 = [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, z];
    const p1: Vec3 = [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, z];
    oquad(b, p0, p1, [p1[0], top, z], [p0[0], top, z], color, [0, 0, dir]);
  }
}
