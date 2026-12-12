import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import { appendDeed, createDeedLog, gangWitness, type Witness } from '../../src/deeds';
import {
  addDecency,
  applyDecencyEffect,
  bandWithHysteresis,
  buildDecencyConfig,
  chairmanVariant,
  createDecencyState,
  decencyEffects,
  decencyOnDeed,
  decencyUnlocks,
  endingGates,
  passesDecencyGate,
  rawBand,
  type DecencyCtx,
  type HonorData,
} from '../../src/decency';
import { loadData } from '../helpers/data';

const cfg = buildDecencyConfig(loadData<HonorData>('systems/honor.json'), loadData('systems/law.json'));
const seen: Witness = { id: 'npc', channel: 'sight', state: 'witness', clarity: 0.8, identified: false, weight: 0.7 };
const recog: Witness = { ...seen, state: 'recognised', identified: true, weight: 1 };

function world(value?: number) {
  const bus = new EventBus();
  const events: any[] = [];
  bus.on('decency_band_changed', (p) => events.push(p));
  bus.on('ht_inheritance_quip', (p) => events.push({ quip: p }));
  const ctx: DecencyCtx = { state: createDecencyState(cfg, 0, value), cfg, bus };
  const log = createDeedLog();
  let t = 1000;
  const deed = (type: string, witnesses: Witness[] = [], extra: Record<string, unknown> = {}) =>
    decencyOnDeed(ctx, appendDeed(log, { type, t: (t += 10), ...(extra as object) }, witnesses));
  return { ctx, events, deed, log };
}

describe('Decency scale and bands (doc 5.2)', () => {
  it('starts at +5, band 4', () => {
    const { ctx } = world();
    expect(ctx.state.value).toBe(5);
    expect(ctx.state.band).toBe(4);
  });
  it('raw bands match the table', () => {
    expect([-100, -71, -70, -36, -35, -11, -10, 10, 11, 35, 36, 70, 71, 100].map((v) => rawBand(cfg, v))).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]);
  });
  it('hysteresis: 3 points past the edge to change band', () => {
    expect(bandWithHysteresis(cfg, 4, 13)).toBe(4);
    expect(bandWithHysteresis(cfg, 4, 13.5)).toBe(5);
    expect(bandWithHysteresis(cfg, 5, 9)).toBe(5);
    expect(bandWithHysteresis(cfg, 5, 7.5)).toBe(4);
    expect(bandWithHysteresis(cfg, 4, 80)).toBe(7);
    expect(bandWithHysteresis(cfg, 4, -100)).toBe(1);
  });
  it('emits decency_band_changed and records unlocks for band 7 / band 1', () => {
    const { ctx, events } = world();
    addDecency(ctx, 90, 0, 'test');
    expect(events[0]).toMatchObject({ from: 4, to: 7, name: 'Living Saint' });
    expect(decencyUnlocks(cfg, ctx.state)).toEqual(['outfit_preachers_coat', 'outfit_white_hat', 'perk_benefit_of_doubt', 'perk_good_word']);
    addDecency(ctx, -500, 0, 'test');
    expect(ctx.state.value).toBe(-100);
    expect(decencyUnlocks(cfg, ctx.state)).toContain('perk_cold_stare');
  });
});

describe('sources (doc 5.3)', () => {
  it('witness scaling: x (0.5 + 0.5 min(1, sum w)), half value unseen', () => {
    const a = world(0);
    a.deed('help_stranger', [], { data: { template_delta: 8 } });
    expect(a.ctx.state.value).toBe(4);
    const b = world(0);
    b.deed('help_stranger', [seen], { data: { template_delta: 8 } });
    expect(b.ctx.state.value).toBeCloseTo(8 * 0.85, 9);
    const c = world(0);
    c.deed('help_stranger', [seen, seen], { data: { template_delta: 20 } });
    expect(c.ctx.state.value).toBe(8); // clamped to the 3..8 range, full witness
  });
  it('murder -15, x2 if witnessed; lawman -10; agent -12', () => {
    const { ctx, deed } = world(0);
    deed('murder');
    expect(ctx.state.value).toBe(-15);
    deed('murder', [recog]);
    expect(ctx.state.value).toBe(-45);
    deed('murder_lawman');
    deed('kill_agent');
    expect(ctx.state.value).toBe(-67);
  });
  it('rob_person -4, -8 if the victim is low class; law crime ids map to honor deeds', () => {
    const { ctx, deed } = world(0);
    deed('robbery_person');
    deed('rob_person', [], { data: { target_class: 'low' } });
    expect(ctx.state.value).toBe(-12);
    deed('kidnapping'); // law-only crime: law.json decency -3
    expect(ctx.state.value).toBe(-15);
  });
  it('robbing the family railroad is neutral, and the game notices', () => {
    const { ctx, deed, events } = world(0);
    deed('robbery_train', [gangWitness('chr_hob', 'clear')], { owner: 'ht', tags: ['robbery', 'gang_business'] });
    deed('rob_ht_property');
    deed('robbery_ht_property');
    expect(ctx.state.value).toBe(0);
    expect(events.filter((e) => e.quip)).toHaveLength(3);
    expect(events[0].quip.gangNearby).toBe(true);
    deed('robbery_train'); // ordinary passengers
    expect(ctx.state.value).toBe(-3);
  });
  it('donate +1 per $5, capped +10/day; feed_animal +0.5 capped +3/day; antagonize capped -3/day', () => {
    const { ctx, deed } = world(0);
    deed('donate', [], { data: { amount_c: 1500 } });
    expect(ctx.state.value).toBe(3);
    deed('donate', [], { data: { amount_c: 10000 } });
    expect(ctx.state.value).toBe(10);
    const w = world(0);
    for (let i = 0; i < 10; i++) w.deed('feed_animal');
    // 3 at full value (1.5), then x0.25 (0.125 each) until the +3 cap
    expect(w.ctx.state.value).toBeCloseTo(Math.min(3, 1.5 + 7 * 0.125), 9);
    const x = world(0);
    for (let i = 0; i < 30; i++) x.deed('antagonize');
    expect(x.ctx.state.value).toBeCloseTo(-(1.5 + 27 * 0.125 > 3 ? 3 : 1.5 + 27 * 0.125), 9);
  });
  it('diminishing returns: full value 3 times per game day, then x0.25; resets next day', () => {
    const { ctx, deed, log } = world(0);
    for (let i = 0; i < 5; i++) deed('return_lost_item');
    expect(ctx.state.value).toBeCloseTo(9 + 2 * 0.75, 9);
    decencyOnDeed(ctx, appendDeed(log, { type: 'return_lost_item', t: 86400 * 2 }, []));
    expect(ctx.state.value).toBeCloseTo(13.5, 9);
  });
  it('neutral and story deeds; Apologise refunds 25% within 5 real minutes', () => {
    const { ctx, deed, log } = world(0);
    deed('greet');
    deed('sorry_accident');
    expect(ctx.state.value).toBe(0);
    deed('rob_store', [], { target: 'shopkeeper' });
    decencyOnDeed(ctx, appendDeed(log, { type: 'apologise', t: 1100, target: 'shopkeeper' }, []));
    expect(ctx.state.value).toBeCloseTo(-5 + 1.25, 9);
    decencyOnDeed(ctx, appendDeed(log, { type: 'apologise', t: 1200, target: 'shopkeeper' }, []));
    expect(ctx.state.value).toBeCloseTo(-3.75, 9);
    applyDecencyEffect(ctx, { kind: 'decency', delta: 10, reason: 'mission_choice' }, 2000);
    expect(ctx.state.value).toBeCloseTo(6.25, 9);
    expect(ctx.state.log.at(-1)).toMatchObject({ source: 'mission_choice' });
  });
});

describe('effects (doc 5.4, 5.5)', () => {
  it('prices, palaver, law band multipliers, hunters', () => {
    const e = decencyEffects(cfg, { value: 50, band: 6 });
    expect(e.legalShopPriceMult).toBeCloseTo(0.95, 12);
    expect(e.fencePriceMult).toBeCloseTo(1.025, 12);
    expect(e.palaverDisposition).toBe(12.5);
    expect(e.lawWarningMaxC).toBe(1000);
    expect(e.law).toMatchObject({ reportSpeed: 0.8, newBounty: 0.8, stopBonusPts: 10, surrenderOfferS: 5, poster: 'halo' });
    expect(e.huntersShootOnSight).toBe(false);
    const r = decencyEffects(cfg, { value: -80, band: 1 });
    expect(r.legalShopPriceMult).toBeCloseTo(1.08, 12);
    expect(r.huntersShootOnSight).toBe(true);
    expect(r.law).toMatchObject({ reportSpeed: 1.3, newBounty: 1.5, hunterTierShift: 1, poster: 'horns_and_tail' });
    expect(r.gangAttitude).toBe('nervous');
    expect(decencyEffects(cfg, { value: 100, band: 7 }).legalShopPriceMult).toBeCloseTo(0.9, 12);
    expect(decencyEffects(cfg, { value: 65, band: 6 }).gangAttitude).toBe('parson');
  });
  it('encounter gates and endings', () => {
    expect(passesDecencyGate(20, { decency_min: 11 })).toBe(true);
    expect(passesDecencyGate(20, { decency_max: 10 })).toBe(false);
    expect(endingGates(40, 75, { ledger_delivered: true })).toMatchObject({ peoples_line: true, cousin: true, horse: false });
    expect(endingGates(20, 75, { ledger_delivered: true }).peoples_line).toBe(false);
    expect(endingGates(0, null, { horse_bond_max: true }).horse).toBe(true);
    expect(chairmanVariant(-5)).toBe('baron');
  });
  it('state survives a JSON round trip', () => {
    const { ctx, deed } = world();
    deed('rob_store', [seen]);
    expect(JSON.parse(JSON.stringify(ctx.state))).toEqual(ctx.state);
  });
});
