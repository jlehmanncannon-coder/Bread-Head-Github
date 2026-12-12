import type { Rng } from './rng';

export type BusId = 'weapons' | 'foley' | 'creatures' | 'ambience' | 'voice' | 'music' | 'interface';
export const BUS_IDS: readonly BusId[] = ['weapons', 'foley', 'creatures', 'ambience', 'voice', 'music', 'interface'];
/** Buses that belong to the world: slowed and darkened by the Gilded Hour. */
export const WORLD_BUSES: readonly BusId[] = ['weapons', 'foley', 'creatures', 'ambience', 'voice'];

export type EnvironmentId = 'open_plain' | 'canyon' | 'forest' | 'street' | 'interior' | 'cave';
export const ENVIRONMENT_IDS: readonly EnvironmentId[] = ['open_plain', 'canyon', 'forest', 'street', 'interior', 'cave'];

export type ParamValue = number | string | boolean;

/** Parameters handed to a sound function. Common keys are filled in by the engine. */
export interface SoundParams {
  [key: string]: ParamValue | undefined;
  /** Context time to start at (seconds). Defaults to ctx.currentTime. */
  when?: number;
  /** Playback rate for slow motion: 1 normal, sqrt(world time scale) in the Gilded Hour. */
  rate?: number;
  /** Distance from the listener in metres (for distance-aware sounds such as gunshots). */
  distance?: number;
  /** Acoustic environment at the source. */
  environment?: EnvironmentId;
  /** Linear gain multiplier. */
  gain?: number;
  /** For loops rendered offline: total length in seconds (omit in real time to loop until stop). */
  duration?: number;
}

export interface SoundHandle {
  /** Context time when the sound will have finished (Infinity for open loops). */
  endTime: number;
  /** Fade out and stop (default: now). */
  stop(when?: number): void;
  /** Live parameter change (loops: speed, gait, wind strength...). */
  update?(params: SoundParams): void;
  /** Schedule ahead up to this context time (loops). The engine calls it every frame. */
  tick?(until: number): void;
  /** Change playback rate for slow motion on a live sound. */
  setRate?(rate: number): void;
}

/** A sound is a function. Same code path for AudioContext and OfflineAudioContext. */
export type SoundFn = (ctx: BaseAudioContext, destination: AudioNode, params: SoundParams, rng: Rng) => SoundHandle;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}
