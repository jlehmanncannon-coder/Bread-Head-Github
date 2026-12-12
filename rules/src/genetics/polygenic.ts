/**
 * Polygenic traits (design/horses.md §h.6): G = plus alleles over 10 loci x 2 slots,
 * score = clamp(5 * (G + z_env * sd_env), 0, 100). Breeder's equation helpers and exact foal-G distributions.
 */
import type { GeneticsTables, PolygenicTraitDef } from './data';
import { polySlot, traitG, type Genome } from './genome';

export const TRAIT_IDS = [
  'speed',
  'acceleration',
  'stamina',
  'agility',
  'strength',
  'constitution',
  'courage',
  'calmness',
  'willingness',
  'conformation',
  'height',
  'white_marking',
  'pattern_mod',
] as const;
export type TraitId = (typeof TRAIT_IDS)[number];
export type TraitScores = Record<TraitId, number>;

export function traitDef(t: GeneticsTables, id: string): PolygenicTraitDef {
  const i = t.traitIndex[id];
  if (i === undefined) throw new Error(`unknown trait ${id}`);
  return t.traits[i]!;
}

/** The genetic score of one trait, before age, inbreeding, training and bond. */
export function geneticScore(t: GeneticsTables, g: Genome, traitId: string): number {
  const i = t.traitIndex[traitId]!;
  const tr = t.traits[i]!;
  const v = tr.score_points_per_plus_allele * (traitG(g, i) + g.z_env[i]! * tr.environment_sd_allele_units);
  return Math.min(100, Math.max(0, v));
}

export function geneticScores(t: GeneticsTables, g: Genome): TraitScores {
  const out = {} as TraitScores;
  for (const tr of t.traits) out[tr.id as TraitId] = geneticScore(t, g, tr.id);
  return out;
}

/** Inbreeding depression in score points: depression_points_at_F_0.25 * F / 0.25. */
export function inbreedingPenalty(tr: PolygenicTraitDef, F: number): number {
  return (tr.inbreeding_depression_points_at_f_0_25 * F) / 0.25;
}

/** Genetic variance in allele units at plus frequency p over 20 slots (5 at p = 0.5). */
export const geneticVariance = (p: number, slots = 20): number => slots * p * (1 - p);

/** Population mean score at plus frequency p (before clamping). */
export const populationMeanScore = (tr: PolygenicTraitDef, p: number): number => tr.score_points_per_plus_allele * 2 * tr.loci_count * p;

/** Breeder's equation with phenotypes only: pop_mean + h2 * (midparent - pop_mean). */
export function breedersEquation(tr: PolygenicTraitDef, popMean: number, sireScore: number, damScore: number): number {
  return popMean + tr.heritability_h2 * ((sireScore + damScore) / 2 - popMean);
}

/**
 * Probability that one parent transmits a plus allele at each locus of a trait: 0, 0.5 or 1 for a known genome.
 */
export function transmitProbs(g: Genome, traitIndex: number, lociCount = 10): number[] {
  const m = g.poly[traitIndex]!;
  const out: number[] = [];
  for (let i = 0; i < lociCount; i++) out.push((polySlot(m, i, 0) + polySlot(m, i, 1)) / 2);
  return out;
}

/**
 * Exact distribution of the foal's G (index = G, 0..20) from per-slot plus probabilities
 * (sire's 10 transmit probs then dam's 10), ignoring the 0.2% mutation flips.
 */
export function foalGDistribution(slotProbs: number[]): number[] {
  let dist = [1];
  for (const p of slotProbs) {
    const next = new Array(dist.length + 1).fill(0);
    dist.forEach((q, k) => {
      next[k] += q * (1 - p);
      next[k + 1] += q * p;
    });
    dist = next;
  }
  return dist;
}

/** Standard normal CDF (Abramowitz-Stegun 7.1.26 erf, |error| < 1.5e-7). */
export function normCdf(x: number): number {
  const z = Math.abs(x) / Math.SQRT2;
  const tt = 1 / (1 + 0.3275911 * z);
  const y = 1 - ((((1.061405429 * tt - 1.453152027) * tt + 1.421413741) * tt - 0.284496736) * tt + 0.254829592) * tt * Math.exp(-z * z);
  return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}

/** P(lo <= score < hi) for score = clamp(5 (G + z sd), 0, 100), G ~ gDist, z ~ N(0,1), after subtracting `shift` points. */
export function scoreBandProbability(tr: PolygenicTraitDef, gDist: number[], lo: number, hi: number, shift = 0): number {
  const pts = tr.score_points_per_plus_allele;
  const sd = tr.environment_sd_allele_units;
  let p = 0;
  gDist.forEach((q, G) => {
    if (q === 0) return;
    // unclamped s = pts*(G + z sd) - shift, clamped to [0,100]; P(clamped < x) = P(s < x) for 0 < x <= 100.
    const below = (x: number) => (x > 100 ? 1 : x <= 0 ? 0 : normCdf(((x + shift) / pts - G) / sd));
    p += q * (below(hi) - below(lo));
  });
  return p;
}
