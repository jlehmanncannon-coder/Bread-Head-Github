/**
 * The genome (design/horses.md §h.1): 14 coat loci, 2 performance loci, 7 special recessive loci, 13 polygenic traits.
 * Plain JSON data. Allele pairs hold allele INDICES into genetics.json (append-only, the save format).
 * Pair order is [allele from sire, allele from dam] for bred horses, and draw order for founders.
 */
import type { GeneticsTables, LocusInfo } from './data';

export type AllelePair = [number, number];

export interface Genome {
  coat: AllelePair[];
  perf: AllelePair[];
  special: AllelePair[];
  /** One 20-bit mask per polygenic trait: bit 2i = slot 0 (sire side) of locus i, bit 2i+1 = slot 1 (dam side). */
  poly: number[];
  /** Environmental deviate per trait, N(0,1), drawn once at conception and never re-rolled. */
  z_env: number[];
}

/** Locus id -> [allele id, allele id]: the readable form phenotype rules use. */
export type GenotypeMap = Record<string, readonly [string, string]>;

export function partOf(g: Genome, L: LocusInfo): AllelePair[] {
  return L.part === 'coat' ? g.coat : L.part === 'perf' ? g.perf : g.special;
}

export function pairAt(t: GeneticsTables, g: Genome, locusId: string): AllelePair {
  const L = t.locus[locusId];
  if (!L) throw new Error(`unknown locus ${locusId}`);
  return partOf(g, L)[L.index]!;
}

export function genotypeMap(t: GeneticsTables, g: Genome): GenotypeMap {
  const m: Record<string, [string, string]> = {};
  for (const L of t.loci) {
    const p = partOf(g, L)[L.index]!;
    m[L.id] = [L.alleles[p[0]]!, L.alleles[p[1]]!];
  }
  return m;
}

export function countAllele(t: GeneticsTables, g: Genome, locusId: string, alleleId: string): number {
  const L = t.locus[locusId]!;
  const i = L.alleles.indexOf(alleleId);
  const p = partOf(g, L)[L.index]!;
  return (p[0] === i ? 1 : 0) + (p[1] === i ? 1 : 0);
}

/** Unordered genotype key "i/j" with i <= j (allele indices), used by knowledge and forecasts. */
export const genotypeKey = (p: readonly [number, number]): string => (p[0] <= p[1] ? `${p[0]}/${p[1]}` : `${p[1]}/${p[0]}`);
export const parseGenotypeKey = (k: string): AllelePair => {
  const [a, b] = k.split('/').map(Number);
  return [a!, b!];
};
/** Readable genotype like "E/e" from the allele symbols (falls back to ids). */
export function genotypeLabel(t: GeneticsTables, locusId: string, p: readonly [number, number]): string {
  const L = t.locus[locusId]!;
  const defs = locusDefs(t)[locusId]!;
  const sym = (i: number) => defs[i]?.symbol ?? L.alleles[i]!;
  const [a, b] = p[0] <= p[1] ? [p[0], p[1]] : [p[1], p[0]];
  return `${sym(a)}/${sym(b)}`;
}
const defsCache = new WeakMap<GeneticsTables, Record<string, { symbol?: string }[]>>();
function locusDefs(t: GeneticsTables): Record<string, { symbol?: string }[]> {
  let d = defsCache.get(t);
  if (!d) {
    d = {};
    for (const L of [...t.gen.coat_loci, ...t.gen.performance_loci, ...t.gen.special_trait_loci]) d[L.id] = L.alleles;
    defsCache.set(t, d);
  }
  return d;
}

// ------------------------------------------------------------------ polygenic slots

export const polySlot = (mask: number, locus: number, slot: 0 | 1): 0 | 1 => ((mask >>> (2 * locus + slot)) & 1) as 0 | 1;

/** G = number of plus alleles over the trait's 20 slots. */
export function traitG(g: Genome, traitIndex: number): number {
  let m = g.poly[traitIndex]! >>> 0;
  let n = 0;
  while (m) {
    n += m & 1;
    m >>>= 1;
  }
  return n;
}

/** Number of heterozygous loci of a trait (drives segregation variance). */
export function traitHetLoci(g: Genome, traitIndex: number, lociCount = 10): number {
  const m = g.poly[traitIndex]!;
  let n = 0;
  for (let i = 0; i < lociCount; i++) if (polySlot(m, i, 0) !== polySlot(m, i, 1)) n++;
  return n;
}

/** Build a mask from [slot0, slot1] pairs. */
export function maskFromPairs(pairs: readonly (readonly [number, number])[]): number {
  let m = 0;
  pairs.forEach(([a, b], i) => {
    if (a) m |= 1 << (2 * i);
    if (b) m |= 1 << (2 * i + 1);
  });
  return m >>> 0;
}

// ------------------------------------------------------------------ construction

/** A genome from a readable map; loci not given use the plain (most recessive) allele, poly all minus, z_env 0. */
export function genomeFromMap(t: GeneticsTables, map: Partial<Record<string, readonly [string, string]>>, poly?: Partial<Record<string, number>>, zEnv?: Partial<Record<string, number>>): Genome {
  const g: Genome = {
    coat: t.coatLoci.map(() => [0, 0] as AllelePair),
    perf: t.perfLoci.map(() => [0, 0] as AllelePair),
    special: t.specialLoci.map(() => [0, 0] as AllelePair),
    poly: t.traits.map(() => 0),
    z_env: t.traits.map(() => 0),
  };
  for (const L of t.loci) {
    const given = map[L.id];
    const plain = plainAllele(t, L);
    const pair: AllelePair = given ? [idx(L, given[0]), idx(L, given[1])] : [plain, plain];
    partOf(g, L)[L.index] = pair;
  }
  t.traits.forEach((tr, i) => {
    const G = poly?.[tr.id];
    if (G !== undefined) g.poly[i] = maskForG(G, tr.loci_count);
    const z = zEnv?.[tr.id];
    if (z !== undefined) g.z_env[i] = z;
  });
  return g;
}

/** Fill G plus alleles in slot order (locus 0 slot 0, locus 1 slot 0, ..., then slot 1s): G <= 10 gives all-heterozygous loci. */
export function maskForG(G: number, lociCount = 10): number {
  let m = 0;
  for (let k = 0; k < Math.min(G, 2 * lociCount); k++) {
    const locus = k % lociCount;
    const slot = k < lociCount ? 0 : 1;
    m |= 1 << (2 * locus + slot);
  }
  return m >>> 0;
}

function idx(L: LocusInfo, a: string): number {
  const i = L.alleles.indexOf(a);
  if (i < 0) throw new Error(`unknown allele ${a} at ${L.id}`);
  return i;
}

/**
 * The "plain" allele of a locus: the last entry of its dominance order (no visible effect for the white,
 * dilution and pattern loci; e for extension, a for agouti, N for specials).
 */
export function plainAllele(t: GeneticsTables, L: LocusInfo): number {
  if (L.part === 'special') return 0;
  const def = [...t.gen.coat_loci, ...t.gen.performance_loci].find((d) => d.id === L.id)!;
  const order = def.dominance_order ?? def.alleles.map((a) => a.id);
  return L.alleles.indexOf(order[order.length - 1]!);
}

export function cloneGenome(g: Genome): Genome {
  return {
    coat: g.coat.map((p) => [p[0], p[1]] as AllelePair),
    perf: g.perf.map((p) => [p[0], p[1]] as AllelePair),
    special: g.special.map((p) => [p[0], p[1]] as AllelePair),
    poly: g.poly.slice(),
    z_env: g.z_env.slice(),
  };
}

// ------------------------------------------------------------------ validation and compact encoding

/** Problems with a genome against the current tables (empty = valid). Guards the append-only allele index rule. */
export function validateGenome(t: GeneticsTables, g: Genome): string[] {
  const errs: string[] = [];
  const check = (pairs: AllelePair[] | undefined, loci: LocusInfo[], part: string) => {
    if (!Array.isArray(pairs) || pairs.length !== loci.length) {
      errs.push(`${part}: expected ${loci.length} loci`);
      return;
    }
    pairs.forEach((p, i) => {
      for (const a of p) if (!Number.isInteger(a) || a < 0 || a >= loci[i]!.alleles.length) errs.push(`${part}.${loci[i]!.id}: bad allele index ${a}`);
    });
  };
  check(g.coat, t.coatLoci, 'coat');
  check(g.perf, t.perfLoci, 'perf');
  check(g.special, t.specialLoci, 'special');
  if (!Array.isArray(g.poly) || g.poly.length !== t.traits.length) errs.push('poly: wrong length');
  else g.poly.forEach((m, i) => (!Number.isInteger(m) || m < 0 || m >= 1 << (2 * t.traits[i]!.loci_count)) && errs.push(`poly[${i}] out of range`));
  if (!Array.isArray(g.z_env) || g.z_env.length !== t.traits.length || g.z_env.some((z) => typeof z !== 'number' || !Number.isFinite(z))) errs.push('z_env invalid');
  return errs;
}

/**
 * Compact string form for saves and network: `g1:<one hex digit per allele, 46>:<5 hex digits per trait>:<z,z,...>`.
 * z values keep full double precision (JS number to string round-trips exactly).
 */
export function encodeGenome(g: Genome): string {
  const al = [...g.coat, ...g.perf, ...g.special].map((p) => p[0].toString(16) + p[1].toString(16)).join('');
  const poly = g.poly.map((m) => m.toString(16).padStart(5, '0')).join('');
  return `g1:${al}:${poly}:${g.z_env.join(',')}`;
}

export function decodeGenome(t: GeneticsTables, s: string): Genome {
  const [v, al, poly, z] = s.split(':');
  if (v !== 'g1' || al === undefined || poly === undefined || z === undefined) throw new Error('bad genome string');
  const pairs: AllelePair[] = [];
  for (let i = 0; i < al.length; i += 2) pairs.push([parseInt(al[i]!, 16), parseInt(al[i + 1]!, 16)]);
  const nc = t.coatLoci.length;
  const np = t.perfLoci.length;
  const g: Genome = {
    coat: pairs.slice(0, nc),
    perf: pairs.slice(nc, nc + np),
    special: pairs.slice(nc + np),
    poly: [],
    z_env: z.split(',').map(Number),
  };
  for (let i = 0; i < poly.length; i += 5) g.poly.push(parseInt(poly.slice(i, i + 5), 16));
  const errs = validateGenome(t, g);
  if (errs.length) throw new Error(`bad genome string: ${errs.join('; ')}`);
  return g;
}
