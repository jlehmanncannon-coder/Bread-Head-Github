/**
 * The gang camp (systems.md 12): Spirits, the Kitty and its ledger, dues, upgrades and what they unlock,
 * chores, systemic camp events on the daily tick, companion-activity hooks, and moving camp.
 * State is plain data; functions return Effects for Cover (Hunch, Gossip), the gang (loyalty) and the Agency.
 */
import type { Effect } from '../core';
import { Rng, clamp, seedFrom } from '../core';
import type { InventoryState } from '../inventory/types';
import { debit } from '../inventory/wallet';
import './events';
import type { CampDayContext, CampJson, CampPorts } from './ports';

export interface KittyEntry {
  seq: number;
  t: number;
  delta_c: number;
  balance_c: number;
  reason: string;
}

export interface CampState {
  region: string;
  site: string | null;
  spirits: number;
  kitty_c: number;
  kitty_seq: number;
  kitty_ledger: KittyEntry[];
  kitty_totals: Record<string, { in_c: number; out_c: number }>;
  upgrades: Record<string, number>;
  /** Spirits gained from chores today (cap +10/day). */
  chore_spirits_today: number;
  /** Day index of the last daily tick. */
  day: number;
  /** Dues bookkeeping for the current week. */
  week_known_take_c: number;
  week_paid_c: number;
  /** Known Take since the last contribution (6.3.1 kitty excess rule). */
  known_take_since_contribution_c: number;
  /** Free items left today (medicine chest tonics, ammo refill, map-table fast travel). */
  daily: { tonics: number; ammo_refill: number; fast_travel: number };
  /** Consecutive days the region's Trail stayed >= 80; and the deadline to move after a close call. */
  close_call_days: number;
  forced_move_by: number | null;
  party_nights_left: number;
  log: { day: number; id: string }[];
  moves: number;
  /** Chapter 6 (exile): no gang camp; camp systems are suspended until the gang returns (12.7). */
  suspended: boolean;
}

export function createCamp(data: CampJson, region: string, site: string | null = null): CampState {
  return {
    region,
    site,
    spirits: data.spirits.start,
    kitty_c: 0,
    kitty_seq: 0,
    kitty_ledger: [],
    kitty_totals: {},
    upgrades: {},
    chore_spirits_today: 0,
    day: 0,
    week_known_take_c: 0,
    week_paid_c: 0,
    known_take_since_contribution_c: 0,
    daily: { tonics: 0, ammo_refill: 0, fast_travel: 0 },
    close_call_days: 0,
    forced_move_by: null,
    party_nights_left: 0,
    log: [],
    moves: 0,
    suspended: false,
  };
}

const LEDGER = 200;

function kitty(camp: CampState, delta: number, reason: string, ports: CampPorts): void {
  if (!Number.isInteger(delta)) throw new RangeError('kitty moves in integer cents');
  if (camp.kitty_c + delta < 0) throw new RangeError('kitty cannot go negative');
  camp.kitty_c += delta;
  camp.kitty_seq += 1;
  camp.kitty_ledger.push({ seq: camp.kitty_seq, t: ports.now?.() ?? 0, delta_c: delta, balance_c: camp.kitty_c, reason });
  if (camp.kitty_ledger.length > LEDGER) camp.kitty_ledger.splice(0, camp.kitty_ledger.length - LEDGER);
  const t = (camp.kitty_totals[reason] ??= { in_c: 0, out_c: 0 });
  if (delta >= 0) t.in_c += delta;
  else t.out_c -= delta;
}

const addSpirits = (camp: CampState, d: number) => (camp.spirits = clamp(camp.spirits + d, 0, 100));

// ---- Spirits ------------------------------------------------------------------------------------

export type SpiritsBand = 'high' | 'normal' | 'low';

export function spiritsBand(data: CampJson, camp: CampState): SpiritsBand {
  return camp.spirits >= data.spirits.high ? 'high' : camp.spirits < data.spirits.low ? 'low' : 'normal';
}

/** 12.1 effects. Breakout uses 8.8's threshold (Spirits >= 60); 12.1 says >= 70 (doc conflict, reported). */
export function spiritsEffects(data: CampJson, camp: CampState) {
  const band = spiritsBand(data, camp);
  return {
    band,
    companion_offers_mult: band === 'high' ? 1.5 : band === 'low' ? 0.5 : 1,
    gang_breakout_possible: camp.spirits >= 60,
    hunch_gain_mult: band === 'low' ? 1.1 : 1,
    party_gossip_mult: band === 'high' ? 1.6 : 1,
    members_bicker: band === 'low',
  };
}

export function partyNight(data: CampJson, camp: CampState): boolean {
  if (camp.party_nights_left <= 0 && !camp.upgrades.music_games_box) return false;
  if (camp.party_nights_left > 0) camp.party_nights_left -= 1;
  addSpirits(camp, data.spirits.party);
  return true;
}

// ---- Kitty and dues -----------------------------------------------------------------------------

/** The gang saw him earn this (his share of jobs, bounties with a member present, ...). Feeds dues and the excess rule. */
export function noteKnownTake(camp: CampState, cents: number): void {
  camp.week_known_take_c += cents;
  camp.known_take_since_contribution_c += cents;
}

/** Gang job Kitty share and other money that goes straight in. */
export function receiveKitty(camp: CampState, cents: number, reason: string, ports: CampPorts = {}): void {
  kitty(camp, cents, reason, ports);
}

export interface ContributionResult {
  ok: boolean;
  reason?: 'cannot_afford' | 'fresh_notes_refused' | 'no_camp';
  excess_c: number;
  effects: Effect[];
}

/**
 * Put cash in the Kitty. Fresh H.T. Notes are refused (7.3). Giving more than 1.2 x Known Take since the last
 * contribution is a money Cover deed: each member present gains min(15, excess/$10) Hunch; Gossip the same.
 */
export function contribute(camp: CampState, inv: InventoryState, cents: number, membersPresent: string[], ports: CampPorts = {}, currency: 'cash' | 'notes' = 'cash'): ContributionResult {
  if (camp.suspended) return { ok: false, reason: 'no_camp', excess_c: 0, effects: [] };
  if (currency === 'notes') return { ok: false, reason: 'fresh_notes_refused', excess_c: 0, effects: [] };
  if (!debit(inv.wallet, cents, 'kitty:contribution', ports)) return { ok: false, reason: 'cannot_afford', excess_c: 0, effects: [] };
  kitty(camp, cents, 'contribution', ports);
  camp.week_paid_c += cents;
  const excess = Math.max(0, cents - Math.floor(1.2 * camp.known_take_since_contribution_c));
  camp.known_take_since_contribution_c = 0;
  const effects: Effect[] = [];
  if (excess > 0 && membersPresent.length) {
    const h = Math.min(15, excess / 1000);
    for (const m of membersPresent) effects.push({ kind: 'hunch', member: m, delta: h, reason: 'kitty_excess' });
    effects.push({ kind: 'custom', type: 'gossip', data: { delta: h, reason: 'kitty_excess' } });
  }
  ports.bus?.emit('contribution_made', { amount_c: cents, kitty_c: camp.kitty_c, excess_c: excess });
  return { ok: true, excess_c: excess, effects };
}

export const duesExpected = (data: CampJson, camp: CampState): number => Math.round(camp.week_known_take_c * data.dues.frac_of_known_take_per_week);

// ---- Upgrades -----------------------------------------------------------------------------------

export const upgradeTier = (camp: CampState, id: string): number => camp.upgrades[id] ?? 0;

export function nextUpgradeCost(data: CampJson, camp: CampState, id: string, balanceBooks = false): number | null {
  const u = data.upgrades.find((x) => x.id === id);
  if (!u) return null;
  const tier = upgradeTier(camp, id);
  if (tier >= u.tiers_c.length) return null;
  const base = u.tiers_c[tier]!;
  return balanceBooks ? Math.round(base * (1 - data.dues.ledger_balance_saving)) : base;
}

export interface UpgradeResult {
  ok: boolean;
  reason?: 'unknown' | 'maxed' | 'kitty_short' | 'no_camp';
  cost_c: number;
  tier: number;
  effects: Effect[];
}

/**
 * Buy the next tier from the Kitty. "Balance the books properly" saves 5% but is a Minor `learning` slip if a
 * member is looking (12.2). Spirits +3.
 */
export function buyUpgrade(data: CampJson, camp: CampState, id: string, opts: { balanceBooks?: boolean; memberLooking?: string | null } = {}, ports: CampPorts = {}): UpgradeResult {
  const u = data.upgrades.find((x) => x.id === id);
  if (!u) return { ok: false, reason: 'unknown', cost_c: 0, tier: 0, effects: [] };
  if (camp.suspended) return { ok: false, reason: 'no_camp', cost_c: 0, tier: upgradeTier(camp, id), effects: [] };
  const cost = nextUpgradeCost(data, camp, id, opts.balanceBooks);
  if (cost === null) return { ok: false, reason: 'maxed', cost_c: 0, tier: upgradeTier(camp, id), effects: [] };
  if (camp.kitty_c < cost) return { ok: false, reason: 'kitty_short', cost_c: cost, tier: upgradeTier(camp, id), effects: [] };
  kitty(camp, -cost, `upgrade:${id}`, ports);
  const tier = upgradeTier(camp, id) + 1;
  camp.upgrades[id] = tier;
  addSpirits(camp, data.spirits.upgrade);
  if (id === 'music_games_box') camp.party_nights_left += 1;
  const effects: Effect[] = [];
  if (opts.balanceBooks && opts.memberLooking) effects.push({ kind: 'custom', type: 'cover_deed', data: { category: 'learning', tier: 'minor', members: [opts.memberLooking] } });
  ports.bus?.emit('camp_upgraded', { upgrade: id, tier, cost_c: cost });
  return { ok: true, cost_c: cost, tier, effects };
}

/** What the camp's upgrades currently provide (12.3), as facts. */
export function campFacts(data: CampJson, camp: CampState) {
  const t = (id: string) => upgradeTier(camp, id);
  const u = (id: string) => data.upgrades.find((x) => x.id === id);
  const cot = t('cot_tent_wagon');
  const lookout = t('lookout_post');
  return {
    free_stew: t('provisions') >= 1,
    free_coffee: t('provisions') >= 1,
    bacon_and_beans: t('provisions') >= 2,
    free_tonics_per_day: [0, 2, 4][t('medicine_chest')] ?? 4,
    free_ammo_refill_daily: t('ammo_crate') >= 1,
    ammo_crate_tier: t('ammo_crate'),
    stash_slots: cot ? u('cot_tent_wagon')?.stash_slots?.[cot - 1] ?? 0 : 0,
    satchel_search_chance_cut: cot ? u('cot_tent_wagon')?.search_chance_cut?.[cot - 1] ?? 0 : 0,
    horse_feed_and_grooming: t('hitching_feed') >= 1,
    hitching_tier: t('hitching_feed'),
    lookout_alert_m: lookout ? u('lookout_post')?.alert_m?.[lookout - 1] ?? 0 : 0,
    camp_region_trail_decay_mult: lookout ? u('lookout_post')?.trail_decay_mult ?? 1 : 1,
    fast_travel_per_day: t('map_table') >= 1 ? 1 : 0,
    bathtub: t('bathtub') >= 1,
    dominoes_and_cards: t('music_games_box') >= 1,
    extra_party_nights_per_week: t('music_games_box') >= 1 ? 1 : 0,
    dog_barks_at_agents_m: t('dog_house') >= 1 ? u('dog_house')?.bark_agents_m ?? 0 : 0,
  };
}

export type CampFacts = ReturnType<typeof campFacts>;

/** Take one of today's free things. Stew and coffee are unlimited once Provisions are bought. */
export function claimFree(data: CampJson, camp: CampState, what: 'stew' | 'coffee' | 'tonic' | 'ammo_refill' | 'fast_travel'): boolean {
  const f = campFacts(data, camp);
  if (what === 'stew') return f.free_stew;
  if (what === 'coffee') return f.free_coffee;
  const key = what === 'tonic' ? 'tonics' : what;
  if (camp.daily[key] <= 0) return false;
  camp.daily[key] -= 1;
  return true;
}

// ---- Chores and companions ----------------------------------------------------------------------

/** 12.4: each chore +2 Spirits (max +10/day), +1 fondness with the member who asked. No penalty for skipping. */
export function doChore(data: CampJson, camp: CampState, chore: string, askedBy?: string | null): { ok: boolean; spirits: number; effects: Effect[]; seconds: number } {
  const c = data.chores.find((x) => x.id === chore);
  if (!c) return { ok: false, spirits: 0, effects: [], seconds: 0 };
  const room = Math.max(0, data.spirits.chore_daily_cap - camp.chore_spirits_today);
  const gain = Math.min(data.spirits.chore, room);
  camp.chore_spirits_today += gain;
  addSpirits(camp, gain);
  const effects: Effect[] = askedBy ? [{ kind: 'loyalty', member: askedBy, delta: 1 }] : [];
  return { ok: true, spirits: gain, effects, seconds: c.s };
}

export const COMPANION_ACTIVITIES = ['fishing', 'hunting', 'drinking_in_town', 'saloon_poker', 'stagecoach_job', 'store_job', 'bounty'] as const;
export type CompanionActivity = (typeof COMPANION_ACTIVITIES)[number];

/** Today's offers from members (camp Palaver ASK). More when Spirits are high, fewer when low. Deterministic per day. */
export function companionOffers(data: CampJson, camp: CampState, members: string[], worldSeed: number): { member: string; activity: CompanionActivity }[] {
  const rng = new Rng(seedFrom(worldSeed, 'camp_offers', camp.day));
  const per = spiritsEffects(data, camp).companion_offers_mult;
  const n = Math.round(members.length * 0.5 * per);
  const pool = rng.shuffle([...members]);
  return pool.slice(0, Math.min(n, pool.length)).map((member) => ({ member, activity: rng.pick(COMPANION_ACTIVITIES) }));
}

/** Finishing a companion activity: +5 fondness with that member (12.6). The activity itself is another module's. */
export function completeCompanionActivity(data: CampJson, member: string): Effect[] {
  return [{ kind: 'loyalty', member, delta: data.companion_fondness_per_activity }];
}

// ---- The daily tick and camp events -------------------------------------------------------------

export interface CampDayResult {
  events: string[];
  effects: Effect[];
  dues?: { expected_c: number; paid_c: number; met: boolean };
}

/** Events that need a choice resolve through resolveCampEvent; these fire on their own triggers. */
const AMBIENT = ['sing_along', 'campfire_yarns', 'drunk_shooting_contest', 'argument', 'stray_animal'];

/**
 * Advance the camp to `day` (call at 04:00; catches up several days). Spirits decay -4/day; dues settle weekly;
 * close calls are tracked; at most one ambient event a day plus any triggered ones.
 */
export function campDailyTick(data: CampJson, camp: CampState, day: number, ctx: CampDayContext, worldSeed: number, ports: CampPorts = {}): CampDayResult {
  const res: CampDayResult = { events: [], effects: [] };
  if (camp.suspended) {
    camp.day = Math.max(camp.day, day);
    return res;
  }
  while (camp.day < day) {
    camp.day += 1;
    const d = camp.day;
    addSpirits(camp, -data.spirits.daily_decay);
    camp.chore_spirits_today = 0;
    const f = campFacts(data, camp);
    camp.daily = { tonics: f.free_tonics_per_day, ammo_refill: f.free_ammo_refill_daily ? 1 : 0, fast_travel: f.fast_travel_per_day };
    if (d % 7 === 0) {
      const expected = duesExpected(data, camp);
      const paid = camp.week_paid_c;
      const met = expected > 0 && paid >= expected;
      if (expected > 0) {
        if (met) {
          addSpirits(camp, data.spirits.dues_met_weekly);
          for (const m of ctx.members) res.effects.push({ kind: 'loyalty', member: m, delta: 1 });
        } else addSpirits(camp, data.spirits.dues_missed);
      }
      res.dues = { expected_c: expected, paid_c: paid, met };
      camp.week_known_take_c = 0;
      camp.week_paid_c = 0;
      camp.party_nights_left = f.extra_party_nights_per_week;
    }
    const fire = (id: string) => {
      res.events.push(id);
      camp.log.push({ day: d, id });
      if (camp.log.length > 30) camp.log.shift();
      ports.bus?.emit('camp_event', { id, day: d });
    };
    // Close call: Trail >= 80 for 3 days.
    camp.close_call_days = ctx.region_trail >= data.move.close_call_trail ? camp.close_call_days + 1 : 0;
    if (camp.close_call_days >= data.move.close_call_game_days && camp.forced_move_by === null) {
      camp.forced_move_by = d + data.move.forced_move_game_days;
      addSpirits(camp, data.spirits.agency_close_call);
      fire('agency_close_call');
    } else if (camp.forced_move_by !== null && d > camp.forced_move_by) {
      res.effects.push({ kind: 'custom', type: 'agency_raid', data: { region: camp.region } });
      camp.forced_move_by = null;
      camp.close_call_days = 0;
      fire('agency_raid');
    }
    const rng = new Rng(seedFrom(worldSeed, 'camp_events', d));
    if (ctx.region_tier >= 2) fire('lawmen_nearby');
    if (ctx.newspaper) fire('newspaper_day');
    if (ctx.birthday) fire('birthday');
    if (d % 7 === 6) fire('poker_night');
    if (d % 7 === 3) fire('visiting_tinker');
    if (rng.chance(1 / 14)) fire('letter_for_cash');
    const eligible = AMBIENT.filter((id) => {
      if (id === 'sing_along') return camp.spirits >= 60;
      if (id === 'campfire_yarns') return ctx.members.length >= 3;
      if (id === 'drunk_shooting_contest') return camp.spirits >= data.spirits.high;
      if (id === 'argument') return camp.spirits < data.spirits.low && ctx.members.length >= 2;
      return true;
    });
    const pool = eligible.filter((x) => x !== 'stray_animal' && x !== 'argument');
    if (eligible.includes('argument') && rng.chance(0.6)) fire('argument');
    else if (pool.length && rng.chance(0.6)) fire(rng.pick(pool));
    else if (rng.chance(0.05)) fire('stray_animal');
  }
  return res;
}

/** Player choices in camp events (12.5). Returns effects; Spirits change here. */
export function resolveCampEvent(data: CampJson, camp: CampState, id: string, choice: string): Effect[] {
  switch (id) {
    case 'sing_along':
      return choice === 'join' ? [{ kind: 'nerve', delta: 20 }] : choice === 'hum_wrong_song' ? [{ kind: 'custom', type: 'slip_opportunity', data: { slip: 'operetta' } }] : [];
    case 'stray_animal':
      if (choice === 'adopt') addSpirits(camp, 5);
      return [];
    case 'argument':
      if (choice === 'mediated') addSpirits(camp, 3);
      return [];
    case 'campfire_yarns':
      if (choice === 'told') addSpirits(camp, 5);
      return [];
    case 'party':
      partyNight(data, camp);
      return [];
    default:
      return [];
  }
}

// ---- Moving camp -------------------------------------------------------------------------------

/** Chapter 6 exile: suspend (no camp) and resume when the gang returns. Kitty and upgrades are kept. */
export function setCampSuspended(camp: CampState, suspended: boolean, day: number): void {
  camp.suspended = suspended;
  camp.day = Math.max(camp.day, day);
  if (suspended) {
    camp.forced_move_by = null;
    camp.close_call_days = 0;
  }
}

/** World POIs tagged `gang_camp_candidate` in a region (12.7, DECISIONS D39). */
export function campSites(world: { pois?: { id: string; type: string; region: string; tags?: string[] }[] }, region: string): string[] {
  return (world.pois ?? []).filter((p) => p.region === region && (p.tags ?? []).includes('gang_camp_candidate')).map((p) => p.id);
}

export interface MoveResult {
  ok: boolean;
  reason?: 'too_early' | 'region_not_allowed' | 'kitty_short' | 'not_a_camp_site';
  cost_c: number;
  effects: Effect[];
}

/**
 * 12.7: story moves camp at chapter boundaries (free). From Ch3 the player may relocate within the regions the
 * story allows; it costs $150 from the Kitty. Upgrades carry over; the new region's Trail resets to 0 (Agency).
 */
export function moveCamp(data: CampJson, camp: CampState, to: { region: string; site: string | null }, opts: { chapter: number; story?: boolean; allowedRegions?: string[]; sites?: string[] }, ports: CampPorts = {}): MoveResult {
  let cost = 0;
  if (!opts.story) {
    if (opts.sites && (!to.site || !opts.sites.includes(to.site))) return { ok: false, reason: 'not_a_camp_site', cost_c: 0, effects: [] };
    if (opts.chapter < data.move.player_choice_from_chapter) return { ok: false, reason: 'too_early', cost_c: 0, effects: [] };
    if (opts.allowedRegions && !opts.allowedRegions.includes(to.region)) return { ok: false, reason: 'region_not_allowed', cost_c: 0, effects: [] };
    cost = data.move.cost_c;
    if (camp.kitty_c < cost) return { ok: false, reason: 'kitty_short', cost_c: cost, effects: [] };
    kitty(camp, -cost, 'move', ports);
  }
  camp.region = to.region;
  camp.site = to.site;
  camp.suspended = false;
  camp.forced_move_by = null;
  camp.close_call_days = 0;
  camp.moves += 1;
  return { ok: true, cost_c: cost, effects: [{ kind: 'custom', type: 'trail_reset', data: { region: to.region } }] };
}
