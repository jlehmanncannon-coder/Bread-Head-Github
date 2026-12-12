/** Mission data types, mirroring data/systems/mission_schema.json (design/systems.md 17 and 24.1). */
import type { Deltas, DialogueTree } from '../dialogue';

export type MissionType = 'story' | 'gang_job' | 'stranger' | 'systemic' | 'capture';

export type ObjectiveType =
  | 'goto'
  | 'follow'
  | 'escort'
  | 'ride_with'
  | 'talk'
  | 'palaver'
  | 'collect'
  | 'deliver'
  | 'kill'
  | 'subdue'
  | 'defend'
  | 'survive'
  | 'stealth'
  | 'use'
  | 'wait'
  | 'disguise'
  | 'reflex'
  | 'minigame'
  | 'dialogue'
  | 'escape_area'
  | 'lose_pursuit'
  | 'custom';

export const OBJECTIVE_TYPES: readonly ObjectiveType[] = [
  'goto', 'follow', 'escort', 'ride_with', 'talk', 'palaver', 'collect', 'deliver', 'kill', 'subdue', 'defend',
  'survive', 'stealth', 'use', 'wait', 'disguise', 'reflex', 'minigame', 'dialogue', 'escape_area', 'lose_pursuit', 'custom',
];

export type ActionVerb =
  | 'set_var'
  | 'inc_var'
  | 'spawn'
  | 'despawn'
  | 'say'
  | 'scene'
  | 'objective_add'
  | 'objective_complete'
  | 'objective_fail'
  | 'stage_goto'
  | 'checkpoint'
  | 'hud_text'
  | 'music'
  | 'delta'
  | 'slip'
  | 'agency_encounter'
  | 'law_alert'
  | 'give_item'
  | 'take_item'
  | 'set_outfit'
  | 'timer_start'
  | 'timer_stop'
  | 'camera'
  | 'fade'
  | 'fail'
  | 'complete'
  | 'embellish'
  | 'dialogue'
  | 'set_flag'
  | 'clear_flag';

export interface CastMember {
  role: string;
  bind?: string;
  spawn_at?: string;
  essential?: boolean;
  count?: number;
  knows_harrowgate?: number;
  tags?: string[];
}

export interface ObjectiveSpec {
  id: string;
  type: ObjectiveType;
  params?: Record<string, unknown>;
  hud_text_id?: string;
  optional?: boolean;
  timer_s?: number;
}

export interface ActionSpec {
  do: ActionVerb;
  [param: string]: unknown;
}

export interface TriggerSpec {
  id: string;
  when: string;
  once?: boolean;
  do: ActionSpec[];
}

export interface StageSpec {
  id: string;
  checkpoint?: boolean;
  objectives_mode?: 'all' | 'any' | 'sequence';
  objectives: ObjectiveSpec[];
  on_enter?: ActionSpec[];
  on_complete?: ActionSpec[];
  triggers?: TriggerSpec[];
  next?: string | null;
}

export interface EmbellishmentSpec {
  id: string;
  name_id: string;
  when: string;
  evaluate?: 'on_complete' | 'continuous';
  reward?: string;
}

export interface MissionData {
  schema_version: 1;
  id: string;
  meta: {
    title_id: string;
    chapter: number;
    type: MissionType;
    giver_role?: string;
    region?: string;
    no_agency?: boolean;
    no_slips?: boolean;
    music?: string;
    summary?: string;
    placeholders?: string[];
  };
  cast: CastMember[];
  requirements?: string[];
  start: { when: string; at?: string; prompt_line_id?: string };
  vars?: Record<string, number | boolean | string>;
  stages: StageSpec[];
  dialogues: DialogueTree[];
  fail_states?: { id: string; when: string; fail_text_id: string }[];
  rewards: { cash_c?: number; kitty_c?: number; items?: string[]; unlocks?: string[]; known_take?: boolean };
  deltas?: Deltas;
  embellishments: EmbellishmentSpec[];
  replay?: { allowed?: boolean; sandboxed?: boolean };
  capture_override?: Record<string, unknown>;
}

/** 17.5: LOCKED -> AVAILABLE -> ACTIVE <-> FAILED_CARD -> ... -> COMPLETED. */
export type MissionStatus = 'locked' | 'available' | 'active' | 'failed_card' | 'completed';
