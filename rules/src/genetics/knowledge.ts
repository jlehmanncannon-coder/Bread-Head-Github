/**
 * What the player knows about genotypes (design/horses.md §h.9). Players see phenotypes only. Knowledge per locus is
 * `unknown | inferred_carrier | inferred_exact | tested`, backed by a posterior over that locus's genotypes.
 *
 * Sources:
 *  1. the horse's own visible coat (colour, pattern, grey stage at its age, finish) and, once it is ridden (green),
 *     whether a special trait is expressed;
 *  2. pedigree inference over the whole book: a constraint solver implemented as belief propagation, locus by locus,
 *     over family factors T(child | sire, dam) (exact Mendelian transmission, no mutation);
 *  3. test breeding (falls out of 2; `carrierEvidence` reports "n foals, none showing -> 1 - (1/2)^n");
 *  4. the horse doctor's tests (`applyDoctorTest`): exact genotypes, EBVs with error SD 2 / sqrt(1 + n_offspring / 4).
 * Priors are the horse's breed allele frequencies (floored at 1e-4 so only evidence can rule a genotype out).
 * Inference reads a horse's genome ONLY through what is visible; hidden alleles never leak into the posterior.
 */
import type { BreedsData, GeneticsTables, LocusInfo } from './data';
import { HEALTH_PANEL_LOCI } from './doc_tables';
import { poolFreqs } from './founder';
import { genotypeKey, genotypeLabel, partOf, type GenotypeMap } from './genome';
import { ageDays, growthStage, type HorseRecord } from './horse';
import { colourParts, coatPhenotype, greyStage, nonViableId, patternParts } from './phenotype';
import { geneticScore, type TraitId } from './polygenic';
import { traitG } from './genome';
import { rngForKey } from './prng';

export type KnowledgeStatus = 'unknown' | 'inferred_carrier' | 'inferred_exact' | 'tested';

export interface LocusKnowledge {
  status: KnowledgeStatus;
  /** Genotype key ("i/j", allele indices, i <= j) -> posterior probability; only non-zero entries; sums to 1. */
  posterior: Record<string, number>;
  /** Allele ids present in every possible genotype that the horse's own coat does not already prove. */
  carries: string[];
  /** Readable genotype when exact or tested, e.g. "E/e". */
  label?: string;
}

export interface EbvEstimate {
  /** Estimated breeding value in allele units (true G plus N(0, sd) error). */
  G: number;
  sd: number;
  /** Letter grade of 5 x G: A+ >= 90, A >= 80, B >= 65, C >= 50, D >= 35, else F. */
  grade: string;
  n_offspring: number;
  day: number;
}

export interface HorseKnowledge {
  loci: Record<string, LocusKnowledge>;
  /** Doctor-confirmed genotypes (locus id -> genotype key). Facts; never overwritten by inference. */
  tested: Record<string, string>;
  ebv: Partial<Record<TraitId, EbvEstimate>>;
  appraisals: number;
  treat_known: boolean;
  temperament_known: boolean;
  /** Birth colour and primitive marks as recorded in the book (known for foals born in the book). */
  birth_colour?: string;
  birth_primitive?: string;
}

export const emptyKnowledge = (): HorseKnowledge => ({ loci: {}, tested: {}, ebv: {}, appraisals: 0, treat_known: false, temperament_known: false });

// ------------------------------------------------------------------ priors and observations

const FLOOR = 1e-4;

/** Per-locus allele frequencies for a breed composition, floored and renormalised. */
export function knowledgePriorFreqs(t: GeneticsTables, breeds: BreedsData, breed: Record<string, number>): number[][] {
  const mix = Object.fromEntries(Object.entries(breed).filter(([id]) => id === 'donkey' || breeds.breeds.some((b) => b.id === id)));
  const { locusFreqs } = poolFreqs(t, breeds, mix);
  return locusFreqs.map((row) => {
    const f = row.map((p) => Math.max(p, FLOOR));
    const s = f.reduce((a, b) => a + b, 0);
    return f.map((p) => p / s);
  });
}

export function hwe(L: LocusInfo, freqs: number[]): number[] {
  return L.genotypes.map(([i, j]) => (i === j ? freqs[i]! * freqs[i]! : 2 * freqs[i]! * freqs[j]!));
}

/** What anyone can see of a horse. null = not seen. */
export interface Observation {
  /** colour id + '|' + primitive, or null when a late grey stage hides the birth colour and the book lacks it. */
  colour: string | null;
  pattern: string | null;
  grey: string | null;
  ageDays: number;
  metallic: boolean | null;
  /** Expressed special traits once the horse has been ridden (green or older); null before. */
  specials: Record<string, boolean> | null;
}

/**
 * The visible phenotype of a horse. A record flagged 'unobserved' (a name on someone's papers, never seen) gives
 * no evidence of its own; it is known only through relatives and tests.
 */
export function observe(t: GeneticsTables, h: HorseRecord, nowDay: number): Observation {
  const age = ageDays(h, nowDay);
  if (h.flags.includes('unobserved')) return { colour: null, pattern: null, grey: null, ageDays: age, metallic: null, specials: null };
  const p = coatPhenotype(t, h.genome, age);
  const k = h.knowledge;
  const lateGrey = p.grey === 'light' || p.grey === 'white' || p.grey === 'fleabitten';
  const colour = k?.birth_colour ? `${k.birth_colour}|${k.birth_primitive ?? 'none'}` : lateGrey ? null : `${p.colour}|${p.primitive}`;
  const stage = growthStage(t.gen, age);
  const ridden = stage.rideable || stage.id === 'retired';
  const specials = ridden ? Object.fromEntries(t.specialLoci.map((L) => [L.id, partOf(h.genome, L)[L.index]!.every((a) => a === 1)])) : null;
  return { colour, pattern: p.pattern, grey: p.grey, ageDays: age, metallic: p.finish === 'metallic', specials };
}

const COLOUR_GROUP = ['extension', 'agouti', 'cream', 'dun', 'champagne', 'silver'];
const PATTERN_GROUP = ['roan', 'tobiano', 'frame', 'kit', 'splash', 'leopard', 'patn1'];

/**
 * Enumerate a group of loci with prior weights, keep combos where `match` holds, and return per-locus likelihoods
 * lambda_L(g) = sum over the other loci's prior weights of matching combos (P(observation | g at L)).
 */
function groupLikelihood(t: GeneticsTables, ids: string[], priors: number[][], match: (g: GenotypeMap, extra: number) => number): number[][] {
  const L = ids.map((id) => t.locus[id]!);
  const pri = L.map((l) => priors[l.globalIndex]!);
  const out = L.map((l) => l.genotypes.map(() => 0));
  const idx = L.map(() => 0);
  const g: Record<string, [string, string]> = {};
  for (;;) {
    let w = 1;
    L.forEach((l, i) => {
      const [a, b] = l.genotypes[idx[i]!]!;
      g[l.id] = [l.alleles[a]!, l.alleles[b]!];
      w *= pri[i]![idx[i]!]!;
    });
    const m = match(g, 0);
    if (m > 0 && w > 0) {
      L.forEach((_, i) => {
        out[i]![idx[i]!]! += (w * m) / pri[i]![idx[i]!]!;
      });
    }
    let k = 0;
    while (k < L.length) {
      idx[k]!++;
      if (idx[k]! < L[k]!.genotypes.length) break;
      idx[k] = 0;
      k++;
    }
    if (k === L.length) break;
  }
  return out;
}

/** Pattern-group likelihoods, memoised on (pattern, priors) because books are full of look-alike horses. */
const patternMemo = new WeakMap<GeneticsTables, Map<string, number[][]>>();
function patternLikelihood(t: GeneticsTables, pattern: string, priorG: number[][]): number[][] {
  let memo = patternMemo.get(t);
  if (!memo) patternMemo.set(t, (memo = new Map()));
  const key = pattern + '|' + PATTERN_GROUP.map((id) => priorG[t.locus[id]!.globalIndex]!.join(',')).join(';');
  let r = memo.get(key);
  if (!r) {
    const rules = t.gen.phenotype_rules;
    // a living horse is never a non-viable genotype (O/O, W/W)
    r = groupLikelihood(t, PATTERN_GROUP, priorG, (g) => nonViableId(t.gen, g) ? 0 : 0.5 * ((patternParts(rules, g, 10).pattern === pattern ? 1 : 0) + (patternParts(rules, g, 90).pattern === pattern ? 1 : 0)));
    if (memo.size > 512) memo.clear();
    memo.set(key, r);
  }
  return r.map((row) => row.slice());
}

/** Per-locus likelihood vectors (aligned with LocusInfo.genotypes) from a horse's own visible phenotype and tests. */
export function localLikelihoods(t: GeneticsTables, obs: Observation, priors: number[][], tested: Record<string, string> = {}): number[][] {
  const rules = t.gen.phenotype_rules;
  const lam = t.loci.map((L) => L.genotypes.map(() => 1));
  const priorG = t.loci.map((L) => hwe(L, priors[L.globalIndex]!));
  if (obs.colour !== null) {
    const res = groupLikelihood(t, COLOUR_GROUP, priorG, (g) => {
      const c = colourParts(rules, g);
      return `${c.colour}|${c.primitive}` === obs.colour ? 1 : 0;
    });
    COLOUR_GROUP.forEach((id, i) => (lam[t.locus[id]!.globalIndex] = res[i]!));
  }
  if (obs.pattern !== null) {
    // the pattern_mod side (>= 50 or not) is a nuisance variable with prior 1/2 each
    const res = patternLikelihood(t, obs.pattern, priorG);
    PATTERN_GROUP.forEach((id, i) => (lam[t.locus[id]!.globalIndex] = res[i]!));
  }
  if (obs.grey !== null) {
    const grey = t.locus['grey']!;
    lam[grey.globalIndex] = grey.genotypes.map(([a, b]) => (greyStage(rules, { grey: [grey.alleles[a]!, grey.alleles[b]!] }, obs.ageDays) === obs.grey ? 1 : 0));
  }
  if (obs.metallic !== null) {
    const sheen = t.locus['sheen']!;
    lam[sheen.globalIndex] = sheen.genotypes.map(([a, b]) => ((a === 1 && b === 1) === obs.metallic ? 1 : 0));
  }
  if (obs.specials) {
    for (const L of t.specialLoci) {
      if (L.id === 'sheen') continue;
      const expressed = obs.specials[L.id]!;
      lam[L.globalIndex] = L.genotypes.map(([a, b]) => ((a === 1 && b === 1) === expressed ? 1 : 0));
    }
  }
  // living horses are viable: single-locus lethal genotypes are impossible even for horses never seen
  for (const nvDef of t.gen.non_viable) {
    const entries = Object.entries(nvDef.genotype);
    if (entries.length !== 1) continue;
    const [locusId, pair] = entries[0]!;
    const L = t.locus[locusId]!;
    const key = genotypeKey([L.alleles.indexOf(pair[0]), L.alleles.indexOf(pair[1])]);
    L.genotypes.forEach((p, gi) => genotypeKey(p) === key && (lam[L.globalIndex]![gi] = 0));
  }
  for (const [locusId, key] of Object.entries(tested)) {
    const L = t.locus[locusId];
    if (L) lam[L.globalIndex] = L.genotypes.map((p) => (genotypeKey(p) === key ? 1 : 0));
  }
  return lam;
}

// ------------------------------------------------------------------ pedigree inference (belief propagation per locus)

interface Family {
  child: string;
  sire: string | null;
  dam: string | null;
}

const normalize = (v: number[]): number[] => {
  const s = v.reduce((a, b) => a + b, 0);
  return s > 0 ? v.map((x) => x / s) : v.map(() => 0);
};

/** Allele distribution of a gamete from a genotype distribution. */
function gamete(L: LocusInfo, dist: number[]): number[] {
  const out = L.alleles.map(() => 0);
  L.genotypes.forEach(([a, b], gi) => {
    out[a]! += 0.5 * dist[gi]!;
    out[b]! += 0.5 * dist[gi]!;
  });
  return out;
}

function genotypeIndexer(L: LocusInfo): (a: number, b: number) => number {
  const n = L.alleles.length;
  const table: number[] = new Array(n * n).fill(-1);
  L.genotypes.forEach(([a, b], gi) => {
    table[a * n + b] = gi;
    table[b * n + a] = gi;
  });
  return (a, b) => table[a * n + b]!;
}

/** Foal genotype distribution from two gamete distributions. */
export function combineGametes(L: LocusInfo, gs: number[], gd: number[]): number[] {
  const at = genotypeIndexer(L);
  const out = L.genotypes.map(() => 0);
  gs.forEach((ps, a) => {
    if (!ps) return;
    gd.forEach((pd, b) => {
      if (pd) out[at(a, b)]! += ps * pd;
    });
  });
  return out;
}

export interface BookInference {
  /** uid -> per-locus posterior (aligned with LocusInfo.genotypes), index = globalIndex. */
  posterior: Record<string, number[][]>;
  /** uid -> per-locus likelihood from the horse's own phenotype (and tests). */
  local: Record<string, number[][]>;
  /** uid -> per-locus product of messages from its children's families (the test-breeding evidence). */
  fromChildren: Record<string, number[][]>;
  priors: Record<string, number[][]>;
}

/**
 * Run pedigree inference over a whole book. `horses` is every horse the book holds (owned, sold, ancestors with papers).
 * Returns posteriors; `applyInference` turns them into HorseKnowledge.
 */
export function inferBook(t: GeneticsTables, breeds: BreedsData, horses: readonly HorseRecord[], nowDay: number, iterations = 12): BookInference {
  const byId = new Map(horses.map((h) => [h.uid, h]));
  const priors: Record<string, number[][]> = {};
  const local: Record<string, number[][]> = {};
  for (const h of horses) {
    priors[h.uid] = knowledgePriorFreqs(t, breeds, h.breed);
    local[h.uid] = localLikelihoods(t, observe(t, h, nowDay), priors[h.uid]!, h.knowledge?.tested ?? {});
  }
  const families: Family[] = [];
  for (const h of horses) {
    const sire = h.sire_uid && byId.has(h.sire_uid) ? h.sire_uid : null;
    const dam = h.dam_uid && byId.has(h.dam_uid) ? h.dam_uid : null;
    if (sire || dam) families.push({ child: h.uid, sire, dam });
  }
  const posterior: Record<string, number[][]> = {};
  const fromChildren: Record<string, number[][]> = {};
  for (const h of horses) {
    posterior[h.uid] = [];
    fromChildren[h.uid] = [];
  }
  for (const L of t.loci) {
    const at = genotypeIndexer(L);
    const G = L.genotypes.length;
    const ones = () => new Array(G).fill(1);
    // messages: family index -> role -> vector
    const msg = families.map(() => ({ sire: ones(), dam: ones(), child: ones() }));
    const asChild = new Map<string, number>();
    const asParent = new Map<string, { f: number; role: 'sire' | 'dam' }[]>();
    families.forEach((f, i) => {
      asChild.set(f.child, i);
      for (const role of ['sire', 'dam'] as const) {
        const p = f[role];
        if (p) {
          const list = asParent.get(p) ?? [];
          list.push({ f: i, role });
          asParent.set(p, list);
        }
      }
    });
    const unary = (uid: string): number[] => {
      const lam = local[uid]![L.globalIndex]!;
      return asChild.has(uid) ? lam.slice() : lam.map((x, gi) => x * hwe(L, priors[uid]![L.globalIndex]!)[gi]!);
    };
    const unaries = new Map(horses.map((h) => [h.uid, unary(h.uid)]));
    /** variable -> factor message: unary x all other factor messages. */
    const toFactor = (uid: string, excludeF: number, excludeRole: 'sire' | 'dam' | 'child'): number[] => {
      const v = unaries.get(uid)!.slice();
      const cf = asChild.get(uid);
      if (cf !== undefined && !(cf === excludeF && excludeRole === 'child')) msg[cf]!.child.forEach((m, gi) => (v[gi]! *= m));
      for (const { f, role } of asParent.get(uid) ?? []) if (!(f === excludeF && role === excludeRole)) msg[f]![role].forEach((m, gi) => (v[gi]! *= m));
      return normalize(v);
    };
    const missingParentGamete = (child: string) => priors[child]![L.globalIndex]!;
    for (let it = 0; it < (families.length ? iterations : 0); it++) {
      families.forEach((f, fi) => {
        const muS = f.sire ? toFactor(f.sire, fi, 'sire') : null;
        const muD = f.dam ? toFactor(f.dam, fi, 'dam') : null;
        const muC = toFactor(f.child, fi, 'child');
        const gS = muS ? gamete(L, muS) : missingParentGamete(f.child);
        const gD = muD ? gamete(L, muD) : missingParentGamete(f.child);
        msg[fi]!.child = normalize(combineGametes(L, gS, gD));
        // to a parent: for each parent genotype, P(child evidence) = sum_c muC(c) T(c | parent genotype, other gamete)
        const toParent = (other: number[]): number[] =>
          L.genotypes.map(([a, b]) => {
            let s = 0;
            other.forEach((po, x) => {
              if (!po) return;
              s += 0.5 * po * (muC[at(a, x)]! + muC[at(b, x)]!);
            });
            return s;
          });
        if (f.sire) msg[fi]!.sire = normalize(toParent(gD));
        if (f.dam) msg[fi]!.dam = normalize(toParent(gS));
      });
    }
    for (const h of horses) {
      const v = unaries.get(h.uid)!.slice();
      const cf = asChild.get(h.uid);
      if (cf !== undefined) msg[cf]!.child.forEach((m, gi) => (v[gi]! *= m));
      const kids = ones();
      for (const { f, role } of asParent.get(h.uid) ?? []) msg[f]![role].forEach((m, gi) => {
        v[gi]! *= m;
        kids[gi]! *= m;
      });
      let post = normalize(v);
      if (post.every((x) => x === 0)) {
        // contradictory evidence (a mutation "sport" in the book): fall back to the horse's own evidence and prior
        post = normalize(unaries.get(h.uid)!.map((x, gi) => x * hwe(L, priors[h.uid]![L.globalIndex]!)[gi]!));
      }
      posterior[h.uid]![L.globalIndex] = post;
      fromChildren[h.uid]![L.globalIndex] = normalize(kids);
    }
  }
  return { posterior, local, fromChildren, priors };
}

/** Turn a posterior into a LocusKnowledge (status, readable label, carried alleles). */
export function locusKnowledge(t: GeneticsTables, L: LocusInfo, post: number[], ownSupport: number[], testedKey?: string): LocusKnowledge {
  const posterior: Record<string, number> = {};
  L.genotypes.forEach((p, gi) => {
    if (post[gi]! > 1e-12) posterior[genotypeKey(p)] = post[gi]!;
  });
  const support = L.genotypes.filter((_, gi) => post[gi]! > 1e-12);
  const own = L.genotypes.filter((_, gi) => ownSupport[gi]! > 1e-12);
  const inAll = (gs: [number, number][], a: number) => gs.length > 0 && gs.every(([x, y]) => x === a || y === a);
  const carries = L.alleles.map((_, a) => a).filter((a) => inAll(support, a) && !inAll(own, a));
  let status: KnowledgeStatus;
  if (testedKey) status = 'tested';
  else if (support.length === 1) status = 'inferred_exact';
  else if (carries.length) status = 'inferred_carrier';
  else status = 'unknown';
  const out: LocusKnowledge = { status, posterior, carries: carries.map((a) => L.alleles[a]!) };
  if (support.length === 1) out.label = genotypeLabel(t, L.id, support[0]!);
  return out;
}

/** Write a book inference back into each horse's knowledge (keeps tests, EBVs and flags). Returns the discoveries. */
export function applyInference(t: GeneticsTables, horses: HorseRecord[], inf: BookInference): Discovery[] {
  const found: Discovery[] = [];
  for (const h of horses) {
    const k = h.knowledge ?? emptyKnowledge();
    const loci: Record<string, LocusKnowledge> = {};
    for (const L of t.loci) {
      // own support: what the horse's own coat (and prior) allows before pedigree evidence
      const own = inf.local[h.uid]![L.globalIndex]!.map((x, gi) => x * hwe(L, inf.priors[h.uid]![L.globalIndex]!)[gi]!);
      const lk = locusKnowledge(t, L, inf.posterior[h.uid]![L.globalIndex]!, own, k.tested[L.id]);
      loci[L.id] = lk;
      const prev = k.loci[L.id];
      const before = prev?.status ?? 'unknown';
      // a newborn's own-coat facts are not discoveries; anything learned later, or through relatives, is
      const ownOnly = !prev && locusKnowledge(t, L, normalizeVec(own), own).status === lk.status;
      if (rank(lk.status) > rank(before) && lk.status !== 'unknown' && !ownOnly) found.push({ uid: h.uid, locus: L.id, status: lk.status, ...(lk.label ? { label: lk.label } : {}), carries: lk.carries });
    }
    h.knowledge = { ...k, loci };
  }
  return found;
}

export interface Discovery {
  uid: string;
  locus: string;
  status: KnowledgeStatus;
  label?: string;
  carries: string[];
}

const normalizeVec = (v: number[]): number[] => {
  const s = v.reduce((a, b) => a + b, 0);
  return s > 0 ? v.map((x) => x / s) : v;
};

const rank = (s: KnowledgeStatus) => ({ unknown: 0, inferred_carrier: 1, inferred_exact: 2, tested: 3 })[s];

/** Convenience: run inference over the book and write it back. */
export function refreshKnowledge(t: GeneticsTables, breeds: BreedsData, horses: HorseRecord[], nowDay: number): Discovery[] {
  return applyInference(t, horses, inferBook(t, breeds, horses, nowDay));
}

// ------------------------------------------------------------------ test breeding evidence

export interface CarrierEvidence {
  locus: string;
  allele: string;
  foals: number;
  /** Foals whose own coat proves them homozygous for the allele (e.g. chestnut foals for e). */
  foals_showing: number;
  /** 1 - L(carrier) / L(non-carrier) from the offspring alone: "7 foals, 0 chestnut -> 99%". null if not informative. */
  confidence_not_carrier: number | null;
  /** Posterior probability the horse carries the allele, all evidence combined. */
  p_carrier: number;
}

export function carrierEvidence(t: GeneticsTables, horses: readonly HorseRecord[], inf: BookInference, uid: string, locusId: string, alleleId: string): CarrierEvidence {
  const L = t.locus[locusId]!;
  const a = L.alleles.indexOf(alleleId);
  const kidsMsg = inf.fromChildren[uid]![L.globalIndex]!;
  const post = inf.posterior[uid]![L.globalIndex]!;
  const own = inf.local[uid]![L.globalIndex]!.map((x, gi) => x * hwe(L, inf.priors[uid]![L.globalIndex]!)[gi]!);
  const kids = horses.filter((h) => h.sire_uid === uid || h.dam_uid === uid);
  const homo = L.genotypes.findIndex(([x, y]) => x === a && y === a);
  const showing = kids.filter((k) => {
    const lam = inf.local[k.uid]![L.globalIndex]!;
    return lam.every((v, gi) => v === 0 || gi === homo);
  }).length;
  // likelihoods of carrier vs non-carrier, weighting genotypes by the horse's own (phenotype + prior) support
  let lc = 0;
  let wc = 0;
  let ln = 0;
  let wn = 0;
  L.genotypes.forEach(([x, y], gi) => {
    const w = own[gi]!;
    if (!w) return;
    if (x === a || y === a) {
      lc += w * kidsMsg[gi]!;
      wc += w;
    } else {
      ln += w * kidsMsg[gi]!;
      wn += w;
    }
  });
  const Lc = wc ? lc / wc : 0;
  const Ln = wn ? ln / wn : 0;
  const p_carrier = L.genotypes.reduce((s, [x, y], gi) => s + (x === a || y === a ? post[gi]! : 0), 0);
  return {
    locus: locusId,
    allele: alleleId,
    foals: kids.length,
    foals_showing: showing,
    confidence_not_carrier: kids.length && Ln > 0 && wc > 0 ? Math.max(0, 1 - Lc / Ln) : null,
    p_carrier,
  };
}

// ------------------------------------------------------------------ the horse doctor

export type DoctorServiceId = 'single_locus' | 'colour_panel' | 'health_panel' | 'performance_appraisal' | 'treat_reading';

export const ebvGrade = (score: number): string => (score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 50 ? 'C' : score >= 35 ? 'D' : 'F');

/** EBV error SD in allele units: 2.0 / sqrt(1 + n_offspring / 4). */
export const ebvErrorSd = (nOffspring: number): number => 2.0 / Math.sqrt(1 + nOffspring / 4);

export interface DoctorResult {
  knowledge: HorseKnowledge;
  /** Loci whose exact genotype was revealed, with readable labels. */
  revealed: { locus: string; label: string }[];
  ebv: Partial<Record<TraitId, EbvEstimate>>;
}

/**
 * Apply a doctor service to a horse (the stable charges for it). Deterministic: the appraisal error is seeded by
 * `appraisal|{uid}|{appraisal count}`. Re-run refreshKnowledge afterwards so the book propagates the new facts.
 */
export function applyDoctorTest(t: GeneticsTables, h: HorseRecord, service: DoctorServiceId, o: { nowDay: number; nOffspring: number; locus?: string }): DoctorResult {
  const k: HorseKnowledge = structuredCloneKnowledge(h.knowledge ?? emptyKnowledge());
  const revealed: { locus: string; label: string }[] = [];
  const reveal = (id: string) => {
    const L = t.locus[id];
    if (!L) throw new Error(`unknown locus ${id}`);
    const p = partOf(h.genome, L)[L.index]!;
    k.tested[id] = genotypeKey(p);
    revealed.push({ locus: id, label: genotypeLabel(t, id, p) });
  };
  const ebv: Partial<Record<TraitId, EbvEstimate>> = {};
  switch (service) {
    case 'single_locus':
      if (!o.locus || !t.locus[o.locus] || t.locus[o.locus]!.part === 'perf') throw new Error('single_locus needs a coat or special locus');
      reveal(o.locus);
      break;
    case 'colour_panel':
      for (const L of t.coatLoci) reveal(L.id);
      break;
    case 'health_panel':
      for (const id of HEALTH_PANEL_LOCI) reveal(id);
      break;
    case 'performance_appraisal': {
      for (const L of t.perfLoci) reveal(L.id);
      const rng = rngForKey(`appraisal|${h.uid}|${k.appraisals}`);
      const sd = ebvErrorSd(o.nOffspring);
      t.traits.forEach((tr, ti) => {
        const G = traitG(h.genome, ti) + rng.gaussian() * sd;
        const e: EbvEstimate = { G, sd, grade: ebvGrade(tr.score_points_per_plus_allele * G), n_offspring: o.nOffspring, day: o.nowDay };
        ebv[tr.id as TraitId] = e;
        k.ebv[tr.id as TraitId] = e;
      });
      k.appraisals++;
      break;
    }
    case 'treat_reading':
      k.treat_known = true;
      k.temperament_known = true;
      break;
  }
  return { knowledge: k, revealed, ebv };
}

function structuredCloneKnowledge(k: HorseKnowledge): HorseKnowledge {
  return JSON.parse(JSON.stringify(k)) as HorseKnowledge;
}

/** The genetic score a player can read off a horse's stat card (phenotype for the breeder's equation). */
export const visibleScore = (t: GeneticsTables, h: HorseRecord, trait: string): number => geneticScore(t, h.genome, trait);

/** Record the birth coat in a newborn's knowledge (the book always records the birth colour). */
export function recordBirthCoat(t: GeneticsTables, h: HorseRecord): void {
  const p = coatPhenotype(t, h.genome, 0);
  h.knowledge = { ...(h.knowledge ?? emptyKnowledge()), birth_colour: p.colour, birth_primitive: p.primitive };
}
