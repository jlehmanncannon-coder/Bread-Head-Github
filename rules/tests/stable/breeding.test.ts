import { describe, expect, it, vi } from 'vitest';
import { cross, crossKey } from '../../src/genetics';
import {
  addOwned,
  advanceStable,
  bookCover,
  bookingChance,
  breedingEligibility,
  coverResolveDay,
  doGroundwork,
  getOfSire,
  nameSuggestions,
  newStable,
  npcFoal,
  pedigreeTree,
  planPairing,
  postStudCard,
  studFeeCents,
  studListings,
  type StableState,
} from '../../src/stable';
import { adult, makeCtx, T } from './ctx';

// heavy statistical suites: allow time when the whole package runs in parallel
vi.setConfig({ testTimeout: 180000 });

/** A save seed whose first cover of this pair takes (and gives a viable foal). */
function seedThatTakes(sire: ReturnType<typeof adult>, dam: ReturnType<typeof adult>, p: number, want: 'foal' | 'non_viable' = 'foal'): string {
  for (let i = 0; i < 500; i++) {
    const r = cross(T, sire.genome, dam.genome, crossKey(`seed${i}`, sire.uid, dam.uid, 0), { pConception: p });
    if (want === 'foal' ? r.outcome === 'foal' : r.outcome === 'did_not_take' && r.reason === 'non_viable') return `seed${i}`;
  }
  throw new Error('no seed');
}

function ranch(s: StableState, ctx: ReturnType<typeof makeCtx>['ctx'], day: number) {
  const sire = adult('h_sire', 'male', 'quarter_horse');
  const dam = adult('h_dam', 'female', 'paint_horse');
  addOwned(ctx, s, sire, day);
  addOwned(ctx, s, dam, day, 'paddock');
  return { sire, dam };
}

describe('the breeding timeline in game time (§h.11)', () => {
  it('cover overnight, result in the morning, foal 2 game days after covering, growth stages, mare rest', () => {
    const { ctx, events, pay } = makeCtx();
    let s = newStable('tmp', 'world1', 10);
    const { sire, dam } = ranch(s, ctx, 10);
    const p = planPairing(ctx, s, sire, dam.uid, 10.5).p_conception;
    s = newStable(seedThatTakes(sire, dam, p), 'world1', 10);
    ranch(s, ctx, 10);
    const plan = planPairing(ctx, s, sire, dam.uid, 10.5);
    expect(plan.eligibility.ok).toBe(true);
    expect(plan.fee_cents).toBe(0); // own stallion
    expect(plan.stall_cents).toBe(0); // the mare is at the ranch
    expect(plan.forecast.outcomes.reduce((a, r) => a + r.p, 0)).toBeCloseTo(1, 9);
    const c = bookCover(ctx, s, sire, dam.uid, 10.5);
    expect(c.ok).toBe(true);
    pay(c.effects);
    expect(c.cover!.resolve_day).toBe(11.25);
    expect(coverResolveDay(10.1)).toBe(10.25);
    expect(events.at(-1)!.type).toBe('horse.pairing_made');
    expect(breedingEligibility(ctx, s, sire, dam.uid, 10.6).reasons).toEqual(expect.arrayContaining(['dam_in_foal', 'sire_covered_today']));
    advanceStable(ctx, s, 11.0);
    expect(s.covers.length).toBe(1);
    advanceStable(ctx, s, 11.3);
    expect(s.pregnancies.length).toBe(1);
    expect(s.pregnancies[0]!.due_day).toBe(12.5);
    expect(advanceStable(ctx, s, 12.4).born).toEqual([]);
    const born = advanceStable(ctx, s, 12.5).born;
    expect(born.length).toBe(1);
    const foal = s.book[born[0]!]!;
    expect(foal.birth_day).toBe(12.5);
    expect(foal.sire_uid).toBe(sire.uid);
    expect(foal.cross_key).toBe(crossKey(s.save_seed, sire.uid, dam.uid, 0));
    expect(s.location[foal.uid]).toBe('paddock'); // follows its dam
    expect(foal.knowledge!.birth_colour).toBeDefined();
    const fb = events.find((e) => e.type === 'horse.foal_born')!.payload;
    expect(fb.uid).toBe(foal.uid);
    expect(typeof fb.coat_name).toBe('string');
    expect(breedingEligibility(ctx, s, sire, dam.uid, 13.0).reasons).toContain('dam_resting');
    expect(breedingEligibility(ctx, s, sire, dam.uid, 13.6).ok).toBe(true);
    // foal groundwork once per game day in the paddock
    expect(doGroundwork(ctx, s, foal.uid, 'sack_out', 12.6).ok).toBe(true);
    expect(doGroundwork(ctx, s, foal.uid, 'lead', 12.9).reason).toBe('already_today');
    for (const [d, a] of [[13.1, 'sack_out'], [14.1, 'sack_out'], [15.1, 'sack_out'], [16.1, 'pole_walk']] as const) expect(doGroundwork(ctx, s, foal.uid, a, d).ok).toBe(true);
    expect(foal.training.points.calmness).toBe(3); // capped at +3 from groundwork
    expect(foal.training.points.agility).toBe(1);
    // growth stages: foal -> weanling at 1.5 d, yearling at 3, green at 5
    advanceStable(ctx, s, 14.0);
    advanceStable(ctx, s, 15.5);
    advanceStable(ctx, s, 17.5);
    const grew = events.filter((e) => e.type === 'horse.foal_grew' && e.payload.uid === foal.uid).map((e) => `${e.payload.from}>${e.payload.to}@${e.payload.day}`);
    expect(grew).toEqual(['foal>weanling@14', 'weanling>yearling@15.5', 'yearling>green@17.5']);
    expect(foal.bond_xp).toBeGreaterThanOrEqual(300); // raised by the player: bond 2 when green
    expect(doGroundwork(ctx, s, foal.uid, 'lead', 17.6).reason).toBe('not_a_foal');
    expect(breedingEligibility(ctx, s, foal, dam.uid, 17.6).reasons).toContain('sire_too_young');
    // the pedigree book
    const tree = pedigreeTree(ctx, s, foal.uid, 17.6)!;
    expect(tree.sire!.uid).toBe(sire.uid);
    expect(tree.dam!.name).toBe('h_dam');
    expect(tree.birth_coat.swatch_hex).toMatch(/^#/);
    expect(getOfSire(s, sire.uid).foals).toEqual([foal.uid]);
    // the whole state survives JSON, and carries on identically
    const copy = JSON.parse(JSON.stringify(s)) as StableState;
    expect(copy).toEqual(s);
    advanceStable(ctx, s, 30);
    advanceStable(ctx, copy, 30);
    expect(copy).toEqual(s);
  });

  it('same pairing and attempt index give the same foal after a reload; the next attempt is a new roll', () => {
    const { ctx } = makeCtx();
    const base = newStable('reload', 'w', 10);
    const { sire, dam } = ranch(base, ctx, 10);
    const saved = JSON.stringify(base);
    const run = () => {
      const s = JSON.parse(saved) as StableState;
      bookCover(ctx, s, s.book[sire.uid]!, dam.uid, 10.5);
      advanceStable(ctx, s, 13);
      return s;
    };
    const a = run();
    const b = run();
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(a.pair_counts[`${sire.uid}|${dam.uid}`]).toBe(1);
    // the second cover of the same pair uses attempt index 1
    const c = bookCover(ctx, a, a.book[sire.uid]!, dam.uid, 20.5);
    expect(c.cover!.key).toBe(crossKey('reload', sire.uid, dam.uid, 1));
  });

  it('NPC stud: fee paid, "did not take" from O/O, live-foal guarantee rebooking, doctor explains when both tested', () => {
    const { ctx, events, pay, wallet } = makeCtx();
    const dam = adult('h_mare', 'female', 'paint_horse', { frame: ['frame_o', 'frame_none'], kit: ['kit_n', 'kit_n'] });
    const listing = studListings(ctx, newStable('x', 'w', 0), 'adequate_stable', 'big_lonesome', 20)[0]!;
    const stud = listing.horse;
    // make the stud a frame carrier and test both at the frame locus
    stud.genome.coat[T.locus['frame']!.index] = [1, 0];
    stud.knowledge = { loci: {}, tested: { frame: '0/1' }, ebv: {}, appraisals: 0, treat_known: false, temperament_known: false };
    dam.knowledge = { loci: {}, tested: { frame: '0/1' }, ebv: {}, appraisals: 0, treat_known: false, temperament_known: false };
    const probe = newStable('p', 'w', 20);
    addOwned(ctx, probe, dam, 20);
    const pc = planPairing(ctx, probe, stud, dam.uid, 20.5).p_conception;
    const s = newStable(seedThatTakes(stud, dam, pc, 'non_viable'), 'w', 20);
    addOwned(ctx, s, dam, 20); // at a town stable: breeding stall charged
    const plan = planPairing(ctx, s, stud, dam.uid, 20.5);
    expect(plan.fee_cents).toBe(studFeeCents(ctx, { ...s, book: { ...s.book, [stud.uid]: stud } }, stud.uid, 20.5));
    expect(plan.fee_cents).toBeGreaterThan(1500);
    expect(plan.stall_cents).toBe(300);
    expect(plan.forecast.p_did_not_take).toBeCloseTo(0.25, 9);
    expect(plan.forecast.did_not_take_known).toBe(true);
    const before = wallet.cents;
    const c = bookCover(ctx, s, stud, dam.uid, 20.5);
    pay(c.effects);
    expect(wallet.cents).toBe(before - plan.fee_cents - 300);
    expect(s.status[stud.uid]).toBe('external');
    advanceStable(ctx, s, 21.25);
    const dnt = events.find((e) => e.type === 'horse.pairing_did_not_take')!.payload;
    expect(dnt.reason).toBe('non_viable');
    expect(dnt.non_viable_id).toBe('lethal_white_overo');
    expect(dnt.doctor_explains).toBe(true);
    expect(dnt.rebooking_credit).toBe(true);
    expect(Object.values(s.book).some((h) => h.dam_uid === dam.uid)).toBe(false); // never a foal
    const again = planPairing(ctx, s, stud, dam.uid, 22.5);
    expect(again.free_rebooking).toBe(true);
    expect(again.fee_cents).toBe(0);
    const c2 = bookCover(ctx, s, stud, dam.uid, 22.5);
    expect(c2.cover!.attempt).toBe(1);
    expect(s.rebook_credits[`${stud.uid}|${dam.uid}`]).toBe(0);
  });

  it('eligibility: age, sex, sterile hybrids, species crosses', () => {
    const { ctx } = makeCtx();
    const s = newStable('e', 'w', 30);
    const young = adult('young', 'female', 'mustang', {}, 26);
    const mare = adult('mare', 'female');
    const mule = { ...adult('mule', 'male'), species: 'mule' as const };
    const jack = { ...adult('jack', 'male', 'donkey'), species: 'donkey' as const };
    for (const h of [young, mare]) addOwned(ctx, s, h, 30);
    expect(breedingEligibility(ctx, s, adult('st', 'male'), young.uid, 30).reasons).toContain('dam_too_young');
    expect(breedingEligibility(ctx, s, mare, mare.uid, 30).reasons).toEqual(expect.arrayContaining(['sire_not_male', 'same_horse']));
    expect(breedingEligibility(ctx, s, mule, mare.uid, 30).reasons).toContain('sire_sterile');
    expect(breedingEligibility(ctx, s, jack, mare.uid, 30).ok).toBe(true); // a mule foal
  });

  it('hiring out a stallion: daily bookings at P = clamp(0.5 rep / (fee / fair), 0, 0.9), fees earned, seeded NPC foals', () => {
    const { ctx } = makeCtx();
    const s = newStable('stud', 'w', 0);
    const st = adult('h_stud', 'male', 'thoroughbred');
    addOwned(ctx, s, st, 0);
    const fair = studFeeCents(ctx, s, st.uid, 0);
    expect(bookingChance(ctx, s, st.uid, fair, 0)).toBeCloseTo(0.5, 9);
    expect(bookingChance(ctx, s, st.uid, fair / 4, 0)).toBe(0.9);
    expect(postStudCard(s, st.uid, 'terminus_stable', 'the_gilded_delta', fair, 0)).toBe(true);
    let earned = 0;
    for (let d = 1; d <= 40; d++) for (const e of advanceStable(ctx, s, d).effects) if (e.kind === 'money' && e.cents > 0) earned += e.cents;
    const n = s.stud_cards[0]!.bookings;
    expect(n).toBeGreaterThan(8);
    expect(n).toBeLessThan(32);
    expect(earned).toBe(n * fair);
    const f1 = npcFoal(ctx, s, s.npc_foals[0]!);
    const f2 = npcFoal(ctx, s, s.npc_foals[0]!);
    expect(f1).toEqual(f2);
    expect(s.npc_foals[0]!.key).toBe(`npcfoal|stud|${st.uid}|0`);
    expect(getOfSire(s, st.uid).npc_bookings).toBe(n);
  });

  it('stud listings: 2 to 4 papered stallions per stable, refreshed every 4 game days, deterministic', () => {
    const { ctx } = makeCtx();
    const s = newStable('l', 'w', 0);
    const a = studListings(ctx, s, 'adequate_stable', 'big_lonesome', 8.1);
    const b = studListings(ctx, s, 'adequate_stable', 'big_lonesome', 11.9);
    const c = studListings(ctx, s, 'adequate_stable', 'big_lonesome', 12.0);
    expect(a.length).toBeGreaterThanOrEqual(2);
    expect(a.length).toBeLessThanOrEqual(4);
    expect(a.map((x) => x.horse.uid)).toEqual(b.map((x) => x.horse.uid));
    expect(c.map((x) => x.horse.uid)).not.toEqual(a.map((x) => x.horse.uid));
    for (const l of a) {
      expect(l.horse.sex).toBe('male');
      expect(l.horse.origin.papered).toBe(true);
      expect(l.fee_cents % 100).toBe(0);
    }
  });

  it('name suggestions mix the parents: "Fortitude" x "Biscuit" -> "Biscuit\'s Fortune"', () => {
    const n = nameSuggestions('Fortitude', 'Biscuit', 'h_000140');
    expect(n[0]).toBe("Biscuit's Fortune");
    expect(new Set(n).size).toBe(5);
    expect(nameSuggestions('Fortitude', 'Biscuit', 'h_000140')).toEqual(n);
  });
});
