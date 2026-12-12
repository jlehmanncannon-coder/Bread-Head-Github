/**
 * Progression (systems.md 15): no XP, no levels, no grind.
 *   Habits  - 11 skills, 3 ranks each, earned by doing (thresholds from progression.json).
 *   Feats   - 38 challenges in 12 categories; each a small, concrete target (rules below; the data lists only ids).
 *   Standing - per-region reputation -100..+100 that heals toward 0 by 1 per game day.
 * Plus Decency-band unlocks (honor.json) and chapter unlocks (progression.json). Unlocks are queryable facts.
 */
import { clamp, type EventBus } from '../core';
import '../camp/events';
import './events';
import type { ProgressActivity, ProgressionPorts } from './ports';

export interface ProgressionJson {
  habits: { id: string; counter: string; ranks_at: number[]; rewards: string[] }[];
  pool_caps_at_full_ranks: Record<'health' | 'stamina' | 'nerve', number>;
  feats: { category: string; id: string; reward: string }[];
  feat_reward_types: string[];
  chapter_unlocks: {
    wire_home_tiers: Record<string, number>;
    legends_available: Record<string, number>;
    camp_relocation: number;
    small_banks: number;
    gilded_limited: number;
  };
  regional_standing: {
    min: number;
    max: number;
    lawful_job: number;
    help_encounter: number;
    bounty: number;
    crime_sev_ge3: number;
    decay_to_zero_per_game_day: number;
    palaver_range: [number, number];
    shop_discount_range: [number, number];
    unique_jobs_at: number;
  };
}

export interface ProgressionState {
  /** Habit counters (fractional: damage /100, km). */
  habits: Record<string, number>;
  ranks: Record<string, number>;
  /** Feat progress keyed by feat id. */
  feats: Record<string, { progress: number; done: boolean; tags: string[] }>;
  standing: Record<string, number>;
  /** Unlock facts granted so far (feat rewards, Decency band unlocks). */
  unlocks: string[];
  last_standing_day: number;
}

export function createProgression(): ProgressionState {
  return { habits: {}, ranks: {}, feats: {}, standing: {}, unlocks: [], last_standing_day: 0 };
}

// ---- Habits -------------------------------------------------------------------------------------

/** What feeds each habit counter (progression.json `counter`), weight per activity. */
export const HABIT_SOURCES: Record<string, (a: ProgressActivity) => number> = {
  damage_survived_100hp_plus_meals: (a) => (a.type === 'damage_survived' ? a.hp / 100 : a.type === 'meal_eaten' ? 1 : 0),
  sprint_km_plus_swim_km_x3: (a) => (a.type === 'sprint_m' ? a.m / 1000 : a.type === 'swim_m' ? (3 * a.m) / 1000 : 0),
  focus_ability_uses: (a) => (a.type === 'focus_used' ? 1 : 0),
  brawls_won: (a) => (a.type === 'brawl_won' ? 1 : 0),
  lockpicks_and_robberies: (a) => (a.type === 'lockpick' || a.type === 'robbery' ? 1 : 0),
  animals_skinned: (a) => (a.type === 'animal_skinned' ? 1 : 0),
  palaver_successes_and_fibs: (a) => (a.type === 'palaver_success' || a.type === 'fib_success' ? 1 : 0),
  rough_acts_in_camp: (a) => (a.type === 'rough_act_in_camp' ? 1 : 0),
  parlour_games_played: (a) => (a.type === 'parlour_game_played' ? 1 : 0),
  agency_escapes: (a) => (a.type === 'agency_escape' ? 1 : 0),
  mansions_burgled_and_gentry_palaver: (a) => (a.type === 'mansion_burgled' || (a.type === 'palaver_success' && !!a.gentry) || (a.type === 'robbery' && a.kind === 'mansion') ? 1 : 0),
};

export function habitRank(data: ProgressionJson, habit: string, count: number): number {
  const h = data.habits.find((x) => x.id === habit);
  if (!h) return 0;
  return h.ranks_at.filter((t) => count >= t).length;
}

/** Pool cap bonuses from Habit ranks: parsed from rewards like "health_cap+20". Feed to player.setCapBonus. */
export function capBonuses(data: ProgressionJson, s: ProgressionState): { health: number; stamina: number; nerve: number } {
  const out = { health: 0, stamina: 0, nerve: 0 };
  for (const h of data.habits) {
    const r = s.ranks[h.id] ?? 0;
    for (let i = 0; i < r; i++) {
      const m = h.rewards[i]!.match(/^(health|stamina|nerve)_cap\+(\d+)$/);
      if (m) out[m[1] as 'health' | 'stamina' | 'nerve'] += Number(m[2]);
    }
  }
  return out;
}

// ---- Feats --------------------------------------------------------------------------------------

export interface FeatRule {
  /** The counter key events feed. Several feats can share one (Return to Sender 1/5/10). */
  key: string;
  target: number;
  /** Count distinct `tag`s instead of a sum. */
  distinct?: boolean;
  reward_type: string;
}

/**
 * Targets for the 38 Feats. progression.json gives ids only (reward "see_feat_rewards_table", a table that does
 * not exist); targets come from the ids and the doc, all small (no "100 kills" bars, 15.2).
 */
export const FEAT_RULES: Record<string, FeatRule> = {
  win_a_pot_with_a_bluff: { key: 'poker_bluff_win', target: 1, reward_type: 'trinket' },
  bust_a_gentleman: { key: 'poker_bust_gentleman', target: 1, reward_type: 'trinket' },
  launder_500_dollars_clean: { key: 'table_laundered_c', target: 50000, reward_type: 'excuse' },
  call_the_turn: { key: 'faro_call_the_turn', target: 1, reward_type: 'trinket' },
  beat_the_bank_three_nights: { key: 'faro_beat_bank_night', target: 3, distinct: true, reward_type: 'trinket' },
  break_a_faro_bank: { key: 'faro_break_bank', target: 1, reward_type: 'trinket' },
  score_a_15: { key: 'dominoes_score_15', target: 1, reward_type: 'camp_decoration' },
  win_shutout: { key: 'dominoes_shutout', target: 1, reward_type: 'camp_decoration' },
  beat_every_gang_member: { key: 'dominoes_beat_member', target: 8, distinct: true, reward_type: 'camp_decoration' },
  catch_every_common_species: { key: 'fish_common_species', target: 12, distinct: true, reward_type: 'outfit_piece' },
  land_a_legendary: { key: 'fish_legendary', target: 1, reward_type: 'outfit_piece' },
  catch_a_boot_and_wear_it: { key: 'fish_boot_worn', target: 1, reward_type: 'outfit_piece' },
  three_star_pelt_each_size: { key: 'pelt_3star_size', target: 3, distinct: true, reward_type: 'outfit_piece' },
  legendary_trophy: { key: 'legendary_skinned', target: 1, reward_type: 'outfit_piece' },
  skin_a_rabbit_without_fainting: { key: 'rabbit_skinned', target: 1, reward_type: 'excuse' },
  deliver_alive_5: { key: 'bounty_alive', target: 5, reward_type: 'horse_tack_cosmetic' },
  deliver_the_mime: { key: 'bounty_mime', target: 1, reward_type: 'trinket' },
  clear_a_notorious_hideout_no_kills: { key: 'bounty_notorious_no_kills', target: 1, reward_type: 'legend_unlock' },
  disarm_win: { key: 'duel_disarm', target: 1, reward_type: 'trinket' },
  win_with_hat_shot: { key: 'duel_hat_shot', target: 1, reward_type: 'outfit_piece' },
  refuse_three_duels_wittily: { key: 'duel_refused_wittily', target: 3, reward_type: 'excuse' },
  rob_ht_train: { key: 'robbed_ht_train', target: 1, reward_type: 'horse_tack_cosmetic' },
  stagecoach_no_shots: { key: 'stagecoach_no_shots', target: 1, reward_type: 'trinket' },
  bank_with_combination: { key: 'bank_combination', target: 1, reward_type: 'legend_unlock' },
  indulge_slip_zero_witnesses: { key: 'slip_indulged_unseen', target: 1, reward_type: 'excuse' },
  survive_a_squint: { key: 'squint_survived', target: 1, reward_type: 'excuse' },
  prove_two_legends: { key: 'legend_proved', target: 2, distinct: true, reward_type: 'legend_unlock' },
  return_to_sender_1: { key: 'return_to_sender', target: 1, reward_type: 'trinket' },
  return_to_sender_5: { key: 'return_to_sender', target: 5, reward_type: 'trinket' },
  return_to_sender_10: { key: 'return_to_sender', target: 10, reward_type: 'outfit_piece' },
  escape_via_gift_carriage: { key: 'escape_gift_carriage', target: 1, reward_type: 'trinket' },
  frequent_traveller: { key: 'captures', target: 4, reward_type: 'trinket' },
  all_upgrades_tier1: { key: 'camp_upgrade_bought', target: 10, distinct: true, reward_type: 'camp_decoration' },
  great_campfire_yarn: { key: 'yarn_great', target: 1, reward_type: 'camp_decoration' },
  pass_for_common_win: { key: 'pass_for_common_win', target: 1, reward_type: 'legend_unlock' },
  drive_a_train_end_to_end: { key: 'train_driven_end_to_end', target: 1, reward_type: 'trinket' },
  hop_a_freight_across_two_regions: { key: 'freight_two_regions', target: 1, reward_type: 'trinket' },
  buy_up_every_edition: { key: 'edition_bought_up', target: 1, reward_type: 'excuse' },
};

/** Feat keys fed automatically by ordinary activities. */
function implicitFeatKeys(a: ProgressActivity): { key: string; amount: number; tag?: string }[] {
  const out: { key: string; amount: number; tag?: string }[] = [];
  if (a.type === 'animal_skinned') {
    if (a.quality >= 3) out.push({ key: 'pelt_3star_size', amount: 1, tag: a.size });
    if (a.legendary) out.push({ key: 'legendary_skinned', amount: 1 });
    if (a.species === 'rabbit') out.push({ key: 'rabbit_skinned', amount: 1 });
  } else if (a.type === 'bounty_delivered') {
    if (a.alive) out.push({ key: 'bounty_alive', amount: 1 });
    if (a.alive && a.gimmick === 'a_mime') out.push({ key: 'bounty_mime', amount: 1 });
    if (a.tier === 'notorious' && a.no_kills) out.push({ key: 'bounty_notorious_no_kills', amount: 1 });
  } else if (a.type === 'robbery') {
    if (a.kind === 'train' && a.ht) out.push({ key: 'robbed_ht_train', amount: 1 });
    if (a.kind === 'stagecoach' && a.no_shots) out.push({ key: 'stagecoach_no_shots', amount: 1 });
    if (a.kind === 'bank' && a.method === 'combination') out.push({ key: 'bank_combination', amount: 1 });
  } else if (a.type === 'feat') out.push({ key: a.key, amount: a.amount ?? 1, ...(a.tag !== undefined ? { tag: a.tag } : {}) });
  return out;
}

// ---- Standing -----------------------------------------------------------------------------------

export function addStanding(data: ProgressionJson, s: ProgressionState, region: string, delta: number): number {
  const r = data.regional_standing;
  s.standing[region] = clamp((s.standing[region] ?? 0) + delta, r.min, r.max);
  return s.standing[region]!;
}

export const standingOf = (s: ProgressionState, region: string): number => s.standing[region] ?? 0;

/** Daily heal toward 0 by 1 per game day (closed form for catch-up). */
export function decayStanding(data: ProgressionJson, s: ProgressionState, day: number): void {
  const days = Math.max(0, day - s.last_standing_day);
  s.last_standing_day = Math.max(s.last_standing_day, day);
  if (!days) return;
  const step = data.regional_standing.decay_to_zero_per_game_day * days;
  for (const k of Object.keys(s.standing)) {
    const v = s.standing[k]!;
    s.standing[k] = v > 0 ? Math.max(0, v - step) : Math.min(0, v + step);
  }
}

/** 15.4 effects: Palaver +-20 and shop discount +-5% scale linearly; unique jobs at >= 50. */
export function standingEffects(data: ProgressionJson, value: number) {
  const r = data.regional_standing;
  const f = clamp(value, r.min, r.max) / r.max;
  return { palaver: f * r.palaver_range[1], shop_discount: f * r.shop_discount_range[1], unique_jobs: value >= r.unique_jobs_at };
}

// ---- the activity entry point ----------------------------------------------------------------

export interface ActivityResult {
  rankUps: { habit: string; rank: number; reward: string }[];
  featsDone: string[];
}

export function recordActivity(data: ProgressionJson, s: ProgressionState, a: ProgressActivity, ports: ProgressionPorts = {}): ActivityResult {
  const bus = ports.bus;
  const res: ActivityResult = { rankUps: [], featsDone: [] };
  for (const h of data.habits) {
    const src = HABIT_SOURCES[h.counter];
    const add = src ? src(a) : 0;
    if (!add) continue;
    s.habits[h.id] = (s.habits[h.id] ?? 0) + add;
    const before = s.ranks[h.id] ?? 0;
    const now = habitRank(data, h.id, s.habits[h.id]!);
    for (let r = before + 1; r <= now; r++) {
      const reward = h.rewards[r - 1]!;
      res.rankUps.push({ habit: h.id, rank: r, reward });
      bus?.emit('skill_unlocked', { habit: h.id, rank: r, reward });
    }
    s.ranks[h.id] = now;
  }
  for (const f of implicitFeatKeys(a)) res.featsDone.push(...advanceFeats(data, s, f.key, f.amount, f.tag, ports));
  // Standing.
  const rs = data.regional_standing;
  if (a.type === 'lawful_job') addStanding(data, s, a.region, rs.lawful_job);
  if (a.type === 'help_encounter') addStanding(data, s, a.region, rs.help_encounter);
  if (a.type === 'bounty_delivered') addStanding(data, s, a.region, rs.bounty);
  if (a.type === 'crime' && a.severity >= 3) addStanding(data, s, a.region, rs.crime_sev_ge3);
  return res;
}

function featTarget(id: string, rule: FeatRule, ports: ProgressionPorts): number {
  return id === 'beat_every_gang_member' && ports.gangSize ? ports.gangSize() : rule.target;
}

export function advanceFeats(data: ProgressionJson, s: ProgressionState, key: string, amount = 1, tag: string | undefined, ports: ProgressionPorts = {}): string[] {
  const done: string[] = [];
  for (const f of data.feats) {
    const rule = FEAT_RULES[f.id];
    if (!rule || rule.key !== key) continue;
    const st = (s.feats[f.id] ??= { progress: 0, done: false, tags: [] });
    if (st.done) continue;
    const target = featTarget(f.id, rule, ports);
    if (rule.distinct) {
      const t = tag ?? String(amount);
      if (st.tags.includes(t)) continue;
      st.tags.push(t);
      st.progress = st.tags.length;
    } else st.progress = Math.min(target, st.progress + amount);
    ports.bus?.emit('challenge_progressed', { feat: f.id, progress: st.progress, target });
    if (st.progress >= target) {
      st.done = true;
      const reward = featReward(f.id, rule);
      if (!s.unlocks.includes(reward)) s.unlocks.push(reward);
      done.push(f.id);
      ports.bus?.emit('challenge_completed', { feat: f.id, category: f.category, reward });
    }
  }
  return done;
}

export const featReward = (id: string, rule: FeatRule = FEAT_RULES[id]!): string => `${rule.reward_type}:${id}`;

// ---- unlocks as facts ---------------------------------------------------------------------------

/** honor.json effects.unlocks: band 7 and band 1 outfits and perks. Once reached, they stay unlocked. */
export function noteDecencyBand(s: ProgressionState, band: number, honorUnlocks: Record<string, string[]>): string[] {
  const list = honorUnlocks[`band${band}`] ?? [];
  const fresh = list.filter((u) => !s.unlocks.includes(u));
  s.unlocks.push(...fresh);
  return fresh;
}

export interface ChapterUnlocks {
  wire_home_tiers: number;
  /** 15.3: 2 at Ch2, 4 at Ch3, all at Ch4. */
  legends_available: number | 'all';
  camp_relocation: boolean;
  small_banks: boolean;
  gilded_limited: boolean;
}

export function chapterUnlocks(data: ProgressionJson, chapter: number): ChapterUnlocks {
  const cu = data.chapter_unlocks;
  const step = (table: Record<string, number>) => Object.entries(table).filter(([c]) => Number(c) <= chapter).reduce((m, [, v]) => Math.max(m, v), 0);
  const legendChapters = Object.keys(cu.legends_available).map(Number);
  const lastLegend = Math.max(...legendChapters);
  return {
    wire_home_tiers: step(cu.wire_home_tiers),
    legends_available: chapter >= lastLegend ? 'all' : step(cu.legends_available),
    camp_relocation: chapter >= cu.camp_relocation,
    small_banks: chapter >= cu.small_banks,
    gilded_limited: chapter >= cu.gilded_limited,
  };
}

/** Every fact currently true: habit rewards (`habit:<id>:<reward>`), feat rewards, Decency unlocks, chapter unlocks. */
export function listUnlocks(data: ProgressionJson, s: ProgressionState, chapter?: number): string[] {
  const out: string[] = [];
  for (const h of data.habits) for (let i = 0; i < (s.ranks[h.id] ?? 0); i++) out.push(`habit:${h.id}:${h.rewards[i]}`);
  out.push(...s.unlocks);
  if (chapter !== undefined) {
    const c = chapterUnlocks(data, chapter);
    out.push(`chapter:wire_home_tiers:${c.wire_home_tiers}`, `chapter:legends_available:${c.legends_available}`);
    if (c.camp_relocation) out.push('chapter:camp_relocation');
    if (c.small_banks) out.push('chapter:small_banks');
    if (c.gilded_limited) out.push('chapter:gilded_limited');
  }
  return out;
}

export function hasUnlock(data: ProgressionJson, s: ProgressionState, fact: string, chapter?: number): boolean {
  if (fact.startsWith('habit:')) {
    const [, id, reward] = fact.split(':');
    const h = data.habits.find((x) => x.id === id);
    if (!h) return false;
    const i = h.rewards.indexOf(reward!);
    return i >= 0 && (s.ranks[id!] ?? 0) > i;
  }
  return listUnlocks(data, s, chapter).includes(fact);
}

/** Convenience reads other modules use. */
export const peltFloor = (s: ProgressionState): number | undefined => ((s.ranks.trail_sense ?? 0) >= 1 ? 2 : undefined);
export const lockpickTimeMult = (s: ProgressionState): number => [1, 0.75, 0.5, 0.5][s.ranks.light_fingers ?? 0]!;
export const tillRobberySeconds = (s: ProgressionState, base = 6): number => ((s.ranks.light_fingers ?? 0) >= 3 ? 4 : base);
export const fibPlausibilityBonus = (s: ProgressionState): number => [0, 0.05, 0.1, 0.15][s.ranks.silver_tongue ?? 0]!;
export const struggleStrength = (s: ProgressionState): number => [-7, -9, -11, -11][s.ranks.slippery ?? 0]!;
export const roughDailyCap = (s: ProgressionState): number => [-10, -14, -18, -18][s.ranks.common_touch ?? 0]!;

/** Wire progression to the bus: listens for `progression_activity` and the camp's upgrade events. Returns an unsubscribe. */
export function attachProgression(bus: EventBus, data: ProgressionJson, s: ProgressionState, ports: Omit<ProgressionPorts, 'bus'> = {}): () => void {
  const p: ProgressionPorts = { ...ports, bus };
  const offs = [
    bus.on('progression_activity', (a) => recordActivity(data, s, a, p)),
    bus.on('camp_upgraded', (e) => advanceFeats(data, s, 'camp_upgrade_bought', 1, e.upgrade, p)),
    // INTERFACES.md 2 names these; their payload types belong to gunplay and agency, so we subscribe untyped.
    bus.on('gunplay.gilded_hour_start', () => recordActivity(data, s, { type: 'focus_used' }, p)),
    bus.on('agency.escaped', () => recordActivity(data, s, { type: 'agency_escape', kind: 'capture' }, p)),
  ];
  return () => offs.forEach((o) => o());
}
