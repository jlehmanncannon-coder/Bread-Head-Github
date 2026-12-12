/**
 * Bounty hunters (8.6): a scheduled ambush with tells, not a spawn loop.
 */
import { distance } from '../core';
import { bandMult, canonicalRegion, type HunterTierDef, type LawData } from './data';
import type { SpawnRequest } from './ports';
import { arrest, type ArrestOutcome, type GangSnapshot } from './jail';
import { emit, emptyResult, nextId, region, withRng, type LawContext, type LawResult, type LawState } from './state';

export const HUNTER_TELLS = ['scope_glint', 'jingling_spurs', 'campfire', 'whinny'] as const;
/** Once every rule passes, the group sets up after this many real seconds (a schedule, not an instant spawn). */
export const HUNTER_SETUP_DELAY_S: [number, number] = [45, 180];
/** Share of hunter groups hired by the agency at Dossier Tier >= 3 (not in data; see README). */
export const AGENCY_HIRED_CHANCE = 0.25;

/** Hunter tier for a bounty and Decency band (5.5: band 1 +1 tier; band 2 +1 tier above $400). */
export function hunterTier(data: LawData, bountyC: number, band: number): HunterTierDef | null {
  const tiers = data.bounty_hunters.tiers;
  let idx = -1;
  for (let i = 0; i < tiers.length; i++) if (bountyC >= tiers[i]!.bounty_min_c) idx = i;
  if (idx < 0) return null;
  const bm = bandMult(data, band);
  if (bm.hunter_tier_shift) idx += bm.hunter_tier_shift;
  else if (bm.hunter_tier_shift_above_c !== undefined && bountyC > bm.hunter_tier_shift_above_c) idx += 1;
  return tiers[Math.min(idx, tiers.length - 1)]!;
}

/** Are all of 8.6's rules met right now (except the set-up position)? */
export function huntersEligible(s: LawState, ctx: LawContext): { ok: boolean; region: string; bounty_c: number } {
  const { ports, data } = ctx;
  const bh = data.bounty_hunters;
  const rid = canonicalRegion(ports.world.regionAt(ports.player.pos()));
  const bounty = s.regions[rid]?.bounty_c ?? 0;
  const fail = { ok: false, region: rid, bounty_c: bounty };
  if (bounty < bh.bounty_min_c) return fail;
  const act = ports.player.activity() as unknown as Record<string, boolean>;
  for (const st of bh.excluded_states) if (act[st]) return fail;
  if ((s.regions[rid]?.tier ?? 0) > 0) return fail; // never during an active law chase ("active fight")
  const h = s.hunters;
  if (h.active || h.cart) return fail;
  const nowReal = ports.clock.realS();
  if (h.last_end_real_s !== null) {
    const gap = (h.last_won ? bh.gap_after_win_real_min : bh.gap_real_min) * 60;
    if (nowReal - h.last_end_real_s < gap) return fail;
  }
  const lastHour = h.starts_real_s.filter((t) => nowReal - t < 3600);
  if (lastHour.length >= bh.max_per_real_hour) return fail;
  return { ok: true, region: rid, bounty_c: bounty };
}

/** Scheduler step (Slow tick is enough). */
export function huntersStep(s: LawState, ctx: LawContext): void {
  const h = s.hunters;
  const nowReal = ctx.ports.clock.realS();
  const e = huntersEligible(s, ctx);
  if (!e.ok) {
    h.scheduled_real_s = null;
    return;
  }
  if (h.scheduled_real_s === null) {
    h.scheduled_real_s = nowReal + withRng(s, (rng) => rng.range(HUNTER_SETUP_DELAY_S[0], HUNTER_SETUP_DELAY_S[1]));
    return;
  }
  if (nowReal < h.scheduled_real_s) return;
  if (h.skip_next > 0) {
    // The group he let go sits this one out.
    h.skip_next -= 1;
    h.scheduled_real_s = null;
    h.last_end_real_s = nowReal;
    h.last_won = false;
    return;
  }
  dispatchHunters(s, ctx, e.region, e.bounty_c);
}

function dispatchHunters(s: LawState, ctx: LawContext, rid: string, bountyC: number): void {
  const { ports, data } = ctx;
  const h = s.hunters;
  const band = ports.player.decencyBand();
  const tier = hunterTier(data, bountyC, band);
  if (!tier) return;
  const player = ports.player.pos();
  const min = data.bounty_hunters.setup_ahead_m;
  const spot = ports.world.routeAhead(min).find((p) => distance(p, player) >= min && !ports.perception.inPlayerView(p));
  if (!spot) return; // try again next step
  const plan = withRng(s, (rng) => ({
    count: rng.int(tier.group[0], tier.group[1]),
    tell: rng.pick(HUNTER_TELLS),
    agencyHired: (ctx.agency_tier ?? 0) >= 3 && rng.next() < AGENCY_HIRED_CHANCE,
  }));
  const shoot = band <= 2; // Decency <= -36: shoot on sight
  const hints: string[] = [];
  const bm = bandMult(data, band);
  if (bm.hunter_surrender_offer_s) hints.push(`come_quietly_sir_${bm.hunter_surrender_offer_s}s`);
  if (tier.flee_at_losses) hints.push(`flee_at_${Math.round(tier.flee_at_losses * 100)}pct_losses`, 'shout_warning_first');
  if (tier.lasso) hints.push('flank_in_pairs', 'lasso_and_hogtie');
  if (tier.dogs) hints.push('dogs', 'named_boss_intro_line');
  if (plan.agencyHired) hints.push('wanted_alive_unharmed_well_rested', 'deliver_to_grand_terminus');
  // AI archetypes: bounty_hunter_leader / _tracker / _heavy (HP is the AI's, DECISIONS 46; ours is a hint).
  const heavy = Math.floor((plan.count - 1) / 2);
  const members = [
    { role: `hunter_${tier.id}_leader`, archetype: 'bounty_hunter_leader', squad_role: 'leader', count: 1, mounted: true, hp: tier.leader_hp ?? tier.hp },
    { role: `hunter_${tier.id}`, archetype: 'bounty_hunter_tracker', squad_role: 'flanker', count: plan.count - 1 - heavy, mounted: true, hp: tier.hp },
    { role: `hunter_${tier.id}`, archetype: 'bounty_hunter_heavy', squad_role: 'suppressor', count: heavy, mounted: true, hp: tier.hp },
  ];
  const req: SpawnRequest = {
    id: nextId(s, 'hunters'),
    faction: 'bounty_hunter',
    region: rid,
    origin: { id: 'route_ahead', kind: 'road', pos: { ...spot } },
    members: members.filter((m) => m.count > 0),
    lethal: shoot,
    orders: { kind: shoot ? 'shoot_on_sight' : 'ambush_alive', target: { ...spot }, nonlethal: !shoot, hints },
    tell: plan.tell,
    meta: { tier: tier.id, tell_s: data.bounty_hunters.tell_s, agency_hired: plan.agencyHired, bounty_c: bountyC },
  };
  ports.spawn.request(req);
  const nowReal = ports.clock.realS();
  h.active = { id: req.id, region: rid, tier: tier.id, started_real_s: nowReal, agency_hired: plan.agencyHired };
  h.starts_real_s = [...h.starts_real_s.filter((t) => nowReal - t < 3600), nowReal];
  h.scheduled_real_s = null;
  emit(ctx, 'law.hunters_dispatched', { region: rid, tier: tier.id, request: req, agency_hired: plan.agencyHired });
}

export type HunterOutcome = 'deliver' | 'let_go' | 'killed' | 'player_escaped' | 'player_captured';

/**
 * How the hunter encounter ended. Delivering them pays $10-$40 and is `deliver_hunter` (Decency +3 via the deed);
 * letting them go is `let_hunter_go` and that group skips his next encounter. If they win, he rides a cart to the
 * nearest jail (struggle every 20 s, gang rescue window) unless they are agency-hired (then it is an agency capture).
 */
export function hunterOutcome(s: LawState, ctx: LawContext, groupId: string, outcome: HunterOutcome): LawResult {
  const res = emptyResult();
  const h = s.hunters;
  const g = h.active;
  if (!g || g.id !== groupId) return res;
  const nowReal = ctx.ports.clock.realS();
  const pos = ctx.ports.player.pos();
  const od = ctx.data.bounty_hunters.on_defeat;
  h.active = null;
  h.last_end_real_s = nowReal;
  h.last_won = outcome === 'deliver' || outcome === 'let_go' || outcome === 'killed';
  if (outcome === 'deliver') {
    const pay = withRng(s, (rng) => rng.int(od.deliver.bounty_c[0] / 100, od.deliver.bounty_c[1] / 100) * 100);
    res.effects.push({ kind: 'money', cents: pay, reason: 'delivered_hunters' });
    res.deeds.push({ deed_type: 'deliver_hunter', target: groupId, pos, tags: ['lawful'] });
  } else if (outcome === 'let_go') {
    h.skip_next += 1;
    res.deeds.push({ deed_type: 'let_hunter_go', target: groupId, pos, tags: [] });
  } else if (outcome === 'player_captured') {
    if (g.agency_hired) res.effects.push({ kind: 'custom', type: 'agency_capture', data: { reason: 'hunters_agency_hired', region: g.region } });
    else h.cart = { group_id: g.id, region: g.region, next_struggle_real_s: nowReal + ctx.data.bounty_hunters.capture.struggle_every_s };
  }
  emit(ctx, 'law.hunters_resolved', { group_id: groupId, outcome });
  return res;
}

/** While hogtied on the cart: true when a struggle prompt is due (every 20 s). */
export function cartStruggleDue(s: LawState, ctx: LawContext): boolean {
  const c = s.hunters.cart;
  if (!c) return false;
  const nowReal = ctx.ports.clock.realS();
  if (nowReal < c.next_struggle_real_s) return false;
  c.next_struggle_real_s = nowReal + ctx.data.bounty_hunters.capture.struggle_every_s;
  return true;
}

/** The cart ride ends: freed (struggle, gang rescue, his horse broke the cart) or delivered to the jail. */
export function cartResolved(s: LawState, ctx: LawContext, how: 'struggled_free' | 'gang_rescue' | 'horse_broke_cart' | 'arrived', settlement: string | null, gang?: GangSnapshot): ArrestOutcome | null {
  const c = s.hunters.cart;
  if (!c) return null;
  s.hunters.cart = null;
  if (how !== 'arrived') return null;
  region(s, c.region);
  return arrest(s, ctx, c.region, settlement, gang);
}
