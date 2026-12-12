import { describe, expect, it } from 'vitest';
import { conditionOf, derive, gaitSpeed, kTemp, maxGap, referenceStats, resolveTack, shoeGripMult, shoeSpeedMult, temperamentLabel, vetBill, neutralTack, SURFACES } from '../../src/horse';
import { breedsData, tackData } from './helpers';

const ref = derive(referenceStats());
/** S_max = 150 needs energy 6/7 (0.70 + 0.35 e = 1); at that energy condition is 0.93 and gallop 14.17 (reported doc inconsistency). */
const refS = derive(referenceStats(), neutralTack(), { hunger: 100, cleanliness: 100, hooves: 100, energy: 6 / 7 });

describe('gait speeds (§b.1)', { timeout: 60_000 }, () => {
  it('reference horse s = 50', () => {
    expect(ref.walk).toBeCloseTo(1.8, 6);
    expect(ref.trot).toBeCloseTo(3.8, 6);
    expect(ref.canter).toBeCloseTo(6.8, 6);
    expect(ref.gallop).toBeCloseTo(14.25, 6);
    expect(ref.push).toBeCloseTo(15.675, 6);
    expect(gaitSpeed(ref, 'reverse')).toBe(1.0);
    expect(gaitSpeed(ref, 'swim', 0)).toBeCloseTo(1.4, 6);
    expect(gaitSpeed(ref, 'swim', 5)).toBeCloseTo(1.9, 6);
  });
  it('ranges for s = 0 and 100', () => {
    const s0 = derive(referenceStats({ speed: 0 }));
    const s100 = derive(referenceStats({ speed: 100 }));
    expect([s0.walk, s100.walk]).toEqual([1.6, 2.0]);
    expect(s0.trot).toBeCloseTo(3.4);
    expect(s100.trot).toBeCloseTo(4.2);
    expect(s0.canter).toBeCloseTo(6.0);
    expect(s100.canter).toBeCloseTo(7.6);
    expect(s0.gallop).toBeCloseTo(11.5);
    expect(s100.gallop).toBeCloseTo(17.0);
  });
  it('amble (4.0 + 0.012 s) × (0.85 + 0.15 q)', () => {
    expect(derive(referenceStats({ amble_quality: 1 })).amble).toBeCloseTo(4.6, 6);
    expect(derive(referenceStats({ amble_quality: 0.45, speed: 0 })).amble).toBeCloseTo(4.0 * (0.85 + 0.15 * 0.45), 6);
    expect(derive(referenceStats({ amble_quality: 1, speed: 100 })).amble).toBeCloseTo(5.2, 6);
  });
  it('size, mass, MSTN, tack and condition multipliers', () => {
    expect(derive(referenceStats({ height_m: 1.0 })).kSize).toBeCloseTo(0.85, 6); // Shetland
    expect(derive(referenceStats({ mass_kg: 900 })).kMass).toBeCloseTo(0.9125, 6); // Shire
    expect(derive(referenceStats({ mstn: { gallop_speed_mult: 1.02, accel_mult: 1.06, stamina_pool_mult: 0.88 } })).gallop).toBeCloseTo(14.25 * 1.02, 6);
    const poor = derive(referenceStats(), neutralTack(), { hunger: 0, cleanliness: 0, hooves: 100, energy: 0 });
    expect(poor.kCond).toBeCloseTo(0.925 + 0.075 * poor.condition, 6);
  });
  it('doc examples: Thoroughbred s80 → 15.9, Shire s25 → 11.7', () => {
    expect(derive(referenceStats({ speed: 80, height_m: 1.63, mass_kg: 559 })).gallop).toBeCloseTo(15.9, 1);
    expect(derive(referenceStats({ speed: 25, height_m: 1.8, mass_kg: 900 })).gallop).toBeCloseTo(11.7, 1);
  });
  it('doc examples that assume k_size = k_mass = 1 (reported mismatch): Mustang s60 14.8, Shetland s15 10.5', () => {
    expect(derive(referenceStats({ speed: 60 })).gallop).toBeCloseTo(14.8, 1);
    expect(derive(referenceStats({ speed: 15, height_m: 1.0, mass_kg: 550 })).gallop).toBeCloseTo(10.5, 1);
    // with the §f mass for a 1.0 m pony (169 kg) k_mass caps at 1.03 and the formula gives 10.8
    expect(derive(referenceStats({ speed: 15, height_m: 1.0, mass_kg: 169 })).gallop).toBeCloseTo(10.79, 1);
  });
  it('mule and donkey species multipliers', () => {
    const breeds = breedsData();
    const mule = breeds.other_mounts.find((b: any) => b.id === 'mule').modifiers;
    const donkey = breeds.other_mounts.find((b: any) => b.id === 'donkey').modifiers;
    expect(derive(referenceStats({ species: 'mule', species_mods: mule })).gallop).toBeCloseTo(14.25 * 0.82, 6);
    expect(derive(referenceStats({ species: 'donkey', species_mods: donkey })).gallop).toBeCloseTo(14.25 * 0.65, 6);
    expect(derive(referenceStats({ species: 'mule', species_mods: mule })).carryKg).toBeCloseTo(110 * 1.3, 6);
    expect(derive(referenceStats({ species: 'mule', species_mods: mule })).maxSlopeGrade).toBeCloseTo(Math.tan((48 * Math.PI) / 180), 6);
  });
});

describe('derived values (§b.2-§b.6, §d.6, §f)', { timeout: 60_000 }, () => {
  it('reference horse', () => {
    expect(ref.a0).toBeCloseTo(4.0, 6);
    expect(refS.sMax).toBeCloseTo(150, 6);
    expect(refS.gallop).toBeCloseTo(14.17, 2);
    expect(derive(referenceStats()).sMax).toBeCloseTo(157.5, 6); // full energy: (0.70 + 0.35) × 150
    expect(ref.handling).toBeCloseTo(1.0, 6);
    expect(ref.maxJump).toBeCloseTo(1.3, 6);
    expect(ref.hpMax).toBeCloseTo(280, 6);
    expect(derive(referenceStats({ mass_kg: 600 })).hpMax).toBeCloseTo(285, 6);
    expect(ref.carryKg).toBeCloseTo(110, 6);
    expect(ref.pullN).toBeCloseTo(539.55, 2);
    expect(ref.kTemp).toBeCloseTo(1.0, 6);
    expect(maxGap(50, 14.25)).toBeCloseTo(6.0, 6);
    expect(maxGap(50, 5)).toBeCloseTo(2.75, 6);
  });
  it('A0 range 2.6 to 5.4 and the Quarter horse', () => {
    expect(derive(referenceStats({ acceleration: 0 })).a0).toBeCloseTo(2.6, 6);
    expect(derive(referenceStats({ acceleration: 100 })).a0).toBeCloseTo(5.4, 6);
  });
  it('S_max 70..~220 with energy, MSTN and Glass Wind', () => {
    expect(derive(referenceStats({ stamina: 0 }), neutralTack(), { hunger: 100, cleanliness: 100, hooves: 100, energy: 0 }).sMax).toBeCloseTo(70, 6);
    expect(derive(referenceStats({ stamina: 110, mstn: { gallop_speed_mult: 1, accel_mult: 1, stamina_pool_mult: 1.1 } })).sMax).toBeCloseTo(210 * 1.1 * 1.05, 6);
    expect(derive(referenceStats({ special: { glass_wind: true } }), neutralTack(), { hunger: 100, cleanliness: 100, hooves: 100, energy: 6 / 7 }).sMax).toBeCloseTo(120, 6);
  });
  it('max jump: elite agility 100 = 1.6 m, wobble × 0.6, flat saddle +0.15, sawbuck caps at 0.8', () => {
    expect(derive(referenceStats({ agility: 100 })).maxJump).toBeCloseTo(1.6, 6);
    expect(derive(referenceStats({ special: { wobble: true } })).maxJump).toBeCloseTo(0.78, 6);
    const tack = tackData();
    expect(derive(referenceStats(), resolveTack(tack, { saddle: 'saddle_flat_postage_stamp' })).maxJump).toBeCloseTo(1.45, 6);
    expect(derive(referenceStats(), resolveTack(tack, { saddle: 'saddle_sawbuck_pack' })).maxJump).toBeCloseTo(0.8, 6);
  });
  it('handling: agility, mass, wobble', () => {
    expect(derive(referenceStats({ agility: 100 })).handling).toBeCloseTo(1.15, 6);
    expect(derive(referenceStats({ mass_kg: 950 })).handling).toBeCloseTo(0.85, 6);
    expect(derive(referenceStats({ special: { wobble: true } })).handling).toBeCloseTo(0.85, 6);
  });
  it('fear multiplier and temperament labels (§d.3, §d.4)', () => {
    expect(kTemp(45, 30)).toBeCloseTo(1.125, 6);
    expect(kTemp(60, 65)).toBeCloseTo(0.875, 6);
    expect(kTemp(70, 86)).toBeCloseTo(0.72, 6);
    expect(kTemp(50, 40)).toBeCloseTo(1.05, 6);
    expect(kTemp(110, 110)).toBe(0.5);
    expect(kTemp(0, 0)).toBe(1.5);
    expect(temperamentLabel(75, 55, 50)).toBe('bold');
    expect(temperamentLabel(50, 80, 50)).toBe('calm');
    expect(temperamentLabel(60, 30, 50)).toBe('hot');
    expect(temperamentLabel(40, 50, 50)).toBe('wary');
    expect(temperamentLabel(50, 62, 70)).toBe('gentle');
    expect(temperamentLabel(50, 50, 30)).toBe('cheeky');
    expect(temperamentLabel(50, 50, 75)).toBe('willing');
    expect(temperamentLabel(60, 45, 50)).toBe('spirited');
    expect(temperamentLabel(50, 50, 50)).toBe('steady');
  });
  it('bond adds up to +5 courage and calmness', () => {
    const d = derive(referenceStats({ courage: 40, calmness: 40 }), neutralTack(), undefined, 5);
    expect(d.courageEff).toBe(45);
    expect(d.calmEff).toBe(45);
    expect(d.throwResist).toBe(25);
  });
  it('condition and the 10% neglect cap', () => {
    expect(conditionOf({ hunger: 100, cleanliness: 100, hooves: 100, energy: 1 })).toBe(1);
    const worst = derive(referenceStats(), neutralTack(), { hunger: 0, cleanliness: 0, hooves: 0, energy: 0 });
    expect(worst.neglectSpeed).toBeCloseTo(0.9, 6);
    expect(worst.gallop / 14.25).toBeGreaterThanOrEqual(0.9 - 1e-9);
  });
  it('vet bill 5% of value, $5 to $60', () => {
    expect(vetBill(50)).toBe(5);
    expect(vetBill(400)).toBe(20);
    expect(vetBill(5000)).toBe(60);
  });
});

describe('tack (§i.4, tack.json)', { timeout: 60_000 }, () => {
  const tack = tackData();
  it('has 36 items across 6 slots', () => {
    const n = tack.saddles.length + tack.stirrups.length + tack.bridles.length + tack.blankets.length + tack.saddlebags.length + tack.horseshoes.length;
    expect(n).toBe(36);
  });
  it('multipliers multiply, adds add', () => {
    const t = resolveTack(tack, { saddle: 'saddle_slick_fork_cutter', stirrups: 'stirrup_oxbow', bridle: 'bridle_racing' });
    expect(t.turnRateMult).toBeCloseTo(1.06 * 0.98, 9);
    expect(t.accelMult).toBeCloseTo(1.02 * 1.02, 9);
    expect(t.throwResistAdd).toBe(22);
    expect(t.mountTimeMult).toBeCloseTo(1.1, 9);
  });
  it('loadout caps apply after stacking', () => {
    const t = resolveTack(tack, { saddle: 'saddle_slick_fork_cutter', bridle: 'bridle_curb_spade' });
    expect(t.turnRateMult).toBeCloseTo(1.1, 9); // 1.06 × 1.1 = 1.166 capped
    const fast = resolveTack(tack, { saddle: 'saddle_race_exercise', shoes: 'shoes_racing_plates' });
    expect(fast.gallopSpeedMult).toBeCloseTo(1.06, 9); // 1.04 × 1.03 = 1.0712 capped
    const resist = resolveTack(tack, { saddle: 'saddle_vaquero_big_horn', stirrups: 'stirrup_oxbow', blanket: 'blanket_wool_trade' });
    expect(resist.throwResistAdd).toBe(26);
    const drain = resolveTack(tack, { saddle: 'saddle_race_exercise', blanket: 'blanket_sheepskin' });
    expect(drain.staminaDrainMult).toBeCloseTo(0.92 * 0.97, 9);
  });
  it('curb bit lowers the skid cost to 6; blinkers 0.85 fear and a shorter probe', () => {
    const curb = resolveTack(tack, { bridle: 'bridle_curb_spade' });
    expect(10 + curb.skidCostAdd).toBe(6);
    const bl = resolveTack(tack, { bridle: 'bridle_blinkers' });
    expect(bl.spookFearMult).toBeCloseTo(0.85, 9);
    expect(bl.autoAvoidProbeMult).toBeCloseTo(0.85, 9);
  });
  it('shoes: barefoot stone speed 0.85, ice studs raise ice G to 0.80, worn shoes fall back to barefoot', () => {
    const bare = resolveTack(tack, {});
    expect(shoeSpeedMult(bare, 'stone')).toBeCloseTo(0.85, 9);
    expect(shoeSpeedMult(bare, 'rail_ballast')).toBeCloseTo(0.85, 9);
    const ice = resolveTack(tack, { shoes: 'shoes_ice_studs' });
    expect(SURFACES.ice.grip * shoeGripMult(ice, 'ice')).toBeCloseTo(0.8, 9);
    const worn = resolveTack(tack, { shoes: 'shoes_ice_studs' }, { shoeWornOut: true });
    expect(worn.shoesId).toBe('shoes_barefoot');
    const caulks = resolveTack(tack, { shoes: 'shoes_mud_caulks' });
    expect(shoeGripMult(caulks, 'mud_deep')).toBeCloseTo(1.2, 9); // mud_deep falls back to the shoe's mud row
  });
  it('broken tack keeps half its effects', () => {
    const t = resolveTack(tack, { saddle: 'saddle_race_exercise' }, { broken: ['saddle_race_exercise'] });
    expect(t.gallopSpeedMult).toBeCloseTo(1.02, 9);
    expect(t.throwResistAdd).toBe(-10);
  });
  it('the sawbuck pack saddle allows no rider', () => {
    expect(resolveTack(tack, { saddle: 'saddle_sawbuck_pack' }).riderAllowed).toBe(false);
    expect(resolveTack(tack, {}).riderAllowed).toBe(true);
  });
});
