import { describe, expect, it } from 'vitest';
import { LAW, LAW_FIXES, RAW_LAW } from './harness';
import {
  awarenessState,
  canonicalRegion,
  canReport,
  fillRate,
  maskSuspicion,
  newMeter,
  normaliseLawData,
  recognitionRange,
  recognitionTime,
  sightRange,
  stepAwareness,
  witnessWeight,
  type AwarenessSample,
} from '../../src/law';

const P = LAW.perception;
const sample = (over: Partial<AwarenessSample> = {}): AwarenessSample => ({
  distance_m: 10,
  in_sight_cone: true,
  in_peripheral: true,
  night: false,
  player_lit: false,
  face_visible: true,
  face_cover: 'none',
  crowd_size: 0,
  ...over,
});

describe('law data normalisation', () => {
  it('uses canonical region ids and normalises old ones', () => {
    expect(canonicalRegion('gilded_delta')).toBe('the_gilded_delta');
    expect(canonicalRegion('whisperpines')).toBe('the_whisperpines');
    expect(Object.keys(LAW.regions)).toContain('the_gilded_delta');
    expect(Object.keys(LAW.regions)).toContain('the_whisperpines');
    const old = JSON.parse(JSON.stringify(RAW_LAW));
    old.regions.find((r: any) => r.id === 'the_gilded_delta').id = 'gilded_delta';
    const n = normaliseLawData(old);
    expect(n.data.regions['the_gilded_delta']).toBeDefined();
    expect(n.fixes.some((f) => f.includes('"gilded_delta"'))).toBe(true);
    // Current data no longer needs the rename (the safety net stays silent).
    expect(LAW_FIXES.some((f) => f.includes('normalised to'))).toBe(false);
  });

  it('doc-over-data overrides: Big Lonesome response 60-90 s; return_to_sender fine $1; brawl fine $2', () => {
    expect(LAW.regions['big_lonesome']!.response_s).toEqual([60, 90]);
    expect(LAW.crimes['return_to_sender']!.fine_c).toBe(100);
    expect(LAW.crimes['brawl']!.fine_c).toBe(200);
  });

  it('parses regional quirks (8.5)', () => {
    expect(LAW.regions['the_whisperpines']!.quirks.sight_mult).toBe(0.7);
    expect(LAW.regions['the_whisperpines']!.quirks.gunshot_m).toBe(150);
    expect(LAW.regions['buttermilk_valley']!.quirks.report_speed).toBe(1.2);
    expect(LAW.regions['hickory_hollows']!.quirks.report_speed).toBe(0.7);
    expect(LAW.regions['hickory_hollows']!.quirks.bribe_cost_mult).toBe(0.5);
    expect(LAW.regions['hickory_hollows']!.quirks.never_report_tags).toEqual(['moonshiner']);
    expect(LAW.regions['mudcat_bayou']!.quirks.swamp_tier_decay_mult).toBe(2);
    expect(LAW.regions['mudcat_bayou']!.tier_cap).toBe(2);
    expect(LAW.regions['the_scorch']!.quirks.lawless_settlements).toEqual(['mild_peril']);
    expect(LAW.regions['big_lonesome']!.quirks.marksmen_m).toBe(150);
    expect(LAW.regions['hollerhorn_mountains']!.quirks.snow_tracks_game_days).toBe(1);
    expect(LAW.regions['the_gilded_delta']!.response_s).toEqual([15, 15]);
  });

  it('crime table golden values (8.1)', () => {
    const c = LAW.crimes;
    expect([c['murder']!.bounty_c, c['murder']!.tier_added]).toEqual([5000, 3]);
    expect([c['robbery_bank']!.bounty_c, c['robbery_bank']!.tier_added, c['robbery_bank']!.needs_witness]).toEqual([20000, 4, false]);
    expect(c['loitering_rail_property']!.bounty_c).toBe(100);
    expect(c['robbery_ht_property']!.bounty_c).toBe(0);
  });
});

describe('the awareness meter (1.5)', () => {
  it('fill rate: 60/s at 5 m falling linearly to 10/s at the edge', () => {
    expect(fillRate(P, 3, 45)).toBe(60);
    expect(fillRate(P, 5, 45)).toBe(60);
    expect(fillRate(P, 25, 45)).toBeCloseTo(35, 9);
    expect(fillRate(P, 45, 45)).toBeCloseTo(10, 9);
    expect(fillRate(P, 46, 45)).toBe(0);
  });

  it('sight ranges: day 45, night 15, lit 30; Whisperpines x0.7', () => {
    expect(sightRange(P, false, false)).toBe(45);
    expect(sightRange(P, true, false)).toBe(15);
    expect(sightRange(P, true, true)).toBe(30);
    expect(sightRange(P, false, false, 0.7)).toBeCloseTo(31.5, 9);
    expect(recognitionRange(P, false)).toBe(12);
    expect(recognitionRange(P, true)).toBe(6);
    expect(recognitionRange(P, false, 0.3)).toBeCloseTo(8.4, 9);
    expect(recognitionRange(P, false, 0.9)).toBe(6); // posters cut at most 50%
  });

  it('recognition time: 1 s x face cover x crowd (6+ doubles)', () => {
    expect(recognitionTime(P, 'none', 0)).toBe(1);
    expect(recognitionTime(P, 'hat_low', 0)).toBe(1.5);
    expect(recognitionTime(P, 'bandana', 0)).toBe(3);
    expect(recognitionTime(P, 'theatrical', 0)).toBe(4);
    expect(recognitionTime(P, 'full_mask', 0)).toBe(6);
    expect(recognitionTime(P, 'disguise_kit', 0)).toBe(2);
    expect(recognitionTime(P, 'none', 6)).toBe(2);
    expect(recognitionTime(P, 'bandana', 6, 2)).toBe(6);
  });

  it('a clear sighting at 5 m: Suspicious at 1.0 s (60), Witness at 70 and, face seen 1 s, Recognised', () => {
    let m = newMeter();
    for (let i = 0; i < 60; i++) m = stepAwareness(P, m, sample({ distance_m: 5 }), 1 / 60);
    expect(m.value).toBeCloseTo(60, 6);
    expect(awarenessState(P, m.value)).toBe('suspicious');
    for (let i = 0; i < 11; i++) m = stepAwareness(P, m, sample({ distance_m: 5 }), 1 / 60);
    expect(m.value).toBe(100);
    expect(awarenessState(P, m.value)).toBe('recognised');
    // Face turned away: Witness (99) but never Recognised.
    let n = newMeter();
    for (let i = 0; i < 300; i++) n = stepAwareness(P, n, sample({ distance_m: 5, face_visible: false }), 1 / 60);
    expect(n.value).toBe(99);
    expect(awarenessState(P, n.value)).toBe('witness');
  });

  it('a bandana means Witness but not Recognised for 3 s', () => {
    let m = newMeter();
    for (let i = 0; i < 120; i++) m = stepAwareness(P, m, sample({ distance_m: 5, face_cover: 'bandana' }), 1 / 60);
    expect(awarenessState(P, m.value)).toBe('witness');
    for (let i = 0; i < 70; i++) m = stepAwareness(P, m, sample({ distance_m: 5, face_cover: 'bandana' }), 1 / 60);
    expect(awarenessState(P, m.value)).toBe('recognised');
  });

  it('peripheral fills at half speed; beyond 12 m nobody recognises; drains 15/s', () => {
    let a = newMeter();
    a = stepAwareness(P, a, sample({ in_sight_cone: false, in_peripheral: true, distance_m: 5 }), 0.5);
    expect(a.value).toBeCloseTo(15, 9);
    let b = newMeter();
    for (let i = 0; i < 600; i++) b = stepAwareness(P, b, sample({ distance_m: 20 }), 1 / 60);
    expect(b.value).toBe(99);
    const c = stepAwareness(P, { value: 50, face_s: 0, channel: 'sight' }, sample({ in_sight_cone: false, in_peripheral: false, distance_m: 100 }), 1);
    expect(c.value).toBe(35);
  });

  it('hearing alone never identifies: a gunshot lifts to Suspicious only', () => {
    let m = newMeter();
    for (let i = 0; i < 10; i++) m = stepAwareness(P, m, sample({ in_sight_cone: false, in_peripheral: false, distance_m: 100, gunshot: { distance_m: 100, through_walls: false } }), 0.5);
    expect(awarenessState(P, m.value)).toBe('suspicious');
    expect(m.channel).toBe('sound');
    const far = stepAwareness(P, newMeter(), sample({ in_sight_cone: false, in_peripheral: false, distance_m: 130, gunshot: { distance_m: 130, through_walls: false } }), 0.5);
    expect(far.value).toBe(0);
    const pines = stepAwareness(P, newMeter(), sample({ in_sight_cone: false, in_peripheral: false, distance_m: 130, gunshot: { distance_m: 130, through_walls: false }, quirks: { gunshot_m: 150 } }), 0.5);
    expect(pines.value).toBe(30);
    const walls = stepAwareness(P, newMeter(), sample({ in_sight_cone: false, in_peripheral: false, distance_m: 50, gunshot: { distance_m: 50, through_walls: true } }), 0.5);
    expect(walls.value).toBe(0);
  });

  it('witness weights 1.0 / 0.7 / 0.3 / 0.5 x source; only seen Witness+ can report', () => {
    expect(witnessWeight(P, { npc_id: 'a', channel: 'sight', clarity: 1, identified: true })).toBe(1);
    expect(witnessWeight(P, { npc_id: 'a', channel: 'sight', clarity: 0.8, identified: false })).toBe(0.7);
    expect(witnessWeight(P, { npc_id: 'a', channel: 'sound', clarity: 0.4, identified: false })).toBe(0.3);
    expect(witnessWeight(P, { npc_id: 'a', channel: 'told', clarity: 0.4, identified: false }, 1)).toBe(0.5);
    expect(canReport(P, { npc_id: 'a', channel: 'sight', clarity: 0.75, identified: false })).toBe(true);
    expect(canReport(P, { npc_id: 'a', channel: 'sight', clarity: 0.5, identified: false })).toBe(false);
    expect(canReport(P, { npc_id: 'a', channel: 'sound', clarity: 0.99, identified: false })).toBe(false);
  });

  it('masks (8.4): pulling a bandana up in view, or a full mask in town at Tier 0, makes them Suspicious', () => {
    expect(maskSuspicion({ cover: 'bandana', pulled_up_in_view: true, in_town: false, tier: 0, viewer_is_lawman: false })).toBe(true);
    expect(maskSuspicion({ cover: 'full_mask', pulled_up_in_view: false, in_town: true, tier: 0, viewer_is_lawman: true })).toBe(true);
    expect(maskSuspicion({ cover: 'full_mask', pulled_up_in_view: false, in_town: true, tier: 0, viewer_is_lawman: false })).toBe(false);
    expect(maskSuspicion({ cover: 'bandana', pulled_up_in_view: false, in_town: true, tier: 0, viewer_is_lawman: true })).toBe(false);
  });
});
