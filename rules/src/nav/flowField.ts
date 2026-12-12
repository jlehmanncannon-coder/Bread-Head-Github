/**
 * Flow fields for panicking crowds and crowds moving to a goal in town (ai.md d.8). One Dijkstra field over the 2 m
 * macro grid of the loaded tiles within 120 m of the source; goals are building doors away from the source and the
 * field's edge (panic) or the given points (crowd goal). Cells near the source and inside live fire lanes cost more.
 * All fleeing civilians descend the same field: zero per-NPC path cost. At most 3 live fields; a new source within
 * 30 m of a live panic field updates it. Built in slices from the path budget.
 */
import type { NavConfig } from './config';
import { IdHeap } from './heap';
import { MACRO_E, MACRO_OPEN, MACRO_S } from './tileAbstract';
import type { P3 } from './types';
import type { NavWorld } from './world';

export interface FlowFieldRequest {
  kind: 'panic' | 'goal';
  source: P3;
  /** Crowd goals (kind 'goal'); ignored for panic. */
  goals?: P3[];
  radius_m?: number;
  /** Panic: doors closer than this to the source are not safe (default 15 m). */
  minDoorDistance_m?: number;
}

export interface FlowField {
  id: number;
  kind: 'panic' | 'goal';
  source: P3;
  radius_m: number;
  cell_m: number;
  /** Grid origin and size (cells per side). */
  x0: number;
  z0: number;
  n: number;
  open: Uint8Array;
  conn: Uint8Array;
  cost: Float32Array;
  dist: Float64Array;
  goal: Uint8Array;
  state: 'building' | 'ready';
  /** Expansions spent so far. */
  expansions: number;
  revision: number;
  req: FlowFieldRequest;
}

const LANE_COST = 40; // extra cost (×10 per metre) per cell inside a live fire lane
const NEAR_SOURCE_MULT = 2; // up to ×3 cost next to the source

export class FlowFields {
  private readonly fields: FlowField[] = [];
  private readonly heaps = new Map<number, IdHeap>();
  private nextId = 1;
  private lanes: { a: P3; b: P3; r: number }[] = [];

  constructor(
    private readonly world: NavWorld,
    private readonly cfg: NavConfig,
  ) {}

  setFireLanes(lanes: { a: P3; b: P3; radius_m?: number }[]): void {
    this.lanes = lanes.map((l) => ({ a: l.a, b: l.b, r: l.radius_m ?? 1 }));
  }

  busy(): boolean {
    return this.fields.some((f) => f.state === 'building');
  }

  get(id: number): FlowField | null {
    return this.fields.find((f) => f.id === id) ?? null;
  }

  release(id: number): void {
    const i = this.fields.findIndex((f) => f.id === id);
    if (i >= 0) this.fields.splice(i, 1);
    this.heaps.delete(id);
  }

  request(req: FlowFieldRequest): number {
    if (req.kind === 'panic') {
      const near = this.fields.find((f) => f.kind === 'panic' && Math.hypot(f.source.x - req.source.x, f.source.z - req.source.z) <= this.cfg.flowMergeRadius_m);
      if (near) {
        // update the existing field: move its source to the midpoint and rebuild
        near.req = { ...near.req, source: { x: (near.source.x + req.source.x) / 2, y: req.source.y, z: (near.source.z + req.source.z) / 2 } };
        this.init(near);
        return near.id;
      }
    }
    if (this.fields.length >= this.cfg.flowMax) {
      const old = this.fields.shift()!;
      this.heaps.delete(old.id);
    }
    const f = { id: this.nextId++, req, revision: 0 } as FlowField;
    this.init(f);
    this.fields.push(f);
    return f.id;
  }

  invalidate(_slot: number): void {
    for (const f of this.fields) this.init(f);
  }

  private init(f: FlowField): void {
    const req = f.req;
    const R = req.radius_m ?? this.cfg.flowRadius_m;
    const c = this.cfg.macro_m;
    const n = Math.ceil((2 * R) / c);
    f.kind = req.kind;
    f.source = req.source;
    f.radius_m = R;
    f.cell_m = c;
    // align to the macro grid so a field cell is exactly one tile macro cell
    f.x0 = Math.floor((req.source.x - R) / c) * c;
    f.z0 = Math.floor((req.source.z - R) / c) * c;
    f.n = n;
    f.open = new Uint8Array(n * n);
    f.conn = new Uint8Array(n * n);
    f.cost = new Float32Array(n * n);
    f.dist = new Float64Array(n * n).fill(Infinity);
    f.goal = new Uint8Array(n * n);
    f.state = 'building';
    f.expansions = 0;
    f.revision++;
    const w = this.world;
    const foot = 0;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = f.x0 + (i + 0.5) * c;
        const z = f.z0 + (j + 0.5) * c;
        const dS = Math.hypot(x - req.source.x, z - req.source.z);
        if (dS > R) continue;
        const rec = w.tileAtPoint(x, z);
        if (!rec) continue;
        const t = rec.data;
        const q = rec.pmap[foot]!;
        if (q < 0) continue;
        const mN = t.macroN;
        const mi = Math.floor((x - t.originX) / (t.n * t.cell_m / mN));
        const mj = Math.floor((z - t.originZ) / (t.n * t.cell_m / mN));
        const base = (q * mN * mN + mj * mN + mi) * 2;
        const mf = t.macro[base]!;
        if (!(mf & MACRO_OPEN)) continue;
        const k = j * n + i;
        f.open[k] = 1;
        // connectivity east/south: inside a tile from the macro bits; across tile borders assume open-to-open
        let bits = 0;
        if (mi < mN - 1) bits |= mf & MACRO_E ? 1 : 0;
        else bits |= 1 | 8; // 8 = border: check openness only
        if (mj < mN - 1) bits |= mf & MACRO_S ? 2 : 0;
        else bits |= 2 | 16;
        f.conn[k] = bits;
        let cost = (c * t.macro[base + 1]!) / 10;
        cost *= 1 + NEAR_SOURCE_MULT * Math.max(0, 1 - dS / R);
        for (const l of this.lanes) if (segDist(l.a, l.b, x, z) <= l.r + c * 0.5) cost += (LANE_COST * c) / 10;
        f.cost[k] = cost;
        if (req.kind === 'panic' && dS > R - c * 1.5) f.goal[k] = 1;
      }
    }
    // goals
    if (req.kind === 'goal') {
      for (const g of req.goals ?? []) {
        const i = Math.floor((g.x - f.x0) / c);
        const j = Math.floor((g.z - f.z0) / c);
        if (i >= 0 && j >= 0 && i < n && j < n && f.open[j * n + i]) f.goal[j * n + i] = 1;
      }
    } else {
      const minDoor = req.minDoorDistance_m ?? 15;
      for (const rec of w.loaded()) {
        const t = rec.data;
        if (t.originX > req.source.x + R || t.originX + t.n * t.cell_m < req.source.x - R) continue;
        if (t.originZ > req.source.z + R || t.originZ + t.n * t.cell_m < req.source.z - R) continue;
        for (const l of t.links) {
          if (l.exec.kind !== 'door' || l.exec.state === 'locked') continue;
          for (const end of [l.a, l.b]) {
            const d = Math.hypot(end.x - req.source.x, end.z - req.source.z);
            if (d < minDoor || d > R) continue;
            const i = Math.floor((end.x - f.x0) / c);
            const j = Math.floor((end.z - f.z0) / c);
            if (i >= 0 && j >= 0 && i < n && j < n && f.open[j * n + i]) f.goal[j * n + i] = 1;
          }
        }
      }
    }
    const heap = new IdHeap(1024);
    for (let k = 0; k < n * n; k++)
      if (f.goal[k]) {
        f.dist[k] = 0;
        heap.push(k, 0);
      }
    this.heaps.set(f.id, heap);
  }

  /** Spend up to `budget` expansions on fields still building (oldest first). Returns expansions used. */
  step(budget: number): number {
    let used = 0;
    for (const f of this.fields) {
      if (f.state !== 'building' || used >= budget) continue;
      const heap = this.heaps.get(f.id)!;
      const n = f.n;
      while (used < budget) {
        const u = heap.pop();
        if (u < 0) {
          f.state = 'ready';
          break;
        }
        const du = heap.lastF;
        if (du > f.dist[u]!) continue;
        used++;
        f.expansions++;
        const ui = u % n;
        const uj = (u / n) | 0;
        for (let d = 0; d < 4; d++) {
          const vi = ui + (d === 0 ? 1 : d === 2 ? -1 : 0);
          const vj = uj + (d === 1 ? 1 : d === 3 ? -1 : 0);
          if (vi < 0 || vj < 0 || vi >= n || vj >= n) continue;
          const v = vj * n + vi;
          if (!f.open[v] || !this.connected(f, u, v, d)) continue;
          const nd = du + (f.cost[u]! + f.cost[v]!) / 2;
          if (nd < f.dist[v]! - 1e-9) {
            f.dist[v] = nd;
            heap.push(v, nd);
          }
        }
      }
    }
    return used;
  }

  private connected(f: FlowField, u: number, v: number, d: number): boolean {
    // d: 0 E, 1 S, 2 W, 3 N (from u to v)
    if (d === 0) return (f.conn[u]! & 1) !== 0;
    if (d === 1) return (f.conn[u]! & 2) !== 0;
    if (d === 2) return (f.conn[v]! & 1) !== 0;
    return (f.conn[v]! & 2) !== 0;
  }

  /** Steepest-descent direction at a point (8 neighbours, diagonals only when both sides are open). */
  direction(id: number, pos: P3): { x: number; z: number; atGoal: boolean } | null {
    const f = this.get(id);
    if (!f || f.state !== 'ready') return null;
    const n = f.n;
    const i = Math.floor((pos.x - f.x0) / f.cell_m);
    const j = Math.floor((pos.z - f.z0) / f.cell_m);
    if (i < 0 || j < 0 || i >= n || j >= n) return { x: 0, z: 0, atGoal: false };
    const u = j * n + i;
    if (f.goal[u]) return { x: 0, z: 0, atGoal: true };
    const next = this.descend(f, u);
    if (next < 0) return { x: 0, z: 0, atGoal: false };
    const tx = f.x0 + ((next % n) + 0.5) * f.cell_m;
    const tz = f.z0 + (((next / n) | 0) + 0.5) * f.cell_m;
    const dx = tx - pos.x;
    const dz = tz - pos.z;
    const l = Math.hypot(dx, dz);
    if (l < 1e-9) return { x: 0, z: 0, atGoal: false };
    return { x: dx / l, z: dz / l, atGoal: false };
  }

  /** The neighbour cell with the lowest distance (-1 if none lower). */
  descend(f: FlowField, u: number): number {
    const n = f.n;
    const ui = u % n;
    const uj = (u / n) | 0;
    let best = -1;
    let bestD = f.dist[u]!;
    const orthOk: boolean[] = [];
    for (let d = 0; d < 4; d++) {
      const vi = ui + (d === 0 ? 1 : d === 2 ? -1 : 0);
      const vj = uj + (d === 1 ? 1 : d === 3 ? -1 : 0);
      let ok = false;
      if (vi >= 0 && vj >= 0 && vi < n && vj < n) {
        const v = vj * n + vi;
        ok = f.open[v] === 1 && this.connected(f, u, v, d);
        if (ok && f.dist[v]! < bestD - 1e-9) {
          bestD = f.dist[v]!;
          best = v;
        }
      }
      orthOk.push(ok);
    }
    const diag: [number, number, number, number][] = [
      [0, 1, 1, 1],
      [1, 2, -1, 1],
      [2, 3, -1, -1],
      [3, 0, 1, -1],
    ];
    for (const [a, b, dx, dz] of diag) {
      if (!orthOk[a] || !orthOk[b]) continue;
      const vi = ui + dx;
      const vj = uj + dz;
      if (vi < 0 || vj < 0 || vi >= n || vj >= n) continue;
      const v = vj * n + vi;
      if (!f.open[v]) continue;
      const dv = f.dist[v]!;
      if (dv < bestD - 1e-9) {
        bestD = dv;
        best = v;
      }
    }
    return best;
  }
}

function segDist(a: P3, b: P3, x: number, z: number): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const L2 = dx * dx + dz * dz;
  let t = L2 > 0 ? ((x - a.x) * dx + (z - a.z) * dz) / L2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(a.x + dx * t - x, a.z + dz * t - z);
}
