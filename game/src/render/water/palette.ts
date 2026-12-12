/**
 * Water colours: region water hex from design/art.md section 2, shaped per water character.
 * Colours are sRGB 0..1 triples (the shader converts to linear).
 */
import type { WaterCharacter } from '../../sim/waterFlow';

type RGB = [number, number, number];
const hex = (h: string): RGB => {
  const n = parseInt(h.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mul = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];

/** design/art.md section 2, `water` column. */
export const REGION_WATER: Record<string, string> = {
  big_lonesome: '#4f93ad',
  the_scorch: '#3aa3a6',
  hollerhorn_mountains: '#4a8cc0',
  the_whisperpines: '#2f6e74',
  buttermilk_valley: '#5aa6c6',
  hickory_hollows: '#3a7c6c',
  the_gilded_delta: '#2f8ca6',
  mudcat_bayou: '#3c5444',
};
const DEFAULT_WATER = '#4f93ad';

const OCHRE = hex('#d8bc7c'); // "shallow edges ochre-tinted"
const ICE = hex('#b4eee2');
const SILT = hex('#a88a52');
const TEA = hex('#5c4424');
const ALKALI = hex('#ece2c6');
const TURQUOISE = hex('#46d0c4');

export interface WaterLook {
  shallow: RGB;
  deep: RGB;
  /** Depth (m) at which the bed is no longer visible. */
  clarity: number;
  /** 0..1 duckweed patches. */
  duckweed: number;
}

/** Palette for a character of water in a region. */
export function waterLook(character: WaterCharacter, regionId: string): WaterLook {
  const w = hex(REGION_WATER[regionId] ?? DEFAULT_WATER);
  switch (character) {
    case 'mountain': return { shallow: mix(w, ICE, 0.35), deep: mul(mix(w, hex('#2a6aa0'), 0.3), 0.72), clarity: 2.4, duckweed: 0 };
    case 'big_river': return { shallow: mix(w, OCHRE, 0.6), deep: mul(mix(w, SILT, 0.42), 0.7), clarity: 1.1, duckweed: 0 };
    case 'river': return { shallow: mix(w, OCHRE, 0.45), deep: mul(mix(w, SILT, 0.18), 0.68), clarity: 1.7, duckweed: 0 };
    case 'bayou': return { shallow: mix(w, TEA, 0.45), deep: mul(mix(w, TEA, 0.5), 0.55), clarity: 0.55, duckweed: 1 };
    case 'alkali': return { shallow: mix(w, ALKALI, 0.75), deep: mix(w, ALKALI, 0.25), clarity: 1.4, duckweed: 0 };
    case 'sea': return { shallow: mix(w, TURQUOISE, 0.75), deep: mul(w, 0.55), clarity: 4.5, duckweed: 0 };
    case 'lake':
    default: return { shallow: mix(w, OCHRE, 0.4), deep: mul(w, 0.6), clarity: 2.6, duckweed: 0 };
  }
}
