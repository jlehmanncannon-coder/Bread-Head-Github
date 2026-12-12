/**
 * The horse record (design/horses.md §h.10 "Save record"): plain JSON, stores the genome explicitly
 * so allele-frequency patches never change existing horses. Plus age and growth-stage helpers (§h.11).
 */
import type { GeneticsData, GrowthStageDef } from './data';
import type { Genome } from './genome';
import type { HorseKnowledge } from './knowledge';
import type { TraitId } from './polygenic';

export type Sex = 'male' | 'female';
export type Species = 'horse' | 'mule' | 'hinny' | 'donkey';
export type OriginKind = 'bred' | 'founder' | 'wild' | 'legendary' | 'shop' | 'stud' | 'npc_foal' | 'reward';

export const TREATS = ['apple', 'carrot', 'sugar_cube', 'peppermint', 'oat_cake', 'molasses_lick'] as const;
export type Treat = (typeof TREATS)[number];

export interface HorseOrigin {
  kind: OriginKind;
  /** Wild herd id: two members of the same herd are founders with kinship 0.0625. */
  herd_id?: string;
  /** Legendary bloodline id: two members have kinship 0.125. */
  bloodline_id?: string;
  /** Registered with papers (3-generation pedigree). Bred-by-you horses with tests count as papered for value. */
  papered: boolean;
}

export interface TrainingState {
  /** Training points per trait, 0..12 (groundwork included). */
  points: Partial<Record<TraitId, number>>;
  /** XP toward the next point per trait. */
  xp: Partial<Record<TraitId, number>>;
  /** Points that came from foal groundwork (capped at 3 per trait). */
  groundwork: Partial<Record<TraitId, number>>;
  /** Hoof-care tolerance from "pick up feet" groundwork, 0..3: the farrier is cheaper. */
  hoof_tolerance: number;
  /** Game day of the last groundwork session (once per game day per foal). */
  last_groundwork_day?: number;
}

export interface HorseCondition {
  /** 0..100 */
  hunger: number;
  /** 0..100 */
  clean: number;
  /** 0..100 */
  hooves: number;
  /** 0..1 */
  energy: number;
}

export interface CompetitionRecord {
  event_id: string;
  day: number;
  place: number;
  field: number;
  prize_cents: number;
  major: boolean;
}

export interface HorseRecords {
  races: CompetitionRecord[];
  shows: CompetitionRecord[];
  foals: string[];
}

export interface HorseRecord {
  uid: string;
  name: string;
  species: Species;
  sex: Sex;
  /** Breed composition: breed id -> fraction (sums to 1). A purebred is { thoroughbred: 1 }. */
  breed: Record<string, number>;
  /** Game day of birth (fractional). Age in game days = now_day - birth_day. */
  birth_day: number;
  sire_uid: string | null;
  dam_uid: string | null;
  cross_key: string | null;
  origin: HorseOrigin;
  genome: Genome;
  knowledge?: HorseKnowledge;
  training: TrainingState;
  condition: HorseCondition;
  bond_xp: number;
  /**
   * Shine 0..1 (§f, DECISIONS D31): (0.35 + 0.65 [metallic]) x cleanliness/100, x1.1 while Glossy, cap 1.
   * A cached condition value (not genetics) for the Cover system; refresh with updateShine() when cleanliness changes.
   */
  shine?: number;
  favourite_treat: Treat;
  /** e.g. 'sport' (visible coat mutation), 'stolen', 'raised_by_player'. */
  flags: string[];
  records: HorseRecords;
}

export const emptyTraining = (): TrainingState => ({ points: {}, xp: {}, groundwork: {}, hoof_tolerance: 0 });
export const freshCondition = (): HorseCondition => ({ hunger: 100, clean: 100, hooves: 100, energy: 1 });
export const emptyRecords = (): HorseRecords => ({ races: [], shows: [], foals: [] });

export const ageDays = (h: Pick<HorseRecord, 'birth_day'>, nowDay: number): number => Math.max(0, nowDay - h.birth_day);

/** The growth stage at an age (genetics.json growth.stages). */
export function growthStage(gen: GeneticsData, age: number): GrowthStageDef {
  const stages = gen.growth.stages;
  for (const s of stages) if (age >= s.from_day && (s.to_day === null || age < s.to_day)) return s;
  return stages[stages.length - 1]!;
}

/** Display breed: the single breed id when >= 0.875 of one breed, else 'mixed'. */
export function breedTag(h: Pick<HorseRecord, 'breed'>): string {
  let best = 'mixed';
  let bestF = 0;
  for (const [b, f] of Object.entries(h.breed)) if (f > bestF) [best, bestF] = [b, f];
  return bestF >= 0.875 ? best : 'mixed';
}

/** Foal breed composition: the mean of the parents'. */
export function mixBreeds(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(a)) out[k] = (out[k] ?? 0) + v / 2;
  for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 0) + v / 2;
  return out;
}

/** Bond level from XP (§e.1 thresholds 0/100/300/700/1400/2500). The horse module owns bond; this is a read helper. */
export const BOND_THRESHOLDS = [0, 100, 300, 700, 1400, 2500];
export function bondLevel(xp: number): number {
  let lvl = 0;
  BOND_THRESHOLDS.forEach((thr, i) => {
    if (xp >= thr) lvl = i;
  });
  return lvl;
}

/** Shine (§f): (0.35 + 0.65 x [finish == metallic]) x cleanliness / 100, x1.1 while Glossy, capped at 1. */
export function shineValue(metallic: boolean, cleanliness: number, glossy = false): number {
  return Math.min(1, (0.35 + (metallic ? 0.65 : 0)) * (cleanliness / 100) * (glossy ? 1.1 : 1));
}
