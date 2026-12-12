/** Orchestration: registry + rules + storage port + events. The only async part of the save area. */
import type { EventBus } from '../core';
import './events';
import { SaveError, SaveRegistry, sizeReport, verifyIntegrity, type LoadResult, type SaveMeta, type SizeReport } from './registry';
import { isValidSlot, nextAutosaveSlot, slotKindOf, staleMissionStartSlots, fallbackSlot, type SaveRulesData } from './rules';
import type { SaveStorage } from './storage';
import type { SaveManifest } from './types';

export class SaveService {
  constructor(
    private registry: SaveRegistry,
    private storage: SaveStorage,
    private data: SaveRulesData,
    private bus?: EventBus,
  ) {}

  /** Write a slot. For autosaves pass slot_id "auto" to pick the rolling slot. */
  async save(meta: Omit<SaveMeta, 'kind'> & { slot_id: string }): Promise<{ manifest: SaveManifest; size: SizeReport }> {
    const existing = await this.storage.list();
    for (const m of existing) this.registry.seenSeq(m.seq);
    const slot = meta.slot_id === 'auto' ? nextAutosaveSlot(existing, this.data) : meta.slot_id;
    if (!isValidSlot(slot, this.data)) throw new SaveError(`"${slot}" is not a save slot (manual_1..${this.data.slots.manual}, quicksave, auto_1..${this.data.slots.autosave_ring}, mission_start:<mission>)`, 'not_allowed');
    const kind = slotKindOf(slot)!;
    const stored = this.registry.build({ ...meta, slot_id: slot, kind });
    const size = sizeReport(stored, this.data.storage.target_max_bytes);
    await this.storage.write(stored);
    this.bus?.emit('save.written', { slot_id: slot, kind, bytes: stored.manifest.bytes, hash: stored.manifest.hash, over_target: size.over_target });
    return { manifest: stored.manifest, size };
  }

  /**
   * Load a slot. A corrupt slot throws SaveError("corrupt") carrying the autosave to offer instead in `fallback`.
   */
  async load(slotId: string): Promise<LoadResult> {
    const stored = await this.storage.read(slotId);
    if (!stored) throw new SaveError(`no save in slot "${slotId}"`, 'not_found');
    const check = verifyIntegrity(stored);
    if (!check.ok) {
      const list = await this.storage.list();
      const valid = new Set<string>();
      for (const m of list) {
        const s = await this.storage.read(m.slot_id);
        if (s && verifyIntegrity(s).ok) valid.add(m.slot_id);
      }
      const e = new SaveError(`save "${slotId}" is corrupt: ${check.reason}`, 'corrupt') as SaveError & { fallback: string | null };
      e.fallback = fallbackSlot(list, slotId, (s) => valid.has(s));
      throw e;
    }
    const r = this.registry.load(stored);
    this.bus?.emit('save.loaded', { slot_id: slotId, from_schema_version: r.from_schema_version, migrated: r.migrated, missing: r.missing, preserved: r.preserved });
    return r;
  }

  async slots(): Promise<SaveManifest[]> {
    return this.storage.list();
  }

  /** Remove mission-start slots of missions that are no longer active. */
  async pruneMissionStarts(activeMissionIds: readonly string[]): Promise<string[]> {
    const stale = staleMissionStartSlots(await this.storage.list(), activeMissionIds);
    for (const s of stale) await this.storage.remove(s);
    return stale;
  }
}
