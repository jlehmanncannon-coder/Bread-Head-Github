/**
 * Player tunables, read from data/systems/player.json and reconciled with the brief.
 *
 * BRIEF section 10 ("Player. Health 150.") overrides systems.md 2.1 and player.json (base 100, max 160).
 * We keep the doc's Habit headroom (+60 from the Hide habit), so the health cap runs 150 -> 210.
 */
export type Difficulty = 'greenhorn' | 'hand' | 'old_hand' | 'purist';

export interface PlayerJson {
  pools: Record<'health' | 'stamina' | 'nerve', { base: number; max: number }>;
  health_regen_by_difficulty: Record<Difficulty, { hp_per_s: number; delay_s: number }>;
  drowning_hp_per_s: number;
  breath_s: number;
  breath_refill_s: number;
  tonics: { common: { hp: number; price_c: number }; fine: { hp: number; cap_bonus: number; cap_bonus_game_h: number; polish: number; price_c: number } };
  stamina: {
    sprint_per_s: number;
    fast_swim_per_s: number;
    swim_regen_per_s: number;
    dive_roll: number;
    melee_light: number;
    melee_heavy: number;
    grapple: number;
    regen_per_s: number;
    regen_delay_s: number;
    rested_mult: number;
  };
  nerve: {
    passive_per_s: number;
    passive_cap_frac: number;
    coffee: number;
    cigar: number;
    cigar_regen_per_s: number;
    cigar_regen_s: number;
    chew: number;
    watch_glance: number;
    watch_cooldown_s: number;
    precise_hit: number;
    precise_hit_cap_per_10s: number;
    bravado: number;
    bravado_cooldown_s: number;
    card_win: number;
    stifle_cost: number;
    sleep_full_h: number;
    fine_meal?: number;
    brandy?: number;
    clean_outfit?: number;
    hot_bath_to_full?: boolean;
  };
  fed: { decay_per_game_h: number; ceiling: { min: number; frac: number }[]; meals: Record<string, number> };
  rested: { sleep_min_game_h: number; duration_game_h: number };
  grime: { outdoor_per_game_h: number; brawl: number; swamp_swim: number; mud_roll: number; river_wash: number; threshold: number; upper_palaver: number; low_palaver: number };
  weather: { wrong_outfit_stamina_regen_mult: number; damage: boolean };
  fall: { points: [number, number][]; roll_window_s: number; roll_bonus_m: number; water_depth_min_m: number; water_safe_m: number; ragdoll_from_m: number };
  death: { doctor_fee_frac: number; doctor_fee_min_c: number; doctor_fee_max_c: number; time_skip_game_h: number; doctor_radius_m: number; camp_radius_m: number; agency_saves: boolean };
}

/** systems.md 21.2 "Survival" row; not in player.json, so it lives here (reported). */
export const SURVIVAL_BY_DIFFICULTY: Record<Difficulty, { fed_ceiling: boolean; fed_decay_mult: number }> = {
  greenhorn: { fed_ceiling: false, fed_decay_mult: 1 },
  hand: { fed_ceiling: true, fed_decay_mult: 1 },
  old_hand: { fed_ceiling: true, fed_decay_mult: 1.3 },
  purist: { fed_ceiling: true, fed_decay_mult: 1.3 },
};

/** systems.md 2.5: the wanted death fee, from law.json death_while_wanted (duplicated: the doc number). */
export const WANTED_DEATH_FEE_FRAC = 0.25;

/** The brief's player health. */
export const BRIEF_HEALTH_BASE = 150;

export interface PlayerConfig {
  json: PlayerJson;
  caps: Record<'health' | 'stamina' | 'nerve', { base: number; max: number }>;
}

export function playerConfig(json: PlayerJson): PlayerConfig {
  const hp = json.pools.health;
  return {
    json,
    caps: {
      health: { base: BRIEF_HEALTH_BASE, max: BRIEF_HEALTH_BASE + (hp.max - hp.base) },
      stamina: { ...json.pools.stamina },
      nerve: { ...json.pools.nerve },
    },
  };
}
