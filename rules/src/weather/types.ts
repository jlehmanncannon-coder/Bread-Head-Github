/**
 * Typed views of data/nature/weather.json (design/nature.md l and o.2). Only the fields the rules read are typed;
 * the caller parses the JSON and passes it in. Nothing here is a tunable: every number comes from the data.
 */

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];

export type WeatherStateId =
  | 'clear'
  | 'cloudy'
  | 'overcast'
  | 'fog'
  | 'rain'
  | 'storm'
  | 'snow'
  | 'blizzard'
  | 'dust_storm'
  | 'supercell'
  | 'scorching'
  | 'muggy';

export interface PrecipitationDef {
  kind: string;
  particle_m: number[];
  colour: string;
  alpha: number;
  per_100m2: number;
  fall_mps: number;
  drift?: boolean | number;
  wind_slant?: boolean;
  splash?: boolean;
}

export interface WeatherRenderDef {
  sky_zenith: string;
  sky_horizon: string;
  sun_intensity: number;
  ambient_intensity: number;
  fog_colour: string;
  fog_far_m: number;
  cloud_cover: number;
  cloud_colour: string;
  precipitation: PrecipitationDef | null;
  extra: string[];
}

export interface WeatherStateDef {
  id: WeatherStateId;
  description: string;
  visibility_m: number;
  sound_mult: number;
  wind_mps: [number, number];
  temp_offset_c: number;
  wetness_per_game_h: number;
  snow_m_per_game_h: number;
  track_life_mult: number;
  fire_spread_mult: number;
  animal_activity_mult: number;
  render: WeatherRenderDef;
  npc: { seek_shelter_prob: number; outdoor_work_mult: number; notes: string };
  flags: string[];
}

export interface SeasonChainDef {
  states: WeatherStateId[];
  stationary_pct: Partial<Record<WeatherStateId, number>>;
  transition: number[][];
}

export interface WeatherRegionDef {
  id: string;
  name: string;
  annual_target_pct: Partial<Record<WeatherStateId, number>>;
  seasons: Record<Season, SeasonChainDef>;
  climate: {
    summer_mean_c: number;
    winter_mean_c: number;
    reference_elev_m: number;
    diurnal_amplitude_c: number;
    prevailing_wind_deg: number;
    fog_note?: string;
  };
  start_state: WeatherStateId;
}

export interface SkyKeyframe {
  sun_elev_deg: number;
  zenith: string;
  horizon: string;
  sun: string;
  ambient: number;
}

export interface WeatherEventDef {
  id: string;
  regions: string[];
  when: string;
  where?: string;
  effect: string;
  rate_per_game_h_per_km2?: number;
  chance_per_block?: number;
  chance_per_strike?: number;
  chance_per_night?: number;
  chance_per_game_day?: number;
  chance_per_day?: number | Record<string, number>;
  warning?: string;
  note?: string;
}

export interface WeatherData {
  clock: {
    game_minutes_per_real_second: number;
    game_day_real_min: number;
    weather_block_game_min: number;
    blend_game_min: number;
    laziness: number;
  };
  seasons: {
    order: Season[];
    game_days_per_season: number;
    year_game_days: number;
    visual: Record<Season, Record<string, unknown>>;
  };
  day: {
    sunrise_game_h: Record<Season, number>;
    sunset_game_h: Record<Season, number>;
    twilight_game_min: number;
    sun_max_elevation_deg: Record<Season, number>;
    sky_keyframes: SkyKeyframe[];
    region_light_tint: Record<string, string>;
    tide: { regions: string[]; period_game_h: number; low_at_game_h: number[]; amplitude_m: number };
  };
  moon: { cycle_game_days: number; phases: string[] };
  temperature: { bands: { id: string; max_c: number }[] };
  wind: { cap_mps: number };
  ground: {
    wetness: { range: [number, number]; dry_rate_per_game_h: Record<string, number> };
    snow_melt_m_per_game_h_per_c: number;
    lake_ice: { lakes: string[] };
  };
  tracks: { life_game_h: Record<string, number> };
  events: WeatherEventDef[];
  states: WeatherStateDef[];
  regions: WeatherRegionDef[];
}
