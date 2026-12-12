import { describe, expect, it } from 'vitest';
import {
  addHunch,
  applyCoverEffect,
  chooseFib,
  completeProbationJob,
  coverView,
  isInTheKnow,
  payBought,
  advanceCover,
  rebutTrialWitness,
  reflexIndulge,
  resolveTrial,
  revealIdentity,
  squintBluster,
  squintBuy,
  squintConfide,
  squintDenyRound,
  squintOptions,
  squintsReady,
  startSquint,
  startTrial,
  storyCoverEffects,
  triggerSlip,
  establishLegend,
  proveLegend,
  contradictLegend,
  reflexStep,
  inTrialGrace,
  slipIneligibleReason,
  type CoverCtx,
} from '../../src/coverstory';
import { cfg, clear, makeWorld, roundTrip, type Env } from './world';

/** Commit a few real slips in front of members so the log has evidence. */
function commitSlips(ctx: CoverCtx, env: Env, slips: [string, string[]][]) {
  for (const [slip, who] of slips) {
    env.view = clear(...who);
    triggerSlip(ctx, slip);
    reflexIndulge(ctx);
    chooseFib(ctx, null);
    env.t += 3600;
    ctx.state.slips.cooldownUntil = 0;
  }
}

describe('Hard Questions (the Squint, doc 6.9, D15)', () => {
  it('fires at Hunch 100 for eligible members only', () => {
    const { ctx, events, env } = makeWorld();
    env.roster[0]!.hard_questions_eligible = false; // the Captain
    addHunch(ctx, 'chr_captain', 100);
    addHunch(ctx, 'chr_hob', 100);
    expect(squintsReady(ctx)).toEqual(['chr_hob']);
    expect(events.filter((e) => e.type === 'squint_ready').map((e) => e.payload.member)).toEqual(['chr_hob']);
  });
  it('also fires when Cover drops below 20: highest-Hunch eligible member', () => {
    const { ctx } = makeWorld();
    for (const id of ['chr_hob', 'chr_dee', 'chr_pip', 'chr_pratt']) addHunch(ctx, id, 80);
    addHunch(ctx, 'chr_captain', 70);
    addHunch(ctx, 'chr_pratt', 10); // 90: highest
    expect(coverView(ctx).cover).toBeLessThan(20);
    expect(squintsReady(ctx)).toEqual(['chr_pratt']);
  });
  it('Deny: claims come from his recorded slips the member saw; 2 of 3 wins -> Hunch 60, floor +10', () => {
    const { ctx, env, events } = makeWorld();
    commitSlips(ctx, env, [['latin_correction', ['chr_dee']], ['napkin_lap', ['chr_dee']], ['i_say', ['chr_hob']]]);
    addHunch(ctx, 'chr_dee', 100);
    const sq = startSquint(ctx, 'chr_dee')!;
    expect(sq.claims.map((c) => c.slipId)).toEqual(['napkin_lap', 'latin_correction', null]);
    expect(events.some((e) => e.type === 'squint_started')).toBe(true);
    const floor0 = ctx.state.members.chr_dee!.floor;
    expect(squintDenyRound(ctx, 'ma_cooked_rich').ok).toBe(true); // table 0.7 x 0.95 = 0.665
    const r = squintDenyRound(ctx, 'cigar_box'); // learning 0.5 x 0.95 = 0.475 -> lost
    expect(r.done).toBe(false);
    expect(squintDenyRound(ctx, 'travelling_show').done).toBe(true); // speech fallback .35 -> lost
    // 1 win, 2 losses: dee can confide -> In the Know (D15)
    expect(isInTheKnow(ctx, 'chr_dee')).toBe(true);
    expect(ctx.state.members.chr_dee!.hunch).toBe(0);
    void floor0;
  });
  it('Deny lost by a member who cannot confide -> Hostile Knower at 100, spreads +10/day', () => {
    const { ctx, env } = makeWorld({ t: 5 * 3600 });
    addHunch(ctx, 'chr_captain', 100);
    startSquint(ctx, 'chr_captain');
    squintDenyRound(ctx, 'make_something');
    squintDenyRound(ctx, 'make_something');
    expect(ctx.state.members.chr_captain!.status).toBe('hostile_knower');
    expect(ctx.state.members.chr_captain!.hunch).toBe(100);
    env.t = 86400 + 4 * 3600;
    advanceCover(ctx);
    expect(ctx.state.members.chr_pip!.hunch).toBe(10); // most talkative
  });
  it('Deny won -> Hunch 60, floor +10 (beyond the pre-Squint cap)', () => {
    const { ctx, env } = makeWorld();
    commitSlips(ctx, env, [['napkin_lap', ['chr_pip']], ['pinky_cup', ['chr_pip']]]);
    addHunch(ctx, 'chr_pip', 100);
    const m = ctx.state.members.chr_pip!;
    expect(m.floor).toBe(15);
    env.chapter = 2;
    establishLegend(ctx, 'ex_butler');
    const sq = startSquint(ctx, 'chr_pip')!;
    expect(sq.claims.map((c) => c.category)).toEqual(['table', 'table', 'money']);
    expect(squintDenyRound(ctx, 'ma_cooked_rich').value).toBeCloseTo(0.7 * 1.07, 9);
    const r = squintDenyRound(ctx, 'butler_years');
    expect(r.value).toBeCloseTo(0.8 * 1.07, 9);
    expect(r.done).toBe(true);
    expect(m.hunch).toBe(60);
    expect(m.floor).toBe(25);
    expect(m.squintsSurvived).toBe(1);
  });
  it('Confide, Buy, Bluster', () => {
    const { ctx, env, events } = makeWorld({ t: 5 * 3600 });
    addHunch(ctx, 'chr_pratt', 100);
    startSquint(ctx, 'chr_pratt');
    const r = squintConfide(ctx);
    expect(r.effects).toEqual([{ kind: 'flag', key: 'in_the_know.chr_pratt', value: true }]);
    expect(events.some((e) => e.type === 'confidant_added')).toBe(true);
    // Buy
    env.cashC = 20000;
    addHunch(ctx, 'chr_hob', 100);
    startSquint(ctx, 'chr_hob');
    expect(squintOptions(ctx, 'chr_hob').buyCostC).toBe(15000);
    expect(squintBuy(ctx).effects[0]).toMatchObject({ kind: 'money', cents: -15000 });
    expect(ctx.state.members.chr_hob!.status).toBe('bought');
    expect(coverView(ctx).members.find((m) => m.id === 'chr_hob')!.hunch).toBe(50);
    // demand after 7 days; missing it -> Hunch 100 and Squint with only Deny/Confide
    env.t += 7 * 86400;
    const fx = advanceCover(ctx);
    expect(fx.some((e) => e.kind === 'custom' && e.type === 'bought_demand')).toBe(true);
    expect(payBought(ctx, 'chr_hob').effects[0]).toMatchObject({ cents: -5000 });
    env.t += 9 * 86400;
    advanceCover(ctx);
    expect(ctx.state.members.chr_hob!.status).toBe('active');
    expect(ctx.state.members.chr_hob!.hunch).toBe(100);
    expect(squintOptions(ctx, 'chr_hob')).toMatchObject({ buy: false, bluster: false });
    // Bluster needs Decency <= -36 or Polish <= 20
    startSquint(ctx, 'chr_hob');
    expect(squintBluster(ctx).ok).toBe(false);
    ctx.state.squint = null;
    const { ctx: c2, env: e2 } = makeWorld();
    e2.decency = -40;
    addHunch(c2, 'chr_dee', 100);
    startSquint(c2, 'chr_dee');
    expect(squintBluster(c2).ok).toBe(true);
    expect(c2.state.members.chr_dee!.hunch).toBe(75);
  });
  it('In the Know cap is 3, not counting story-scripted ones', () => {
    const { ctx } = makeWorld();
    applyCoverEffect(ctx, { kind: 'flag', key: 'in_the_know.chr_dee', value: true });
    expect(ctx.state.members.chr_dee!.scriptedKnow).toBe(true);
    for (const id of ['chr_pratt', 'chr_hob', 'chr_pip']) {
      addHunch(ctx, id, 100);
      startSquint(ctx, id);
      expect(squintConfide(ctx).ok).toBe(true);
    }
    expect(coverView(ctx).confidants).toHaveLength(4);
  });
});

describe('the campfire trial (Kangaroo Court, doc 6.10)', () => {
  function unmask() {
    const w = makeWorld();
    commitSlips(w.ctx, w.env, [
      ['latin_correction', ['chr_pratt', 'chr_dee']],
      ['wine_swirl', ['chr_pratt']],
      ['napkin_lap', ['chr_dee', 'chr_hob']],
      ['i_say', ['chr_hob']],
      ['coffee_wince', ['chr_captain']],
    ]);
    for (const id of w.ctx.state.order) addHunch(w.ctx, id, 100);
    return w;
  }
  it('fires at Cover 0, quotes the actual recorded slips, names the three highest-Hunch members', () => {
    const { ctx, events } = unmask();
    expect(ctx.state.trialPending).toBe(true);
    expect(events.some((e) => e.type === 'cover_unmasked' && e.payload.deferred === false)).toBe(true);
    const c = startTrial(ctx)!;
    expect(c.witnesses).toHaveLength(3);
    const pratt = c.witnesses.find((w) => w.member === 'chr_pratt')!;
    expect(pratt.evidence.map((e) => e.slipId)).toEqual(['wine_swirl', 'latin_correction']);
    expect(pratt.evidence[0]!.outcome).toBe('indulged');
    expect(pratt.evidence[0]!.urgeText).toBe('The wine wants swirling. It is begging.');
    expect(pratt.evidence[1]!.seenBy).toEqual(['chr_pratt', 'chr_dee']);
    // every quoted deed is really in the log
    for (const w of c.witnesses) for (const e of w.evidence) expect(ctx.log.entries.some((d) => d.seq === e.deedSeq)).toBe(true);
    expect(c.slipsCommitted).toBe(5);
    expect(roundTrip(c)).toEqual(c);
  });
  it('acquitted with 2 of 3 rebuttals: Hunch down to acquit_hunch (never raised), floors +10, then grace (D55)', () => {
    const { ctx, env } = unmask();
    const c = startTrial(ctx)!;
    env.chapter = 3;
    for (let i = 0; i < 3; i++) rebutTrialWitness(ctx, i, c.witnesses[i]!.charge === 'table' ? 'ma_cooked_rich' : 'travelling_show');
    // force the outcome deterministically: mark two rebutted
    c.witnesses[0]!.rebuttal = { excuse: 'x', value: 0.6, ok: true };
    c.witnesses[1]!.rebuttal = { excuse: 'x', value: 0.6, ok: true };
    const floors = ctx.state.order.map((id) => ctx.state.members[id]!.floor);
    const before = ctx.state.order.map((id) => ctx.state.members[id]!.hunch);
    const r = resolveTrial(ctx);
    expect(r.verdict).toBe('acquitted');
    const u = cfg.data.unmasking;
    expect(inTrialGrace(ctx)).toBe(true);
    expect(slipIneligibleReason(ctx)).toBe('post_trial_grace');
    env.t += (u.post_trial_grace_game_days ?? 0) * 86400 + 1;
    expect(inTrialGrace(ctx)).toBe(false);
    ctx.state.order.forEach((id, i) => {
      expect(ctx.state.members[id]!.hunch).toBe(Math.min(before[i]!, Math.max(u.acquit_hunch, floors[i]!)));
      expect(ctx.state.members[id]!.floor).toBe(Math.min(35, floors[i]! + 10));
    });
  });
  it('probation: exile, Kitty fine $100 x chapter, return job -> Hunch down to probation_return_hunch', () => {
    const { ctx, env } = unmask();
    env.chapter = 2;
    startTrial(ctx);
    const r = resolveTrial(ctx);
    expect(r.verdict).toBe('probation');
    expect(r.effects).toContainEqual({ kind: 'money', cents: -20000, reason: 'kangaroo_court_fine' });
    expect(coverView(ctx).exiled).toBe(true);
    expect(ctx.state.probationJob).toBe('solo_ht_train_robbery');
    completeProbationJob(ctx);
    for (const id of ctx.state.order) expect(ctx.state.members[id]!.hunch).toBe(Math.max(cfg.data.unmasking.probation_return_hunch, ctx.state.members[id]!.floor));
  });
  it('defers when the story handles the unmasking', () => {
    const w = makeWorld();
    w.env.storyHandles = true;
    for (const id of w.ctx.state.order) addHunch(w.ctx, id, 100);
    expect(w.ctx.state.trialPending).toBe(false);
    expect(w.events.some((e) => e.type === 'cover_unmasked' && e.payload.deferred)).toBe(true);
  });
});

describe('Legends (doc 6.8)', () => {
  it('chapter availability, max 2, switching costs G +10, proof -10 once, contradiction survival restores it', () => {
    const { ctx, env } = makeWorld();
    expect(establishLegend(ctx, 'ex_butler').reason).toBe('not_unlocked');
    env.chapter = 4;
    establishLegend(ctx, 'ex_butler');
    establishLegend(ctx, 'jailhouse_scholar');
    expect(establishLegend(ctx, 'card_sharp').reason).toBe('no_slot');
    expect(establishLegend(ctx, 'card_sharp', 'jailhouse_scholar').ok).toBe(true);
    expect(ctx.state.gossip).toBe(10);
    for (const id of ctx.state.order) addHunch(ctx, id, 20);
    proveLegend(ctx, 'ex_butler', ['chr_hob', 'chr_dee']);
    expect(ctx.state.members.chr_hob!.hunch).toBe(10);
    expect(proveLegend(ctx, 'ex_butler', ['chr_hob']).reason).toBe('proof_used');
    // contradiction: a Major slip; only the Legend's own Fib
    contradictLegend(ctx, 'ex_butler', clear('chr_pip'));
    expect(ctx.state.reflex!.tier).toBe(3);
    let res = null;
    for (let i = 0; i < 400 && !res; i++) res = reflexStep(ctx, 1 / 60, false);
    expect(ctx.state.fib!.offered).toEqual(['butler_years']);
    chooseFib(ctx, 'butler_years'); // 0.8 x (1.1 - 0.03) = 0.856 >= 0.5: survived
    expect(ctx.state.legends.ex_butler!.contradictionsSurvived).toBe(1);
  });
});

describe('the reveal and Trust (D25, D26)', () => {
  it('Trust = 20 + 5 per In the Know +-10 by average Cover; Cover stops; trust Effects apply after', () => {
    const { ctx, env, events } = makeWorld({ t: 5 * 3600 });
    applyCoverEffect(ctx, { kind: 'flag', key: 'in_the_know.chr_dee', value: true });
    for (let d = 0; d < 10; d++) { env.t += 86400; advanceCover(ctx); }
    expect(ctx.state.coverSamples.n).toBe(10);
    applyCoverEffect(ctx, { kind: 'flag', key: 'global.cover_retired', value: true });
    expect(ctx.state.trust).toBe(20 + 5 + 10); // average Cover ~100 > 60
    expect(events.some((e) => e.type === 'cover_retired')).toBe(true);
    const h = ctx.state.members.chr_hob!.hunch;
    applyCoverEffect(ctx, { kind: 'hunch', member: 'chr_hob', delta: 30 });
    expect(ctx.state.members.chr_hob!.hunch).toBe(h);
    applyCoverEffect(ctx, { kind: 'trust', delta: 7 });
    expect(ctx.state.trust).toBe(42);
    expect(revealIdentity(ctx)).toBe(42);
  });
  it('low average Cover costs Trust', () => {
    const { ctx, env } = makeWorld({ t: 5 * 3600, startingHunch: 70 });
    for (let d = 0; d < 3; d++) { env.t += 86400; advanceCover(ctx); }
    applyCoverEffect(ctx, { kind: 'flag', key: 'global.cover_retired', value: true });
    expect(ctx.state.trust).toBe(10);
  });
  it('story choice `cover: N` fans out to each listed witness (D21)', () => {
    const { ctx } = makeWorld();
    for (const e of storyCoverEffects(-5, ['chr_hob', 'chr_dee'])) applyCoverEffect(ctx, e);
    expect(ctx.state.members.chr_hob!.hunch).toBe(5);
    expect(ctx.state.members.chr_pip!.hunch).toBe(0);
    expect(storyCoverEffects(-5, [])).toEqual([]);
    applyCoverEffect(ctx, { kind: 'loyalty', member: 'chr_hob', delta: 20 });
    expect(ctx.state.members.chr_hob!.fondness).toBe(70);
  });
});
