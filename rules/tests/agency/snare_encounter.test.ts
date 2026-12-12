import { describe, expect, it } from 'vitest';
import { AG, aev, aharness, v } from './harness';
import { distance, Rng } from '../../src/core';
import {
  agencyApplyEffect,
  agencyDamage,
  agentBribeCostC,
  agentDowned,
  allyCutFree,
  directorBlocked,
  drowsyCounter,
  eligibleTraps,
  encounterAmbush,
  encounterChance,
  encounterEscaped,
  encounterPalaver,
  encounterSpotted,
  holdStruggle,
  impersonationChance,
  knifeCut,
  minGapS,
  placeTrap,
  pointAlongRoute,
  snareHit,
  snareRelease,
  snareStep,
  startEncounter,
  struggleAlternation,
  trailOf,
  withRng,
  formation,
} from '../../src/agency';

const free = { agent_within_4m: false };

describe('Snare (9.5) with tools by id (agency.json `tools`)', () => {
  it('net: +60 and restrained 2.5 s; no decay while restrained; then 15/s with no agent within 4 m', () => {
    const h = aharness();
    snareHit(h.s, h.ctx, 'throw_net');
    expect(h.s.snare.value).toBe(60);
    expect(h.s.snare.restraint).toEqual({ kind: 'throw_net', left_s: 2.5 });
    snareStep(h.s, h.ctx, 2.4, free);
    expect(h.s.snare.value).toBe(60);
    snareStep(h.s, h.ctx, 0.2, free);
    expect(h.s.snare.restraint).toBeNull();
    snareStep(h.s, h.ctx, 1, { agent_within_4m: true });
    expect(h.s.snare.value).toBe(60);
    snareStep(h.s, h.ctx, 2, free);
    expect(h.s.snare.value).toBe(30);
  });

  it('every tool: lasso 40 (held), bolas 35 (prone 1.5 s), dogs 25, tape measure 15 + Polish 5, catch-pole 30 + 10/s held, embrace 20/s', () => {
    const h = aharness();
    const r = (id: string) => {
      h.s.snare = { ...h.s.snare, value: 0, restraint: null, restraint_immune_until_real_s: -1 };
      const out = snareHit(h.s, h.ctx, id);
      return [h.s.snare.value, h.s.snare.restraint, out.polish_delta];
    };
    expect(r('lasso')).toEqual([40, { kind: 'lasso', left_s: null }, 0]);
    expect(r('bolas')).toEqual([35, { kind: 'bolas', left_s: 1.5 }, 0]);
    expect(r('parcel_gun')).toEqual([60, { kind: 'parcel_gun', left_s: 2.5 }, 0]);
    expect(r('bloodhound_pair')).toEqual([25, null, 0]);
    expect(r('dogs')).toEqual([25, null, 0]); // old name accepted
    expect(r('tape_measure')).toEqual([15, null, 5]);
    expect(r('catch_pole')).toEqual([30, { kind: 'catch_pole', left_s: null }, 0]);
    snareStep(h.s, h.ctx, 1, { agent_within_4m: true, held_by: ['catch_pole'] });
    expect(h.s.snare.value).toBeCloseTo(40, 9);
    snareStep(h.s, h.ctx, 0.1, { agent_within_4m: true });
    expect(h.s.snare.restraint).toBeNull(); // the pole let go
    h.s.snare = { ...h.s.snare, value: 0, restraint: null, restraint_immune_until_real_s: -1 };
    snareStep(h.s, h.ctx, 2, { agent_within_4m: true, grappled: true });
    expect(h.s.snare.value).toBeCloseTo(40, 9);
    expect(snareHit(h.s, h.ctx, 'no_such_tool').known).toBe(false);
  });

  it('Drowsy: +8/s for 10 s, no decay; coffee halves what is left; the phial cloud 8/s inside', () => {
    const h = aharness();
    snareHit(h.s, h.ctx, 'sleeping_draught');
    snareStep(h.s, h.ctx, 4, free);
    expect(h.s.snare.value).toBeCloseTo(32, 9);
    drowsyCounter(h.s, h.ctx, 'coffee');
    expect(h.s.snare.drowsy_left_s).toBeCloseTo(3, 9);
    snareStep(h.s, h.ctx, 3, free);
    expect(h.s.snare.value).toBeCloseTo(56, 9);
    snareStep(h.s, h.ctx, 1, free);
    expect(h.s.snare.value).toBeCloseTo(41, 9);
    const k = aharness();
    snareHit(k.s, k.ctx, 'chloroform_kerchief');
    expect(k.s.snare.drowsy_left_s).toBe(4);
    const c = aharness();
    snareStep(c.s, c.ctx, 2, { agent_within_4m: false, inside: ['sleeping_draught_phial'] });
    expect(c.s.snare.value).toBeCloseTo(16, 9);
  });

  it('struggle -7 per alternation, at most 4 per second; hold -16/s; knife -35 per 0.8 s frees from net or rope', () => {
    const h = aharness();
    snareHit(h.s, h.ctx, 'lasso');
    snareHit(h.s, h.ctx, 'lasso');
    expect(h.s.snare.value).toBe(80);
    expect(struggleAlternation(h.s, h.ctx)).toBe(true);
    expect(struggleAlternation(h.s, h.ctx)).toBe(false); // too fast
    h.clock.real += 0.25;
    expect(struggleAlternation(h.s, h.ctx)).toBe(true);
    expect(h.s.snare.value).toBe(66);
    holdStruggle(h.s, h.ctx, 0.5);
    expect(h.s.snare.value).toBe(58);
    expect(knifeCut(h.s, h.ctx)).toBe(true);
    expect(h.s.snare.value).toBe(23);
    expect(h.s.snare.restraint).toBeNull();
    snareHit(h.s, h.ctx, 'throw_net'); // within 1.0 s of the last restraint: immune (AI j.4)
    expect(h.s.snare.restraint).toBeNull();
    expect(h.s.snare.value).toBe(83); // the Snare still counts
    h.s.snare.value = 0;
    h.clock.real += 1.0;
    snareHit(h.s, h.ctx, 'throw_net');
    expect(h.s.snare.restraint?.kind).toBe('throw_net');
    expect(knifeCut(h.s, h.ctx)).toBe(true);
    h.clock.real += 1.0;
    snareHit(h.s, h.ctx, 'bolas');
    expect(knifeCut(h.s, h.ctx)).toBe(false); // bolas: no knife
    allyCutFree(h.s, h.ctx);
    expect(h.s.snare.restraint).toBeNull();
    snareHit(h.s, h.ctx, 'lasso');
    snareRelease(h.s, h.ctx, 'lasso');
  });

  it('agency damage floors him at 1 HP and overflows into Snare; Snare gain follows difficulty; the `snare` Effect', () => {
    const h = aharness();
    expect(agencyDamage(h.s, h.ctx, 30, 20)).toBe(19);
    expect(h.s.snare.value).toBe(11);
    expect(agencyDamage(h.s, h.ctx, 10, 1)).toBe(0);
    expect(h.s.snare.value).toBe(21);
    const g = aharness();
    g.ctx.difficulty = { pursuit: 0.6, snare_gain: 0.8 };
    snareHit(g.s, g.ctx, 'throw_net');
    expect(g.s.snare.value).toBe(48);
    agencyApplyEffect(g.s, g.ctx, { kind: 'snare', delta: 10 });
    expect(g.s.snare.value).toBe(56);
  });

  it('Snare 100 = Plunketted: a 1.5 s struggle, then the capture is due', () => {
    const h = aharness();
    snareHit(h.s, h.ctx, 'throw_net');
    h.clock.real += 5;
    snareHit(h.s, h.ctx, 'lasso');
    expect(h.s.snare.value).toBe(100);
    expect(aev(h, 'agency.plunketted').length).toBe(1);
    expect(snareStep(h.s, h.ctx, 1.4, free)).toBe(false);
    expect(snareStep(h.s, h.ctx, 0.2, free)).toBe(true);
  });
});

describe('the Pursuit Director (9.6)', () => {
  it('golden: P = tier_base x (T/100)^1.3 x difficulty, none below Trail 25; min gaps 14/11/9/7/6 min', () => {
    const h = aharness();
    expect(encounterChance(h.ctx, 1, 24.9)).toBe(0);
    expect(encounterChance(h.ctx, 1, 100)).toBeCloseTo(0.1, 12);
    expect(encounterChance(h.ctx, 3, 50)).toBeCloseTo(0.18 * Math.pow(0.5, 1.3), 12);
    expect(encounterChance(h.ctx, 5, 80)).toBeCloseTo(0.26 * Math.pow(0.8, 1.3), 12);
    h.ctx.difficulty = { pursuit: 1.4, snare_gain: 1.15 };
    expect(encounterChance(h.ctx, 2, 100)).toBeCloseTo(0.14 * 1.4, 12);
    expect([1, 2, 3, 4, 5].map((t) => minGapS(h.ctx, t))).toEqual([840, 660, 540, 420, 360]);
  });

  it('holds off in camp (400 m), in no-agency missions, with 2+ gang members, and inside the minimum gap', () => {
    const h = aharness();
    expect(directorBlocked(h.s, h.ctx)).toBeNull();
    h.p.pos = v(600, 600);
    expect(directorBlocked(h.s, h.ctx)).toBe('camp');
    h.p.pos = v(2000, 2000);
    h.p.gang = ['chr_a', 'chr_b'];
    expect(directorBlocked(h.s, h.ctx)).toBe('gang_present');
    h.p.gang = ['chr_a'];
    h.p.noAgency = true;
    expect(directorBlocked(h.s, h.ctx)).toBe('no_agency_mission');
    h.p.noAgency = false;
    h.s.director.last_end_real_s = h.clock.real - 100;
    expect(directorBlocked(h.s, h.ctx)).toBe('min_gap');
  });

  it('checks every 90 s; encounter rate matches the formula; agents never spawn near or in view', () => {
    let encounters = 0;
    let checks = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const h = aharness(seed, 3);
      agencyApplyEffect(h.s, h.ctx, { kind: 'trail', region: 'big_lonesome', delta: 100 });
      h.run(92, 1);
      checks++;
      if (h.s.encounter) encounters++;
      for (const r of h.spawns) {
        if (r.origin.kind === 'trap_site') continue;
        expect(distance(r.origin.pos, h.p.pos)).toBeGreaterThanOrEqual(120);
        expect(h.view.fn(r.origin.pos)).toBe(false);
        expect(r.lethal).toBe(false);
        expect(r.faction).toBe('agency');
      }
    }
    const expected = encounterChance(aharness().ctx, 2, 100 - 12 * 0.5 / 48 * 1.5); // Tier 2 in Chapter 3, Trail ~100
    expect(encounters / checks).toBeGreaterThan(expected - 0.07);
    expect(encounters / checks).toBeLessThan(expected + 0.07);
  }, 60000);

  it('formations escalate with Tier and use AI squad templates', () => {
    const h = aharness();
    const rng = new Rng(3);
    expect(formation(h.ctx, 'netman', 1, rng).squad_template).toBe('plunkett_netman_pair');
    expect(formation(h.ctx, 'netman', 3, rng).squad_template).toBe('plunkett_tier3_mixed');
    expect(formation(h.ctx, 'netman', 4, rng).squad_template).toBe('plunkett_retrieval_team');
    expect(formation(h.ctx, 'roper', 2, rng).squad_template).toBe('plunkett_roper_patrol');
    expect(formation(h.ctx, 'bloodhound_handler', 3, rng).squad_template).toBe('plunkett_hounds');
    const nets = formation(h.ctx, 'netman', 1, rng).members;
    expect(nets.map((m) => [m.archetype, m.squad_role])).toEqual([['plunkett_netman', 'talker'], ['plunkett_netman', 'netter']]);
    expect(formation(h.ctx, 'old_friend', 2, rng).followups[0]!.delay_s).toBe(30);
    expect(formation(h.ctx, 'courier', 1, rng, 2).hints).toContain('card:invitation_gentle_insistence');
  });

  it('traps (Tier >= 2): 300-800 m ahead on the predicted route, never inside the camp radius, never in view, with their tell', () => {
    const h = aharness(1, 3);
    for (let i = 0; i < 50; i++) {
      h.s.trap = null;
      h.s.encounter = null;
      const e = withRng(h.s, (rng) => placeTrap(h.s, h.ctx, rng));
      expect(e).not.toBeNull();
      const t = h.s.trap!;
      const ahead = t.pos.z - h.p.pos.z;
      expect(ahead).toBeGreaterThanOrEqual(300);
      expect(ahead).toBeLessThanOrEqual(800);
      expect(t.tell.length).toBeGreaterThan(3);
      expect(h.view.fn(t.pos)).toBe(false);
    }
    expect(aev(h, 'agency.trap_armed').length).toBe(50);
    h.camp.pos = v(2000, 2600);
    h.s.trap = null;
    h.s.encounter = null;
    for (let i = 0; i < 20; i++) {
      h.s.trap = null;
      const e = withRng(h.s, (rng) => placeTrap(h.s, h.ctx, rng));
      if (e) expect(distance(h.s.trap!.pos, h.camp.pos!)).toBeGreaterThanOrEqual(400);
    }
    h.route.points = null;
    expect(withRng(h.s, (rng) => placeTrap(h.s, h.ctx, rng))).toBeNull();
  });

  it('trap gates: picnic needs Polish 40, bathhouse Grime 50, handcar Tier 5', () => {
    const h = aharness();
    h.p.polish = 10;
    h.p.grime = 0;
    const ids = eligibleTraps(h.ctx, 2).map((t) => t.id);
    expect(ids).not.toContain('picnic_of_temptation');
    expect(ids).not.toContain('bathhouse_special');
    expect(ids).not.toContain('rail_handcar');
    expect(eligibleTraps(h.ctx, 1)).toEqual([]);
    h.p.polish = 40;
    h.p.grime = 50;
    expect(eligibleTraps(h.ctx, 5).map((t) => t.id)).toEqual(expect.arrayContaining(['picnic_of_temptation', 'bathhouse_special', 'rail_handcar']));
    expect(pointAlongRoute([v(0, 0), v(0, 100)], v(5, 10), 50)).toEqual({ x: 0, y: 0, z: 60 });
    expect(pointAlongRoute([v(0, 0), v(0, 100)], v(0, 90), 50)).toBeNull();
  });
});

describe('encounter flow (9.7)', () => {
  const start = (type: Parameters<typeof startEncounter>[2], tier = 2, chapter = 3) => {
    const h = aharness(4, chapter);
    h.s.tier = tier;
    withRng(h.s, (rng) => startEncounter(h.s, h.ctx, type, rng));
    return h;
  };

  it('courier: WARM accepts (voluntary capture with the soft car); a polite refusal sends him off, Trail +5', () => {
    const a = start('courier');
    expect(aev(a, 'agency.invitation')[0].text_id).toBe('invitation_cordial');
    encounterSpotted(a.s, a.ctx);
    const r = encounterPalaver(a.s, a.ctx, 'warm');
    expect(r.outcome).toBe('accepted_invitation');
    expect(r.result.effects[0]).toMatchObject({ kind: 'custom', type: 'agency.capture', data: { reason: 'voluntary' } });
    const b = start('courier');
    encounterSpotted(b.s, b.ctx);
    expect(encounterPalaver(b.s, b.ctx, 'cool').outcome).toBe('refused_politely');
    expect(trailOf(b.s, 'big_lonesome')).toBe(5);
    expect(b.s.encounter).toBeNull();
  });

  it('ASK bribes ($20 x Tier, Fresh Notes at 2x) and they lose him (Trail -20); WRY impersonates at Polish 60+', () => {
    const h = aharness();
    expect(agentBribeCostC(h.ctx, 3, false)).toBe(6000);
    expect(agentBribeCostC(h.ctx, 3, true)).toBe(3000);
    expect(impersonationChance(h.ctx, 59)).toBe(0);
    expect(impersonationChance(h.ctx, 60)).toBeCloseTo(0.6, 9);
    expect(impersonationChance(h.ctx, 100)).toBeCloseTo(0.8, 9);
    const b = start('netman');
    agencyApplyEffect(b.s, b.ctx, { kind: 'trail', region: 'big_lonesome', delta: 50 });
    encounterSpotted(b.s, b.ctx);
    const r = encounterPalaver(b.s, b.ctx, 'ask');
    expect(r.outcome).toBe('bribed');
    expect(r.result.effects).toContainEqual({ kind: 'money', cents: -4000, reason: 'agent_bribe' });
    expect(trailOf(b.s, 'big_lonesome')).toBe(30);
    const hard = start('netman');
    encounterSpotted(hard.s, hard.ctx);
    expect(encounterPalaver(hard.s, hard.ctx, 'hard').outcome).toBe('retreat_to_tools');
    expect(hard.s.encounter!.phase).toBe('snatch');
  });

  it('escape: Trail -10 where they lost him, Dossier +2; gang members watching see him flee (an `agency` deed)', () => {
    const h = start('netman');
    agencyApplyEffect(h.s, h.ctx, { kind: 'trail', region: 'big_lonesome', delta: 50 });
    h.p.watching = ['chr_a'];
    encounterAmbush(h.s, h.ctx);
    const d0 = h.s.dossier;
    const r = encounterEscaped(h.s, h.ctx);
    expect(trailOf(h.s, 'big_lonesome')).toBe(40);
    expect(h.s.dossier).toBe(d0 + 2);
    expect(r.deeds[0]).toMatchObject({ deed_type: 'agency_fleeing', witnesses: ['chr_a'] });
  });

  it('breaking line of sight for 30 s escapes; a 180 s stalemate ends it; two agents down: they withdraw', () => {
    const h = start('netman');
    encounterAmbush(h.s, h.ctx);
    h.run(29, 1, { encounter: { agents_have_los: false } });
    expect(h.s.encounter).not.toBeNull();
    h.run(2, 1, { encounter: { agents_have_los: false } });
    expect(h.s.encounter).toBeNull();
    const st = start('netman');
    encounterAmbush(st.s, st.ctx);
    st.run(181, 1, { encounter: { agents_have_los: true } });
    expect(aev(st, 'agency.encounter_ended')[0].outcome).toBe('gave_up');
    const w = start('netman');
    encounterAmbush(w.s, w.ctx);
    agentDowned(w.s, w.ctx, false);
    expect(w.s.dossier).toBeGreaterThanOrEqual(1);
    agentDowned(w.s, w.ctx, false);
    w.run(1, 1, { encounter: { agents_have_los: false } });
    expect(aev(w, 'agency.encounter_ended')[0].outcome).toBe('withdrew');
  });

  it('killing an agent: Trail +30, Dossier +15 (the invoice), reinforcements of the next Tier', () => {
    const h = start('netman', 2);
    encounterAmbush(h.s, h.ctx);
    const before = h.spawns.length;
    const d0 = h.s.dossier;
    const r = agentDowned(h.s, h.ctx, true);
    expect(trailOf(h.s, 'big_lonesome')).toBe(30);
    expect(h.s.dossier).toBe(d0 + 15);
    expect(r.effects).toContainEqual({ kind: 'item', id: 'letter_condolences_and_invoice', count: 1 });
    expect(h.spawns.length).toBe(before + 1);
    expect(h.spawns.at(-1)!.orders.hints).toContain('prudent');
  });

  it('bureaucracy: every 45 s, a 30% chance of a 4 s argument', () => {
    let n = 0;
    let windows = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const h = start('netman');
      h.s.rng = seed * 977;
      encounterAmbush(h.s, h.ctx);
      h.run(45 * 3 + 1, 1, { encounter: { agents_have_los: true, progress: true } });
      windows += 3;
      n += aev(h, 'agency.bureaucracy').length;
      for (const b of aev(h, 'agency.bureaucracy')) expect(b.pause_s).toBe(4);
    }
    expect(n / windows).toBeGreaterThan(0.18);
    expect(n / windows).toBeLessThan(0.42);
  });

  it('the Accountant comes once three ledger marks pile up, in town', () => {
    const h = aharness(2, 3);
    h.p.context = 'town';
    h.s.director.accountant_due = true;
    h.run(91, 1);
    expect(h.s.encounter?.type).toBe('accountant');
    expect(h.s.director.accountant_due).toBe(false);
  });

  it('agents keep to the AI vocabulary: nonlethal, capture stance on the gang, never naming him near the gang', () => {
    const h = start('netman');
    const req = h.spawns[0]!;
    expect(req.lethal).toBe(false);
    expect(req.orders.nonlethal).toBe(true);
    expect(req.orders.hints).toEqual(expect.arrayContaining(['capture_stance_on_gang_members_who_fight', 'never_name_him_near_gang', 'corral_dont_shoot']));
    expect(AG.tools['throw_net']!.snare).toBe(60);
  });
});
