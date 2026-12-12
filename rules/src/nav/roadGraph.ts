/**
 * The long-distance road graph (ai.md d.1): nodes at road vertices (merged where roads meet), every ~100 m along
 * roads, trails and rails, at bridges, fords and ferries, and one node per settlement. Built once at world load from
 * world.json (`roads`, `rails`, `road_crossings`, `settlements`). Travel costs depend on the agent profile.
 */
import type { NavProfile } from './config';
import { IdHeap } from './heap';
import type { NavRoadData } from './ports';

export type RoadEdgeKind = 'main_road' | 'wagon_trail' | 'footpath' | 'rail' | 'access';

export interface RoadNode {
  id: number;
  x: number;
  z: number;
  kind: 'vertex' | 'settlement' | 'crossing' | 'station';
  /** Settlement id, crossing name or station name. */
  ref?: string;
  crossing?: { kind: string; depth_m: number; width_m: number };
}

export interface RoadEdge {
  a: number;
  b: number;
  length_m: number;
  kind: RoadEdgeKind;
  /** Road or rail line id. */
  line: string;
}

export interface RoadRoute {
  /** Road node ids from the entry node to the exit node. */
  nodes: number[];
  /** Waypoints: from, road nodes, to. */
  points: { x: number; z: number; node: number }[];
  /** Length along the route including the access legs, metres. */
  length_m: number;
  /** Travel time for the profile, seconds (or metres when metric is 'length'). */
  cost: number;
  /** Straight access legs at both ends. */
  access_m: [number, number];
  expansions: number;
}

export interface RoadBuildOptions {
  spacing_m?: number;
  /** Include rail lines (walkable rail beds; never for wagons). Default true. */
  includeRails?: boolean;
}

export interface RouteOptions {
  /** 'time' (default): seconds for the profile. 'length': metres (roads only unless rails are allowed). */
  metric?: 'time' | 'length';
  /** Ignore rail edges. */
  roadsOnly?: boolean;
  /** Entry and exit candidates searched around each end (default 4 nearest nodes within 3 km). */
  candidates?: number;
}

/** Speeds by profile id and edge kind (m/s). Nav choices except the rider's 9 m/s canter (world.json travel matrix). */
const SPEED: Record<string, Partial<Record<RoadEdgeKind, number>>> = {
  foot: { main_road: 3.5, wagon_trail: 3.5, footpath: 3.5, rail: 3.0, access: 3.0 },
  rider: { main_road: 9, wagon_trail: 9, footpath: 9, rail: 5, access: 6 },
  wagon: { main_road: 3.5, wagon_trail: 3.0, access: 2.5 },
};
const FERRY_WAIT_S = 120; // nav choice: the bayou ferry
const OFFROAD_FACTOR = 1.3; // access legs are cross-country

const vkey = (x: number, z: number) => `${Math.round(x)},${Math.round(z)}`;

export class RoadGraph {
  readonly nodes: RoadNode[] = [];
  readonly edges: RoadEdge[] = [];
  readonly adj: number[][] = [];
  private readonly settlementNodes = new Map<string, number>();
  private readonly settlementRoadNodes = new Map<string, number>();
  private readonly byKey = new Map<string, number>();

  static build(data: NavRoadData, opts: RoadBuildOptions = {}): RoadGraph {
    const g = new RoadGraph();
    const spacing = opts.spacing_m ?? 100;
    // roads, with crossings inserted into their polylines
    for (const road of data.roads) {
      const pts = road.polyline.map((p) => ({ x: p[0]!, z: p[1]!, cross: undefined as undefined | NavRoadData['road_crossings'][number] }));
      for (const c of data.road_crossings.filter((c) => c.road === road.id)) {
        let best = -1;
        let bestD = Infinity;
        let bestT = 0;
        for (let i = 0; i + 1 < pts.length; i++) {
          const { d, t } = segDist(pts[i]!, pts[i + 1]!, c.pos[0]!, c.pos[1]!);
          if (d < bestD) {
            bestD = d;
            best = i;
            bestT = t;
          }
        }
        if (best < 0) continue;
        const a = pts[best]!;
        const b = pts[best + 1]!;
        const q = { x: a.x + (b.x - a.x) * bestT, z: a.z + (b.z - a.z) * bestT, cross: c };
        if (bestT <= 1e-6) a.cross = c;
        else if (bestT >= 1 - 1e-6) b.cross = c;
        else pts.splice(best + 1, 0, q);
      }
      const kind = (road.type === 'main_road' || road.type === 'wagon_trail' || road.type === 'footpath' ? road.type : 'wagon_trail') as RoadEdgeKind;
      g.addPolyline(pts, kind, road.id, spacing);
    }
    // settlements: a node at the centre, joined to the nearest road node
    const roadNodeCount = g.nodes.length;
    for (const s of data.settlements) {
      let best = -1;
      let bestD = Infinity;
      for (let i = 0; i < roadNodeCount; i++) {
        const d = Math.hypot(g.nodes[i]!.x - s.centre[0]!, g.nodes[i]!.z - s.centre[1]!);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      }
      const id = g.addNode(s.centre[0]!, s.centre[1]!, 'settlement', s.id);
      g.settlementNodes.set(s.id, id);
      if (best >= 0) {
        g.settlementRoadNodes.set(s.id, best);
        g.addEdge(id, best, 'access', `access:${s.id}`);
      }
    }
    // rails, joined to the road network at stations
    if (opts.includeRails !== false && data.rails) {
      for (const line of data.rails.lines) {
        const pts = line.polyline.map((p) => ({ x: p[0]!, z: p[1]!, cross: undefined }));
        const ids = g.addPolyline(pts, 'rail', line.id, spacing);
        for (const st of line.stations ?? []) {
          // nearest node of this line to the station, and nearest road node within 400 m
          let ln = -1;
          let lnD = Infinity;
          for (const i of ids) {
            const d = Math.hypot(g.nodes[i]!.x - st.pos[0]!, g.nodes[i]!.z - st.pos[1]!);
            if (d < lnD) {
              lnD = d;
              ln = i;
            }
          }
          let rn = -1;
          let rnD = Infinity;
          for (let i = 0; i < roadNodeCount; i++) {
            const d = Math.hypot(g.nodes[i]!.x - st.pos[0]!, g.nodes[i]!.z - st.pos[1]!);
            if (d < rnD) {
              rnD = d;
              rn = i;
            }
          }
          if (ln >= 0 && rn >= 0 && rnD < 400) g.addEdge(ln, rn, 'access', `station:${st.name}`);
          if (ln >= 0 && st.settlement && g.settlementNodes.has(st.settlement)) {
            const sn = g.settlementNodes.get(st.settlement)!;
            if (Math.hypot(g.nodes[sn]!.x - g.nodes[ln]!.x, g.nodes[sn]!.z - g.nodes[ln]!.z) < 600) g.addEdge(ln, sn, 'access', `station:${st.name}`);
          }
        }
      }
    }
    return g;
  }

  private addNode(x: number, z: number, kind: RoadNode['kind'], ref?: string): number {
    const id = this.nodes.length;
    this.nodes.push({ id, x, z, kind, ...(ref ? { ref } : {}) });
    this.adj.push([]);
    return id;
  }

  private vertex(x: number, z: number): number {
    const k = vkey(x, z);
    const e = this.byKey.get(k);
    if (e !== undefined) return e;
    const id = this.addNode(x, z, 'vertex');
    this.byKey.set(k, id);
    return id;
  }

  private addEdge(a: number, b: number, kind: RoadEdgeKind, line: string): void {
    if (a === b) return;
    const na = this.nodes[a]!;
    const nb = this.nodes[b]!;
    const e = this.edges.length;
    this.edges.push({ a, b, length_m: Math.hypot(nb.x - na.x, nb.z - na.z), kind, line });
    this.adj[a]!.push(e);
    this.adj[b]!.push(e);
  }

  private addPolyline(pts: { x: number; z: number; cross?: NavRoadData['road_crossings'][number] | undefined }[], kind: RoadEdgeKind, line: string, spacing: number): number[] {
    const ids: number[] = [];
    let prev = -1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i]!;
      if (prev >= 0) {
        const a = this.nodes[prev]!;
        const len = Math.hypot(p.x - a.x, p.z - a.z);
        const parts = Math.ceil(len / spacing - 1e-9);
        for (let k = 1; k < parts; k++) {
          const t = k / parts;
          const mid = this.vertex(a.x + (p.x - a.x) * t, a.z + (p.z - a.z) * t);
          this.addEdge(prev, mid, kind, line);
          ids.push(mid);
          prev = mid;
        }
      }
      const id = this.vertex(p.x, p.z);
      if (p.cross) {
        const n = this.nodes[id]!;
        n.kind = 'crossing';
        n.ref = p.cross.name ?? `${p.cross.road}:${p.cross.river}`;
        n.crossing = { kind: p.cross.kind, depth_m: p.cross.depth_m, width_m: p.cross.river_width_m };
      }
      if (prev >= 0) this.addEdge(prev, id, kind, line);
      ids.push(id);
      prev = id;
    }
    return ids;
  }

  settlementNode(id: string): number {
    return this.settlementNodes.get(id) ?? -1;
  }

  /** The road vertex nearest the settlement centre (how world_build.py measured its travel matrix). */
  settlementRoadNode(id: string): number {
    return this.settlementRoadNodes.get(id) ?? -1;
  }

  /** Cost of an edge for a profile (s for 'time', m for 'length'); Infinity if the profile may not use it. */
  edgeCost(e: RoadEdge, profile: NavProfile, metric: 'time' | 'length', roadsOnly: boolean): number {
    if (roadsOnly && (e.kind === 'rail' || e.line.startsWith('station:'))) return Infinity;
    const sp = (SPEED[profile.id] ?? SPEED.foot!)[e.kind];
    if (!sp) return Infinity;
    let extra = 0;
    for (const n of [this.nodes[e.a]!, this.nodes[e.b]!]) {
      const c = n.crossing;
      if (!c) continue;
      if (c.kind === 'ford' && c.depth_m > profile.maxWade_m) return Infinity;
      if (c.kind === 'ferry') extra += FERRY_WAIT_S / 2;
      if (c.kind === 'ford') extra += c.width_m / (sp * 0.5) / 2; // half the crossing each side of the node
    }
    return metric === 'length' ? e.length_m : e.length_m / sp + extra;
  }

  nearestNodes(x: number, z: number, k: number, maxDist = 3000, roadOnly = false): number[] {
    const cand: { i: number; d: number }[] = [];
    for (let i = 0; i < this.nodes.length; i++) {
      const n = this.nodes[i]!;
      if (roadOnly && n.kind === 'settlement') continue;
      const d = Math.hypot(n.x - x, n.z - z);
      if (d <= maxDist) cand.push({ i, d });
    }
    cand.sort((a, b) => a.d - b.d || a.i - b.i);
    return cand.slice(0, k).map((c) => c.i);
  }

  /** Shortest path between two road nodes (A*). */
  nodePath(a: number, b: number, profile: NavProfile, opts: RouteOptions = {}): RoadRoute | null {
    return this.search([{ node: a, cost: 0, dist: 0 }], [{ node: b, cost: 0, dist: 0 }], profile, opts, this.nodes[a]!, this.nodes[b]!);
  }

  /** Route between two world points: access legs to and from the network plus the road path. */
  route(from: { x: number; z: number }, to: { x: number; z: number }, profile: NavProfile, opts: RouteOptions = {}): RoadRoute | null {
    const metric = opts.metric ?? 'time';
    const k = opts.candidates ?? 4;
    const accessSpeed = (SPEED[profile.id] ?? SPEED.foot!).access ?? 2.5;
    const mk = (x: number, z: number) =>
      this.nearestNodes(x, z, k, 3000, true).map((node) => {
        const d = Math.hypot(this.nodes[node]!.x - x, this.nodes[node]!.z - z) * OFFROAD_FACTOR;
        return { node, dist: d / OFFROAD_FACTOR, cost: metric === 'length' ? d : d / accessSpeed };
      });
    const starts = mk(from.x, from.z);
    const goals = mk(to.x, to.z);
    if (!starts.length || !goals.length) return null;
    return this.search(starts, goals, profile, opts, from, to);
  }

  private search(
    starts: { node: number; cost: number; dist: number }[],
    goals: { node: number; cost: number; dist: number }[],
    profile: NavProfile,
    opts: RouteOptions,
    from: { x: number; z: number },
    to: { x: number; z: number },
  ): RoadRoute | null {
    const metric = opts.metric ?? 'time';
    const roadsOnly = opts.roadsOnly ?? false;
    const speeds = SPEED[profile.id] ?? SPEED.foot!;
    const vmax = Math.max(...Object.values(speeds).filter((v): v is number => typeof v === 'number'));
    const N = this.nodes.length;
    const g = new Float64Array(N).fill(Infinity);
    const parent = new Int32Array(N).fill(-1);
    const closed = new Uint8Array(N);
    const exit = new Map<number, number>();
    for (const q of goals) exit.set(q.node, Math.min(exit.get(q.node) ?? Infinity, q.cost));
    const heap = new IdHeap(256);
    const hOf = (i: number) => {
      const n = this.nodes[i]!;
      const d = Math.hypot(n.x - to.x, n.z - to.z);
      return metric === 'length' ? d : d / vmax; // admissible: access legs cost at least the straight distance
    };
    for (const s of starts) {
      if (s.cost < g[s.node]!) {
        g[s.node] = s.cost;
        heap.push(s.node, s.cost + hOf(s.node), 0);
      }
    }
    let bestGoal = -1;
    let bestCost = Infinity;
    let expansions = 0;
    while (heap.size) {
      const u = heap.pop();
      if (closed[u]) continue;
      if (heap.lastF >= bestCost) break;
      closed[u] = 1;
      expansions++;
      const ex = exit.get(u);
      if (ex !== undefined && g[u]! + ex < bestCost) {
        bestCost = g[u]! + ex;
        bestGoal = u;
      }
      for (const ei of this.adj[u]!) {
        const e = this.edges[ei]!;
        const v = e.a === u ? e.b : e.a;
        if (closed[v]) continue;
        const c = this.edgeCost(e, profile, metric, roadsOnly);
        if (!Number.isFinite(c)) continue;
        const ng = g[u]! + c;
        if (ng < g[v]! - 1e-9) {
          g[v] = ng;
          parent[v] = u;
          heap.push(v, ng + hOf(v), 0);
        }
      }
    }
    if (bestGoal < 0) return null;
    const nodes: number[] = [];
    for (let i = bestGoal; i >= 0; i = parent[i]!) nodes.push(i);
    nodes.reverse();
    let length = 0;
    for (let i = 0; i + 1 < nodes.length; i++) {
      const a = this.nodes[nodes[i]!]!;
      const b = this.nodes[nodes[i + 1]!]!;
      length += Math.hypot(b.x - a.x, b.z - a.z);
    }
    const first = this.nodes[nodes[0]!]!;
    const last = this.nodes[nodes[nodes.length - 1]!]!;
    const acc0 = Math.hypot(first.x - from.x, first.z - from.z);
    const acc1 = Math.hypot(last.x - to.x, last.z - to.z);
    const points = [{ x: from.x, z: from.z, node: -1 }, ...nodes.map((i) => ({ x: this.nodes[i]!.x, z: this.nodes[i]!.z, node: i })), { x: to.x, z: to.z, node: -1 }];
    return { nodes, points, length_m: length + acc0 + acc1, cost: bestCost, access_m: [acc0, acc1], expansions };
  }

  /** Connected components over all edges a profile may use (for the "every settlement is connected" check). */
  components(profile: NavProfile, roadsOnly = false): Int32Array {
    const comp = new Int32Array(this.nodes.length).fill(-1);
    let c = 0;
    for (let s = 0; s < this.nodes.length; s++) {
      if (comp[s]! >= 0) continue;
      const stack = [s];
      comp[s] = c;
      while (stack.length) {
        const u = stack.pop()!;
        for (const ei of this.adj[u]!) {
          const e = this.edges[ei]!;
          if (!Number.isFinite(this.edgeCost(e, profile, 'length', roadsOnly))) continue;
          const v = e.a === u ? e.b : e.a;
          if (comp[v]! < 0) {
            comp[v] = c;
            stack.push(v);
          }
        }
      }
      c++;
    }
    return comp;
  }
}

function segDist(a: { x: number; z: number }, b: { x: number; z: number }, x: number, z: number): { d: number; t: number } {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const L2 = dx * dx + dz * dz;
  let t = L2 > 0 ? ((x - a.x) * dx + (z - a.z) * dz) / L2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return { d: Math.hypot(a.x + dx * t - x, a.z + dz * t - z), t };
}
