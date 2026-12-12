/**
 * Founders (design/horses.md §k.2, §d.9, §h.11): horses with no recorded parents, drawn from allele frequencies.
 * The genome draw order matches `founder()` in tools/horse_genetics_check.py:
 *   for each of the 23 loci in save order: two allele picks (cumulative weights);
 *   for each trait, for each of its 10 loci: slot 0 then slot 1 (plus if u < p); then one Box-Muller z_env per trait.
 * After the genome: one sex draw (u < 0.5 -> female, always consumed), one favourite-treat draw.
 */
import type { Rng } from '../core';
import { breedAlleleFreqs, breedPlusFreqs, mixFreqs, type BreedsData, type GeneticsTables } from './data';
import { DONKEY_PLUS_FREQ, HORSE_TEMPLATES, LEGENDS, WILD_HERDS, type HerdDef, type HorseTemplate, type LegendDef } from './doc_tables';
import { genotypeMap, partOf, plainAllele, polySlot, traitG, type AllelePair, type Genome } from './genome';
import { BOND_THRESHOLDS, emptyRecords, emptyTraining, freshCondition, TREATS, type HorseOrigin, type HorseRecord, type Sex, type Species, type Treat } from './horse';
import { colourParts, markings } from './phenotype';
import { legendKey, rngForKey, wildKey } from './prng';

/**
 * Draw a founder genome. `locusFreqs[i]` are allele weights for locus i (save order); `null` means uniform
 * (the checker's maximum-coverage stress founders). `plusFreqs` by trait index (default 0.5).
 */
export function founderGenome(t: GeneticsTables, rng: Rng, locusFreqs: number[][] | null, plusFreqs?: number[]): Genome {
  const g: Genome = { coat: [], perf: [], special: [], poly: [], z_env: [] };
  for (const L of t.loci) {
    const w = locusFreqs ? locusFreqs[L.globalIndex]! : L.alleles.map(() => 1 / L.alleles.length);
    const pick = (): number => {
      const u = rng.next();
      let acc = 0;
      for (let i = 0; i < w.length; i++) {
        acc += w[i]!;
        if (u < acc) return i;
      }
      return w.length - 1;
    };
    const a = pick();
    const b = pick();
    partOf(g, L).push([a, b]);
  }
  t.traits.forEach((tr, ti) => {
    const p = plusFreqs?.[ti] ?? 0.5;
    let m = 0;
    for (let i = 0; i < tr.loci_count; i++) {
      if (rng.next() < p) m |= 1 << (2 * i);
      if (rng.next() < p) m |= 1 << (2 * i + 1);
    }
    g.poly.push(m >>> 0);
  });
  for (let i = 0; i < t.traits.length; i++) g.z_env.push(rng.gaussian());
  return g;
}

export interface FounderOptions {
  uid: string;
  name?: string;
  /** Seed key; same key, same horse. */
  key: string;
  /** Purebred of this breed (breeds.json id, or 'donkey'). Omit for the Territory's wild defaults. */
  breedId?: string;
  /** Or a weighted breed mix (regional pools, crossbred stock). */
  breedMix?: Record<string, number>;
  sex?: Sex;
  birthDay: number;
  origin?: HorseOrigin;
}

/** Allele and plus frequencies for a breed or mix (donkeys use the donkey polygenic table; coat is not modelled). */
export function poolFreqs(t: GeneticsTables, breeds: BreedsData, mix: Record<string, number>): { locusFreqs: number[][]; plusFreqs: number[] } {
  const parts = Object.entries(mix).map(([id, weight]) => {
    if (id === 'donkey') return { weight, locusFreqs: breedAlleleFreqs(t, undefined), plusFreqs: t.traits.map((tr) => DONKEY_PLUS_FREQ[tr.id] ?? 0.5) };
    const b = breeds.breeds.find((x) => x.id === id);
    if (!b) throw new Error(`unknown breed ${id}`);
    return { weight, locusFreqs: breedAlleleFreqs(t, b), plusFreqs: breedPlusFreqs(t, b) };
  });
  if (!parts.length) return { locusFreqs: breedAlleleFreqs(t, undefined), plusFreqs: breedPlusFreqs(t, undefined) };
  return parts.length === 1 ? parts[0]! : mixFreqs(parts);
}

export function createFounder(t: GeneticsTables, breeds: BreedsData, o: FounderOptions): HorseRecord {
  const mix = o.breedMix ?? (o.breedId ? { [o.breedId]: 1 } : {});
  const { locusFreqs, plusFreqs } = poolFreqs(t, breeds, mix);
  const rng = rngForKey(o.key);
  const genome = founderGenome(t, rng, locusFreqs, plusFreqs);
  const uSex = rng.next();
  const uTreat = rng.next();
  const species: Species = o.breedId === 'donkey' ? 'donkey' : 'horse';
  const total = Object.values(mix).reduce((s, v) => s + v, 0) || 1;
  return {
    uid: o.uid,
    name: o.name ?? '',
    species,
    sex: o.sex ?? (uSex < 0.5 ? 'female' : 'male'),
    breed: Object.keys(mix).length ? Object.fromEntries(Object.entries(mix).map(([k, v]) => [k, v / total])) : { territory_stock: 1 },
    birth_day: o.birthDay,
    sire_uid: null,
    dam_uid: null,
    cross_key: null,
    origin: o.origin ?? { kind: 'founder', papered: false },
    genome,
    training: emptyTraining(),
    condition: freshCondition(),
    bond_xp: 0,
    favourite_treat: TREATS[Math.min(TREATS.length - 1, Math.floor(uTreat * TREATS.length))]!,
    flags: [],
    records: emptyRecords(),
  };
}

const pickWeighted = (rng: Rng, w: Record<string, number>): string => rng.weighted(Object.keys(w), (k) => w[k]!);

export interface WildOptions {
  worldSeed: string | number;
  herdId: string;
  slot: number;
  respawnGeneration: number;
  uid: string;
  /** Today's game day: the horse's age is drawn (6 to 50 game days, an adult). */
  nowDay: number;
  herds?: HerdDef[];
}

/** A wild herd member, fully determined by `wild|{world_seed}|{herd_id}|{slot}|{respawn_generation}`. */
export function createWildHorse(t: GeneticsTables, breeds: BreedsData, o: WildOptions): HorseRecord {
  const herd = (o.herds ?? WILD_HERDS).find((h) => h.id === o.herdId);
  if (!herd) throw new Error(`unknown herd ${o.herdId}`);
  const key = wildKey(o.worldSeed, o.herdId, o.slot, o.respawnGeneration);
  const meta = rngForKey(`${key}|meta`);
  const breedId = pickWeighted(meta, herd.pool);
  const age = meta.range(6, 50);
  // family band: slot 0 is the stallion; bachelor bands are all male; otherwise the founder's own sex draw
  const sex: Sex | undefined = herd.bachelor || o.slot === 0 ? 'male' : undefined;
  return createFounder(t, breeds, {
    uid: o.uid,
    key,
    breedId,
    birthDay: o.nowDay - age,
    origin: { kind: 'wild', herd_id: herd.id, papered: false },
    ...(sex ? { sex } : {}),
  });
}

export interface LegendOptions {
  worldSeed: string | number;
  legendId: string;
  /** Member index (the Lantern Mares have 3). */
  slot?: number;
  respawnGeneration?: number;
  uid: string;
  birthDay: number;
  legends?: LegendDef[];
}

/** Set a trait's G to an exact value (or raise it to a minimum) by flipping randomly chosen slots. */
export function constrainTraitG(g: Genome, ti: number, target: { exact?: number; min?: number }, rng: Rng, lociCount = 10): void {
  let G = traitG(g, ti);
  const want = target.exact ?? Math.max(G, target.min ?? G);
  const slots = Array.from({ length: 2 * lociCount }, (_, k) => k);
  rng.shuffle(slots);
  for (const k of slots) {
    if (G === want) break;
    const bit = polySlot(g.poly[ti]!, k >> 1, (k & 1) as 0 | 1);
    if (G < want && bit === 0) {
      g.poly[ti] = (g.poly[ti]! | (1 << k)) >>> 0;
      G++;
    } else if (G > want && bit === 1) {
      g.poly[ti] = (g.poly[ti]! & ~(1 << k)) >>> 0;
      G--;
    }
  }
}

/** A legendary horse (§h.11): regional-pool founder with the doc's fixed genes, plus genes fixed to keep its look. */
export function createLegendary(t: GeneticsTables, breeds: BreedsData, o: LegendOptions): HorseRecord {
  const def = (o.legends ?? LEGENDS).find((l) => l.id === o.legendId);
  if (!def) throw new Error(`unknown legend ${o.legendId}`);
  const slot = o.slot ?? 0;
  const key = legendKey(o.worldSeed, def.id, slot, o.respawnGeneration ?? 0);
  const h = createFounder(t, breeds, {
    uid: o.uid,
    name: def.members > 1 ? `${def.name} ${['I', 'II', 'III', 'IV', 'V'][slot] ?? slot + 1}` : def.name,
    key,
    breedMix: def.pool,
    birthDay: o.birthDay,
    origin: { kind: 'legendary', bloodline_id: def.id, papered: false },
    ...(def.sex ? { sex: def.sex } : {}),
  });
  setAlleles(t, h.genome, { ...def.look_fixed, ...def.fixed }, def.plain, def.id);
  const prng = rngForKey(`${key}|poly`);
  for (const [trait, target] of Object.entries(def.poly)) constrainTraitG(h.genome, t.traitIndex[trait]!, target, prng);
  return h;
}

function setAlleles(t: GeneticsTables, g: Genome, fixed: Record<string, [string, string]>, plain: string[] = [], who = 'template'): void {
  for (const id of plain) {
    const L = t.locus[id]!;
    const p = plainAllele(t, L);
    partOf(g, L)[L.index] = [p, p];
  }
  for (const [id, pair] of Object.entries(fixed)) {
    const L = t.locus[id];
    if (!L) throw new Error(`${who}: unknown locus ${id}`);
    partOf(g, L)[L.index] = pair.map((a) => {
      const i = L.alleles.indexOf(a);
      if (i < 0) throw new Error(`${who}: unknown allele ${a}`);
      return i;
    }) as AllelePair;
  }
}

/** Set z_env so a trait's genetic score is exactly `score` (given its current G). */
export function setGeneticScore(t: GeneticsTables, g: Genome, trait: string, score: number): void {
  const ti = t.traitIndex[trait]!;
  const tr = t.traits[ti]!;
  g.z_env[ti] = (score / tr.score_points_per_plus_allele - traitG(g, ti)) / tr.environment_sd_allele_units;
}

/**
 * A story horse from a template (`grant_horse(template_id)`, §i.2): breed founder drawn with key `template|{id}`,
 * then fixed genes, polygenic floors, exact scores and markings applied. Same template, same horse.
 */
export function fromTemplate(t: GeneticsTables, breeds: BreedsData, templateId: string, o: { uid: string; nowDay: number; templates?: HorseTemplate[] }): HorseRecord {
  const tpl = (o.templates ?? HORSE_TEMPLATES).find((x) => x.id === templateId);
  if (!tpl) throw new Error(`unknown horse template ${templateId}`);
  const key = `template|${tpl.id}`;
  const h = createFounder(t, breeds, {
    uid: o.uid,
    name: tpl.name,
    key,
    breedId: tpl.breed,
    sex: tpl.sex,
    birthDay: o.nowDay - tpl.age_days,
    origin: { kind: 'reward', papered: tpl.papered },
  });
  setAlleles(t, h.genome, tpl.fixed, tpl.plain, tpl.id);
  const prng = rngForKey(`${key}|poly`);
  for (const [trait, target] of Object.entries(tpl.poly ?? {})) constrainTraitG(h.genome, t.traitIndex[trait]!, target, prng);
  for (const [trait, score] of Object.entries(tpl.scores ?? {})) setGeneticScore(t, h.genome, trait, score);
  if (tpl.face || tpl.legs) {
    const gm = genotypeMap(t, h.genome);
    const rules = t.gen.phenotype_rules;
    const base = colourParts(rules, gm).base;
    const ok: number[] = [];
    for (let w = 0; w <= 100; w += 0.5) {
      const m = markings(rules, gm, base, 'none', w);
      if ((!tpl.face || m.face === tpl.face) && (!tpl.legs || m.legs === tpl.legs)) ok.push(w);
    }
    if (!ok.length) throw new Error(`${tpl.id}: no white_marking score gives face ${tpl.face} legs ${tpl.legs}`);
    setGeneticScore(t, h.genome, 'white_marking', (ok[0]! + ok[ok.length - 1]!) / 2);
  }
  if (tpl.bond_level !== undefined) h.bond_xp = BOND_THRESHOLDS[tpl.bond_level] ?? 0;
  if (tpl.favourite_treat) h.favourite_treat = tpl.favourite_treat as Treat;
  if (tpl.registered_name) h.flags.push(`registered:${tpl.registered_name}`);
  h.flags.push(`template:${tpl.id}`);
  return h;
}
