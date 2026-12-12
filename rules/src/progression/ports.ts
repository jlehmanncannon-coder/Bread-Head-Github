import type { EventBus } from '../core';

/**
 * Things the player does that progression counts. Other modules (gunplay, melee, palaver, Cover, agency,
 * parlour, nature, camp, missions) emit their own events; integration translates them into these and either
 * calls `recordActivity` or emits `progression_activity` on the bus (see `attachProgression`).
 */
export type ProgressActivity =
  | { type: 'damage_survived'; hp: number }
  | { type: 'meal_eaten' }
  | { type: 'sprint_m'; m: number }
  | { type: 'swim_m'; m: number }
  | { type: 'focus_used' }
  | { type: 'brawl_won' }
  | { type: 'lockpick' }
  | { type: 'robbery'; kind: 'store' | 'stagecoach' | 'train' | 'bank' | 'mansion' | 'person'; ht?: boolean; no_shots?: boolean; method?: string }
  | { type: 'animal_skinned'; species: string; size: 'small' | 'medium' | 'large'; quality: number; legendary?: boolean }
  | { type: 'palaver_success'; gentry?: boolean }
  | { type: 'fib_success' }
  | { type: 'rough_act_in_camp' }
  | { type: 'parlour_game_played'; game: string }
  | { type: 'agency_escape'; kind: 'encounter' | 'capture' }
  | { type: 'mansion_burgled' }
  | { type: 'bounty_delivered'; region: string; alive: boolean; gimmick?: string | null; tier?: string; no_kills?: boolean }
  | { type: 'lawful_job'; region: string }
  | { type: 'help_encounter'; region: string }
  | { type: 'crime'; region: string; severity: number }
  /** Anything a Feat counts that has no dedicated type: `key` is a FEAT_RULES key, `tag` makes it count distinct values. */
  | { type: 'feat'; key: string; amount?: number; tag?: string };

export interface ProgressionPorts {
  bus?: EventBus;
  /** How many gang members there are (for "beat every gang member"). Default 8. */
  gangSize?: () => number;
}

declare module '../core/events' {
  interface RuleEvents {
    /** Input: integration emits this; progression listens (attachProgression). */
    progression_activity: ProgressActivity;
  }
}
