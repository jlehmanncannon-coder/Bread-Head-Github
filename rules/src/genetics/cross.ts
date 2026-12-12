/**
 * The cross (design/horses.md §h.5, §h.10; genetics.json prng.draw_order), a port of `cross()` in
 * tools/horse_genetics_check.py. One mulberry32 stream per key:
 *   0. u_conceive
 *   1. sex (u < 0.5 -> female)
 *   2. per locus (coat, performance, special order): u_sire pick, u_dam pick, u_mut_sire, u_mut_dam
 *   3. per trait, per locus: u_sire, u_dam, u_mut (flip slot (u*1e6)%2 if u < 2*flip_rate)
 *   4. per trait: z_env (Box-Muller, two draws)
 *   6. favourite treat: u_inherit (< 0.5 -> dam's), u_pick; both always consumed
 * Every draw is always consumed, so the foal genome for a key never depends on fertility or outcome.
 * `cross(sire, dam, key)` is pure: same inputs, same result, on any machine.
 */
import type { Rng } from '../core';
import type { GeneticsTables } from './data';
import { genotypeMap, partOf, polySlot, type AllelePair, type Genome } from './genome';
import { TREATS, type Sex, type Treat } from './horse';
import { nonViableId, coatPhenotype } from './phenotype';
import { rngForKey } from './prng';

export interface Mutation {
  locus: string;
  parent: 'sire' | 'dam';
  from: string;
  to: string;
  kind: 'coat' | 'special' | 'polygenic';
}

export interface ConceptionDraw {
  u_conceive: number;
  sex: Sex;
  genome: Genome;
  mutations: Mutation[];
  u_treat_inherit: number;
  u_treat_pick: number;
}

/** Steps 0 to 6 of the draw order, with nothing decided yet. */
export function drawConception(t: GeneticsTables, sire: Genome, dam: Genome, key: string): ConceptionDraw {
  const rng = rngForKey(key);
  const u_conceive = rng.next();
  const sex: Sex = rng.next() < t.gen.reproduction.sex_ratio_female ? 'female' : 'male';
  const mut = t.gen.mutation;
  const mutations: Mutation[] = [];
  const g: Genome = { coat: [], perf: [], special: [], poly: [], z_env: [] };
  for (const L of t.loci) {
    const sp = partOf(sire, L)[L.index]!;
    const dp = partOf(dam, L)[L.index]!;
    const aS = sp[rng.next() < 0.5 ? 0 : 1];
    const aD = dp[rng.next() < 0.5 ? 0 : 1];
    const out: number[] = [];
    ([aS, aD] as const).forEach((a, k) => {
      const u = rng.next();
      let b = a;
      const target = mut.coat_mutation_targets[L.id];
      if (L.part === 'coat' && target !== undefined && u < mut.coat_locus_rate_per_gamete) b = L.alleles.indexOf(target);
      else if (L.part === 'special' && u < mut.special_trait_rate_per_gamete) b = 1;
      if (b !== a) mutations.push({ locus: L.id, parent: k === 0 ? 'sire' : 'dam', from: L.alleles[a]!, to: L.alleles[b]!, kind: L.part === 'coat' ? 'coat' : 'special' });
      out.push(b);
    });
    partOf(g, L).push([out[0]!, out[1]!]);
  }
  const flip = mut.polygenic_flip_rate_per_locus_slot;
  t.traits.forEach((tr, ti) => {
    let m = 0;
    for (let i = 0; i < tr.loci_count; i++) {
      let s: number = polySlot(sire.poly[ti]!, i, rng.next() < 0.5 ? 0 : 1);
      let d: number = polySlot(dam.poly[ti]!, i, rng.next() < 0.5 ? 0 : 1);
      const u = rng.next();
      if (u < flip * 2) {
        if (Math.floor(u * 1e6) % 2 === 0) {
          s = 1 - s;
          mutations.push({ locus: `${tr.id}[${i}]`, parent: 'sire', from: String(1 - s), to: String(s), kind: 'polygenic' });
        } else {
          d = 1 - d;
          mutations.push({ locus: `${tr.id}[${i}]`, parent: 'dam', from: String(1 - d), to: String(d), kind: 'polygenic' });
        }
      }
      if (s) m |= 1 << (2 * i);
      if (d) m |= 1 << (2 * i + 1);
    }
    g.poly.push(m >>> 0);
  });
  for (let i = 0; i < t.traits.length; i++) g.z_env.push(rng.gaussian());
  const u_treat_inherit = rng.next();
  const u_treat_pick = rng.next();
  return { u_conceive, sex, genome: g, mutations, u_treat_inherit, u_treat_pick };
}

export type CrossResult =
  | {
      outcome: 'foal';
      key: string;
      sex: Sex;
      genome: Genome;
      favourite_treat: Treat;
      mutations: Mutation[];
      /** A coat mutation changed the birth coat: the pedigree book flags the foal as a "sport". */
      sport: boolean;
      u_conceive: number;
    }
  | {
      outcome: 'did_not_take';
      key: string;
      /** 'no_conception': the conception draw failed. 'non_viable': O/O or W/W; never shown as a foal (§h.5). */
      reason: 'no_conception' | 'non_viable';
      non_viable_id: string | null;
      u_conceive: number;
    };

export interface CrossOptions {
  /** Conception probability from conceptionChance() (default 1: always conceives). */
  pConception?: number;
  /** The dam's favourite treat (a foal inherits it with probability 0.5). */
  damTreat?: Treat;
}

/** cross(sire, dam, key) -> foal | did_not_take. */
export function cross(t: GeneticsTables, sire: Genome, dam: Genome, key: string, o: CrossOptions = {}): CrossResult {
  const d = drawConception(t, sire, dam, key);
  if (d.u_conceive >= (o.pConception ?? 1)) return { outcome: 'did_not_take', key, reason: 'no_conception', non_viable_id: null, u_conceive: d.u_conceive };
  const nv = nonViableId(t.gen, genotypeMap(t, d.genome));
  if (nv) return { outcome: 'did_not_take', key, reason: 'non_viable', non_viable_id: nv, u_conceive: d.u_conceive };
  const treat: Treat = o.damTreat && d.u_treat_inherit < 0.5 ? o.damTreat : TREATS[Math.min(TREATS.length - 1, Math.floor(d.u_treat_pick * TREATS.length))]!;
  const coatMut = d.mutations.filter((m) => m.kind === 'coat');
  let sport = false;
  if (coatMut.length) {
    // undo the coat mutations and compare birth coats: only a visible change makes a sport
    const plain: Genome = { ...d.genome, coat: d.genome.coat.map((p) => [p[0], p[1]] as AllelePair) };
    for (const m of coatMut) {
      const L = t.locus[m.locus]!;
      const slot = m.parent === 'sire' ? 0 : 1;
      plain.coat[L.index]![slot] = L.alleles.indexOf(m.from);
    }
    sport = coatPhenotype(t, plain, 0).key !== coatPhenotype(t, d.genome, 0).key;
  }
  return { outcome: 'foal', key, sex: d.sex, genome: d.genome, favourite_treat: treat, mutations: d.mutations, sport, u_conceive: d.u_conceive };
}

/**
 * Gamete formation for one parent alone (analysis and NPC simulation): one allele per locus, one slot per
 * polygenic locus, with mutation. The canonical cross interleaves both parents' draws and does not call this.
 */
export function formGamete(t: GeneticsTables, parent: Genome, rng: Rng): { alleles: number[]; poly: number[] } {
  const mut = t.gen.mutation;
  const alleles = t.loci.map((L) => {
    const p = partOf(parent, L)[L.index]!;
    let a = p[rng.next() < 0.5 ? 0 : 1];
    const u = rng.next();
    const target = mut.coat_mutation_targets[L.id];
    if (L.part === 'coat' && target !== undefined && u < mut.coat_locus_rate_per_gamete) a = L.alleles.indexOf(target);
    else if (L.part === 'special' && u < mut.special_trait_rate_per_gamete) a = 1;
    return a;
  });
  const poly = t.traits.map((tr, ti) => {
    let m = 0;
    for (let i = 0; i < tr.loci_count; i++) {
      let s: number = polySlot(parent.poly[ti]!, i, rng.next() < 0.5 ? 0 : 1);
      if (rng.next() < mut.polygenic_flip_rate_per_locus_slot) s = 1 - s;
      if (s) m |= 1 << i;
    }
    return m;
  });
  return { alleles, poly };
}

/**
 * Exact single-locus gamete distribution of a known genotype, with mutation (allele index -> probability).
 */
export function gameteDistribution(t: GeneticsTables, locusId: string, pair: readonly [number, number], withMutation = true): number[] {
  const L = t.locus[locusId]!;
  const out = L.alleles.map(() => 0);
  const mut = t.gen.mutation;
  for (const a of pair) {
    let rate = 0;
    let to = a;
    if (withMutation) {
      const target = mut.coat_mutation_targets[L.id];
      if (L.part === 'coat' && target !== undefined) [rate, to] = [mut.coat_locus_rate_per_gamete, L.alleles.indexOf(target)];
      else if (L.part === 'special') [rate, to] = [mut.special_trait_rate_per_gamete, 1];
    }
    out[a]! += 0.5 * (1 - rate);
    out[to]! += 0.5 * rate;
  }
  return out;
}
