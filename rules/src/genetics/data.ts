/**
 * Shapes of the parsed JSON under data/horses/ (genetics.json, coats.json, breeds.json, tack.json),
 * as far as this module reads them, plus `GeneticsTables`: the indexed form every other function takes.
 * Rule modules never load files: the caller parses the JSON and passes it in.
 */

export interface AlleleDef {
  id: string;
  symbol?: string;
  name?: string;
}

export interface LocusDef {
  id: string;
  symbol?: string;
  gene?: string;
  alleles: AlleleDef[];
  dominance_order?: string[];
  wild_default_freq?: Record<string, number>;
  genotype_effects?: Record<string, Record<string, number | string>>;
}

export interface SpecialLocusDef {
  id: string;
  kind: 'beneficial' | 'cosmetic' | 'deleterious';
  alleles: AlleleDef[];
  expressed_when: string;
  effect: Record<string, number | boolean | string>;
  display: string;
  wild_default_freq_recessive: number;
}

export interface PolygenicTraitDef {
  id: string;
  loci_count: number;
  score_points_per_plus_allele: number;
  heritability_h2: number;
  environment_sd_allele_units: number;
  inbreeding_depression_points_at_f_0_25: number;
  wild_default_plus_freq: number;
  drives?: string;
}

export interface GrowthStageDef {
  id: string;
  from_day: number;
  to_day: number | null;
  rideable: boolean;
  follows_dam: boolean;
  body_scale: number;
}

export interface GeneticsData {
  schema_version: number;
  coat_loci: LocusDef[];
  performance_loci: LocusDef[];
  special_trait_loci: SpecialLocusDef[];
  polygenic_traits: PolygenicTraitDef[];
  phenotype_rules: {
    cream_states: { cream_count: number; pearl_count: number; state: string }[];
    spotting: { weights: Record<string, number> };
    markings: {
      face_thresholds: [number, string][];
      leg_thresholds: [number, string][];
      face_order: string[];
      leg_order: string[];
      pattern_minimums: Record<string, { face?: string; legs?: string }>;
    };
    grey: {
      stage_ids: string[];
      thresholds_years_heterozygous: number[];
      homozygous_threshold_mult: number;
      homozygous_max_stage: string;
    };
  };
  non_viable: { id: string; genotype: Record<string, [string, string]> }[];
  health_conditions: { id: string; effect_het?: Record<string, number>; effect_hom?: Record<string, number>; display: string }[];
  mutation: {
    coat_locus_rate_per_gamete: number;
    coat_mutation_targets: Record<string, string>;
    performance_locus_rate_per_gamete: number;
    special_trait_rate_per_gamete: number;
    polygenic_flip_rate_per_locus_slot: number;
  };
  inbreeding: {
    founder_assumptions: {
      unpapered_bought: number;
      same_wild_herd_kinship: number;
      same_legendary_bloodline_kinship: number;
      pedigree_depth_limit_generations: number;
    };
    ui_warning_thresholds: { caution: number; warning: number; strong_warning: number };
  };
  reproduction: { base_conception_chance: number; sex_ratio_female: number };
  growth: {
    gestation_game_days: number;
    stages: GrowthStageDef[];
    breeding_min_age_days: number;
    mare_rest_after_foaling_days: number;
    stallion_covers_per_game_day: number;
  };
}

export interface ColourDef {
  id: string;
  display_name: string;
  genetic_basis: { base: string; cream_state: string; dun: boolean; champagne: boolean; silver_visible: boolean };
  recipe: Record<string, unknown>;
}
export interface CoatComponentDef {
  id: string;
  display_name: string;
  recipe?: Record<string, unknown>;
  layers?: Record<string, unknown>[];
}
export interface CoatsData {
  schema_version: number;
  render_order: string[];
  render_notes?: Record<string, unknown>;
  display_rules: {
    roan_colour_names: Record<string, string>;
  };
  colours: ColourDef[];
  patterns: CoatComponentDef[];
  face_markings: CoatComponentDef[];
  leg_markings: CoatComponentDef[];
  primitive_marks: CoatComponentDef[];
  grey_stages: CoatComponentDef[];
  finishes: CoatComponentDef[];
}

export interface BreedDef {
  id: string;
  display_name: string;
  species: string;
  height_m: { typical: number; min: number; max: number };
  temperament_tendency: string;
  uses?: string[];
  regions: string[];
  rarity: 'common' | 'uncommon' | 'rare' | 'very_rare';
  price_usd: { min: number; max: number };
  polygenic_plus_allele_freq: Record<string, number>;
  base_stat_ranges_score_p5_p95: Record<string, [number, number]>;
  coat_allele_freq: Record<string, Record<string, number>>;
  special_trait_recessive_freq: Record<string, number>;
}
export interface OtherMountDef {
  id: string;
  display_name: string;
  species: 'mule' | 'hinny' | 'donkey';
  sterile: boolean;
  height_m: { typical: number; min: number; max: number };
  regions: string[];
  rarity: string;
  price_usd: { min: number; max: number };
  modifiers: { gallop_speed_mult: number; max_slope_deg: number; carry_mult: number; fear_mult: number; refuses_unsafe_terrain: boolean };
}
export interface BreedsData {
  schema_version: number;
  breeds: BreedDef[];
  other_mounts: OtherMountDef[];
}

export interface TackItem {
  id: string;
  display_name?: string;
  price_usd?: number;
  mass_kg?: number;
  effects: Record<string, number | boolean | Record<string, number>>;
  weapon_slots_long?: number;
  starter?: boolean;
  [k: string]: unknown;
}
export interface TackData {
  loadout_caps: {
    gallop_speed_mult_max: number;
    stamina_drain_mult_min: number;
    turn_rate_mult_max: number;
    accel_mult_max: number;
    rider_throw_resist_add_max: number;
  };
  saddles: TackItem[];
  stirrups: TackItem[];
  bridles: TackItem[];
  blankets: TackItem[];
  saddlebags: TackItem[];
  horseshoes: TackItem[];
}

/** Which part of the genome a locus lives in. */
export type LocusPart = 'coat' | 'perf' | 'special';

export interface LocusInfo {
  id: string;
  part: LocusPart;
  /** Index inside its part (genome.coat[i], genome.perf[i], genome.special[i]). */
  index: number;
  /** Index across all 23 loci in save order (coat, perf, special). */
  globalIndex: number;
  alleles: string[];
  /** Default (wild / Territory) allele frequencies, by allele index. */
  wildFreq: number[];
  /** All unordered genotypes [i, j] with i <= j, in a fixed order. */
  genotypes: [number, number][];
}

/** Indexed view of genetics.json; build once with buildTables() and pass everywhere. */
export interface GeneticsTables {
  gen: GeneticsData;
  loci: LocusInfo[];
  locus: Record<string, LocusInfo>;
  coatLoci: LocusInfo[];
  perfLoci: LocusInfo[];
  specialLoci: LocusInfo[];
  traits: PolygenicTraitDef[];
  traitIndex: Record<string, number>;
  /** Allele id -> [locus id, allele index]. Allele ids are unique across the file. */
  allele: Record<string, [string, number]>;
}

export function buildTables(gen: GeneticsData): GeneticsTables {
  const loci: LocusInfo[] = [];
  const add = (defs: { id: string; alleles: AlleleDef[] }[], part: LocusPart, wild: (d: any, ids: string[]) => number[]) => {
    defs.forEach((d, index) => {
      const ids = d.alleles.map((a) => a.id);
      const genotypes: [number, number][] = [];
      for (let i = 0; i < ids.length; i++) for (let j = i; j < ids.length; j++) genotypes.push([i, j]);
      loci.push({ id: d.id, part, index, globalIndex: loci.length, alleles: ids, wildFreq: wild(d, ids), genotypes });
    });
  };
  const fromMap = (d: LocusDef, ids: string[]) => ids.map((a) => d.wild_default_freq?.[a] ?? 1 / ids.length);
  add(gen.coat_loci, 'coat', fromMap);
  add(gen.performance_loci, 'perf', fromMap);
  add(gen.special_trait_loci, 'special', (d: SpecialLocusDef) => [1 - d.wild_default_freq_recessive, d.wild_default_freq_recessive]);
  const locus: Record<string, LocusInfo> = {};
  const allele: Record<string, [string, number]> = {};
  for (const L of loci) {
    locus[L.id] = L;
    L.alleles.forEach((a, i) => (allele[a] = [L.id, i]));
  }
  const traitIndex: Record<string, number> = {};
  gen.polygenic_traits.forEach((t, i) => (traitIndex[t.id] = i));
  return {
    gen,
    loci,
    locus,
    coatLoci: loci.filter((l) => l.part === 'coat'),
    perfLoci: loci.filter((l) => l.part === 'perf'),
    specialLoci: loci.filter((l) => l.part === 'special'),
    traits: gen.polygenic_traits,
    traitIndex,
    allele,
  };
}

/** Allele index of an allele id at a locus; throws on unknown ids so data typos fail loudly. */
export function alleleIndex(t: GeneticsTables, locusId: string, alleleId: string): number {
  const i = t.locus[locusId]?.alleles.indexOf(alleleId) ?? -1;
  if (i < 0) throw new Error(`unknown allele ${alleleId} at locus ${locusId}`);
  return i;
}

/** Per-locus allele frequencies (by allele index) for a breed; loci the breed omits use the wild default. */
export function breedAlleleFreqs(t: GeneticsTables, breed: BreedDef | undefined): number[][] {
  return t.loci.map((L) => {
    if (!breed) return L.wildFreq.slice();
    if (L.part === 'special') {
      const r = breed.special_trait_recessive_freq[L.id];
      return r === undefined ? L.wildFreq.slice() : [1 - r, r];
    }
    const fr = breed.coat_allele_freq[L.id];
    return fr ? L.alleles.map((a) => fr[a] ?? 0) : L.wildFreq.slice();
  });
}

/** Plus-allele frequencies by trait index for a breed (wild default when absent). */
export function breedPlusFreqs(t: GeneticsTables, breed: BreedDef | undefined): number[] {
  return t.traits.map((tr) => breed?.polygenic_plus_allele_freq[tr.id] ?? tr.wild_default_plus_freq);
}

/** Mix several breeds' frequency tables by weight (used for mixed-breed priors and regional pools). */
export function mixFreqs(tables: { weight: number; locusFreqs: number[][]; plusFreqs: number[] }[]): { locusFreqs: number[][]; plusFreqs: number[] } {
  const total = tables.reduce((s, x) => s + x.weight, 0) || 1;
  const first = tables[0]!;
  const locusFreqs = first.locusFreqs.map((row, i) => row.map((_, j) => tables.reduce((s, x) => s + x.weight * x.locusFreqs[i]![j]!, 0) / total));
  const plusFreqs = first.plusFreqs.map((_, i) => tables.reduce((s, x) => s + x.weight * x.plusFreqs[i]!, 0) / total);
  return { locusFreqs, plusFreqs };
}
