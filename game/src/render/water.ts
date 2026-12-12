/**
 * Water (game.water): rivers, lakes, the sea, falls, splashes. The implementation lives in ./water/
 * (facade.ts is the entry; legacy.ts is the original flat look, used with ?water=0).
 */
export { Water, type WaterHost } from './water/facade';
export type { FlowSample, WaterKind, WaterCharacter } from '../sim/waterFlow';
