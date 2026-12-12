/** Public API of the weapons area. See README.md. */
export * from './types';
export * from './tuning';
export * from './ports';
export * from './output';
export * from './state';
export * from './aim';
export * from './assist';
export type { WeaponInput, WeaponContext, HandlingSettings, GildedWeaponMods } from './kit';
export { settingsOf, drawS, holsterS } from './kit';
export { stepWeapon, familyFor } from './engine';
export { semiJamChance } from './families/semiauto';
export { lassoHighlight } from './families/lasso';
export type { LassoCandidate } from './families/lasso';
export { crankAim, drumThreshold } from './families/crank';
export * from './events';
export * from './loadout';
export * from './arms';
export * from './harness';
