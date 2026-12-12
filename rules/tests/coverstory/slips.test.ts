import { describe, expect, it } from 'vitest';
import {
  addHunch,
  chooseFib,
  createGauge,
  directorBias,
  establishLegend,
  excuseCancel,
  fibOffer,
  fibTick,
  indulgeRewardEffects,
  reflexIndulge,
  reflexPress,
  reflexStep,
  simulateGauge,
  slipCandidates,
  slipDirectorTick,
  slipIneligibleReason,
  slipRatePerRealMin,
  stepGauge,
  gaugeBand,
  gaugeFailure,
  playGaugeAsHuman,
  hunchGain,
  triggerSlip,
  advanceCover,
} from '../../src/coverstory';
import { Rng } from '../../src/core';
import { queryDeeds } from '../../src/deeds';
import { cfg, clear, coverData, makeWorld, roundTrip } from './world';

describe('slip table', () => {
  it('has the 31 slips the doc promises, each with a known category and a reward', () => {
    expect(coverData.slips).toHaveLength(31);
    for (const s of coverData.slips) {
      expect(cfg.catalog[`slip_${s.id}`]).toBeDefined();
      expect(s.tier).toBeGreaterThanOrEqual(1);
      expect(indulgeRewardEffects(s.indulge_reward, ['x']).length).toBeGreaterThan(0);
    }
  });
});

describe('Slip Director (doc 6.5.1)', () => {
  it('rate = base x (0.5 + Polish/50) x chapter x difficulty x bias', () => {
    const { ctx, env } = makeWorld({ startingHunch: 30 });
    ctx.state.polish = 35;
    const sd = cfg.data.slip_director;
    expect(slipRatePerRealMin(ctx)).toBeCloseTo(0.04 * (0.5 + 35 / 50) * sd.chapter_mult[0]!, 12);
    env.chapter = 4;
    for (const id of ctx.state.order) ctx.state.members[id]!.hunch = sd.target_mean_hunch_by_chapter[3]!; // on target: bias 1
    expect(slipRatePerRealMin(ctx)).toBeCloseTo(0.04 * 1.2 * sd.chapter_mult[3]!, 12);
    env.difficulty = 'old_hand';
    expect(slipRatePerRealMin(ctx)).toBeCloseTo(0.04 * 1.2 * sd.chapter_mult[3]! * 1.4, 12);
  });
  it('director bias: bias_high and a tier up when 15+ below target; bias_low and a strong excuse when 15+ above', () => {
    const { ctx, env } = makeWorld();
    const sd = cfg.data.slip_director;
    const target = sd.target_mean_hunch_by_chapter[2]!;
    env.chapter = 3;
    expect(directorBias(ctx)).toMatchObject({ bias: sd.bias_high, tierUp: 1, target });
    for (const id of ctx.state.order) ctx.state.members[id]!.hunch = target + sd.bias_band;
    expect(directorBias(ctx)).toMatchObject({ bias: sd.bias_low, strongExcuse: true });
    for (const id of ctx.state.order) ctx.state.members[id]!.hunch = target - 2;
    expect(directorBias(ctx).bias).toBe(1);
  });
  it('eligibility: audience, no action, cooldown, daily max, objective change', () => {
    const { ctx, env } = makeWorld();
    expect(slipIneligibleReason(ctx)).toBe('no_audience');
    env.view = clear('chr_hob');
    expect(slipIneligibleReason(ctx)).toBeNull();
    env.situation = { ...env.situation, inCombat: true };
    expect(slipIneligibleReason(ctx)).toBe('action');
    env.situation = { ...env.situation, inCombat: false, sinceObjectiveChangeS: 30 };
    expect(slipIneligibleReason(ctx)).toBe('objective_change');
    env.situation = { ...env.situation, sinceObjectiveChangeS: Infinity };
    env.reflexMode = 'auto_stifle';
    triggerSlip(ctx, 'i_say');
    expect(slipIneligibleReason(ctx)).toBe('cooldown');
    env.t += 8 * 60 * 30; // 8 real minutes
    expect(slipIneligibleReason(ctx)).toBeNull();
    for (let i = 0; i < 3; i++) triggerSlip(ctx, 'whom');
    env.t += 8 * 60 * 30;
    expect(slipIneligibleReason(ctx)).toBe('daily_max');
    env.view = [];
    env.situation = { ...env.situation, sceneTags: ['social', 'saloon'] };
    env.t += 86400;
    expect(slipIneligibleReason(ctx)).toBeNull();
  });
  it('context filter and the no-repeat window of 12', () => {
    const { ctx, env } = makeWorld();
    env.reflexMode = 'auto_stifle';
    const camp = slipCandidates(ctx, ['camp']);
    expect(camp).toContain('coffee_wince');
    expect(camp).not.toContain('piano_too_well');
    triggerSlip(ctx, 'coffee_wince');
    expect(slipCandidates(ctx, ['camp'])).not.toContain('coffee_wince');
    for (const id of ['i_say', 'whom', 'napkin_lap', 'pinky_cup', 'gut_fish', 'fast_sums', 'quote_poetry', 'latin_correction', 'my_good_man', 'perfect_grammar', 'refuse_hands', 'outhouse_horror']) triggerSlip(ctx, id);
    expect(slipCandidates(ctx, ['camp'])).toContain('coffee_wince');
  });
  it('slip frequency responds to Polish as specified (long run, caps rarely binding)', () => {
    const count = (polish: number) => {
      const { ctx, env } = makeWorld({ seed: 99 });
      env.reflexMode = 'auto_stifle';
      env.view = clear('chr_hob');
      env.chapter = 3;
      const target = cfg.data.slip_director.target_mean_hunch_by_chapter[2]!;
      let n = 0;
      const hours = 100;
      for (let s = 0; s < hours * 3600; s++) {
        env.t += 30;
        ctx.state.polish = polish;
        for (const id of ctx.state.order) ctx.state.members[id]!.hunch = target; // on target: bias 1 (stifle leaks reset)
        if (slipDirectorTick(ctx, 1)) n++;
      }
      // Expected with the 8-minute cooldown: 1 / (1/rate + 8) per real minute.
      const rate = 0.04 * (0.5 + polish / 50) * cfg.data.slip_director.chapter_mult[2]!;
      const expected = (hours * 60) / (1 / rate + 8);
      return { n, expected };
    };
    const low = count(5);
    const high = count(80);
    expect(low.n / low.expected).toBeGreaterThan(0.85);
    expect(low.n / low.expected).toBeLessThan(1.15);
    expect(high.n / high.expected).toBeGreaterThan(0.85);
    expect(high.n / high.expected).toBeLessThan(1.15);
    expect(high.n).toBeGreaterThan(low.n * 2);
  });
  it('a director slip never takes a member from below 90 to 100', () => {
    const { ctx, env } = makeWorld();
    ctx.state.members.chr_pratt!.hunch = 89;
    env.view = clear('chr_pratt');
    triggerSlip(ctx, 'school_song', { director: true });
    reflexIndulge(ctx);
    chooseFib(ctx, null);
    expect(ctx.state.members.chr_pratt!.hunch).toBe(99);
    ctx.state.members.chr_pratt!.hunch = 92;
    env.t += 86400;
    triggerSlip(ctx, 'timetable_recital', { director: true });
    reflexIndulge(ctx);
    chooseFib(ctx, null);
    expect(ctx.state.members.chr_pratt!.hunch).toBe(100);
  });
});

describe('the stifle gauge (doc 6.5.2, two-sided since D54)', () => {
  const r = cfg.data.reflex;
  const rise = (tier: number) => r.rise_pct_per_s_base + r.rise_pct_per_s_per_tier * tier;
  const push = (tier: number) => r.stifle_push_pct_per_s + (r.stifle_push_pct_per_s_per_tier ?? 0) * tier;
  it('starts at urge_start, rises by tier, holding pushes by tier, wobbles by tier', () => {
    const g0 = createGauge(2, r);
    expect(g0.marker).toBe(r.urge_start_frac * 100);
    const g1 = stepGauge(g0, 0.25, false, r);
    expect(g1.base).toBeCloseTo(g0.base + rise(2) * 0.25, 9);
    expect(g1.marker).toBeCloseTo(g1.base + r.wobble_amp_pct_per_tier * 2 * Math.sin(2 * Math.PI * r.wobble_hz * 0.25), 9);
    const g2 = stepGauge(g0, 0.25, true, r);
    expect(g2.base).toBeCloseTo(g0.base + (rise(2) - push(2)) * 0.25, 9);
  });
  it('is deterministic and frame-rate independent', () => {
    const hold = (t: number) => t > 0.3 && !(t > 1.5 && t < 1.7);
    const a = simulateGauge(3, r, hold, 1 / 60);
    const b = simulateGauge(3, r, hold, 1 / 60);
    expect(a).toEqual(b);
    const run = (dt: number) => { let g = createGauge(2, r); for (let i = 0; i < Math.round(1 / dt); i++) g = stepGauge(g, dt, g.t < 0.4 - 1e-9, r); return g; };
    expect(run(1 / 30).base).toBeCloseTo(run(1 / 120).base, 6);
  });
  it('holding the whole window over-stifles and fails every tier; doing nothing fails every tier', () => {
    for (const tier of [1, 2, 3]) {
      const held = simulateGauge(tier, r, () => true);
      expect(held.success).toBe(false);
      expect(held.touchedBottom).toBe(true);
      expect(gaugeFailure(held)).toBe('over_stifled');
      const idle = simulateGauge(tier, r, () => false);
      expect(idle.success).toBe(false);
      expect(gaugeFailure(idle)).toBe('urge');
    }
  });
  it('a steady rhythm of short holds wins; skill matters more as the tier rises', () => {
    const band = gaugeBand(r);
    const mid = (band.stiff + band.breeding) / 2;
    // A perfect player (no delay) holding whenever the marker is above mid-band wins every tier.
    for (const tier of [1, 2, 3]) expect(simulateGauge(tier, r, (_t, g) => g.marker > mid).success).toBe(true);
    const rng = new Rng(99);
    const winRate = (tier: number, skill: { reactS: number; delayS: number; noisePct: number }) => {
      let w = 0;
      for (let i = 0; i < 200; i++) if (playGaugeAsHuman(tier, r, skill, () => rng.next(), { phase: rng.range(0, 2 * Math.PI) }).success) w++;
      return w / 200;
    };
    const quick = { reactS: 0.3, delayS: 0.18, noisePct: 3 };
    const slow = { reactS: 0.55, delayS: 0.4, noisePct: 10 };
    expect(winRate(1, quick)).toBeGreaterThan(0.9);
    expect(winRate(3, quick)).toBeGreaterThan(winRate(3, slow));
    expect(winRate(1, slow)).toBeGreaterThan(winRate(3, slow));
    expect(winRate(3, quick)).toBeLessThan(1);
  });
  it('success needs the time in the composure band and never touching either end', () => {
    const band = gaugeBand(r);
    expect(band.stiff).toBeGreaterThan(0);
    expect(band.breeding).toBe(r.breeding_line_frac * 100);
    const g = simulateGauge(1, r, (_t, x) => x.marker > (band.stiff + band.breeding) / 2);
    expect(g.timeInBandS).toBeGreaterThanOrEqual(r.success_time_in_band_s! - 1e-9);
    expect(g.windowS).toBe(r.window_s);
    const touched = simulateGauge(3, r, () => false);
    expect(touched.touchedTop).toBe(true);
    expect(touched.t).toBeLessThan(r.window_s);
  });
  it('old one-sided data still works (no stiff line: holding wins)', () => {
    const legacy = { ...r, stiff_line_frac: undefined, stifle_push_pct_per_s_per_tier: 0, stifle_push_pct_per_s: 45, urge_start_frac: 0.4, rise_pct_per_s_base: 18, rise_pct_per_s_per_tier: 10, wobble_amp_pct_per_tier: 6, wobble_hz: 1.3, success_time_below_s: 1.8 };
    for (const tier of [1, 2, 3]) expect(simulateGauge(tier, legacy, () => true).success).toBe(true);
  });
});

describe('the Reflex card', () => {
  it('stifle: Nerve -10, Polish +1, no deed, witnesses gain only the stifle leak (D54)', () => {
    const { ctx, env } = makeWorld();
    env.view = clear('chr_hob');
    const p0 = ctx.state.polish;
    triggerSlip(ctx, 'pinky_cup');
    const mid = (gaugeBand(cfg.data.reflex).stiff + gaugeBand(cfg.data.reflex).breeding) / 2;
    let res = null;
    for (let i = 0; i < 400 && !res; i++) res = reflexStep(ctx, 1 / 60, ctx.state.reflex!.gauge.marker > mid);
    expect(res!.effects).toEqual([{ kind: 'nerve', delta: -10 }]);
    expect(ctx.state.polish).toBe(p0 + 1);
    expect(ctx.log.entries).toHaveLength(0);
    const leak = cfg.data.reflex.stifled_hunch_frac ?? 0;
    const full = hunchGain(ctx, 'chr_hob', { category: 'table', base: 3 * (cfg.data.reflex.slip_gain_mult ?? 1), severity: 'minor', weight: 1 });
    expect(ctx.state.members.chr_hob!.hunch).toBeCloseTo(full * leak, 9);
  });
  it('holding Stifle through the whole card over-stifles: the slip happens', () => {
    const { ctx, env } = makeWorld();
    env.view = clear('chr_hob');
    triggerSlip(ctx, 'pinky_cup');
    for (let i = 0; i < 400 && ctx.state.reflex; i++) reflexStep(ctx, 1 / 60, true);
    expect(ctx.log.entries).toHaveLength(1);
  });
  it('cannot stifle without 10 Nerve', () => {
    const { ctx, env } = makeWorld();
    env.nerve = 5;
    triggerSlip(ctx, 'pinky_cup');
    expect(reflexPress(ctx)).toBeNull();
    let res = null;
    for (let i = 0; i < 400 && !res; i++) res = reflexStep(ctx, 1 / 60, true);
    expect(ctx.log.entries).toHaveLength(1);
  });
  it('indulge: reward, Polish -8, deed recorded, Fib window opens with held gains', () => {
    const { ctx, env, events } = makeWorld();
    env.view = clear('chr_hob', 'chr_dee');
    const p0 = ctx.state.polish;
    triggerSlip(ctx, 'wine_swirl');
    const res = reflexIndulge(ctx)!;
    expect(res.effects).toEqual([{ kind: 'money', cents: 500, reason: 'slip_reward:won_bet_500c' }]);
    expect(ctx.state.polish).toBe(p0 - 8);
    expect(queryDeeds(ctx.log, { type: 'slip_wine_swirl' })).toHaveLength(1);
    expect(ctx.state.fib).not.toBeNull();
    expect(ctx.state.members.chr_hob!.hunch).toBe(0); // held until the Fib resolves
    expect(ctx.state.fib!.offered).toHaveLength(3);
    expect(events.some((e) => e.type === 'slip_indulged')).toBe(true);
    // timer runs out: say nothing
    fibTick(ctx, 4.01);
    expect(ctx.state.fib).toBeNull();
    expect(ctx.state.members.chr_hob!.hunch).toBeGreaterThan(0);
    expect(events.filter((e) => e.type === 'slip_resolved').at(-1)!.payload.excuse).toBeNull();
  });
  it('zero witnesses: indulging is free', () => {
    const { ctx } = makeWorld();
    triggerSlip(ctx, 'wine_swirl', { witnesses: [] });
    reflexIndulge(ctx);
    expect(ctx.state.fib).toBeNull();
    expect(Object.values(ctx.state.members).every((m) => m.hunch === 0)).toBe(true);
  });
});

describe('the Fib window (doc 6.5.3)', () => {
  it('cancelled = plausibility x (1.1 - 0.3 w) x 0.6^uses', () => {
    const { ctx } = makeWorld();
    // hob worldliness 0.2: mod 1.04. ma_cooked_rich table 0.7
    expect(excuseCancel(ctx, 'chr_hob', 'ma_cooked_rich', 'table')).toBeCloseTo(0.7 * 1.04, 9);
    ctx.state.members.chr_hob!.excuseUses.ma_cooked_rich = 2;
    expect(excuseCancel(ctx, 'chr_hob', 'ma_cooked_rich', 'table')).toBeCloseTo(0.7 * 1.04 * 0.36, 9);
    // `any` fallback
    expect(excuseCancel(ctx, 'chr_pratt', 'travelling_show', 'baron')).toBeCloseTo(0.35 * 0.8, 9);
  });
  it('legend excuses: doc value 0.8 with the Legend, half without', () => {
    const { ctx, env } = makeWorld();
    expect(excuseCancel(ctx, 'chr_hob', 'prison_library', 'learning')).toBeCloseTo(0.4 * 1.04, 9);
    env.chapter = 3;
    establishLegend(ctx, 'jailhouse_scholar');
    expect(excuseCancel(ctx, 'chr_hob', 'prison_library', 'learning')).toBeCloseTo(0.8 * 1.04, 9);
  });
  it('wear-out: the same excuse on the same member cancels less each time, recovers one use per 3 days', () => {
    const { ctx, env } = makeWorld({ t: 5 * 3600 });
    env.view = clear('chr_dee');
    const finals: number[] = [];
    for (let i = 0; i < 4; i++) {
      const before = ctx.state.members.chr_dee!.hunch;
      triggerSlip(ctx, 'napkin_lap');
      reflexIndulge(ctx);
      const gain = ctx.state.fib!.gains.chr_dee!;
      chooseFib(ctx, 'ma_cooked_rich');
      finals.push((ctx.state.members.chr_dee!.hunch - before) / gain);
      ctx.state.slips.cooldownUntil = 0;
      ctx.state.slips.recent = [];
    }
    const c = 0.7 * (1.1 - 0.3 * 0.5);
    expect(finals[0]).toBeCloseTo(1 - c, 9);
    expect(finals[1]).toBeCloseTo(1 - c * 0.6, 9);
    expect(finals[2]).toBeCloseTo(1 - c * 0.36, 9);
    expect(finals[3]).toBeCloseTo(1 - c * 0.216, 9);
    expect(ctx.state.members.chr_dee!.excuseUses.ma_cooked_rich).toBe(4);
    env.t += 3 * 86400;
    advanceCover(ctx);
    expect(ctx.state.members.chr_dee!.excuseUses.ma_cooked_rich).toBe(3);
  });
  it('rough excuse: -1 extra, but +2 with a high-courage member', () => {
    const { ctx, env } = makeWorld();
    env.view = clear('chr_pip', 'chr_captain');
    addHunch(ctx, 'chr_pip', 10);
    addHunch(ctx, 'chr_captain', 10);
    for (const id of ['chr_pip', 'chr_captain']) ctx.state.members[id]!.excuseUses.travelling_show = 1; // so the generic slot offers the rough one
    triggerSlip(ctx, 'i_say');
    reflexIndulge(ctx);
    const g = { ...ctx.state.fib!.gains };
    expect(chooseFib(ctx, 'make_something').ok).toBe(true);
    expect(ctx.state.members.chr_pip!.hunch).toBeCloseTo(10 + g.chr_pip! * (1 - 0.3 * (1.1 - 0.03)) - 1, 9);
    expect(ctx.state.members.chr_captain!.hunch).toBeCloseTo(10 + g.chr_captain! * (1 - 0.3 * (1.1 - 0.24)) + 2, 9);
  });
  it('offer: one generic, legend excuses when a Legend covers it, else category ones', () => {
    const { ctx, env } = makeWorld();
    env.view = clear('chr_hob');
    triggerSlip(ctx, 'latin_correction');
    reflexIndulge(ctx);
    const offered = fibOffer(ctx);
    expect(offered).toHaveLength(3);
    expect(['travelling_show', 'make_something']).toContain(offered[0]);
    expect(offered).toContain('cigar_box');
    chooseFib(ctx, null);
    env.chapter = 3;
    establishLegend(ctx, 'jailhouse_scholar');
    env.t += 86400;
    triggerSlip(ctx, 'quote_poetry');
    reflexIndulge(ctx);
    expect(fibOffer(ctx)).toContain('prison_library');
  });
  it('state with an open card and Fib survives a JSON round trip', () => {
    const { ctx, env } = makeWorld();
    env.view = clear('chr_hob');
    triggerSlip(ctx, 'latin_correction');
    expect(roundTrip(ctx.state)).toEqual(ctx.state);
    reflexIndulge(ctx);
    expect(roundTrip(ctx.state)).toEqual(ctx.state);
  });
});
