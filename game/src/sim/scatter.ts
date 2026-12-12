/**
 * Deterministic scatter (trees, rocks, cacti, shrubs, grass tufts) from biome tables.
 * Each kind lives on its own world-aligned jittered grid; whether a cell holds an instance is
 * decided by a stateless hash of (cell, kind, seed) against the region density. So any tile
 * size gives identical results: a tile only chooses which cells to visit.
 */
import { hash2f } from './rng';
import { smoothstep } from './math';
import { Terrain, TerrainSample } from './terrain';
import type { RegionScatter } from './worldDef';

export const enum ScatterKind { Conifer = 0, Broadleaf = 1, Rock = 2, Cactus = 3, Shrub = 4, Grass = 5 }
export const SCATTER_KIND_NAMES = ['conifer', 'broadleaf', 'rock', 'cactus', 'shrub', 'grass'] as const;
export const SCATTER_KIND_COUNT = 6;

export interface ScatterLayer {
  name: 'large' | 'small';
  /** Tile edge length in metres for streaming. */
  tileSize: number;
  /** Tiles whose centre is within this radius of the camera are generated. */
  radius: number;
  kinds: ScatterKind[];
}

export const SCATTER_LAYERS: ScatterLayer[] = [
  { name: 'large', tileSize: 256, radius: 1900, kinds: [ScatterKind.Conifer, ScatterKind.Broadleaf, ScatterKind.Rock, ScatterKind.Cactus] },
  { name: 'small', tileSize: 64, radius: 200, kinds: [ScatterKind.Shrub, ScatterKind.Grass] },
];

/** Grid cell size per kind (metres): max one instance per cell. */
const CELL: Record<ScatterKind, number> = { 0: 6, 1: 7, 2: 9, 3: 8, 4: 5, 5: 2.2 };
/** Max render distance per kind (metres); renderers cull beyond this. */
export const SCATTER_MAX_DIST: Record<ScatterKind, number> = { 0: 1800, 1: 1800, 2: 1400, 3: 1600, 4: 200, 5: 140 };

/** Floats per instance in the output: kind, x, y, z, rotY, scale. */
export const SCATTER_STRIDE = 6;

function densityPerHa(s: RegionScatter, kind: ScatterKind): number {
  switch (kind) {
    case ScatterKind.Conifer: return s.trees_per_ha * s.conifer_ratio;
    case ScatterKind.Broadleaf: return s.trees_per_ha * (1 - s.conifer_ratio);
    case ScatterKind.Rock: return s.rocks_per_ha;
    case ScatterKind.Cactus: return s.cacti_per_ha;
    case ScatterKind.Shrub: return s.shrubs_per_ha;
    default: return s.grass_per_ha;
  }
}

/**
 * Generate instances for one tile. Returns packed floats (SCATTER_STRIDE per instance),
 * positions in absolute world metres.
 */
export function generateScatterTile(terrain: Terrain, x0: number, z0: number, size: number, kinds: ScatterKind[]): Float32Array {
  const out: number[] = [];
  const sample = new TerrainSample(terrain.regions.length);
  const weights = new Float64Array(terrain.regions.length);
  const seed = terrain.def.seed;
  const sea = terrain.seaLevel;
  for (const kind of kinds) {
    const cell = CELL[kind];
    const cx0 = Math.ceil(x0 / cell), cx1 = Math.ceil((x0 + size) / cell);
    const cz0 = Math.ceil(z0 / cell), cz1 = Math.ceil((z0 + size) / cell);
    const kseed = seed * 31 + kind * 7919;
    const area = (cell * cell) / 10000;
    for (let cz = cz0; cz < cz1; cz++) {
      for (let cx = cx0; cx < cx1; cx++) {
        // instance position: jittered inside the cell; ownership by cell corner keeps tiles disjoint
        const jx = hash2f(cx, cz, kseed), jz = hash2f(cx, cz, kseed + 1);
        const x = (cx + jx * 0.9) * cell, z = (cz + jz * 0.9) * cell;
        // cheap density test first (region weights only)
        terrain.regionWeights(x, z, weights);
        let dens = 0;
        for (let r = 0; r < weights.length; r++) if (weights[r] > 0) dens += weights[r] * densityPerHa(terrain.regions[r].def.scatter, kind);
        // patchiness: clumps of trees and meadows
        const p = Math.min(1, dens * area);
        const roll = hash2f(cx, cz, kseed + 2);
        if (roll >= p) continue;
        terrain.sample(x, z, sample);
        const h = sample.height;
        if (h < sea + (kind === ScatterKind.Grass ? 0.3 : 0.8)) continue;
        if (sample.road > 0.05 || sample.rail > 0.05 || sample.river > 0.05 || sample.lake > 0.05) continue;
        // slope estimate
        const e = 1.5;
        const hx = terrain.height(x + e, z) - h, hz = terrain.height(x, z + e) - h;
        const slope = Math.hypot(hx, hz) / e;
        const isTree = kind === ScatterKind.Conifer || kind === ScatterKind.Broadleaf;
        if (isTree && slope > 0.75) continue;
        if (kind !== ScatterKind.Rock && slope > 1.0) continue;
        // tree line: thin out trees approaching the snow line of the dominant region
        const pal = terrain.regions[sample.region].def.palette;
        if (isTree && pal.snow_from_m !== undefined) {
          const keep = smoothstep(pal.snow_from_m - 20, pal.snow_from_m - 220, h);
          if (hash2f(cx, cz, kseed + 5) > keep) continue;
        }
        const rot = hash2f(cx, cz, kseed + 3) * Math.PI * 2;
        const sc = 0.7 + hash2f(cx, cz, kseed + 4) * 0.6;
        out.push(kind, x, h, z, rot, sc);
      }
    }
  }
  return new Float32Array(out);
}
