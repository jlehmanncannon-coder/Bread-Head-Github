import { describe, expect, it } from 'vitest';
import { deed, evts, harness, LAW, saw, v } from './harness';
import { distance, Rng } from '../../src/core';
import {
  descriptionRollP,
  deputyOffer,
  onWitnessedDeed,
  pickOrigin,
  raiseTierOnReport,
  resolveDeputyTalk,
  surrenderInput,
  payFine,
  tierComposition,
  lawTick,
} from '../../src/law';

function wantedAt(tier: number, seed = 1) {
  const h = harness(seed);
  raiseTierOnReport(h.s, h.ctx, 'big_lonesome', tier, 'adequate', v(2000, 2100));
  return h;
}

describe('Response Tiers (8.3)', () => {
  it('tiers escalate: max(current, added), +1 for a crime at or above the current Tier; capped per region', () => {
    const h = wantedAt(1);
    expect(h.s.regions['big_lonesome']!.tier).toBe(1);
    raiseTierOnReport(h.s, h.ctx, 'big_lonesome', 1, 'adequate', v(2000, 2100));
    expect(h.s.regions['big_lonesome']!.tier).toBe(2);
    raiseTierOnReport(h.s, h.ctx, 'big_lonesome', 1, 'adequate', v(2000, 2100));
    expect(h.s.regions['big_lonesome']!.tier).toBe(2);
    raiseTierOnReport(h.s, h.ctx, 'big_lonesome', 3, 'adequate', v(2000, 2100));
    expect(h.s.regions['big_lonesome']!.tier).toBe(3);
    raiseTierOnReport(h.s, h.ctx, 'big_lonesome', 3, 'adequate', v(2000, 2100));
    expect(h.s.regions['big_lonesome']!.tier).toBe(4);
    const k = wantedAt(1);
    raiseTierOnReport(k.s, k.ctx, 'big_lonesome', 4, 'adequate', v(2000, 2100));
    expect(k.s.regions['big_lonesome']!.tier).toBe(4);
    const b = harness();
    raiseTierOnReport(b.s, b.ctx, 'mudcat_bayou', 4, 'crawdad_landing', v(9000, 2000));
    expect(b.s.regions['mudcat_bayou']!.tier).toBe(2); // bayou cap 2
  });

  it('escape timers: unseen 20 / 45 / 90 / 150 s; any sighting resets', () => {
    for (const [tier, need] of [[1, 20], [2, 45], [3, 90], [4, 150]] as const) {
      const h = wantedAt(tier);
      h.view.fn = () => false;
      h.run(need - 1, 0.25);
      expect(h.s.regions['big_lonesome']!.tier, `tier ${tier}`).toBe(tier);
      h.sightings.ids = ['lawman1'];
      h.run(0.25, 0.25);
      h.sightings.ids = [];
      h.run(need - 1, 0.25);
      expect(h.s.regions['big_lonesome']!.tier).toBe(tier);
      h.run(1.5, 0.25);
      expect(h.s.regions['big_lonesome']!.tier).toBe(0);
      expect(evts(h, 'law.tier_changed').at(-1)).toMatchObject({ tier: 0, reason: 'escaped' });
    }
  });

  it('Mudcat Bayou: the timer runs x2 in the swamp; Manhunt: out of the region for 240 s ends it', () => {
    const b = harness();
    b.player.pos = v(9000, 2100);
    raiseTierOnReport(b.s, b.ctx, 'mudcat_bayou', 2, 'crawdad_landing', v(9000, 2100));
    b.swamp.on = true;
    b.run(23, 0.25);
    expect(b.s.regions['mudcat_bayou']!.tier).toBe(0);
    const m = wantedAt(4);
    m.player.pos = v(6000, 3000); // Buttermilk Valley
    m.sightings.ids = ['marshal'];
    m.run(239, 0.5);
    expect(m.s.regions['big_lonesome']!.tier).toBe(4);
    m.run(2, 0.5);
    expect(m.s.regions['big_lonesome']!.tier).toBe(0);
  });

  it('description (8.4): after an outfit change lawmen roll P = 0.15 x outfit + 0.25 x horse x distinctiveness every 5 s; tails never match', () => {
    expect(descriptionRollP(LAW, 1, 1, 1)).toBeCloseTo(0.4, 9);
    expect(descriptionRollP(LAW, 2 / 3, 0, 0)).toBeCloseTo(0.1, 9);
    const h = wantedAt(2);
    h.sightings.ids = ['l1'];
    h.run(1);
    h.player.formal = true;
    h.run(46, 0.5);
    expect(h.s.regions['big_lonesome']!.tier).toBe(0);
    const c = wantedAt(2, 3);
    c.sightings.ids = ['l1'];
    c.run(1);
    c.player.outfit = ['hat_grey', 'shirt_blue', 'boots_tan'];
    c.player.horse = null;
    c.run(60, 0.5);
    expect(c.s.regions['big_lonesome']!.tier).toBe(0); // P = 0: they walk right past him
  });
});

describe('responders: who, how many and from where', () => {
  it('composition follows the tier and speaks the AI vocabulary (squads.json, archetypes.json)', () => {
    const r = new Rng(1);
    const ri = (a: number, b: number) => r.int(a, b);
    const t1 = tierComposition(LAW, 'big_lonesome', 1, ri);
    expect(t1.members).toEqual([{ role: 'deputy', archetype: 'law_town_deputy', squad_role: 'leader', count: 1, mounted: false }]);
    expect(t1.orders.kind).toBe('talk');
    const t2 = tierComposition(LAW, 'big_lonesome', 2, ri);
    expect(t2.squad_template).toBe('law_hue_and_cry');
    const n2 = t2.members.reduce((a, m) => a + m.count, 0);
    expect(n2).toBeGreaterThanOrEqual(3);
    expect(n2).toBeLessThanOrEqual(4);
    const t3 = tierComposition(LAW, 'big_lonesome', 3, ri);
    const n3 = t3.members.reduce((a, m) => a + m.count, 0);
    expect(n3).toBeGreaterThanOrEqual(6);
    expect(n3).toBeLessThanOrEqual(8);
    expect(t3.members.every((m) => m.mounted)).toBe(true);
    expect(t3.orders.engage_range_m).toBe(150); // Big Lonesome marksmen
    expect(tierComposition(LAW, 'the_scorch', 4, ri).orders.hints).toContain('hold_mesas');
    expect(tierComposition(LAW, 'the_scorch', 4, ri).roadblocks).toBe(2);
    const train = tierComposition(LAW, 'ht_trains', 2, ri);
    expect(train).toMatchObject({ squad_template: 'train_guard_detail', lethal: true });
  });

  it('dispatch waits for the region response time, then respects the alive cap', () => {
    const h = harness();
    h.view.fn = () => false;
    h.sightings.ids = ['x'];
    raiseTierOnReport(h.s, h.ctx, 'buttermilk_valley', 3, 'humble_pie', v(6000, 2100));
    h.player.pos = v(6000, 2700);
    h.run(29, 0.5);
    expect(h.spawns).toEqual([]);
    h.run(2, 0.5);
    expect(h.spawns.length).toBe(1);
    const alive = h.spawns.reduce((a, r) => a + r.members.reduce((b, m) => b + m.count, 0), 0);
    expect(alive).toBeLessThanOrEqual(10);
    expect(evts(h, 'law.responders_dispatched').length).toBe(1);
  });

  it('PROPERTY: responders are never requested within 120 m of the player or in view (2,000 random positions)', () => {
    const rng = new Rng(77);
    let requests = 0;
    for (let i = 0; i < 2000; i++) {
      const h = harness(i + 1);
      h.player.pos = v(rng.range(0, 8000), rng.range(0, 8000));
      // A random camera: a cone of random heading and reach, plus anything within a random radius.
      const yaw = rng.range(0, Math.PI * 2);
      const reach = rng.range(100, 2000);
      const near = rng.range(0, 300);
      h.view.fn = (p) => {
        const dx = p.x - h.player.pos.x, dz = p.z - h.player.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < near) return true;
        const a = Math.atan2(dz, dx) - yaw;
        const wrapped = Math.atan2(Math.sin(a), Math.cos(a));
        return d < reach && Math.abs(wrapped) < Math.PI / 4;
      };
      h.sightings.ids = ['l1'];
      const tier = 1 + (i % 4);
      raiseTierOnReport(h.s, h.ctx, rng.chance(0.5) ? 'big_lonesome' : 'buttermilk_valley', tier, null, h.player.pos);
      h.run(95, 1);
      for (const r of h.spawns) {
        requests++;
        expect(distance(r.origin.pos, h.player.pos)).toBeGreaterThanOrEqual(LAW.spawn.min_distance_m);
        // In view at the moment of the request: check against the camera at that time (player did not move).
        expect(h.view.fn(r.origin.pos)).toBe(false);
      }
    }
    expect(requests).toBeGreaterThan(1500);
  }, 60000);

  it('pickOrigin returns null rather than break the rule', () => {
    expect(pickOrigin([{ id: 'a', kind: 'law_station', pos: v(0, 50), region: 'r' }], v(0, 0), v(0, 0), 120, () => false)).toBeNull();
    expect(pickOrigin([{ id: 'a', kind: 'law_station', pos: v(0, 500), region: 'r' }], v(0, 0), v(0, 0), 120, () => true)).toBeNull();
  });
});

describe('surrender (8.3)', () => {
  it('hold the holster button 1.0 s at Tier 1-3; lawmen cease fire in 1.5 s; fine offered if bounty <= $50 and cash allows', () => {
    const h = wantedAt(2);
    h.s.regions['big_lonesome']!.bounty_c = 4000;
    expect(surrenderInput(h.s, h.ctx, true, 0.5)).toBe(false);
    expect(surrenderInput(h.s, h.ctx, false, 0.1)).toBe(false); // released: starts over
    expect(surrenderInput(h.s, h.ctx, true, 0.5)).toBe(false);
    expect(surrenderInput(h.s, h.ctx, true, 0.49)).toBe(false);
    expect(surrenderInput(h.s, h.ctx, true, 0.01)).toBe(true);
    expect(evts(h, 'law.surrendered')[0]).toMatchObject({ ceasefire_s: 1.5, options: ['fine', 'jail'], fine_c: 4000 });
    const res = payFine(h.s, h.ctx, 'big_lonesome')!;
    expect(res.effects).toEqual([{ kind: 'money', cents: -4000, reason: 'fine' }]);
    expect(h.s.regions['big_lonesome']!.tier).toBe(0);
    expect(h.s.regions['big_lonesome']!.bounty_c).toBe(0);
  });

  it('no surrender at Tier 4; jail only if the bounty is over $50; Relaxed timers x1.5', () => {
    const h = wantedAt(4);
    expect(surrenderInput(h.s, h.ctx, true, 2)).toBe(false);
    const j = wantedAt(3);
    j.s.regions['big_lonesome']!.bounty_c = 6000;
    expect(surrenderInput(j.s, j.ctx, true, 1.2, true)).toBe(false);
    expect(surrenderInput(j.s, j.ctx, true, 0.3, true)).toBe(true);
    expect(evts(j, 'law.surrendered')[0].options).toEqual(['jail']);
  });

  it('Tier 1 is a talk: Good Egg gets a warning for crimes <= $10, otherwise a fine; refusing raises it to 2', () => {
    const h = harness();
    h.npc('deputy', v(2000, 2100), { is_lawman: true });
    h.sightings.ids = ['deputy'];
    onWitnessedDeed(h.s, h.ctx, deed('brawl', v(2000, 2100)), [saw('deputy')]);
    h.run(4);
    expect(deputyOffer(h.s, h.ctx, 'big_lonesome')).toEqual({ offer: 'fine', fine_c: 200 });
    h.player.band = 6;
    expect(deputyOffer(h.s, h.ctx, 'big_lonesome').offer).toBe('warning');
    h.player.band = 4;
    resolveDeputyTalk(h.s, h.ctx, 'big_lonesome', 'refuse');
    expect(h.s.regions['big_lonesome']!.tier).toBe(2);
    lawTick(h.s, h.ctx, 0.1);
  });
});
