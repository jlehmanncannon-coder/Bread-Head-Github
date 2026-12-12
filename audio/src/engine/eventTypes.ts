import type { BusId, ParamValue, SoundFn, SoundParams } from './types';

export type Family =
  | 'firearms'
  | 'weapon_foley'
  | 'impacts'
  | 'movement'
  | 'foley'
  | 'horses'
  | 'vehicles'
  | 'creatures'
  | 'ambience'
  | 'interface'
  | 'music';

export interface ParamSpec {
  name: string;
  type: 'number' | 'enum' | 'boolean';
  default: ParamValue;
  min?: number;
  max?: number;
  step?: number;
  options?: readonly string[];
  unit?: string;
  description: string;
}

export interface EventDef {
  /** Stable snake_case id. Never rename once shipped. */
  id: string;
  family: Family;
  bus: BusId;
  /** 0..100. Higher survives voice stealing. */
  priority: number;
  /** Which game event should trigger it (plain words for game programmers). */
  trigger: string;
  description: string;
  params: ParamSpec[];
  play: SoundFn;
  /** Runs until stopped (call handle.stop / voice.stop). Offline renders pass `duration`. */
  loop?: boolean;
  /** Positioned in the world (default true unless bus is interface or music). */
  spatial?: boolean;
  /** The sound renders its own distance layers; the engine adds speed-of-sound delay instead of air lowpass. */
  distanceAware?: boolean;
  refDistance?: number;
  maxDistance?: number;
  /** Reverb send 0..1 (scaled by environment). */
  reverbSend?: number;
  /** Max simultaneous instances of this id; the oldest is stolen. */
  maxInstances?: number;
  /** Ignores Gilded Hour slow motion (interface cues, the Tick). */
  unscaled?: boolean;
  /** Length used for offline renders of loops (s). */
  renderSeconds?: number;
  /** Named parameter sets rendered as separate WAVs and offered in the demo. */
  variants?: Array<{ name: string; params: SoundParams }>;
}

export const num = (name: string, min: number, max: number, def: number, description: string, unit?: string, step?: number): ParamSpec => ({
  name,
  type: 'number',
  min,
  max,
  default: def,
  description,
  unit,
  step,
});
export const en = (name: string, options: readonly string[], def: string, description: string): ParamSpec => ({
  name,
  type: 'enum',
  options,
  default: def,
  description,
});
export const bool = (name: string, def: boolean, description: string): ParamSpec => ({ name, type: 'boolean', default: def, description });
