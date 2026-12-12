import { describe, expect, it } from 'vitest';
import { loadData } from '../helpers/data';
import { normaliseAgencyData } from '../../src/agency/data';
import { courtesyAgentCount, courtesyTimerS, generateCourtesy, validateCourtesy, type CourtesyInput } from '../../src/agency/courtesy';
import { Rng } from '../../src/core';

const { data } = normaliseAgencyData(loadData('systems/agency.json'), loadData('systems/economy.json').trains);

function inputFor(i: number, prev?: { complications: string[]; modules: string[] }): CourtesyInput {
  const r = new Rng(i * 7919 + 13);
  const inDelta = r.chance(0.15);
  return {
    world_seed: 1893 + i * 31,
    capture_number: 1 + (i % 9),
    agency_tier: 1 + (i % 5),
    region: inDelta ? 'the_gilded_delta' : 'big_lonesome',
    route: { route_km: r.range(4, 20), line_id: 'ht_main_line', in_delta: inDelta },
    sympathy: i % 9,
    last_complications: prev?.complications ?? [],
    last_modules: prev?.modules ?? [],
    voluntary: r.chance(0.1),
    gang_witnessed: r.chance(0.2),
    spirits: r.int(0, 100),
    cash_c: r.chance(0.5) ? r.int(0, 20000) : 0,
    fresh_notes_c: r.chance(0.2) ? r.int(0, 20000) : 0,
  };
}

describe('the Courtesy escape generator', () => {
  it('golden formulas: agents 2 + floor(T/2) + floor(captures/2) max 7; timer clamp(km/60 km/h, 9, 15) min', () => {
    expect(courtesyAgentCount(data, 1, 1)).toBe(2);
    expect(courtesyAgentCount(data, 3, 1)).toBe(3);
    expect(courtesyAgentCount(data, 3, 3)).toBe(4);
    expect(courtesyAgentCount(data, 5, 9)).toBe(7);
    expect(courtesyAgentCount(data, 5, 20)).toBe(7);
    expect(courtesyTimerS(data, 5)).toBe(9 * 60);
    expect(courtesyTimerS(data, 12)).toBe(12 * 60);
    expect(courtesyTimerS(data, 40)).toBe(15 * 60);
  });

  it('is deterministic per seed', () => {
    const a = generateCourtesy(data, inputFor(42));
    const b = generateCourtesy(data, inputFor(42));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.parse(JSON.stringify(a))).toEqual(a);
    const c = generateCourtesy(data, { ...inputFor(42), capture_number: inputFor(42).capture_number + 1 });
    expect(JSON.stringify(c)).not.toBe(JSON.stringify(a));
  });

  it('5,000 seeds: >= 3 viable routes, no impossible combinations, good variety', async () => {
    const N = 5000;
    const routeCount: Record<string, number> = {};
    const compCount: Record<string, number> = {};
    const moduleCount: Record<string, number> = {};
    const viableHist: Record<number, number> = {};
    const sets = new Set<string>();
    let repaired = 0;
    let prev: { complications: string[]; modules: string[] } | undefined;
    const problems: string[] = [];
    for (let i = 0; i < N; i++) {
      const inp = inputFor(i, prev);
      const s = generateCourtesy(data, inp);
      for (const p of validateCourtesy(data, s, inp)) problems.push(`seed ${i}: ${p}`);
      expect(s.viable_count).toBeGreaterThanOrEqual(3);
      viableHist[s.viable_count] = (viableHist[s.viable_count] ?? 0) + 1;
      const viable = s.routes.filter((r) => r.viable && r.counts).map((r) => r.id).sort();
      sets.add(viable.join('+'));
      for (const r of viable) routeCount[r] = (routeCount[r] ?? 0) + 1;
      for (const c of s.complications) compCount[c] = (compCount[c] ?? 0) + 1;
      for (const c of s.cars) moduleCount[c.module] = (moduleCount[c.module] ?? 0) + 1;
      if (s.repairs.length) repaired++;
      prev = { complications: s.complications, modules: s.cars.map((c) => c.module) };
    }
    expect(problems.slice(0, 20)).toEqual([]);
    const pct = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).sort().map(([k, v]) => [k, `${((100 * v) / N).toFixed(1)}%`]));
    const survey = { seeds: N, viable_routes: pct(routeCount), complications: pct(compCount), modules: pct(moduleCount), viable_count_hist: viableHist, distinct_route_sets: sets.size, repaired: `${((100 * repaired) / N).toFixed(1)}%` };
    await expect(JSON.stringify(survey, null, 1) + '\n').toMatchFileSnapshot('./__snapshots__/courtesy_survey.json');
    // Variety: every counted route shows up, none dominates the guarantee alone, many distinct combinations.
    for (const id of ['window_leap', 'roof_run', 'uncouple', 'emergency_brake', 'pose_as_staff', 'bribe_porter', 'mail_yourself', 'feign_illness', 'outdrink_escort', 'gift_carriage']) {
      expect(routeCount[id] ?? 0, id).toBeGreaterThan(N * 0.02);
    }
    expect(sets.size).toBeGreaterThan(60);
    for (const c of data.capture.complications) expect(compCount[c] ?? 0, c).toBeGreaterThan(N * 0.1);
    expect(moduleCount['mail_car']! / N).toBeGreaterThan(0.25);
    expect(moduleCount['mail_car']! / N).toBeLessThan(0.42);
    expect(moduleCount['flatcar_with_a_carriage']! / N).toBeGreaterThan(0.1);
    expect(moduleCount['flatcar_with_a_carriage']! / N).toBeLessThan(0.2);
    expect(repaired / N).toBeLessThan(0.35);
  }, 60000);

  it('voluntary capture always has the unlocked cabin window; bridge guarantees the roof run', () => {
    for (let i = 0; i < 300; i++) {
      const v = generateCourtesy(data, { ...inputFor(i), voluntary: true });
      expect(v.cars[v.parlour_index]!.windows).toBe('unlocked');
      expect(v.routes.find((r) => r.id === 'window_leap')!.viable).toBe(true);
      if (v.complications.includes('bridge')) expect(v.routes.find((r) => r.id === 'roof_run')!.viable).toBe(true);
    }
  });

  it('complications never repeat the previous capture; interiors grow more absurd', () => {
    let last: string[] = [];
    for (let n = 1; n <= 12; n++) {
      const s = generateCourtesy(data, { ...inputFor(n), capture_number: n, last_complications: last });
      for (const c of s.complications) expect(last).not.toContain(c);
      last = s.complications;
      const extras = s.cars.flatMap((c) => c.extras);
      if (n >= 3) expect(extras).toContain('string_quartet');
      if (n >= 5) expect(extras).toContain('aquarium');
      if (n < 3) expect(extras).toEqual([]);
    }
  });

  it('feign illness is a trap at Tier 4+, and the sympathiser helps from sympathy 2 (free bribe at 3)', () => {
    const hi = generateCourtesy(data, { ...inputFor(5), agency_tier: 4 });
    expect(hi.routes.find((r) => r.id === 'feign_illness')!.viable).toBe(false);
    const s1 = generateCourtesy(data, { ...inputFor(5), sympathy: 1 });
    expect(s1.sympathiser.item).toBeNull();
    const s3 = generateCourtesy(data, { ...inputFor(5), sympathy: 3 });
    expect(s3.sympathiser.item).not.toBeNull();
    expect(s3.sympathiser.free_bribe).toBe(true);
  });
});
