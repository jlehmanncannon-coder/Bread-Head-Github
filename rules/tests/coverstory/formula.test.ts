import { describe, expect, it } from 'vitest';
import { gangWitness } from '../../src/deeds';
import {
  addFloor,
  addHunch,
  advanceCover,
  applyCoverEffect,
  computeCover,
  coverBandOf,
  coverOnDeed,
  coverView,
  establishLegend,
  hunchGain,
  memberBandOf,
  purchaseBase,
  addKnownTake,
  type CoverCtx,
} from '../../src/coverstory';
import { appendDeed } from '../../src/deeds';
import { cfg, makeWorld, roundTrip } from './world';

const DAY = 86400;

function deed(ctx: CoverCtx, type: string, witnesses: string[], extra: Record<string, unknown> = {}) {
  const d = appendDeed(ctx.log, { type, t: ctx.ports.clock.now(), ...(extra as object) }, witnesses.map((w) => gangWitness(w, 'clear')), cfg.catalog);
  coverOnDeed(ctx, d);
  return d;
}

describe('Cover formula (doc 6.10)', () => {
  it('Cover = 100 - (0.6 max + 0.4 mean)', () => {
    expect(computeCover([0, 0, 0, 0, 50], 0, cfg.data).cover).toBeCloseTo(66, 9);
    expect(computeCover([20, 40, 60], 0, cfg.data).cover).toBeCloseTo(100 - (36 + 16), 9);
    expect(computeCover([], 0, cfg.data).cover).toBe(100);
  });
  it('unmasked at Cover 0 or >= 50% of members at 100', () => {
    expect(computeCover([100, 100, 0, 0], 2, cfg.data).unmasked).toBe(true);
    expect(computeCover([100, 0, 0], 1, cfg.data).unmasked).toBe(false);
    expect(computeCover([100, 100, 100], 3, cfg.data).cover).toBe(0);
  });
  it('bands: Airtight 80+, Snug 60, Frayed 40, Threadbare 20, Hanging 1, Unmasked 0', () => {
    expect([100, 80, 79.9, 60, 40, 20, 19, 1, 0].map((c) => coverBandOf(c, false, cfg.data))).toEqual([
      'airtight', 'airtight', 'snug', 'snug', 'frayed', 'threadbare', 'hanging_by_a_thread', 'hanging_by_a_thread', 'unmasked',
    ]);
    expect(coverBandOf(55, true, cfg.data)).toBe('unmasked');
  });
  it('member bands (doc 6.9)', () => {
    expect([0, 24, 25, 49, 50, 69, 70, 89, 90, 99, 100].map((h) => memberBandOf(h, cfg.data))).toEqual([
      'oblivious', 'oblivious', 'curious', 'curious', 'suspicious', 'suspicious', 'onto_something', 'onto_something', 'nearly_there', 'nearly_there', 'squint',
    ]);
  });
  it('confidants count as 0 and bought as 50', () => {
    const { ctx } = makeWorld();
    ctx.state.members.chr_captain!.hunch = 80;
    ctx.state.members.chr_captain!.status = 'confidant';
    ctx.state.members.chr_hob!.status = 'bought';
    // values: 0 (confidant), 0, 50 (bought), 0, 0 -> max 50, mean 10
    expect(coverView(ctx).cover).toBeCloseTo(66, 9);
  });
});

describe('Hunch gain (doc 6.2)', () => {
  it('golden: base x severity x perceptiveness x worldliness x fondness x w', () => {
    const { ctx } = makeWorld();
    // captain: perc 1.2, worldliness 0.8, fondness 40. learning base 4, moderate x2.
    const g = hunchGain(ctx, 'chr_captain', { category: 'learning', base: 4, severity: 'moderate', weight: 1 });
    expect(g).toBeCloseTo(4 * 2 * 1.2 * (0.4 + 0.6 * 0.8) * (1.2 - 0.004 * 40), 9);
    // peripheral witness weight 0.7
    const gp = hunchGain(ctx, 'chr_captain', { category: 'learning', base: 4, severity: 'moderate', weight: 0.7 });
    expect(gp).toBeCloseTo(g * 0.7, 9);
  });
  it('class resentment multiplies money and baron only', () => {
    const { ctx } = makeWorld();
    const money = hunchGain(ctx, 'chr_hob', { category: 'money', base: 3, severity: 'minor', weight: 1 });
    expect(money).toBeCloseTo(3 * 0.7 * 1.2 * (1.2 - 0.004 * 50), 9);
    const table = hunchGain(ctx, 'chr_hob', { category: 'table', base: 3, severity: 'minor', weight: 1 });
    expect(table).toBeCloseTo(3 * 0.7 * (1.2 - 0.004 * 50), 9);
  });
  it('per-deed cap 35', () => {
    const { ctx } = makeWorld();
    expect(hunchGain(ctx, 'chr_pratt', { category: 'recognition', base: 10, severity: 'major', weight: 1 })).toBe(35);
  });
  it('legend mitigation and confidant shield', () => {
    const { ctx, env } = makeWorld();
    env.chapter = 2;
    const before = hunchGain(ctx, 'chr_hob', { category: 'table', base: 3, severity: 'minor', weight: 1 });
    expect(establishLegend(ctx, 'ex_butler').ok).toBe(true);
    expect(hunchGain(ctx, 'chr_hob', { category: 'table', base: 3, severity: 'minor', weight: 1 })).toBeCloseTo(before * 0.5, 9);
    ctx.state.members.chr_dee!.status = 'confidant';
    env.positions = { chr_dee: 0, chr_hob: 10 };
    expect(hunchGain(ctx, 'chr_hob', { category: 'table', base: 3, severity: 'minor', weight: 1 })).toBeCloseTo(before * 0.25, 9);
  });
  it('difficulty and low Spirits multiply gains', () => {
    const { ctx, env } = makeWorld();
    const base = hunchGain(ctx, 'chr_dee', { category: 'speech', base: 3, severity: 'minor', weight: 1 });
    env.difficulty = 'greenhorn';
    expect(hunchGain(ctx, 'chr_dee', { category: 'speech', base: 3, severity: 'minor', weight: 1 })).toBeCloseTo(base * 0.6, 9);
    env.difficulty = 'hand';
    env.spirits = 30;
    expect(hunchGain(ctx, 'chr_dee', { category: 'speech', base: 3, severity: 'minor', weight: 1 })).toBeCloseTo(base * 1.1, 9);
  });
  it('witnessed deed raises only witnesses and adds Camp Gossip 0.25 x base x max gossip', () => {
    const { ctx } = makeWorld();
    deed(ctx, 'slip_latin_correction', ['chr_hob', 'chr_pip'], { severity: 'moderate' });
    expect(ctx.state.members.chr_hob!.hunch).toBeGreaterThan(0);
    expect(ctx.state.members.chr_pip!.hunch).toBeGreaterThan(0);
    expect(ctx.state.members.chr_dee!.hunch).toBe(0);
    expect(ctx.state.gossip).toBeCloseTo(0.25 * 4 * (cfg.data.reflex.slip_gain_mult ?? 1) * 1.0, 9); // slips carry slip_gain_mult (D54)
  });
  it('baron cruelty only reaches members with class resentment >= 1.0 (doc 5.1)', () => {
    const { ctx } = makeWorld();
    deed(ctx, 'baron_cruelty', ['chr_pratt', 'chr_hob'], { severity: 'moderate' });
    expect(ctx.state.members.chr_pratt!.hunch).toBe(0);
    expect(ctx.state.members.chr_hob!.hunch).toBeCloseTo(5 * 2 * 0.7 * 1.2 * 1.0, 9);
  });
});

describe('money (doc 6.3.1)', () => {
  it('purchase ratio steps against max($10, Known Take 7d)', () => {
    const { ctx } = makeWorld();
    expect(purchaseBase(ctx, 500)).toBe(0);
    expect(purchaseBase(ctx, 600)).toBe(3);
    expect(purchaseBase(ctx, 1100)).toBe(8);
    expect(purchaseBase(ctx, 3100)).toBe(15);
    addKnownTake(ctx, 10000);
    expect(purchaseBase(ctx, 3100)).toBe(0);
    expect(purchaseBase(ctx, 5100)).toBe(3);
  });
  it('Known Take rolls off after 7 days', () => {
    const { ctx, env } = makeWorld();
    addKnownTake(ctx, 10000);
    env.t += 8 * DAY;
    expect(purchaseBase(ctx, 3100)).toBe(15);
  });
  it('Kitty excess: min(15, excess / $10) to everyone present, G += same', () => {
    const { ctx } = makeWorld();
    addKnownTake(ctx, 5000); // $50 seen
    deed(ctx, 'kitty_contribution', ['chr_dee', 'chr_hob'], { data: { amount_c: 10000 } }); // $100 - 1.2 x $50 = $40 excess -> 4
    expect(ctx.state.members.chr_dee!.hunch).toBeCloseTo(4, 9);
    expect(ctx.state.gossip).toBeCloseTo(4, 9);
    deed(ctx, 'kitty_contribution', ['chr_dee'], { data: { amount_c: 50000 } }); // $500 with no new take -> capped 15
    expect(ctx.state.members.chr_dee!.hunch).toBeCloseTo(19, 9);
  });
  it('Curious members notice purchases more (x1.2)', () => {
    const { ctx } = makeWorld();
    deed(ctx, 'purchase', ['chr_dee'], { data: { amount_c: 600 } });
    const first = ctx.state.members.chr_dee!.hunch;
    ctx.state.members.chr_dee!.hunch = 30;
    deed(ctx, 'purchase', ['chr_dee'], { data: { amount_c: 600 } });
    expect(ctx.state.members.chr_dee!.hunch - 30).toBeCloseTo(first * 1.2, 9);
  });
});

describe('residue floors and decay (doc 6.2)', () => {
  it('first crossing of 25/50/75 adds +5 floor; Hunch never decays below it', () => {
    const { ctx, env } = makeWorld();
    addHunch(ctx, 'chr_hob', 30);
    expect(ctx.state.members.chr_hob!.floor).toBe(5);
    addHunch(ctx, 'chr_hob', 25);
    addHunch(ctx, 'chr_hob', 25);
    const m = ctx.state.members.chr_hob!;
    expect(m.hunch).toBe(80);
    expect(m.floor).toBe(15);
    // Crossing again does not stack.
    addHunch(ctx, 'chr_hob', -70);
    expect(m.hunch).toBe(15);
    addHunch(ctx, 'chr_hob', 70);
    expect(m.floor).toBe(15);
    // Enough days of decay to reach the floor: never below 15.
    for (let d = 0; d < Math.ceil(80 / cfg.data.hunch.daily_decay) + 5; d++) {
      env.t += DAY;
      advanceCover(ctx);
      expect(m.hunch).toBeGreaterThanOrEqual(m.floor);
    }
    expect(m.hunch).toBe(15);
  });
  it('floor caps: 20 before a Squint, +10 after, hard max 35', () => {
    const { ctx } = makeWorld();
    const m = ctx.state.members.chr_hob!;
    m.floor = 15;
    addFloor(m, 10, cfg.data);
    expect(m.floor).toBe(25);
    addFloor(m, 10, cfg.data);
    addFloor(m, 10, cfg.data);
    expect(m.floor).toBe(35);
  });
  it('daily decay (cover.json hunch.daily_decay) at 04:00, skipped for members involved in a Cover deed that day', () => {
    const { ctx, env } = makeWorld({ t: 5 * 3600 });
    addHunch(ctx, 'chr_hob', 10);
    addHunch(ctx, 'chr_dee', 10);
    ctx.state.members.chr_hob!.lastInvolvedT = env.t - 2 * DAY;
    env.t = 1 * DAY + 4 * 3600; // next 04:00
    advanceCover(ctx);
    const dd = cfg.data.hunch.daily_decay;
    expect(ctx.state.members.chr_hob!.hunch).toBe(10 - dd);
    expect(ctx.state.members.chr_dee!.hunch).toBe(10); // involved within the day
    env.t += DAY;
    advanceCover(ctx);
    expect(ctx.state.members.chr_dee!.hunch).toBe(10 - dd);
  });
  it('a story `cover` delta moves displayed Cover by exactly that much', () => {
    const { ctx } = makeWorld();
    for (const id of ctx.state.order) addHunch(ctx, id, 20);
    const before = coverView(ctx).cover;
    applyCoverEffect(ctx, { kind: 'cover', delta: -10 });
    expect(coverView(ctx).cover).toBeCloseTo(before - 10, 9);
    applyCoverEffect(ctx, { kind: 'cover', delta: 5 });
    expect(coverView(ctx).cover).toBeCloseTo(before - 5, 9);
  });
});

describe('Camp Gossip diffusion (doc 6.2)', () => {
  it('hourly: +0.03 x G x (0.5 + gossip) while in camp, only up to G; G -5/day; spread over several nights', () => {
    const { ctx, env } = makeWorld({ t: 20 * 3600 });
    applyCoverEffect(ctx, { kind: 'custom', type: 'gossip', data: { delta: 40 } });
    env.inCamp.delete('chr_captain');
    env.t += 3600;
    advanceCover(ctx);
    expect(ctx.state.members.chr_pip!.hunch).toBeCloseTo(0.03 * 40 * 1.5, 9);
    expect(ctx.state.members.chr_dee!.hunch).toBeCloseTo(0.03 * 40 * 1.4, 9);
    expect(ctx.state.members.chr_captain!.hunch).toBe(0);
    // Reference model for 3 more nights.
    const ids = ['chr_pratt', 'chr_hob', 'chr_dee', 'chr_pip'];
    const gossipTrait: Record<string, number> = { chr_pratt: 0.7, chr_hob: 0.4, chr_dee: 0.9, chr_pip: 1.0 };
    const ref: Record<string, number> = Object.fromEntries(ids.map((id) => [id, ctx.state.members[id]!.hunch]));
    let G = 40;
    let t = env.t;
    const floor: Record<string, number> = Object.fromEntries(ids.map((id) => [id, 0]));
    const lastInv: Record<string, number> = Object.fromEntries(ids.map((id) => [id, -1e9]));
    for (let h = 0; h < 72; h++) {
      t += 3600;
      for (const id of ids) {
        if (G > ref[id]!) {
          const before = ref[id]!;
          ref[id] = Math.min(Math.max(before, G), before + 0.03 * G * (0.5 + gossipTrait[id]!));
          for (const th of [25]) if (before < th && ref[id]! >= th) floor[id] = 5;
        }
      }
      if ((t - 4 * 3600) % DAY === 0) {
        for (const id of ids) if (lastInv[id]! <= t - DAY) ref[id] = Math.max(floor[id]!, ref[id]! - cfg.data.hunch.daily_decay);
        G = Math.max(0, G - 5);
      }
    }
    env.t = t;
    advanceCover(ctx);
    for (const id of ids) {
      expect(ctx.state.members[id]!.hunch).toBeCloseTo(ref[id]!, 6);
      expect(ctx.state.members[id]!.hunch).toBeLessThanOrEqual(40);
    }
    expect(ctx.state.gossip).toBeCloseTo(G, 9);
    // Talkative members absorb gossip faster.
    expect(ctx.state.members.chr_pip!.hunch).toBeGreaterThan(ctx.state.members.chr_hob!.hunch);
  });
  it('party nights diffuse x1.6', () => {
    const a = makeWorld({ t: 20 * 3600 });
    const b = makeWorld({ t: 20 * 3600 });
    b.env.party = true;
    for (const w of [a, b]) {
      applyCoverEffect(w.ctx, { kind: 'custom', type: 'gossip', data: { delta: 50 } });
      w.env.t += 3600;
      advanceCover(w.ctx);
    }
    expect(b.ctx.state.members.chr_hob!.hunch).toBeCloseTo(a.ctx.state.members.chr_hob!.hunch * 1.6, 9);
  });
});

describe('state', () => {
  it('survives a JSON round trip', () => {
    const { ctx } = makeWorld();
    deed(ctx, 'slip_i_say', ['chr_hob']);
    addHunch(ctx, 'chr_dee', 40);
    expect(roundTrip(ctx.state)).toEqual(ctx.state);
    expect(roundTrip(ctx.log)).toEqual(ctx.log);
  });
});
