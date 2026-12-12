/**
 * The Pursuit Director (design 9.6): when an agency encounter happens, which kind, in what formation, with which
 * tools; trap selection and placement with visible tells; the polite invitations; escalation by Tier.
 *
 * Requests use the AI's vocabulary (design/ai.md j.4, data/ai/squads.json and archetypes.json): squad templates
 * (`plunkett_netman_pair`, `plunkett_tier3_mixed`, `plunkett_retrieval_team` ...), AI archetype ids and squad roles
 * (talker, netter, roper, minder, overwatch, shield_bearer, tracker). Agents are never lethal.
 */
import { distance, type Rng, type Vec3 } from '../core';
import { canonicalRegion, type TrapDef } from './data';
import type { SpawnMember, SpawnRequest } from './ports';
import { trailOf } from './heat';
import { emit, nextId, withRng, type AgencyContext, type AgencyEncounter, type AgencyState, type EncounterType } from './state';

/** Minimum distance for any agency spawn (the law's 120 m rule, reused: never near or in view). */
export const AGENCY_MIN_SPAWN_M = 120;

/** Tier gate per encounter type (archetype tier_min where one exists). */
export function encounterTierMin(ctx: AgencyContext, type: EncounterType): number {
  const fixed: Partial<Record<EncounterType, number>> = { trap: ctx.data.director.trap_tier_min, train_boarding: 3, impostor: 2, special_delivery: 5, field_office: 1 };
  if (fixed[type] !== undefined) return fixed[type]!;
  return Number(ctx.data.archetypes[type]?.tier_min ?? 1);
}

/** P(encounter per 90 s check) = tier_base[Tier] x (T_r / 100)^1.3 x difficulty (0 below Trail 25). */
export function encounterChance(ctx: AgencyContext, tier: number, trail: number): number {
  const d = ctx.data.director;
  if (trail < d.trail_min) return 0;
  const base = d.tier_base[Math.max(0, Math.min(d.tier_base.length - 1, tier - 1))]!;
  return base * Math.pow(trail / 100, d.trail_exponent) * (ctx.difficulty?.pursuit ?? 1);
}

export function minGapS(ctx: AgencyContext, tier: number): number {
  const g = ctx.data.director.min_gap_real_min;
  return g[Math.max(0, Math.min(g.length - 1, tier - 1))]! * 60;
}

/** Invitation card ids, ever more insistent. The story agent supplies the text for each id. */
export const INVITATIONS = [
  'invitation_cordial',
  'invitation_reminder',
  'invitation_gentle_insistence',
  'invitation_mother_asks',
  'invitation_rsvp_overdue',
  'invitation_seat_kept_warm',
  'invitation_final_most_final',
  'invitation_engraved_on_silver',
] as const;

export interface Formation {
  members: SpawnMember[];
  squad_template?: string;
  orders: string;
  hints: string[];
  tell?: string;
  /** Extra groups that follow after a delay (the Old Friend's Netman pair 30 s later). */
  followups: { delay_s: number; members: SpawnMember[]; squad_template?: string; orders: string }[];
}

const m = (archetype: string, squad_role: string, count = 1, mounted = false, tool?: string): SpawnMember => ({
  role: archetype.replace('plunkett_', ''),
  archetype,
  squad_role,
  count,
  mounted,
  ...(tool ? { tool } : {}),
});
const NET_PAIR = () => [m('plunkett_netman', 'talker', 1, false, 'throw_net'), m('plunkett_netman', 'netter', 1, false, 'throw_net')];
const COMMON_HINTS = ['nonlethal', 'corral_dont_shoot', 'capture_stance_on_gang_members_who_fight', 'never_name_him_near_gang', 'withdraw_after_two_down_then_return', 'give_up_after_180s_stalemate'];

/** Formation for an encounter type at a Tier (escalates with Tier). */
export function formation(ctx: AgencyContext, type: EncounterType, tier: number, rng: Rng, invitationsSent = 0): Formation {
  const f: Formation = { members: [], orders: 'capture_approach', hints: [...COMMON_HINTS], followups: [] };
  switch (type) {
    case 'courier':
      f.members = [m('plunkett_courier', 'talker', 1, false, 'engraved_invitation')];
      f.orders = 'deliver_invitation';
      f.hints = ['polite', 'unarmed', `card:${INVITATIONS[Math.min(invitationsSent, INVITATIONS.length - 1)]}`];
      break;
    case 'netman':
      if (tier >= 4) {
        f.members = [...NET_PAIR(), m('plunkett_roper', 'roper', 1, true, 'lasso'), m('plunkett_bolas_man', 'overwatch', 1, false, 'bolas'), m('plunkett_chaperone', 'shield_bearer', 1, false, 'steamer_trunk_shield')];
        f.squad_template = 'plunkett_retrieval_team';
        f.hints.push('carriage', 'corner_and_bag');
      } else if (tier >= 3) {
        f.members = [...NET_PAIR(), m('plunkett_chaperone', 'minder', 1, false, 'chaperone_grapple'), m('plunkett_valet', 'minder', 1, false, 'tape_measure')];
        if (rng.chance(0.5)) f.members.push(m('plunkett_photographer', 'overwatch', 1, false, 'field_camera'));
        f.squad_template = 'plunkett_tier3_mixed';
      } else {
        f.members = NET_PAIR();
        if (tier >= 2) f.members[1]!.tool = rng.chance(0.5) ? 'parcel_gun' : 'throw_net';
        f.squad_template = 'plunkett_netman_pair';
      }
      break;
    case 'roper':
      f.members = [m('plunkett_roper', 'roper', tier >= 4 ? 2 : rng.int(1, 2), true, 'lasso')];
      f.squad_template = 'plunkett_roper_patrol';
      f.orders = 'capture_mounted_sweep';
      break;
    case 'bolas_man':
      f.members = [m('plunkett_bolas_man', 'overwatch', tier >= 4 ? 2 : 1, false, 'bolas')];
      if (tier >= 3) f.members.push(...NET_PAIR());
      f.hints.push('flank_from_ridges');
      break;
    case 'bloodhound_handler':
      f.members = [m('plunkett_bloodhound_handler', 'tracker', 1, false, 'bloodhound_pair'), m('plunkett_netman', 'netter', 1, false, 'throw_net'), m('plunkett_apothecary', 'overwatch', 1, false, 'sleeping_draught_phial')];
      f.squad_template = 'plunkett_hounds';
      f.orders = 'track_scent';
      f.hints.push('ignores_disguise', 'water_and_rail_break_scent');
      f.tell = 'baying_in_the_distance';
      break;
    case 'old_friend': {
      const who = rng.pick(['nanny', 'fencing_master', 'academy_roommate', 'family_dentist', 'governess', 'dancing_instructor']);
      f.members = [{ role: `old_friend_${who}`, archetype: 'civilian_townsfolk', squad_role: 'talker', count: 1, mounted: false, tool: 'recognition' }];
      f.orders = 'stall';
      f.hints = ['greets_cornelius_loudly', 'knows_harrowgate_1.0', 'stall_30s', 'cries_at_hard_tone'];
      f.followups.push({ delay_s: Number(ctx.data.archetypes['old_friend']?.['stall_goal_s'] ?? 30), members: NET_PAIR(), squad_template: 'plunkett_netman_pair', orders: 'capture_approach' });
      break;
    }
    case 'apothecary':
      f.members = [m('plunkett_apothecary', 'overwatch', 1, false, 'sleeping_draught')];
      f.orders = 'dose_drink';
      f.hints = ['never_seen', 'tell:a_drink_too_fine_for_this_place'];
      break;
    case 'accountant':
      f.members = [{ role: 'accountant', archetype: 'civilian_townsfolk', squad_role: 'overwatch', count: 1, mounted: false, tool: 'ledger' }];
      f.orders = 'follow_politely';
      f.hints = ['follow_30m', 'whistle_at_3m_calls_netman_pair', ...(tier >= 3 ? ['whistle_calls_roper'] : []), 'lose_in_crowds', 'accepts_fresh_notes'];
      break;
    case 'photographer':
      f.members = [m('plunkett_photographer', 'overwatch', 1, false, 'field_camera')];
      f.orders = 'capture_photograph';
      f.tell = 'flash_powder_tray';
      break;
    case 'train_boarding':
      f.members = [...NET_PAIR(), m('plunkett_chaperone', 'minder', 1, false, 'chaperone_grapple')];
      f.squad_template = 'plunkett_tier3_mixed';
      f.orders = 'board_train';
      break;
    case 'impostor':
      f.members = [...NET_PAIR(), { role: 'con_man_claiming_to_be_cornelius', archetype: 'civilian_townsfolk', squad_role: 'none', count: 1, mounted: false }];
      f.orders = 'bundle_impostor';
      f.hints = ['let_them_take_him_trail_-30', 'rescue_decency_+4', 'expose_wry_trail_+10'];
      break;
    case 'special_delivery':
      f.members = [{ role: 'special_delivery_specialist', archetype: 'plunkett_netman', squad_role: 'leader', count: 1, mounted: false }, ...NET_PAIR(), m('plunkett_roper', 'roper', 1, true, 'lasso'), m('plunkett_bolas_man', 'overwatch', 1, false, 'bolas'), m('plunkett_chaperone', 'shield_bearer', 1, false, 'steamer_trunk_shield')];
      f.squad_template = 'plunkett_retrieval_team';
      f.hints.push('plunkett_special', 'story_named_specialists');
      break;
    case 'field_office':
      f.members = NET_PAIR();
      f.squad_template = 'plunkett_netman_pair';
      f.orders = 'collect_at_telegraph';
      break;
    case 'trap':
      break;
  }
  return f;
}

/** Find a spawn origin for agents: >= 120 m from the player, never in view; nearest to `toward`. */
export function agencyOrigin(ctx: AgencyContext, region: string, toward: Vec3): { id: string; kind: string; pos: Vec3 } | null {
  const player = ctx.ports.player.pos();
  let best: { id: string; kind: string; pos: Vec3 } | null = null;
  let bd = Infinity;
  for (const o of ctx.ports.world.spawnOrigins(region)) {
    if (distance(o.pos, player) < AGENCY_MIN_SPAWN_M || ctx.ports.perception.inPlayerView(o.pos)) continue;
    const d = distance(o.pos, toward);
    if (d < bd) {
      bd = d;
      best = { id: o.id, kind: o.kind, pos: { ...o.pos } };
    }
  }
  return best;
}

/** Walk `ahead` metres along a polyline from the point nearest `from`. */
export function pointAlongRoute(points: Vec3[], from: Vec3, ahead: number): Vec3 | null {
  if (points.length < 2) return null;
  let bi = 0;
  let bt = 0;
  let bd = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!;
    const b = points[i + 1]!;
    const abx = b.x - a.x, abz = b.z - a.z;
    const len2 = abx * abx + abz * abz;
    const t = len2 > 0 ? Math.max(0, Math.min(1, ((from.x - a.x) * abx + (from.z - a.z) * abz) / len2)) : 0;
    const px = a.x + abx * t, pz = a.z + abz * t;
    const d = Math.hypot(px - from.x, pz - from.z);
    if (d < bd) {
      bd = d;
      bi = i;
      bt = t;
    }
  }
  let left = ahead;
  let i = bi;
  let t = bt;
  while (i < points.length - 1) {
    const a = points[i]!;
    const b = points[i + 1]!;
    const seg = distance(a, b);
    const remain = seg * (1 - t);
    if (left <= remain && seg > 0) {
      const u = t + left / seg;
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u };
    }
    left -= remain;
    i++;
    t = 0;
  }
  return null;
}

/** Traps whose gates pass for the current player and Tier. */
export function eligibleTraps(ctx: AgencyContext, tier: number): TrapDef[] {
  const p = ctx.ports.player;
  return ctx.data.traps.filter((t) => {
    const g = t.gates ?? {};
    if (tier < Math.max(ctx.data.director.trap_tier_min, g.tier_min ?? 0)) return false;
    if (g.polish_min !== undefined && p.polish() < g.polish_min) return false;
    if (g.grime_min !== undefined && p.grime() < g.grime_min) return false;
    return true;
  });
}

/**
 * Place a Snare Site 300-800 m ahead on the predicted route (mission waypoint, road between the last two
 * settlements, or the trail to camp), never inside the 400 m camp radius and never in view. Null if impossible.
 */
export function placeTrap(s: AgencyState, ctx: AgencyContext, rng: Rng): AgencyEncounter | null {
  const route = ctx.ports.world.predictedRoute();
  if (!route) return null;
  const traps = eligibleTraps(ctx, s.tier);
  if (!traps.length) return null;
  const [lo, hi] = ctx.data.director.trap_distance_m;
  const camp = ctx.ports.world.campPos();
  const player = ctx.ports.player.pos();
  for (let attempt = 0; attempt < 6; attempt++) {
    const p = pointAlongRoute(route.points, player, rng.range(lo, hi));
    if (!p) continue;
    if (camp && distance(p, camp) < ctx.data.director.camp_exclusion_radius_m) continue;
    if (ctx.ports.perception.inPlayerView(p)) continue;
    const trap = rng.weighted(traps, (t) => (t.id === s.director.last_trap ? 0.2 : 1));
    const region = canonicalRegion(ctx.ports.world.regionAt(p));
    const id = nextId(s, 'trap');
    const req: SpawnRequest = {
      id: `${id}_crew`,
      faction: 'agency',
      region,
      origin: { id, kind: 'trap_site', pos: { ...p } },
      members: trapCrew(trap.springs),
      lethal: false,
      orders: { kind: 'set_trap', target: { ...p }, nonlethal: true, hints: [`trap:${trap.id}`, `springs:${trap.springs}`, `tell:${trap.tell}`, 'stay_hidden_until_sprung'] },
      tell: trap.tell,
      meta: { trap: trap.id, route_source: route.source },
    };
    ctx.ports.spawn.request(req);
    s.trap = { id, trap: trap.id, pos: { ...p }, region, tell: trap.tell, springs: trap.springs, request_id: req.id, armed_real_s: ctx.ports.clock.realS() };
    s.director.last_trap = trap.id;
    emit(ctx, 'agency.trap_armed', { id, trap: trap.id, pos: { ...p }, region, tell: trap.tell, springs: trap.springs });
    return newEncounter(s, ctx, 'trap', region, 'road', [req.id], 'ambush', id);
  }
  return null;
}

/** Who waits at a trap, by what springs it. */
function trapCrew(springs: string): SpawnMember[] {
  if (springs.includes('bolas')) return [m('plunkett_bolas_man', 'overwatch', 1, false, 'bolas'), ...NET_PAIR()];
  if (springs.includes('roper')) return [m('plunkett_roper', 'roper', 1, true, 'lasso')];
  if (springs.includes('valet')) return [m('plunkett_valet', 'minder', 2, false, 'tape_measure')];
  if (springs.includes('photographer')) return [m('plunkett_photographer', 'overwatch', 1, false, 'field_camera')];
  if (springs.includes('accountant')) return [{ role: 'accountant', archetype: 'civilian_townsfolk', squad_role: 'overwatch', count: 1, mounted: false, tool: 'ledger' }, ...NET_PAIR()];
  if (springs.includes('drowsy')) return [m('plunkett_apothecary', 'overwatch', 1, false, 'sleeping_draught'), ...NET_PAIR()];
  if (springs.includes('plunkett_special')) return [m('plunkett_netman', 'netter', 2, false, 'throw_net'), m('plunkett_chaperone', 'minder', 1, false, 'chaperone_grapple')];
  if (springs.includes('coach')) return [...NET_PAIR(), m('plunkett_netman', 'netter', 2, false, 'parcel_gun')];
  return NET_PAIR();
}

export function newEncounter(s: AgencyState, ctx: AgencyContext, type: EncounterType, region: string, context: string, requestIds: string[], phase: AgencyEncounter['phase'], trapId: string | null = null): AgencyEncounter {
  const now = ctx.ports.clock.realS();
  const e: AgencyEncounter = {
    id: nextId(s, 'enc'),
    type,
    region,
    context,
    phase,
    started_real_s: now,
    request_ids: requestIds,
    shadow_s: 0,
    unseen_s: 0,
    next_bureaucracy_real_s: now + ctx.data.nonlethal_rules.bureaucracy.every_s,
    hurt_counted: false,
    agents_hogtied: 0,
    lethal: false,
    chat_until_real_s: 0,
    trap_id: trapId,
    gang_saw: [],
    downed: 0,
    stalemate_s: 0,
  };
  s.encounter = e;
  s.director.encounters_started += 1;
  s.director.last_type = type;
  return e;
}

/** Start an encounter of a type now: spawn requests (origin out of view, >= 120 m) and state. */
export function startEncounter(s: AgencyState, ctx: AgencyContext, type: EncounterType, rng: Rng): AgencyEncounter | null {
  if (type === 'trap') return placeTrap(s, ctx, rng);
  const player = ctx.ports.player.pos();
  const region = canonicalRegion(ctx.ports.world.regionAt(player));
  const context = ctx.ports.world.contextAt(player);
  const f = formation(ctx, type, s.tier, rng, s.invitations);
  let eta: number | undefined;
  let origin = agencyOrigin(ctx, region, player);
  if (type === 'special_delivery') {
    const railM = ctx.ports.world.railDistanceToNearestStationM(player);
    eta = railM / (ctx.data.trains.plunkett_special_kmh / 3.6);
    origin = origin ?? { id: 'plunkett_special', kind: 'rail_station', pos: { ...player } };
  }
  if (!origin) return null;
  const reqs: SpawnRequest[] = [];
  const opening = type === 'apothecary' || type === 'photographer' || type === 'bloodhound_handler' ? 'ambush' : 'shadowing';
  const base = (members: SpawnMember[], orders: string, tpl: string | undefined, delay?: number): SpawnRequest => ({
    id: nextId(s, 'agency_grp'),
    faction: 'agency',
    region,
    origin: { ...origin!, pos: { ...origin!.pos } },
    members,
    squad_template: tpl,
    lethal: false,
    orders: { kind: orders, target: { ...player }, nonlethal: true, hints: [...f.hints, `opening:${opening}`, 'shadow_40_80m'] },
    tell: f.tell,
    meta: { encounter_type: type, tier: s.tier, ...(delay !== undefined ? { delay_s: delay } : {}), ...(eta !== undefined ? { eta_s: eta, vehicle: 'plunkett_special' } : {}) },
  });
  reqs.push(base(f.members, f.orders, f.squad_template));
  for (const fu of f.followups) reqs.push(base(fu.members, fu.orders, fu.squad_template, fu.delay_s));
  for (const r of reqs) ctx.ports.spawn.request(r);
  if (type === 'special_delivery') emit(ctx, 'agency.plunkett_special', { request: reqs[0]!, eta_s: eta ?? 0 });
  const e = newEncounter(s, ctx, type, region, context, reqs.map((r) => r.id), opening);
  if (type === 'courier') {
    s.invitations += 1;
    const text = INVITATIONS[Math.min(s.invitations - 1, INVITATIONS.length - 1)]!;
    s.letters.push(text);
    emit(ctx, 'agency.invitation', { encounter_id: e.id, text_id: text, n: s.invitations });
  }
  if (type === 'accountant') s.director.accountant_due = false;
  emit(ctx, 'agency.encounter_started', { id: e.id, type, region, context, requests: reqs });
  return e;
}

/** Candidate encounter types for a context at a Tier, with weights (newer tools weigh more; no immediate repeats). */
export function encounterCandidates(s: AgencyState, ctx: AgencyContext, context: string): { type: EncounterType; w: number }[] {
  const list = (ctx.data.director.context_weights[context] ?? []) as EncounterType[];
  const out: { type: EncounterType; w: number }[] = [];
  for (const t of list) {
    if (t === 'accountant' && !s.director.accountant_due) continue;
    const min = encounterTierMin(ctx, t);
    if (s.tier < min) continue;
    if (t === 'trap' && !ctx.ports.world.predictedRoute()) continue;
    let w = 1 + 0.4 * min;
    if (t === s.director.last_type) w *= 0.3;
    out.push({ type: t, w });
  }
  return out;
}

/** Why the Director is holding off right now (null = free to roll). */
export function directorBlocked(s: AgencyState, ctx: AgencyContext): string | null {
  const { ports, data } = ctx;
  if (s.encounter || s.capture || s.snare.bagged_left_s !== null) return 'busy';
  if (ports.player.inNoAgencyMission()) return 'no_agency_mission';
  const camp = ports.world.campPos();
  if (camp && distance(camp, ports.player.pos()) <= data.director.camp_exclusion_radius_m) return 'camp';
  if (ports.player.gangNearby().length >= data.director.agents_wait_if_gang_members_ge) return 'gang_present';
  const last = s.director.last_end_real_s;
  if (last !== null && ports.clock.realS() - last < minGapS(ctx, s.tier)) return 'min_gap';
  return null;
}

/** Director step (call every tick; it checks every 90 real seconds). Returns the encounter started, if any. */
export function directorStep(s: AgencyState, ctx: AgencyContext): AgencyEncounter | null {
  const now = ctx.ports.clock.realS();
  const d = ctx.data.director;
  if (s.director.next_check_real_s === null) s.director.next_check_real_s = now + d.check_interval_real_s;
  if (now < s.director.next_check_real_s) return null;
  s.director.next_check_real_s += d.check_interval_real_s;
  if (s.director.next_check_real_s <= now) s.director.next_check_real_s = now + d.check_interval_real_s;
  if (directorBlocked(s, ctx)) return null;
  const player = ctx.ports.player.pos();
  const region = canonicalRegion(ctx.ports.world.regionAt(player));
  const context = ctx.ports.world.contextAt(player);
  // The Accountant comes after 3 ledger marks, whatever the Trail, as soon as he is in town.
  if (s.director.accountant_due && context === 'town' && s.tier >= encounterTierMin(ctx, 'accountant')) return withRng(s, (rng) => startEncounter(s, ctx, 'accountant', rng));
  const p = encounterChance(ctx, s.tier, trailOf(s, region));
  if (p <= 0) return null;
  return withRng(s, (rng) => {
    if (!rng.chance(p)) return null;
    const cands = encounterCandidates(s, ctx, context);
    if (!cands.length) return null;
    const pick = rng.weighted(cands, (c) => c.w);
    return startEncounter(s, ctx, pick.type, rng);
  });
}
