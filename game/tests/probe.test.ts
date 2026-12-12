import { test } from 'vitest';
import { readFileSync } from 'fs';
import { parseWorldDef } from '../src/sim/worldLoader';
import { adaptTerritoryWorld, isTerritorySchema } from '../src/sim/territoryAdapter';
import { Terrain } from '../src/sim/terrain';
const log = (s: string) => process.stderr.write(s + '\n');
test('probe', () => {
  const t0 = performance.now();
  const def = parseWorldDef(readFileSync('../data/world/world.json', 'utf8'), 'world.json', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));
  const t = new Terrain(def);
  log('load+init ms ' + (performance.now() - t0) + ' splines ' + t.splines.length + ' regions ' + t.regions.length);
  let out = '';
  for (let z = 0; z <= 12000; z += 500) {
    let line = '';
    for (let x = 0; x <= 14000; x += 350) { const h = t.height(x, z); line += (h < 0 ? '~' : h < 3 ? '_' : String(Math.min(9, Math.floor(h / 150)))); }
    line += '  ';
    for (let x = 0; x <= 14000; x += 700) line += t.biome(x, z).id[4];
    out += line + '\n';
  }
  log(out);
  for (const r of def.regions) log(`${r.id} ${JSON.stringify(r.scatter)}`);
  const t1 = performance.now(); for (let i = 0; i < 20000; i++) t.height((i * 137.1) % 14000, (i * 91.7) % 12000);
  log('us/sample ' + (performance.now() - t1) / 20);
}, 100000);
