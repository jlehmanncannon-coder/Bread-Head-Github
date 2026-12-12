/**
 * Railway planning: track paths (with double track, passing sidings and turnouts), the height of the
 * rail bed along them, spans that need a bridge or trestle, tunnels, cuttings, and the lineside pieces
 * (telegraph poles, mile posts, whistle boards, crossbucks, water towers, section houses, buffer stops).
 *
 * Track follows the same centripetal Catmull-Rom centreline the terrain flattens. The bed height is the
 * terrain under the centreline, except over spans (where the terrain drops away under the authored
 * formation, or water runs) which get a straight deck line, lifted above the water if the data's deck
 * would be under it.
 */
import { atControl, sampleCatmullRomParam } from '../../../sim/spline';
import type { Point2 } from '../../../sim/worldDef';
import type { Ground } from './ground';
import type { TRailLine, TStructure, Territory, XZ } from './data';
import type { Piece, SmokeSource } from './types';
import { hashString } from './rng';

export const STEP = 2;
export const F_SPAN = 1;
export const F_TUNNEL = 2;
export const F_PLANKS = 4;
export const F_INCLINE = 8;

export type SpanKind = 'timber_trestle' | 'pile_trestle' | 'girder' | 'truss' | 'viaduct' | 'stone_arch' | 'swing';

export interface RailPath {
  id: string;
  line: string;
  company: string;
  /** Rail gauge in metres. */
  gauge: number;
  role: 'track' | 'siding';
  n: number;
  xs: Float64Array; zs: Float64Array; s: Float64Array; y: Float64Array;
  /** Unit tangent per sample. */
  tx: Float32Array; tz: Float32Array;
  flags: Uint8Array;
  length: number;
  /** Buffer stop at the start / end of the path. */
  stops: [boolean, boolean];
}

export interface Span {
  line: string;
  /** Index of the line's centreline in RailPlan.centres. */
  centre: number;
  s0: number; s1: number;
  kind: SpanKind;
  name: string;
  /** Deck height above the lowest ground or water under it. */
  height: number;
  wet: boolean;
  /** Metres the deck had to be raised above the data's formation to clear the water. */
  lift: number;
  /** The world-data structure this span answers, if any. */
  data?: TStructure;
  double: boolean;
  gauge: number;
}

export interface Tunnel { line: string; centre: number; s0: number; s1: number; name: string; double: boolean }

export interface RailPlan {
  /** One centreline per line (index matches `lines`). Used for structures and lineside pieces. */
  centres: RailPath[];
  lines: TRailLine[];
  /** Every track to lay: running lines (two per double-track line) and sidings. */
  paths: RailPath[];
  spans: Span[];
  tunnels: Tunnel[];
  pieces: Piece[];
  smoke: SmokeSource[];
  /** Problems found in the world data (for the report and the lab). */
  problems: string[];
}

const MILE = 1609.34;

function makePath(id: string, line: TRailLine, role: RailPath['role'], pts: Point2[], y: number[], flags: number[]): RailPath {
  const n = pts.length;
  const xs = new Float64Array(n), zs = new Float64Array(n), s = new Float64Array(n), yy = new Float64Array(y);
  const tx = new Float32Array(n), tz = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    xs[i] = pts[i][0]; zs[i] = pts[i][1];
    if (i > 0) s[i] = s[i - 1] + Math.hypot(xs[i] - xs[i - 1], zs[i] - zs[i - 1]);
  }
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    let dx = xs[b] - xs[a], dz = zs[b] - zs[a];
    const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    tx[i] = dx; tz[i] = dz;
  }
  return {
    id, line: line.id, company: line.company, gauge: line.gauge_mm / 1000, role, n, xs, zs, s, y: yy, tx, tz,
    flags: new Uint8Array(flags), length: s[n - 1], stops: [false, false],
  };
}

/** Index of the sample at or just before arc length `s` (binary search). */
export function sampleAt(p: RailPath, s: number): number {
  let lo = 0, hi = p.n - 1;
  if (s <= 0) return 0;
  if (s >= p.s[hi]) return hi - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (p.s[mid] <= s) lo = mid; else hi = mid;
  }
  return lo;
}

/** Interpolated position, bed height and tangent at arc length s. */
export function pointAt(p: RailPath, s: number): { x: number; z: number; y: number; tx: number; tz: number; i: number } {
  const i = sampleAt(p, s);
  const j = Math.min(p.n - 1, i + 1);
  const d = p.s[j] - p.s[i];
  const t = d > 0 ? Math.min(1, Math.max(0, (s - p.s[i]) / d)) : 0;
  let tx = p.xs[j] - p.xs[i], tz = p.zs[j] - p.zs[i];
  const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
  return { x: p.xs[i] + (p.xs[j] - p.xs[i]) * t, z: p.zs[i] + (p.zs[j] - p.zs[i]) * t, y: p.y[i] + (p.y[j] - p.y[i]) * t, tx, tz, i };
}

/** Nearest arc length on a path to (x, z) and the distance. */
export function project(p: RailPath, x: number, z: number): { s: number; d: number } {
  let best = Infinity, bs = 0;
  for (let i = 0; i < p.n - 1; i++) {
    const ax = p.xs[i], az = p.zs[i], dx = p.xs[i + 1] - ax, dz = p.zs[i + 1] - az;
    const l2 = dx * dx + dz * dz;
    let t = l2 > 0 ? ((x - ax) * dx + (z - az) * dz) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const ex = ax + dx * t - x, ez = az + dz * t - z;
    const d2 = ex * ex + ez * ez;
    if (d2 < best) { best = d2; bs = p.s[i] + (p.s[i + 1] - p.s[i]) * t; }
  }
  return { s: bs, d: Math.sqrt(best) };
}

/** Offset copy of a path (positive = left of travel, i.e. along (-tz, tx)). `off(s)` may vary. */
function offsetPath(src: RailPath, id: string, line: TRailLine, role: RailPath['role'], i0: number, i1: number, off: (s: number) => number): RailPath {
  const pts: Point2[] = [], y: number[] = [], fl: number[] = [];
  for (let i = i0; i <= i1; i++) {
    const o = off(src.s[i]);
    pts.push([src.xs[i] - src.tz[i] * o, src.zs[i] + src.tx[i] * o]);
    y.push(src.y[i]);
    fl.push(src.flags[i]);
  }
  return makePath(id, line, role, pts, y, fl);
}

const smooth01 = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

function chooseSpanKind(len: number, height: number, wet: boolean, hint: string | undefined): SpanKind {
  if (hint === 'swing_bridge') return 'swing';
  if (hint === 'stone_arch' && len < 60) return 'stone_arch';
  if (hint === 'pile_trestle' || (wet && height < 8 && len > 150)) return 'pile_trestle';
  if (wet) {
    if (hint === 'steel_truss' || len > 70) return 'truss';
    if (height > 18 && len > 60) return 'viaduct';
    if (hint === 'timber_trestle' && height < 25) return 'timber_trestle';
    return 'girder';
  }
  if (height > 25 || hint === 'iron_viaduct' && height > 14) return 'viaduct';
  return 'timber_trestle';
}

export function planRail(g: Ground, world: Territory): RailPlan {
  const plan: RailPlan = { centres: [], lines: [], paths: [], spans: [], tunnels: [], pieces: [], smoke: [], problems: [] };
  const lines = world.rails.lines.filter((l) => l.class !== 'streetcar' && l.polyline.length >= 2);
  const W = world.bounds;

  for (const line of lines) {
    const ci = plan.centres.length;
    const ctrl: Point2[] = line.polyline.map((p) => [p[0], p[1]]);
    const elev = line.polyline.map((p) => p[2] ?? g.height(p[0], p[1]));
    const { pts, u } = sampleCatmullRomParam(ctrl, STEP);
    const n = pts.length;
    const T = new Float64Array(n), F = new Float64Array(n), Wt = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const [x, z] = pts[i];
      T[i] = g.height(x, z);
      F[i] = atControl(elev, u[i]);
      Wt[i] = g.water(x, z);
    }
    // cumulative arc length
    const S = new Float64Array(n);
    for (let i = 1; i < n; i++) S[i] = S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);

    // 1. lift: the deck must clear water by 1.5 m; ramp the lift in at 1.5 %
    const need = new Float64Array(n);
    for (let i = 0; i < n; i++) if (Wt[i] > T[i] - 0.05) need[i] = Math.max(0, Wt[i] + 1.5 - F[i]);
    const lift = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      if (need[i] <= 0) continue;
      const ramp = Math.max(40, need[i] / 0.015);
      for (let j = i; j >= 0 && S[i] - S[j] <= ramp; j--) lift[j] = Math.max(lift[j], need[i] * (1 - (S[i] - S[j]) / ramp));
      for (let j = i; j < n && S[j] - S[i] <= ramp; j++) lift[j] = Math.max(lift[j], need[i] * (1 - (S[j] - S[i]) / ramp));
    }
    // smooth the lift plateau edges
    const L = new Float64Array(n);
    for (let i = 0; i < n; i++) L[i] = F[i] + lift[i];

    // 2. spans: ground falls away under the formation, or water runs under it
    const inSpan = new Uint8Array(n);
    for (let i = 0; i < n; i++) if (L[i] - T[i] > 1.6 || Wt[i] > T[i] - 0.05) inSpan[i] = 1;
    // bridge short dry breaks (< 12 m), drop tiny dry dips (< 6 m)
    const runs: [number, number][] = [];
    for (let i = 0; i < n;) {
      if (!inSpan[i]) { i++; continue; }
      let j = i;
      while (j + 1 < n && inSpan[j + 1]) j++;
      runs.push([i, j]);
      i = j + 1;
    }
    const merged: [number, number][] = [];
    for (const r of runs) {
      const last = merged[merged.length - 1];
      if (last && S[r[0]] - S[last[1]] < 12) last[1] = r[1]; else merged.push([r[0], r[1]]);
    }
    const spanRuns = merged.filter(([a, b]) => {
      if (S[b] - S[a] >= 6) return true;
      for (let i = a; i <= b; i++) if (Wt[i] > T[i] - 0.05) return true;
      return false;
    }).map(([a, b]) => [Math.max(0, a - 2), Math.min(n - 1, b + 2)] as [number, number]);

    const y = new Float64Array(n);
    const flags = new Uint8Array(n);
    for (let i = 0; i < n; i++) y[i] = Math.max(T[i], L[i]);
    for (const [a, b] of spanRuns) {
      // straight-ish deck: the formation (+lift), never dipping below the abutment line by more than its sag
      for (let i = a; i <= b; i++) { y[i] = L[i]; flags[i] |= F_SPAN; }
    }
    if (line.class === 'incline') for (let i = 0; i < n; i++) flags[i] |= F_INCLINE;

    const centre = makePath(`${line.id}#centre`, line, 'track', pts, Array.from(y), Array.from(flags));
    plan.centres.push(centre);
    plan.lines.push(line);
    const scale = line.length_m > 0 ? centre.length / line.length_m : 1;
    const double = !!line.double_track;

    // 3. spans as structures, matched to the world data
    const dataSpans = line.structures.filter((s) => s.type === 'bridge' || s.type === 'trestle');
    const used = new Set<TStructure>();
    for (const [a, b] of spanRuns) {
      let wet = false, low = Infinity;
      for (let i = a; i <= b; i++) {
        if (Wt[i] > T[i] - 0.05) wet = true;
        low = Math.min(low, Math.max(T[i], Wt[i] > -1e9 ? Wt[i] : -Infinity));
      }
      let deckMid = 0;
      for (let i = a; i <= b; i++) deckMid = Math.max(deckMid, y[i]);
      const height = deckMid - low;
      let liftMax = 0;
      for (let i = a; i <= b; i++) liftMax = Math.max(liftMax, lift[i]);
      // match a data structure whose position projects into (or near) this run
      let data: TStructure | undefined;
      let bestD = 60;
      for (const ds of dataSpans) {
        const pr = project(centre, ds.pos[0], ds.pos[1]);
        const d = pr.s < S[a] ? S[a] - pr.s : pr.s > S[b] ? pr.s - S[b] : 0;
        if (pr.d < 40 && d < bestD) { bestD = d; data = ds; }
      }
      if (data) used.add(data);
      const len = S[b] - S[a];
      const kind = chooseSpanKind(len, height, wet, data?.kind);
      const km = (S[a] / 1000).toFixed(1);
      const name = data?.name ?? `${kind === 'viaduct' ? 'Viaduct' : wet ? 'Bridge' : 'Trestle'} at km ${km} (${line.name})`;
      plan.spans.push({ line: line.id, centre: ci, s0: S[a], s1: S[b], kind, name, height, wet, lift: liftMax, data, double, gauge: line.gauge_mm / 1000 });
      if (liftMax > 0.5) plan.problems.push(`${name}: the data's deck (${(deckMid - liftMax).toFixed(1)} m) is ${liftMax.toFixed(1)} m too low for the water under it; dressing raises the track with ${Math.round(Math.max(40, liftMax / 0.015))} m ramps.`);
      if (!data) plan.problems.push(`${line.id}: unlisted ${wet ? 'water crossing' : 'gap'} at km ${km} (${len.toFixed(0)} m, ${height.toFixed(1)} m high): dressed as ${kind}.`);
    }
    for (const ds of dataSpans) {
      if (used.has(ds)) continue;
      const pr = project(centre, ds.pos[0], ds.pos[1]);
      // measure the ground beside the line: a buried trestle shows as a deep valley either side
      const p = pointAt(centre, pr.s);
      let side = 0;
      for (const o of [30, 45]) side = Math.max(side, p.y - (g.height(p.x - p.tz * o, p.z + p.tx * o) + g.height(p.x + p.tz * o, p.z - p.tx * o)) / 2);
      plan.problems.push(`${ds.name} (${line.id}): no gap under the track at the data position; the terrain's rail flatten fills it${side > 5 ? ` (the valley beside it is ${side.toFixed(0)} m deep)` : ''}. Dressed as an embankment with a timber crib face.`);
      // a timber-crib face on the fill so the named structure still reads
      const half = Math.min(ds.length_m, 400) / 2;
      for (let s = pr.s - half; s < pr.s + half; s += 6) {
        if (s < 0 || s > centre.length) continue;
        const q = pointAt(centre, s);
        for (const side2 of [-1, 1]) {
          const off = (double ? 6.5 : 5) * side2;
          const x = q.x - q.tz * off, z = q.z + q.tx * off;
          const drop = q.y - g.height(x, z);
          if (drop < 1.2) continue;
          plan.pieces.push({ kind: 'crib', x, z, y: g.height(x, z), yaw: Math.atan2(-q.tz * side2, q.tx * side2), seed: hashString(`${ds.name}${s}${side2}`), r: 3, p: { len: 6, h: Math.min(drop + 0.3, 12), lean: side2 }, upTo: 1, src: line.id });
        }
      }
    }

    // 4. tunnels and cuttings from the data
    for (const st of line.structures) {
      if (st.type !== 'tunnel' && st.type !== 'cutting') continue;
      const pr = project(centre, st.pos[0], st.pos[1]);
      const s0 = Math.max(0, pr.s - st.length_m / 2), s1 = Math.min(centre.length, pr.s + st.length_m / 2);
      if (st.type === 'tunnel') {
        plan.tunnels.push({ line: line.id, centre: ci, s0, s1, name: st.name, double });
        for (let i = sampleAt(centre, s0); i <= sampleAt(centre, s1) + 1 && i < n; i++) centre.flags[i] |= F_TUNNEL;
      } else {
        // retaining timbers where the cutting walls stand above the bed
        for (let s = s0; s < s1; s += 4.5) {
          const q = pointAt(centre, s);
          for (const side of [-1, 1]) {
            const off = (double ? 6 : 4.6) * side;
            const x = q.x - q.tz * off, z = q.z + q.tx * off;
            const wall = g.height(q.x - q.tz * (off + side * 3), q.z + q.tx * (off + side * 3)) - q.y;
            if (wall < 1.2) continue;
            plan.pieces.push({ kind: 'crib_wall', x, z, y: q.y, yaw: Math.atan2(-q.tz * side, q.tx * side), seed: hashString(`${st.name}${s}${side}`), r: 2.5, p: { len: 4.6, h: Math.min(wall + 0.2, 3.2) }, upTo: 1, src: line.id });
          }
        }
      }
    }
    // tunnel flags reach the centre path's samples; record portal pieces
    for (const t of plan.tunnels.filter((t) => t.line === line.id)) {
      for (const [s, dir] of [[t.s0, 1], [t.s1, -1]] as const) {
        const q = pointAt(centre, s);
        const yaw = Math.atan2(q.tx * dir, q.tz * dir); // front (-Z) faces out of the tunnel
        plan.pieces.push({ kind: 'portal', x: q.x, z: q.z, y: q.y, yaw, seed: hashString(t.name + dir), r: 12, text: [t.name.toUpperCase()], p: { double }, upTo: 2, src: line.id });
      }
    }

    // 5. running tracks
    if (double) {
      for (const [side, off] of [['up', 2], ['down', -2]] as const) {
        const p = offsetPath(centre, `${line.id}#${side}`, line, 'track', 0, n - 1, () => off);
        plan.paths.push(p);
      }
    } else {
      plan.paths.push(offsetPath(centre, `${line.id}#main`, line, 'track', 0, n - 1, () => 0));
    }
    const running = plan.paths.slice(double ? -2 : -1);

    // 6. passing sidings with turnouts at both ends
    for (const sd of line.sidings) {
      const sc = sd.chainage_m * scale;
      let a = Math.max(0, sc - sd.length_m / 2), b = Math.min(centre.length, sc + sd.length_m / 2);
      if (b - a < 80) { a = Math.max(0, sc - 60); b = Math.min(centre.length, sc + 60); }
      let i0 = sampleAt(centre, a), i1 = Math.min(n - 1, sampleAt(centre, b) + 1);
      // never run a siding over a bridge or into a tunnel
      let bad = -1;
      for (let i = i0; i <= i1; i++) if (centre.flags[i] & (F_SPAN | F_TUNNEL)) { bad = i; break; }
      if (bad >= 0) {
        // keep the longer clean side
        let lo = bad, hi = bad;
        while (lo > i0 && !(centre.flags[lo - 1] & (F_SPAN | F_TUNNEL))) lo--;
        while (hi < i1 && !(centre.flags[hi + 1] & (F_SPAN | F_TUNNEL))) hi++;
        if (bad - i0 > i1 - bad) i1 = bad - 15; else i0 = bad + 15;
        if (i1 - i0 < 40) continue;
      }
      const sa = centre.s[i0], sb = centre.s[i1];
      const base = double ? 6.2 : 4.3;
      const mid = pointAt(centre, (sa + sb) / 2);
      const sideOk = (sgn: number) => g.clearance(mid.x - mid.tz * (base + 2) * sgn, mid.z + mid.tx * (base + 2) * sgn, 'road') > 1 && !g.wet(mid.x - mid.tz * base * sgn, mid.z + mid.tx * base * sgn);
      const sgn = sideOk(1) ? 1 : sideOk(-1) ? -1 : 0;
      if (!sgn) continue;
      const atStart = sa < 1, atEnd = sb > centre.length - 1;
      const ramp = 34;
      const off = (s: number) => {
        let k = 1;
        if (!atStart) k = Math.min(k, smooth01((s - sa) / ramp));
        if (!atEnd) k = Math.min(k, smooth01((sb - s) / ramp));
        return (double ? 2 + (base - 2) * k : base * k) * sgn;
      };
      const sp = offsetPath(centre, `${line.id}#siding:${sd.name}`, line, 'siding', i0, i1, off);
      sp.stops = [atStart, atEnd];
      plan.paths.push(sp);
      // switch stands beside each turnout
      for (const [s, ok] of [[sa, !atStart], [sb, !atEnd]] as const) {
        if (!ok) continue;
        const q = pointAt(centre, s);
        const o = -(double ? 4.6 : 2.6) * sgn;
        plan.pieces.push({ kind: 'switch_stand', x: q.x - q.tz * o, z: q.z + q.tx * o, y: q.y, yaw: Math.atan2(-q.tx, -q.tz), seed: hashString(sd.name + s), r: 0.6, src: line.id });
      }
    }

    // 7. buffer stops where a line ends in nothing
    const endNear = (x: number, z: number) => {
      if (x < W.x_min_m + 30 || x > W.x_max_m - 30 || z < W.z_min_m + 30 || z > W.z_max_m - 30) return true;
      for (const other of lines) {
        if (other === line) continue;
        for (const q of other.polyline) if (Math.hypot(q[0] - x, q[1] - z) < 40) return true;
      }
      return false;
    };
    const first = line.polyline[0], last = line.polyline[line.polyline.length - 1];
    const stopStart = !endNear(first[0], first[1]), stopEnd = !endNear(last[0], last[1]);
    for (const p of running) p.stops = [stopStart, stopEnd];
  }

  // 8. lineside pieces
  for (let ci = 0; ci < plan.centres.length; ci++) {
    const c = plan.centres[ci], line = plan.lines[ci];
    const double = !!line.double_track;
    const rng = hashString(line.id);
    const isIncline = line.class === 'incline';
    const scale = line.length_m > 0 ? c.length / line.length_m : 1;
    const flagAt = (s: number) => c.flags[sampleAt(c, s)] | c.flags[Math.min(c.n - 1, sampleAt(c, s) + 1)];

    // telegraph poles every 50 m, left side preferred, wires to the next pole
    if (!isIncline) {
      const poles: { x: number; z: number; y: number; s: number }[] = [];
      const off0 = double ? 9.5 : 7.5;
      for (let s = 20; s < c.length - 10; s += 50) {
        if (flagAt(s) & (F_TUNNEL | F_SPAN)) continue;
        const q = pointAt(c, s);
        let placed = false;
        for (const sgn of [1, -1]) {
          const x = q.x - q.tz * off0 * sgn, z = q.z + q.tx * off0 * sgn;
          if (!g.free(x, z, 0.3, { road: 0.8, rail: 0.5, pad: 0, slope: 1.2 })) continue;
          poles.push({ x, z, y: g.height(x, z), s });
          placed = true;
          break;
        }
        if (!placed) poles.push({ x: NaN, z: NaN, y: NaN, s });
      }
      for (let k = 0; k < poles.length; k++) {
        const p = poles[k];
        if (Number.isNaN(p.x)) continue;
        const nx = poles[k + 1];
        const next = nx && !Number.isNaN(nx.x) && Math.hypot(nx.x - p.x, nx.z - p.z) < 75 ? [nx.x, nx.y, nx.z] : null;
        const q = pointAt(c, p.s);
        plan.pieces.push({
          kind: 'tpole', x: p.x, z: p.z, y: p.y, yaw: Math.atan2(-q.tx, -q.tz), seed: (rng + k * 7919) >>> 0, r: 1,
          p: { next, arms: double ? 2 : 1, perch: 7.25 }, upTo: 1, src: line.id,
        });
      }
    }

    // mile posts with the next station and the miles to it
    const stations = line.stations.map((st) => ({ name: st.name, s: project(c, st.pos[0], st.pos[1]).s }));
    for (let m = 1; m * MILE < c.length - 100; m++) {
      const s = m * MILE;
      if (flagAt(s) & (F_TUNNEL | F_SPAN)) continue;
      const q = pointAt(c, s);
      const off = -(double ? 5 : 3.6);
      const x = q.x - q.tz * off, z = q.z + q.tx * off;
      if (g.padAt(x, z, 0) || g.wet(x, z)) continue;
      const ahead = stations.filter((st) => st.s > s + 200).sort((a, b) => a.s - b.s)[0];
      const label = ahead ? shortName(ahead.name) : 'END OF LINE';
      const miles = ahead ? Math.max(1, Math.round((ahead.s - s) / MILE)) : 0;
      plan.pieces.push({ kind: 'milepost', x, z, yaw: Math.atan2(q.tx, q.tz), seed: hashString(line.id + m), r: 0.4, text: [label], p: { miles, mile: m }, src: line.id });
    }

    // water towers from the data
    for (const wt of line.water_towers) {
      if (g.townAt(wt.pos[0], wt.pos[1], 30)) continue; // station towers belong to the settlements feature
      const pr = project(c, wt.pos[0], wt.pos[1]);
      const q = pointAt(c, Math.min(c.length - 8, Math.max(8, pr.s)));
      for (const sgn of [-1, 1]) {
        const off = (double ? 8.5 : 6.5) * sgn;
        const x = q.x - q.tz * off, z = q.z + q.tx * off;
        if (g.wet(x, z) || g.clearance(x, z, 'road') < 2) continue;
        if (plan.pieces.some((p) => p.kind === 'water_tower' && Math.hypot(p.x - x, p.z - z) < 30)) break;
        // the spout faces the track
        const yaw = Math.atan2(-q.tz * sgn, q.tx * sgn);
        plan.pieces.push({ kind: 'water_tower', x, z, yaw, seed: hashString(wt.name), r: 4, text: [shortName(wt.name.replace(/ Water Tower$/, ''))], p: { company: line.company }, upTo: 2, src: line.id });
        break;
      }
    }

    // section houses every ~5 km, away from towns
    if (!isIncline) {
      for (let s = 2500; s < c.length - 1000; s += 4800) {
        let done = false;
        for (let ds = 0; ds < 1200 && !done; ds += 150) {
          const ss = s + ds;
          if (ss > c.length - 200 || flagAt(ss) & (F_TUNNEL | F_SPAN)) continue;
          const q = pointAt(c, ss);
          for (const sgn of [-1, 1]) {
            const off = (double ? 20 : 17) * sgn;
            const x = q.x - q.tz * off, z = q.z + q.tx * off;
            if (g.townAt(x, z, 150) || !g.free(x, z, 7, { road: 3, rail: 4, pad: 100, slope: 0.25 })) continue;
            const yaw = Math.atan2(-q.tz * sgn, q.tx * sgn);
            const num = Math.round(ss / 1000);
            plan.pieces.push({ kind: 'section_house', x, z, yaw, seed: hashString(line.id + 'sec' + num), r: 9, text: [`SECTION ${num}`], p: { company: line.company }, upTo: 2, src: line.id });
            plan.smoke.push({ x: x + Math.sin(yaw) * 1.5, z: z + Math.cos(yaw) * 1.5, strength: 0.5, kind: 'chimney' });
            done = true;
            break;
          }
        }
      }
    }
    void scale;
  }

  // 9. road crossings: planks, crossbucks and whistle boards
  planCrossings(g, world, plan);

  // 10. structures as chunked pieces (<= 40 m), so culling and colliders stay local
  plan.spans.forEach((sp, si) => {
    const c = plan.centres[sp.centre];
    for (let a = sp.s0; a < sp.s1 - 0.5; a += 40) {
      const b = Math.min(sp.s1, a + 40);
      const q = pointAt(c, (a + b) / 2);
      plan.pieces.push({ kind: 'span', x: q.x, z: q.z, y: q.y, yaw: 0, seed: hashString(sp.name) + Math.round(a), r: 30 + sp.height, p: { span: si, s0: a, s1: b }, upTo: 2, src: sp.line });
    }
  });
  plan.tunnels.forEach((t, ti) => {
    const c = plan.centres[t.centre];
    for (let a = t.s0; a < t.s1 - 0.5; a += 40) {
      const b = Math.min(t.s1, a + 40);
      const q = pointAt(c, (a + b) / 2);
      plan.pieces.push({ kind: 'lid', x: q.x, z: q.z, y: q.y, yaw: 0, seed: hashString(t.name) + Math.round(a), r: 45, p: { tunnel: ti, s0: a, s1: b }, upTo: 2, src: t.line });
    }
  });
  return plan;
}

function shortName(name: string): string {
  return name.replace(/\s*\((.*?)\)\s*/g, ' ').replace(/ Halt$/, '').replace(/Grand Terminus Union Station/, 'GR. TERMINUS').replace(/ Siding$/, '').trim().toUpperCase();
}

/** Where roads cross the running tracks at grade. */
function planCrossings(g: Ground, world: Territory, plan: RailPlan): void {
  for (let ci = 0; ci < plan.centres.length; ci++) {
    const c = plan.centres[ci];
    const line = plan.lines[ci];
    const grid = new PathGrid(c, 32);
    for (const road of world.roads) {
      const rp = sampleCatmullRomParam(road.polyline.map((q) => [q[0], q[1]] as Point2), 10).pts;
      // quick reject by bbox
      for (let k = 0; k < rp.length - 1; k++) {
        const [ax, az] = rp[k], [bx, bz] = rp[k + 1];
        const cand = grid.near((ax + bx) / 2, (az + bz) / 2);
        if (!cand.length) continue;
        let hit: { s: number; x: number; z: number } | null = null;
        for (const i of cand) {
          if (hit || i >= c.n - 1) continue;
          const r = segX(ax, az, bx, bz, c.xs[i], c.zs[i], c.xs[i + 1], c.zs[i + 1]);
          if (r) hit = { s: c.s[i] + (c.s[i + 1] - c.s[i]) * r[1], x: ax + (bx - ax) * r[0], z: az + (bz - az) * r[0] };
        }
        if (!hit) continue;
        if (c.flags[sampleAt(c, hit.s)] & (F_SPAN | F_TUNNEL)) continue; // passes under or over
        if (plan.pieces.some((p) => p.kind === 'crossbuck' && Math.hypot(p.x - hit!.x, p.z - hit!.z) < 30)) continue;
        const half = road.width_m / 2 + 1.5;
        // planks on every running track and siding here
        for (const p of plan.paths) {
          if (p.line !== line.id) continue;
          const pp = project(p, hit.x, hit.z);
          if (pp.d > 15) continue;
          for (let i = sampleAt(p, pp.s - half); i <= sampleAt(p, pp.s + half) + 1 && i < p.n; i++) p.flags[i] |= F_PLANKS;
        }
        // crossbucks on both road sides, facing approaching traffic
        let rdx = bx - ax, rdz = bz - az;
        const rl = Math.hypot(rdx, rdz) || 1; rdx /= rl; rdz /= rl;
        const q = pointAt(c, hit.s);
        const clear = (line.double_track ? 7 : 5) + 1.5;
        for (const sgn of [-1, 1]) {
          // move along the road away from the track, then step to the road's right edge
          const along = clear * sgn;
          const x = hit.x + rdx * along + (-rdz) * -half * sgn, z = hit.z + rdz * along + rdx * -half * sgn;
          const yaw = Math.atan2(rdx * sgn, rdz * sgn); // face the approaching driver
          plan.pieces.push({ kind: 'crossbuck', x, z, yaw, seed: hashString(road.id + line.id + sgn + k), r: 0.6, text: ['RAILROAD', 'CROSSING'], upTo: 1, src: `road:${road.id}` });
        }
        // whistle boards 400 m before the crossing, right of the approaching train
        for (const dir of [-1, 1]) {
          const s = hit.s - 400 * dir;
          if (s < 30 || s > c.length - 30) continue;
          if (c.flags[sampleAt(c, s)] & (F_SPAN | F_TUNNEL)) continue;
          const w = pointAt(c, s);
          const off = (line.double_track ? 5 : 3.8) * dir;
          const x = w.x - w.tz * off, z = w.z + w.tx * off;
          if (g.wet(x, z) || g.clearance(x, z, 'road') < 1) continue;
          plan.pieces.push({ kind: 'whistle', x, z, yaw: Math.atan2(w.tx * dir, w.tz * dir), seed: hashString(road.id + 'w' + dir + k), r: 0.5, text: ['W'], src: line.id });
        }
        void q;
      }
    }
  }
}

/** Coarse spatial hash of a path's samples. */
export class PathGrid {
  private cells = new Map<number, number[]>();
  constructor(private readonly p: RailPath, private readonly cell: number) {
    for (let i = 0; i < p.n; i++) {
      const k = this.key(Math.floor(p.xs[i] / cell), Math.floor(p.zs[i] / cell));
      let a = this.cells.get(k);
      if (!a) this.cells.set(k, (a = []));
      a.push(i);
    }
  }
  private key(cx: number, cz: number): number { return (cx + 1000) * 4096 + (cz + 1000); }
  /** Sample indices in the 3x3 cells around (x, z). */
  near(x: number, z: number): number[] {
    const cx = Math.floor(x / this.cell), cz = Math.floor(z / this.cell);
    const out: number[] = [];
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const a = this.cells.get(this.key(cx + dx, cz + dz));
      if (a) for (const i of a) out.push(i);
    }
    return out;
  }
}

/** Segment intersection: returns [t on AB, u on CD] or null. */
function segX(ax: number, az: number, bx: number, bz: number, cx: number, cz: number, dx: number, dz: number): [number, number] | null {
  const rX = bx - ax, rZ = bz - az, sX = dx - cx, sZ = dz - cz;
  const den = rX * sZ - rZ * sX;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((cx - ax) * sZ - (cz - az) * sX) / den;
  const u = ((cx - ax) * rZ - (cz - az) * rX) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [t, u] : null;
}

export type { XZ };
