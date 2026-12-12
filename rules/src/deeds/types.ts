/**
 * The Deed record: the single stream that Law, Decency, Cover, Town Talk, the Agency and Progression read.
 * design/systems.md section 1.5. Everything here is plain, JSON-safe data.
 *
 * Time is core `GameTime` (game SECONDS since day 0, 00:00). The doc speaks of `world_time_gm` (game minutes);
 * multiply by 60 to convert. Money is integer cents.
 */
import type { GameTime, Vec3 } from '../core';

/** Tags from the doc (`posh`, `rough`, `violent`, `lawful`, `agency`, `gang_business`) plus open-ended extras. */
export type DeedTag =
  | 'posh'
  | 'rough'
  | 'violent'
  | 'lawful'
  | 'agency'
  | 'gang_business'
  | 'crime'
  | 'robbery'
  | 'kind'
  | 'cruel'
  | 'slip'
  | (string & {});

/** Who owns the target. `ht` = Harrowgate Transcontinental (the family railroad): robbing it is Decency-neutral. */
export type DeedOwner = 'ht' | 'rival' | 'mining_co' | 'gang' | 'public' | (string & {});

/** Cover severity tiers (doc 6.3): Minor x1, Moderate x2, Major x3.5. */
export type Severity = 'minor' | 'moderate' | 'major';

/** How the witness perceived the deed (doc 1.5). */
export type WitnessChannel = 'sight' | 'peripheral' | 'sound' | 'told';

/** Awareness state reached by the witness (doc 1.5 table): 0-29 unaware, 30-69 suspicious, 70-99 witness, 100 recognised. */
export type AwarenessState = 'unaware' | 'suspicious' | 'witness' | 'recognised';

/**
 * One perceiver of a deed. Produced by perception (law / NPC sim) through `PerceptionPort`.
 * `weight` is the doc's consumer weight w: 1.0 recognised, 0.7 witness, 0.3 sound-only suspicious, 0.5 x source w if told.
 */
export interface Witness {
  /** NPC or gang member id (gang ids are the story's `chr_*` ids). */
  id: string;
  channel: WitnessChannel;
  state: AwarenessState;
  /** Clarity 0..1 (awareness / 100 at the moment of the deed). */
  clarity: number;
  /** Saw the face (state `recognised`). Law bounty and Cover need this. */
  identified: boolean;
  /** Consumer weight w, 0..1. */
  weight: number;
  /** True if this witness is a gang member (Cover reads only these). */
  gang?: boolean;
  /** Social class of the witness, if known (`low` | `middle` | `upper`). */
  npcClass?: 'low' | 'middle' | 'upper';
}

/** What an emitter sends. The log assigns `seq`; perception supplies `witnesses`. */
export interface DeedDraft {
  /** Deed type id from the catalog (honor.json `deeds`, law.json `crimes`, cover deeds; see catalog.ts). */
  type: string;
  /** Normally `player`. */
  actor?: string;
  /** Victim / beneficiary entity id, or null. */
  target?: string | null;
  pos?: Vec3;
  t: GameTime;
  /** Scales deltas (e.g. dollars stolen / 100). Default 1. */
  magnitude?: number;
  /** Player wore a bandana or disguise at the moment. */
  masked?: boolean;
  tags?: DeedTag[];
  /** Owner of the target property (`ht` for family railroad property). */
  owner?: DeedOwner;
  /** Cover severity override (slips carry their tier). */
  severity?: Severity;
  region?: string;
  settlement?: string;
  /** Small typed extras: `amount_c`, `slip`, `target_class`, `template_delta`, ... (see each consumer's README). */
  data?: Record<string, number | string | boolean>;
}

/** A recorded deed. Compact (about 200 bytes as JSON), immutable once recorded. */
export interface Deed extends Required<Pick<DeedDraft, 'type' | 't'>> {
  /** Monotonic sequence number, unique within a save. */
  seq: number;
  actor: string;
  target: string | null;
  pos: Vec3;
  magnitude: number;
  masked: boolean;
  tags: DeedTag[];
  owner?: DeedOwner;
  severity?: Severity;
  region?: string;
  settlement?: string;
  data?: Record<string, number | string | boolean>;
  witnesses: Witness[];
}

/** Which systems read a deed type (from the data file it was declared in). */
export type DeedConsumer = 'law' | 'decency' | 'cover' | 'town_talk' | 'agency' | 'progression';

/** One entry of the deed catalog, built from data (see catalog.ts). */
export interface DeedTypeInfo {
  id: string;
  /** Data files that declare it: `honor`, `law`, `cover`. */
  declaredIn: ('honor' | 'law' | 'cover')[];
  /** Tags applied by default when an emitter gives none. */
  defaultTags: DeedTag[];
  /** Cover category (`table`, `speech`, ..., `money`, `recognition`, `rough`), if Cover reads it. */
  coverCategory?: string;
  /** Default Cover severity. */
  severity?: Severity;
  /** Is it a crime in law.json? */
  crime?: boolean;
}

/** The persisted deed log (save domain "Deed log": last 200 deeds). Plain data. */
export interface DeedLogState {
  /** Next seq to assign. */
  nextSeq: number;
  /** Ring capacity (doc 18.1: 200). */
  capacity: number;
  /** Oldest first. */
  entries: Deed[];
  /** Per-type count of deeds recorded on `countsDay` (game day index), for diminishing returns. */
  countsDay: number;
  counts: Record<string, number>;
}
