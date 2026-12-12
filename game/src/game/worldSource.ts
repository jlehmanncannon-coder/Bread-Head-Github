/**
 * Where the WorldDef comes from:
 *   ?world=placeholder        built-in generator (sim/placeholderWorld.ts)
 *   ?world=<url>              fetch + validate a JSON file
 *   (default)                 data/world/world.json bundled at build time if it exists,
 *                             otherwise the placeholder. Both the engine WorldDef format and the
 *                             world agent's Territory schema (sim/territoryAdapter.ts) are accepted.
 * An invalid file never crashes the game: the validation errors are logged (console.warn)
 * and shown on screen, and the placeholder is used instead.
 */
import { makePlaceholderWorld } from '../sim/placeholderWorld';
import { parseWorldDef, WorldDefError } from '../sim/worldLoader';
import { adaptTerritoryWorld, isTerritorySchema } from '../sim/territoryAdapter';
import type { WorldDef } from '../sim/worldDef';

// Resolved at build time; empty if the world agent has not delivered the file yet.
const bundled = import.meta.glob('../../../data/world/world.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

const adapt = (obj: unknown, source: string) => (isTerritorySchema(obj) ? adaptTerritoryWorld(obj, source) : null);

export interface WorldLoadResult { def: WorldDef; source: string; warning: string | null }

export async function loadWorldDef(param: string | null, seed: number | null): Promise<WorldLoadResult> {
  const placeholder = (warning: string | null = null): WorldLoadResult =>
    ({ def: makePlaceholderWorld(seed ?? undefined), source: 'placeholder', warning });
  if (param === 'placeholder') return placeholder();
  try {
    if (param) {
      const res = await fetch(param);
      if (!res.ok) throw new WorldDefError([`HTTP ${res.status} fetching ${param}`], param);
      return { def: parseWorldDef(await res.text(), param, adapt), source: param, warning: null };
    }
    const key = Object.keys(bundled)[0];
    if (key) {
      const text = await bundled[key]();
      return { def: parseWorldDef(text, 'data/world/world.json', adapt), source: 'data/world/world.json', warning: null };
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.warn(`[world] ${msg}\n[world] falling back to the built-in placeholder world.`);
    return placeholder(msg);
  }
  return placeholder();
}
