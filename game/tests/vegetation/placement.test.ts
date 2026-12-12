import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { adaptTerritoryWorld } from '../../src/sim/territoryAdapter';
import { Terrain } from '../../src/sim/terrain';
import { makePlaceholderWorld } from '../../src/sim/placeholderWorld';
import { buildVegPlan } from '../../src/render/vegetation/biomes';
import { VegContext } from '../../src/render/vegetation/context';
import { generateGrassTile, generateVegTile, SOLID_STRIDE } from '../../src/render/vegetation/placement';
import { SPECIES, SPECIES_INDEX } from '../../src/render/vegetation/species';

const raw = JSON.parse(readFileSync(new URL('../../../data/world/world.json', import.meta.url), 'utf8'));
const def = adaptTerritoryWorld(raw);
const terrain = new Terrain(def);
const ctx = new VegContext(terrain, buildVegPlan(def, raw));

function census(d: ReturnType<typeof generateVegTile>): Record<string, number> {
  const c: Record<string, number> = {};
  for (let g = 0; g < d.groups.length; g += 3) c[SPECIES[d.groups[g]].id] = d.groups[g + 2];
  return c;
}

describe('vegetation placement', () => {
  it('is deterministic', () => {
    const a = generateVegTile(ctx, 'large', 7168, 5888);
    const b = generateVegTile(ctx, 'large', 7168, 5888);
    expect(Array.from(a.mats)).toEqual(Array.from(b.mats));
    expect(Array.from(a.groups)).toEqual(Array.from(b.groups));
  });

  it('gives each region its own plants', () => {
    const at = (x: number, z: number, layer: 'large' | 'small' = 'large') => census(generateVegTile(ctx, layer, Math.floor(x / (layer === 'large' ? 256 : 64)) * (layer === 'large' ? 256 : 64), Math.floor(z / (layer === 'large' ? 256 : 64)) * (layer === 'large' ? 256 : 64)));
    const forest = at(2300, 3600);
    expect(forest.douglas_fir ?? 0).toBeGreaterThan(30);
    expect(forest.saguaro ?? 0).toBe(0);
    const desert = at(3700, 7400);
    expect((desert.saguaro ?? 0) + (desert.hoodoo ?? 0)).toBeGreaterThan(0);
    expect(desert.douglas_fir ?? 0).toBe(0);
    const bayou = at(8400, 9900);
    expect(bayou.bald_cypress ?? 0).toBeGreaterThan(10);
  });

  it('keeps instances on the ground and off roads', () => {
    const d = generateVegTile(ctx, 'large', 5376, 6400); // around Adequate
    for (let i = 0; i < d.mats.length / 16; i++) {
      const x = d.mats[i * 16 + 12], y = d.mats[i * 16 + 13], z = d.mats[i * 16 + 14];
      expect(Math.abs(y - terrain.height(x, z))).toBeLessThan(3);
      expect(ctx.roadDistance(x, z)).toBeGreaterThan(0);
    }
  });

  it('reports solids for trunks and boulders', () => {
    const d = generateVegTile(ctx, 'large', 2304, 3584);
    expect(d.solids.length / SOLID_STRIDE).toBeGreaterThan(10);
    expect(SPECIES_INDEX.douglas_fir).toBeGreaterThanOrEqual(0);
  });

  it('grass tiles are dense on the prairie and empty on the salt flats', () => {
    const p = generateGrassTile(ctx, 7136, 6048);
    expect(p.mats.length / 16).toBeGreaterThan(1500);
    const salt = generateGrassTile(ctx, 1856, 10400);
    expect(salt.mats.length / 16).toBeLessThan(200);
  });

  it('timing (informational)', () => {
    const t0 = performance.now();
    let n = 0;
    for (const [x, z] of [[2304, 3584], [7168, 5888], [3584, 7424], [8448, 9984]]) n += generateVegTile(ctx, 'large', x, z).mats.length / 16;
    const t1 = performance.now();
    for (const [x, z] of [[2304, 3584], [7168, 5888], [3584, 7424], [8448, 9984]]) n += generateVegTile(ctx, 'small', x, z).mats.length / 16;
    const t2 = performance.now();
    for (const [x, z] of [[7136, 6048], [2304, 3584], [8448, 9984]]) n += generateGrassTile(ctx, x, z).mats.length / 16;
    const t3 = performance.now();
    console.log(`large ${((t1 - t0) / 4).toFixed(1)} ms, small ${((t2 - t1) / 4).toFixed(1)} ms, grass ${((t3 - t2) / 3).toFixed(1)} ms per tile; ${n} instances`);
  });

  it('works on the placeholder world', () => {
    const w = makePlaceholderWorld();
    const c = new VegContext(new Terrain(w), buildVegPlan(w, null));
    const d = generateVegTile(c, 'large', 1024, 1024);
    expect(d.mats.length).toBeGreaterThan(0);
  });
});
