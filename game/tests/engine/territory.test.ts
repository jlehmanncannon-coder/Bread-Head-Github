import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef, WorldDefError } from '../../src/sim/worldLoader';
import { Terrain } from '../../src/sim/terrain';

const WORLD = new URL('../../../data/world/world.json', import.meta.url);
const hasWorld = existsSync(WORLD);

describe('Territory schema adapter', () => {
  it('rejects a malformed elevation grid with a JSON-path message', () => {
    const bad = { meta: { title: 'x' }, base_elevation: { nx: 3, nz: 2, elevation_m: [[0, 0, 0], [0, 0]] } };
    expect(isTerritorySchema(bad)).toBe(true);
    expect(() => adaptTerritoryWorld(bad, 't.json')).toThrow(WorldDefError);
    try { adaptTerritoryWorld(bad, 't.json'); } catch (e) {
      expect(String((e as Error).message)).toContain('base_elevation.elevation_m[1]');
    }
  });

  it.skipIf(!hasWorld)('adapts data/world/world.json into a valid, deterministic WorldDef', () => {
    const text = readFileSync(WORLD, 'utf8');
    const adapt = (o: unknown, s: string) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null);
    const def = parseWorldDef(text, 'world.json', adapt);
    const def2 = parseWorldDef(text, 'world.json', adapt);
    expect(def.regions.length).toBeGreaterThan(3);
    expect(def.splines.some((s) => s.kind === 'river')).toBe(true);
    expect(def.splines.some((s) => s.kind === 'rail')).toBe(true);
    const t = new Terrain(def), t2 = new Terrain(def2);
    for (let i = 0; i < 200; i++) {
      const x = (i * 7919) % def.size_m.x, z = (i * 104729) % def.size_m.z;
      const h = t.height(x, z);
      expect(Number.isFinite(h)).toBe(true);
      expect(h).toBe(t2.height(x, z));
    }
    // wet lakes are carved below their water surface
    for (const l of def.lakes ?? []) {
      if (l.has_water === false) continue;
      let cx = 0, cz = 0;
      for (const [x, z] of l.polygon_m) { cx += x; cz += z; }
      cx /= l.polygon_m.length; cz /= l.polygon_m.length;
      expect(t.height(cx, cz)).toBeLessThan(l.surface_m);
    }
  });
});
