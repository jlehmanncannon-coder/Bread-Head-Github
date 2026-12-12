/**
 * Tables that design/horses.md defines but no data file carries yet (§d.9 wild herds, §h.11 legendary bloodlines,
 * §h.9 doctor services, §h.11 shows and races are in stable/). Kept here, typed, so they can move into
 * data/horses/*.json later without changing callers: every function also accepts an override table.
 */

export interface HerdDef {
  id: string;
  region: string;
  /** breed id -> weight */
  pool: Record<string, number>;
  size: [number, number];
  respawn_days: number;
  /** All-male bachelor band. */
  bachelor?: boolean;
  /** World `wild_horse_range` POI the herd anchors on (DECISIONS D34), if any. */
  poi?: string;
}

/** §d.9 wild herd placement. Donkey herds use the donkey founder (no colour genetics in v1). */
export const WILD_HERDS: HerdDef[] = [
  { id: 'herd_lonesome_main', region: 'big_lonesome', pool: { mustang: 0.7, paint_horse: 0.2, quarter_horse: 0.1 }, size: [10, 14], respawn_days: 2, poi: 'lonesome_mustang_range' },
  { id: 'herd_lonesome_bachelors', region: 'big_lonesome', pool: { mustang: 0.6, quarter_horse: 0.4 }, size: [3, 5], respawn_days: 2, bachelor: true, poi: 'thumb_meadows_range' },
  { id: 'herd_scorch_duns', region: 'the_scorch', pool: { mustang: 1 }, size: [5, 8], respawn_days: 3, poi: 'sulky_flats_mustang_range' },
  { id: 'herd_scorch_painted', region: 'the_scorch', pool: { paint_horse: 0.6, mustang: 0.4 }, size: [5, 7], respawn_days: 3, poi: 'bluster_bench_range' },
  { id: 'herd_hollerhorn_spotted', region: 'hollerhorn_mountains', pool: { appaloosa: 0.6, canadian_horse: 0.4 }, size: [4, 6], respawn_days: 3, poi: 'high_meadow_range' },
  { id: 'herd_whisperpines_north', region: 'the_whisperpines', pool: { canadian_horse: 0.5, mustang: 0.5 }, size: [4, 7], respawn_days: 3, poi: 'pine_shadow_range' },
  { id: 'herd_bayou_crackers', region: 'mudcat_bayou', pool: { florida_cracker: 1 }, size: [4, 6], respawn_days: 3, poi: 'marsh_pony_range' },
  { id: 'herd_hollows_strays', region: 'hickory_hollows', pool: { morgan: 0.5, mustang: 0.5 }, size: [3, 5], respawn_days: 4, poi: 'ridge_runner_range' },
  { id: 'herd_scorch_burros', region: 'the_scorch', pool: { donkey: 1 }, size: [3, 5], respawn_days: 2 },
  { id: 'herd_buttermilk_carriage', region: 'buttermilk_valley', pool: { standardbred: 0.5, american_saddlebred: 0.3, morgan: 0.2 }, size: [4, 7], respawn_days: 3, poi: 'runaway_carriage_horse_range' },
  { id: 'herd_delta_isle_ponies', region: 'the_gilded_delta', pool: { florida_cracker: 0.7, shetland_pony: 0.3 }, size: [5, 8], respawn_days: 3, poi: 'barrier_isle_ponies' },
];

export interface LegendDef {
  id: string;
  name: string;
  region: string;
  /** Breed pool for everything the doc does not fix ("the rest comes from the regional pool"). */
  pool: Record<string, number>;
  /** Number of individuals (the Lantern Mares are a herd of 3). */
  members: number;
  sex: 'male' | 'female' | null;
  /** Fixed genes from the doc's table. */
  fixed: Record<string, [string, string]>;
  /**
   * Genes we also fix so the horse always shows the doc's "Look" column (e.g. black needs E/- a/a and no dilutions).
   * Locus ids listed in `plain` are set to their plain (no-effect) allele.
   */
  look_fixed: Record<string, [string, string]>;
  plain: string[];
  /** Polygenic G constraints: exact value or minimum. */
  poly: Record<string, { exact?: number; min?: number }>;
}

const ALL_WHITE_AND_DILUTION = ['cream', 'dun', 'champagne', 'silver', 'grey', 'roan', 'tobiano', 'frame', 'kit', 'splash', 'leopard'];
const without = (xs: string[], ...drop: string[]) => xs.filter((x) => !drop.includes(x));

/** §h.11 legendary wild bloodlines. */
export const LEGENDS: LegendDef[] = [
  {
    id: 'legend_thunderbelly',
    name: 'Old Thunderbelly',
    region: 'big_lonesome',
    pool: { mustang: 1 },
    members: 1,
    sex: 'male',
    fixed: {
      extension: ['extension_black', 'extension_black'],
      agouti: ['agouti_black', 'agouti_black'],
      tobiano: ['tobiano_to', 'tobiano_to'],
      stoneheart: ['stoneheart_r', 'stoneheart_r'],
      mstn: ['mstn_c', 'mstn_c'],
    },
    look_fixed: {},
    plain: without(ALL_WHITE_AND_DILUTION, 'tobiano'),
    poly: { speed: { min: 18 } },
  },
  {
    id: 'legend_lantern_mares',
    name: 'The Lantern Mares',
    region: 'hollerhorn_mountains',
    pool: { canadian_horse: 0.5, appaloosa: 0.5 },
    members: 3,
    sex: 'female',
    fixed: {
      silver: ['silver_z', 'silver_z'],
      roan: ['roan_rn', 'roan_none'],
      owl_eye: ['owl_eye_r', 'owl_eye_r'],
    },
    look_fixed: { extension: ['extension_black', 'extension_black'], agouti: ['agouti_black', 'agouti_black'] },
    plain: without(ALL_WHITE_AND_DILUTION, 'silver', 'roan'),
    poly: {},
  },
  {
    id: 'legend_dust_devil',
    name: 'The Dust Devil',
    region: 'the_scorch',
    pool: { mustang: 1 },
    members: 1,
    sex: 'male',
    fixed: {
      dun: ['dun_dun', 'dun_dun'],
      cream: ['cream_cream', 'cream_none'],
      sheen: ['sheen_r', 'sheen_r'],
      bellows: ['bellows_r', 'bellows_r'],
    },
    look_fixed: { extension: ['extension_black', 'extension_black'], agouti: ['agouti_bay', 'agouti_bay'] },
    plain: without(ALL_WHITE_AND_DILUTION, 'dun', 'cream'),
    poly: { stamina: { min: 18 } },
  },
  {
    id: 'legend_widow_fog',
    name: 'Widow Fog',
    region: 'mudcat_bayou',
    pool: { florida_cracker: 1 },
    members: 1,
    sex: 'female',
    fixed: {
      grey: ['grey_g', 'grey_none'],
      leopard: ['leopard_lp', 'leopard_lp'],
      patn1: ['patn1_patn1', 'patn1_patn1'],
      ironfoot: ['ironfoot_r', 'ironfoot_r'],
    },
    look_fixed: {},
    plain: ['tobiano', 'frame', 'kit', 'splash', 'roan'],
    poly: {},
  },
  {
    id: 'legend_bankers_folly',
    name: "The Banker's Folly",
    region: 'the_gilded_delta',
    pool: { thoroughbred: 1 },
    members: 1,
    sex: 'male',
    fixed: {
      kit: ['kit_sb1', 'kit_n'],
      glass_wind: ['glass_wind_r', 'glass_wind_n'],
    },
    look_fixed: { extension: ['extension_red', 'extension_red'] },
    plain: without(ALL_WHITE_AND_DILUTION, 'kit'),
    poly: { speed: { exact: 20 } },
  },
  {
    id: 'legend_sawdust',
    name: 'Sawdust',
    region: 'the_whisperpines',
    pool: { mustang: 0.5, clydesdale: 0.5 },
    members: 1,
    sex: 'male',
    fixed: {
      roan: ['roan_rn', 'roan_none'],
      ironfoot: ['ironfoot_r', 'ironfoot_n'],
    },
    look_fixed: { extension: ['extension_black', 'extension_black'], agouti: ['agouti_bay', 'agouti_bay'] },
    plain: without(ALL_WHITE_AND_DILUTION, 'roan'),
    poly: { strength: { exact: 19 }, height: { exact: 18 } },
  },
];

/**
 * Donkey polygenic plus-allele frequencies, from the prose `stat_rule` of breeds.json other_mounts.donkey
 * (conformation is not given: 0.5; height is not given: 0.12, which puts the mean height near the 1.15 m typical).
 */
export const DONKEY_PLUS_FREQ: Record<string, number> = {
  speed: 0.15,
  acceleration: 0.3,
  stamina: 0.8,
  agility: 0.55,
  strength: 0.6,
  constitution: 0.9,
  courage: 0.75,
  calmness: 0.7,
  willingness: 0.3,
  conformation: 0.5,
  height: 0.12,
  white_marking: 0.2,
  pattern_mod: 0.5,
};

/** §h.9 horse doctor services (price hooks in dollars; systems owns final prices). */
export interface DoctorService {
  id: 'single_locus' | 'colour_panel' | 'health_panel' | 'performance_appraisal' | 'treat_reading';
  price_usd: number;
}
export const DOCTOR_SERVICES: DoctorService[] = [
  { id: 'single_locus', price_usd: 5 },
  { id: 'colour_panel', price_usd: 40 },
  { id: 'health_panel', price_usd: 25 },
  { id: 'performance_appraisal', price_usd: 30 },
  { id: 'treat_reading', price_usd: 3 },
];
/** Loci revealed by the health panel (frame, kit, leopard, and the two deleterious specials). */
export const HEALTH_PANEL_LOCI = ['frame', 'kit', 'leopard', 'wobble', 'glass_wind'];

/**
 * A story horse template for `grant_horse(template_id)` (§i.2). The rest of the genome is drawn from the breed's
 * founder frequencies with key `template|{id}`. Proposed data home: data/horses/templates.json (an array of these);
 * story owns the choices, horses owns the format (DECISIONS gaps).
 */
export interface HorseTemplate {
  id: string;
  name: string;
  /** Registered name on the papers, if any. */
  registered_name?: string;
  breed: string;
  sex: 'male' | 'female';
  papered: boolean;
  /** Age in game days when granted (Biscuit: 21, about 8 years). */
  age_days: number;
  /** Fixed genotypes (locus id -> two allele ids). Loci listed in `plain` get their no-effect allele. */
  fixed: Record<string, [string, string]>;
  plain?: string[];
  /** Polygenic G constraints (exact or minimum plus-allele count). */
  poly?: Record<string, { exact?: number; min?: number }>;
  /** Exact genetic scores (0..100), reached by setting the stored z_env (e.g. courage 55). */
  scores?: Record<string, number>;
  /** Required birth face / leg markings; white_marking is set to hit them. */
  face?: string;
  legs?: string;
  bond_level?: number;
  favourite_treat?: string;
}

/** Biscuit, the starter horse (DECISIONS D31, §i.2). */
export const HORSE_TEMPLATES: HorseTemplate[] = [
  {
    id: 'horse_biscuit',
    name: 'Biscuit',
    registered_name: "Harrowgate's Imperial Consequence",
    breed: 'akhal_teke',
    sex: 'female',
    papered: true,
    age_days: 21,
    fixed: {
      extension: ['extension_red', 'extension_red'],
      cream: ['cream_cream', 'cream_none'],
      sheen: ['sheen_r', 'sheen_r'],
      grey: ['grey_none', 'grey_none'],
    },
    plain: ['dun', 'champagne', 'tobiano', 'frame', 'kit', 'splash', 'leopard', 'roan'],
    poly: { speed: { min: 15 }, stamina: { min: 16 } },
    scores: { courage: 55, calmness: 35 },
    face: 'star',
    legs: 'none',
    bond_level: 3,
    favourite_treat: 'sugar_cube',
  },
];
