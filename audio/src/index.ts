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
export { sceneChecks, detectOnsets, checkGait, checkTickGrid, STRIDE_CHECKS } from './checks';
export * from './sounds/gait';
export * from './sounds/tick';
export { chuffRate, clatterPattern, WHISTLE_CODES } from './sounds/vehicles';
export { ambiencePalette, REGION_IDS, TIMES, WEATHERS, SEASONS, NAMED_PALETTES } from './sounds/ambiencePalette';
export { RECIPE_IDS } from './sounds/ambience';
export { MusicPlayer, getPiece } from './music/player';
export { PIECES, PIECE_IDS } from './music/pieces';
export { parsePiece, parseSequence, noteToMidi, swingBeat, layerWeight, trackWeight, intensityValue, LAYERS } from './music/sequencer';
export { INSTRUMENTS, DRUMS, playNote } from './music/instruments';

import { AudioEngine, type EngineOptions } from './engine/mixer';
import { EVENTS } from './events';

/** Create an engine with the full event table. */
export function createAudio(ctx: BaseAudioContext, opts: EngineOptions = {}): AudioEngine {
  return new AudioEngine(ctx, EVENTS, opts);
}
