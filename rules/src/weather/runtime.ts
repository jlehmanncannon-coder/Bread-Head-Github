/**
 * The weather runtime: a small serialisable record of what has already been announced, stepped once per frame
 * (or less) to turn the pure weather functions into EventBus events. Time skips are fine: nothing accumulates,
 * the state is recomputed from the clock, and only the last two blocks' lightning is replayed.
 */
import { Rng, seedFrom, type EventBus, type GameTime } from '../core';
import { dayOf, seasonIndexOfDay, timeBand } from './clock';
import './events';
import {
  blockOf,
  effectiveStateAt,
  lightningInBlock,
  sampleWeather,
  type Weather,
  type WeatherOverlay,
  type WeatherSample,
} from './model';
import type { WeatherListener } from './ports';
import type { Season, WeatherStateId } from './types';

export interface WeatherRuntime {
  t: GameTime | null;
  states: Record<string, WeatherStateId>;
  season: Season | null;
  band: string | null;
  gustHigh: boolean;
  /** Last lightning strike announced: block and index. */
  strikeBlock: number;
  strikeIndex: number;
  activeEvents: string[];
}

export function createWeatherRuntime(): WeatherRuntime {
  return { t: null, states: {}, season: null, band: null, gustHigh: false, strikeBlock: -1, strikeIndex: -1, activeEvents: [] };
}

const GUST_EVENT_FACTOR = 1.25;
const GUST_EVENT_MIN_MPS = 3;

/**
 * Advance the runtime to game time `t` and emit events. Returns the listener's sample (the client reads it each
 * frame, or calls `renderUniforms` for the shaders).
 */
export function stepWeather(
  w: Weather,
  rt: WeatherRuntime,
  t: GameTime,
  listener: WeatherListener,
  bus?: EventBus,
  overlays: readonly WeatherOverlay[] = [],
): WeatherSample {
  const sample = sampleWeather(w, listener.region, t, { overlays, elevM: listener.elevM, urban: listener.urban });
  const day = dayOf(t);
  const season = w.opts.seasonPin ?? w.data.seasons.order[seasonIndexOfDay(w.data, day)]!;
  if (rt.season !== null && rt.season !== season) bus?.emit('weather.season_changed', { season, day, t });
  rt.season = season;

  for (const region of w.regions.keys()) {
    const eff = effectiveStateAt(w, region, t, overlays);
    const prev = rt.states[region];
    if (prev !== undefined && prev !== eff.state) bus?.emit('weather.changed', { region, from: prev, to: eff.state, t, season, overlay: eff.overlay });
    rt.states[region] = eff.state;
  }

  const band = timeBand(w.data, t, w.opts.seasonPin);
  if (rt.band !== null && rt.band !== band) bus?.emit('weather.time_band', { band, region: listener.region, t });
  rt.band = band;

  const high = sample.gust > GUST_EVENT_FACTOR && sample.windSpeedMps >= GUST_EVENT_MIN_MPS;
  if (high && !rt.gustHigh) bus?.emit('weather.wind_gust', { region: listener.region, factor: sample.gust, speedMps: sample.windSpeedMps * sample.gust, fromDeg: sample.windFromDeg, t });
  rt.gustHigh = high;

  // Lightning and thunder in the listener's region (last two blocks at most after a skip).
  const prevT = rt.t ?? t;
  const b1 = blockOf(w, t);
  const b0 = Math.max(blockOf(w, prevT), b1 - 1);
  const fireDef = w.data.events.find((e) => e.id === 'grass_fire');
  for (let b = b0; b <= b1; b++) {
    for (const s of lightningInBlock(w, listener.region, b)) {
      if (b < rt.strikeBlock || (b === rt.strikeBlock && s.index <= rt.strikeIndex)) continue;
      if (s.t > t || s.t < prevT - 1e-9) continue;
      rt.strikeBlock = b;
      rt.strikeIndex = s.index;
      const pos = { x: listener.x + s.dx, z: listener.z + s.dz };
      bus?.emit('weather.lightning', { region: listener.region, pos, distanceM: s.distanceM, t: s.t });
      bus?.emit('weather.thunder', { region: listener.region, pos, distanceM: s.distanceM, delayRealS: s.thunderDelayRealS, intensity: Math.max(0.1, 1 - s.distanceM / 6000), t: s.t });
      // grass_fire (l.6): 3% per strike within 1 km on dry grass (wetness < 0.2), in its regions.
      if (fireDef && fireDef.regions.includes(listener.region) && s.distanceM <= 1000 && sample.wetness < 0.2) {
        const dry = listener.dryGrassAt ? listener.dryGrassAt(pos.x, pos.z) : true;
        const roll = new Rng(seedFrom('grass_fire', w.seed, listener.region, b, s.index)).next();
        if (dry && roll < (fireDef.chance_per_strike ?? 0)) bus?.emit('weather.grass_fire', { id: 'grass_fire', region: listener.region, t: s.t, pos, data: { spread_mps: 0.5 } });
      }
    }
  }

  const ids = sample.events.map((e) => e.id);
  for (const id of ids) if (!rt.activeEvents.includes(id)) bus?.emit('weather.event_started', { id, region: listener.region, t, data: sample.events.find((e) => e.id === id)?.data });
  for (const id of rt.activeEvents) if (!ids.includes(id)) bus?.emit('weather.event_ended', { id, region: listener.region, t });
  rt.activeEvents = ids;
  rt.t = t;
  return sample;
}
