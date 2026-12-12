/** Law events on the core EventBus (augmenting RuleEvents). All payloads are plain data. */
import type { Vec3 } from '../core';
import type { SpawnRequest } from './ports';

export type WantedReason = 'report' | 'telegraph' | 'escaped' | 'surrendered' | 'jailed' | 'cleared' | 'death' | 'capture' | 'bribe' | 'effect' | 'escalated';
export type BountyReason =
  | 'report'
  | 'growth'
  | 'lie_low'
  | 'paid'
  | 'fine'
  | 'bribe'
  | 'alibi'
  | 'jail'
  | 'family_lawyers'
  | 'death_fees'
  | 'agency'
  | 'linked'
  | 'effect'
  | 'cap';

declare module '../core/events' {
  interface RuleEvents {
    'law.crime_witnessed': { incident_id: string; crime: string; region: string; witnesses: string[]; identified: boolean };
    'law.sorry_window': { incident_id: string; target: string; window_s: number };
    'law.forgiven': { incident_id: string; reason: 'sorry' | 'accident' };
    'law.trespass_warning': { key: string; warning_s: number };
    'law.reporter_started': { reporter_id: string; npc_id: string; incident_id: string; destination: Vec3; destination_kind: string; eta_s: number };
    'law.witness_confronts': { npc_id: string; incident_id: string };
    'law.reporter_stopped': { reporter_id: string; npc_id: string; method: string; success: boolean };
    'law.report_arrived': { region: string; tier: number; bounty_c: number; incident_id: string; crime: string; settlement: string | null; identified: boolean; crime_bounty_c: number };
    'law.tier_changed': { region: string; tier: number; bounty_c: number; previous: number; reason: WantedReason; scope: 'town' | 'region' | null; settlement: string | null };
    'law.bounty_changed': { region: string; bounty_c: number; masked_c: number; delta_c: number; reason: BountyReason };
    'law.responders_dispatched': { region: string; tier: number; request: SpawnRequest };
    'law.responders_dismissed': { region: string; request_id: string; reason: string };
    'law.player_spotted': { region: string; pos: Vec3 };
    'law.surrender_progress': { held_s: number; need_s: number };
    'law.surrendered': { region: string; tier: number; ceasefire_s: number; options: ('fine' | 'jail')[]; fine_c: number };
    'law.jailed': { region: string; settlement: string | null; cash_cost_c: number; game_days: number; options: string[] };
    'law.agency_interception': { region: string; settlement: string | null };
    'law.link': { region: string; text: string; bounty_c: number; kind: 'masked' | 'investigation' };
    'law.investigation_started': { evidence_id: string; region: string; crime: string; until: number };
    'law.poster_printed': { region: string; bounty_c: number; doodle: string; polite_notice: boolean };
    'law.hunters_dispatched': { region: string; tier: string; request: SpawnRequest; agency_hired: boolean };
    'law.hunters_resolved': { group_id: string; outcome: string };
    'law.prealert': { settlement: string };
  }
}

export {};
