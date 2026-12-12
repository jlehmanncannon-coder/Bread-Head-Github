import * as THREE from 'three';
import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import { drawTextLite as drawText } from './lettering';
import type { ColorInput, Vec3 } from '../../core';

/**
 * Shared rail constants and helpers for the `rail` area.
 *
 * VEHICLES: origin on the track centreline at rail-head height (y = 0 is where the wheels touch),
 * at the vehicle's middle. Forward is -Z.
 * TRACK and STRUCTURES: origin on the ground / foundation; the rail head sits at TRACK_RAIL_Y
 * (see each entry's `meta.rail_head_y_m` and the `rail_start` / `rail_end` anchors).
 */

export const GAUGE = 1.435;
/** Centre of each rail head from the track centreline. */
export const RAIL_X = GAUGE / 2 + 0.035;
/** Centre of each wheel tread from the centreline. */
export const WHEEL_X = 0.765;
export const WHEEL_W = 0.13;
/** Coupler centreline height above rail head (every vehicle uses the same). */
export const COUPLER_Y = 0.87;
/** Track pieces: ballast top, tie top and rail head above the formation (ground). */
export const BALLAST_Y = 0.26;
export const TIE_TOP_Y = 0.29;
export const RAIL_H = 0.17;
export const TRACK_RAIL_Y = TIE_TOP_Y + RAIL_H; // 0.46

/** Area palette additions, same dusty-toy range. */
export const RP = {
  htGreen: 0x2f5b40,
  htGreenDark: 0x22432f,
  htGreenLight: 0x4a7a57,
  cwCrimson: 0x8e2b25,
  cwCrimsonDark: 0x64201c,
  russiaIron: 0x4d5d70,
  workGrey: 0x6e6a60,
  oxide: 0x8a3f2a,
  oxideDark: 0x6a3020,
  smokebox: 0x37383c,
  ballast: 0x8c8478,
  ballastDark: 0x766f66,
  tie: 0x5a4433,
  railSteel: 0x7d828a,
  pullmanGreen: 0x3c4f3a,
  plush: 0x6a1f2f,
  plushDark: 0x4e1622,
  mahogany: 0x6b3424,
  walnut: 0x553222,
  plunkettPlum: 0x5b3858,
  plunkettPlumDark: 0x3e2640,
  brassDull: 0xa88a3c,
  frostGlass: 0xbcd2dc,
  lampOil: 0xf5d27a,
  water: 0x5d8fa6,
  sootStain: 0x45413c,
} as const;

export type LiveryId = 'ht' | 'cw' | 'work';

export interface Livery {
  id: LiveryId;
  /** Main painted body (cab, tender, car sides). */
  body: number;
  bodyDark: number;
  /** Lining, letterboard, wheel tyres. */
  trim: number;
  letter: number;
  boiler: number;
  band: number;
  smokebox: number;
  roof: number;
  under: number;
  spoke: number;
  tyre: number;
  /** Short initials for tenders, cabs, car ends. */
  initials: string;
  /** Long name for passenger letterboards. */
  name: string;
  worn: boolean;
}

export const LIVERIES: Record<LiveryId, Livery> = {
  ht: {
    id: 'ht',
    body: RP.htGreen,
    bodyDark: RP.htGreenDark,
    trim: PAL.gold,
    letter: PAL.gold,
    boiler: RP.htGreen,
    band: PAL.brass,
    smokebox: RP.smokebox,
    roof: 0x3d3833,
    under: PAL.ironDark,
    spoke: RP.htGreen,
    tyre: PAL.nickel,
    initials: 'H.T.',
    name: 'HARROWGATE',
    worn: false,
  },
  cw: {
    id: 'cw',
    body: RP.cwCrimson,
    bodyDark: RP.cwCrimsonDark,
    trim: PAL.paintCream,
    letter: PAL.paintCream,
    boiler: RP.russiaIron,
    band: PAL.nickel,
    smokebox: PAL.ironDark,
    roof: 0x2f2d2b,
    under: PAL.ironDark,
    spoke: RP.cwCrimson,
    tyre: PAL.steel,
    initials: 'C.& W.',
    name: 'C.& W. LINE',
    worn: false,
  },
  work: {
    id: 'work',
    body: RP.workGrey,
    bodyDark: shade(RP.workGrey, -0.3),
    trim: PAL.rust,
    letter: shade(PAL.chalk, -0.12),
    boiler: PAL.iron,
    band: PAL.rust,
    smokebox: RP.sootStain,
    roof: PAL.woodGrey,
    under: RP.sootStain,
    spoke: PAL.iron,
    tyre: PAL.steel,
    initials: 'H.T. WORKS',
    name: 'WORK TRAIN',
    worn: true,
  },
};

export const LIVERY_VARIANTS = [
  { id: 'ht', name: 'Harrowgate Transcontinental (green and gold)', options: { livery: 'ht' as LiveryId } },
  { id: 'cw', name: 'Rival line "C.& W." (crimson and russia iron)', options: { livery: 'cw' as LiveryId } },
  { id: 'work', name: 'Worn work livery', options: { livery: 'work' as LiveryId } },
];

// ---------------------------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------------------------

const _u = new THREE.Vector3();
const _v = new THREE.Vector3();

/** Quad whose winding is fixed up so it faces along `n`. */
export function quadN(pb: PartBuilder, a: Vec3, b: Vec3, c: Vec3, d: Vec3, color: ColorInput, n: Vec3): void {
  _u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  _v.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
  const cr = _u.cross(_v);
  if (cr.x * n[0] + cr.y * n[1] + cr.z * n[2] >= 0) pb.quad(a, b, c, d, color);
  else pb.quad(d, c, b, a, color);
}

/** Triangle whose winding is fixed up so it faces along `n`. */
export function triN(pb: PartBuilder, a: Vec3, b: Vec3, c: Vec3, color: ColorInput, n: Vec3): void {
  _u.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  _v.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
  const cr = _u.cross(_v);
  if (cr.x * n[0] + cr.y * n[1] + cr.z * n[2] >= 0) pb.tri(a, b, c, color);
  else pb.tri(c, b, a, color);
}

/** A flat rectangle panel on a plane facing +X/-X ('x'), +Y/-Y ('y') or +Z/-Z ('z'). Two triangles. */
export function panel(
  pb: PartBuilder,
  axis: 'x' | 'y' | 'z',
  sign: 1 | -1,
  center: Vec3,
  w: number,
  h: number,
  color: ColorInput,
): void {
  const [cx, cy, cz] = center;
  const hw = w / 2;
  const hh = h / 2;
  if (axis === 'x') {
    // w along Z, h along Y
    quadN(pb, [cx, cy - hh, cz - hw], [cx, cy - hh, cz + hw], [cx, cy + hh, cz + hw], [cx, cy + hh, cz - hw], color, [sign, 0, 0]);
  } else if (axis === 'z') {
    // w along X, h along Y
    quadN(pb, [cx - hw, cy - hh, cz], [cx + hw, cy - hh, cz], [cx + hw, cy + hh, cz], [cx - hw, cy + hh, cz], color, [0, 0, sign]);
  } else {
    // w along X, h along Z
    quadN(pb, [cx - hw, cy, cz - hh], [cx + hw, cy, cz - hh], [cx + hw, cy, cz + hh], [cx - hw, cy, cz + hh], color, [0, sign, 0]);
  }
}

const FACE_IDX: Record<string, number> = { '+x': 0, '-x': 1, '+y': 2, '-y': 3, '+z': 4, '-z': 5 };

/**
 * Axis-aligned box that leaves out hidden faces (e.g. '-y' for things standing on a floor).
 * Same face order as PartBuilder.box: [+x, -x, +y, -y, +z, -z].
 */
export function boxF(
  pb: PartBuilder,
  size: Vec3,
  c: Vec3,
  color: ColorInput,
  skip: string[] = ['-y'],
  faceColors: (ColorInput | undefined)[] = [],
): void {
  const [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
  const [x, y, z] = c;
  const on = (f: string) => !skip.includes(f);
  const col = (f: string) => faceColors[FACE_IDX[f]!] ?? color;
  const v = (a: number, b: number, d: number): Vec3 => [x + a * hx, y + b * hy, z + d * hz];
  if (on('+x')) pb.quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), col('+x'));
  if (on('-x')) pb.quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), col('-x'));
  if (on('+y')) pb.quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), col('+y'));
  if (on('-y')) pb.quad(v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), col('-y'));
  if (on('+z')) pb.quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), col('+z'));
  if (on('-z')) pb.quad(v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), col('-z'));
}

/**
 * A wheel along X without its hidden inner cap: n rim quads plus an outer fan (3n triangles).
 * `s` is the outer side (+1 = faces +X). r is the flat-face radius (the bottom face sits at -r).
 */
export function wheelDisc(pb: PartBuilder, r: number, w: number, x: number, s: 1 | -1, n: number, rim: ColorInput, face: ColorInput): void {
  const R = r / Math.cos(Math.PI / n);
  const ph = Math.PI / n;
  const xo = x + (s * w) / 2;
  const xi = x - (s * w) / 2;
  for (let i = 0; i < n; i++) {
    const a0 = ph + (i / n) * Math.PI * 2;
    const a1 = ph + ((i + 1) / n) * Math.PI * 2;
    const y0 = Math.sin(a0) * R;
    const z0 = Math.cos(a0) * R;
    const y1 = Math.sin(a1) * R;
    const z1 = Math.cos(a1) * R;
    const nm: Vec3 = [0, (y0 + y1) / 2, (z0 + z1) / 2];
    quadN(pb, [xi, y0, z0], [xo, y0, z0], [xo, y1, z1], [xi, y1, z1], rim, nm);
    triN(pb, [xo, 0, 0], [xo, y0, z0], [xo, y1, z1], face, [s, 0, 0]);
  }
}

/** Horizontal cylinder along X. `r` is the radius to the flat faces (so the bottom face sits at y - r). */
export function cylX(pb: PartBuilder, r: number, len: number, c: Vec3, color: ColorInput, sides = 8, capColor?: ColorInput): void {
  pb.prism(r / Math.cos(Math.PI / sides), len, sides, c, color, { rot: [0, 0, Math.PI / 2], capColor });
}

/** Horizontal cylinder along Z (boilers, tanks). `rEnd` tapers toward +Z. */
export function cylZ(
  pb: PartBuilder,
  r: number,
  len: number,
  c: Vec3,
  color: ColorInput,
  sides = 10,
  opts: { rEnd?: number; capColor?: ColorInput } = {},
): void {
  const k = 1 / Math.cos(Math.PI / sides);
  pb.prism(r * k, len, sides, c, color, {
    rot: [Math.PI / 2, 0, 0],
    radiusTop: (opts.rEnd ?? r) * k,
    capColor: opts.capColor,
  });
}

/** Vertical cylinder (domes, stacks, posts). */
export function cylY(pb: PartBuilder, r: number, h: number, c: Vec3, color: ColorInput, sides = 8, rTop?: number, capColor?: ColorInput): void {
  pb.prism(r, h, sides, c, color, { radiusTop: rTop ?? r, capColor });
}

/** A ring of `n` flat quads on an X-facing disc face (wheel rims, smokebox door rings). */
export function ringX(pb: PartBuilder, x: number, sign: 1 | -1, cy: number, cz: number, r0: number, r1: number, n: number, color: ColorInput, phase = Math.PI / n): void {
  for (let i = 0; i < n; i++) {
    const a0 = phase + (i / n) * Math.PI * 2;
    const a1 = phase + ((i + 1) / n) * Math.PI * 2;
    const p = (r: number, a: number): Vec3 => [x, cy + Math.sin(a) * r, cz + Math.cos(a) * r];
    quadN(pb, p(r0, a0), p(r0, a1), p(r1, a1), p(r1, a0), color, [sign, 0, 0]);
  }
}

/** Same as ringX but on a Z-facing face (smokebox fronts, tank ends). */
export function ringZ(pb: PartBuilder, z: number, sign: 1 | -1, cx: number, cy: number, r0: number, r1: number, n: number, color: ColorInput, phase = Math.PI / n): void {
  for (let i = 0; i < n; i++) {
    const a0 = phase + (i / n) * Math.PI * 2;
    const a1 = phase + ((i + 1) / n) * Math.PI * 2;
    const p = (r: number, a: number): Vec3 => [cx + Math.sin(a) * r, cy + Math.cos(a) * r, z];
    quadN(pb, p(r0, a0), p(r0, a1), p(r1, a1), p(r1, a0), color, [0, 0, sign]);
  }
}

/** Filled n-gon disc on a Z-facing plane. */
export function discZ(pb: PartBuilder, z: number, sign: 1 | -1, cx: number, cy: number, r: number, n: number, color: ColorInput): void {
  const ph = Math.PI / n;
  for (let i = 0; i < n; i++) {
    const a0 = ph + (i / n) * Math.PI * 2;
    const a1 = ph + ((i + 1) / n) * Math.PI * 2;
    triN(pb, [cx, cy, z], [cx + Math.sin(a0) * r, cy + Math.cos(a0) * r, z], [cx + Math.sin(a1) * r, cy + Math.cos(a1) * r, z], color, [0, 0, sign]);
  }
}

/** A straight bar (box) between two points, square section `t`. */
export function bar(pb: PartBuilder, a: Vec3, b: Vec3, t: number, color: ColorInput, t2 = t): void {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-6) return;
  const mid: Vec3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  // Box is authored along Z, then pitched and yawed onto the segment.
  const yaw = Math.atan2(dx, dz);
  const pitch = -Math.atan2(dy, Math.hypot(dx, dz));
  pb.push(mid, [0, yaw, 0]);
  pb.box([t, t2, len], [0, 0, 0], color, { rot: [pitch, 0, 0] });
  pb.pop();
}

// ---------------------------------------------------------------------------------------------
// Running gear
// ---------------------------------------------------------------------------------------------

export interface WheelOpts {
  sides?: number;
  wheel?: number;
  face?: number;
  tyre?: number;
  spokes?: number;
  spokeColor?: number;
  hubColor?: number;
  axle?: boolean;
  /** Counterweight sector and crank boss on drivers. */
  counterweight?: boolean;
  /** Crank angle per side [left(-X), right(+X)] in the wheel's (y,z) plane: pin at (cos a, sin a) * crankR. */
  crank?: [number, number];
  crankR?: number;
  width?: number;
  /** Phase of the spokes, purely cosmetic. */
  spokePhase?: number;
}

/**
 * One wheelset relative to the axle centre (0,0,0): two wheels at x = +-WHEEL_X and an axle.
 * The wheel's flat bottom face lies exactly at y = -r, i.e. on the rail when the axle is at y = r.
 */
export function wheelset(pb: PartBuilder, r: number, o: WheelOpts = {}): void {
  const n = o.sides ?? 8;
  const w = o.width ?? WHEEL_W;
  const wheelCol = o.wheel ?? PAL.iron;
  for (const s of [-1, 1] as const) {
    const x = s * WHEEL_X;
    wheelDisc(pb, r, w, x, s, n, wheelCol, o.face ?? shade(wheelCol, -0.25));
    const xf = x + s * (w / 2 + 0.004);
    const R = r / Math.cos(Math.PI / n);
    if (o.tyre !== undefined) ringX(pb, xf, s, 0, 0, R * 0.86, R * 0.995, n, o.tyre);
    if (o.spokes) {
      const sc = o.spokeColor ?? wheelCol;
      for (let k = 0; k < o.spokes; k++) {
        const a = (o.spokePhase ?? 0) + (k / o.spokes) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const t = r * 0.07;
        const r0 = r * 0.15;
        const r1 = r * 0.84;
        const p = (rr: number, off: number): Vec3 => [xf + s * 0.002, sa * rr + ca * off, ca * rr - sa * off];
        quadN(pb, p(r0, -t), p(r1, -t * 0.8), p(r1, t * 0.8), p(r0, t), sc, [s, 0, 0]);
      }
      if (o.counterweight) {
        // a chunky crescent opposite the crank pin, plus the crank boss and pin
        const ca0 = (o.crank ?? [Math.PI / 2, 0])[s < 0 ? 0 : 1];
        const ph = ca0 + Math.PI;
        const cr = o.crankR ?? r * 0.4;
        pb.box([0.07, r * 0.26, r * 0.26], [xf + s * 0.035, Math.cos(ca0) * cr, Math.sin(ca0) * cr], o.hubColor ?? shade(o.spokeColor ?? wheelCol, -0.2));
        cylX(pb, 0.05, 0.16, [xf + s * 0.1, Math.cos(ca0) * cr, Math.sin(ca0) * cr], PAL.steel, 6);
        for (let k = -1; k < 1; k++) {
          const a0 = ph + k * 0.5;
          const a1 = ph + (k + 1) * 0.5;
          const p = (rr: number, a: number): Vec3 => [xf + s * 0.004, Math.cos(a) * rr, Math.sin(a) * rr];
          quadN(pb, p(r * 0.45, a0), p(r * 0.84, a0), p(r * 0.84, a1), p(r * 0.45, a1), o.spokeColor ?? wheelCol, [s, 0, 0]);
        }
      }
      // hub boss
      pb.box([0.06, r * 0.34, r * 0.34], [xf + s * 0.03, 0, 0], o.hubColor ?? shade(sc, -0.15));
    }
  }
  if (o.axle === true) pb.box([WHEEL_X * 2, 0.12, 0.12], [0, 0, 0], PAL.ironDark);
}

export interface BogieOpts {
  wheelR?: number;
  wheelbase?: number;
  axles?: number;
  frame?: number;
  /** Freight arch-bar trucks look lighter; passenger trucks get equaliser and springs. */
  style?: 'passenger' | 'freight' | 'pony';
  wheel?: WheelOpts;
}

/**
 * A pivoting truck registered as part `name` (pivot at the bogie centre, axle height) with its
 * wheelsets as nested parts `${name}_axle_1..n` (pivot at axle centre, rotate about X).
 */
export function addBogie(m: ModelBuilder, name: string, z: number, o: BogieOpts = {}): THREE.Object3D {
  const r = o.wheelR ?? 0.42;
  const wb = o.wheelbase ?? 1.7;
  const n = o.axles ?? 2;
  const frameCol = o.frame ?? PAL.ironDark;
  const style = o.style ?? 'passenger';
  const fb = new PartBuilder();
  const fx = WHEEL_X + WHEEL_W / 2 + 0.07;
  const len = n === 1 ? 0.9 : wb + 0.7;
  if (style === 'pony') {
    // pony truck: short frame plus radius bar toward the loco
    for (const s of [-1, 1]) fb.box([0.1, 0.16, 0.8], [s * fx, 0.05, 0], frameCol);
    fb.box([fx * 2 + 0.1, 0.12, 0.2], [0, 0.18, 0], frameCol);
    fb.box([0.14, 0.1, 1.4], [0, 0.2, 0.75], frameCol);
  } else {
    for (const s of [-1, 1]) {
      if (style === 'passenger') {
        fb.box([0.1, 0.3, len], [s * fx, 0.04, 0], frameCol);
        fb.box([0.16, 0.14, wb * 0.5], [s * fx, 0.26, 0], PAL.steel); // spring plank
      } else {
        // freight arch bar truck
        fb.box([0.1, 0.07, len], [s * fx, 0.22, 0], frameCol);
        fb.box([0.1, 0.07, wb * 0.75], [s * fx, -0.12, 0], frameCol);
        for (const sz of [-1, 1]) bar(fb, [s * fx, -0.12, sz * wb * 0.375], [s * fx, 0.22, sz * (len / 2 - 0.25)], 0.07, frameCol);
        for (let k = 0; k < n; k++) fb.box([0.14, 0.22, 0.24], [s * fx, 0.04, -wb / 2 + (k * wb) / Math.max(1, n - 1)], shade(frameCol, 0.15));
        fb.box([0.18, 0.2, 0.36], [s * fx, 0.05, 0], PAL.steel); // spring nest
      }
    }
    fb.box([fx * 2 + 0.12, 0.2, 0.36], [0, 0.22, 0], frameCol); // bolster
  }
  const holder = m.part(name, fb.build(name), [0, r, z]);
  for (let k = 0; k < n; k++) {
    const az = n === 1 ? 0 : -wb / 2 + (k * wb) / (n - 1);
    const wpb = new PartBuilder();
    wheelset(wpb, r, { sides: 8, wheel: PAL.iron, ...o.wheel });
    m.part(`${name}_axle_${k + 1}`, wpb.build(`${name}_axle_${k + 1}`), [0, 0, az], holder);
  }
  return holder;
}

/** Coupler (draft gear plus knuckle head) at the car end. dir -1 = front (-Z), +1 = rear. Registers the anchor. */
export function addCoupler(pb: PartBuilder, m: ModelBuilder, zFace: number, dir: 1 | -1, zMount: number, color: ColorInput = PAL.ironDark): void {
  const y = COUPLER_Y;
  const len = Math.abs(zFace - zMount);
  pb.box([0.16, 0.14, len], [0, y, (zFace + zMount) / 2 - dir * 0.08], color);
  pb.box([0.3, 0.22, 0.18], [0, y, zFace - dir * 0.09], shade(color as number, 0.15));
  m.anchor(dir < 0 ? 'coupler_front' : 'coupler_rear', [0, y, zFace], [0, dir < 0 ? 0 : Math.PI, 0]);
}

// ---------------------------------------------------------------------------------------------
// Fittings
// ---------------------------------------------------------------------------------------------

/**
 * Vertical ladder on a face. `normal` is the direction the ladder faces (where the climber stands).
 * x,z are the ladder centre on the face. Registers anchor `name` at the foot, rotated so the climber
 * looks along the anchor's -Z toward the ladder, and returns the meta record.
 */
export function ladder(
  pb: PartBuilder,
  m: ModelBuilder,
  name: string,
  x: number,
  z: number,
  y0: number,
  y1: number,
  normal: 'x+' | 'x-' | 'z+' | 'z-',
  color: ColorInput = PAL.ironDark,
  width = 0.45,
  standoff = 0.08,
): LadderMeta {
  const along = normal[0] === 'x' ? 'z' : 'x';
  const ns = normal[1] === '+' ? 1 : -1;
  const ox = normal[0] === 'x' ? ns * standoff : 0;
  const oz = normal[0] === 'z' ? ns * standoff : 0;
  const h = y1 - y0;
  for (const s of [-1, 1]) {
    const px = x + ox + (along === 'x' ? (s * width) / 2 : 0);
    const pz = z + oz + (along === 'z' ? (s * width) / 2 : 0);
    pb.box([0.04, h, 0.04], [px, y0 + h / 2, pz], color);
  }
  const rungs = Math.max(2, Math.round(h / 0.42));
  const nrm: Vec3 = normal[0] === 'x' ? [ns, 0, 0] : [0, 0, ns];
  for (let i = 0; i < rungs; i++) {
    const y = y0 + 0.25 + (i * (h - 0.35)) / Math.max(1, rungs - 1);
    // rung: an outward face and a top face (4 triangles)
    const cx = x + ox + nrm[0] * 0.015;
    const cz = z + oz + nrm[2] * 0.015;
    const ax: Vec3 = along === 'x' ? [width / 2, 0, 0] : [0, 0, width / 2];
    const p = (sa: number, dy: number, dn: number): Vec3 => [cx + ax[0] * sa + nrm[0] * dn, y + dy, cz + ax[2] * sa + nrm[2] * dn];
    quadN(pb, p(-1, -0.018, 0), p(1, -0.018, 0), p(1, 0.018, 0), p(-1, 0.018, 0), color, nrm);
    quadN(pb, p(-1, 0.018, 0), p(1, 0.018, 0), p(1, 0.018, -0.035), p(-1, 0.018, -0.035), shade(color as number, 0.2), [0, 1, 0]);
  }
  // a thin 'ladder' collider over the climbable face
  const lc: Vec3 = [x + ox, y0 + h / 2, z + oz];
  m.collider(lc, along === 'x' ? [width + 0.08, h, 0.08] : [0.08, h, width + 0.08], 'ladder');
  // climber stands ~0.45 m out from the face, looking back at it (anchor -Z toward the ladder)
  const fx = x + (normal[0] === 'x' ? ns * 0.45 : 0);
  const fz = z + (normal[0] === 'z' ? ns * 0.45 : 0);
  const yaw = normal === 'z+' ? 0 : normal === 'z-' ? Math.PI : normal === 'x+' ? Math.PI / 2 : -Math.PI / 2;
  m.anchor(name, [fx, y0, fz], [0, yaw, 0]);
  return { anchor: name, bottom: [fx, y0, fz], top: [x + ox, y1, z + oz], climb: 'up', facing_yaw_rad: yaw };
}

export interface LadderMeta {
  anchor: string;
  bottom: Vec3;
  top: Vec3;
  climb: 'up';
  facing_yaw_rad: number;
}

/** Railing: top rail plus posts between two points at floor height y0. */
export function railing(pb: PartBuilder, a: [number, number], b: [number, number], y0: number, h: number, posts: number, color: ColorInput, t = 0.045, midRail = true): void {
  bar(pb, [a[0], y0 + h, a[1]], [b[0], y0 + h, b[1]], t, color);
  if (midRail) bar(pb, [a[0], y0 + h * 0.5, a[1]], [b[0], y0 + h * 0.5, b[1]], t * 0.7, color);
  for (let i = 0; i < posts; i++) {
    const t0 = posts === 1 ? 0.5 : i / (posts - 1);
    const x = a[0] + (b[0] - a[0]) * t0;
    const z = a[1] + (b[1] - a[1]) * t0;
    pb.box([t, h, t], [x, y0 + h / 2, z], color);
  }
}

/** Lettering on a side wall. side +1 = the +X wall (read from +X), -1 = the -X wall. */
export function sideText(pb: PartBuilder, text: string, side: 1 | -1, x: number, y: number, z: number, h: number, color: ColorInput, maxWidth?: number): number {
  pb.push([x + side * 0.006, y, z], [0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
  const w = drawText(pb, text, { height: h, center: [0, 0, 0], color, maxWidth });
  pb.pop();
  return w;
}

/** Lettering on an end wall. end -1 = the front (-Z face), +1 = the back (+Z face). */
export function endText(pb: PartBuilder, text: string, end: 1 | -1, x: number, y: number, z: number, h: number, color: ColorInput, maxWidth?: number): number {
  return drawText(pb, text, { height: h, center: [x, y, z + end * 0.006], color, facing: end < 0 ? 'front' : 'back', maxWidth });
}

/** Simple seated-person anchor helper. Seat anchors face the way the sitter looks (-Z of the anchor). */
export function seatAnchor(m: ModelBuilder, name: string, p: Vec3, facingForward: boolean): void {
  m.anchor(name, p, [0, facingForward ? 0 : Math.PI, 0]);
}

/** Common vehicle meta shape. */
export interface VehicleMeta {
  kind: string;
  length_m: number;
  coupler_spacing_m: number;
  bogie_centres_m: number[];
  wheel_radius_m: number;
  seats: number;
  [k: string]: unknown;
}

export function round3(v: number): number {
  return Math.round(v * 1000) / 1000;
}

/** Window opening with frame, used by car walls: a thin frame of four bars on a side face. */
export function windowFrameX(pb: PartBuilder, x: number, sign: 1 | -1, y0: number, y1: number, z0: number, z1: number, color: ColorInput, t = 0.05): void {
  const xx = x + sign * 0.012;
  pb.box([0.03, t, z1 - z0 + t], [xx, y0, (z0 + z1) / 2], color);
  pb.box([0.03, t, z1 - z0 + t], [xx, y1, (z0 + z1) / 2], color);
}
