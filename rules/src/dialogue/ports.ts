/** What the dialogue runtime needs from outside. Integration (or the missions runtime) supplies these. */
import type { EffectSink, EventBus } from '../core';
import type { LineTiming } from './lines';
import type { DeliveredLine, FlagChange, Tone, WriterTag } from './types';

export interface DialogueEnv {
  /** Evaluate a condition string (missions' Rail DSL, writer mode for scripts). */
  test(expr: string): boolean;
  /** Is this witness/role present and in earshot right now? Default: everyone listed is present. */
  isPresent?(who: string): boolean;
  /** Player's cash in cents, to cap spending options ("money_usd is capped by what the player has"). */
  cash_c?(): number;
  /** Map a cast role or character id to the member id used by Hunch and loyalty Effects. Default: identity. */
  memberFor?(roleOrId: string): string;
  /** Standing changes leave here. */
  sink: EffectSink;
  bus?: EventBus;
  /**
   * Flag changes. Missions keep mission-scoped flags themselves. Without this hook, global flags leave
   * as `flag` Effects and mission-scoped flags are kept on the session.
   */
  setFlag?(change: FlagChange): void;
  /** Every delivered line, e.g. to Director.playLine. */
  onLine?(line: DeliveredLine): void;
  /** Text for line ids (mission data lines carry only ids). Improves duration estimates. */
  lineText?(lineId: string): { text: string; speaker?: string } | undefined;
  timing?: LineTiming;
  /**
   * How a writers' `cover` delta leaves: "hunch" (default, DECISIONS D21: one `hunch` Effect per present
   * witness, delta = -cover) or "meter" (one bare `cover` Effect).
   */
  coverMode?: 'meter' | 'hunch';
  /**
   * True once the story flag `global.cover_retired` is set (end of Chapter 5). Then Cover and Hunch deltas are
   * dropped and `trust` deltas apply; before it, `trust` deltas are dropped. Omit to apply everything.
   */
  coverRetired?(): boolean;
  /** Writers' tag to dial tone. */
  tagTones?: Record<WriterTag, Tone>;
  /** honor.json interaction.hard_dwell_s. */
  hard_dwell_s?: number;
  /** Advance lines automatically when their estimated duration has passed (default true). */
  autoAdvance?: boolean;
  /** Mission id, stamped on events. */
  missionId?: string;
  /** The speaker name used for Cash's own option lines in scripts (default "CASH"). */
  playerSpeaker?: string;
  /** The role that is the player in mission data (default "player"); never Hunch-gated. */
  playerRole?: string;
}
