import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { EventBus } from '../../src/core';
import {
  autosaveDecision,
  canonicalJson,
  fallbackSlot,
  fixedSlotIds,
  freeRoamIntervalS,
  isSafe,
  isValidSlot,
  manualSaveDecision,
  MemoryStorage,
  missionStartSlot,
  nextAutosaveSlot,
  SaveError,
  SaveRegistry,
  SaveService,
  sha256Hex,
  staleMissionStartSlots,
  type Saveable,
  type SafetyState,
  type SaveManifest,
  type SaveRulesData,
} from '../../src/save';
import { MissionManager, nullDirector, type MissionData } from '../../src/missions';
import { loadData } from '../helpers/data';
import { MockWorld, RecordingSink } from '../missions/mockWorld';

const rules = loadData<SaveRulesData>('systems/save.json');

/** A mock section with plain state. */
class Box<T> implements Saveable<T> {
  constructor(
    public id: string,
    public state: T,
    public version = 1,
    public migrate?: (d: unknown, from: number) => unknown,
  ) {}
  serialize(): T {
    return JSON.parse(JSON.stringify(this.state)) as T;
  }
  deserialize(d: T): void {
    this.state = JSON.parse(JSON.stringify(d)) as T;
  }
}

const meta = (slot_id: string) => ({ slot_id, saved_at: '1893-04-03T09:00:00Z', play_time_s: 3600, game_time: 86400 * 2 + 3600 * 9.5, chapter: 1, location: { region: 'big_lonesome', label: 'Coyote Elbow' } });
const safe: SafetyState = { in_combat: false, law_tier: 0, agency_encounter_active: false, in_capture_car: false, in_minigame: false, on_ground: true };

describe('sha256 and canonical JSON', () => {
  it('matches the platform SHA-256 on ASCII, unicode and block boundaries', () => {
    for (const s of ['', 'abc', 'Vīcī. "I conquered." — \u{1F40E}', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'y'.repeat(1000)]) {
      expect(sha256Hex(s)).toBe(createHash('sha256').update(s, 'utf8').digest('hex'));
    }
  });
  it('canonical JSON sorts keys and refuses non-plain data', () => {
    expect(canonicalJson({ b: 1, a: [true, null, { d: 'x', c: 2 }] })).toBe('{"a":[true,null,{"c":2,"d":"x"}],"b":1}');
    expect(() => canonicalJson({ a: NaN })).toThrow(/NaN/);
    expect(() => canonicalJson({ m: new Map() })).toThrow(/Map/);
  });
});

describe('save registry and service', () => {
  it('round-trips several sections; manifest carries the slot list fields', async () => {
    const player = new Box('player', { cash_c: 1234, pos: { x: 1, y: 2, z: 3 } });
    const cover = new Box('cover', { hunch: { chr_pip: 12, chr_hen: 30 } });
    const horses = new Box('horses', { herd: ['biscuit'] }, 3);
    const reg = new SaveRegistry().register(player).register(cover).register(horses);
    const bus = new EventBus();
    const seen: string[] = [];
    bus.on('save.written', (p) => seen.push(`w:${p.slot_id}:${p.kind}`));
    bus.on('save.loaded', (p) => seen.push(`l:${p.slot_id}`));
    const svc = new SaveService(reg, new MemoryStorage(), rules, bus);
    const { manifest, size } = await svc.save(meta('manual_1'));
    expect(manifest).toMatchObject({ slot_id: 'manual_1', kind: 'manual', schema_version: 1, day: 2, hour: 9.5, chapter: 1, play_time_s: 3600, location: { region: 'big_lonesome', label: 'Coyote Elbow' }, seq: 1 });
    expect(manifest.sections.map((s) => [s.owner, s.version])).toEqual([['cover', 1], ['horses', 3], ['player', 1]]);
    expect(size.over_target).toBe(false);
    player.state.cash_c = 0;
    cover.state.hunch.chr_pip = 99;
    horses.state.herd = [];
    const r = await svc.load('manual_1');
    expect(player.state).toEqual({ cash_c: 1234, pos: { x: 1, y: 2, z: 3 } });
    expect(cover.state.hunch.chr_pip).toBe(12);
    expect(horses.state.herd).toEqual(['biscuit']);
    expect(r).toMatchObject({ migrated: [], missing: [], preserved: [], from_schema_version: 1 });
    expect(seen).toEqual(['w:manual_1:manual', 'l:manual_1']);
  });

  it('migrates a section across two versions, and the whole save across a schema bump', async () => {
    const storage = new MemoryStorage();
    const oldCover = new Box('cover', { suspicion: { chr_pip: 12 } }, 1);
    await new SaveService(new SaveRegistry(1, {}, 'b1').register(oldCover), storage, rules).save(meta('manual_2'));
    // Build 3 renamed suspicion -> hunch (v2) and added floors (v3); the save schema went to 2 with a new top field.
    const steps: number[] = [];
    const newCover = new Box('cover', { hunch: {} as Record<string, number>, floors: {} as Record<string, number> }, 3, (d, from) => {
      steps.push(from);
      const o = d as Record<string, unknown>;
      if (from === 1) return { hunch: o.suspicion };
      if (from === 2) return { ...o, floors: { chr_pip: 0 } };
      throw new Error('unexpected');
    });
    const reg = new SaveRegistry(2, { 1: (b) => ({ ...b, region_seed: 7 }) }, 'b3').register(newCover);
    const r = await new SaveService(reg, storage, rules).load('manual_2');
    expect(steps).toEqual([1, 2]);
    expect(newCover.state).toEqual({ hunch: { chr_pip: 12 }, floors: { chr_pip: 0 } });
    expect(r.migrated).toEqual([{ owner: 'cover', from: 1, to: 3 }]);
    expect(r.from_schema_version).toBe(1);
    // The migrated top-level field is preserved on the next save.
    const again = reg.build({ ...meta('manual_3'), kind: 'manual' });
    expect(JSON.parse(again.body).region_seed).toBe(7);
  });

  it('detects a corrupted save and offers the previous autosave', async () => {
    const storage = new MemoryStorage();
    const box = new Box('player', { cash_c: 5 });
    const svc = new SaveService(new SaveRegistry().register(box), storage, rules);
    await svc.save(meta('auto'));
    box.state.cash_c = 6;
    await svc.save(meta('auto'));
    box.state.cash_c = 7;
    await svc.save(meta('auto'));
    expect((await svc.slots()).map((m) => m.slot_id).sort()).toEqual(['auto_1', 'auto_2', 'auto_3']);
    storage.corrupt('auto_3', (b) => b.replace('"cash_c":7', '"cash_c":700'));
    let err: (SaveError & { fallback?: string | null }) | null = null;
    try {
      await svc.load('auto_3');
    } catch (e) {
      err = e as SaveError & { fallback?: string | null };
    }
    expect(err?.code).toBe('corrupt');
    expect(err?.fallback).toBe('auto_2');
    expect(box.state.cash_c).toBe(7); // nothing applied
    await svc.load('auto_2');
    expect(box.state.cash_c).toBe(6);
  });

  it('keeps sections it does not know, reports missing ones, refuses newer data', async () => {
    const storage = new MemoryStorage();
    await new SaveService(new SaveRegistry().register(new Box('player', { a: 1 })).register(new Box('story', { blob: 'x' })), storage, rules).save(meta('quicksave'));
    const player = new Box('player', { a: 0 });
    const reg = new SaveRegistry().register(player).register(new Box('camp', { kitty_c: 0 }));
    const r = await new SaveService(reg, storage, rules).load('quicksave');
    expect(r).toMatchObject({ missing: ['camp'], preserved: ['story'] });
    const out = JSON.parse(reg.build({ ...meta('manual_1'), kind: 'manual' }).body);
    expect(out.sections.map((s: { owner: string }) => s.owner)).toEqual(['camp', 'player', 'story']);
    const old = new SaveRegistry().register(new Box('player', { a: 0 }, 1));
    const newer = new SaveRegistry().register(new Box('player', { a: 0 }, 2, (d) => d));
    const s = newer.build({ ...meta('manual_1'), kind: 'manual' });
    expect(() => old.load(s)).toThrow(/newer than this build/);
    const noMig = new SaveRegistry().register(new Box('player', { a: 0 }, 2));
    expect(() => noMig.load(new SaveRegistry().register(new Box('player', { a: 1 })).build({ ...meta('manual_1'), kind: 'manual' }))).toThrow(/no migrate/);
  });

  it('budgets size per section against save.json target', async () => {
    const big = new Box('deeds', { log: Array.from({ length: 40000 }, (_, i) => ({ deed_type: 'greet', t: i, actor: 'player' })) });
    const reg = new SaveRegistry().register(big).register(new Box('player', { a: 1 }));
    const { size } = await new SaveService(reg, new MemoryStorage(), rules).save(meta('manual_1'));
    expect(size.target_bytes).toBe(1500000);
    expect(size.over_target).toBe(true);
    expect(size.sections[0]!.owner).toBe('deeds');
    expect(size.sections[0]!.share).toBeGreaterThan(0.99);
  });

  it('the mission manager is a Saveable', async () => {
    const example = loadData<MissionData>('systems/missions/example_mission.json');
    const w = new MockWorld();
    w.chapterN = 2;
    w.flags['global.camp_buttermilk'] = true;
    w.areas.add('camp');
    const mm = new MissionManager([example], { world: w, director: nullDirector(), sink: new RecordingSink(), worldSeed: 1 });
    mm.tick(1);
    const storage = new MemoryStorage();
    await new SaveService(new SaveRegistry().register(mm), storage, rules).save({ ...meta(missionStartSlot(example.id)), mission_id: example.id });
    const mm2 = new MissionManager([example], { world: w, director: nullDirector(), sink: new RecordingSink(), worldSeed: 1 });
    await new SaveService(new SaveRegistry().register(mm2), storage, rules).load('mission_start:mission_soup_to_nuts');
    expect(mm2.serialize()).toEqual(mm.serialize());
    expect(mm2.run(example.id)!.stageId).toBe('s1_ride');
  });
});

describe('slot and autosave rules', () => {
  it('slots: 3 manual, 1 quicksave, 5 rolling autosaves, mission start per active mission', () => {
    expect(fixedSlotIds(rules)).toEqual(['manual_1', 'manual_2', 'manual_3', 'quicksave', 'auto_1', 'auto_2', 'auto_3', 'auto_4', 'auto_5']);
    expect(isValidSlot('manual_4', rules)).toBe(false);
    expect(isValidSlot('mission_start:ch1_wages_of_sin', rules)).toBe(true);
    const m = (slot_id: string, seq: number, kind: SaveManifest['kind'] = 'autosave') => ({ slot_id, seq, kind }) as SaveManifest;
    expect(nextAutosaveSlot([m('auto_1', 1), m('auto_2', 2)], rules)).toBe('auto_3');
    expect(nextAutosaveSlot([1, 2, 3, 4, 5].map((i) => m(`auto_${i}`, [9, 4, 7, 8, 6][i - 1]!)), rules)).toBe('auto_2');
    expect(staleMissionStartSlots([m('mission_start:a', 1, 'mission_start'), m('mission_start:b', 2, 'mission_start'), m('auto_1', 3)], ['b'])).toEqual(['mission_start:a']);
    expect(fallbackSlot([m('auto_1', 1), m('auto_2', 2), m('auto_3', 3), m('manual_1', 9, 'manual')], 'auto_3', (s) => s !== 'auto_2')).toBe('auto_1');
  });

  it('safety, manual saves and autosave triggers', () => {
    expect(isSafe(safe, rules)).toEqual({ safe: true, reasons: [] });
    expect(isSafe({ ...safe, in_combat: true, on_ground: false }, rules).reasons).toEqual(['not_in_combat', 'on_ground']);
    expect(manualSaveDecision({ ...safe, law_tier: 2 }, rules)).toEqual({ save: false, defer: false, reasons: ['law_tier_0_current_region'] });
    expect(manualSaveDecision(safe, rules, 'quicksave')).toEqual({ save: true, slotKind: 'quicksave' });
    expect(freeRoamIntervalS(rules)).toBe(600);
    const ctx = { real_s_since_last_autosave: 601, in_mission: false };
    expect(autosaveDecision('free_roam_tick', safe, ctx, rules)).toEqual({ save: true, slotKind: 'autosave' });
    expect(autosaveDecision('free_roam_tick', safe, { ...ctx, real_s_since_last_autosave: 300 }, rules)).toMatchObject({ save: false, defer: false });
    expect(autosaveDecision('free_roam_tick', { ...safe, in_minigame: true }, ctx, rules)).toEqual({ save: false, defer: true, reasons: ['not_in_minigame'] });
    expect(autosaveDecision('stage_checkpoint', { ...safe, in_combat: true }, ctx, rules)).toEqual({ save: true, slotKind: 'autosave' });
    expect(autosaveDecision('fast_travel', { ...safe, agency_encounter_active: true }, ctx, rules)).toEqual({ save: false, defer: true, reasons: ['no_agency_encounter'] });
    expect(autosaveDecision('sleep', { ...safe, in_capture_car: true }, ctx, rules)).toMatchObject({ save: false });
    expect(autosaveDecision('before_capture_fade', { ...safe, in_capture_car: true, law_tier: 3 }, ctx, rules)).toEqual({ save: true, slotKind: 'autosave' });
    expect(autosaveDecision('teatime', safe, ctx, rules)).toMatchObject({ save: false, reasons: ['"teatime" is not an autosave trigger in save.json'] });
  });
});
