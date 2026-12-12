import { describe, expect, it } from 'vitest';
import { deed, evts, harness, saw, v } from './harness';
import {
  arrest,
  bribeLawman,
  cartResolved,
  cartStruggleDue,
  changeBounty,
  createLawState,
  entryWeight,
  gangBreakout,
  grantAlibi,
  hunterOutcome,
  hunterTier,
  huntersEligible,
  jailbreak,
  lawApplyEffect,
  onDeathWhileWanted,
  onUnmaskedInView,
  onWitnessedDeed,
  payBounty,
  payoffCostC,
  raiseTierOnReport,
  serveTime,
  tearPoster,
  townTalkSummary,
  useAlibi,
  wireFamilyLawyers,
} from '../../src/law';
import { LAW } from './harness';

const DAY_REAL_S = 48 * 60;

describe('bounty growth and lying low (8.1, 8.7)', () => {
  it('grows 3% per game day (at 04:00), capped at x1.5 of the original; ledger cap $2,000', () => {
    const h = harness(1, 5 * 3600);
    h.sightings.ids = ['x'];
    changeBounty(h.s, h.ctx, 'big_lonesome', 10000, 'report');
    h.s.regions['big_lonesome']!.last_report_t = h.clock.t;
    h.s.regions['big_lonesome']!.tier = 1; // an open chase: no lying low
    h.run(DAY_REAL_S, 4);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(10300);
    h.run(DAY_REAL_S * 20, 30);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(15000);
    changeBounty(h.s, h.ctx, 'big_lonesome', 500000, 'report');
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(200000);
  });

  it('after 2 clean game days at Tier 0 it falls 10% per day, never below 50% of the original', () => {
    const h = harness(1, 5 * 3600);
    changeBounty(h.s, h.ctx, 'big_lonesome', 10000, 'report');
    h.s.regions['big_lonesome']!.last_report_t = h.clock.t;
    h.run(DAY_REAL_S, 8); // day 1 boundary: 23 h clean: grows
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(10300);
    h.run(DAY_REAL_S, 8); // 47 h: still < 2 days
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(10609);
    h.run(DAY_REAL_S, 8); // 71 h: lying low
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(9548);
    h.run(DAY_REAL_S * 15, 30);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(5000);
  });
});

describe('clearing your name (8.7)', () => {
  it('pay: bounty + $5, x1.25 in another region, Decency discount 10/20/30% at bands 5/6/7; not while Tier > 0', () => {
    const h = harness();
    changeBounty(h.s, h.ctx, 'big_lonesome', 4000, 'report');
    expect(payoffCostC(LAW, h.s, 'big_lonesome', 'big_lonesome', 4)).toBe(4500);
    expect(payoffCostC(LAW, h.s, 'big_lonesome', 'buttermilk_valley', 4)).toBe(5625);
    expect(payoffCostC(LAW, h.s, 'big_lonesome', 'big_lonesome', 5)).toBe(4050);
    expect(payoffCostC(LAW, h.s, 'big_lonesome', 'big_lonesome', 7)).toBe(3150);
    h.s.regions['big_lonesome']!.tier = 1;
    expect(payBounty(h.s, h.ctx, 'big_lonesome', 'big_lonesome')).toEqual({ ok: false, reason: 'tier_active' });
    h.s.regions['big_lonesome']!.tier = 0;
    const r = payBounty(h.s, h.ctx, 'big_lonesome', 'big_lonesome');
    expect(r.ok && r.cost_c).toBe(4500);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(0);
    if (r.ok) expect(r.result.deeds[0]!.deed_type).toBe('pay_bounty_voluntarily');
  });

  it('bribe a lawman: $10 x Tier (half in Hickory), Tier 1-2, bounty <= $50, greed >= 0.4', () => {
    const h = harness();
    raiseTierOnReport(h.s, h.ctx, 'big_lonesome', 2, 'adequate', v(2000, 2100));
    changeBounty(h.s, h.ctx, 'big_lonesome', 4000, 'report');
    expect(bribeLawman(h.s, h.ctx, 'big_lonesome', 0.3)).toEqual({ ok: false, reason: 'greed' });
    const r = bribeLawman(h.s, h.ctx, 'big_lonesome', 0.5);
    expect(r.ok && r.cost_c).toBe(2000);
    expect(h.s.regions['big_lonesome']!.tier).toBe(0);
    const k = harness();
    raiseTierOnReport(k.s, k.ctx, 'hickory_hollows', 1, 'second_thoughts', v(11000, 2000));
    const kr = bribeLawman(k.s, k.ctx, 'hickory_hollows', 0.9);
    expect(kr.ok && kr.cost_c).toBe(500);
    const t3 = harness();
    raiseTierOnReport(t3.s, t3.ctx, 'big_lonesome', 3, 'adequate', v(2000, 2100));
    expect(bribeLawman(t3.s, t3.ctx, 'big_lonesome', 1)).toEqual({ ok: false, reason: 'tier' });
  });

  it('alibi tokens: hold at most 2, clear one crime <= $50 from the last game day', () => {
    const h = harness();
    expect(grantAlibi(h.s, LAW)).toBe(true);
    expect(grantAlibi(h.s, LAW)).toBe(true);
    expect(grantAlibi(h.s, LAW)).toBe(false);
    h.npc('deputy', v(2000, 2100), { is_lawman: true });
    onWitnessedDeed(h.s, h.ctx, deed('robbery_store', v(2000, 2100)), [saw('deputy')]);
    onWitnessedDeed(h.s, h.ctx, deed('theft', v(2000, 2100)), [saw('deputy')]);
    h.run(4);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(4300);
    expect(useAlibi(h.s, h.ctx, 'big_lonesome')).toBe(true);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(4000);
    expect(useAlibi(h.s, h.ctx, 'big_lonesome')).toBe(true); // the $40 store robbery is <= $50 too
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(0);
    expect(grantAlibi(h.s, LAW)).toBe(true);
    h.run(48 * 60 + 10, 10); // more than a game day later
    onWitnessedDeed(h.s, h.ctx, deed('robbery_bank', v(2000, 2100)), [saw('deputy')]);
    h.run(2);
    expect(useAlibi(h.s, h.ctx, 'big_lonesome')).toBe(false); // $200 is too big
  });

  it('wire the family lawyers: every bounty and masked bounty paid; Trail +60 everywhere, Dossier +12; once per chapter', () => {
    const h = harness();
    changeBounty(h.s, h.ctx, 'big_lonesome', 9000, 'report');
    changeBounty(h.s, h.ctx, 'buttermilk_valley', 3000, 'report', true);
    const r = wireFamilyLawyers(h.s, h.ctx, { telegraph_id: 'adequate_telegraph', regions: ['big_lonesome', 'buttermilk_valley'] });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.cleared_c).toBe(12000);
    expect(h.s.regions['big_lonesome']!.bounty_c + h.s.regions['buttermilk_valley']!.masked_c).toBe(0);
    expect(r.result.effects).toContainEqual({ kind: 'trail', region: 'big_lonesome', delta: 60 });
    expect(r.result.effects).toContainEqual({ kind: 'dossier', delta: 12 });
    expect(r.result.effects.some((e) => e.kind === 'custom' && e.type === 'agency.family_lawyers_wired')).toBe(true);
    expect(wireFamilyLawyers(h.s, h.ctx, { telegraph_id: 't', regions: [] })).toEqual({ ok: false, reason: 'used_this_chapter' });
    const again = wireFamilyLawyers(h.s, h.ctx, { telegraph_id: 't', regions: [], allow_second: true });
    expect(again.ok && again.second_use).toBe(true);
  });

  it('masked crimes go on the Masked Stranger bounty; unmasking before a lawman during a chase ties them to him', () => {
    const h = harness();
    h.npc('w', v(2000, 2100), { is_lawman: true });
    h.sightings.ids = ['w'];
    onWitnessedDeed(h.s, h.ctx, deed('robbery_person', v(2000, 2100), { masked: true }), [saw('w', false)]);
    h.run(4);
    expect(h.s.regions['big_lonesome']!.masked_c).toBe(1000);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(0);
    expect(onUnmaskedInView(h.s, h.ctx, 'big_lonesome')).toBe(1000);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(1000);
    expect(evts(h, 'law.link')[0].kind).toBe('masked');
  });

  it('a recognised crime matching the masked description within 3 days links it', () => {
    const h = harness();
    h.npc('w', v(2000, 2100), { is_lawman: true });
    onWitnessedDeed(h.s, h.ctx, deed('theft', v(2000, 2100), { masked: true }), [saw('w', false)]);
    h.run(25);
    onWitnessedDeed(h.s, h.ctx, deed('brandish', v(2000, 2100)), [saw('w', true)]);
    h.run(4);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(300);
    expect(h.s.regions['big_lonesome']!.masked_c).toBe(0);
  });

  it('agency Effects: `bounty` negative pays it down; `law.clear_tier` ends the chase', () => {
    const h = harness();
    changeBounty(h.s, h.ctx, 'big_lonesome', 8000, 'report');
    raiseTierOnReport(h.s, h.ctx, 'big_lonesome', 2, 'adequate', v(2000, 2100));
    lawApplyEffect(h.s, h.ctx, { kind: 'bounty', region: 'big_lonesome', cents: -4000 });
    lawApplyEffect(h.s, h.ctx, { kind: 'custom', type: 'law.clear_tier', data: { region: 'big_lonesome' } });
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(4000);
    expect(h.s.regions['big_lonesome']!.tier).toBe(0);
  });

  it('posters: torn down cut recognition 10% each up to 50%; a lawman seeing it raises Tier 1', () => {
    const h = harness();
    expect(tearPoster(h.s, h.ctx, 'big_lonesome', 'adequate', false)).toBeCloseTo(0.1, 9);
    for (let i = 0; i < 6; i++) tearPoster(h.s, h.ctx, 'big_lonesome', 'adequate', false);
    expect(tearPoster(h.s, h.ctx, 'big_lonesome', 'adequate', true)).toBe(0.5);
    expect(h.s.regions['big_lonesome']!.tier).toBe(1);
  });
});

describe('arrest, jail and death (8.8, 2.5)', () => {
  it('jail: 1 game day, the region bounty clears, 10% of cash (max $100); jailbreak and gang breakout offered', () => {
    const h = harness();
    h.cash.c = 50000;
    changeBounty(h.s, h.ctx, 'big_lonesome', 6000, 'report');
    const a = arrest(h.s, h.ctx, 'big_lonesome', 'adequate', { spirits: 70, members: [{ id: 'chr_a', fondness: 60 }] });
    expect(a.kind).toBe('jail');
    if (a.kind !== 'jail') return;
    expect(a.options).toEqual(['serve', 'jailbreak', 'gang_breakout']);
    expect(a.cash_cost_c).toBe(5000);
    const r = serveTime(h.s, h.ctx, 'big_lonesome');
    expect(r.effects).toContainEqual({ kind: 'money', cents: -5000, reason: 'jail' });
    expect(r.effects.some((e) => e.kind === 'custom' && e.type === 'clock.time_skip' && e.data?.['game_days'] === 1)).toBe(true);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(0);
    h.cash.c = 2000000;
    expect(arrest(h.s, h.ctx, 'big_lonesome', 'adequate').kind === 'jail' && (arrest(h.s, h.ctx, 'big_lonesome', 'adequate') as any).cash_cost_c).toBe(10000);
    expect(jailbreak(h.s, h.ctx, 'big_lonesome', true).deeds[0]!.deed_type).toBe('jailbreak');
    expect(gangBreakout(h.s, h.ctx, ['chr_a', 'chr_b']).effects).toEqual([
      { kind: 'hunch', member: 'chr_a', delta: -5, reason: 'gang_breakout' },
      { kind: 'hunch', member: 'chr_b', delta: -5, reason: 'gang_breakout' },
    ]);
  });

  it('agency interception: at Dossier Tier 3+ in a telegraph town, about half of arrests become captures', () => {
    let n = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const h = harness(seed);
      h.ctx.agency_tier = 3;
      changeBounty(h.s, h.ctx, 'big_lonesome', 6000, 'report');
      const a = arrest(h.s, h.ctx, 'big_lonesome', 'adequate');
      if (a.kind === 'agency_interception') {
        n++;
        expect(h.s.regions['big_lonesome']!.bounty_c).toBe(0);
        expect(a.result.effects[0]).toMatchObject({ kind: 'custom', type: 'agency.capture' });
      }
    }
    expect(n / 400).toBeGreaterThan(0.42);
    expect(n / 400).toBeLessThan(0.58);
    const nt = harness();
    nt.ctx.agency_tier = 5;
    expect(arrest(nt.s, nt.ctx, 'big_lonesome', 'dusty_hole').kind).toBe('jail'); // no telegraph
  });

  it('death while wanted: Tier resets, pay 25% of the bounty as fees (the rest stays); the agency saves him in an encounter', () => {
    const h = harness();
    changeBounty(h.s, h.ctx, 'big_lonesome', 8000, 'report');
    raiseTierOnReport(h.s, h.ctx, 'big_lonesome', 3, 'adequate', v(2000, 2100));
    const d = onDeathWhileWanted(h.s, h.ctx, 'big_lonesome', false);
    expect(d.kind === 'respawn' && d.fee_c).toBe(2000);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(6000);
    expect(h.s.regions['big_lonesome']!.tier).toBe(0);
    expect(onDeathWhileWanted(h.s, h.ctx, 'big_lonesome', true).kind).toBe('agency_saves_him');
  });
});

describe('bounty hunters (8.6)', () => {
  function hunted(seed = 1, bounty = 12000) {
    const h = harness(seed);
    h.view.fn = () => false;
    h.route.points = [v(2000, 2300), v(2000, 2500), v(2000, 2800)];
    changeBounty(h.s, h.ctx, 'big_lonesome', bounty, 'report');
    return h;
  }

  it('tiers by bounty: $100 two-bit, $250 professionals, $600 legends; band 1 +1 tier, band 2 +1 above $400', () => {
    expect(hunterTier(LAW, 9999, 4)).toBeNull();
    expect(hunterTier(LAW, 10000, 4)!.id).toBe('two_bit');
    expect(hunterTier(LAW, 25000, 4)!.id).toBe('professionals');
    expect(hunterTier(LAW, 60000, 4)!.id).toBe('legends');
    expect(hunterTier(LAW, 10000, 1)!.id).toBe('professionals');
    expect(hunterTier(LAW, 30000, 2)!.id).toBe('professionals');
    expect(hunterTier(LAW, 40001, 2)!.id).toBe('legends');
  });

  it('they come only when every rule passes, set up >= 150 m ahead out of view, with a 3 s tell', () => {
    const h = hunted();
    h.player.act['shop'] = true;
    h.run(400, 1);
    expect(evts(h, 'law.hunters_dispatched')).toEqual([]);
    h.player.act['shop'] = false;
    h.run(200, 1);
    const d = evts(h, 'law.hunters_dispatched')[0];
    expect(d).toBeDefined();
    expect(d.request.origin.pos.z - h.player.pos.z).toBeGreaterThanOrEqual(150);
    expect(['scope_glint', 'jingling_spurs', 'campfire', 'whinny']).toContain(d.request.tell);
    expect(d.request.meta.tell_s).toBe(3);
    expect(d.request.orders.kind).toBe('ambush_alive');
    const n = d.request.members.reduce((a: number, m: any) => a + m.count, 0);
    expect(n).toBeGreaterThanOrEqual(2);
    expect(n).toBeLessThanOrEqual(3);
    expect(huntersEligible(h.s, h.ctx).ok).toBe(false); // one group alive
  });

  it('gaps: 12 real minutes after an encounter (20 if he won); at most 3 per real hour', () => {
    const h = hunted();
    h.run(200, 1);
    const g1 = h.s.hunters.active!.id;
    hunterOutcome(h.s, h.ctx, g1, 'player_escaped');
    h.run(11 * 60, 1);
    expect(h.s.hunters.active).toBeNull();
    h.run(60 + 200, 1);
    expect(h.s.hunters.active).not.toBeNull();
    const won = hunterOutcome(h.s, h.ctx, h.s.hunters.active!.id, 'deliver');
    const pay = (won.effects[0] as any).cents;
    expect(pay).toBeGreaterThanOrEqual(1000);
    expect(pay).toBeLessThanOrEqual(4000);
    expect(won.deeds[0]!.deed_type).toBe('deliver_hunter');
    h.run(19 * 60, 1);
    expect(h.s.hunters.active).toBeNull();
    const starts = h.s.hunters.starts_real_s.length;
    expect(starts).toBe(2);
  });

  it('let them go: they skip his next encounter; Rattlesnakes get shot at; hunters win: cart to jail, struggle every 20 s', () => {
    const h = hunted();
    h.run(200, 1);
    hunterOutcome(h.s, h.ctx, h.s.hunters.active!.id, 'let_go');
    expect(h.s.hunters.skip_next).toBe(1);
    const r = hunted(2);
    r.player.band = 1;
    r.run(200, 1);
    expect(evts(r, 'law.hunters_dispatched')[0].request.orders.kind).toBe('shoot_on_sight');
    hunterOutcome(r.s, r.ctx, r.s.hunters.active!.id, 'player_captured');
    expect(cartStruggleDue(r.s, r.ctx)).toBe(false);
    r.clock.real += 20;
    expect(cartStruggleDue(r.s, r.ctx)).toBe(true);
    const out = cartResolved(r.s, r.ctx, 'arrived', 'adequate');
    expect(out!.kind).toBe('jail');
  });
});

describe('Town Talk (3.6)', () => {
  it('records witnessed deeds, decays with a 3-day half-life, pre-alerts lawmen at -20 identified, spreads at 40%/60%', () => {
    const h = harness(1, 5 * 3600);
    h.npc('w', v(2000, 2100));
    onWitnessedDeed(h.s, h.ctx, deed('murder', v(2000, 2100)), [saw('w')]);
    const e = h.s.town_talk['adequate']![0]!;
    expect(e.weight).toBe(-20);
    expect(entryWeight(LAW, e, h.clock.t + 3 * 86400)).toBeCloseTo(-10, 9);
    const sum = townTalkSummary(h.s, LAW, 'adequate', h.clock.t);
    expect(sum.prealert).toBe(true);
    expect(sum.price_mult).toBeCloseTo(1.1, 9);
    expect(sum.palaver).toBe(-15);
    h.run(DAY_REAL_S, 30);
    const pie = h.s.town_talk['humble_pie']; // rail-linked, 4 km: 60%
    expect(pie?.[0]?.from).toBe('adequate');
    expect(pie![0]!.weight / entryWeight(LAW, e, h.clock.t)).toBeCloseTo(0.6, 1);
    const dusty = h.s.town_talk['dusty_hole']; // 4 km, no rail: 40%
    expect(dusty![0]!.weight / entryWeight(LAW, e, h.clock.t)).toBeCloseTo(0.4, 1);
    expect(h.s.town_talk['second_thoughts']).toBeUndefined(); // 9 km away
  });
});

describe('state survives a JSON round-trip', () => {
  it('after a busy afternoon, save/load mid-chase gives the same future', () => {
    const a = harness(9);
    a.npc('w1', v(2000, 2600), { civic: 0.9 });
    onWitnessedDeed(a.s, a.ctx, deed('murder', v(2000, 2600)), [saw('w1')]);
    a.run(200, 0.5);
    const json = JSON.stringify(a.s);
    const b = harness(9);
    Object.assign(b.s, JSON.parse(json));
    b.clock.t = a.clock.t;
    b.clock.real = a.clock.real;
    b.npcs.set('w1', a.npcs.get('w1')!);
    expect(JSON.parse(JSON.stringify(b.s))).toEqual(JSON.parse(json));
    a.run(100, 0.5);
    b.run(100, 0.5);
    expect(JSON.stringify(b.s)).toBe(JSON.stringify(a.s));
    expect(JSON.parse(JSON.stringify(createLawState(3)))).toEqual(createLawState(3));
  });
});
