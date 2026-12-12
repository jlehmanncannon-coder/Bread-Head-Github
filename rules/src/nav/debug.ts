/**
 * What the navigator believes, as text: an ASCII grid (for tests and logs) or an SVG string (for people). Pure
 * string output, no rendering library.
 *
 * ASCII legend (one character per cell, north at the top, +x to the right):
 *   .  walkable ground          #  blocked (wall, prop, too steep, no headroom)
 *   =  road                     ^  walkable surface on a collider above the ground (porch, storey, roof, deck)
 *   w  wading water             ~  swimming water (flee paths only)
 *   D  door (closed or open)    X  locked door
 *   S  stairs                   %  steep terrain
 *   L  ladder end   V vault end   J jump-down start   F ford end   B bridge end   W window
 *   *  path                      a..z / 0..9  agents
 */
import { NavFlag } from './config';
import type { NavTileData, P3 } from './types';

export interface DumpOptions {
  /** 'top' (default): the highest walkable span per cell; 'ground': the lowest span; a number: that level (0 = lowest). */
  layer?: 'top' | 'ground' | number;
  /** Profile index for walkability (default 0, on foot). */
  profile?: number;
  /** Crop in world coordinates. */
  x0?: number;
  z0?: number;
  x1?: number;
  z1?: number;
  path?: P3[];
  agents?: { x: number; z: number; ch?: string }[];
  /** Show link ends (default true). */
  links?: boolean;
  /** Header line with the tile coordinates and legend (default true). */
  header?: boolean;
}

function pickSpan(t: NavTileData, c: number, layer: DumpOptions['layer'], bit: number): number {
  if (layer === 'ground') return c;
  if (typeof layer === 'number') {
    let s = c;
    for (let k = 0; k < layer; k++) {
      s = t.next[s]!;
      if (!s) return -1;
    }
    return s;
  }
  let best = c;
  for (let s = t.next[c]!; s; s = t.next[s]!) if (t.pmask[s]! & bit) best = s;
  return best;
}

function cellChar(t: NavTileData, c: number, s: number, bit: number): string {
  if (s < 0) return ' ';
  const f = t.flags[s]!;
  if (f & NavFlag.DoorLocked) return 'X';
  if (!(t.pmask[s]! & bit)) {
    if (f & NavFlag.Steep) return '%';
    if (f & NavFlag.Swim && f & NavFlag.Walkable) return '~';
    return '#';
  }
  if (f & NavFlag.Door) return 'D';
  if (f & NavFlag.Stairs) return 'S';
  if (f & NavFlag.Swim) return '~';
  if (f & NavFlag.Wade) return 'w';
  if (s !== c) return '^';
  if (f & NavFlag.Box && f & (NavFlag.Floor | NavFlag.Roof)) return '^';
  if (f & NavFlag.Road) return '=';
  return '.';
}

const LINK_CH: Record<string, [string, string]> = {
  ladder: ['L', 'L'],
  vault: ['V', 'V'],
  jump_down: ['J', ''],
  ford: ['F', 'F'],
  bridge: ['B', 'B'],
  window: ['W', 'W'],
};

/** Rasterise a polyline onto a char grid (DDA, one mark per cell). */
function drawLine(grid: string[][], ax: number, az: number, bx: number, bz: number, ch: string): void {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(bz - az)) * 2));
  for (let k = 0; k <= steps; k++) {
    const i = Math.floor(ax + ((bx - ax) * k) / steps);
    const j = Math.floor(az + ((bz - az) * k) / steps);
    if (j >= 0 && j < grid.length && i >= 0 && i < grid[0]!.length) grid[j]![i] = ch;
  }
}

export function dumpTileAscii(t: NavTileData, opts: DumpOptions = {}): string {
  const bit = 1 << (opts.profile ?? 0);
  const cs = t.cell_m;
  const i0 = Math.max(0, Math.floor(((opts.x0 ?? t.originX) - t.originX) / cs));
  const j0 = Math.max(0, Math.floor(((opts.z0 ?? t.originZ) - t.originZ) / cs));
  const i1 = Math.min(t.n, Math.ceil(((opts.x1 ?? t.originX + t.n * cs) - t.originX) / cs));
  const j1 = Math.min(t.n, Math.ceil(((opts.z1 ?? t.originZ + t.n * cs) - t.originZ) / cs));
  const grid: string[][] = [];
  for (let j = j0; j < j1; j++) {
    const row: string[] = [];
    for (let i = i0; i < i1; i++) {
      const c = j * t.n + i;
      row.push(cellChar(t, c, pickSpan(t, c, opts.layer ?? 'top', bit), bit));
    }
    grid.push(row);
  }
  const toGrid = (x: number, z: number): [number, number] => [(x - t.originX) / cs - i0, (z - t.originZ) / cs - j0];
  if (opts.links ?? true) {
    for (const l of t.links) {
      const m = LINK_CH[l.kind];
      if (!m) continue;
      for (const [p, ch] of [
        [l.a, m[0]],
        [l.b, m[1]],
      ] as const) {
        if (!ch) continue;
        const [gx, gz] = toGrid(p.x, p.z);
        const i = Math.floor(gx);
        const j = Math.floor(gz);
        if (j >= 0 && j < grid.length && i >= 0 && i < grid[0]!.length) grid[j]![i] = ch;
      }
    }
  }
  if (opts.path && opts.path.length) {
    for (let k = 0; k + 1 < opts.path.length; k++) {
      const [ax, az] = toGrid(opts.path[k]!.x, opts.path[k]!.z);
      const [bx, bz] = toGrid(opts.path[k + 1]!.x, opts.path[k + 1]!.z);
      drawLine(grid, ax, az, bx, bz, '*');
    }
    if (opts.path.length === 1) {
      const [ax, az] = toGrid(opts.path[0]!.x, opts.path[0]!.z);
      drawLine(grid, ax, az, ax, az, '*');
    }
  }
  const AG = 'abcdefghijklmnopqrstuvwxyz0123456789';
  (opts.agents ?? []).forEach((a, k) => {
    const [gx, gz] = toGrid(a.x, a.z);
    const i = Math.floor(gx);
    const j = Math.floor(gz);
    if (j >= 0 && j < grid.length && i >= 0 && i < grid[0]!.length) grid[j]![i] = a.ch ?? AG[k % AG.length]!;
  });
  const lines = grid.map((r) => r.join(''));
  if (opts.header ?? true) {
    lines.unshift(
      `tile ${t.tx},${t.tz} cell ${cs} m, x ${(t.originX + i0 * cs).toFixed(1)}..${(t.originX + i1 * cs).toFixed(1)}, z ${(t.originZ + j0 * cs).toFixed(1)}..${(t.originZ + j1 * cs).toFixed(1)} (north up)`,
    );
  }
  return lines.join('\n') + '\n';
}

const SVG_COL: Record<string, string> = {
  '.': '#d9c9a0',
  '#': '#5a4a3a',
  '=': '#b89f6a',
  '^': '#e8b870',
  w: '#7fb6d9',
  '~': '#3a78b0',
  D: '#c0392b',
  X: '#5d1a12',
  S: '#e67e22',
  '%': '#8c7b6b',
  ' ': '#ffffff',
};

/** The same picture as an SVG document string (one rect per run of equal cells, path polyline, agent circles). */
export function dumpTileSvg(t: NavTileData, opts: DumpOptions & { pxPerCell?: number } = {}): string {
  const ascii = dumpTileAscii(t, { ...opts, header: false, path: [], agents: [], links: false });
  const rows = ascii.trimEnd().split('\n');
  const px = opts.pxPerCell ?? 4;
  const W = (rows[0]?.length ?? 0) * px;
  const H = rows.length * px;
  const parts: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`];
  rows.forEach((row, j) => {
    let i = 0;
    while (i < row.length) {
      const ch = row[i]!;
      let k = i + 1;
      while (k < row.length && row[k] === ch) k++;
      parts.push(`<rect x="${i * px}" y="${j * px}" width="${(k - i) * px}" height="${px}" fill="${SVG_COL[ch] ?? '#999'}"/>`);
      i = k;
    }
  });
  const cs = t.cell_m;
  const i0 = Math.max(0, Math.floor(((opts.x0 ?? t.originX) - t.originX) / cs));
  const j0 = Math.max(0, Math.floor(((opts.z0 ?? t.originZ) - t.originZ) / cs));
  const X = (x: number) => (((x - t.originX) / cs - i0) * px).toFixed(1);
  const Z = (z: number) => (((z - t.originZ) / cs - j0) * px).toFixed(1);
  for (const l of t.links) parts.push(`<line x1="${X(l.a.x)}" y1="${Z(l.a.z)}" x2="${X(l.b.x)}" y2="${Z(l.b.z)}" stroke="#8e44ad" stroke-width="1.5"><title>${l.kind}</title></line>`);
  if (opts.path && opts.path.length > 1)
    parts.push(`<polyline fill="none" stroke="#1abc9c" stroke-width="2" points="${opts.path.map((p) => `${X(p.x)},${Z(p.z)}`).join(' ')}"/>`);
  for (const a of opts.agents ?? []) parts.push(`<circle cx="${X(a.x)}" cy="${Z(a.z)}" r="${Math.max(2, px * 0.7)}" fill="#2c3e50"/>`);
  parts.push('</svg>');
  return parts.join('\n') + '\n';
}
