/** Save format types (design/systems.md 18, data/systems/save.json). */
import type { GameTime } from '../core';

/**
 * What a rules area implements to be saved. Section data is plain JSON.
 * `migrate(data, from)` returns the data at version `from + 1`; the registry calls it step by step.
 */
export interface Saveable<T = unknown> {
  /** Section owner name, stable forever ("missions", "cover", "horses"...). */
  readonly id: string;
  readonly version: number;
  serialize(): T;
  deserialize(data: T, version: number): void;
  migrate?(data: unknown, fromVersion: number): unknown;
}

/** save.json blob_wrapper: {owner, version, data}. */
export interface SaveSection {
  owner: string;
  version: number;
  data: unknown;
}

export type SlotKind = 'manual' | 'quicksave' | 'autosave' | 'mission_start' | 'import';

/** Everything the slot list shows, stored beside the body (IndexedDB store `meta`). */
export interface SaveManifest {
  slot_id: string;
  kind: SlotKind;
  schema_version: number;
  build_id: string;
  /** Caller-supplied wall-clock stamp (ISO string); rules never read the clock. */
  saved_at: string;
  /** Monotonic save counter; orders autosaves without trusting wall time. */
  seq: number;
  play_time_s: number;
  game_time: GameTime;
  day: number;
  hour: number;
  chapter: number;
  location: { region: string; label?: string; settlement?: string };
  /** JPEG 320x180 base64, optional. */
  thumbnail?: string;
  mission_id?: string;
  /** SHA-256 hex of the body (uncompressed JSON). */
  hash: string;
  bytes: number;
  sections: { owner: string; version: number; bytes: number }[];
}

/** The body (IndexedDB store `saves`, gzip-compressed by the client). */
export interface SaveBody {
  schema_version: number;
  build_id: string;
  sections: SaveSection[];
  /** Fields this build does not know, kept as they were (18.2: unknown fields preserved). */
  [extra: string]: unknown;
}

export interface StoredSave {
  manifest: SaveManifest;
  /** Canonical JSON of the SaveBody. */
  body: string;
}
