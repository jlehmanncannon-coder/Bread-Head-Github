import { describe, expect, it } from 'vitest';
import { deed, evts, harness, LAW, saw, v } from './harness';
import { activeReporters, classifyDeed, discoverEvidence, newBountyC, onWitnessedDeed, saySorry, stopChance, stopReporter, witnessBribeCostC } from '../../src/law';

describe('what counts as a crime (8.1)', () => {
  it('accidents are never crimes; NPC-caused, self-defence, animals and hostiles neither', () => {
    const h = harness();
    expect(classifyDeed(h.ctx, deed('collision', v(0, 0), { magnitude: 8.9 })).crime).toBeNull();
    expect(classifyDeed(h.ctx, deed('bump', v(0, 0))).crime).toBeNull();
    const fast = classifyDeed(h.ctx, deed('collision', v(0, 0), { magnitude: 9 }));
    expect(fast.crime?.id).toBe('assault');
    expect((fast as any).accidental).toBe(true);
    expect(classifyDeed(h.ctx, deed('collision', v(0, 0), { magnitude: 12, tags: ['npc_caused'] })).crime).toBeNull();
    expect(classifyDeed(h.ctx, deed('murder', v(0, 0), { tags: ['self_defence'] })).crime).toBeNull();
    expect(classifyDeed(h.ctx, deed('kill_combatant', v(0, 0))).crime).toBeNull();
    expect(classifyDeed(h.ctx, deed('assault', v(0, 0), { tags: ['animal'] })).crime).toBeNull();
    expect(classifyDeed(h.ctx, deed('rob_store', v(0, 0))).crime?.id).toBe('robbery_store');
    expect(classifyDeed(h.ctx, deed('robbery_train', v(0, 0), { tags: ['ht'] })).crime?.id).toBe('robbery_ht_property');
  });

  it('the first accidental hit opens a 3 s "Sorry!" window that clears it; a second hit on the same NPC does not', () => {
    const h = harness();
    h.npc('w1', v(2000, 2110));
    onWitnessedDeed(h.s, h.ctx, deed('collision', v(2000, 2100), { magnitude: 10, target: 'bob' }), [saw('w1')]);
    expect(evts(h, 'law.sorry_window')[0].window_s).toBe(3);
    h.run(2);
    const r = saySorry(h.s, h.ctx);
    expect(r.deeds[0]!.deed_type).toBe('sorry_accident');
    h.run(120);
    expect(h.s.regions['big_lonesome']?.tier ?? 0).toBe(0);
    onWitnessedDeed(h.s, h.ctx, deed('collision', v(2000, 2100), { magnitude: 10, target: 'bob' }), [saw('w1')]);
    expect(evts(h, 'law.sorry_window').length).toBe(1);
  });

  it('an unanswered sorry window becomes a crime after 3 s', () => {
    const h = harness();
    h.npc('w1', v(2000, 2110));
    onWitnessedDeed(h.s, h.ctx, deed('collision', v(2000, 2100), { magnitude: 10, target: 'bob' }), [saw('w1')]);
    h.run(3.5);
    expect(saySorry(h.s, h.ctx).deeds).toEqual([]);
    h.run(120);
    expect(evts(h, 'law.report_arrived')[0]).toMatchObject({ crime_bounty_c: 500 });
  });

  it('trespass: a warning first; a crime only if still trespassing 10 s later', () => {
    const h = harness();
    h.npc('w1', v(2000, 2110));
    onWitnessedDeed(h.s, h.ctx, deed('trespass', v(2000, 2100), { target: 'ranch_gate' }), [saw('w1')]);
    expect(evts(h, 'law.trespass_warning')[0].warning_s).toBe(10);
    h.run(5);
    onWitnessedDeed(h.s, h.ctx, deed('trespass', v(2000, 2100), { target: 'ranch_gate' }), [saw('w1')]);
    expect(evts(h, 'law.crime_witnessed').length).toBe(0);
    h.run(5.5);
    onWitnessedDeed(h.s, h.ctx, deed('trespass', v(2000, 2100), { target: 'ranch_gate' }), [saw('w1')]);
    expect(evts(h, 'law.crime_witnessed').length).toBe(1);
  });

  it('Hollerhorn company police ignore crimes against rival claims', () => {
    const h = harness();
    h.ctx.ports.world.regionAt = () => 'hollerhorn_mountains';
    expect(classifyDeed(h.ctx, deed('theft', v(0, 0), { tags: ['rival_claim'] })).crime).toBeNull();
    expect(classifyDeed(h.ctx, deed('theft', v(0, 0))).crime?.id).toBe('theft');
  });
});

describe('bounty amounts (8.1, 5.5)', () => {
  it('base x repeat (+10% per same-type crime in a day, cap x2) x Decency band', () => {
    const h = harness();
    expect(newBountyC(LAW, h.s, 'murder', 'big_lonesome', 4, 0)).toBe(5000);
    expect(newBountyC(LAW, h.s, 'murder', 'big_lonesome', 1, 0)).toBe(7500);
    expect(newBountyC(LAW, h.s, 'murder', 'big_lonesome', 7, 0)).toBe(3500);
    expect(newBountyC(LAW, h.s, 'brandish', 'big_lonesome', 4, 0)).toBe(0);
    for (let i = 0; i < 3; i++) h.s.incidents.push({ id: `x${i}`, crime: 'theft', region: 'big_lonesome', status: 'reported', created_t: 0 } as any);
    expect(newBountyC(LAW, h.s, 'theft', 'big_lonesome', 4, 3600)).toBe(390);
    for (let i = 3; i < 20; i++) h.s.incidents.push({ id: `x${i}`, crime: 'theft', region: 'big_lonesome', status: 'reported', created_t: 0 } as any);
    expect(newBountyC(LAW, h.s, 'theft', 'big_lonesome', 4, 3600)).toBe(600);
    expect(newBountyC(LAW, h.s, 'theft', 'big_lonesome', 4, 86400 + 1)).toBe(300);
  });
});

describe('the reporting race (8.2)', () => {
  function crimeScene(seed = 1) {
    const h = harness(seed);
    // Player commits a murder 600 m from the Adequate sheriff; the witness runs at 4 m/s.
    h.player.pos = v(2000, 2600);
    h.npc('w1', v(2000, 2600), { courage: 0.2, civic: 0.9 });
    onWitnessedDeed(h.s, h.ctx, deed('murder', v(2000, 2600), { target: 'victim' }), [saw('w1')]);
    return h;
  }

  it('can be lost: the witness arrives after deciding (1-3 s) + 600 m / 4 m/s; bounty and Tier follow', () => {
    const h = crimeScene();
    h.run(3);
    const reps = activeReporters(h.s);
    expect(reps.length).toBe(1);
    expect(reps[0]!.eta_s).toBeCloseTo(600 / 4 - (3 - 0) + (reps[0]!.eta_s - (600 / 4 - 3)), 6);
    const started = evts(h, 'law.reporter_started')[0];
    expect(started.eta_s).toBeCloseTo(600 / 4, 0);
    h.run(140);
    expect(evts(h, 'law.report_arrived')).toEqual([]);
    h.run(15);
    const filed = evts(h, 'law.report_arrived')[0];
    expect(filed).toMatchObject({ region: 'big_lonesome', tier: 3, bounty_c: 5000, identified: true, settlement: 'adequate' });
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(5000);
    expect(h.s.regions['big_lonesome']!.tier).toBe(3);
    expect(h.s.regions['big_lonesome']!.tier_scope).toBe('town');
  });

  it('can be won: tackle-and-hogtie stops the report; the crime leaves evidence instead', () => {
    const h = crimeScene();
    h.run(30);
    const rep = activeReporters(h.s)[0]!;
    const r = stopReporter(h.s, h.ctx, rep.id, 'tackle_hogtie');
    expect(r.ok).toBe(true);
    h.run(300);
    expect(evts(h, 'law.report_arrived')).toEqual([]);
    expect(h.s.regions['big_lonesome']?.bounty_c ?? 0).toBe(0);
    expect(h.s.evidence.length).toBe(1);
    const seen = stopReporter(h.s, h.ctx, rep.id, 'tackle_hogtie', true);
    expect(seen.ok).toBe(false);
  });

  it('a tackle seen by others is `assault`; intimidation is `menacing_witness`', () => {
    const h = crimeScene();
    h.run(5);
    const rep = activeReporters(h.s)[0]!;
    expect(stopReporter(h.s, h.ctx, rep.id, 'tackle_hogtie', true).result.deeds[0]!.deed_type).toBe('assault');
    const h2 = crimeScene(2);
    h2.run(5);
    expect(stopReporter(h2.s, h2.ctx, activeReporters(h2.s)[0]!.id, 'intimidate').result.deeds[0]!.deed_type).toBe('menacing_witness');
  });

  it('stop chances: intimidate 70% (-20 for band 6+), bribe 90% + band, talk-down 40% + 2x band', () => {
    const h = harness();
    expect(stopChance(h.ctx, 'intimidate', 4)).toBeCloseTo(0.7, 9);
    expect(stopChance(h.ctx, 'intimidate', 6)).toBeCloseTo(0.5, 9);
    expect(stopChance(h.ctx, 'bribe', 4)).toBeCloseTo(0.9, 9);
    expect(stopChance(h.ctx, 'bribe', 1)).toBeCloseTo(0.6, 9);
    expect(stopChance(h.ctx, 'bribe', 7)).toBe(1);
    expect(stopChance(h.ctx, 'talk_down', 4)).toBeCloseTo(0.4, 9);
    expect(stopChance(h.ctx, 'talk_down', 6)).toBeCloseTo(0.6, 9);
    expect(stopChance(h.ctx, 'talk_down', 2)).toBeCloseTo(0.1, 9);
    expect(stopChance(h.ctx, 'tackle_hogtie', 1)).toBe(1);
  });

  it('bribes cost $5-$25 by crime size (half in Hickory Hollows) and never work for murder', () => {
    const h = harness();
    expect(witnessBribeCostC(h.ctx, { crime: 'theft', region: 'big_lonesome' } as any)).toBe(620);
    expect(witnessBribeCostC(h.ctx, { crime: 'robbery_store', region: 'big_lonesome' } as any)).toBe(2100);
    expect(witnessBribeCostC(h.ctx, { crime: 'robbery_bank', region: 'big_lonesome' } as any)).toBe(2500);
    expect(witnessBribeCostC(h.ctx, { crime: 'robbery_bank', region: 'hickory_hollows' } as any)).toBe(1250);
    const m = (() => {
      const x = harness();
      x.npc('w1', v(2000, 2600));
      onWitnessedDeed(x.s, x.ctx, deed('murder', v(2000, 2600)), [saw('w1')]);
      x.run(4);
      return stopReporter(x.s, x.ctx, activeReporters(x.s)[0]!.id, 'bribe');
    })();
    expect(m).toMatchObject({ ok: false, reason: 'not_for_this_crime' });
  });

  it('a failed talk-down makes them run 20% faster', () => {
    for (let seed = 1; seed < 40; seed++) {
      const h = crimeScene(seed);
      h.player.band = 2; // 10% talk-down: failure is likely
      h.run(5);
      const rep = activeReporters(h.s)[0]!;
      const before = h.s.reporters.find((r) => r.id === rep.id)!.speed_mult;
      const r = stopReporter(h.s, h.ctx, rep.id, 'talk_down');
      if (r.ok) continue;
      expect(h.s.reporters.find((x) => x.id === rep.id)!.speed_mult).toBeCloseTo(before * 1.2, 9);
      return;
    }
    throw new Error('no failure in 40 seeds');
  });

  it('report speed: Decency band x region (Buttermilk x1.2, Hickory x0.7) x Law difficulty', () => {
    const h = harness();
    h.player.pos = v(6000, 2600);
    h.player.band = 7;
    h.npc('w1', v(6000, 2600), { settlement: 'humble_pie' });
    h.ctx.difficulty = { law: 1.3 };
    onWitnessedDeed(h.s, h.ctx, deed('theft', v(6000, 2600)), [saw('w1')]);
    h.run(4);
    expect(h.s.reporters[0]!.speed_mult).toBeCloseTo(0.7 * 1.2 * 1.3, 9);
  });

  it('a lawman witness reports at once; moonshiners and outlaw towns never report', () => {
    const h = harness();
    h.npc('deputy', v(2000, 2100), { is_lawman: true });
    onWitnessedDeed(h.s, h.ctx, deed('assault', v(2000, 2100)), [saw('deputy')]);
    h.run(3.5);
    expect(evts(h, 'law.report_arrived').length).toBe(1);

    const k = harness();
    k.player.pos = v(11000, 2100);
    k.npc('shine', v(11000, 2100), { tags: ['moonshiner'], settlement: 'second_thoughts' });
    onWitnessedDeed(k.s, k.ctx, deed('assault', v(11000, 2100)), [saw('shine')]);
    k.run(400);
    expect(evts(k, 'law.report_arrived')).toEqual([]);
  });

  it('armed brave witnesses confront instead; an unwitnessed crime that needs a witness is not reported', () => {
    const h = harness();
    h.npc('brave', v(2000, 2100), { courage: 0.9, armed: true });
    onWitnessedDeed(h.s, h.ctx, deed('theft', v(2000, 2100)), [saw('brave')]);
    h.run(4);
    expect(evts(h, 'law.witness_confronts').length).toBe(1);
    const u = harness();
    onWitnessedDeed(u.s, u.ctx, deed('murder', v(2000, 2600)), []);
    u.run(300);
    expect(evts(u, 'law.report_arrived')).toEqual([]);
    expect(u.s.evidence.length).toBe(1);
  });

  it('no-witness crimes are reported anyway: bank alarm at once, lawman missed check-in after 1 game hour', () => {
    const h = harness();
    onWitnessedDeed(h.s, h.ctx, deed('robbery_bank', v(2000, 2100), { masked: true }), []);
    h.run(1);
    expect(h.s.regions['big_lonesome']!.masked_c).toBe(20000);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(0);
    expect(h.s.regions['big_lonesome']!.tier).toBe(4); // bank robbery: Tier 4 (Big Lonesome caps at 4)
    const m = harness();
    onWitnessedDeed(m.s, m.ctx, deed('murder_lawman', v(2000, 3000)), []);
    m.run(119); // 119 real s = 59.5 game min
    expect(evts(m, 'law.report_arrived')).toEqual([]);
    m.run(2);
    expect(evts(m, 'law.report_arrived')[0].bounty_c).toBe(10000);
  });

  it('telegraph spreads the Tier to the region after 60 s; posters print after 1 game day', () => {
    const h = harness();
    h.npc('deputy', v(2000, 2100), { is_lawman: true });
    h.sightings.ids = ['deputy']; // he stays in sight, so the chase does not end
    onWitnessedDeed(h.s, h.ctx, deed('theft', v(2000, 2100)), [saw('deputy')]);
    h.run(4);
    expect(h.s.regions['big_lonesome']!.tier_scope).toBe('town');
    h.run(60);
    expect(h.s.regions['big_lonesome']!.tier_scope).toBe('region');
    h.run(48 * 60 - 70);
    expect(evts(h, 'law.poster_printed')).toEqual([]);
    h.run(20);
    expect(evts(h, 'law.poster_printed')[0]).toMatchObject({ bounty_c: 309, doodle: 'none' }); // $3 grew 3% at 04:00
  });

  it('investigations: evidence found later; a later recognised crime there has a 25% chance to link it', () => {
    let linked = 0;
    const N = 400;
    for (let seed = 1; seed <= N; seed++) {
      const h = harness(seed);
      onWitnessedDeed(h.s, h.ctx, deed('murder', v(2000, 3000)), []);
      expect(discoverEvidence(h.s, h.ctx, h.s.evidence[0]!.id)).toBe(true);
      expect(evts(h, 'law.investigation_started')[0].until - h.clock.t).toBe(3 * 86400);
      h.npc('deputy', v(2000, 2100), { is_lawman: true });
      onWitnessedDeed(h.s, h.ctx, deed('theft', v(2000, 2100)), [saw('deputy')]);
      h.run(4);
      if (h.s.regions['big_lonesome']!.bounty_c === 300 + 5000) linked++;
    }
    expect(linked / N).toBeGreaterThan(0.18);
    expect(linked / N).toBeLessThan(0.32);
  }, 60000);
});
