import { it } from 'vitest';
import { readFileSync } from 'fs';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { Terrain } from '../../src/sim/terrain';
import { WaterModel } from '../../src/sim/waterFlow';
const WORLD = new URL('../../../data/world/world.json', import.meta.url);
it('prof', () => {
  const def = parseWorldDef(readFileSync(WORLD, 'utf8'), 'w', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));
  const t = new Terrain(def);
  for (let k = 0; k < 3; k++) { const t0 = performance.now(); new WaterModel(t); console.log('model', (performance.now() - t0).toFixed(0)); }
  let n = 0; for (const s of t.splines) if (s.def.kind === 'river') n += s.xs.length; console.log('samples', n);
});
