/**
 * Shared dialogue types. Two authoring formats feed one runtime:
 *  - the writers' `choice` blocks in mission scripts (story/bible.md section 10), and
 *  - the systems doc's dialogue trees inside mission JSON (design/systems.md 17.6).
 * Both are normalised into a `DialogueGraph` (see graph.ts) that the runtime walks.
 */
import type { Effect } from '../core';

/** Brim Dial tones (design/systems.md 4.1, 17.6). */
export type Tone = 'warm' | 'wry' | 'hard' | 'cool' | 'ask' | 'posh';
export const TONES: readonly Tone[] = ['warm', 'wry', 'hard', 'cool', 'ask', 'posh'];

/** Writers' rhetorical tags (story/bible.md section 10). */
export type WriterTag = 'blame' | 'deflect' | 'half_truth' | 'confess' | 'rough' | 'refined' | 'kind' | 'cruel';
export const WRITER_TAGS: readonly WriterTag[] = ['blame', 'deflect', 'half_truth', 'confess', 'rough', 'refined', 'kind', 'cruel'];

/** The effects map of a writers' option, exactly as written (all keys optional). */
export interface WriterEffects {
  cover?: number;
  honor?: number;
  trust?: number;
  money_usd?: number;
  flags_set?: string[];
  loyalty?: Record<string, number>;
}

/** One option of a writers' choice block, after validation. Field names follow the bible. */
export interface WriterOption {
  key: string;
  label: string;
  tag?: WriterTag;
  line: string;
  reply: string[];
  effects: WriterEffects;
  goto?: string;
  condition?: string;
}

/** A writers' `choice` block, after validation. `raw` keeps the YAML text so nothing is lost. */
export interface WriterChoiceBlock {
  id: string;
  prompt: string;
  witnesses: string[];
  timer_s?: number;
  default?: string;
  condition?: string;
  options: WriterOption[];
  /** Where it came from. */
  source: { file: string; line: number; index: number };
  raw: string;
}

/** Systems-doc line reference inside a dialogue tree. */
export interface TreeLine {
  speaker_role: string;
  line_id: string;
}

/** Systems-doc deltas (mission_schema.json $defs/deltas). */
export interface Deltas {
  hunch?: Record<string, number>;
  gossip?: number;
  decency?: number;
  trail?: number;
  dossier?: number;
  cash_c?: number;
  kitty_c?: number;
  fondness?: Record<string, number>;
  polish?: number;
  grime?: number;
  standing?: Record<string, number>;
}

export interface TreeOption {
  option_id: string;
  text_id: string;
  tone: Tone;
  requires?: string;
  reflex?: string;
  reply?: TreeLine[];
  deltas?: Deltas;
  set_flags?: string[];
  clear_flags?: string[];
  next: string;
}

export interface TreeChoice {
  choice_id: string;
  prompt_line_id?: string;
  timer_s?: number;
  default_option?: string;
  options: TreeOption[];
}

export interface TreeNode {
  id: string;
  lines?: TreeLine[];
  choice?: TreeChoice;
  next?: string;
}

export interface DialogueTree {
  id: string;
  participants: string[];
  entry: string;
  nodes: TreeNode[];
}

/** How a line is delivered. Barks play over gameplay; cutscene and dialogue lines hold the scene. */
export type LineKind = 'bark' | 'dialogue' | 'cutscene' | 'narration';

/** A line reference before delivery: either literal text (scripts) or a line id (mission data). */
export interface LineSpec {
  /** Display name as written ("CAPTAIN") or a cast role ("gang_planner"). */
  speaker?: string;
  /** Cast role, when known (mission data). */
  speakerRole?: string;
  lineId?: string;
  text?: string;
  direction?: string;
}

/** What the client presents. Pure data. */
export interface DeliveredLine {
  speaker: string | null;
  speakerRole?: string;
  lineId?: string;
  text: string | null;
  direction?: string;
  kind: LineKind;
  duration_s: number;
  /** The player may skip this line (tap). */
  skippable: boolean;
  /** Gameplay keeps running while the line plays (barks). */
  interruptsGameplay: boolean;
  /** Where it came from, e.g. "ch1_wages_of_sin.uncle/a/reply/0". */
  ref?: string;
}

/**
 * A flag change requested by an option. Scope "mission" stays inside the mission; "global" leaves as a `flag`
 * Effect whose key is `name`, which always starts with "global." (docs/INTERFACES.md section 3).
 */
export interface FlagChange {
  name: string;
  value: boolean;
  scope: 'mission' | 'global';
}

/**
 * The consequences of an option before witnesses are known.
 * Cover and Hunch are witness-gated at choose time; everything else is already a core Effect.
 */
export interface OptionConsequences {
  /** Writers' meter delta (bible 6.1 sizes). Applies only if a listed witness is present. */
  cover?: number;
  /** Systems-doc per-role Hunch deltas. Each applies only if that role is present. */
  hunch?: Record<string, number>;
  /** Already-converted effects (decency, money, loyalty, trust, trail, ...). */
  effects: Effect[];
  flags: FlagChange[];
}

/** Normalised option used by the runtime. */
export interface OptionSpec {
  key: string;
  /** On-screen label text (scripts) or text id (mission data). */
  label?: string;
  textId?: string;
  tone?: Tone;
  tag?: WriterTag;
  condition?: string;
  reflex?: string;
  /** What Cash actually says after picking it (scripts). */
  line?: LineSpec;
  reply: LineSpec[];
  consequences: OptionConsequences;
  /** Next node id, or "end". */
  next: string;
  /** Script jump label (writers' goto), reported to the caller when the dialogue ends. */
  goto?: string;
}

export interface ChoiceSpec {
  id: string;
  /** Display-only prompt (scripts) or a prompt line played before the choice (mission data). */
  prompt?: LineSpec;
  promptIsDisplayOnly: boolean;
  timer_s: number;
  defaultKey?: string;
  condition?: string;
  /** Witness ids or roles. Undefined = not specified (mission data: per-role Hunch gating instead). */
  witnesses?: string[];
  options: OptionSpec[];
}

export interface GraphNode {
  id: string;
  lines: LineSpec[];
  choice?: ChoiceSpec;
  next: string;
}

export interface DialogueGraph {
  id: string;
  source: 'script' | 'tree';
  participants: string[];
  entry: string;
  nodes: Record<string, GraphNode>;
}

/** Where an error was found. */
export interface SourceRef {
  file: string;
  blockId?: string;
  line?: number;
  path?: string;
}

export class DialogueFormatError extends Error {
  constructor(
    message: string,
    public readonly where: SourceRef,
    public readonly problems: string[] = [message],
  ) {
    super(message);
    this.name = 'DialogueFormatError';
  }
}
