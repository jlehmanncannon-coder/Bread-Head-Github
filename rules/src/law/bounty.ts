/**
 * Bounties (8.1 growth, 8.7 clearing, posters, Masked Stranger links).
 */
import { clamp, type GameTime } from '../core';
import { bandMult, canonicalRegion, crimeFor, type LawData } from './data';
import {
  changeBounty,
  dailyIndex,
  emit,
  emptyResult,
  region,
  setTier,
  type CrimeRecord,
  type Description,
  type LawContext,
  type LawResult,
  type LawState,
} from './state';

const DAY = 86400;

/**
 * New bounty for a crime: base x repeat growth (+10% per earlier same-type crime in the region within 1 game day,
 * cap x2.0) x Decency band multiplier (5.5). Integer cents.
 */
export function newBountyC(data: LawData, s: LawState, crime: string, rid: string, band: number, now: GameTime): number {
  const def = crimeFor(data, crime);
  if (!def || def.bounty_c <= 0) return 0;
  const g = data.growth;
  const r = s.regions[canonicalRegion(rid)];
  const window = g.repeat_window_game_days * DAY;
  let repeats = 0;
  for (const i of s.incidents) {
    if (i.crime === def.id && i.region === canonicalRegion(rid) && now - i.created_t <= window && (i.status === 'reported' || i.status === 'open')) repeats++;
  }
  if (r) for (const c of r.crimes) if (c.crime === def.id && now - c.t <= window && !s.incidents.some((i) => i.id === c.incident_id)) repeats++;
  const repeatMult = Math.min(g.repeat_cap, 1 + g.repeat_same_type_mult_step * repeats);
  return Math.round(def.bounty_c * repeatMult * bandMult(data, band).new_bounty);
}

/**
 * Daily step (04:00): unpaid bounty grows 3% (cap x1.5 of the original); after 2 clean game days lying low,
 * bounty falls 10% per day instead (not below 50% of the original). Investigations expire. Posters print.
 */
export function dailyStep(s: LawState, ctx: LawContext, now: GameTime): void {
  const today = dailyIndex(now);
  const { growth, clearing } = ctx.data;
  while (s.last_daily_day < today) {
    s.last_daily_day += 1;
    const boundary = (s.last_daily_day + 1) * DAY + 4 * 3600; // the 04:00 that ends that day
    for (const r of Object.values(s.regions)) {
      if (r.bounty_c <= 0) continue;
      const cleanDays = r.last_report_t === null ? Infinity : (boundary - r.last_report_t) / DAY;
      if (r.tier === 0 && cleanDays >= clearing.lie_low.clean_days - 1e-9) {
        const floor = Math.round(r.bounty_base_c * clearing.lie_low.floor_frac);
        const target = Math.max(floor, Math.round(r.bounty_c * (1 - clearing.lie_low.daily_reduction)));
        if (target < r.bounty_c) changeBounty(s, ctx, r.region, target - r.bounty_c, 'lie_low', false, false);
      } else {
        const cap = Math.round(r.bounty_base_c * growth.growth_cap);
        const target = Math.min(cap, Math.round(r.bounty_c * (1 + growth.daily_growth)));
        if (target > r.bounty_c) changeBounty(s, ctx, r.region, target - r.bounty_c, 'growth', false, false);
      }
    }
  }
  // Investigations expire after 3 game days.
  for (const e of s.evidence) if (e.investigation_until !== null && now > e.investigation_until) e.investigation_until = null;
}

/** Posters print 1 game day after a report reaches the region (identified bounty only). */
export function posterStep(s: LawState, ctx: LawContext, now: GameTime): void {
  for (const r of Object.values(s.regions)) {
    if (r.poster_due_t !== null && now >= r.poster_due_t) {
      r.poster_due_t = null;
      if (r.bounty_c > 0) {
        const band = ctx.ports.player.decencyBand();
        const m = bandMult(ctx.data, band);
        r.poster = { region: r.region, printed_at: now, bounty_c: r.bounty_c, doodle: m.poster, polite_notice: band >= 7 };
        emit(ctx, 'law.poster_printed', { region: r.region, bounty_c: r.bounty_c, doodle: m.poster, polite_notice: band >= 7 });
      }
    }
  }
}

export function totalBountyC(s: LawState): number {
  let t = 0;
  for (const r of Object.values(s.regions)) t += r.bounty_c;
  return t;
}

// ---------------------------------------------------------------- Masked Stranger links (8.4) and investigations (8.2)

/** Outfit similarity 0..1: share of the 3 garment+colour ids in common. */
export function outfitMatch(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const set = new Set(b);
  let n = 0;
  for (const g of a) if (set.has(g)) n++;
  return n / Math.max(a.length, b.length);
}

export function descriptionsMatch(a: Description | null, b: Description | null): boolean {
  if (!a || !b) return false;
  if (outfitMatch(a.outfit, b.outfit) >= 2 / 3 - 1e-9) return true;
  return a.horse_coat_id !== null && a.horse_coat_id === b.horse_coat_id && Math.max(a.horse_distinctiveness, b.horse_distinctiveness) >= 0.5;
}

/** Move every unlinked masked crime of a region onto Cash's bounty. */
export function linkMasked(s: LawState, ctx: LawContext, rid: string, text: string, filter?: (c: CrimeRecord) => boolean): number {
  const r = region(s, rid);
  let moved = 0;
  for (const c of r.crimes) {
    if (c.identified || c.linked || c.cleared) continue;
    if (filter && !filter(c)) continue;
    c.linked = true;
    moved += c.bounty_c;
  }
  if (moved > 0) {
    const take = Math.min(moved, r.masked_c);
    changeBounty(s, ctx, r.region, -take, 'linked', true, false);
    changeBounty(s, ctx, r.region, take, 'linked', false, true);
    emit(ctx, 'law.link', { region: r.region, text, bounty_c: take, kind: 'masked' });
  }
  return moved;
}

/** Unmasking in view of a lawman during Tier >= 1 ties the region's masked crimes to him. */
export function onUnmaskedInView(s: LawState, ctx: LawContext, rid: string): number {
  const r = region(s, rid);
  if (r.tier < 1) return 0;
  return linkMasked(s, ctx, rid, 'The masked stranger was Cash Calloway all along.');
}

/** A recognised crime: link masked crimes with a matching description from the last 3 game days, and roll investigations. */
export function onRecognisedCrime(s: LawState, ctx: LawContext, rid: string, desc: Description | null, now: GameTime, rngNext: () => number): void {
  const mem = ctx.data.description.memory_game_days * DAY;
  linkMasked(s, ctx, rid, 'The sheriff matches the description to the masked stranger.', (c) => now - c.t <= mem && descriptionsMatch(c.description, desc));
  for (const e of s.evidence) {
    if (e.linked || e.region !== canonicalRegion(rid) || e.investigation_until === null || now > e.investigation_until) continue;
    if (rngNext() < ctx.data.reporting.investigation_link_chance) {
      e.linked = true;
      changeBounty(s, ctx, e.region, e.bounty_c, 'linked');
      emit(ctx, 'law.link', { region: e.region, text: `The sheriff connects you to the ${e.crime.replace(/_/g, ' ')} under investigation.`, bounty_c: e.bounty_c, kind: 'investigation' });
    }
  }
}

/** A body or other evidence is found: a 3-game-day Investigation starts. */
export function discoverEvidence(s: LawState, ctx: LawContext, evidenceId: string): boolean {
  const e = s.evidence.find((x) => x.id === evidenceId);
  if (!e || e.found_t !== null) return false;
  const now = ctx.ports.clock.now();
  e.found_t = now;
  e.investigation_until = now + ctx.data.reporting.investigation_game_days * DAY;
  emit(ctx, 'law.investigation_started', { evidence_id: e.id, region: e.region, crime: e.crime, until: e.investigation_until });
  return true;
}

// ---------------------------------------------------------------- clearing your name (8.7)

export function decencyDiscount(data: LawData, band: number): number {
  return data.clearing.decency_discount[String(band)] ?? 0;
}

/** Cost to pay off a region's bounty: (bounty + $5 fee) x 1.25 if paid in another region, minus the Decency discount. */
export function payoffCostC(data: LawData, s: LawState, rid: string, payingInRegion: string, band: number): number {
  const r = s.regions[canonicalRegion(rid)];
  if (!r || r.bounty_c + r.masked_c <= 0) return 0;
  const p = data.clearing.pay;
  let cost = r.bounty_c + p.fee_c;
  if (canonicalRegion(payingInRegion) !== canonicalRegion(rid)) cost *= p.other_region_mult;
  cost *= 1 - decencyDiscount(data, band);
  return Math.round(cost);
}

export type PayResult = { ok: true; cost_c: number; result: LawResult } | { ok: false; reason: 'tier_active' | 'no_bounty' | 'cannot_afford' };

/** Pay at a post office or sheriff office. Not while Tier > 0. Clears that region's (identified) bounty. */
export function payBounty(s: LawState, ctx: LawContext, rid: string, payingInRegion: string): PayResult {
  const r = region(s, rid);
  if (r.tier > ctx.data.clearing.pay.requires_tier) return { ok: false, reason: 'tier_active' };
  if (r.bounty_c <= 0) return { ok: false, reason: 'no_bounty' };
  const cost = payoffCostC(ctx.data, s, rid, payingInRegion, ctx.ports.player.decencyBand());
  if (ctx.ports.money.cashC() < cost) return { ok: false, reason: 'cannot_afford' };
  changeBounty(s, ctx, r.region, -r.bounty_c, 'paid');
  for (const c of r.crimes) if (c.identified || c.linked) c.cleared = true;
  r.poster = null;
  r.poster_due_t = null;
  const result = emptyResult();
  result.effects.push({ kind: 'money', cents: -cost, reason: 'bounty_paid' });
  result.deeds.push({ deed_type: 'pay_bounty_voluntarily', target: null, pos: ctx.ports.player.pos(), tags: ['lawful'] });
  return { ok: true, cost_c: cost, result };
}

export type BribeLawmanResult = { ok: true; cost_c: number; result: LawResult } | { ok: false; reason: 'tier' | 'greed' | 'bounty_too_high' | 'cannot_afford' };

/** Bribe a lawman: clears Tier and bounty up to $50; $10 x Tier (halved in Hickory Hollows); Tier 1-2; greed >= 0.4. */
export function bribeLawman(s: LawState, ctx: LawContext, rid: string, lawmanGreed: number): BribeLawmanResult {
  const r = region(s, rid);
  const b = ctx.data.clearing.bribe_lawman;
  if (!b.tiers.includes(r.tier)) return { ok: false, reason: 'tier' };
  if (lawmanGreed < b.greed_min) return { ok: false, reason: 'greed' };
  if (r.bounty_c > b.max_bounty_c) return { ok: false, reason: 'bounty_too_high' };
  const mult = ctx.data.regions[r.region]?.quirks.bribe_cost_mult ?? 1;
  const cost = Math.round(b.cost_c_per_tier * r.tier * mult);
  if (ctx.ports.money.cashC() < cost) return { ok: false, reason: 'cannot_afford' };
  setTier(s, ctx, r.region, 0, 'bribe');
  if (r.bounty_c > 0) changeBounty(s, ctx, r.region, -r.bounty_c, 'bribe');
  const result = emptyResult();
  result.effects.push({ kind: 'money', cents: -cost, reason: 'bribe_lawman' });
  return { ok: true, cost_c: cost, result };
}

/** Grant an alibi token (from stranger encounters); hold at most 2. */
export function grantAlibi(s: LawState, data: LawData): boolean {
  if (s.alibis >= data.clearing.alibi.max_held) return false;
  s.alibis += 1;
  return true;
}

/** Spend an alibi on one crime <= $50 from the last game day. */
export function useAlibi(s: LawState, ctx: LawContext, rid: string, incidentId?: string): boolean {
  if (s.alibis <= 0) return false;
  const a = ctx.data.clearing.alibi;
  const r = region(s, rid);
  const now = ctx.ports.clock.now();
  const c = r.crimes.find(
    (x) => !x.cleared && (x.identified || x.linked) && x.bounty_c <= a.max_crime_c && now - x.t <= a.window_game_days * DAY && (!incidentId || x.incident_id === incidentId),
  );
  if (!c) return false;
  c.cleared = true;
  s.alibis -= 1;
  changeBounty(s, ctx, r.region, -Math.min(c.bounty_c, r.bounty_c), 'alibi');
  return true;
}

export type LawyersResult = { ok: true; cleared_c: number; second_use: boolean; result: LawResult } | { ok: false; reason: 'used_this_chapter' };

/**
 * Wire the family lawyers (7.4): every bounty in every region, including Masked Stranger bounties, is paid.
 * Agency costs leave as Effects: Trail +60 in every region, Dossier +12, and a `custom` `family_lawyers_wired`
 * effect the agency turns into a Field Office pair dispatched to the telegraph office.
 * Once per chapter; a second use in the same chapter also triggers a society-page story.
 */
export function wireFamilyLawyers(
  s: LawState,
  ctx: LawContext,
  args: { telegraph_id: string; regions: string[]; trail_all_regions?: number; dossier?: number; uses_per_chapter?: number; allow_second?: boolean },
): LawyersResult {
  const ch = String(ctx.ports.player.chapter());
  const used = s.lawyers_used[ch] ?? 0;
  const perChapter = args.uses_per_chapter ?? 1;
  if (used >= perChapter && !args.allow_second) return { ok: false, reason: 'used_this_chapter' };
  s.lawyers_used[ch] = used + 1;
  let cleared = 0;
  for (const r of Object.values(s.regions)) {
    cleared += r.bounty_c + r.masked_c;
    if (r.bounty_c) changeBounty(s, ctx, r.region, -r.bounty_c, 'family_lawyers');
    if (r.masked_c) changeBounty(s, ctx, r.region, -r.masked_c, 'family_lawyers', true);
    for (const c of r.crimes) c.cleared = true;
    r.poster = null;
    r.poster_due_t = null;
  }
  const result = emptyResult();
  const trail = args.trail_all_regions ?? 60;
  for (const reg of args.regions) result.effects.push({ kind: 'trail', region: canonicalRegion(reg), delta: trail });
  result.effects.push({ kind: 'dossier', delta: args.dossier ?? 12 });
  const pos = ctx.ports.player.pos();
  result.effects.push({ kind: 'custom', type: 'agency.family_lawyers_wired', data: { telegraph_id: args.telegraph_id, region: ctx.ports.world.regionAt(pos) } });
  result.effects.push({ kind: 'item', id: 'telegram_bounties_settled', count: 1 });
  const second = used + 1 > 1;
  if (second) result.effects.push({ kind: 'custom', type: 'cover.society_story', data: { reason: 'family_lawyers_second_use', gossip: 10 } });
  return { ok: true, cleared_c: cleared, second_use: second, result };
}

/** Fraction of recognition range cut by torn posters in a settlement (10% each, max 50%). */
export function posterRecognitionCut(s: LawState, data: LawData, rid: string, settlement: string): number {
  const r = s.regions[canonicalRegion(rid)];
  const n = r?.posters_torn[settlement] ?? 0;
  return clamp(n * data.description.poster_tear_recog_cut, 0, data.description.poster_tear_cap);
}

/** Tear down a poster. A lawman seeing it: Tier 1. */
export function tearPoster(s: LawState, ctx: LawContext, rid: string, settlement: string, seenByLawman: boolean): number {
  const r = region(s, rid);
  r.posters_torn[settlement] = (r.posters_torn[settlement] ?? 0) + 1;
  if (seenByLawman && r.tier < 1) setTier(s, ctx, r.region, 1, 'report', settlement);
  return posterRecognitionCut(s, ctx.data, rid, settlement);
}
