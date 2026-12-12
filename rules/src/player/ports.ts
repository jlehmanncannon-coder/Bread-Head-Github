import type { EventBus } from '../core';
import type { Difficulty } from './data';
import type { Climate } from './outfits';

/** What the player module needs from outside. All optional except where a function asks for it. */
export interface PlayerPorts {
  bus?: EventBus;
}

/** Per-tick situation, supplied by the controller (systems movement), gunplay and the world. */
export interface PlayerTickInput {
  sprinting?: boolean;
  /** Normal swim regenerates stamina; fast swim drains it. */
  swimming?: boolean;
  fast_swimming?: boolean;
  /** Head under water: breath runs down, then drowning. */
  submerged?: boolean;
  /** Spending stamina on something else this tick (melee, climbing a ladder held) keeps regen gated. */
  spending_stamina?: boolean;
  outdoors?: boolean;
  climate?: Climate;
}

/** Everything resolveDeath needs to know about where the player fell. */
export interface DeathContext {
  in_mission: boolean;
  /** Any HP-0 during an agency encounter becomes a capture (2.5). */
  agency_encounter: boolean;
  /** Region bounty if wanted there. */
  wanted?: { region: string; bounty_c: number } | null;
  /** Distance to the nearest town doctor (outside the wanted region when wanted), metres. */
  doctor_m?: number | null;
  /** Distance to camp (outside the wanted region when wanted), metres. */
  camp_m?: number | null;
  cash_c: number;
  /** D49 Winded: in a gang mission with a companion within this many metres (null = none). */
  companion_m?: number | null;
  in_gang_mission?: boolean;
  /** Winded already used since the last checkpoint. */
  winded_used?: boolean;
}

export type { Difficulty };
