/**
 * The law's front door: feed deeds, step time, apply Effects, read the wanted state.
 */
import type { Effect } from '../core';
import { canonicalRegion } from './data';
import { dailyStep, posterStep } from './bounty';
import { huntersStep } from './hunters';
import type { Deed, Witness } from './ports';
import { lawOnDeed, reportingStep } from './reporting';
import { chaseStep, dispatchStep, telegraphStep } from './response';
import { changeBounty, dailyIndex, emptyResult, region, setTier, type LawContext, type LawResult, type LawState } from './state';
import { prealertStep, townTalkDaily, townTalkOnDeed } from './towntalk';

/** Consumer 1 of the deed pipeline (and Town Talk, consumer 4). */
export function onWitnessedDeed(s: LawState, ctx: LawContext, deed: Deed, witnesses: Witness[], talkWeights?: Record<string, number>): LawResult {
  const res = lawOnDeed(s, ctx, deed, witnesses);
  townTalkOnDeed(s, ctx, deed, witnesses, talkWeights);
  return res;
}

/** Advance the law by `dt` real seconds (call on the Sim or Slow tick; both work). */
export function lawTick(s: LawState, ctx: LawContext, dt: number): void {
  reportingStep(s, ctx, dt);
  for (const r of Object.values(s.regions)) {
    telegraphStep(s, ctx, r);
    chaseStep(s, ctx, r, dt);
    dispatchStep(s, ctx, r);
  }
  const now = ctx.ports.clock.now();
  posterStep(s, ctx, now);
  if (dailyIndex(now) > s.last_daily_day) {
    dailyStep(s, ctx, now);
    townTalkDaily(s, ctx);
  }
  huntersStep(s, ctx);
  prealertStep(s, ctx);
}

/**
 * Effects the law owns:
 *  - `bounty {region, cents}`: positive adds to Cash's bounty there, negative pays it down (the agency pays 50% on capture).
 *  - `custom law_clear_tier {region}`: the Tier in that region drops to 0 (capture).
 *  - `custom law_alibi`: grant an alibi token.
 * Everything else is ignored. Returns any follow-up effects (none today).
 */
export function lawApplyEffect(s: LawState, ctx: LawContext, e: Effect): LawResult {
  const res = emptyResult();
  if (e.kind === 'bounty') {
    const rid = canonicalRegion(e.region);
    const r = region(s, rid);
    if (e.cents >= 0) changeBounty(s, ctx, rid, e.cents, 'effect');
    else changeBounty(s, ctx, rid, Math.max(e.cents, -r.bounty_c), 'agency');
  } else if (e.kind === 'custom' && e.type === 'law.clear_tier') {
    const rid = String(e.data?.['region'] ?? '');
    if (rid) setTier(s, ctx, rid, 0, 'capture');
  } else if (e.kind === 'custom' && e.type === 'law.alibi') {
    if (s.alibis < ctx.data.clearing.alibi.max_held) s.alibis += 1;
  }
  return res;
}

export interface WantedView {
  region: string;
  tier: number;
  tier_name: string;
  bounty_c: number;
  masked_c: number;
  search_radius_m: number;
  escape_s: number;
  escape_left_s: number;
  last_known_pos: { x: number; y: number; z: number } | null;
  scope: 'town' | 'region' | null;
  settlement: string | null;
}

/** HUD/AI view of one region. */
export function wanted(s: LawState, ctx: LawContext, rid: string): WantedView {
  const r = s.regions[canonicalRegion(rid)];
  const tier = r?.tier ?? 0;
  const t = ctx.data.tiers[tier];
  return {
    region: canonicalRegion(rid),
    tier,
    tier_name: t?.id ?? 'quiet',
    bounty_c: r?.bounty_c ?? 0,
    masked_c: r?.masked_c ?? 0,
    search_radius_m: t?.search_radius_m ?? 0,
    escape_s: t?.escape_s ?? 0,
    escape_left_s: r?.chase ? Math.max(0, (t?.escape_s ?? 0) - r.chase.unseen_s) : 0,
    last_known_pos: r?.chase ? { ...r.chase.lkp } : null,
    scope: r?.tier_scope ?? null,
    settlement: r?.tier_settlement ?? null,
  };
}

/** Is it "safe" to save (18.2: Law Tier 0 in the current region)? */
export function lawSafeToSave(s: LawState, ctx: LawContext): boolean {
  const rid = canonicalRegion(ctx.ports.world.regionAt(ctx.ports.player.pos()));
  return (s.regions[rid]?.tier ?? 0) === 0 && !s.hunters.active && !s.hunters.cart;
}
