import { describe, expect, it } from 'vitest';
import { AG, AG_FIXES, RAW_AGENCY, aev, aharness, v } from './harness';
import { Rng } from '../../src/core';
import {
  addDossier,
  agencyApplyEffect,
  agencyOnDeed,
  chapterFloorCap,
  decoyWire,
  heat,
  hireInformant,
  normaliseAgencyData,
  regionOpen,
  returnToSender,
  setChapter,
  tierFromDossier,
  trailOf,
  agentHogtied,
  likenessKnowsHarrowgate,
} from '../../src/agency';

describe('agency data', () => {
  it('canonical ids, seven chapters + epilogue, tools by id', () => {
    expect(AG.trail.home_turf_regions).toEqual(['the_gilded_delta', 'buttermilk_valley']);
    expect(AG_FIXES.some((f) => f.includes('normalised to'))).toBe(false);
    const old = JSON.parse(JSON.stringify(RAW_AGENCY));
    old.trail.home_turf_regions = ['gilded_delta', 'buttermilk_valley'];
    expect(normaliseAgencyData(old).data.trail.home_turf_regions[0]).toBe('the_gilded_delta');
    expect(AG.dossier.chapter_floor_cap['7']).toEqual([4, 5]);
    expect(AG.dossier.chapter_floor_cap['8']).toEqual([4, 5]); // epilogue
    for (const id of ['throw_net', 'parcel_gun', 'lasso', 'bolas', 'catch_pole', 'chaperone_grapple', 'tape_measure', 'chloroform_kerchief', 'sleeping_draught', 'sleeping_draught_phial', 'bloodhound_pair']) expect(AG.tools[id], id).toBeDefined();
  });

  it('region gates (DECISIONS 51)', () => {
    expect(regionOpen('big_lonesome', 1)).toBe(true);
    expect(regionOpen('the_whisperpines', 2)).toBe(false);
    expect(regionOpen('the_whisperpines', 3)).toBe(true);
    expect(regionOpen('the_gilded_delta', 6)).toBe(false);
    expect(regionOpen('hickory_hollows', 7)).toBe(false);
    expect(regionOpen('hickory_hollows', 8)).toBe(true);
  });
});

describe('Dossier and Tier (9.1)', () => {
  it('thresholds 0 / 20 / 50 / 100 / 170 clamped to chapter [floor, cap]', () => {
    const t = (d: number, ch: number) => tierFromDossier(AG, d, ch);
    expect([t(0, 6), t(19, 6), t(20, 6), t(49, 6), t(50, 6), t(99, 6), t(100, 6), t(169, 6), t(170, 6)]).toEqual([3, 3, 3, 3, 3, 3, 4, 4, 5]);
    expect([t(0, 1), t(500, 1)]).toEqual([1, 1]);
    expect([t(0, 2), t(25, 2), t(500, 2)]).toEqual([1, 2, 2]);
    expect([t(0, 3), t(60, 3), t(500, 3)]).toEqual([2, 3, 3]);
    expect([t(10, 4), t(120, 4)]).toEqual([2, 4]);
    expect([t(0, 5), t(500, 5)]).toEqual([3, 4]);
    expect([t(0, 7), t(200, 7)]).toEqual([4, 5]);
    expect(chapterFloorCap(AG, 3, { '3': [1, 5] })).toEqual([1, 5]);
  });

  it('PROPERTY: Dossier never decreases and the Tier always respects the chapter caps', () => {
    const h = aharness(1, 1);
    const rng = new Rng(5);
    let last = 0;
    for (let i = 0; i < 3000; i++) {
      if (i % 400 === 0) setChapter(h.s, h.ctx, 1 + Math.floor(i / 400));
      const r = rng.next();
      if (r < 0.3) agencyApplyEffect(h.s, h.ctx, { kind: 'dossier', delta: rng.range(-20, 20) });
      else if (r < 0.5) heat(h.s, h.ctx, rng.pick(['wire_home', 'escape_capture', 'kill_agent', 'recognised_unsilenced', 'photographed'] as const), { draft: rng.int(0, 2) as 0 | 1 | 2 });
      else if (r < 0.6) returnToSender((agentHogtied(h.s), h.s), h.ctx);
      else agencyApplyEffect(h.s, h.ctx, { kind: 'trail', region: 'big_lonesome', delta: rng.range(-30, 30) });
      expect(h.s.dossier).toBeGreaterThanOrEqual(last);
      last = h.s.dossier;
      const [f, c] = chapterFloorCap(AG, h.s.chapter);
      expect(h.s.tier).toBeGreaterThanOrEqual(f);
      expect(h.s.tier).toBeLessThanOrEqual(c);
      expect(trailOf(h.s, 'big_lonesome')).toBeGreaterThanOrEqual(0);
      expect(trailOf(h.s, 'big_lonesome')).toBeLessThanOrEqual(100);
    }
    expect(aev(h, 'agency.tier_changed').length).toBeGreaterThan(3);
  });
});

describe('heat sources (9.2)', () => {
  it('Wire Home +30/+50/+80 Trail, +4/+8/+15 Dossier; a letter of credit sends a team to the telegraph', () => {
    const h = aharness();
    heat(h.s, h.ctx, 'wire_home', { draft: 0 });
    expect([trailOf(h.s, 'big_lonesome'), h.s.dossier]).toEqual([30, 4]);
    heat(h.s, h.ctx, 'wire_home', { draft: 1 });
    expect([trailOf(h.s, 'big_lonesome'), h.s.dossier]).toEqual([80, 12]);
    heat(h.s, h.ctx, 'wire_home', { draft: 2, telegraph: { id: 'tg', pos: v(2050, 2000) } });
    expect([trailOf(h.s, 'big_lonesome'), h.s.dossier]).toEqual([100, 27]);
    const fo = aev(h, 'agency.field_office_dispatched')[0];
    expect(fo.eta_s).toBe(300);
    expect(fo.request.squad_template).toBe('plunkett_netman_pair');
    expect(fo.request.lethal).toBe(false);
  });

  it('signet credit +20 + 1 per $10 and Dossier +2; three marks in 7 days summon the Accountant', () => {
    const h = aharness();
    heat(h.s, h.ctx, 'signet_credit', { amount_c: 15000 });
    expect([trailOf(h.s, 'big_lonesome'), h.s.dossier]).toEqual([35, 2]);
    heat(h.s, h.ctx, 'signet_credit', { amount_c: 100 });
    expect(h.s.director.accountant_due).toBe(false);
    h.clock.t += 8 * 86400; // the first two marks expire
    heat(h.s, h.ctx, 'signet_credit', { amount_c: 100 });
    expect(h.s.director.accountant_due).toBe(false);
    heat(h.s, h.ctx, 'signet_credit', { amount_c: 100 });
    heat(h.s, h.ctx, 'signet_credit', { amount_c: 100 });
    expect(h.s.director.accountant_due).toBe(true);
    expect(aev(h, 'agency.accountant_due').length).toBe(1);
  });

  it('Fresh Notes +5 per $100 spent (accumulated); single purchase >= $200 +8/+1; disguise x0.7; grime x0.5 on recognition', () => {
    const h = aharness();
    heat(h.s, h.ctx, 'fresh_notes_spent', { amount_c: 6000 });
    expect(trailOf(h.s, 'big_lonesome')).toBe(0);
    heat(h.s, h.ctx, 'fresh_notes_spent', { amount_c: 15000 });
    expect(trailOf(h.s, 'big_lonesome')).toBe(10);
    heat(h.s, h.ctx, 'single_purchase', { amount_c: 19999 });
    expect(trailOf(h.s, 'big_lonesome')).toBe(10);
    heat(h.s, h.ctx, 'single_purchase', { amount_c: 20000 });
    expect([trailOf(h.s, 'big_lonesome'), h.s.dossier]).toEqual([18, 1]);
    const d = aharness();
    d.p.disguise = 'disguise_kit';
    heat(d.s, d.ctx, 'photographed');
    expect(trailOf(d.s, 'big_lonesome')).toBeCloseTo(17.5, 9);
    const g = aharness();
    g.p.grime = 60;
    heat(g.s, g.ctx, 'recognised_unsilenced');
    expect(trailOf(g.s, 'big_lonesome')).toBe(7.5);
    expect(g.s.dossier).toBe(2);
  });

  it('photographs leave a likeness: knows_harrowgate 0.4 for 7 days in that region', () => {
    const h = aharness();
    heat(h.s, h.ctx, 'photographed');
    expect(likenessKnowsHarrowgate(h.s, h.ctx, 'big_lonesome')).toBe(0.4);
    h.clock.t += 7 * 86400 + 1;
    expect(likenessKnowsHarrowgate(h.s, h.ctx, 'big_lonesome')).toBe(0);
  });

  it('"every region" sources reach only regions open in this chapter', () => {
    const h = aharness(1, 3);
    heat(h.s, h.ctx, 'newspaper_well_spoken_bandit');
    expect(trailOf(h.s, 'the_whisperpines')).toBe(10);
    expect(trailOf(h.s, 'the_gilded_delta')).toBe(0);
    expect(h.s.dossier).toBe(2);
    heat(h.s, h.ctx, 'family_lawyers', { telegraph: { id: 'tg', pos: v(2050, 2000) } });
    expect(trailOf(h.s, 'buttermilk_valley')).toBe(70);
    expect(h.s.dossier).toBe(14);
  });

  it('deeds map onto heat sources (recognition unless silenced, H.T. robbery, kill_agent, silencing murder)', () => {
    const h = aharness();
    const d = (t: string, tags: string[] = [], magnitude = 1) => agencyOnDeed(h.s, h.ctx, { deed_type: t, actor: 'player', target: null, pos: v(2000, 2000), t: 0, magnitude, masked: false, tags });
    d('recognition', ['silenced']);
    expect(trailOf(h.s, 'big_lonesome')).toBe(0);
    d('recognition');
    expect(trailOf(h.s, 'big_lonesome')).toBe(15);
    d('robbery_train', ['ht']);
    expect(trailOf(h.s, 'big_lonesome')).toBe(35);
    d('kill_agent');
    expect(trailOf(h.s, 'big_lonesome')).toBe(65);
    expect(h.s.dossier).toBe(2 + 3 + 15);
    d('murder', ['silencing']);
    expect(trailOf(h.s, 'big_lonesome')).toBe(85);
  });
});

describe('Trail over time (9.1, 9.3)', () => {
  it('decays 12 per game day here, x2 in other regions, x0.5 on home turf, x2 in camp', () => {
    const h = aharness();
    h.p.noAgency = true; // keep the Director out of it
    for (const r of ['big_lonesome', 'buttermilk_valley', 'the_whisperpines']) agencyApplyEffect(h.s, h.ctx, { kind: 'trail', region: r, delta: 60 });
    h.run(48 * 60, 10); // one game day
    // (the first tick only starts the clock: 10 real s = 300 game s are not counted)
    expect(trailOf(h.s, 'big_lonesome')).toBeCloseTo(48, 1);
    expect(trailOf(h.s, 'buttermilk_valley')).toBeCloseTo(48, 1); // other region x2, home turf x0.5
    expect(Math.abs(trailOf(h.s, 'the_whisperpines') - 36)).toBeLessThan(0.1);
    h.p.pos = v(600, 600); // in camp
    h.run(48 * 60, 10);
    expect(trailOf(h.s, 'big_lonesome')).toBeCloseTo(24, 1);
  });

  it('Grand Terminus +2 per game hour; an upper outfit in public +1 per game hour', () => {
    const h = aharness();
    h.p.noAgency = true;
    h.p.pos = v(9000, 2000);
    h.p.inGT = true;
    h.p.upper = true;
    h.run(120 * 3 + 2, 1); // 3 game hours (+1 tick that starts the clock)
    // +9 gained, minus 12 x 0.5 / 8 = 0.75 home-turf decay over 3 h
    expect(Math.abs(trailOf(h.s, 'the_gilded_delta') - (9 - 0.75))).toBeLessThan(0.2);
  });

  it('reducers: Decoy Wire moves 30 once per game day ($5); an informant takes 20 over a day ($10); Return to Sender -15 / +1', () => {
    const h = aharness();
    agencyApplyEffect(h.s, h.ctx, { kind: 'trail', region: 'big_lonesome', delta: 50 });
    const r = decoyWire(h.s, h.ctx, 'the_scorch');
    expect(r.ok).toBe(true);
    expect([trailOf(h.s, 'big_lonesome'), trailOf(h.s, 'the_scorch')]).toEqual([20, 30]);
    expect(decoyWire(h.s, h.ctx, 'the_scorch')).toEqual({ ok: false, reason: 'once_per_game_day' });
    const i = aharness();
    i.p.noAgency = true;
    agencyApplyEffect(i.s, i.ctx, { kind: 'trail', region: 'big_lonesome', delta: 80 });
    expect(hireInformant(i.s, i.ctx).ok).toBe(true);
    i.run(48 * 60, 10);
    expect(trailOf(i.s, 'big_lonesome')).toBeCloseTo(80 - 20 - 12, 0);
    const t = aharness();
    expect(returnToSender(t.s, t.ctx)).toEqual({ ok: false, reason: 'no_hogtied_agent' });
    agentHogtied(t.s);
    agencyApplyEffect(t.s, t.ctx, { kind: 'trail', region: 'big_lonesome', delta: 40 });
    const rs = returnToSender(t.s, t.ctx);
    expect(rs.ok && rs.result.effects[0]).toEqual({ kind: 'money', cents: -50, reason: 'return_to_sender_postage' });
    expect([trailOf(t.s, 'big_lonesome'), t.s.dossier]).toEqual([25, 1]);
  });

  it('Dossier ignores negative Effects', () => {
    const h = aharness();
    addDossier(h.s, h.ctx, 10);
    agencyApplyEffect(h.s, h.ctx, { kind: 'dossier', delta: -5 });
    expect(h.s.dossier).toBe(10);
  });
});
