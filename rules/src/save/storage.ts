/**
 * Storage is a port. The client implements it with IndexedDB (database `off_the_rails`, stores `saves` and `meta`,
 * gzip via CompressionStream); a server could implement it with `PUT /saves/{slot}`. Rules never touch storage
 * directly. An in-memory implementation is provided for tests and headless runs.
 */
import type { SaveManifest, StoredSave } from './types';

export interface SaveStorage {
  write(save: StoredSave): Promise<void>;
  read(slotId: string): Promise<StoredSave | null>;
  /** Manifests only (the slot list), without bodies. */
  list(): Promise<SaveManifest[]>;
  remove(slotId: string): Promise<void>;
}

export class MemoryStorage implements SaveStorage {
  private saves = new Map<string, StoredSave>();
  async write(save: StoredSave): Promise<void> {
    this.saves.set(save.manifest.slot_id, { manifest: JSON.parse(JSON.stringify(save.manifest)) as SaveManifest, body: save.body });
  }
  async read(slotId: string): Promise<StoredSave | null> {
    const s = this.saves.get(slotId);
    return s ? { manifest: JSON.parse(JSON.stringify(s.manifest)) as SaveManifest, body: s.body } : null;
  }
  async list(): Promise<SaveManifest[]> {
    return [...this.saves.values()].map((s) => JSON.parse(JSON.stringify(s.manifest)) as SaveManifest);
  }
  async remove(slotId: string): Promise<void> {
    this.saves.delete(slotId);
  }
  /** Test hook: tamper with a stored body. */
  corrupt(slotId: string, f: (body: string) => string): void {
    const s = this.saves.get(slotId);
    if (s) s.body = f(s.body);
  }
}
