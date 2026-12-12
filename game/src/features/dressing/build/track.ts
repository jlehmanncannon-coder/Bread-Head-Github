/**
 * Track geometry for one tile's arc-length ranges. Ties sit at global multiples of the tie spacing and
 * rails run exactly from range start to range end, so neighbouring tiles join without a gap.
 *
 *   near: ballast (with fill skirts down to the ground), ties, rails, plank crossings, deck timbers on
 *         spans, guard rails, buffer stops, cable rollers on the incline
 *   mid:  ballast ribbon and a dark tie band per track (one ribbon per line, from the centreline)
 *   far:  one wide dark ribbon per line, so the railway is the strongest line in the landscape
 */
import { F_INCLINE, F_PLANKS, F_SPAN, pointAt, sampleAt, type RailPath } from '../plan/rail';
import type { TrackRange } from '../plan/types';
import { COLORS, type BuildCtx } from './ctx';
import { shade } from './sink';

type Q = { x: number; y: number; z: number; tx: number; tz: number };
/**
 * One face of a ribbon between stations a and b: the cross-section edge from (o0, y0) to (o1, y1),
 * o measured to the right of travel, y up from the bed. The face's outside is on the LEFT of that
 * edge (walk the top from -o to +o, outer faces downward on the right, upward on the left).
 */
export function rib(ctx: BuildCtx, a: Q, b: Q, o0: number, y0: number, o1: number, y1: number, hex: number): void {
  const P = (q: Q, o: number, y: number): [number, number, number] => [q.x - q.tz * o, q.y + y, q.z + q.tx * o];
  ctx.sink.quad(P(a, o0, y0), P(a, o1, y1), P(b, o1, y1), P(b, o0, y0), hex);
}

/** Height of the tie tops above the bed (the terrain / deck line). Rails sit on them. */
export const TIE_TOP = 0.36;
export const RAIL_H = 0.14;

/** Arc positions from s0 to s1 through every interior sample. */
function stations(p: RailPath, s0: number, s1: number, step = 0): number[] {
  const out = [s0];
  if (step > 0) {
    for (let s = Math.ceil(s0 / step) * step; s < s1; s += step) if (s > s0 + 0.05) out.push(s);
  } else {
    for (let i = sampleAt(p, s0) + 1; i < p.n && p.s[i] < s1; i++) if (p.s[i] > s0 + 0.05) out.push(p.s[i]);
  }
  if (s1 - out[out.length - 1] > 0.02) out.push(s1);
  return out;
}

export function buildTrackNear(ctx: BuildCtx, paths: RailPath[], ranges: TrackRange[]): void {
  const k = ctx.sink;
  for (const r of ranges) {
    const p = paths[r.path];
    const half = p.gauge / 2;
    const siding = p.role === 'siding';
    const bTop = siding ? 0.2 : 0.22;
    const hw = half + 0.72; // ballast top half width
    const toe = hw + 0.75;
    const st = stations(p, r.s0, r.s1);
    const pts = st.map((s) => pointAt(p, s));
    const flagOf = (q: { i: number }) => p.flags[q.i] | p.flags[Math.min(p.n - 1, q.i + 1)];

    // ballast, with skirts down to lower ground (embankment look); none on spans
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j], b = pts[j + 1];
      if ((flagOf(a) & F_SPAN) && (flagOf(b) & F_SPAN)) continue;
      rib(ctx, a, b, -hw, bTop, hw, bTop, shade(COLORS.ballast, ((j * 7) % 5) * 0.01));
      rib(ctx, a, b, hw, bTop, toe, -0.12, COLORS.ballastSide);
      rib(ctx, a, b, -toe, -0.12, -hw, bTop, COLORS.ballastSide);
      for (const sgn of [1, -1]) {
        const ga = ctx.h(a.x - a.tz * toe * sgn, a.z + a.tx * toe * sgn), gb = ctx.h(b.x - b.tz * toe * sgn, b.z + b.tx * toe * sgn);
        const da = a.y - 0.12 - ga, db = b.y - 0.12 - gb;
        if (da < 0.15 && db < 0.15) continue;
        // fill slope: from the toe down and out at 1:1.4 to the ground
        const oa = toe + Math.max(0, da) * 1.4, ob = toe + Math.max(0, db) * 1.4;
        const P = (q: typeof a, o: number, y: number): [number, number, number] => [q.x - q.tz * o, y, q.z + q.tx * o];
        const A = P(a, toe * sgn, a.y - 0.12), B = P(b, toe * sgn, b.y - 0.12);
        const D = P(a, oa * sgn, Math.min(a.y - 0.12, ctx.h(a.x - a.tz * oa * sgn, a.z + a.tx * oa * sgn)) - 0.1);
        const C = P(b, ob * sgn, Math.min(b.y - 0.12, ctx.h(b.x - b.tz * ob * sgn, b.z + b.tx * ob * sgn)) - 0.1);
        if (sgn > 0) k.quad(A, D, C, B, COLORS.ballastDark); else k.quad(D, A, B, C, COLORS.ballastDark);
      }
    }

    // ties at global multiples of the spacing
    const spacing = p.gauge < 1.2 ? 0.7 : 0.75;
    const tieL = p.gauge < 1.2 ? 1.9 : 2.6;
    for (let s = Math.ceil(r.s0 / spacing) * spacing; s < r.s1; s += spacing) {
      const q = pointAt(p, s);
      const span = (flagOf(q) & F_SPAN) !== 0;
      const yaw = Math.atan2(-q.tx, -q.tz);
      const n = Math.round(s / spacing);
      const col = shade(COLORS.tie, (((n * 2654435761) >>> 0) % 7 - 3) * 0.025);
      k.box(q.x, q.y + TIE_TOP - 0.08, q.z, span ? tieL + 0.5 : tieL, 0.16, 0.24, yaw, col, 8);
    }

    // rails (and guard timbers on spans, planks at road crossings)
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j], b = pts[j + 1];
      const span = (flagOf(a) & F_SPAN) !== 0;
      for (const sgn of [1, -1]) {
        const o = (half + 0.035) * sgn;
        const y0 = TIE_TOP, y1 = TIE_TOP + RAIL_H, w = 0.035;
        rib(ctx, a, b, o - w, y1, o + w, y1, COLORS.railTop);
        rib(ctx, a, b, o + w, y1, o + w, y0, COLORS.railSide);
        rib(ctx, a, b, o - w, y0, o - w, y1, COLORS.railSide);
        if (span) {
          // guard timber outside each rail, a stringer under the ties
          const g = (half + 0.55) * sgn;
          rib(ctx, a, b, g - 0.1, y1 - 0.02, g + 0.1, y1 - 0.02, COLORS.timberDark);
          if (sgn > 0) rib(ctx, a, b, g + 0.1, y1 - 0.02, g + 0.1, y0, shade(COLORS.timberDark, -0.1)); else rib(ctx, a, b, g - 0.1, y0, g - 0.1, y1 - 0.02, shade(COLORS.timberDark, -0.1));
          const sx = half * sgn;
          rib(ctx, a, b, sx + 0.18, TIE_TOP - 0.16, sx + 0.18, TIE_TOP - 0.7, COLORS.timberDark);
          rib(ctx, a, b, sx - 0.18, TIE_TOP - 0.7, sx - 0.18, TIE_TOP - 0.16, COLORS.timberDark);
          rib(ctx, a, b, sx + 0.18, TIE_TOP - 0.7, sx - 0.18, TIE_TOP - 0.7, shade(COLORS.timberDark, -0.25));
        }
      }
      if (flagOf(a) & F_PLANKS) {
        const yp = TIE_TOP + RAIL_H - 0.01;
        for (const [o0, o1] of [[-half + 0.08, half - 0.08], [half + 0.12, half + 0.9], [-half - 0.9, -half - 0.12]]) {
          rib(ctx, a, b, o0, yp, o1, yp, COLORS.timberGrey);
          rib(ctx, a, b, o1, yp, o1, TIE_TOP, shade(COLORS.timberGrey, -0.15));
          rib(ctx, a, b, o0, TIE_TOP, o0, yp, shade(COLORS.timberGrey, -0.15));
        }
      }
      if (flagOf(a) & F_INCLINE) rib(ctx, a, b, -0.025, TIE_TOP + 0.1, 0.025, TIE_TOP + 0.1, COLORS.ironDark);
    }
    if (p.flags[sampleAt(p, (r.s0 + r.s1) / 2)] & F_INCLINE) {
      for (let s = Math.ceil(r.s0 / 6) * 6; s < r.s1; s += 6) {
        const q = pointAt(p, s);
        k.box(q.x, q.y + TIE_TOP + 0.05, q.z, 0.3, 0.1, 0.12, Math.atan2(-q.tx, -q.tz), COLORS.iron);
      }
    }

    // buffer stops where the line ends in nothing
    for (const [end, s] of [[0, 0], [1, p.length]] as const) {
      if (!p.stops[end] || s < r.s0 - 0.01 || s > r.s1 + 0.01) continue;
      const q = pointAt(p, end === 0 ? Math.min(p.length, 1.2) : Math.max(0, p.length - 1.2));
      const dir = end === 0 ? -1 : 1;
      bufferStop(ctx, q.x, q.y, q.z, q.tx * dir, q.tz * dir, p.gauge);
    }
  }
}

/** Timber buffer stop facing back along the track (dx, dz = direction the train would hit it). */
export function bufferStop(ctx: BuildCtx, x: number, y: number, z: number, dx: number, dz: number, gauge: number): void {
  const k = ctx.sink;
  const yaw = Math.atan2(-dx, -dz); // local X across the track
  const w = gauge + 0.9;
  const yb = y + TIE_TOP;
  // two raking struts, a post pair and the painted beam
  for (const s of [-1, 1]) {
    const ox = -dz * (gauge / 2) * s, oz = dx * (gauge / 2) * s;
    k.beam([x + ox - dx * 2.2, yb, z + oz - dz * 2.2], [x + ox, yb + 1.0, z + oz], 0.22, 0.22, COLORS.timberDark);
    k.box(x + ox, yb + 0.55, z + oz, 0.25, 1.1, 0.25, yaw, COLORS.timberDark, 8);
  }
  k.box(x, yb + 0.95, z, w, 0.35, 0.3, yaw, COLORS.signRed, 8, shade(COLORS.signRed, 0.1));
  k.box(x + dx * 0.16, yb + 0.95, z + dz * 0.16, 0.5, 0.2, 0.04, yaw, COLORS.paintWhite, 8);
  ctx.col(x, yb + 0.6, z, w, 1.2, 0.5, yaw, 'cover_low', 'wood');
}

/** Mid ribbon (per line centre, so double track is one ribbon). */
export function buildTrackMid(ctx: BuildCtx, centres: RailPath[], ranges: TrackRange[], sidings: RailPath[], sidingRanges: TrackRange[], double: (c: RailPath) => boolean): void {
  const k = ctx.sink;
  for (const r of ranges) {
    const c = centres[r.path];
    const dbl = double(c);
    const hw = dbl ? 3.6 : 1.6 + c.gauge / 2;
    const st = stations(c, r.s0, r.s1, 6);
    const pts = st.map((s) => pointAt(c, s));
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j], b = pts[j + 1];
      const span = (c.flags[a.i] & F_SPAN) !== 0;
      if (!span) {
        rib(ctx, a, b, -hw, 0.18, hw, 0.18, COLORS.ballast);
        rib(ctx, a, b, hw, 0.18, hw + 0.8, -0.15, COLORS.ballastSide);
        rib(ctx, a, b, -hw - 0.8, -0.15, -hw, 0.18, COLORS.ballastSide);
      }
      for (const off of dbl ? [2, -2] : [0]) {
        const tw = c.gauge < 1.2 ? 0.95 : 1.3;
        rib(ctx, a, b, off - tw, 0.34, off + tw, 0.34, COLORS.tie);
        if (span) {
          rib(ctx, a, b, off + tw, 0.34, off + tw, -0.3, COLORS.timberDark);
          rib(ctx, a, b, off - tw, -0.3, off - tw, 0.34, COLORS.timberDark);
        }
      }
    }
  }
  for (const r of sidingRanges) {
    const p = sidings[r.path];
    if (p.role !== 'siding') continue;
    const st = stations(p, r.s0, r.s1, 8);
    const pts = st.map((s) => pointAt(p, s));
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j], b = pts[j + 1];
      rib(ctx, a, b, -1.25, 0.3, 1.25, 0.3, COLORS.tie);
    }
  }
}

/** Far ribbon: wide and dark, lifted a little; coarse steps. */
export function buildTrackFar(ctx: BuildCtx, centres: RailPath[], ranges: TrackRange[], double: (c: RailPath) => boolean): void {
  const k = ctx.sink;
  for (const r of ranges) {
    const c = centres[r.path];
    const hw = double(c) ? 4.6 : 2.6;
    const st = stations(c, r.s0, r.s1, 16);
    const pts = st.map((s) => pointAt(c, s));
    for (let j = 0; j < pts.length - 1; j++) {
      const a = pts[j], b = pts[j + 1];
      rib(ctx, a, b, -hw * 0.55, 0.5, hw * 0.55, 0.5, 0x4d3f34);
      rib(ctx, a, b, hw * 0.55, 0.5, hw, 0.35, COLORS.ballastSide);
      rib(ctx, a, b, -hw, 0.35, -hw * 0.55, 0.5, COLORS.ballastSide);
    }
  }
}
