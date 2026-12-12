import { loadData } from '../helpers/data';
import { buildTables, genomeFromMap, type BreedsData, type CoatsData, type GeneticsData, type Genome, type TackData } from '../../src/genetics';

export const gen = loadData<GeneticsData>('horses/genetics.json');
export const coats = loadData<CoatsData>('horses/coats.json');
export const breeds = loadData<BreedsData>('horses/breeds.json');
export const tack = loadData<TackData>('horses/tack.json');
export const T = buildTables(gen);

/** Wild-type genome (black base, no dilutions or white) plus the given loci, like `mk()` in the Python checker. */
export function mk(spec: Record<string, [string, string]>, poly: Record<string, number> = {}, z: Record<string, number> = {}): Genome {
  return genomeFromMap(T, { extension: ['extension_black', 'extension_black'], agouti: ['agouti_black', 'agouti_black'], ...spec }, poly, z);
}

/** Convert the Python golden compact form {g, poly, env} into a Genome. */
export function fromGolden(x: { g: number[][]; poly: number[]; env: number[] }): Genome {
  const nc = T.coatLoci.length;
  const np = T.perfLoci.length;
  const pairs = x.g.map((p) => [p[0]!, p[1]!] as [number, number]);
  return { coat: pairs.slice(0, nc), perf: pairs.slice(nc, nc + np), special: pairs.slice(nc + np), poly: x.poly.slice(), z_env: x.env.slice() };
}
