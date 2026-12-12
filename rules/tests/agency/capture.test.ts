import { describe, expect, it } from 'vitest';
import { aev, aharness, v } from './harness';
import {
  addDossier,
  beginCapture,
  collectParcel,
  conductorKnowsHarrowgate,
  createAgencyState,
  formalWearCampArrival,
  onHtTrainBoarded,
  parcelsWaiting,
  plunkettSpecialEtaS,
  resolveEscape,
  trailOf,
  validateCourtesy,
  agencyTick,
  agencySafeToSave,
  type CaptureArgs,
} from '../../src/agency';

const args = (over: Partial<CaptureArgs> = {}): CaptureArgs => ({
  reason: 'bagged',
  region_bounty_c: 8000,
  gang_witnesses: [],
  weapons: [
    { id: 'revolver_a', value_c: 1500 },
    { id: 'rifle_b', value_c: 3500 },
  ],
  outfit_id: 'outfit_trail_duds',
  rough_consumables: [{ id: 'chewing_tobacco', count: 2 }],
  horse_in_whistle_range: false,
  spirits: 40,
  ...over,
});

describe('capture (10.1, 10.6, 10.7)', () => {
  it('what he loses and keeps, the statuses, half the bounty paid, the Tier cleared', () => {
    const h = aharness(1, 3);
    const out = beginCapture(h.s, h.ctx, args());
    const fx = out.result.effects;
    expect(fx).toContainEqual({ kind: 'bounty', region: 'big_lonesome', cents: -4000 });
    expect(fx).toContainEqual({ kind: 'custom', type: 'law.clear_tier', data: { region: 'big_lonesome' } });
    expect(fx).toContainEqual({ kind: 'custom', type: 'player.status', data: { id: 'evening_dress', on: true } });
    expect(fx).toContainEqual({ kind: 'custom', type: 'player.status', data: { id: 'scrubbed', on: true } });
    expect(fx).toContainEqual({ kind: 'custom', type: 'player.polish_set', data: { value: 100 } });
    expect(fx).toContainEqual({ kind: 'custom', type: 'player.grime_set', data: { value: 0 } });
    expect(fx).toContainEqual({ kind: 'item', id: 'revolver_a', count: -1 });
    expect(fx).toContainEqual({ kind: 'item', id: 'chewing_tobacco', count: -2 });
    expect(fx).toContainEqual({ kind: 'custom', type: 'horses.board_at', data: { stable_id: 'adequate_stable', paid_by: 'agency' } });
    expect(fx.some((e) => e.kind === 'money')).toBe(false); // cash and Fresh Notes are kept
    const skip = fx.find((e) => e.kind === 'custom' && e.type === 'clock.time_skip') as any;
    expect([1, 2]).toContain(skip.data.game_days);
    expect(out.scenario.viable_count).toBeGreaterThanOrEqual(3);
    expect(validateCourtesy(h.ctx.data, out.scenario, { world_seed: 1893, capture_number: 1, agency_tier: h.s.tier, region: 'big_lonesome', route: { route_km: 12, line_id: 'ht_main_line', in_delta: false }, sympathy: 1, last_complications: [], last_modules: [], voluntary: false, gang_witnessed: false, spirits: 40, cash_c: 50000, fresh_notes_c: 0 })).toEqual([]);
    expect(aev(h, 'agency.captured')[0]).toMatchObject({ region: 'big_lonesome', capture_count: 1, witnesses: [] });
    expect(aev(h, 'agency.escape_scenario').length).toBe(1);
    expect(agencySafeToSave(h.s)).toBe(false);
  });

  it('Cover: +25 Hunch flat on every gang member who saw the snatch; formal wear in camp +12 each (x0.5 travelling actor)', () => {
    const h = aharness();
    const out = beginCapture(h.s, h.ctx, args({ gang_witnesses: ['chr_a', 'chr_b'] }));
    expect(out.result.effects.filter((e) => e.kind === 'hunch')).toEqual([
      { kind: 'hunch', member: 'chr_a', delta: 25, reason: 'agency_witnessed_capture' },
      { kind: 'hunch', member: 'chr_b', delta: 25, reason: 'agency_witnessed_capture' },
    ]);
    expect(formalWearCampArrival(h.ctx, ['chr_a'], false)[0]).toMatchObject({ kind: 'hunch', delta: 12 });
    expect(formalWearCampArrival(h.ctx, ['chr_a'], true)[0]).toMatchObject({ delta: 6 });
  });

  it('escape: Trail +15 in the exit region, Dossier +8; weapons mailed back C.O.D. at 10% after 1 game day', () => {
    const h = aharness();
    beginCapture(h.s, h.ctx, args());
    const d0 = h.s.dossier;
    const r = resolveEscape(h.s, h.ctx, { route: 'window_leap', exit_region: 'buttermilk_valley', trunk_recovered: false });
    expect(trailOf(h.s, 'buttermilk_valley')).toBe(15);
    expect(h.s.dossier).toBe(d0 + 8);
    expect(r.effects).toContainEqual({ kind: 'custom', type: 'cover.camp_gossip', data: { delta: 5, reason: 'absence' } });
    const p = parcelsWaiting(h.s, h.ctx)[0]!;
    expect(p).toMatchObject({ fee_c: 500, ready: false, post_office_id: 'adequate_post' });
    expect(collectParcel(h.s, h.ctx, p.id)).toEqual({ ok: false, reason: 'not_yet' });
    h.clock.t += 86400;
    const c = collectParcel(h.s, h.ctx, p.id);
    expect(c.ok && c.result.effects).toEqual([
      { kind: 'money', cents: -500, reason: 'cod_weapons' },
      { kind: 'item', id: 'revolver_a', count: 1 },
      { kind: 'item', id: 'rifle_b', count: 1 },
      { kind: 'item', id: 'outfit_trail_duds', count: 1 },
    ]);
    expect(aev(h, 'agency.escaped')[0]).toMatchObject({ region: 'buttermilk_valley', capture_count: 1, route: 'window_leap' });
  });

  it('the Terminus Gauntlet always works: Dossier +10 more, Gossip +15, he ends up in Grand Terminus; the Trunk returns his gear', () => {
    const h = aharness();
    beginCapture(h.s, h.ctx, args());
    const d0 = h.s.dossier;
    const r = resolveEscape(h.s, h.ctx, { route: 'terminus_gauntlet', exit_region: 'the_gilded_delta', trunk_recovered: true });
    expect(h.s.dossier).toBe(d0 + 8 + 10);
    expect(r.effects).toContainEqual({ kind: 'custom', type: 'cover.camp_gossip', data: { delta: 15, reason: 'missing_two_days_terminus' } });
    expect(r.effects).toContainEqual({ kind: 'custom', type: 'player.teleport', data: { settlement: 'grand_terminus' } });
    expect(r.effects).toContainEqual({ kind: 'item', id: 'rifle_b', count: 1 });
    expect(h.s.parcels).toEqual([]);
  });

  it('a society page 40% of the time, reaching camp 2 game days later', () => {
    let n = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const h = aharness(seed);
      beginCapture(h.s, h.ctx, args());
      resolveEscape(h.s, h.ctx, { route: 'window_leap', exit_region: 'big_lonesome', trunk_recovered: true });
      if (h.s.society_stories.length) {
        n++;
        h.clock.t += 2 * 86400;
        const fx = agencyTick(h.s, h.ctx, 0.1).effects;
        expect(fx[0]).toMatchObject({ kind: 'custom', type: 'cover.society_story', data: { gossip: 10 } });
      }
    }
    expect(n / 300).toBeGreaterThan(0.32);
    expect(n / 300).toBeLessThan(0.48);
  }, 60000);

  it('escalation: agents every 2 captures, sympathy +1 each, no repeated complications, Frequent Traveller at 4', () => {
    const h = aharness(1, 5);
    let last: string[] = [];
    for (let n = 1; n <= 6; n++) {
      const out = beginCapture(h.s, h.ctx, args());
      expect(out.scenario.sympathiser.sympathy).toBe(n);
      for (const c of out.scenario.complications) expect(last).not.toContain(c);
      last = out.scenario.complications;
      const feat = out.result.effects.some((e) => e.kind === 'custom' && e.type === 'progression.feat');
      expect(feat).toBe(n === 4);
      resolveEscape(h.s, h.ctx, { route: 'window_leap', exit_region: 'big_lonesome', trunk_recovered: true });
    }
  });

  it('voluntary capture (an accepted invitation) always unlocks the cabin window', () => {
    const h = aharness();
    const out = beginCapture(h.s, h.ctx, args({ reason: 'voluntary' }));
    expect(out.scenario.cars[out.scenario.parlour_index]!.windows).toBe('unlocked');
  });

  it('state survives a JSON round-trip mid-capture and gives the same future', () => {
    const a = aharness(7, 4);
    a.run(400, 5);
    beginCapture(a.s, a.ctx, args());
    const b = aharness(7, 4);
    Object.assign(b.s, JSON.parse(JSON.stringify(a.s)));
    b.clock.t = a.clock.t;
    b.clock.real = a.clock.real;
    resolveEscape(a.s, a.ctx, { route: 'roof_run', exit_region: 'big_lonesome', trunk_recovered: false });
    resolveEscape(b.s, b.ctx, { route: 'roof_run', exit_region: 'big_lonesome', trunk_recovered: false });
    a.run(600, 5);
    b.run(600, 5);
    expect(JSON.stringify(b.s)).toBe(JSON.stringify(a.s));
    expect(JSON.parse(JSON.stringify(createAgencyState(3)))).toEqual(createAgencyState(3));
  });
});

describe('trains (14.2, 14.5)', () => {
  it('H.T. ride Trail +10 / Dossier +1; at Tier 3+ a snatch team is aboard 20% of the time', () => {
    let aboard = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const h = aharness(seed, 4);
      addDossier(h.s, h.ctx, 50); // Tier 3
      onHtTrainBoarded(h.s, h.ctx, 'ht_101', v(2000, 2000));
      expect(trailOf(h.s, 'big_lonesome')).toBe(10);
      if (aev(h, 'agency.snatch_team_aboard').length) {
        aboard++;
        expect(h.s.encounter?.type).toBe('train_boarding');
      }
    }
    expect(aboard / 400).toBeGreaterThan(0.14);
    expect(aboard / 400).toBeLessThan(0.26);
    const low = aharness(1, 2);
    for (let i = 0; i < 50; i++) onHtTrainBoarded(low.s, low.ctx, 'x', v(2000, 2000));
    expect(aev(low, 'agency.snatch_team_aboard')).toEqual([]);
  });

  it('conductors: H.T. 0.5, Gilded Limited 0.9, +0.4 with his photograph at Tier 3+; the Plunkett Special runs at 70 km/h', () => {
    const h = aharness();
    h.s.tier = 2;
    expect(conductorKnowsHarrowgate(h.s, h.ctx, 'ht', 'big_lonesome')).toBe(0.5);
    h.s.tier = 3;
    expect(conductorKnowsHarrowgate(h.s, h.ctx, 'ht', 'big_lonesome')).toBeCloseTo(0.9, 9);
    expect(conductorKnowsHarrowgate(h.s, h.ctx, 'gilded_limited', 'big_lonesome')).toBe(1);
    expect(conductorKnowsHarrowgate(h.s, h.ctx, 'rival', 'big_lonesome')).toBeCloseTo(0.4, 9);
    expect(plunkettSpecialEtaS(h.ctx, 7000)).toBeCloseTo(360, 6);
  });
});
