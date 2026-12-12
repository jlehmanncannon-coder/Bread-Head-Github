/**
 * Master tunables for weapon handling (design/gunplay.md L.1 and the sections it cites).
 * Per-weapon numbers live in data/weapons/weapons.json; these are the framework constants.
 */

/** D.1 input buffers (action-time seconds). */
export const INPUT_BUFFER_FIRE_S = 0.2;
export const INPUT_BUFFER_RELOAD_S = 0.3;
/** D.1: ADS input during Drawing starts this long before the draw ends. */
export const ADS_DRAW_LEAD_S = 0.05;
export const INSERT_COMMIT_FRAC_DEFAULT = 0.7;
/** D.1 empty click. */
export const EMPTY_CLICK_S = 0.15;
/** D.1 misfire: hang-fire delay; jam clear time (generic). */
export const HANGFIRE_DELAY_S = 0.25;
export const JAM_CLEAR_S = 0.7;
/** D.1 swap: the next draw starts at this fraction of the holster. */
export const SWAP_OVERLAP_FRAC = 0.5;
/** D.2 draw-fire spread add. */
export const DRAW_FIRE_SPREAD_ADD_DEG = 0.5;
/** D.2 fanning. */
export const FAN_KICK_MULT = 1.3;
export const FAN_WEAR_MULT = 1.5;
/** D.2 spare-cylinder / D.3 loading-block / D.5 spare-tube refill when holstered out of combat. */
export const OUT_OF_COMBAT_REFILL_S = 6;
/** D.4 Ostrander. */
export const SEMI_JAM_AT_100 = 0.004;
export const SEMI_JAM_AT_30 = 0.04;
export const SEMI_MAG_COMMIT_FRAC = 0.6;
/** D.5 lever: viewmodel dip at most 1.5 degrees; aim untouched. */
export const LEVER_VIEWMODEL_DIP_DEG = 1.5;
/** D.5 Front-Loader hot barrel. */
export const HOT_BARREL_SHOTS = 10;
export const HOT_BARREL_WINDOW_S = 8;
export const HOT_BARREL_REST_S = 3;
export const HOT_BARREL_SWAY_MULT = 1.3;
/** D.5 Buttstock repeater: cycle split into lever 0.30 + hammer 0.18 (fractions of cycle_s). */
export const BUTTSTOCK_LEVER_FRAC = 0.3 / 0.48;
/** D.6 slam-fire. */
export const SLAM_FIRE_SPREAD_ADD_DEG = 0.5;
/** D.7 Nordvik cut-off. */
export const CUTOFF_TOGGLE_S = 0.2;
export const CUTOFF_SINGLE_LOAD_S = 0.45;
/** D.8 break action. */
export const HAMMER_COCK_S = 0.12;
export const DOUBLE_DISCHARGE_KICK_MULT = 1.8;
/** D.11 bows. */
export const BOW_LETDOWN_S = 0.2;
export const BOW_QUICK_RELEASE_MAX_F = 0.45;
export const BOW_SHAKE_GAIN = 2;
export const LONGBOW_CLUB_FORM_S = 0.15;
export const LONGBOW_CLUB_FORM_SPREAD_MULT = 0.5;
export const LONGBOW_CLUB_FORM_NERVE = 5;
/** D.12 thrown. */
export const THROW_RECOVER_S = 0.35;
export const THROW_NEXT_ITEM_S = 0.4;
export const THROW_CANCEL_S = 0.2;
/** D.13 melee. */
export const MELEE_CHAIN_MAX = 3;
export const MELEE_BLOCK_DAMAGE_MULT = 0.3;
export const QUICK_MELEE_DAMAGE = 25;
export const QUICK_MELEE_TOTAL_S = 0.45;
/** D.14 lasso. */
export const LASSO_TENSION_S = 0.6;
/** D.15 crank gun. */
export const CRANK_DISMOUNT_S = 0.3;
export const CRANK_HOPPER_RELOAD_S = 3.5;
/** E.1 recoil. */
export const M_ADS_KICK_LONG = 0.8;
export const M_ADS_KICK_ONE_HANDED = 0.85;
export const M_STANCE_KICK_CROUCH = 0.85;
export const M_MOUNT_KICK = 1.1;
export const M_DUAL_KICK = 1.2;
export const RECOIL_OMEGA_K = 3;
export const VISUAL_KICK_S = 0.08;
export const VISUAL_KICK_ROT_MULT = 1.5;
/** E.2 spread. */
export const BLOOM_DECAY_DELAY_S = 0.08;
export const MOVE_SPREAD: Record<string, { hip: number; ads: number }> = {
  standing: { hip: 1.0, ads: 1.0 },
  crouched: { hip: 0.85, ads: 0.8 },
  walking: { hip: 1.3, ads: 1.15 },
  running: { hip: 1.9, ads: 1.45 },
  airborne: { hip: 3.0, ads: 2.5 },
  landing: { hip: 1.5, ads: 1.3 },
};
/** K.5 blind fire. */
export const BLIND_FIRE_SPREAD_ADD_DEG = 8;
/** C.3 arm wing: weapon-arm spread ×2. */
export const ARM_WOUND_SPREAD_MULT = 2;
/** Wet grips: the doc names the penalty but gives no number; this is our value (reported). */
export const WET_GRIP_SPREAD_ADD_DEG = 0.25;
/** E.3 sway. */
export const SWAY_CROUCH_MULT = 0.7;
export const SWAY_FATIGUE_START_S = 4;
export const SWAY_FATIGUE_RAMP_S = 3;
export const SWAY_FATIGUE_MAX = 1.5;
export const SWAY_FATIGUE_RESET_S = 1;
export const STEADY_BREATH_S = 4;
export const STEADY_MULT = 0.2;
export const STEADY_EXHAUST_MULT = 1.3;
export const STEADY_EXHAUST_S = 2;
export const PLAYER_SUPPRESSION_PER_NEAR_MISS = 0.25;
export const PLAYER_SUPPRESSION_DECAY = 0.5;
export const PLAYER_SUPPRESSION_SWAY_MULT = 1.15;
export const PLAYER_SUPPRESSION_HOLD_S = 1.5;
/** E.4 FOV. */
export const FOV_HIP_V = 60;
export const FOV_ADS_V = 48;
export const FOV_ADS_PISTOL_V = 52;
export const TP_SHAKE_MULT = 0.6;
/** E.7 mounted. */
export const MOUNT_SPREAD: Record<string, { hip: number; ads: number; bob_deg: number }> = {
  standing: { hip: 1.0, ads: 1.0, bob_deg: 0 },
  walk: { hip: 1.2, ads: 1.15, bob_deg: 0.3 },
  trot: { hip: 1.8, ads: 1.6, bob_deg: 0.8 },
  canter: { hip: 2.2, ads: 1.9, bob_deg: 0.6 },
  gallop: { hip: 2.8, ads: 2.3, bob_deg: 1.0 },
};
export const STRIDE_APEX_SPREAD_MULT = 0.6;
export const STRIDE_APEX_VEL_FRAC = 0.2;
/** E.8 dual wield. */
export const DUAL_DRAW_S = 0.45;
export const DUAL_HIP_SPREAD_MULT = 1.5;
export const DUAL_FOCUS_SPREAD_MULT = 0.8;
export const DUAL_FOCUS_FOV_MULT = 0.9;
/** H.5 condition. */
export const WEAR_PER_SHOT: Record<string, number> = { black_powder: 0.12, smokeless: 0.03, none: 0 };
export const CONDITION_GOOD = 70;
export const CONDITION_BAD = 30;
export const CONDITION_ADS_SPREAD_MAX = 1.25;
export const CONDITION_CYCLE_MAX = 1.1;
export const MISFIRE_CHANCE = 0.03;
/** J.6 camera. */
export const FOV_PUNCH_DEG = 1.5;
export const FOV_PUNCH_ADS_DEG = 0.5;
export const FOV_PUNCH_RECOVER_S = 0.12;
export const TRAUMA_PER_6DEG = 0.06;
export const TRAUMA_DECAY = 1.6;
export const TRAUMA_SHAKE_DEG = 2.5;
/** E.1 impulse gas factors. */
export const GAS_FACTOR: Record<string, number> = { black_powder: 1.5, smokeless: 1.75, none: 0 };
/** A.1 sprint cancels; D.1 auto-reload default. */
export const DEFAULTS = {
  autoCock: true,
  autoCycle: true,
  boltCycle: 'on_release' as 'on_release' | 'auto',
  autoReloadOnEmpty: true,
};
