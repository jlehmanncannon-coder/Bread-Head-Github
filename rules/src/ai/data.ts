/**
 * Typed views of data/ai/*.json and data/weapons/weapons.json, and `buildAiData` which indexes them once.
 * Rule modules never read files: the caller parses JSON and hands it in (tests use loadData()).
 * Difficulty preset ids are read from the data (a continuity editor may rename them); nothing here names one.
 */

// --------------------------------------------------------------------------------------------- archetypes

export interface ArchetypeCombat {
  accuracy_skill: number;
  aim_settle_s: number;
  reaction_s: number;
  courage: number;
  morale_start: number;
  aggression: number;
  discipline: number;
  move_speed_mult: number;
  aim_bias: 'torso' | 'legs';
  targets_horses: boolean;
  peek_exposure_s: [number, number];
  hide_s: [number, number];
  can_surrender: boolean;
  can_flee: boolean;
  fake_surrender: boolean;
  hat_chase_chance: number;
}

export interface ArchetypeDef {
  id: string;
  name: string;
  faction: string;
  class: 'combatant' | 'civilian' | 'agent' | 'companion';
  personality: string;
  health: { hp: number; torso_armour_mult: number; downed_allowed: boolean };
  lethality: 'lethal' | 'nonlethal' | 'alive_preferred';
  roles: string[];
  combat: ArchetypeCombat;
  perception: { profile: string; sight_mult: number; hearing_mult: number };
  ranges_m: { preferred: number; min: number; max: number };
  behaviours: string[];
  loadout: {
    primary: string | null;
    secondary: string | null;
    thrown: { id: string; count: number } | null;
    ammo_overrides: Record<string, string>;
    tools: string[];
  };
  mounted: boolean;
  cover_profile: string;
  bark_set: string;
  quirk: string;
  notes: string;
}

export interface ArchetypesFile {
  archetypes: ArchetypeDef[];
  behaviour_catalog: { id: string; design_section: string; desc: string }[];
  tool_requests: Record<string, { owner: string; status: string }>;
}

// --------------------------------------------------------------------------------------------- factions

export interface StanceDef {
  fire: string;
  friendly_fire_check: boolean;
  shares_memory: boolean;
  helps: boolean;
  limb_bias?: number;
  damage_floor_hp?: number;
  overflow_to_snare?: boolean;
  threat_radius_m?: number;
  watch_target?: boolean;
  capture_when_downed?: boolean;
}

export interface FactionsFile {
  stances: Record<string, StanceDef>;
  factions: { id: string; name: string; lethal_default: boolean }[];
  columns: string[];
  relations: Record<string, string[]>;
  dynamic_rules: Record<string, { desc: string; [k: string]: unknown }>;
  friendly_fire: { check_ray_every_shot: boolean; ally_clearance_m: number; hold_fire_if_ally_within_deg: number; companion_player_clearance_deg: number };
}

// --------------------------------------------------------------------------------------------- squads

export interface SquadTemplate {
  id: string;
  faction: string;
  members: { archetype: string; role: string; count?: number }[];
  token_caps: Partial<Record<string, number>>;
  plans: string[];
  opening?: string;
  behaviour_context?: string;
  vehicle?: string;
  rout_at_losses_frac?: number;
}

export interface SquadsFile {
  roles: Record<string, { desc: string; token_priority: number; max_per_squad?: number }>;
  token_scoring: { seen_by_player_recent_s: number; reallocate_interval_s: number; steal_margin: number };
  plans: Record<string, { desc: string; min_members?: number; [k: string]: unknown }>;
  morale: {
    ai_additions: Record<string, number>;
    thresholds: { fall_back: number; surrender_or_flee: number; rout_squad: number };
  };
  leaders: {
    on_death: { squad_morale_delta: number; plans_disabled_s: number; fire_token_delta: number; succession_chance: number; succession_delay_s: number; successor_restores_frac: number };
    rally_cooldown_s: number;
    orders_audible_m: number;
  };
  templates: SquadTemplate[];
}

// --------------------------------------------------------------------------------------------- difficulty

export interface DifficultyPreset {
  id: string;
  systems_preset_id: string;
  gunplay_mirror: { fire_tokens: number; npc_damage_mult: number; m_diff: number; telegraph_s: number; gilded_hour_world_scale: number };
  tokens: { fire: number; advance: number; flank: number; throw: number; melee_rush: number; capture_throw: number; offscreen_fire_max: number };
  throw_squad_cooldown_s: number;
  p_hit_cap: number;
  reaction_mult: number;
  aim_settle_mult: number;
  token_rotation_s: [number, number];
  hit_intent_interval_s: number;
  min_gap_between_player_hits_s: number;
  last_stand_mercy: { below_hp_frac: number; p_hit_mult: number; duration_s: number; cooldown_s: number };
  peek_spot_punish_add: number;
  dynamite_min_land_to_blast_s: number;
  pin_time_before_flank_s: number;
  pin_time_before_dynamite_s: number;
  aggression_mult: number;
  flank_plan_cooldown_s: number;
  morale_damage_mult: number;
  near_miss_director_gap_s: number;
  capture: { snare_gain_mult: number; capture_tokens: number; throw_telegraph_s: number };
}

export interface DifficultyFile {
  presets: DifficultyPreset[];
  default_preset: string;
  invariants: string[];
}

// --------------------------------------------------------------------------------------------- perception

export interface PerceptionFile {
  awareness: {
    states: { id: string; min: number }[];
    fill_at_5m_per_s: number;
    fill_at_edge_per_s: number;
    drain_per_s: number;
    drain_delay_s: number;
    hold_engaged_after_contact_lost_s: number;
  };
  sight: {
    notice_range_m: Record<string, number>;
    alerted_range_mult: number;
    engaged_track_range_m: Record<string, number>;
    cones_deg_half: { focus: number; main: number; peripheral: number };
    cone_mult: { focus: number; main: number; peripheral: number };
    peripheral_max_range_m: { day: number; night: number };
    eye_height_m: { standing: number; crouched: number; mounted: number };
    light_mult: Record<string, number>;
    weather_range_mult: Record<string, number>;
    stance_mult: Record<string, number>;
    motion_mult: Record<string, number>;
    target_size_mult: Record<string, number>;
    foliage_mult_crouched: number;
    smoke_transmission_per_puff: number;
    body_parts: { id: string; weight: number; sample_offset_m: [number, number, number] }[];
    rays_per_update: { near_lt_30m: number; far: number };
    update_interval_s: { engaged: number; alerted: number; unaware_near: number; unaware_far: number };
    visible_threshold: number;
  };
  hearing: {
    gunshot: { indoor_to_outdoor_mult: number; through_walls_cap_m: number; alert_within_frac: number; position_error_frac_of_distance: number };
    footsteps_m: Record<string, number>;
    event_m: Record<string, number>;
    occlusion: { same_building_room_mult: number; different_room_mult: number; inside_vs_outside_mult: number; ridge_block_mult: number };
  };
  memory: {
    target_slots: number;
    lkp_uncertainty_m: { start: number; growth_mps: number; cap: number };
    confidence_tau_s: number;
    velocity_ema_tau_s: number;
    forget_to_search_s: number;
    search_duration_s: [number, number];
    search_radius_m: { start: number; end: number };
    return_to_calm_s: number;
    peek_spot_memory_s: number;
    peek_spot_radius_m: number;
  };
  communication: {
    shout_radius_m: { outdoor: number; indoor_same_room: number; indoor_other_room: number };
    share_delay_s: [number, number];
    leader_whistle_radius_m: number;
    alarm: { hop_delay_s: number; hop_radius_m: number; bell_radius_m: number };
  };
  profiles: Record<string, { sight_mult: number; hearing_mult: number; fill_mult: number; binoculars?: boolean; binocular_range_mult?: number; binocular_cone_half_deg?: number }>;
}

// --------------------------------------------------------------------------------------------- cover

export interface CoverFile {
  generation: {
    height_classes_m: { none_below: number; low: [number, number]; low_tall: [number, number]; high_from: number };
    face_min_width_m: number;
    point_spacing_m: number;
    edge_inset_m: number;
    standoff_m: number;
    lean_edge_zone_m: number;
    corner_neighbour_gap_m: number;
    merge_radius_m: number;
    source_tags: string[];
  };
  materials: { quality: Record<string, number>; from_tag_default: Record<string, string> };
  protection: { half_angle_deg: Record<string, number>; soft_edge_cos: number; hide_head_height_m: Record<string, number>; vertical_margin_m: number; min_primary_protection: number };
  scoring: {
    candidate_radius_m: number;
    candidate_cap: number;
    ray_validate_top_k: number;
    travel_norm_m: number;
    range_tolerance_frac: number;
    ally_crowd_radius_m: number;
    danger_radius_m: Record<string, number>;
    danger_memory_s: number;
    rescore_interval_s: { in_cover: number; moving: number };
  };
  profiles: Record<string, Record<string, number>>;
  companion_extra: { player_fire_cone_half_deg: number; max_dist_from_player_m: number; min_dist_from_player_m: number };
  peek: {
    expose_frac: Record<string, number>;
    transition_s: { peek_up: number; lean_out: number; duck: number };
    hat_tell_lead_s: number;
    same_side_repeat_chance: number;
    blind_fire_spread_add_deg: number;
    blind_fire_suppression_threshold: number;
  };
  leave_rules: {
    flanked_protection_below: number;
    penetrations_before_relocate: number;
    dynamite_within_m: number;
    out_of_range_s: number;
    stale_cover_s: number;
    player_within_m: number;
    reload_never_in_open_if_cover_within_m: number;
  };
  table_flip: { trigger_no_cover_within_m: number; reach_m: number; flip_s: number };
  player_cover_read: { pinned_after_s: number; suppress_player_cover_shots_per_s: number };
}

// --------------------------------------------------------------------------------------------- accuracy

export interface AccuracyFile {
  p_base: { amplitude: number; r0_m_per_effective_m: number };
  gunplay_multipliers: {
    m_move_target: Record<string, number>;
    m_cover_target: Record<string, number>;
    m_visibility: Record<string, number>;
    m_flinch: { after_hit: { mult: number; s: number }; after_near_miss: { mult: number; s: number } };
  };
  ai_multipliers: {
    m_track: { reset_on_lost_los_s: number; keep_frac_on_reacquire_within_s: { s: number; frac: number } };
    m_first: { value: number };
    m_wound: { arm_wing: number; limp: number; downed: number; bleeding_per_stack: number; disarmed_backup: number };
    m_self_move: Record<string, number>;
    m_mount_self: Record<string, number>;
    m_npc_vs_npc: { m_diff: number; p_cap: number; damage_scale: number; companion_vs_enemy_damage_scale: number };
  };
  hit_shot: { aim_error_deg: number; zone_weights_default: Record<string, number>; zone_weights_legs_bias: Record<string, number>; zone_weights_nonlethal: Record<string, number> };
  miss_shot: {
    near_miss_m: [number, number];
    drama_near_miss_m: [number, number];
    min_clearance_from_hitboxes_m: number;
    candidate_weights: Record<string, number>;
    pass_within_m_for_player_suppression: number;
  };
  lead: { solver_iterations: number; table_step_m: number; table_max_m: number; lead_skill_default: number; mounted_shooter_lead_skill: number };
  reaction: { peripheral_add_s: number; surprise_add_s: number; min_s: number; suppression_shot_raise_s: number };
  fire_cadence: { reaim_s: [number, number]; suppression_shot_interval_s: [number, number]; max_burst_shots: Record<string, number> };
  reference_table: {
    ranges_m: number[];
    rows: { archetype: string; weapon: string; standing: number[]; running: number[]; peeking: number[]; first: number[] }[];
    tolerance: number;
  };
}

// --------------------------------------------------------------------------------------------- barks

export interface BarkHook {
  event: string;
  category: string;
  speaker: string;
  priority: number;
  cooldown_s: number;
  conditions: string[];
  overhear_radius_m: number;
  exploitable: boolean;
  action_delay_after_bark_s: number;
  bark_sets: 'all' | string[];
}

export interface BarksFile {
  global_rules: {
    min_interval_per_squad_s: number;
    max_simultaneous_audible: number;
    queue_max: number;
    queue_drop_after_s: number;
    priority_preempts_at_or_above: number;
    landmark_lookup_radius_m: number;
  };
  bark_sets: Record<string, string>;
  categories: { id: string; desc: string; information_leaked: string }[];
  hooks: BarkHook[];
}

// --------------------------------------------------------------------------------------------- weapons

export interface WeaponDef {
  id: string;
  name: string;
  category: string;
  action_type: string;
  capacity: number;
  reload_type: string;
  default_ammo_id: string | null;
  ballistics?: { muzzle_velocity_mps: number | null; sight_height_m?: number; zero_range_m?: number; scope_magnification?: number };
  reload?: { start_s: number; per_round_s: number; end_s: number; full_s: number | null };
  timings?: { draw_s: number; cycle_s: number; min_shot_interval_s: number };
  spread?: { hip_deg: number; ads_deg: number };
  damage?: { muzzle_torso_damage_ref: number };
  effective_range_m: number;
  noise_radius_m: number;
  thrown?: { fuse_s?: number };
  tags?: string[];
}

export interface WeaponsFile {
  weapons: WeaponDef[];
}

// --------------------------------------------------------------------------------------------- bundle

export interface AiRawData {
  archetypes: ArchetypesFile;
  factions: FactionsFile;
  squads: SquadsFile;
  difficulty: DifficultyFile;
  perception: PerceptionFile;
  cover: CoverFile;
  accuracy: AccuracyFile;
  barks: BarksFile;
  weapons: WeaponsFile;
}

export interface AiData extends AiRawData {
  archetypeById: Record<string, ArchetypeDef>;
  weaponById: Record<string, WeaponDef>;
  presetById: Record<string, DifficultyPreset>;
  presetIds: string[];
  templateById: Record<string, SquadTemplate>;
  hooksByEvent: Record<string, BarkHook[]>;
  factionIndex: Record<string, number>;
  /** Doc-vs-data mismatches found while indexing (the doc is the authority; see README). */
  mismatches: string[];
}

/** Index the parsed JSON once. Throws on broken references (unknown weapon ids, unknown archetypes in templates). */
export function buildAiData(raw: AiRawData): AiData {
  const archetypeById: Record<string, ArchetypeDef> = {};
  for (const a of raw.archetypes.archetypes) archetypeById[a.id] = a;
  const weaponById: Record<string, WeaponDef> = {};
  for (const w of raw.weapons.weapons) weaponById[w.id] = w;
  const presetById: Record<string, DifficultyPreset> = {};
  for (const p of raw.difficulty.presets) presetById[p.id] = p;
  const templateById: Record<string, SquadTemplate> = {};
  for (const t of raw.squads.templates) templateById[t.id] = t;
  const hooksByEvent: Record<string, BarkHook[]> = {};
  for (const h of raw.barks.hooks) (hooksByEvent[h.event] ??= []).push(h);
  const factionIndex: Record<string, number> = {};
  raw.factions.columns.forEach((c, i) => (factionIndex[c] = i));

  const errors: string[] = [];
  for (const a of raw.archetypes.archetypes) {
    for (const w of [a.loadout.primary, a.loadout.secondary, a.loadout.thrown?.id]) {
      if (w && !weaponById[w]) errors.push(`archetype ${a.id}: unknown weapon ${w}`);
    }
    if (!raw.cover.profiles[a.cover_profile]) errors.push(`archetype ${a.id}: unknown cover profile ${a.cover_profile}`);
    if (!raw.perception.profiles[a.perception.profile]) errors.push(`archetype ${a.id}: unknown perception profile ${a.perception.profile}`);
    if (factionIndex[a.faction] === undefined) errors.push(`archetype ${a.id}: unknown faction ${a.faction}`);
  }
  for (const t of raw.squads.templates) {
    for (const m of t.members) if (!archetypeById[m.archetype]) errors.push(`template ${t.id}: unknown archetype ${m.archetype}`);
  }
  if (!presetById[raw.difficulty.default_preset]) errors.push(`difficulty default_preset ${raw.difficulty.default_preset} is not a preset id`);
  if (errors.length) throw new Error('AI data errors:\n' + errors.join('\n'));

  return {
    ...raw,
    archetypeById,
    weaponById,
    presetById,
    presetIds: raw.difficulty.presets.map((p) => p.id),
    templateById,
    hooksByEvent,
    factionIndex,
    mismatches: findMismatches(raw),
  };
}

/**
 * Places where the data disagrees with design/ai.md. The doc wins; where code follows the doc it says so.
 * Kept as data so the README and the final report quote the same list.
 */
export function findMismatches(raw: AiRawData): string[] {
  const out: string[] = [];
  const lead = raw.squads.leaders.on_death;
  if (lead.successor_restores_frac !== 1) {
    out.push(
      `squads.json leaders.on_death.successor_restores_frac = ${lead.successor_restores_frac}, but g.6 says the successor restores plans "with tokens at full"; code restores tokens fully (doc).`,
    );
  }
  const fb = raw.squads.plans['fall_back'] as { trigger?: string } | undefined;
  if (fb?.trigger && /losses/.test(fb.trigger)) {
    out.push(`squads.json plans.fall_back.trigger adds "losses >= 40%", g.5 says only squad morale < 40; code follows g.5.`);
  }
  for (const p of raw.difficulty.presets) {
    if (p.tokens.capture_throw !== p.capture.capture_tokens) {
      out.push(`difficulty.json preset ${p.id}: tokens.capture_throw ${p.tokens.capture_throw} != capture.capture_tokens ${p.capture.capture_tokens}; code uses tokens.capture_throw.`);
    }
    if (p.gunplay_mirror.fire_tokens !== p.tokens.fire) out.push(`difficulty.json preset ${p.id}: gunplay_mirror.fire_tokens != tokens.fire.`);
  }
  if (raw.perception.sight.update_interval_s.engaged !== 0.1) out.push('perception.json engaged update interval differs from c.2 (0.1 s).');
  return out;
}

/**
 * Readable tells that j.1 writes into an archetype's quirk text (e.g. the greenhorn: "Peeks from the same side every
 * time; hat rises 0.5 s before he does."). Parsed from the data so no archetype id is hard-coded.
 */
export function quirkTells(a: ArchetypeDef, defaultHatLead: number, defaultSameSide: number): { hatLead_s: number; sameSide: number } {
  const m = /hat rises ([\d.]+) s/.exec(a.quirk);
  return {
    hatLead_s: m ? Number(m[1]) : defaultHatLead,
    sameSide: /same side every time/i.test(a.quirk) ? 1 : defaultSameSide,
  };
}

/** Category of a weapon for burst sizes and the statistical model. */
export function weaponClass(w: WeaponDef | undefined | null): string {
  if (!w) return 'none';
  if (w.action_type === 'crank_gun') return 'crank_gun';
  if (w.category === 'bow') return 'bow';
  if (w.category === 'thrown') return 'thrown';
  if (w.category === 'shotgun') return 'shotgun';
  if (w.category === 'sidearm') return 'revolver';
  if (w.category === 'melee') return 'melee';
  if (w.capacity <= 1) return 'single_shot';
  if (w.category === 'repeater') return 'repeater';
  if (w.category === 'rifle' || w.category === 'long_rifle') return w.capacity > 1 ? 'repeater' : 'single_shot';
  return 'revolver';
}

/** Full reload time estimate for a weapon (s). */
export function reloadTime(w: WeaponDef | undefined | null): number {
  if (!w || !w.reload) return 1.5;
  if (w.reload.full_s) return w.reload.full_s;
  return w.reload.start_s + w.reload.per_round_s * Math.max(1, w.capacity) + w.reload.end_s;
}
