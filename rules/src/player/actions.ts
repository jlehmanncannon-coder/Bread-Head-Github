/**
 * Using consumables, falls, death and respawn ("Knocked Flat", 2.5), and the player's EffectSink.
 */
import type { Effect, EffectSink, EventBus } from '../core';
import type { ItemUse } from '../inventory/types';
import { WANTED_DEATH_FEE_FRAC, type PlayerConfig } from './data';
import './events';
import type { PlayerDiedEvent } from './events';
import { gain, spend } from './nerve';
import { addFed, addGrime, damage, heal, healthCap, staminaCap, nerveCap, type PlayerState } from './pools';
import type { DeathContext } from './ports';

/**
 * Apply a consumable's `use` block. Pools, Fed and Grime change here; Polish belongs to Cover, so it is
 * returned as a `custom` effect `{type: 'polish', data: {delta}}` for integration to route.
 */
export function consume(s: PlayerState, cfg: PlayerConfig, use: ItemUse, itemId: string, bus?: EventBus): Effect[] {
  const out: Effect[] = [];
  if (use.fed) addFed(s, use.fed, itemId, bus);
  if (use.health_cap_bonus_frac && use.health_cap_bonus_game_h) {
    s.overcharge.frac = Math.max(s.overcharge.frac, use.health_cap_bonus_frac);
    s.overcharge.game_s = Math.max(s.overcharge.game_s, use.health_cap_bonus_game_h * 3600);
  }
  if (use.health) heal(s, cfg, use.health, itemId, bus);
  if (use.nerve) gain(s, cfg, use.nerve, sourceFor(itemId), bus);
  else if (use.nerve_regen_s) gain(s, cfg, 0, 'cigar', bus);
  if (use.grime_set !== undefined) addGrime(s, cfg, use.grime_set === 0 ? 'bath' : use.grime_set - s.grime, bus);
  if (use.grime) addGrime(s, cfg, use.grime, bus);
  if (use.polish) out.push({ kind: 'custom', type: 'polish', data: { delta: use.polish, source: itemId } });
  return out;
}

function sourceFor(itemId: string): string {
  if (itemId.includes('coffee')) return 'coffee';
  if (itemId.includes('cigar')) return 'cigar';
  if (itemId.includes('chew')) return 'chew';
  return itemId;
}

// ---- falls --------------------------------------------------------------------------------------

/**
 * Fall damage as a fraction of max health (2.6): piecewise linear through `fall.points`, zero up to 4 m,
 * fatal at 12 m. A roll within 0.2 s adds 2 m to every threshold. Water >= 2 m deep cancels falls up to 25 m.
 */
export function fallDamageFrac(cfg: PlayerConfig, height_m: number, opts: { rolled?: boolean; water_depth_m?: number } = {}): number {
  const f = cfg.json.fall;
  if ((opts.water_depth_m ?? 0) >= f.water_depth_min_m && height_m <= f.water_safe_m) return 0;
  const shift = opts.rolled ? f.roll_bonus_m : 0;
  const pts = f.points.map(([h, d]) => [h + shift, d] as const);
  if (height_m <= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) {
    const [h0, d0] = pts[i - 1]!;
    const [h1, d1] = pts[i]!;
    if (height_m <= h1) return d0 + ((d1 - d0) * (height_m - h0)) / (h1 - h0);
  }
  return pts[pts.length - 1]![1];
}

export function applyFall(s: PlayerState, cfg: PlayerConfig, height_m: number, opts: { rolled?: boolean; water_depth_m?: number } = {}, bus?: EventBus) {
  const frac = fallDamageFrac(cfg, height_m, opts);
  const hp = frac >= 1 ? s.health : frac * healthCap(s, cfg);
  const r = damage(s, cfg, hp, 'fall', bus);
  return { ...r, frac, ragdoll: frac > 0 && height_m >= cfg.json.fall.ragdoll_from_m + (opts.rolled ? cfg.json.fall.roll_bonus_m : 0) };
}

// ---- death and respawn --------------------------------------------------------------------------

export interface DeathOutcome extends PlayerDiedEvent {
  /** Response Tier resets to 0 in the wanted region (law applies). */
  tier_reset: boolean;
  /** Effects for other modules: the legal fee reduces that region's bounty. */
  effects: Effect[];
}

/** Doctor's bill: 5% of cash, min $1, max $40, never more than he carries (nothing else is lost). */
export function doctorFee(cfg: PlayerConfig, cash_c: number): number {
  const d = cfg.json.death;
  const fee = Math.round(cash_c * d.doctor_fee_frac);
  return Math.min(cash_c, Math.max(d.doctor_fee_min_c, Math.min(d.doctor_fee_max_c, fee)));
}

/** Decide what HP 0 means here (2.5). Pure: the caller pays the fees with the wallet and moves the player. */
export function resolveDeath(cfg: PlayerConfig, ctx: DeathContext): DeathOutcome {
  const d = cfg.json.death;
  if (ctx.agency_encounter && d.agency_saves)
    return { outcome: 'agency_capture', respawn_at: 'capture_car', doctor_fee_c: 0, legal_fee_c: 0, time_skip_game_h: 0, tier_reset: false, effects: [] };
  // D49 Winded: gang mission, companion within 20 m, once per checkpoint: 10 s down, revived to 30% HP.
  if (ctx.in_gang_mission && !ctx.winded_used && ctx.companion_m != null && ctx.companion_m <= WINDED.companion_m)
    return { outcome: 'winded', respawn_at: 'in_place', doctor_fee_c: 0, legal_fee_c: 0, time_skip_game_h: 0, tier_reset: false, effects: [] };
  if (ctx.in_mission)
    return { outcome: 'mission_restart', respawn_at: 'checkpoint', doctor_fee_c: 0, legal_fee_c: 0, time_skip_game_h: 0, tier_reset: false, effects: [] };
  const respawn_at: DeathOutcome['respawn_at'] =
    ctx.doctor_m != null && ctx.doctor_m <= d.doctor_radius_m ? 'doctor' : ctx.camp_m != null && ctx.camp_m <= d.camp_radius_m ? 'camp' : 'road';
  const doctor_fee_c = doctorFee(cfg, ctx.cash_c);
  let legal_fee_c = 0;
  const effects: Effect[] = [];
  if (ctx.wanted && ctx.wanted.bounty_c > 0) {
    legal_fee_c = Math.min(ctx.cash_c - doctor_fee_c, Math.round(ctx.wanted.bounty_c * WANTED_DEATH_FEE_FRAC));
    legal_fee_c = Math.max(0, legal_fee_c);
    if (legal_fee_c > 0) effects.push({ kind: 'bounty', region: ctx.wanted.region, cents: -legal_fee_c });
  }
  return { outcome: 'respawn', respawn_at, doctor_fee_c, legal_fee_c, time_skip_game_h: d.time_skip_game_h, tier_reset: !!ctx.wanted, effects };
}

/** D49 (from ai.md k.3): Winded lasts 10 s, the companion revive takes 2 s, back up at 30% HP. */
export const WINDED = { companion_m: 20, down_s: 10, revive_s: 2, hp_frac: 0.3 };

/** Bring the player back after a respawn, checkpoint restart or Winded revive. Fees are the caller's job. */
export function revive(s: PlayerState, cfg: PlayerConfig, outcome: DeathOutcome, bus?: EventBus): void {
  s.dead = false;
  s.deaths += 1;
  s.health = outcome.outcome === 'winded' ? healthCap(s, cfg) * WINDED.hp_frac : healthCap(s, cfg);
  s.stamina = staminaCap(s, cfg);
  s.nerve = Math.max(s.nerve, nerveCap(s, cfg) * cfg.json.nerve.passive_cap_frac);
  s.breath_s = cfg.json.breath_s;
  s.since_damage_s = 1e6;
  const { tier_reset: _t, effects: _e, ...ev } = outcome;
  bus?.emit('player_died', ev);
}

// ---- effects ------------------------------------------------------------------------------------

/** The player's EffectSink: handles `health` and `nerve`, ignores the rest. */
export function applyPlayerEffect(s: PlayerState, cfg: PlayerConfig, e: Effect, bus?: EventBus): void {
  if (e.kind === 'health') {
    if (e.delta >= 0) heal(s, cfg, e.delta, 'effect', bus);
    else damage(s, cfg, -e.delta, 'effect', bus);
  } else if (e.kind === 'nerve') {
    if (e.delta >= 0) gain(s, cfg, e.delta, 'effect', bus);
    else spend(s, cfg, -e.delta, 'effect', bus);
  }
}

export function createPlayerSink(s: PlayerState, cfg: PlayerConfig, bus?: EventBus): EffectSink {
  return { apply: (e) => applyPlayerEffect(s, cfg, e, bus) };
}
