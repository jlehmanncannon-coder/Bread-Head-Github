/** The Gilded Hour tunables (design/gunplay.md F, L.1). Difficulty preset ids per DECISIONS D8. */

export type DifficultyPreset = 'greenhorn' | 'hand' | 'old_hand' | 'purist';

export const GH_WORLD_SCALE: Record<DifficultyPreset, number> = { greenhorn: 0.3, hand: 0.4, old_hand: 0.55, purist: 0.7 };
export const GH_WORLD_SCALE_MIN = 0.3;
export const GH_WORLD_SCALE_MAX = 0.7;
export const GH_PLAYER_ACTION_K = 1.8;
export const GH_PLAYER_MOVE_K = 1.25;
export const GH_TURN_MULT = 0.8;
export const GH_MIN_ENTER = 35;
export const GH_COOLDOWN_S = 1.5;
export const GH_DRAIN_BASE = 12;
export const GH_DRAIN_RAMP = 0.15;
export const GH_SHOT_COST = 4;
export const GH_TICK_S = 0.6;
export const GH_TICK_STEP_S = 0.04;
export const GH_TICK_MIN_S = 0.4;
export const GH_TICK_WINDOW_S = 0.11;
export const GH_TICK_WINDOW_GREENHORN_S = 0.15;
export const GH_CHAIN_CAP = 6;
export const GH_CHAIN_TRICK_ALWAYS = 3;
export const GH_CHAIN_DOUBLE_REWARDS = 4;
export const GH_FINALE_RADIUS_M = 6;
export const GH_FINALE_STUN_S = 1.2;
export const GH_FINALE_MORALE = -30;
export const GH_TRICK_MORALE_MULT = 1.5;
export const GH_TELL_SHIFT_S = 1.5;
export const GH_TELL_CHAIN = 2;
export const GH_TELL_REWARD_MULT = 1.5;
export const GH_TELLS = ['gun_hand', 'hat_brim', 'belt_buckle', 'spur'] as const;
export const GH_TIER2_SWAY_MULT = 0.3;
export const GH_TIER2_RECOVERY_MULT = 2;
export const GH_TIER2_OFFTICK_KICK_MULT = 0.8;
export const GH_VALET_S = 0.2;
/** Tier 5 On the Account: cents per second, doubling period, cap (data cover.json family_purse.signet_credit.gilded_hour). */
export const GH_ACCOUNT_START_C_PER_S = 200;
export const GH_ACCOUNT_DOUBLING_S = 2;
export const GH_ACCOUNT_CAP_C_PER_S = 6400;
export const GH_ACCOUNT_GANG_RADIUS_M = 30;
export const GH_ACCOUNT_UNLOCK_FLAG = 'global.on_the_account';

/** F.2 combat style Nerve amounts (gunplay owns them; systems caps their sum). */
export type TrickKind = 'head_shot' | 'hat' | 'disarm' | 'buckle' | 'rope' | 'ricochet_kill' | 'nonlethal_takedown' | 'cigar' | 'plain_kill';
export const NERVE_REWARD: Record<TrickKind, number> = {
  head_shot: 6,
  hat: 10,
  disarm: 10,
  buckle: 12,
  rope: 15,
  ricochet_kill: 15,
  nonlethal_takedown: 8,
  cigar: 8,
  plain_kill: 0,
};
/** Comedy weak points (C.6) for chain 3 and the Grand Finale. */
export const COMEDY_WEAK_POINTS: ReadonlySet<TrickKind> = new Set<TrickKind>(['hat', 'disarm', 'buckle', 'rope', 'cigar']);

export interface GildedTuningOverride {
  /** Use a world scale data file instead of the defaults (systems' difficulty data). */
  worldScale?: Partial<Record<DifficultyPreset, number>>;
}
