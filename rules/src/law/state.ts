/**
 * Law state: plain JSON data, saved as-is (design 18.1 "Law"). Helpers here mutate it and announce changes.
 */
import { Rng, type Effect, type EventBus, type GameTime, type Vec3 } from '../core';
import { canonicalRegion, type LawData } from './data';
import type { WantedReason, BountyReason } from './events';
import type { Deed, LawPorts } from './ports';
import './events';

export interface Description {
  outfit: string[];
  horse_coat_id: string | null;
  horse_distinctiveness: number;
}

export interface CrimeRecord {
  incident_id: string;
  crime: string;
  region: string;
  settlement: string | null;
  bounty_c: number;
  identified: boolean;
  t: GameTime;
  description: Description | null;
  /** Masked crime later tied to Cash. */
  linked: boolean;
  cleared: boolean;
}

export interface Poster {
  region: string;
  printed_at: GameTime;
  bounty_c: number;
  doodle: string;
  polite_notice: boolean;
}

export interface ResponderGroup {
  request_id: string;
  role: string;
  alive: number;
  dispatched_real_s: number;
}

export interface PendingDispatch {
  due_real_s: number;
  tier: number;
  attempts: number;
}

export interface Chase {
  lkp: Vec3;
  unseen_s: number;
  out_of_region_s: number;
  groups: ResponderGroup[];
  pending: PendingDispatch[];
  /** Last description roll per lawman (real s). */
  desc_rolls: Record<string, number>;
}

export interface RegionLawState {
  region: string;
  bounty_c: number;
  /** Sum of bounties as added (before growth): the "original value" for the x1.5 growth cap and the lie-low floor. */
  bounty_base_c: number;
  masked_c: number;
  masked_base_c: number;
  tier: number;
  tier_scope: 'town' | 'region' | null;
  tier_settlement: string | null;
  telegraph_due_real_s: number | null;
  /** Last time a crime was reported here (for clean days). */
  last_report_t: GameTime | null;
  crimes: CrimeRecord[];
  poster: Poster | null;
  poster_due_t: GameTime | null;
  /** Posters torn down per settlement. */
  posters_torn: Record<string, number>;
  /** The look lawmen hunt (8.4). */
  wanted_look: Description | null;
  chase: Chase | null;
}

export type IncidentStatus = 'sorry_window' | 'warning' | 'open' | 'reported' | 'unreported' | 'forgiven';

export interface Incident {
  id: string;
  crime: string;
  deed: Deed;
  region: string;
  settlement: string | null;
  identified: boolean;
  bounty_c: number;
  tier_added: number;
  status: IncidentStatus;
  created_t: GameTime;
  created_real_s: number;
  description: Description | null;
  witnesses: string[];
  /** Sorry window end (real s) for accidental hits. */
  sorry_until_real_s?: number;
  /** For no-witness crimes reported by delay (murder_lawman check-in, bank alarm). */
  auto_report_t?: GameTime;
}

export type ReporterState = 'deciding' | 'reporting' | 'confronting' | 'fled' | 'ignored' | 'stopped' | 'arrived' | 'superseded';

export interface Reporter {
  id: string;
  npc_id: string;
  incident_id: string;
  state: ReporterState;
  decide_left_s: number;
  destination: { id: string; kind: string; pos: Vec3; settlement: string | null } | null;
  distance_m: number;
  speed_mps: number;
  speed_mult: number;
  identified: boolean;
  talked_down_failed: boolean;
  /** Where the run started (for the compass position). */
  start: Vec3 | null;
  /** Owner/driver/guard reports that are not ordinary bystanders. */
  kind: 'witness' | 'owner' | 'driver' | 'guards' | 'alarm' | 'check_in';
}

export interface Evidence {
  id: string;
  incident_id: string;
  region: string;
  crime: string;
  bounty_c: number;
  t: GameTime;
  found_t: GameTime | null;
  investigation_until: GameTime | null;
  linked: boolean;
}

export interface SurrenderState {
  hold_s: number;
  region: string | null;
  offered: boolean;
  fine_c: number;
}

export interface HunterGroup {
  id: string;
  region: string;
  tier: string;
  started_real_s: number;
  agency_hired: boolean;
}

export interface HunterCart {
  group_id: string;
  region: string;
  next_struggle_real_s: number;
}

export interface HunterState {
  last_end_real_s: number | null;
  last_won: boolean;
  starts_real_s: number[];
  active: HunterGroup | null;
  skip_next: number;
  cart: HunterCart | null;
  /** When the next group sets up (real s), once every rule passes. */
  scheduled_real_s: number | null;
}

export interface TalkEntry {
  deed_type: string;
  weight: number;
  day: number;
  identified: boolean;
  masked_profile_id: string | null;
  posh: boolean;
  big: boolean;
  /** Settlement it spread from, or null if first-hand. */
  from: string | null;
  /** First-hand entries spread to neighbours once. */
  spread: boolean;
}

export interface LawState {
  version: 1;
  rng: number;
  seq: number;
  regions: Record<string, RegionLawState>;
  incidents: Incident[];
  reporters: Reporter[];
  evidence: Evidence[];
  surrender: SurrenderState;
  alibis: number;
  /** Targets already given their one free "Sorry!" (8.1). */
  sorry_used_on: string[];
  /** Trespass warnings: key -> real s of warning. */
  trespass_warned: Record<string, number>;
  hunters: HunterState;
  town_talk: Record<string, TalkEntry[]>;
  /** Last game day processed by the daily step (04:00 boundary). */
  last_daily_day: number;
  /** Family lawyers uses per chapter. */
  lawyers_used: Record<string, number>;
  /** Settlement the player is in, for the Town Talk pre-alert. */
  prealert_in: string | null;
}

export interface LawDifficulty {
  /** 21.2 Law slider: report speed and responder count. Greenhorn 0.7, Hand 1.0, Old Hand / Purist 1.3. */
  law: number;
}

export interface LawContext {
  data: LawData;
  ports: LawPorts;
  bus?: EventBus;
  difficulty?: LawDifficulty;
  /** The agency's current Tier (jail interception, agency-hired hunters). Integration passes it in. */
  agency_tier?: number;
}

/** A deed this module wants fed back into the deed pipeline (e.g. `menacing_witness`, `jailbreak`). */
export interface DeedRequest {
  deed_type: string;
  target: string | null;
  pos: Vec3;
  tags: string[];
}

export interface LawResult {
  effects: Effect[];
  deeds: DeedRequest[];
}

export const emptyResult = (): LawResult => ({ effects: [], deeds: [] });

export function createLawState(seed: number, gameTime: GameTime = 0): LawState {
  return {
    version: 1,
    rng: new Rng(seed).state,
    seq: 0,
    regions: {},
    incidents: [],
    reporters: [],
    evidence: [],
    surrender: { hold_s: 0, region: null, offered: false, fine_c: 0 },
    alibis: 0,
    sorry_used_on: [],
    trespass_warned: {},
    hunters: { last_end_real_s: null, last_won: false, starts_real_s: [], active: null, skip_next: 0, cart: null, scheduled_real_s: null },
    town_talk: {},
    last_daily_day: dailyIndex(gameTime),
    lawyers_used: {},
    prealert_in: null,
  };
}

/** Index of the "daily" period: days roll over at 04:00 game time (1.2). */
export const dailyIndex = (t: GameTime): number => Math.floor((t - 4 * 3600) / 86400);

export function nextId(s: LawState, prefix: string): string {
  s.seq += 1;
  return `${prefix}_${s.seq}`;
}

/** Run `fn` with the state's saved RNG stream, writing the stream position back. */
export function withRng<T>(s: LawState, fn: (rng: Rng) => T): T {
  const rng = new Rng(1);
  rng.state = s.rng;
  const out = fn(rng);
  s.rng = rng.state;
  return out;
}

export function region(s: LawState, id: string): RegionLawState {
  const rid = canonicalRegion(id);
  let r = s.regions[rid];
  if (!r) {
    r = {
      region: rid,
      bounty_c: 0,
      bounty_base_c: 0,
      masked_c: 0,
      masked_base_c: 0,
      tier: 0,
      tier_scope: null,
      tier_settlement: null,
      telegraph_due_real_s: null,
      last_report_t: null,
      crimes: [],
      poster: null,
      poster_due_t: null,
      posters_torn: {},
      wanted_look: null,
      chase: null,
    };
    s.regions[rid] = r;
  }
  return r;
}

export function emit(ctx: LawContext, type: string, payload: unknown): void {
  ctx.bus?.emit(type, payload);
}

export function lawMult(ctx: LawContext): number {
  return ctx.difficulty?.law ?? 1;
}

/** Change a region's bounty (identified or masked), keeping the $2,000 ledger cap, and announce it. */
export function changeBounty(s: LawState, ctx: LawContext, rid: string, deltaC: number, reason: BountyReason, masked = false, addToBase = deltaC > 0): number {
  const r = region(s, rid);
  const cap = ctx.data.growth.region_cap_c;
  const before = masked ? r.masked_c : r.bounty_c;
  const after = Math.max(0, Math.min(cap, Math.round(before + deltaC)));
  if (masked) {
    r.masked_c = after;
    if (addToBase) r.masked_base_c = Math.min(cap, r.masked_base_c + (after - before));
    if (after === 0) r.masked_base_c = 0;
  } else {
    r.bounty_c = after;
    if (addToBase) r.bounty_base_c = Math.min(cap, r.bounty_base_c + (after - before));
    if (after === 0) r.bounty_base_c = 0;
  }
  if (after !== before) {
    emit(ctx, 'law.bounty_changed', { region: r.region, bounty_c: r.bounty_c, masked_c: r.masked_c, delta_c: after - before, reason });
  }
  return after - before;
}

/** Set a region's Response Tier, clamped by the region cap (and 0 in lawless settlements); announce changes. */
export function setTier(s: LawState, ctx: LawContext, rid: string, tier: number, reason: WantedReason, settlement: string | null = null): void {
  const r = region(s, rid);
  const def = ctx.data.regions[r.region];
  let cap = def ? def.tier_cap : 4;
  if (settlement && def?.quirks.lawless_settlements.includes(settlement)) cap = 0;
  if (ctx.ports.player.onHtTrain()) cap = Math.min(cap, ctx.data.regions['ht_trains']?.tier_cap ?? 3);
  const next = Math.max(0, Math.min(cap, Math.min(4, Math.round(tier))));
  const prev = r.tier;
  if (next === prev) return;
  r.tier = next;
  if (next === 0) {
    r.tier_scope = null;
    r.tier_settlement = null;
    r.telegraph_due_real_s = null;
    if (r.chase) {
      for (const g of r.chase.groups) {
        ctx.ports.spawn.dismiss(g.request_id, reason);
        emit(ctx, 'law.responders_dismissed', { region: r.region, request_id: g.request_id, reason });
      }
    }
    r.chase = null;
    if (s.surrender.region === r.region) s.surrender = { hold_s: 0, region: null, offered: false, fine_c: 0 };
  }
  emit(ctx, 'law.tier_changed', { region: r.region, tier: next, bounty_c: r.bounty_c, previous: prev, reason, scope: r.tier_scope, settlement: r.tier_settlement });
}

export function currentDescription(ports: LawPorts): Description {
  const h = ports.player.horse();
  return { outfit: ports.player.outfit().slice(0, 3), horse_coat_id: h?.coat_id ?? null, horse_distinctiveness: h?.distinctiveness ?? 0 };
}
