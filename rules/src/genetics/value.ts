/**
 * Market value hook (design/horses.md §f; systems owns the final economy):
 *   value_usd = breed_price_mid * (0.5 + mean(speed, accel, stamina, agility, conformation)/100)^2
 *             * (1 + 0.15 * min(rarity_bits, 10) / 10 * 3) * age_mult_value * (1 + 0.03 * wins) * (1.2 if papered)
 * Mixed-breed horses use the composition-weighted mean price_mid of their breeds.
 */
import { clamp } from '../core';
import type { BreedsData, GeneticsTables } from './data';
import { rarityBits } from './forecast';
import { ageDays, growthStage, type HorseRecord } from './horse';
import { coatPhenotype } from './phenotype';
import { geneticScore, inbreedingPenalty } from './polygenic';

export const AGE_VALUE_MULT: Record<string, number> = { foal: 0.5, weanling: 0.6, yearling: 0.75, green: 0.9, prime: 1.0, veteran: 0.6, retired: 0.2 };
const VALUE_TRAITS = ['speed', 'acceleration', 'stamina', 'agility', 'conformation'];

export function breedPriceMid(breeds: BreedsData, breed: Record<string, number>): number {
  let total = 0;
  let w = 0;
  for (const [id, f] of Object.entries(breed)) {
    const b = breeds.breeds.find((x) => x.id === id) ?? breeds.other_mounts.find((x) => x.id === id);
    if (!b) continue;
    total += f * (b.price_usd.min + b.price_usd.max) / 2;
    w += f;
  }
  if (w > 0) return total / w;
  // unknown stock: the median breed mid
  const mids = breeds.breeds.map((b) => (b.price_usd.min + b.price_usd.max) / 2).sort((a, b) => a - b);
  return mids[Math.floor(mids.length / 2)]!;
}

/** Wins: first places in the horse's race and show records. */
export const winsOf = (h: HorseRecord): number => [...h.records.races, ...h.records.shows].filter((r) => r.place === 1).length;
export const majorWinsOf = (h: HorseRecord): number => [...h.records.races, ...h.records.shows].filter((r) => r.place === 1 && r.major).length;

export interface ValueInput {
  horse: HorseRecord;
  nowDay: number;
  F?: number;
  /** Papered: bred by you with tests, or bought with papers. Defaults to horse.origin.papered. */
  papered?: boolean;
  /** Wins by the horse's offspring (get-of-sire), for the retired-stallion bonus. */
  offspringWins?: number;
}

export interface ValueBreakdown {
  value_usd: number;
  value_cents: number;
  price_mid: number;
  stat_mean: number;
  rarity_bits: number;
  age_mult: number;
  wins: number;
  papered: boolean;
}

export function marketValue(t: GeneticsTables, breeds: BreedsData, i: ValueInput): ValueBreakdown {
  const h = i.horse;
  const F = i.F ?? 0;
  const scores = VALUE_TRAITS.map((id) => {
    const tr = t.traits[t.traitIndex[id]!]!;
    return clamp(geneticScore(t, h.genome, id) - inbreedingPenalty(tr, F) + (h.training.points[id as keyof typeof h.training.points] ?? 0), 0, 110);
  });
  const stat_mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  const birth = coatPhenotype(t, h.genome, 0);
  const rarity_bits = rarityBits(t, birth.colour, birth.pattern);
  const stage = growthStage(t.gen, ageDays(h, i.nowDay)).id;
  let age_mult = AGE_VALUE_MULT[stage] ?? 1;
  if (stage === 'retired' && h.sex === 'male' && (i.offspringWins ?? 0) > 0) age_mult *= 1.5;
  const wins = winsOf(h);
  const papered = i.papered ?? h.origin.papered;
  const price_mid = breedPriceMid(breeds, h.breed);
  const value_usd =
    price_mid * (0.5 + stat_mean / 100) ** 2 * (1 + ((0.15 * Math.min(rarity_bits, 10)) / 10) * 3) * age_mult * (1 + 0.03 * wins) * (papered ? 1.2 : 1);
  return { value_usd, value_cents: Math.round(value_usd * 100), price_mid, stat_mean, rarity_bits, age_mult, wins, papered };
}
