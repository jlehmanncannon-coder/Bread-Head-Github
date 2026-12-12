/**
 * OFF THE RAILS synthesised audio library. Public API.
 *
 *   import { createAudio } from 'off-the-rails-audio';
 *   const audio = createAudio(new AudioContext());
 *   audio.play('weapon_fire', { weapon_id: 'bellweather_arbiter' }, { position });
 */
export { AudioEngine, Voice, DEFAULT_BUS_GAINS, defaultsOf, type EngineOptions, type PlayOptions } from './engine/mixer';
export { Rng, hashString } from './engine/rng';
export { Synth, oneShot } from './engine/synth';
export { runLoop } from './engine/loop';
export { ENVIRONMENTS, buildImpulse } from './engine/reverb';
export * from './engine/spatial';
export * from './engine/types';
export type { EventDef, ParamSpec, Family } from './engine/eventTypes';
export { renderEvent, renderScene, probeLength, type RenderOptions, type RenderResult } from './engine/offline';
export { EVENTS, EVENT_LIST, eventTable } from './events';
export { WEAPONS, WEAPON_IDS, weaponProfile, shotRecipe, fireKind, shotInterval } from './sounds/weaponProfile';
export { weaponsByCategory } from './sounds/weaponLists';
export { SCENES, cycleEventFor } from './scenes';
export { renderJobs, runJob, runJobB64, type RenderJob } from './renderJobs';

import { AudioEngine, type EngineOptions } from './engine/mixer';
import { EVENTS } from './events';

/** Create an engine with the full event table. */
export function createAudio(ctx: BaseAudioContext, opts: EngineOptions = {}): AudioEngine {
  return new AudioEngine(ctx, EVENTS, opts);
}
