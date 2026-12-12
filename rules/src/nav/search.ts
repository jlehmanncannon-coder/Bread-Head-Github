/**
 * Cell-level A* over the loaded tiles (ai.md d.4): octile heuristic, deterministic heap, sliced across ticks by an
 * expansion budget, capped per request, with a partial result to the explored node closest to the goal.
 * The search state is plain typed arrays owned by the request, so several requests can be in flight and the result
 * never depends on how the work was sliced.
 */
import { hyp } from './detmath';
import { NavFlag, SURFACE_COST } from './config';
import { IdHeap, IntIndex } from './heap';
import type { NavLink, P3 } from './types';
import { NODE_SHIFT, nodeSlot, nodeSpan, type NavWorld } from './world';

export interface SearchWindow {
  tx0: number;
  tz0: number;
  tx1: number;
  tz1: number;
}

export interface SearchOptions {
  p: number;
  allowSwim: boolean;
  cap: number;
  window?: SearchWindow;
}

export type SearchState = 'running' | 'found' | 'exhausted' | 'cap';

export interface SearchResult {
  nodes: number[];
  /** links[i] is the link used to go from nodes[i] to nodes[i + 1], or null for a walk. */
  links: (NavLink | null)[];
  cost: number;
  reachedGoal: boolean;
}

const SQRT2 = Math.SQRT2;
const DIAG: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
];

export class CellSearch {
  state: SearchState = 'running';
  expansions = 0;
  private readonly heap = new IdHeap(512);
  private readonly index = new IntIndex(2048);
  private node = new Int32Array(1024);
  private g = new Float64Array(1024);
  private parent = new Int32Array(1024);
  private via: (NavLink | null)[] = [];
  private closed = new Uint8Array(1024);
  private count = 0;
  private best = 0;
  private bestH = Infinity;
  private bestG = Infinity;
  private readonly hScale: number;
  private readonly speed: number;
  private readonly tmpA: P3 = { x: 0, y: 0, z: 0 };
  private readonly tmpB: P3 = { x: 0, y: 0, z: 0 };
  /** Index of the goal entry when found. */
  private goalIdx = -1;

  constructor(
    private readonly world: NavWorld,
    readonly start: number,
    readonly goal: number,
    readonly goalPos: P3,
    readonly opts: SearchOptions,
  ) {
    const pr = world.profiles[opts.p]!;
    // Base ground cost (10) per metre, not the road's 8, times the mean of the profile's road and off-road
    // multipliers: a tight heuristic keeps a 25 m town move to a few hundred expansions (d.4). It is admissible on
    // plain ground for people on foot; on roads (and for wagons, whose road and off-road costs differ by 3×) it is a
    // weighted A*, so a road path may be somewhat longer than the optimum. Tests pin the exact case.
    this.hScale = SURFACE_COST[0]! * ((pr.roadMult + pr.offRoadMult) / 2);
    this.speed = pr.speed_mps;
    const i = this.add(start, 0, -1, null);
    const h = this.h(start);
    this.heap.push(i, h, h);
    this.best = i;
    this.bestH = h;
    this.bestG = 0;
  }

  private add(n: number, g: number, parent: number, via: NavLink | null): number {
    if (this.count === this.node.length) this.grow();
    const i = this.count++;
    this.node[i] = n;
    this.g[i] = g;
    this.parent[i] = parent;
    this.via[i] = via;
    this.closed[i] = 0;
    this.index.set(n, i);
    return i;
  }

  private grow(): void {
    const cap = this.node.length * 2;
    const n2 = new Int32Array(cap);
    n2.set(this.node);
    this.node = n2;
    const g2 = new Float64Array(cap);
    g2.set(this.g);
    this.g = g2;
    const p2 = new Int32Array(cap);
    p2.set(this.parent);
    this.parent = p2;
    const c2 = new Uint8Array(cap);
    c2.set(this.closed);
    this.closed = c2;
  }

  /** Octile distance to the goal × the cheapest cost per metre (admissible). */
  private h(n: number): number {
    const a = this.world.pos(n, this.tmpA);
    const dx = Math.abs(a.x - this.goalPos.x);
    const dz = Math.abs(a.z - this.goalPos.z);
    const oct = dx > dz ? dx + (SQRT2 - 1) * dz : dz + (SQRT2 - 1) * dx;
    // climbing or dropping costs at least 4 per metre (a 3.5 m jump-down costs 14): keeps storeys apart
    return oct * this.hScale + Math.abs(a.y - this.goalPos.y) * 4;
  }

  private inWindow(n: number): boolean {
    const w = this.opts.window;
    if (!w) return true;
    const t = this.world.tiles[nodeSlot(n)]!.data;
    return t.tx >= w.tx0 && t.tx <= w.tx1 && t.tz >= w.tz0 && t.tz <= w.tz1;
  }

  private ok(n: number): boolean {
    return n >= 0 && this.world.walkable(n, this.opts.p, this.opts.allowSwim) && this.inWindow(n);
  }

  private relax(fromIdx: number, to: number, stepCost: number, via: NavLink | null): void {
    const ng = this.g[fromIdx]! + stepCost;
    let i = this.index.get(to);
    if (i >= 0) {
      if (this.closed[i] || ng >= this.g[i]! - 1e-9) return;
      this.g[i] = ng;
      this.parent[i] = fromIdx;
      this.via[i] = via;
    } else i = this.add(to, ng, fromIdx, via);
    const h = this.h(to);
    this.heap.push(i, ng + h, h);
  }

  private walkCost(from: number, to: number, dist: number): number {
    const w = this.world;
    let c = (dist * (w.moveCost(from, this.opts.p) + w.moveCost(to, this.opts.p))) / 2;
    const tt = w.tiles[nodeSlot(to)]!.data;
    if (tt.flags[nodeSpan(to)]! & NavFlag.Door) {
      const ft = w.tiles[nodeSlot(from)]!.data;
      if (!(ft.flags[nodeSpan(from)]! & NavFlag.Door)) c += w.doorTime(to) * this.speed * 10;
    }
    return c;
  }

  /** Run up to `budget` expansions. Returns the number used. */
  step(budget: number): number {
    if (this.state !== 'running') return 0;
    const w = this.world;
    const p = this.opts.p;
    let used = 0;
    while (used < budget) {
      if (this.expansions >= this.opts.cap) {
        this.state = 'cap';
        break;
      }
      const ui = this.heap.pop();
      if (ui < 0) {
        this.state = 'exhausted';
        break;
      }
      if (this.closed[ui]) continue;
      this.closed[ui] = 1;
      used++;
      this.expansions++;
      const u = this.node[ui]!;
      const gu = this.g[ui]!;
      const hu = this.h(u);
      if (hu < this.bestH - 1e-9 || (Math.abs(hu - this.bestH) <= 1e-9 && gu < this.bestG)) {
        this.bestH = hu;
        this.bestG = gu;
        this.best = ui;
      }
      if (u === this.goal) {
        this.goalIdx = ui;
        this.state = 'found';
        break;
      }
      const pu = w.pos(u, this.tmpB);
      const ux = pu.x;
      const uz = pu.z;
      const orth: number[] = [-1, -1, -1, -1];
      for (let d = 0; d < 4; d++) {
        const v = w.neighbour(u, d);
        if (!this.ok(v) || !w.stepOk(u, v, p)) continue;
        orth[d] = v;
        const pv = w.pos(v, this.tmpA);
        const dist = hyp(pv.x - ux, pv.z - uz);
        this.relax(ui, v, this.walkCost(u, v, dist), null);
      }
      for (const [d1, d2] of DIAG) {
        const a = orth[d1]!;
        const b = orth[d2]!;
        if (a < 0 || b < 0) continue;
        const v = w.diagonal(u, d1, d2);
        if (!this.ok(v) || !w.stepOk(a, v, p) || !w.stepOk(b, v, p)) continue;
        const pv = w.pos(v, this.tmpA);
        const dist = hyp(pv.x - ux, pv.z - uz);
        this.relax(ui, v, this.walkCost(u, v, dist), null);
      }
      const rec = w.tiles[nodeSlot(u)]!;
      if (rec.linksFrom.size) {
        const bit = w.bitFor(rec, p);
        for (const { link, to } of w.linksFrom(u)) {
          if (!(link.profileMask & bit) || !this.ok(to)) continue;
          this.relax(ui, to, link.cost_s * this.speed * 10 + 1, link);
        }
      }
    }
    return used;
  }

  result(): SearchResult {
    const end = this.goalIdx >= 0 ? this.goalIdx : this.best;
    const nodes: number[] = [];
    const links: (NavLink | null)[] = [];
    for (let i = end; i >= 0; i = this.parent[i]!) {
      nodes.push(this.node[i]!);
      links.push(this.via[i] ?? null);
    }
    nodes.reverse();
    links.reverse();
    // links[i] currently belongs to the edge INTO nodes[i]; shift to "out of nodes[i]"
    const out: (NavLink | null)[] = [];
    for (let i = 0; i < nodes.length - 1; i++) out.push(links[i + 1]!);
    return { nodes, links: out, cost: this.g[end]!, reachedGoal: this.goalIdx >= 0 };
  }
}

export const NODE_NONE = -1;
export { NODE_SHIFT };
