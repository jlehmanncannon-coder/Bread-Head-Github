import { describe, expect, it } from 'vitest';
import {
  advanceCover,
  applyCaptureAftermath,
  applyCoverEffect,
  arriveInCamp,
  bathe,
  buyUpEdition,
  campfireYarn,
  changeOutfit,
  coverView,
  drinkUnderTable,
  forceHabitCheck,
  fortuneRemainingC,
  glanceAtWatch,
  habitCheckHappened,
  horseShineSeen,
  letThemWin,
  onTheAccountEnd,
  onTheAccountRateC,
  onTheAccountStart,
  onTheAccountTick,
  ostentationTick,
  recognitionChance,
  resolveRecognition,
  signOnFathersAccount,
  spendFreshNotes,
  statuses,
  washNotes,
  wireFamilyLawyers,
  wireHome,
  wireHomeTiers,
  addHunch,
  coverOnDeed,
  establishLegend,
} from '../../src/coverstory';
import { appendDeed, gangWitness, queryDeeds } from '../../src/deeds';
import { cfg, clear, makeWorld } from './world';

const H = 3600;
const D = 86400;

describe('the Family Purse (doc 7)', () => {
  it('Wire Home: tiers by chapter, cooldown 3 days, arrives later as Fresh Notes, Trail/Dossier/Polish', () => {
    const { ctx, env } = makeWorld();
    expect(wireHomeTiers(ctx)).toEqual(['pocket_money']);
    expect(wireHome(ctx, 'allowance', 'tg_adequate', 'big_lonesome').reason).toBe('locked');
    const p0 = ctx.state.polish;
    const r = wireHome(ctx, 'pocket_money', 'tg_adequate', 'big_lonesome');
    expect(r.effects).toEqual([{ kind: 'trail', region: 'big_lonesome', delta: 30 }, { kind: 'dossier', delta: 4 }]);
    expect(ctx.state.polish).toBe(p0 + 5);
    expect(wireHome(ctx, 'pocket_money', 'x', 'big_lonesome').reason).toBe('cooldown');
    env.t += H;
    const fx = advanceCover(ctx);
    expect(fx).toContainEqual({ kind: 'custom', type: 'fresh_notes', data: { cents: 10000, office: 'tg_adequate' } });
    env.chapter = 2;
    env.t += 3 * D;
    wireHome(ctx, 'allowance', 'tg', 'big_lonesome');
    expect(ctx.state.stories).toHaveLength(1);
    const g0 = ctx.state.gossip;
    env.t += 2 * D;
    advanceCover(ctx);
    expect(ctx.state.gossip).toBeGreaterThan(g0 - 15); // +10 landed (minus 2 days of -5 decay)
    expect(ctx.state.purse.fortuneDrawnC).toBe(60000);
    expect(fortuneRemainingC(ctx)).toBe(Math.floor(4137720415 + 37 * (env.t / 30) - 60000));
  });
  it('Buy Up the Edition cancels a society story', () => {
    const { ctx, env } = makeWorld();
    env.chapter = 2;
    wireHome(ctx, 'allowance', 'tg', 'big_lonesome');
    buyUpEdition(ctx, ctx.state.stories[0]!.id, 0);
    env.t += 3 * D;
    advanceCover(ctx);
    expect(ctx.state.gossip).toBe(0);
  });
  it('On the Account (signet): Trail +20 + 1/$10, Dossier +2, Polish +10, gang sees -> Major money + recognition; 3 marks -> Accountant', () => {
    const { ctx } = makeWorld();
    const r = signOnFathersAccount(ctx, 12000, 'the_gilded_delta', []);
    expect(r.effects).toEqual([{ kind: 'trail', region: 'the_gilded_delta', delta: 32 }, { kind: 'dossier', delta: 2 }]);
    signOnFathersAccount(ctx, 100, 'the_gilded_delta', clear('chr_hob'));
    expect(queryDeeds(ctx.log, { type: 'purchase' })[0]!.severity).toBe('major');
    expect(queryDeeds(ctx.log, { type: 'recognition' })).toHaveLength(1);
    expect(ctx.state.members.chr_hob!.hunch).toBeGreaterThan(10);
    const r3 = signOnFathersAccount(ctx, 100, 'the_gilded_delta', []);
    expect(r3.effects).toContainEqual({ kind: 'custom', type: 'accountant_encounter', data: { region: 'the_gilded_delta' } });
    expect(signOnFathersAccount(ctx, 100, 'x', []).reason).toBe('account_frozen');
    expect(signOnFathersAccount(ctx, 60000, 'x', []).reason).toBe('amount');
  });
  it('On the Account for the Gilded Hour (D13): $2/s doubling every 2 s, cap $64/s, billed to the family', () => {
    const { ctx } = makeWorld();
    expect(onTheAccountStart(ctx, 'big_lonesome').reason).toBe('locked');
    applyCoverEffect(ctx, { kind: 'flag', key: 'global.on_the_account', value: true });
    expect([0, 1.9, 2, 4, 9, 20].map((t) => onTheAccountRateC(ctx, t))).toEqual([200, 200, 400, 800, 3200, 6400]);
    expect(onTheAccountStart(ctx, 'big_lonesome').ok).toBe(true);
    for (let i = 0; i < 60 * 5; i++) onTheAccountTick(ctx, 1 / 60, i === 100 ? clear('chr_dee') : []);
    expect(queryDeeds(ctx.log, { type: 'purchase', witnessedBy: 'chr_dee' })).toHaveLength(1);
    const end = onTheAccountEnd(ctx);
    expect(Math.abs(end.billedC - (200 * 2 + 400 * 2 + 800 * 1))).toBeLessThanOrEqual(20); // one 60 Hz step of slack at each doubling
    expect(end.effects[0]).toEqual({ kind: 'trail', region: 'big_lonesome', delta: 20 + Math.floor(end.billedC / 1000) });
    expect(ctx.state.purse.fortuneDrawnC).toBe(end.billedC);
  });
  it('Fresh Notes: spend (Trail +5/$100, money deed if seen) and wash', () => {
    const { ctx } = makeWorld();
    expect(spendFreshNotes(ctx, 20000, 'r', clear('chr_hob')).effects).toEqual([{ kind: 'trail', region: 'r', delta: 10 }]);
    expect(queryDeeds(ctx.log, { type: 'fresh_notes_spent' })).toHaveLength(1);
    expect(washNotes(ctx, 'fence', 10000, { region: 'r' }).effects).toEqual([
      { kind: 'custom', type: 'fresh_notes', data: { cents: -10000 } },
      { kind: 'money', cents: 7500, reason: 'wash_fence' },
      { kind: 'trail', region: 'r', delta: 5 },
    ]);
    washNotes(ctx, 'found_on_job', 15000, { region: 'r' });
    expect(ctx.state.knownTakeSinceKittyC).toBe(15000);
    washNotes(ctx, 'found_on_job', 30000, { region: 'r', jobWitnesses: clear('chr_dee') });
    expect(ctx.state.knownTakeSinceKittyC).toBe(35000);
    expect(queryDeeds(ctx.log, { type: 'purchase', witnessedBy: 'chr_dee' })).toHaveLength(1);
  });
  it('family lawyers: Trail +60 everywhere, Dossier +12, agents, telegram; second use in a chapter adds a story', () => {
    const { ctx } = makeWorld();
    const r = wireFamilyLawyers(ctx, 'tg');
    expect(r.effects.filter((e) => e.kind === 'trail')).toHaveLength(3);
    expect(r.effects).toContainEqual({ kind: 'dossier', delta: 12 });
    expect(r.effects).toContainEqual({ kind: 'custom', type: 'clear_all_bounties' });
    expect(ctx.state.stories).toHaveLength(0);
    wireFamilyLawyers(ctx, 'tg');
    expect(ctx.state.stories).toHaveLength(1);
  });
});

describe('statuses, outfits, heirlooms, ostentation', () => {
  it('capture aftermath: Polish 100, Scrubbed 1 day, Evening Dress; arriving in camp costs per witness (D28)', () => {
    const { ctx, env } = makeWorld();
    applyCaptureAftermath(ctx, { witnessedBy: clear('chr_pip') });
    expect(ctx.state.members.chr_pip!.hunch).toBe(25);
    expect(ctx.state.polish).toBe(100);
    expect(statuses(ctx)).toEqual({ scrubbed: true, eveningDress: true });
    arriveInCamp(ctx, clear('chr_hob', 'chr_dee'));
    expect(ctx.state.members.chr_hob!.hunch).toBeCloseTo(12 + 2, 9);
    changeOutfit(ctx, 'low');
    bathe(ctx, 'river');
    expect(statuses(ctx)).toEqual({ scrubbed: false, eveningDress: false });
    applyCaptureAftermath(ctx);
    env.t += D + 1;
    expect(statuses(ctx).scrubbed).toBe(false);
    env.chapter = 3;
  });
  it('travelling_actor Legend halves formal wear (doc 10.7)', () => {
    const { ctx, env } = makeWorld();
    env.chapter = 4;
    applyCoverEffect(ctx, { kind: 'flag', key: 'status.evening_dress', value: true });
    establishLegend(ctx, 'travelling_actor');
    arriveInCamp(ctx, clear('chr_hob'));
    expect(ctx.state.members.chr_hob!.hunch).toBe(6);
  });
  it('fine clothing in camp: +1/h (formula), max 6/day', () => {
    const { ctx, env } = makeWorld({ t: 6 * H });
    env.outfit = 'upper';
    env.t += 12 * H;
    advanceCover(ctx);
    // pip: 1 x 0.9 x 0.6 x 0.88 per hour, capped at 6
    expect(ctx.state.members.chr_pip!.hunch).toBeCloseTo(Math.min(6, 12 * 0.9 * 0.6 * (1.2 - 0.32)), 6);
    expect(ctx.state.members.chr_captain!.hunch).toBe(6);
  });
  it('watch glance: Nerve +15, 120 s cooldown, heirloom deed if seen', () => {
    const { ctx, env } = makeWorld();
    expect(glanceAtWatch(ctx, clear('chr_dee')).effects).toEqual([{ kind: 'nerve', delta: 15 }]);
    expect(glanceAtWatch(ctx, []).reason).toBe('cooldown');
    env.t += 120 * 30;
    expect(glanceAtWatch(ctx, []).ok).toBe(true);
    expect(ctx.state.members.chr_dee!.hunch).toBeCloseTo(4 * 1.0 * 1.0 * (1.2 - 0.24), 9);
  });
  it('satchel search finds a carried heirloom: +30 flat', () => {
    const { ctx, env } = makeWorld({ t: 5 * H, seed: 3 });
    env.heirlooms = ['christening_watch'];
    addHunch(ctx, 'chr_hob', 75);
    let days = 0;
    while (ctx.state.members.chr_hob!.hunch < 100 && days < 40) { env.t += D; advanceCover(ctx); days++; }
    expect(queryDeeds(ctx.log, { type: 'heirloom_found' }).length).toBeGreaterThan(0);
  });
  it('ostentation: gold-washed gun drawn in view adds Hunch, capped at 6 per day', () => {
    const { ctx } = makeWorld();
    for (let i = 0; i < 60 * 60; i++) ostentationTick(ctx, 1 / 60, { weaponRisk: 0.3, tackLeaks: 0 }, clear('chr_hob'));
    expect(ctx.state.members.chr_hob!.hunch).toBeCloseTo(0.3 * 0.05 * 60, 0);
    for (let i = 0; i < 60 * 60 * 30; i++) ostentationTick(ctx, 1 / 60, { weaponRisk: 1, tackLeaks: 2 }, clear('chr_hob'));
    expect(ctx.state.members.chr_hob!.hunch).toBe(6);
  });
  it('horse shine >= 0.6 in camp: a Minor deed once per member per day (D31)', () => {
    const { ctx } = makeWorld();
    horseShineSeen(ctx, 0.5, clear('chr_hob'));
    expect(ctx.log.entries).toHaveLength(0);
    horseShineSeen(ctx, 0.8, clear('chr_hob'));
    horseShineSeen(ctx, 0.8, clear('chr_hob'));
    expect(ctx.log.entries).toHaveLength(1);
    expect(ctx.state.members.chr_hob!.hunch).toBeGreaterThan(0);
  });
});

describe('gang reducers', () => {
  it('rough acts: -2..-5 per witness, capped per member per day (cover.json rough_daily_cap_per_member)', () => {
    const { ctx } = makeWorld();
    addHunch(ctx, 'chr_hob', 40);
    for (let i = 0; i < 5; i++) coverOnDeed(ctx, appendDeed(ctx.log, { type: 'rough_brawl_win', t: ctx.ports.clock.now() }, [gangWitness('chr_hob', 'clear')], cfg.catalog));
    expect(ctx.state.members.chr_hob!.hunch).toBe(40 + cfg.data.lower_sources.rough_daily_cap_per_member);
  });
  it('drink under the table: -15 and forgets the last 24 h of first-hand gains; once a week', () => {
    const { ctx } = makeWorld();
    addHunch(ctx, 'chr_hob', 30);
    addHunch(ctx, 'chr_hob', 10, { firstHand: true });
    expect(drinkUnderTable(ctx, 'chr_hob', true).ok).toBe(true);
    expect(ctx.state.members.chr_hob!.hunch).toBe(15);
    expect(drinkUnderTable(ctx, 'chr_hob', true).reason).toBe('cooldown');
    expect(drinkUnderTable(ctx, 'chr_dee', true).reason).toBe('not_a_drinker');
  });
  it('let them win: -8 per hand, 3 per session', () => {
    const { ctx } = makeWorld();
    addHunch(ctx, 'chr_pratt', 40);
    for (let i = 0; i < 4; i++) letThemWin(ctx, 'chr_pratt', 's1');
    expect(ctx.state.members.chr_pratt!.hunch).toBe(16);
  });
  it('Campfire Yarn: G -10..-25, listeners -3..-8, once per night', () => {
    const { ctx } = makeWorld();
    applyCoverEffect(ctx, { kind: 'custom', type: 'gossip', data: { delta: 50 } });
    addHunch(ctx, 'chr_dee', 20);
    campfireYarn(ctx, 1, ['chr_dee']);
    expect(ctx.state.gossip).toBe(25);
    expect(ctx.state.members.chr_dee!.hunch).toBe(12);
    expect(campfireYarn(ctx, 1, ['chr_dee']).ok).toBe(false);
  });
});

describe('Habit Checks and recognition', () => {
  it('a scripted Habit Check is a forced slip with the gauge; refined -> Fib window', () => {
    const { ctx } = makeWorld();
    const card = forceHabitCheck(ctx, { id: 'ch1_napkin', category: 'table', scriptDelta: -5, witnesses: clear('chr_hob') })!;
    expect(card.tier).toBe(2);
    habitCheckHappened(ctx);
    expect(queryDeeds(ctx.log, { type: 'cover_table' })).toHaveLength(1);
    expect(ctx.state.fib).not.toBeNull();
  });
  it('recognition chance formula and the Hush', () => {
    const { ctx } = makeWorld();
    expect(recognitionChance(ctx, { knowsHarrowgate: 0.9, perceptiveness: 1, face: 'hat', disguise: 'false_moustache', grime: 40, polish: 50 })).toBeCloseTo(0.9 * 0.8 * 1.0 * 0.8 * 0.7, 9);
    const r = resolveRecognition(ctx, { knowsHarrowgate: 1, tone: 'cool', resolvedWithinS: 2, region: 'r', gangNearby: clear('chr_dee') });
    expect(r.silenced).toBe(false);
    expect(r.effects).toContainEqual({ kind: 'trail', region: 'r', delta: 15 });
    expect(queryDeeds(ctx.log, { type: 'recognition' })).toHaveLength(1);
    const r2 = resolveRecognition(ctx, { knowsHarrowgate: 1, tone: 'ask', resolvedWithinS: 1, region: 'r', gangNearby: clear('chr_dee') });
    expect(r2.silenced).toBe(true);
    expect(r2.effects).toEqual([{ kind: 'money', cents: -500, reason: 'hush_bribe' }]);
    expect(queryDeeds(ctx.log, { type: 'recognition' })).toHaveLength(1);
    void coverView;
  });
});
