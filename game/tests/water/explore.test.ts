import { it } from 'vitest';
import { readFileSync } from 'fs';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { Terrain, TerrainSample } from '../../src/sim/terrain';
const WORLD = new URL('../../../data/world/world.json', import.meta.url);
it('explore', () => {
  const def = parseWorldDef(readFileSync(WORLD, 'utf8'), 'w', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));
  const t = new Terrain(def);
  for (const l of t.lakes) {
    let cx = 0, cz = 0; for (const [x, z] of l.def.polygon_m) { cx += x; cz += z; } cx /= l.def.polygon_m.length; cz /= l.def.polygon_m.length;
    const rim = l.def.polygon_m.map(([x, z]) => t.height(x, z) - l.def.surface_m);
    const out = l.def.polygon_m.map(([x, z]) => { const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); return t.height(x + dx / d * 40, z + dz / d * 40) - l.def.surface_m; });
    console.log(l.def.id, 'surf', l.def.surface_m, 'centre h-surf', (t.height(cx, cz) - l.def.surface_m).toFixed(1), 'rim min/max', Math.min(...rim).toFixed(1), Math.max(...rim).toFixed(1), 'out40 min/max', Math.min(...out).toFixed(1), Math.max(...out).toFixed(1));
  }
  // rivers: how much authored water floats above actual centre terrain
  const ts = new TerrainSample(t.regions.length);
  for (const sp of t.splines) {
    if (sp.def.kind !== 'river') continue;
    let over = 0, n5 = 0, n20 = 0;
    for (let i = 0; i < sp.xs.length; i++) {
      const h = t.sample(sp.xs[i], sp.zs[i], ts).height;
      const f = sp.water[i] - h - (sp.water[i] - sp.target[i]);
      over = Math.max(over, f); if (f > 2) n5++; if (f > 20) n20++;
    }
    console.log(sp.def.id, 'max float', over.toFixed(1), '>2m', n5, '>20m', n20, 'of', sp.xs.length);
  }
});
