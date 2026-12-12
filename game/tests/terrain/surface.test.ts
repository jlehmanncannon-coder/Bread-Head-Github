import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { buildChunkMesh, creaseField } from '../../src/sim/chunkMesh';
import { Terrain } from '../../src/sim/terrain';
import { makePlaceholderWorld } from '../../src/sim/placeholderWorld';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { SurfacePainter, SURF, SURF_STRIDE } from '../../src/render/terrain/surfacePainter';
import { buildPatternData } from '../../src/render/terrain/patterns';
import { parseTerrainSettings } from '../../src/render/terrain/settings';

const WORLD = new URL('../../../data/world/world.json', import.meta.url);
const real = existsSync(WORLD)
  ? new Terrain(parseWorldDef(readFileSync(WORLD, 'utf8'), 'world.json', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null)))
  : new Terrain(makePlaceholderWorld());
const painter = new SurfacePainter(real);

describe('surface painter chunks', () => {
  it('is deterministic and fills a 12-byte record per vertex (skirts included)', () => {
    const a = buildChunkMesh(real, 7168, 6016, 128, 32, undefined, painter);
    const b = buildChunkMesh(real, 7168, 6016, 128, 32, undefined, new SurfacePainter(real));
    const n = a.positions.length / 3;
    expect(a.surf!.length).toBe(n * SURF_STRIDE);
    expect(Array.from(a.surf!)).toEqual(Array.from(b.surf!));
    expect(Array.from(a.colors)).toEqual(Array.from(b.colors));
  });

  it('shares identical colours and surface bytes on chunk edges (no seams)', () => {
    const res = 32, size = 128;
    for (const [x0, z0] of [[7168, 6016], [1024, 6656], [8448, 2048], [6656, 4352]]) {
      const a = buildChunkMesh(real, x0, z0, size, res, undefined, painter);
      const e = buildChunkMesh(real, x0 + size, z0, size, res, undefined, painter);
      const n = res + 1;
      for (let t = 0; t <= res; t++) {
        const ia = t * n + res, ie = t * n;
        for (let c = 0; c < 3; c++) expect(a.colors[ia * 3 + c]).toBe(e.colors[ie * 3 + c]);
        for (let q = 0; q < SURF_STRIDE; q++) {
          if (q === SURF.crease) continue; // the fine crease term uses the vertex grid; checked below with a tolerance
          expect(a.surf![ia * SURF_STRIDE + q]).toBe(e.surf![ie * SURF_STRIDE + q]);
        }
        expect(Math.abs(a.surf![ia * SURF_STRIDE + SURF.crease] - e.surf![ie * SURF_STRIDE + SURF.crease])).toBeLessThanOrEqual(1);
      }
    }
  });

  it('keeps large-scale creases the same across LODs (no change as you approach)', () => {
    // a 256 m chunk at 8 m spacing vs four 128 m chunks at 4 m spacing: same lattice, same field where vertices coincide
    const big = creaseField(real, 8192, 2048, 256, 8, 33);
    const small = creaseField(real, 8192, 2048, 128, 4, 33);
    for (let j = 0; j <= 16; j++) for (let i = 0; i <= 16; i++) expect(small[(j * 2) * 33 + i * 2]).toBeCloseTo(big[j * 33 + i], 5);
  });

  it('paints the wall of Old Sourpuss Mesa as rock', () => {
    const m = buildChunkMesh(real, 1408, 6656, 128, 32, undefined, painter); // Old Sourpuss east wall
    let rock = 0;
    for (let k = 0; k < 33 * 33; k++) rock = Math.max(rock, m.surf![k * SURF_STRIDE + SURF.rock]);
    expect(rock).toBeGreaterThan(200);
  });
});

describe('pattern texture', () => {
  it('tiles seamlessly (edges match their opposite neighbours closely)', () => {
    const N = 64, d = buildPatternData(N, 5);
    let diff = 0, inner = 0;
    for (let i = 0; i < N; i++) for (let c = 0; c < 4; c++) {
      diff += Math.abs(d[(i * N + N - 1) * 4 + c] - d[(i * N) * 4 + c]);
      inner += Math.abs(d[(i * N + N / 2) * 4 + c] - d[(i * N + N / 2 - 1) * 4 + c]);
    }
    expect(diff).toBeLessThan(inner * 2.5 + N * 4 * 6);
  });
});

describe('terrain look settings', () => {
  it('reads terrainfx and quality from the URL', () => {
    expect(parseTerrainSettings('?terrainfx=0')).toEqual({ fx: false, quality: 'medium' });
    expect(parseTerrainSettings('?quality=high')).toEqual({ fx: true, quality: 'high' });
    expect(parseTerrainSettings('?quality=high&terrainq=low')).toEqual({ fx: true, quality: 'low' });
  });
});
