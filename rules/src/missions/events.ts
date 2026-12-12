/** Events the missions area announces on the core EventBus. */
import type { Effect } from '../core';
import type { JournalEntry } from './journal';
import type { MissionStatus } from './types';

export type ObjectiveStatus = 'inactive' | 'active' | 'done' | 'failed' | 'missed';

/**
 * Names follow docs/INTERFACES.md section 2 where it names them (`mission.stage` {mission_id, stage_id},
 * `mission.complete` {mission_id, ...}); the rest use the same `area.thing` style and snake_case payloads.
 */
declare module '../core/events' {
  interface RuleEvents {
    'mission.available': { mission_id: string; at?: string };
    'mission.locked': { mission_id: string };
    'mission.started': { mission_id: string; replay: boolean; stage_id: string };
    'mission.stage': { mission_id: string; stage_id: string };
    'mission.objective': { mission_id: string; stage_id: string; objective_id: string; status: ObjectiveStatus; optional: boolean; hud_text_id?: string };
    'mission.checkpoint': { mission_id: string; stage_id: string; restart: boolean };
    'mission.failed': { mission_id: string; fail_id: string; fail_text_id: string; stage_id: string | null };
    'mission.complete': { mission_id: string; replay: boolean; embellishments: string[]; rating: number; dime_novel: boolean; effects: Effect[] };
    'mission.abandoned': { mission_id: string };
    'mission.status': { mission_id: string; from: MissionStatus; to: MissionStatus };
    'mission.journal': JournalEntry;
    'encounter.started': { instance_id: string; template_id: string; agency: boolean };
    'encounter.resolved': { instance_id: string; template_id: string; outcome: string; effects: Effect[] };
  }
}
