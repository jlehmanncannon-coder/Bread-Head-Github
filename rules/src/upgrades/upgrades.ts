/**
 * Upgrades (design/gunplay.md H, L.4): compatibility and slot validation, the Tune budget and hard clamps,
 * derived stats, costs, the shop's "what would this change" preview, the Cover-risk profile of a build,
 * mastery and gunsmith gating. Pure: data in, data out.
 *
 * Depends on the weapons area's types only (same owner); no runtime imports from any other area.
 */
import type { Catalog, WeaponDef, WeaponMods, AmmoDef } from '../weapons/types';

export interface UpgradeDef {
  id: string;
  slot: string;
  name: string;
  tier: number;
  cost_usd_base: number;
  effects: Record<string, unknown>;
  compat: { requires_any_tag: string[]; requires_all_tags: string[]; excludes_tags: string[]; categories: string[]; action_types: string[] };
  unlock: { type: string; min_gunsmith_tier?: number; min_gunsmith_rep?: number; min_mastery?: number; story_flag?: string; mastery_level?: number; shops?: string[]; note?: string };
  tune_cost: number;
  sources: string[];
  legendary: boolean;
  tradeoff?: string;
  blurb?: string;
}

export interface UpgradesJson {
  slots: string[];
  class_cost_factor: Record<string, number>;
  tune_budget_per_weapon: number;
  legendary_max_per_weapon: number;
  stat_clamp: {
    default_mult_min: number;
    default_mult_max: number;
    exceptions: { ads_time_mult_max: number; draw_time_mult_max: number; cycle_time_mult_min: number; kick_mult_min: number; reload_per_round_floor_s: number; ads_time_floor_s: number };
  };
  stat_keys: string[];
  upgrades: UpgradeDef[];
}

export interface UpgradeCatalog {
  json: UpgradesJson;
  byId: Record<string, UpgradeDef>;
}

export function buildUpgradeCatalog(json: UpgradesJson): UpgradeCatalog {
  const byId: Record<string, UpgradeDef> = {};
  for (const u of json.upgrades) byId[u.id] = u;
  return { json, byId };
}

// ---------------------------------------------------------------- compatibility

/** L.4 compatibility test. */
export function isCompatible(w: WeaponDef, u: UpgradeDef): boolean {
  const c = u.compat;
  const tags = new Set(w.tags);
  if (c.requires_any_tag.length && !c.requires_any_tag.some((t) => tags.has(t))) return false;
  if (!c.requires_all_tags.every((t) => tags.has(t))) return false;
  if (c.excludes_tags.some((t) => tags.has(t))) return false;
  if (c.categories.length && !c.categories.includes(w.category)) return false;
  if (c.action_types?.length && !c.action_types.includes(w.action_type)) return false;
  return w.upgrade_slots.includes(u.slot);
}

export function compatibleParts(uc: UpgradeCatalog, w: WeaponDef, slot?: string): UpgradeDef[] {
  return uc.json.upgrades.filter((u) => (slot === undefined || u.slot === slot) && isCompatible(w, u));
}

/** Story, shop and mastery gates (H.6, D19). Omit a field to skip that check. */
export interface UnlockContext {
  gunsmithTier?: number;
  /** Territory-wide gunsmith reputation LEVEL 1..5 (D19). */
  gunsmithRepLevel?: number;
  mastery?: number;
  flags?: ReadonlySet<string>;
}

export type BuildError =
  | { code: 'unknown_part'; part: string }
  | { code: 'slot_not_offered'; part: string; slot: string }
  | { code: 'incompatible'; part: string }
  | { code: 'slot_taken'; part: string; slot: string; by: string }
  | { code: 'over_budget'; used: number; budget: number }
  | { code: 'too_many_legendary'; count: number; max: number }
  | { code: 'locked'; part: string; reason: string }
  | { code: 'unknown_weapon'; weapon: string };

export interface BuildCheck {
  ok: boolean;
  errors: BuildError[];
  tuneUsed: number;
  tuneBudget: number;
}

export function unlockReason(u: UpgradeDef, ctx: UnlockContext): string | null {
  const un = u.unlock;
  if (ctx.gunsmithTier !== undefined && un.min_gunsmith_tier !== undefined && un.type !== 'legendary' && ctx.gunsmithTier < un.min_gunsmith_tier) return `gunsmith tier ${un.min_gunsmith_tier}`;
  if (ctx.gunsmithRepLevel !== undefined && un.min_gunsmith_rep !== undefined && ctx.gunsmithRepLevel < un.min_gunsmith_rep) return `reputation level ${un.min_gunsmith_rep}`;
  const mreq = un.min_mastery ?? (un.type === 'mastery' ? un.mastery_level : undefined);
  if (ctx.mastery !== undefined && mreq !== undefined && ctx.mastery < mreq) return `mastery ${mreq}`;
  if (ctx.flags && un.story_flag && !ctx.flags.has(un.story_flag)) return `story flag ${un.story_flag}`;
  return null;
}

/** Validate a build: one part per offered slot, compatible, Tune ≤ budget, ≤ 1 legendary, unlocked if ctx given. */
export function validateBuild(cat: Catalog, uc: UpgradeCatalog, weaponId: string, parts: readonly string[], ctx?: UnlockContext): BuildCheck {
  const errors: BuildError[] = [];
  const w = cat.weapons[weaponId];
  const budget = uc.json.tune_budget_per_weapon;
  if (!w) return { ok: false, errors: [{ code: 'unknown_weapon', weapon: weaponId }], tuneUsed: 0, tuneBudget: budget };
  const bySlot: Record<string, string> = {};
  let tune = 0;
  let legend = 0;
  for (const id of parts) {
    const u = uc.byId[id];
    if (!u) {
      errors.push({ code: 'unknown_part', part: id });
      continue;
    }
    if (!w.upgrade_slots.includes(u.slot)) errors.push({ code: 'slot_not_offered', part: id, slot: u.slot });
    else if (!isCompatible(w, u)) errors.push({ code: 'incompatible', part: id });
    if (bySlot[u.slot]) errors.push({ code: 'slot_taken', part: id, slot: u.slot, by: bySlot[u.slot]! });
    else bySlot[u.slot] = id;
    tune += u.tune_cost;
    if (u.legendary) legend++;
    if (ctx) {
      const why = unlockReason(u, ctx);
      if (why) errors.push({ code: 'locked', part: id, reason: why });
    }
  }
  if (tune > budget) errors.push({ code: 'over_budget', used: tune, budget });
  if (legend > uc.json.legendary_max_per_weapon) errors.push({ code: 'too_many_legendary', count: legend, max: uc.json.legendary_max_per_weapon });
  return { ok: errors.length === 0, errors, tuneUsed: tune, tuneBudget: budget };
}

// ---------------------------------------------------------------- stacking and clamps (H.2)

export function clampFor(uc: UpgradeCatalog, key: string): [number, number] {
  const c = uc.json.stat_clamp;
  const e = c.exceptions;
  let lo = c.default_mult_min;
  let hi = c.default_mult_max;
  if (key === 'ads_time_mult') hi = e.ads_time_mult_max;
  if (key === 'draw_time_mult') hi = e.draw_time_mult_max;
  if (key === 'cycle_time_mult') lo = e.cycle_time_mult_min;
  if (key === 'kick_mult') lo = e.kick_mult_min;
  // a part that sets a multiplier to 0 (Star-Iron Toggle: never jams) is a rule, not a stat: keep it
  if (key === 'jam_chance_mult') lo = 0;
  return [lo, hi];
}

/** Product / sum / set for every stat key, before clamps. */
export function stackEffects(uc: UpgradeCatalog, parts: readonly string[]): { mults: Record<string, number>; adds: Record<string, number>; sets: Record<string, unknown>; setTriggerSpread: number } {
  const mults: Record<string, number> = {};
  const adds: Record<string, number> = {};
  const sets: Record<string, unknown> = {};
  let setTriggerSpread = 1;
  for (const id of parts) {
    const u = uc.byId[id];
    if (!u) continue;
    const isSet = typeof u.effects.set_trigger_time_s === 'number';
    for (const [k, v] of Object.entries(u.effects)) {
      if (k.endsWith('_mult') && typeof v === 'number') {
        // the set trigger's precision bonus applies only while the trigger is set (D.9)
        if (isSet && k === 'spread_ads_mult') setTriggerSpread *= v;
        else mults[k] = (mults[k] ?? 1) * v;
      } else if (k.endsWith('_add') && typeof v === 'number') adds[k] = (adds[k] ?? 0) + v;
      else sets[k] = v;
    }
  }
  return { mults, adds, sets, setTriggerSpread };
}

const MOD_MULTS = new Set([
  'cycle_time_mult', 'reload_time_mult', 'reload_start_time_mult', 'draw_time_mult', 'ads_time_mult', 'kick_mult', 'recovery_time_mult', 'spread_ads_mult', 'hip_spread_mult', 'bloom_mult', 'sway_mult',
  'pellet_spread_mult', 'muzzle_velocity_mult', 'fan_interval_mult', 'fan_spread_mult', 'da_interval_mult', 'mounted_spread_mult', 'condition_wear_mult', 'jam_chance_mult', 'noise_mult',
  'wet_spread_penalty_mult', 'bow_draw_time_mult', 'ads_move_speed_mult', 'kick_visual_mult',
]);

/** The clamped multipliers (every *_mult, handling or not) for a build. */
export function clampedMults(uc: UpgradeCatalog, parts: readonly string[]): Record<string, number> {
  const { mults } = stackEffects(uc, parts);
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(mults)) {
    const [lo, hi] = clampFor(uc, k);
    out[k] = Math.min(hi, Math.max(lo, v));
  }
  return out;
}

/** What the weapons area reads: a WeaponMods with every clamp applied. */
export function deriveMods(uc: UpgradeCatalog, parts: readonly string[]): WeaponMods {
  const { adds, sets, setTriggerSpread } = stackEffects(uc, parts);
  const mults = clampedMults(uc, parts);
  const m: WeaponMods = {};
  const rec = m as Record<string, unknown>;
  for (const [k, v] of Object.entries(mults)) if (MOD_MULTS.has(k)) rec[k] = v;
  if (mults.poise_gain_mult !== undefined) m.nerve_gain_mult = mults.poise_gain_mult;
  if (mults.trick_shot_poise_mult !== undefined) m.trick_shot_nerve_mult = mults.trick_shot_poise_mult;
  if (adds.capacity_add) m.capacity_add = adds.capacity_add;
  if (adds.preloaded_tubes_add) m.preloaded_tubes_add = adds.preloaded_tubes_add;
  if (adds.spare_magazines_add) m.spare_magazines_add = adds.spare_magazines_add;
  if (adds.weight_add_kg) m.weight_add_kg = adds.weight_add_kg;
  const copy = ['batch_insert', 'batch_insert_time_s', 'cylinder_swap', 'cylinder_swap_time_s', 'spare_cylinders', 'set_trigger_time_s', 'scope_magnification', 'scope_pullback_s', 'no_dual_wield', 'mounted_fire_allowed', 'slot_override', 'handedness_override', 'quick_melee_stagger_s', 'noise_jingle_radius_m', 'zero_adjustable', 'zero_presets_m'];
  for (const k of copy) if (sets[k] !== undefined) rec[k] = sets[k];
  if (m.set_trigger_time_s !== undefined) m.set_trigger_spread_mult = Math.max(uc.json.stat_clamp.default_mult_min, setTriggerSpread);
  return m;
}

// ---------------------------------------------------------------- derived stats

export interface DerivedStats {
  weaponId: string;
  parts: string[];
  tune_used: number;
  capacity: number;
  slot: string;
  handedness: string;
  dual_wield: boolean;
  mounted_fire_allowed: boolean;
  weight_kg: number;
  muzzle_velocity_mps: number;
  draw_s: number;
  ads_in_s: number;
  ads_out_s: number;
  cycle_s: number;
  reload_start_s: number;
  reload_per_round_s: number;
  reload_end_s: number;
  kick_pitch_deg: number;
  recovery_time_s: number;
  spread_ads_deg: number;
  spread_hip_deg: number;
  bloom_per_shot_deg: number;
  sway_amp_deg: number;
  pellet_spread_deg: number | null;
  fan_interval_s: number | null;
  fan_spread_deg: number | null;
  da_interval_s: number | null;
  scope_magnification: number;
  glint_mult: number;
  intimidation_add: number;
  cover_risk_add: number;
  resale_mult: number;
  nerve_gain_mult: number;
  noise_radius_m: number;
}

const mm = (v: number | undefined): number => (v === undefined ? 1 : v);

export function deriveStats(cat: Catalog, uc: UpgradeCatalog, weaponId: string, parts: readonly string[], ammo?: AmmoDef): DerivedStats {
  const w = cat.weapons[weaponId]!;
  const mods = deriveMods(uc, parts);
  const mults = clampedMults(uc, parts);
  const { adds } = stackEffects(uc, parts);
  const ex = uc.json.stat_clamp.exceptions;
  const floorIf = (base: number, v: number, floor: number) => (v < base ? Math.max(v, Math.min(base, floor)) : v);
  const pr = w.reload.per_round_s ?? 0;
  const tune = parts.reduce((n, id) => n + (uc.byId[id]?.tune_cost ?? 0), 0);
  return {
    weaponId,
    parts: [...parts],
    tune_used: tune,
    capacity: w.capacity + (mods.capacity_add ?? 0),
    slot: mods.slot_override ?? w.slot,
    handedness: mods.handedness_override ?? w.handedness,
    dual_wield: w.dual_wield && !mods.no_dual_wield,
    mounted_fire_allowed: w.mounted.allowed && mods.mounted_fire_allowed !== false,
    weight_kg: w.weight_kg + (mods.weight_add_kg ?? 0),
    muzzle_velocity_mps: (w.ballistics?.muzzle_velocity_mps ?? 0) * mm(mods.muzzle_velocity_mult) * (ammo?.velocity_mult ?? 1),
    draw_s: w.timings.draw_s * mm(mods.draw_time_mult),
    ads_in_s: floorIf(w.timings.ads_in_s, w.timings.ads_in_s * mm(mods.ads_time_mult), ex.ads_time_floor_s),
    ads_out_s: floorIf(w.timings.ads_out_s, w.timings.ads_out_s * mm(mods.ads_time_mult), ex.ads_time_floor_s),
    cycle_s: w.timings.cycle_s * mm(mods.cycle_time_mult),
    reload_start_s: w.reload.start_s * mm(mods.reload_start_time_mult) * mm(mods.reload_time_mult),
    reload_per_round_s: floorIf(pr, pr * mm(mods.reload_time_mult), ex.reload_per_round_floor_s),
    reload_end_s: w.reload.end_s * mm(mods.reload_time_mult),
    kick_pitch_deg: (w.recoil?.kick_pitch_deg ?? 0) * mm(mods.kick_mult),
    recovery_time_s: (w.recoil?.recovery_time_s ?? 0) * mm(mods.recovery_time_mult),
    spread_ads_deg: (w.spread?.ads_deg ?? 0) * mm(mods.spread_ads_mult) * (ammo?.spread_mult ?? 1),
    spread_hip_deg: (w.spread?.hip_deg ?? 0) * mm(mods.hip_spread_mult) * (ammo?.spread_mult ?? 1),
    bloom_per_shot_deg: (w.spread?.bloom_per_shot_deg ?? 0) * mm(mods.bloom_mult),
    sway_amp_deg: (w.sway?.ads_amp_deg ?? 0) * mm(mods.sway_mult),
    pellet_spread_deg: w.spread?.pellet_spread_deg != null ? w.spread.pellet_spread_deg * mm(mods.pellet_spread_mult) : null,
    fan_interval_s: w.timings.fan_interval_s != null ? w.timings.fan_interval_s * mm(mods.fan_interval_mult) : null,
    fan_spread_deg: w.spread?.fan_spread_deg != null ? w.spread.fan_spread_deg * mm(mods.fan_spread_mult) : null,
    da_interval_s: w.timings.da_interval_s != null ? w.timings.da_interval_s * mm(mods.da_interval_mult) : null,
    scope_magnification: mods.scope_magnification ?? w.ballistics?.scope_magnification ?? 1,
    glint_mult: mults.glint_mult ?? 1,
    intimidation_add: adds.intimidation_add ?? 0,
    cover_risk_add: adds.cover_risk_add ?? 0,
    resale_mult: mults.resale_mult ?? 1,
    nerve_gain_mult: mm(mods.nerve_gain_mult),
    noise_radius_m: w.noise_radius_m * mm(mods.noise_mult),
  };
}

// ---------------------------------------------------------------- costs (H.4)

export function partCostC(uc: UpgradeCatalog, w: WeaponDef, u: UpgradeDef, globalMult = 1): number {
  const f = uc.json.class_cost_factor[w.category] ?? 1;
  return Math.round(u.cost_usd_base * f * globalMult * 100);
}

/** Cost of buying the parts in `parts` that are not already owned for this model (H.3: buy once per model). */
export function buildCostC(cat: Catalog, uc: UpgradeCatalog, weaponId: string, parts: readonly string[], owned: ReadonlySet<string> = new Set(), globalMult = 1): number {
  const w = cat.weapons[weaponId]!;
  let c = 0;
  for (const id of parts) {
    const u = uc.byId[id];
    if (u && !owned.has(id)) c += partCostC(uc, w, u, globalMult);
  }
  return c;
}

// ---------------------------------------------------------------- preview (test-fire, H.3)

export interface PreviewChange {
  add?: string;
  remove?: string;
}

export interface Preview {
  valid: boolean;
  errors: BuildError[];
  before: DerivedStats;
  after: DerivedStats;
  /** Every stat that changed, [before, after]. */
  changed: Record<string, [unknown, unknown]>;
  /** The (at most) three biggest relative changes, for the plain-language card (H.3 #1). */
  headline: { key: string; before: number; after: number; rel: number }[];
  costC: number;
  tradeoff: string | null;
  partsAfter: string[];
}

/** "What would this change": fit `add` (replacing whatever is in its slot) and/or remove `remove`. Pure. */
export function previewChange(cat: Catalog, uc: UpgradeCatalog, weaponId: string, current: readonly string[], change: PreviewChange, owned: ReadonlySet<string> = new Set()): Preview {
  let parts = current.filter((p) => p !== change.remove);
  let tradeoff: string | null = null;
  if (change.add) {
    const u = uc.byId[change.add];
    if (u) {
      parts = parts.filter((p) => uc.byId[p]?.slot !== u.slot);
      tradeoff = u.tradeoff ?? null;
    }
    parts.push(change.add);
  }
  const check = validateBuild(cat, uc, weaponId, parts);
  const before = deriveStats(cat, uc, weaponId, current);
  const after = deriveStats(cat, uc, weaponId, parts.filter((p) => uc.byId[p]));
  const changed: Record<string, [unknown, unknown]> = {};
  const headline: Preview['headline'] = [];
  for (const k of Object.keys(after) as (keyof DerivedStats)[]) {
    if (k === 'parts' || k === 'tune_used') continue;
    const a = before[k];
    const b = after[k];
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      changed[k] = [a, b];
      if (typeof a === 'number' && typeof b === 'number') headline.push({ key: k, before: a, after: b, rel: a !== 0 ? Math.abs(b - a) / Math.abs(a) : Math.abs(b - a) });
    }
  }
  headline.sort((x, y) => y.rel - x.rel || x.key.localeCompare(y.key));
  return { valid: check.ok, errors: check.errors, before, after, changed, headline: headline.slice(0, 3), costC: change.add ? buildCostC(cat, uc, weaponId, [change.add], owned) : 0, tradeoff, partsAfter: parts };
}

// ---------------------------------------------------------------- Cover risk (H.1, D30)

export interface CoverRiskProfile {
  weaponId: string;
  /** Sum of cover_risk_add while the gun is visible on the hero (the Cover system decides what it costs). */
  cover_risk_add: number;
  glint_mult: number;
  intimidation_add: number;
  sources: { from: string; cover_risk_add: number }[];
}

/**
 * The Cover data of a build: what the Cover system reads (coverstory ostentation's `weaponRisk`).
 * Weapon-level rules: the Presentation Arbiter counts as gold wash + gold inlay + ivory once its crest is
 * re-cut (D30: filed off at game start, no risk until `crest_recut`, then 0.5 while drawn); the Express
 * Double Rifle is a tell (0.25 while visible).
 */
export function coverRiskProfile(cat: Catalog, uc: UpgradeCatalog, weaponId: string, parts: readonly string[], flags: ReadonlySet<string> = new Set()): CoverRiskProfile {
  const w = cat.weapons[weaponId]!;
  const sources: CoverRiskProfile['sources'] = [];
  let risk = 0;
  let intim = 0;
  for (const id of parts) {
    const u = uc.byId[id];
    if (!u) continue;
    const r = typeof u.effects.cover_risk_add === 'number' ? u.effects.cover_risk_add : 0;
    if (r) sources.push({ from: id, cover_risk_add: r });
    risk += r;
    intim += typeof u.effects.intimidation_add === 'number' ? u.effects.intimidation_add : 0;
  }
  let glint = clampedMults(uc, parts).glint_mult ?? 1;
  if (weaponId === 'ht_presentation_arbiter') {
    const locked = ['finish_gold_wash', 'engrave_gold_inlay', 'grip_ivory'].map((id) => uc.byId[id]).filter((u): u is UpgradeDef => !!u);
    for (const u of locked) intim += typeof u.effects.intimidation_add === 'number' ? u.effects.intimidation_add : 0;
    glint *= typeof uc.byId.finish_gold_wash?.effects.glint_mult === 'number' ? (uc.byId.finish_gold_wash.effects.glint_mult as number) : 1;
    if (flags.has('crest_recut') || flags.has('global.crest_recut')) {
      sources.push({ from: 'presentation_crest', cover_risk_add: 0.5 });
      risk += 0.5;
    }
  }
  const rule = (w.special_rules ?? []).find((r) => /cover_risk_add\s+([0-9.]+)\s+while it is visible/.test(r));
  if (rule) {
    const v = Number(/cover_risk_add\s+([0-9.]+)/.exec(rule)![1]);
    sources.push({ from: `${weaponId}_visible`, cover_risk_add: v });
    risk += v;
  }
  return { weaponId, cover_risk_add: risk, glint_mult: glint, intimidation_add: intim, sources };
}

// ---------------------------------------------------------------- mastery and gunsmith rep (H.3, H.6, D19)

export const MASTERY_XP = { hit: 1, kill: 5, head_or_trick: 10 };
export const MASTERY_MAX_LEVEL = 10;
export const xpToReachLevel = (n: number): number => Math.round(100 * Math.pow(n, 1.5));
export function masteryLevel(xp: number): number {
  let lv = 0;
  for (let n = 1; n <= MASTERY_MAX_LEVEL; n++) if (xp >= xpToReachLevel(n)) lv = n;
  return lv;
}
export const GUNSMITH_REP_LEVELS = [0, 200, 600, 1400, 3000];
/** Reputation level 1..5 from total rep (1 rep per $1 spent). */
export function gunsmithRepLevel(rep: number): number {
  let lv = 1;
  for (let i = 0; i < GUNSMITH_REP_LEVELS.length; i++) if (rep >= GUNSMITH_REP_LEVELS[i]!) lv = i + 1;
  return lv;
}

// ---------------------------------------------------------------- saved builds (H.3 #4)

export const SAVED_BUILDS_MAX = 3;
export interface SavedBuild {
  name: string;
  parts: string[];
}
export function saveBuild(list: SavedBuild[], b: SavedBuild): SavedBuild[] {
  const rest = list.filter((x) => x.name !== b.name);
  return [...rest, { name: b.name, parts: [...b.parts] }].slice(-SAVED_BUILDS_MAX);
}
