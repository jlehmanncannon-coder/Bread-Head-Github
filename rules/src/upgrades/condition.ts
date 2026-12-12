/**
 * Condition and cleaning (design/gunplay.md H.5). Per-shot wear lives in the weapons area (discharge);
 * this module has the environment, cleaning and the readable effects.
 */
import type { WeaponState } from '../weapons/state';

export const RAIN_WEAR_PER_MIN = 0.4;
export const SUBMERSION_WEAR = 10;
export const SANDSTORM_WEAR_PER_MIN = 1;
export const CLEAN_ACTION_S = 3;
export const GUN_OIL_USES = 5;
export const GUN_OIL_PRICE_C = 25;
export const GUNSMITH_CLEAN_PRICE_C = 50;

export interface Exposure {
  /** Real minutes drawn in rain this step. */
  rainMin?: number;
  submerged?: boolean;
  sandstormMin?: number;
}

/** Environmental wear (drawn in rain, submersion, sandstorm). Mutates and returns the new condition. */
export function applyExposure(w: WeaponState, e: Exposure): number {
  let c = w.condition;
  c -= (e.rainMin ?? 0) * RAIN_WEAR_PER_MIN;
  c -= (e.sandstormMin ?? 0) * SANDSTORM_WEAR_PER_MIN;
  if (e.submerged) c -= SUBMERSION_WEAR;
  w.condition = Math.max(0, Math.min(100, c));
  return w.condition;
}

export interface CleanResult {
  ok: boolean;
  reason?: 'not_holstered' | 'in_combat' | 'no_oil';
  duration_s: number;
  oilUsesLeft: number;
}

/** Gun Oil: a 3 s action while holstered and out of combat restores 100. One oil use per weapon. */
export function cleanWithOil(w: WeaponState, oilUses: number, inCombat: boolean): CleanResult {
  if (w.carry !== 'holstered') return { ok: false, reason: 'not_holstered', duration_s: 0, oilUsesLeft: oilUses };
  if (inCombat) return { ok: false, reason: 'in_combat', duration_s: 0, oilUsesLeft: oilUses };
  if (oilUses <= 0) return { ok: false, reason: 'no_oil', duration_s: 0, oilUsesLeft: 0 };
  w.condition = 100;
  return { ok: true, duration_s: CLEAN_ACTION_S, oilUsesLeft: oilUses - 1 };
}

/** A gunsmith cleans everything for $0.50 (cents returned). The camp auto-cleans when oil is in stock. */
export function gunsmithClean(weapons: WeaponState[]): number {
  for (const w of weapons) w.condition = 100;
  return GUNSMITH_CLEAN_PRICE_C;
}

export interface ConditionEffects {
  adsSpreadMult: number;
  cycleMult: number;
  misfireChance: number;
  grime: number;
}

/** H.5: ≥70 none; 70→30 ADS spread ×1→1.25 and cycle ×1→1.1; <30 3% misfire (half hang-fires). */
export function conditionEffects(condition: number, actionType?: string): ConditionEffects {
  const t = Math.min(1, Math.max(0, (70 - condition) / 40));
  const semi = actionType === 'semi_auto_pistol';
  return { adsSpreadMult: 1 + 0.25 * t, cycleMult: 1 + 0.1 * t, misfireChance: condition < 30 && !semi ? 0.03 : 0, grime: t };
}
