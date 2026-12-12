/**
 * Arena geometry: axis-aligned boxes on flat ground, segment casts (slab method, ties by collider id), and a tiny
 * navigation service (straight line when clear, else a visibility graph over inflated box corners). This is a stand-in
 * for the real nav area so designers can tune the AI headless; it implements the Navigator port, nothing more.
 */
import type { Vec3 } from '../../core';
import type { ColliderBox } from '../coverGen';

export interface ABox {
  id: string;
  tag: string;
  min: Vec3;
  max: Vec3;
  material?: string;
  landmark?: string | null;
  /** Destructible blocks remaining (cover integrity); undefined = indestructible. */
  hp?: number;
}

export function boxFrom(id: string, tag: string, cx: number, cz: number, sx: number, sy: number, sz: number, extra: Partial<ABox> = {}): ABox {
  return { id, tag, min: { x: cx - sx / 2, y: 0, z: cz - sz / 2 }, max: { x: cx + sx / 2, y: sy, z: cz + sz / 2 }, ...extra };
}

export function toCollider(b: ABox): ColliderBox {
  return {
    id: b.id,
    tag: b.tag,
    base: { x: (b.min.x + b.max.x) / 2, y: b.min.y, z: (b.min.z + b.max.z) / 2 },
    size: { x: b.max.x - b.min.x, y: b.max.y - b.min.y, z: b.max.z - b.min.z },
    yaw: 0,
    ...(b.material ? { material: b.material } : {}),
    landmark: b.landmark ?? null,
    groundY: 0,
  };
}

/** Segment vs box (slab). Returns entry fraction in [0,1] or -1. */
export function segBox(a: Vec3, b: Vec3, bx: ABox, pad = 0): number {
  let t0 = 0;
  let t1 = 1;
  const d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
  const axes: ('x' | 'y' | 'z')[] = ['x', 'y', 'z'];
  for (const ax of axes) {
    const lo = bx.min[ax] - (ax === 'y' ? 0 : pad);
    const hi = bx.max[ax] + (ax === 'y' ? 0 : pad);
    if (Math.abs(d[ax]) < 1e-12) {
      if (a[ax] < lo || a[ax] > hi) return -1;
    } else {
      let ta = (lo - a[ax]) / d[ax];
      let tb = (hi - a[ax]) / d[ax];
      if (ta > tb) [ta, tb] = [tb, ta];
      if (ta > t0) t0 = ta;
      if (tb < t1) t1 = tb;
      if (t0 > t1) return -1;
    }
  }
  return t0;
}

export function rayBoxes(boxes: readonly ABox[], a: Vec3, b: Vec3): { t: number; id: string | null } {
  let best = 2;
  let id: string | null = null;
  for (const bx of boxes) {
    const t = segBox(a, b, bx);
    if (t >= 0 && (t < best || (t === best && id !== null && bx.id < id))) {
      best = t;
      id = bx.id;
    }
  }
  return { t: best <= 1 ? best : 1, id: best <= 1 ? id : null };
}

export function insideAny(boxes: readonly ABox[], p: Vec3, pad: number, maxY = 1.7): boolean {
  for (const b of boxes) {
    if (p.x >= b.min.x - pad && p.x <= b.max.x + pad && p.z >= b.min.z - pad && p.z <= b.max.z + pad && b.max.y > 0.45 && b.min.y < maxY) return true;
  }
  return false;
}

/** 2D (XZ) segment clear of all boxes inflated by `pad` (only boxes tall enough to block walking). */
export function walkClear(boxes: readonly ABox[], a: Vec3, b: Vec3, pad: number): boolean {
  const a2 = { x: a.x, y: 0.5, z: a.z };
  const b2 = { x: b.x, y: 0.5, z: b.z };
  for (const bx of boxes) {
    if (bx.max.y <= 0.45) continue;
    if (segBox(a2, b2, bx, pad) >= 0) return false;
  }
  return true;
}

export interface NavGraph {
  nodes: Vec3[];
  adj: number[][];
  pad: number;
}

/** Visibility graph over box corners inflated by pad + 0.15. Built once per arena (derived, not saved). */
export function buildNavGraph(boxes: readonly ABox[], pad: number, bounds: { min: Vec3; max: Vec3 }): NavGraph {
  const nodes: Vec3[] = [];
  const o = pad + 0.15;
  for (const b of boxes) {
    if (b.max.y <= 0.45) continue;
    for (const [x, z] of [
      [b.min.x - o, b.min.z - o],
      [b.max.x + o, b.min.z - o],
      [b.max.x + o, b.max.z + o],
      [b.min.x - o, b.max.z + o],
    ] as [number, number][]) {
      const p = { x, y: 0, z };
      if (x < bounds.min.x || x > bounds.max.x || z < bounds.min.z || z > bounds.max.z) continue;
      if (insideAny(boxes, p, pad)) continue;
      nodes.push(p);
    }
  }
  const adj: number[][] = nodes.map(() => []);
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (walkClear(boxes, nodes[i]!, nodes[j]!, pad)) {
        adj[i]!.push(j);
        adj[j]!.push(i);
      }
    }
  }
  return { nodes, adj, pad };
}

const d2 = (a: Vec3, b: Vec3) => Math.sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2);

/** Shortest path from a to b over the graph (Dijkstra, deterministic ties). Returns waypoints ending at b. */
export function findPath(g: NavGraph, boxes: readonly ABox[], a: Vec3, b: Vec3): Vec3[] | null {
  if (walkClear(boxes, a, b, g.pad)) return [b];
  const n = g.nodes.length;
  const S = n;
  const T = n + 1;
  const pos = (i: number) => (i === S ? a : i === T ? b : g.nodes[i]!);
  const startEdges: number[] = [];
  const endEdges = new Set<number>();
  for (let i = 0; i < n; i++) {
    if (walkClear(boxes, a, g.nodes[i]!, g.pad)) startEdges.push(i);
    if (walkClear(boxes, g.nodes[i]!, b, g.pad)) endEdges.add(i);
  }
  const dist = new Array<number>(n + 2).fill(Infinity);
  const prev = new Array<number>(n + 2).fill(-1);
  const done = new Array<boolean>(n + 2).fill(false);
  dist[S] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n + 2; i++) if (!done[i] && dist[i]! < Infinity && (u < 0 || dist[i]! < dist[u]!)) u = i;
    if (u < 0) break;
    if (u === T) break;
    done[u] = true;
    const nbrs = u === S ? startEdges : g.adj[u]!;
    for (const v of nbrs) {
      if (done[v]) continue;
      const nd = dist[u]! + d2(pos(u), pos(v));
      if (nd < dist[v]!) {
        dist[v] = nd;
        prev[v] = u;
      }
    }
    if (u !== S && endEdges.has(u)) {
      const nd = dist[u]! + d2(pos(u), b);
      if (nd < dist[T]!) {
        dist[T] = nd;
        prev[T] = u;
      }
    }
  }
  if (dist[T] === Infinity) return null;
  const out: Vec3[] = [];
  let c = T;
  let guard = 0;
  while (c !== S && c >= 0 && guard++ < n + 4) {
    out.push(pos(c));
    c = prev[c]!;
  }
  return out.reverse();
}
