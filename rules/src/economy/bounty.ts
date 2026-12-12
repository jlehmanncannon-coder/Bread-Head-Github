/**
 * Bounty hunting (systems.md 11.8) and hunters delivered to a sheriff (8.6).
 * Posters: 3 concurrent targets per region, rerolled weekly, deterministic per (seed, region, week).
 */
import { Rng, seedFrom } from '../core';
import type { EconomyJson } from './data';

export type PosterTier = 'petty' | 'armed' | 'notorious';

export interface Poster {
  id: string;
  region: string;
  tier: PosterTier;
  reward_c: number;
  dead_or_alive: boolean;
  gimmick: string | null;
  claimed: boolean;
}

/** Tier mix on a board (assumed; the doc gives only tiers): notorious 0% in Ch1, 10% in Ch2, 25% after; armed to 55%; rest petty. */
export function generatePosters(bh: EconomyJson['bounty_hunting'], region: string, week: number, worldSeed: number, chapter = 1): Poster[] {
  const rng = new Rng(seedFrom(worldSeed, 'posters', region, week));
  const out: Poster[] = [];
  for (let i = 0; i < bh.concurrent_per_region; i++) {
    const roll = rng.next();
    const notoriousChance = chapter >= 3 ? 0.25 : chapter === 2 ? 0.1 : 0; // no hideout bosses in Chapter 1 (assumed)
    const tier: PosterTier = roll < notoriousChance ? 'notorious' : roll < 0.55 ? 'armed' : 'petty';
    const [lo, hi] = bh.tiers[tier];
    const reward_c = Math.round(rng.int(lo, hi) / 100) * 100; // whole dollars on a poster
    out.push({
      id: `poster_${region}_${week}_${i}`,
      region,
      tier,
      reward_c,
      dead_or_alive: rng.chance(0.3),
      gimmick: tier === 'notorious' || rng.chance(0.25) ? rng.pick(bh.gimmicks) : null,
      claimed: false,
    });
  }
  return out;
}

/** 11.8 pay: alive 100%, dead 50% ("Dead or Alive" posters: 75%). */
export function bountyPay(bh: EconomyJson['bounty_hunting'], p: Pick<Poster, 'reward_c' | 'dead_or_alive'>, alive: boolean, incomeMult = 1): number {
  const mult = alive ? bh.alive_mult : p.dead_or_alive ? bh.dead_or_alive_dead_mult : bh.dead_mult;
  return Math.round(p.reward_c * mult * incomeMult);
}

/** 11.8: a target may offer a bribe of 50% of his bounty to be let go. */
export const targetBribe = (bh: EconomyJson['bounty_hunting'], p: Pick<Poster, 'reward_c'>): number => Math.round(p.reward_c * bh.target_bribe_frac);

/** 8.6: hogtied bounty hunters delivered to a sheriff pay $10-$40 each. */
export const HUNTER_DELIVERY_C: [number, number] = [1000, 4000];
export function hunterDeliveryPay(rng: Rng, hunters: number): number {
  let total = 0;
  for (let i = 0; i < hunters; i++) total += Math.round(rng.int(HUNTER_DELIVERY_C[0], HUNTER_DELIVERY_C[1]) / 100) * 100;
  return total;
}

/** Can a poster be delivered in this region? Delivery to any sheriff in the issuing region. */
export const canDeliverIn = (p: Poster, region: string): boolean => p.region === region && !p.claimed;
