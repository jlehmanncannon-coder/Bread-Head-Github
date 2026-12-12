/**
 * Breed look-up for the client: height, body build and a display name, from data/horses/breeds.json.
 * Stats and genomes come from @rules/genetics; this file only decides how a breed is drawn.
 */
import breedsJson from '../../../../data/horses/breeds.json';
import type { Build } from './pose';

interface BreedRow { id: string; display_name: string; height_m: { typical: number; min: number; max: number }; temperament_tendency: string }
interface BreedsFile { breeds: BreedRow[]; other_mounts: (BreedRow & { species: string })[] }
export const BREEDS = breedsJson as unknown as BreedsFile;

const DRAFT = new Set(['percheron', 'belgian_draft', 'clydesdale', 'shire', 'suffolk_punch', 'friesian']);
const LIGHT = new Set(['thoroughbred', 'arabian', 'akhal_teke', 'standardbred', 'american_saddlebred', 'andalusian']);
const PONY = new Set(['shetland_pony']);
const LONG_EARS = new Set(['donkey', 'mule', 'hinny']);

export interface BreedLook { id: string; name: string; heightM: number; build: Build; species: string; temperament: string }

export function breedLook(id: string): BreedLook {
  const row = BREEDS.breeds.find((b) => b.id === id) ?? BREEDS.other_mounts.find((b) => b.id === id) ?? BREEDS.breeds.find((b) => b.id === 'mustang')!;
  const build: Build = DRAFT.has(row.id) ? 'draft' : LIGHT.has(row.id) ? 'light' : PONY.has(row.id) ? 'pony' : LONG_EARS.has(row.id) ? 'donkey' : 'stock';
  return {
    id: row.id, name: row.display_name, heightM: row.height_m.typical, build,
    species: (row as { species?: string }).species ?? 'horse', temperament: row.temperament_tendency,
  };
}

export const breedIds = (): string[] => [...BREEDS.breeds.map((b) => b.id), ...BREEDS.other_mounts.map((b) => b.id)];
