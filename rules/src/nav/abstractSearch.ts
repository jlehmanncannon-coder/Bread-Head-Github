/**
 * Tile-level search over the entrance graph (ai.md d.1, HPA*-style): nodes are tile border entrances, intra-tile
 * edges come from each tile's precomputed distance table, inter-tile edges join overlapping entrances on shared
 * borders. Used for middle-distance trips across several loaded tiles; the cell search then refines the next two
 * tiles of the route lazily.
 */
import { hyp } from './detmath';
import { IdHeap } from './heap';
import type { P3 } from './types';
import { macroDijkstra, macroOfSpan } from './tileAbstract';
import { NODE_SHIFT, nodeSlot, nodeSpan, type NavWorld } from './world';

interface AbsGraph {
  epoch: number;
  p: number;
  /** Entrance records: slot, index within that tile's profile list, world position. */
  ents: { slot: number; k: number; x: number; y: number; z: number; region: number; node: number }[];
  adj: { to: number; w: number }[][];
  bySlot: Map<number, number[]>;
}

const cache = new WeakMap<NavWorld, Map<number, AbsGraph>>();

export function abstractGraph(world: NavWorld, p: number): AbsGraph {
  let m = cache.get(world);
  if (!m) {
    m = new Map();
    cache.set(world, m);
  }
  const old = m.get(p);
  if (old && old.epoch === world.epoch) return old;
  const g: AbsGraph = { epoch: world.epoch, p, ents: [], adj: [], bySlot: new Map() };
  for (const rec of world.tiles) {
    if (!rec) continue;
    const q = rec.pmap[p]!;
    if (q < 0) continue;
    const t = rec.data;
    const list = t.entrances.filter((e) => e.profile === q);
    const ids: number[] = [];
    list.forEach((e, k) => {
      const node = rec.slot * NODE_SHIFT + e.span;
      const pos = world.pos(node);
      ids.push(g.ents.length);
      g.ents.push({ slot: rec.slot, k, x: pos.x, y: pos.y, z: pos.z, region: e.region, node });
      g.adj.push([]);
    });
    g.bySlot.set(rec.slot, ids);
    const table = t.entranceDist[q]!;
    const kk = list.length;
    for (let a = 0; a < kk; a++)
      for (let b = 0; b < kk; b++) {
        if (a === b) continue;
        const w = table[a * kk + b]!;
        if (Number.isFinite(w)) g.adj[ids[a]!]!.push({ to: ids[b]!, w: w * 10 });
      }
  }
  // inter-tile edges (east and south neighbours of each tile)
  for (const rec of world.tiles) {
    if (!rec) continue;
    const q = rec.pmap[p]!;
    if (q < 0) continue;
    const t = rec.data;
    const mine = t.entrances.filter((e) => e.profile === q);
    for (const side of [0, 1]) {
      const os = world.slotAt(t.tx + (side === 0 ? 1 : 0), t.tz + (side === 1 ? 1 : 0));
      if (os < 0) continue;
      const orec = world.tiles[os]!;
      const oq = orec.pmap[p]!;
      if (oq < 0) continue;
      const theirs = orec.data.entrances.filter((e) => e.profile === oq);
      const opp = side + 2;
      mine.forEach((e, a) => {
        if (e.side !== side) return;
        theirs.forEach((f, b) => {
          if (f.side !== opp) return;
          if (f.to_m <= e.from_m || f.from_m >= e.to_m) return;
          if (Math.abs(f.y - e.y) > 1.5) return;
          const ia = g.bySlot.get(rec.slot)![a]!;
          const ib = g.bySlot.get(os)![b]!;
          const ea = g.ents[ia]!;
          const eb = g.ents[ib]!;
          const w = hyp(ea.x - eb.x, ea.z - eb.z) * 10 + 1;
          g.adj[ia]!.push({ to: ib, w });
          g.adj[ib]!.push({ to: ia, w });
        });
      });
    }
  }
  m.set(p, g);
  return g;
}

/** Costs (×10 per metre) from a node to every entrance of its own tile in the same region, via the macro grid. */
function localCosts(world: NavWorld, g: AbsGraph, node: number): { id: number; w: number }[] {
  const slot = nodeSlot(node);
  const rec = world.tiles[slot]!;
  const ids = g.bySlot.get(slot) ?? [];
  if (!ids.length) return [];
  const q = rec.pmap[g.p]!;
  const t = rec.data;
  const region = t.region[q * t.spanCount + nodeSpan(node)]!;
  const dist = new Float64Array(t.macroN * t.macroN);
  macroDijkstra(t, q, macroOfSpan(t, world.cellOf(rec, nodeSpan(node))), dist, new IdHeap(256));
  const here = world.pos(node);
  const out: { id: number; w: number }[] = [];
  for (const id of ids) {
    const e = g.ents[id]!;
    if (e.region !== region) continue;
    const d = dist[macroOfSpan(t, world.cellOf(rec, nodeSpan(e.node)))]!;
    const straight = hyp(e.x - here.x, e.z - here.z);
    out.push({ id, w: (Number.isFinite(d) ? Math.max(d, straight * 0.8) : straight * 1.5) * 10 });
  }
  return out;
}

export interface AbstractRoute {
  points: P3[];
  cost: number;
  expansions: number;
}

/** Route from node a to node b over the entrance graph; null when no route through loaded tiles exists. */
export function abstractRoute(world: NavWorld, p: number, a: number, b: number): AbstractRoute | null {
  const g = abstractGraph(world, p);
  const N = g.ents.length;
  const START = N;
  const GOAL = N + 1;
  const pb = world.pos(b);
  const gScore = new Float64Array(N + 2).fill(Infinity);
  const parent = new Int32Array(N + 2).fill(-1);
  const closed = new Uint8Array(N + 2);
  const goalIn = new Map<number, number>();
  for (const { id, w } of localCosts(world, g, b)) goalIn.set(id, w);
  const heap = new IdHeap(256);
  const hOf = (i: number) => (i >= N ? 0 : hyp(g.ents[i]!.x - pb.x, g.ents[i]!.z - pb.z) * 6);
  gScore[START] = 0;
  heap.push(START, 0);
  let expansions = 0;
  while (heap.size) {
    const u = heap.pop();
    if (closed[u]) continue;
    closed[u] = 1;
    expansions++;
    if (u === GOAL) break;
    const edges = u === START ? localCosts(world, g, a).map((e) => ({ to: e.id, w: e.w })) : g.adj[u]!;
    for (const e of edges) {
      const ng = gScore[u]! + e.w;
      if (ng < gScore[e.to]! - 1e-9) {
        gScore[e.to] = ng;
        parent[e.to] = u;
        heap.push(e.to, ng + hOf(e.to), hOf(e.to));
      }
    }
    if (u < N) {
      const w = goalIn.get(u);
      if (w !== undefined && gScore[u]! + w < gScore[GOAL]!) {
        gScore[GOAL] = gScore[u]! + w;
        parent[GOAL] = u;
        heap.push(GOAL, gScore[GOAL]!, 0);
      }
    }
  }
  if (!Number.isFinite(gScore[GOAL]!)) return null;
  const pts: P3[] = [];
  for (let i = parent[GOAL]!; i >= 0 && i !== START; i = parent[i]!) {
    const e = g.ents[i]!;
    pts.push({ x: e.x, y: e.y, z: e.z });
  }
  pts.reverse();
  return { points: pts, cost: gScore[GOAL]!, expansions };
}
