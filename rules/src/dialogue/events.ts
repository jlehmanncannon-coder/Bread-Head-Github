/** Events the dialogue area announces on the core EventBus. */
import type { Effect } from '../core';
import type { DialPlacement } from './dial';
import type { DeliveredLine, FlagChange, Tone, WriterTag } from './types';

export interface PresentedOption {
  key: string;
  /** Script label text, when the source is a writers' block. */
  label?: string;
  /** Line id of the option text, when the source is mission data. */
  textId?: string;
  tone?: Tone;
  tag?: WriterTag;
  placement: DialPlacement;
  /** Picking it fires a Reflex first (POSH options with a slip id). */
  reflex?: string;
}

export interface PresentedChoice {
  dialogueId: string;
  choiceId: string;
  /** Display-only prompt (scripts) or the prompt line just played (mission data). */
  prompt: DeliveredLine | null;
  options: PresentedOption[];
  /** Keys hidden by their condition (for debugging and QA). */
  hidden: string[];
  /** 0 = no fuse. */
  timer_s: number;
  /** The option taken when the fuse runs out. */
  defaultKey: string | null;
  missionId?: string;
}

/**
 * Event names follow docs/INTERFACES.md section 2 (`choice.made` with `{choice_id, option_key}`); payload keys are
 * snake_case like the names INTERFACES.md gives. Extra keys are additions.
 */
declare module '../core/events' {
  interface RuleEvents {
    'dialogue.line': { dialogue_id: string; line: DeliveredLine; mission_id?: string };
    'choice.presented': { dialogue_id: string; choice_id: string; choice: PresentedChoice; mission_id?: string };
    'choice.made': {
      choice_id: string;
      option_key: string;
      dialogue_id: string;
      timed_out: boolean;
      effects: Effect[];
      flags: FlagChange[];
      witnesses_present: string[];
      mission_id?: string;
    };
    'dialogue.ended': { dialogue_id: string; goto: string | null; mission_id?: string };
  }
}
