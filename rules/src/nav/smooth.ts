/**
 * Line-of-walk and string pulling (ai.md d.4 "paths are string-pulled"). A straight segment is walkable when every
 * cell it passes is walkable for the profile, connected to the previous one (step limits, storeys), no costlier
 * than the path it replaces, and when it passes a cell corner both cells beside the corner are walkable, so a
 * smoothed path never cuts a corner through an obstacle.
 */
import { hyp } from './detmath';
import type { NavLink, P3 } from './types';
import { nodeSlot, nodeSpan, type NavWorld } from './world';

const tmp: P3 = { x: 0, y: 0, z: 0 };

function cellKey(world: NavWorld, x: number, z: number): number {
  const rec = world.tileAtPoint(x, z);
  if (!rec) return -1;
  const t = rec.data;
  const i = Math.floor((x - t.originX) / t.cell_m);
  const j = Math.floor((z - t.originZ) / t.cell_m);
  if (i < 0 || j < 0 || i >= t.n || j >= t.n) return -1;
  return rec.slot * 65536 * 4 + j * t.n + i; // unique per (slot, cell); spans are resolved separately
}

function nodeCellKey(world: NavWorld, node: number): number {
  const rec = world.tiles[nodeSlot(node)]!;
  return rec.slot * 65536 * 4 + world.cellOf(rec, nodeSpan(node));
}

export interface WalkCheck {
  p: number;
  allowSwim: boolean;
  /** Reject cells whose move cost (×10 per metre) exceeds this. */
  maxCost: number;
}

/**
 * Walk from node `from` straight to the point (x, z). Returns the node reached in the target cell, or -1 when the
 * line is blocked (or leaves the loaded tiles).
 */
export function lineWalk(world: NavWorld, from: number, x: number, z: number, chk: WalkCheck): number {
  const a = world.pos(from, { x: 0, y: 0, z: 0 });
  const dx = x - a.x;
  const dz = z - a.z;
  const len = hyp(dx, dz);
  const rec0 = world.tiles[nodeSlot(from)]!;
  let stepLen = rec0.data.cell_m / 4;
  const endRec = world.tileAtPoint(x, z);
  if (endRec) stepLen = Math.min(stepLen, endRec.data.cell_m / 4);
  const steps = Math.max(1, Math.ceil(len / stepLen));
  let cur = from;
  let curKey = nodeCellKey(world, cur);
  const ok = (n: number) => n >= 0 && world.walkable(n, chk.p, chk.allowSwim) && world.moveCost(n, chk.p) <= chk.maxCost + 1e-9;
  for (let k = 1; k <= steps; k++) {
    const t = k / steps;
    const px = a.x + dx * t;
    const pz = a.z + dz * t;
    const key = cellKey(world, px, pz);
    if (key < 0) return -1;
    if (key === curKey) continue;
    // orthogonal neighbour?
    let moved = -1;
    for (let d = 0; d < 4 && moved < 0; d++) {
      const v = world.neighbour(cur, d);
      if (v >= 0 && nodeCellKey(world, v) === key) {
        if (!ok(v) || !world.stepOk(cur, v, chk.p)) return -1;
        moved = v;
      }
    }
    if (moved < 0) {
      // two orthogonal moves (a corner): every route that exists must be walkable, and at least one must
      let found = -1;
      for (let d1 = 0; d1 < 4; d1++) {
        const m = world.neighbour(cur, d1);
        if (m < 0) continue;
        for (let d2 = 0; d2 < 4; d2++) {
          if ((d2 & 1) === (d1 & 1)) continue;
          const v = world.neighbour(m, d2);
          if (v < 0 || nodeCellKey(world, v) !== key) continue;
          if (!ok(m) || !ok(v) || !world.stepOk(cur, m, chk.p) || !world.stepOk(m, v, chk.p)) return -1;
          if (found >= 0 && found !== v) return -1;
          found = v;
        }
      }
      if (found < 0) return -1;
      // a corner needs both sides: count the routes
      let routes = 0;
      for (let d1 = 0; d1 < 4; d1++) {
        const m = world.neighbour(cur, d1);
        if (m < 0) continue;
        for (let d2 = 0; d2 < 4; d2++) {
          if ((d2 & 1) === (d1 & 1)) continue;
          if (world.neighbour(m, d2) === found) routes++;
        }
      }
      const sameSize = world.tiles[nodeSlot(cur)]!.data.cell_m === world.tiles[nodeSlot(found)]!.data.cell_m;
      if (sameSize && routes < 2) return -1;
      moved = found;
    }
    cur = moved;
    curKey = key;
  }
  return cur;
}

/** True when the straight segment between two nodes is walkable and ends on `to` itself. */
export function hasLineOfWalk(world: NavWorld, from: number, to: number, chk: WalkCheck): boolean {
  const b = world.pos(to, tmp);
  return lineWalk(world, from, b.x, b.z, chk) === to;
}

export interface SmoothPoint {
  node: number;
  /** Link to execute when leaving this point. */
  link: NavLink | null;
}

/**
 * String-pull a node path. Link edges are kept as fixed corners. Uses exponential then binary probing so a long
 * straight run costs O(log n) line walks.
 */
export function smoothPath(world: NavWorld, nodes: number[], links: (NavLink | null)[], p: number, allowSwim: boolean): SmoothPoint[] {
  if (nodes.length === 0) return [];
  const out: SmoothPoint[] = [];
  let segStart = 0;
  const costOf = (n: number) => world.moveCost(n, p);
  for (let i = 0; i <= nodes.length - 1; i++) {
    const isEnd = i === nodes.length - 1;
    const link = isEnd ? null : links[i]!;
    if (!isEnd && !link) continue;
    // segment nodes[segStart..i] is a plain walk
    pullSegment(world, nodes, segStart, i, p, allowSwim, costOf, out);
    out[out.length - 1]!.link = link;
    segStart = i + 1;
  }
  return out;
}

function pullSegment(
  world: NavWorld,
  nodes: number[],
  a: number,
  b: number,
  p: number,
  allowSwim: boolean,
  costOf: (n: number) => number,
  out: SmoothPoint[],
): void {
  out.push({ node: nodes[a]!, link: null });
  let anchor = a;
  // prefix max of cost along the path for the "no costlier than the path it replaces" rule
  while (anchor < b) {
    let maxC = costOf(nodes[anchor]!);
    const maxTo = (j: number) => {
      let m = maxC;
      for (let k = anchor + 1; k <= j; k++) m = Math.max(m, costOf(nodes[k]!));
      return m;
    };
    const can = (j: number) => hasLineOfWalk(world, nodes[anchor]!, nodes[j]!, { p, allowSwim, maxCost: maxTo(j) });
    let good = anchor + 1;
    let step = 2;
    let bad = -1;
    while (true) {
      const j = Math.min(b, anchor + step);
      if (can(j)) {
        good = j;
        if (j === b) break;
        step *= 2;
      } else {
        bad = j;
        break;
      }
    }
    if (bad > 0) {
      let lo = good;
      let hi = bad;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (can(mid)) lo = mid;
        else hi = mid;
      }
      good = lo;
    }
    maxC = 0;
    out.push({ node: nodes[good]!, link: null });
    anchor = good;
  }
}
