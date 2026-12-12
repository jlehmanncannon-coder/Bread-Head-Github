/**
 * Response Tiers (8.3): who comes, from where, with what orders; search, escape and surrender.
 * Rules decide WHO and WHERE; the AI and client create and drive the characters.
 */
import { distance, type Vec3 } from '../core';
import { bandMult, canonicalRegion, crimeFor, type LawData } from './data';
import { outfitMatch } from './bounty';
import type { Orders, SpawnMember, SpawnOrigin, SpawnRequest } from './ports';
import {
  changeBounty,
  emit,
  emptyResult,
  lawMult,
  nextId,
  region,
  setTier,
  withRng,
  type Chase,
  type LawContext,
  type LawResult,
  type LawState,
  type RegionLawState,
} from './state';

/** Who the law is in each region (8.5 "Law force"), by tier role. Flavour ids for the AI's loadouts and barks. */
export const REGION_FORCES: Record<string, { deputy: string; lawman: string; posse: string; marshal: string; hints: string[] }> = {
  hollerhorn_mountains: { deputy: 'company_constable', lawman: 'company_constable', posse: 'company_riders', marshal: 'circuit_marshal', hints: ['snow_shows_tracks'] },
  the_whisperpines: { deputy: 'camp_foreman', lawman: 'logging_foreman', posse: 'splinter_sheriff_posse', marshal: 'splinter_sheriff', hints: ['dense_trees'] },
  big_lonesome: { deputy: 'deputy', lawman: 'roving_marshal', posse: 'adequate_posse', marshal: 'roving_marshal', hints: ['rifle_marksmen'] },
  buttermilk_valley: { deputy: 'county_deputy', lawman: 'county_deputy', posse: 'estate_gamekeepers', marshal: 'county_sheriff', hints: ['gentry_report_fast'] },
  hickory_hollows: { deputy: 'cousin_deputy', lawman: 'cousin_deputy', posse: 'hollow_posse', marshal: 'sheriff_somebodys_cousin', hints: [] },
  the_gilded_delta: { deputy: 'city_police', lawman: 'city_police', posse: 'mounted_police', marshal: 'police_inspector', hints: ['whistles', 'call_boxes'] },
  mudcat_bayou: { deputy: 'boat_constable', lawman: 'boat_constable', posse: 'bayou_volunteers', marshal: 'boat_constable', hints: ['boat', 'dogs_lose_scent_in_water'] },
  the_scorch: { deputy: 'desert_ranger', lawman: 'desert_ranger', posse: 'ranger_company', marshal: 'ranger_captain', hints: ['rifle_teams_hold_mesas'] },
  ht_trains: { deputy: 'railroad_guard', lawman: 'railroad_guard', posse: 'railroad_guards', marshal: 'railroad_detective', hints: ['wire_next_station'] },
};

const FALLBACK_FORCE = { deputy: 'deputy', lawman: 'town_lawman', posse: 'posse_rider', marshal: 'regional_marshal', hints: [] as string[] };

/** Origin kinds each tier may ride in from. */
export const TIER_ORIGINS: Record<number, string[]> = {
  1: ['law_station', 'patrol_route'],
  2: ['law_station', 'patrol_route', 'rail_station'],
  3: ['county_seat', 'law_station', 'patrol_route', 'rail_station'],
  4: ['county_seat', 'law_station', 'rail_station', 'patrol_route', 'bridge'],
};

/**
 * Pick a spawn origin: allowed kind, >= min distance from the player, not in the camera frustum and no LOS.
 * Prefers the origin closest to `toward` (they ride to the last known position). Null if none qualifies.
 */
export function pickOrigin(
  origins: SpawnOrigin[],
  player: Vec3,
  toward: Vec3,
  minDistanceM: number,
  inView: (p: Vec3) => boolean,
  kinds?: string[],
): SpawnOrigin | null {
  let best: SpawnOrigin | null = null;
  let bestD = Infinity;
  for (const o of origins) {
    if (kinds && !kinds.includes(o.kind)) continue;
    if (distance(o.pos, player) < minDistanceM) continue;
    if (inView(o.pos)) continue;
    const d = distance(o.pos, toward);
    if (d < bestD) {
      bestD = d;
      best = o;
    }
  }
  return best;
}

/** A tier's response before alive caps, in the AI's vocabulary (data/ai/squads.json templates and archetypes). */
export interface TierComposition {
  members: SpawnMember[];
  squad_template?: string;
  lethal: boolean;
  orders: Omit<Orders, 'target'>;
  roadblocks: number;
}

/** Split `n` members into a leader plus the rest. */
function leaderAnd(n: number, leader: Omit<SpawnMember, 'count'>, rest: Omit<SpawnMember, 'count'>): SpawnMember[] {
  const out: SpawnMember[] = [{ ...leader, count: 1 }];
  if (n > 1) out.push({ ...rest, count: n - 1 });
  return out;
}

export function tierComposition(data: LawData, rid: string, tier: number, rngInt: (a: number, b: number) => number, lawDifficulty = 1): TierComposition {
  const reg = canonicalRegion(rid);
  const f = REGION_FORCES[reg] ?? FALLBACK_FORCE;
  const q = data.regions[reg]?.quirks;
  const scale = (n: number) => Math.max(1, Math.round(n * lawDifficulty));
  const t = data.tiers[tier];
  const hints = [...f.hints];
  if (q?.marksmen_m) hints.push(`engage_from_${q.marksmen_m}m`);
  if (q?.rifle_teams_on_mesas) hints.push('hold_mesas');
  if (q?.snow_tracks_game_days) hints.push(`tracks_last_${q.snow_tracks_game_days}_game_days`);
  const engage = q?.marksmen_m ?? undefined;
  if (reg === 'ht_trains') {
    // Railroad guards shoot to kill (DECISIONS 48).
    return {
      members: leaderAnd(scale(rngInt(3, 4)), { role: f.lawman, archetype: 'guard_train', squad_role: 'leader', mounted: false }, { role: f.lawman, archetype: 'guard_train', squad_role: 'anchor', mounted: false }),
      squad_template: 'train_guard_detail',
      lethal: true,
      orders: { kind: 'arrest', search_radius_m: t?.search_radius_m, hints: ['defend_train', 'wire_next_station', ...hints] },
      roadblocks: 0,
    };
  }
  switch (tier) {
    case 1:
      return {
        members: [{ role: f.deputy, archetype: 'law_town_deputy', squad_role: 'leader', count: 1, mounted: false }],
        lethal: false,
        orders: { kind: 'talk', search_radius_m: t?.search_radius_m, hints: ['warn_and_arrest', 'offer_fine_or_warning', ...hints] },
        roadblocks: 0,
      };
    case 2:
      return {
        members: leaderAnd(scale(rngInt(3, 4)), { role: f.marshal, archetype: 'law_sheriff', squad_role: 'leader', mounted: false }, { role: f.lawman, archetype: 'law_town_deputy', squad_role: 'suppressor', mounted: false }),
        squad_template: 'law_hue_and_cry',
        lethal: true,
        orders: { kind: 'arrest', search_radius_m: t?.search_radius_m, engage_range_m: engage, hints: ['warn_first', 'armed_citizens_courage_0.7_may_join', ...hints] },
        roadblocks: 0,
      };
    case 3:
      return {
        members: leaderAnd(scale(rngInt(6, 8)), { role: f.marshal, archetype: 'law_sheriff', squad_role: 'leader', mounted: true }, { role: f.posse, archetype: 'law_posse_rider', squad_role: 'rider', mounted: true }),
        squad_template: 'law_posse',
        lethal: true,
        orders: { kind: 'track', search_radius_m: t?.search_radius_m, engage_range_m: engage, hints: ['track_hoofprints', ...hints] },
        roadblocks: 0,
      };
    case 4:
      return {
        members: [
          ...leaderAnd(scale(rngInt(6, 8)), { role: f.marshal, archetype: 'law_territorial_marshal', squad_role: 'leader', mounted: true }, { role: f.posse, archetype: 'law_posse_rider', squad_role: 'rider', mounted: true }),
          { role: 'tracking_dog', archetype: 'tracking_dog', squad_role: 'tracker', count: 2, mounted: false },
        ],
        squad_template: 'law_manhunt',
        lethal: true,
        orders: { kind: 'track', search_radius_m: t?.search_radius_m, engage_range_m: engage, hints: ['tracking_dogs', ...hints] },
        roadblocks: 2,
      };
    default:
      return { members: [], lethal: false, orders: { kind: 'search' }, roadblocks: 0 };
  }
}

function aliveCount(c: Chase): number {
  let n = 0;
  for (const g of c.groups) n += g.alive;
  return n;
}

function newChase(pos: Vec3): Chase {
  return { lkp: { ...pos }, unseen_s: 0, out_of_region_s: 0, groups: [], pending: [], desc_rolls: {} };
}

/** Schedule a dispatch after the region's response time. */
export function scheduleDispatch(s: LawState, ctx: LawContext, r: RegionLawState, nowReal: number): void {
  if (!r.chase) return;
  const def = ctx.data.regions[r.region];
  const onTrain = ctx.ports.player.onHtTrain();
  const [lo, hi] = onTrain ? [0, 0] : def?.response_s ?? [45, 45];
  const delay = withRng(s, (rng) => (hi > lo ? rng.range(lo, hi) : lo));
  r.chase.pending.push({ due_real_s: nowReal + delay, tier: r.tier, attempts: 0 });
}

/**
 * Raise the Tier because a report arrived in a settlement: max(current, tier added); a crime reported during an
 * active chase that is at or above the current Tier escalates it by one. The Tier starts in that town and the
 * telegraph spreads it to the region after 60 s.
 */
export function raiseTierOnReport(s: LawState, ctx: LawContext, rid: string, tierAdded: number, settlement: string | null, at: Vec3): void {
  if (tierAdded <= 0) return;
  const r = region(s, rid);
  const prev = r.tier;
  let next = Math.max(prev, tierAdded);
  if (prev > 0 && tierAdded >= prev) next = Math.max(next, prev + 1);
  const nowReal = ctx.ports.clock.realS();
  if (prev === 0) {
    r.tier_scope = settlement ? 'town' : 'region';
    r.tier_settlement = settlement;
    r.telegraph_due_real_s = settlement ? nowReal + ctx.data.reporting.telegraph_region_delay_s : null;
    r.wanted_look = null;
  }
  setTier(s, ctx, r.region, next, prev === 0 ? 'report' : 'escalated', settlement);
  if (r.tier > 0) {
    if (!r.chase) r.chase = newChase(at);
    else r.chase.lkp = { ...at };
    r.chase.unseen_s = 0;
    if (r.tier !== prev) scheduleDispatch(s, ctx, r, nowReal);
  }
}

/** Try to dispatch pending groups for a region. Never in view, never closer than the minimum distance. */
export function dispatchStep(s: LawState, ctx: LawContext, r: RegionLawState): void {
  const c = r.chase;
  if (!c || r.tier <= 0) return;
  const nowReal = ctx.ports.clock.realS();
  const { data, ports } = ctx;
  const cap = data.tiers[r.tier]?.alive_cap ?? 0;
  const keep: typeof c.pending = [];
  for (const p of c.pending) {
    if (p.due_real_s > nowReal) {
      keep.push(p);
      continue;
    }
    const room = cap - aliveCount(c);
    if (room <= 0) continue;
    const comp = withRng(s, (rng) => tierComposition(data, r.region, r.tier, (a, b) => rng.int(a, b), lawMult(ctx)));
    const player = ports.player.pos();
    const origins = ports.world.spawnOrigins(r.region).filter((o) => !r.tier_settlement || r.tier_scope === 'region' || !o.settlement || o.settlement === r.tier_settlement || r.tier >= 3);
    const origin = pickOrigin(origins, player, c.lkp, data.spawn.min_distance_m, (q) => ports.perception.inPlayerView(q), TIER_ORIGINS[r.tier]);
    if (!origin) {
      // Nowhere safe yet: try again in 2 s (they are on their way, just not anywhere you can see).
      keep.push({ ...p, due_real_s: nowReal + 2, attempts: p.attempts + 1 });
      continue;
    }
    let budget = room;
    const members: SpawnMember[] = [];
    for (const m of comp.members) {
      const n = Math.min(m.count, budget);
      if (n <= 0) continue;
      members.push({ ...m, count: n });
      budget -= n;
    }
    if (!members.length) continue;
    const req: SpawnRequest = {
      id: nextId(s, 'law_grp'),
      faction: 'law',
      region: r.region,
      origin: { id: origin.id, kind: origin.kind, pos: { ...origin.pos } },
      members,
      squad_template: comp.squad_template,
      lethal: comp.lethal,
      orders: { ...comp.orders, target: { ...c.lkp }, lantern: true },
      tell: members.some((m) => m.mounted) ? 'dust_cloud_or_lanterns' : 'lanterns',
      meta: { tier: r.tier, scope: r.tier_scope, settlement: r.tier_settlement },
    };
    ports.spawn.request(req);
    const count = members.reduce((a, m) => a + m.count, 0);
    c.groups.push({ request_id: req.id, role: members[0]!.role, alive: count, dispatched_real_s: nowReal });
    emit(ctx, 'law.responders_dispatched', { region: r.region, tier: r.tier, request: req });
    // Manhunt roadblocks on bridges and rail stations.
    for (let i = 0; i < comp.roadblocks && budget > 0; i++) {
      const rb = pickOrigin(
        ports.world.spawnOrigins(r.region).filter((o) => !c.groups.some((g) => g.request_id.endsWith(o.id))),
        player,
        c.lkp,
        data.spawn.min_distance_m,
        (q) => ports.perception.inPlayerView(q),
        ['bridge', 'rail_station'],
      );
      if (!rb) break;
      const n = Math.min(2, budget);
      budget -= n;
      const rreq: SpawnRequest = {
        id: `${nextId(s, 'law_rb')}_${rb.id}`,
        faction: 'law',
        region: r.region,
        origin: { id: rb.id, kind: rb.kind, pos: { ...rb.pos } },
        members: [{ role: (REGION_FORCES[r.region] ?? FALLBACK_FORCE).marshal, archetype: 'law_territorial_marshal', squad_role: 'anchor', count: n, mounted: false }],
        lethal: true,
        orders: { kind: 'roadblock', target: { ...rb.pos } },
        meta: { tier: r.tier },
      };
      ports.spawn.request(rreq);
      c.groups.push({ request_id: rreq.id, role: 'roadblock', alive: n, dispatched_real_s: nowReal });
      emit(ctx, 'law.responders_dispatched', { region: r.region, tier: r.tier, request: rreq });
    }
  }
  c.pending = keep;
}

/** The AI reports what happened to a responder group (killed, escaped/lost, withdrawn). */
export function reportResponderOutcome(s: LawState, ctx: LawContext, requestId: string, outcome: { killed?: number; withdrawn?: number }): void {
  for (const r of Object.values(s.regions)) {
    const g = r.chase?.groups.find((x) => x.request_id === requestId);
    if (!g || !r.chase) continue;
    g.alive = Math.max(0, g.alive - (outcome.killed ?? 0) - (outcome.withdrawn ?? 0));
    if (g.alive === 0) r.chase.groups = r.chase.groups.filter((x) => x !== g);
    // Losses are replaced after the region's response time while the chase lasts.
    if ((outcome.killed ?? 0) > 0 && r.tier > 0) scheduleDispatch(s, ctx, r, ctx.ports.clock.realS());
    return;
  }
}

/** Probability a lawman recognises the wanted man after an outfit change (8.4), per 5 s roll. */
export function descriptionRollP(data: LawData, outfitMatchFrac: number, horseMatch: number, distinctiveness: number): number {
  return data.description.outfit_match_weight * outfitMatchFrac + data.description.horse_match_weight * horseMatch * distinctiveness;
}

/** Does this sighting count as "seen" for the escape timer? */
function sightingIdentifies(s: LawState, ctx: LawContext, r: RegionLawState, lawman: string, nowReal: number): boolean {
  const p = ctx.ports.player;
  if (p.formalWear()) return false; // nobody pictures the outlaw in tails
  const look = r.wanted_look;
  const outfit = p.outfit();
  const horse = p.horse();
  if (!look) {
    // First sighting in this chase fixes the wanted look.
    r.wanted_look = { outfit: outfit.slice(0, 3), horse_coat_id: horse?.coat_id ?? null, horse_distinctiveness: horse?.distinctiveness ?? 0 };
    return true;
  }
  const om = outfitMatch(outfit, look.outfit);
  const hm = horse && look.horse_coat_id === horse.coat_id ? 1 : 0;
  if (om >= 1 - 1e-9) return true;
  const c = r.chase!;
  const last = c.desc_rolls[lawman];
  if (last !== undefined && nowReal - last < ctx.data.description.roll_every_s) return false;
  c.desc_rolls[lawman] = nowReal;
  const P = descriptionRollP(ctx.data, om, hm, horse?.distinctiveness ?? 0);
  return withRng(s, (rng) => rng.next() < P);
}

/**
 * Chase step: sightings reset the escape timer; otherwise it runs (x2 in a swamp with the Bayou quirk).
 * Escape: unseen for the tier's search time, or (Manhunt) out of the region for 240 s. Escape drops Tier to 0.
 */
export function chaseStep(s: LawState, ctx: LawContext, r: RegionLawState, dt: number): void {
  const c = r.chase;
  if (!c || r.tier <= 0) return;
  const { ports, data } = ctx;
  const nowReal = ports.clock.realS();
  const pos = ports.player.pos();
  const inRegion = canonicalRegion(ports.world.regionAt(pos)) === r.region;
  let seen = false;
  for (const id of ports.perception.lawSightings()) {
    if (sightingIdentifies(s, ctx, r, id, nowReal)) {
      seen = true;
      break;
    }
  }
  if (seen) {
    if (c.unseen_s > 0.5) emit(ctx, 'law.player_spotted', { region: r.region, pos: { ...pos } });
    c.unseen_s = 0;
    c.lkp = { ...pos };
  } else {
    const q = data.regions[r.region]?.quirks;
    const swampMult = q && q.swamp_tier_decay_mult !== 1 && ports.world.isSwamp(pos) ? q.swamp_tier_decay_mult : 1;
    c.unseen_s += dt * swampMult;
  }
  c.out_of_region_s = inRegion ? 0 : c.out_of_region_s + dt;
  const t = data.tiers[r.tier]!;
  if (c.unseen_s >= t.escape_s || (t.leave_region_hide_s !== undefined && c.out_of_region_s >= t.leave_region_hide_s)) {
    setTier(s, ctx, r.region, 0, 'escaped');
  }
}

/** Telegraph: 60 s after a town report the Tier covers the whole region. */
export function telegraphStep(_s: LawState, ctx: LawContext, r: RegionLawState): void {
  if (r.telegraph_due_real_s !== null && ctx.ports.clock.realS() >= r.telegraph_due_real_s) {
    r.telegraph_due_real_s = null;
    if (r.tier > 0) {
      r.tier_scope = 'region';
      emit(ctx, 'law.tier_changed', { region: r.region, tier: r.tier, bounty_c: r.bounty_c, previous: r.tier, reason: 'telegraph', scope: 'region', settlement: r.tier_settlement });
    }
  }
}

// ---------------------------------------------------------------- surrender (8.3)

/**
 * Hold-to-surrender: at Tier 1-3 hold the holster button 1 s (x1.5 with Relaxed timers).
 * Returns true on the step the surrender completes.
 */
export function surrenderInput(s: LawState, ctx: LawContext, held: boolean, dt: number, relaxedTimers = false): boolean {
  const rid = canonicalRegion(ctx.ports.world.regionAt(ctx.ports.player.pos()));
  const r = region(s, rid);
  const need = ctx.data.surrender.hold_holster_s * (relaxedTimers ? 1.5 : 1);
  if (!held || !ctx.data.surrender.tiers.includes(r.tier) || s.surrender.offered) {
    if (!s.surrender.offered) s.surrender.hold_s = 0;
    return false;
  }
  s.surrender.hold_s += dt;
  emit(ctx, 'law.surrender_progress', { held_s: s.surrender.hold_s, need_s: need });
  if (s.surrender.hold_s + 1e-9 < need) return false;
  const fine = surrenderFineC(s, ctx, rid);
  const canFine = fine <= ctx.data.surrender.fine_max_c && ctx.ports.money.cashC() >= fine;
  s.surrender = { hold_s: s.surrender.hold_s, region: rid, offered: true, fine_c: fine };
  emit(ctx, 'law.surrendered', { region: rid, tier: r.tier, ceasefire_s: ctx.data.surrender.ceasefire_s, options: canFine ? ['fine', 'jail'] : ['jail'], fine_c: fine });
  return true;
}

/** The fine offered on surrender or by a Tier-1 deputy: the region's bounty plus any flat fines (brawl $2). */
export function surrenderFineC(s: LawState, ctx: LawContext, rid: string): number {
  const r = region(s, rid);
  let fines = 0;
  const now = ctx.ports.clock.now();
  for (const i of s.incidents) {
    if (i.region !== r.region || i.status !== 'reported' || now - i.created_t > 86400) continue;
    fines += crimeFor(ctx.data, i.crime)?.fine_c ?? 0;
  }
  return r.bounty_c + fines;
}

/** Pay the fine after surrendering or when a Tier-1 deputy offers it: clears that region's bounty and Tier. */
export function payFine(s: LawState, ctx: LawContext, rid: string): LawResult | null {
  const r = region(s, rid);
  const fine = surrenderFineC(s, ctx, rid);
  if (fine > ctx.data.surrender.fine_max_c || ctx.ports.money.cashC() < fine) return null;
  const res = emptyResult();
  if (fine > 0) res.effects.push({ kind: 'money', cents: -fine, reason: 'fine' });
  if (r.bounty_c > 0) changeBounty(s, ctx, r.region, -r.bounty_c, 'fine');
  for (const c of r.crimes) if (c.identified || c.linked) c.cleared = true;
  for (const i of s.incidents) if (i.region === r.region && i.status === 'reported') i.status = 'forgiven';
  setTier(s, ctx, r.region, 0, 'surrendered');
  s.surrender = { hold_s: 0, region: null, offered: false, fine_c: 0 };
  return res;
}

/**
 * Tier 1 "Looking Into It": the deputy talks. Decency >= +36 (band 6+) earns a warning instead for crimes <= $10
 * (the first time in this chase). Otherwise a fine. Returns what he offers.
 */
export function deputyOffer(s: LawState, ctx: LawContext, rid: string): { offer: 'warning' | 'fine'; fine_c: number } {
  const r = region(s, rid);
  const band = ctx.ports.player.decencyBand();
  const fine = surrenderFineC(s, ctx, rid);
  if (band >= 6 && r.bounty_c <= 1000) return { offer: 'warning', fine_c: 0 };
  return { offer: 'fine', fine_c: fine };
}

/** Resolve the Tier-1 talk. Accepting clears it (paying any fine); refusing or walking off raises the Tier to 2. */
export function resolveDeputyTalk(s: LawState, ctx: LawContext, rid: string, choice: 'accept' | 'refuse'): LawResult {
  const r = region(s, rid);
  const offer = deputyOffer(s, ctx, rid);
  if (choice === 'refuse') {
    raiseTierOnReport(s, ctx, r.region, 2, r.tier_settlement, ctx.ports.player.pos());
    return emptyResult();
  }
  if (offer.offer === 'warning') {
    for (const i of s.incidents) if (i.region === r.region && i.status === 'reported') i.status = 'forgiven';
    if (r.bounty_c > 0) changeBounty(s, ctx, r.region, -r.bounty_c, 'fine');
    setTier(s, ctx, r.region, 0, 'cleared');
    return emptyResult();
  }
  return payFine(s, ctx, rid) ?? emptyResult();
}

/** Witness report speed multiplier for a region and band (5.5 band x region quirk x Law difficulty). */
export function reportSpeedMult(data: LawData, rid: string, band: number, lawDifficulty = 1): number {
  const q = data.regions[canonicalRegion(rid)]?.quirks;
  return bandMult(data, band).report_speed * (q?.report_speed ?? 1) * lawDifficulty;
}
