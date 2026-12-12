import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import {
  addDeedConsumer,
  appendDeed,
  awarenessFillPerS,
  awarenessState,
  buildDeedCatalog,
  countOnDay,
  createDeedLog,
  createDeedPipeline,
  DEED_CONSUMER_ORDER,
  deedWeightAt,
  diminishingMult,
  emitDeed,
  gangWitness,
  makeWitness,
  queryDeeds,
  sightRangeM,
  stepAwareness,
  toldWitness,
  witnessSum,
  witnessWeight,
  type PerceptionData,
} from '../../src/deeds';
import { loadData } from '../helpers/data';

const honor = loadData('systems/honor.json');
const law = loadData('systems/law.json');
const cover = loadData('systems/cover.json');
const perception = law.perception as PerceptionData;
const catalog = buildDeedCatalog({ honor, law, cover });

describe('deed catalog from data', () => {
  it('includes honor deeds, law crimes, the 31 slips, rough acts and Cover deed types', () => {
    expect(catalog.help_stranger!.declaredIn).toContain('honor');
    expect(catalog.murder!.declaredIn).toEqual(['honor', 'law']);
    expect(catalog.murder!.crime).toBe(true);
    expect(catalog.robbery_ht_property!.defaultTags).toContain('robbery');
    expect(Object.keys(catalog).filter((k) => k.startsWith('slip_') && k !== 'slip_posh_palaver')).toHaveLength(31);
    expect(catalog.slip_timetable_recital).toMatchObject({ coverCategory: 'baron', severity: 'major' });
    expect(catalog.rough_spit!.coverCategory).toBe('rough');
    expect(catalog.posh_kindness_tip!.coverCategory).toBe('money');
    expect(catalog.agency_capture_witnessed!.coverCategory).toBe('agency');
  });
});

describe('perception helpers (doc 1.5)', () => {
  it('awareness states and fill rates', () => {
    expect([0, 29, 30, 69, 70, 99, 100].map((a) => awarenessState(a, perception))).toEqual(['unaware', 'unaware', 'suspicious', 'suspicious', 'witness', 'witness', 'recognised']);
    expect(sightRangeM(perception, false, false)).toBe(45);
    expect(sightRangeM(perception, true, false)).toBe(15);
    expect(sightRangeM(perception, true, true)).toBe(30);
    expect(awarenessFillPerS(5, 45, perception)).toBe(60);
    expect(awarenessFillPerS(45, 45, perception)).toBe(10);
    expect(awarenessFillPerS(25, 45, perception)).toBe(35);
    expect(awarenessFillPerS(25, 45, perception, true)).toBe(17.5);
    expect(awarenessFillPerS(50, 45, perception)).toBe(0);
    expect(stepAwareness(50, 0, 2, perception)).toBe(20);
  });
  it('witness weights: 1.0 recognised, 0.7 witness, 0.3 sound-only, 0.5 x told', () => {
    expect(witnessWeight('recognised', 'sight', perception)).toBe(1);
    expect(witnessWeight('witness', 'sight', perception)).toBe(0.7);
    expect(witnessWeight('suspicious', 'sound', perception)).toBe(0.3);
    expect(witnessWeight('suspicious', 'sight', perception)).toBe(0);
    const w = makeWitness('npc1', 100, 'sight', perception);
    expect(w).toMatchObject({ state: 'recognised', identified: true, weight: 1 });
    expect(makeWitness('npc2', 100, 'sound', perception).identified).toBe(false); // hearing never identifies
    const t = toldWitness(w, 'npc3', perception);
    expect(t).toMatchObject({ state: 'witness', channel: 'told', weight: 0.5 });
    expect(gangWitness('chr_hob', 'peripheral')).toMatchObject({ gang: true, weight: 0.7 });
  });
});

describe('deed log', () => {
  it('assigns seq, normalises defaults, tags H.T. property, caps at 200', () => {
    const log = createDeedLog();
    const d = appendDeed(log, { type: 'robbery_train', t: 100, owner: 'ht' }, [], catalog);
    expect(d).toMatchObject({ seq: 1, actor: 'player', target: null, magnitude: 1, masked: false, pos: { x: 0, y: 0, z: 0 } });
    expect(d.tags).toEqual(['crime', 'robbery', 'ht_property']);
    for (let i = 0; i < 250; i++) appendDeed(log, { type: 'greet', t: 200 + i }, [], catalog);
    expect(log.entries).toHaveLength(200);
    expect(log.entries[0]!.seq).toBe(52);
    expect(log.nextSeq).toBe(252);
  });
  it('per-day counts and diminishing returns survive the ring', () => {
    const log = createDeedLog(5);
    for (let i = 0; i < 8; i++) appendDeed(log, { type: 'help_stranger', t: 1000 + i }, []);
    expect(countOnDay(log, 'help_stranger', 1000)).toBe(8);
    expect(countOnDay(log, 'help_stranger', 86400 + 5)).toBe(0);
    appendDeed(log, { type: 'help_stranger', t: 86400 + 5 }, []);
    expect(countOnDay(log, 'help_stranger', 86400 + 6)).toBe(1);
    expect([1, 3, 4].map((n) => diminishingMult(n, 3, 0.25))).toEqual([1, 1, 0.25]);
  });
  it('decay and queries', () => {
    const log = createDeedLog();
    const a = appendDeed(log, { type: 'slip_i_say', t: 0, region: 'big_lonesome' }, [gangWitness('chr_hob', 'clear')], catalog);
    appendDeed(log, { type: 'murder', t: 10, region: 'the_scorch' }, [{ id: 'npc', channel: 'sight', state: 'witness', clarity: 0.8, identified: false, weight: 0.7 }], catalog);
    appendDeed(log, { type: 'slip_whom', t: 20 }, [gangWitness('chr_dee', 'peripheral')], catalog);
    expect(deedWeightAt(a, 3 * 86400, 3)).toBeCloseTo(0.5, 12);
    expect(queryDeeds(log, { typePrefix: 'slip_' }).map((d) => d.type)).toEqual(['slip_i_say', 'slip_whom']);
    expect(queryDeeds(log, { witnessedBy: 'chr_dee' })).toHaveLength(1);
    expect(queryDeeds(log, { seenByGang: true, newestFirst: true, limit: 1 })[0]!.type).toBe('slip_whom');
    expect(queryDeeds(log, { coverCategory: 'speech' }, catalog)).toHaveLength(2);
    expect(queryDeeds(log, { tag: 'violent' })).toHaveLength(1);
    expect(queryDeeds(log, { region: 'the_scorch', since: 5, until: 15 })).toHaveLength(1);
    expect(witnessSum(log.entries[1]!)).toBe(0.7);
    expect(JSON.parse(JSON.stringify(log))).toEqual(log);
  });
});

describe('pipeline', () => {
  it('runs consumers in doc order regardless of registration order, after perception and the event', () => {
    const bus = new EventBus();
    const seen: string[] = [];
    bus.on('deed_recorded', () => seen.push('event'));
    bus.on('deed', (d) => seen.push(`deed:${d.type}`));
    const p = createDeedPipeline({ log: createDeedLog(), catalog, bus, perception: { witnessesOf: () => [gangWitness('chr_hob', 'clear')] } });
    for (const c of [...DEED_CONSUMER_ORDER].reverse()) addDeedConsumer(p, c, () => seen.push(c));
    const off = addDeedConsumer(p, 'law', () => seen.push('law2'));
    const d = emitDeed(p, { type: 'rob_store', t: 5 });
    expect(seen).toEqual(['event', 'deed:rob_store', 'law', 'law2', 'decency', 'cover', 'town_talk', 'agency', 'progression']);
    expect(d.witnesses).toHaveLength(1);
    off();
    seen.length = 0;
    emitDeed(p, { type: 'greet', t: 6 }, []);
    expect(seen).not.toContain('law2');
    expect(p.log.entries[1]!.witnesses).toEqual([]);
  });
});
