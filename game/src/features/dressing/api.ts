/**
 * Dressing's public handle (game.api.dressing). Other features may read it; nothing here is required.
 */
import type { SmokeSource, Perch } from './plan/types';

export interface DressingApi {
  /** Pieces planned for the whole world, by kind. */
  counts(): Record<string, number>;
  /** Problems found in the world data while planning (bridges under water, buried trestles...). */
  problems: string[];
  /** Places that smoke (chimneys, camps, mine stacks, charcoal piles): for anyone who wants to add more. */
  smoke: SmokeSource[];
  /** Fence posts, telegraph poles and signposts birds may sit on. */
  perches: Perch[];
  /**
   * Height of the rail top under (x, z) if a dressed track runs within 1 m of it, else null. Trains
   * can use it to sit on the laid track (bridges and lifted approaches included).
   */
  railTopAt(x: number, z: number): number | null;
  /** Turn the placeholder far-off train plumes off (call this when real trains run). */
  setPlaceholderTrains(on: boolean): void;
  /** Show or hide all dressing (debug). */
  setVisible(on: boolean): void;
  stats(): Record<string, unknown>;
}

declare module '../../game/features' {
  interface FeatureApis { dressing?: DressingApi }
}
