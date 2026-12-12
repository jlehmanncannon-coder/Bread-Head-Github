/**
 * Art and atmosphere switches from the URL (design/art.md section 5):
 *   quality=low|medium|high   sky=0 (old sky, no atmosphere)   post=0   clouds=0   bloom=0   aa=0
 *   particles=0   outline=1   weather=<id from data/nature/weather.json>   cover=0..1   moon=0..1 (phase)
 *   haze=<multiplier>   shadowdist=<metres>
 */
export type Quality = 'low' | 'medium' | 'high';

export interface ArtOptions {
  quality: Quality;
  sky: boolean;
  post: boolean;
  clouds: boolean;
  bloom: boolean;
  aa: boolean;
  particles: boolean;
  outline: boolean;
  weather: string | null;
  cover: number | null;
  moon: number | null;
  haze: number;
  shadowDist: number | null;
}

export function parseArtOptions(search: string): ArtOptions {
  const q = new URLSearchParams(search);
  const off = (k: string) => q.get(k) === '0' || q.get(k) === 'false' || q.get(k) === 'off';
  const on = (k: string) => q.get(k) === '1' || q.get(k) === 'true' || q.get(k) === 'on';
  const num = (k: string): number | null => {
    const v = q.get(k);
    if (v === null || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const ql = q.get('quality');
  const quality: Quality = ql === 'low' || ql === 'high' || ql === 'medium' ? ql : 'medium';
  return {
    quality,
    sky: !off('sky'),
    post: !off('post'),
    clouds: !off('clouds'),
    bloom: !off('bloom') && quality !== 'low',
    aa: !off('aa'),
    particles: !off('particles'),
    outline: on('outline'),
    weather: q.get('weather'),
    cover: num('cover'),
    moon: num('moon'),
    haze: num('haze') ?? 1,
    shadowDist: num('shadowdist'),
  };
}

export function currentArtOptions(): ArtOptions {
  return parseArtOptions(typeof location !== 'undefined' ? location.search : '');
}
