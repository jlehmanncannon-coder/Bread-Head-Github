/**
 * Polish (doc 6.6): the hidden fancy-living meter, 0..100. Drives slip rate and recognition odds; also unlocks perks.
 */
import { clamp } from '../core';
import type { CoverData } from './config';
import type { CoverCtx } from './context';

export function addPolish(ctx: CoverCtx, delta: number): number {
  const p = ctx.cfg.data.polish;
  const old = ctx.state.polish;
  ctx.state.polish = clamp(old + delta, p.min, p.max);
  return ctx.state.polish - old;
}

export function setPolish(ctx: CoverCtx, value: number): void {
  const p = ctx.cfg.data.polish;
  ctx.state.polish = clamp(value, p.min, p.max);
}

/**
 * Apply a named Polish source from cover.json `polish.sources` (`hotel_bath`, `fine_dining`, `signet_purchase`,
 * `library_opera_gallery`, `fine_tonic`, `havana_cigar`, `shave_haircut`, `night_in_camp`, `camp_stew`, `brawl`,
 * `chew_tobacco`). Returns the applied delta (0 for an unknown id).
 */
export function polishEvent(ctx: CoverCtx, source: string): number {
  const v = ctx.cfg.data.polish.sources[source];
  return v === undefined ? 0 : addPolish(ctx, v);
}

/** Hourly natural decay: -1 per game hour, x2 while Grime >= 50 (doc 6.6, 2.2). */
export function polishHourlyDelta(data: CoverData, grime: number, outfitUpper: boolean): number {
  const p = data.polish;
  const decay = p.decay_per_game_h * (grime >= p.grime_decay_mult_threshold ? p.grime_decay_mult : 1);
  return -decay + (outfitUpper ? p.sources.upper_outfit_per_game_h ?? 1 : 0);
}

/** Slip rate multiplier (doc 6.5.1 / 6.6): 0.5 + Polish / 50. */
export const polishSlipMult = (polish: number): number => 0.5 + polish / 50;

/** Recognition chance multiplier (doc 6.6): 0.5 + Polish / 100. */
export const polishRecognitionMult = (polish: number): number => 0.5 + polish / 100;

export interface PolishBenefits {
  /** Palaver bonus with upper-class NPCs. */
  upperPalaver: number;
  /** Fancy shop discount fraction. */
  fancyShopDiscount: number;
  /** POSH tone unlocked (Brim Dial). */
  poshTone: boolean;
  parlourVsGentryBonus: number;
  /** Impersonation base success (doc 9.7 WRY: 0.3 + Polish/200). */
  impersonationChance: number;
  /** Story hook `polish_band`: impersonation jobs possible. */
  impersonationJobs: boolean;
  /** Collar icon step 0..4 (limp and grubby -> starched and gleaming). */
  collar: number;
}

/** What the current Polish buys (doc 6.6 Benefits), as plain values. */
export function polishBenefits(data: CoverData, polish: number): PolishBenefits {
  const out: PolishBenefits = { upperPalaver: 0, fancyShopDiscount: 0, poshTone: false, parlourVsGentryBonus: 0, impersonationChance: 0, impersonationJobs: false, collar: Math.min(4, Math.floor(polish / 20)) };
  for (const b of data.polish.benefits) {
    if (polish < b.min) continue;
    if (typeof b.upper_palaver === 'number') out.upperPalaver = b.upper_palaver;
    if (typeof b.fancy_shop_discount === 'number') out.fancyShopDiscount = b.fancy_shop_discount;
    if (b.posh_tone === true) out.poshTone = true;
    if (typeof b.parlour_vs_gentry_bonus === 'number') out.parlourVsGentryBonus = b.parlour_vs_gentry_bonus;
    if (typeof b.impersonation_base === 'number') out.impersonationChance = b.impersonation_base + polish / 200;
    if (b.impersonation_jobs === true) out.impersonationJobs = true;
  }
  return out;
}
