/**
 * Genotype -> coat phenotype (design/horses.md §h.3, §h.4; genetics.json phenotype_rules).
 * A port of colour_parts / pattern_parts / markings / grey_stage in tools/horse_genetics_check.py.
 * Every genotype maps to exactly one key `colour|pattern|face|legs|primitive|grey|finish`, each part an id in coats.json.
 */
import type { CoatsData, GeneticsData, GeneticsTables } from './data';
import { genotypeMap, type Genome, type GenotypeMap } from './genome';
import { geneticScore } from './polygenic';

type Rules = GeneticsData['phenotype_rules'];

export interface CoatPhenotype {
  colour: string;
  pattern: string;
  face: string;
  legs: string;
  primitive: string;
  grey: string;
  finish: string;
  /** The factorised phenotype key. */
  key: string;
  /** Intermediate results, useful to UIs and inference. */
  base: 'chestnut' | 'bay' | 'seal_brown' | 'black';
  cream_state: string;
  spotting: string;
  roan: boolean;
  leopard: string;
}

const has = (g: GenotypeMap, locus: string, allele: string) => g[locus]![0] === allele || g[locus]![1] === allele;
const count = (g: GenotypeMap, locus: string, allele: string) => (g[locus]![0] === allele ? 1 : 0) + (g[locus]![1] === allele ? 1 : 0);

export function colourParts(rules: Rules, g: GenotypeMap): { colour: string; base: CoatPhenotype['base']; primitive: string; cream_state: string } {
  let base: CoatPhenotype['base'];
  if (!has(g, 'extension', 'extension_black')) base = 'chestnut';
  else if (has(g, 'agouti', 'agouti_bay')) base = 'bay';
  else if (has(g, 'agouti', 'agouti_seal')) base = 'seal_brown';
  else base = 'black';
  const cr = count(g, 'cream', 'cream_cream');
  const prl = count(g, 'cream', 'cream_pearl');
  const row = rules.cream_states.find((r) => r.cream_count === cr && r.pearl_count === prl);
  if (!row) throw new Error(`no cream state for Cr x${cr} prl x${prl}`);
  const dun = has(g, 'dun', 'dun_dun');
  const primitive = !dun && has(g, 'dun', 'dun_nd1') ? 'faint' : 'none';
  const ch = has(g, 'champagne', 'champagne_ch');
  const silver = has(g, 'silver', 'silver_z') && base !== 'chestnut';
  const parts: string[] = [];
  if (silver) parts.push('silver');
  if (dun) parts.push('dun');
  if (ch) parts.push('champagne');
  if (row.state !== 'none') parts.push(row.state);
  parts.push(base);
  return { colour: parts.join('_'), base, primitive, cream_state: row.state };
}

const SPOT_GENES: [string, string, string][] = [
  ['tobiano', 'tobiano_to', 'tobiano'],
  ['frame', 'frame_o', 'frame'],
  ['kit', 'kit_sb1', 'sabino'],
  ['splash', 'splash_sw1', 'splash'],
];

/** Whiteness = sum of per-copy spotting weights (genetics.json spotting.weights). */
export function whiteness(rules: Rules, g: GenotypeMap): number {
  const w = rules.spotting.weights;
  let s = 0;
  for (const [loc, al] of SPOT_GENES) s += (w[al] ?? 0) * count(g, loc, al);
  return s + (w['kit_w20'] ?? 0) * count(g, 'kit', 'kit_w20');
}

export function patternParts(rules: Rules, g: GenotypeMap, patternModScore: number): { pattern: string; spotting: string; roan: boolean; leopard: string } {
  if (has(g, 'kit', 'kit_w')) return { pattern: 'dominant_white', spotting: 'dominant_white', roan: false, leopard: 'none' };
  if (count(g, 'kit', 'kit_sb1') === 2) return { pattern: 'sabino_white', spotting: 'sabino_white', roan: false, leopard: 'none' };
  const present = SPOT_GENES.filter(([loc, al]) => has(g, loc, al)).map(([, , name]) => name);
  let spotting: string;
  if (present.length === 0) spotting = 'none';
  else if (present.length === 1) spotting = present[0]!;
  else if (whiteness(rules, g) >= 0.95) spotting = 'medicine_hat';
  else if (present.includes('tobiano')) spotting = 'tovero';
  else spotting = 'overo_mix';
  const roan = has(g, 'roan', 'roan_rn');
  const lp = count(g, 'leopard', 'leopard_lp');
  const patn = has(g, 'patn1', 'patn1_patn1');
  let leopard = 'none';
  if (lp === 1) leopard = patn ? 'leopard' : patternModScore >= 50 ? 'blanket' : 'varnish';
  else if (lp === 2) leopard = patn ? 'fewspot' : patternModScore >= 50 ? 'snowcap' : 'varnish';
  const parts = [spotting === 'none' ? 'solid' : spotting];
  if (roan) parts.push('roan');
  if (leopard !== 'none') parts.push(leopard);
  return { pattern: parts.join('_'), spotting, roan, leopard };
}

export function markingScore(g: GenotypeMap, base: string, whiteMarkingScore: number): number {
  return (
    whiteMarkingScore / 100 +
    0.25 * count(g, 'kit', 'kit_sb1') +
    0.12 * count(g, 'kit', 'kit_w20') +
    0.08 * count(g, 'splash', 'splash_sw1') +
    (base === 'chestnut' ? 0.1 : 0)
  );
}

export function markings(rules: Rules, g: GenotypeMap, base: string, spotting: string, whiteMarkingScore: number): { face: string; legs: string } {
  const m = markingScore(g, base, whiteMarkingScore);
  const mk = rules.markings;
  let face = mk.face_thresholds.find(([thr]) => m < thr)![1];
  let legs = mk.leg_thresholds.find(([thr]) => m < thr)![1];
  const mins = mk.pattern_minimums[spotting] ?? {};
  if (mins.face && mk.face_order.indexOf(mins.face) > mk.face_order.indexOf(face)) face = mins.face;
  if (mins.legs && mk.leg_order.indexOf(mins.legs) > mk.leg_order.indexOf(legs)) legs = mins.legs;
  return { face, legs };
}

/** Horse years from game days: 0.6 per day to day 5 (3 years), then 0.3 per day (§h.4). */
export const ageYears = (day: number): number => (day <= 5 ? day * 0.6 : 3 + (day - 5) * 0.3);

export function greyStage(rules: Rules, g: GenotypeMap, ageDays: number): string {
  const gc = count(g, 'grey', 'grey_g');
  if (gc === 0) return 'none';
  const gr = rules.grey;
  const yrs = ageYears(ageDays);
  const mult = gc === 2 ? gr.homozygous_threshold_mult : 1;
  const n = gr.thresholds_years_heterozygous.filter((thr) => thr * mult <= yrs).length;
  let stage = gr.stage_ids[n]!;
  if (gc === 2 && gr.stage_ids.indexOf(stage) > gr.stage_ids.indexOf(gr.homozygous_max_stage)) stage = gr.homozygous_max_stage;
  return stage;
}

/** Phenotype from a readable genotype map plus the two polygenic scores it needs. */
export function phenotypeFromMap(rules: Rules, g: GenotypeMap, whiteMarkingScore: number, patternModScore: number, ageDays: number): CoatPhenotype {
  const c = colourParts(rules, g);
  const p = patternParts(rules, g, patternModScore);
  const m = markings(rules, g, c.base, p.spotting, whiteMarkingScore);
  const grey = greyStage(rules, g, ageDays);
  const finish = count(g, 'sheen', 'sheen_r') === 2 ? 'metallic' : 'matte';
  const key = [c.colour, p.pattern, m.face, m.legs, c.primitive, grey, finish].join('|');
  return { colour: c.colour, pattern: p.pattern, face: m.face, legs: m.legs, primitive: c.primitive, grey, finish, key, base: c.base, cream_state: c.cream_state, spotting: p.spotting, roan: p.roan, leopard: p.leopard };
}

/** The coat of a horse at an age (game days since birth). Age 0 gives the birth coat the pedigree book records. */
export function coatPhenotype(t: GeneticsTables, g: Genome, ageDays: number): CoatPhenotype {
  return phenotypeFromMap(t.gen.phenotype_rules, genotypeMap(t, g), geneticScore(t, g, 'white_marking'), geneticScore(t, g, 'pattern_mod'), ageDays);
}

// ------------------------------------------------------------------ names and renderer recipes

export interface CoatIndex {
  colours: Record<string, CoatsData['colours'][number]>;
  patterns: Record<string, CoatsData['patterns'][number]>;
  face: Record<string, CoatsData['face_markings'][number]>;
  legs: Record<string, CoatsData['leg_markings'][number]>;
  primitive: Record<string, CoatsData['primitive_marks'][number]>;
  grey: Record<string, CoatsData['grey_stages'][number]>;
  finish: Record<string, CoatsData['finishes'][number]>;
}
const coatIdx = new WeakMap<CoatsData, CoatIndex>();
export function indexCoats(coats: CoatsData): CoatIndex {
  let c = coatIdx.get(coats);
  if (!c) {
    const by = <T extends { id: string }>(xs: T[]) => Object.fromEntries(xs.map((x) => [x.id, x])) as Record<string, T>;
    c = {
      colours: by(coats.colours),
      patterns: by(coats.patterns),
      face: by(coats.face_markings),
      legs: by(coats.leg_markings),
      primitive: by(coats.primitive_marks),
      grey: by(coats.grey_stages),
      finish: by(coats.finishes),
    };
    coatIdx.set(coats, c);
  }
  return c;
}

/** Component ids of a phenotype that are missing from coats.json (empty = fully valid). */
export function missingComponents(coats: CoatsData, p: Pick<CoatPhenotype, 'colour' | 'pattern' | 'face' | 'legs' | 'primitive' | 'grey' | 'finish'>): string[] {
  const c = indexCoats(coats);
  const out: string[] = [];
  if (!c.colours[p.colour]) out.push(`colour:${p.colour}`);
  if (!c.patterns[p.pattern]) out.push(`pattern:${p.pattern}`);
  if (!c.face[p.face]) out.push(`face:${p.face}`);
  if (!c.legs[p.legs]) out.push(`legs:${p.legs}`);
  if (!c.primitive[p.primitive]) out.push(`primitive:${p.primitive}`);
  if (!c.grey[p.grey]) out.push(`grey:${p.grey}`);
  if (!c.finish[p.finish]) out.push(`finish:${p.finish}`);
  return out;
}

/**
 * Display name per coats.json display_rules: "[grey prefix] {colour or roan colour} [leopard] [spotting]";
 * dominant_white and sabino_white read "{pattern} (on {colour})"; ", metallic" suffix.
 * `book: true` adds "(born {colour})" for the late grey stages (the pedigree book's form).
 */
export function coatDisplayName(coats: CoatsData, p: CoatPhenotype, opts: { book?: boolean } = {}): string {
  const c = indexCoats(coats);
  const colourName = c.colours[p.colour]?.display_name ?? p.colour;
  const suffix = p.finish === 'metallic' ? ', metallic' : '';
  if (p.spotting === 'dominant_white' || p.spotting === 'sabino_white') {
    return `${c.patterns[p.pattern]?.display_name ?? p.pattern} (on ${colourName})${suffix}`;
  }
  const roanNames = coats.display_rules.roan_colour_names;
  let body = p.roan ? (roanNames[p.colour] ?? (roanNames['otherwise'] ?? '{colour} Roan').replace('{colour}', colourName)) : colourName;
  if (p.grey !== 'none') {
    const greyName = c.grey[p.grey]?.display_name ?? p.grey;
    const late = p.grey === 'light' || p.grey === 'white' || p.grey === 'fleabitten';
    const born = `(born ${colourName})`;
    body = late ? (opts.book ? `${greyName}${p.roan ? ' Roan' : ''} ${born}` : `${greyName}${p.roan ? ' Roan' : ''}`) : `${greyName} ${born}`;
  }
  const parts = [body];
  if (p.leopard !== 'none') parts.push(c.patterns[`solid_${p.leopard}`]?.display_name ?? p.leopard);
  if (p.spotting !== 'none') parts.push(c.patterns[p.spotting]?.display_name ?? p.spotting);
  return parts.join(' ') + suffix;
}

/** Everything a renderer needs: the layer order and each component's recipe, passed through from coats.json. */
export interface CoatRecipe {
  key: string;
  render_order: string[];
  colour: CoatsData['colours'][number];
  pattern: CoatsData['patterns'][number];
  face: CoatsData['face_markings'][number];
  legs: CoatsData['leg_markings'][number];
  primitive: CoatsData['primitive_marks'][number];
  grey: CoatsData['grey_stages'][number];
  finish: CoatsData['finishes'][number];
  render_notes?: Record<string, unknown>;
}

export function coatRecipe(coats: CoatsData, p: CoatPhenotype): CoatRecipe {
  const c = indexCoats(coats);
  const missing = missingComponents(coats, p);
  if (missing.length) throw new Error(`phenotype ${p.key} has components missing from coats.json: ${missing.join(', ')}`);
  return {
    key: p.key,
    render_order: coats.render_order,
    colour: c.colours[p.colour]!,
    pattern: c.patterns[p.pattern]!,
    face: c.face[p.face]!,
    legs: c.legs[p.legs]!,
    primitive: c.primitive[p.primitive]!,
    grey: c.grey[p.grey]!,
    finish: c.finish[p.finish]!,
    ...(coats.render_notes ? { render_notes: coats.render_notes } : {}),
  };
}

// ------------------------------------------------------------------ exhaustive enumeration (checker section 1)

/** Every unordered genotype combination over some loci, as readable maps. */
export function* enumerateGenotypes(t: GeneticsTables, lociIds: string[]): Generator<Record<string, [string, string]>> {
  const L = lociIds.map((id) => t.locus[id]!);
  const idx = L.map(() => 0);
  for (;;) {
    const m: Record<string, [string, string]> = {};
    L.forEach((l, i) => {
      const [a, b] = l.genotypes[idx[i]!]!;
      m[l.id] = [l.alleles[a]!, l.alleles[b]!];
    });
    yield m;
    let k = 0;
    while (k < L.length) {
      idx[k]!++;
      if (idx[k]! < L[k]!.genotypes.length) break;
      idx[k] = 0;
      k++;
    }
    if (k === L.length) return;
  }
}

export const COLOUR_LOCI = ['extension', 'agouti', 'cream', 'dun', 'champagne', 'silver'];
export const PATTERN_LOCI = ['roan', 'tobiano', 'frame', 'kit', 'splash', 'leopard', 'patn1'];

/** True when the genotype map hits a non-viable combination (O/O, W/W). */
export function nonViableId(gen: GeneticsData, g: Partial<GenotypeMap>): string | null {
  for (const nv of gen.non_viable) {
    let all = true;
    for (const [loc, pair] of Object.entries(nv.genotype)) {
      const have = g[loc];
      if (!have) {
        all = false;
        break;
      }
      const a = [...have].sort().join('/');
      const b = [...pair].sort().join('/');
      if (a !== b) {
        all = false;
        break;
      }
    }
    if (all) return nv.id;
  }
  return null;
}

/** All colour ids and pattern ids the rules can produce (viable genotypes only), as the checker computes them. */
export function producibleIds(t: GeneticsTables): { colours: Set<string>; patterns: Set<string> } {
  const rules = t.gen.phenotype_rules;
  const colours = new Set<string>();
  for (const g of enumerateGenotypes(t, COLOUR_LOCI)) colours.add(colourParts(rules, g).colour);
  const patterns = new Set<string>();
  for (const g of enumerateGenotypes(t, PATTERN_LOCI)) {
    if (nonViableId(t.gen, g)) continue;
    patterns.add(patternParts(rules, g, 10).pattern);
    patterns.add(patternParts(rules, g, 90).pattern);
  }
  return { colours, patterns };
}
