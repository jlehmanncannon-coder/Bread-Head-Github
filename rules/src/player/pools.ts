/**
 * The player's pools (systems.md 2.1, 2.2): Health, Stamina, Nerve, plus Fed, Rested, Grime and breath.
 * State is plain data; functions mutate it in place and return what happened.
 * Pools carry fractional points (regen is continuous); money never does.
 */
import { GAME_SECONDS_PER_REAL_SECOND, clamp } from '../core';
import type { EventBus } from '../core';
import { SURVIVAL_BY_DIFFICULTY, type Difficulty, type PlayerConfig } from './data';
import './events';
import type { PoolId } from './events';
import { DEFAULT_OUTFITS, outfitById, outfitEffects, type OutfitDef } from './outfits';
import type { PlayerTickInput } from './ports';

export interface PlayerState {
  health: number;
  stamina: number;
  nerve: number;
  /** Cap increases from Habits (progression sets these; consumables never do). */
  cap_bonus: { health: number; stamina: number; nerve: number };
  /** Fine tonic overcharge: +frac of health cap for a while (game seconds left). */
  overcharge: { frac: number; game_s: number };
  since_damage_s: number;
  since_stamina_spend_s: number;
  breath_s: number;
  /** Cigar/cigarette: +0.6 NV/s for 60 s. */
  cigar_s: number;
  cooldowns: { watch_glance_s: number; bravado_s: number };
  /** precise_hit gains inside the rolling 10 s window: [time_s, amount]. */
  precise_hits: [number, number][];
  /** Real seconds of simulation seen by this state (for rolling windows). */
  clock_s: number;
  fed: number;
  rested_game_s: number;
  grime: number;
  outfit: string | null;
  difficulty: Difficulty;
  deaths: number;
  dead: boolean;
}

export function createPlayer(cfg: PlayerConfig, difficulty: Difficulty = 'hand'): PlayerState {
  return {
    health: cfg.caps.health.base,
    stamina: cfg.caps.stamina.base,
    nerve: cfg.caps.nerve.base,
    cap_bonus: { health: 0, stamina: 0, nerve: 0 },
    overcharge: { frac: 0, game_s: 0 },
    since_damage_s: 1e6,
    since_stamina_spend_s: 1e6,
    breath_s: cfg.json.breath_s,
    cigar_s: 0,
    cooldowns: { watch_glance_s: 0, bravado_s: 0 },
    precise_hits: [],
    clock_s: 0,
    fed: 100,
    rested_game_s: 0,
    grime: 0,
    outfit: 'outfit_work_clothes',
    difficulty,
    deaths: 0,
    dead: false,
  };
}

// ---- caps ---------------------------------------------------------------------------------------

export function healthCap(s: PlayerState, cfg: PlayerConfig): number {
  const base = Math.min(cfg.caps.health.max, cfg.caps.health.base + s.cap_bonus.health);
  return base * (1 + (s.overcharge.game_s > 0 ? s.overcharge.frac : 0));
}
export const staminaCap = (s: PlayerState, cfg: PlayerConfig): number => Math.min(cfg.caps.stamina.max, cfg.caps.stamina.base + s.cap_bonus.stamina);
export const nerveCap = (s: PlayerState, cfg: PlayerConfig): number => Math.min(cfg.caps.nerve.max, cfg.caps.nerve.base + s.cap_bonus.nerve);

export function capOf(s: PlayerState, cfg: PlayerConfig, pool: 'health' | 'stamina' | 'nerve'): number {
  return pool === 'health' ? healthCap(s, cfg) : pool === 'stamina' ? staminaCap(s, cfg) : nerveCap(s, cfg);
}

/** Progression calls this when Habit ranks change. */
export function setCapBonus(s: PlayerState, cfg: PlayerConfig, bonus: Partial<PlayerState['cap_bonus']>): void {
  Object.assign(s.cap_bonus, bonus);
  s.health = Math.min(s.health, healthCap(s, cfg));
  s.stamina = Math.min(s.stamina, staminaCap(s, cfg));
  s.nerve = Math.min(s.nerve, nerveCap(s, cfg));
}

/** Fed sets the Health regen ceiling (2.2). Greenhorn survival off: always 100%. */
export function fedCeiling(s: PlayerState, cfg: PlayerConfig): number {
  if (!SURVIVAL_BY_DIFFICULTY[s.difficulty].fed_ceiling) return 1;
  const rows = [...cfg.json.fed.ceiling].sort((a, b) => b.min - a.min);
  for (const r of rows) if (s.fed >= r.min) return r.frac;
  return rows[rows.length - 1]!.frac;
}

export const regenCeilingHp = (s: PlayerState, cfg: PlayerConfig): number => fedCeiling(s, cfg) * healthCap(s, cfg);

function announce(bus: EventBus | undefined, pool: PoolId, value: number, cap: number, delta: number, reason: string) {
  if (bus && delta !== 0) bus.emit('pool_changed', { pool, value, cap, delta, reason });
}

// ---- health -------------------------------------------------------------------------------------

export interface DamageResult {
  dealt: number;
  died: boolean;
}

/** Take damage (gunplay owns the numbers). HP 0 sets `dead`; call resolveDeath next. */
export function damage(s: PlayerState, cfg: PlayerConfig, hp: number, reason: string, bus?: EventBus): DamageResult {
  if (s.dead || hp <= 0) return { dealt: 0, died: false };
  const dealt = Math.min(s.health, hp);
  s.health -= dealt;
  s.since_damage_s = 0;
  announce(bus, 'health', s.health, healthCap(s, cfg), -dealt, reason);
  if (s.health <= 0) {
    s.health = 0;
    s.dead = true;
    return { dealt, died: true };
  }
  return { dealt, died: false };
}

/** Instant heal (tonics, effects). Not limited by the Fed ceiling, only by the cap. */
export function heal(s: PlayerState, cfg: PlayerConfig, hp: number, reason: string, bus?: EventBus): number {
  if (s.dead || hp <= 0) return 0;
  const before = s.health;
  s.health = Math.min(healthCap(s, cfg), s.health + hp);
  announce(bus, 'health', s.health, healthCap(s, cfg), s.health - before, reason);
  return s.health - before;
}

// ---- stamina ------------------------------------------------------------------------------------

export type StaminaAction = 'dive_roll' | 'melee_light' | 'melee_heavy' | 'grapple' | 'struggle';

/** One-off stamina costs. Struggling never costs (9.5). Returns false if the bar was empty (the action still happens; at 0 sprint drops to run). */
export function spendStamina(s: PlayerState, cfg: PlayerConfig, action: StaminaAction, bus?: EventBus): boolean {
  if (action === 'struggle') return true;
  const cost = cfg.json.stamina[action];
  const had = s.stamina > 0;
  const before = s.stamina;
  s.stamina = Math.max(0, s.stamina - cost);
  s.since_stamina_spend_s = 0;
  announce(bus, 'stamina', s.stamina, staminaCap(s, cfg), s.stamina - before, action);
  return had;
}

/** At 0 stamina sprint drops to run; never a stagger or a walk. */
export const canSprint = (s: PlayerState): boolean => s.stamina > 0;

// ---- fed, rested, grime -------------------------------------------------------------------------

export function eat(s: PlayerState, cfg: PlayerConfig, meal: string, bus?: EventBus): number {
  const gain = cfg.json.fed.meals[meal];
  if (gain === undefined) throw new Error(`unknown meal ${meal}`);
  return addFed(s, gain, meal, bus);
}

export function addFed(s: PlayerState, amount: number, reason: string, bus?: EventBus): number {
  const before = s.fed;
  s.fed = clamp(s.fed + amount, 0, 100);
  announce(bus, 'fed', s.fed, 100, s.fed - before, reason);
  return s.fed - before;
}

export type GrimeSource = 'brawl' | 'swamp_swim' | 'mud_roll' | 'river_wash' | 'bath';

export function addGrime(s: PlayerState, cfg: PlayerConfig, source: GrimeSource | number, bus?: EventBus): void {
  const before = s.grime;
  if (source === 'bath') s.grime = 0;
  else {
    const d = typeof source === 'number' ? source : cfg.json.grime[source];
    s.grime = clamp(s.grime + d, 0, 100);
  }
  announce(bus, 'grime', s.grime, 100, s.grime - before, typeof source === 'number' ? 'grime' : source);
}

export const isGrimy = (s: PlayerState, cfg: PlayerConfig): boolean => s.grime >= cfg.json.grime.threshold;

/** Palaver disposition modifier from Grime (2.2): upper class -15, lower class +5 at Grime >= 50. */
export function grimePalaverMod(s: PlayerState, cfg: PlayerConfig, npcClass: 'low' | 'middle' | 'upper'): number {
  if (!isGrimy(s, cfg)) return 0;
  return npcClass === 'upper' ? cfg.json.grime.upper_palaver : npcClass === 'low' ? cfg.json.grime.low_palaver : 0;
}

export const isRested = (s: PlayerState): boolean => s.rested_game_s > 0;

// ---- the fixed-step tick ------------------------------------------------------------------------

export interface TickOptions {
  outfits?: readonly OutfitDef[];
  bus?: EventBus;
}

/**
 * Advance the pools by `dt` real seconds. Regen, drains and timers; nothing here is announced per tick
 * except drowning damage and death (which go through `damage`).
 * Returns true if the player died this tick (drowning).
 */
export function tickPlayer(s: PlayerState, cfg: PlayerConfig, dt: number, input: PlayerTickInput = {}, opts: TickOptions = {}): boolean {
  if (dt <= 0 || s.dead) return false;
  const j = cfg.json;
  const gameS = dt * GAME_SECONDS_PER_REAL_SECOND;
  s.clock_s += dt;
  s.since_damage_s += dt;

  // Health regen: after the delay, up to the Fed ceiling. Runs in combat too; the delay is the gate.
  const regen = j.health_regen_by_difficulty[s.difficulty];
  const ceiling = regenCeilingHp(s, cfg);
  if (regen.hp_per_s > 0 && s.since_damage_s >= regen.delay_s && s.health < ceiling) s.health = Math.min(ceiling, s.health + regen.hp_per_s * dt);

  // Breath and drowning.
  let died = false;
  if (input.submerged) {
    s.breath_s = Math.max(0, s.breath_s - dt);
    if (s.breath_s <= 0) died = damage(s, cfg, j.drowning_hp_per_s * dt, 'drowning', opts.bus).died;
  } else s.breath_s = Math.min(j.breath_s, s.breath_s + (j.breath_s / j.breath_refill_s) * dt);

  // Stamina.
  const stCap = staminaCap(s, cfg);
  const outfit = outfitById(s.outfit, opts.outfits ?? DEFAULT_OUTFITS);
  const fx = outfitEffects(outfit, input.climate ?? 'mild', j.weather.wrong_outfit_stamina_regen_mult);
  if (input.sprinting && s.stamina > 0) {
    s.stamina = Math.max(0, s.stamina - j.stamina.sprint_per_s * dt);
    s.since_stamina_spend_s = 0;
  } else if (input.fast_swimming) {
    s.stamina = Math.max(0, s.stamina - j.stamina.fast_swim_per_s * dt);
    s.since_stamina_spend_s = 0;
  } else if (input.spending_stamina) {
    s.since_stamina_spend_s = 0;
  } else if (input.swimming) {
    s.since_stamina_spend_s += dt;
    s.stamina = Math.min(stCap, s.stamina + j.stamina.swim_regen_per_s * fx.stamina_regen_mult * dt);
  } else {
    s.since_stamina_spend_s += dt;
    if (s.since_stamina_spend_s >= j.stamina.regen_delay_s) {
      const mult = (isRested(s) ? j.stamina.rested_mult : 1) * fx.stamina_regen_mult;
      s.stamina = Math.min(stCap, s.stamina + j.stamina.regen_per_s * mult * dt);
    }
  }

  // Nerve: passive trickle up to 40% of cap; cigar buzz to the cap.
  const nvCap = nerveCap(s, cfg);
  const passiveCap = j.nerve.passive_cap_frac * nvCap;
  if (s.nerve < passiveCap) s.nerve = Math.min(passiveCap, s.nerve + j.nerve.passive_per_s * dt);
  if (s.cigar_s > 0) {
    const t = Math.min(dt, s.cigar_s);
    s.cigar_s -= t;
    s.nerve = Math.min(nvCap, s.nerve + j.nerve.cigar_regen_per_s * t);
  }
  s.cooldowns.watch_glance_s = Math.max(0, s.cooldowns.watch_glance_s - dt);
  s.cooldowns.bravado_s = Math.max(0, s.cooldowns.bravado_s - dt);
  s.precise_hits = s.precise_hits.filter(([t]) => s.clock_s - t < 10);

  // Game-time needs: Fed decay, Rested timer, Grime outdoors, overcharge.
  advanceNeeds(s, cfg, gameS, { outdoors: !!input.outdoors, grime_proof: fx.grime_proof });
  return died;
}

/** Closed-form game-time catch-up for Fed, Rested, Grime and the tonic overcharge (also used by time skips). */
export function advanceNeeds(s: PlayerState, cfg: PlayerConfig, gameS: number, opts: { outdoors: boolean; grime_proof?: boolean }): void {
  const j = cfg.json;
  const h = gameS / 3600;
  s.fed = Math.max(0, s.fed - j.fed.decay_per_game_h * SURVIVAL_BY_DIFFICULTY[s.difficulty].fed_decay_mult * h);
  s.rested_game_s = Math.max(0, s.rested_game_s - gameS);
  if (opts.outdoors && !opts.grime_proof) s.grime = Math.min(100, s.grime + j.grime.outdoor_per_game_h * h);
  if (s.overcharge.game_s > 0) {
    s.overcharge.game_s = Math.max(0, s.overcharge.game_s - gameS);
    if (s.overcharge.game_s === 0) {
      s.overcharge.frac = 0;
      s.health = Math.min(s.health, healthCap(s, cfg));
    }
  }
}

/**
 * Sleep or other time skip of `hours` game hours (2.2). Sleeping >= 4 h grants Rested for 12 h;
 * >= 6 h refills Nerve. Sleep also restores Health to the Fed ceiling (sleep is a Health refill in 2.1).
 */
export function skipTime(s: PlayerState, cfg: PlayerConfig, hours: number, opts: { sleeping: boolean; outdoors?: boolean; bus?: EventBus }): void {
  const j = cfg.json;
  advanceNeeds(s, cfg, hours * 3600, { outdoors: !!opts.outdoors, grime_proof: true });
  s.cigar_s = 0;
  s.cooldowns.watch_glance_s = 0;
  s.cooldowns.bravado_s = 0;
  s.precise_hits = [];
  s.since_damage_s = 1e6;
  s.since_stamina_spend_s = 1e6;
  s.stamina = staminaCap(s, cfg);
  if (!opts.sleeping) return;
  if (hours >= j.rested.sleep_min_game_h) s.rested_game_s = j.rested.duration_game_h * 3600;
  if (hours >= j.nerve.sleep_full_h) {
    const before = s.nerve;
    s.nerve = nerveCap(s, cfg);
    announce(opts.bus, 'nerve', s.nerve, nerveCap(s, cfg), s.nerve - before, 'sleep');
  }
  const ceil = regenCeilingHp(s, cfg);
  if (!s.dead && s.health < ceil) {
    const before = s.health;
    s.health = ceil;
    announce(opts.bus, 'health', s.health, healthCap(s, cfg), s.health - before, 'sleep');
  }
}

// ---- statuses -----------------------------------------------------------------------------------

export type Status = 'fed' | 'peckish' | 'hungry' | 'starving' | 'rested' | 'grimy' | 'overcharged' | 'cigar_buzz' | 'out_of_breath' | 'drowning' | 'winded' | 'wrong_clothes';

/** Statuses for the HUD pips and for other systems to read. */
export function statuses(s: PlayerState, cfg: PlayerConfig, climate: 'cold' | 'hot' | 'mild' = 'mild', outfits: readonly OutfitDef[] = DEFAULT_OUTFITS): Status[] {
  const out: Status[] = [];
  out.push(s.fed >= 60 ? 'fed' : s.fed >= 30 ? 'peckish' : s.fed >= 1 ? 'hungry' : 'starving');
  if (isRested(s)) out.push('rested');
  if (isGrimy(s, cfg)) out.push('grimy');
  if (s.overcharge.game_s > 0) out.push('overcharged');
  if (s.cigar_s > 0) out.push('cigar_buzz');
  if (s.breath_s < cfg.json.breath_s) out.push(s.breath_s <= 0 ? 'drowning' : 'out_of_breath');
  if (s.stamina <= 0) out.push('winded');
  if (outfitEffects(outfitById(s.outfit, outfits), climate).wrong_for_weather) out.push('wrong_clothes');
  return out;
}
