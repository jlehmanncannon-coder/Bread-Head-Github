/**
 * The foal forecast ("plan a pairing", design/horses.md §h.9 predictor, §h.12): probability tables over coat and
 * stat ranges for a proposed pairing.
 *  - `trueForecast` uses the real genomes: exact Punnett enumeration per locus, exact foal-G distribution per trait.
 *  - `knowledgeForecast` uses only what the player knows: each parent's per-locus posterior (knowledge.ts) and, per
 *    trait, the doctor's EBV if appraised, else the breeder's equation from the visible score.
 * Loci are combined assuming the parent's loci are independent given its knowledge (exact when knowledge is complete).
 * Every table sums to 1 (coat tables are over live foals; `outcomes` includes did_not_take).
 */
import type { BreedsData, CoatsData, GeneticsTables, LocusInfo } from './data';
import { genotypeKey, partOf, type Genome, type GenotypeMap } from './genome';
import type { HorseRecord } from './horse';
import { combineGametes, hwe, inferBook, knowledgePriorFreqs, type HorseKnowledge } from './knowledge';
import { colourParts, coatDisplayName, indexCoats, nonViableId, patternParts, type CoatPhenotype } from './phenotype';
import { foalGDistribution, geneticScore, normCdf, transmitProbs } from './polygenic';
import { gameteDistribution } from './cross';
import { poolFreqs } from './founder';

export type TraitModel =
  | { kind: 'exact'; transmit: number[] }
  /** Parent's breeding value estimate in allele units with error variance, plus its Mendelian sampling variance. */
  | { kind: 'normal'; mean: number; errVar: number; segVar: number };

export interface ParentModel {
  /** Per locus (global index), probability of each genotype (aligned with LocusInfo.genotypes). */
  loci: number[][];
  traits: TraitModel[];
}

/** A parent known completely (the truth). */
export function trueParentModel(t: GeneticsTables, g: Genome): ParentModel {
  return {
    loci: t.loci.map((L) => {
      const k = genotypeKey(partOf(g, L)[L.index]!);
      return L.genotypes.map((p) => (genotypeKey(p) === k ? 1 : 0));
    }),
    traits: t.traits.map((tr, ti) => ({ kind: 'exact', transmit: transmitProbs(g, ti, tr.loci_count) })),
  };
}

/**
 * A parent as the player knows it: locus posteriors from its knowledge (run refreshKnowledge first; if missing,
 * the horse's own coat alone is used), EBVs if appraised, else the breeder's equation on its visible score.
 */
export function knownParentModel(t: GeneticsTables, breeds: BreedsData, h: HorseRecord, nowDay: number): ParentModel {
  let k: HorseKnowledge | undefined = h.knowledge;
  let loci: number[][];
  if (k && Object.keys(k.loci).length === t.loci.length) {
    loci = t.loci.map((L) => L.genotypes.map((p) => k!.loci[L.id]!.posterior[genotypeKey(p)] ?? 0));
  } else {
    loci = inferBook(t, breeds, [h], nowDay).posterior[h.uid]!;
  }
  const mix = Object.fromEntries(Object.entries(h.breed).filter(([id]) => id === 'donkey' || breeds.breeds.some((b) => b.id === id)));
  const { plusFreqs } = poolFreqs(t, breeds, mix);
  const traits: TraitModel[] = t.traits.map((tr, ti) => {
    const slots = 2 * tr.loci_count;
    const ebv = k?.ebv[tr.id as keyof HorseKnowledge['ebv']];
    if (ebv) {
      const p = Math.min(1, Math.max(0, ebv.G / slots));
      return { kind: 'normal', mean: ebv.G, errVar: ebv.sd * ebv.sd, segVar: (slots * p * (1 - p)) / 4 };
    }
    const p = plusFreqs[ti]!;
    const varG = slots * p * (1 - p);
    const varE = tr.environment_sd_allele_units ** 2;
    const h2 = varG / (varG + varE);
    const muG = slots * p;
    const P = geneticScore(t, h.genome, tr.id) / tr.score_points_per_plus_allele;
    return { kind: 'normal', mean: muG + h2 * (P - muG), errVar: varG * (1 - h2), segVar: varG / 4 };
  });
  return { loci, traits };
}

// ------------------------------------------------------------------ the forecast

export interface ProbRow {
  id: string;
  name: string;
  p: number;
}
export interface CoatRow {
  colour: string;
  pattern: string;
  name: string;
  p: number;
}
export interface OutcomeRow {
  kind: 'foal' | 'did_not_take' | 'no_conception';
  colour?: string;
  pattern?: string;
  name: string;
  p: number;
}
export interface StatForecast {
  /** Expected genetic score (before clamping), after inbreeding depression. */
  mean: number;
  sd: number;
  p5: number;
  p95: number;
  bins: { label: string; lo: number; hi: number; p: number }[];
}
export interface FoalForecast {
  /** P(O/O or W/W): "Chance this pairing doesn't take". */
  p_did_not_take: number;
  /** False when either parent might or might not carry a lethal allele (frame O, kit W): "unknown risk". */
  did_not_take_known: boolean;
  non_viable: { id: string; p: number }[];
  /** Coat tables over live foals. */
  colour: ProbRow[];
  pattern: ProbRow[];
  coat: CoatRow[];
  /** Whole outcome table summing to 1, including did_not_take (and no_conception if pConception was given). */
  outcomes: OutcomeRow[];
  p_grey: number;
  p_metallic: number;
  p_faint_stripe: number;
  specials: { id: string; p_expressed: number; p_carrier: number }[];
  health: { csnb: number; mcoa: number };
  mstn: ProbRow[];
  dmrt1: ProbRow[];
  stats: Record<string, StatForecast>;
  F: number;
  /** True when every coat locus of both parents is a point mass (the table is exact, no "?" weight). */
  coat_exact: boolean;
}

export interface ForecastOptions {
  /** Inbreeding coefficient of the foal (kinship of the parents). */
  F?: number;
  /** If given, outcomes include a no_conception row with 1 - pConception. */
  pConception?: number;
  /** Include coat/special mutation in the per-locus transmission (default false: the Punnett odds the doc states). */
  mutation?: boolean;
  /** Score bands for the stat tables (default the doc's Example E bands). */
  bands?: { label: string; lo: number; hi: number }[];
}

const DEFAULT_BANDS = [
  { label: '< 60', lo: -Infinity, hi: 60 },
  { label: '60 to 79', lo: 60, hi: 80 },
  { label: '80 to 89', lo: 80, hi: 90 },
  { label: '>= 90', lo: 90, hi: Infinity },
];

/** Foal genotype distribution at one locus. */
export function foalLocusDistribution(t: GeneticsTables, L: LocusInfo, sire: number[], dam: number[], mutation = false): number[] {
  const gam = (dist: number[]) => {
    const out = L.alleles.map(() => 0);
    L.genotypes.forEach((p, gi) => {
      if (!dist[gi]) return;
      gameteDistribution(t, L.id, p, mutation).forEach((q, a) => (out[a]! += dist[gi]! * q));
    });
    return out;
  };
  return combineGametes(L, gam(sire), gam(dam));
}

function* product(t: GeneticsTables, ids: string[], dists: number[][]): Generator<[GenotypeMap, number]> {
  const L = ids.map((id) => t.locus[id]!);
  const nz = L.map((l) => l.genotypes.map((_, gi) => gi).filter((gi) => dists[l.globalIndex]![gi]! > 0));
  if (nz.some((x) => x.length === 0)) return;
  const idx = L.map(() => 0);
  for (;;) {
    let w = 1;
    const g: Record<string, [string, string]> = {};
    L.forEach((l, i) => {
      const gi = nz[i]![idx[i]!]!;
      const [a, b] = l.genotypes[gi]!;
      g[l.id] = [l.alleles[a]!, l.alleles[b]!];
      w *= dists[l.globalIndex]![gi]!;
    });
    yield [g, w];
    let k = 0;
    while (k < L.length) {
      idx[k]!++;
      if (idx[k]! < nz[k]!.length) break;
      idx[k] = 0;
      k++;
    }
    if (k === L.length) return;
  }
}

function statForecast(t: GeneticsTables, ti: number, s: ParentModel, d: ParentModel, F: number, bands: { label: string; lo: number; hi: number }[]): StatForecast {
  const tr = t.traits[ti]!;
  const pts = tr.score_points_per_plus_allele;
  const sdE = tr.environment_sd_allele_units;
  const shift = (tr.inbreeding_depression_points_at_f_0_25 * F) / 0.25;
  const ms = s.traits[ti]!;
  const md = d.traits[ti]!;
  let cdf: (x: number) => number; // P(clamped score < x)
  let mean: number;
  let varG: number;
  if (ms.kind === 'exact' && md.kind === 'exact') {
    const gd = foalGDistribution([...ms.transmit, ...md.transmit]);
    mean = gd.reduce((acc, q, G) => acc + q * G, 0);
    varG = gd.reduce((acc, q, G) => acc + q * (G - mean) ** 2, 0);
    cdf = (x) => (x > 100 ? 1 : x <= 0 ? 0 : gd.reduce((acc, q, G) => acc + q * normCdf(((x + shift) / pts - G) / sdE), 0));
  } else {
    const mv = (m: TraitModel): [number, number] =>
      m.kind === 'exact' ? [m.transmit.reduce((a, b) => a + b, 0), m.transmit.reduce((a, b) => a + b * (1 - b), 0)] : [m.mean / 2, m.errVar / 4 + m.segVar];
    const [m1, v1] = mv(ms);
    const [m2, v2] = mv(md);
    mean = m1 + m2;
    varG = v1 + v2;
    const sdTot = Math.sqrt(varG + sdE * sdE);
    cdf = (x) => (x > 100 ? 1 : x <= 0 ? 0 : normCdf(((x + shift) / pts - mean) / sdTot));
  }
  const quant = (q: number) => {
    let lo = 0;
    let hi = 100;
    if (cdf(1e-9) >= q) return 0;
    if (cdf(100) < q) return 100;
    for (let i = 0; i < 50; i++) {
      const m = (lo + hi) / 2;
      if (cdf(m) < q) lo = m;
      else hi = m;
    }
    return (lo + hi) / 2;
  };
  return {
    mean: pts * mean - shift,
    sd: pts * Math.sqrt(varG + sdE * sdE),
    p5: quant(0.05),
    p95: quant(0.95),
    bins: bands.map((b) => ({ ...b, p: (b.hi === Infinity ? 1 : cdf(b.hi)) - (b.lo === -Infinity ? 0 : cdf(b.lo)) })),
  };
}

const COLOUR_GROUP = ['extension', 'agouti', 'cream', 'dun', 'champagne', 'silver'];
const PATTERN_GROUP = ['roan', 'tobiano', 'frame', 'kit', 'splash', 'leopard', 'patn1'];

export function forecastFromModels(t: GeneticsTables, coats: CoatsData, s: ParentModel, d: ParentModel, o: ForecastOptions = {}): FoalForecast {
  const rules = t.gen.phenotype_rules;
  const F = o.F ?? 0;
  const foal = t.loci.map((L) => foalLocusDistribution(t, L, s.loci[L.globalIndex]!, d.loci[L.globalIndex]!, o.mutation ?? false));
  const ci = indexCoats(coats);
  // traits first: pattern_mod decides blanket/varnish
  const stats: Record<string, StatForecast> = {};
  t.traits.forEach((tr, ti) => (stats[tr.id] = statForecast(t, ti, s, d, F, o.bands ?? DEFAULT_BANDS)));
  const pmTi = t.traitIndex['pattern_mod']!;
  const pPmHigh = 1 - (statForecast(t, pmTi, s, d, 0, [{ label: 'lo', lo: -Infinity, hi: 50 }]).bins[0]!.p);

  // colour (independent of viability)
  const colourP = new Map<string, number>();
  let pFaint = 0;
  for (const [g, w] of product(t, COLOUR_GROUP, foal)) {
    const c = colourParts(rules, g);
    colourP.set(c.colour, (colourP.get(c.colour) ?? 0) + w);
    if (c.primitive === 'faint') pFaint += w;
  }
  // pattern, with non-viable combinations removed and counted
  const patternP = new Map<string, { p: number; parts: ReturnType<typeof patternParts> }>();
  const nv = new Map<string, number>();
  let pLive = 0;
  for (const [g, w] of product(t, PATTERN_GROUP, foal)) {
    const bad = nonViableId(t.gen, g);
    if (bad) {
      nv.set(bad, (nv.get(bad) ?? 0) + w);
      continue;
    }
    pLive += w;
    for (const [pm, pw] of [
      [10, 1 - pPmHigh],
      [90, pPmHigh],
    ] as const) {
      if (pw <= 0) continue;
      const parts = patternParts(rules, g, pm);
      const e = patternP.get(parts.pattern) ?? { p: 0, parts };
      e.p += w * pw;
      patternP.set(parts.pattern, e);
    }
  }
  const pDnt = 1 - pLive;
  const colourRows: ProbRow[] = [...colourP].map(([id, p]) => ({ id, name: ci.colours[id]?.display_name ?? id, p })).sort((a, b) => b.p - a.p);
  const patternRows: ProbRow[] = [...patternP].map(([id, e]) => ({ id, name: ci.patterns[id]?.display_name ?? id, p: pLive > 0 ? e.p / pLive : 0 })).sort((a, b) => b.p - a.p);
  const coat: CoatRow[] = [];
  for (const c of colourRows)
    for (const [pid, e] of patternP) {
      const p = c.p * (pLive > 0 ? e.p / pLive : 0);
      if (p <= 0) continue;
      const ph: CoatPhenotype = { colour: c.id, pattern: pid, face: 'none', legs: 'none', primitive: 'none', grey: 'none', finish: 'matte', key: '', base: 'bay', cream_state: 'none', spotting: e.parts.spotting, roan: e.parts.roan, leopard: e.parts.leopard };
      coat.push({ colour: c.id, pattern: pid, name: coatDisplayName(coats, ph), p });
    }
  coat.sort((a, b) => b.p - a.p);
  const pConc = o.pConception ?? 1;
  const outcomes: OutcomeRow[] = [];
  if (o.pConception !== undefined) outcomes.push({ kind: 'no_conception', name: 'did not conceive', p: 1 - pConc });
  outcomes.push({ kind: 'did_not_take', name: "didn't take", p: pConc * pDnt });
  for (const r of coat) outcomes.push({ kind: 'foal', colour: r.colour, pattern: r.pattern, name: r.name, p: pConc * (1 - pDnt) * r.p });

  const locusP = (id: string, pred: (a: number, b: number) => boolean) => {
    const L = t.locus[id]!;
    return L.genotypes.reduce((acc, [a, b], gi) => acc + (pred(a, b) ? foal[L.globalIndex]![gi]! : 0), 0);
  };
  const alleleIdx = (locus: string, allele: string) => t.locus[locus]!.alleles.indexOf(allele);
  const G = alleleIdx('grey', 'grey_g');
  const Z = alleleIdx('silver', 'silver_z');
  const LP = alleleIdx('leopard', 'leopard_lp');
  const perfRows = (id: string): ProbRow[] => {
    const L = t.locus[id]!;
    const def = t.gen.performance_loci.find((x) => x.id === id)!;
    return L.genotypes
      .map(([a, b], gi) => {
        const label = `${def.alleles[a]!.symbol ?? a}/${def.alleles[b]!.symbol ?? b}`;
        return { id: label, name: String(def.genotype_effects?.[label]?.['label'] ?? label), p: foal[L.globalIndex]![gi]! };
      })
      .filter((r) => r.p > 0);
  };
  const certain = (m: ParentModel, ids: string[]) => ids.every((id) => m.loci[t.locus[id]!.globalIndex]!.filter((x) => x > 1e-12).length === 1);
  /** The lethal risk is known when each parent's chance of carrying each lethal allele is 0 or 1. */
  const lethalKnown = (m: ParentModel) =>
    t.gen.non_viable.every((nvDef) =>
      Object.entries(nvDef.genotype).every(([locus, pair]) => {
        const L = t.locus[locus]!;
        return [...new Set(pair)].every((alleleId) => {
          const a = L.alleles.indexOf(alleleId);
          const p = L.genotypes.reduce((acc, [x, y], gi) => acc + (x === a || y === a ? m.loci[L.globalIndex]![gi]! : 0), 0);
          return p < 1e-9 || p > 1 - 1e-9;
        });
      }),
    );
  return {
    p_did_not_take: pDnt,
    did_not_take_known: lethalKnown(s) && lethalKnown(d),
    non_viable: [...nv].map(([id, p]) => ({ id, p })),
    colour: colourRows,
    pattern: patternRows,
    coat,
    outcomes,
    p_grey: locusP('grey', (a, b) => a === G || b === G),
    p_metallic: locusP('sheen', (a, b) => a === 1 && b === 1),
    p_faint_stripe: pFaint,
    specials: t.specialLoci.map((L) => ({ id: L.id, p_expressed: locusP(L.id, (a, b) => a === 1 && b === 1), p_carrier: locusP(L.id, (a, b) => (a === 1) !== (b === 1)) })),
    health: { csnb: locusP('leopard', (a, b) => a === LP && b === LP), mcoa: locusP('silver', (a, b) => a === Z || b === Z) },
    mstn: perfRows('mstn'),
    dmrt1: perfRows('dmrt1'),
    stats,
    F,
    coat_exact: certain(s, [...COLOUR_GROUP, ...PATTERN_GROUP]) && certain(d, [...COLOUR_GROUP, ...PATTERN_GROUP]),
  };
}

/** The real distribution of a pairing (for tests and authoritative servers; never shown to the player). */
export function trueForecast(t: GeneticsTables, coats: CoatsData, sire: Genome, dam: Genome, o: ForecastOptions = {}): FoalForecast {
  return forecastFromModels(t, coats, trueParentModel(t, sire), trueParentModel(t, dam), o);
}

/** The forecast screen: from the player's current knowledge of both parents. */
export function knowledgeForecast(t: GeneticsTables, breeds: BreedsData, coats: CoatsData, sire: HorseRecord, dam: HorseRecord, nowDay: number, o: ForecastOptions = {}): FoalForecast {
  return forecastFromModels(t, coats, knownParentModel(t, breeds, sire, nowDay), knownParentModel(t, breeds, dam, nowDay), o);
}

/** Exact single-locus Punnett table: genotype key -> probability (no mutation). */
export function punnett(t: GeneticsTables, locusId: string, sire: readonly [number, number], dam: readonly [number, number]): Record<string, number> {
  const L = t.locus[locusId]!;
  const pm = (p: readonly [number, number]) => L.genotypes.map((g) => (genotypeKey(g) === genotypeKey(p) ? 1 : 0));
  const dist = foalLocusDistribution(t, L, pm(sire), pm(dam));
  const out: Record<string, number> = {};
  L.genotypes.forEach((g, gi) => dist[gi] && (out[genotypeKey(g)] = dist[gi]!));
  return out;
}

/** Territory-wide P(colour) x P(pattern) at wild allele frequencies (for rarity bits), cached per tables. */
const rarityCache = new WeakMap<GeneticsTables, { colour: Map<string, number>; pattern: Map<string, number> }>();
export function territoryCoatFrequencies(t: GeneticsTables): { colour: Map<string, number>; pattern: Map<string, number> } {
  let c = rarityCache.get(t);
  if (c) return c;
  const rules = t.gen.phenotype_rules;
  const dists = t.loci.map((L) => hwe(L, L.wildFreq));
  const colour = new Map<string, number>();
  for (const [g, w] of product(t, COLOUR_GROUP, dists)) {
    const id = colourParts(rules, g).colour;
    colour.set(id, (colour.get(id) ?? 0) + w);
  }
  const pattern = new Map<string, number>();
  let live = 0;
  for (const [g, w] of product(t, PATTERN_GROUP, dists)) {
    if (nonViableId(t.gen, g)) continue;
    live += w;
    for (const pm of [10, 90]) {
      const id = patternParts(rules, g, pm).pattern;
      pattern.set(id, (pattern.get(id) ?? 0) + w / 2);
    }
  }
  for (const [k, v] of pattern) pattern.set(k, v / live);
  c = { colour, pattern };
  rarityCache.set(t, c);
  return c;
}

/** rarity_bits = -log2(P(colour + pattern | Territory allele frequencies)) (§f). */
export function rarityBits(t: GeneticsTables, colour: string, pattern: string): number {
  const f = territoryCoatFrequencies(t);
  const p = (f.colour.get(colour) ?? 0) * (f.pattern.get(pattern) ?? 0);
  return p > 0 ? -Math.log2(p) : 40;
}

export { knowledgePriorFreqs };
