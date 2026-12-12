import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { BALLAST_Y, GAUGE, RAIL_H, RAIL_X, RP, TIE_TOP_Y, TRACK_RAIL_Y, bar, boxF, cylY, quadN, round3 } from './common';
import { drawTextLite } from './lettering';

/**
 * Track generators. Origin on the ground (formation level) at the start of the piece, on the
 * centreline; track runs toward -Z. The rail head is at TRACK_RAIL_Y (0.46 m) above the origin:
 * vehicles stand at y = meta.rail_head_y_m. Anchors `rail_start` / `rail_end` sit on the rail-head
 * plane on the centreline, rotated so their -Z points along the direction of travel.
 */

export type Detail = 'near' | 'far';

export interface PathPoint {
  x: number;
  z: number;
  /** Heading: the direction of travel is (sin h, 0, -cos h) ... i.e. h = 0 runs toward -Z, positive turns toward +X. */
  h: number;
  /** Arc length from the start. */
  s: number;
}

export const TIE_LEN = 2.6;
export const TIE_W = 0.22;
const BALLAST_TOP_W = 3.1;
const BALLAST_BOT_W = 4.3;
const BALLAST_TOP = BALLAST_Y + 0.02; // 0.28; ties 1 cm proud
const RAIL_HEAD_W = 0.075;

function dirOf(h: number): [number, number] {
  return [Math.sin(h), -Math.cos(h)];
}
/** Right-hand normal (toward +X when h = 0). */
function rightOf(h: number): [number, number] {
  return [Math.cos(h), Math.sin(h)];
}

export function straightPath(length: number, segments = 1): PathPoint[] {
  const out: PathPoint[] = [];
  for (let i = 0; i <= segments; i++) {
    const s = (length * i) / segments;
    out.push({ x: 0, z: -s, h: 0, s });
  }
  return out;
}

/** Curve of radius R through `angle` radians, turning right (+X) or left. Segment length keeps the chord error under `sag` metres. */
export function curvePath(radius: number, angle: number, turn: 'left' | 'right', sag: number, x0 = 0, z0 = 0, h0 = 0): PathPoint[] {
  const arc = radius * angle;
  const segLen = Math.sqrt(8 * radius * sag);
  const n = Math.max(1, Math.ceil(arc / segLen));
  const sgn = turn === 'right' ? 1 : -1;
  const [rx, rz] = rightOf(h0);
  const cx = x0 + sgn * rx * radius;
  const cz = z0 + sgn * rz * radius;
  const out: PathPoint[] = [];
  for (let i = 0; i <= n; i++) {
    const th = (angle * i) / n;
    const h = h0 + sgn * th;
    const [qx, qz] = rightOf(h);
    out.push({ x: cx - sgn * qx * radius, z: cz - sgn * qz * radius, h, s: radius * th });
  }
  return out;
}

export interface LayOpts {
  detail?: Detail;
  tieSpacing?: number;
  ballast?: boolean;
  ties?: boolean;
  rails?: boolean;
  /** Close the ballast at the two ends (on by default). */
  caps?: boolean;
  /** Vertical offset for overlapping pieces (diamond crossing). */
  dy?: number;
  ballastCol?: number;
  tieCol?: number;
  /** Rails to lay: offsets from the centreline. */
  railOffsets?: number[];
}

/** Lay ballast, ties and rails along a path into a PartBuilder. */
export function layTrack(pb: PartBuilder, path: PathPoint[], o: LayOpts = {}): void {
  const detail = o.detail ?? 'near';
  const dy = o.dy ?? 0;
  const bc = o.ballastCol ?? RP.ballast;
  const tc = o.tieCol ?? RP.tie;
  const at = (p: PathPoint, off: number, y: number): Vec3 => {
    const [rx, rz] = rightOf(p.h);
    return [p.x + rx * off, y + dy, p.z + rz * off];
  };
  // ballast bed
  if (o.ballast !== false) {
    const t = BALLAST_TOP_W / 2;
    const w = BALLAST_BOT_W / 2;
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i]!;
      const b = path[i + 1]!;
      quadN(pb, at(a, -t, BALLAST_TOP), at(a, t, BALLAST_TOP), at(b, t, BALLAST_TOP), at(b, -t, BALLAST_TOP), bc, [0, 1, 0]);
      const [rax, raz] = rightOf(a.h);
      quadN(pb, at(a, t, BALLAST_TOP), at(a, w, -0.02), at(b, w, -0.02), at(b, t, BALLAST_TOP), shade(bc, -0.12), [rax, 0.6, raz]);
      quadN(pb, at(a, -w, -0.02), at(a, -t, BALLAST_TOP), at(b, -t, BALLAST_TOP), at(b, -w, -0.02), shade(bc, -0.12), [-rax, 0.6, -raz]);
      if (detail === 'far' && o.ties !== false) {
        // ties merged into a dark band
        quadN(pb, at(a, -TIE_LEN / 2, BALLAST_TOP + 0.004), at(a, TIE_LEN / 2, BALLAST_TOP + 0.004), at(b, TIE_LEN / 2, BALLAST_TOP + 0.004), at(b, -TIE_LEN / 2, BALLAST_TOP + 0.004), shade(tc, 0.1), [0, 1, 0]);
      }
    }
    if (o.caps !== false) {
      for (const [p, sgn] of [[path[0]!, 1], [path[path.length - 1]!, -1]] as const) {
        const [dx, dz] = dirOf(p.h);
        quadN(pb, at(p, -w, -0.02), at(p, w, -0.02), at(p, t, BALLAST_TOP), at(p, -t, BALLAST_TOP), shade(bc, -0.2), [-dx * sgn, 0, -dz * sgn]);
      }
    }
  }
  // ties (near: one top quad each, 1 cm proud of the ballast)
  if (detail === 'near' && o.ties !== false) {
    const sp = o.tieSpacing ?? 0.65;
    const total = path[path.length - 1]!.s;
    const n = Math.max(1, Math.floor(total / sp));
    const first = (total - (n - 1) * sp) / 2;
    let seg = 0;
    for (let k = 0; k < n; k++) {
      const s = first + k * sp;
      while (seg < path.length - 2 && path[seg + 1]!.s < s) seg++;
      const a = path[seg]!;
      const b = path[seg + 1]!;
      const f = (s - a.s) / Math.max(1e-6, b.s - a.s);
      const p: PathPoint = { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, h: a.h + (b.h - a.h) * f, s };
      const [dx, dz] = dirOf(p.h);
      const hw = TIE_W / 2;
      const c0 = at(p, -TIE_LEN / 2, TIE_TOP_Y);
      const c1 = at(p, TIE_LEN / 2, TIE_TOP_Y);
      const col = k % 7 === 3 ? shade(tc, 0.12) : tc;
      quadN(
        pb,
        [c0[0] - dx * hw, c0[1], c0[2] - dz * hw],
        [c1[0] - dx * hw, c1[1], c1[2] - dz * hw],
        [c1[0] + dx * hw, c1[1], c1[2] + dz * hw],
        [c0[0] + dx * hw, c0[1], c0[2] + dz * hw],
        col,
        [0, 1, 0],
      );
    }
  }
  // rails: near = top + both sides; far = top + inner side
  if (o.rails !== false) {
    const offs = o.railOffsets ?? [-RAIL_X, RAIL_X];
    const hw = RAIL_HEAD_W / 2;
    for (const off of offs) {
      for (let i = 0; i < path.length - 1; i++) {
        const a = path[i]!;
        const b = path[i + 1]!;
        const [rax, raz] = rightOf(a.h);
        quadN(pb, at(a, off - hw, TRACK_RAIL_Y), at(a, off + hw, TRACK_RAIL_Y), at(b, off + hw, TRACK_RAIL_Y), at(b, off - hw, TRACK_RAIL_Y), RP.railSteel, [0, 1, 0]);
        const inner = off > 0 ? -1 : 1;
        for (const side of detail === 'near' ? [-1, 1] : [inner]) {
          const x = off + side * hw;
          quadN(pb, at(a, x, TIE_TOP_Y), at(b, x, TIE_TOP_Y), at(b, x, TRACK_RAIL_Y), at(a, x, TRACK_RAIL_Y), shade(RP.railSteel, -0.3), [rax * side, 0, raz * side]);
        }
      }
    }
  }
}

function anchorsFor(m: ModelBuilder, path: PathPoint[], startName = 'rail_start', endName = 'rail_end'): void {
  const a = path[0]!;
  const b = path[path.length - 1]!;
  m.anchor(startName, [a.x, TRACK_RAIL_Y, a.z], [0, -a.h + Math.PI, 0]);
  m.anchor(endName, [b.x, TRACK_RAIL_Y, b.z], [0, -b.h, 0]);
}

function trackMeta(pb: PartBuilder, length: number, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    kind: 'track',
    gauge_m: GAUGE,
    rail_head_y_m: TRACK_RAIL_Y,
    length_m: round3(length),
    triangles: pb.triangleCount,
    tris_per_10m: round3((pb.triangleCount / Math.max(0.01, length)) * 10),
    ...extra,
  };
}

// ---------------------------------------------------------------------------------------------
// Straight and curve
// ---------------------------------------------------------------------------------------------
export interface StraightOptions {
  length: number;
  detail: Detail;
  tieSpacing: number;
}

export const trackStraight: KitEntry<StraightOptions> = {
  id: 'rail_track_straight',
  name: 'Track: straight (generator)',
  category: 'rail/track',
  tags: ['track', 'generator'],
  variants: [
    { id: 'far', name: 'Far detail', options: { detail: 'far' } },
    { id: 'long', name: '100 m', options: { length: 100 } },
  ],
  build(o = {}) {
    const length = o.length ?? 20;
    const m = new ModelBuilder('rail_track_straight');
    const pb = new PartBuilder();
    const path = straightPath(length);
    layTrack(pb, path, { detail: o.detail, tieSpacing: o.tieSpacing });
    anchorsFor(m, path);
    m.collider([0, BALLAST_TOP / 2, -length / 2], [BALLAST_TOP_W, BALLAST_TOP, length], 'floor');
    m.add(pb.build('track'));
    return m.finish(trackMeta(pb, length, { detail: o.detail ?? 'near', tie_spacing_m: o.tieSpacing ?? 0.65 }));
  },
};

export interface CurveOptions {
  radius: number;
  angleDeg: number;
  turn: 'left' | 'right';
  detail: Detail;
  tieSpacing: number;
}

export const trackCurve: KitEntry<CurveOptions> = {
  id: 'rail_track_curve',
  name: 'Track: curve (generator)',
  category: 'rail/track',
  tags: ['track', 'generator'],
  variants: [
    { id: 'left', name: 'Left hand', options: { turn: 'left' } },
    { id: 'far', name: 'Far detail', options: { detail: 'far' } },
    { id: 'tight', name: 'Radius 120 m, 45 degrees', options: { radius: 120, angleDeg: 45 } },
  ],
  build(o = {}) {
    const radius = o.radius ?? 300;
    const angle = ((o.angleDeg ?? 10) * Math.PI) / 180;
    const detail = o.detail ?? 'near';
    const m = new ModelBuilder('rail_track_curve');
    const pb = new PartBuilder();
    const path = curvePath(radius, angle, o.turn ?? 'right', detail === 'near' ? 0.05 : 0.15);
    layTrack(pb, path, { detail, tieSpacing: o.tieSpacing });
    anchorsFor(m, path);
    // colliders: one yawed box per segment
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i]!;
      const b = path[i + 1]!;
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      m.collider([(a.x + b.x) / 2, BALLAST_TOP / 2, (a.z + b.z) / 2], [BALLAST_TOP_W, BALLAST_TOP, len], 'floor', -(a.h + b.h) / 2);
    }
    m.add(pb.build('track'));
    const arc = radius * angle;
    return m.finish(trackMeta(pb, arc, { detail, radius_m: radius, angle_deg: o.angleDeg ?? 10, turn: o.turn ?? 'right', segments: path.length - 1 }));
  },
};

// ---------------------------------------------------------------------------------------------
// Turnout
// ---------------------------------------------------------------------------------------------
export interface TurnoutOptions {
  hand: 'left' | 'right';
  /** 0 = straight through, 1 = set for the diverging route. */
  thrown: number;
  detail: Detail;
}

export const trackTurnout: KitEntry<TurnoutOptions> = {
  id: 'rail_track_turnout',
  name: 'Track: turnout with switch stand',
  category: 'rail/track',
  tags: ['track', 'switch', 'interactive'],
  variants: [
    { id: 'left', name: 'Left hand', options: { hand: 'left' } },
    { id: 'thrown', name: 'Set for the diverging route', options: { thrown: 1 } },
  ],
  build(o = {}) {
    const hand = o.hand ?? 'right';
    const sgn = hand === 'right' ? 1 : -1;
    const m = new ModelBuilder('rail_track_turnout');
    const pb = new PartBuilder();
    const len = 24;
    const R = 190;
    const ang = 2 * Math.asin(Math.min(1, (len - 1) / (2 * R))) * 0.5; // a gentle No. 8-ish diverge
    const main = straightPath(len, 2);
    const div = curvePath(R, Math.min(ang * 2, len / R), hand, 0.05);
    // bigger ballast pad under the whole throat
    layTrack(pb, main, { detail: o.detail });
    layTrack(pb, div, { detail: o.detail, ballast: true, ties: false, dy: -0.004 });
    // long switch ties under the throat
    for (let k = 0; k < 18; k++) {
      const z = -6 - k * 0.65;
      const off = Math.max(0, (k * 0.65) ** 2 / (2 * R)) * sgn;
      const w = TIE_LEN + Math.abs(off) + 0.3;
      quadN(pb, [off / 2 - w / 2, TIE_TOP_Y + 0.002, z - TIE_W / 2], [off / 2 + w / 2, TIE_TOP_Y + 0.002, z - TIE_W / 2], [off / 2 + w / 2, TIE_TOP_Y + 0.002, z + TIE_W / 2], [off / 2 - w / 2, TIE_TOP_Y + 0.002, z + TIE_W / 2], RP.tie, [0, 1, 0]);
    }
    // frog block where the inner rails cross
    const frogZ = -16.5;
    const frogX = sgn * (RAIL_X - 0.0);
    boxF(pb, [0.3, 0.17, 1.4], [frogX * 0.95, TIE_TOP_Y + 0.085, frogZ], PAL.ironDark, ['-y']);
    // guard rails opposite the frog
    for (const s of [-1, 1]) boxF(pb, [0.06, 0.14, 2.4], [-sgn * (RAIL_X - 0.09) * (s > 0 ? 1 : 1), TIE_TOP_Y + 0.07, frogZ], PAL.ironDark, ['-y']);
    // points: two tapered switch rails tied together, as one part that pivots at the heel
    const pointsLen = 4.6;
    const pp = new PartBuilder();
    for (const off of [-RAIL_X + 0.08, RAIL_X - 0.08]) boxF(pp, [0.06, RAIL_H - 0.01, pointsLen], [off, RAIL_H / 2, -pointsLen / 2], PAL.steel, ['-y']);
    boxF(pp, [RAIL_X * 2 + 0.2, 0.05, 0.08], [0, 0.03, -pointsLen + 0.2], PAL.iron, ['-y']); // throw rod
    const heelZ = -1.0 - pointsLen;
    const points = m.part('points', pp.build('points'), [0, TIE_TOP_Y, heelZ + pointsLen]);
    const throwRad = 0.016 * sgn;
    points.rotation.y = -(o.thrown ?? 0) * throwRad;
    // switch stand with a lever (part) and a target disc
    const sx = -sgn * 2.4;
    const sz = -1.0 - pointsLen + 0.2;
    boxF(pb, [0.5, 0.1, 0.5], [sx, TIE_TOP_Y + 0.05, sz], PAL.woodDark, ['-y']);
    cylY(pb, 0.07, 1.3, [sx, TIE_TOP_Y + 0.75, sz], PAL.ironDark, 6);
    bar(pb, [sx, TIE_TOP_Y + 0.12, sz], [0, TIE_TOP_Y + 0.05, sz], 0.05, PAL.iron); // connecting rod to the points
    for (const [col, ry] of [[PAL.signRed, 0], [PAL.paintWhite, Math.PI / 2]] as const) {
      pb.push([sx, TIE_TOP_Y + 1.55, sz], [0, ry, 0]);
      pb.prism(0.22, 0.03, 8, [0, 0, 0], col, { rot: [Math.PI / 2, 0, 0] });
      pb.pop();
    }
    const lv = new PartBuilder();
    lv.box([0.06, 0.06, 0.8], [0, 0, 0.4], PAL.iron);
    lv.box([0.08, 0.14, 0.1], [0, 0, 0.8], PAL.signRed);
    const lever = m.part('switch_lever', lv.build('switch_lever'), [sx, TIE_TOP_Y + 0.4, sz]);
    lever.rotation.y = (o.thrown ?? 0) * Math.PI;
    m.anchor('switch_stand', [sx - sgn * 0.6, 0, sz], [0, sgn * Math.PI / 2, 0]);
    m.collider([sx, TIE_TOP_Y + 0.7, sz], [0.3, 1.4, 0.3], 'prop');
    anchorsFor(m, main, 'rail_start', 'rail_end');
    const d = div[div.length - 1]!;
    m.anchor('rail_end_diverging', [d.x, TRACK_RAIL_Y, d.z], [0, -d.h, 0]);
    m.collider([0, BALLAST_TOP / 2, -len / 2], [BALLAST_TOP_W, BALLAST_TOP, len], 'floor');
    m.add(pb.build('track'));
    return m.finish(
      trackMeta(pb, len, {
        hand,
        diverging_radius_m: R,
        diverging_end: [round3(d.x), round3(d.z)],
        diverging_heading_rad: round3(d.h),
        points: { part: 'points', axis: 'y', thrown_rad: round3(-throwRad) },
        lever: { part: 'switch_lever', axis: 'y', thrown_rad: round3(Math.PI) },
      }),
    );
  },
};

// ---------------------------------------------------------------------------------------------
// Diamond crossing
// ---------------------------------------------------------------------------------------------
export const trackDiamond: KitEntry<{ angleDeg: number; detail: Detail }> = {
  id: 'rail_track_diamond',
  name: 'Track: diamond crossing',
  category: 'rail/track',
  tags: ['track'],
  variants: [{ id: 'square', name: 'Square (90 degrees)', options: { angleDeg: 90 } }],
  build(o = {}) {
    const angle = ((o.angleDeg ?? 60) * Math.PI) / 180;
    const m = new ModelBuilder('rail_track_diamond');
    const pb = new PartBuilder();
    const len = 16;
    const a = straightPath(len);
    // the crossing track: rotated about the centre of the first
    const c = -len / 2;
    const bb = straightPath(len).map((p) => {
      const t = p.s - len / 2;
      return { x: Math.sin(angle) * t, z: c - Math.cos(angle) * t, h: angle, s: p.s };
    });
    layTrack(pb, a, { detail: o.detail });
    layTrack(pb, bb, { detail: o.detail, dy: 0.006 });
    // crossing frogs: iron blocks at the four rail intersections
    for (const sa of [-1, 1]) for (const sb of [-1, 1]) {
      const ox = sa * RAIL_X;
      // intersection of rail x = ox (track a) with rail offset sb*RAIL_X of track b
      const t = (ox - sb * RAIL_X * Math.cos(angle)) / Math.sin(angle);
      const z = c - Math.cos(angle) * t - sb * RAIL_X * Math.sin(angle);
      boxF(pb, [0.24, 0.17, 0.5], [ox, TIE_TOP_Y + 0.09, z], PAL.ironDark, ['-y']);
    }
    m.anchor('a_start', [0, TRACK_RAIL_Y, 0], [0, Math.PI, 0]);
    m.anchor('a_end', [0, TRACK_RAIL_Y, -len]);
    const b0 = bb[0]!;
    const b1 = bb[bb.length - 1]!;
    m.anchor('b_start', [b0.x, TRACK_RAIL_Y, b0.z], [0, -angle + Math.PI, 0]);
    m.anchor('b_end', [b1.x, TRACK_RAIL_Y, b1.z], [0, -angle, 0]);
    m.collider([0, BALLAST_TOP / 2, c], [BALLAST_TOP_W, BALLAST_TOP, len], 'floor');
    m.collider([0, BALLAST_TOP / 2, c], [BALLAST_TOP_W, BALLAST_TOP, len], 'floor', -angle);
    m.add(pb.build('track'));
    return m.finish(trackMeta(pb, len * 2, { crossing_angle_deg: o.angleDeg ?? 60 }));
  },
};

// ---------------------------------------------------------------------------------------------
// Buffer stop
// ---------------------------------------------------------------------------------------------
export const bufferStop: KitEntry<{ length: number }> = {
  id: 'rail_track_buffer_stop',
  name: 'Track: buffer stop (end of the line)',
  category: 'rail/track',
  tags: ['track', 'cover'],
  build(o = {}) {
    const len = o.length ?? 8;
    const m = new ModelBuilder('rail_track_buffer_stop');
    const pb = new PartBuilder();
    const path = straightPath(len);
    layTrack(pb, path, {});
    // timber crib at the -Z end: posts, raking struts, a painted beam
    const z = -len + 0.6;
    const y0 = TIE_TOP_Y;
    for (const x of [-RAIL_X, RAIL_X]) {
      boxF(pb, [0.28, 1.15, 0.28], [x, y0 + 0.575, z], PAL.woodDark, ['-y']);
      bar(pb, [x, y0 + 0.9, z + 0.1], [x, y0 + 0.05, z - 1.3], 0.22, PAL.woodDark);
    }
    boxF(pb, [2.4, 0.4, 0.32], [0, y0 + 0.85, z + 0.12], PAL.paintWhite, [], [undefined, undefined, undefined, undefined, PAL.paintWhite]);
    for (let k = 0; k < 4; k++) boxF(pb, [0.3, 0.4, 0.02], [-0.9 + k * 0.6, y0 + 0.85, z + 0.285], PAL.signRed, ['-y', '+y']);
    // a red lamp on a post and a mound of earth behind
    cylY(pb, 0.05, 1.6, [1.3, y0 + 0.8, z - 0.2], PAL.ironDark, 6);
    pb.box([0.25, 0.3, 0.25], [1.3, y0 + 1.75, z - 0.2], PAL.signRed);
    pb.wedge([3.6, 1.1, 2.2], [0, 0.55, -len - 0.3], PAL.adobe, { rot: [0, Math.PI, 0] });
    pb.box([3.6, 1.1, 0.6], [0, 0.55, -len - 1.7], PAL.adobe);
    m.collider([0, y0 + 0.6, z], [2.4, 1.2, 0.6], 'cover_high');
    m.anchor('rail_start', [0, TRACK_RAIL_Y, 0], [0, Math.PI, 0]);
    m.anchor('stop_face', [0, TRACK_RAIL_Y + 0.85 - RAIL_H, z + 0.3], [0, Math.PI, 0]);
    m.add(pb.build('track'));
    return m.finish(trackMeta(pb, len, { stop_z_m: round3(z + 0.3) }));
  },
};

// ---------------------------------------------------------------------------------------------
// Level crossing
// ---------------------------------------------------------------------------------------------
export const levelCrossing: KitEntry<{ roadWidth: number }> = {
  id: 'rail_track_level_crossing',
  name: 'Track: level crossing with crossbucks',
  category: 'rail/track',
  tags: ['track', 'road'],
  build(o = {}) {
    const rw = o.roadWidth ?? 5;
    const len = 12;
    const m = new ModelBuilder('rail_track_level_crossing');
    const pb = new PartBuilder();
    const path = straightPath(len);
    layTrack(pb, path, {});
    const cz = -len / 2;
    // plank decking flush with the rail head: between the rails and outside them
    const top = TRACK_RAIL_Y - 0.01;
    const deck = (x0: number, x1: number) => {
      boxF(pb, [x1 - x0, top - TIE_TOP_Y, rw], [(x0 + x1) / 2, (top + TIE_TOP_Y) / 2, cz], PAL.woodWeathered, ['-y']);
      for (let k = 1; k < 5; k++) quadN(pb, [x0, top + 0.002, cz - rw / 2 + (k * rw) / 5 - 0.02], [x1, top + 0.002, cz - rw / 2 + (k * rw) / 5 - 0.02], [x1, top + 0.002, cz - rw / 2 + (k * rw) / 5 + 0.02], [x0, top + 0.002, cz - rw / 2 + (k * rw) / 5 + 0.02], PAL.woodGrey, [0, 1, 0]);
    };
    deck(-RAIL_X + 0.09, RAIL_X - 0.09);
    deck(-2.4, -RAIL_X - 0.045);
    deck(RAIL_X + 0.045, 2.4);
    // earth ramps down to the road on both sides
    for (const s of [-1, 1]) pb.wedge([rw, top, 2.4], [s * 3.6, top / 2, cz], PAL.adobe, { rot: [0, (s * Math.PI) / 2, 0] });
    m.collider([0, top / 2, cz], [4.8, top, rw], 'floor');
    // crossbuck signs, one each side of the road, on opposite corners
    for (const [sx, sz] of [[-3.2, cz + rw / 2 + 0.6], [3.2, cz - rw / 2 - 0.6]] as const) {
      const face: 1 | -1 = sx < 0 ? 1 : -1;
      cylY(pb, 0.07, 3.0, [sx, 1.5, sz], PAL.paintWhite, 6);
      for (const r of [0.6, -0.6]) {
        pb.push([sx, 2.7, sz + face * 0.09], [0, sx < 0 ? -Math.PI / 2 : Math.PI / 2, r]);
        pb.box([1.9, 0.3, 0.04], [0, 0, 0], PAL.paintWhite);
        drawTextLite(pb, r > 0 ? 'RAILROAD' : 'CROSSING', { height: 0.17, center: [0, 0, -0.025], color: PAL.ink, maxWidth: 1.7 });
        drawTextLite(pb, r > 0 ? 'RAILROAD' : 'CROSSING', { height: 0.17, center: [0, 0, 0.025], color: PAL.ink, maxWidth: 1.7, facing: 'back' });
        pb.pop();
      }
      m.collider([sx, 1.5, sz], [0.15, 3.0, 0.15], 'prop');
    }
    m.anchor('rail_start', [0, TRACK_RAIL_Y, 0], [0, Math.PI, 0]);
    m.anchor('rail_end', [0, TRACK_RAIL_Y, -len]);
    m.anchor('road_left', [-4.8, 0, cz], [0, Math.PI / 2, 0]);
    m.anchor('road_right', [4.8, 0, cz], [0, -Math.PI / 2, 0]);
    m.add(pb.build('track'));
    return m.finish(trackMeta(pb, len, { road_width_m: rw }));
  },
};

