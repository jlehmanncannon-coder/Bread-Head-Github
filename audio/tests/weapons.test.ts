import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import path from 'node:path';
import { WEAPONS, fireKind, shotRecipe, weaponProfile } from '../src/sounds/weaponProfile';

const require = createRequire(import.meta.url);
const { build } = require('../scripts/gen-data.cjs');

describe('weapon data drives the gunshot', () => {
  it('profiles are in sync with data/weapons (run npm run data if this fails)', () => {
    const fresh = build(path.resolve(__dirname, '../../data/weapons'));
    expect(fresh).toEqual(WEAPONS);
  });
  it('covers every weapon in weapons.json', () => {
    expect(WEAPONS.length).toBe(45);
    for (const w of WEAPONS) expect(fireKind(w)).toBeTruthy();
  });
  it('every firearm gets a distinct recipe', () => {
    const fire = WEAPONS.filter((w) => fireKind(w) === 'firearm');
    const keys = new Set(fire.map((w) => JSON.stringify(shotRecipe(w))));
    expect(keys.size).toBe(fire.length);
  });
  it('more muzzle energy means louder, heavier, longer', () => {
    const pocket = shotRecipe(weaponProfile('kettleby_pocket_persuader'));
    const rifle = shotRecipe(weaponProfile('thackeray_m86_buffalo'));
    const express = shotRecipe(weaponProfile('pomfrey_express_double'));
    expect(rifle.loud).toBeGreaterThan(pocket.loud);
    expect(express.loud).toBeGreaterThan(rifle.loud);
    expect(rifle.bodyGain).toBeGreaterThan(pocket.bodyGain);
    expect(rifle.rollDecay).toBeGreaterThan(pocket.rollDecay);
    expect(rifle.barkHz).toBeLessThan(pocket.barkHz);
  });
  it('black powder has a whoomph, smokeless a sharper crack', () => {
    const bp = shotRecipe(weaponProfile('thackeray_m86_buffalo'));
    const sm = shotRecipe(weaponProfile('nordvik_side_gate'));
    expect(bp.whoomphGain).toBeGreaterThan(0);
    expect(sm.whoomphGain).toBe(0);
    expect(sm.crackHp).toBeGreaterThan(bp.crackHp);
    expect(sm.supersonic).toBe(true);
  });
  it('mechanism follows action type', () => {
    expect(shotRecipe(weaponProfile('pomfrey_hexbore')).mech).toBe('cap');
    expect(shotRecipe(weaponProfile('pomfrey_hexbore')).ignitionDelay).toBeGreaterThan(0);
    expect(shotRecipe(weaponProfile('ostrander_m93')).autoCycle).toBe(true);
    expect(shotRecipe(weaponProfile('kettleby_sparrow_22')).mech).toBe('rimfire');
  });
});
