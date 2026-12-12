/** Normalising what providers return (they may hand over numbers or objects). Pure. */
import type { CoverReading, HunchReading, PoolReading, WantedReading } from '../api';

export function readPool(v: unknown, defMax = 100): PoolReading | null {
  if (typeof v === 'number' && Number.isFinite(v)) return { value: v, max: defMax };
  if (v && typeof v === 'object' && typeof (v as PoolReading).value === 'number') {
    const p = v as PoolReading;
    return { value: p.value, max: p.max > 0 ? p.max : defMax, ceiling: p.ceiling };
  }
  return null;
}

export function readCover(v: unknown): CoverReading | null {
  if (typeof v === 'number' && Number.isFinite(v)) return { value: v };
  if (v && typeof v === 'object' && typeof (v as CoverReading).value === 'number') return v as CoverReading;
  return null;
}

export function readWanted(v: unknown): WantedReading | null {
  if (v && typeof v === 'object') {
    const w = v as Partial<WantedReading>;
    return { bounty_c: Number(w.bounty_c ?? 0), tier: Number(w.tier ?? 0), region: w.region, trail: w.trail === undefined ? undefined : Number(w.trail), agencyTier: w.agencyTier };
  }
  return null;
}

export function readNumber(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/** Spec 5.2: Decency bands with 3-point hysteresis. */
export const DECENCY_BANDS = [
  { min: -100, name: 'Rattlesnake', doodle: 'horns' },
  { min: -70, name: 'Bad Penny', doodle: 'horns' },
  { min: -35, name: 'Rough Customer', doodle: 'scowl' },
  { min: -10, name: 'Fair-to-Middling', doodle: '' },
  { min: 11, name: 'Decent Sort', doodle: 'moustache' },
  { min: 36, name: 'Good Egg', doodle: 'halo' },
  { min: 71, name: 'Living Saint', doodle: 'halo' },
];

export function decencyBand(value: number, previous = -1): number {
  let b = 0;
  for (let i = 0; i < DECENCY_BANDS.length; i++) if (value >= DECENCY_BANDS[i]!.min) b = i;
  if (previous < 0 || previous === b) return b;
  // hysteresis: a band edge needs 3 points past it
  if (b > previous && value < DECENCY_BANDS[b]!.min + 3) return previous;
  if (b < previous && value > DECENCY_BANDS[previous]!.min - 3) return previous;
  return b;
}

/** Hat shade for 7 bands, black to white. */
export const HAT_SHADES = ['#141110', '#3a332c', '#5e554b', '#8a7f70', '#b3a993', '#d8d0bc', '#fbf8ef'];

/** Spec 6.10. */
export function coverBand(v: number): string {
  if (v >= 80) return 'Airtight';
  if (v >= 60) return 'Snug';
  if (v >= 40) return 'Frayed';
  if (v >= 20) return 'Threadbare';
  if (v >= 1) return 'Hanging by a Thread';
  return 'Unmasked';
}

/** Spec 6.9 member bands. */
export function hunchBand(h: number, status?: HunchReading['status']): string {
  if (status === 'confidant') return 'oblivious';
  if (h >= 100) return 'squint';
  if (h >= 90) return 'nearly_there';
  if (h >= 70) return 'onto_something';
  if (h >= 50) return 'suspicious';
  if (h >= 25) return 'curious';
  return 'oblivious';
}

export const HUNCH_WORDS: Record<string, string> = {
  oblivious: 'Oblivious', curious: 'Curious', suspicious: 'Suspicious', onto_something: 'Onto Something', nearly_there: 'Nearly There', squint: 'Squinting',
};

/** Spec 8.3 Response Tier names. */
export const TIER_NAMES = ['Quiet', 'Looking Into It', 'Hue and Cry', 'Posse', 'Manhunt'];

/** Polish words for the collar (limp to starched). */
export function polishWord(p: number): string {
  if (p >= 80) return 'starched';
  if (p >= 60) return 'crisp';
  if (p >= 40) return 'presentable';
  if (p >= 20) return 'rumpled';
  return 'limp';
}
