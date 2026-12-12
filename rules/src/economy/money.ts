/**
 * Laundering Fresh H.T. Notes (7.3), bills, fines, bounty payments and other debts (8.7, 8.8, 10.6),
 * travel and stabling fees, and the horse-sale hooks (horses.md: "vendor's buy ratio (systems)").
 */
import type { Effect } from '../core';
import { Rng, clamp } from '../core';
import type { InventoryState } from '../inventory/types';
import { charge, credit, debit, type WalletCtx } from '../inventory/wallet';
import type { EconomyJson } from './data';
import type { EconomyState } from './trade';

// ---- laundering --------------------------------------------------------------------------------

export interface WashingRules {
  fence_rate: number;
  fence_trail: number;
  poker_remark_chance: number;
  faro_rate: number;
  found_on_job_cap_c: number;
  jeweller_route_rate: number;
  jeweller_route_game_days: number;
}

/** cover.json family_purse.fresh_notes.washing (doc 7.3 numbers). */
export const DEFAULT_WASHING: WashingRules = {
  fence_rate: 0.75,
  fence_trail: 5,
  poker_remark_chance: 0.1,
  faro_rate: 1.0,
  found_on_job_cap_c: 20000,
  jeweller_route_rate: 0.8,
  jeweller_route_game_days: 1,
};

export interface LaunderResult {
  ok: boolean;
  notes_c: number;
  cash_c: number;
  effects: Effect[];
  ready_day?: number;
}

/** Fence: 75% instantly, Trail +5 in the fence's region. */
export function launderAtFence(inv: InventoryState, notes_c: number, region: string, ctx: WalletCtx, w: WashingRules = DEFAULT_WASHING): LaunderResult {
  if (!debit(inv.wallet, notes_c, 'launder:fence', ctx, 'notes')) return { ok: false, notes_c: 0, cash_c: 0, effects: [] };
  const cash = Math.floor(notes_c * w.fence_rate);
  credit(inv.wallet, cash, 'launder:fence', ctx);
  return { ok: true, notes_c, cash_c: cash, effects: [{ kind: 'trail', region, delta: w.fence_trail }] };
}

/** Jeweller then fence: 80%, cash arrives after 1 game day (settled by economyDailyTick). */
export function launderViaJeweller(state: EconomyState, inv: InventoryState, notes_c: number, day: number, ctx: WalletCtx, w: WashingRules = DEFAULT_WASHING): LaunderResult {
  if (!debit(inv.wallet, notes_c, 'launder:jeweller_route', ctx, 'notes')) return { ok: false, notes_c: 0, cash_c: 0, effects: [] };
  const cash = Math.floor(notes_c * w.jeweller_route_rate);
  const ready_day = day + w.jeweller_route_game_days;
  state.pending_launder.push({ id: `wash_${state.next_id++}`, method: 'jeweller_route', notes_c, cash_c: cash, ready_day });
  return { ok: true, notes_c, cash_c: cash, effects: [], ready_day };
}

/**
 * Buying in at a card table with Fresh Notes (poker / faro, 1:1). The parlour module runs the game; whatever
 * cashes out is clean cash. Poker tables notice crisp bills: 10% chance of a remark (Town Talk posh +3).
 */
export function notesBuyIn(inv: InventoryState, notes_c: number, game: 'poker' | 'faro', settlement: string, rng: Rng, ctx: WalletCtx, w: WashingRules = DEFAULT_WASHING): LaunderResult {
  if (!debit(inv.wallet, notes_c, `launder:table:${game}`, ctx, 'notes')) return { ok: false, notes_c: 0, cash_c: 0, effects: [] };
  const effects: Effect[] = [];
  if (game === 'poker' && rng.chance(w.poker_remark_chance)) effects.push({ kind: 'custom', type: 'town_talk', data: { settlement, tag: 'posh', delta: 3 } });
  return { ok: true, notes_c, cash_c: notes_c, effects };
}

/** Wired money arrives (the Cover/Family Purse module decides when): Fresh Notes, never cash. */
export function receiveFreshNotes(inv: InventoryState, notes_c: number, reason: string, ctx: WalletCtx): void {
  credit(inv.wallet, notes_c, reason, ctx, 'notes');
}

// ---- bills, fines, bounties -------------------------------------------------------------------

export interface ClearingRules {
  pay: { fee_c: number; other_region_mult: number; requires_tier: number };
  bribe_lawman: { cost_c_per_tier: number; max_bounty_c: number; tiers: number[] };
  decency_discount: Record<string, number>;
}

/** law.json `clearing` (doc 8.7 numbers). */
export const DEFAULT_CLEARING: ClearingRules = {
  pay: { fee_c: 500, other_region_mult: 1.25, requires_tier: 0 },
  bribe_lawman: { cost_c_per_tier: 1000, max_bounty_c: 5000, tiers: [1, 2] },
  decency_discount: { '5': 0.1, '6': 0.2, '7': 0.3 },
};

/** 8.7: bounty + $5 fee, x1.25 if paid in another region, -10/20/30% at Decency bands 5/6/7. Not while Tier > 0. */
export function bountyPayoffCost(bounty_c: number, opts: { otherRegion: boolean; decencyBand: number; tier: number }, r: ClearingRules = DEFAULT_CLEARING): number | null {
  if (opts.tier > r.pay.requires_tier) return null;
  let c = bounty_c + r.pay.fee_c;
  if (opts.otherRegion) c *= r.pay.other_region_mult;
  c *= 1 - (r.decency_discount[String(opts.decencyBand)] ?? 0);
  return Math.round(c);
}

export function payBounty(inv: InventoryState, region: string, bounty_c: number, opts: { otherRegion: boolean; decencyBand: number; tier: number }, ctx: WalletCtx, r: ClearingRules = DEFAULT_CLEARING): { ok: boolean; cost_c: number; effects: Effect[] } {
  const cost = bountyPayoffCost(bounty_c, opts, r);
  if (cost === null || !debit(inv.wallet, cost, `fine:bounty:${region}`, ctx)) return { ok: false, cost_c: cost ?? 0, effects: [] };
  return { ok: true, cost_c: cost, effects: [{ kind: 'bounty', region, cents: -bounty_c }, { kind: 'decency', delta: 2, reason: 'pay_bounty_voluntarily' }] };
}

/** 8.7 bribe a lawman: $10 x Tier (halved in Hickory Hollows); Tier 1-2 and bounty up to $50 only. */
export function lawmanBribeCost(tier: number, bounty_c: number, region: string, r: ClearingRules = DEFAULT_CLEARING): number | null {
  if (!r.bribe_lawman.tiers.includes(tier) || bounty_c > r.bribe_lawman.max_bounty_c) return null;
  const c = r.bribe_lawman.cost_c_per_tier * tier;
  return region === 'hickory_hollows' ? Math.round(c / 2) : c;
}

/** 8.8 jail: 10% of carried cash, max $100. */
export const jailCost = (cash_c: number, frac = 0.1, cap_c = 10000): number => Math.min(cap_c, Math.floor(cash_c * frac));

/** 10.6 C.O.D. weapons mailed back by the agency: 10% of their shop value. */
export const codFee = (shopValues_c: number[], frac = 0.1): number => Math.round(shopValues_c.reduce((a, b) => a + b, 0) * frac);

/** A bill that cannot be refused (fine, C.O.D., doctor): pays what it can, the rest becomes a Debt. */
export function payBill(inv: InventoryState, cents: number, reason: string, ctx: WalletCtx) {
  return charge(inv.wallet, cents, reason, ctx);
}

// ---- travel and boarding -----------------------------------------------------------------------

/** 14.2: $0.02/km, min $0.25, first class x3. */
export function ticketPrice(trains: EconomyJson['trains'], km: number, firstClass = false): number {
  const base = Math.max(trains.ticket_min_c, Math.round(km * trains.ticket_c_per_km));
  return base * (firstClass ? trains.first_class_mult : 1);
}

/** Post office stash rent, $0.25 per game day; stable boarding is the same rate (price index). */
export const stashRent = (days: number, perDay_c = 25): number => Math.max(0, Math.ceil(days)) * perDay_c;

// ---- horses ------------------------------------------------------------------------------------

/** Stable buy ratio for horses: not set in any doc (horses.md defers to systems). Assumed 50%, reported. */
export const STABLE_HORSE_BUY_RATIO = 0.5;
/** horses.md 993: weekly horse fair, 4 NPC buyers, 60-110% of value, up to 2 horses each. */
export const FAIR_OFFER_RANGE: [number, number] = [0.6, 1.1];

export interface HorseSale {
  value_c: number;
  papered?: boolean;
  /** Breeder reputation 0..1: raises offers by up to 25%. */
  breeder_rep?: number;
  /** Horses bought from a shop are capped below the cheapest stable price, so a fair can never be an arbitrage. */
  origin: 'bought' | 'bred' | 'caught' | 'story';
  /** Cheapest current stable price for an equivalent horse (from priceOf); required when origin is 'bought'. */
  min_stable_price_c?: number;
}

/** What a stable pays for a horse. */
export function horseStableOffer(s: HorseSale): number {
  return capBought(s, Math.floor(s.value_c * STABLE_HORSE_BUY_RATIO * bonus(s)));
}

/** Offers from the 4 buyers at a horse fair, deterministic per (seed, fair week). */
export function horseFairOffers(s: HorseSale, rng: Rng, buyers = 4): number[] {
  const out: number[] = [];
  for (let i = 0; i < buyers; i++) out.push(capBought(s, Math.floor(s.value_c * rng.range(FAIR_OFFER_RANGE[0], FAIR_OFFER_RANGE[1]) * bonus(s))));
  return out;
}

const bonus = (s: HorseSale) => (s.papered ? 1.2 : 1) * (1 + 0.25 * clamp(s.breeder_rep ?? 0, 0, 1));
function capBought(s: HorseSale, offer: number): number {
  if (s.origin === 'bought' && s.min_stable_price_c !== undefined) return Math.max(0, Math.min(offer, s.min_stable_price_c - 1));
  return offer;
}
