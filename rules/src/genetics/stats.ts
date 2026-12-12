/**
 * Genes + age + inbreeding + training + bond + tack + condition -> final stats (design/horses.md §f, §b.1-§b.6,
 * §d.3, §d.4, §d.6, §h.5-§h.7, §j). The result, `HorseStats`, is the plain object the horse-locomotion module
 * consumes. Values are base values before surface, slope, weather and current-gait effects, which locomotion applies.
 */
import { clamp } from '../core';
import type { GeneticsTables, OtherMountDef, TackData, TackItem } from './data';
import { countAllele, genotypeKey, pairAt } from './genome';
import { ageDays, bondLevel, growthStage, shineValue, type HorseRecord, type Species } from './horse';
import { ageYears } from './phenotype';
import { geneticScores, inbreedingPenalty, TRAIT_IDS, type TraitId, type TraitScores } from './polygenic';
import { stackTack, tackAdd, tackMult, type TackStack } from './tack';

export type Temperament = 'bold' | 'calm' | 'hot' | 'wary' | 'gentle' | 'cheeky' | 'willing' | 'spirited' | 'steady';

/** The shape the horse-locomotion module consumes. All speeds m/s, masses kg, forces N, times s. */
export interface HorseStats {
  species: Species;
  age_days: number;
  age_years: number;
  stage: string;
  rideable: boolean;
  follows_dam: boolean;
  /** Visual scale of the growing body (genetics.json growth stages). */
  body_scale: number;
  /** Inbreeding coefficient used. */
  F: number;
  bond_level: number;
  /** Genetic scores 0..100 (hybrid vigour +8 included for mules and hinnies). */
  genetic: TraitScores;
  /** score_eff = clamp(genetic * age_mult - inbreeding_pen + training + bond_bonus, 0, 110). */
  effective: TraitScores;
  /** Adult withers height and the current one (adult x body_scale). */
  height_m: number;
  current_height_m: number;
  mass_kg: number;
  walk_mps: number;
  trot_mps: number;
  /** 0 when the horse cannot amble (DMRT1 C/C). */
  amble_mps: number;
  amble_quality: number;
  canter_mps: number;
  gallop_mps: number;
  /** gallop x 1.10 */
  push_mps: number;
  k_size: number;
  k_mass: number;
  k_mstn: number;
  k_tack: number;
  k_cond: number;
  /** A0 before the surface factor; a_up(v) = A0 * (1 - accel_topspeed_falloff * v / gallop_mps). */
  accel_a0_mps2: number;
  accel_topspeed_falloff: number;
  /** S_max with the current energy: (100 + stamina) * mstn * special * (0.70 + 0.35 * energy). */
  stamina_max: number;
  /** S_max ignoring energy, i.e. (100 + stamina) * mstn * special. */
  stamina_pool: number;
  /** Multiplies all regen (bellows 1.3 x tack). */
  stamina_regen_mult: number;
  /** Multiplies gallop and push drain: tack stamina_drain_mult x glass_wind 1.25. */
  stamina_drain_mult: number;
  stamina_drain_mult_hot: number;
  stamina_drain_mult_cold: number;
  /** (0.85 + 0.003 agility) * mass factor * wobble * tack turn; multiplies omega_max per gait. */
  handling_mult: number;
  turn_response_tau_s: number;
  brake_decel_mult: number;
  skid_stamina_cost: number;
  max_jump_height_m: number;
  /** max_gap = min(v * 0.55, max_gap_cap_m) */
  max_gap_cap_m: number;
  surface_speed_mult: Record<string, number>;
  surface_grip_mult: Record<string, number>;
  /** Highest slope the animal will climb (40 horse, 48 mule and hinny, 50 donkey). */
  max_slope_deg: number;
  refuses_unsafe_terrain: boolean;
  hp_max: number;
  carry_kg: number;
  pull_n: number;
  /** clamp(1.5 - 0.01 (0.5 courage + 0.5 calmness), 0.5, 1.5) with effective scores. */
  k_temp: number;
  /** Fear multiplier at night: 1.25 x MCOA x CSNB, or 1.0 with Owl-Eyed. */
  k_night: number;
  /** null = no cap; CSNB caps at 6.5 m/s at night unless Owl-Eyed. */
  night_speed_cap_mps: number | null;
  gunfire_fear_mult: number;
  /** Tack spook multiplier (blinkers 0.85) x species fear multiplier (mule 0.7, donkey 0.6). */
  spook_fear_mult: number;
  rider_throw_resist_add: number;
  /** Bond XP multiplier: (0.7 + 0.006 willingness) x tack bond_gain_mult x condition (0.9 + 0.1 c). */
  bond_gain_mult: number;
  training_rate_mult: number;
  temperament: Temperament;
  hoof_wear_mult: number;
  fall_damage_mult: number;
  /** 0..1, mean(hunger, clean, hooves)/100 x 0.5 + energy x 0.5 */
  condition: number;
  fertility: number;
  mstn: string;
  dmrt1: string;
  /** Expressed special traits (homozygous recessive), e.g. ['ironfoot']. */
  special_traits: string[];
  /** Health conditions in effect: 'mcoa', 'csnb', 'grey_melanoma'. */
  health_conditions: string[];
  rider_allowed: boolean;
  /** Shine 0..1 (Cover hook): metallic finish and cleanliness (x1.1 while Glossy). */
  shine: number;
  tack: TackStack;
}

export interface StatsInput {
  horse: Pick<HorseRecord, 'genome' | 'birth_day' | 'training' | 'condition' | 'species' | 'sex' | 'bond_xp'>;
  nowDay: number;
  /** Inbreeding coefficient of this horse (from kinship.inbreedingCoefficient). */
  F?: number;
  /** Overrides the level derived from horse.bond_xp. */
  bondLevel?: number;
  tack?: readonly (TackItem & { broken?: boolean })[];
  tackCaps?: TackData['loadout_caps'];
  /** breeds.json other_mounts, for mule / hinny / donkey modifiers. */
  otherMounts?: OtherMountDef[];
  /** The Glossy care buff (shine x1.1). */
  glossy?: boolean;
}

/** Stat maturity multiplier (§f): 0.80 before day 5, rising to 1.00 at day 8; veteran decline for speed/accel/stamina. */
export function ageMultiplier(trait: string, day: number): number {
  let m = day < 5 ? 0.8 : day < 8 ? 0.8 + (0.2 * (day - 5)) / 3 : 1;
  if (day > 60 && (trait === 'speed' || trait === 'acceleration' || trait === 'stamina')) m *= Math.max(0.85, 1 - 0.0025 * (day - 60));
  return m;
}

export function temperamentLabel(courage: number, calmness: number, willingness: number): Temperament {
  if (courage >= 70 && calmness >= 50) return 'bold';
  if (calmness >= 75) return 'calm';
  if (calmness < 35) return 'hot';
  if (courage < 45 && calmness < 55) return 'wary';
  if (calmness >= 60 && willingness >= 65) return 'gentle';
  if (willingness < 40) return 'cheeky';
  if (willingness >= 70) return 'willing';
  if (courage >= 55 && calmness < 50) return 'spirited';
  return 'steady';
}

/** Fertility (§f, genetics.json reproduction): clamp(0.7 + 0.004 constitution - age_penalty, 0.3, 1.1). */
export function fertility(constitution: number, years: number, opts: { retiredStallion?: boolean; sterile?: boolean } = {}): number {
  if (opts.sterile) return 0;
  const agePenalty = years < 15 ? 0 : 0.03 * (years - 15);
  const f = clamp(0.7 + 0.004 * constitution - agePenalty, 0.3, 1.1);
  return opts.retiredStallion ? f * 0.6 : f;
}

/** Conception chance (§h.11): 0.85 x fert_mare x fert_stallion x max(0.2, 1 - 1.2 F) (x 0.5 for hinny crosses). */
export function conceptionChance(base: number, fertMare: number, fertStallion: number, F: number, hinny = false): number {
  return base * fertMare * fertStallion * Math.max(0.2, 1 - 1.2 * F) * (hinny ? 0.5 : 1);
}

/** k_size = clamp(0.55 + 0.30 H, 0.80, 1.00) (§b.1) */
export const kSize = (heightM: number): number => clamp(0.55 + 0.3 * heightM, 0.8, 1.0);
/** k_mass = clamp(1.0 - 0.00025 (m - 550), 0.85, 1.03) (§b.1) */
export const kMass = (massKg: number): number => clamp(1.0 - 0.00025 * (massKg - 550), 0.85, 1.03);
/** Gallop before multipliers: 11.5 + 0.055 s (§b.1) */
export const gallopBaseMps = (speedScore: number): number => 11.5 + 0.055 * speedScore;
/** withers height from the height score (§f): 0.9 + 1.05 * score / 100 */
export const heightFromScore = (score: number): number => 0.9 + (1.05 * score) / 100;

export const conditionValue = (c: HorseRecord['condition']): number => ((c.hunger + c.clean + c.hooves) / 3 / 100) * 0.5 + c.energy * 0.5;

function genotypeEffects(t: GeneticsTables, locusId: string, pair: readonly [number, number]): Record<string, number | string> {
  const def = t.gen.performance_loci.find((l) => l.id === locusId)!;
  const L = t.locus[locusId]!;
  const [a, b] = pair[0] <= pair[1] ? pair : [pair[1], pair[0]];
  const sym = (i: number) => def.alleles[i]!.symbol ?? L.alleles[i]!;
  return def.genotype_effects?.[`${sym(a)}/${sym(b)}`] ?? {};
}

const num = (v: unknown, d: number): number => (typeof v === 'number' ? v : d);

export function deriveStats(t: GeneticsTables, input: StatsInput): HorseStats {
  const h = input.horse;
  const g = h.genome;
  const day = ageDays(h, input.nowDay);
  const years = ageYears(day);
  const stage = growthStage(t.gen, day);
  const F = input.F ?? 0;
  const bond = Math.min(input.bondLevel ?? bondLevel(h.bond_xp ?? 0), 5);
  const mount = input.otherMounts?.find((m) => m.species === h.species);
  const hybrid = h.species === 'mule' || h.species === 'hinny';
  const tack = stackTack(input.tack ?? [], input.tackCaps);

  const genetic = geneticScores(t, g);
  if (hybrid) for (const k of TRAIT_IDS) genetic[k] = clamp(genetic[k] + 8, 0, 100);
  const effective = {} as TraitScores;
  for (const tr of t.traits) {
    const id = tr.id as TraitId;
    const training = h.training?.points?.[id] ?? 0;
    const bondBonus = id === 'courage' || id === 'calmness' ? bond : 0;
    effective[id] = clamp(genetic[id] * ageMultiplier(id, day) - inbreedingPenalty(tr, F) + training + bondBonus, 0, 110);
  }
  // Size is set by the adult genetic height (minus inbreeding); growth shows through body_scale.
  const heightScore = clamp(genetic.height - inbreedingPenalty(t.traits[t.traitIndex['height']!]!, F), 0, 100);
  const height_m = heightFromScore(heightScore);
  const s = effective;
  const mass_kg = 550 * Math.pow(height_m / 1.6, 2.5) * (0.9 + 0.002 * s.strength);

  const expressed = t.specialLoci.filter((L) => countAllele(t, g, L.id, L.alleles[1]!) === 2).map((L) => L.id);
  const has = (id: string) => expressed.includes(id);
  const special = (key: string, d = 1): number => {
    let m = d;
    for (const def of t.gen.special_trait_loci) if (has(def.id)) m *= num(def.effect[key], 1);
    return m;
  };

  const mstnPair = pairAt(t, g, 'mstn');
  const dmrtPair = pairAt(t, g, 'dmrt1');
  const mstn = genotypeEffects(t, 'mstn', mstnPair);
  const dmrt = genotypeEffects(t, 'dmrt1', dmrtPair);

  const condition = conditionValue(h.condition);
  const k_size = kSize(height_m);
  const k_mass = kMass(mass_kg);
  const k_mstn = num(mstn['gallop_speed_mult'], 1);
  const k_tack = tackMult(tack, 'gallop_speed_mult');
  const k_cond = 0.925 + 0.075 * condition;
  const speciesGallop = mount?.modifiers.gallop_speed_mult ?? 1;
  const gallop_mps = gallopBaseMps(s.speed) * k_size * k_mass * k_mstn * k_tack * k_cond * speciesGallop;
  const amble_quality = num(dmrt['amble_quality'], 0);

  const stamina_pool = (100 + s.stamina) * num(mstn['stamina_pool_mult'], 1) * special('stamina_pool_mult');
  const wobble = special('handling_mult');
  const handling_mult = (0.85 + 0.003 * s.agility) * (1 - 0.15 * clamp((mass_kg - 550) / 400, 0, 1)) * wobble * tackMult(tack, 'turn_rate_mult');
  let max_jump_height_m = (1.0 + 0.006 * s.agility) * special('max_jump_height_mult') + tackAdd(tack, 'jump_height_add_m');
  if (tack.max_jump_height_cap_m !== null) max_jump_height_m = Math.min(max_jump_height_m, tack.max_jump_height_cap_m);

  const health: string[] = [];
  const silverCount = countAllele(t, g, 'silver', 'silver_z');
  const csnb = countAllele(t, g, 'leopard', 'leopard_lp') === 2;
  const greyMelanoma = countAllele(t, g, 'grey', 'grey_g') > 0 && years >= 15;
  const hc = (id: string) => t.gen.health_conditions.find((c) => c.id === id);
  let k_night = 1.25;
  if (silverCount > 0) {
    health.push('mcoa');
    k_night *= num((silverCount === 2 ? hc('mcoa')?.effect_hom : hc('mcoa')?.effect_het)?.['night_fear_mult'], silverCount === 2 ? 1.15 : 1.05);
  }
  let night_speed_cap_mps: number | null = null;
  if (csnb) {
    health.push('csnb');
    k_night *= num(hc('csnb')?.effect_hom?.['night_fear_mult'], 1.4);
    night_speed_cap_mps = num(hc('csnb')?.effect_hom?.['night_speed_cap_mps'], 6.5);
  }
  if (has('owl_eye')) {
    k_night = 1.0;
    night_speed_cap_mps = null;
  }
  let hp_max = 150 + 1.5 * s.constitution + 0.1 * mass_kg;
  if (greyMelanoma) {
    health.push('grey_melanoma');
    hp_max *= num(hc('grey_melanoma')?.effect_het?.['max_health_mult'], 0.92);
  }
  const carry_kg = (0.2 * mass_kg * (0.8 + 0.004 * s.strength) + tackAdd(tack, 'carry_capacity_add_kg')) * (mount?.modifiers.carry_mult ?? 1);
  const pull_n = mass_kg * 9.81 * 0.1 * (0.6 + 0.008 * s.strength);
  const willingnessMult = 0.7 + 0.006 * s.willingness;
  const sterile = hybrid || (mount?.sterile ?? false);

  return {
    species: h.species,
    age_days: day,
    age_years: years,
    stage: stage.id,
    rideable: stage.rideable && tack.rider_allowed,
    follows_dam: stage.follows_dam,
    body_scale: stage.body_scale,
    F,
    bond_level: bond,
    genetic,
    effective,
    height_m,
    current_height_m: height_m * stage.body_scale,
    mass_kg,
    walk_mps: 1.6 + 0.004 * s.speed,
    trot_mps: 3.4 + 0.008 * s.speed,
    amble_mps: amble_quality > 0 ? (4.0 + 0.012 * s.speed) * (0.85 + 0.15 * amble_quality) : 0,
    amble_quality,
    canter_mps: 6.0 + 0.016 * s.speed,
    gallop_mps,
    push_mps: gallop_mps * 1.1,
    k_size,
    k_mass,
    k_mstn,
    k_tack,
    k_cond,
    accel_a0_mps2: (2.6 + 0.028 * s.acceleration) * num(mstn['accel_mult'], 1) * tackMult(tack, 'accel_mult'),
    accel_topspeed_falloff: 0.55,
    stamina_max: stamina_pool * (0.7 + 0.35 * h.condition.energy),
    stamina_pool,
    stamina_regen_mult: special('stamina_regen_mult') * tackMult(tack, 'stamina_regen_mult'),
    stamina_drain_mult: tackMult(tack, 'stamina_drain_mult') * special('gallop_drain_mult'),
    stamina_drain_mult_hot: tackMult(tack, 'stamina_drain_mult_hot'),
    stamina_drain_mult_cold: tackMult(tack, 'stamina_drain_mult_cold'),
    handling_mult,
    turn_response_tau_s: 0.1 * tackMult(tack, 'turn_response_tau_mult'),
    brake_decel_mult: tackMult(tack, 'brake_decel_mult'),
    skid_stamina_cost: 10 + tackAdd(tack, 'skid_stamina_cost_add'),
    max_jump_height_m,
    max_gap_cap_m: 4.0 + 0.04 * s.agility,
    surface_speed_mult: tack.surface_speed_mult,
    surface_grip_mult: tack.surface_grip_mult,
    max_slope_deg: mount?.modifiers.max_slope_deg ?? 40,
    refuses_unsafe_terrain: mount?.modifiers.refuses_unsafe_terrain ?? false,
    hp_max,
    carry_kg,
    pull_n,
    k_temp: clamp(1.5 - 0.01 * (0.5 * s.courage + 0.5 * s.calmness), 0.5, 1.5),
    k_night,
    night_speed_cap_mps,
    gunfire_fear_mult: special('gunfire_fear_mult'),
    spook_fear_mult: tackMult(tack, 'spook_fear_mult') * (mount?.modifiers.fear_mult ?? 1),
    rider_throw_resist_add: tackAdd(tack, 'rider_throw_resist_add'),
    bond_gain_mult: willingnessMult * tackMult(tack, 'bond_gain_mult') * (0.9 + 0.1 * condition),
    training_rate_mult: willingnessMult,
    temperament: temperamentLabel(s.courage, s.calmness, s.willingness),
    hoof_wear_mult: (1.2 - 0.004 * s.conformation) * special('hoof_wear_mult') * tackMult(tack, 'hoof_wear_mult'),
    fall_damage_mult: 1.1 - 0.002 * s.conformation,
    condition,
    fertility: fertility(s.constitution, years, { retiredStallion: h.sex === 'male' && stage.id === 'retired', sterile }),
    mstn: String(mstn['label'] ?? genotypeKey(mstnPair)),
    dmrt1: String(dmrt['label'] ?? genotypeKey(dmrtPair)),
    special_traits: expressed,
    health_conditions: health,
    rider_allowed: tack.rider_allowed,
    shine: shineValue(has('sheen'), h.condition.clean, input.glossy),
    tack,
  };
}

/** Refresh the cached `shine` on a record (call after cleanliness changes or the Glossy buff toggles). */
export function updateShine(t: GeneticsTables, h: HorseRecord, glossy = false): number {
  const metallic = countAllele(t, h.genome, 'sheen', 'sheen_r') === 2;
  h.shine = shineValue(metallic, h.condition.clean, glossy);
  return h.shine;
}
