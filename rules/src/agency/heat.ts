/**
 * Trail (per region, short-term) and Dossier (global ratchet) with the Tier it sets (design 9.1-9.3).
 */
import { clamp, distance, gameDay } from '../core';
import { canonicalRegion, regionOpen, type AgencyData } from './data';
import type { SpawnRequest } from './ports';
import { emit, emptyAgencyResult, nextId, type AgencyContext, type AgencyResult, type AgencyState } from './state';

const DAY = 86400;
/** 6.4: murdering someone who recognised him in the last 10 game minutes adds Trail +20 (not in agency.json). */
export const SILENCING_MURDER_TRAIL = 20;
/** 7.4: the Field Office pair arrives in 5 real minutes. */
export const FIELD_OFFICE_ETA_S = 300;

/** Tier from Dossier: T1 0-19, T2 20-49, T3 50-99, T4 100-169, T5 >= 170, clamped to the chapter's [floor, cap]. */
export function tierFromDossier(data: AgencyData, dossier: number, chapter: number, overrides: Record<string, [number, number]> = {}): number {
  let t = 1;
  for (const row of data.dossier.tiers) if (dossier >= row.min) t = row.tier;
  const [floor, cap] = chapterFloorCap(data, chapter, overrides);
  return clamp(t, floor, cap);
}

export function chapterFloorCap(data: AgencyData, chapter: number, overrides: Record<string, [number, number]> = {}): [number, number] {
  const key = String(chapter);
  if (overrides[key]) return overrides[key]!;
  const fc = data.dossier.chapter_floor_cap;
  if (fc[key]) return fc[key]!;
  const keys = Object.keys(fc).map(Number).sort((a, b) => a - b);
  return chapter < keys[0]! ? fc[String(keys[0])]! : fc[String(keys[keys.length - 1])]!;
}

function refreshTier(s: AgencyState, ctx: AgencyContext): void {
  const next = tierFromDossier(ctx.data, s.dossier, s.chapter, s.chapter_overrides);
  if (next !== s.tier) {
    const prev = s.tier;
    s.tier = next;
    emit(ctx, 'agency.tier_changed', { tier: next, previous: prev, dossier: s.dossier, chapter: s.chapter });
  }
}

/** Dossier is a ratchet: negative deltas are ignored. */
export function addDossier(s: AgencyState, ctx: AgencyContext, delta: number): void {
  if (!(delta > 0)) return;
  s.dossier += delta;
  refreshTier(s, ctx);
}

export function setChapter(s: AgencyState, ctx: AgencyContext, chapter: number, override?: [number, number]): void {
  s.chapter = chapter;
  if (override) s.chapter_overrides[String(chapter)] = [override[0], override[1]];
  refreshTier(s, ctx);
}

export function trailOf(s: AgencyState, region: string): number {
  return s.trail[canonicalRegion(region)] ?? 0;
}

/** Add Trail to a region (0..100). Returns the applied delta. */
export function addTrail(s: AgencyState, ctx: AgencyContext, region: string, delta: number, source = 'effect'): number {
  const rid = canonicalRegion(region);
  const { min, max } = ctx.data.trail;
  const before = s.trail[rid] ?? 0;
  const after = clamp(before + delta, min, max);
  s.trail[rid] = after;
  if (after !== before) emit(ctx, 'agency.trail_changed', { region: rid, trail: after, delta: after - before, source });
  return after - before;
}

export type HeatSource =
  | 'wire_home'
  | 'signet_credit'
  | 'fresh_notes_spent'
  | 'recognised_unsilenced'
  | 'photographed'
  | 'upper_hotel_night'
  | 'ht_passenger_ride'
  | 'rob_ht_property'
  | 'newspaper_well_spoken_bandit'
  | 'escape_capture'
  | 'kill_agent'
  | 'hurt_agents_encounter'
  | 'single_purchase'
  | 'fine_horse_town_visit'
  | 'family_lawyers'
  | 'silencing_murder';

export interface HeatArgs {
  region?: string;
  /** wire_home: 0 pocket money, 1 allowance, 2 letter of credit. */
  draft?: 0 | 1 | 2;
  amount_c?: number;
  horse_value_c?: number;
  /** Telegraph office for agent teams (letter of credit, family lawyers). */
  telegraph?: { id: string; pos: { x: number; y: number; z: number } };
}

/** Regions open in the current chapter (DECISIONS D51): "every region" sources only reach these. */
export function openRegions(s: AgencyState, ctx: AgencyContext): string[] {
  return ctx.ports.world.regions().map(canonicalRegion).filter((r) => regionOpen(r, s.chapter));
}

/** Disguise kit worn: Trail gain x0.7 (9.3). */
function gainMult(ctx: AgencyContext): number {
  return ctx.ports.player.disguise() !== 'none' ? ctx.data.reducers.disguise_trail_gain_mult : 1;
}
/** Grime >= 60: photographs and recognition x0.5 (9.3). */
function grimeMult(ctx: AgencyContext): number {
  return ctx.ports.player.grime() >= ctx.data.reducers.grime_threshold ? ctx.data.reducers.grime_recognition_mult : 1;
}

/**
 * Apply a heat source (9.2). Trail goes to the player's region unless `args.region` says otherwise.
 * Returns follow-ups (Field Office dispatches are requested through the spawn port directly).
 */
export function heat(s: AgencyState, ctx: AgencyContext, source: HeatSource, args: HeatArgs = {}): AgencyResult {
  const res = emptyAgencyResult();
  const hs = ctx.data.heat_sources;
  const pos = ctx.ports.player.pos();
  const rid = canonicalRegion(args.region ?? ctx.ports.world.regionAt(pos));
  const now = ctx.ports.clock.now();
  const g = gainMult(ctx);
  const trail = (n: number) => addTrail(s, ctx, rid, n * g, source);
  switch (source) {
    case 'wire_home': {
      const d = args.draft ?? 0;
      trail(hs.wire_home.trail[d]);
      addDossier(s, ctx, hs.wire_home.dossier[d]);
      if (d === 2 && args.telegraph) dispatchFieldOffice(s, ctx, args.telegraph, 'letter_of_credit');
      break;
    }
    case 'signet_credit': {
      const amt = args.amount_c ?? 0;
      trail(hs.signet_credit.trail_base + Math.floor(amt / 1000) * hs.signet_credit.trail_per_1000c);
      addDossier(s, ctx, hs.signet_credit.dossier);
      s.ledger_marks = [...s.ledger_marks.filter((t) => now - t < 7 * DAY), now];
      const need = Number(ctx.data.archetypes['accountant']?.['trigger_ledger_marks'] ?? 3);
      if (s.ledger_marks.length >= need && !s.director.accountant_due) {
        s.director.accountant_due = true;
        emit(ctx, 'agency.accountant_due', { region: rid });
      }
      break;
    }
    case 'fresh_notes_spent': {
      s.fresh_notes_acc_c += args.amount_c ?? 0;
      const per = hs.fresh_notes_per_10000c.trail;
      const units = Math.floor(s.fresh_notes_acc_c / 10000);
      s.fresh_notes_acc_c -= units * 10000;
      if (units > 0) trail(units * per);
      break;
    }
    case 'recognised_unsilenced':
      trail(hs.recognised_unsilenced.trail * grimeMult(ctx));
      addDossier(s, ctx, hs.recognised_unsilenced.dossier);
      break;
    case 'photographed': {
      trail(hs.photographed.trail * grimeMult(ctx));
      addDossier(s, ctx, hs.photographed.dossier);
      const days = Number(ctx.data.archetypes['photographer']?.['likeness_game_days'] ?? 7);
      s.likeness_until[rid] = now + days * DAY;
      break;
    }
    case 'upper_hotel_night':
      trail(hs.upper_hotel_night.trail);
      break;
    case 'ht_passenger_ride':
      trail(hs.ht_passenger_ride.trail);
      addDossier(s, ctx, hs.ht_passenger_ride.dossier);
      break;
    case 'rob_ht_property':
      trail(hs.rob_ht_property.trail);
      addDossier(s, ctx, hs.rob_ht_property.dossier);
      break;
    case 'newspaper_well_spoken_bandit':
      for (const r of openRegions(s, ctx)) addTrail(s, ctx, r, hs.newspaper_well_spoken_bandit.trail_all_regions * g, source);
      addDossier(s, ctx, hs.newspaper_well_spoken_bandit.dossier);
      break;
    case 'escape_capture':
      trail(hs.escape_capture.trail);
      addDossier(s, ctx, hs.escape_capture.dossier);
      break;
    case 'kill_agent':
      trail(hs.kill_agent.trail);
      addDossier(s, ctx, hs.kill_agent.dossier);
      break;
    case 'hurt_agents_encounter':
      addDossier(s, ctx, hs.hurt_agents_encounter.dossier);
      break;
    case 'single_purchase':
      if ((args.amount_c ?? 0) >= 20000) {
        trail(hs.single_purchase_ge_20000c.trail);
        addDossier(s, ctx, hs.single_purchase_ge_20000c.dossier);
      }
      break;
    case 'fine_horse_town_visit':
      if ((args.horse_value_c ?? 0) >= hs.fine_horse_town_visit.horse_value_min_c) trail(hs.fine_horse_town_visit.trail);
      break;
    case 'family_lawyers':
      for (const r of openRegions(s, ctx)) addTrail(s, ctx, r, hs.family_lawyers.trail_all_regions, source);
      addDossier(s, ctx, hs.family_lawyers.dossier);
      if (args.telegraph) dispatchFieldOffice(s, ctx, args.telegraph, 'family_lawyers');
      break;
    case 'silencing_murder':
      trail(SILENCING_MURDER_TRAIL);
      break;
  }
  return res;
}

/** A Field Office pair to a telegraph office (letter of credit, family lawyers): arrives in 5 real minutes. */
export function dispatchFieldOffice(s: AgencyState, ctx: AgencyContext, telegraph: { id: string; pos: { x: number; y: number; z: number } }, why: string): void {
  const rid = canonicalRegion(ctx.ports.world.regionAt(telegraph.pos));
  const player = ctx.ports.player.pos();
  const origins = ctx.ports.world.spawnOrigins(rid).filter((o) => distance(o.pos, player) >= 120 && !ctx.ports.perception.inPlayerView(o.pos));
  origins.sort((a, b) => distance(a.pos, telegraph.pos) - distance(b.pos, telegraph.pos));
  const o = origins[0];
  const req: SpawnRequest = {
    id: nextId(s, 'agency_field_office'),
    faction: 'agency',
    region: rid,
    origin: o ? { id: o.id, kind: o.kind, pos: { ...o.pos } } : { id: 'off_map_rail', kind: 'rail_station', pos: { ...telegraph.pos } },
    members: [
      { role: 'netman', archetype: 'plunkett_netman', squad_role: 'talker', count: 1, mounted: false, tool: 'throw_net' },
      { role: 'netman', archetype: 'plunkett_netman', squad_role: 'netter', count: 1, mounted: false, tool: 'throw_net' },
    ],
    squad_template: 'plunkett_netman_pair',
    lethal: false,
    orders: { kind: 'collect_at_telegraph', target: { ...telegraph.pos }, nonlethal: true, hints: [why, 'polite'] },
    meta: { eta_s: FIELD_OFFICE_ETA_S, telegraph_id: telegraph.id, deferred_origin: !o },
  };
  ctx.ports.spawn.request(req);
  emit(ctx, 'agency.field_office_dispatched', { request: req, eta_s: FIELD_OFFICE_ETA_S });
}

/**
 * Continuous Trail changes over `dtGame` game seconds: decay 12/day (x2 for regions he is not in, x0.5 on home
 * turf, x2 while in camp), informants, Grand Terminus +2/h and an `upper` outfit in public +1/h.
 */
export function trailTimeStep(s: AgencyState, ctx: AgencyContext, dtGame: number): void {
  if (dtGame <= 0) return;
  const { data, ports } = ctx;
  const pos = ports.player.pos();
  const here = canonicalRegion(ports.world.regionAt(pos));
  const camp = ports.world.campPos();
  const inCamp = camp !== null && distance(camp, pos) <= ctx.data.director.camp_exclusion_radius_m;
  const now = ports.clock.now();
  for (const rid of Object.keys(s.trail)) {
    let mult = 1;
    if (rid !== here) mult *= data.trail.decay_mult_other_region;
    if (data.trail.home_turf_regions.includes(rid)) mult *= data.trail.decay_mult_home_turf;
    if (inCamp) mult *= data.trail.camp_decay_mult;
    const v = s.trail[rid]!;
    if (v > 0) s.trail[rid] = Math.max(data.trail.min, v - data.trail.decay_per_game_day * mult * (dtGame / DAY));
  }
  for (const inf of s.informants) {
    const span = Math.max(0, Math.min(dtGame, inf.until - (now - dtGame)));
    if (span > 0) s.trail[inf.region] = Math.max(0, (s.trail[inf.region] ?? 0) - inf.per_game_s * span);
  }
  s.informants = s.informants.filter((i) => i.until > now);
  const hourly = (key: string, perHour: number, on: boolean) => {
    if (!on) return;
    s.hourly_acc[key] = (s.hourly_acc[key] ?? 0) + (perHour * dtGame) / 3600;
    const whole = Math.floor(s.hourly_acc[key]!);
    if (whole >= 1) {
      s.hourly_acc[key]! -= whole;
      addTrail(s, ctx, here, whole * gainMult(ctx), key);
    }
  };
  hourly('grand_terminus', data.heat_sources.grand_terminus_per_game_h.trail, ports.player.inGrandTerminus());
  hourly('upper_outfit', data.heat_sources.upper_outfit_public_per_game_h.trail, ports.player.upperOutfit() && !inCamp);
}

// ---------------------------------------------------------------- reducers (9.3)

export type ReducerResult = { ok: true; result: AgencyResult } | { ok: false; reason: string };

/** Decoy Wire ($5 at a telegraph): move 30 Trail from his region to another; once per game day. */
export function decoyWire(s: AgencyState, ctx: AgencyContext, toRegion: string): ReducerResult {
  const r = ctx.data.reducers.decoy_wire;
  const day = gameDay(ctx.ports.clock.now());
  if (s.decoy_day === day) return { ok: false, reason: 'once_per_game_day' };
  if (ctx.ports.money.cashC() < r.cost_c) return { ok: false, reason: 'cannot_afford' };
  const here = canonicalRegion(ctx.ports.world.regionAt(ctx.ports.player.pos()));
  if (canonicalRegion(toRegion) === here) return { ok: false, reason: 'same_region' };
  s.decoy_day = day;
  const moved = -addTrail(s, ctx, here, -r.moves_trail, 'decoy_wire');
  addTrail(s, ctx, toRegion, moved, 'decoy_wire');
  const result = emptyAgencyResult();
  result.effects.push({ kind: 'money', cents: -r.cost_c, reason: 'decoy_wire' });
  return { ok: true, result };
}

/** Hire an informant ($10): -20 Trail in a region over one game day. */
export function hireInformant(s: AgencyState, ctx: AgencyContext, region?: string): ReducerResult {
  const r = ctx.data.reducers.informant;
  if (ctx.ports.money.cashC() < r.cost_c) return { ok: false, reason: 'cannot_afford' };
  const rid = canonicalRegion(region ?? ctx.ports.world.regionAt(ctx.ports.player.pos()));
  const span = r.over_game_days * DAY;
  s.informants.push({ region: rid, per_game_s: -r.trail / span, until: ctx.ports.clock.now() + span });
  const result = emptyAgencyResult();
  result.effects.push({ kind: 'money', cents: -r.cost_c, reason: 'informant' });
  return { ok: true, result };
}

/** Return to Sender: mail a hogtied agent from a post office. Trail -15, Dossier +1 (they take it personally). */
export function returnToSender(s: AgencyState, ctx: AgencyContext): ReducerResult {
  const r = ctx.data.reducers.return_to_sender;
  if (s.agents_hogtied_total <= 0) return { ok: false, reason: 'no_hogtied_agent' };
  if (ctx.ports.money.cashC() < r.postage_c) return { ok: false, reason: 'cannot_afford' };
  s.agents_hogtied_total -= 1;
  addTrail(s, ctx, ctx.ports.world.regionAt(ctx.ports.player.pos()), r.trail, 'return_to_sender');
  addDossier(s, ctx, r.dossier);
  const result = emptyAgencyResult();
  result.effects.push({ kind: 'money', cents: -r.postage_c, reason: 'return_to_sender_postage' });
  return { ok: true, result };
}

/** Photographer's likeness: region lawmen and conductors get knows_harrowgate 0.4 for 7 days. */
export function likenessKnowsHarrowgate(s: AgencyState, ctx: AgencyContext, region: string): number {
  const until = s.likeness_until[canonicalRegion(region)];
  return until !== undefined && ctx.ports.clock.now() < until ? Number(ctx.data.archetypes['photographer']?.['likeness_knows_harrowgate'] ?? 0.4) : 0;
}

/** Signet credit frozen in a region (after an Accountant), 7 days. */
export function signetFrozen(s: AgencyState, ctx: AgencyContext, region: string): boolean {
  const until = s.signet_frozen_until[canonicalRegion(region)];
  return until !== undefined && ctx.ports.clock.now() < until;
}

export function freezeSignet(s: AgencyState, ctx: AgencyContext, region: string): void {
  const days = Number(ctx.data.archetypes['accountant']?.['signet_freeze_game_days'] ?? 7);
  s.signet_frozen_until[canonicalRegion(region)] = ctx.ports.clock.now() + days * DAY;
}
