import { it } from 'vitest';
import { readFileSync } from 'fs';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { Terrain, TerrainSample } from '../../src/sim/terrain';
const WORLD = new URL('../../../data/world/world.json', import.meta.url);
it('probe', () => {
  const text = readFileSync(WORLD, 'utf8');
  const raw = JSON.parse(text);
  const def = parseWorldDef(text, 'w', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));
  const t = new Terrain(def);
  const S = new TerrainSample(t.regions.length);
  for (const l of raw.rails.lines) {
    const poly = l.polyline;
    for (const s of l.structures) {
      if (!['bridge','trestle','tunnel'].includes(s.type)) continue;
      // find nearest poly segment and tangent
      let best = 1e9, bi = 0;
      for (let i = 0; i < poly.length - 1; i++) { const d = Math.hypot(poly[i][0]-s.pos[0], poly[i][1]-s.pos[1]); if (d < best) { best = d; bi = i; } }
      const a = poly[Math.max(0,bi-1)], b = poly[Math.min(poly.length-1,bi+1)];
      const tx = b[0]-a[0], tz = b[1]-a[1], L = Math.hypot(tx,tz); const nx = -tz/L, nz = tx/L;
      const deck = poly[bi][2];
      const c = t.sample(s.pos[0], s.pos[1], S); const ch = c.height, rw = c.riverWater;
      const side = [20, 40, 70].map(o => (t.height(s.pos[0]+nx*o, s.pos[1]+nz*o)+t.height(s.pos[0]-nx*o, s.pos[1]-nz*o))/2 - deck);
      console.log(l.id, s.type, s.kind, s.name, 'len', s.length_m, 'deck', deck.toFixed(1), 'centre', (ch-deck).toFixed(1), 'water', rw.toFixed(1), 'side', side.map(v=>v.toFixed(1)).join(','), 'hgt', s.max_height_m ?? s.deck_elev_m);
    }
  }
});
