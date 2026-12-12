/**
 * The Nerve pool (systems.md 2.1). Systems owns the pool, cap and refills; the Gilded Hour (gunplay) and
 * the Cover system (stifling a slip) spend it. Interface exactly as the doc names it:
 *   nerve.spend(amount, reason), nerve.gain(amount, source), nerve.value, nerve.cap
 */
import type { EventBus } from '../core';
import type { PlayerConfig } from './data';
import './events';
import { nerveCap, type PlayerState } from './pools';

/** Gain sources with rules attached (2.1 Nerve table). Any other string is a plain gain. */
export type NerveSource =
  | 'coffee'
  | 'cigar'
  | 'chew'
  | 'watch_glance'
  | 'precise_hit'
  | 'bravado'
  | 'card_win'
  | 'fine_meal'
  | 'brandy'
  | 'clean_outfit'
  | 'hot_bath'
  | 'sing_along'
  | 'sleep'
  | (string & {});

/**
 * Combat style events (gunplay F.2 owns the amounts: head shot +6, hat +10, disarm +10, buckle +12, rope +15,
 * ricochet kill +15, nonlethal takedown +8). Their sum is capped at +30 per rolling 10 s (DECISIONS D12).
 * Any source named `style:<kind>` or `gunplay.<kind>` is treated as a style event too.
 */
export const STYLE_SOURCES = ['precise_hit', 'head_shot', 'hat', 'disarm', 'buckle', 'rope', 'ricochet_kill', 'nonlethal_takedown'];
export const isStyleSource = (s: string): boolean => STYLE_SOURCES.includes(s) || s.startsWith('style:') || s.startsWith('gunplay.');

/**
 * Spend Nerve. Spends what is there if `amount` is more than the pool (the Gilded Hour drains per tick and
 * simply ends at 0). Returns the amount actually spent. Use `canSpend` first for all-or-nothing costs.
 */
export function spend(s: PlayerState, cfg: PlayerConfig, amount: number, reason: string, bus?: EventBus): number {
  if (!(amount > 0)) return 0;
  const take = Math.min(s.nerve, amount);
  s.nerve -= take;
  if (bus && take > 0) bus.emit('pool_changed', { pool: 'nerve', value: s.nerve, cap: nerveCap(s, cfg), delta: -take, reason });
  return take;
}

export const canSpend = (s: PlayerState, amount: number): boolean => s.nerve >= amount;

/**
 * Gain Nerve from a source, applying that source's cooldown or window cap. Returns the amount gained.
 * - watch_glance: 120 s cooldown.  - bravado: 25 s cooldown.  - precise_hit: at most 30 per rolling 10 s.
 * - cigar: also starts +0.6 NV/s for 60 s.  - sleep: to full (amount ignored).
 */
export function gain(s: PlayerState, cfg: PlayerConfig, amount: number, source: NerveSource, bus?: EventBus): number {
  const n = cfg.json.nerve;
  const cap = nerveCap(s, cfg);
  let want = Math.max(0, amount);
  switch (source) {
    case 'watch_glance':
      if (s.cooldowns.watch_glance_s > 0) return 0;
      s.cooldowns.watch_glance_s = n.watch_cooldown_s;
      break;
    case 'bravado':
      if (s.cooldowns.bravado_s > 0) return 0;
      s.cooldowns.bravado_s = n.bravado_cooldown_s;
      break;
    case 'hot_bath':
      if (n.hot_bath_to_full !== false) want = cap;
      break;
    case 'precise_hit': {
      const used = s.precise_hits.filter(([t]) => s.clock_s - t < 10).reduce((a, [, v]) => a + v, 0);
      want = Math.min(want, Math.max(0, n.precise_hit_cap_per_10s - used));
      if (want > 0) s.precise_hits.push([s.clock_s, want]);
      break;
    }
    case 'cigar':
      s.cigar_s = n.cigar_regen_s;
      break;
    case 'sleep':
      want = cap;
      break;
    default:
      if (isStyleSource(source)) {
        const used = s.precise_hits.filter(([t]) => s.clock_s - t < 10).reduce((a, [, v]) => a + v, 0);
        want = Math.min(want, Math.max(0, n.precise_hit_cap_per_10s - used));
        if (want > 0) s.precise_hits.push([s.clock_s, want]);
      }
      break;
  }
  const before = s.nerve;
  s.nerve = Math.min(cap, s.nerve + want);
  const got = s.nerve - before;
  if (bus && got > 0) bus.emit('pool_changed', { pool: 'nerve', value: s.nerve, cap, delta: got, reason: source });
  return got;
}

/** Gain using the data amount for a named source (coffee 35, cigar 20, chew 25, watch 15, precise hit 6, bravado 12, card win 10). */
export type DataNerveSource = 'coffee' | 'cigar' | 'chew' | 'watch_glance' | 'precise_hit' | 'bravado' | 'card_win' | 'fine_meal' | 'brandy' | 'clean_outfit' | 'hot_bath';

export function gainFrom(s: PlayerState, cfg: PlayerConfig, source: DataNerveSource, bus?: EventBus): number {
  const n = cfg.json.nerve;
  const amount = {
    coffee: n.coffee,
    cigar: n.cigar,
    chew: n.chew,
    watch_glance: n.watch_glance,
    precise_hit: n.precise_hit,
    bravado: n.bravado,
    card_win: n.card_win,
    fine_meal: n.fine_meal ?? 40,
    brandy: n.brandy ?? 25,
    clean_outfit: n.clean_outfit ?? 15,
    hot_bath: nerveCap(s, cfg),
  }[source];
  return gain(s, cfg, amount, source, bus);
}

/** Stifling a slip costs 10 Nerve (2.1). Returns false if there was not enough Nerve to stifle. */
export function stifleSlip(s: PlayerState, cfg: PlayerConfig, bus?: EventBus): boolean {
  if (!canSpend(s, cfg.json.nerve.stifle_cost)) return false;
  spend(s, cfg, cfg.json.nerve.stifle_cost, 'stifle_slip', bus);
  return true;
}

/** The object other areas hold: wire it through a port as `{ spend, gain, value, cap }`. */
export interface NervePool {
  spend(amount: number, reason: string): number;
  gain(amount: number, source: NerveSource): number;
  readonly value: number;
  readonly cap: number;
}

export function createNervePool(s: PlayerState, cfg: PlayerConfig, bus?: EventBus): NervePool {
  return {
    spend: (amount, reason) => spend(s, cfg, amount, reason, bus),
    gain: (amount, source) => gain(s, cfg, amount, source, bus),
    get value() {
      return s.nerve;
    },
    get cap() {
      return nerveCap(s, cfg);
    },
  };
}
