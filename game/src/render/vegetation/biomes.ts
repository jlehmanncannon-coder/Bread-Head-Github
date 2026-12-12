/**
 * Region recipes: which species grow where and how densely, built from the world data.
 *
 * Source of truth is data/world/world.json: every region's `vegetation` table (species, density per
 * hectare, where) is mapped to catalogue species with a "toy factor" (one chunky model stands for
 * several real plants). Each region then gets a few extras that give it character (rocks in the
 * region's stone, wildflower drifts, hoodoos...), and every sub-region gets overrides so it looks
 * different from its neighbours (Cathedral Grove's giants, Clearcut Flats' stumps, the Swells' tall
 * grass...). Colours follow design/art.md section 2.
 *
 * Pure data and functions (no three.js): the plan is built on the main thread and posted to workers.
 */
import type { Point2, WorldDef } from '../../sim/worldDef';
import { SPECIES, SPECIES_INDEX } from './species';

export interface GrassRecipe {
  /** Clumps per m2 at full density. */
  density: number;
  /** Blade height range (m). */
  height: [number, number];
  /** Fraction of the land in tall swales (uses the top of the height range). */
  tall: number;
  /** Tip colours (sRGB hex): main and alternate (patches). */
  tip: string; tipAlt: string;
  /** Fraction of land left bare in patches (0..0.9). */
  bare: number;
  /** Fraction of clumps carrying flower heads, and their colours. */
  flowers: number; flowerColors: string[];
}

export interface FieldRecipe {
  /** Field size along the rotated axes (m). */
  w: number; l: number;
  /** Grid angle (radians). */
  angle: number;
  /** Probability of each crop (the rest is pasture). */
  wheat: number; corn: number; fallow: number; orchard: number;
  /** Probability that a field edge carries a hedgerow. */
  hedge: number;
}

export interface Recipe {
  /** Instances per hectare (inside the species' habitat), indexed by species. */
  dens: number[];
  grass: GrassRecipe;
  /** Region stone colour (sRGB hex) for `stone` species. */
  stone: string;
  /** Lone landmark trees per km2 (on hilltops). */
  hero: number;
  fields: FieldRecipe | null;
  /** Scales the forest-clearing noise (0 = no clearings, 1 = default). */
  clearings: number;
}

export interface SubRecipe {
  id: string;
  /** Index of the parent region in WorldDef.regions. */
  parent: number;
  polygon: Point2[];
  recipe: Recipe;
}

export interface VegPlan {
  seed: number;
  /** Aligned with WorldDef.regions. */
  regions: Recipe[];
  subs: SubRecipe[];
  /** Per species: grid cell size (m) for its jittered placement grid. */
  cell: number[];
  /** Per region: snow line (m) or null. */
  snow: (number | null)[];
}

// ----------------------------------------------------------------------------- mapping

/** world.json species name -> catalogue species, toy factor. */
const NAME_MAP: [RegExp, string | null, number][] = [
  [/whisperpine/, 'whisperpine', 1.0],
  [/douglas fir/, 'douglas_fir', 0.3],
  [/redcedar|red cedar/, 'redcedar', 0.35],
  [/lodgepole/, 'lodgepole_pine', 0.3],
  [/subalpine fir/, 'subalpine_fir', 0.3],
  [/aspen/, 'aspen', 0.45],
  [/alpine flower/, 'alpine_flowers', 0.06],
  [/^boulder/, 'boulder', 0.3],
  [/spoil heap/, null, 0],
  [/sword fern|fern/, 'sword_fern', 0.07],
  [/huckleberry/, 'huckleberry', 0.08],
  [/fallen log/, 'fallen_log', 0.3],
  [/stump/, 'stump', 0.45],
  [/orchard/, 'orchard_tree', 0], // orchards come from Orchard Bench and orchard fields
  [/white oak/, 'white_oak', 0.3],
  [/hedgerow/, 'hedgerow', 0],
  [/wheat field/, null, 0],
  [/wild sunflower/, 'sunflower', 0.1],
  [/sunflower/, 'sunflower', 0.15],
  [/topiary/, 'topiary', 0],
  [/hickory/, 'hickory', 0.3],
  [/laurel/, 'laurel', 0.06],
  [/dogwood/, 'dogwood', 0.4],
  [/pawpaw/, 'pawpaw', 0.4],
  [/coal outcrop/, 'outcrop', 0.5],
  [/tallgrass/, null, 0],
  [/cottonwood/, 'cottonwood', 0.55],
  [/sagebrush/, 'sagebrush', 0.15],
  [/bur oak/, 'bur_oak', 1.2],
  [/column cactus|saguaro/, 'saguaro', 0.9],
  [/prickly pear/, 'prickly_pear', 0.3],
  [/creosote/, 'creosote', 0.12],
  [/ocotillo/, 'ocotillo', 0.4],
  [/dead tree/, 'dead_tree', 0.6],
  [/bald cypress|cypress/, 'bald_cypress', 0.22],
  [/tupelo/, 'tupelo', 0.25],
  [/hanging moss/, null, 0],
  [/hyacinth/, 'lily_pads', 0.06],
  [/cattail/, 'cattail', 0.03],
  [/live oak/, 'live_oak', 0.7],
  [/palmetto/, 'palmetto', 0.12],
  [/common reed|reed/, 'reeds', 0.012],
  [/magnolia/, 'magnolia', 0.5],
  [/street tree|plane/, null, 0],
];

/** Per-region extras that are not in the world tables (instances per hectare). */
const EXTRAS: Record<string, Record<string, number>> = {
  big_lonesome: { wildflowers: 8, rocks_small: 1.5, boulder: 0.3, outcrop: 0.08, sagebrush: 1.5, bur_oak: 0.6, cottonwood: 0.3, tumbleweed: 0.3 },
  the_scorch: { barrel_cactus: 4, yucca: 4, hoodoo: 0.5, boulder: 3, rocks_small: 6, outcrop: 0.4, bleached_log: 0.6, tumbleweed: 2, wildflowers: 0.6 },
  hollerhorn_mountains: { krummholz: 6, snow_fir: 18, scree: 10, outcrop: 1.2, rocks_small: 6, young_fir: 2, dead_tree: 0.4 },
  the_whisperpines: { young_fir: 6, mossy_boulder: 3, rocks_small: 2, boulder: 0.6, outcrop: 0.3, reeds: 2 },
  buttermilk_valley: { poppies: 3, wildflowers: 2, rocks_small: 0.5, boulder: 0.2, bur_oak: 0.6, reeds: 8, willow: 1.5 },
  hickory_hollows: { maple: 22, bramble: 8, rocks_small: 2, boulder: 1.2, outcrop: 0.4, mossy_boulder: 0.8, fallen_log: 1.5, young_fir: 0.5 },
  mudcat_bayou: { reeds: 20, snag: 2.5, willow: 1, palmetto: 3, fallen_log: 0.8 },
  the_gilded_delta: { willow: 3, driftwood: 3, coastal_scrub: 10, rocks_small: 0.5, snag: 0.3 },
};

const ART: Record<string, { grass: string; tip: string; tipAlt: string; stone: string; flowers: string[]; g: Omit<GrassRecipe, 'tip' | 'tipAlt' | 'flowerColors'> }> = {
  big_lonesome: { grass: '#c9b45a', tip: '#d6c06a', tipAlt: '#a8b452', stone: '#b39d7a', flowers: ['#d9573a', '#e8c640', '#8a6ac8', '#f0ece0'],
    g: { density: 2.6, height: [0.45, 1.35], tall: 0.55, bare: 0.04, flowers: 0.035 } },
  the_scorch: { grass: '#b0a258', tip: '#c8b878', tipAlt: '#a89a58', stone: '#c2603a', flowers: ['#f2cf48', '#3cb8b2'],
    g: { density: 0.35, height: [0.25, 0.55], tall: 0.15, bare: 0.65, flowers: 0.02 } },
  hollerhorn_mountains: { grass: '#6f9650', tip: '#8eb062', tipAlt: '#a8a868', stone: '#8e8fa0', flowers: ['#b06ad6', '#f0e070', '#f4f1ea'],
    g: { density: 1.5, height: [0.15, 0.4], tall: 0.2, bare: 0.25, flowers: 0.05 } },
  the_whisperpines: { grass: '#4f7f3c', tip: '#6f9a48', tipAlt: '#8a9a50', stone: '#707468', flowers: ['#f4f1ea', '#e8a83c'],
    g: { density: 0.9, height: [0.2, 0.55], tall: 0.25, bare: 0.35, flowers: 0.01 } },
  buttermilk_valley: { grass: '#8fc05a', tip: '#a4cc66', tipAlt: '#c4c862', stone: '#a99c8a', flowers: ['#e65a50', '#f4f1ea', '#e6ca62'],
    g: { density: 2.2, height: [0.3, 0.75], tall: 0.35, bare: 0.05, flowers: 0.03 } },
  hickory_hollows: { grass: '#5f8c3a', tip: '#7aa048', tipAlt: '#a09048', stone: '#7c7268', flowers: ['#f4f1ea', '#d4762c'],
    g: { density: 1.1, height: [0.25, 0.6], tall: 0.3, bare: 0.25, flowers: 0.015 } },
  the_gilded_delta: { grass: '#80ae5a', tip: '#a6b864', tipAlt: '#c0b46a', stone: '#8e8a80', flowers: ['#e8b840', '#f4f1ea'],
    g: { density: 1.8, height: [0.4, 1.2], tall: 0.5, bare: 0.1, flowers: 0.015 } },
  mudcat_bayou: { grass: '#5c7c3a', tip: '#7e9a48', tipAlt: '#9aa458', stone: '#6c6c58', flowers: ['#dcd24c', '#f4f1ea'],
    g: { density: 1.4, height: [0.4, 1.1], tall: 0.5, bare: 0.15, flowers: 0.02 } },
};
const ART_DEFAULT = ART.big_lonesome;

/** Sub-region overrides: multipliers on the parent's densities (`*`), absolute densities (`=`), grass and stone tweaks. */
interface SubOverride {
  mul?: Record<string, number>;
  set?: Record<string, number>;
  /** Multiply every tree species. */
  trees?: number;
  grass?: Partial<GrassRecipe>;
  stone?: string;
  hero?: number;
  fields?: null;
  clearings?: number;
  /** Zero everything first (city). */
  none?: boolean;
}

const TREE_IDS = new Set(SPECIES.filter((s) => s.kind === 'tree').map((s) => s.id));

const SUBS: Record<string, SubOverride> = {
  // Hollerhorns
  insufferable_massif: { trees: 0.25, mul: { boulder: 2.2, scree: 2.5, outcrop: 2.5, alpine_flowers: 0.6 }, grass: { density: 0.9, bare: 0.55 } },
  pickaxe_gulch: { trees: 0.45, set: { stump: 6, dead_tree: 1.5 }, mul: { boulder: 1.6, rocks_small: 2 }, grass: { density: 0.9, bare: 0.45, tipAlt: '#b0a070' } },
  chilblain_basin: { trees: 0.35, mul: { alpine_flowers: 3, boulder: 1.5, scree: 1.5 }, grass: { density: 2.0, flowers: 0.12, bare: 0.15 } },
  // Whisperpines
  cathedral_grove: { set: { whisperpine: 25, sword_fern: 6, huckleberry: 0, young_fir: 0.5 }, mul: { douglas_fir: 0.25, redcedar: 0.4, fallen_log: 2, mossy_boulder: 1.6 },
    grass: { density: 0.35, bare: 0.6 }, clearings: 0.2 },
  clearcut_flats: { trees: 0.06, set: { stump: 36, slash_pile: 2.5, young_fir: 10, huckleberry: 25, wildflowers: 6, fallen_log: 4 }, hero: 0,
    grass: { density: 2.2, height: [0.3, 0.8], tip: '#8aa850', tipAlt: '#b8a860', flowers: 0.06, flowerColors: ['#d86aa8', '#f4f1ea'], bare: 0.1 } },
  lake_hush_shores: { mul: { redcedar: 2.2, douglas_fir: 0.7, reeds: 6, sword_fern: 1.4 }, set: { cattail: 6, lily_pads: 4 } },
  // Buttermilk
  harrowgate_estate: { none: true, set: { white_oak: 2.5, topiary: 6, hero_oak: 0 }, fields: null, hero: 6,
    grass: { density: 2.6, height: [0.08, 0.16], tall: 0, bare: 0, tip: '#86c85e', tipAlt: '#7cbc56', flowers: 0 } },
  orchard_bench: { set: { orchard_tree: 250, white_oak: 0.5, poppies: 1, wildflowers: 3 }, fields: null, trees: 1,
    grass: { height: [0.15, 0.4], tall: 0.1, tip: '#8cbc58', flowers: 0.04, flowerColors: ['#f4f1ea', '#f0b4c8'] } },
  // Big Lonesome
  the_swells: { trees: 0.5, mul: { wildflowers: 1.6, sunflower: 1.3 }, grass: { height: [0.6, 1.6], tall: 0.75, density: 2.9 } },
  thistledown_breaks: { mul: { rocks_small: 4, boulder: 6, outcrop: 8, sagebrush: 4, cottonwood: 1.6, bur_oak: 1.4 }, set: { bramble: 3, yucca: 0.6, dead_tree: 0.4 },
    grass: { height: [0.3, 0.9], tall: 0.3, bare: 0.25, tipAlt: '#b8a060' } },
  // Hickory Hollows
  coal_basin: { trees: 0.35, set: { dead_tree: 6, stump: 8 }, mul: { outcrop: 3, laurel: 0.5, bramble: 1.5 }, stone: '#3c3836',
    grass: { density: 0.8, tip: '#8a8a52', tipAlt: '#7a7048', bare: 0.45 } },
  moonshine_hollow: { mul: { laurel: 2.8, pawpaw: 2.5, hickory: 1.15, maple: 1.3, mossy_boulder: 2, sword_fern: 1 }, set: { sword_fern: 10 } },
  hickory_bluffs_shore: { trees: 0.5, mul: { boulder: 2.5, outcrop: 3 }, set: { coastal_scrub: 8 } },
  // Gilded Delta
  grand_terminus_urban: { none: true, grass: { density: 0.4, height: [0.1, 0.2], bare: 0.6, flowers: 0 } },
  exposition_island: { none: true, set: { magnolia: 3, palmetto: 4, live_oak: 1 }, grass: { density: 2.2, height: [0.08, 0.15], tall: 0, bare: 0, tip: '#8cc860', flowers: 0 } },
  delta_marshes: { trees: 0.1, mul: { reeds: 2.5, willow: 2 }, set: { cattail: 8 }, grass: { height: [0.6, 1.3], tall: 0.8, density: 2.4 } },
  pinkie_point_shore: { trees: 0.4, mul: { palmetto: 2, driftwood: 3, coastal_scrub: 1.5 }, grass: { density: 0.8, height: [0.3, 0.8], bare: 0.5, tip: '#c8c080' } },
  // Mudcat Bayou
  lake_murk_basin: { mul: { lily_pads: 2.5, cattail: 1.5, bald_cypress: 0.8 } },
  cypress_maze: { set: { bald_cypress: 66 }, mul: { tupelo: 1.4, snag: 2.5, lily_pads: 1.6 }, clearings: 0.3 },
  saltmarsh_fringe: { trees: 0.08, mul: { reeds: 2, cattail: 1.5, lily_pads: 0.3 }, grass: { height: [0.5, 1.2], tall: 0.7, density: 2.2, tip: '#a6aa60' } },
  // The Scorch
  mesa_country: { mul: { hoodoo: 3, boulder: 1.4, outcrop: 1.5, saguaro: 1.2 } },
  mild_peril_canyon: { mul: { boulder: 2.5, rocks_small: 2, saguaro: 0.5 }, set: { cottonwood: 4, willow: 1 } },
  sulky_flats_basin: { none: true, set: { rocks_small: 0.2, tumbleweed: 0.3, bleached_log: 0.1 }, grass: { density: 0.02, bare: 0.95, flowers: 0 } },
  clinker_hills_range: { mul: { saguaro: 0.4, prickly_pear: 0.5, creosote: 1.2, boulder: 2, outcrop: 1.5, hoodoo: 0 }, stone: '#4a3e3c' },
  yonder_gap_pass: { mul: { saguaro: 0.3, sagebrush: 1.5, yucca: 1.5 }, set: { lodgepole_pine: 3, krummholz: 3, young_fir: 1 }, grass: { density: 0.9, bare: 0.4 } },
};

/** Lone hilltop landmark trees per km2. */
const HERO: Record<string, number> = { big_lonesome: 1.4, buttermilk_valley: 1.0, the_gilded_delta: 0.6, hickory_hollows: 0.2 };

const FIELDS: Record<string, FieldRecipe> = {
  buttermilk_valley: { w: 110, l: 180, angle: 0.28, wheat: 0.36, corn: 0.16, fallow: 0.1, orchard: 0.12, hedge: 0.7 },
};

const CLEARINGS: Record<string, number> = { the_whisperpines: 1, hickory_hollows: 1, hollerhorn_mountains: 0.8, mudcat_bayou: 0.6 };

// ----------------------------------------------------------------------------- build

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function emptyDens(): number[] { return SPECIES.map(() => 0); }

function recipeFromTable(id: string, veg: unknown[]): Recipe {
  const dens = emptyDens();
  for (const v of veg) {
    if (!isObj(v) || typeof v.species !== 'string') continue;
    const name = v.species.toLowerCase();
    const hit = NAME_MAP.find(([re]) => re.test(name));
    if (!hit || !hit[1]) continue;
    const d = typeof v.density_per_ha === 'number' ? v.density_per_ha : 0;
    dens[SPECIES_INDEX[hit[1]]] += d * hit[2];
  }
  for (const [sp, d] of Object.entries(EXTRAS[id] ?? {})) dens[SPECIES_INDEX[sp]] += d;
  // hedgerows and topiary are placed by rules, not by density
  if (id === 'buttermilk_valley') dens[SPECIES_INDEX.hedgerow] = 1;
  dens[SPECIES_INDEX.topiary] = 0;
  const art = ART[id] ?? ART_DEFAULT;
  return {
    dens,
    grass: { ...art.g, tip: art.tip, tipAlt: art.tipAlt, flowerColors: art.flowers },
    stone: art.stone,
    hero: HERO[id] ?? 0,
    fields: FIELDS[id] ?? null,
    clearings: CLEARINGS[id] ?? 0.5,
  };
}

/** Fallback recipe from the engine's coarse scatter numbers (placeholder worlds). */
function recipeFromBiomeGuess(name: string, s: WorldDef['regions'][number]['scatter']): Recipe {
  const n = name.toLowerCase();
  const key = /scorch|desert|mesa|canyon/.test(n) ? 'the_scorch' : /mount|alp|holler/.test(n) ? 'hollerhorn_mountains' : /pine|conifer|forest/.test(n) ? 'the_whisperpines'
    : /bayou|swamp/.test(n) ? 'mudcat_bayou' : /delta|coast/.test(n) ? 'the_gilded_delta' : /valley|farm|butter/.test(n) ? 'buttermilk_valley'
      : /hickory|hill|wood/.test(n) ? 'hickory_hollows' : 'big_lonesome';
  const r = recipeFromTable(key, []);
  const set = (id: string, d: number) => { r.dens[SPECIES_INDEX[id]] += d; };
  const conifer = s.trees_per_ha * s.conifer_ratio, broad = s.trees_per_ha - conifer;
  if (key === 'hollerhorn_mountains') { set('lodgepole_pine', conifer * 0.7); set('subalpine_fir', conifer * 0.3); set('aspen', broad); }
  else if (key === 'the_whisperpines') { set('douglas_fir', conifer * 0.85); set('whisperpine', conifer * 0.1); set('redcedar', conifer * 0.1); set('sword_fern', 30); }
  else if (key === 'mudcat_bayou') { set('bald_cypress', s.trees_per_ha * 0.8); set('tupelo', s.trees_per_ha * 0.2); set('cattail', 15); }
  else if (key === 'hickory_hollows') { set('hickory', broad * 0.6); set('maple', broad * 0.3); set('white_oak', broad * 0.1); set('laurel', 10); }
  else if (key === 'buttermilk_valley') { set('white_oak', broad * 0.5); set('orchard_tree', 0); }
  else if (key === 'the_gilded_delta') { set('live_oak', broad * 0.6); set('palmetto', 10); set('reeds', 20); }
  else if (key === 'the_scorch') { set('saguaro', s.cacti_per_ha * 0.6); set('prickly_pear', s.cacti_per_ha); set('creosote', s.shrubs_per_ha * 2); }
  else { set('cottonwood', broad * 0.5); set('bur_oak', broad * 0.5); set('sagebrush', s.shrubs_per_ha); }
  set('boulder', s.rocks_per_ha * 0.5);
  return r;
}

function applyOverride(parent: Recipe, o: SubOverride): Recipe {
  const dens = o.none ? emptyDens() : parent.dens.slice();
  if (o.trees !== undefined) SPECIES.forEach((s, i) => { if (TREE_IDS.has(s.id)) dens[i] *= o.trees!; });
  for (const [id, m] of Object.entries(o.mul ?? {})) dens[SPECIES_INDEX[id]] *= m;
  for (const [id, d] of Object.entries(o.set ?? {})) dens[SPECIES_INDEX[id]] = d;
  return {
    dens,
    grass: { ...parent.grass, ...(o.grass ?? {}) },
    stone: o.stone ?? parent.stone,
    hero: o.hero ?? (o.none ? 0 : parent.hero),
    fields: o.fields === null || o.none ? null : parent.fields,
    clearings: o.clearings ?? parent.clearings,
  };
}

/** Peak density a species reaches anywhere (inside its patches, with habitat boosts), for its grid cell size. */
function cellSizes(recipes: Recipe[]): number[] {
  return SPECIES.map((s, i) => {
    let peak = 0;
    for (const r of recipes) peak = Math.max(peak, r.dens[i]);
    const h = s.habitat;
    if (h.patch) peak /= Math.max(0.15, h.cover ?? 0.5);
    if (h.wet) peak *= 1 + h.wet * 0.5;
    if (h.hollow) peak *= 1.6;
    if (h.rows) return h.rows;
    if (peak <= 0) return 50;
    return Math.max(1.0, Math.min(60, Math.sqrt(10000 / peak)));
  });
}

/**
 * Build the vegetation plan. `raw` is the parsed Territory world.json (or null for other worlds:
 * then recipes are guessed from the engine's coarse scatter numbers).
 */
export function buildVegPlan(def: WorldDef, raw: unknown): VegPlan {
  const rawRegions = isObj(raw) && Array.isArray(raw.regions) ? (raw.regions as unknown[]).filter(isObj) : [];
  const byId = new Map(rawRegions.map((r) => [String(r.id), r]));
  const regions = def.regions.map((r) => {
    const src = byId.get(r.id);
    return src ? recipeFromTable(r.id, Array.isArray(src.vegetation) ? src.vegetation : []) : recipeFromBiomeGuess(r.name, r.scatter);
  });
  const subs: SubRecipe[] = [];
  for (const r of rawRegions) {
    if (r.level !== 'subregion' || !Array.isArray(r.polygon)) continue;
    const parent = def.regions.findIndex((x) => x.id === r.parent);
    if (parent < 0) continue;
    const o = SUBS[String(r.id)] ?? {};
    subs.push({ id: String(r.id), parent, polygon: r.polygon as Point2[], recipe: applyOverride(regions[parent], o) });
  }
  const all = [...regions, ...subs.map((s) => s.recipe)];
  return {
    seed: def.seed,
    regions, subs,
    cell: cellSizes(all),
    snow: def.regions.map((r) => (r.palette.snow_from_m !== undefined ? r.palette.snow_from_m : null)),
  };
}
