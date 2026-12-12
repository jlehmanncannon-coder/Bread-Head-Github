import * as THREE from 'three';
import { ModelBuilder, PAL, PartBuilder, Rng, hashString, shade } from '../../core';
import { vText } from './text';
import type { ColorInput, KitModel, Vec3 } from '../../core';

/**
 * Shared geometry and rigging helpers for the vehicles area.
 * (Things core does not have yet: rods between two points, convex faces with automatic winding,
 * spoked wheels, lofted hulls, a standard wagon running gear with team hitching.)
 */

export type V2 = [number, number];

/** Extra colours in the same dusty-toy range. */
export const VPAL = {
  canvasDirty: 0xc9b994,
  canvasWhite: 0xe8dfc8,
  tarp: 0x7d7a5c,
  wheelRed: 0xa33a2a,
  wheelYellow: 0xd9a43a,
  wheelGreen: 0x4a6e45,
  coachRed: 0x8e2c25,
  coachGreen: 0x3f5f3a,
  coachBlue: 0x34506e,
  black: 0x2c2a2a,
  water: 0x5a8aa0,
  gilt: 0xe7c048,
  plumeBlack: 0x262428,
  balloonRed: 0xc2453a,
  balloonCream: 0xf0dfb4,
  balloonBlue: 0x3e6a9c,
  greyFigure: 0x9a9a9a,
  greyHorse: 0x8a8580,
} as const;

const UP = new THREE.Vector3(0, 1, 0);
const tq = new THREE.Quaternion();
const te = new THREE.Euler();
const tv = new THREE.Vector3();

/** A box stretched between two points: rods, poles, struts, spokes, oars. `t` is width (x-ish), `t2` depth. */
export function beam(pb: PartBuilder, a: Vec3, b: Vec3, t: number, color: ColorInput, t2 = t): PartBuilder {
  tv.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = tv.length();
  if (len < 1e-6) return pb;
  tv.divideScalar(len);
  tq.setFromUnitVectors(UP, tv);
  te.setFromQuaternion(tq, 'XYZ');
  return pb.box([t, len, t2], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], color, {
    rot: [te.x, te.y, te.z],
  });
}

/** Convex polygon as a triangle fan; winding is fixed up so the face points along `hint`. */
export function face(pb: PartBuilder, pts: Vec3[], hint: Vec3, color: ColorInput): PartBuilder {
  if (pts.length < 3) return pb;
  let nx = 0, ny = 0, nz = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!, b = pts[(i + 1) % pts.length]!;
    nx += (a[1] - b[1]) * (a[2] + b[2]);
    ny += (a[2] - b[2]) * (a[0] + b[0]);
    nz += (a[0] - b[0]) * (a[1] + b[1]);
  }
  const p = nx * hint[0] + ny * hint[1] + nz * hint[2] < 0 ? [...pts].reverse() : pts;
  for (let i = 1; i < p.length - 1; i++) pb.tri(p[0]!, p[i]!, p[i + 1]!, color);
  return pb;
}

/** Same face drawn on both sides (canvas, sails, flags). */
export function face2(pb: PartBuilder, pts: Vec3[], hint: Vec3, color: ColorInput, back?: ColorInput): PartBuilder {
  face(pb, pts, hint, color);
  return face(pb, pts, [-hint[0], -hint[1], -hint[2]], back ?? shade(color as number, -0.12));
}

/** Convex 2D profile in the (z, y) plane extruded along X from x0 to x1. */
export function extrudeX(pb: PartBuilder, prof: V2[], x0: number, x1: number, color: ColorInput, sideColor?: ColorInput): PartBuilder {
  const cz = prof.reduce((s, p) => s + p[0], 0) / prof.length;
  const cy = prof.reduce((s, p) => s + p[1], 0) / prof.length;
  for (let i = 0; i < prof.length; i++) {
    const a = prof[i]!, b = prof[(i + 1) % prof.length]!;
    const mz = (a[0] + b[0]) / 2 - cz, my = (a[1] + b[1]) / 2 - cy;
    face(pb, [[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]]], [0, my, mz], color);
  }
  const sc = sideColor ?? color;
  face(pb, prof.map((p) => [x1, p[1], p[0]] as Vec3), [1, 0, 0], sc);
  face(pb, prof.map((p) => [x0, p[1], p[0]] as Vec3), [-1, 0, 0], sc);
  return pb;
}

// ---------------------------------------------------------------- wheels

export interface WheelOpts {
  /** Radius to the flat of the tyre (the wheel stands on a flat, so the hub is exactly r above the ground). */
  r: number;
  w?: number;
  sides?: number;
  spokes?: number;
  rim?: ColorInput;
  tire?: ColorInput;
  spoke?: ColorInput;
  hub?: ColorInput;
  rimDepth?: number;
  spokeT?: number;
  hubLen?: number;
  hubR?: number;
  solid?: boolean;
}

/** Spoked (or solid) wheel centred on the origin, axle along X, a flat of the tyre straight down. */
export function wheelGeo(pb: PartBuilder, o: WheelOpts): PartBuilder {
  const n = o.sides ?? (o.r >= 0.58 ? 10 : 8);
  const w = o.w ?? Math.max(0.05, o.r * 0.13);
  const ro = o.r;
  const ri = o.r - (o.rimDepth ?? Math.max(0.035, o.r * 0.12));
  const rim = o.rim ?? PAL.woodWarm;
  const tire = o.tire ?? PAL.iron;
  const k = 1 / Math.cos(Math.PI / n);
  const P = (phi: number, R: number, x: number): Vec3 => [x, R * k * Math.sin(phi), R * k * Math.cos(phi)];
  const outer: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const pc = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const p0 = pc - Math.PI / n, p1 = pc + Math.PI / n;
    const rad: Vec3 = [0, Math.sin(pc), Math.cos(pc)];
    face(pb, [P(p0, ro, -w / 2), P(p0, ro, w / 2), P(p1, ro, w / 2), P(p1, ro, -w / 2)], rad, tire);
    outer.push(P(p0, ro, 0));
    if (!o.solid) {
      face(pb, [P(p0, ri, -w / 2), P(p0, ri, w / 2), P(p1, ri, w / 2), P(p1, ri, -w / 2)], [-rad[0], -rad[1], -rad[2]], shade(rim as number, -0.25));
      face(pb, [P(p0, ro, w / 2), P(p1, ro, w / 2), P(p1, ri, w / 2), P(p0, ri, w / 2)], [1, 0, 0], rim);
      face(pb, [P(p0, ro, -w / 2), P(p1, ro, -w / 2), P(p1, ri, -w / 2), P(p0, ri, -w / 2)], [-1, 0, 0], rim);
    }
  }
  if (o.solid) {
    face(pb, outer.map((p) => [w / 2, p[1], p[2]] as Vec3), [1, 0, 0], rim);
    face(pb, outer.map((p) => [-w / 2, p[1], p[2]] as Vec3), [-1, 0, 0], rim);
  } else {
    const count = o.spokes ?? 6;
    const bars = Math.max(1, Math.round(count / 2));
    const st = o.spokeT ?? Math.max(0.022, o.r * 0.06);
    for (let j = 0; j < bars; j++) {
      const th = (j * Math.PI) / bars + Math.PI / (2 * bars);
      pb.push([0, 0, 0], [th, 0, 0]);
      openBar(pb, st * 0.8, ri + 0.005, st, o.spoke ?? rim);
      pb.pop();
    }
  }
  const hl = o.hubLen ?? w * 2.2;
  const hr = o.hubR ?? Math.max(0.045, o.r * 0.15);
  pb.box([hl, hr * 2, hr * 2], [0, 0, 0], o.hub ?? shade(rim as number, -0.35), { rot: [Math.PI / 4, 0, 0] });
  return pb;
}

/** A bar along local Y of half-length `hl`, without end caps (they are always buried). 8 triangles. */
export function openBar(pb: PartBuilder, tx: number, hl: number, tz: number, color: ColorInput): void {
  const x = tx / 2, z = tz / 2;
  face(pb, [[x, -hl, -z], [x, hl, -z], [x, hl, z], [x, -hl, z]], [1, 0, 0], color);
  face(pb, [[-x, -hl, -z], [-x, hl, -z], [-x, hl, z], [-x, -hl, z]], [-1, 0, 0], color);
  face(pb, [[-x, -hl, z], [x, -hl, z], [x, hl, z], [-x, hl, z]], [0, 0, 1], color);
  face(pb, [[-x, -hl, -z], [x, -hl, -z], [x, hl, -z], [-x, hl, -z]], [0, 0, -1], color);
}

export function addWheel(m: ModelBuilder, name: string, pivot: Vec3, o: WheelOpts, parent?: THREE.Object3D): THREE.Object3D {
  const pb = new PartBuilder();
  wheelGeo(pb, o);
  return m.part(name, pb.build(name), pivot, parent ?? m.root);
}

// ---------------------------------------------------------------- running gear

export const HITCH_Y = 1.35; // shoulder height of a 1.6 m-at-the-withers horse
export const HITCH_X = 0.6; // pair horses' centre lines either side of the pole
export const PAIR_SPACING = 3.0; // a 2.4 m horse plus room for traces

export interface GearSpec {
  wheelbase: number;
  track: number;
  rF: number;
  rR: number;
  wheel?: Partial<WheelOpts>;
  wheelF?: Partial<WheelOpts>;
  wood: number;
  metal?: number;
  team: 0 | 1 | 2 | 4 | 6;
  draught: 'pole' | 'shafts' | 'none';
  /** Front axle to the pole tip (neck yoke), or to the shaft tips. */
  poleLen?: number;
  /** Centre of the wheelbase along Z (default 0). */
  zc?: number;
  /** Top of the bolsters, where a body sits. */
  top?: number;
  /** Width of the bolsters (default 0.8 x track). */
  bolsterW?: number;
  reach?: boolean;
}

export interface Gear {
  zF: number;
  zR: number;
  top: number;
  axle: THREE.Object3D;
  hitches: string[];
  poleLen: number;
  draughtPart?: THREE.Object3D;
}

/**
 * Standard four-wheel running gear: rear wheels on the static body, a steering front axle
 * (`axle_front`, rotate about Y) that carries the front wheels and the pole or shafts.
 * Hitch anchors are placed where each animal's shoulders go, on the model root.
 */
export function runningGear(m: ModelBuilder, body: PartBuilder, g: GearSpec): Gear {
  const zc = g.zc ?? 0;
  const zF = zc - g.wheelbase / 2;
  const zR = zc + g.wheelbase / 2;
  const x = g.track / 2;
  const metal = g.metal ?? PAL.iron;
  const top = g.top ?? Math.max(g.rF, g.rR) + 0.14;
  const bw = g.bolsterW ?? g.track * 0.8;
  const wR: WheelOpts = { r: g.rR, ...g.wheel };
  const wF: WheelOpts = { r: g.rF, ...g.wheel, ...g.wheelF };
  addWheel(m, 'wheel_rl', [-x, g.rR, zR], wR);
  addWheel(m, 'wheel_rr', [x, g.rR, zR], wR);

  // rear axle, sandboard and bolster
  body.box([g.track - 0.02, 0.08, 0.08], [0, g.rR, zR], metal);
  if (top - g.rR > 0.03) body.box([bw, top - g.rR, 0.1], [0, (top + g.rR) / 2, zR], g.wood);
  if (g.reach !== false) beam(body, [0, g.rF + 0.03, zF + 0.25], [0, g.rR - 0.02, zR + 0.15], 0.07, shade(g.wood, -0.2));

  // steering front axle
  const ax = new PartBuilder();
  ax.box([g.track - 0.02, 0.08, 0.08], [0, 0, 0], metal);
  if (top - g.rF > 0.03) ax.box([bw, top - g.rF, 0.1], [0, (top - g.rF) / 2, 0], g.wood);
  const axle = m.part('axle_front', ax.build('axle_front'), [0, g.rF, zF]);
  addWheel(m, 'wheel_fl', [-x, 0, 0], wF, axle);
  addWheel(m, 'wheel_fr', [x, 0, 0], wF, axle);

  const hitches: string[] = [];
  let poleLen = 0;
  let draughtPart: THREE.Object3D | undefined;
  if (g.draught === 'pole') {
    poleLen = g.poleLen ?? 3.0;
    const pz = -0.42;
    const tipY = 1.0 - g.rF;
    const tip: Vec3 = [0, tipY, -(poleLen + pz)];
    const t = new PartBuilder();
    beam(t, [0, 0, 0], tip, 0.08, g.wood, 0.09);
    const f = 0.3 / Math.abs(tip[2]);
    t.box([1.15, 0.07, 0.08], [0, tipY * f + 0.02, -0.3], shade(g.wood, -0.1)); // doubletree
    for (const s of [-1, 1]) t.box([0.55, 0.05, 0.06], [s * 0.55, tipY * f + 0.02, -0.38], shade(g.wood, 0.1)); // singletrees
    t.box([1.15, 0.06, 0.06], [0, tipY + 0.02, tip[2] + 0.12], shade(g.wood, -0.1)); // neck yoke
    draughtPart = m.part('tongue', t.build('tongue'), [0, 0, pz], axle);
    const pairs = g.team / 2;
    for (let p = 0; p < pairs; p++) {
      const z = zF - poleLen + 0.3 - p * PAIR_SPACING;
      const sfx = p === 0 ? '' : `_${p + 1}`;
      m.anchor(`hitch_l${sfx}`, [-HITCH_X, HITCH_Y, z]);
      m.anchor(`hitch_r${sfx}`, [HITCH_X, HITCH_Y, z]);
      hitches.push(`hitch_l${sfx}`, `hitch_r${sfx}`);
    }
  } else if (g.draught === 'shafts') {
    poleLen = g.poleLen ?? 2.6;
    draughtPart = shafts(m, axle, g.wood, metal, [0, 0, -0.25], g.rF, poleLen - 0.25, 0.42);
    m.anchor('hitch_c', [0, HITCH_Y, zF - poleLen + 0.35]);
    hitches.push('hitch_c');
  }
  return { zF, zR, top, axle, hitches, poleLen, draughtPart };
}

/**
 * A pair of shafts for one animal as part `shafts`, pivoting at `pivot` (parent space, world height `pivotY`).
 * Tips end at hitch height, `len` ahead of the pivot.
 */
export function shafts(m: ModelBuilder, parent: THREE.Object3D, wood: number, metal: number, pivot: Vec3, pivotY: number, len: number, halfW: number): THREE.Object3D {
  const pb = new PartBuilder();
  const tipY = 1.08 - pivotY;
  for (const s of [-1, 1]) {
    beam(pb, [s * halfW, 0, 0], [s * 0.36, tipY, -len], 0.06, wood, 0.07);
    pb.box([0.05, 0.1, 0.05], [s * 0.37, tipY * 0.78 + 0.04, -len * 0.78], metal); // tug loop
  }
  pb.box([halfW * 2 + 0.06, 0.06, 0.07], [0, 0, 0], shade(wood, -0.15));
  pb.box([halfW * 2, 0.05, 0.05], [0, tipY * 0.12, -len * 0.12], shade(wood, -0.15));
  return m.part('shafts', pb.build('shafts'), pivot, parent);
}

/** Hitch anchors for a fixed pole (two-wheel vehicles, sleighs): pairs ahead of `zTip`. */
export function pairHitches(m: ModelBuilder, team: number, zTip: number): string[] {
  const out: string[] = [];
  for (let p = 0; p < team / 2; p++) {
    const z = zTip + 0.3 - p * PAIR_SPACING;
    const sfx = p === 0 ? '' : `_${p + 1}`;
    m.anchor(`hitch_l${sfx}`, [-HITCH_X, HITCH_Y, z]);
    m.anchor(`hitch_r${sfx}`, [HITCH_X, HITCH_Y, z]);
    out.push(`hitch_l${sfx}`, `hitch_r${sfx}`);
  }
  return out;
}

/** Brake lever as part `brake_lever` (pull back = rotation.x positive), anchor `brake` at the handle. */
export function brakeLever(m: ModelBuilder, pivot: Vec3, len: number, color: ColorInput = PAL.iron): THREE.Object3D {
  const pb = new PartBuilder();
  beam(pb, [0, 0, 0], [0, len, -0.12], 0.045, color);
  pb.box([0.07, 0.09, 0.07], [0, len, -0.12], PAL.leatherDark);
  const p = m.part('brake_lever', pb.build('brake_lever'), pivot);
  m.anchor('brake', [0, len, -0.12], [0, 0, 0], p);
  return p;
}

/** Brake beam with shoes in front of the rear wheels. */
export function brakeBeam(body: PartBuilder, track: number, rR: number, zR: number, wood: number): void {
  const z = zR - rR - 0.06;
  body.box([track + 0.04, 0.07, 0.07], [0, rR * 0.95, z], shade(wood, -0.2));
  for (const s of [-1, 1]) body.box([0.1, 0.22, 0.08], [s * track / 2, rR * 0.95, z + 0.02], PAL.leatherDark);
}

// ---------------------------------------------------------------- small furnishings

/** A spring seat or bench: cushion top at `y`, optional back. Returns the anchor height (hips). */
export function bench(pb: PartBuilder, c: Vec3, w: number, d: number, color: ColorInput, back = 0.32, cushion?: ColorInput): number {
  const [x, y, z] = c;
  pb.box([w, 0.08, d], [x, y - 0.04, z], cushion ?? color);
  if (back > 0) pb.box([w, back, 0.06], [x, y + back / 2, z + d / 2 - 0.03], color);
  return y;
}

export function lanternGeo(pb: PartBuilder, c: Vec3, lit = true): void {
  const [x, y, z] = c;
  pb.box([0.12, 0.16, 0.12], [x, y, z], lit ? PAL.glassLit : PAL.glass);
  pb.box([0.15, 0.05, 0.15], [x, y + 0.1, z], PAL.ironDark);
}

/** Half-polygon arch (canvas top) in the XY plane, extruded along Z, drawn inside and out. */
export function archShell(pb: PartBuilder, halfW: number, rise: number, z0: number, z1: number, y0: number, n: number, color: number, inner?: number): void {
  const pts: V2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i * Math.PI) / n;
    pts.push([Math.cos(a) * halfW, y0 + Math.sin(a) * rise]);
  }
  for (let i = 0; i < n; i++) {
    const a = pts[i]!, b = pts[i + 1]!;
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - y0;
    const q: Vec3[] = [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]];
    face(pb, q, [mx, my, 0], color);
    face(pb, q, [-mx, -my, 0], inner ?? shade(color, -0.22));
  }
}

/** Arch end (bonnet) as a flat half-polygon. */
export function archEnd(pb: PartBuilder, halfW: number, rise: number, z: number, y0: number, n: number, color: number, outward: number): void {
  const pts: Vec3[] = [];
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i * Math.PI) / n;
    pts.push([Math.cos(a) * halfW, y0 + Math.sin(a) * rise, z]);
  }
  face(pb, pts, [0, 0, outward], color);
  face(pb, pts, [0, 0, -outward], shade(color, -0.22));
}

/** Railing: posts and a top rail between a and b (horizontal). */
export function railing(pb: PartBuilder, a: Vec3, b: Vec3, h: number, color: ColorInput, posts?: number, t = 0.05): void {
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const n = posts ?? Math.max(2, Math.round(len / 1.2) + 1);
  beam(pb, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], t, color);
  beam(pb, [a[0], a[1] + h * 0.5, a[2]], [b[0], b[1] + h * 0.5, b[2]], t * 0.6, color);
  for (let i = 0; i < n; i++) {
    const f = n === 1 ? 0.5 : i / (n - 1);
    const p: Vec3 = [a[0] + (b[0] - a[0]) * f, a[1], a[2] + (b[2] - a[2]) * f];
    pb.box([t, h, t], [p[0], p[1] + h / 2, p[2]], color);
  }
}

// ---------------------------------------------------------------- hulls

export interface Station {
  z: number;
  /** Half beam at the sheer. 0 makes a point. */
  hb: number;
  /** Sheer (deck edge) height. */
  deck: number;
  /** Bottom height at the centre line. */
  keel: number;
}

export interface HullOpts {
  /** 'flat' bottom with hard chines, 'round' soft V, 'vee' sharp. */
  shape?: 'flat' | 'round' | 'vee';
  open?: boolean;
  inner?: number;
  deckColor?: number;
  /** Colour of the lower hull below `bootY` (bottom paint). */
  bottom?: number;
  bootY?: number;
  capEnds?: boolean;
}

function profile(s: Station, shape: HullOpts['shape']): V2[] {
  const h = s.deck - s.keel;
  if (shape === 'flat') return [[-s.hb, s.deck], [-s.hb * 0.86, s.keel], [0, s.keel], [s.hb * 0.86, s.keel], [s.hb, s.deck]];
  if (shape === 'vee') return [[-s.hb, s.deck], [-s.hb * 0.8, s.keel + h * 0.45], [0, s.keel], [s.hb * 0.8, s.keel + h * 0.45], [s.hb, s.deck]];
  return [[-s.hb, s.deck], [-s.hb * 0.82, s.keel + h * 0.22], [0, s.keel], [s.hb * 0.82, s.keel + h * 0.22], [s.hb, s.deck]];
}

/** Lofted hull through stations ordered bow (-Z) to stern (+Z). */
export function hull(pb: PartBuilder, st: Station[], color: number, o: HullOpts = {}): void {
  const profs = st.map((s) => profile(s, o.shape ?? 'round'));
  const zMid = (st[0]!.z + st[st.length - 1]!.z) / 2;
  const yMid = st.reduce((a, s) => a + (s.deck + s.keel) / 2, 0) / st.length;
  const inner = o.inner ?? shade(color, -0.3);
  for (let i = 0; i < st.length - 1; i++) {
    const A = profs[i]!, B = profs[i + 1]!;
    const za = st[i]!.z, zb = st[i + 1]!.z;
    for (let j = 0; j < A.length - 1; j++) {
      const q: Vec3[] = [[A[j]![0], A[j]![1], za], [A[j + 1]![0], A[j + 1]![1], za], [B[j + 1]![0], B[j + 1]![1], zb], [B[j]![0], B[j]![1], zb]];
      const cx = (q[0]![0] + q[1]![0] + q[2]![0] + q[3]![0]) / 4;
      const cy = (q[0]![1] + q[1]![1] + q[2]![1] + q[3]![1]) / 4;
      const cz = (za + zb) / 2;
      const hint: Vec3 = [cx, cy - yMid, (cz - zMid) * 0.15];
      const low = o.bottom !== undefined && cy < (o.bootY ?? 0);
      splitQuad(pb, q, hint, low ? o.bottom! : color);
      if (o.open) splitQuad(pb, q, [-hint[0], -hint[1], -hint[2]], inner);
    }
    if (o.deckColor !== undefined) {
      const q: Vec3[] = [[-st[i]!.hb, st[i]!.deck, za], [st[i]!.hb, st[i]!.deck, za], [st[i + 1]!.hb, st[i + 1]!.deck, zb], [-st[i + 1]!.hb, st[i + 1]!.deck, zb]];
      splitQuad(pb, q, [0, 1, 0], o.deckColor);
    }
  }
  if (o.capEnds !== false) {
    for (const [idx, dir] of [[0, -1], [st.length - 1, 1]] as const) {
      const s = st[idx]!;
      if (s.hb < 0.01) continue;
      const pts = profs[idx]!.map((p) => [p[0], p[1], s.z] as Vec3);
      face(pb, pts, [0, 0, dir], color);
      if (o.open) face(pb, pts, [0, 0, -dir], inner);
    }
  }
}

/** Quad that may be non-planar or degenerate: two triangles, each wound toward `hint`. */
function splitQuad(pb: PartBuilder, q: Vec3[], hint: Vec3, color: ColorInput): void {
  face(pb, [q[0]!, q[1]!, q[2]!], hint, color);
  face(pb, [q[0]!, q[2]!, q[3]!], hint, color);
}

/** Point along the hull sheer at fraction f between stations (for gunwale rails). */
export function sheerLine(pb: PartBuilder, st: Station[], color: ColorInput, t = 0.06, h = 0.06): void {
  for (let i = 0; i < st.length - 1; i++) {
    const a = st[i]!, b = st[i + 1]!;
    for (const s of [-1, 1]) beam(pb, [s * a.hb, a.deck + h / 2, a.z], [s * b.hb, b.deck + h / 2, b.z], t, color, h);
  }
}

// ---------------------------------------------------------------- finishing

export interface VehicleMeta {
  kind: string;
  team_size: number;
  hitch_anchors?: string[];
  pole_length_m?: number;
  wheel_radius_m?: number;
  cargo_capacity_kg: number;
  [k: string]: unknown;
}

const _box = new THREE.Box3();
const _size = new THREE.Vector3();

/** Finish a vehicle: adds length/width/height and seat count from the anchors. */
export function finishVehicle(m: ModelBuilder, meta: VehicleMeta): KitModel {
  m.root.updateWorldMatrix(true, true);
  _box.setFromObject(m.root);
  _box.getSize(_size);
  const seats = Object.keys(m.anchors).filter((k) => /^seat_/.test(k)).length;
  return m.finish({
    seats,
    hitch_anchors: [],
    pole_length_m: 0,
    length_m: round2(_size.z),
    width_m: round2(_size.x),
    height_m: round2(_box.max.y),
    ...meta,
  });
}

export function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

/** Collider from min and max corners. */
export function boxCol(m: ModelBuilder, min: Vec3, max: Vec3, tag: string): void {
  m.collider([(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], [max[0] - min[0], max[1] - min[1], max[2] - min[2]], tag);
}

/** Coarse colliders for the four wheels of a running gear. */
export function wheelCols(m: ModelBuilder, track: number, rF: number, rR: number, zF: number, zR: number, w = 0.12): void {
  for (const s of [-1, 1]) {
    m.collider([s * track / 2, rR, zR], [w, rR * 2, rR * 2], 'prop');
    m.collider([s * track / 2, rF, zF], [w, rF * 2, rF * 2], 'prop');
  }
}

/** Straight load box: floor, sides, front board; returns nothing, adds geometry. */
export function boxBed(pb: PartBuilder, w: number, len: number, h: number, y0: number, zc: number, color: number, opts: { floor?: number; tail?: boolean; stakes?: number; trim?: number } = {}): void {
  const t = 0.04;
  const z0 = zc - len / 2, z1 = zc + len / 2;
  pb.box([w, 0.06, len], [0, y0 + 0.03, zc], opts.floor ?? shade(color, -0.15));
  for (const s of [-1, 1]) pb.box([t, h, len], [s * (w / 2 - t / 2), y0 + h / 2 + 0.06, zc], color);
  pb.box([w, h, t], [0, y0 + h / 2 + 0.06, z0 + t / 2], color);
  if (opts.tail) pb.box([w, h, t], [0, y0 + h / 2 + 0.06, z1 - t / 2], color);
  const trim = opts.trim ?? shade(color, -0.3);
  for (const s of [-1, 1]) pb.box([t + 0.02, 0.05, len + 0.02], [s * (w / 2 - t / 2), y0 + h + 0.06, zc], trim);
  const n = opts.stakes ?? 3;
  for (let i = 0; i < n; i++) {
    const z = z0 + ((i + 1) * len) / (n + 1);
    for (const s of [-1, 1]) pb.box([0.03, h + 0.04, 0.07], [s * (w / 2 + 0.01), y0 + h / 2 + 0.06, z], trim);
  }
}

/** Per-entry random stream, so entries built with the same seed still get different paint. */
export function vrng(id: string, seed: number): Rng {
  return new Rng((hashString(id) ^ Math.imul(seed >>> 0, 0x9e3779b1)) >>> 0);
}

/**
 * Lettering on a side wall: side +1 reads from +X (the right side), -1 from -X.
 * `x` is the distance of the wall's outer face from the centre line (sign ignored); text sits 6 mm proud of it.
 */
export function sideText(pb: PartBuilder, text: string, side: 1 | -1, x: number, y: number, z: number, height: number, color: ColorInput, maxWidth?: number): number {
  const wx = side * (Math.abs(x) + 0.006);
  pb.push([0, 0, 0], [0, -side * Math.PI / 2, 0]);
  // local -> world: for side +1, world x = -lz, world z = lx; for side -1, world x = lz, world z = -lx
  const center: Vec3 = side > 0 ? [z, y, -wx] : [-z, y, wx];
  const w = vText(pb, text, { height, center, color, maxWidth });
  pb.pop();
  return w;
}

/** Cheap railing for big decks: a top rail, a mid rail and open-ended posts every `spacing` metres. */
export function lightRail(pb: PartBuilder, a: Vec3, b: Vec3, h: number, color: ColorInput, spacing = 2.0, t = 0.06): void {
  const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
  if (len < 0.05) return;
  beam(pb, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], t, color);
  beam(pb, [a[0], a[1] + h * 0.45, a[2]], [b[0], b[1] + h * 0.45, b[2]], t * 0.6, color);
  const n = Math.max(1, Math.round(len / spacing));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    pb.push([a[0] + (b[0] - a[0]) * f, a[1] + h / 2, a[2] + (b[2] - a[2]) * f]);
    openBar(pb, t, h / 2, t, color);
    pb.pop();
  }
}
