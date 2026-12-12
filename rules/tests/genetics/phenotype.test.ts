import { describe, expect, it, vi } from 'vitest';
import {
  ageYears,
  coatDisplayName,
  coatPhenotype,
  coatRecipe,
  colourParts,
  COLOUR_LOCI,
  enumerateGenotypes,
  greyStage,
  missingComponents,
  patternParts,
  PATTERN_LOCI,
  phenotypeFromMap,
  producibleIds,
} from '../../src/genetics';
import { T, coats, mk } from './fixture';

// heavy statistical suites: allow time when the whole package runs in parallel
vi.setConfig({ testTimeout: 180000 });

const R = T.gen.phenotype_rules;
const base = { extension: ['extension_black', 'extension_black'], agouti: ['agouti_bay', 'agouti_bay'] } as Record<string, [string, string]>;
const colourOf = (spec: Record<string, [string, string]>) => coatPhenotype(T, mk({ ...base, ...spec }), 0);

describe('genotype to phenotype (§h.3)', () => {
  it('e/e with any agouti is chestnut', () => {
    for (const a of T.locus['agouti']!.genotypes) {
      const al = T.locus['agouti']!.alleles;
      const p = colourOf({ extension: ['extension_red', 'extension_red'], agouti: [al[a[0]]!, al[a[1]]!] });
      expect(p.colour).toBe('chestnut');
    }
  });
  it('base colours: bay, seal brown, black', () => {
    expect(colourOf({}).colour).toBe('bay');
    expect(colourOf({ agouti: ['agouti_seal', 'agouti_black'] }).colour).toBe('seal_brown');
    expect(colourOf({ agouti: ['agouti_black', 'agouti_black'] }).colour).toBe('black');
  });
  it('cream table: Cr/prl -> cream_pearl, prl/prl -> pearl, n/prl hidden, Cr/Cr double', () => {
    expect(colourOf({ cream: ['cream_cream', 'cream_pearl'] }).colour).toBe('cream_pearl_bay');
    expect(colourOf({ cream: ['cream_pearl', 'cream_pearl'] }).colour).toBe('pearl_bay');
    expect(colourOf({ cream: ['cream_none', 'cream_pearl'] }).colour).toBe('bay');
    expect(colourOf({ cream: ['cream_cream', 'cream_cream'] }).colour).toBe('double_cream_bay');
  });
  it('silver on chestnut is invisible; on black it shows', () => {
    expect(colourOf({ extension: ['extension_red', 'extension_red'], silver: ['silver_z', 'silver_none'] }).colour).toBe('chestnut');
    expect(colourOf({ agouti: ['agouti_black', 'agouti_black'], silver: ['silver_z', 'silver_none'] }).colour).toBe('silver_black');
  });
  it('dun and faint primitive marks; colour id part order silver, dun, champagne, cream, base', () => {
    expect(colourOf({ dun: ['dun_nd1', 'dun_nd2'] }).primitive).toBe('faint');
    expect(colourOf({ dun: ['dun_dun', 'dun_nd1'] }).primitive).toBe('none');
    expect(colourOf({ silver: ['silver_z', 'silver_z'], dun: ['dun_dun', 'dun_nd2'], champagne: ['champagne_ch', 'champagne_none'], cream: ['cream_cream', 'cream_none'] }).colour).toBe(
      'silver_dun_champagne_cream_bay',
    );
  });
  it('W hides roan and leopard; SB1/SB1 is sabino_white', () => {
    const p = colourOf({ kit: ['kit_w', 'kit_n'], roan: ['roan_rn', 'roan_rn'], leopard: ['leopard_lp', 'leopard_none'] });
    expect(p.pattern).toBe('dominant_white');
    expect(p.roan).toBe(false);
    expect(colourOf({ kit: ['kit_sb1', 'kit_sb1'], roan: ['roan_rn', 'roan_none'] }).pattern).toBe('sabino_white');
  });
  it('spotting types and whiteness: TO+O+SB1 >= 0.95 -> medicine_hat; TO+O -> tovero; O+SW1 -> overo_mix', () => {
    expect(colourOf({ tobiano: ['tobiano_to', 'tobiano_none'], frame: ['frame_o', 'frame_none'], kit: ['kit_sb1', 'kit_n'] }).pattern).toBe('medicine_hat');
    expect(colourOf({ tobiano: ['tobiano_to', 'tobiano_none'], frame: ['frame_o', 'frame_none'] }).pattern).toBe('tovero');
    expect(colourOf({ frame: ['frame_o', 'frame_none'], splash: ['splash_sw1', 'splash_none'] }).pattern).toBe('overo_mix');
    expect(colourOf({ splash: ['splash_sw1', 'splash_none'], roan: ['roan_rn', 'roan_none'] }).pattern).toBe('splash_roan');
  });
  it('leopard table: PATN1 and the pattern_mod threshold at 50', () => {
    const g = (lp: [string, string], patn: [string, string]) => ({ ...base, leopard: lp, patn1: patn, roan: ['roan_none', 'roan_none'], tobiano: ['tobiano_none', 'tobiano_none'], frame: ['frame_none', 'frame_none'], kit: ['kit_n', 'kit_n'], splash: ['splash_none', 'splash_none'] }) as any;
    const one: [string, string] = ['leopard_lp', 'leopard_none'];
    const two: [string, string] = ['leopard_lp', 'leopard_lp'];
    const yes: [string, string] = ['patn1_patn1', 'patn1_none'];
    const no: [string, string] = ['patn1_none', 'patn1_none'];
    expect(patternParts(R, g(one, yes), 10).pattern).toBe('solid_leopard');
    expect(patternParts(R, g(one, no), 50).pattern).toBe('solid_blanket');
    expect(patternParts(R, g(one, no), 49.99).pattern).toBe('solid_varnish');
    expect(patternParts(R, g(two, yes), 0).pattern).toBe('solid_fewspot');
    expect(patternParts(R, g(two, no), 60).pattern).toBe('solid_snowcap');
    expect(patternParts(R, g(two, no), 10).pattern).toBe('solid_varnish');
    expect(patternParts(R, g(['leopard_none', 'leopard_none'], yes), 90).pattern).toBe('solid');
  });
  it('markings thresholds and pattern minimums (splash -> bald face and socks)', () => {
    const plain = mk({ ...base }, { white_marking: 0 }, { white_marking: 0 });
    const p0 = coatPhenotype(T, plain, 0);
    expect([p0.face, p0.legs]).toEqual(['none', 'none']);
    const splash = coatPhenotype(T, mk({ ...base, splash: ['splash_sw1', 'splash_none'] }, { white_marking: 0 }), 0);
    expect([splash.face, splash.legs]).toEqual(['bald', 'sock']);
    const sab = coatPhenotype(T, mk({ ...base, kit: ['kit_sb1', 'kit_n'] }, { white_marking: 0 }), 0);
    expect([sab.face, sab.legs]).toEqual(['blaze', 'stocking']);
    // m = 0.45 white + 0.10 chestnut = 0.55 -> blaze; legs 0.55 -> sock
    const ch = phenotypeFromMap(R, colourMap({ extension: ['extension_red', 'extension_red'] }), 45, 50, 0);
    expect([ch.face, ch.legs]).toEqual(['blaze', 'sock']);
  });
  it('grey stage thresholds: G/n vs G/G at day 0, 2, 12 and 45 (doc tests day 10 too)', () => {
    const het = { grey: ['grey_g', 'grey_none'] } as any;
    const hom = { grey: ['grey_g', 'grey_g'] } as any;
    expect(ageYears(5)).toBe(3);
    expect(ageYears(45)).toBeCloseTo(15, 12);
    expect([0, 2, 10, 12, 45].map((d) => greyStage(R, het, d))).toEqual(['none', 'greying', 'dapple', 'dapple', 'fleabitten']);
    expect([0, 2, 10, 12, 45].map((d) => greyStage(R, hom, d))).toEqual(['none', 'greying', 'dapple', 'light', 'white']);
    expect(greyStage(R, { grey: ['grey_none', 'grey_none'] } as any, 45)).toBe('none');
  });
  it('sheen/sheen is metallic', () => {
    expect(colourOf({ sheen: ['sheen_r', 'sheen_r'] }).finish).toBe('metallic');
    expect(colourOf({ sheen: ['sheen_r', 'sheen_n'] }).finish).toBe('matte');
  });
  it('exhaustive: producible colour and pattern sets equal coats.json ids (140 and 98)', () => {
    const { colours, patterns } = producibleIds(T);
    expect([...colours].sort()).toEqual(coats.colours.map((c) => c.id).sort());
    expect([...patterns].sort()).toEqual(coats.patterns.map((p) => p.id).sort());
    expect(colours.size).toBe(140);
    expect(patterns.size).toBe(98);
  });
  it('every colour-locus and pattern-locus genotype maps to exactly one valid component', () => {
    let n = 0;
    for (const g of enumerateGenotypes(T, COLOUR_LOCI)) {
      expect(coats.colours.some((c) => c.id === colourParts(R, g).colour)).toBe(true);
      n++;
    }
    expect(n).toBe(3 * 6 * 6 * 6 * 3 * 3);
    let m = 0;
    for (const g of enumerateGenotypes(T, PATTERN_LOCI)) {
      for (const pm of [0, 49.9, 50, 100]) expect(coats.patterns.some((p) => p.id === patternParts(R, g, pm).pattern)).toBe(true);
      m++;
    }
    expect(m).toBe(3 * 3 * 3 * 10 * 3 * 3 * 3);
  });
  it('coat.json genetic_basis agrees with the colour rules', () => {
    for (const c of coats.colours) {
      const gb = c.genetic_basis;
      const parts = [gb.silver_visible ? 'silver' : '', gb.dun ? 'dun' : '', gb.champagne ? 'champagne' : '', gb.cream_state !== 'none' ? gb.cream_state : '', gb.base].filter(Boolean);
      expect(parts.join('_')).toBe(c.id);
    }
  });
  it('display names and renderer recipe', () => {
    const name = (spec: Record<string, [string, string]>, day = 0) => coatDisplayName(coats, coatPhenotype(T, mk({ ...base, ...spec }), day));
    expect(name({ cream: ['cream_cream', 'cream_none'] })).toBe('Buckskin');
    expect(name({ extension: ['extension_red', 'extension_red'], roan: ['roan_rn', 'roan_none'] })).toBe('Red Roan');
    expect(name({ agouti: ['agouti_black', 'agouti_black'], tobiano: ['tobiano_to', 'tobiano_to'] })).toBe('Black Tobiano');
    expect(name({ kit: ['kit_w', 'kit_n'] })).toBe('Dominant White (on Bay)');
    expect(name({ grey: ['grey_g', 'grey_none'] }, 2)).toBe('Greying (born Bay)');
    const p = coatPhenotype(T, mk({ ...base, grey: ['grey_g', 'grey_none'] }), 45);
    expect(coatDisplayName(coats, p)).toBe('Flea-bitten Grey');
    expect(coatDisplayName(coats, p, { book: true })).toBe('Flea-bitten Grey (born Bay)');
    expect(name({ sheen: ['sheen_r', 'sheen_r'], dun: ['dun_dun', 'dun_dun'], cream: ['cream_cream', 'cream_none'] })).toBe('Dunskin, metallic');
    const r = coatRecipe(coats, coatPhenotype(T, mk(base), 0));
    expect(r.render_order).toEqual(coats.render_order);
    expect(r.colour.id).toBe('bay');
    expect((r.colour.recipe as any).body_hex).toMatch(/^#/);
    expect(missingComponents(coats, coatPhenotype(T, mk(base), 0))).toEqual([]);
  });
});

function colourMap(spec: Record<string, [string, string]>) {
  const g: Record<string, [string, string]> = {};
  for (const L of T.loci) g[L.id] = [L.alleles[0]!, L.alleles[0]!];
  Object.assign(g, { extension: ['extension_black', 'extension_black'], agouti: ['agouti_bay', 'agouti_bay'], cream: ['cream_none', 'cream_none'], dun: ['dun_nd2', 'dun_nd2'], kit: ['kit_n', 'kit_n'] }, spec);
  return g;
}
