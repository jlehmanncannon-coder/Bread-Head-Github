import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { mesaProfile } from '../../src/sim/terrainRelief';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { Terrain } from '../../src/sim/terrain';

const WORLD = new URL('../../../data/world/world.json', import.meta.url);
const hasWorld = existsSync(WORLD);
const loadReal = () => parseWorldDef(readFileSync(WORLD, 'utf8'), 'world.json', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));

describe('mesa profile', () => {
  it('is 1 at the rim, 0 at the foot, monotone and continuous', () => {
    expect(mesaProfile(0)).toBe(1);
    expect(mesaProfile(1)).toBe(0);
    let prev = mesaProfile(0);
    for (let i = 1; i <= 10000; i++) {
      const v = mesaProfile(i / 10000);
      expect(v).toBeLessThanOrEqual(prev + 1e-12);
      expect(prev - v).toBeLessThan(0.002); // no jumps at 1e-4 steps
      prev = v;
    }
  });
  it('drops most of its height in the wall (a cliff, not a dome)', () => {
    expect(mesaProfile(0.36)).toBeLessThan(0.3);
    expect(mesaProfile(0.1)).toBeGreaterThan(0.7);
  });
});

describe.skipIf(!hasWorld)('relief on the real world', () => {
  const terrain = hasWorld ? new Terrain(loadReal()) : (null as unknown as Terrain);

  it('mesas in the Scorch stand as walls: >150 m of rise within 70 m of the rim', () => {
    // Old Sourpuss Mesa, centre (1100, 6750), radius 380, top 500
    const top = terrain.height(1100, 6750);
    expect(top).toBeGreaterThan(470);
    let best = 0;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
      const at = (r: number) => terrain.height(1100 + Math.cos(a) * r, 6750 + Math.sin(a) * r);
      for (let r = 300; r < 560; r += 10) best = Math.max(best, at(r) - at(r + 70));
    }
    expect(best).toBeGreaterThan(150);
  });

  it('stays continuous everywhere (no steps), including mesa walls, terraces, crags and bluffs', () => {
    let worst = 0;
    const probe = (x: number, z: number) => {
      const h = terrain.height(x, z);
      const d10 = Math.abs(terrain.height(x + 0.01, z) - h) + Math.abs(terrain.height(x, z + 0.01) - h);
      const d1 = Math.abs(terrain.height(x + 0.001, z) - h) + Math.abs(terrain.height(x, z + 0.001) - h);
      expect(d1).toBeLessThan(d10 * 0.2 + 2e-3);
      worst = Math.max(worst, d10);
    };
    for (let k = 0; k < 3000; k++) probe(50 + ((k * 3571.3) % 13900), 50 + ((k * 2903.9) % 11900));
    // dense probes on the features
    for (let k = 0; k < 2000; k++) {
      const a = k * 2.399, r = 250 + (k % 50) * 6;
      probe(1100 + Math.cos(a) * r, 6750 + Math.sin(a) * r); // Old Sourpuss
      probe(13300 + (k % 40) * 12 - 240, 5600 + Math.floor(k / 40) * 20 - 500); // Hickory Bluffs
    }
    expect(worst).toBeLessThan(0.3); // < 30:1 slope: cliffs, never steps
  }, 60000);

  it('keeps roads, rails and settlement pads walkable', () => {
    // settlement pads stay flat (roads, rails and rivers may cross them at their own level)
    const grad = (x: number, z: number) => Math.hypot(terrain.height(x + 0.5, z) - terrain.height(x - 0.5, z), terrain.height(x, z + 0.5) - terrain.height(x, z - 0.5));
    const pads: number[] = [];
    for (const [x, z] of [[3050, 10150], [1700, 5870], [8560, 2200], [2300, 8200], [5600, 6400], [1000, 11050]]) {
      for (let k = 0; k < 20; k++) pads.push(grad(x + Math.cos(k) * 60, z + Math.sin(k) * 60));
    }
    // roads and rails: slope at the centreline (junctions and fords may be steeper; the bulk must be gentle)
    const roads: number[] = [];
    for (const sp of terrain.splines) {
      if (sp.def.kind === 'river') continue;
      for (let i = 1; i < sp.xs.length - 1; i += 3) roads.push(grad(sp.xs[i], sp.zs[i]));
    }
    const pct = (a: number[], p: number) => [...a].sort((u, v) => u - v)[Math.floor((a.length - 1) * p)];
    console.log(`pads p95 ${pct(pads, 0.95).toFixed(3)} max ${pct(pads, 1).toFixed(3)}; roads/rails p98 ${pct(roads, 0.98).toFixed(3)} max ${pct(roads, 1).toFixed(3)}`);
    expect(pct(pads, 0.95)).toBeLessThan(0.2); // baseline before relief: 0.178
    expect(pct(roads, 0.98)).toBeLessThan(0.7); // baseline before relief: 0.652 (fords, bridge ends)
    expect(pct(roads, 1)).toBeLessThan(6); // baseline 5.09 at a bridge end
  });

  it('reports the cost of a height sample', () => {
    const N = 50000;
    let s = 0;
    for (let i = 0; i < 5000; i++) s += terrain.height((i * 7919) % 14000, (i * 104729) % 12000);
    const t0 = performance.now();
    for (let i = 0; i < N; i++) s += terrain.height((i * 7919.3) % 14000, (i * 104729.7) % 12000);
    const us = ((performance.now() - t0) * 1000) / N;
    console.log(`terrain height sample: ${us.toFixed(2)} us (checksum ${s.toFixed(0)})`);
    expect(us).toBeLessThan(80); // a loose guard: the shared test machine is noisy
  }, 60000);
});
