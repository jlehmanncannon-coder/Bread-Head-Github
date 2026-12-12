/**
 * Weather visuals: a target state per weather id (ids match data/nature/weather.json `states[].id`)
 * and a smooth blend between them. A weather system drives it with `setWeather(id, transition_s)`.
 * Pure: no three.js.
 */
import { hexToLinear, type RGB } from './recipe';

export interface WeatherLook {
  /** Cloud cover 0..1. */
  cover: number;
  /** Multipliers on the recipe's sun intensity, ambient intensity and haze density. */
  sunMul: number; ambMul: number; hazeMul: number;
  /** Visibility in metres (95% haze at this distance), or 0 to use the recipe. */
  visM: number;
  /** Colour the haze leans toward (sRGB hex), and how far (0..1). */
  fog: number; fogAmt: number;
  /** Extra valley/height fog multiplier. */
  heightFog: number;
  /** Sky flattening toward grey, cloud darkening. */
  overcast: number; dark: number;
  rain: number; snow: number; dust: number;
  /** Lightning flashes per minute. */
  lightning: number;
  /** Heat shimmer strength. */
  heat: number;
  /** Wind speed m/s. */
  wind: number;
}

const W = (o: Partial<WeatherLook>): WeatherLook => ({
  cover: 0.2, sunMul: 1, ambMul: 1, hazeMul: 1, visM: 0, fog: 0xc9dbe8, fogAmt: 0, heightFog: 1, overcast: 0, dark: 0,
  rain: 0, snow: 0, dust: 0, lightning: 0, heat: 0, wind: 3, ...o,
});

export const WEATHER_LOOKS: Record<string, WeatherLook> = {
  clear: W({ cover: 0.12 }),
  cloudy: W({ cover: 0.48, sunMul: 0.92, ambMul: 1.04, hazeMul: 1.1, dark: 0.04, wind: 4 }),
  overcast: W({ cover: 0.95, sunMul: 0.38, ambMul: 1.18, hazeMul: 1.5, visM: 4000, fog: 0xaeb5bc, fogAmt: 0.55, overcast: 0.8, dark: 0.3, wind: 5 }),
  fog: W({ cover: 0.6, sunMul: 0.5, ambMul: 1.15, hazeMul: 1.4, visM: 700, fog: 0xc9cdcf, fogAmt: 0.6, heightFog: 5, overcast: 0.55, dark: 0.1, wind: 1 }),
  rain: W({ cover: 0.92, sunMul: 0.32, ambMul: 1.0, hazeMul: 2, visM: 1600, fog: 0x9aa3ab, fogAmt: 0.65, overcast: 0.85, dark: 0.4, rain: 0.7, wind: 6 }),
  storm: W({ cover: 1, sunMul: 0.16, ambMul: 0.78, hazeMul: 2.6, visM: 900, fog: 0x5a626c, fogAmt: 0.75, overcast: 0.95, dark: 0.62, rain: 1, lightning: 6, wind: 8 }),
  snow: W({ cover: 0.95, sunMul: 0.45, ambMul: 1.22, hazeMul: 2, visM: 900, fog: 0xdfe3e6, fogAmt: 0.7, overcast: 0.85, dark: 0.12, snow: 0.7, wind: 3 }),
  blizzard: W({ cover: 1, sunMul: 0.22, ambMul: 1.3, hazeMul: 4, visM: 120, fog: 0xeceef0, fogAmt: 0.9, overcast: 1, dark: 0.15, snow: 1, wind: 8 }),
  dust_storm: W({ cover: 0.9, sunMul: 0.32, ambMul: 1.0, hazeMul: 4, visM: 160, fog: 0xc8935a, fogAmt: 0.9, overcast: 0.8, dark: 0.25, dust: 1, wind: 8 }),
  supercell: W({ cover: 1, sunMul: 0.2, ambMul: 0.7, hazeMul: 2.2, visM: 1400, fog: 0x6b7d6a, fogAmt: 0.75, overcast: 0.95, dark: 0.68, rain: 0.6, lightning: 4, wind: 8 }),
  scorching: W({ cover: 0.05, sunMul: 1.1, ambMul: 0.96, hazeMul: 1.25, fog: 0xf2e6c8, fogAmt: 0.35, heat: 1, wind: 3 }),
  muggy: W({ cover: 0.42, sunMul: 0.85, ambMul: 1.05, hazeMul: 1.8, visM: 5000, fog: 0xc9c9b0, fogAmt: 0.4, overcast: 0.25, dark: 0.05, wind: 1 }),
};
export const WEATHER_IDS = Object.keys(WEATHER_LOOKS);

/** Blended weather, with linear fog colour. */
export interface WeatherState extends Omit<WeatherLook, 'fog'> { fog: RGB; id: string }

function toState(id: string, l: WeatherLook): WeatherState {
  return { ...l, fog: hexToLinear(l.fog), id };
}

const KEYS: (keyof WeatherLook)[] = ['cover', 'sunMul', 'ambMul', 'hazeMul', 'visM', 'fogAmt', 'heightFog', 'overcast', 'dark', 'rain', 'snow', 'dust', 'lightning', 'heat', 'wind'];

export class WeatherBlender {
  private from: WeatherState;
  private to: WeatherState;
  private t = 1;
  private dur = 0;
  readonly current: WeatherState;

  constructor(id = 'clear') {
    const s = toState(id, WEATHER_LOOKS[id] ?? WEATHER_LOOKS.clear);
    this.from = s; this.to = s;
    this.current = { ...s, fog: [...s.fog] as RGB };
  }

  get id(): string { return this.to.id; }

  /** Change weather. Unknown ids are ignored (returns false). `transition_s` 0 snaps. */
  set(id: string, transition_s = 20): boolean {
    const look = WEATHER_LOOKS[id];
    if (!look) return false;
    this.from = { ...this.current, fog: [...this.current.fog] as RGB };
    this.to = toState(id, look);
    this.dur = Math.max(0, transition_s);
    this.t = this.dur > 0 ? 0 : 1;
    this.apply();
    return true;
  }

  update(dt: number): WeatherState {
    if (this.t < 1) { this.t = Math.min(1, this.t + dt / this.dur); this.apply(); }
    return this.current;
  }

  private apply(): void {
    const k = this.t * this.t * (3 - 2 * this.t);
    const c = this.current as unknown as Record<string, number>, a = this.from as unknown as Record<string, number>, b = this.to as unknown as Record<string, number>;
    for (const key of KEYS) {
      if (key === 'visM') {
        // blend visibility through its inverse so "no limit" (0) behaves as very far
        const ia = a.visM > 0 ? 1 / a.visM : 0, ib = b.visM > 0 ? 1 / b.visM : 0;
        const iv = ia + (ib - ia) * k;
        c.visM = iv > 0 ? 1 / iv : 0;
      } else c[key] = a[key] + (b[key] - a[key]) * k;
    }
    for (let i = 0; i < 3; i++) this.current.fog[i] = this.from.fog[i] + (this.to.fog[i] - this.from.fog[i]) * k;
    this.current.id = this.to.id;
  }
}
