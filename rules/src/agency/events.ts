/** Agency events on the core EventBus (augmenting RuleEvents). All payloads are plain data. */
import type { Vec3 } from '../core';
import type { CourtesyScenario } from './courtesy';
import type { SpawnRequest } from './ports';

declare module '../core/events' {
  interface RuleEvents {
    'agency.tier_changed': { tier: number; previous: number; dossier: number; chapter: number };
    'agency.trail_changed': { region: string; trail: number; delta: number; source: string };
    'agency.encounter_started': { id: string; type: string; region: string; context: string; requests: SpawnRequest[] };
    'agency.encounter_phase': { id: string; phase: string };
    'agency.encounter_ended': { id: string; outcome: string };
    'agency.invitation': { encounter_id: string; text_id: string; n: number };
    'agency.bureaucracy': { encounter_id: string; pause_s: number; topic: string };
    'agency.invoice': { letter_id: string; dossier: number };
    'agency.trap_armed': { id: string; trap: string; pos: Vec3; region: string; tell: string; springs: string };
    'agency.trap_sprung': { id: string; trap: string };
    'agency.snare_changed': { value: number; restraint: string | null; drowsy: boolean; bagged: boolean };
    'agency.plunketted': { region: string };
    'agency.captured': { region: string; capture_count: number; witnesses: string[]; capture_number: number; reason: string };
    'agency.escape_scenario': { scenario: CourtesyScenario };
    'agency.escaped': { region: string; capture_count: number; witnesses: string[]; capture_number: number; route: string; trunk_recovered: boolean };
    'agency.accountant_due': { region: string };
    'agency.field_office_dispatched': { request: SpawnRequest; eta_s: number };
    'agency.snatch_team_aboard': { train_id: string; request: SpawnRequest };
    'agency.plunkett_special': { request: SpawnRequest; eta_s: number };
  }
}

export {};
