/**
 * Wild taming, "Sweet-Talk" (design/horses.md §i.1), as pure numbers the client's interaction calls.
 * Phase 1 Approach (wariness), Phase 2 Offer (sniff), Phase 3 Sit It Out (Will vs Balance, seeded buck sequence).
 */
import { clamp } from '../core';
import { coatPhenotype, rarityBits, rngForKey, type GeneticsTables, type HorseRecord, type HorseStats, type Temperament } from '../genetics';

export type TamingTier = 'common' | 'fine' | 'legendary';

/** "Rare colour" for the fine tier: rarity_bits at or above this (our threshold; the doc does not give one). */
export const RARE_COLOUR_BITS = 8;

/** Tier of a wild horse: legendary bloodline; fine if any stat score >= 80 or a rare colour; else common. */
export function tamingTier(t: GeneticsTables, h: HorseRecord, stats: HorseStats): TamingTier {
  if (h.origin.kind === 'legendary' || h.origin.bloodline_id) return 'legendary';
  const p = coatPhenotype(t, h.genome, 0);
  const anyHigh = ['speed', 'acceleration', 'stamina', 'agility', 'strength', 'courage', 'calmness'].some((k) => stats.genetic[k as keyof HorseStats['genetic']] >= 80);
  return anyHigh || rarityBits(t, p.colour, p.pattern) >= RARE_COLOUR_BITS ? 'fine' : 'common';
}

const TIERS: Record<TamingTier, { tell_ms: number; feint: number; will: number }> = {
  common: { tell_ms: 450, feint: 0, will: 100 },
  fine: { tell_ms: 350, feint: 0.1, will: 120 },
  legendary: { tell_ms: 280, feint: 0.2, will: 160 },
};

export interface TamingProfile {
  tier: TamingTier;
  tell_window_ms: number;
  feint_chance: number;
  will_start: number;
  balance_start: number;
  /** Buck interval range (0.7 to 1.2 s, x0.85 for hot and wary, x1.15 for calm and gentle). */
  buck_interval_ms: [number, number];
  /** Multiplies Will loss per correct lean (hackamore 1.15). */
  settle_mult: number;
}

export function tamingProfile(tier: TamingTier, temperament: Temperament, o: { settleMult?: number; assisted?: boolean; lassoed?: boolean } = {}): TamingProfile {
  const base = TIERS[tier];
  const pace = temperament === 'hot' || temperament === 'wary' ? 0.85 : temperament === 'calm' || temperament === 'gentle' ? 1.15 : 1;
  const will = base.will + (temperament === 'bold' ? 20 : 0) + (o.lassoed ? 20 : 0);
  return {
    tier,
    tell_window_ms: base.tell_ms * (o.assisted ? 2 : 1),
    feint_chance: o.assisted ? 0 : base.feint,
    will_start: will,
    balance_start: 50,
    buck_interval_ms: [700 * pace, 1200 * pace],
    settle_mult: o.settleMult ?? 1,
  };
}

export type BuckTell = 'head_drop' | 'shoulder_dip' | 'pinned_ears';
export interface Buck {
  /** Start of the tell, ms from the start of phase 3. */
  at_ms: number;
  tell: BuckTell;
  /** The body lurches toward this side; the correct lean is the other side. */
  lurch: 'left' | 'right';
  /** A feint shows the tell, then lurches the other way 150 ms later. */
  feint: boolean;
  window_ms: number;
}

/** The seeded buck sequence: `taming|{horse uid}|{attempt}`. */
export function buckSchedule(uid: string, attempt: number, p: TamingProfile, count = 40): Buck[] {
  const rng = rngForKey(`taming|${uid}|${attempt}`);
  const out: Buck[] = [];
  let t = 1000;
  const tells: BuckTell[] = ['head_drop', 'shoulder_dip', 'pinned_ears'];
  for (let i = 0; i < count; i++) {
    out.push({ at_ms: t, tell: rng.pick(tells), lurch: rng.chance(0.5) ? 'left' : 'right', feint: rng.chance(p.feint_chance), window_ms: p.tell_window_ms });
    t += rng.range(p.buck_interval_ms[0], p.buck_interval_ms[1]);
  }
  return out;
}

export type LeanResponse = 'clean' | 'ok' | 'wrong' | 'none' | 'mash';
export interface SitState {
  will: number;
  balance: number;
}

/** Response table: Clean (first 40% of the window) +12 / -14; Ok +6 / -8; wrong -20 / +5; none -10; mashing -5. */
export function classifyLean(leanAtMs: number | null, leanSide: 'left' | 'right' | null, b: Buck): LeanResponse {
  if (leanAtMs === null || leanSide === null) return 'none';
  const lurch = b.feint ? (b.lurch === 'left' ? 'right' : 'left') : b.lurch;
  const into = leanAtMs - b.at_ms;
  if (into < 0 || into > b.window_ms) return 'mash';
  if (leanSide === lurch) return 'wrong';
  // a correct re-lean after a feint counts as Ok
  return into <= 0.4 * b.window_ms && !b.feint ? 'clean' : 'ok';
}

export function applyLean(st: SitState, r: LeanResponse, p: TamingProfile): SitState & { tamed: boolean; thrown: boolean } {
  const d = { clean: [12, -14], ok: [6, -8], wrong: [-20, 5], none: [-10, 0], mash: [-5, 0] }[r];
  const will = clamp(st.will + (d[1]! < 0 ? d[1]! * p.settle_mult : d[1]!), 0, 1000);
  const balance = clamp(st.balance + d[0]!, 0, 100);
  return { will, balance, tamed: will <= 0, thrown: balance <= 0 };
}

/** Phase 1 wariness rate per second (bolts at 100). */
export function warinessRate(o: { moving: boolean; inEyeline: boolean; crouched: boolean; runningOrRidingWithin30m: boolean }): number {
  if (o.runningOrRidingWithin30m) return 25;
  if (!o.moving) return -3;
  return (o.inEyeline ? 4 : 8) * (o.crouched ? 0.5 : 1);
}
/** Murmur beat (every 0.8 s): -12 on time, +6 off time. */
export const murmurBeat = (onTime: boolean): number => (onTime ? -12 : 6);
/** Phase 2 sniff time: 1 to 3 s (seeded), halved by the favourite treat (which also gives -20 wariness). */
export function sniffTimeS(uid: string, favourite: boolean): number {
  const s = rngForKey(`sniff|${uid}`).range(1, 3);
  return favourite ? s / 2 : s;
}
/** After a throw: the horse runs 80 m and phase 1 restarts at wariness 50. */
export const THROWN_RESTART_WARINESS = 50;
