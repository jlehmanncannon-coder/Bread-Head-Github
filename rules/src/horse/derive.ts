/**
 * Derived gameplay values from final stats, tack, care and bond (design/horses.md §b.1-§b.6, §d.3, §d.6, §f).
 */
import { clamp } from '../core';
import type { HorseStats } from './ports';
import type { TackEffects } from './tack';
import { neutralTack } from './tack';
import { HORSE_TUNABLES, type Gait, type HorseTunables } from './tunables';

export type TemperamentLabel = 'bold' | 'calm' | 'hot' | 'wary' | 'gentle' | 'cheeky' | 'willing' | 'spirited' | 'steady';

export interface CareLike {
  hunger: number;
  cleanliness: number;
  hooves: number;
  energy: number;
}

export interface Derived {
  H: number;
  mass: number;
  kSize: number;
  kMass: number;
  kCond: number;
  condition: number;
  /** Product of neglect speed penalties, floored at 1 − neglect cap. */
  neglectSpeed: number;
  walk: number;
  trot: number;
  amble: number;
  canter: number;
  gallop: number;
  push: number;
  /** A0 before the surface multiplier. */
  a0: number;
  sMax: number;
  /** Handling multiplier before the surface term. */
  handling: number;
  maxJump: number;
  hpMax: number;
  carryKg: number;
  pullN: number;
  courageEff: number;
  calmEff: number;
  kTemp: number;
  temperament: TemperamentLabel;
  throwResist: number;
  maxSlopeGrade: number;
}

export function conditionOf(care: CareLike): number {
  return ((care.hunger + care.cleanliness + care.hooves) / 3 / 100) * 0.5 + care.energy * 0.5;
}

/** §d.3, first match wins. Pass effective courage and calmness. */
export function temperamentLabel(courage: number, calmness: number, willingness: number): TemperamentLabel {
  if (courage >= 70 && calmness >= 50) return 'bold';
  if (calmness >= 75) return 'calm';
  if (calmness < 35) return 'hot';
  if (courage < 45 && calmness < 55) return 'wary';
  if (calmness >= 60 && willingness >= 65) return 'gentle';
  if (willingness < 40) return 'cheeky';
  if (willingness >= 70) return 'willing';
  if (courage >= 55 && calmness < 50) return 'spirited';
  return 'steady';
}

export function kTemp(courage: number, calmness: number, tun: HorseTunables = HORSE_TUNABLES): number {
  const k = tun.fear.kTemp;
  return clamp(k.base - k.per * (0.5 * courage + 0.5 * calmness), k.min, k.max);
}

export function derive(
  stats: HorseStats,
  tack: TackEffects = neutralTack(),
  care: CareLike = { hunger: 100, cleanliness: 100, hooves: 100, energy: 1 },
  bondLevel = 0,
  tun: HorseTunables = HORSE_TUNABLES,
): Derived {
  const H = stats.height_m;
  const m = stats.mass_kg;
  const s = stats.speed;
  const kSize = clamp(tun.kSize.a + tun.kSize.b * H, tun.kSize.min, tun.kSize.max);
  const kMass = clamp(1 - tun.kMass.per * (m - tun.kMass.ref), tun.kMass.min, tun.kMass.max);
  const condition = conditionOf(care);
  const kCond = tun.kCond.base + tun.kCond.per * condition;
  // Neglect penalties (stone bruise) stack with condition but the total is capped at −10% (§e.3 rule 1).
  let neglect = kCond;
  if (care.hooves < tun.care.lowHooves && !stats.special.ironfoot) neglect *= tun.care.stoneBruiseSpeed;
  neglect = Math.max(neglect, 1 - tun.care.neglectCap);
  const species = stats.species_mods;
  const gallop =
    (tun.gallop.base + tun.gallop.perScore * s) * kSize * kMass * stats.mstn.gallop_speed_mult * tack.gallopSpeedMult * neglect * (species?.gallop_speed_mult ?? 1);
  const q = stats.amble_quality;
  const amble = q > 0 ? (tun.amble.base + tun.amble.perScore * s) * (tun.amble.qBase + tun.amble.qPer * q) : 0;
  const a0 = (tun.a0.base + tun.a0.perScore * stats.acceleration) * stats.mstn.accel_mult * tack.accelMult;
  const energyF = tun.stamina.energyBase + tun.stamina.energyPer * care.energy;
  const sMax = (tun.stamina.base + stats.stamina) * stats.mstn.stamina_pool_mult * (stats.special.glass_wind ? 0.8 : 1) * energyF;
  const wobble = stats.special.wobble ? 0.85 : 1;
  const hm = tun.handling;
  const handling = (hm.base + hm.perAgility * stats.agility) * (1 - hm.massPenalty * clamp((m - hm.massRef) / hm.massSpan, 0, 1)) * wobble * tack.turnRateMult;
  let maxJump = (tun.jump.heightBase + tun.jump.heightPerAgility * stats.agility) * (stats.special.wobble ? tun.jump.wobbleMult : 1) + tack.jumpHeightAddM;
  if (tack.maxJumpHeightM !== null) maxJump = Math.min(maxJump, tack.maxJumpHeightM);
  const hpMax = (tun.hp.base + tun.hp.perCon * stats.constitution + tun.hp.perMass * m) * (stats.max_health_mult ?? 1);
  const carryKg = 0.2 * m * (0.8 + 0.004 * stats.strength) * (species?.carry_mult ?? 1) + tack.carryAddKg;
  const pullN = m * 9.81 * 0.1 * (0.6 + 0.008 * stats.strength);
  const bonus = Math.min(bondLevel, tun.bond.maxStatBonus);
  const courageEff = clamp(stats.courage + bonus, 0, 110);
  const calmEff = clamp(stats.calmness + bonus, 0, 110);
  const maxSlopeDeg = species?.max_slope_deg ?? tun.body.maxClimbDeg;
  return {
    H,
    mass: m,
    kSize,
    kMass,
    kCond,
    condition,
    neglectSpeed: neglect,
    walk: tun.walk.base + tun.walk.perScore * s,
    trot: tun.trot.base + tun.trot.perScore * s,
    amble,
    canter: tun.canter.base + tun.canter.perScore * s,
    gallop,
    push: gallop * tun.pushMult,
    a0,
    sMax,
    handling,
    maxJump,
    hpMax,
    carryKg,
    pullN,
    courageEff,
    calmEff,
    kTemp: kTemp(courageEff, calmEff, tun),
    temperament: temperamentLabel(courageEff, calmEff, stats.willingness),
    throwResist: tack.throwResistAdd + tun.rider.throwResistPerBond * bondLevel,
    maxSlopeGrade: Math.tan((maxSlopeDeg * Math.PI) / 180),
  };
}

/** Flat-ground speed of a gait for this horse (before surface, slope, water and HP multipliers). */
export function gaitSpeed(d: Derived, gait: Gait, bondLevel = 0, tun: HorseTunables = HORSE_TUNABLES): number {
  switch (gait) {
    case 'reverse':
      return tun.reverseSpeed;
    case 'halt':
      return 0;
    case 'walk':
      return d.walk;
    case 'trot':
      return d.trot;
    case 'amble':
      return d.amble > 0 ? d.amble : d.trot;
    case 'canter':
      return d.canter;
    case 'gallop':
      return d.gallop;
    case 'push':
      return d.push;
    case 'swim':
      return tun.swim.speed + tun.swim.perBond * bondLevel;
  }
}

/** max_gap_m = min(v × 0.55, 4.0 + 0.04 × agility) (§b.6). */
export function maxGap(agility: number, v: number, tun: HorseTunables = HORSE_TUNABLES): number {
  return Math.min(v * tun.jump.gapSpeedMult, tun.jump.gapBase + tun.jump.gapPerAgility * agility);
}

/** §f carry and market hooks the other systems read. */
export function vetBill(marketValueUsd: number, tun: HorseTunables = HORSE_TUNABLES): number {
  return clamp(marketValueUsd * tun.downed.vetFrac, tun.downed.vetMin, tun.downed.vetMax);
}

/** Reference horse from the doc: every score 50, H 1.6 m, 550 kg, neutral MSTN, no specials. */
export function referenceStats(overrides: Partial<HorseStats> = {}): HorseStats {
  return {
    species: 'horse',
    speed: 50,
    acceleration: 50,
    stamina: 50,
    agility: 50,
    strength: 50,
    constitution: 50,
    courage: 50,
    calmness: 50,
    willingness: 50,
    conformation: 50,
    height_m: 1.6,
    mass_kg: 550,
    mstn: { gallop_speed_mult: 1, accel_mult: 1, stamina_pool_mult: 1 },
    amble_quality: 0,
    special: {},
    market_value_usd: 200,
    rideable: true,
    ...overrides,
  };
}
