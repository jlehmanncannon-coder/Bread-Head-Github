import { it } from 'vitest';
import { readFileSync } from 'fs';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { Terrain } from '../../src/sim/terrain';
import { WaterModel } from '../../src/sim/waterFlow';
const WORLD = new URL('../../../data/world/world.json', import.meta.url);
it('dbg', () => {
  const def = parseWorldDef(readFileSync(WORLD, 'utf8'), 'w', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));
  const t = new Terrain(def); const m = new WaterModel(t);
  const r = m.rivers.find((x) => x.id === 'dawdle_river')!; const sp = r.spline; const n = sp.xs.length;
  const rows = [];
  for (let i = Math.floor(n * 0.3); i < n; i += Math.floor(n / 40)) rows.push(`${i} (${sp.xs[i].toFixed(0)},${sp.zs[i].toFixed(0)}) auth=${sp.water[i].toFixed(1)} surf=${r.surface[i].toFixed(1)} g=${t.height(sp.xs[i], sp.zs[i]).toFixed(1)} grad=${r.gradient[i].toFixed(4)} v=${r.speed[i].toFixed(2)} d=${r.depth[i].toFixed(1)} ${r.character[i]}`);
  console.log(rows.join('\n'));
});
