import { readFileSync } from 'fs';
import { adaptTerritoryWorld, isTerritorySchema } from '../../src/sim/territoryAdapter';
import { parseWorldDef } from '../../src/sim/worldLoader';
import { Terrain } from '../../src/sim/terrain';
import { buildContext, type PlanContext, type RawWorld } from '../../src/features/settlements/worldData';

const WORLD = new URL('../../../data/world/world.json', import.meta.url);
let cache: { raw: RawWorld; ctx: PlanContext; terrain: Terrain } | null = null;

/** The real world: raw JSON, engine terrain and the planner context (built once per test file). */
export function world(): { raw: RawWorld; ctx: PlanContext; terrain: Terrain } {
  if (cache) return cache;
  const text = readFileSync(WORLD, 'utf8');
  const raw = JSON.parse(text) as RawWorld;
  const def = parseWorldDef(text, 'world.json', (o, s) => (isTerritorySchema(o) ? adaptTerritoryWorld(o, s) : null));
  const terrain = new Terrain(def);
  cache = { raw, terrain, ctx: buildContext(raw, (x, z) => terrain.height(x, z)) };
  return cache;
}
