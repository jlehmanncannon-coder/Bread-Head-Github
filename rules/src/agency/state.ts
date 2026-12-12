/**
 * Agency state (design 18.1 "Agency": Trail per region, Dossier, capture_count, ledger marks, sympathiser, letters).
 * Plain JSON; helpers mutate it and announce changes.
 */
import { Rng, type Effect, type EventBus, type GameTime, type Vec3 } from '../core';
import type { CourtesyScenario } from './courtesy';
import type { AgencyData } from './data';
import type { AgencyPorts } from './ports';
import './events';

export type EncounterType =
  | 'courier'
  | 'netman'
  | 'roper'
  | 'bolas_man'
  | 'bloodhound_handler'
  | 'old_friend'
  | 'apothecary'
  | 'accountant'
  | 'photographer'
  | 'train_boarding'
  | 'impostor'
  | 'trap'
  | 'special_delivery'
  | 'field_office';

export type EncounterPhase = 'shadowing' | 'approach' | 'ambush' | 'snatch' | 'ended';

export interface AgencyEncounter {
  id: string;
  type: EncounterType;
  region: string;
  context: string;
  phase: EncounterPhase;
  started_real_s: number;
  request_ids: string[];
  shadow_s: number;
  unseen_s: number;
  next_bureaucracy_real_s: number;
  hurt_counted: boolean;
  agents_hogtied: number;
  lethal: boolean;
  /** WARM small talk buys 10 s. */
  chat_until_real_s: number;
  trap_id: string | null;
  /** Gang members saw something during this encounter (for one Cover deed per kind). */
  gang_saw: string[];
  /** Agents downed or killed (AI j.4: withdraw after 2, then return). */
  downed: number;
  /** Seconds without progress in the snatch (D50: agents give up after 180 s). */
  stalemate_s: number;
}

export interface TrapSite {
  id: string;
  trap: string;
  pos: Vec3;
  region: string;
  tell: string;
  springs: string;
  request_id: string;
  armed_real_s: number;
}

/** A restraint is named by the tool id that applied it (agency.json `tools`). */
export type RestraintKind = string;

export interface SnareState {
  value: number;
  /** Active restraint; `left_s` null = until released (lasso, grapple). */
  restraint: { kind: RestraintKind; left_s: number | null } | null;
  drowsy_left_s: number;
  /** Snare per second while Drowsy (from the tool that caused it). */
  drowsy_rate: number;
  /** Bagged animation running (s left), or null. */
  bagged_left_s: number | null;
  last_struggle_real_s: number;
  knife_ready_real_s: number;
  /** No new restraint may start until then (AI j.4: 1.0 s of immunity after any restraint ends). */
  restraint_immune_until_real_s: number;
  last_emitted: number;
}

export interface Parcel {
  id: string;
  post_office_id: string;
  region: string;
  weapons: { id: string; value_c: number }[];
  outfit_id: string | null;
  fee_c: number;
  available_t: GameTime;
  collected: boolean;
}

export interface CaptureState {
  capture_number: number;
  region: string;
  reason: CaptureReason;
  scenario: CourtesyScenario;
  weapons: { id: string; value_c: number }[];
  outfit_id: string | null;
  capture_pos: Vec3;
  gang_witnesses: string[];
  started_t: GameTime;
}

export type CaptureReason = 'bagged' | 'voluntary' | 'knocked_flat' | 'jail_interception' | 'hunters_agency_hired' | 'story';

export interface AgencyState {
  version: 1;
  rng: number;
  seq: number;
  trail: Record<string, number>;
  /** Ratchet: never decreases. */
  dossier: number;
  tier: number;
  chapter: number;
  /** Story overrides of [floor, cap] per chapter. */
  chapter_overrides: Record<string, [number, number]>;
  ledger_marks: GameTime[];
  signet_frozen_until: Record<string, GameTime>;
  likeness_until: Record<string, GameTime>;
  decoy_day: number | null;
  informants: { region: string; per_game_s: number; until: GameTime }[];
  /** Fresh-notes cents spent but not yet worth a Trail point. */
  fresh_notes_acc_c: number;
  /** Fractional per-game-hour sources (Grand Terminus, upper outfit). */
  hourly_acc: Record<string, number>;
  last_t: GameTime | null;
  director: {
    next_check_real_s: number | null;
    last_end_real_s: number | null;
    last_type: string | null;
    last_trap: string | null;
    accountant_due: boolean;
    encounters_started: number;
  };
  encounter: AgencyEncounter | null;
  trap: TrapSite | null;
  snare: SnareState;
  capture_count: number;
  sympathy: number;
  last_complications: string[];
  last_modules: string[];
  capture: CaptureState | null;
  parcels: Parcel[];
  society_stories: { due_t: GameTime; gossip: number; reason: string }[];
  letters: string[];
  invitations: number;
  agents_hogtied_total: number;
}

export interface AgencyDifficulty {
  /** 21.2 Pursuit slider: encounter chance. Greenhorn 0.6, Hand 1.0, Old Hand / Purist 1.4. */
  pursuit: number;
  /** Snare gain: 0.8 / 1.0 / 1.15 / 1.15. */
  snare_gain: number;
}

export const DIFFICULTY_PRESETS: Record<'greenhorn' | 'hand' | 'old_hand' | 'purist', AgencyDifficulty> = {
  greenhorn: { pursuit: 0.6, snare_gain: 0.8 },
  hand: { pursuit: 1.0, snare_gain: 1.0 },
  old_hand: { pursuit: 1.4, snare_gain: 1.15 },
  purist: { pursuit: 1.4, snare_gain: 1.15 },
};

export interface AgencyContext {
  data: AgencyData;
  ports: AgencyPorts;
  bus?: EventBus;
  difficulty?: AgencyDifficulty;
  /** World seed for the `capture_car` stream. */
  world_seed: number;
}

export interface DeedRequest {
  deed_type: string;
  target: string | null;
  pos: Vec3;
  tags: string[];
  /** Gang members who saw it (for Cover). */
  witnesses?: string[];
}

export interface AgencyResult {
  effects: Effect[];
  deeds: DeedRequest[];
}

export const emptyAgencyResult = (): AgencyResult => ({ effects: [], deeds: [] });

export function mergeResult(into: AgencyResult, from: AgencyResult): AgencyResult {
  into.effects.push(...from.effects);
  into.deeds.push(...from.deeds);
  return into;
}

export function createAgencyState(seed: number, chapter = 1): AgencyState {
  return {
    version: 1,
    rng: new Rng(seed).state,
    seq: 0,
    trail: {},
    dossier: 0,
    tier: 1,
    chapter,
    chapter_overrides: {},
    ledger_marks: [],
    signet_frozen_until: {},
    likeness_until: {},
    decoy_day: null,
    informants: [],
    fresh_notes_acc_c: 0,
    hourly_acc: {},
    last_t: null,
    director: { next_check_real_s: null, last_end_real_s: null, last_type: null, last_trap: null, accountant_due: false, encounters_started: 0 },
    encounter: null,
    trap: null,
    snare: { value: 0, restraint: null, drowsy_left_s: 0, drowsy_rate: 8, bagged_left_s: null, last_struggle_real_s: -1e9, knife_ready_real_s: -1e9, restraint_immune_until_real_s: -1e9, last_emitted: 0 },
    capture_count: 0,
    sympathy: 0,
    last_complications: [],
    last_modules: [],
    capture: null,
    parcels: [],
    society_stories: [],
    letters: [],
    invitations: 0,
    agents_hogtied_total: 0,
  };
}

export function nextId(s: AgencyState, prefix: string): string {
  s.seq += 1;
  return `${prefix}_${s.seq}`;
}

export function withRng<T>(s: AgencyState, fn: (rng: Rng) => T): T {
  const rng = new Rng(1);
  rng.state = s.rng;
  const out = fn(rng);
  s.rng = rng.state;
  return out;
}

export function emit(ctx: AgencyContext, type: string, payload: unknown): void {
  ctx.bus?.emit(type, payload);
}
