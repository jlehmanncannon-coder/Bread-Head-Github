/**
 * Bond (design/horses.md §e.1-§e.2) and care (§e.3): XP, levels, daily caps, unlocks, needs, items, injuries.
 * The functions here mutate the HorseState they are given; the public API in api.ts clones first.
 */
import { clamp, GAME_SECONDS_PER_REAL_SECOND } from '../core';
import type { BondState, CareState, HorseState, InjuryState } from './state';
import type { HorseStats, TreatId } from './ports';
import type { TackEffects } from './tack';
import { conditionOf } from './derive';
import { CARE_ITEMS, HORSE_TUNABLES, type HorseTunables } from './tunables';
import type { HorseCue } from './types';

export type BondSource =
  | 'ride'
  | 'region'
  | 'pat'
  | 'feed'
  | 'treat'
  | 'brush'
  | 'hoof'
  | 'calm'
  | 'danger'
  | 'race'
  | 'foal'
  | 'tame'
  | 'release_watched';

export interface BondUnlocks {
  level: number;
  name: string;
  recallRangeM: number;
  standFast: boolean;
  crabwalk: boolean;
  easyNow: boolean;
  hardPlant: boolean;
  whipAround: boolean;
  rearVault: boolean;
  steadyDeck: boolean;
  takeABow: boolean;
  secondWind: boolean;
  comeGetMe: boolean;
  deadToTheWorld: boolean;
  standOver: boolean;
  throwResistBonus: number;
  fearGainMult: number;
  statBonus: number;
}

export function unlocksFor(level: number, tun: HorseTunables = HORSE_TUNABLES): BondUnlocks {
  const L = clamp(Math.floor(level), 0, 5);
  return {
    level: L,
    name: tun.bond.names[L]!,
    recallRangeM: tun.recallRange[L]!,
    standFast: L >= 1,
    crabwalk: L >= 2,
    easyNow: L >= 2,
    hardPlant: L >= 3,
    whipAround: L >= 3,
    rearVault: L >= 3,
    steadyDeck: L >= 4,
    takeABow: L >= 4,
    secondWind: L >= 5,
    comeGetMe: L >= 5,
    deadToTheWorld: L >= 5,
    standOver: L >= 5,
    throwResistBonus: tun.rider.throwResistPerBond * L,
    fearGainMult: 1 - tun.fear.kBondPer * L,
    statBonus: Math.min(L, tun.bond.maxStatBonus),
  };
}

export function levelFromXp(xp: number, tun: HorseTunables = HORSE_TUNABLES): number {
  let L = 0;
  for (let i = 0; i < tun.bond.thresholds.length; i++) if (xp >= tun.bond.thresholds[i]!) L = i;
  return L;
}

export function newBond(xp = 0, tun: HorseTunables = HORSE_TUNABLES): BondState {
  return {
    xp,
    level: levelFromXp(xp, tun),
    day: 0,
    dayXp: 0,
    daily: {},
    hour: 0,
    hourRideXp: 0,
    rideMetres: 0,
    regions: [],
    lastPatGameS: -1e9,
    lastBrushGameS: -1e9,
    forcedDropsToday: 0,
    starvingGameS: 0,
    secondWindGameS: -1e9,
  };
}

export function newCare(favourite: TreatId | null = null): CareState {
  return {
    hunger: 100,
    cleanliness: 100,
    hooves: 100,
    energy: 1,
    kmToday: 0,
    shoeKm: 0,
    glossyUntilGameS: -1,
    tonicT: -1,
    favouriteTreat: favourite,
    favouriteKnown: false,
    lastGameS: 0,
  };
}

export function newInjuries(): InjuryState {
  return { bleeding: false, lame: false, lameRestGameS: 0, liniment: false, snakebiteGameS: 0, brambleGameS: 0 };
}

export function rollDay(b: BondState, gameTime: number): void {
  const day = Math.floor(gameTime / 86400);
  if (day !== b.day) {
    b.day = day;
    b.dayXp = 0;
    b.daily = {};
    b.forcedDropsToday = 0;
  }
  const hour = Math.floor(gameTime / 3600);
  if (hour !== b.hour) {
    b.hour = hour;
    b.hourRideXp = 0;
  }
}

export function isGlossy(care: CareState, gameTime: number): boolean {
  return gameTime < care.glossyUntilGameS;
}

/** XP multiplier = (0.7 + 0.006 × willingness) × tack × glossy × condition (§e.2, §f) × dirty penalty (§e.3). */
export function xpMultiplier(stats: HorseStats, tack: TackEffects, care: CareState, gameTime: number, tun: HorseTunables = HORSE_TUNABLES): number {
  let m = (tun.bond.willBase + tun.bond.willPer * stats.willingness) * tack.bondGainMult;
  if (isGlossy(care, gameTime)) m *= tun.bond.glossyMult;
  m *= 0.9 + 0.1 * conditionOf(care);
  if (care.cleanliness < tun.care.lowClean) m *= tun.care.dirtyBondMult;
  return m;
}

/**
 * Award bond XP from a source, honouring that source's cap and the 250/day cap. Base XP is the table value
 * (source caps count base XP or uses); the daily cap counts awarded XP. Returns XP actually awarded.
 */
export function awardBond(
  h: HorseState,
  source: BondSource,
  baseXp: number,
  stats: HorseStats,
  tack: TackEffects,
  gameTime: number,
  cues: HorseCue[] | null = null,
  tun: HorseTunables = HORSE_TUNABLES,
  onLevelUp?: (from: number, to: number) => void,
): number {
  const b = h.bond;
  rollDay(b, gameTime);
  const t = tun.bond;
  let base = baseXp;
  const used = b.daily[source] ?? 0;
  switch (source) {
    case 'ride':
      base = Math.min(base, t.rideXpPerGameHour - b.hourRideXp);
      b.hourRideXp += Math.max(0, base);
      break;
    case 'pat':
      if (used >= t.patPerDay || gameTime - b.lastPatGameS < t.patCooldownS * GAME_SECONDS_PER_REAL_SECOND) return 0;
      b.lastPatGameS = gameTime;
      break;
    case 'feed':
    case 'treat':
    case 'hoof':
      if (used >= 1) return 0;
      break;
    case 'calm':
      base = Math.min(base, t.calmPerDay - used);
      break;
    case 'danger':
      if (used >= t.dangerPerDay * t.dangerXp) return 0;
      break;
    default:
      break;
  }
  if (base <= 0) return 0;
  b.daily[source] = used + (source === 'pat' ? 1 : base);
  const mult = source === 'race' || source === 'foal' || source === 'tame' ? 1 : xpMultiplier(stats, tack, h.care, gameTime, tun);
  const xp = Math.min(base * mult, t.dailyCap - b.dayXp);
  if (xp <= 0) return 0;
  b.dayXp += xp;
  b.xp += xp;
  const newLevel = Math.max(b.level, levelFromXp(b.xp, tun));
  if (newLevel > b.level) {
    const from = b.level;
    b.level = newLevel;
    onLevelUp?.(from, newLevel);
  }
  void cues;
  return xp;
}

/** New region visited together: 25 XP once per region. */
export function visitRegion(h: HorseState, region: string, stats: HorseStats, tack: TackEffects, gameTime: number, tun: HorseTunables = HORSE_TUNABLES, onLevelUp?: (a: number, b: number) => void): number {
  if (h.bond.regions.includes(region)) return 0;
  h.bond.regions.push(region);
  return awardBond(h, 'region', tun.bond.regionXp, stats, tack, gameTime, null, tun, onLevelUp);
}

/**
 * Abuse (§e.2): −30 to −100 XP and it can drop at most one level. This is the only way to lose a level.
 */
export function abuse(h: HorseState, xpLoss: number, tun: HorseTunables = HORSE_TUNABLES): { from: number; to: number } {
  const b = h.bond;
  const loss = clamp(xpLoss, 30, 100);
  b.xp = Math.max(0, b.xp - loss);
  const from = b.level;
  b.level = Math.max(from - 1, levelFromXp(b.xp, tun));
  return { from, to: b.level };
}

// ---------------------------------------------------------------------------------------------
// Care

/** Distance-driven care wear, called by the step with metres travelled this step on `surface`. */
export function careFromTravel(h: HorseState, metres: number, onStoneOrBallast: boolean, muddy: boolean, shod: boolean, stats: HorseStats, tack: TackEffects, tun: HorseTunables = HORSE_TUNABLES): void {
  const c = h.care;
  const km = metres / 1000;
  c.kmToday += km;
  if (shod) c.shoeKm += km;
  c.cleanliness = clamp(c.cleanliness - (tun.care.cleanPer5Km * km) / 5 + (muddy ? tun.care.mudCleanPerKm * km : 0), 0, 100);
  if (onStoneOrBallast) {
    const per = shod ? tun.care.hoofPer5KmShod : tun.care.hoofPer5KmUnshod;
    const ironfoot = stats.special.ironfoot ? 0.25 : 1;
    const conf = 1.2 - 0.004 * stats.conformation;
    c.hooves = clamp(c.hooves - (per * km * ironfoot * conf * tack.hoofWearMult) / 5, 0, 100);
  }
}

/**
 * Time-driven care: hunger decay, energy rest, injury timers. Call with the game time; it applies the
 * elapsed game time since the last call (so it can be called rarely for stabled horses too).
 */
export function careFromTime(h: HorseState, gameTime: number, resting: boolean, stabled: boolean, cues: HorseCue[] | null, tun: HorseTunables = HORSE_TUNABLES): { starvingAbuse: boolean } {
  const c = h.care;
  const dtG = Math.max(0, gameTime - c.lastGameS);
  c.lastGameS = gameTime;
  let starvingAbuse = false;
  if (dtG <= 0) return { starvingAbuse };
  const dayFrac = dtG / 86400;
  const hourFrac = dtG / 3600;
  const prevDay = Math.floor((gameTime - dtG) / 86400);
  if (Math.floor(gameTime / 86400) !== prevDay) c.kmToday = 0;
  const rate = c.kmToday > tun.care.hardRideKm ? tun.care.hungerPerDayHard : tun.care.hungerPerDay;
  c.hunger = clamp(c.hunger - rate * dayFrac, 0, 100);
  if (resting || stabled) {
    const regen = c.hunger < tun.care.lowHunger ? tun.care.lowHungerEnergyRegen : 1;
    c.energy = clamp(c.energy + tun.hitchEnergyPerGameHour * hourFrac * regen, 0, 1);
  }
  const inj = h.injuries;
  inj.snakebiteGameS = Math.max(0, inj.snakebiteGameS - dtG);
  inj.brambleGameS = Math.max(0, inj.brambleGameS - dtG);
  if (inj.lame && inj.liniment && (resting || stabled)) {
    inj.lameRestGameS += dtG;
    if (inj.lameRestGameS >= 3600) {
      inj.lame = false;
      inj.liniment = false;
      inj.lameRestGameS = 0;
    }
  }
  if (c.hunger <= 0) {
    const before = h.bond.starvingGameS;
    h.bond.starvingGameS += dtG;
    if (before < 2 * 86400 && h.bond.starvingGameS >= 2 * 86400) starvingAbuse = true;
  } else h.bond.starvingGameS = 0;
  void cues;
  return { starvingAbuse };
}

function checkGlossy(h: HorseState, gameTime: number, tun: HorseTunables): void {
  const f = tun.care.fullCare;
  const c = h.care;
  if (c.hunger >= f.hunger && c.cleanliness >= f.cleanliness && c.hooves >= f.hooves) c.glossyUntilGameS = gameTime + tun.care.glossyGameS;
}

export interface CareResult {
  ok: boolean;
  reason?: string;
  xp: number;
  /** The delight beat to play (§e.3). */
  beat: string;
  favourite?: boolean;
}

/** Feed an item from hand or bucket (1.5 s action on the client). */
export function feed(h: HorseState, itemId: string, stats: HorseStats, tack: TackEffects, gameTime: number, sMax: number, hpMax: number, tun: HorseTunables = HORSE_TUNABLES, onLevelUp?: (a: number, b: number) => void): CareResult {
  const item = CARE_ITEMS[itemId];
  if (!item) return { ok: false, reason: 'unknown_item', xp: 0, beat: 'none' };
  const c = h.care;
  const wasHungry = c.hunger < tun.bond.feedHungerBelow;
  c.hunger = clamp(c.hunger + item.hunger, 0, 100);
  h.stamina = item.stamina === 'full' ? sMax : clamp(h.stamina + item.stamina, 0, sMax);
  if (itemId === 'horse_tonic') c.tonicT = h.t + 30;
  if (itemId === 'liniment') {
    h.hp = clamp(h.hp + item.hp, 0, hpMax);
    if (h.injuries.lame) h.injuries.liniment = true;
  } else if (item.hp) h.hp = clamp(h.hp + item.hp, 0, hpMax);
  if (itemId === 'bandage') h.injuries.bleeding = false;
  if (itemId === 'snakebite_poultice') h.injuries.snakebiteGameS = 0;
  const favourite = !!item.treat && c.favouriteTreat === itemId;
  let xp = 0;
  if (favourite) {
    c.favouriteKnown = true;
    xp = awardBond(h, 'treat', tun.bond.treatXp, stats, tack, gameTime, null, tun, onLevelUp);
  } else if (wasHungry && item.hunger > 0) xp = awardBond(h, 'feed', tun.bond.feedXp, stats, tack, gameTime, null, tun, onLevelUp);
  checkGlossy(h, gameTime, tun);
  return { ok: true, xp, beat: favourite ? 'happy_head_toss' : 'lip_wobble_chew', favourite };
}

/** Brush (6 to 12 s mini-interaction on the client). `quality` 0..1 is how much of the dirt mask was cleared. */
export function brush(h: HorseState, quality: number, stats: HorseStats, tack: TackEffects, gameTime: number, tun: HorseTunables = HORSE_TUNABLES, onLevelUp?: (a: number, b: number) => void): CareResult {
  const c = h.care;
  const dirty = c.cleanliness < tun.bond.brushDirtyBelow;
  c.cleanliness = clamp(c.cleanliness + 100 * clamp(quality, 0, 1), 0, 100);
  h.injuries.brambleGameS = 0;
  let xp = 0;
  if (dirty && gameTime - h.bond.lastBrushGameS >= 43200) {
    h.bond.lastBrushGameS = gameTime;
    xp = awardBond(h, 'brush', tun.bond.brushXp, stats, tack, gameTime, null, tun, onLevelUp);
  }
  checkGlossy(h, gameTime, tun);
  return { ok: true, xp, beat: 'lean_lip_twitch_groan' };
}

/** Hoof pick (4 × 1.5 s on the client). */
export function pickHooves(h: HorseState, stats: HorseStats, tack: TackEffects, gameTime: number, tun: HorseTunables = HORSE_TUNABLES, onLevelUp?: (a: number, b: number) => void): CareResult {
  const c = h.care;
  const needed = c.hooves < tun.bond.hoofBelow;
  c.hooves = 100;
  const xp = needed ? awardBond(h, 'hoof', tun.bond.hoofXp, stats, tack, gameTime, null, tun, onLevelUp) : 0;
  checkGlossy(h, gameTime, tun);
  return { ok: true, xp, beat: needed ? 'stone_ping_stamp' : 'stamp' };
}

/** Pat (G): +1 XP, 60 s cooldown, 10 per game day; riding at walk or halt, or on foot. */
export function pat(h: HorseState, stats: HorseStats, tack: TackEffects, gameTime: number, tun: HorseTunables = HORSE_TUNABLES, onLevelUp?: (a: number, b: number) => void): CareResult {
  const xp = awardBond(h, 'pat', tun.bond.patXp, stats, tack, gameTime, null, tun, onLevelUp);
  return { ok: true, xp, beat: 'ear_flick_nicker' };
}

/** Rolling in the dust when unsaddled at camp: cleanliness −20, joy. */
export function roll(h: HorseState, tun: HorseTunables = HORSE_TUNABLES): void {
  h.care.cleanliness = clamp(h.care.cleanliness + tun.care.rollClean, 0, 100);
}

/** Vet heal: full HP and all injuries cleared; price $5 + 1% of value (systems charges it). */
export function vetHeal(h: HorseState, hpMax: number, marketValueUsd: number): number {
  h.hp = hpMax;
  h.injuries = newInjuries();
  return 5 + 0.01 * marketValueUsd;
}

/** A stable hand does all care for horses you are not riding (§e.3 rule 3). */
export function stableHandCare(h: HorseState, gameTime: number, tun: HorseTunables = HORSE_TUNABLES): void {
  h.care.hunger = 100;
  h.care.cleanliness = 100;
  h.care.hooves = 100;
  checkGlossy(h, gameTime, tun);
}
