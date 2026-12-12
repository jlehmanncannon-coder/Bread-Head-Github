import { loadData } from '../helpers/data';
import { buildCatalog, type Catalog } from '../../src/weapons';

let cached: Catalog | null = null;
export function catalog(): Catalog {
  if (!cached) cached = buildCatalog(loadData('weapons/weapons.json'), loadData('weapons/ammo.json'));
  return cached;
}
export const DT = 1 / 60;
