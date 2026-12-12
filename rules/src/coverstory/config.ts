/**
 * Cover configuration: the parsed cover.json, typed, plus the few tunables the doc or story bible states but the
 * data does not carry yet (`extras`), plus corrections where data disagrees with the doc (doc wins; see DOC_CORRECTIONS).
 */
import { buildDeedCatalog, type DeedCatalog } from '../deeds';

export type Category =
  | 'table' | 'speech' | 'learning' | 'taste' | 'etiquette' | 'squeamish' | 'money' | 'baron'
  | 'recognition' | 'agency' | 'heirloom' | 'formal_wear' | 'posh_palaver' | 'rough' | (string & {});

export interface ExcuseData { id: string; text: string; plausibility: Record<string, number>; requires_legend: string | null }
export interface SlipData { id: string; category: string; tier: number; contexts: string[]; urge_text: string; indulge_reward: string }
export interface LegendData { id: string; mitigation: Record<string, number>; proof_event: string; contradiction_event: string }

/** The shape of data/systems/cover.json (only what the code reads). */
export interface CoverData {
  member_defaults: { perceptiveness: number; gossip: number; class_resentment: number; worldliness: number; can_confide: boolean; vice: string; fondness: number; start_hunch?: number; hard_questions_eligible?: boolean };
  hunch: {
    min: number; max: number; per_deed_cap: number; confidant_shield_mult: number; confidant_shield_radius_m: number;
    fondness_mult_at_0: number; fondness_mult_at_100: number; worldliness_categories: string[]; worldliness_base: number;
    daily_decay: number; residue_thresholds: number[]; residue_step: number; residue_cap_before_squint: number;
    residue_after_squint: number; residue_hard_cap: number; low_spirits_gain_mult: number; low_spirits_threshold: number;
  };
  gossip: {
    min: number; max: number; witness_factor: number; diffusion_rate_per_game_h: number; diffusion_gossip_offset: number;
    party_mult: number; daily_decay: number; yarn_reduction_min: number; yarn_reduction_max: number; newspaper_gain: number;
    town_talk_posh_gain_min: number; town_talk_posh_gain_max: number; murder_of_recogniser_gain: number;
  };
  cover_display: { weight_max_hunch: number; weight_mean_hunch: number; confidant_counts_as: number; bought_counts_as: number; bands: { id: string; min: number }[]; unmasked_if_fraction_at_100: number };
  member_bands: ({ id: string; min: number } & Record<string, number | string>)[];
  severity_mult: { minor: number; moderate: number; major: number };
  categories: Record<string, Record<string, number | string | boolean>>;
  money_rules: {
    known_take_window_game_days: number; purchase_ratio_floor_c: number; purchase_ratio_steps: { ratio_gt: number; base: number }[];
    kitty_excess_mult: number; kitty_excess_per_point_c: number; kitty_excess_cap: number; fresh_notes_spent_base: number;
    upper_outfit_in_camp_per_game_h: number; upper_outfit_daily_cap: number;
  };
  lower_sources: {
    rough_act_per_witness: Record<string, number>; rough_daily_cap_per_member: number; grime_camp_threshold: number; grime_camp_daily: number;
    yarn_listener_min: number; yarn_listener_max: number; drink_under_table: number; drink_under_table_cooldown_game_days: number;
    let_them_win_per_hand: number; let_them_win_max_per_session: number; shared_danger_per_kill: number; shared_danger_cap_per_job: number;
    legend_proof: number; gang_jailbreak_rescue: number; rob_ht_train_on_job: number;
  };
  slip_director: {
    base_rate_per_real_min: number; cooldown_real_min: number; cooldown_after_squint_game_days: number; max_per_game_day: number;
    eligibility_radius_m: number; suppress_within_objective_change_s: number; chapter_mult: number[]; target_mean_hunch_by_chapter: number[];
    bias_band: number; bias_high: number; bias_low: number; no_repeat_window: number; director_cannot_cross_from_below: number;
  };
  reflex: {
    window_s: number; relaxed_window_mult: number; urge_start_frac: number; rise_pct_per_s_base: number; rise_pct_per_s_per_tier: number;
    wobble_amp_pct_per_tier: number; wobble_hz: number; stifle_push_pct_per_s: number; breeding_line_frac: number; success_time_below_s: number;
    /** Two-sided gauge (D54): push grows with tier; the composure band's lower edge; the over-stifle floor; time needed in the band. */
    stifle_push_pct_per_s_per_tier?: number; stiff_line_frac?: number; over_stifle_fail_frac?: number; success_time_in_band_s?: number;
    /** Randomise the wobble phase per card from the `slips` stream (D54). */
    random_phase?: boolean;
    /** D54: share of a slip's Hunch cost that witnesses still gain when it is stifled (the strangled pause). */
    stifled_hunch_frac?: number;
    /** D54: multiplier on the category base for slip deeds (tag `slip`) and stifle leaks. */
    slip_gain_mult?: number;
    stifle_nerve_cost: number; stifle_polish: number; indulge_polish: number; tier_by_severity: Record<string, number>;
  };
  fib: {
    window_s: number; fatigue_base: number; fatigue_decay_one_use_per_game_days: number; worldliness_mod_a: number; worldliness_mod_b: number;
    legend_excuse_without_legend_mult: number; rough_excuse_bonus: number; rough_excuse_backfire_courage_gt: number; rough_excuse_backfire: number;
  };
  excuses: ExcuseData[];
  slips: SlipData[];
  polish: { min: number; max: number; start: number; decay_per_game_h: number; sources: Record<string, number>; grime_decay_mult_threshold: number; grime_decay_mult: number; benefits: ({ min: number } & Record<string, number | boolean>)[] };
  recognition: {
    radius_m: number; continuous_s: number; reroll_game_min: number; face_exposure: Record<string, number>; disguise_rating: Record<string, number>;
    hush_window_s: number; hush_cut_bark_s: number; hush_bribe_c_per_chapter: number; gang_radius_m: number; trail_gain: number; dossier_gain: number;
  };
  legends: { max_active: number; switch_gossip_cost: number; list: LegendData[]; availability_by_chapter: Record<string, number> };
  squint: {
    deny_rounds: number; deny_wins_needed: number; deny_plausibility_needed: number; deny_win_hunch: number; deny_win_floor_add: number;
    confide_max_confidants: number; loose_lips_weekly_chance_per_gossip: number; loose_lips_gossip: number; buy_cost_c_per_chapter: number;
    bought_hunch_lock: number; bought_demand_c_per_chapter: number; bought_demand_every_game_days: number;
    bluster_requires: { decency_max: number; or_polish_max: number }; bluster_hunch: number; bluster_floor_add: number;
    hostile_knower_gossip_mult: number; hostile_knower_spread_per_day: number;
    triggers?: string[]; deny_fail_result?: string; scripted_confidants_count_toward_cap?: boolean;
  };
  /** Trust after the reveal (D26). */
  trust?: { min: number; max: number; active_while_flag: string; start_base: number; start_per_in_the_know: number; start_bonus_if_avg_cover_ch1_5_above_60: number; start_penalty_if_avg_cover_ch1_5_below_40: number };
  unmasking: {
    mission_id: string; witnesses: number; acquit_rebuttals_needed: number; acquit_hunch: number; acquit_floor_add: number;
    probation_exile_game_days: number; probation_fine_c_per_chapter: number; probation_return_hunch: number; probation_return_job: string;
    /** D55: no director slips and no new trial for this long after a verdict. */
    post_trial_grace_game_days?: number;
  };
  /** Tunables moved from code defaults into data (D54); same shape as CoverExtras. */
  tunables?: Partial<CoverExtras> & { note?: string };
  family_purse: {
    wire_home: { cooldown_game_days: number; tiers: { id: string; amount_c: number; unlock_chapter: number; arrive_game_h: number; trail: number; dossier: number; polish: number; society_story?: boolean; agent_team_dispatched?: boolean }[] };
    signet_credit: { max_purchase_c: number; trail_base: number; trail_per_1000c: number; dossier: number; polish: number; ledger_marks_for_accountant: number; ledger_window_game_days: number; gang_radius_m: number; freeze_days_after_accountant?: number;
      gilded_hour?: { start_c_per_s: number; doubling_s: number; cap_c_per_s: number; ledger_marks_per_activation: number; money_deed_if_gang_los_within_m: number; unlock_flag: string } };
    fresh_notes: { trail_per_10000c_spent: number; washing: { fence_rate: number; fence_trail: number; poker_remark_chance: number; faro_rate: number; found_on_job_cap_c: number; jeweller_route_rate: number; jeweller_route_game_days: number } };
    family_lawyers: { trail_all_regions: number; dossier: number; agents_eta_real_min: number; uses_per_chapter: number; second_use_society_story: boolean };
    fortune_display_start_c: number;
    fortune_growth_c_per_real_s: number;
  };
}

/** Tunables stated in the doc or story bible. Read from cover.json `tunables` (D54); DEFAULT_EXTRAS is the fallback for older data. */
export interface CoverExtras {
  /** Doc 21.2 Gossip slider: slip-rate multiplier and Hunch-gain multiplier per preset. */
  difficulty: Record<'greenhorn' | 'hand' | 'old_hand' | 'purist', { slip_mult: number; hunch_mult: number }>;
  /** Witness weight for a gang member's clear view (filled dot) and peripheral view (half dot); doc 1.5 / 6.5.2. */
  gang_clear_weight: number;
  gang_peripheral_weight: number;
  /** D28: Scrubbed lasts one game day; seen on arrival in camp = Minor `formal_wear` deed sized as the story's -2 (2 per witness). */
  scrubbed_duration_game_days: number;
  scrubbed_per_witness_flat: number;
  /** Last chapter whose Cover counts toward the Trust start average (story bible 6.1: chapters 1-5). */
  trust_last_cover_chapter: number;
  /** Ostentation (gunplay `cover_risk_add`, horse `cover_leak_tag`): Hunch per real second per unit of risk while in view, daily cap shared with fine clothing. */
  ostentation: { weapon_hunch_per_risk_per_real_s: number; tack_leak_risk: number; daily_cap: number };
  /** D31: the horse's `shine` at or above this in camp is a Minor Cover deed (once per member per day). */
  horse_shine_threshold: number;
  /** Bought members: days of grace to pay a demand before it counts as missed. */
  bought_grace_game_days: number;
  /** Heirloom watch glance (doc 2.1): Nerve +15, 120 s cooldown. */
  watch_glance_nerve: number;
  watch_glance_cooldown_real_s: number;
  /** Campfire Yarn once per game night; Buy Up the Edition window (doc 16.2). */
  yarn_cooldown_game_h: number;
}

export const DEFAULT_EXTRAS: CoverExtras = {
  difficulty: {
    greenhorn: { slip_mult: 0.5, hunch_mult: 0.6 },
    hand: { slip_mult: 1.0, hunch_mult: 1.0 },
    old_hand: { slip_mult: 1.4, hunch_mult: 1.25 },
    purist: { slip_mult: 1.4, hunch_mult: 1.25 },
  },
  gang_clear_weight: 1.0,
  gang_peripheral_weight: 0.7,
  scrubbed_duration_game_days: 1,
  scrubbed_per_witness_flat: 2,
  trust_last_cover_chapter: 5,
  ostentation: { weapon_hunch_per_risk_per_real_s: 0.05, tack_leak_risk: 0.1, daily_cap: 6 },
  horse_shine_threshold: 0.6,
  bought_grace_game_days: 1,
  watch_glance_nerve: 15,
  watch_glance_cooldown_real_s: 120,
  yarn_cooldown_game_h: 12,
};

/**
 * Where cover.json disagrees with design/systems.md, the doc wins. Each correction is applied by buildCoverConfig
 * and listed here so it can be reported and later fixed in the data.
 */
export const DOC_CORRECTIONS: { path: string; data: unknown; doc: unknown; section: string }[] = [
  // Empty: prison_library learning is 0.8 in cover.json since D54. The guard in buildCoverConfig stays for old data.
];

export interface CoverConfig {
  data: CoverData;
  extras: CoverExtras;
  catalog: DeedCatalog;
  slipById: Record<string, SlipData>;
  excuseById: Record<string, ExcuseData>;
  legendById: Record<string, LegendData>;
  /** Legend id -> the excuse that requires it (the Legend's own Fib). */
  legendExcuse: Record<string, string>;
}

/** Build the runtime config. `honor` (honor.json) is optional and only adds its `cover_category` deeds to the catalog. */
export function buildCoverConfig(cover: CoverData, opts: { honor?: { deeds: Record<string, { cover_category?: string }> }; extras?: Partial<CoverExtras> } = {}): CoverConfig {
  const data: CoverData = JSON.parse(JSON.stringify(cover));
  // Doc corrections.
  const pl = data.excuses.find((e) => e.id === 'prison_library');
  if (pl && pl.plausibility.learning === 0.4) pl.plausibility.learning = 0.8;
  const { note: _note, ...fromData } = data.tunables ?? {};
  const extras: CoverExtras = { ...DEFAULT_EXTRAS, ...fromData, ...(opts.extras ?? {}) };
  const catalog = buildDeedCatalog({ cover: data as never, honor: opts.honor });
  const slipById: Record<string, SlipData> = {};
  for (const s of data.slips) slipById[s.id] = s;
  const excuseById: Record<string, ExcuseData> = {};
  const legendExcuse: Record<string, string> = {};
  for (const e of data.excuses) {
    excuseById[e.id] = e;
    if (e.requires_legend && !legendExcuse[e.requires_legend]) legendExcuse[e.requires_legend] = e.id;
  }
  const legendById: Record<string, LegendData> = {};
  for (const l of data.legends.list) legendById[l.id] = l;
  return { data, extras, catalog, slipById, excuseById, legendById, legendExcuse };
}
