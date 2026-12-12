import type { ColorInput, ModelBuilder, PartBuilder, Vec3 } from '../../core';

/**
 * Low-level geometry helpers for the town building system.
 * Everything here writes into a PartBuilder in the CURRENT transform (see Frame.begin).
 */

export interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

const r4 = (v: number): number => Math.round(v * 10000) / 10000;

/**
 * Box that emits only some faces. `faces` letters: X (+x), x (-x), Y (+y), y (-y), Z (+z), z (-z).
 * Hidden faces (undersides on the ground, ends buried in a wall) cost nothing this way.
 */
export function boxF(pb: PartBuilder, size: Vec3, center: Vec3, color: ColorInput, faces = 'XxYZz', fc?: Partial<Record<string, ColorInput>>): void {
  const [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
  const [cx, cy, cz] = center;
  const v = (x: number, y: number, z: number): Vec3 => [cx + x * hx, cy + y * hy, cz + z * hz];
  const c = (k: string): ColorInput => fc?.[k] ?? color;
  if (faces.includes('X')) pb.quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), c('X'));
  if (faces.includes('x')) pb.quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), c('x'));
  if (faces.includes('Y')) pb.quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), c('Y'));
  if (faces.includes('y')) pb.quad(v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), c('y'));
  if (faces.includes('Z')) pb.quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), c('Z'));
  if (faces.includes('z')) pb.quad(v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), c('z'));
}

/** Flat rectangle facing -Z (the local "outside"), at depth z. Two triangles. */
export function decal(pb: PartBuilder, x0: number, x1: number, y0: number, y1: number, z: number, color: ColorInput): void {
  const xl = Math.min(x0, x1), xr = Math.max(x0, x1), yb = Math.min(y0, y1), yt = Math.max(y0, y1);
  if (xr - xl < 1e-4 || yt - yb < 1e-4) return;
  pb.quad([xr, yb, z], [xl, yb, z], [xl, yt, z], [xr, yt, z], color);
}

/** Flat rectangle facing +Z. */
export function decalBack(pb: PartBuilder, x0: number, x1: number, y0: number, y1: number, z: number, color: ColorInput): void {
  const xl = Math.min(x0, x1), xr = Math.max(x0, x1), yb = Math.min(y0, y1), yt = Math.max(y0, y1);
  if (xr - xl < 1e-4 || yt - yb < 1e-4) return;
  pb.quad([xl, yb, z], [xr, yb, z], [xr, yt, z], [xl, yt, z], color);
}

/** Flat rectangle facing +Y at height y. */
export function decalUp(pb: PartBuilder, x0: number, x1: number, z0: number, z1: number, y: number, color: ColorInput): void {
  const xl = Math.min(x0, x1), xr = Math.max(x0, x1), zn = Math.min(z0, z1), zf = Math.max(z0, z1);
  pb.quad([xl, y, zf], [xr, y, zf], [xr, y, zn], [xl, y, zn], color);
}

/** Flat triangle facing -Z. Points given in any order in the XY plane. */
export function decalTri(pb: PartBuilder, a: [number, number], b: [number, number], c: [number, number], z: number, color: ColorInput): void {
  // Orientation: facing -Z means clockwise in standard XY when seen from +Z.
  const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (cross > 0) pb.tri([a[0], a[1], z], [c[0], c[1], z], [b[0], b[1], z], color);
  else pb.tri([a[0], a[1], z], [b[0], b[1], z], [c[0], c[1], z], color);
}

/**
 * A placement frame: local space rotated by `theta` about Y and moved to `o`.
 * Facades are authored in a frame whose local -Z is the wall's outside.
 * theta must be a multiple of PI/2 for collider transforms to stay axis-aligned.
 */
export class Frame {
  readonly c: number;
  readonly s: number;
  constructor(readonly o: Vec3, readonly theta: number) {
    this.c = Math.round(Math.cos(theta) * 1e9) / 1e9;
    this.s = Math.round(Math.sin(theta) * 1e9) / 1e9;
  }

  pt(p: Vec3): Vec3 {
    return [r4(this.o[0] + p[0] * this.c + p[2] * this.s), r4(this.o[1] + p[1]), r4(this.o[2] - p[0] * this.s + p[2] * this.c)];
  }

  size(s: Vec3): Vec3 {
    return Math.abs(this.s) > 0.5 ? [r4(s[2]), r4(s[1]), r4(s[0])] : [r4(s[0]), r4(s[1]), r4(s[2])];
  }

  begin(pb: PartBuilder): void {
    pb.push(this.o, [0, this.theta, 0]);
  }

  end(pb: PartBuilder): void {
    pb.pop();
  }

  collider(m: ModelBuilder, center: Vec3, size: Vec3, tag: string, material?: string): void {
    if (size[0] < 1e-3 || size[1] < 1e-3 || size[2] < 1e-3) return;
    m.collider(this.pt(center), this.size(size), tag, undefined, material);
  }

  /** A child frame offset in this frame's local space, with extra yaw. */
  sub(offset: Vec3, extraTheta = 0): Frame {
    return new Frame(this.pt(offset), this.theta + extraTheta);
  }
}

export const WORLD = new Frame([0, 0, 0], 0);

/**
 * Split a wall rectangle [-L/2, L/2] x [y0, y1] into solid boxes around rectangular holes.
 * Columns are cut at every hole edge, then merged where neighbours have identical solid spans.
 */
export function solidRects(L: number, y0: number, y1: number, holes: Rect[]): Rect[] {
  const xa = -L / 2, xb = L / 2;
  const hs = holes
    .map((h) => ({ x0: Math.max(xa, h.x0), x1: Math.min(xb, h.x1), y0: Math.max(y0, h.y0), y1: Math.min(y1, h.y1) }))
    .filter((h) => h.x1 - h.x0 > 1e-4 && h.y1 - h.y0 > 1e-4);
  const xs = [...new Set([xa, xb, ...hs.flatMap((h) => [h.x0, h.x1])].map(r4))].sort((a, b) => a - b);
  const cols: { x0: number; x1: number; spans: [number, number][] }[] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const c0 = xs[i]!, c1 = xs[i + 1]!;
    if (c1 - c0 < 1e-4) continue;
    const cover = hs.filter((h) => h.x0 <= c0 + 1e-4 && h.x1 >= c1 - 1e-4).sort((a, b) => a.y0 - b.y0);
    const spans: [number, number][] = [];
    let y = y0;
    for (const h of cover) {
      if (h.y0 > y + 1e-4) spans.push([y, h.y0]);
      y = Math.max(y, h.y1);
    }
    if (y1 > y + 1e-4) spans.push([y, y1]);
    const prev = cols[cols.length - 1];
    if (prev && prev.x1 === c0 && JSON.stringify(prev.spans) === JSON.stringify(spans)) prev.x1 = c1;
    else cols.push({ x0: c0, x1: c1, spans });
  }
  const out: Rect[] = [];
  for (const c of cols) for (const [s0, s1] of c.spans) out.push({ x0: c.x0, x1: c.x1, y0: s0, y1: s1 });
  return out;
}

/** 1D: the parts of [a, b] not covered by any of `blocks`. */
export function freeSegments(a: number, b: number, blocks: [number, number][]): [number, number][] {
  const bs = blocks.filter(([p, q]) => q > a && p < b).sort((p, q) => p[0] - q[0]);
  const out: [number, number][] = [];
  let x = a;
  for (const [p, q] of bs) {
    if (p > x + 1e-3) out.push([x, p]);
    x = Math.max(x, q);
  }
  if (b > x + 1e-3) out.push([x, b]);
  return out;
}

/** Rectangle (in XZ) minus one hole, as up to four rectangles. Used for stairwells. */
export function rectMinusHole(
  r: { x0: number; x1: number; z0: number; z1: number },
  h: { x0: number; x1: number; z0: number; z1: number },
): { x0: number; x1: number; z0: number; z1: number }[] {
  const out = [];
  if (h.z0 > r.z0) out.push({ x0: r.x0, x1: r.x1, z0: r.z0, z1: h.z0 });
  if (h.z1 < r.z1) out.push({ x0: r.x0, x1: r.x1, z0: h.z1, z1: r.z1 });
  const za = Math.max(r.z0, h.z0), zb = Math.min(r.z1, h.z1);
  if (h.x0 > r.x0) out.push({ x0: r.x0, x1: h.x0, z0: za, z1: zb });
  if (h.x1 < r.x1) out.push({ x0: h.x1, x1: r.x1, z0: za, z1: zb });
  return out.filter((q) => q.x1 - q.x0 > 1e-3 && q.z1 - q.z0 > 1e-3);
}

/**
 * Solid hip roof: eave rectangle w x d at height y0, ridge height r above it, long axis along local Z.
 * If w > d the caller should rotate a frame so the long side lies on Z (hipRoof in roofs.ts does).
 */
export function hipSolid(pb: PartBuilder, w: number, d: number, y0: number, r: number, color: ColorInput, under?: ColorInput): void {
  const hw = w / 2, hd = d / 2;
  const rl = Math.max(0, hd - hw);
  const A: Vec3 = [-hw, y0, -hd], B: Vec3 = [hw, y0, -hd], C: Vec3 = [hw, y0, hd], D: Vec3 = [-hw, y0, hd];
  const R1: Vec3 = [0, y0 + r, -rl], R2: Vec3 = [0, y0 + r, rl];
  pb.tri(A, R1, B, color);
  pb.quad(B, R1, R2, C, color);
  pb.tri(C, R2, D, color);
  pb.quad(D, R2, R1, A, color);
  pb.quad(A, B, C, D, under ?? color);
}
