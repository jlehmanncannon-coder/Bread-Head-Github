import { it } from 'vitest';
import { readFileSync } from 'fs';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { Terrain } from '../../src/sim/terrain';
import { asTerritory } from '../../src/features/dressing/plan/data';
import { Ground } from '../../src/features/dressing/plan/ground';
const WORLD = new URL('../../../data/world/world.json', import.meta.url);
it('probe', () => {
  const text = readFileSync(WORLD, 'utf8');
  const def = parseWorldDef(text, 'w', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));
  const t = new Terrain(def);
  const w = asTerritory(JSON.parse(text))!;
  const g = new Ground(t, w);
  for (const c of w.road_crossings.slice(0, 6)) {
    console.log(c.name, c.kind, c.river_width_m);
    const [x, z] = c.pos;
    let line = '';
    for (let d = -60; d <= 60; d += 6) {
      const h = g.height(x + d, z), wv = g.water(x + d, z);
      line += ` ${d}:${h.toFixed(1)}/${Number.isFinite(wv) ? wv.toFixed(1) : '-'}/${g.clearance(x + d, z, 'river').toFixed(0)}/${g.clearance(x + d, z, 'road').toFixed(0)}`;
    }
    console.log(line);
  }
});
