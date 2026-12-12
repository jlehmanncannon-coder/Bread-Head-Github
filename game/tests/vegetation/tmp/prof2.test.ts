import { it } from 'vitest';
import { readFileSync } from 'node:fs';
import { adaptTerritoryWorld } from '../../../src/sim/territoryAdapter';
import { Terrain } from '../../../src/sim/terrain';
import { buildVegPlan } from '../../../src/render/vegetation/biomes';
import { VegContext } from '../../../src/render/vegetation/context';
import { generateVegTile, generateGrassTile } from '../../../src/render/vegetation/placement';
import { SPECIES } from '../../../src/render/vegetation/species';
const raw = JSON.parse(readFileSync(new URL('../../../../data/world/world.json', import.meta.url), 'utf8'));
const def = adaptTerritoryWorld(raw);
const terrain = new Terrain(def);
const plan = buildVegPlan(def, raw);
const ctx = new VegContext(terrain, plan);
it('prof2', () => {
  console.log(SPECIES.map((s, i) => `${s.id}:${plan.cell[i].toFixed(1)}`).join(' '));
  for (const [x, z] of [[2304, 3584], [7168, 5888], [3584, 7424], [8448, 9984]]) {
    let a = 1e9, b = 1e9, c = 1e9, na = 0, nb = 0;
    for (let r = 0; r < 6; r++) {
      const t0 = performance.now(); const d = generateVegTile(ctx, 'large', x, z); const t1 = performance.now();
      const g = generateGrassTile(ctx, x, z); const t2 = performance.now(); generateVegTile(ctx, 'small', x, z); const t3 = performance.now();
      a = Math.min(a, t1 - t0); b = Math.min(b, t2 - t1); c = Math.min(c, t3 - t2); na = d.mats.length / 16; nb = g.mats.length / 16;
    }
    console.log(x, z, 'large', a.toFixed(1), 'ms', na, 'grass', b.toFixed(1), nb, 'small', c.toFixed(1));
  }
});
