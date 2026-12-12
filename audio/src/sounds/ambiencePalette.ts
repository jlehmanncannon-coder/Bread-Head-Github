/**
 * Pure ambience palette selection (unit-tested): which recipes play for a region, time of day,
 * weather and season, from data/nature/ambient.json (copied to src/data/ambient_palettes.json).
 */
import palettes from '../data/ambient_palettes.json';

export const TIMES = ['dawn', 'day', 'dusk', 'night'] as const;
export type TimeOfDay = (typeof TIMES)[number];
export const WEATHERS = ['clear', 'cloudy', 'overcast', 'fog', 'rain', 'storm', 'snow', 'blizzard', 'dust_storm', 'supercell', 'scorching', 'muggy'] as const;
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;

interface RawLayer {
  recipe: string;
  times: string[];
  events_per_game_min: number | null;
  distance_m: number[] | null;
  seasons: string[] | null;
  weather_mute: string[];
}
interface RawData {
  game_minutes_per_real_second: number;
  recipes: Record<string, { description: string; gain_db: number; pattern: string }>;
  regions: Array<{ id: string; layers: RawLayer[] }>;
}
const DATA = palettes as RawData;

export const REGION_IDS: string[] = DATA.regions.map((r) => r.id);
export const NATURE_RECIPES: string[] = Object.keys(DATA.recipes);

export interface PaletteLayer {
  recipe: string;
  /** 'events': Poisson one-shots at ratePerSec; 'bed': the recipe's own continuous pattern. */
  mode: 'events' | 'bed';
  ratePerSec: number;
  distance: [number, number] | null;
  gainDb: number;
}

/** Weather layers added on top of the region palette (our own; ambient.json has the recipes). */
const WEATHER_LAYERS: Record<string, Array<Omit<PaletteLayer, 'gainDb'> & { gainDb?: number }>> = {
  rain: [{ recipe: 'rain_bed', mode: 'bed', ratePerSec: 0, distance: null }],
  storm: [
    { recipe: 'rain_bed', mode: 'bed', ratePerSec: 0, distance: null, gainDb: -16 },
    { recipe: 'wind_bed', mode: 'bed', ratePerSec: 0, distance: null, gainDb: -20 },
    { recipe: 'thunder', mode: 'events', ratePerSec: 0.06, distance: [800, 6000] },
  ],
  supercell: [
    { recipe: 'rain_bed', mode: 'bed', ratePerSec: 0, distance: null, gainDb: -14 },
    { recipe: 'wind_over_rock', mode: 'bed', ratePerSec: 0, distance: null, gainDb: -18 },
    { recipe: 'thunder', mode: 'events', ratePerSec: 0.12, distance: [400, 4000] },
  ],
  snow: [{ recipe: 'snow_hush', mode: 'bed', ratePerSec: 0, distance: null, gainDb: -32 }],
  blizzard: [
    { recipe: 'wind_over_rock', mode: 'bed', ratePerSec: 0, distance: null, gainDb: -16 },
    { recipe: 'snow_hush', mode: 'bed', ratePerSec: 0, distance: null, gainDb: -26 },
  ],
  dust_storm: [{ recipe: 'dust_storm_bed', mode: 'bed', ratePerSec: 0, distance: null, gainDb: -16 }],
  cloudy: [],
  overcast: [{ recipe: 'wind_bed', mode: 'bed', ratePerSec: 0, distance: null, gainDb: -30 }],
  fog: [],
  scorching: [{ recipe: 'heat_tick', mode: 'events', ratePerSec: 0.6, distance: [3, 30] }],
  muggy: [{ recipe: 'insect_drone', mode: 'bed', ratePerSec: 0, distance: null, gainDb: -32 }],
  clear: [],
};
const DUCKING_WEATHER = new Set(['rain', 'storm', 'supercell', 'blizzard', 'dust_storm']);

/** Our own recipes (not in ambient.json) and their levels. */
export const EXTRA_RECIPE_GAIN_DB: Record<string, number> = {
  snow_hush: -32,
  dust_storm_bed: -16,
  crowd_murmur: -24,
  cart_traffic: -22,
  distant_industry: -26,
  river_flow: -20,
  campfire: -18,
  mountain_gust: -22,
  tree_creak: -24,
};

export function recipeGainDb(recipe: string): number {
  return DATA.recipes[recipe]?.gain_db ?? EXTRA_RECIPE_GAIN_DB[recipe] ?? -24;
}

export function ambiencePalette(region: string, time: TimeOfDay | string, weather = 'clear', season = 'summer'): PaletteLayer[] {
  const r = DATA.regions.find((x) => x.id === region);
  if (!r) throw new Error(`Unknown region: ${region}`);
  const duck = DUCKING_WEATHER.has(weather) ? -6 : 0;
  const night = time === 'night' ? 2 : 0;
  const out: PaletteLayer[] = [];
  for (const l of r.layers) {
    if (!l.times.includes(time)) continue;
    if (l.seasons && !l.seasons.includes(season)) continue;
    if (l.weather_mute.includes(weather)) continue;
    out.push({
      recipe: l.recipe,
      mode: l.events_per_game_min !== null ? 'events' : 'bed',
      ratePerSec: (l.events_per_game_min ?? 0) * DATA.game_minutes_per_real_second,
      distance: l.distance_m ? [l.distance_m[0], l.distance_m[1]] : null,
      gainDb: recipeGainDb(l.recipe) + duck + night,
    });
  }
  for (const w of WEATHER_LAYERS[weather] ?? []) out.push({ ...w, gainDb: w.gainDb ?? recipeGainDb(w.recipe) });
  return out;
}

/** Hand-built palettes for the named ambience events in the brief. */
export const NAMED_PALETTES: Record<string, PaletteLayer[]> = (() => {
  const b = (recipe: string, d = 0): PaletteLayer => ({ recipe, mode: 'bed', ratePerSec: 0, distance: null, gainDb: recipeGainDb(recipe) + d });
  const e = (recipe: string, rate: number, dist: [number, number] | null, d = 0): PaletteLayer => ({ recipe, mode: 'events', ratePerSec: rate, distance: dist, gainDb: recipeGainDb(recipe) + d });
  return {
    amb_wind_grass: [b('wind_in_grass', 4), b('wind_bed', -4), e('meadowlark', 0.12, [40, 200])],
    amb_wind_pines: [b('wind_in_needles', 4), b('wind_bed', -2), e('tree_creak', 0.15, [10, 60])],
    amb_desert: [b('wind_bed', -2), e('heat_tick', 0.5, [3, 30], 4), b('canyon_echo_wind', -6), e('hawk_scream', 0.04, [150, 600])],
    amb_swamp: [b('insect_drone', 4), b('frog_chorus'), b('drip', 4), b('katydids'), b('mosquito_whine', -6)],
    amb_mountain_wind: [b('wind_over_rock', 4), b('wind_bed'), b('mountain_gust')],
    amb_city: [b('crowd_murmur'), e('cart_traffic', 0.3, [10, 60]), b('distant_industry'), e('streetcar_bell', 0.08, [40, 200]), e('yard_hammering', 0.25, [100, 400]), e('steam_whistle', 0.02, [300, 1200])],
    amb_night_crickets: [b('crickets', 4), b('wind_bed', -8), e('owl_hoot', 0.04, [60, 300])],
    amb_rain: [b('rain_bed', 2)],
    amb_snow: [b('snow_hush', 6)],
    amb_dust_storm: [b('dust_storm_bed')],
    amb_river: [b('creek', 2), b('river_flow')],
    amb_campfire: [b('campfire')],
  };
})();
