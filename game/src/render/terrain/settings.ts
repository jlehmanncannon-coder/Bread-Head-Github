/**
 * Terrain look switches, read once from the URL (design/art.md section 5):
 *   terrainfx=0          the old flat vertex-colour look (no surface data built, old material)
 *   quality=low|medium|high   detail level of the terrain material (default medium)
 *   terrainq=low|medium|high  overrides `quality` for the terrain only
 */
export type TerrainQuality = 'low' | 'medium' | 'high';

export interface TerrainLookSettings {
  fx: boolean;
  quality: TerrainQuality;
}

const asQuality = (v: string | null): TerrainQuality | null => (v === 'low' || v === 'medium' || v === 'high' ? v : null);

export function parseTerrainSettings(search: string): TerrainLookSettings {
  const q = new URLSearchParams(search);
  return {
    fx: q.get('terrainfx') !== '0',
    quality: asQuality(q.get('terrainq')) ?? asQuality(q.get('quality')) ?? 'medium',
  };
}

let cached: TerrainLookSettings | null = null;
/** Settings for this page (defaults outside a browser). */
export function terrainSettings(): TerrainLookSettings {
  if (!cached) cached = parseTerrainSettings(typeof location !== 'undefined' ? location.search : '');
  return cached;
}
