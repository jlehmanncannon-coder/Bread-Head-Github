/**
 * The fear meter (design/horses.md §d.4): stimuli add fear, fear decays, calming removes it.
 */
import { clamp } from '../core';
import type { FearState } from './state';
import { HORSE_TUNABLES, type HorseTunables } from './tunables';

export type StimulusId =
  | 'pistol_shot'
  | 'rifle_shot'
  | 'shotgun'
  | 'bullet_impact'
  | 'explosion'
  | 'predator_seen'
  | 'predator_charging'
  | 'bear_roar'
  | 'rattlesnake'
  | 'alligator_lunge'
  | 'bitten'
  | 'stampede'
  | 'train_passing'
  | 'train_horn'
  | 'fire'
  | 'flushed_bird'
  | 'dust_devil'
  | 'wolf_howl'
  | 'reins_cut';

export interface StimulusRow {
  base: number;
  /** Radius R (m); falloff is 1 inside R and linear to 0 at 2R. 0 = contact (no falloff). */
  radius: number;
  /** Fear per second for sustained sources (sent every step). */
  perSecond?: boolean;
  gunfire?: boolean;
  /** Only at halt or walk (rattlesnake). */
  slowOnly?: boolean;
  nightOnly?: boolean;
}

export const STIMULI: Record<StimulusId, StimulusRow> = {
  pistol_shot: { base: 15, radius: 20, gunfire: true },
  rifle_shot: { base: 18, radius: 30, gunfire: true },
  shotgun: { base: 20, radius: 20, gunfire: true },
  bullet_impact: { base: 25, radius: 2 },
  explosion: { base: 60, radius: 15 },
  predator_seen: { base: 20, radius: 30 },
  predator_charging: { base: 40, radius: 30 },
  bear_roar: { base: 30, radius: 20 },
  rattlesnake: { base: 75, radius: 3, slowOnly: true },
  alligator_lunge: { base: 45, radius: 5 },
  bitten: { base: 50, radius: 0 },
  stampede: { base: 35, radius: 25 },
  train_passing: { base: 10, radius: 25, perSecond: true },
  train_horn: { base: 25, radius: 60 },
  fire: { base: 15, radius: 8, perSecond: true },
  flushed_bird: { base: 30, radius: 4 },
  dust_devil: { base: 20, radius: 15 },
  wolf_howl: { base: 5, radius: 100, nightOnly: true },
  // Gunplay C.4: "reins cut: horse panics for 3 s". Modelled as a jolt that reaches rear-and-bolt on most horses.
  reins_cut: { base: 80, radius: 0 },
};

export function newFear(): FearState {
  return {
    value: 0,
    sinceEvent: 999,
    recent: [],
    gunBroke: 0,
    source: null,
    peak: 0,
    calmedByRider: false,
    tellT: 0,
    holdOnPressed: false,
    kickCooldown: 0,
    boltRecovered: false,
  };
}

/** falloff(d) = 1 inside R, linear to 0 at 2R. */
export function falloff(d: number, R: number): number {
  if (R <= 0) return 1;
  if (d <= R) return 1;
  if (d >= 2 * R) return 0;
  return 1 - (d - R) / R;
}

export interface FearFactors {
  /** k_temp from effective courage and calmness. */
  kTemp: number;
  bondLevel: number;
  /** tack spook_fear_mult and peripheral multiplier. */
  tackMult: number;
  peripheralMult: number;
  isNight: boolean;
  owlEye: boolean;
  /** mcoa / csnb night multiplier. */
  nightFearMult: number;
  /** Species multiplier (mule 0.7, donkey 0.6). */
  speciesMult: number;
  /** stoneheart 0.4 for gunfire from others. */
  gunfireMult: number;
  /** Horse is at halt or walk (rattlesnake only rears a slow horse). */
  slow: boolean;
}

export function defaultFactors(partial: Partial<FearFactors> = {}): FearFactors {
  return {
    kTemp: 1,
    bondLevel: 0,
    tackMult: 1,
    peripheralMult: 1,
    isNight: false,
    owlEye: false,
    nightFearMult: 1,
    speciesMult: 1,
    gunfireMult: 1,
    slow: true,
    ...partial,
  };
}

/** The multiplier chain of §d.4 without habituation and falloff. */
export function fearMultiplier(f: FearFactors, opts: { gunfire?: boolean; peripheral?: boolean } = {}, tun: HorseTunables = HORSE_TUNABLES): number {
  const kBond = 1 - tun.fear.kBondPer * f.bondLevel;
  let kNight = 1;
  if (f.isNight) kNight = (f.owlEye ? 1 : tun.fear.night) * f.nightFearMult;
  return f.kTemp * kBond * f.tackMult * (opts.peripheral ? f.peripheralMult : 1) * kNight * f.speciesMult * (opts.gunfire ? f.gunfireMult : 1);
}

function habituation(fear: FearState, type: string, now: number, tun: HorseTunables): number {
  let n = 0;
  for (const r of fear.recent) if (r.type === type && now - r.t <= tun.fear.habituationWindowS) n++;
  return Math.pow(tun.fear.habituationBase, Math.min(n, tun.fear.habituationMaxN));
}

/**
 * Add one stimulus. `distance` is from the source to the horse; `dt` is used for per-second sources.
 * Returns the fear added. Mutates `fear`.
 */
export function addStimulus(
  fear: FearState,
  id: StimulusId,
  distance: number,
  factors: FearFactors,
  now: number,
  opts: { dt?: number; predator?: 'wolf' | 'cougar' | 'bear' | 'other'; peripheral?: boolean; source?: { x: number; z: number } } = {},
  tun: HorseTunables = HORSE_TUNABLES,
): number {
  const row = STIMULI[id];
  if (row.slowOnly && !factors.slow) return 0;
  if (row.nightOnly && !factors.isNight) return 0;
  const fo = falloff(distance, row.radius);
  if (fo <= 0) return 0;
  let base = row.base;
  if (id === 'predator_seen') base *= opts.predator === 'bear' ? 2 : opts.predator === 'cougar' ? 1.5 : 1;
  const hab = row.perSecond ? 1 : habituation(fear, id, now, tun);
  let amount = base * fo * fearMultiplier(factors, { gunfire: row.gunfire, peripheral: opts.peripheral }, tun) * hab;
  if (row.perSecond) amount *= opts.dt ?? 0;
  return applyFear(fear, amount, id, now, opts.source ?? null, !row.perSecond, tun);
}

/**
 * The rider's own shot: +6 × (1 − gun_broke), gun_broke rises 0.004 per own shot while mounted (cap 0.8).
 * Bond 4 Steady Deck: never balks at own gunfire (no fear).
 */
export function addOwnShot(fear: FearState, factors: FearFactors, now: number, tun: HorseTunables = HORSE_TUNABLES): number {
  const base = 6 * (1 - fear.gunBroke);
  fear.gunBroke = Math.min(tun.fear.gunBrokeCap, fear.gunBroke + tun.fear.gunBrokePerShot);
  if (factors.bondLevel >= 4) return 0;
  const amount = base * fearMultiplier(factors, {}, tun) * habituation(fear, 'own_shot', now, tun);
  return applyFear(fear, amount, 'own_shot', now, null, true, tun);
}

function applyFear(fear: FearState, amount: number, type: string, now: number, source: { x: number; z: number } | null, record: boolean, tun: HorseTunables): number {
  if (amount <= 0) return 0;
  const before = fear.value;
  fear.value = clamp(fear.value + amount, 0, 100);
  fear.sinceEvent = 0;
  if (record) {
    fear.recent.push({ type, t: now });
    // keep the window bounded
    fear.recent = fear.recent.filter((r) => now - r.t <= tun.fear.habituationWindowS);
  }
  if (source) fear.source = { x: source.x, z: source.z };
  fear.peak = Math.max(fear.peak, fear.value);
  return fear.value - before;
}

/**
 * Advance decay and calming. Decay is −10/s starting 0.5 s after the last fear event.
 * Calm: −30/s at any bond; bond 2 "Easy Now" −60/s and works mid-bolt (`bolting`).
 * Returns true when the rider calmed the horse from ≥ 50 to below 30 this step (bond XP hook).
 */
export function stepFear(fear: FearState, dt: number, calmHeld: boolean, bondLevel: number, calmRateMult: number, bolting: boolean, tun: HorseTunables = HORSE_TUNABLES): boolean {
  const before = fear.value;
  const prevSince = fear.sinceEvent;
  fear.sinceEvent += dt;
  // only the part of this step after the delay decays
  const decayTime = Math.max(0, fear.sinceEvent - Math.max(prevSince, tun.fear.decayDelay));
  let drop = tun.fear.decay * decayTime;
  let calming = false;
  if (calmHeld && (!bolting || bondLevel >= 2)) {
    drop += (bondLevel >= 2 ? tun.fear.easyNow : tun.fear.calm) * calmRateMult * dt;
    calming = true;
  }
  fear.value = Math.max(0, fear.value - drop);
  if (calming) fear.calmedByRider = true;
  fear.kickCooldown = Math.max(0, fear.kickCooldown - dt);
  let calmedXp = false;
  if (before >= tun.fear.calmXpTo && fear.value < tun.fear.calmXpTo) {
    if (fear.peak >= tun.fear.calmXpFrom && fear.calmedByRider) calmedXp = true;
    fear.peak = fear.value;
    fear.calmedByRider = false;
  }
  return calmedXp;
}
