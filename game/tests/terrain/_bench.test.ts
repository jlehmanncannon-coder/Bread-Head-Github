import { it } from 'vitest';
import { readFileSync } from 'fs';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { Terrain } from '../../src/sim/terrain';
it('bench', () => {
  const def = parseWorldDef(readFileSync('/home/user/off-the-rails/data/world/world.json', 'utf8'), 'w', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));
  const t = new Terrain(def);
  const run = () => { const N = 200000; let s = 0; const t0 = performance.now(); for (let i = 0; i < N; i++) s += t.height((i * 7919.3) % 14000, (i * 104729.7) % 12000); return ((performance.now() - t0) * 1000) / N; };
  for (let k = 0; k < 3; k++) {
    (t as any).relief.any = true; const on = run();
    (t as any).relief.any = false; const off = run();
    console.log(`on ${on.toFixed(2)} us  off ${off.toFixed(2)} us`);
  }
  // worst slope location
  (t as any).relief.any = true;
  let worst = 0, wx = 0, wz = 0;
  for (let k = 0; k < 3000; k++) { const x = 50 + ((k * 3571.3) % 13900), z = 50 + ((k * 2903.9) % 11900); const h = t.height(x, z); const d = Math.abs(t.height(x + 0.01, z) - h) + Math.abs(t.height(x, z + 0.01) - h); if (d > worst) { worst = d; wx = x; wz = z; } }
  for (let k = 0; k < 2000; k++) { const a = k * 2.399, r = 250 + (k % 50) * 6; for (const [x, z] of [[1100 + Math.cos(a) * r, 6750 + Math.sin(a) * r], [13300 + (k % 40) * 12 - 240, 5600 + Math.floor(k / 40) * 20 - 500]]) { const h = t.height(x, z); const d = Math.abs(t.height(x + 0.01, z) - h) + Math.abs(t.height(x, z + 0.01) - h); if (d > worst) { worst = d; wx = x; wz = z; } } }
  console.log('worst', worst, wx, wz, t.biome(wx, wz).id, t.height(wx, wz));
});
