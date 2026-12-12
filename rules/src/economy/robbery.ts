/**
 * Robbery payouts and their rules (systems.md 11.6, 14.3): stores, stagecoaches, trains, small banks, mansions,
 * and the gang split. Cooldowns live in EconomyState.robbed. Heat is returned as a descriptor for Law and the
 * Agency to apply (they own bounty, tiers and Trail); the numbers are the doc's (8.1, 14.3) for reference.
 */
import type { Effect } from '../core';
import { Rng, clamp } from '../core';
import { byChapter, type EconomyJson } from './data';
import type { EconomyState } from './trade';

export interface Heat {
  crime: 'robbery_store' | 'robbery_stagecoach' | 'robbery_train' | 'robbery_bank' | 'burglary_mansion';
  /** 8.1 base bounty in cents (0 for H.T. property). Law applies Decency-band and repeat multipliers. */
  base_bounty_c: number;
  tier_added: number;
  needs_witness: boolean;
  /** Who reports it (8.1 / 8.2). */
  report: 'owner' | 'driver_next_town' | 'guards_wire_ahead' | 'instant' | 'servants';
  ht_property: boolean;
  /** Effects for the Agency and Cover when it is Harrowgate property (14.3). */
  effects: Effect[];
}

/** 8.1 rows for robberies (law.json owns the live values; these are the doc's, used when law data is absent). */
export const ROBBERY_HEAT: Record<Heat['crime'], Omit<Heat, 'crime' | 'ht_property' | 'effects'>> = {
  robbery_store: { base_bounty_c: 4000, tier_added: 3, needs_witness: false, report: 'owner' },
  robbery_stagecoach: { base_bounty_c: 4000, tier_added: 3, needs_witness: false, report: 'driver_next_town' },
  robbery_train: { base_bounty_c: 7500, tier_added: 3, needs_witness: false, report: 'guards_wire_ahead' },
  robbery_bank: { base_bounty_c: 20000, tier_added: 4, needs_witness: false, report: 'instant' },
  burglary_mansion: { base_bounty_c: 4000, tier_added: 2, needs_witness: true, report: 'servants' },
};

export function heatFor(crime: Heat['crime'], htProperty: boolean, region: string, gangOnJob: string[] = []): Heat {
  const base = ROBBERY_HEAT[crime];
  if (!htProperty) return { crime, ...base, ht_property: false, effects: [] };
  // 8.1: any H.T. robbery: $0 bounty, Tier 2 (railroad guards); 14.3: Trail +20, Dossier +3, gang Hunch -3 each.
  const effects: Effect[] = [
    { kind: 'trail', region, delta: 20 },
    { kind: 'dossier', delta: 3 },
    ...gangOnJob.map((m): Effect => ({ kind: 'hunch', member: m, delta: -3, reason: 'robbed_ht' })),
  ];
  return { crime, base_bounty_c: 0, tier_added: 2, needs_witness: false, report: base.report, ht_property: true, effects };
}

export interface Haul {
  cash_c: number;
  /** Stolen valuables (fence them). */
  items: { id: string; count: number }[];
  /** Mail: one letter in ten is about him (Cover flavour). */
  letter_about_him?: boolean;
}

export interface RobberyResult {
  ok: boolean;
  reason?: 'cooldown' | 'not_yet' | 'daytime' | 'not_robbable';
  haul: Haul;
  heat: Heat | null;
  /** Store: the clerk reached for a shotgun. */
  shotgun?: boolean;
  /** Seconds the robbery takes (till 6 s, safe 12 s, lockpick 6 s, drill 60 s). */
  time_s?: number;
}

const empty = (reason: RobberyResult['reason']): RobberyResult => ({ ok: false, reason, haul: { cash_c: 0, items: [] }, heat: null });
const draw = (rng: Rng, r: [number, number], mult: number) => Math.round(rng.int(r[0], r[1]) * mult);

function onCooldown(state: EconomyState, key: string, day: number, days: number): boolean {
  const last = state.robbed[key];
  return last !== undefined && day - last < days;
}

/** Store hold-up: till ($8-$40, 6 s), then optionally the safe ($20-$80, 12 s; 25% courage-scaled shotgun). 7-day cooldown per store; each other store robbed in the region within the window halves the haul (`region_repeat_mult`). */
export function robStore(eco: EconomyJson, state: EconomyState, storeId: string, region: string, day: number, rng: Rng, opts: { safe?: boolean; courage?: number; tillTimeS?: number; incomeMult?: number } = {}): RobberyResult {
  const r = eco.robbery.store;
  if (onCooldown(state, storeId, day, r.cooldown_game_days)) return empty('cooldown');
  // Exploit fix (TUNING): other stores robbed in this region inside the window shrink the haul (tills go to the bank).
  const window = r.region_window_game_days ?? 0;
  const recent = ((state.store_robberies ??= {})[region] ?? []).filter((d) => day - d < window);
  const mult = (opts.incomeMult ?? 1) * Math.pow(r.region_repeat_mult ?? 1, recent.length);
  state.store_robberies[region] = [...recent, day];
  let cash = draw(rng, r.till_c, mult);
  let shotgun = false;
  let time = opts.tillTimeS ?? r.till_s;
  if (opts.safe) {
    cash += draw(rng, r.safe_c, mult);
    time += r.safe_s;
    // "25% (courage-scaled)": a clerk of courage 0.5 is the 25% baseline; braver clerks reach more often.
    shotgun = rng.chance(clamp(r.shotgun_chance_base * ((opts.courage ?? 0.5) / 0.5), 0, 1));
  }
  state.robbed[storeId] = day;
  return { ok: true, haul: { cash_c: cash, items: [] }, heat: heatFor('robbery_store', false, region), shotgun, time_s: time };
}

export type CoachType = 'passenger' | 'mail' | 'strongbox';

/** Stagecoach by type (11.6). Passengers also carry jewellery (1 piece per 2 passengers on average). */
export function robStagecoach(eco: EconomyJson, type: CoachType, region: string, rng: Rng, opts: { incomeMult?: number; ht?: boolean; chapter?: number } = {}): RobberyResult & { guards?: number } {
  const t = eco.robbery.stagecoach.types;
  const mult = opts.incomeMult ?? 1;
  const haul: Haul = { cash_c: 0, items: [] };
  let guards: number | undefined;
  if (type === 'passenger') {
    const n = rng.int(t.passenger.passengers[0], t.passenger.passengers[1]);
    for (let i = 0; i < n; i++) haul.cash_c += draw(rng, t.passenger.each_c, mult);
    const jewels = Array.from({ length: n }, () => rng.chance(0.5)).filter(Boolean).length;
    if (jewels) haul.items.push({ id: 'jewellery_haul', count: jewels });
  } else if (type === 'mail') {
    if (rng.chance(t.mail.draft_chance)) haul.cash_c += draw(rng, t.mail.draft_c, mult);
    haul.letter_about_him = rng.chance(t.mail.cash_letter_chance);
  } else {
    const range = (opts.chapter !== undefined ? byChapter(t.strongbox.c_by_chapter ?? {}, opts.chapter) : undefined) ?? t.strongbox.c;
    haul.cash_c = draw(rng, range, mult);
    guards = rng.int(t.strongbox.guards[0], t.strongbox.guards[1]);
  }
  const res: RobberyResult & { guards?: number } = { ok: true, haul, heat: heatFor('robbery_stagecoach', !!opts.ht, region), time_s: type === 'strongbox' ? 6 : undefined };
  if (guards !== undefined) res.guards = guards;
  return res;
}

/**
 * Systemic train robbery (14.3, 11.3): from Chapter 3. Passengers $2-$40 each; the express/mail safe pays the
 * chapter's per-robbery range. 3-day heightened-guard cooldown per line (the robbery is still allowed, with +2 guards).
 */
export function robTrain(eco: EconomyJson, state: EconomyState, lineId: string, region: string, chapter: number, day: number, rng: Rng, opts: { passengers?: number; safe?: boolean; ht?: boolean; gangOnJob?: string[]; incomeMult?: number } = {}): RobberyResult & { extra_guards: number } {
  const range = byChapter(eco.income_per_event_c.train_robbery, chapter);
  if (!range) return { ...empty('not_yet'), extra_guards: 0 };
  const mult = opts.incomeMult ?? 1;
  const extra_guards = onCooldown(state, `line:${lineId}`, day, eco.trains.robbery.line_cooldown_game_days) ? 2 : 0;
  const haul: Haul = { cash_c: 0, items: [] };
  for (let i = 0; i < (opts.passengers ?? 0); i++) haul.cash_c += draw(rng, eco.trains.robbery.passenger_c, mult);
  if (opts.safe ?? true) haul.cash_c += draw(rng, range, mult);
  state.robbed[`line:${lineId}`] = day;
  return { ok: true, haul, heat: heatFor('robbery_train', !!opts.ht, region, opts.gangOnJob), extra_guards };
}

export type BankEntry = 'combination' | 'drill' | 'dynamite';

/** Small bank (11.6): from Chapter 3; vault by chapter; 30-game-day cooldown per bank; Tier by entry method. */
export function robBank(eco: EconomyJson, state: EconomyState, bankId: string, region: string, chapter: number, day: number, method: BankEntry, rng: Rng, opts: { incomeMult?: number } = {}): RobberyResult & { tier_at_start: number } {
  const b = eco.robbery.bank_small;
  const range = byChapter(eco.income_per_event_c.bank_small, chapter);
  if (!range) return { ...empty('not_yet'), tier_at_start: 0 };
  if (onCooldown(state, `bank:${bankId}`, day, b.cooldown_game_days)) return { ...empty('cooldown'), tier_at_start: 0 };
  state.robbed[`bank:${bankId}`] = day;
  const tier_at_start = method === 'drill' ? b.drill_tier : method === 'dynamite' ? b.dynamite_tier : 0;
  const heat = heatFor('robbery_bank', false, region);
  heat.tier_added = Math.max(b.vault_open_tier, tier_at_start);
  return { ok: true, haul: { cash_c: draw(rng, range, opts.incomeMult ?? 1), items: [] }, heat, tier_at_start, time_s: method === 'drill' ? b.drill_s : 0 };
}

/** Mansion burglary (11.6): night only; valuables $100-$600, paid as jewellery to fence ($10 a piece). */
export function burgleMansion(eco: EconomyJson, region: string, night: boolean, rng: Rng, opts: { incomeMult?: number } = {}): RobberyResult {
  if (eco.robbery.mansion.night_only && !night) return empty('daytime');
  const value = draw(rng, eco.robbery.mansion.valuables_c, opts.incomeMult ?? 1);
  const pieces = Math.max(1, Math.round(value / 1000));
  return { ok: true, haul: { cash_c: 0, items: [{ id: 'jewellery_haul', count: pieces }] }, heat: heatFor('burglary_mansion', false, region) };
}

export interface Split {
  kitty_c: number;
  cash_c: number;
  others_c: number;
  /** Fresh Notes hidden in the haul and counted as clean Known Take (7.3 "found it on the job"). */
  notes_washed_c: number;
  /** A member checked the haul (stash above $200): Minor money deed for Cover. */
  effects: Effect[];
}

/**
 * Gang split (11.6): 40% Kitty, 30% Cash, 30% other participants. Solo jobs: 100% to Cash.
 * `extraKitty` lets Cash raise his Kitty share (Cover watches it). Remainders go to the Kitty (never fractional cents).
 * `stashNotes`: Fresh Notes slipped into the haul; up to $200 come out as clean cash in his share.
 */
export function splitHaul(eco: EconomyJson, total_c: number, opts: { gangJob: boolean; extraKitty_c?: number; stashNotes_c?: number; foundOnJobCap_c?: number; members?: string[] } = { gangJob: true }): Split {
  const effects: Effect[] = [];
  const cap = opts.foundOnJobCap_c ?? 20000;
  const stash = Math.max(0, Math.floor(opts.stashNotes_c ?? 0));
  if (stash > cap) effects.push({ kind: 'custom', type: 'cover_deed', data: { category: 'money', tier: 'minor', why: 'member_checked_haul', members: opts.members ?? [] } });
  if (!opts.gangJob) return { kitty_c: 0, cash_c: total_c + stash, others_c: 0, notes_washed_c: stash, effects };
  const g = eco.robbery.gang_split;
  const cashShare = Math.floor(total_c * g.cash);
  const others = Math.floor(total_c * g.others);
  let kitty = total_c - cashShare - others;
  const extra = clamp(Math.floor(opts.extraKitty_c ?? 0), 0, cashShare);
  kitty += extra;
  return { kitty_c: kitty, cash_c: cashShare - extra + stash, others_c: others, notes_washed_c: stash, effects };
}
