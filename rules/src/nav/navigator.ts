/**
 * The navigator: tile lifecycle, the path service (priority queue, per-tick expansion budget, requests sliced
 * across ticks, hierarchical planning, lazy refinement, cache, corridor sharing, replanning on tile changes),
 * steering targets along corridors, flow fields and spatial queries. One instance per world.
 *
 * Determinism: every loop runs in a fixed order (request priority, age, slot, id; tiles by slot; nodes by id).
 * The result of a path request never depends on how its expansions were sliced across ticks.
 */
import { hyp } from './detmath';
import type { EventBus, Rng } from '../core';
import './events';
import {
  DEFAULT_NAV_CONFIG,
  DEFAULT_PROFILES,
  type NavConfig,
  type NavLinkKind,
  type NavProfile,
} from './config';
import type {
  CorridorPoint,
  DistanceEstimate,
  EscapeRoute,
  FleeResult,
  PathReason,
  PathRequestInput,
  PathState,
  PathStatus,
  SteerTarget,
} from './api';
import { abstractRoute } from './abstractSearch';
import { FlowFields, type FlowFieldRequest } from './flowField';
import type { RoadGraph } from './roadGraph';
import { CellSearch } from './search';
import { lineWalk, smoothPath } from './smooth';
import type { SteerProbe } from './steering';
import type { NavLink, NavTileData, P3 } from './types';
import {
  escapeRoutes,
  fleeDirection,
  isReachable,
  lineOfWalk,
  nearestNavigable,
  pathDistanceEstimate,
  pointsWithLineOfWalk,
  randomReachablePoint,
  type EscapeOptions,
  type NodeHit,
} from './queries';
import { NavWorld, nodeSlot } from './world';

export interface NavigatorOptions {
  config?: Partial<NavConfig>;
  profiles?: readonly NavProfile[];
  bus?: EventBus;
  roads?: RoadGraph | null;
}

interface Leg {
  p: number;
  start: P3;
  goal: P3;
  linkAfter: 'mount' | 'dismount' | null;
}

interface PathRec {
  id: number;
  input: PathRequestInput;
  priority: number;
  slot: number;
  createdTick: number;
  legs: Leg[];
  leg: number;
  state: PathState;
  reason: PathReason;
  coarse: P3[];
  coarseKind: 'road' | 'abstract' | 'direct' | null;
  corridor: CorridorPoint[];
  /** Leg index of each corridor point (for replans after a mount). */
  pointLeg: number[];
  search: CellSearch | null;
  searchTarget: number;
  sharedTail: CorridorPoint[] | null;
  tilesUsed: Map<number, number>;
  stale: boolean;
  replan: boolean;
  revision: number;
  expansions: number;
  cost: number;
  length: number;
  agent: P3 | null;
  cursor: number;
  /** True while the request wants budget (search running or planning pending). */
  wants: boolean;
  allowSwim: boolean;
  triedDirect: boolean;
  /** A replan is building a new corridor in `pendingCorridor` while the old one stays readable. */
  replanning: boolean;
  pendingCorridor: CorridorPoint[];
  pendingLeg: number[];
  cacheKey: string | null;
  /** The goal is in another component: the search runs to the closest reachable cell instead (d.10). */
  unreachableKnown: boolean;
  /** The search targets the edge of the loaded window on the way to the real target. */
  edgeTarget: boolean;
}

interface CacheEntry {
  tick: number;
  corridor: CorridorPoint[];
  tilesUsed: Map<number, number>;
  cost: number;
  length: number;
  state: PathState;
  reason: PathReason;
}

export class Navigator {
  readonly cfg: NavConfig;
  readonly profiles: readonly NavProfile[];
  readonly world: NavWorld;
  roads: RoadGraph | null;
  private readonly bus: EventBus | null;
  private tickNo = 0;
  private nextId = 1;
  private readonly paths = new Map<number, PathRec>();
  private readonly cache = new Map<string, CacheEntry>();
  private readonly flows: FlowFields;
  private focus: { x: number; z: number } | null = null;
  /** Expansions per tick across all requests (quality governor may lower it: Q2 = 1000). */
  budget: number;
  /** Expansions used in the last update(). */
  lastExpansions = 0;

  constructor(opts: NavigatorOptions = {}) {
    this.cfg = { ...DEFAULT_NAV_CONFIG, ...(opts.config ?? {}) };
    this.profiles = opts.profiles ?? DEFAULT_PROFILES;
    this.world = new NavWorld(this.cfg, this.profiles);
    this.roads = opts.roads ?? null;
    this.bus = opts.bus ?? null;
    this.budget = this.cfg.budgetExpansions;
    this.flows = new FlowFields(this.world, this.cfg);
  }

  profileIndex(id: string): number {
    const i = this.profiles.findIndex((p) => p.id === id);
    if (i < 0) throw new Error(`nav: unknown profile ${id}`);
    return i;
  }

  get tick(): number {
    return this.tickNo;
  }

  // ================================================================ tile lifecycle

  /** Accept a built tile (from the worker or a synchronous build). Replaces an existing tile at the same coords. */
  addTile(tile: NavTileData): void {
    const prevSlot = this.world.slotAt(tile.tx, tile.tz);
    const rec = this.world.add(tile);
    if (prevSlot >= 0) this.invalidateSlot(rec.slot);
    this.bus?.emit('nav:tile_built', { tx: tile.tx, tz: tile.tz, version: rec.version, spans: tile.spanCount, links: tile.links.length, bytes: rec.bytes });
    this.enforceMemory(tile.tx, tile.tz);
    // partial paths that stopped at unloaded tiles get another go
    for (const r of this.paths.values()) {
      if (r.reason !== 'unloaded') continue;
      if (r.state === 'partial') this.scheduleReplan(r);
      else if (r.state === 'ready' && r.coarse.length) {
        r.reason = 'none';
        this.checkRefine(r);
      }
    }
  }

  /** Same as addTile: a rebuilt tile (door closed, cover destroyed, a wagon parked) replaces the old one. */
  updateTile(tile: NavTileData): void {
    this.addTile(tile);
  }

  removeTile(tx: number, tz: number, reason: 'unloaded' | 'evicted' = 'unloaded'): boolean {
    const slot = this.world.slotAt(tx, tz);
    if (slot < 0) return false;
    this.world.remove(tx, tz);
    this.invalidateSlot(slot);
    this.bus?.emit('nav:tile_removed', { tx, tz, reason });
    return true;
  }

  /** Open, close or lock a door without rebuilding its tile. Paths through it are replanned. */
  setDoorState(doorId: string, state: 'open' | 'closed' | 'locked'): boolean {
    const slot = this.world.setDoorState(doorId, state);
    if (slot < 0) return false;
    this.invalidateSlot(slot);
    return true;
  }

  doorState(doorId: string): 'open' | 'closed' | 'locked' | null {
    return this.world.doorState(doorId);
  }

  /** The player's position: the memory budget evicts the tiles farthest from it first. */
  setFocus(x: number, z: number): void {
    this.focus = { x, z };
  }

  hasTile(tx: number, tz: number): boolean {
    return this.world.slotAt(tx, tz) >= 0;
  }

  tileVersion(tx: number, tz: number): number {
    const s = this.world.slotAt(tx, tz);
    return s < 0 ? -1 : this.world.tiles[s]!.version;
  }

  tile(tx: number, tz: number): NavTileData | null {
    const s = this.world.slotAt(tx, tz);
    return s < 0 ? null : this.world.tiles[s]!.data;
  }

  memoryBytes(): number {
    return this.world.bytes();
  }

  /**
   * Tiles the client should build next around (x, z): within `radius_m` (default 200 m, d.1), not loaded,
   * nearest first. Built tiles go to the worker; the sim may use a tile from tick T + commitTicks (b.5 rule 7).
   */
  tilesWanted(x: number, z: number, radius_m = 200): { tx: number; tz: number; dist_m: number }[] {
    const tm = this.cfg.tile_m;
    const r = Math.ceil(radius_m / tm);
    const cx = Math.floor(x / tm);
    const cz = Math.floor(z / tm);
    const out: { tx: number; tz: number; dist_m: number }[] = [];
    for (let dz = -r; dz <= r; dz++)
      for (let dx = -r; dx <= r; dx++) {
        const tx = cx + dx;
        const tz = cz + dz;
        // distance from the point to the tile rectangle
        const qx = Math.max(tx * tm - x, 0, x - (tx + 1) * tm);
        const qz = Math.max(tz * tm - z, 0, z - (tz + 1) * tm);
        const d = hyp(qx, qz);
        if (d > radius_m || this.hasTile(tx, tz)) continue;
        out.push({ tx, tz, dist_m: d });
      }
    out.sort((a, b) => a.dist_m - b.dist_m || a.tz - b.tz || a.tx - b.tx);
    return out;
  }

  /** Tiles loaded but farther than `radius_m` from (x, z): the client may unload them. */
  tilesToDrop(x: number, z: number, radius_m = 260): { tx: number; tz: number }[] {
    const tm = this.cfg.tile_m;
    const out: { tx: number; tz: number }[] = [];
    for (const rec of this.world.loaded()) {
      const t = rec.data;
      const qx = Math.max(t.tx * tm - x, 0, x - (t.tx + 1) * tm);
      const qz = Math.max(t.tz * tm - z, 0, z - (t.tz + 1) * tm);
      if (hyp(qx, qz) > radius_m) out.push({ tx: t.tx, tz: t.tz });
    }
    return out;
  }

  private enforceMemory(keepTx: number, keepTz: number): void {
    while (this.world.bytes() > this.cfg.memoryBudget_bytes) {
      const f = this.focus ?? { x: (keepTx + 0.5) * this.cfg.tile_m, z: (keepTz + 0.5) * this.cfg.tile_m };
      let worst: NavTileData | null = null;
      let worstD = -1;
      for (const rec of this.world.loaded()) {
        const t = rec.data;
        if (t.tx === keepTx && t.tz === keepTz) continue;
        const d = hyp((t.tx + 0.5) * this.cfg.tile_m - f.x, (t.tz + 0.5) * this.cfg.tile_m - f.z);
        if (d > worstD + 1e-9) {
          worstD = d;
          worst = t;
        }
      }
      if (!worst) break;
      this.removeTile(worst.tx, worst.tz, 'evicted');
    }
  }

  private invalidateSlot(slot: number): void {
    this.cache.clear();
    const rec = this.world.tiles[slot];
    for (const r of this.paths.values()) {
      const v = r.tilesUsed.get(slot);
      if (v === undefined) continue;
      if (rec && rec.version === v) continue;
      r.stale = true;
      this.scheduleReplan(r);
    }
    this.flows.invalidate(slot);
  }

  private scheduleReplan(r: PathRec): void {
    if (r.state === 'released' || r.state === 'failed') return;
    r.replan = true;
    r.wants = true;
  }

  // ================================================================ path requests

  requestPath(input: PathRequestInput): number {
    const id = this.nextId++;
    const p = this.profileIndex(input.profile);
    const legs: Leg[] = [];
    if (input.mount) {
      legs.push({ p: this.profileIndex('foot'), start: input.start, goal: input.mount.at, linkAfter: 'mount' });
      legs.push({ p: this.profileIndex('rider'), start: input.mount.at, goal: input.goal, linkAfter: null });
    } else if (input.dismount) {
      legs.push({ p, start: input.start, goal: input.goal, linkAfter: 'dismount' });
      legs.push({ p: this.profileIndex('foot'), start: input.goal, goal: input.goal, linkAfter: null });
    } else legs.push({ p, start: input.start, goal: input.goal, linkAfter: null });
    const r: PathRec = {
      id,
      input,
      priority: input.priority ?? 4,
      slot: input.slot ?? 0,
      createdTick: this.tickNo,
      legs,
      leg: 0,
      state: 'queued',
      reason: 'none',
      coarse: [],
      coarseKind: null,
      corridor: [],
      pointLeg: [],
      search: null,
      searchTarget: 0,
      sharedTail: null,
      tilesUsed: new Map(),
      stale: false,
      replan: false,
      revision: 0,
      expansions: 0,
      cost: 0,
      length: 0,
      agent: null,
      cursor: 1,
      wants: true,
      allowSwim: input.allowSwim ?? false,
      triedDirect: false,
      replanning: false,
      pendingCorridor: [],
      pendingLeg: [],
      cacheKey: null,
      unreachableKnown: false,
      edgeTarget: false,
    };
    this.paths.set(id, r);
    return id;
  }

  release(id: number): void {
    const r = this.paths.get(id);
    if (!r) return;
    r.state = 'released';
    this.paths.delete(id);
  }

  status(id: number): PathStatus | null {
    const r = this.paths.get(id);
    if (!r) return null;
    return {
      id,
      state: r.state,
      reason: r.reason,
      stale: r.stale,
      cost: r.cost,
      length_m: r.length,
      expansions: r.expansions,
      revision: r.revision,
      coarseRemaining: r.coarse.length > 0 || r.leg < r.legs.length - 1 || (r.state === 'searching' && r.corridor.length > 0),
    };
  }

  /** The planned corridor: refined points, then the remaining coarse waypoints (flagged `coarse`). */
  corridor(id: number): CorridorPoint[] {
    const r = this.paths.get(id);
    if (!r) return [];
    const out = r.corridor.map((c) => ({ ...c }));
    for (const c of r.coarse) out.push({ x: c.x, y: c.y, z: c.z, coarse: true });
    for (let l = r.leg + 1; l < r.legs.length; l++) {
      const g = r.legs[l]!.goal;
      out.push({ x: g.x, y: g.y, z: g.z, coarse: true });
    }
    return out;
  }

  /** Link record for a corridor point's linkRef. */
  link(ref: { tx: number; tz: number; id: number }): NavLink | null {
    const t = this.tile(ref.tx, ref.tz);
    return t ? (t.links[ref.id] ?? null) : null;
  }

  /** Links near a point (doors, ladders, stairs, fords, bridges...), nearest first. */
  linksNear(pos: P3, radius: number, kinds?: NavLinkKind[]): { tx: number; tz: number; link: NavLink; dist_m: number }[] {
    const out: { tx: number; tz: number; link: NavLink; dist_m: number }[] = [];
    for (const rec of this.world.loaded()) {
      const t = rec.data;
      const tm = this.cfg.tile_m;
      if (pos.x < t.originX - radius || pos.x > t.originX + tm + radius || pos.z < t.originZ - radius || pos.z > t.originZ + tm + radius) continue;
      for (const l of t.links) {
        if (kinds && !kinds.includes(l.kind)) continue;
        const d = Math.min(hyp(l.a.x - pos.x, l.a.z - pos.z), hyp(l.b.x - pos.x, l.b.z - pos.z));
        if (d <= radius) out.push({ tx: t.tx, tz: t.tz, link: l, dist_m: d });
      }
    }
    out.sort((a, b) => a.dist_m - b.dist_m || a.tz - b.tz || a.tx - b.tx || a.link.id - b.link.id);
    return out;
  }

  /**
   * Run the path service for one tick: up to `budget` expansions across all requests (priority, age, slot, id),
   * then flow fields. Returns the expansions used.
   */
  update(): number {
    this.tickNo++;
    let left = this.budget;
    const order = [...this.paths.values()]
      .filter((r) => r.wants)
      .sort((a, b) => a.priority - b.priority || a.createdTick - b.createdTick || a.slot - b.slot || a.id - b.id);
    // panic flow fields share the budget right after the most urgent requests (priority 0)
    let flowsDone = false;
    for (const r of order) {
      if (!flowsDone && r.priority > 0) {
        left -= this.flows.step(left);
        flowsDone = true;
      }
      if (left <= 0) break;
      left -= this.work(r, left);
    }
    if (!flowsDone && left > 0) left -= this.flows.step(left);
    this.lastExpansions = this.budget - left;
    return this.lastExpansions;
  }

  /** Run update() until no request wants work or `maxTicks` pass (tests and synchronous callers). */
  runUntilIdle(maxTicks = 1000): number {
    let ticks = 0;
    while (ticks < maxTicks && ([...this.paths.values()].some((r) => r.wants) || this.flows.busy())) {
      this.update();
      ticks++;
    }
    return ticks;
  }

  private work(r: PathRec, budget: number): number {
    let used = 0;
    let guard = 0;
    while (used < budget && r.wants && guard++ < 16) {
      if (r.replan) this.resetForReplan(r);
      if (!r.search) {
        this.planNext(r);
        continue;
      }
      if (r.state === 'queued') r.state = 'searching';
      used += r.search.step(budget - used);
      if (r.search.state !== 'running') this.finishSearch(r);
    }
    return used;
  }

  private resetForReplan(r: PathRec): void {
    r.replan = false;
    const at = r.agent ?? r.legs[0]!.start;
    // keep only the legs the agent has not finished
    let leg = 0;
    if (r.agent && r.pointLeg.length) leg = r.pointLeg[Math.min(r.cursor, r.pointLeg.length - 1)] ?? 0;
    r.legs = r.legs.slice(leg);
    r.legs[0] = { ...r.legs[0]!, start: at };
    r.leg = 0;
    r.coarse = [];
    r.coarseKind = null;
    r.search = null;
    r.sharedTail = null;
    r.triedDirect = false;
    r.pendingCorridor = [];
    r.pendingLeg = [];
    r.tilesUsed = new Map();
    r.cost = 0;
    r.length = 0;
    r.replanning = true;
    if (r.state !== 'queued') r.state = 'searching';
  }

  private fail(r: PathRec, reason: PathReason, partial: boolean): void {
    r.state = partial ? 'partial' : 'failed';
    r.reason = reason;
    r.wants = false;
    r.search = null;
    // keep coarse waypoints only when the world simply is not loaded yet (they show where to head)
    if (reason !== 'unloaded') {
      r.coarse = [];
      r.leg = r.legs.length - 1;
    }
    this.commitReplan(r);
    this.bus?.emit('nav:path_failed', { id: r.id, slot: r.slot, reason, partial });
  }

  /** Swap a replanned corridor in once it is complete enough to steer by. */
  private commitReplan(r: PathRec): void {
    if (!r.replanning) return;
    r.replanning = false;
    r.corridor = r.pendingCorridor;
    r.pointLeg = r.pendingLeg;
    r.pendingCorridor = [];
    r.pendingLeg = [];
    r.cursor = 1;
    r.stale = false;
    r.revision++;
  }

  private tileOf(x: number, z: number): { tx: number; tz: number } {
    return { tx: Math.floor(x / this.cfg.tile_m), tz: Math.floor(z / this.cfg.tile_m) };
  }

  private planNext(r: PathRec): void {
    const leg = r.legs[r.leg]!;
    const p = leg.p;
    const target = r.replanning ? r.pendingCorridor : r.corridor;
    const lastPt = target.length ? target[target.length - 1]! : null;
    const from: P3 = lastPt && (r.replanning ? r.pendingLeg : r.pointLeg)[target.length - 1] === r.leg ? lastPt : leg.start;
    const startHit = nearestNavigable(this.world, from, p, 3, r.allowSwim);
    if (!startHit) {
      if (!this.world.tileAtPoint(from.x, from.z)) {
        // not loaded: straight coarse line only
        if (!target.length) this.pushPoints(r, [{ x: from.x, y: from.y, z: from.z }], r.leg);
        r.coarse = [leg.goal];
        this.fail(r, 'unloaded', true);
      } else this.fail(r, 'no_start', false);
      return;
    }
    if (!r.coarseKind) this.planCoarse(r, leg, startHit);
    // the dismount leg's goal: where the rider path ends, then walk
    // pick the refinement target: the farthest coarse waypoint inside the window around the start tile
    const st = this.tileOf(startHit.x, startHit.z);
    const R = this.cfg.refineTiles;
    const inWin = (q: P3) => {
      const t = this.tileOf(q.x, q.z);
      return Math.abs(t.tx - st.tx) <= R && Math.abs(t.tz - st.tz) <= R && this.hasTile(t.tx, t.tz);
    };
    let k = 0;
    while (k + 1 < r.coarse.length && inWin(r.coarse[k + 1]!)) k++;
    const tp = r.coarse[k]!;
    let goalNode = -1;
    let goalPos: P3 = tp;
    r.edgeTarget = false;
    if (inWin(tp)) {
      const gh = nearestNavigable(this.world, tp, p, k === r.coarse.length - 1 ? 3 : 6, r.allowSwim);
      if (gh) goalNode = gh.node;
    } else {
      // the target lies beyond the window or the loaded tiles: aim for the last walkable point on the way there
      const dx = tp.x - startHit.x;
      const dz = tp.z - startHit.z;
      const L = hyp(dx, dz);
      let lastIn = -1;
      for (let d = 2; d < L; d += 2) {
        const q = { x: startHit.x + (dx / L) * d, y: startHit.y, z: startHit.z + (dz / L) * d };
        if (!inWin(q)) break;
        lastIn = d;
      }
      for (let d = lastIn; d > 2 && goalNode < 0; d -= 4) {
        const gh = nearestNavigable(this.world, { x: startHit.x + (dx / L) * d, y: startHit.y, z: startHit.z + (dz / L) * d }, p, 6, r.allowSwim);
        if (gh && this.world.component(gh.node, p) === this.world.component(startHit.node, p)) {
          goalNode = gh.node;
          goalPos = gh;
        }
      }
      if (goalNode >= 0) r.edgeTarget = true;
      else {
        // nothing more to refine until the tiles ahead load (addTile wakes the path up)
        r.reason = 'unloaded';
        if (target.length > 1) {
          r.state = 'ready';
          r.wants = false;
          this.commitReplan(r);
        } else this.fail(r, 'unloaded', true);
        return;
      }
    }
    // d.10 rule 1: a goal in another component -> path to the closest cell of our own component to the goal
    r.unreachableKnown = false;
    if (goalNode >= 0 && k === r.coarse.length - 1 && r.leg === r.legs.length - 1 && !r.allowSwim) {
      const cs = this.world.component(startHit.node, p);
      const cg = this.world.component(goalNode, p);
      if (cs >= 0 && cg >= 0 && cs !== cg && !this.world.hasOneWayExit(cs, p)) {
        const sub = this.closestInComponent(tp, cs, p, r.allowSwim, startHit.node);
        r.unreachableKnown = true;
        goalNode = sub;
      }
    }
    // cache: single-leg direct requests between the same nodes
    const cacheKey = `${p}|${r.allowSwim ? 1 : 0}|${startHit.node}|${goalNode}`;
    if (r.legs.length === 1 && !target.length && r.coarse.length === 1 && goalNode >= 0 && !r.sharedTail && !r.unreachableKnown) {
      const c = this.cache.get(cacheKey);
      if (c && this.tickNo - c.tick <= this.cfg.cacheTicks && [...c.tilesUsed].every(([s, v]) => this.world.tiles[s]?.version === v)) {
        this.pushPoints(r, c.corridor.map((q) => ({ ...q })), r.leg);
        r.tilesUsed = new Map(c.tilesUsed);
        r.cost = c.cost;
        r.length = c.length;
        r.coarse = [];
        r.state = c.state;
        r.reason = c.reason;
        r.wants = false;
        this.commitReplan(r);
        return;
      }
    }
    const win = { tx0: st.tx - R, tz0: st.tz - R, tx1: st.tx + R, tz1: st.tz + R };
    r.search = new CellSearch(this.world, startHit.node, goalNode, r.unreachableKnown ? this.world.pos(goalNode) : goalPos, {
      p,
      allowSwim: r.allowSwim,
      cap: (r.input.cap ?? this.cfg.requestCap) - 0,
      window: win,
    });
    r.searchTarget = k;
    r.cacheKey = r.legs.length === 1 && !target.length && r.coarse.length === 1 && goalNode >= 0 && !r.unreachableKnown ? cacheKey : null;
    if (r.state === 'queued') r.state = 'searching';
  }

  /** The node of component `comp` closest to `goal` (rings of cells out to 48 m), else the start node. */
  private closestInComponent(goal: P3, comp: number, p: number, allowSwim: boolean, fallback: number): number {
    const rec = this.world.tileAtPoint(goal.x, goal.z);
    const c = rec ? rec.data.cell_m : 1;
    const maxR = Math.ceil(48 / c);
    for (let r = 0; r <= maxR; r++) {
      let best = -1;
      let bestD = Infinity;
      for (let dj = -r; dj <= r; dj++)
        for (let di = -r; di <= r; di++) {
          if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
          const n = this.world.nodeAt(goal.x + di * c, goal.y, goal.z + dj * c, p, allowSwim);
          if (n < 0 || this.world.component(n, p) !== comp) continue;
          const q = this.world.pos(n);
          const d = (q.x - goal.x) ** 2 + (q.z - goal.z) ** 2 + (q.y - goal.y) ** 2;
          if (d < bestD - 1e-9 || (Math.abs(d - bestD) <= 1e-9 && n < best)) {
            bestD = d;
            best = n;
          }
        }
      if (best >= 0) return best;
    }
    return fallback;
  }

  private planCoarse(r: PathRec, leg: Leg, start: NodeHit): void {
    const prof = this.profiles[leg.p]!;
    const dist = hyp(leg.goal.x - start.x, leg.goal.z - start.z);
    r.coarse = [leg.goal];
    r.coarseKind = 'direct';
    // squad sharing: start from a squad-mate's corridor when the goals are close (d.4)
    if (r.input.shareWith !== undefined && !r.replanning) {
      const o = this.paths.get(r.input.shareWith);
      if (o && (o.state === 'ready' || o.state === 'partial') && o.corridor.length > 1) {
        const og = o.legs[o.legs.length - 1]!.goal;
        if (hyp(og.x - leg.goal.x, og.z - leg.goal.z) <= 3) {
          let k = -1;
          let best = 6;
          o.corridor.forEach((c, i) => {
            if (c.link || i === o.corridor.length - 1) return;
            const d = hyp(c.x - start.x, c.z - start.z);
            if (d < best) {
              best = d;
              k = i;
            }
          });
          if (k >= 0) {
            const c = o.corridor[k]!;
            r.coarse = [{ x: c.x, y: c.y, z: c.z }];
            r.sharedTail = o.corridor.slice(k + 1).map((q) => ({ ...q }));
            for (const [s, v] of o.tilesUsed) r.tilesUsed.set(s, v);
            r.coarseKind = 'direct';
            return;
          }
        }
      }
    }
    const useRoads = r.input.useRoads ?? true;
    if (useRoads && this.roads && dist > prof.roadTripMin_m) {
      const route = this.roads.route(start, leg.goal, prof);
      if (route && route.length_m < dist * 2 + 300) {
        const pts: P3[] = [];
        for (const q of route.points.slice(1, -1)) pts.push({ x: q.x, y: start.y, z: q.z });
        pts.push(leg.goal);
        r.coarse = pts;
        r.coarseKind = 'road';
        r.expansions += route.expansions;
        return;
      }
    }
    const R = this.cfg.refineTiles;
    const st = this.tileOf(start.x, start.z);
    const gt = this.tileOf(leg.goal.x, leg.goal.z);
    if ((Math.abs(st.tx - gt.tx) > R || Math.abs(st.tz - gt.tz) > R) && this.hasTile(gt.tx, gt.tz)) {
      const gh = nearestNavigable(this.world, leg.goal, leg.p, 3, r.allowSwim);
      if (gh) {
        const ar = abstractRoute(this.world, leg.p, start.node, gh.node);
        if (ar) {
          r.coarse = [...ar.points, leg.goal];
          r.coarseKind = 'abstract';
          r.expansions += ar.expansions;
        }
      }
    }
  }

  private pushPoints(r: PathRec, pts: CorridorPoint[], leg: number): void {
    const target = r.replanning ? r.pendingCorridor : r.corridor;
    const legs = r.replanning ? r.pendingLeg : r.pointLeg;
    for (const q of pts) {
      const last = target[target.length - 1];
      if (last && !last.link && Math.abs(last.x - q.x) < 1e-6 && Math.abs(last.z - q.z) < 1e-6 && Math.abs(last.y - q.y) < 1e-6) {
        if (q.link) {
          last.link = q.link;
          if (q.linkRef) last.linkRef = q.linkRef;
        }
        continue;
      }
      target.push(q);
      legs.push(leg);
    }
  }

  private finishSearch(r: PathRec): void {
    const s = r.search!;
    r.search = null;
    r.expansions += s.expansions;
    const res = s.result();
    const leg = r.legs[r.leg]!;
    const smooth = smoothPath(this.world, res.nodes, res.links, leg.p, r.allowSwim);
    const pts: CorridorPoint[] = smooth.map((q) => {
      const pos = this.world.pos(q.node);
      const c: CorridorPoint = { x: pos.x, y: pos.y, z: pos.z };
      if (q.link) {
        c.link = q.link.kind;
        const t = this.world.tiles[nodeSlot(q.node)]!.data;
        c.linkRef = { tx: t.tx, tz: t.tz, id: q.link.id };
      }
      return c;
    });
    for (const n of res.nodes) {
      const slot = nodeSlot(n);
      if (!r.tilesUsed.has(slot)) r.tilesUsed.set(slot, this.world.tiles[slot]!.version);
    }
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += hyp(pts[i]!.x - pts[i - 1]!.x, pts[i]!.z - pts[i - 1]!.z);
    r.length += len;
    r.cost += res.cost;
    this.pushPoints(r, pts, r.leg);
    const k = r.searchTarget;
    if (res.reachedGoal && r.unreachableKnown) {
      this.fail(r, 'unreachable', true);
      return;
    }
    if (res.reachedGoal && r.edgeTarget) {
      // at the edge of what is loaded: wait for the agent (and the tiles) to get closer
      const tp = r.coarse[k]!;
      if (!this.world.tileAtPoint(tp.x, tp.z)) r.reason = 'unloaded';
      if (res.nodes.length <= 1) {
        this.fail(r, 'unloaded', true);
        return;
      }
      this.maybePause(r);
      return;
    }
    if (res.reachedGoal) {
      r.coarse.splice(0, k + 1);
      if (r.sharedTail) {
        this.pushPoints(r, r.sharedTail, r.leg);
        const g = leg.goal;
        this.pushPoints(r, [{ x: g.x, y: g.y, z: g.z }], r.leg);
        r.sharedTail = null;
        r.coarse = [];
      }
      if (!r.coarse.length) {
        this.finishLeg(r);
        return;
      }
      // more coarse waypoints: continue now if the next lies within the refine window of the agent, else wait
      this.maybePause(r);
      return;
    }
    // goal not reached
    const finalTarget = k === r.coarse.length - 1;
    if (s.state === 'cap') {
      this.fail(r, 'cap', true);
      return;
    }
    const tp = r.coarse[k]!;
    const targetLoaded = !!this.world.tileAtPoint(tp.x, tp.z);
    if (s.goal >= 0) {
      // the target was inside the window and loaded, and the search exhausted: unreachable from here
      if (!finalTarget && !r.triedDirect) {
        // an intermediate waypoint was unreachable: drop the coarse plan and go for the goal directly
        r.triedDirect = true;
        r.coarse = [r.coarse[r.coarse.length - 1]!];
        r.coarseKind = 'direct';
        return;
      }
      this.fail(r, 'unreachable', true);
      return;
    }
    // the target is outside the window or not loaded: the search got as close as it could
    if (res.nodes.length <= 1) {
      this.fail(r, targetLoaded ? 'unreachable' : 'unloaded', true);
      return;
    }
    if (!targetLoaded && !this.anyLoadedBeyond(res.nodes[res.nodes.length - 1]!, tp)) {
      // stopped at the edge of the loaded world
      r.reason = 'unloaded';
    }
    this.maybePause(r);
  }

  private anyLoadedBeyond(node: number, toward: P3): boolean {
    const q = this.world.pos(node);
    const dx = toward.x - q.x;
    const dz = toward.z - q.z;
    const l = hyp(dx, dz) || 1;
    return !!this.world.tileAtPoint(q.x + (dx / l) * 2, q.z + (dz / l) * 2);
  }

  /** Refined as far as useful for now: ready, and wake up again when the agent approaches the end. */
  private maybePause(r: PathRec): void {
    r.state = 'ready';
    r.wants = false;
    this.commitReplan(r);
    this.checkRefine(r);
  }

  private finishLeg(r: PathRec): void {
    const leg = r.legs[r.leg]!;
    const target = r.replanning ? r.pendingCorridor : r.corridor;
    if (leg.linkAfter && target.length) {
      const last = target[target.length - 1]!;
      last.link = leg.linkAfter;
    }
    if (r.leg + 1 < r.legs.length) {
      const next = r.legs[r.leg + 1]!;
      if (leg.linkAfter === 'dismount') {
        // the foot leg starts where the rider path ended and walks to the true goal
        const last = target[target.length - 1]!;
        r.legs[r.leg + 1] = { ...next, start: { x: last.x, y: last.y, z: last.z }, goal: r.input.goal };
      }
      r.leg++;
      r.coarse = [];
      r.coarseKind = null;
      r.triedDirect = false;
      return;
    }
    r.state = 'ready';
    r.reason = 'none';
    r.wants = false;
    if (r.cacheKey && !r.replanning) {
      this.cache.set(r.cacheKey, {
        tick: this.tickNo,
        corridor: r.corridor.map((q) => ({ ...q })),
        tilesUsed: new Map(r.tilesUsed),
        cost: r.cost,
        length: r.length,
        state: 'ready',
        reason: 'none',
      });
    }
    this.commitReplan(r);
  }

  private checkRefine(r: PathRec): void {
    if (r.wants || r.state !== 'ready' || !r.coarse.length || r.reason === 'unloaded') return;
    const pos = r.agent ?? r.legs[r.leg]!.start;
    const end = r.corridor[r.corridor.length - 1];
    if (!end) return;
    const R = this.cfg.refineTiles;
    const at = this.tileOf(pos.x, pos.z);
    const et = this.tileOf(end.x, end.z);
    // refine again once the agent is within one tile of the end of the refined part
    if (Math.max(Math.abs(at.tx - et.tx), Math.abs(at.tz - et.tz)) < R || hyp(end.x - pos.x, end.z - pos.z) < this.cfg.tile_m) {
      r.wants = true;
      r.state = 'searching';
    }
  }

  // ================================================================ following a corridor

  /**
   * Where the agent at `pos` should steer now. `speed_mps` sets the riders' look-ahead (3 m + 0.6 s × v, d.7).
   * Also records the agent's progress (for lazy refinement and replans).
   */
  nextTarget(id: number, pos: P3, speed_mps = 0): SteerTarget | null {
    const r = this.paths.get(id);
    if (!r) return null;
    r.agent = { x: pos.x, y: pos.y, z: pos.z };
    const c = this.corridor(id);
    if (!c.length) return null;
    const leg = r.legs[Math.min(r.leg, r.legs.length - 1)]!;
    const prof = this.profiles[leg.p]!;
    const arriveR = prof.latAccel_mps2 > 0 ? 1.5 : 0.5;
    if (r.cursor >= c.length) r.cursor = c.length - 1;
    if (r.cursor < 1) r.cursor = Math.min(1, c.length - 1);
    // advance the cursor
    for (let guard = 0; guard < 64 && r.cursor < c.length; guard++) {
      const prev = c[r.cursor - 1];
      const cur = c[r.cursor]!;
      // a link at the previous point: wait until the agent reaches its far end
      if (prev?.link) {
        if (hyp(pos.x - cur.x, pos.z - cur.z) < arriveR + 0.3 && Math.abs(pos.y - cur.y) < 1.5) {
          r.cursor++;
          continue;
        }
        break;
      }
      const dCur = hyp(pos.x - cur.x, pos.z - cur.z);
      if (cur.link) {
        if (dCur < arriveR && r.cursor + 1 < c.length) {
          // standing at a link start: report it (cursor stays until the far end is reached)
          const to = c[r.cursor + 1]!;
          if (hyp(pos.x - to.x, pos.z - to.z) < arriveR + 0.3 && Math.abs(pos.y - to.y) < 1.5) {
            r.cursor += 2;
            continue;
          }
        }
        break;
      }
      if (r.cursor + 1 >= c.length) break;
      const nxt = c[r.cursor + 1]!;
      // passed the point: projection onto the next segment is positive
      const sx = nxt.x - cur.x;
      const sz = nxt.z - cur.z;
      const t = (pos.x - cur.x) * sx + (pos.z - cur.z) * sz;
      if (dCur < arriveR || (t > 0 && dCur < 2.5)) {
        r.cursor++;
        continue;
      }
      break;
    }
    if (r.cursor >= c.length) r.cursor = c.length - 1;
    this.checkRefine(r);
    const cur = c[r.cursor]!;
    const prev = c[r.cursor - 1];
    // remaining distance
    let remaining = hyp(cur.x - pos.x, cur.z - pos.z);
    for (let i = r.cursor; i + 1 < c.length; i++) remaining += hyp(c[i + 1]!.x - c[i]!.x, c[i + 1]!.z - c[i]!.z);
    const last = c[c.length - 1]!;
    const arrived =
      r.cursor === c.length - 1 && !last.coarse && r.state === 'ready' && hyp(pos.x - last.x, pos.z - last.z) < arriveR && Math.abs(pos.y - last.y) < 1.5;
    // pending link
    if (prev?.link) {
      return { x: cur.x, y: cur.y, z: cur.z, remaining_m: remaining, arrived: false, link: { kind: prev.link, to: { x: cur.x, y: cur.y, z: cur.z }, ...(prev.linkRef ? { ref: prev.linkRef } : {}) }, speedCap_mps: 0 };
    }
    if (cur.link && hyp(pos.x - cur.x, pos.z - cur.z) < arriveR && r.cursor + 1 < c.length) {
      const to = c[r.cursor + 1]!;
      return { x: cur.x, y: cur.y, z: cur.z, remaining_m: remaining, arrived: false, link: { kind: cur.link, to: { x: to.x, y: to.y, z: to.z }, ...(cur.linkRef ? { ref: cur.linkRef } : {}) }, speedCap_mps: 0 };
    }
    // look-ahead point along the corridor, clamped at link starts
    const L = prof.latAccel_mps2 > 0 ? this.cfg.lookAheadRiderBase_m + this.cfg.lookAheadRiderPerSpeed_s * speed_mps : this.cfg.lookAheadFoot_m;
    let ax = pos.x;
    let az = pos.z;
    let left = L;
    let tx = cur.x;
    let ty = cur.y;
    let tz = cur.z;
    for (let i = r.cursor; i < c.length; i++) {
      const q = c[i]!;
      const d = hyp(q.x - ax, q.z - az);
      if (d >= left) {
        const f = left / d;
        tx = ax + (q.x - ax) * f;
        tz = az + (q.z - az) * f;
        ty = q.y;
        break;
      }
      tx = q.x;
      ty = q.y;
      tz = q.z;
      left -= d;
      ax = q.x;
      az = q.z;
      if (q.link) break;
    }
    // speed cap before the next bend (riders and wagons): v = sqrt(a × r), r = d / tan(θ/2)
    let cap = Infinity;
    if (prof.latAccel_mps2 > 0 && r.cursor + 1 < c.length) {
      const a = cur;
      const b = c[r.cursor + 1]!;
      const ix = a.x - pos.x;
      const iz = a.z - pos.z;
      const ox = b.x - a.x;
      const oz = b.z - a.z;
      const il = hyp(ix, iz);
      const ol = hyp(ox, oz);
      if (il > 1e-6 && ol > 1e-6) {
        const cosT = (ix * ox + iz * oz) / (il * ol);
        if (cosT < 0.999) {
          // tan(θ/2) = sqrt((1 - cosθ) / (1 + cosθ))
          const tanHalf = Math.sqrt((1 - cosT) / Math.max(1e-6, 1 + cosT));
          const rad = Math.max(1, (il + 1) / Math.max(1e-6, tanHalf));
          cap = Math.sqrt(prof.latAccel_mps2 * rad);
        }
      }
    }
    return { x: tx, y: ty, z: tz, remaining_m: remaining, arrived, speedCap_mps: cap };
  }

  // ================================================================ queries

  nearestNavigable(pos: P3, profile: string, maxR = 5): P3 | null {
    const h = nearestNavigable(this.world, pos, this.profileIndex(profile), maxR);
    return h ? { x: h.x, y: h.y, z: h.z } : null;
  }

  isReachable(a: P3, b: P3, profile: string): boolean | 'unknown' {
    return isReachable(this.world, a, b, this.profileIndex(profile));
  }

  pathDistanceEstimate(a: P3, b: P3, profile: string): DistanceEstimate {
    return pathDistanceEstimate(this.world, this.roads, a, b, this.profileIndex(profile));
  }

  lineOfWalk(a: P3, b: P3, profile: string): boolean {
    return lineOfWalk(this.world, a, b, this.profileIndex(profile));
  }

  pointsWithLineOfWalk(target: P3, radius: number, profile: string, max = 12): P3[] {
    return pointsWithLineOfWalk(this.world, target, radius, this.profileIndex(profile), max).map((h) => ({ x: h.x, y: h.y, z: h.z }));
  }

  fleeDirection(pos: P3, threats: P3[], profile = 'foot', dist = 20): FleeResult | null {
    return fleeDirection(this.world, pos, threats, this.profileIndex(profile), dist);
  }

  randomReachablePoint(pos: P3, radius: number, profile: string, rng: Rng): P3 | null {
    const h = randomReachablePoint(this.world, pos, radius, this.profileIndex(profile), rng);
    return h ? { x: h.x, y: h.y, z: h.z } : null;
  }

  escapeRoutes(pos: P3, profile = 'foot', opts: EscapeOptions = {}): EscapeRoute[] {
    return escapeRoutes(this.world, pos, this.profileIndex(profile), opts);
  }

  /**
   * Ground probe for steer(): may an agent standing at height y walk straight from (x0, z0) to (x1, z1)? Rejects
   * walls, ledges (no connection), swim-depth water and unloaded ground.
   */
  stepProbe(profile: string, y: number): SteerProbe {
    const p = this.profileIndex(profile);
    const w = this.world;
    return (x0, z0, x1, z1) => {
      const a = w.nodeAt(x0, y, z0, p);
      if (a < 0) return false;
      return lineWalk(w, a, x1, z1, { p, allowSwim: false, maxCost: Infinity }) >= 0;
    };
  }

  // ================================================================ flow fields

  /** Ask for a panic or crowd flow field (d.8). A source within 30 m of a live field updates it instead. */
  requestFlowField(req: FlowFieldRequest): number {
    return this.flows.request(req);
  }

  /** Unit direction to move along a field (0,0 at a goal or outside the field), or null while it is building. */
  flowDirection(fieldId: number, pos: P3): { x: number; z: number; atGoal: boolean } | null {
    return this.flows.direction(fieldId, pos);
  }

  flowField(fieldId: number) {
    return this.flows.get(fieldId);
  }

  /** Register this tick's fire lanes (token holder -> target capsules, radius 1 m): flow fields avoid them. */
  setFireLanes(lanes: { a: P3; b: P3; radius_m?: number }[]): void {
    this.flows.setFireLanes(lanes);
  }

  releaseFlowField(fieldId: number): void {
    this.flows.release(fieldId);
  }
}
