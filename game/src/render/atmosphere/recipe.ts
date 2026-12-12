/**
 * The lighting recipe (design/art.md section 3) and region moods (section 2), as data plus pure
 * interpolation. No three.js imports: colours are sRGB hex in, linear RGB triples out.
 */

export type RGB = [number, number, number];

export function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
export function hexToLinear(hex: number): RGB {
  return [srgbToLinear(((hex >> 16) & 255) / 255), srgbToLinear(((hex >> 8) & 255) / 255), srgbToLinear((hex & 255) / 255)];
}
export function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }
export function lerpRGB(a: RGB, b: RGB, t: number, out: RGB = [0, 0, 0]): RGB {
  out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; out[2] = a[2] + (b[2] - a[2]) * t;
  return out;
}
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);

/** One row of the time-of-day table. `*Dawn` fields are the morning variant (falls back to the evening value). */
export interface LightKey {
  name: string;
  elev: number;
  sun: number; sunDawn?: number; sunI: number;
  skyAmb: number; groundAmb: number; ambI: number;
  shadow: number;
  haze: number; hazeDawn?: number;
  /** Haze density per km before the region's humidity multiplier. */
  hazeKm: number;
  /** Height fog strength 0..1 (scaled by region fog and morning). */
  heightFog: number;
  zenith: number; zenithDawn?: number;
  exposure: number;
  /** Post grade: saturation, contrast, shadow tint + amount, highlight tint + amount. */
  sat: number; contrast: number;
  gradeShadow: number; gradeShadowAmt: number;
  gradeHigh: number; gradeHighAmt: number;
}

export const LIGHT_KEYS: LightKey[] = [
  { name: 'night', elev: -0.35, sun: 0x9ab0ff, sunI: 0.62, skyAmb: 0x3a5490, groundAmb: 0x1a2234, ambI: 1.0, shadow: 0x24305a,
    haze: 0x1c2a4c, hazeKm: 0.18, heightFog: 0.25, zenith: 0x08122e, exposure: 1.35,
    sat: 0.78, contrast: 1.0, gradeShadow: 0x4a5aa8, gradeShadowAmt: 0.22, gradeHigh: 0xc8d8ff, gradeHighAmt: 0.1 },
  { name: 'blue_hour', elev: -0.12, sun: 0x8ea0e8, sunI: 0.3, skyAmb: 0x5a6cb8, groundAmb: 0x2c2c44, ambI: 1.05, shadow: 0x3a3a78,
    haze: 0x4a5c94, hazeDawn: 0x52609a, hazeKm: 0.2, heightFog: 0.4, zenith: 0x1a2662, exposure: 1.25,
    sat: 0.95, contrast: 1.02, gradeShadow: 0x4a4ab0, gradeShadowAmt: 0.18, gradeHigh: 0xffc0a0, gradeHighAmt: 0.06 },
  { name: 'dusk', elev: -0.03, sun: 0xff6a3c, sunDawn: 0xff8a8a, sunI: 0.7, skyAmb: 0x8a78b8, groundAmb: 0x6a3c3c, ambI: 1.05, shadow: 0x5a3a7a,
    haze: 0xec9878, hazeDawn: 0xdca0b4, hazeKm: 0.24, heightFog: 0.6, zenith: 0x34468e, zenithDawn: 0x3a4c94, exposure: 1.12,
    sat: 1.14, contrast: 1.05, gradeShadow: 0x503a80, gradeShadowAmt: 0.14, gradeHigh: 0xffb080, gradeHighAmt: 0.1 },
  { name: 'golden', elev: 0.1, sun: 0xffa858, sunDawn: 0xffc0a0, sunI: 2.4, skyAmb: 0x9cb0dc, groundAmb: 0xa0744c, ambI: 1.05, shadow: 0x5c5a9a,
    haze: 0xf2c49c, hazeDawn: 0xe8c8c8, hazeKm: 0.22, heightFog: 0.35, zenith: 0x4a78c8, exposure: 1.04,
    sat: 1.16, contrast: 1.06, gradeShadow: 0x5060a0, gradeShadowAmt: 0.1, gradeHigh: 0xffd0a0, gradeHighAmt: 0.12 },
  { name: 'morning', elev: 0.42, sun: 0xffe8c8, sunI: 2.85, skyAmb: 0xb4ccf0, groundAmb: 0xa88c68, ambI: 1.18, shadow: 0x5c6aa4,
    haze: 0xd2dcec, hazeKm: 0.2, heightFog: 0.08, zenith: 0x3c7ed8, exposure: 1.0,
    sat: 1.1, contrast: 1.05, gradeShadow: 0x5868a8, gradeShadowAmt: 0.06, gradeHigh: 0xfff0d8, gradeHighAmt: 0.04 },
  { name: 'noon', elev: 0.82, sun: 0xfff6e8, sunI: 3.0, skyAmb: 0xc4d8f4, groundAmb: 0xb49c78, ambI: 1.25, shadow: 0x6474aa,
    haze: 0xcad8ec, hazeKm: 0.2, heightFog: 0.0, zenith: 0x3878d8, exposure: 0.98,
    sat: 1.08, contrast: 1.06, gradeShadow: 0x6070b0, gradeShadowAmt: 0.05, gradeHigh: 0xfff4e0, gradeHighAmt: 0.03 },
];

/** Region mood: palette entries the atmosphere uses, plus how the region bends the light. */
export interface RegionMood {
  haze: number; shadow: number; accent: number; ground: number;
  /** Haze density multiplier (humidity). */
  humidity: number;
  /** Dawn height-fog multiplier (0 none). */
  fog: number;
  /** Grade: extra warmth (+ warm, - cool), extra tint colour and amount on shadows, saturation multiplier. */
  warmth: number; tint: number; tintAmt: number; sat: number;
  /** Default cloud coverage for fair weather. */
  clouds: number;
}

export const REGION_MOODS: Record<string, RegionMood> = {
  big_lonesome: { haze: 0xcfdaea, shadow: 0x5b6aa0, accent: 0xd9573a, ground: 0xb8955a, humidity: 0.85, fog: 0.15, warmth: 0.02, tint: 0x5b6aa0, tintAmt: 0.0, sat: 1.04, clouds: 0.42 },
  the_scorch: { haze: 0xecd6bc, shadow: 0x7a4c78, accent: 0xf2cf48, ground: 0xe2b47e, humidity: 0.6, fog: 0.0, warmth: 0.045, tint: 0x7a4c78, tintAmt: 0.08, sat: 1.06, clouds: 0.22 },
  hollerhorn_mountains: { haze: 0xb9cdee, shadow: 0x4a5c96, accent: 0xf2f6fa, ground: 0x7d7a5c, humidity: 0.7, fog: 0.8, warmth: -0.035, tint: 0x4a5c96, tintAmt: 0.05, sat: 1.02, clouds: 0.4 },
  the_whisperpines: { haze: 0xa9c3bc, shadow: 0x2c4c62, accent: 0xe8a83c, ground: 0x5c4630, humidity: 1.2, fog: 1.0, warmth: 0.0, tint: 0x2c6a6a, tintAmt: 0.07, sat: 1.0, clouds: 0.45 },
  buttermilk_valley: { haze: 0xece4c6, shadow: 0x6a72a6, accent: 0xe65a50, ground: 0x9c7a48, humidity: 1.0, fog: 0.5, warmth: 0.03, tint: 0x6a72a6, tintAmt: 0.0, sat: 1.06, clouds: 0.36 },
  hickory_hollows: { haze: 0xb2bec6, shadow: 0x3a4c70, accent: 0xd4762c, ground: 0x6c4a30, humidity: 1.25, fog: 1.2, warmth: 0.01, tint: 0x3a4c70, tintAmt: 0.04, sat: 1.03, clouds: 0.45 },
  the_gilded_delta: { haze: 0xe2d6ba, shadow: 0x5a6c90, accent: 0xe8b840, ground: 0x8c7a58, humidity: 1.3, fog: 0.6, warmth: 0.025, tint: 0x5a6c90, tintAmt: 0.0, sat: 1.02, clouds: 0.4 },
  mudcat_bayou: { haze: 0xa9bb9c, shadow: 0x2e4c4e, accent: 0xdcd24c, ground: 0x5a4c34, humidity: 1.6, fog: 1.0, warmth: 0.0, tint: 0x2e6a5a, tintAmt: 0.08, sat: 0.98, clouds: 0.5 },
};
export const DEFAULT_MOOD: RegionMood = REGION_MOODS.big_lonesome;

/** The interpolated light state for one sun elevation, all colours linear. */
export interface LightState {
  sun: RGB; sunI: number; skyAmb: RGB; groundAmb: RGB; ambI: number; shadow: RGB;
  haze: RGB; hazeKm: number; heightFog: number; zenith: RGB; exposure: number;
  sat: number; contrast: number; gradeShadow: RGB; gradeShadowAmt: number; gradeHigh: RGB; gradeHighAmt: number;
}

export function newLightState(): LightState {
  return {
    sun: [1, 1, 1], sunI: 1, skyAmb: [1, 1, 1], groundAmb: [1, 1, 1], ambI: 1, shadow: [0, 0, 0], haze: [1, 1, 1], hazeKm: 0.2,
    heightFog: 0, zenith: [0, 0, 1], exposure: 1, sat: 1, contrast: 1, gradeShadow: [0, 0, 0], gradeShadowAmt: 0, gradeHigh: [1, 1, 1], gradeHighAmt: 0,
  };
}

const keyCache = new Map<number, RGB>();
function lin(hex: number): RGB {
  let v = keyCache.get(hex);
  if (!v) { v = hexToLinear(hex); keyCache.set(hex, v); }
  return v;
}

/**
 * Sample the table at sun elevation `elev` (sin of altitude). `morning` in [0, 1] blends toward the
 * dawn variants (1 before noon, 0 after).
 */
export function sampleLight(elev: number, morning: number, out: LightState = newLightState()): LightState {
  const K = LIGHT_KEYS;
  let i = 0;
  while (i < K.length - 2 && elev > K[i + 1].elev) i++;
  const a = K[i], b = K[i + 1];
  const tRaw = clamp01((elev - a.elev) / (b.elev - a.elev));
  const t = tRaw * tRaw * (3 - 2 * tRaw);
  const pick = (_k: LightKey, ev: number, dv: number | undefined): RGB => {
    if (dv === undefined || morning <= 0) return lin(ev);
    return lerpRGB(lin(ev), lin(dv), morning, [0, 0, 0]);
  };
  lerpRGB(pick(a, a.sun, a.sunDawn), pick(b, b.sun, b.sunDawn), t, out.sun);
  lerpRGB(lin(a.skyAmb), lin(b.skyAmb), t, out.skyAmb);
  lerpRGB(lin(a.groundAmb), lin(b.groundAmb), t, out.groundAmb);
  lerpRGB(lin(a.shadow), lin(b.shadow), t, out.shadow);
  lerpRGB(pick(a, a.haze, a.hazeDawn), pick(b, b.haze, b.hazeDawn), t, out.haze);
  lerpRGB(pick(a, a.zenith, a.zenithDawn), pick(b, b.zenith, b.zenithDawn), t, out.zenith);
  lerpRGB(lin(a.gradeShadow), lin(b.gradeShadow), t, out.gradeShadow);
  lerpRGB(lin(a.gradeHigh), lin(b.gradeHigh), t, out.gradeHigh);
  out.sunI = lerp(a.sunI, b.sunI, t);
  out.ambI = lerp(a.ambI, b.ambI, t);
  out.hazeKm = lerp(a.hazeKm, b.hazeKm, t);
  out.heightFog = lerp(a.heightFog, b.heightFog, t);
  out.exposure = lerp(a.exposure, b.exposure, t);
  out.sat = lerp(a.sat, b.sat, t);
  out.contrast = lerp(a.contrast, b.contrast, t);
  out.gradeShadowAmt = lerp(a.gradeShadowAmt, b.gradeShadowAmt, t);
  out.gradeHighAmt = lerp(a.gradeHighAmt, b.gradeHighAmt, t);
  return out;
}

/** Blended region mood (numbers blended, colours as linear RGB). */
export interface MoodState {
  haze: RGB; shadow: RGB; tint: RGB; humidity: number; fog: number; warmth: number; tintAmt: number; sat: number; clouds: number;
}
export function newMoodState(): MoodState {
  return { haze: [1, 1, 1], shadow: [0, 0, 0], tint: [0, 0, 0], humidity: 1, fog: 0, warmth: 0, tintAmt: 0, sat: 1, clouds: 0.35 };
}

/** Blend region moods by weight (ids not in REGION_MOODS use the default mood). */
export function blendMoods(weights: Record<string, number>, out: MoodState = newMoodState()): MoodState {
  let total = 0;
  out.haze = [0, 0, 0]; out.shadow = [0, 0, 0]; out.tint = [0, 0, 0];
  out.humidity = out.fog = out.warmth = out.tintAmt = out.sat = out.clouds = 0;
  for (const id in weights) {
    const w = weights[id];
    if (!(w > 0)) continue;
    const m = REGION_MOODS[id] ?? DEFAULT_MOOD;
    total += w;
    const h = lin(m.haze), s = lin(m.shadow), tn = lin(m.tint);
    for (let k = 0; k < 3; k++) { out.haze[k] += h[k] * w; out.shadow[k] += s[k] * w; out.tint[k] += tn[k] * w; }
    out.humidity += m.humidity * w; out.fog += m.fog * w; out.warmth += m.warmth * w;
    out.tintAmt += m.tintAmt * w; out.sat += m.sat * w; out.clouds += m.clouds * w;
  }
  if (total <= 0) return blendMoods({ big_lonesome: 1 }, out);
  const inv = 1 / total;
  for (let k = 0; k < 3; k++) { out.haze[k] *= inv; out.shadow[k] *= inv; out.tint[k] *= inv; }
  out.humidity *= inv; out.fog *= inv; out.warmth *= inv; out.tintAmt *= inv; out.sat *= inv; out.clouds *= inv;
  return out;
}
