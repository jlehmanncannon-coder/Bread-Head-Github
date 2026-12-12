import type { EventBus, GameTime } from '../core';

/** economy.json `camp`. */
export interface CampJson {
  spirits: {
    start: number;
    daily_decay: number;
    chore: number;
    chore_daily_cap: number;
    dues_met_weekly: number;
    dues_missed: number;
    upgrade: number;
    party: number;
    agency_close_call: number;
    high: number;
    low: number;
  };
  dues: { frac_of_known_take_per_week: number; excess_triggers_cover: number; ledger_balance_saving: number };
  upgrades: { id: string; tiers_c: number[]; stash_slots?: number[]; search_chance_cut?: number[]; alert_m?: number[]; trail_decay_mult?: number; bark_agents_m?: number }[];
  chores: { id: string; s: number }[];
  events: string[];
  move: { player_choice_from_chapter: number; sites_per_region: [number, number]; cost_c: number; close_call_trail: number; close_call_game_days: number; forced_move_game_days: number };
  companion_fondness_per_activity: number;
}

/** What the camp needs from outside, per call. */
export interface CampPorts {
  now?: () => GameTime;
  bus?: EventBus;
}

/** The world as the camp sees it on a daily tick (Law, Agency, story calendar, roster). */
export interface CampDayContext {
  /** Gang members in camp today. */
  members: string[];
  /** Law Response Tier in the camp's region. */
  region_tier: number;
  /** Agency Trail in the camp's region. */
  region_trail: number;
  /** A newspaper (with or without a society story) reaches camp today. */
  newspaper?: boolean;
  /** Story calendar: someone's birthday today. */
  birthday?: string | null;
}
