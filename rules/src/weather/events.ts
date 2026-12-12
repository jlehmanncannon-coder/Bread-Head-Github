/**
 * Weather events on the core EventBus (named in the INTERFACES.md style). Listeners: the client (sky, particles,
 * audio), horses (thunder, dust devils, surfaces), AI and systems (NPC routines), wildlife (thunder, storms).
 */
import type { Season, WeatherStateId } from './types';

export interface WeatherChangedEvent {
  region: string;
  from: WeatherStateId;
  to: WeatherStateId;
  t: number;
  season: Season;
  overlay: string | null;
}

export interface WindGustEvent {
  region: string;
  factor: number;
  speedMps: number;
  fromDeg: number;
  t: number;
}

export interface LightningEvent {
  region: string;
  pos: { x: number; z: number };
  distanceM: number;
  t: number;
}

export interface ThunderEvent {
  region: string;
  pos: { x: number; z: number };
  distanceM: number;
  /** Seconds after the flash (real time): distance / 343. */
  delayRealS: number;
  /** 0..1 loudness for audio (near strikes add the crack). */
  intensity: number;
  t: number;
}

export interface WeatherSpecialEvent {
  id: string;
  region: string;
  t: number;
  data?: Record<string, number | string | boolean>;
}

declare module '../core/events' {
  interface RuleEvents {
    'weather.changed': WeatherChangedEvent;
    'weather.wind_gust': WindGustEvent;
    'weather.lightning': LightningEvent;
    'weather.thunder': ThunderEvent;
    'weather.event_started': WeatherSpecialEvent;
    'weather.event_ended': WeatherSpecialEvent;
    'weather.grass_fire': WeatherSpecialEvent & { pos: { x: number; z: number } };
    'weather.season_changed': { season: Season; day: number; t: number };
    'weather.time_band': { band: string; region: string; t: number };
  }
}
