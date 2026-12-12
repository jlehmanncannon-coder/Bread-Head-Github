/** Read-only accessors over a NavTileData. Pure functions; no state. */
import type { NavTileData } from './types';

export const DIR_X = [1, 0, -1, 0] as const;
export const DIR_Z = [0, 1, 0, -1] as const;
export const NO_CON = 7;

export const conLevel = (t: NavTileData, s: number, d: number): number => (t.con[s]! >> (d * 3)) & 7;

/** Cell index of a span. */
export function spanCell(t: NavTileData, s: number, cellOf?: Int32Array): number {
  if (s < t.n * t.n) return s;
  if (cellOf) return cellOf[s - t.n * t.n]!;
  // slow path: scan
  const nn = t.n * t.n;
  for (let c = 0; c < nn; c++) {
    let k = t.next[c]!;
    while (k) {
      if (k === s) return c;
      k = t.next[k]!;
    }
  }
  return -1;
}

/** For spans above the ground level: their cell index (array indexed by s - n*n). */
export function buildCellOf(t: NavTileData): Int32Array {
  const nn = t.n * t.n;
  const out = new Int32Array(Math.max(0, t.spanCount - nn));
  for (let c = 0; c < nn; c++) {
    let k = t.next[c]!;
    while (k) {
      out[k - nn] = c;
      k = t.next[k]!;
    }
  }
  return out;
}

/** Span at a given level (0 = lowest) in a cell, or -1. */
export function spanAtLevel(t: NavTileData, c: number, level: number): number {
  let s = c;
  for (let k = 0; k < level; k++) {
    s = t.next[s]!;
    if (!s) return -1;
  }
  return s;
}

export function spanLevel(t: NavTileData, c: number, s: number): number {
  let k = c;
  let l = 0;
  while (k !== s) {
    k = t.next[k]!;
    if (!k) return -1;
    l++;
  }
  return l;
}

/** Neighbour span within the tile in direction d (0 E, 1 S, 2 W, 3 N), or -1 (none or outside the tile). */
export function neighbourInTile(t: NavTileData, s: number, c: number, d: number): number {
  const l = conLevel(t, s, d);
  if (l === NO_CON) return -1;
  const i = (c % t.n) + DIR_X[d]!;
  const j = ((c / t.n) | 0) + DIR_Z[d]!;
  if (i < 0 || j < 0 || i >= t.n || j >= t.n) return -1;
  return spanAtLevel(t, j * t.n + i, l);
}

export const spanY = (t: NavTileData, s: number): number => t.baseY + t.h[s]! / 100;
export const cellX = (t: NavTileData, c: number): number => t.originX + ((c % t.n) + 0.5) * t.cell_m;
export const cellZ = (t: NavTileData, c: number): number => t.originZ + (((c / t.n) | 0) + 0.5) * t.cell_m;

/** Cell containing a world point, or -1 if outside the tile. */
export function cellAt(t: NavTileData, x: number, z: number): number {
  const i = Math.floor((x - t.originX) / t.cell_m);
  const j = Math.floor((z - t.originZ) / t.cell_m);
  if (i < 0 || j < 0 || i >= t.n || j >= t.n) return -1;
  return j * t.n + i;
}

/** The span in cell c whose height is closest to y (preferring spans at or below y + 1 m), any walkability. */
export function spanNearY(t: NavTileData, c: number, y: number, profileBit = 0): number {
  let best = -1;
  let bestD = Infinity;
  let s = c;
  while (true) {
    if (!profileBit || t.pmask[s]! & profileBit) {
      const sy = spanY(t, s);
      let d = Math.abs(sy - y);
      if (sy > y + 1) d += 10; // standing below a floor: prefer the surface under the feet
      if (d < bestD) {
        bestD = d;
        best = s;
      }
    }
    s = t.next[s]!;
    if (!s) break;
  }
  return best;
}

/** Bytes held by a tile's typed arrays (memory budget). */
export function tileBytes(t: NavTileData): number {
  let b = t.h.byteLength + t.flags.byteLength + t.cost.byteLength + t.water.byteLength + t.clear.byteLength;
  b += t.con.byteLength + t.next.byteLength + t.pmask.byteLength + t.region.byteLength + t.regionCut.byteLength + t.macro.byteLength;
  for (const e of t.entranceDist) b += e.byteLength;
  b += t.links.length * 160 + t.entrances.length * 48;
  return b;
}

/** The ArrayBuffers to list in postMessage's transfer list when a worker returns a tile. */
export function tileTransferables(t: NavTileData): ArrayBuffer[] {
  const out: ArrayBuffer[] = [];
  for (const a of [t.h, t.flags, t.cost, t.water, t.clear, t.con, t.next, t.pmask, t.region, t.regionCut, t.macro, ...t.entranceDist]) {
    const buf = a.buffer as ArrayBuffer;
    if (!out.includes(buf)) out.push(buf);
  }
  return out;
}

export const tileKey = (tx: number, tz: number): number => (tz + 2048) * 4096 + (tx + 2048);
