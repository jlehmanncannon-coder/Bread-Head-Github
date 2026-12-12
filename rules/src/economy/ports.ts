import type { EventBus, GameTime } from '../core';

export type Difficulty = 'greenhorn' | 'hand' | 'old_hand' | 'purist';

/**
 * What the economy needs from outside. Integration wires these to the clock, Decency, Cover, progression,
 * missions and the world. Everything except `now`, `chapter`, `decency` and `worldSeed` is optional.
 */
export interface EconomyPorts {
  /** The game clock (core GameTime, game seconds). */
  now(): GameTime;
  /** Current story chapter, 1..7 (8 = epilogue). */
  chapter(): number;
  /** Decency value, -100..+100 (decency module). */
  decency(): number;
  /** Decency band 1..7 (decency module); derived from `decency()` with the 5.2 table when absent. */
  decencyBand?(): number;
  /** Cover's Polish, 0..100: fancy shops give 5% off at Polish >= 40 (11.2). */
  polish?(): number;
  /** Regional Standing (progression) in a region. */
  standing?(region: string): number;
  /** Town Talk price multiplier for a settlement (Cover / Town Talk). */
  townTalk?(settlement: string): number;
  /** Story flags (missions): gates stock such as `harrowgate_hall_visited`. */
  storyFlag?(flag: string): boolean;
  /** Gang members who can see the player right now (Cover reads purchases in view). */
  gangWatching?(): string[];
  /** Difficulty preset: economy income multiplier (21.2). */
  difficulty?(): Difficulty;
  bus?: EventBus;
  /** World seed for deterministic stock, posters and hauls. */
  worldSeed: number;
}

/** 21.2 Economy slider: income multiplier by preset. */
export const ECONOMY_INCOME_MULT: Record<Difficulty, number> = { greenhorn: 1.25, hand: 1.0, old_hand: 0.85, purist: 0.85 };

/** 5.2 Decency bands. */
export function decencyBandOf(decency: number): number {
  const d = Math.round(decency);
  if (d <= -71) return 1;
  if (d <= -36) return 2;
  if (d <= -11) return 3;
  if (d <= 10) return 4;
  if (d <= 35) return 5;
  if (d <= 70) return 6;
  return 7;
}
