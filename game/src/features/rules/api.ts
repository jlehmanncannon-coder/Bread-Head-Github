/**
 * The bridge between the client and the pure rules package (../../../../rules).
 * One shared rules event bus, one seeded random source, one game clock, one place to apply Effects.
 * Owner: coordinator. Other features may read this file and use the API; do not edit it.
 */
import type { Effect, EffectSink, EventBus as RulesBus, GameTime, Rng } from '@rules/core';

export interface RulesApi {
  /** The rules package's event bus. Rule modules emit here; client features subscribe here. */
  readonly bus: RulesBus;
  /** Root random source for this play session. Fork it by label: rng.fork('ballistics'). */
  readonly rng: Rng;
  /** Game time in game seconds (48 real minutes per game day), advanced in the fixed step. */
  readonly time: GameTime;
  /** Game days elapsed and the hour of day, derived from `time`. */
  readonly day: number;
  readonly hour: number;
  /** Register a module that handles some Effect kinds (wallet, Cover, Decency, Nerve...). */
  addSink(sink: EffectSink): void;
  /** Apply a change to the player's standing. Every registered sink sees it. */
  apply(effect: Effect): void;
  /** Effects applied so far this session, newest last (for the HUD feed and for tests). */
  readonly log: readonly Effect[];
}

declare module '../../game/features' {
  interface FeatureApis { rules?: RulesApi }
}
