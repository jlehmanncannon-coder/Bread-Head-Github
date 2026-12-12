/**
 * Spatial queries the AI needs (ai.md d.10, j.4.2, l): nearest navigable point, reachability, cheap distance
 * estimates, line of walk, flee direction, random reachable point, escape lanes. Pure functions of the loaded world.
 */
import type { Rng } from '../core';
import { NavFlag } from './config';
import type { DistanceEstimate, EscapeRoute, FleeResult } from './api';
import { abstractRoute } from './abstractSearch';
import { circleDirs, dcos, dsin, hyp } from './detmath';
import { IdHeap } from './heap';
import type { RoadGraph } from './roadGraph';
import { hasLineOfWalk, lineWalk } from './smooth';
import { macroDijkstra, macroOfSpan } from './tileAbstract';
import type { P3 } from './types';
import { nodeSlot, nodeSpan, type NavWorld } from './world';

export interface NodeHit {
  node: number;
  x: number;
  y: number;
  z: number;
}

/** Nearest node walkable for profile p within `maxR` m (horizontal), preferring similar heights. */
export function nearestNavigable(world: NavWorld, pos: P3, p: number, maxR = 5, allowSwim = false): NodeHit | null {
  const direct = world.nodeAt(pos.x, pos.y, pos.z, p, allowSwim);
  if (direct >= 0 && Math.abs(world.nodeY(direct) - pos.y) < 1.2) {
    const q = world.pos(direct);
    return { node: direct, x: q.x, y: q.y, z: q.z };
  }
  const rec = world.tileAtPoint(pos.x, pos.z);
  const c = rec ? rec.data.cell_m : 1;
  const R = Math.ceil(maxR / c);
  let best = -1;
  let bestS = Infinity;
  for (let dj = -R; dj <= R; dj++) {
    for (let di = -R; di <= R; di++) {
      const h2 = (di * c) ** 2 + (dj * c) ** 2;
      if (h2 > maxR * maxR) continue;
      const n = world.nodeAt(pos.x + di * c, pos.y, pos.z + dj * c, p, allowSwim);
      if (n < 0) continue;
      const q = world.pos(n);
      const s = (q.x - pos.x) ** 2 + (q.z - pos.z) ** 2 + 4 * (q.y - pos.y) ** 2;
      if (s < bestS - 1e-9 || (Math.abs(s - bestS) <= 1e-9 && n < best)) {
        bestS = s;
        best = n;
      }
    }
  }
  if (best < 0) return null;
  const q = world.pos(best);
  return { node: best, x: q.x, y: q.y, z: q.z };
}

/** Reachability through loaded tiles (regions, tile borders and two-way links). 'unknown' if an end is not loaded. */
export function isReachable(world: NavWorld, a: P3, b: P3, p: number): boolean | 'unknown' {
  if (!world.tileAtPoint(a.x, a.z) || !world.tileAtPoint(b.x, b.z)) return 'unknown';
  // same snapping radius as a path request's goal (3 m), so the answer matches what a path would find
  const na = nearestNavigable(world, a, p, 3);
  const nb = nearestNavigable(world, b, p, 3);
  if (!na || !nb) return false;
  const ca = world.component(na.node, p);
  return ca >= 0 && ca === world.component(nb.node, p);
}

/** Straight segment walkable for the profile (no water deeper than wading, no corner cutting). */
export function lineOfWalk(world: NavWorld, a: P3, b: P3, p: number): boolean {
  const na = world.nodeAt(a.x, a.y, a.z, p);
  const nb = world.nodeAt(b.x, b.y, b.z, p);
  if (na < 0 || nb < 0) return false;
  return hasLineOfWalk(world, na, nb, { p, allowSwim: false, maxCost: Infinity });
}

/** A path length estimate without a full cell search. */
export function pathDistanceEstimate(world: NavWorld, roads: RoadGraph | null, a: P3, b: P3, p: number): DistanceEstimate {
  const straight = hyp(b.x - a.x, b.z - a.z);
  const la = world.tileAtPoint(a.x, a.z);
  const lb = world.tileAtPoint(b.x, b.z);
  if (la && lb) {
    const na = nearestNavigable(world, a, p, 2);
    const nb = nearestNavigable(world, b, p, 2);
    if (!na || !nb) return { distance_m: Infinity, method: 'none', reachable: false };
    const ca = world.component(na.node, p);
    if (ca < 0 || ca !== world.component(nb.node, p)) return { distance_m: Infinity, method: 'none', reachable: false };
    if (straight < 80 && hasLineOfWalk(world, na.node, nb.node, { p, allowSwim: false, maxCost: Infinity }))
      return { distance_m: straight, method: 'line', reachable: true };
    if (nodeSlot(na.node) === nodeSlot(nb.node)) {
      const rec = world.tiles[nodeSlot(na.node)]!;
      const t = rec.data;
      const q = rec.pmap[p]!;
      const dist = new Float64Array(t.macroN * t.macroN);
      macroDijkstra(t, q, macroOfSpan(t, world.cellOf(rec, nodeSpan(na.node))), dist, new IdHeap(256));
      const d = dist[macroOfSpan(t, world.cellOf(rec, nodeSpan(nb.node)))]!;
      // macro distances are cost-weighted (10 per metre); turn back into metres with the base cost
      return { distance_m: Number.isFinite(d) ? Math.max(straight, d) : straight * 1.5, method: 'tile', reachable: true };
    }
    const r = abstractRoute(world, p, na.node, nb.node);
    if (r) {
      let len = 0;
      let prev = { x: a.x, z: a.z };
      for (const q of [...r.points, b]) {
        len += hyp(q.x - prev.x, q.z - prev.z);
        prev = q;
      }
      return { distance_m: len, method: 'abstract', reachable: true };
    }
  }
  if (roads && straight > 150) {
    const r = roads.route(a, b, world.profiles[p]!, { metric: 'length' });
    if (r) return { distance_m: Math.min(r.length_m, straight * 1.6), method: 'road', reachable: 'unknown' };
  }
  return { distance_m: straight, method: 'straight', reachable: 'unknown' };
}

/** Free walking distance from a node along a direction, up to maxD (binary search on line walks). */
export function freeDistance(world: NavWorld, from: number, dx: number, dz: number, maxD: number, p: number, maxCost = Infinity): number {
  const a = world.pos(from);
  const chk = { p, allowSwim: false, maxCost };
  if (lineWalk(world, from, a.x + dx * maxD, a.z + dz * maxD, chk) >= 0) return maxD;
  let lo = 0;
  let hi = maxD;
  for (let k = 0; k < 7; k++) {
    const mid = (lo + hi) / 2;
    if (lineWalk(world, from, a.x + dx * mid, a.z + dz * mid, chk) >= 0) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** Walkable points around a target (rings at r/3, 2r/3, r, 12 directions) that have a straight walk to it. */
export function pointsWithLineOfWalk(world: NavWorld, target: P3, radius: number, p: number, max = 12): NodeHit[] {
  const tn = nearestNavigable(world, target, p, 2);
  if (!tn) return [];
  const out: NodeHit[] = [];
  const dirs = circleDirs(12);
  for (const f of [1 / 3, 2 / 3, 1]) {
    for (const d of dirs) {
      if (out.length >= max) return out;
      const q = { x: tn.x + d.x * radius * f, y: tn.y, z: tn.z + d.z * radius * f };
      const n = world.nodeAt(q.x, q.y, q.z, p);
      if (n < 0) continue;
      if (!hasLineOfWalk(world, n, tn.node, { p, allowSwim: false, maxCost: Infinity })) continue;
      const pq = world.pos(n);
      out.push({ node: n, x: pq.x, y: pq.y, z: pq.z });
    }
  }
  return out;
}

/** Best direction to run from the threats: long free lanes that point away and do not pass near a threat. */
export function fleeDirection(world: NavWorld, pos: P3, threats: P3[], p: number, dist = 20): FleeResult | null {
  const start = nearestNavigable(world, pos, p, 2);
  if (!start) return null;
  const dirs = circleDirs(16);
  let best: FleeResult | null = null;
  let bestScore = -Infinity;
  for (const d of dirs) {
    const free = freeDistance(world, start.node, d.x, d.z, dist, p);
    let away = 0;
    let near = 0;
    for (const t of threats) {
      const vx = start.x - t.x;
      const vz = start.z - t.z;
      const l = hyp(vx, vz) || 1;
      away += (d.x * vx + d.z * vz) / l;
      // closest approach of the lane to the threat
      const along = Math.max(0, Math.min(free, -(vx * d.x + vz * d.z)));
      const cx = start.x + d.x * along - t.x;
      const cz = start.z + d.z * along - t.z;
      if (hyp(cx, cz) < 3) near++;
    }
    const n = Math.max(1, threats.length);
    const score = free / dist + away / n - near;
    if (score > bestScore + 1e-9) {
      bestScore = score;
      best = { dirX: d.x, dirZ: d.z, target: { x: start.x + d.x * free, y: start.y, z: start.z + d.z * free }, free_m: free };
    }
  }
  if (best) {
    const n = world.nodeAt(best.target.x, best.target.y, best.target.z, p);
    if (n >= 0) best.target = world.pos(n);
  }
  return best;
}

/** A random point reachable from `pos` within `radius` (seeded: same Rng state, same point). */
export function randomReachablePoint(world: NavWorld, pos: P3, radius: number, p: number, rng: Rng, tries = 24): NodeHit | null {
  const start = nearestNavigable(world, pos, p, 2);
  if (!start) return null;
  const comp = world.component(start.node, p);
  for (let k = 0; k < tries; k++) {
    const a = rng.next() * 2 * Math.PI;
    const r = radius * Math.sqrt(rng.next());
    const q = { x: start.x + dcos(a) * r, y: start.y, z: start.z + dsin(a) * r };
    const hit = nearestNavigable(world, q, p, 1.5);
    if (hit && world.component(hit.node, p) === comp) return hit;
  }
  return null;
}

export interface EscapeOptions {
  /** The quarry's horse (lane bonus +1.0 within 20° and 60 m). */
  horse?: P3;
  /** How many lanes to return (default 3). */
  count?: number;
  lane_m?: number;
  /** Minimum angle between returned lanes (default 60°: no two neighbouring lanes). */
  minSeparation_deg?: number;
  /** Return all 12 lanes, best first, instead of `count` separated ones. */
  all?: boolean;
}

/**
 * Escape lanes around a position (ai.md j.4.2): 12 directions over the nav grid, 40 m, valued
 * free/40 + 1.0 horse + 0.5 road or door + 0.3 cover - 1.0 when a wall or water blocks within 8 m.
 * The agency blocks the two best and baits the third.
 */
export function escapeRoutes(world: NavWorld, pos: P3, p: number, opts: EscapeOptions = {}): EscapeRoute[] {
  const L = opts.lane_m ?? 40;
  const start = nearestNavigable(world, pos, p, 2);
  if (!start) return [];
  const dirs = circleDirs(12);
  const lanes: (EscapeRoute & { k: number })[] = [];
  dirs.forEach((d, k) => {
    // water stops a lane: wading costs 30, so cap the cost below it
    const free = freeDistance(world, start.node, d.x, d.z, L, p, 25);
    let hasRoadOrDoor = false;
    let hasCover = false;
    let cost = 0;
    let prev = start.node;
    for (let s = 1; s <= Math.floor(free); s++) {
      const n = lineWalk(world, prev, start.x + d.x * s, start.z + d.z * s, { p, allowSwim: false, maxCost: 25 });
      if (n < 0) break;
      const t = world.tiles[nodeSlot(n)]!.data;
      const f = t.flags[nodeSpan(n)]!;
      if (f & (NavFlag.Road | NavFlag.Door)) hasRoadOrDoor = true;
      if (f & NavFlag.CoverAdjacent) hasCover = true;
      cost += world.moveCost(n, p) / 10;
      prev = n;
    }
    let horseOnLane = false;
    if (opts.horse) {
      const hx = opts.horse.x - start.x;
      const hz = opts.horse.z - start.z;
      const hl = hyp(hx, hz);
      // within 20° of the lane: cos 20° = 0.9397
      if (hl <= 60 && hl > 1e-6 && (hx * d.x + hz * d.z) / hl >= 0.9396926) horseOnLane = true;
    }
    const value = free / L + (horseOnLane ? 1 : 0) + (hasRoadOrDoor ? 0.5 : 0) + (hasCover ? 0.3 : 0) - (free < 8 ? 1 : 0);
    lanes.push({
      k,
      dirX: d.x,
      dirZ: d.z,
      end: { x: start.x + d.x * free, y: world.nodeY(prev), z: start.z + d.z * free },
      free_m: free,
      value,
      cost,
      hasRoadOrDoor,
      hasCover,
      horseOnLane,
    });
  });
  lanes.sort((a, b) => b.value - a.value || a.k - b.k);
  const strip = (l: EscapeRoute & { k: number }): EscapeRoute => {
    const { k: _k, ...rest } = l;
    void _k;
    return rest;
  };
  if (opts.all) return lanes.map(strip);
  const count = opts.count ?? 3;
  const minSep = ((opts.minSeparation_deg ?? 60) / 30) | 0; // in lane steps
  const out: (EscapeRoute & { k: number })[] = [];
  for (const l of lanes) {
    if (out.length >= count) break;
    if (out.some((o) => Math.min((o.k - l.k + 12) % 12, (l.k - o.k + 12) % 12) < minSep)) continue;
    out.push(l);
  }
  return out.map(strip);
}
