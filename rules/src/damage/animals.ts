/**
 * Hunting hooks (C.5): what a later hunting module needs to judge a clean kill and pelt quality.
 */
import {
  PELT_ENERGY_BAND_J,
  PELT_EXTRA_HIT_PENALTY,
  PELT_OVER_BAND_PENALTY_PER_50PCT,
  PELT_PELLET_PENALTY,
  type AnimalSize,
} from './tuning';
import type { AnimalHitRecord, FigureDamageState } from './state';

export interface CleanKillInputs {
  size: AnimalSize;
  hits: readonly AnimalHitRecord[];
  /** Highest impact energy among the hits, J. */
  maxEnergyJ: number;
  /** Zone of the first hit. */
  firstZone: string | null;
  /** Ammo id of the first hit. */
  firstAmmoId: string | null;
  anyPellet: boolean;
  /** Ideal energy band for this size, J. */
  band: readonly [number, number];
  /** Killed by the first hit. */
  oneShot: boolean;
}

export function cleanKillInputs(s: FigureDamageState): CleanKillInputs {
  const size = s.animalSize ?? 'medium';
  let maxE = 0;
  let anyPellet = false;
  for (const h of s.animalHits) {
    if (h.energyJ > maxE) maxE = h.energyJ;
    if (h.pellet) anyPellet = true;
  }
  const first = s.animalHits[0];
  return {
    size,
    hits: s.animalHits,
    maxEnergyJ: maxE,
    firstZone: first?.zone ?? null,
    firstAmmoId: first?.ammoId ?? null,
    anyPellet,
    band: PELT_ENERGY_BAND_J[size],
    oneShot: s.status === 'dead' && s.animalHits.length === 1,
  };
}

/**
 * Pelt quality 0..1 (C.5): 1.0 inside the band; above it −0.15 per 50 % over (linear);
 * −0.2 per extra hit; −0.3 if shotgun pellets hit medium or large game. Below the band is not penalised (the doc is silent).
 */
export function peltQuality(size: AnimalSize, hits: readonly Pick<AnimalHitRecord, 'energyJ' | 'pellet' | 'shotId'>[]): number {
  if (!hits.length) return 1;
  const [, hi] = PELT_ENERGY_BAND_J[size];
  let q = 1;
  let maxE = 0;
  let pellet = false;
  for (const h of hits) {
    if (h.energyJ > maxE) maxE = h.energyJ;
    if (h.pellet) pellet = true;
  }
  if (maxE > hi) q -= PELT_OVER_BAND_PENALTY_PER_50PCT * ((maxE - hi) / hi / 0.5);
  // A shotgun shot puts several pellets in at once: hits from one shot count once for the extra-hit rule.
  const shots = new Set<number | string>();
  hits.forEach((h, i) => shots.add(h.shotId >= 0 ? h.shotId : `i${i}`));
  const distinct = shots.size;
  q -= PELT_EXTRA_HIT_PENALTY * Math.max(0, distinct - 1);
  if (pellet && size !== 'small') q -= PELT_PELLET_PENALTY;
  return Math.max(0, Math.min(1, q));
}
