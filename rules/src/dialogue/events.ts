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

declare module '../core/events' {
  interface RuleEvents {
    dialogue_line_started: { dialogueId: string; line: DeliveredLine; missionId?: string };
    dialogue_choice_presented: PresentedChoice;
    dialogue_choice_made: {
      dialogueId: string;
      choiceId: string;
      optionKey: string;
      timedOut: boolean;
      effects: Effect[];
      flags: FlagChange[];
      witnessesPresent: string[];
      missionId?: string;
    };
    dialogue_ended: { dialogueId: string; goto: string | null; missionId?: string };
  }
}
