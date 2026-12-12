/**
 * The loaded tiles, as one walkable world: global node ids, cross-tile neighbours, door states, versions,
 * global reachability (union-find over tile regions, border pairs and links) and the memory budget.
 *
 * Node id = slot * 65536 + span. Slots are reused lowest-first, so ids depend only on the order of tile
 * operations, which the sim records like any other input.
 */
import { NavFlag, type NavConfig, type NavProfile } from './config';
import type { NavLink, NavTileData, P3 } from './types';
import { DIR_X, DIR_Z, buildCellOf, tileBytes, tileKey } from './tile';

export interface LoadedTile {
  data: NavTileData;
  slot: number;
  key: number;
  /** Global version stamp: changes on every update of this tile (rebuild or door change). */
  version: number;
  /** Cell of spans above the ground level (index s - n*n). */
  upperCell: Int32Array;
  /** Explicit links leaving each span: span -> list of [linkId, forward(1)|backward(0)]. */
  linksFrom: Map<number, number[]>;
  /** Original pmask of door spans, to restore when a door unlocks. */
  doorBase: Map<number, number>;
  /** Door span -> door link id. */
  doorOfSpan: Map<number, number>;
  /** Door link id -> flat [profile, regionA, regionB, ...] pairs to join while the door is not locked. */
  doorPairs: Map<number, number[]>;
  bytes: number;
  /** Profile index in this tile for each navigator profile (tiles built with the same profile list map 1:1). */
  pmap: number[];
}

export const NODE_SHIFT = 65536;
export const nodeSlot = (node: number): number => Math.floor(node / NODE_SHIFT);
export const nodeSpan = (node: number): number => node % NODE_SHIFT;

export class NavWorld {
  readonly cfg: NavConfig;
  readonly profiles: readonly NavProfile[];
  readonly tiles: (LoadedTile | null)[] = [];
  private readonly bySlotKey = new Map<number, number>();
  private versionCounter = 0;
  /** Door id -> where its spans and link live. */
  readonly doors = new Map<string, { slot: number; linkId: number }>();
  /** Bumped on any change; caches compare against it. */
  epoch = 0;
  private ufDirty = true;
  private ufParent: Int32Array = new Int32Array(0);
  private ufOffset: number[][] = [];
  /** Border region pairs between adjacent tiles: key "slotA|slotB" -> flat [p, rA, rB, ...]. */
  private borderPairs = new Map<string, number[]>();
  maxStep: number;

  constructor(cfg: NavConfig, profiles: readonly NavProfile[]) {
    this.cfg = cfg;
    this.profiles = profiles;
    this.maxStep = Math.max(...profiles.map((p) => p.step_m));
  }

  // ---------------------------------------------------------------- lifecycle

  /** Add or replace a tile. Returns the loaded record. */
  add(data: NavTileData): LoadedTile {
    const key = tileKey(data.tx, data.tz);
    const old = this.bySlotKey.get(key);
    let slot: number;
    if (old !== undefined) {
      slot = old;
      this.dropDoors(slot);
    } else {
      slot = this.tiles.indexOf(null);
      if (slot < 0) {
        slot = this.tiles.length;
        this.tiles.push(null);
      }
      this.bySlotKey.set(key, slot);
    }
    const linksFrom = new Map<number, number[]>();
    for (const l of data.links) {
      if (!l.explicit || l.spanA < 0 || l.spanB < 0) continue;
      push(linksFrom, l.spanA, l.id, 1);
      if (!l.oneWay) push(linksFrom, l.spanB, l.id, 0);
    }
    const pmap = this.profiles.map((p) => data.profiles.indexOf(p.id));
    const rec: LoadedTile = {
      data,
      slot,
      key,
      version: ++this.versionCounter,
      upperCell: buildCellOf(data),
      linksFrom,
      doorBase: new Map(),
      doorOfSpan: new Map(),
      doorPairs: new Map(),
      bytes: tileBytes(data),
      pmap,
    };
    this.tiles[slot] = rec;
    for (const l of data.links) {
      if (l.exec.kind !== 'door') continue;
      this.doors.set(l.exec.doorId, { slot, linkId: l.id });
      for (const s of l.exec.spans) {
        rec.doorBase.set(s, data.pmask[s]!);
        rec.doorOfSpan.set(s, l.id);
        if (l.exec.state === 'locked') data.pmask[s] = 0;
      }
      const pairs: number[] = [];
      const seen = new Set<number>();
      for (const s of l.exec.spans) {
        const node = slot * NODE_SHIFT + s;
        for (let d = 0; d < 4; d++) {
          const k = this.neighbour(node, d);
          if (k < 0 || nodeSlot(k) !== slot) continue;
          for (let p = 0; p < this.profiles.length; p++) {
            if (rec.pmap[p] !== 0) continue;
            const ra = data.regionCut[s]!;
            const rb = data.regionCut[nodeSpan(k)]!;
            if (!ra || !rb || ra === rb) continue;
            const key = ra * 65536 + rb;
            if (seen.has(key)) continue;
            seen.add(key);
            pairs.push(p, ra, rb);
          }
        }
      }
      rec.doorPairs.set(l.id, pairs);
    }
    this.afterChange(slot);
    return rec;
  }

  remove(tx: number, tz: number): LoadedTile | null {
    const key = tileKey(tx, tz);
    const slot = this.bySlotKey.get(key);
    if (slot === undefined) return null;
    const rec = this.tiles[slot]!;
    this.dropDoors(slot);
    this.tiles[slot] = null;
    this.bySlotKey.delete(key);
    for (const k of [...this.borderPairs.keys()]) {
      const [a, b] = k.split('|').map(Number);
      if (a === slot || b === slot) this.borderPairs.delete(k);
    }
    this.ufDirty = true;
    this.epoch++;
    return rec;
  }

  private dropDoors(slot: number): void {
    for (const [id, d] of [...this.doors]) if (d.slot === slot) this.doors.delete(id);
  }

  private afterChange(slot: number): void {
    this.epoch++;
    this.ufDirty = true;
    const rec = this.tiles[slot]!;
    // recompute border pairs with the four neighbours
    for (const k of [...this.borderPairs.keys()]) {
      const [a, b] = k.split('|').map(Number);
      if (a === slot || b === slot) this.borderPairs.delete(k);
    }
    for (let d = 0; d < 4; d++) {
      const other = this.slotAt(rec.data.tx + DIR_X[d]!, rec.data.tz + DIR_Z[d]!);
      if (other < 0) continue;
      this.computeBorderPairs(slot, d, other);
    }
  }

  /** Change a door's state in place (no rebuild). Returns the slot touched, or -1 if the door is not loaded. */
  setDoorState(doorId: string, state: 'open' | 'closed' | 'locked'): number {
    const d = this.doors.get(doorId);
    if (!d) return -1;
    const rec = this.tiles[d.slot]!;
    const link = rec.data.links[d.linkId]!;
    if (link.exec.kind !== 'door') return -1;
    link.exec.state = state;
    link.cost_s = state === 'closed' ? this.cfg.doorClosed_s : 0;
    for (const s of link.exec.spans) {
      const base = rec.doorBase.get(s) ?? rec.data.pmask[s]!;
      if (state === 'locked') {
        rec.data.flags[s]! |= NavFlag.DoorLocked;
        rec.data.pmask[s] = 0;
      } else {
        rec.data.flags[s]! &= ~NavFlag.DoorLocked;
        rec.data.pmask[s] = base;
      }
    }
    rec.version = ++this.versionCounter;
    this.epoch++;
    this.ufDirty = true;
    return d.slot;
  }

  doorState(doorId: string): 'open' | 'closed' | 'locked' | null {
    const d = this.doors.get(doorId);
    if (!d) return null;
    const l = this.tiles[d.slot]!.data.links[d.linkId]!;
    return l.exec.kind === 'door' ? l.exec.state : null;
  }

  slotAt(tx: number, tz: number): number {
    return this.bySlotKey.get(tileKey(tx, tz)) ?? -1;
  }

  tileAtPoint(x: number, z: number): LoadedTile | null {
    const tm = this.cfg.tile_m;
    const s = this.slotAt(Math.floor(x / tm), Math.floor(z / tm));
    return s < 0 ? null : this.tiles[s]!;
  }

  bytes(): number {
    let b = 0;
    for (const t of this.tiles) if (t) b += t.bytes;
    return b;
  }

  loaded(): LoadedTile[] {
    return this.tiles.filter((t): t is LoadedTile => t !== null);
  }

  // ---------------------------------------------------------------- nodes

  cellOf(rec: LoadedTile, s: number): number {
    const nn = rec.data.n * rec.data.n;
    return s < nn ? s : rec.upperCell[s - nn]!;
  }

  pos(node: number, out?: P3): P3 {
    const rec = this.tiles[nodeSlot(node)]!;
    const s = nodeSpan(node);
    const t = rec.data;
    const c = this.cellOf(rec, s);
    const o = out ?? { x: 0, y: 0, z: 0 };
    o.x = t.originX + ((c % t.n) + 0.5) * t.cell_m;
    o.z = t.originZ + (((c / t.n) | 0) + 0.5) * t.cell_m;
    o.y = t.baseY + t.h[s]! / 100;
    return o;
  }

  /** Extra time (s) to pass the door at this node (closed door), 0 otherwise. */
  doorTime(node: number): number {
    const rec = this.tiles[nodeSlot(node)]!;
    const id = rec.doorOfSpan.get(nodeSpan(node));
    return id === undefined ? 0 : rec.data.links[id]!.cost_s;
  }

  /** Cost per metre (×10) of entering a node for profile p. */
  moveCost(node: number, p: number): number {
    const t = this.tiles[nodeSlot(node)]!.data;
    const s = nodeSpan(node);
    const pr = this.profiles[p]!;
    return t.cost[s]! * (t.flags[s]! & NavFlag.Road ? pr.roadMult : pr.offRoadMult);
  }

  nodeY(node: number): number {
    const t = this.tiles[nodeSlot(node)]!.data;
    return t.baseY + t.h[nodeSpan(node)]! / 100;
  }

  /** Profile bit of navigator profile p in the node's tile (0 if the tile does not know the profile). */
  bitFor(rec: LoadedTile, p: number): number {
    const q = rec.pmap[p]!;
    return q < 0 ? 0 : 1 << q;
  }

  walkable(node: number, p: number, allowSwim: boolean): boolean {
    const rec = this.tiles[nodeSlot(node)];
    if (!rec) return false;
    const s = nodeSpan(node);
    if (!(rec.data.pmask[s]! & this.bitFor(rec, p))) return false;
    return allowSwim || !(rec.data.flags[s]! & NavFlag.Swim);
  }

  /**
   * Neighbour node in direction d (0 E, 1 S, 2 W, 3 N), crossing tile borders, or -1 (no connection or not loaded).
   * Connectivity only (walkability is the caller's test).
   */
  neighbour(node: number, d: number): number {
    const slot = nodeSlot(node);
    const rec = this.tiles[slot];
    if (!rec) return -1;
    const s = nodeSpan(node);
    const t = rec.data;
    const c = this.cellOf(rec, s);
    const i = (c % t.n) + DIR_X[d]!;
    const j = ((c / t.n) | 0) + DIR_Z[d]!;
    if (i >= 0 && j >= 0 && i < t.n && j < t.n) {
      const l = (t.con[s]! >> (d * 3)) & 7;
      if (l === 7) return -1;
      let k = j * t.n + i;
      for (let q = 0; q < l; q++) k = t.next[k]!;
      return slot * NODE_SHIFT + k;
    }
    const os = this.slotAt(t.tx + DIR_X[d]!, t.tz + DIR_Z[d]!);
    if (os < 0) return -1;
    const ob = this.tiles[os]!;
    const u = ob.data;
    // the point just across the border, on the same line through the cell centre
    const cx = t.originX + ((c % t.n) + 0.5) * t.cell_m + DIR_X[d]! * (t.cell_m / 2 + 1e-3);
    const cz = t.originZ + (((c / t.n) | 0) + 0.5) * t.cell_m + DIR_Z[d]! * (t.cell_m / 2 + 1e-3);
    const ui = Math.floor((cx - u.originX) / u.cell_m);
    const uj = Math.floor((cz - u.originZ) / u.cell_m);
    if (ui < 0 || uj < 0 || ui >= u.n || uj >= u.n) return -1;
    const y = t.baseY + t.h[s]! / 100;
    const sBox = (t.flags[s]! & NavFlag.Box) !== 0;
    let best = -1;
    let bestD = Infinity;
    for (let q = uj * u.n + ui; ; ) {
      const dy = Math.abs(u.baseY + u.h[q]! / 100 - y);
      const lim = sBox || u.flags[q]! & NavFlag.Box ? this.maxStep : Math.max(this.maxStep, Math.max(t.cell_m, u.cell_m) * 1.05);
      const score = dy + (u.flags[q]! & NavFlag.Walkable ? 0 : 1000);
      if (dy <= lim && score < bestD) {
        bestD = score;
        best = q;
      }
      q = u.next[q]!;
      if (!q) break;
    }
    return best < 0 ? -1 : os * NODE_SHIFT + best;
  }

  /** Step allowed for profile p between two connected nodes (collider surfaces obey the profile's step). */
  stepOk(a: number, b: number, p: number): boolean {
    const ra = this.tiles[nodeSlot(a)]!.data;
    const rb = this.tiles[nodeSlot(b)]!.data;
    const sa = nodeSpan(a);
    const sb = nodeSpan(b);
    if (!((ra.flags[sa]! | rb.flags[sb]!) & NavFlag.Box)) return true;
    const dy = Math.abs(ra.baseY + ra.h[sa]! / 100 - (rb.baseY + rb.h[sb]! / 100));
    return dy <= this.profiles[p]!.step_m + 0.005;
  }

  /** Diagonal neighbour: both orthogonal routes must exist and land on the same node. */
  diagonal(node: number, d1: number, d2: number): number {
    const a = this.neighbour(node, d1);
    if (a < 0) return -1;
    const a2 = this.neighbour(a, d2);
    if (a2 < 0) return -1;
    const b = this.neighbour(node, d2);
    if (b < 0) return -1;
    const b2 = this.neighbour(b, d1);
    return a2 === b2 ? a2 : -1;
  }

  /** Explicit links leaving a node: [link, toNode, linkSlot]. */
  linksFrom(node: number): { link: NavLink; to: number }[] {
    const slot = nodeSlot(node);
    const rec = this.tiles[slot];
    if (!rec) return [];
    const list = rec.linksFrom.get(nodeSpan(node));
    if (!list) return [];
    const out: { link: NavLink; to: number }[] = [];
    for (let q = 0; q < list.length; q += 2) {
      const l = rec.data.links[list[q]!]!;
      const fwd = list[q + 1] === 1;
      out.push({ link: l, to: slot * NODE_SHIFT + (fwd ? l.spanB : l.spanA) });
    }
    return out;
  }

  /** Node at a world point: the span closest to y (prefers the surface under the feet), any walkability. */
  nodeAt(x: number, y: number, z: number, p = -1, allowSwim = false): number {
    const rec = this.tileAtPoint(x, z);
    if (!rec) return -1;
    const t = rec.data;
    const i = Math.floor((x - t.originX) / t.cell_m);
    const j = Math.floor((z - t.originZ) / t.cell_m);
    if (i < 0 || j < 0 || i >= t.n || j >= t.n) return -1;
    let best = -1;
    let bestD = Infinity;
    const bit = p >= 0 ? this.bitFor(rec, p) : 0;
    for (let s = j * t.n + i; ; ) {
      if (p < 0 || (t.pmask[s]! & bit && (allowSwim || !(t.flags[s]! & NavFlag.Swim)))) {
        const sy = t.baseY + t.h[s]! / 100;
        let d = Math.abs(sy - y);
        if (sy > y + 1.0) d += 10;
        if (d < bestD) {
          bestD = d;
          best = s;
        }
      }
      s = t.next[s]!;
      if (!s) break;
    }
    return best < 0 ? -1 : rec.slot * NODE_SHIFT + best;
  }

  /** Region label of a node for profile p (0 = none). */
  region(node: number, p: number): number {
    const rec = this.tiles[nodeSlot(node)];
    if (!rec) return 0;
    const q = rec.pmap[p]!;
    if (q < 0) return 0;
    if (q === 0) return rec.data.regionCut[nodeSpan(node)]!;
    return rec.data.region[q * rec.data.spanCount + nodeSpan(node)]!;
  }

  private regionCountOf(rec: LoadedTile, p: number): number {
    const q = rec.pmap[p]!;
    if (q < 0) return 0;
    return q === 0 ? rec.data.regionCutCount : rec.data.regionCount[q]!;
  }

  // ---------------------------------------------------------------- global reachability

  private computeBorderPairs(slot: number, d: number, other: number): void {
    const a = this.tiles[slot]!;
    const t = a.data;
    const out: number[] = [];
    const seen = new Set<number>();
    const n = t.n;
    for (let q = 0; q < n; q++) {
      const c = d === 0 ? q * n + (n - 1) : d === 1 ? (n - 1) * n + q : d === 2 ? q * n : q;
      for (let s = c; ; ) {
        const node = slot * NODE_SHIFT + s;
        const m = this.neighbour(node, d);
        if (m >= 0) {
          for (let p = 0; p < this.profiles.length; p++) {
            const ra = this.region(node, p);
            const rb = this.region(m, p);
            if (!ra || !rb || !this.stepOk(node, m, p)) continue;
            const k = (p * 65536 + ra) * 65536 + rb;
            if (seen.has(k)) continue;
            seen.add(k);
            out.push(p, ra, rb);
          }
        }
        s = t.next[s]!;
        if (!s) break;
      }
    }
    const [lo, hi, flip] = slot < other ? [slot, other, false] : [other, slot, true];
    if (flip) for (let q = 0; q < out.length; q += 3) [out[q + 1], out[q + 2]] = [out[q + 2]!, out[q + 1]!];
    this.borderPairs.set(`${lo}|${hi}`, out);
  }

  private find(x: number): number {
    const par = this.ufParent;
    while (par[x] !== x) {
      par[x] = par[par[x]!]!;
      x = par[x]!;
    }
    return x;
  }

  private union(a: number, b: number): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return;
    if (ra < rb) this.ufParent[rb] = ra;
    else this.ufParent[ra] = rb;
  }

  private rebuildUF(): void {
    let total = 0;
    this.ufOffset = [];
    for (let slot = 0; slot < this.tiles.length; slot++) {
      const rec = this.tiles[slot];
      const offs: number[] = [];
      for (let p = 0; p < this.profiles.length; p++) {
        offs.push(total);
        if (rec) {
          total += this.regionCountOf(rec, p) + 1;
        }
      }
      this.ufOffset.push(offs);
    }
    this.ufParent = new Int32Array(total);
    for (let i = 0; i < total; i++) this.ufParent[i] = i;
    for (const [k, pairs] of this.borderPairs) {
      const [a, b] = k.split('|').map(Number) as [number, number];
      for (let q = 0; q < pairs.length; q += 3) {
        const p = pairs[q]!;
        this.union(this.ufOffset[a]![p]! + pairs[q + 1]!, this.ufOffset[b]![p]! + pairs[q + 2]!);
      }
    }
    for (let slot = 0; slot < this.tiles.length; slot++) {
      const rec = this.tiles[slot];
      if (!rec) continue;
      // doors that are not locked join their opening to the rooms on either side
      for (const [linkId, pairs] of rec.doorPairs) {
        const l = rec.data.links[linkId]!;
        if (l.exec.kind !== 'door' || l.exec.state === 'locked') continue;
        for (let q = 0; q < pairs.length; q += 3) {
          const p = pairs[q]!;
          this.union(this.ufOffset[slot]![p]! + pairs[q + 1]!, this.ufOffset[slot]![p]! + pairs[q + 2]!);
        }
      }
      for (const l of rec.data.links) {
        if (!l.explicit || l.spanA < 0 || l.spanB < 0 || l.oneWay) continue; // one-way links do not make regions mutual
        for (let p = 0; p < this.profiles.length; p++) {
          const q = rec.pmap[p]!;
          if (q < 0 || !(l.profileMask & (1 << q))) continue;
          const ra = this.region(slot * NODE_SHIFT + l.spanA, p);
          const rb = this.region(slot * NODE_SHIFT + l.spanB, p);
          if (ra && rb) this.union(this.ufOffset[slot]![p]! + ra, this.ufOffset[slot]![p]! + rb);
        }
      }
    }
    // components with a one-way exit (jump-downs): reachability from them is not symmetric
    this.oneWayFrom = new Set();
    for (let slot = 0; slot < this.tiles.length; slot++) {
      const rec = this.tiles[slot];
      if (!rec) continue;
      for (const l of rec.data.links) {
        if (!l.explicit || !l.oneWay || l.spanA < 0) continue;
        for (let p = 0; p < this.profiles.length; p++) {
          const q = rec.pmap[p]!;
          if (q < 0 || !(l.profileMask & (1 << q))) continue;
          const ra = this.region(slot * NODE_SHIFT + l.spanA, p);
          if (ra) this.oneWayFrom.add(p * 1e9 + this.find(this.ufOffset[slot]![p]! + ra));
        }
      }
    }
    this.ufDirty = false;
  }

  private oneWayFrom = new Set<number>();

  /** True if the component (of profile p) has a one-way link leaving it, so it may reach more than its own label. */
  hasOneWayExit(comp: number, p: number): boolean {
    if (this.ufDirty) this.rebuildUF();
    return this.oneWayFrom.has(p * 1e9 + comp);
  }

  /** Global component id of a node for profile p, or -1. */
  component(node: number, p: number): number {
    if (this.ufDirty) this.rebuildUF();
    const r = this.region(node, p);
    if (!r) return -1;
    return this.find(this.ufOffset[nodeSlot(node)]![p]! + r);
  }
}

function push(m: Map<number, number[]>, k: number, a: number, b: number): void {
  const l = m.get(k);
  if (l) l.push(a, b);
  else m.set(k, [a, b]);
}
