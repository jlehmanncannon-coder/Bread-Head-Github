/**
 * Build one 64 m navigation tile (ai.md d.2, d.3). A pure function of (tile coords, sampler, contents, config,
 * profiles): call it in a Web Worker and transfer the typed arrays back (tileTransferables), or on the main
 * thread when the worker is late (b.5 rule 7). Same inputs, same bytes.
 */
import { DEFAULT_NAV_CONFIG, DEFAULT_PROFILES, NavFlag, SURFACE_COST, type NavConfig, type NavProfile } from './config';
import { DEG2RAD, RAD2DEG, datan, dcos as dcosSafe, dsin as dsinSafe, dtan, mix32, mixFloat } from './detmath';
import type { NavBox, NavGroundSample, NavHeightSampler, NavTileContents } from './ports';
import type { NavTileData } from './types';
import { DIR_X, DIR_Z, NO_CON } from './tile';
import { buildLinks } from './linksBuild';
import { buildAbstract } from './tileAbstract';

export interface TileBuildInput {
  tx: number;
  tz: number;
  contents: NavTileContents;
  config?: NavConfig;
  profiles?: readonly NavProfile[];
  /** Override the cell size (tests, train-car layers). */
  cell_m?: number;
  /** Override the tile origin and size (train-car layers use a local frame). */
  originX?: number;
  originZ?: number;
  size_m?: number;
}

/** Collider tag codes. */
export const T_WALL = 0,
  T_FLOOR = 1,
  T_ROOF = 2,
  T_DOOR = 3,
  T_STAIRS = 4,
  T_COVER_LOW = 5,
  T_COVER_HIGH = 6,
  T_PROP = 7,
  T_LADDER = 8,
  T_WINDOW = 9,
  T_FLIPPABLE = 10;

const TAG_CODES: Record<string, number> = {
  wall: T_WALL,
  floor: T_FLOOR,
  roof: T_ROOF,
  door: T_DOOR,
  stairs: T_STAIRS,
  cover_low: T_COVER_LOW,
  cover_high: T_COVER_HIGH,
  prop: T_PROP,
  ladder: T_LADDER,
  window: T_WINDOW,
  flippable: T_FLIPPABLE,
};

/** A collider prepared for rasterisation. */
export interface PrepBox {
  src: NavBox;
  index: number;
  tag: number;
  cx: number;
  cz: number;
  hx: number;
  hz: number;
  cos: number;
  sin: number;
  bottom: number;
  top: number;
  ex: number;
  ez: number;
}

export function prepBox(b: NavBox, index: number): PrepBox {
  let tag = TAG_CODES[b.tag] ?? T_PROP;
  const cos = Math.abs(b.yaw) < 1e-12 ? 1 : dcosSafe(b.yaw);
  const sin = Math.abs(b.yaw) < 1e-12 ? 0 : dsinSafe(b.yaw);
  const hx = b.sx / 2;
  const hz = b.sz / 2;
  // Mistagged ladders: a single 'stairs' box taller than a storey step is a ladder or a steep ship ladder (kit city
  // blocks published these before the 'ladder' tag existed).
  if (tag === T_STAIRS && b.sy > 1.0 && Math.min(b.sx, b.sz) <= 0.7) tag = T_LADDER;
  const ac = Math.abs(cos);
  const as = Math.abs(sin);
  return {
    src: b,
    index,
    tag,
    cx: b.cx,
    cz: b.cz,
    hx,
    hz,
    cos,
    sin,
    bottom: b.cy - b.sy / 2,
    top: b.cy + b.sy / 2,
    ex: hx * ac + hz * as,
    ez: hx * as + hz * ac,
  };
}


/** Point inside a prepared box footprint (xz). */
export function insideBox(b: PrepBox, x: number, z: number, margin = 0): boolean {
  const dx = x - b.cx;
  const dz = z - b.cz;
  const lx = dx * b.cos - dz * b.sin;
  const lz = dx * b.sin + dz * b.cos;
  return Math.abs(lx) <= b.hx + margin && Math.abs(lz) <= b.hz + margin;
}

/** Everything the link and abstract builders need from the build. */
export interface BuildContext {
  tile: NavTileData;
  cfg: NavConfig;
  profiles: readonly NavProfile[];
  boxes: PrepBox[];
  /** Per-cell linked list of overlapping boxes: head[c] -> entry; entryBox, entryNext, entryInside. */
  head: Int32Array;
  entryBox: Int32Array;
  entryNext: Int32Array;
  entryInside: Uint8Array;
  /** Cell of each span. */
  spanCellOf: Int32Array;
  /** Free height above each span (m). */
  ceil: Float32Array;
  /** Terrain height per cell (m). */
  terrain: Float64Array;
  /** Door id per span (index into doorIds) or -1. */
  spanDoor: Int32Array;
  doorIds: string[];
  doorBoxes: PrepBox[];
}

const MAX_CAND = 16;

export function buildNavTile(input: TileBuildInput, sample: NavHeightSampler): NavTileData {
  const cfg = input.config ?? DEFAULT_NAV_CONFIG;
  const profiles = input.profiles ?? DEFAULT_PROFILES;
  const P = profiles.length;
  const contents = input.contents;
  const built = contents.boxes.length > 0 || contents.inSettlement;
  const size = input.size_m ?? cfg.tile_m;
  const cell = input.cell_m ?? (built ? cfg.cellBuilt_m : cfg.cellWild_m);
  const n = Math.round(size / cell);
  const nn = n * n;
  const x0 = input.originX ?? input.tx * size;
  const z0 = input.originZ ?? input.tz * size;
  const FOOT = profiles[0]!;
  const footStep = FOOT.step_m;
  const footHeight = FOOT.height_m;
  let maxStep = 0;
  for (const p of profiles) maxStep = Math.max(maxStep, p.step_m);

  // 1. Terrain samples at cell centres, with a one-cell ring for slopes.
  const m = n + 2;
  const th = new Float64Array(m * m);
  const tw = new Float32Array(m * m);
  const ts = new Uint8Array(m * m);
  const gs: NavGroundSample = { height_m: 0, waterDepth_m: 0, surface: 0 };
  let minY = Infinity;
  for (let jj = 0; jj < m; jj++) {
    const z = z0 + (jj - 0.5) * cell;
    for (let ii = 0; ii < m; ii++) {
      const x = x0 + (ii - 0.5) * cell;
      gs.height_m = 0;
      gs.waterDepth_m = 0;
      gs.surface = 0;
      sample(x, z, gs);
      const k = jj * m + ii;
      th[k] = gs.height_m;
      tw[k] = gs.waterDepth_m > 0 ? gs.waterDepth_m : 0;
      ts[k] = gs.surface;
      if (gs.height_m < minY) minY = gs.height_m;
    }
  }
  const baseY = Math.floor(minY);
  const terrain = new Float64Array(nn);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) terrain[j * n + i] = th[(j + 1) * m + i + 1]!;

  // 2. Rasterise colliders into per-cell lists (conservative overlap for blocking, centre-inside for surfaces).
  const boxes = contents.boxes.map(prepBox);
  const head = new Int32Array(nn).fill(-1);
  let entryCap = Math.max(1024, boxes.length * 16);
  let entryBox = new Int32Array(entryCap);
  let entryNext = new Int32Array(entryCap);
  let entryInside = new Uint8Array(entryCap);
  let entries = 0;
  const e = cell / 2 - 1e-4;
  for (const b of boxes) {
    const i0 = Math.max(0, Math.floor((b.cx - b.ex - x0) / cell));
    const i1 = Math.min(n - 1, Math.floor((b.cx + b.ex - x0) / cell));
    const j0 = Math.max(0, Math.floor((b.cz - b.ez - z0) / cell));
    const j1 = Math.min(n - 1, Math.floor((b.cz + b.ez - z0) / cell));
    const ea = e * (Math.abs(b.cos) + Math.abs(b.sin));
    for (let j = j0; j <= j1; j++) {
      const qz = z0 + (j + 0.5) * cell;
      const dz = qz - b.cz;
      if (Math.abs(dz) >= e + b.ez) continue;
      for (let i = i0; i <= i1; i++) {
        const qx = x0 + (i + 0.5) * cell;
        const dx = qx - b.cx;
        if (Math.abs(dx) >= e + b.ex) continue;
        const lx = dx * b.cos - dz * b.sin;
        const lz = dx * b.sin + dz * b.cos;
        if (Math.abs(lx) >= b.hx + ea || Math.abs(lz) >= b.hz + ea) continue;
        if (entries === entryCap) {
          entryCap *= 2;
          const nb = new Int32Array(entryCap);
          nb.set(entryBox);
          entryBox = nb;
          const nx = new Int32Array(entryCap);
          nx.set(entryNext);
          entryNext = nx;
          const ni = new Uint8Array(entryCap);
          ni.set(entryInside);
          entryInside = ni;
        }
        const c = j * n + i;
        entryBox[entries] = b.index;
        entryInside[entries] = Math.abs(lx) <= b.hx && Math.abs(lz) <= b.hz ? 1 : 0;
        entryNext[entries] = head[c]!;
        head[c] = entries++;
      }
    }
  }

  // Doors addressed by id.
  const doorIds: string[] = [];
  const doorBoxes: PrepBox[] = [];
  const doorIndexOfBox = new Map<number, number>();
  for (const b of boxes) {
    if (b.tag !== T_DOOR) continue;
    doorIndexOfBox.set(b.index, doorIds.length);
    doorIds.push(b.src.id ?? `door@${b.cx.toFixed(2)},${b.cz.toFixed(2)}`);
    doorBoxes.push(b);
  }

  // 3. Surfaces per cell.
  const cap = Math.min(65535, nn * cfg.maxSpansPerCell);
  const sY = new Float64Array(cap);
  const sFlags = new Uint16Array(cap);
  const sWater = new Float32Array(cap);
  const sSlope = new Float32Array(cap);
  const sCeil = new Float32Array(cap);
  const sSurf = new Uint8Array(cap);
  const sCell = new Int32Array(cap);
  const sDoor = new Int32Array(cap).fill(-1);
  const next = new Uint16Array(cap);
  let spanCount = nn;
  const cY = new Float64Array(MAX_CAND);
  const cF = new Uint16Array(MAX_CAND);
  const cT = new Uint8Array(MAX_CAND); // 1 terrain
  const listBox: number[] = [];
  const listInside: number[] = [];
  const slopeTanFoot = dtan(FOOT.maxSlope_deg * DEG2RAD);

  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const c = j * n + i;
      const k = (j + 1) * m + i + 1;
      const y0 = th[k]!;
      listBox.length = 0;
      listInside.length = 0;
      for (let en = head[c]!; en >= 0; en = entryNext[en]!) {
        listBox.push(entryBox[en]!);
        listInside.push(entryInside[en]!);
      }
      // candidates
      let nc = 0;
      cY[nc] = y0;
      cF[nc] = 0;
      cT[nc++] = 1;
      for (let q = 0; q < listBox.length && nc < MAX_CAND; q++) {
        if (!listInside[q]) continue;
        const b = boxes[listBox[q]!]!;
        if (b.tag === T_FLOOR || b.tag === T_ROOF || b.tag === T_STAIRS) {
          cY[nc] = b.top;
          cF[nc] = NavFlag.Box | (b.tag === T_FLOOR ? NavFlag.Floor : b.tag === T_ROOF ? NavFlag.Roof : NavFlag.Stairs);
          cT[nc++] = 0;
        } else if (b.tag !== T_DOOR && b.tag !== T_WINDOW && b.tag !== T_LADDER && b.top <= y0 + footStep && b.top > y0 - 0.05) {
          cY[nc] = b.top;
          cF[nc] = NavFlag.Box;
          cT[nc++] = 0;
        }
      }
      // drop candidates inside a solid or under the terrain, sort ascending, merge near-equal heights
      nc = sortCandidates(cY, cF, cT, nc, y0, listBox, listInside, boxes, footStep);
      if (nc === 0) {
        // fully inside a solid: keep an unwalkable terrain span
        cY[0] = y0;
        cF[0] = 0;
        cT[0] = 1;
        nc = 1;
        cF[0] |= 0x8000; // marker: buried
      }
      // headroom, flags, keep
      let prevSpan = -1;
      for (let q = 0; q < nc; q++) {
        const y = cY[q]!;
        let ceil = Infinity;
        let doorBox = -1;
        let interior = false;
        for (let r = 0; r < listBox.length; r++) {
          const b = boxes[listBox[r]!]!;
          if (b.tag === T_DOOR) {
            if (b.bottom < y + footHeight && b.top > y + footStep) doorBox = b.index;
            continue;
          }
          if (b.top > y + footStep) {
            const room = b.bottom - y;
            if (room < ceil) ceil = room < 0 ? 0 : room;
          }
          if (listInside[r] && (b.tag === T_FLOOR || b.tag === T_ROOF) && b.bottom >= y + footHeight - 0.01) interior = true;
        }
        const isTerrain = cT[q] === 1;
        let flags = cF[q]! & 0x7fff;
        const buried = (cF[q]! & 0x8000) !== 0;
        let water = 0;
        let slopeDeg = 0;
        let surf = 0;
        if (isTerrain) {
          water = tw[k]!;
          surf = ts[k]!;
          let st = 0;
          const a1 = Math.abs(th[k + 1]! - y0);
          const a2 = Math.abs(th[k - 1]! - y0);
          const a3 = Math.abs(th[k + m]! - y0);
          const a4 = Math.abs(th[k - m]! - y0);
          st = Math.max(a1, a2, a3, a4) / cell;
          slopeDeg = st <= 1e-9 ? 0 : datan(st) * RAD2DEG;
          if (st > slopeTanFoot) flags |= NavFlag.Steep;
          if (surf === 1) flags |= NavFlag.Road;
          if (water >= cfg.swimMin_m) flags |= NavFlag.Swim;
          else if (water >= cfg.wadeMin_m) flags |= NavFlag.Wade;
        } else if (tw[k]! > 0.05) flags |= NavFlag.Bridge;
        if (interior) flags |= NavFlag.Interior;
        let walk = !buried && ceil >= footHeight && (flags & NavFlag.Steep) === 0;
        if (doorBox >= 0) {
          flags |= NavFlag.Door;
          const st = boxes[doorBox]!.src.doorState ?? 'closed';
          if (st === 'locked') flags |= NavFlag.DoorLocked;
        }
        if (walk && (flags & NavFlag.DoorLocked) === 0) flags |= NavFlag.Walkable;
        else walk = false;
        const isLowest = q === 0;
        if (!isLowest && !walk) continue;
        let s: number;
        if (isLowest) s = c;
        else {
          if (spanCount >= cap) break;
          s = spanCount++;
          next[prevSpan] = s;
        }
        sY[s] = y;
        sFlags[s] = flags;
        sWater[s] = water;
        sSlope[s] = slopeDeg;
        sCeil[s] = ceil === Infinity ? 1e9 : ceil;
        sSurf[s] = surf;
        sCell[s] = c;
        sDoor[s] = doorBox >= 0 ? doorIndexOfBox.get(doorBox)! : -1;
        prevSpan = s;
        let count = 1;
        for (let t = c; next[t]; t = next[t]!) count++;
        if (count >= cfg.maxSpansPerCell) break;
      }
    }
  }

  // 4. Connectivity (E, S, W, N). Terrain-to-terrain moves are limited by slope (pmask), collider surfaces by step.
  const con = new Uint16Array(spanCount);
  const terrainJump = Math.max(maxStep, cell * 1.05);
  for (let s = 0; s < spanCount; s++) {
    const c = sCell[s]!;
    const i = c % n;
    const j = (c / n) | 0;
    let bits = 0;
    for (let d = 0; d < 4; d++) {
      const ni = i + DIR_X[d]!;
      const nj = j + DIR_Z[d]!;
      let lvl = NO_CON;
      if (ni >= 0 && nj >= 0 && ni < n && nj < n) {
        let best = Infinity;
        let l = 0;
        for (let t = nj * n + ni; ; t = next[t]!, l++) {
          const dh = Math.abs(sY[t]! - sY[s]!);
          const box = (sFlags[t]! | sFlags[s]!) & NavFlag.Box;
          const lim = box ? maxStep : terrainJump;
          if (dh <= lim && dh < best) {
            best = dh;
            lvl = l;
          }
          if (!next[t]) break;
        }
      }
      bits |= lvl << (d * 3);
    }
    con[s] = bits;
  }

  // 5. Assemble the tile so helpers can be shared.
  const tile: NavTileData = {
    format: 1,
    tx: input.tx,
    tz: input.tz,
    originX: x0,
    originZ: z0,
    cell_m: cell,
    n,
    baseY,
    built,
    profiles: profiles.map((p) => p.id),
    spanCount,
    h: new Int16Array(spanCount),
    flags: sFlags.slice(0, spanCount),
    cost: new Uint8Array(spanCount),
    water: new Uint8Array(spanCount),
    clear: new Uint8Array(spanCount),
    con,
    next: next.slice(0, spanCount),
    pmask: new Uint8Array(spanCount),
    region: new Uint16Array(spanCount * P),
    regionCount: [],
    macroN: Math.max(1, Math.round(size / cfg.macro_m)),
    macro: new Uint8Array(0),
    entrances: [],
    entranceDist: [],
    links: [],
    hash: 0,
    stats: { boxes: boxes.length, spans: spanCount, samples: m * m, links: 0 },
  };
  for (let s = 0; s < spanCount; s++) {
    const hc = Math.round((sY[s]! - baseY) * 100);
    tile.h[s] = hc > 32767 ? 32767 : hc < -32768 ? -32768 : hc;
    tile.water[s] = Math.min(255, Math.round(sWater[s]! * 10));
  }

  // 6. Clearance: chamfer (2 orth, 3 diagonal) distance from obstacles, over the span graph.
  computeClearance(tile, sCell);

  // 7. Cost and per-profile walkability.
  const slopeTan = profiles.map((p) => p.maxSlope_deg);
  for (let s = 0; s < spanCount; s++) {
    const f = tile.flags[s]!;
    let cost: number;
    if (f & NavFlag.Swim) cost = cfg.costSwim;
    else if (f & NavFlag.Wade) cost = cfg.costWade;
    else if (f & NavFlag.Box) cost = 10;
    else cost = SURFACE_COST[sSurf[s]!] ?? 10;
    if (f & NavFlag.Stairs) cost *= cfg.stairsMult;
    const sl = sSlope[s]!;
    if (sl > cfg.slopePenaltyFrom_deg) cost += (20 * (sl - cfg.slopePenaltyFrom_deg)) / cfg.slopePenaltyPer20_deg;
    if (f & NavFlag.Walkable && tile.clear[s]! <= 2) cost += cfg.wallHugPenalty;
    tile.cost[s] = Math.max(1, Math.min(255, Math.round(cost)));
    if (!(f & NavFlag.Walkable)) continue;
    let mask = 0;
    const clearCells = tile.clear[s]! / 2;
    for (let p = 0; p < P; p++) {
      const pr = profiles[p]!;
      if (sCeil[s]! < pr.height_m) continue;
      if (sSlope[s]! > slopeTan[p]!) continue;
      const w = sWater[s]!;
      if (w >= pr.maxWade_m && !(pr.canSwim && f & NavFlag.Swim)) continue;
      if ((clearCells - 0.25) * cell < pr.radius_m) continue;
      mask |= 1 << p;
    }
    tile.pmask[s] = mask;
  }

  const ctx: BuildContext = {
    tile,
    cfg,
    profiles,
    boxes,
    head,
    entryBox,
    entryNext,
    entryInside,
    spanCellOf: sCell.slice(0, spanCount),
    ceil: sCeil.slice(0, spanCount),
    terrain,
    spanDoor: sDoor.slice(0, spanCount),
    doorIds,
    doorBoxes,
  };

  // cover-adjacent and vault-edge flags
  markCoverFlags(ctx);

  // 8. Regions per profile.
  computeRegions(tile, profiles, ctx.spanCellOf);

  // 9. Links (doors, stairs, ladders, vaults, jump-downs, windows, fords, bridges).
  tile.links = buildLinks(ctx, contents);
  tile.stats.links = tile.links.length;

  // 10. Macro grid, entrances and intra-tile entrance distances (HPA*-style abstract graph).
  buildAbstract(ctx);

  tile.hash = hashTile(tile);
  return tile;
}

/** Sort and merge surface candidates; returns the new count. */
function sortCandidates(
  cY: Float64Array,
  cF: Uint16Array,
  cT: Uint8Array,
  nc: number,
  y0: number,
  listBox: number[],
  listInside: number[],
  boxes: PrepBox[],
  _step: number,
): number {
  // collect valid candidates
  const ys: number[] = [];
  const fs: number[] = [];
  const ts: number[] = [];
  for (let q = 0; q < nc; q++) {
    const y = cY[q]!;
    if (y < y0 - 0.05) continue;
    let ok = true;
    for (let r = 0; ok && r < listBox.length; r++) {
      if (!listInside[r]) continue;
      const b = boxes[listBox[r]!]!;
      if (b.tag === T_DOOR) continue;
      if (b.bottom < y + 0.05 && b.top > y + 0.05) ok = false;
    }
    if (!ok) continue;
    ys.push(y);
    fs.push(cF[q]!);
    ts.push(cT[q]!);
  }
  // stable sort by height
  const idx = ys.map((_, i) => i).sort((a, b) => ys[a]! - ys[b]! || a - b);
  let out = 0;
  for (const q of idx) {
    const y = ys[q]!;
    if (out > 0 && y - cY[out - 1]! < 0.1) {
      // merge: the higher surface wins; a terrain under a step-on box becomes the box surface
      cY[out - 1] = y;
      cF[out - 1] = fs[q]! | (cF[out - 1]! & NavFlag.Stairs);
      cT[out - 1] = ts[q]!;
      continue;
    }
    cY[out] = y;
    cF[out] = fs[q]!;
    cT[out] = ts[q]!;
    out++;
  }
  return out;
}

/** Diagonal neighbour reached by d1 then d2 and by d2 then d1 (same span both ways), or -1. */
export function diagInTile(t: NavTileData, s: number, d1: number, d2: number, cellOf: Int32Array): number {
  const n = t.n;
  const step = (span: number, d: number): number => {
    const l = (t.con[span]! >> (d * 3)) & 7;
    if (l === NO_CON) return -1;
    const c = cellOf[span]!;
    const i = (c % n) + DIR_X[d]!;
    const j = ((c / n) | 0) + DIR_Z[d]!;
    if (i < 0 || j < 0 || i >= n || j >= n) return -1;
    let k = j * n + i;
    for (let q = 0; q < l; q++) {
      k = t.next[k]!;
      if (!k) return -1;
    }
    return k;
  };
  const a = step(s, d1);
  if (a < 0) return -1;
  const a2 = step(a, d2);
  if (a2 < 0) return -1;
  const b = step(s, d2);
  if (b < 0) return -1;
  const b2 = step(b, d1);
  return a2 === b2 ? a2 : -1;
}

function computeClearance(t: NavTileData, cellOf: Int32Array): void {
  const S = t.spanCount;
  const n = t.n;
  const dist = new Uint16Array(S).fill(65535);
  // bucket queue
  const maxD = 255;
  const buckets: number[][] = [];
  for (let d = 0; d <= maxD + 3; d++) buckets.push([]);
  const walk = (s: number) => (t.flags[s]! & NavFlag.Walkable) !== 0;
  const inTile = (c: number, d: number) => {
    const i = (c % n) + DIR_X[d]!;
    const j = ((c / n) | 0) + DIR_Z[d]!;
    return i >= 0 && j >= 0 && i < n && j < n;
  };
  for (let s = 0; s < S; s++) {
    if (!walk(s)) {
      dist[s] = 0;
      continue;
    }
    const c = cellOf[s]!;
    let edge = false;
    for (let d = 0; d < 4 && !edge; d++) {
      if (!inTile(c, d)) continue;
      const l = (t.con[s]! >> (d * 3)) & 7;
      if (l === NO_CON) edge = true;
      else {
        const i = (c % n) + DIR_X[d]!;
        const j = ((c / n) | 0) + DIR_Z[d]!;
        let k = j * n + i;
        for (let q = 0; q < l; q++) k = t.next[k]!;
        if (!walk(k)) edge = true;
      }
    }
    if (edge) {
      dist[s] = 2;
      buckets[2]!.push(s);
    }
  }
  const DIAG: [number, number][] = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
  ];
  for (let d = 2; d <= maxD; d++) {
    const b = buckets[d]!;
    for (let q = 0; q < b.length; q++) {
      const s = b[q]!;
      if (dist[s] !== d) continue;
      const c = cellOf[s]!;
      for (let dir = 0; dir < 4; dir++) {
        const l = (t.con[s]! >> (dir * 3)) & 7;
        if (l === NO_CON || !inTile(c, dir)) continue;
        const i = (c % n) + DIR_X[dir]!;
        const j = ((c / n) | 0) + DIR_Z[dir]!;
        let k = j * n + i;
        for (let r = 0; r < l; r++) k = t.next[k]!;
        const nd = d + 2;
        if (walk(k) && nd < dist[k]!) {
          dist[k] = nd;
          if (nd <= maxD) buckets[nd]!.push(k);
        }
      }
      for (const [d1, d2] of DIAG) {
        const k = diagInTile(t, s, d1, d2, cellOf);
        if (k < 0) continue;
        const nd = d + 3;
        if (walk(k) && nd < dist[k]!) {
          dist[k] = nd;
          if (nd <= maxD) buckets[nd]!.push(k);
        }
      }
    }
  }
  for (let s = 0; s < S; s++) t.clear[s] = Math.min(255, dist[s]!);
}

function markCoverFlags(ctx: BuildContext): void {
  const { tile: t, boxes, head, entryBox, entryNext, spanCellOf, cfg } = ctx;
  const n = t.n;
  const nn = n * n;
  const coverCell = new Uint8Array(nn); // bit 1 cover, bit 2 vaultable
  for (let c = 0; c < nn; c++) {
    const y = ctx.terrain[c]!;
    for (let en = head[c]!; en >= 0; en = entryNext[en]!) {
      const b = boxes[entryBox[en]!]!;
      const hgt = b.top - y;
      if ((b.tag === T_COVER_LOW || b.tag === T_COVER_HIGH || b.tag === T_WALL || b.tag === T_FLIPPABLE || b.tag === T_PROP) && hgt >= 0.6) coverCell[c]! |= 1;
      if (b.tag === T_COVER_LOW && hgt <= cfg.vaultMaxHeight_m && Math.min(b.hx, b.hz) * 2 <= cfg.vaultMaxDepth_m) coverCell[c]! |= 2;
    }
  }
  for (let s = 0; s < t.spanCount; s++) {
    if (!(t.flags[s]! & NavFlag.Walkable)) continue;
    const c = spanCellOf[s]!;
    const i = c % n;
    const j = (c / n) | 0;
    let bitsN = 0;
    for (let d = 0; d < 4; d++) {
      const ni = i + DIR_X[d]!;
      const nj = j + DIR_Z[d]!;
      if (ni < 0 || nj < 0 || ni >= n || nj >= n) continue;
      bitsN |= coverCell[nj * n + ni]!;
    }
    if (bitsN & 1) t.flags[s]! |= NavFlag.CoverAdjacent;
    if (bitsN & 2) t.flags[s]! |= NavFlag.VaultEdge;
  }
}

/** Connected components per profile (swim spans excluded: they are for flee paths only). */
function computeRegions(t: NavTileData, profiles: readonly NavProfile[], cellOf: Int32Array): void {
  const S = t.spanCount;
  const n = t.n;
  const stack = new Int32Array(S);
  t.regionCount = [];
  for (let p = 0; p < profiles.length; p++) {
    const bit = 1 << p;
    const step = profiles[p]!.step_m;
    const base = p * S;
    let label = 0;
    const ok = (s: number) => (t.pmask[s]! & bit) !== 0 && !(t.flags[s]! & NavFlag.Swim);
    for (let s0 = 0; s0 < S; s0++) {
      if (!ok(s0) || t.region[base + s0]) continue;
      if (label === 65535) break;
      label++;
      let sp = 0;
      stack[sp++] = s0;
      t.region[base + s0] = label;
      while (sp) {
        const s = stack[--sp]!;
        const c = cellOf[s]!;
        for (let d = 0; d < 4; d++) {
          const l = (t.con[s]! >> (d * 3)) & 7;
          if (l === NO_CON) continue;
          const i = (c % n) + DIR_X[d]!;
          const j = ((c / n) | 0) + DIR_Z[d]!;
          if (i < 0 || j < 0 || i >= n || j >= n) continue;
          let k = j * n + i;
          for (let r = 0; r < l; r++) k = t.next[k]!;
          if (!ok(k) || t.region[base + k]) continue;
          if ((t.flags[k]! | t.flags[s]!) & NavFlag.Box && Math.abs(t.h[k]! - t.h[s]!) > step * 100 + 0.5) continue;
          t.region[base + k] = label;
          stack[sp++] = k;
        }
      }
    }
    t.regionCount.push(label);
  }
}

export function hashTile(t: NavTileData): number {
  let h = mix32(0x811c9dc5, t.tx);
  h = mix32(h, t.tz);
  h = mixFloat(h, t.cell_m);
  h = mixFloat(h, t.baseY);
  h = mix32(h, t.spanCount);
  for (let s = 0; s < t.spanCount; s++) {
    h = mix32(h, t.h[s]! ^ (t.flags[s]! << 16));
    h = mix32(h, t.con[s]! ^ (t.pmask[s]! << 16) ^ (t.cost[s]! << 24));
  }
  for (const l of t.links) {
    h = mix32(h, l.spanA);
    h = mix32(h, l.spanB);
    h = mixFloat(h, l.cost_s);
  }
  return h;
}
