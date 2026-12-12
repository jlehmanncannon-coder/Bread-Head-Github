/**
 * The save registry: each rules area contributes a named, versioned section; the registry builds the body and
 * manifest, checks integrity, migrates old saves (whole-save and per-section) and restores every section.
 */
import { gameDay, hourOfDay, type GameTime } from '../core';
import { byteLength, canonicalJson, sha256Hex } from './hash';
import type { Saveable, SaveBody, SaveManifest, SaveSection, SlotKind, StoredSave } from './types';

export class SaveError extends Error {
  override name = 'SaveError';
  constructor(
    message: string,
    public readonly code: 'corrupt' | 'too_new' | 'unparseable' | 'migration' | 'section' | 'not_found' | 'not_allowed',
  ) {
    super(message);
  }
}

/** Whole-save migration from version n to n + 1 (`migrate_n_to_n1(save)` in 18.2). Never drop a field silently. */
export type BodyMigration = (body: SaveBody) => SaveBody;

export interface SaveMeta {
  slot_id: string;
  kind: SlotKind;
  saved_at: string;
  play_time_s: number;
  game_time: GameTime;
  chapter: number;
  location: { region: string; label?: string; settlement?: string };
  thumbnail?: string;
  mission_id?: string;
}

export interface SizeReport {
  bytes: number;
  /** save.json storage.target_max_bytes. Compared with the uncompressed size, so it is conservative. */
  target_bytes: number;
  over_target: boolean;
  /** Sections by size, largest first. */
  sections: { owner: string; bytes: number; share: number }[];
}

export interface LoadResult {
  manifest: SaveManifest;
  /** Whole-save version the file was written with. */
  from_schema_version: number;
  /** Per section: version on disk -> version now, when migrated. */
  migrated: { owner: string; from: number; to: number }[];
  /** Registered sections absent from the save (they keep their defaults). */
  missing: string[];
  /** Sections in the save that no registered area owns; kept and written back on the next save. */
  preserved: string[];
}

export class SaveRegistry {
  private sections = new Map<string, Saveable>();
  private preserved = new Map<string, SaveSection>();
  private extraFields: Record<string, unknown> = {};
  private seq = 0;

  constructor(
    public readonly schemaVersion = 1,
    private readonly bodyMigrations: Record<number, BodyMigration> = {},
    public readonly buildId = 'dev',
  ) {}

  register(s: Saveable): this {
    if (!/^[a-z][a-z0-9_.]*$/.test(s.id)) throw new SaveError(`section id "${s.id}" must be snake_case`, 'section');
    if (this.sections.has(s.id)) throw new SaveError(`section "${s.id}" registered twice`, 'section');
    if (!Number.isInteger(s.version) || s.version < 1) throw new SaveError(`section "${s.id}" version must be an integer >= 1`, 'section');
    this.sections.set(s.id, s);
    return this;
  }

  owners(): string[] {
    return [...this.sections.keys()];
  }

  /** Serialize every section into a stored save (canonical JSON body + manifest with hash and sizes). */
  build(meta: SaveMeta): StoredSave {
    const sections: SaveSection[] = [];
    for (const s of this.sections.values()) sections.push({ owner: s.id, version: s.version, data: s.serialize() });
    for (const p of this.preserved.values()) if (!this.sections.has(p.owner)) sections.push(p);
    sections.sort((a, b) => (a.owner < b.owner ? -1 : a.owner > b.owner ? 1 : 0));
    const body: SaveBody = { ...this.extraFields, schema_version: this.schemaVersion, build_id: this.buildId, sections };
    const text = canonicalJson(body);
    const manifest: SaveManifest = {
      slot_id: meta.slot_id,
      kind: meta.kind,
      schema_version: this.schemaVersion,
      build_id: this.buildId,
      saved_at: meta.saved_at,
      seq: ++this.seq,
      play_time_s: meta.play_time_s,
      game_time: meta.game_time,
      day: gameDay(meta.game_time),
      hour: Math.round(hourOfDay(meta.game_time) * 100) / 100,
      chapter: meta.chapter,
      location: { ...meta.location },
      hash: sha256Hex(text),
      bytes: byteLength(text),
      sections: sections.map((s) => ({ owner: s.owner, version: s.version, bytes: byteLength(canonicalJson(s.data)) })),
    };
    if (meta.thumbnail) manifest.thumbnail = meta.thumbnail;
    if (meta.mission_id) manifest.mission_id = meta.mission_id;
    return { manifest, body: text };
  }

  /** Continue the save counter after loading a slot list (so new saves sort after old ones). */
  seenSeq(seq: number): void {
    this.seq = Math.max(this.seq, seq);
  }

  /** Restore every section. Throws SaveError (code tells why); nothing is applied unless every section can be. */
  load(stored: StoredSave): LoadResult {
    const check = verifyIntegrity(stored);
    if (!check.ok) throw new SaveError(`save "${stored.manifest.slot_id}" is corrupt: ${check.reason}`, 'corrupt');
    let body: SaveBody;
    try {
      body = JSON.parse(stored.body) as SaveBody;
    } catch (e) {
      throw new SaveError(`save "${stored.manifest.slot_id}" is not JSON: ${(e as Error).message}`, 'unparseable');
    }
    const from = body.schema_version;
    if (typeof from !== 'number') throw new SaveError('save has no schema_version', 'unparseable');
    if (from > this.schemaVersion) throw new SaveError(`save schema ${from} is newer than this build (${this.schemaVersion})`, 'too_new');
    for (let v = from; v < this.schemaVersion; v++) {
      const m = this.bodyMigrations[v];
      if (!m) throw new SaveError(`no migration from save schema ${v} to ${v + 1}`, 'migration');
      body = m(body);
      body.schema_version = v + 1;
    }
    // Prepare every section first, so a failure leaves the game untouched.
    const ready: { s: Saveable; data: unknown }[] = [];
    const migrated: LoadResult['migrated'] = [];
    const preserved: SaveSection[] = [];
    const seen = new Set<string>();
    for (const sec of body.sections ?? []) {
      seen.add(sec.owner);
      const s = this.sections.get(sec.owner);
      if (!s) {
        preserved.push(sec);
        continue;
      }
      if (sec.version > s.version) throw new SaveError(`section "${sec.owner}" version ${sec.version} is newer than this build (${s.version})`, 'too_new');
      let data = sec.data;
      for (let v = sec.version; v < s.version; v++) {
        if (!s.migrate) throw new SaveError(`section "${sec.owner}" is version ${sec.version} but has no migrate()`, 'migration');
        try {
          data = s.migrate(data, v);
        } catch (e) {
          throw new SaveError(`section "${sec.owner}" migration ${v} -> ${v + 1} failed: ${(e as Error).message}`, 'migration');
        }
      }
      if (sec.version !== s.version) migrated.push({ owner: sec.owner, from: sec.version, to: s.version });
      ready.push({ s, data });
    }
    for (const r of ready) {
      try {
        r.s.deserialize(r.data, r.s.version);
      } catch (e) {
        throw new SaveError(`section "${r.s.id}" could not be restored: ${(e as Error).message}`, 'section');
      }
    }
    this.preserved = new Map(preserved.map((p) => [p.owner, p]));
    const { schema_version: _v, build_id: _b, sections: _s, ...extra } = body;
    void _v;
    void _b;
    void _s;
    this.extraFields = extra;
    this.seenSeq(stored.manifest.seq);
    return {
      manifest: stored.manifest,
      from_schema_version: from,
      migrated,
      missing: [...this.sections.keys()].filter((k) => !seen.has(k)),
      preserved: preserved.map((p) => p.owner),
    };
  }
}

export function verifyIntegrity(stored: StoredSave): { ok: true } | { ok: false; reason: string } {
  const h = sha256Hex(stored.body);
  if (h !== stored.manifest.hash) return { ok: false, reason: `hash mismatch (stored ${stored.manifest.hash.slice(0, 12)}..., body ${h.slice(0, 12)}...)` };
  return { ok: true };
}

/** Size budget (18.2: target < 1.5 MB per save). */
export function sizeReport(stored: StoredSave, targetBytes: number): SizeReport {
  const bytes = stored.manifest.bytes;
  return {
    bytes,
    target_bytes: targetBytes,
    over_target: bytes > targetBytes,
    sections: [...stored.manifest.sections].sort((a, b) => b.bytes - a.bytes).map((s) => ({ owner: s.owner, bytes: s.bytes, share: Math.round((s.bytes / Math.max(1, bytes)) * 1000) / 1000 })),
  };
}
