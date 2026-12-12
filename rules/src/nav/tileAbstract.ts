/**
 * The tile's share of the abstract graph (ai.md d.1, "HPA*-style entrances between tiles"):
 * - a 2 m macro grid per profile (open, east/south connectivity, mean cost), used for intra-tile entrance distances
 *   and for crowd flow fields;
 * - entrances: runs of walkable border spans, at most 8 per side, split every 16 m;
 * - an intra-tile distance table between each profile's entrances.
 */
import { hyp } from './detmath';
import { NavFlag } from './config';
import { IdHeap } from './heap';
import type { NavEntrance, NavTileData } from './types';
import { DIR_X, DIR_Z, spanY } from './tile';
import type { BuildContext } from './tileBuild';

export const MACRO_OPEN = 1,
  MACRO_E = 2,
  MACRO_S = 4;
const MAX_PER_SIDE = 8;
const SPLIT_M = 16;

/** Lowest span in cell c walkable for profile bit (swim excluded), or -1. */
export function lowestFor(t: NavTileData, c: number, bit: number): number {
  for (let s = c; ; ) {
    if (t.pmask[s]! & bit && !(t.flags[s]! & NavFlag.Swim)) return s;
    s = t.next[s]!;
    if (!s) return -1;
  }
}

export function buildAbstract(ctx: BuildContext): void {
  const t = ctx.tile;
  const P = ctx.profiles.length;
  const n = t.n;
  const mN = t.macroN;
  const k = Math.max(1, Math.round(n / mN));
  const macro = new Uint8Array(P * mN * mN * 2);
  const nb = ctx.nb;
  const linked = (s: number, d: number, target: number): boolean => nb[s * 4 + d] === target;
  for (let p = 0; p < P; p++) {
    const bit = 1 << p;
    for (let mj = 0; mj < mN; mj++) {
      for (let mi = 0; mi < mN; mi++) {
        let open = 0;
        let costSum = 0;
        let e = false;
        let so = false;
        for (let fj = mj * k; fj < (mj + 1) * k && fj < n; fj++) {
          for (let fi = mi * k; fi < (mi + 1) * k && fi < n; fi++) {
            const s = lowestFor(t, fj * n + fi, bit);
            if (s < 0) continue;
            open++;
            costSum += t.cost[s]!;
            if (fi === (mi + 1) * k - 1 && fi + 1 < n && !e) {
              const s2 = lowestFor(t, fj * n + fi + 1, bit);
              if (s2 >= 0 && linked(s, 0, s2)) e = true;
            }
            if (fj === (mj + 1) * k - 1 && fj + 1 < n && !so) {
              const s2 = lowestFor(t, (fj + 1) * n + fi, bit);
              if (s2 >= 0 && linked(s, 1, s2)) so = true;
            }
          }
        }
        const idx = (p * mN * mN + mj * mN + mi) * 2;
        if (open > 0) {
          macro[idx] = MACRO_OPEN | (e ? MACRO_E : 0) | (so ? MACRO_S : 0);
          macro[idx + 1] = Math.max(1, Math.min(255, Math.round(costSum / open)));
        }
      }
    }
  }
  t.macro = macro;

  // entrances
  const entrances: NavEntrance[] = [];
  const S = t.spanCount;
  for (let p = 0; p < P; p++) {
    const bit = 1 << p;
    for (let side = 0; side < 4; side++) {
      const runs: { a: number; b: number; spans: number[] }[] = [];
      let cur: { a: number; b: number; spans: number[] } | null = null;
      let prev = -1;
      for (let q = 0; q < n; q++) {
        const c = side === 0 ? q * n + (n - 1) : side === 1 ? (n - 1) * n + q : side === 2 ? q * n : q;
        const s = lowestFor(t, c, bit);
        const reg = s >= 0 ? t.region[p * S + s]! : 0;
        const okJoin =
          cur && s >= 0 && prev >= 0 && reg === t.region[p * S + prev]! && Math.abs(spanY(t, s) - spanY(t, prev)) <= Math.max(0.45, t.cell_m * 1.05);
        if (s >= 0 && reg) {
          if (okJoin) {
            cur!.b = q;
            cur!.spans.push(s);
          } else {
            cur = { a: q, b: q, spans: [s] };
            runs.push(cur);
          }
          prev = s;
        } else {
          cur = null;
          prev = -1;
        }
      }
      // split long runs
      const splitCells = Math.max(1, Math.round(SPLIT_M / t.cell_m));
      let pieces: { a: number; b: number; spans: number[] }[] = [];
      for (const r of runs) {
        const len = r.b - r.a + 1;
        const parts = Math.ceil(len / splitCells);
        for (let q = 0; q < parts; q++) {
          const a = r.a + Math.floor((q * len) / parts);
          const b = r.a + Math.floor(((q + 1) * len) / parts) - 1;
          pieces.push({ a, b, spans: r.spans.slice(a - r.a, b - r.a + 1) });
        }
      }
      if (pieces.length > MAX_PER_SIDE) {
        pieces = pieces
          .slice()
          .sort((x, y) => y.b - y.a - (x.b - x.a) || x.a - y.a)
          .slice(0, MAX_PER_SIDE)
          .sort((x, y) => x.a - y.a);
      }
      for (const pc of pieces) {
        const mid = pc.spans[(pc.spans.length - 1) >> 1]!;
        entrances.push({
          profile: p,
          side,
          span: mid,
          from_m: pc.a * t.cell_m,
          to_m: (pc.b + 1) * t.cell_m,
          y: spanY(t, mid),
          region: t.region[p * S + mid]!,
        });
      }
    }
  }
  t.entrances = entrances;

  // intra-tile distances on the macro grid
  t.entranceDist = [];
  const heap = new IdHeap(mN * mN);
  const dist = new Float64Array(mN * mN);
  const MM = mN * mN * 2;
  for (let p = 0; p < P; p++) {
    const list = entrances.filter((e) => e.profile === p);
    const kk = list.length;
    // Same macro grid and same entrances as an earlier profile (open prairie): share its table.
    let shared = -1;
    for (let q = 0; q < p && shared < 0; q++) {
      const lq = entrances.filter((e) => e.profile === q);
      if (lq.length !== kk) continue;
      let same = lq.every((e, i) => e.span === list[i]!.span && e.from_m === list[i]!.from_m && e.to_m === list[i]!.to_m);
      for (let i = 0; same && i < MM; i++) if (macro[p * MM + i] !== macro[q * MM + i]) same = false;
      if (same) {
        // regions may be numbered differently; require the same partition of entrances
        for (let a = 0; same && a < kk; a++) for (let b = 0; same && b < kk; b++) if ((lq[a]!.region === lq[b]!.region) !== (list[a]!.region === list[b]!.region)) same = false;
      }
      if (same) shared = q;
    }
    if (shared >= 0) {
      t.entranceDist.push(t.entranceDist[shared]!);
      continue;
    }
    const table = new Float32Array(kk * kk).fill(Infinity);
    const targets = new Int32Array(kk);
    for (let b = 0; b < kk; b++) targets[b] = macroOfSpan(t, ctx.spanCellOf[list[b]!.span]!);
    for (let a = 0; a < kk; a++) {
      const ea = list[a]!;
      table[a * kk + a] = 0;
      // symmetric: only search towards later entrances
      let need = 0;
      for (let b = a + 1; b < kk; b++) if (list[b]!.region === ea.region) need++;
      if (!need) continue;
      macroDijkstra(t, p, targets[a]!, dist, heap, targets, a + 1);
      for (let b = a + 1; b < kk; b++) {
        const eb = list[b]!;
        if (ea.region !== eb.region) continue;
        const d = dist[targets[b]!]!;
        const pa = spanXZ(t, ctx.spanCellOf[ea.span]!);
        const pb = spanXZ(t, ctx.spanCellOf[eb.span]!);
        const straight = hyp(pa.x - pb.x, pa.z - pb.z);
        const v = Number.isFinite(d) ? Math.max(d, straight * 0.8) : straight * 1.5;
        table[a * kk + b] = v;
        table[b * kk + a] = v;
      }
    }
    t.entranceDist.push(table);
  }
}

export function macroOfSpan(t: NavTileData, c: number): number {
  const k = Math.max(1, Math.round(t.n / t.macroN));
  const i = Math.min(t.macroN - 1, Math.floor((c % t.n) / k));
  const j = Math.min(t.macroN - 1, Math.floor(((c / t.n) | 0) / k));
  return j * t.macroN + i;
}

function spanXZ(t: NavTileData, c: number) {
  return { x: ((c % t.n) + 0.5) * t.cell_m, z: (((c / t.n) | 0) + 0.5) * t.cell_m };
}

/** Dijkstra over one profile's macro grid from macro cell `src`; dist in metres-equivalent (cost/10 × metres). */
export function macroDijkstra(t: NavTileData, p: number, src: number, dist: Float64Array, heap: IdHeap, targets?: Int32Array, firstTarget = 0): void {
  const mN = t.macroN;
  const base = p * mN * mN * 2;
  const size = t.n * t.cell_m;
  const mm = size / mN;
  dist.fill(Infinity);
  heap.clear();
  dist[src] = 0;
  heap.push(src, 0);
  let left = targets ? targets.length - firstTarget : -1;
  const settled = targets ? new Uint8Array(mN * mN) : null;
  while (heap.size) {
    const u = heap.pop();
    const du = heap.lastF;
    if (du > dist[u]!) continue;
    if (targets && settled && !settled[u]) {
      settled[u] = 1;
      for (let q = firstTarget; q < targets.length; q++) if (targets[q] === u) left--;
      if (left <= 0) return;
    }
    const ui = u % mN;
    const uj = (u / mN) | 0;
    const fu = t.macro[base + u * 2]!;
    const cu = t.macro[base + u * 2 + 1]!;
    for (let d = 0; d < 4; d++) {
      const vi = ui + DIR_X[d]!;
      const vj = uj + DIR_Z[d]!;
      if (vi < 0 || vj < 0 || vi >= mN || vj >= mN) continue;
      const v = vj * mN + vi;
      const fv = t.macro[base + v * 2]!;
      if (!(fv & MACRO_OPEN)) continue;
      const ok = d === 0 ? fu & MACRO_E : d === 1 ? fu & MACRO_S : d === 2 ? fv & MACRO_E : fv & MACRO_S;
      if (!ok) continue;
      const w = (mm * (cu + t.macro[base + v * 2 + 1]!)) / 20;
      const nd = du + w;
      if (nd < dist[v]!) {
        dist[v] = nd;
        heap.push(v, nd);
      }
    }
  }
}

