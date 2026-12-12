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
  for (let r = 0; r < 3; r++) for (const [x, z] of [[2304, 3584], [7168, 5888], [3584, 7424], [8448, 9984]]) {
    const t0 = performance.now(); const d = generateVegTile(ctx, 'large', x, z); const t1 = performance.now();
    const g = generateGrassTile(ctx, x, z); const t2 = performance.now();
    if (r === 2) console.log(x, z, 'large', (t1 - t0).toFixed(1), 'ms', d.mats.length / 16, 'grass', (t2 - t1).toFixed(1), g.mats.length / 16);
  }
});
