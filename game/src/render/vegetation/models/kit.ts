/**
 * Small helpers shared by the vegetation model files (on top of @kit/core's PartBuilder).
 */
import * as THREE from 'three';
import type { PartBuilder } from '@kit/core/builder';
import type { Rng } from '@kit/core/random';

type V3 = [number, number, number];
const _c = new THREE.Color();

/** Scale a colour's value (HSV-ish, done in sRGB): k = 1.12 is +12%. */
export function shade(hex: string, k: number): string {
  _c.set(hex);
  const r = Math.min(1, _c.r ** (1 / 2.2) * k), g = Math.min(1, _c.g ** (1 / 2.2) * k), b = Math.min(1, _c.b ** (1 / 2.2) * k);
  return '#' + [r, g, b].map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}

/** Mix two sRGB hex colours. */
export function mix(a: string, b: string, t: number): string {
  const ca = new THREE.Color(a), cb = new THREE.Color(b);
  const f = (x: number, y: number) => Math.round(((x ** (1 / 2.2)) * (1 - t) + (y ** (1 / 2.2)) * t) * 255);
  return '#' + [f(ca.r, cb.r), f(ca.g, cb.g), f(ca.b, cb.b)].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
}

/** A random value shift of +-amt (0.08 = +-8%) for per-variant colour variety. */
export function vary(hex: string, rng: Rng, amt = 0.06): string { return shade(hex, 1 + (rng.next() - 0.5) * 2 * amt); }

/** Foliage block: top face +12% value, bottom -15% (art.md section 4). */
export function leafBox(b: PartBuilder, size: V3, center: V3, hex: string, rot?: V3): void {
  const top = shade(hex, 1.12), bottom = shade(hex, 0.85);
  b.box(size, center, hex, { rot, faceColors: [undefined, undefined, top, bottom, undefined, undefined] });
}

/** Upright tapered trunk from y0 to y0 + h. */
export function trunk(b: PartBuilder, r: number, h: number, hex: string, opts: { y0?: number; rTop?: number; sides?: number; x?: number; z?: number; rot?: V3 } = {}): void {
  const y0 = opts.y0 ?? 0;
  b.prism(r, h, opts.sides ?? 6, [opts.x ?? 0, y0 + h / 2, opts.z ?? 0], hex, { radiusTop: opts.rTop ?? r * 0.75, rot: opts.rot, capColor: shade(hex, 1.15) });
}

/** A straight branch (thin box) from point a to point b. */
export function limb(bld: PartBuilder, a: V3, b: V3, w: number, hex: string): void {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-4) return;
  const c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  // orient local +Y along (dx,dy,dz): yaw about Y then pitch about local X... using Euler XYZ is awkward,
  // so build via a matrix stack: rotate Z (tilt) then Y (heading).
  const yaw = Math.atan2(dx, dz);
  const pitch = Math.acos(Math.max(-1, Math.min(1, dy / len)));
  bld.push(c, [0, yaw, 0]);
  bld.box([w, len, w], [0, 0, 0], hex, { rot: [pitch, 0, 0] });
  bld.pop();
}

// ------------------------------------------------------------------------------- generators
// Each generator draws ALL its random numbers up front (in the same order for every LOD) and then
// emits geometry for the requested LOD, so near, mid and far share one silhouette.

export interface ConiferOpts {
  height: number;
  trunkR: number; trunkColor: string;
  color: string; colorAlt?: string;
  /** Number of tiers (near). */
  tiers: number;
  /** Crown radius at the bottom and top tier. */
  baseR: number; topR?: number;
  /** Fraction of the height where the crown starts. */
  crownBase: number;
  /** Prism sides (4 = boxy, 6 = rounder). */
  sides?: number;
  /** Horizontal jitter of tiers (fraction of radius) for wind-worn shapes. */
  jitter?: number;
  /** Tier height multiplier (>1 overlaps more). */
  overlap?: number;
  /** How much a tier tapers (top radius / bottom radius). */
  taper?: number;
  /** Snow caps on tiers. */
  snow?: string;
  /** Broken / dead top: the top fraction becomes a bare spike. */
  deadTop?: number;
  /** Bare branch stubs on the trunk below the crown. */
  stubs?: number;
  /** Root flare at the base (extra radius). */
  flare?: number;
}

export function conifer(b: PartBuilder, rng: Rng, lod: number, o: ConiferOpts): void {
  const H = o.height, sides = o.sides ?? 6, topR = o.topR ?? o.baseR * 0.15;
  const yb = H * o.crownBase;
  const crownTop = H * (1 - (o.deadTop ?? 0));
  const n = o.tiers;
  const tiers: { y: number; r: number; h: number; jx: number; jz: number; rot: number; alt: boolean }[] = [];
  const step = (crownTop - yb) / n;
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) : 0;
    const r = (o.baseR + (topR - o.baseR) * Math.pow(t, 0.9)) * (0.88 + rng.next() * 0.24);
    const jx = (rng.next() - 0.5) * 2 * (o.jitter ?? 0.06) * r, jz = (rng.next() - 0.5) * 2 * (o.jitter ?? 0.06) * r;
    tiers.push({ y: yb + step * i, r, h: step * (o.overlap ?? 1.45), jx, jz, rot: rng.next() * Math.PI, alt: rng.next() < 0.5 });
  }
  const stubs: { y: number; a: number; l: number }[] = [];
  for (let i = 0; i < (o.stubs ?? 0); i++) stubs.push({ y: yb * (0.35 + rng.next() * 0.6), a: rng.next() * Math.PI * 2, l: o.trunkR * (1.5 + rng.next() * 2) });
  const tc = o.trunkColor;
  // trunk
  if (lod === 0) {
    trunk(b, o.trunkR, crownTop * 0.92, tc, { sides: 6, rTop: o.trunkR * 0.35 });
    if (o.flare) trunk(b, o.trunkR + o.flare, Math.max(0.6, o.trunkR * 1.4), shade(tc, 0.92), { sides: 6, rTop: o.trunkR * 1.02 });
    for (const s of stubs) limb(b, [Math.cos(s.a) * o.trunkR * 0.8, s.y, Math.sin(s.a) * o.trunkR * 0.8], [Math.cos(s.a) * (o.trunkR + s.l), s.y - s.l * 0.3, Math.sin(s.a) * (o.trunkR + s.l)], Math.max(0.08, o.trunkR * 0.18), shade(tc, 0.85));
    if (o.deadTop) trunk(b, o.trunkR * 0.3, H - crownTop * 0.92, shade(tc, 1.1), { y0: crownTop * 0.92, rTop: 0.02, sides: 4 });
  } else if (lod === 1) {
    trunk(b, o.trunkR, crownTop * 0.9, tc, { sides: 4, rTop: o.trunkR * 0.4 });
  } else if (yb > H * 0.2) {
    b.box([o.trunkR * 1.6, yb + step, o.trunkR * 1.6], [0, (yb + step) / 2, 0], tc);
  }
  // crown
  const col = (t: (typeof tiers)[number]) => (t.alt && o.colorAlt ? o.colorAlt : o.color);
  if (lod === 0) {
    for (const t of tiers) {
      b.prism(t.r, t.h, sides, [t.jx, t.y + t.h / 2, t.jz], col(t), { radiusTop: t.r * (o.taper ?? 0.3), capColor: shade(col(t), 1.12), phase: t.rot });
      if (o.snow) b.prism(t.r * 0.72, t.h * 0.22, sides, [t.jx, t.y + t.h * 0.62, t.jz], o.snow, { radiusTop: t.r * 0.3, phase: t.rot });
    }
    b.prism(topR * 1.6 + o.trunkR * 0.5, step * 1.4, sides, [0, crownTop - step * 0.2, 0], shade(o.color, 1.05), { radiusTop: 0, phase: 0.3 });
  } else if (lod === 1) {
    // every other tier, 4-5 sides
    for (let i = 0; i < tiers.length; i += 2) {
      const t = tiers[i], t2 = tiers[Math.min(i + 1, tiers.length - 1)];
      const h = (t2.y + t2.h) - t.y;
      b.prism(t.r, h, 5, [t.jx, t.y + h / 2, t.jz], col(t), { radiusTop: t2.r * (o.taper ?? 0.3), capColor: shade(col(t), 1.12), phase: t.rot });
      if (o.snow) b.prism(t.r * 0.75, h * 0.15, 5, [t.jx, t.y + h * 0.55, t.jz], o.snow, { radiusTop: t.r * 0.25, phase: t.rot });
    }
    b.prism(topR * 1.6 + o.trunkR * 0.5, step * 1.4, 4, [0, crownTop - step * 0.2, 0], o.color, { radiusTop: 0 });
  } else {
    const t0 = tiers[0];
    const mid = tiers[Math.floor(tiers.length / 2)];
    b.prism(t0.r, (mid.y - t0.y) + mid.h, 4, [0, t0.y + ((mid.y - t0.y) + mid.h) / 2, 0], o.color, { radiusTop: mid.r * 0.8, phase: Math.PI / 4 });
    b.prism(mid.r, crownTop - mid.y, 4, [0, mid.y + (crownTop - mid.y) / 2, 0], o.snow ? mix(o.color, o.snow, 0.35) : shade(o.color, 1.05), { radiusTop: 0, phase: Math.PI / 4 });
  }
}

export interface BroadleafOpts {
  height: number;
  /** Fraction of the height where the trunk ends and the crown begins. */
  trunkH: number;
  trunkR: number; trunkColor: string;
  color: string; colorAlt?: string;
  /** Crown half-extents. */
  crownR: number; crownH: number;
  /** Leaf clusters (near). */
  clusters: number;
  /** Cluster size as a fraction of crownR. */
  clusterSize?: number;
  /** Limbs from the trunk top toward clusters. */
  limbs?: number;
  /** 0 round .. 1 flat-topped (oaks). */
  flat?: number;
  /** Lean of the trunk (m at the crown, along +X). */
  lean?: number;
  /** Small accent boxes on the crown (fruit, blossoms, berries). */
  accents?: { color: string; count: number; size: number }[];
  /** Hanging strands (moss) under the crown. */
  strands?: { color: string; count: number; length: number };
  /** Ragged: cluster sizes vary more and some are pulled out. */
  ragged?: number;
  /** Trunk forks into two leaders at this fraction of trunk height. */
  fork?: number;
  /** Root flare radius. */
  flare?: number;
}

export function broadleaf(b: PartBuilder, rng: Rng, lod: number, o: BroadleafOpts): void {
  const H = o.height, th = H * o.trunkH;
  const lean = o.lean ?? 0;
  const cy = th + o.crownH * 0.55;
  const clusters: { x: number; y: number; z: number; s: number; sy: number; rot: number; alt: boolean }[] = [];
  const rag = o.ragged ?? 0.2;
  for (let i = 0; i < o.clusters; i++) {
    const a = (i / o.clusters) * Math.PI * 2 + rng.next() * 0.9;
    const rr = (i === 0 ? 0 : 0.45 + rng.next() * 0.5) * o.crownR * (1 + rag * (rng.next() - 0.3));
    let y = cy + (rng.next() - 0.45) * o.crownH * 0.9;
    if (o.flat) y = y * (1 - o.flat) + (cy + o.crownH * 0.1) * o.flat;
    const s = o.crownR * (o.clusterSize ?? 0.75) * (0.75 + rng.next() * 0.5 * (1 + rag));
    clusters.push({ x: Math.cos(a) * rr + lean * 0.9, y, z: Math.sin(a) * rr, s, sy: s * (0.62 + rng.next() * 0.3) * (o.flat ? 1 - o.flat * 0.35 : 1), rot: rng.next() * Math.PI / 2, alt: rng.next() < 0.4 });
  }
  const accents: { c: string; x: number; y: number; z: number; s: number }[] = [];
  for (const ac of o.accents ?? []) {
    for (let i = 0; i < ac.count; i++) {
      const cl = clusters[Math.floor(rng.next() * clusters.length)];
      const a = rng.next() * Math.PI * 2, up = rng.next();
      accents.push({ c: ac.color, x: cl.x + Math.cos(a) * cl.s * 0.5, y: cl.y + (up - 0.35) * cl.sy, z: cl.z + Math.sin(a) * cl.s * 0.5, s: ac.size });
    }
  }
  const strands: { x: number; y: number; z: number; l: number }[] = [];
  if (o.strands) for (let i = 0; i < o.strands.count; i++) {
    const cl = clusters[Math.floor(rng.next() * clusters.length)];
    const a = rng.next() * Math.PI * 2;
    strands.push({ x: cl.x + Math.cos(a) * cl.s * 0.45, y: cl.y - cl.sy * 0.45, z: cl.z + Math.sin(a) * cl.s * 0.45, l: o.strands.length * (0.6 + rng.next() * 0.7) });
  }
  const tc = o.trunkColor;
  const col = (c: (typeof clusters)[number]) => (c.alt && o.colorAlt ? o.colorAlt : o.color);
  if (lod === 0) {
    // trunk (leaning) and limbs
    const forkY = o.fork ? th * o.fork : th;
    b.push([0, 0, 0], [0, 0, -Math.atan2(lean, th) * 0.6]);
    trunk(b, o.trunkR, forkY + o.trunkR, tc, { sides: 6, rTop: o.trunkR * 0.78 });
    if (o.flare) trunk(b, o.trunkR + o.flare, Math.max(0.5, o.trunkR * 1.2), shade(tc, 0.9), { sides: 6, rTop: o.trunkR });
    b.pop();
    const top: [number, number, number] = [lean * (forkY / th) * 0.6, forkY, 0];
    const nl = o.limbs ?? 3;
    for (let i = 0; i < Math.min(nl, clusters.length); i++) {
      const c = clusters[(i * 2 + 1) % clusters.length];
      limb(b, top, [c.x * 0.8, c.y - c.sy * 0.3, c.z * 0.8], o.trunkR * (o.fork ? 1.2 : 0.75), shade(tc, 0.95));
    }
    for (const c of clusters) leafBox(b, [c.s, c.sy, c.s * 0.92], [c.x, c.y, c.z], col(c), [0, c.rot, 0]);
    for (const a of accents) b.box([a.s, a.s, a.s], [a.x, a.y, a.z], a.c);
    if (o.strands) for (const s of strands) b.box([0.12, s.l, 0.12], [s.x, s.y - s.l / 2, s.z], o.strands.color);
  } else if (lod === 1) {
    trunk(b, o.trunkR, th + o.trunkR, tc, { sides: 4, rTop: o.trunkR * 0.75 });
    // the 3-4 biggest clusters, enlarged to cover the crown
    const big = [...clusters].sort((a, c) => c.s - a.s).slice(0, Math.min(4, clusters.length));
    for (const c of big) leafBox(b, [c.s * 1.2, c.sy * 1.15, c.s * 1.12], [c.x, c.y, c.z], col(c), [0, c.rot, 0]);
    if (o.accents && accents.length) for (const a of accents.slice(0, 3)) b.box([a.s * 1.6, a.s * 1.6, a.s * 1.6], [a.x, a.y, a.z], a.c);
    if (o.strands) for (const s of strands.slice(0, 3)) b.box([0.25, s.l, 0.25], [s.x, s.y - s.l / 2, s.z], o.strands.color);
  } else {
    if (th > 1.5) b.box([o.trunkR * 1.8, th + 0.4, o.trunkR * 1.8], [0, (th + 0.4) / 2, 0], tc);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const c of clusters) {
      minX = Math.min(minX, c.x - c.s / 2); maxX = Math.max(maxX, c.x + c.s / 2);
      minY = Math.min(minY, c.y - c.sy / 2); maxY = Math.max(maxY, c.y + c.sy / 2);
      minZ = Math.min(minZ, c.z - c.s / 2); maxZ = Math.max(maxZ, c.z + c.s / 2);
    }
    const w = (maxX - minX) * 0.85, d = (maxZ - minZ) * 0.85, h = maxY - minY;
    leafBox(b, [w, h * 0.62, d], [(minX + maxX) / 2, minY + h * 0.31, (minZ + maxZ) / 2], o.color, [0, 0.3, 0]);
    leafBox(b, [w * 0.68, h * 0.45, d * 0.68], [(minX + maxX) / 2, minY + h * 0.75, (minZ + maxZ) / 2], shade(o.color, 1.05), [0, 1.1, 0]);
  }
}

/** A low bush: a few overlapping leaf boxes on the ground. */
export function bush(b: PartBuilder, rng: Rng, lod: number, o: { height: number; radius: number; color: string; colorAlt?: string; blobs: number; accents?: { color: string; count: number; size: number }; stem?: string }): void {
  const blobs: { x: number; y: number; z: number; s: number; sy: number; rot: number; alt: boolean }[] = [];
  for (let i = 0; i < o.blobs; i++) {
    const a = rng.next() * Math.PI * 2, r = i === 0 ? 0 : o.radius * (0.3 + rng.next() * 0.45);
    const s = o.radius * (0.9 + rng.next() * 0.5) * (i === 0 ? 1.1 : 0.8);
    const sy = o.height * (0.55 + rng.next() * 0.35) * (i === 0 ? 1.15 : 0.85);
    blobs.push({ x: Math.cos(a) * r, y: sy / 2, z: Math.sin(a) * r, s, sy, rot: rng.next() * Math.PI, alt: rng.next() < 0.45 });
  }
  const acc: [number, number, number][] = [];
  if (o.accents) for (let i = 0; i < o.accents.count; i++) {
    const bl = blobs[Math.floor(rng.next() * blobs.length)];
    const a = rng.next() * Math.PI * 2;
    acc.push([bl.x + Math.cos(a) * bl.s * 0.5, bl.sy * (0.45 + rng.next() * 0.55), bl.z + Math.sin(a) * bl.s * 0.5]);
  }
  const list = lod === 0 ? blobs : lod === 1 ? blobs.slice(0, Math.min(2, blobs.length)) : blobs.slice(0, 1);
  if (o.stem && lod === 0) b.box([o.radius * 0.15, o.height * 0.3, o.radius * 0.15], [0, o.height * 0.15, 0], o.stem);
  for (const bl of list) {
    const k = lod === 0 ? 1 : lod === 1 ? 1.12 : 1.25;
    leafBox(b, [bl.s * k, bl.sy * (lod ? 1.05 : 1), bl.s * k * 0.92], [bl.x * (lod ? 0.6 : 1), bl.sy * (lod ? 1.05 : 1) / 2, bl.z * (lod ? 0.6 : 1)], bl.alt && o.colorAlt ? o.colorAlt : o.color, [0, bl.rot, 0]);
  }
  if (o.accents && lod < 2) for (const p of acc.slice(0, lod === 0 ? acc.length : Math.ceil(acc.length / 3))) {
    const s = o.accents.size * (lod ? 1.5 : 1);
    b.box([s, s, s], p, o.accents.color);
  }
}
