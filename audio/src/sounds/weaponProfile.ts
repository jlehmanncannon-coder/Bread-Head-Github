/**
 * Pure mapping from gunplay data (data/weapons) to gunshot synthesis parameters.
 * No Web Audio here, so it is unit-tested. Every weapon gets a distinct recipe from its
 * calibre, muzzle energy, barrel length, propellant and action type, plus a stable
 * per-weapon "frame ring" derived from its id.
 */
import profilesJson from '../data/weapon_profiles.json';
import { stableUnit } from '../engine/rng';

export interface WeaponProfile {
  id: string;
  name: string;
  category: string;
  action_type: string;
  caliber_id: string | null;
  propellant: 'black_powder' | 'smokeless' | 'none' | string;
  smoothbore: boolean;
  tags: string[];
  barrel_length_m: number;
  muzzle_velocity_mps: number;
  muzzle_energy_j: number;
  recoil_impulse_ns: number;
  bullet_diameter_m: number;
  charge_mass_kg: number;
  projectiles_per_shot: number;
  capacity: number;
  reload_type: string | null;
  noise_radius_m: number;
  cycle_s: number | null;
  min_shot_interval_s: number | null;
  fan_interval_s: number | null;
  da_interval_s: number | null;
}

export const WEAPONS: WeaponProfile[] = (profilesJson as { weapons: WeaponProfile[] }).weapons;
export const WEAPON_IDS: string[] = WEAPONS.map((w) => w.id);
const BY_ID = new Map(WEAPONS.map((w) => [w.id, w]));

export function weaponProfile(id: string): WeaponProfile {
  const w = BY_ID.get(id);
  if (!w) throw new Error(`Unknown weapon id: ${id}`);
  return w;
}

/** What kind of sound a weapon makes when "fired". */
export type FireKind = 'firearm' | 'crank' | 'net' | 'flare' | 'bow' | 'thrown' | 'melee' | 'lasso';

export function fireKind(w: WeaponProfile): FireKind {
  switch (w.action_type) {
    case 'bow':
      return 'bow';
    case 'thrown':
      return 'thrown';
    case 'melee':
      return 'melee';
    case 'lasso':
      return 'lasso';
    case 'crank_gun':
      return 'crank';
  }
  if (w.caliber_id === 'net_charge') return 'net';
  if (w.caliber_id === 'flare_1in') return 'flare';
  return 'firearm';
}

export type MechKind = 'hammer' | 'striker' | 'cap' | 'rimfire' | 'none';

export interface ShotRecipe {
  /** Overall loudness factor (1 = the .45 Colt Arbiter). */
  loud: number;
  handgun: boolean;
  shotgun: boolean;
  blackPowder: boolean;
  supersonic: boolean;
  mech: MechKind;
  /** Percussion-cap ignition delay before the main charge (s). */
  ignitionDelay: number;
  crackGain: number;
  crackHp: number;
  crackMs: number;
  bodyGain: number;
  bodyF0: number;
  bodyF1: number;
  bodyDur: number;
  barkGain: number;
  barkHz: number;
  barkQ: number;
  barkDecay: number;
  whoomphGain: number;
  whoomphDecay: number;
  whoomphLp: number;
  rollGain: number;
  rollDecay: number;
  ringFreqs: number[];
  ringDecay: number;
  ringGain: number;
  /** Distant report: decay and low cutoff. */
  distantDecay: number;
  distantGain: number;
  /** Semi-automatic: slide cycle and ejected case are part of the shot. */
  autoCycle: boolean;
}

const clampN = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export function shotRecipe(w: WeaponProfile): ShotRecipe {
  const E = Math.max(30, w.muzzle_energy_j);
  const calMm = Math.max(4, (w.bullet_diameter_m || 0.011) * 1000);
  const barrel = Math.max(0.05, w.barrel_length_m || 0.2);
  const chargeG = Math.max(0.2, (w.charge_mass_kg || 0.0015) * 1000);
  const blackPowder = w.propellant === 'black_powder';
  const smokeless = w.propellant === 'smokeless';
  const shotgun = w.smoothbore && w.projectiles_per_shot > 1;
  const handgun = w.category === 'sidearm' || barrel < 0.3;
  const supersonic = w.muzzle_velocity_mps > 360;
  const loud = Math.pow(E / 600, 0.28);
  // Short barrels dump more unburnt pressure at the muzzle: brighter, harsher bark.
  const blast = clampN(Math.pow(0.25 / barrel, 0.22), 0.82, 1.4);
  const u = (s: string) => stableUnit(w.id, s);

  const mech: MechKind = w.action_type === 'muzzleloader' ? 'cap' : w.caliber_id?.includes('rimfire') ? 'rimfire' : w.action_type === 'semi_auto_pistol' || w.action_type === 'bolt' ? 'striker' : w.action_type === 'crank_gun' ? 'none' : 'hammer';

  const bodyF0 = 140 * Math.pow(11.4 / calMm, 0.3) * (handgun ? 1.12 : 1) * (0.94 + 0.12 * u('f0'));
  const bodyF1 = 45 * Math.pow(11.4 / calMm, 0.15) * (shotgun ? 0.9 : 1);
  const barkHz = shotgun
    ? 650 * (0.95 + 0.1 * u('bark'))
    : handgun
      ? 1400 * Math.pow(0.19 / barrel, 0.15) * (0.93 + 0.14 * u('bark'))
      : 900 * Math.pow(0.6 / barrel, 0.2) * (0.93 + 0.14 * u('bark'));
  const ringBase = handgun ? 2300 + 900 * u('ring') : 1300 + 700 * u('ring');
  const ringRatios = [1, 2.27 + 0.2 * u('r2'), 3.71 + 0.35 * u('r3')];

  return {
    loud,
    handgun,
    shotgun,
    blackPowder,
    supersonic,
    mech,
    ignitionDelay: mech === 'cap' ? 0.014 : 0,
    crackGain: loud * blast * (smokeless ? 1.41 : 1) * (shotgun ? 0.8 : 1),
    crackHp: smokeless ? 2600 : shotgun ? 1500 : 2000,
    crackMs: smokeless ? 2.5 : 3.5 + (shotgun ? 1.5 : 0),
    bodyGain: clampN(Math.sqrt(E / 600) * 0.3, 0.1, 0.8),
    bodyF0,
    bodyF1,
    bodyDur: (blackPowder ? 0.2 : 0.12) * Math.pow(E / 600, 0.12),
    barkGain: 0.85 * loud * blast,
    barkHz,
    barkQ: shotgun ? 0.55 : 0.8,
    barkDecay: 0.08 * Math.pow(E / 600, 0.2) * (shotgun ? 1.3 : 1),
    whoomphGain: blackPowder ? clampN(0.22 * Math.sqrt(chargeG / 2.6), 0.05, 0.5) : 0,
    whoomphDecay: 0.3 * Math.pow(chargeG / 2.6, 0.25),
    whoomphLp: 400,
    rollGain: 0.09 * loud * (handgun ? 0.6 : 1),
    rollDecay: 0.45 + 0.35 * Math.log10(E / 100),
    ringFreqs: ringRatios.map((r) => ringBase * r),
    ringDecay: handgun ? 0.09 : 0.06,
    ringGain: 0.05 * loud,
    distantDecay: 0.6 + 0.4 * Math.log10(E / 100),
    distantGain: loud,
    autoCycle: w.action_type === 'semi_auto_pistol',
  };
}

/** Seconds between shots used by the demo's "fire six shots" and the fanning sequence. */
export function shotInterval(w: WeaponProfile, mode: 'aimed' | 'fan' = 'aimed'): number {
  if (mode === 'fan' && w.fan_interval_s) return w.fan_interval_s;
  return Math.max(w.min_shot_interval_s ?? 0.3, w.cycle_s ?? 0) || 0.5;
}
