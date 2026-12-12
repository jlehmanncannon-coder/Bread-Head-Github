/** Events the missions area announces on the core EventBus. */
import type { Effect } from '../core';
import type { JournalEntry } from './journal';
import type { MissionStatus } from './types';

export type ObjectiveStatus = 'inactive' | 'active' | 'done' | 'failed' | 'missed';

declare module '../core/events' {
  interface RuleEvents {
    mission_available: { missionId: string; at?: string };
    mission_locked: { missionId: string };
    mission_started: { missionId: string; replay: boolean; stageId: string };
    mission_stage_entered: { missionId: string; stageId: string };
    mission_objective_changed: { missionId: string; stageId: string; objectiveId: string; status: ObjectiveStatus; optional: boolean; hudTextId?: string };
    mission_checkpoint: { missionId: string; stageId: string; restart: boolean };
    mission_failed: { missionId: string; failId: string; failTextId: string; stageId: string | null };
    mission_completed: { missionId: string; replay: boolean; embellishments: string[]; rating: number; dimeNovel: boolean; effects: Effect[] };
    mission_abandoned: { missionId: string };
    mission_journal: JournalEntry;
    encounter_started: { instanceId: string; templateId: string; agency: boolean };
    encounter_resolved: { instanceId: string; templateId: string; outcome: string; effects: Effect[] };
    mission_status_changed: { missionId: string; from: MissionStatus; to: MissionStatus };
  }
}
