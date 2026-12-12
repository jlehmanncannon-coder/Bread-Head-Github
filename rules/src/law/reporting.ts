/**
 * Crime intake and the reporting race (8.1, 8.2): deeds become incidents, witnesses decide, reporters run to
 * report points, the player can stop them, and arrivals file reports (bounty + Tier).
 */
import { clamp, distance, lerp3, type Vec3 } from '../core';
import { canReport, stateOfWitness } from './awareness';
import { bandMult, canonicalRegion, crimeFor, type CrimeDef } from './data';
import { newBountyC, onRecognisedCrime } from './bounty';
import type { Deed, NpcInfo, ReportPoint, Witness } from './ports';
import { raiseTierOnReport, reportSpeedMult } from './response';
import {
  changeBounty,
  currentDescription,
  emit,
  emptyResult,
  lawMult,
  nextId,
  region,
  withRng,
  type Incident,
  type LawContext,
  type LawResult,
  type LawState,
  type Reporter,
} from './state';

const DAY = 86400;
/** Guards wire ahead from a moving train: delay = rail distance at line speed (60 km/h, design 10.2 / 14). */
export const TRAIN_REPORT_MPS = 60 / 3.6;
/** murder_lawman is reported when he misses his check-in: 1 game hour (8.1). */
export const LAWMAN_CHECK_IN_S = 3600;
/** Trespass warnings lapse if he leaves and comes back much later. */
export const TRESPASS_WARNING_MEMORY_S = 120;

const DEFAULT_NPC = (id: string, pos: Vec3): NpcInfo => ({
  id,
  pos,
  archetype: 'townsfolk',
  courage: 0.5,
  civic: 0.6,
  greed: 0.5,
  armed: false,
  mounted: false,
  is_lawman: false,
  settlement: null,
});

export type CrimeClass = { crime: CrimeDef; accidental: boolean } | { crime: null; reason: string };

/**
 * Is this deed a crime? Applies 8.1 "Accidental crimes do not exist", self-defence and regional quirks.
 */
export function classifyDeed(ctx: LawContext, deed: Deed): CrimeClass {
  const { data } = ctx;
  const tags = deed.tags ?? [];
  if (deed.actor !== 'player') return { crime: null, reason: 'not_player' };
  if (deed.deed_type === 'kill_combatant' || tags.includes('self_defence') || tags.includes('hostiles_started')) return { crime: null, reason: 'self_defence' };
  if (tags.includes('animal') || tags.includes('hostile_target')) return { crime: null, reason: 'never_a_crime' };
  if (tags.includes('npc_caused') && data.accidents.npc_caused_never_crime) return { crime: null, reason: 'npc_fault' };
  let type = deed.deed_type;
  let accidental = tags.includes('accidental');
  if (type === 'collision' || type === 'bump' || type === 'jostle') {
    if (type !== 'collision' || deed.magnitude < data.accidents.collision_crime_speed_mps) return { crime: null, reason: 'accident' };
    type = 'assault';
    accidental = true;
  }
  let crime = crimeFor(data, type);
  if (!crime) return { crime: null, reason: 'not_a_crime' };
  // Any robbery of Harrowgate Transcontinental property: railroad guards respond, no bounty (the agency's Trail rises).
  if ((tags.includes('ht') || tags.includes('ht_property')) && crime.id.startsWith('robbery_')) crime = data.crimes['robbery_ht_property'] ?? crime;
  const rid = canonicalRegion(ctx.ports.world.regionAt(deed.pos));
  const q = data.regions[rid]?.quirks;
  if (q?.company_police_ignore_rival_claims && tags.includes('rival_claim')) return { crime: null, reason: 'company_police_ignore' };
  return { crime, accidental };
}

function reportersOf(s: LawState, incidentId: string): Reporter[] {
  return s.reporters.filter((r) => r.incident_id === incidentId);
}

function nearestReportPoint(ctx: LawContext, from: Vec3, rid: string, kinds?: string[]): ReportPoint | null {
  let best: ReportPoint | null = null;
  let bd = Infinity;
  for (const p of ctx.ports.world.reportPoints(rid)) {
    if (kinds && !kinds.includes(p.kind)) continue;
    const d = distance(p.pos, from);
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}

/** Feed one witnessed deed into the law (consumer 1 of the deed pipeline). */
export function lawOnDeed(s: LawState, ctx: LawContext, deed: Deed, witnesses: Witness[]): LawResult {
  const res = emptyResult();
  const cls = classifyDeed(ctx, deed);
  if (!cls.crime) return res;
  const crime = cls.crime;
  const { ports, data } = ctx;
  const now = ports.clock.now();
  const nowReal = ports.clock.realS();
  const rid = canonicalRegion(ports.world.regionAt(deed.pos));
  const settlement = ports.world.settlementAt(deed.pos);
  const q = data.regions[rid]?.quirks;
  if (settlement && q?.lawless_settlements.includes(settlement)) return res; // Mild Peril: nobody reports

  // Trespass: warning first; a crime only if he is still trespassing 10 s after the warning.
  if (crime.id === 'trespass') {
    const key = deed.target ?? settlement ?? `${Math.round(deed.pos.x / 50)}_${Math.round(deed.pos.z / 50)}`;
    const warned = s.trespass_warned[key];
    if (warned === undefined || nowReal - warned > TRESPASS_WARNING_MEMORY_S) {
      if (witnesses.some((w) => canReport(data.perception, w))) {
        s.trespass_warned[key] = nowReal;
        emit(ctx, 'law.trespass_warning', { key, warning_s: data.trespass_warning_s });
      }
      return res;
    }
    if (nowReal - warned < data.trespass_warning_s) return res;
    delete s.trespass_warned[key];
  }

  const reporting = witnesses.filter((w) => canReport(data.perception, w));
  // return_to_sender is only a (fine) matter if a lawman sees it.
  if (crime.id === 'return_to_sender' && !reporting.some((w) => ports.npcs.get(w.npc_id)?.is_lawman)) return res;
  const identifiedByWitness = reporting.some((w) => stateOfWitness(data.perception, w) === 'recognised');
  const identified = identifiedByWitness || (!crime.needs_witness && reporting.length === 0 && !deed.masked);
  const band = ports.player.decencyBand();
  const bounty = newBountyC(data, s, crime.id, rid, band, now);

  const incident: Incident = {
    id: nextId(s, 'inc'),
    crime: crime.id,
    deed: { ...deed, pos: { ...deed.pos }, tags: [...(deed.tags ?? [])] },
    region: rid,
    settlement,
    identified,
    bounty_c: bounty,
    tier_added: crime.tier_added,
    status: 'open',
    created_t: now,
    created_real_s: nowReal,
    description: currentDescription(ports),
    witnesses: reporting.map((w) => w.npc_id),
  };

  if (crime.needs_witness && reporting.length === 0) {
    // Unseen: no report, but evidence remains (a body found later starts an Investigation).
    incident.status = 'unreported';
    s.incidents.push(incident);
    leaveEvidence(s, incident);
    return res;
  }
  s.incidents.push(incident);
  emit(ctx, 'law.crime_witnessed', { incident_id: incident.id, crime: crime.id, region: rid, witnesses: incident.witnesses, identified });

  // The first accidental hit on any NPC opens a 3 s "Sorry!" prompt (its window is 3 s)
  if (cls.accidental && deed.target && !s.sorry_used_on.includes(deed.target)) {
    incident.status = 'sorry_window';
    incident.sorry_until_real_s = nowReal + data.accidents.sorry_window_s;
    emit(ctx, 'law.sorry_window', { incident_id: incident.id, target: deed.target, window_s: data.accidents.sorry_window_s });
    return res;
  }
  startReporters(s, ctx, incident);
  return res;
}

function leaveEvidence(s: LawState, i: Incident): void {
  if (i.bounty_c <= 0) return;
  s.evidence.push({ id: nextId(s, 'ev'), incident_id: i.id, region: i.region, crime: i.crime, bounty_c: i.bounty_c, t: i.created_t, found_t: null, investigation_until: null, linked: false });
}

/** Create reporters for an incident: its witnesses, plus owner/driver/guards/alarm/check-in for no-witness crimes. */
function startReporters(s: LawState, ctx: LawContext, incident: Incident): void {
  const { data, ports } = ctx;
  for (const npcId of incident.witnesses) {
    const decide = withRng(s, (rng) => rng.range(data.reporting.deciding_s[0], data.reporting.deciding_s[1]));
    s.reporters.push({
      id: nextId(s, 'rep'),
      npc_id: npcId,
      incident_id: incident.id,
      state: 'deciding',
      decide_left_s: decide,
      destination: null,
      distance_m: 0,
      speed_mps: 0,
      speed_mult: 1,
      identified: incident.identified,
      talked_down_failed: false,
      kind: 'witness',
      start: null,
    });
  }
  const crime = data.crimes[incident.crime];
  if (!crime || crime.needs_witness) return;
  const pos = incident.deed.pos;
  const base = { incident_id: incident.id, state: 'reporting' as const, decide_left_s: 0, speed_mult: 1, identified: incident.identified, talked_down_failed: false };
  const mk = (kind: Reporter['kind'], npcId: string, kinds: string[] | undefined, speed: number, instant = false) => {
    const dest = nearestReportPoint(ctx, pos, incident.region, kinds) ?? nearestReportPoint(ctx, pos, incident.region);
    s.reporters.push({
      ...base,
      id: nextId(s, 'rep'),
      npc_id: npcId,
      kind,
      destination: dest ? { id: dest.id, kind: dest.kind, pos: { ...dest.pos }, settlement: dest.settlement } : null,
      distance_m: instant || !dest ? 0 : distance(dest.pos, pos),
      speed_mps: speed,
      start: { ...pos },
    });
  };
  switch (incident.crime) {
    case 'robbery_store':
      mk('owner', incident.deed.target ?? 'store_owner', undefined, data.reporting.run_mps);
      break;
    case 'robbery_stagecoach':
      mk('driver', incident.deed.target ?? 'stagecoach_driver', ['sheriff_office', 'telegraph_office', 'rail_station', 'call_box'], data.reporting.ride_mps);
      break;
    case 'robbery_train':
    case 'robbery_ht_property':
      // Guards wire ahead from a train; at a depot or land office they ride for help.
      if (incident.deed.tags.includes('train') || ports.player.onHtTrain()) mk('guards', 'train_guards', ['rail_station', 'telegraph_office'], TRAIN_REPORT_MPS);
      else mk('guards', 'railroad_guards', undefined, data.reporting.ride_mps);
      break;
    case 'murder_lawman':
      incident.auto_report_t = incident.created_t + LAWMAN_CHECK_IN_S;
      break;
    default:
      // bank, jailbreak: the alarm is raised at once.
      mk('alarm', 'alarm', undefined, 1, true);
  }
}

/** The player pressed "Sorry!" within the window: the incident is cleared. */
export function saySorry(s: LawState, ctx: LawContext): LawResult {
  const res = emptyResult();
  const nowReal = ctx.ports.clock.realS();
  for (const i of s.incidents) {
    if (i.status !== 'sorry_window' || (i.sorry_until_real_s ?? 0) < nowReal) continue;
    i.status = 'forgiven';
    if (i.deed.target) s.sorry_used_on.push(i.deed.target);
    emit(ctx, 'law.forgiven', { incident_id: i.id, reason: 'sorry' });
    res.deeds.push({ deed_type: 'sorry_accident', target: i.deed.target, pos: ctx.ports.player.pos(), tags: [] });
  }
  return res;
}

function decide(s: LawState, ctx: LawContext, r: Reporter, incident: Incident): void {
  const { ports, data } = ctx;
  const npc = ports.npcs.get(r.npc_id) ?? DEFAULT_NPC(r.npc_id, incident.deed.pos);
  const q = data.regions[incident.region]?.quirks;
  const lawless = incident.settlement && q?.lawless_settlements.includes(incident.settlement);
  if (lawless || (npc.tags ?? []).some((t) => q?.never_report_tags.includes(t))) {
    r.state = 'ignored';
    return;
  }
  if (npc.is_lawman) {
    // A lawman IS a report point.
    r.state = 'reporting';
    r.destination = { id: npc.id, kind: 'lawman', pos: { ...npc.pos }, settlement: npc.settlement };
    r.distance_m = 0;
    r.speed_mps = data.reporting.run_mps;
    return;
  }
  if (npc.courage > 0.7 && npc.armed) {
    r.state = 'confronting';
    emit(ctx, 'law.witness_confronts', { npc_id: npc.id, incident_id: incident.id });
    return;
  }
  if (npc.civic > 0.5) {
    beginRun(s, ctx, r, incident, npc);
    return;
  }
  r.state = 'fled';
}

function beginRun(_s: LawState, ctx: LawContext, r: Reporter, incident: Incident, npc: NpcInfo): void {
  const { data, ports } = ctx;
  // Rural witnesses ride to the nearest town; travel time is real distance at NPC speed.
  const dest = nearestReportPoint(ctx, npc.pos, incident.region);
  r.state = 'reporting';
  r.destination = dest ? { id: dest.id, kind: dest.kind, pos: { ...dest.pos }, settlement: dest.settlement } : null;
  r.distance_m = dest ? distance(dest.pos, npc.pos) : 0;
  r.speed_mps = npc.mounted ? data.reporting.ride_mps : data.reporting.run_mps;
  r.speed_mult = reportSpeedMult(data, incident.region, ports.player.decencyBand(), lawMult(ctx)) * (r.talked_down_failed ? data.reporting.stop_methods.talk_down.fail_speed_mult : 1);
  r.start = { ...npc.pos };
  emit(ctx, 'law.reporter_started', {
    reporter_id: r.id,
    npc_id: r.npc_id,
    incident_id: incident.id,
    destination: r.destination?.pos ?? npc.pos,
    destination_kind: r.destination?.kind ?? 'none',
    eta_s: reporterEtaS(r),
  });
}

/** Seconds until this reporter arrives (Infinity if not running). */
export function reporterEtaS(r: Reporter): number {
  if (r.state !== 'reporting') return Infinity;
  const v = r.speed_mps * r.speed_mult;
  return v > 0 ? r.distance_m / v : r.distance_m > 0 ? Infinity : 0;
}

/** Interpolated position of a running reporter, for the compass's red running figure. */
export function reporterPos(r: Reporter): Vec3 | null {
  const start = r.start;
  if (!start || !r.destination) return r.destination?.pos ?? null;
  const total = distance(start, r.destination.pos);
  const t = total > 0 ? clamp(1 - r.distance_m / total, 0, 1) : 1;
  return lerp3(start, r.destination.pos, t);
}

/** The AI ends a confrontation: if the player simply left, the witness now goes to report. */
export function confrontResolved(s: LawState, ctx: LawContext, reporterId: string, outcome: 'player_left' | 'witness_down' | 'witness_fled'): void {
  const r = s.reporters.find((x) => x.id === reporterId);
  const incident = r && s.incidents.find((i) => i.id === r.incident_id);
  if (!r || !incident || r.state !== 'confronting') return;
  if (outcome === 'player_left') {
    const npc = ctx.ports.npcs.get(r.npc_id) ?? DEFAULT_NPC(r.npc_id, incident.deed.pos);
    beginRun(s, ctx, r, incident, npc);
  } else {
    r.state = 'stopped';
    settleIncident(s, ctx, incident);
  }
}

export type StopMethod = 'intimidate' | 'bribe' | 'talk_down' | 'tackle_hogtie';

/** Cost of a bribe for a crime: $5 for the smallest up to $25 for the biggest (by bounty), halved in Hickory Hollows. */
export function witnessBribeCostC(ctx: LawContext, incident: Incident): number {
  const [lo, hi] = ctx.data.reporting.stop_methods.bribe.cost_c;
  const base = ctx.data.crimes[incident.crime]?.bounty_c ?? 0;
  const t = clamp(base / 5000, 0, 1); // $0 -> $5 ... $50+ -> $25
  const mult = ctx.data.regions[incident.region]?.quirks.bribe_cost_mult ?? 1;
  return Math.round((lo + (hi - lo) * t) * mult);
}

/** Success probability of a stop method (8.2 with the 5.5 band bonus). */
export function stopChance(ctx: LawContext, method: StopMethod, band: number): number {
  const m = ctx.data.reporting.stop_methods;
  const bonus = bandMult(ctx.data, band).stop_bonus_pts / 100;
  switch (method) {
    case 'intimidate':
      return clamp(m.intimidate.base + (band >= m.intimidate.good_man_band_min ? m.intimidate.good_man_penalty : 0), 0, 1);
    case 'bribe':
      return clamp(m.bribe.base + bonus, 0, 1);
    case 'talk_down':
      return clamp(m.talk_down.base + 2 * bonus, 0, 1);
    case 'tackle_hogtie':
      return m.tackle_hogtie.base;
  }
}

export type StopResult = { ok: boolean; reason?: 'not_stoppable' | 'not_for_this_crime' | 'cannot_afford'; result: LawResult };

/**
 * Try to stop a witness from reporting. Intimidate also commits `menacing_witness` (Decency through the deed);
 * bribes cost money on success; failed talk-downs make them run 20% faster; a tackle seen by others is `assault`.
 */
export function stopReporter(s: LawState, ctx: LawContext, reporterId: string, method: StopMethod, seenByOthers = false): StopResult {
  const res = emptyResult();
  const r = s.reporters.find((x) => x.id === reporterId);
  const incident = r && s.incidents.find((i) => i.id === r.incident_id);
  if (!r || !incident || !['deciding', 'reporting', 'confronting'].includes(r.state) || ['alarm', 'check_in', 'guards'].includes(r.kind)) {
    return { ok: false, reason: 'not_stoppable', result: res };
  }
  const m = ctx.data.reporting.stop_methods;
  if (method === 'bribe') {
    if (m.bribe.not_for.includes(incident.crime)) return { ok: false, reason: 'not_for_this_crime', result: res };
    if (ctx.ports.money.cashC() < witnessBribeCostC(ctx, incident)) return { ok: false, reason: 'cannot_afford', result: res };
  }
  const p = stopChance(ctx, method, ctx.ports.player.decencyBand());
  const ok = withRng(s, (rng) => rng.next() < p);
  const pos = ctx.ports.player.pos();
  if (method === 'intimidate') res.deeds.push({ deed_type: 'menacing_witness', target: r.npc_id, pos, tags: ['violent'] });
  if (method === 'tackle_hogtie' && seenByOthers) res.deeds.push({ deed_type: m.tackle_hogtie.crime_if_seen, target: r.npc_id, pos, tags: ['violent'] });
  if (ok) {
    if (method === 'bribe') res.effects.push({ kind: 'money', cents: -witnessBribeCostC(ctx, incident), reason: 'witness_bribe' });
    r.state = 'stopped';
  } else if (method === 'talk_down') {
    r.talked_down_failed = true;
    r.speed_mult *= m.talk_down.fail_speed_mult;
  }
  emit(ctx, 'law.reporter_stopped', { reporter_id: r.id, npc_id: r.npc_id, method, success: ok });
  if (ok) settleIncident(s, ctx, incident);
  return { ok, result: res };
}

/** If no reporter of an incident can still arrive, the crime goes unreported and leaves evidence. */
function settleIncident(s: LawState, _ctx: LawContext, incident: Incident): void {
  if (incident.status !== 'open') return;
  if (incident.auto_report_t !== undefined) return;
  const live = reportersOf(s, incident.id).some((r) => r.state === 'deciding' || r.state === 'reporting' || r.state === 'confronting');
  if (!live) {
    incident.status = 'unreported';
    leaveEvidence(s, incident);
  }
}

/** A report arrives: bounty (identified or Masked Stranger), Tier in that town, poster in a game day. */
export function fileReport(s: LawState, ctx: LawContext, incident: Incident, settlement: string | null): void {
  if (incident.status !== 'open') return;
  const { ports, data } = ctx;
  const now = ports.clock.now();
  incident.status = 'reported';
  for (const other of reportersOf(s, incident.id)) if (other.state !== 'arrived') other.state = 'superseded';
  const r = region(s, incident.region);
  r.last_report_t = now;
  r.crimes.push({
    incident_id: incident.id,
    crime: incident.crime,
    region: r.region,
    settlement: settlement ?? incident.settlement,
    bounty_c: incident.bounty_c,
    identified: incident.identified,
    t: incident.created_t,
    description: incident.description,
    linked: false,
    cleared: false,
  });
  if (incident.bounty_c > 0) {
    changeBounty(s, ctx, r.region, incident.bounty_c, 'report', !incident.identified);
    if (incident.identified && r.poster_due_t === null) r.poster_due_t = now + data.reporting.posters_print_game_days * DAY;
  }
  raiseTierOnReport(s, ctx, r.region, incident.tier_added, settlement ?? incident.settlement, incident.deed.pos);
  emit(ctx, 'law.report_arrived', { region: r.region, tier: r.tier, bounty_c: r.bounty_c, incident_id: incident.id, crime: incident.crime, settlement, identified: incident.identified, crime_bounty_c: incident.bounty_c });
  if (incident.identified) withRng(s, (rng) => onRecognisedCrime(s, ctx, r.region, incident.description, now, () => rng.next()));
}

/** Advance witnesses, reporters, sorry windows and delayed reports. */
export function reportingStep(s: LawState, ctx: LawContext, dt: number): void {
  const now = ctx.ports.clock.now();
  const nowReal = ctx.ports.clock.realS();
  for (const i of s.incidents) {
    if (i.status === 'sorry_window' && (i.sorry_until_real_s ?? 0) < nowReal) {
      i.status = 'open';
      if (i.deed.target) s.sorry_used_on.push(i.deed.target);
      startReporters(s, ctx, i);
    }
    if (i.status === 'open' && i.auto_report_t !== undefined && now >= i.auto_report_t) {
      i.auto_report_t = undefined;
      const dest = nearestReportPoint(ctx, i.deed.pos, i.region);
      fileReport(s, ctx, i, dest?.settlement ?? i.settlement);
    }
  }
  for (const r of s.reporters) {
    const incident = s.incidents.find((i) => i.id === r.incident_id);
    if (!incident) continue;
    if (r.state === 'deciding') {
      r.decide_left_s -= dt;
      if (r.decide_left_s <= 0) decide(s, ctx, r, incident);
    }
    if (r.state === 'reporting') {
      r.distance_m = Math.max(0, r.distance_m - r.speed_mps * r.speed_mult * dt);
      if (r.distance_m <= 0) {
        r.state = 'arrived';
        fileReport(s, ctx, incident, r.destination?.settlement ?? incident.settlement);
      }
    }
    if (r.state === 'fled' || r.state === 'ignored') settleIncident(s, ctx, incident);
  }
  // Forget finished business older than a week.
  s.reporters = s.reporters.filter((r) => ['deciding', 'reporting', 'confronting'].includes(r.state) || s.incidents.some((i) => i.id === r.incident_id && i.status === 'open'));
  s.incidents = s.incidents.filter((i) => now - i.created_t <= 7 * DAY || i.status === 'open');
  for (const rs of Object.values(s.regions)) rs.crimes = rs.crimes.filter((c) => now - c.t <= 14 * DAY || (!c.cleared && (c.identified ? rs.bounty_c > 0 : rs.masked_c > 0)));
}

/** Active reporters for the compass: id, position, destination. */
export function activeReporters(s: LawState): { id: string; npc_id: string; pos: Vec3 | null; destination: Vec3 | null; eta_s: number }[] {
  return s.reporters
    .filter((r) => r.state === 'reporting' && r.kind !== 'alarm' && r.kind !== 'check_in')
    .map((r) => ({ id: r.id, npc_id: r.npc_id, pos: reporterPos(r), destination: r.destination?.pos ?? null, eta_s: reporterEtaS(r) }));
}
