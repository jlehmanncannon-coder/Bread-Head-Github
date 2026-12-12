/**
 * Capture ("Plunketted") and the way back (design 10.1, 10.5-10.8).
 *
 * `beginCapture` takes what he loses and keeps, applies the statuses (Evening Dress, Scrubbed), pays half the
 * capture region's bounty, clears the Tier there, charges the Cover cost if gang members saw it, and generates
 * the Courtesy. `resolveEscape` closes it: escape heat, the Terminus Gauntlet costs, weapons back from the
 * Valet's Trunk or mailed cash-on-delivery, the society page.
 *
 * Effects use these `custom` types (owner prefix per docs/INTERFACES.md section 3):
 *   law.clear_tier {region}            player.status {id, on}          player.polish_set / player.grime_set {value}
 *   clock.time_skip {game_days}        horses.board_at {stable_id, paid_by}   horses.recall {}
 *   cover.camp_gossip {delta, reason}  cover.society_story {gossip, can_buy_up}
 *   player.teleport {settlement}       progression.feat {id}
 */
import type { Effect, Vec3 } from '../core';
import { canonicalRegion, GILDED_DELTA } from './data';
import { generateCourtesy, type CourtesyScenario, type RouteId } from './courtesy';
import { endEncounter } from './encounter';
import { addDossier, heat } from './heat';
import { emit, emptyAgencyResult, nextId, withRng, type AgencyContext, type AgencyResult, type AgencyState, type CaptureReason } from './state';

const DAY = 86400;

export interface CaptureArgs {
  reason: CaptureReason;
  /** Capture region (default: where he is). */
  region?: string;
  /** The law's identified bounty in that region (the agency pays half). */
  region_bounty_c: number;
  /** Gang members who saw the snatch. */
  gang_witnesses: string[];
  /** Equipped and holstered weapons (weapons stored on the horse are untouched). */
  weapons: { id: string; value_c: number }[];
  outfit_id: string | null;
  /** Satchel consumables of class `rough` (chewing tobacco, rotgut): the valet "tidies". */
  rough_consumables: { id: string; count: number }[];
  /** Horse can be whistled from here (horse agent decides). */
  horse_in_whistle_range: boolean;
  spirits: number;
  /** Mission data `capture_override`. */
  override?: { modules?: string[]; complications?: string[] };
}

export interface CaptureOutcome {
  capture_number: number;
  scenario: CourtesyScenario;
  result: AgencyResult;
}

/** Losses and statuses as Effects (10.6). */
function captureEffects(s: AgencyState, ctx: AgencyContext, args: CaptureArgs, region: string, pos: Vec3): Effect[] {
  const L = ctx.data.capture.losses;
  const fx: Effect[] = [];
  const half = Math.round(args.region_bounty_c * L.bounty_paid_frac);
  if (half > 0) fx.push({ kind: 'bounty', region, cents: -half });
  fx.push({ kind: 'custom', type: 'law.clear_tier', data: { region } });
  fx.push({ kind: 'custom', type: 'player.status', data: { id: 'evening_dress', on: true } });
  fx.push({ kind: 'custom', type: 'player.status', data: { id: 'scrubbed', on: true } });
  fx.push({ kind: 'custom', type: 'player.polish_set', data: { value: L.polish } });
  fx.push({ kind: 'custom', type: 'player.grime_set', data: { value: L.grime } });
  for (const w of args.weapons) fx.push({ kind: 'item', id: w.id, count: -1 });
  if (args.outfit_id) fx.push({ kind: 'item', id: args.outfit_id, count: -1 });
  fx.push({ kind: 'item', id: 'outfit_white_tie_and_tails', count: 1 });
  for (const c of args.rough_consumables) fx.push({ kind: 'item', id: c.id, count: -c.count });
  fx.push({ kind: 'item', id: 'barber_receipt_compliments_of_the_family', count: 1 });
  if (args.horse_in_whistle_range) fx.push({ kind: 'custom', type: 'horses.recall', data: {} });
  else {
    const stable = ctx.ports.world.nearestStable(pos);
    fx.push({ kind: 'custom', type: 'horses.board_at', data: { stable_id: stable?.id ?? null, paid_by: 'agency' } });
  }
  const [d0, d1] = L.time_game_days;
  const days = withRng(s, (rng) => rng.int(d0, d1));
  fx.push({ kind: 'custom', type: 'clock.time_skip', data: { game_days: days, reason: 'capture' } });
  // 10.7: each gang member who witnessed the snatch: flat +25 (Cover's `agency` witnessed-capture value).
  for (const m of args.gang_witnesses) fx.push({ kind: 'hunch', member: m, delta: ctx.data.capture.cover_costs.witnessed_snatch_flat, reason: 'agency_witnessed_capture' });
  if (s.capture_count === ctx.data.capture.escalation.frequent_traveller_feat_at) {
    fx.push({ kind: 'custom', type: 'progression.feat', data: { id: 'frequent_traveller' } });
    fx.push({ kind: 'item', id: 'ht_ticket_punch', count: 1 });
  }
  return fx;
}

/** He is caught (bagged, accepted an invitation, knocked flat during an encounter, handed over by a sheriff ...). */
export function beginCapture(s: AgencyState, ctx: AgencyContext, args: CaptureArgs): CaptureOutcome {
  const pos = ctx.ports.player.pos();
  const region = canonicalRegion(args.region ?? ctx.ports.world.regionAt(pos));
  if (s.encounter) endEncounter(s, ctx, 'bagged');
  s.snare = { ...s.snare, value: 0, restraint: null, drowsy_left_s: 0, bagged_left_s: null };
  s.capture_count += 1;
  s.sympathy += ctx.data.capture.escalation.sympathy_per_capture;
  const result = emptyAgencyResult();
  result.effects.push(...captureEffects(s, ctx, args, region, pos));
  const route = ctx.ports.world.railToTerminus(pos);
  const scenario = generateCourtesy(ctx.data, {
    world_seed: ctx.world_seed,
    capture_number: s.capture_count,
    agency_tier: s.tier,
    region,
    route: { ...route, in_delta: route.in_delta || region === GILDED_DELTA },
    sympathy: s.sympathy,
    last_complications: s.last_complications,
    last_modules: s.last_modules,
    voluntary: args.reason === 'voluntary',
    gang_witnessed: args.gang_witnesses.length > 0,
    spirits: args.spirits,
    cash_c: ctx.ports.money.cashC(),
    fresh_notes_c: ctx.ports.money.freshNotesC(),
    override: args.override as never,
  });
  s.capture = {
    capture_number: s.capture_count,
    region,
    reason: args.reason,
    scenario,
    weapons: args.weapons.map((w) => ({ ...w })),
    outfit_id: args.outfit_id,
    capture_pos: { ...pos },
    gang_witnesses: [...args.gang_witnesses],
    started_t: ctx.ports.clock.now(),
  };
  s.last_complications = [...scenario.complications];
  s.last_modules = scenario.cars.map((c) => c.module);
  emit(ctx, 'agency.captured', { region, capture_count: s.capture_count, witnesses: [...args.gang_witnesses], capture_number: s.capture_count, reason: args.reason });
  emit(ctx, 'agency.escape_scenario', { scenario });
  return { capture_number: s.capture_count, scenario, result };
}

export interface EscapeArgs {
  /** A route id from the scenario, or the floor. */
  route: RouteId | 'terminus_gauntlet';
  /** Region where he got off the train. */
  exit_region: string;
  /** He reached the Valet's Trunk. */
  trunk_recovered: boolean;
  /** Gang members present at a gang rescue (they see the private car). */
  rescuers?: string[];
}

/**
 * He is off the Courtesy. Escape heat (Trail +15 in the exit region, Dossier +8); the Terminus Gauntlet also costs
 * Dossier +10 and Camp Gossip +15 and leaves him in Grand Terminus; otherwise absence costs Gossip +5.
 * Weapons and outfit: back from the Trunk, or a C.O.D. parcel at the post office nearest the capture point
 * (10% of value, after 1 game day; the outfit free). 40%: a society-page story reaches camp 2 game days later.
 */
export function resolveEscape(s: AgencyState, ctx: AgencyContext, args: EscapeArgs): AgencyResult {
  const res = emptyAgencyResult();
  const c = s.capture;
  if (!c) return res;
  const cc = ctx.data.capture;
  const exit = canonicalRegion(args.exit_region);
  const now = ctx.ports.clock.now();
  const route = args.route !== 'terminus_gauntlet' ? c.scenario.routes.find((r) => r.id === args.route) : null;
  heat(s, ctx, 'escape_capture', { region: exit });
  if (args.route === 'terminus_gauntlet') {
    addDossier(s, ctx, cc.terminus_gauntlet.dossier);
    res.effects.push({ kind: 'custom', type: 'cover.camp_gossip', data: { delta: cc.terminus_gauntlet.gossip, reason: 'missing_two_days_terminus' } });
    res.effects.push({ kind: 'custom', type: 'player.teleport', data: { settlement: 'grand_terminus' } });
  } else {
    res.effects.push({ kind: 'custom', type: 'cover.camp_gossip', data: { delta: cc.cover_costs.absence_gossip, reason: 'absence' } });
  }
  if (route?.id === 'bribe_porter' && route.cost?.cash_c) res.effects.push({ kind: 'money', cents: -route.cost.cash_c, reason: 'bribe_porter' });
  if (route?.id === 'gang_rescue') {
    const h = route.cost?.cover?.hunch_present ?? 20;
    for (const m of args.rescuers ?? []) res.effects.push({ kind: 'hunch', member: m, delta: h, reason: 'gang_rescue_saw_private_car' });
  }
  if (args.trunk_recovered) {
    for (const w of c.weapons) res.effects.push({ kind: 'item', id: w.id, count: 1 });
    if (c.outfit_id) res.effects.push({ kind: 'item', id: c.outfit_id, count: 1 });
  } else if (c.weapons.length || c.outfit_id) {
    const po = ctx.ports.world.nearestPostOffice(c.capture_pos);
    const fee = Math.round(c.weapons.reduce((a, w) => a + w.value_c, 0) * cc.losses.cod_fee_frac);
    s.parcels.push({
      id: nextId(s, 'parcel'),
      post_office_id: po?.id ?? 'nearest_post_office',
      region: c.region,
      weapons: c.weapons.map((w) => ({ ...w })),
      outfit_id: c.outfit_id,
      fee_c: fee,
      available_t: now + cc.losses.cod_delay_game_days * DAY,
      collected: false,
    });
  }
  if (withRng(s, (rng) => rng.chance(cc.cover_costs.society_story_chance))) {
    s.society_stories.push({ due_t: now + cc.cover_costs.society_story_delay_game_days * DAY, gossip: cc.cover_costs.society_story_gossip, reason: 'mystery_gentleman_abducted_from_train' });
  }
  s.capture = null;
  s.director.last_end_real_s = ctx.ports.clock.realS();
  emit(ctx, 'agency.escaped', { region: exit, capture_count: s.capture_count, witnesses: [...c.gang_witnesses], capture_number: c.capture_number, route: args.route, trunk_recovered: args.trunk_recovered });
  return res;
}

export type CollectResult = { ok: true; result: AgencyResult } | { ok: false; reason: 'not_found' | 'not_yet' | 'cannot_afford' | 'collected' };

/** Collect a C.O.D. parcel at its post office: pay 10% of the weapons' value; the outfit comes free. */
export function collectParcel(s: AgencyState, ctx: AgencyContext, parcelId: string): CollectResult {
  const p = s.parcels.find((x) => x.id === parcelId);
  if (!p) return { ok: false, reason: 'not_found' };
  if (p.collected) return { ok: false, reason: 'collected' };
  if (ctx.ports.clock.now() < p.available_t) return { ok: false, reason: 'not_yet' };
  if (ctx.ports.money.cashC() < p.fee_c) return { ok: false, reason: 'cannot_afford' };
  p.collected = true;
  const result = emptyAgencyResult();
  if (p.fee_c > 0) result.effects.push({ kind: 'money', cents: -p.fee_c, reason: 'cod_weapons' });
  for (const w of p.weapons) result.effects.push({ kind: 'item', id: w.id, count: 1 });
  if (p.outfit_id) result.effects.push({ kind: 'item', id: p.outfit_id, count: 1 });
  return { ok: true, result };
}

/**
 * Helper for Cover: returning to camp in formal wear costs +12 Hunch per member who sees him (x0.5 with the
 * `travelling_actor` Legend: "costume fitting").
 */
export function formalWearCampArrival(ctx: AgencyContext, witnesses: string[], travellingActorLegend: boolean): Effect[] {
  const per = ctx.data.capture.cover_costs.formal_wear_per_witness * (travellingActorLegend ? 0.5 : 1);
  return witnesses.map((m) => ({ kind: 'hunch' as const, member: m, delta: per, reason: 'formal_wear' }));
}

/** Society pages that have come due (call from the tick). */
export function societyStep(s: AgencyState, ctx: AgencyContext): Effect[] {
  const now = ctx.ports.clock.now();
  const due = s.society_stories.filter((x) => x.due_t <= now);
  s.society_stories = s.society_stories.filter((x) => x.due_t > now);
  return due.map((d) => ({ kind: 'custom' as const, type: 'cover.society_story', data: { gossip: d.gossip, can_buy_up: true, reason: d.reason } }));
}

/** Parcels waiting at post offices, for the journal and map. */
export function parcelsWaiting(s: AgencyState, ctx: AgencyContext): { id: string; post_office_id: string; fee_c: number; ready: boolean }[] {
  const now = ctx.ports.clock.now();
  return s.parcels.filter((p) => !p.collected).map((p) => ({ id: p.id, post_office_id: p.post_office_id, fee_c: p.fee_c, ready: now >= p.available_t }));
}
