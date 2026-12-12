import { describe, expect, it, vi } from 'vitest';
import {
  ageMultiplier,
  conceptionChance,
  createFounder,
  deriveStats,
  emptyRecords,
  emptyTraining,
  fertility,
  freshCondition,
  gallopBaseMps,
  heightFromScore,
  kMass,
  kSize,
  stackTack,
  tackById,
  temperamentLabel,
  type HorseRecord,
} from '../../src/genetics';
import { T, breeds, mk, tack } from './fixture';

// heavy statistical suites: allow time when the whole package runs in parallel
vi.setConfig({ testTimeout: 180000 });

const allFifty = Object.fromEntries(T.traits.map((t) => [t.id, 10]));
/** The doc's reference horse: every score 50, height score 66.67 (1.6 m), MSTN T/T, prime, full condition. */
function reference(extra: Record<string, [string, string]> = {}): HorseRecord {
  const zH = (66.6666667 / 5 - 13) / T.traits[T.traitIndex['height']!]!.environment_sd_allele_units;
  return {
    uid: 'ref', name: 'Reference', species: 'horse', sex: 'female', breed: { mustang: 1 }, birth_day: -20,
    sire_uid: null, dam_uid: null, cross_key: null, origin: { kind: 'founder', papered: false },
    genome: mk({ mstn: ['mstn_t', 'mstn_t'], dmrt1: ['dmrt1_c', 'dmrt1_c'], ...extra }, { ...allFifty, height: 13 }, { height: zH }),
    training: emptyTraining(), condition: freshCondition(), bond_xp: 0, favourite_treat: 'apple', flags: [], records: emptyRecords(),
  };
}

describe('stats (§f and §b)', () => {
  it('reference horse: height 1.6 m, 550 kg, gallop 14.25, HP 280, carry 110, pull 539, handling 1, jump 1.3, fertility 0.9', () => {
    const s = deriveStats(T, { horse: reference(), nowDay: 0 });
    expect(s.stage).toBe('prime');
    expect(s.height_m).toBeCloseTo(1.6, 6);
    expect(s.mass_kg).toBeCloseTo(550, 3);
    expect(s.walk_mps).toBeCloseTo(1.8, 9);
    expect(s.trot_mps).toBeCloseTo(3.8, 9);
    expect(s.canter_mps).toBeCloseTo(6.8, 9);
    expect(s.gallop_mps).toBeCloseTo(14.25, 4);
    expect(s.push_mps).toBeCloseTo(15.675, 3);
    expect(s.amble_mps).toBe(0);
    expect(s.hp_max).toBeCloseTo(280, 3);
    expect(s.carry_kg).toBeCloseTo(110, 3);
    expect(s.pull_n).toBeCloseTo(539.55, 1);
    expect(s.handling_mult).toBeCloseTo(1, 9);
    expect(s.max_jump_height_m).toBeCloseTo(1.3, 9);
    expect(s.max_gap_cap_m).toBeCloseTo(6, 9);
    expect(s.fertility).toBeCloseTo(0.9, 9);
    expect(s.k_temp).toBeCloseTo(1, 9);
    expect(s.condition).toBe(1);
    expect(s.k_night).toBe(1.25);
    // A0 = 2.6 + 0.028 * 50 = 4.0, times the MSTN accel multiplier (T/T 0.97)
    expect(s.accel_a0_mps2).toBeCloseTo(4.0 * 0.97, 9);
    // S_max = (100 + 50) * mstn T/T 1.10 * (0.70 + 0.35 energy)
    expect(s.stamina_pool).toBeCloseTo(165, 9);
    expect(s.stamina_max).toBeCloseTo(165 * 1.05, 9);
    expect(s.temperament).toBe('steady');
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
  it('size, mass and the doc example gallop speeds', () => {
    expect(heightFromScore(66.6667)).toBeCloseTo(1.6, 4);
    expect(kSize(1.0)).toBeCloseTo(0.85, 9);
    expect(kMass(900)).toBeCloseTo(0.9125, 9);
    expect(gallopBaseMps(80)).toBeCloseTo(15.9, 9); // Thoroughbred s 80
    expect(gallopBaseMps(60)).toBeCloseTo(14.8, 9); // Mustang s 60
    expect(gallopBaseMps(25) * kMass(900)).toBeCloseTo(11.7, 1); // Shire s 25
    expect(gallopBaseMps(15) * kSize(1.0)).toBeCloseTo(10.5, 1); // Shetland s 15
  });
  it('age curve: 0.80 at day 5 to 1.00 at day 8; veteran decline floors at 0.85', () => {
    expect(ageMultiplier('speed', 5)).toBeCloseTo(0.8, 9);
    expect(ageMultiplier('speed', 6.5)).toBeCloseTo(0.9, 9);
    expect(ageMultiplier('speed', 8)).toBe(1);
    expect(ageMultiplier('speed', 100)).toBeCloseTo(0.9, 9);
    expect(ageMultiplier('agility', 100)).toBe(1);
    expect(ageMultiplier('stamina', 200)).toBe(0.85);
    const young = deriveStats(T, { horse: { ...reference(), birth_day: 0 }, nowDay: 6.5 });
    expect(young.effective.speed).toBeCloseTo(45, 6);
    expect(young.stage).toBe('green');
    expect(young.body_scale).toBe(0.95);
  });
  it('inbreeding, training and bond modify effective scores; clamp at 110', () => {
    const h = reference();
    h.training.points = { speed: 12, calmness: 3 };
    const s = deriveStats(T, { horse: h, nowDay: 0, F: 0.25, bondLevel: 5 });
    expect(s.effective.speed).toBeCloseTo(50 - 6 + 12, 9);
    expect(s.effective.calmness).toBeCloseTo(50 - 6 + 3 + 5, 9);
    expect(s.effective.courage).toBeCloseTo(50 - 6 + 5, 9);
    expect(s.effective.constitution).toBeCloseTo(50 - 12, 9);
    const top = reference();
    top.genome = mk({ mstn: ['mstn_t', 'mstn_t'] }, { speed: 20 }, { speed: 5 });
    top.training.points = { speed: 12 };
    expect(deriveStats(T, { horse: top, nowDay: 0 }).effective.speed).toBe(110);
  });
  it('the two major genes and the special traits', () => {
    const cc = deriveStats(T, { horse: reference({ mstn: ['mstn_c', 'mstn_c'], dmrt1: ['dmrt1_a', 'dmrt1_a'] }), nowDay: 0 });
    expect(cc.k_mstn).toBe(1.02);
    expect(cc.mstn).toBe('sprinter');
    expect(cc.accel_a0_mps2).toBeCloseTo(4.0 * 1.06, 9);
    expect(cc.stamina_pool).toBeCloseTo(150 * 0.88, 9);
    expect(cc.amble_quality).toBe(1);
    expect(cc.amble_mps).toBeCloseTo(4.6, 9);
    const sp = deriveStats(T, {
      horse: reference({ wobble: ['wobble_r', 'wobble_r'], glass_wind: ['glass_wind_r', 'glass_wind_r'], bellows: ['bellows_r', 'bellows_r'], ironfoot: ['ironfoot_r', 'ironfoot_r'], stoneheart: ['stoneheart_r', 'stoneheart_r'], owl_eye: ['owl_eye_r', 'owl_eye_n'] }),
      nowDay: 0,
    });
    expect(sp.special_traits.sort()).toEqual(['bellows', 'glass_wind', 'ironfoot', 'stoneheart', 'wobble']);
    expect(sp.handling_mult).toBeCloseTo(0.85, 9);
    expect(sp.max_jump_height_m).toBeCloseTo(1.3 * 0.6, 9);
    expect(sp.stamina_pool).toBeCloseTo(165 * 0.8, 9);
    expect(sp.stamina_drain_mult).toBeCloseTo(1.25, 9);
    expect(sp.stamina_regen_mult).toBeCloseTo(1.3, 9);
    expect(sp.gunfire_fear_mult).toBeCloseTo(0.4, 9);
    expect(sp.hoof_wear_mult).toBeCloseTo((1.2 - 0.2) * 0.25, 9);
  });
  it('health conditions: MCOA, CSNB (and Owl-Eyed overriding it), grey melanoma from 15 years', () => {
    const z = deriveStats(T, { horse: reference({ silver: ['silver_z', 'silver_z'] }), nowDay: 0 });
    expect(z.k_night).toBeCloseTo(1.25 * 1.15, 9);
    const lp = deriveStats(T, { horse: reference({ leopard: ['leopard_lp', 'leopard_lp'] }), nowDay: 0 });
    expect(lp.night_speed_cap_mps).toBe(6.5);
    expect(lp.k_night).toBeCloseTo(1.25 * 1.4, 9);
    const owl = deriveStats(T, { horse: reference({ leopard: ['leopard_lp', 'leopard_lp'], owl_eye: ['owl_eye_r', 'owl_eye_r'] }), nowDay: 0 });
    expect(owl.night_speed_cap_mps).toBeNull();
    expect(owl.k_night).toBe(1);
    const old = { ...reference({ grey: ['grey_g', 'grey_none'] }), birth_day: 0 };
    expect(deriveStats(T, { horse: old, nowDay: 44 }).health_conditions).not.toContain('grey_melanoma');
    const s45 = deriveStats(T, { horse: old, nowDay: 45 });
    expect(s45.health_conditions).toContain('grey_melanoma');
  });
  it('tack: mults multiply, adds add, caps hold; condition scales gallop', () => {
    const items = tackById(tack);
    const a = { id: 'a', effects: { gallop_speed_mult: 1.04, rider_throw_resist_add: 20, turn_rate_mult: 1.05 } };
    const b = { id: 'b', effects: { gallop_speed_mult: 1.04, rider_throw_resist_add: 15, turn_rate_mult: 1.02, surface_grip_mult: { mud: 1.2 } } };
    const st = stackTack([a, b], tack.loadout_caps);
    expect(st.mult['gallop_speed_mult']).toBe(1.06);
    expect(st.add['rider_throw_resist_add']).toBe(30);
    expect(st.mult['turn_rate_mult']).toBeCloseTo(1.071, 9);
    expect(st.surface_grip_mult['mud']).toBe(1.2);
    const raw = stackTack([a, b]);
    expect(raw.mult['gallop_speed_mult']).toBeCloseTo(1.0816, 9);
    expect(raw.add['rider_throw_resist_add']).toBe(35);
    const broken = stackTack([{ ...a, broken: true }]);
    expect(broken.mult['gallop_speed_mult']).toBeCloseTo(1.02, 9);
    const starter = Object.values(items).filter((i) => i.starter);
    const s = deriveStats(T, { horse: reference(), nowDay: 0, tack: starter, tackCaps: tack.loadout_caps });
    expect(s.tack.item_ids.length).toBe(starter.length);
    const tired = reference();
    tired.condition = { hunger: 0, clean: 0, hooves: 0, energy: 0 };
    expect(deriveStats(T, { horse: tired, nowDay: 0 }).gallop_mps).toBeCloseTo(14.25 * 0.925, 3);
  });
  it('breed extremes stay sane: purebred gallop 9 to 18 m/s for every breed', () => {
    for (const b of breeds.breeds) {
      for (let i = 0; i < 60; i++) {
        const h = createFounder(T, breeds, { uid: `${b.id}${i}`, key: `sane|${b.id}|${i}`, breedId: b.id, birthDay: -20 });
        const s = deriveStats(T, { horse: h, nowDay: 0 });
        expect(s.gallop_mps).toBeGreaterThanOrEqual(9);
        expect(s.gallop_mps).toBeLessThanOrEqual(18);
        expect(s.height_m).toBeGreaterThan(0.85);
        expect(s.height_m).toBeLessThan(1.96);
      }
    }
  });
  it('mules: +8 hybrid vigour, species modifiers, sterile', () => {
    const h = { ...reference(), species: 'mule' as const };
    const s = deriveStats(T, { horse: h, nowDay: 0, otherMounts: breeds.other_mounts });
    expect(s.genetic.speed).toBe(58);
    expect(s.fertility).toBe(0);
    expect(s.max_slope_deg).toBe(48);
    expect(s.spook_fear_mult).toBe(0.7);
  });
  it('temperament labels, fertility and conception', () => {
    expect(temperamentLabel(45, 30, 55)).toBe('hot');
    expect(temperamentLabel(60, 65, 50)).toBe('steady');
    // §d.4's example table calls (70/86) "calm" and (50/40) "wary"; the §d.3 first-match rules give bold and steady
    expect(temperamentLabel(70, 86, 50)).toBe('bold');
    expect(temperamentLabel(50, 40, 50)).toBe('steady');
    expect(temperamentLabel(40, 40, 50)).toBe('wary');
    expect(temperamentLabel(60, 80, 50)).toBe('calm');
    expect(fertility(50, 20)).toBeCloseTo(0.75, 9);
    expect(fertility(50, 10, { retiredStallion: true })).toBeCloseTo(0.54, 9);
    expect(conceptionChance(0.85, 0.9, 0.9, 0)).toBeCloseTo(0.6885, 9);
    expect(conceptionChance(0.85, 1, 1, 0.25)).toBeCloseTo(0.85 * 0.7, 9);
    expect(conceptionChance(0.85, 1, 1, 0, true)).toBeCloseTo(0.425, 9);
  });
});
