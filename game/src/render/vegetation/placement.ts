/**
 * Deterministic vegetation placement for one tile, from the region recipes (biomes.ts), the species'
 * habitats (species.ts) and the terrain. Pure (no three.js): runs in workers, tests and on the main
 * thread for collider queries. Same tile + same world seed = same plants, always.
 *
 * Placement with intent rather than uniform noise:
 *  - each species sits on its own world-aligned jittered grid (cell size from its peak density);
 *  - density = blended region recipe (with sub-region overrides) x patch mask (groves, thickets,
 *    drifts) x forest clearings x habitat (slope, height band, snow line, hollows vs ridges,
 *    distance to water) x exclusions (roads, rails, water, settlement pads);
 *  - trees and big rocks keep their distance from each other (per-tile occupancy);
 *  - hilltop hero trees, orchard rows, hedgerows along field edges and corn rows are placed by rules.
 *
 * Output per tile: instances grouped by species, each instance a three.js column-major 4x4 matrix
 * in ABSOLUTE world metres whose unused bottom row carries data for the shader
 * (m[3] = thinning hash in [0,1), m[7] = variant index, m[11] = 0), sorted by the hash within each
 * group so a prefix is a uniformly thinned subset; an RGB tint per instance; and the solid things
 * (trunks, boulders, logs, thickets) for colliders and cover queries.
 */
import { hash2f, hashString } from '../../sim/rng';
import { clamp, hexToRgb, smoothstep } from '../../sim/math';
import { TerrainSample } from '../../sim/terrain';
import type { Recipe } from './biomes';
import { Crop, VegContext } from './context';
import { isLarge, SPECIES, SPECIES_INDEX, STONE_BASE_HEX, type SpeciesDef } from './species';

export type VegLayer = 'giant' | 'large' | 'small';

export interface LayerDef { name: VegLayer; tileSize: number; grid: number; margin: number; radius: number }

/** Streaming layers. Radii are at quality high (scaled by the LOD scale). */
export const VEG_LAYERS: LayerDef[] = [
  { name: 'giant', tileSize: 1024, grid: 32, margin: 1, radius: 5200 },
  { name: 'large', tileSize: 256, grid: 16, margin: 2, radius: 2600 },
  { name: 'small', tileSize: 64, grid: 4, margin: 5, radius: 230 },
];

const GIANT = new Set(['whisperpine', 'hero_oak', 'hoodoo']);

/** Which layer each species streams in. */
export const SPECIES_LAYER: VegLayer[] = SPECIES.map((s) => (GIANT.has(s.id) ? 'giant' : isLarge(s) ? 'large' : 'small'));

/** Floats per solid: x, y, z, width, depth, height, rotY, kind (0 trunk, 1 rock, 2 log, 3 thicket), species. */
export const SOLID_STRIDE = 9;
export const SOLID_KINDS = ['trunk', 'rock', 'log', 'thicket'] as const;

export interface VegTileData {
  /** Per group: species index, first instance, count. */
  groups: Int32Array;
  /** 16 floats per instance (see file comment). */
  mats: Float32Array;
  /** 3 floats per instance (linear RGB tint). */
  cols: Float32Array;
  /** SOLID_STRIDE floats per solid. */
  solids: Float32Array;
}

const srgbToLinear = (c: number): number => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
function linearHex(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex);
  return [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)];
}
const STONE_BASE = linearHex(STONE_BASE_HEX);

/** Write a column-major TRS matrix: translate(x,y,z) * tilt(toward (tx, 1, tz)) * rotY(a) * scale(s, s*sy, s). */
export function writeMatrix(m: Float32Array | number[], o: number, x: number, y: number, z: number, a: number, s: number, sy: number, tx: number, tz: number): void {
  const c = Math.cos(a), sn = Math.sin(a);
  // columns of rotY * scale
  let c0x = c * s, c0y = 0, c0z = -sn * s;
  let c1x = 0, c1y = s * sy, c1z = 0;
  let c2x = sn * s, c2y = 0, c2z = c * s;
  const l = Math.sqrt(tx * tx + 1 + tz * tz);
  const nx = tx / l, ny = 1 / l, nz = tz / l;
  const sinT = Math.sqrt(nx * nx + nz * nz);
  if (sinT > 1e-5) {
    // Rodrigues: rotate +Y onto n, axis k = (nz, 0, -nx) / sinT
    const kx = nz / sinT, kz = -nx / sinT, cosT = ny, v = 1 - cosT;
    const r00 = cosT + kx * kx * v, r01 = -kz * sinT, r02 = kx * kz * v;
    const r10 = kz * sinT, r11 = cosT, r12 = -kx * sinT;
    const r20 = kz * kx * v, r21 = kx * sinT, r22 = cosT + kz * kz * v;
    const rot = (X: number, Y: number, Z: number): [number, number, number] => [r00 * X + r01 * Y + r02 * Z, r10 * X + r11 * Y + r12 * Z, r20 * X + r21 * Y + r22 * Z];
    [c0x, c0y, c0z] = rot(c0x, c0y, c0z);
    [c1x, c1y, c1z] = rot(c1x, c1y, c1z);
    [c2x, c2y, c2z] = rot(c2x, c2y, c2z);
  }
  m[o] = c0x; m[o + 1] = c0y; m[o + 2] = c0z; m[o + 3] = 0;
  m[o + 4] = c1x; m[o + 5] = c1y; m[o + 6] = c1z; m[o + 7] = 0;
  m[o + 8] = c2x; m[o + 9] = c2y; m[o + 10] = c2z; m[o + 11] = 0;
  m[o + 12] = x; m[o + 13] = y; m[o + 14] = z; m[o + 15] = 1;
}

/** Terrain attributes on a regular grid covering the tile plus a margin. */
class NodeGrid {
  readonly n: number; // nodes per side
  readonly H: Float32Array; readonly S: Float32Array; readonly C: Float32Array; readonly GX: Float32Array; readonly GZ: Float32Array;
  readonly W: Float32Array; readonly WD: Float32Array; readonly RD: Float32Array; readonly PAD: Float32Array; readonly CL: Float32Array;
  readonly SNOW: Float32Array; readonly WET: Uint8Array;
  readonly weights: Float32Array; // n*n*nReg
  readonly sub: Int16Array; readonly subW: Float32Array;
  readonly regionsPresent: Set<number> = new Set();
  readonly subsPresent: Set<number> = new Set();
  constructor(readonly ctx: VegContext, readonly x0: number, readonly z0: number, size: number, readonly g: number, readonly margin: number) {
    const t = ctx.terrain;
    const inner = Math.round(size / g) + 1;
    const n = (this.n = inner + margin * 2);
    const N = n * n, nReg = t.regions.length;
    this.H = new Float32Array(N); this.S = new Float32Array(N); this.C = new Float32Array(N); this.GX = new Float32Array(N); this.GZ = new Float32Array(N);
    this.W = new Float32Array(N); this.WD = new Float32Array(N); this.RD = new Float32Array(N); this.PAD = new Float32Array(N); this.CL = new Float32Array(N);
    this.SNOW = new Float32Array(N); this.WET = new Uint8Array(N);
    this.weights = new Float32Array(N * nReg);
    this.sub = new Int16Array(N); this.subW = new Float32Array(N);
    const smp = new TerrainSample(nReg);
    const so = { w: 0 };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const k = j * n + i;
      const x = x0 + (i - margin) * g, z = z0 + (j - margin) * g;
      t.sample(x, z, smp);
      this.H[k] = smp.height;
      const inside = i >= margin && i < n - margin && j >= margin && j < n - margin;
      if (!inside) continue;
      for (let r = 0; r < nReg; r++) { this.weights[k * nReg + r] = smp.weights[r]; if (smp.weights[r] > 0.02) this.regionsPresent.add(r); }
      this.W[k] = ctx.waterLevel(x, z, smp.riverWater);
      this.WET[k] = smp.river > 0.05 || smp.lake > 0.3 ? 1 : 0;
      this.WD[k] = ctx.waterDistance(x, z);
      this.RD[k] = Math.min(ctx.roadDistance(x, z), smp.road > 0.05 || smp.rail > 0.05 ? -1 : 99);
      this.PAD[k] = ctx.padMask(x, z);
      this.CL[k] = ctx.clearing(x, z);
      const si = ctx.subRegion(x, z, so);
      this.sub[k] = si; this.subW[k] = so.w;
      if (si >= 0 && so.w > 0.02) this.subsPresent.add(si);
      let snow = 1e9;
      for (let r = 0; r < nReg; r++) { const sl = ctx.plan.snow[r]; if (sl !== null && smp.weights[r] > 0.3) snow = Math.min(snow, sl); }
      this.SNOW[k] = snow;
    }
    // slope + gradient (central differences) and curvature over +-margin nodes
    for (let j = margin; j < n - margin; j++) for (let i = margin; i < n - margin; i++) {
      const k = j * n + i;
      const gx = (this.H[k + 1] - this.H[k - 1]) / (2 * g), gz = (this.H[k + n] - this.H[k - n]) / (2 * g);
      this.GX[k] = gx; this.GZ[k] = gz;
      this.S[k] = Math.sqrt(gx * gx + gz * gz);
      const m = margin;
      this.C[k] = (this.H[k - m] + this.H[k + m] + this.H[k - m * n] + this.H[k + m * n]) * 0.25 - this.H[k];
    }
  }
  /** Bilinear interpolation of a node array at world (x,z) (clamped to the inner grid). */
  lerp(a: Float32Array, x: number, z: number): number {
    const n = this.n, m = this.margin;
    const fx = clamp((x - this.x0) / this.g + m, m, n - m - 1.001), fz = clamp((z - this.z0) / this.g + m, m, n - m - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), tx = fx - i, tz = fz - j;
    const k = j * n + i;
    const a0 = a[k] + (a[k + 1] - a[k]) * tx, a1 = a[k + n] + (a[k + n + 1] - a[k + n]) * tx;
    return a0 + (a1 - a0) * tz;
  }
  nearest(x: number, z: number): number {
    const n = this.n, m = this.margin;
    const i = clamp(Math.round((x - this.x0) / this.g) + m, m, n - m - 1), j = clamp(Math.round((z - this.z0) / this.g) + m, m, n - m - 1);
    return j * n + i;
  }
}

/** Blend a per-species value over regions and the sub-region at node k. */
function nodeRecipeDensity(ctx: VegContext, grid: NodeGrid, k: number, s: number): number {
  const nReg = ctx.terrain.regions.length;
  let d = 0;
  for (let r = 0; r < nReg; r++) { const w = grid.weights[k * nReg + r]; if (w > 0) d += w * ctx.plan.regions[r].dens[s]; }
  const si = grid.sub[k];
  if (si >= 0) { const w = grid.subW[k]; d = d * (1 - w) + w * ctx.subRecipe(si).dens[s]; }
  return d;
}

/** Recipe that dominates at (x,z) (sub-region if strong enough). */
export function dominantRecipe(ctx: VegContext, x: number, z: number, weights?: Float64Array): Recipe {
  const so = { w: 0 };
  const si = ctx.subRegion(x, z, so);
  if (si >= 0 && so.w > 0.5) return ctx.subRecipe(si);
  const w = weights ?? new Float64Array(ctx.terrain.regions.length);
  const r = ctx.terrain.regionWeights(x, z, w);
  return ctx.plan.regions[r];
}

class Out {
  mats: number[] = []; cols: number[] = []; hashes: number[] = []; species: number[] = [];
  solids: number[] = [];
  n = 0;
  push(sp: number, hash: number): number { this.species.push(sp); this.hashes.push(hash); this.n++; return this.n - 1; }
  finish(): VegTileData {
    const n = this.n;
    const order = Array.from({ length: n }, (_, i) => i).sort((a, b) => this.species[a] - this.species[b] || this.hashes[a] - this.hashes[b]);
    const mats = new Float32Array(n * 16), cols = new Float32Array(n * 3);
    const groups: number[] = [];
    for (let o = 0; o < n; o++) {
      const i = order[o];
      for (let e = 0; e < 16; e++) mats[o * 16 + e] = this.mats[i * 16 + e];
      cols[o * 3] = this.cols[i * 3]; cols[o * 3 + 1] = this.cols[i * 3 + 1]; cols[o * 3 + 2] = this.cols[i * 3 + 2];
      const sp = this.species[i];
      if (!groups.length || groups[groups.length - 3] !== sp) groups.push(sp, o, 0);
      groups[groups.length - 1]++;
    }
    return { groups: new Int32Array(groups), mats, cols, solids: new Float32Array(this.solids) };
  }
}

/** Occupancy of trunks and big rocks inside a tile so large things do not grow through each other. */
class Occupancy {
  private cells = new Map<number, number[]>();
  private key(x: number, z: number): number { return (Math.floor(x / 8) + 65536) * 131072 + Math.floor(z / 8) + 65536; }
  free(x: number, z: number, r: number): boolean {
    const cx = Math.floor(x / 8), cz = Math.floor(z / 8), reach = Math.ceil((r + 10) / 8);
    for (let dz = -reach; dz <= reach; dz++) for (let dx = -reach; dx <= reach; dx++) {
      const a = this.cells.get((cx + dx + 65536) * 131072 + cz + dz + 65536);
      if (!a) continue;
      for (let i = 0; i < a.length; i += 3) {
        const ex = a[i] - x, ez = a[i + 1] - z, rr = (a[i + 2] + r);
        if (ex * ex + ez * ez < rr * rr) return false;
      }
    }
    return true;
  }
  add(x: number, z: number, r: number): void {
    const k = this.key(x, z);
    let a = this.cells.get(k);
    if (!a) this.cells.set(k, (a = []));
    a.push(x, z, r);
  }
}

interface PlaceOpts { variant?: number; rot?: number; scale?: number; y?: number; noTilt?: boolean; stretch?: number }

/** Shared instance writer: transform, tint, solid. */
function emit(_ctx: VegContext, out: Out, sp: SpeciesDef, si: number, x: number, z: number, h: number, gx: number, gz: number, hashSeed: number, stone: string, opts: PlaceOpts = {}): void {
  const hs = (k: number) => hash2f(Math.floor(x * 16), Math.floor(z * 16), hashSeed + k);
  const scale = opts.scale ?? sp.scale[0] + (sp.scale[1] - sp.scale[0]) * hs(1);
  const stretch = opts.stretch ?? (sp.stretch ? sp.stretch[0] + (sp.stretch[1] - sp.stretch[0]) * hs(2) : 1);
  const rot = opts.rot ?? hs(3) * Math.PI * 2;
  const variant = opts.variant ?? Math.min(sp.variants - 1, Math.floor(hs(4) * sp.variants));
  let tx = 0, tz = 0;
  if (!opts.noTilt) {
    const lean = sp.lean ?? 0;
    if (lean > 0) { const a = hs(5) * Math.PI * 2, l = lean * hs(6); tx += Math.cos(a) * l; tz += Math.sin(a) * l; }
    const f = sp.follow ?? 0;
    if (f > 0) { tx -= gx * f; tz -= gz * f; }
  }
  const y = opts.y ?? h - (sp.sink ?? 0) * scale;
  const hash = hs(7);
  const i = out.push(si, hash);
  const o = i * 16;
  writeMatrix(out.mats, o, x, y, z, rot, scale, stretch, tx, tz);
  out.mats[o + 3] = hash;
  out.mats[o + 7] = variant;
  // tint: +-value, a little hue shift (art.md: +-8% value, +-6 deg hue)
  const tv = sp.tint ?? 0.08;
  const v = 1 + (hs(8) - 0.5) * 2 * tv, hue = (hs(9) - 0.5) * 0.09;
  let r = v * (1 + hue), g = v, b = v * (1 - hue);
  if (sp.stone) {
    const c = linearHex(stone);
    r *= c[0] / STONE_BASE[0]; g *= c[1] / STONE_BASE[1]; b *= c[2] / STONE_BASE[2];
  }
  out.cols.push(r, g, b);
  const sd = sp.solid;
  if (sd && scale >= (sd.minScale ?? 0)) {
    const kind = sd.kind === 'trunk' ? 0 : sd.kind === 'rock' ? 1 : sd.kind === 'log' ? 2 : 3;
    out.solids.push(x, y, z, sd.w * scale, sd.d * scale, sd.h * scale * stretch, rot, kind, si);
  }
}

/**
 * Generate one vegetation tile of the given layer. Positions are absolute world metres.
 */
export function generateVegTile(ctx: VegContext, layer: VegLayer, x0: number, z0: number): VegTileData {
  const L = VEG_LAYERS.find((l) => l.name === layer)!;
  const size = L.tileSize;
  ctx.focus([x0 - L.grid * L.margin, z0 - L.grid * L.margin, x0 + size + L.grid * L.margin, z0 + size + L.grid * L.margin]);
  const grid = new NodeGrid(ctx, x0, z0, size, L.grid, L.margin);
  const out = new Out();
  const occ = new Occupancy();
  const seed = ctx.seed;
  const terrain = ctx.terrain;
  const sea = terrain.seaLevel;

  // which species could appear here at all
  let hasFields = false;
  for (const r of grid.regionsPresent) if (ctx.plan.regions[r].fields) hasFields = true;
  const candidates: number[] = [];
  for (let s = 0; s < SPECIES.length; s++) {
    if (SPECIES_LAYER[s] !== layer) continue;
    let any = false;
    for (const r of grid.regionsPresent) if (ctx.plan.regions[r].dens[s] > 0) any = true;
    for (const si of grid.subsPresent) if (ctx.subRecipe(si).dens[s] > 0) any = true;
    if (any || (hasFields && (SPECIES[s].id === 'hedgerow' || SPECIES[s].id === 'corn' || SPECIES[s].id === 'orchard_tree'))) candidates.push(s);
  }
  // biggest first so they claim space
  candidates.sort((a, b) => SPECIES[b].radius - SPECIES[a].radius);

  const stoneAt = (x: number, z: number): string => dominantRecipe(ctx, x, z).stone;

  // hilltop hero trees (giant layer)
  if (layer === 'giant') placeHeroes(ctx, grid, out, occ, x0, z0, size);

  const nodeDens = new Float32Array(grid.n * grid.n);
  for (const s of candidates) {
    const sp = SPECIES[s];
    const h = sp.habitat;
    if (sp.id === 'hedgerow') { placeHedges(ctx, grid, out, s, x0, z0, size); continue; }
    if (sp.id === 'corn') { placeCorn(ctx, grid, out, s, x0, z0, size); continue; }
    // per-node recipe density
    let maxD = 0;
    for (let j = grid.margin; j < grid.n - grid.margin; j++) for (let i = grid.margin; i < grid.n - grid.margin; i++) {
      const k = j * grid.n + i;
      const d = nodeRecipeDensity(ctx, grid, k, s);
      nodeDens[k] = d;
      if (d > maxD) maxD = d;
    }
    if (sp.id === 'orchard_tree') { placeOrchard(ctx, grid, out, occ, s, x0, z0, size, nodeDens, maxD); continue; }
    if (maxD <= 0) continue;
    const cell = ctx.plan.cell[s];
    const area = (cell * cell) / 10000;
    const kseed = seed * 31 + hashString(sp.id);
    const big = sp.kind === 'tree' || (sp.solid && sp.radius >= 1.2);
    const patchScale = h.patch ?? 0, cover = h.cover ?? 0.5;
    const boostMax = (h.wet ? 1 + h.wet : 1) * (h.hollow ? Math.exp(Math.abs(h.hollow) * 1.2) : 1) * (h.clear === -1 ? 2.2 : 1) / (patchScale ? cover : 1);
    const cx0 = Math.ceil(x0 / cell), cx1 = Math.ceil((x0 + size) / cell);
    const cz0 = Math.ceil(z0 / cell), cz1 = Math.ceil((z0 + size) / cell);
    for (let cz = cz0; cz < cz1; cz++) for (let cx = cx0; cx < cx1; cx++) {
      const x = (cx + hash2f(cx, cz, kseed) * 0.9) * cell, z = (cz + hash2f(cx, cz, kseed + 1) * 0.9) * cell;
      const D = grid.lerp(nodeDens, x, z);
      if (D <= 0) continue;
      const roll = hash2f(cx, cz, kseed + 2);
      const pBase = D * area;
      if (roll >= pBase * boostMax) continue;
      // ---- habitat
      let f = 1;
      if (patchScale) { f *= ctx.patch(x, z, patchScale, cover, kseed) / cover; if (f <= 0) continue; }
      const k = grid.nearest(x, z);
      const hgt = grid.lerp(grid.H, x, z);
      const slope = grid.lerp(grid.S, x, z);
      const sl = h.slope ?? [0, 0.8];
      if (sl[0] > 0) f *= smoothstep(sl[0] * 0.8, sl[0], slope);
      f *= 1 - smoothstep(sl[1], sl[1] * 1.15 + 0.03, slope);
      if (h.alt) f *= smoothstep(h.alt[0] - 15, h.alt[0], hgt) * (1 - smoothstep(h.alt[1], h.alt[1] + 15, hgt));
      if (h.snow && grid.SNOW[k] < 1e8) {
        const rel = hgt - grid.SNOW[k] + (hash2f(cx, cz, kseed + 9) - 0.5) * 40;
        f *= smoothstep(h.snow[0] - 25, h.snow[0] + 25, rel) * (1 - smoothstep(h.snow[1] - 25, h.snow[1] + 25, rel));
      }
      if (f <= 0) continue;
      const wd = grid.lerp(grid.WD, x, z);
      if (h.near) f *= smoothstep(h.near, h.near * 0.5, wd);
      if (h.wet) f *= 1 + h.wet * smoothstep(h.near || 120, 0, wd);
      if (h.hollow) f *= Math.exp(h.hollow * clamp(grid.lerp(grid.C, x, z) / (L.grid * L.margin * 0.12), -1.2, 1.2));
      if (h.clear) {
        const cl = grid.lerp(grid.CL, x, z) * recipeClearings(ctx, grid, k);
        f *= h.clear > 0 ? 1 - cl * 0.95 : 0.5 + 1.7 * cl;
      }
      if (roll >= pBase * f) continue;
      // ---- exclusions
      const level = grid.lerp(grid.W, x, z);
      const mode = h.water ?? 'dry';
      const depth = level - hgt;
      if (mode === 'dry' && (depth > -0.25 || grid.WET[k])) continue;
      if (mode === 'shore' && (depth < -0.8 || depth > 0.5)) continue;
      if (mode === 'surface' && (depth < 0.25 || depth > 1.8)) continue;
      if (mode === 'wet' && depth > 1.0) continue;
      if (mode !== 'surface' && hgt < sea - 0.6) continue;
      const rd = grid.lerp(grid.RD, x, z);
      const clearance = (h.road ?? 2) + (sp.kind === 'tree' ? sp.radius * 0.45 : sp.radius * 0.6);
      if (rd < clearance) continue;
      if (grid.PAD[k] > hash2f(cx, cz, kseed + 7) * 0.8) continue;
      // ---- spacing among big things
      const sc = sp.scale[0] + (sp.scale[1] - sp.scale[0]) * hash2f(Math.floor(x * 16), Math.floor(z * 16), kseed + 101);
      const rOcc = (sp.solid ? Math.max(sp.solid.w, sp.solid.d) * 0.5 : sp.radius * 0.3) * sc + (sp.kind === 'tree' ? sp.radius * 0.25 * sc : 0);
      if (big) { if (!occ.free(x, z, rOcc)) continue; occ.add(x, z, rOcc); }
      // ---- emit
      const y = mode === 'surface' ? level + 0.03 : terrain.height(x, z);
      emit(ctx, out, sp, s, x, z, y, grid.lerp(grid.GX, x, z), grid.lerp(grid.GZ, x, z), kseed + 100, sp.stone ? stoneAt(x, z) : '', { scale: sc, ...(mode === 'surface' ? { y, noTilt: true } : {}) });
    }
  }
  ctx.focus(null);
  return out.finish();
}

function recipeClearings(ctx: VegContext, grid: NodeGrid, k: number): number {
  const nReg = ctx.terrain.regions.length;
  let c = 0;
  for (let r = 0; r < nReg; r++) { const w = grid.weights[k * nReg + r]; if (w > 0) c += w * ctx.plan.regions[r].clearings; }
  const si = grid.sub[k];
  if (si >= 0) c = c * (1 - grid.subW[k]) + grid.subW[k] * ctx.subRecipe(si).clearings;
  return c;
}

/** Lone landmark trees on hilltops and knolls. */
function placeHeroes(ctx: VegContext, grid: NodeGrid, out: Out, occ: Occupancy, x0: number, z0: number, size: number): void {
  const s = SPECIES_INDEX.hero_oak, sp = SPECIES[s];
  const cell = 330, seed = ctx.seed * 13 + 777;
  const t = ctx.terrain;
  const w = new Float64Array(t.regions.length);
  for (let cz = Math.ceil(z0 / cell); cz < Math.ceil((z0 + size) / cell); cz++) for (let cx = Math.ceil(x0 / cell); cx < Math.ceil((x0 + size) / cell); cx++) {
    const x = (cx + 0.15 + hash2f(cx, cz, seed) * 0.7) * cell, z = (cz + 0.15 + hash2f(cx, cz, seed + 1) * 0.7) * cell;
    const rec = dominantRecipe(ctx, x, z, w);
    if (hash2f(cx, cz, seed + 2) >= rec.hero * (cell * cell) / 1e6) continue;
    // climb to the local top within 60 m
    let bx = x, bz = z, bh = t.height(x, z);
    for (let it = 0; it < 3; it++) {
      let moved = false;
      for (const [dx, dz] of [[20, 0], [-20, 0], [0, 20], [0, -20], [14, 14], [-14, 14], [14, -14], [-14, -14]]) {
        const hh = t.height(bx + dx, bz + dz);
        if (hh > bh + 0.2) { bh = hh; bx += dx; bz += dz; moved = true; }
      }
      if (!moved) break;
    }
    const ring = (t.height(bx + 40, bz) + t.height(bx - 40, bz) + t.height(bx, bz + 40) + t.height(bx, bz - 40)) / 4;
    if (bh - ring < 0.8) continue; // not a hilltop
    const gx = (t.height(bx + 3, bz) - t.height(bx - 3, bz)) / 6, gz = (t.height(bx, bz + 3) - t.height(bx, bz - 3)) / 6;
    if (Math.hypot(gx, gz) > 0.3) continue;
    if (ctx.roadDistance(bx, bz) < 14 || ctx.padMask(bx, bz) > 0.05 || ctx.waterDistance(bx, bz) < 6) continue;
    if (bh < t.seaLevel + 1) continue;
    occ.add(bx, bz, 9);
    emit(ctx, out, sp, s, bx, bz, bh, gx, gz, seed + 50, '', { noTilt: true });
  }
  void grid;
}

/** Orchard trees on a rotated 6 m grid: in Orchard Bench and in orchard fields. */
function placeOrchard(ctx: VegContext, grid: NodeGrid, out: Out, occ: Occupancy, s: number, x0: number, z0: number, size: number, nodeDens: Float32Array, maxD: number): void {
  const sp = SPECIES[s];
  const sp6 = sp.habitat.rows ?? 6, ang = 0.28;
  const c = Math.cos(ang), sn = Math.sin(ang);
  const seed = ctx.seed * 17 + 991;
  const fo = { u: 0, v: 0, fu: 0, fv: 0 };
  const w = new Float64Array(ctx.terrain.regions.length);
  // rotated bbox of the tile
  const us: number[] = [], vs: number[] = [];
  for (const [x, z] of [[x0, z0], [x0 + size, z0], [x0, z0 + size], [x0 + size, z0 + size]]) { us.push(x * c + z * sn); vs.push(-x * sn + z * c); }
  for (let iv = Math.floor(Math.min(...vs) / sp6); iv <= Math.ceil(Math.max(...vs) / sp6); iv++) {
    for (let iu = Math.floor(Math.min(...us) / sp6); iu <= Math.ceil(Math.max(...us) / sp6); iu++) {
      const u = (iu + 0.5) * sp6 + (hash2f(iu, iv, seed) - 0.5) * 0.5, v = (iv + 0.5) * sp6 + (hash2f(iu, iv, seed + 1) - 0.5) * 0.5;
      const x = u * c - v * sn, z = u * sn + v * c;
      if (x < x0 || x >= x0 + size || z < z0 || z >= z0 + size) continue;
      let D = maxD > 0 ? grid.lerp(nodeDens, x, z) : 0;
      const rec = dominantRecipe(ctx, x, z, w);
      if (rec.fields) {
        const crop = ctx.field(rec.fields, x, z, fo);
        if (crop === Crop.Orchard && fo.u > 5 && fo.u < rec.fields.w - 5 && fo.v > 5 && fo.v < rec.fields.l - 5) D = Math.max(D, 260);
      }
      if (D <= 0 || hash2f(iu, iv, seed + 2) >= D * sp6 * sp6 / 10000) continue;
      const k = grid.nearest(x, z);
      if (grid.S[k] > 0.35 || grid.RD[k] < 3 || grid.PAD[k] > 0.3 || grid.WET[k] || grid.H[k] < grid.W[k] + 0.3) continue;
      occ.add(x, z, 1.5);
      emit(ctx, out, sp, s, x, z, ctx.terrain.height(x, z), 0, 0, seed + 3, '', { rot: ang + Math.floor(hash2f(iu, iv, seed + 4) * 4) * Math.PI / 2 });
    }
  }
}

/** Visit every farm field cell that overlaps the tile. */
function forFields(ctx: VegContext, x0: number, z0: number, size: number, fn: (f: NonNullable<Recipe['fields']>, iu: number, iv: number) => void): void {
  // fields only exist in recipes that have them; find one present
  const seen = new Set<Recipe['fields']>();
  for (const r of ctx.plan.regions) if (r.fields) seen.add(r.fields);
  for (const f of seen) {
    if (!f) continue;
    const c = Math.cos(f.angle), s = Math.sin(f.angle);
    const us: number[] = [], vs: number[] = [];
    for (const [x, z] of [[x0, z0], [x0 + size, z0], [x0, z0 + size], [x0 + size, z0 + size]]) { us.push(x * c + z * s); vs.push(-x * s + z * c); }
    for (let iv = Math.floor(Math.min(...vs) / f.l) - 1; iv <= Math.floor(Math.max(...vs) / f.l); iv++)
      for (let iu = Math.floor(Math.min(...us) / f.w) - 1; iu <= Math.floor(Math.max(...us) / f.w); iu++) fn(f, iu, iv);
  }
}

/** Hedgerow segments along farm field edges (Buttermilk Valley). */
function placeHedges(ctx: VegContext, grid: NodeGrid, out: Out, s: number, x0: number, z0: number, size: number): void {
  const sp = SPECIES[s];
  const seg = 6.0, seed = ctx.seed * 19 + 313;
  const w = new Float64Array(ctx.terrain.regions.length);
  forFields(ctx, x0, z0, size, (f, iu, iv) => {
    const c = Math.cos(f.angle), sn = Math.sin(f.angle);
    for (const edge of [0, 1]) {
      // edge 0 runs along v at u = iu*w; edge 1 runs along u at v = iv*l
      if (hash2f(iu * 2 + edge, iv, seed) >= f.hedge) continue;
      const len = edge === 0 ? f.l : f.w;
      const nSeg = Math.floor(len / seg);
      for (let q = 0; q < nSeg; q++) {
        if (hash2f(iu * 977 + q, iv * 2 + edge, seed + 1) < 0.06) continue; // gates and gaps
        const t = (q + 0.5) * seg;
        const u = edge === 0 ? iu * f.w : iu * f.w + t, v = edge === 0 ? iv * f.l + t : iv * f.l;
        const x = u * c - v * sn, z = u * sn + v * c;
        if (x < x0 || x >= x0 + size || z < z0 || z >= z0 + size) continue;
        const rec = dominantRecipe(ctx, x, z, w);
        if (rec.fields !== f || rec.dens[s] <= 0) continue;
        const k = grid.nearest(x, z);
        if (grid.S[k] > 0.45 || grid.RD[k] < 2.5 || grid.PAD[k] > 0.2 || grid.WET[k] || grid.H[k] < grid.W[k] + 0.3) continue;
        const rot = edge === 0 ? -(f.angle + Math.PI / 2) : -f.angle;
        emit(ctx, out, sp, s, x, z, ctx.terrain.height(x, z) - 0.1, 0, 0, seed + 5, '', { rot, scale: 1, noTilt: true });
      }
    }
  });
}

/** Corn rows in corn fields. */
function placeCorn(ctx: VegContext, grid: NodeGrid, out: Out, s: number, x0: number, z0: number, size: number): void {
  const sp = SPECIES[s];
  const row = 1.7, seg = 3.2, seed = ctx.seed * 23 + 17;
  const fo = { u: 0, v: 0, fu: 0, fv: 0 };
  const w = new Float64Array(ctx.terrain.regions.length);
  forFields(ctx, x0, z0, size, (f, iu, iv) => {
    const c = Math.cos(f.angle), sn = Math.sin(f.angle);
    const cu = iu * f.w + f.w / 2, cv = iv * f.l + f.l / 2;
    const cx = cu * c - cv * sn, cz = cu * sn + cv * c;
    const rec = dominantRecipe(ctx, cx, cz, w);
    if (rec.fields !== f || ctx.field(f, cx, cz, fo) !== Crop.Corn) return;
    for (let rv = 2.5; rv < f.l - 2.5; rv += row) {
      for (let su = 3; su < f.w - 3; su += seg) {
        const u = iu * f.w + su + seg / 2, v = iv * f.l + rv;
        const x = u * c - v * sn, z = u * sn + v * c;
        if (x < x0 || x >= x0 + size || z < z0 || z >= z0 + size) continue;
        const k = grid.nearest(x, z);
        if (grid.S[k] > 0.35 || grid.RD[k] < 1.5 || grid.PAD[k] > 0.2 || grid.WET[k] || grid.H[k] < grid.W[k] + 0.3) continue;
        emit(ctx, out, sp, s, x, z, ctx.terrain.height(x, z), 0, 0, seed, '', { rot: -f.angle + (hash2f(Math.floor(u), Math.floor(v), seed) < 0.5 ? 0 : Math.PI), noTilt: true });
      }
    }
  });
}

// ---------------------------------------------------------------------------------------- grass

/** Grass tile edge (m) and node spacing (m, the terrain's finest grid). */
export const GRASS_TILE = 32;
const GRASS_NODE = 2;

export const enum GrassKind { Blades = 0, Flowers = 1, Wheat = 2 }
export const GRASS_KINDS = 3;

export interface GrassTileData {
  /** Per group: kind, first, count (sorted by kind, then hash). */
  groups: Int32Array;
  /** 16 floats per clump (m[3] = hash). */
  mats: Float32Array;
  /** Base (ground) colour, linear RGB. */
  cols: Float32Array;
  /** Tip colour, linear RGB. */
  tips: Float32Array;
}

/** Maximum clumps per m2 anywhere (sets the grid). */
const GRASS_MAX_DENSITY = 3.2;

/**
 * Dense grass clumps for one 32 m tile. Each clump's base colour is the terrain colour beneath it so
 * the field melts into the ground as it thins with distance; the tip colour comes from the region's
 * grass palette. Wheat fields become golden wheat; pasture is lush and short; fallow is bare.
 */
export function generateGrassTile(ctx: VegContext, x0: number, z0: number, density = 1): GrassTileData {
  const t = ctx.terrain;
  const nReg = t.regions.length;
  const n = GRASS_TILE / GRASS_NODE + 1;
  const H = new Float32Array(n * n), COL = new Float32Array(n * n * 3), OK = new Float32Array(n * n);
  const smp = new TerrainSample(nReg);
  ctx.focus([x0 - 40, z0 - 40, x0 + GRASS_TILE + 40, z0 + GRASS_TILE + 40]);
  const samples: TerrainSample[] = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const s2 = new TerrainSample(nReg);
    t.sample(x0 + i * GRASS_NODE, z0 + j * GRASS_NODE, s2);
    samples.push(s2);
    H[j * n + i] = s2.height;
  }
  const col = [0, 0, 0];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = x0 + i * GRASS_NODE, z = z0 + j * GRASS_NODE, k = j * n + i;
    const sm = samples[k];
    smp.height = sm.height; smp.road = sm.road; smp.rail = sm.rail; smp.river = sm.river; smp.lake = sm.lake; smp.riverWater = sm.riverWater; smp.weights.set(sm.weights); smp.region = sm.region;
    const il = Math.max(0, i - 1), ir = Math.min(n - 1, i + 1), jd = Math.max(0, j - 1), ju = Math.min(n - 1, j + 1);
    const gx = (H[j * n + ir] - H[j * n + il]) / ((ir - il) * GRASS_NODE), gz = (H[ju * n + i] - H[jd * n + i]) / ((ju - jd) * GRASS_NODE);
    const ny = 1 / Math.sqrt(gx * gx + gz * gz + 1);
    t.color(x, z, smp, 1 - ny, col, 0);
    COL[k * 3] = srgbToLinear(col[0]); COL[k * 3 + 1] = srgbToLinear(col[1]); COL[k * 3 + 2] = srgbToLinear(col[2]);
    let ok = 1;
    if (smp.road > 0.02 || smp.rail > 0.02 || smp.river > 0.02 || smp.lake > 0.05) ok = 0;
    const level = ctx.waterLevel(x, z, smp.riverWater);
    if (smp.height < level + 0.12) ok = 0;
    if (1 - ny > 0.35) ok = 0; // cliffs
    // snow
    for (let r = 0; r < nReg; r++) { const sl = ctx.plan.snow[r]; if (sl !== null && smp.weights[r] > 0.4 && smp.height > sl + 20) ok = 0; }
    ok *= 1 - ctx.padMask(x, z) * 0.85;
    OK[k] = ok;
  }
  const bil = (a: Float32Array, fx: number, fz: number, stride = 1, c = 0): number => {
    const i = Math.min(Math.floor(fx), n - 2), j = Math.min(Math.floor(fz), n - 2), tx = fx - i, tz = fz - j, k = (j * n + i) * stride + c;
    const a0 = a[k] + (a[k + stride] - a[k]) * tx, a1 = a[k + n * stride] + (a[k + n * stride + stride] - a[k + n * stride]) * tx;
    return a0 + (a1 - a0) * tz;
  };

  const cell = 1 / Math.sqrt(GRASS_MAX_DENSITY);
  const seed = ctx.seed * 41 + 5;
  const mats: number[] = [], cols: number[] = [], tips: number[] = [], kinds: number[] = [], hashes: number[] = [];
  const weights = new Float64Array(nReg);
  const fo = { u: 0, v: 0, fu: 0, fv: 0 };
  const cx0 = Math.ceil(x0 / cell), cx1 = Math.ceil((x0 + GRASS_TILE) / cell);
  const cz0 = Math.ceil(z0 / cell), cz1 = Math.ceil((z0 + GRASS_TILE) / cell);
  const tipCache = new Map<string, [number, number, number]>();
  const lin = (hex: string) => { let v = tipCache.get(hex); if (!v) tipCache.set(hex, (v = linearHex(hex))); return v; };
  let lastKey = -1, rec: Recipe | null = null;
  for (let cz = cz0; cz < cz1; cz++) for (let cx = cx0; cx < cx1; cx++) {
    const x = (cx + hash2f(cx, cz, seed)) * cell, z = (cz + hash2f(cx, cz, seed + 1)) * cell;
    if (x >= x0 + GRASS_TILE || z >= z0 + GRASS_TILE) continue;
    const fx = (x - x0) / GRASS_NODE, fz = (z - z0) / GRASS_NODE;
    const ok = bil(OK, fx, fz);
    const roll = hash2f(cx, cz, seed + 2);
    if (roll >= ok) continue;
    // recipe: dominant per 8 m block (cheap), dithered at region borders by the clump hash
    const bk = Math.floor(x / 8) * 100003 + Math.floor(z / 8);
    if (bk !== lastKey || !rec) { lastKey = bk; rec = dominantRecipe(ctx, x + (hash2f(cx, cz, seed + 3) - 0.5) * 60, z + (hash2f(cx, cz, seed + 4) - 0.5) * 60, weights); }
    const g = rec.grass;
    let dens = g.density * density;
    let kind = GrassKind.Blades;
    let hMin = g.height[0], hMax = g.height[1], tall = g.tall;
    let tip = g.tip, tipAlt = g.tipAlt, bare = g.bare, flowers = g.flowers;
    if (rec.fields) {
      const crop = ctx.field(rec.fields, x, z, fo);
      const edge = Math.min(fo.u, rec.fields.w - fo.u, fo.v, rec.fields.l - fo.v);
      if (edge > 2.5) {
        if (crop === Crop.Wheat) { kind = GrassKind.Wheat; dens = 3.0 * density; hMin = 0.8; hMax = 1.0; tall = 0; tip = '#e6ca62'; tipAlt = '#d8b850'; bare = 0; flowers = 0; }
        else if (crop === Crop.Corn || crop === Crop.Fallow) { dens = 0.15 * density; hMin = 0.15; hMax = 0.3; bare = 0.5; }
        else if (crop === Crop.Orchard) { hMin = 0.15; hMax = 0.35; tall = 0.1; }
        else { hMin = Math.min(hMin, 0.25); hMax = Math.min(hMax, 0.55); }
      }
    }
    if (roll >= ok * Math.min(1, dens / GRASS_MAX_DENSITY)) continue;
    // bare patches and tall swales
    const pn = ctx.noise.noise(x * 0.06 + 3.1, z * 0.06 - 1.7) * 0.6 + ctx.noise.noise(x * 0.21, z * 0.21 + 9.2) * 0.4;
    if (bare > 0 && pn < -1 + bare * 1.6 - 0.25) continue;
    const sw = ctx.noise.noise(x * 0.018 - 7.7, z * 0.018 + 2.2);
    const tallMask = smoothstep(0.45 - tall * 0.9, 0.6 - tall * 0.9, sw);
    const hh = hash2f(cx, cz, seed + 5);
    const height = (hMin + (hMax - hMin) * (0.35 * hh + 0.65 * tallMask)) * (0.85 + 0.3 * hash2f(cx, cz, seed + 6));
    if (kind === GrassKind.Blades && flowers > 0 && hash2f(cx, cz, seed + 7) < flowers * (1 + 2 * smoothstep(0.2, 0.7, ctx.noise.noise(x * 0.03 + 50, z * 0.03)))) kind = GrassKind.Flowers;
    const y = bil(H, fx, fz) - 0.04;
    const rot = hash2f(cx, cz, seed + 8) * Math.PI * 2;
    const w = 0.8 + 0.5 * hash2f(cx, cz, seed + 9);
    const o = mats.length;
    for (let e = 0; e < 16; e++) mats.push(0);
    writeMatrix(mats, o, x, y, z, rot, w, height / w, 0, 0);
    const hash = hash2f(cx, cz, seed + 10);
    mats[o + 3] = hash;
    hashes.push(hash);
    kinds.push(kind);
    cols.push(bil(COL, fx, fz, 3, 0), bil(COL, fx, fz, 3, 1), bil(COL, fx, fz, 3, 2));
    if (kind === GrassKind.Flowers) {
      const fc = lin(g.flowerColors[Math.floor(hash2f(Math.floor(x / 6), Math.floor(z / 6), seed + 11) * g.flowerColors.length) % g.flowerColors.length]);
      tips.push(fc[0], fc[1], fc[2]);
    } else {
      const a = lin(tip), b = lin(tipAlt);
      const mix = smoothstep(-0.3, 0.4, ctx.noise.noise(x * 0.012 + 20, z * 0.012 - 20)) * 0.8 + hash2f(cx, cz, seed + 12) * 0.2;
      const v = 0.92 + 0.16 * hash2f(cx, cz, seed + 13);
      tips.push((a[0] + (b[0] - a[0]) * mix) * v, (a[1] + (b[1] - a[1]) * mix) * v, (a[2] + (b[2] - a[2]) * mix) * v);
    }
  }
  const count = kinds.length;
  const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => kinds[a] - kinds[b] || hashes[a] - hashes[b]);
  const M = new Float32Array(count * 16), C = new Float32Array(count * 3), T = new Float32Array(count * 3);
  const groups: number[] = [];
  for (let q = 0; q < count; q++) {
    const i = order[q];
    for (let e = 0; e < 16; e++) M[q * 16 + e] = mats[i * 16 + e];
    for (let e = 0; e < 3; e++) { C[q * 3 + e] = cols[i * 3 + e]; T[q * 3 + e] = tips[i * 3 + e]; }
    if (!groups.length || groups[groups.length - 3] !== kinds[i]) groups.push(kinds[i], q, 0);
    groups[groups.length - 1]++;
  }
  ctx.focus(null);
  return { groups: new Int32Array(groups), mats: M, cols: C, tips: T };
}
