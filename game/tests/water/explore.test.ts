import { it } from 'vitest';
import { readFileSync } from 'fs';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { Terrain } from '../../src/sim/terrain';
const WORLD = new URL('../../../data/world/world.json', import.meta.url);
it('explore', () => {
  const def = parseWorldDef(readFileSync(WORLD, 'utf8'), 'w', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));
  const t = new Terrain(def);
  for (const l of t.lakes) {
    let cx = 0, cz = 0; for (const [x, z] of l.def.polygon_m) { cx += x; cz += z; } cx /= l.def.polygon_m.length; cz /= l.def.polygon_m.length;
    const P = l.def.polygon_m; const hs: number[] = [];
    for (let i = 0; i < P.length; i++) {
      const [ax, az] = P[i], [bx, bz] = P[(i + 1) % P.length];
      const L = Math.hypot(bx - ax, bz - az); const n = Math.ceil(L / 10);
      for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); hs.push(t.height(x + dx / d * 14, z + dz / d * 14) - l.def.surface_m); }
    }
    hs.sort((a, b) => a - b);
    const q = (p: number) => hs[Math.floor(p * (hs.length - 1))].toFixed(1);
    console.log(l.def.id, 'n', hs.length, 'q0', q(0), 'q5', q(0.05), 'q10', q(0.1), 'q25', q(0.25), 'q50', q(0.5), 'q90', q(0.9));
  }
});
