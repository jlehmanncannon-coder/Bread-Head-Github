/**
 * Clock and sky (design/nature.md l.1, l.4, m; module `nature/clock.ts` in o.3).
 * Game time in game seconds since day 0 at 00:00 (core/time.ts). Day 0 is spring, Monday 1893-04-03.
 */
import { clamp, hashString, type GameTime } from '../core';
import { SEASONS, type Season, type WeatherData } from './types';

export const GAME_SECONDS_PER_HOUR = 3600;
export const GAME_SECONDS_PER_DAY = 86400;

export type TimeBand = 'dawn' | 'day' | 'dusk' | 'night';
export const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
export type Weekday = (typeof WEEKDAYS)[number];

export interface Calendar {
  day: number;
  hour: number;
  season: Season;
  seasonIndex: number;
  dayOfSeason: number;
  year: number;
  dayOfYear: number;
  weekday: Weekday;
  /** Spawn epoch: the game day rolling over at 04:00 (the systems daily tick). */
  epoch: number;
}

export function dayOf(t: GameTime): number {
  return Math.floor(t / GAME_SECONDS_PER_DAY);
}

export function hourOf(t: GameTime): number {
  return (((t % GAME_SECONDS_PER_DAY) + GAME_SECONDS_PER_DAY) % GAME_SECONDS_PER_DAY) / GAME_SECONDS_PER_HOUR;
}

export function seasonIndexOfDay(data: WeatherData, day: number): number {
  return ((Math.floor(day / data.seasons.game_days_per_season) % 4) + 4) % 4;
}

export function seasonOf(data: WeatherData, t: GameTime, pin?: Season | null): Season {
  if (pin) return pin;
  return data.seasons.order[seasonIndexOfDay(data, dayOf(t))] ?? SEASONS[seasonIndexOfDay(data, dayOf(t))]!;
}

/** Spawn epoch (d.4): the day number, rolling over at 04:00. */
export function epochOf(t: GameTime): number {
  return Math.floor((t - 4 * GAME_SECONDS_PER_HOUR) / GAME_SECONDS_PER_DAY);
}

export function calendar(data: WeatherData, t: GameTime, pin?: Season | null): Calendar {
  const day = dayOf(t);
  const si = seasonIndexOfDay(data, day);
  const year = Math.floor(day / data.seasons.year_game_days);
  return {
    day,
    hour: hourOf(t),
    season: pin ?? data.seasons.order[si]!,
    seasonIndex: pin ? data.seasons.order.indexOf(pin) : si,
    dayOfSeason: ((day % data.seasons.game_days_per_season) + data.seasons.game_days_per_season) % data.seasons.game_days_per_season,
    year,
    dayOfYear: day - year * data.seasons.year_game_days,
    // 1893-04-03 was a Monday.
    weekday: WEEKDAYS[(((day + 1) % 7) + 7) % 7]!,
    epoch: epochOf(t),
  };
}

export function sunriseH(data: WeatherData, season: Season): number {
  return data.day.sunrise_game_h[season];
}
export function sunsetH(data: WeatherData, season: Season): number {
  return data.day.sunset_game_h[season];
}

/** Sun elevation in degrees: a sine arch from sunrise to sunset peaking at the season's noon elevation; below the horizon at night. */
export function sunElevationDeg(data: WeatherData, t: GameTime, pin?: Season | null): number {
  const s = seasonOf(data, t, pin);
  const h = hourOf(t);
  const rise = sunriseH(data, s);
  const set = sunsetH(data, s);
  const peak = data.day.sun_max_elevation_deg[s];
  if (h >= rise && h <= set) return peak * Math.sin((Math.PI * (h - rise)) / (set - rise));
  // Night: a matching arch below the horizon (deepest at solar midnight), so twilight keyframes are crossed in order.
  const nightLen = 24 - (set - rise);
  const since = h > set ? h - set : h + 24 - set;
  return -(90 - peak * 0.5) * Math.sin((Math.PI * since) / nightLen);
}

/** Sun azimuth, compass degrees (0 north, 90 east, 180 south): east at sunrise, south at noon, west at sunset. */
export function sunAzimuthDeg(data: WeatherData, t: GameTime, pin?: Season | null): number {
  const s = seasonOf(data, t, pin);
  const h = hourOf(t);
  const rise = sunriseH(data, s);
  const set = sunsetH(data, s);
  if (h >= rise && h <= set) return 90 + (180 * (h - rise)) / (set - rise);
  const nightLen = 24 - (set - rise);
  const since = h > set ? h - set : h + 24 - set;
  return (270 + (180 * since) / nightLen) % 360;
}

/** Unit vector toward the sun (+X east, +Y up, +Z south). */
export function sunDirection(data: WeatherData, t: GameTime, pin?: Season | null): { x: number; y: number; z: number } {
  const el = (sunElevationDeg(data, t, pin) * Math.PI) / 180;
  const az = (sunAzimuthDeg(data, t, pin) * Math.PI) / 180;
  return { x: Math.cos(el) * Math.sin(az), y: Math.sin(el), z: -Math.cos(el) * Math.cos(az) };
}

/** Time bands (section m): dawn = sunrise -60 to +90 game min; dusk = sunset +-60; day between; night otherwise. */
export function timeBand(data: WeatherData, t: GameTime, pin?: Season | null): TimeBand {
  const s = seasonOf(data, t, pin);
  const h = hourOf(t);
  const rise = sunriseH(data, s);
  const set = sunsetH(data, s);
  if (h >= rise - 1 && h < rise + 1.5) return 'dawn';
  if (h >= set - 1 && h < set + 1) return 'dusk';
  if (h >= rise + 1.5 && h < set - 1) return 'day';
  return 'night';
}

/** Is the sun above the horizon. */
export function isDaylight(data: WeatherData, t: GameTime, pin?: Season | null): boolean {
  return sunElevationDeg(data, t, pin) > 0;
}

/** Moon phase index 0..7 (0 new, 4 full): (game_day + hash(world_seed) mod 8) mod 8. */
export function moonPhaseIndex(data: WeatherData, worldSeed: number, t: GameTime): number {
  const n = data.moon.cycle_game_days;
  const off = hashString(String(worldSeed)) % n;
  return (((dayOf(t) + off) % n) + n) % n;
}

export function moonPhaseName(data: WeatherData, worldSeed: number, t: GameTime): string {
  return data.moon.phases[moonPhaseIndex(data, worldSeed, t)]!;
}

/** Illumination 0..1 = (1 - cos(2 pi phase / 8)) / 2. */
export function moonIllumination(data: WeatherData, worldSeed: number, t: GameTime): number {
  const i = moonPhaseIndex(data, worldSeed, t);
  return (1 - Math.cos((2 * Math.PI * i) / data.moon.cycle_game_days)) / 2;
}

/** Moonrise hour: sunset + (4 - phase) x 3 h, mod 24 (full rises at sunset). The moon is up for 12 h after it rises. */
export function moonUp(data: WeatherData, worldSeed: number, t: GameTime, pin?: Season | null): boolean {
  const s = seasonOf(data, t, pin);
  const rise = (((sunsetH(data, s) + (4 - moonPhaseIndex(data, worldSeed, t)) * 3) % 24) + 24) % 24;
  const since = (((hourOf(t) - rise) % 24) + 24) % 24;
  return since < 12;
}

/**
 * Light factor for animal sight (c.2): day 1.0, dawn and dusk 0.6, night 0.25 (new moon) to 0.5 (full moon).
 * Owls (`nightSighted`) see at 1.0.
 */
export function lightFactor(data: WeatherData, worldSeed: number, t: GameTime, light: { day: number; dusk: number; night_new_moon: number; night_full_moon: number }, pin?: Season | null): number {
  const band = timeBand(data, t, pin);
  if (band === 'day') return light.day;
  if (band === 'dawn' || band === 'dusk') {
    // Twilight: day light while the sun is well up, dusk light around the horizon.
    return isDaylight(data, t, pin) && sunElevationDeg(data, t, pin) > 6 ? light.day : light.dusk;
  }
  const illum = moonUp(data, worldSeed, t, pin) ? moonIllumination(data, worldSeed, t) : 0;
  return light.night_new_moon + (light.night_full_moon - light.night_new_moon) * illum;
}

/** Tide level in metres relative to mean (l.6 Pearl King: low tide 2 game h either side of 06:00 and 18:00). */
export function tideLevelM(data: WeatherData, region: string, t: GameTime): number | null {
  const tide = data.day.tide;
  if (!tide.regions.includes(region)) return null;
  const h = hourOf(t);
  const low = tide.low_at_game_h[0] ?? 6;
  return -tide.amplitude_m * Math.cos((2 * Math.PI * (h - low)) / tide.period_game_h);
}

/** Within `windowH` game hours of a low tide. */
export function isLowTide(data: WeatherData, region: string, t: GameTime, windowH = 2): boolean {
  const tide = data.day.tide;
  if (!tide.regions.includes(region)) return false;
  const h = hourOf(t);
  return tide.low_at_game_h.some((l) => Math.abs(((((h - l + 12) % 24) + 24) % 24) - 12) <= windowH);
}

/** Sky gradient colours for a sun elevation, interpolated between the data keyframes. */
export function skyAt(data: WeatherData, sunElevDeg: number): { zenith: string; horizon: string; sun: string; ambient: number } {
  const ks = data.day.sky_keyframes;
  if (sunElevDeg <= ks[0]!.sun_elev_deg) return { zenith: ks[0]!.zenith, horizon: ks[0]!.horizon, sun: ks[0]!.sun, ambient: ks[0]!.ambient };
  for (let i = 1; i < ks.length; i++) {
    const a = ks[i - 1]!;
    const b = ks[i]!;
    if (sunElevDeg <= b.sun_elev_deg) {
      const f = clamp((sunElevDeg - a.sun_elev_deg) / (b.sun_elev_deg - a.sun_elev_deg), 0, 1);
      return { zenith: mixHex(a.zenith, b.zenith, f), horizon: mixHex(a.horizon, b.horizon, f), sun: mixHex(a.sun, b.sun, f), ambient: a.ambient + (b.ambient - a.ambient) * f };
    }
  }
  const z = ks[ks.length - 1]!;
  return { zenith: z.zenith, horizon: z.horizon, sun: z.sun, ambient: z.ambient };
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function mixHex(a: string, b: string, f: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(ar + (br - ar) * f, ag + (bg - ag) * f, ab + (bb - ab) * f);
}
