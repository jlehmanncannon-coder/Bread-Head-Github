/**
 * Data shapes read from data/weapons/*.json (design/gunplay.md section L), plus the Catalog that indexes them.
 * Rule code never loads files: the caller parses the JSON and passes it to buildCatalog().
 */

export type ActionType =
  | 'single_action_revolver'
  | 'double_action_revolver'
  | 'semi_auto_pistol'
  | 'break_action_pistol'
  | 'lever'
  | 'pump'
  | 'bolt'
  | 'single_shot_block'
  | 'muzzleloader'
  | 'break_action'
  | 'bow'
  | 'thrown'
  | 'melee'
  | 'lasso'
  | 'crank_gun';

export type WeaponCategory = 'sidearm' | 'repeater' | 'rifle' | 'long_rifle' | 'shotgun' | 'bow' | 'thrown' | 'melee' | 'special';
export type CarrySlot = 'sidearm' | 'long' | 'thrown' | 'melee' | 'tool' | 'emplaced';
export type Handedness = 'one_handed' | 'two_handed';

export interface ReloadDef {
  start_s: number;
  per_round_s: number | null;
  per_spent_extra_s: number;
  insert_commit_frac: number | null;
  end_s: number;
  full_s: number | null;
  full_tactical_s?: number;
  cock_s?: number;
  chamber_cycle_on_end: boolean;
  phases?: { id: string; s: number }[];
  progress_persists?: boolean;
}

export interface TimingsDef {
  draw_s: number;
  holster_s: number;
  ads_in_s: number;
  ads_out_s: number;
  sprint_to_fire_s: number;
  cycle_s: number;
  min_shot_interval_s: number;
  fan_interval_s: number | null;
  da_interval_s: number | null;
}

export interface RecoilDef {
  kick_pitch_deg: number;
  kick_yaw_deg: number;
  recovery_time_s: number;
  recovery_frac: number;
  tp_camera_kick_mult: number;
  weapon_visual_kick_m: number;
}

export interface SpreadDef {
  ads_deg: number;
  hip_deg: number;
  bloom_per_shot_deg: number;
  bloom_max_deg: number;
  bloom_decay_dps: number;
  pellet_spread_deg: number | null;
  fan_spread_deg: number | null;
  da_spread_add_deg: number | null;
}

export interface MeleeDef {
  light_damage: number;
  light_windup_s: number;
  light_active_s: number;
  light_recover_s: number;
  heavy_damage: number;
  heavy_windup_s: number;
  heavy_active_s: number;
  heavy_recover_s: number;
  reach_m: number;
  stagger: number;
  bleed_chance: number;
  [k: string]: unknown;
}

export interface BowDef {
  draw_full_s: number;
  hold_stable_s: number;
  hold_shake_ramp_s: number;
  v_min_frac: number;
  quick_release_threshold_s: number;
  draw_move_speed_mult: number;
}

export interface ThrownDef {
  windup_min_s: number;
  windup_full_s: number;
  v_min_frac: number;
  fuse_s?: number;
  fuse_lights_on_windup?: boolean;
  cook_warning_s?: number;
  melee_capable?: boolean;
  [k: string]: unknown;
}

export interface LassoDef {
  range_m: number;
  throw_speed_mps: number;
  windup_s: number;
  catch_radius_m: number;
  assist_cone_deg: number;
  recover_miss_s: number;
  hogtie_s: number;
  break_free_base_s: number;
  [k: string]: unknown;
}

export interface CrankDef {
  spinup_s: number;
  base_rate_rps: number;
  rhythm_rate_rps: number;
  rhythm_tap_hz_min: number;
  rhythm_window_s: number;
  spindown_s: number;
  heat_per_shot: number;
  heat_cool_per_s: number;
  overheat_threshold: number;
  overheat_jam_s: number;
  yaw_rate_max_dps: number;
  pitch_limits_deg: [number, number];
  smoke_per_shot_mult: number;
}

export interface SecondaryDef {
  caliber_id: string;
  default_ammo_id: string;
  capacity: number;
  muzzle_velocity_mps: number;
  pellet_spread_deg: number;
  toggle_s: number;
  reload_s: number;
}

export interface WeaponDef {
  id: string;
  name: string;
  manufacturer_id: string;
  category: WeaponCategory;
  action_type: ActionType;
  slot: CarrySlot;
  handedness: Handedness;
  tags: string[];
  caliber_id: string | null;
  default_ammo_id: string | null;
  compatible_ammo_ids: string[];
  weight_kg: number;
  barrel_length_m: number;
  ballistics: {
    muzzle_velocity_mps: number;
    sight_height_m: number;
    zero_range_m: number;
    zero_adjustable: { min_m: number; max_m: number; step_m: number } | null;
    scope_magnification: number;
    muzzle_energy_j?: number;
    recoil_impulse_ns?: number;
  } | null;
  capacity: number;
  reload_type: string;
  reload: ReloadDef;
  timings: TimingsDef;
  recoil: RecoilDef | null;
  spread: SpreadDef | null;
  sway: { ads_amp_deg: number; period_s: number } | null;
  damage: { wound_factor: number; muzzle_torso_damage_ref?: number; melee: MeleeDef | null } | null;
  effective_range_m: number;
  max_assist_range_m: number;
  noise_radius_m: number;
  smoke_mult: number;
  dual_wield: boolean;
  mounted: { allowed: boolean; fire_arc_deg: number; reload_allowed: boolean };
  price_usd: number;
  upgrade_slots: string[];
  special_rules?: string[];
  secondary?: SecondaryDef;
  preloaded_tubes_max?: number;
  bow?: BowDef;
  thrown?: ThrownDef;
  lasso?: LassoDef;
  crank?: CrankDef;
  [k: string]: unknown;
}

export interface CaliberDef {
  id: string;
  name: string;
  bullet_mass_kg: number;
  bullet_diameter_m: number;
  bc_g1: number;
  charge_mass_kg: number;
  propellant: 'black_powder' | 'smokeless' | 'none';
  [k: string]: unknown;
}

export interface AmmoDef {
  id: string;
  caliber_id: string;
  variant: string;
  name: string;
  projectiles_per_shot: number;
  projectile_mass_kg: number;
  projectile_diameter_m: number;
  projectile_bc_g1: number;
  velocity_mult: number;
  damage_mult: number;
  penetration_mult: number;
  spread_mult: number;
  smoke_mult: number;
  wear_mult: number;
  ricochet_mult: number;
  effects: string[];
  price_usd_per_box: number;
  rounds_per_box: number;
  [k: string]: unknown;
}

export interface VariantDef {
  effects: string[];
  [k: string]: unknown;
}

export interface WeaponsJson {
  constants: { tune_budget_per_weapon: number; gas_factor: Record<string, number>; [k: string]: unknown };
  weapons: WeaponDef[];
  [k: string]: unknown;
}

export interface AmmoJson {
  variants: Record<string, VariantDef>;
  calibers: CaliberDef[];
  ammo: AmmoDef[];
  [k: string]: unknown;
}

/** Indexed, read-only view of the weapon and ammo data. Build once at load; pass to every call. */
export interface Catalog {
  weapons: Record<string, WeaponDef>;
  ammo: Record<string, AmmoDef>;
  calibers: Record<string, CaliberDef>;
  variants: Record<string, VariantDef>;
  weaponIds: string[];
}

export function buildCatalog(weapons: WeaponsJson, ammo: AmmoJson): Catalog {
  const c: Catalog = { weapons: {}, ammo: {}, calibers: {}, variants: ammo.variants ?? {}, weaponIds: [] };
  for (const w of weapons.weapons) {
    c.weapons[w.id] = w;
    c.weaponIds.push(w.id);
  }
  for (const a of ammo.ammo) c.ammo[a.id] = a;
  for (const k of ammo.calibers) c.calibers[k.id] = k;
  return c;
}

export function weaponDef(cat: Catalog, id: string): WeaponDef {
  const w = cat.weapons[id];
  if (!w) throw new Error(`unknown weapon '${id}'`);
  return w;
}

/** Parse `key` / `key:value` effect strings from ammo data. */
export function effectValue(effects: readonly string[], key: string): number | boolean | undefined {
  for (const e of effects) {
    const i = e.indexOf(':');
    if (i < 0 ? e === key : e.slice(0, i) === key) {
      if (i < 0) return true;
      const v = Number(e.slice(i + 1));
      return Number.isFinite(v) ? v : true;
    }
  }
  return undefined;
}

/**
 * What upgrades change on one weapon instance. Every field is optional; absent means identity
 * (multipliers 1, adds 0, flags off). Produced (clamped) by the upgrades module; stored on the instance.
 */
export interface WeaponMods {
  capacity_add?: number;
  cycle_time_mult?: number;
  reload_time_mult?: number;
  reload_start_time_mult?: number;
  draw_time_mult?: number;
  ads_time_mult?: number;
  kick_mult?: number;
  recovery_time_mult?: number;
  spread_ads_mult?: number;
  hip_spread_mult?: number;
  bloom_mult?: number;
  sway_mult?: number;
  pellet_spread_mult?: number;
  muzzle_velocity_mult?: number;
  fan_interval_mult?: number;
  fan_spread_mult?: number;
  da_interval_mult?: number;
  mounted_spread_mult?: number;
  condition_wear_mult?: number;
  jam_chance_mult?: number;
  noise_mult?: number;
  wet_spread_penalty_mult?: number;
  bow_draw_time_mult?: number;
  ads_move_speed_mult?: number;
  kick_visual_mult?: number;
  weight_add_kg?: number;
  batch_insert?: boolean;
  batch_insert_time_s?: number;
  cylinder_swap?: boolean;
  cylinder_swap_time_s?: number;
  spare_cylinders?: number;
  preloaded_tubes_add?: number;
  spare_magazines_add?: number;
  /** Set trigger: extra step after cocking while ADS is held; while set, ADS spread × set_trigger_spread_mult. */
  set_trigger_time_s?: number;
  set_trigger_spread_mult?: number;
  scope_magnification?: number;
  scope_pullback_s?: number;
  no_dual_wield?: boolean;
  mounted_fire_allowed?: boolean;
  slot_override?: CarrySlot;
  handedness_override?: Handedness;
  quick_melee_stagger_s?: number;
  nerve_gain_mult?: number;
  trick_shot_nerve_mult?: number;
  noise_jingle_radius_m?: number;
  zero_adjustable?: { min_m: number; max_m: number; step_m: number } | null;
  zero_presets_m?: number[];
}

export const m1 = (v: number | undefined): number => (v === undefined ? 1 : v);
export const a0 = (v: number | undefined): number => (v === undefined ? 0 : v);
