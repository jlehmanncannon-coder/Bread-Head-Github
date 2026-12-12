import { describe, expect, it, vi } from 'vitest';
import {
  coatPhenotype,
  cross,
  crossKey,
  drawConception,
  founderGenome,
  genotypeKey,
  genotypeMap,
  missingComponents,
  nonViableId,
  pairAt,
  poolFreqs,
  punnett,
  rngForKey,
  trueForecast,
  type Genome,
} from '../../src/genetics';
import { T, breeds, coats, mk } from './fixture';

// heavy statistical suites: allow time when the whole package runs in parallel
vi.setConfig({ testTimeout: 180000 });

const al = (locus: string, a: string) => T.locus[locus]!.alleles.indexOf(a);

describe('checker port: random crosses map to valid coats', () => {
  it('20,000 random crosses over a growing multi-generation population: every viable foal maps to exactly one valid coat', () => {
    const rng = rngForKey('founders|check');
    const pop: Genome[] = [];
    for (let i = 0; i < 400; i++) {
      if (i % 2) {
        const b = breeds.breeds[i % breeds.breeds.length]!;
        const { locusFreqs, plusFreqs } = poolFreqs(T, breeds, { [b.id]: 1 });
        pop.push(founderGenome(T, rng, locusFreqs, plusFreqs));
      } else pop.push(founderGenome(T, rng, null));
    }
    const colours = new Set<string>();
    const patterns = new Set<string>();
    const keys = new Set<string>();
    const dnt: Record<string, number> = {};
    let bad = 0;
    const N = 20000;
    for (let i = 0; i < N; i++) {
      const s = pop[Math.floor(rng.next() * pop.length)]!;
      const d = pop[Math.floor(rng.next() * pop.length)]!;
      const r = cross(T, s, d, `cross|check|${i}`);
      if (r.outcome === 'did_not_take') {
        expect(r.reason).toBe('non_viable');
        dnt[r.non_viable_id!] = (dnt[r.non_viable_id!] ?? 0) + 1;
        expect(['lethal_white_overo', 'dominant_white_homozygote']).toContain(r.non_viable_id);
        continue;
      }
      const p = coatPhenotype(T, r.genome, rng.next() * 120);
      const miss = missingComponents(coats, p);
      if (miss.length) bad++;
      expect(p.key.split('|').length).toBe(7);
      keys.add(p.key);
      colours.add(p.colour);
      patterns.add(p.pattern);
      if (i % 3 === 0) pop[Math.floor(rng.next() * pop.length)] = r.genome;
    }
    // reported in the area README / final report
    console.log(`checker port: viable=${N - Object.values(dnt).reduce((a, b) => a + b, 0)} did_not_take=${JSON.stringify(dnt)} keys=${keys.size} colours=${colours.size}/140 patterns=${patterns.size}/98 unmapped=${bad}`);
    expect(bad).toBe(0);
    expect(patterns.size).toBe(98);
    expect(colours.size).toBeGreaterThan(125);
  });
});

// ---------------------------------------------------------------- worked examples (§h.12)

const EX = {
  A: {
    sire: mk({ extension: ['extension_black', 'extension_red'], agouti: ['agouti_bay', 'agouti_black'], cream: ['cream_cream', 'cream_none'] }),
    dam: mk({ extension: ['extension_red', 'extension_red'], agouti: ['agouti_bay', 'agouti_black'], cream: ['cream_cream', 'cream_none'] }),
    comp: 'colour' as const,
    expected: { cream_chestnut: 1 / 4, cream_bay: 3 / 16, chestnut: 1 / 8, double_cream_chestnut: 1 / 8, bay: 3 / 32, double_cream_bay: 3 / 32, cream_black: 1 / 16, black: 1 / 32, double_cream_black: 1 / 32 },
  },
  B: {
    sire: mk({ agouti: ['agouti_bay', 'agouti_bay'], tobiano: ['tobiano_to', 'tobiano_none'], frame: ['frame_o', 'frame_none'] }),
    dam: mk({ extension: ['extension_red', 'extension_red'], frame: ['frame_o', 'frame_none'] }),
    comp: 'pattern' as const,
    expected: { __did_not_take: 1 / 4, frame: 1 / 4, tovero: 1 / 4, tobiano: 1 / 8, solid: 1 / 8 },
  },
  C: {
    sire: mk({ extension: ['extension_red', 'extension_red'], cream: ['cream_cream', 'cream_none'] }),
    dam: mk({ extension: ['extension_red', 'extension_red'], cream: ['cream_pearl', 'cream_none'] }),
    comp: 'colour' as const,
    expected: { chestnut: 1 / 2, cream_chestnut: 1 / 4, cream_pearl_chestnut: 1 / 4 },
  },
  D: {
    sire: mk({ leopard: ['leopard_lp', 'leopard_none'], patn1: ['patn1_patn1', 'patn1_none'] }, { pattern_mod: 0 }),
    dam: mk({ leopard: ['leopard_lp', 'leopard_none'] }, { pattern_mod: 0 }),
    comp: 'pattern' as const,
    expected: { solid: 1 / 4, solid_leopard: 1 / 4, solid_varnish: 3 / 8, solid_fewspot: 1 / 8 },
  },
};

describe('worked examples A to D (§h.12)', () => {
  for (const [name, ex] of Object.entries(EX)) {
    it(`Example ${name}: 40,000 seeded crosses within +-0.015 of the stated odds`, () => {
      const N = 40000;
      const seen: Record<string, number> = {};
      for (let i = 0; i < N; i++) {
        const r = cross(T, ex.sire, ex.dam, `example|${name}|${i}`);
        const k = r.outcome === 'foal' ? coatPhenotype(T, r.genome, 0)[ex.comp] : '__did_not_take';
        seen[k] = (seen[k] ?? 0) + 1;
      }
      for (const [k, p] of Object.entries(ex.expected)) expect(Math.abs((seen[k] ?? 0) / N - p)).toBeLessThan(0.015);
      for (const [k, n] of Object.entries(seen)) if (!(k in ex.expected)) expect(n / N).toBeLessThan(0.002); // mutation outliers only
    });
    it(`Example ${name}: exact enumeration equals the stated odds`, () => {
      const f = trueForecast(T, coats, ex.sire, ex.dam);
      const table = ex.comp === 'colour' ? f.colour : f.pattern;
      const exp = ex.expected as Record<string, number>;
      const live = 1 - (exp['__did_not_take'] ?? 0);
      expect(f.p_did_not_take).toBeCloseTo(exp['__did_not_take'] ?? 0, 9);
      // Example D's "low modifier" leaves a ~5e-9 chance of a blanket/snowcap from the environment draw
      const rows = table.filter((r) => r.p > 1e-6);
      for (const row of rows) expect(row.p * live).toBeCloseTo(exp[row.id] ?? -1, 6);
      expect(rows.length).toBe(Object.keys(exp).filter((k) => k !== '__did_not_take').length);
    });
  }
  it('Example B in the forecast screen: 25% did not take; of live foals frame 1/3, tovero 1/3, tobiano 1/6, solid 1/6, all bay', () => {
    const f = trueForecast(T, coats, EX.B.sire, EX.B.dam);
    expect(f.p_did_not_take).toBeCloseTo(0.25, 12);
    expect(f.did_not_take_known).toBe(true);
    const by = Object.fromEntries(f.pattern.map((r) => [r.id, r.p]));
    expect(by['frame']).toBeCloseTo(1 / 3, 12);
    expect(by['tovero']).toBeCloseTo(1 / 3, 12);
    expect(by['tobiano']).toBeCloseTo(1 / 6, 12);
    expect(f.colour).toEqual([{ id: 'bay', name: 'Bay', p: 1 }]);
    expect(f.outcomes.reduce((s, r) => s + r.p, 0)).toBeCloseTo(1, 12);
    expect(f.coat.map((c) => c.name)).toContain('Bay Frame Overo');
  });
});

describe('Mendelian ratios and hidden carriers', () => {
  const sample = (s: Genome, d: Genome, locus: string, N = 40000, tag = 'm') => {
    const c: Record<string, number> = {};
    for (let i = 0; i < N; i++) {
      const r = drawConception(T, s, d, `${tag}|${locus}|${i}`);
      const k = genotypeKey(pairAt(T, r.genome, locus));
      c[k] = (c[k] ?? 0) + 1 / N;
    }
    return c;
  };
  it('heterozygote x heterozygote is 1:2:1, testcross 1:1 (sampled and by Punnett)', () => {
    const het = mk({ extension: ['extension_black', 'extension_red'] });
    const rec = mk({ extension: ['extension_red', 'extension_red'] });
    const c = sample(het, het, 'extension');
    expect(c['0/0']).toBeCloseTo(0.25, 1);
    expect(Math.abs(c['0/0']! - 0.25)).toBeLessThan(0.01);
    expect(Math.abs(c['0/1']! - 0.5)).toBeLessThan(0.01);
    expect(Math.abs(c['1/1']! - 0.25)).toBeLessThan(0.01);
    const tc = sample(het, rec, 'extension', 40000, 'tc');
    expect(Math.abs(tc['0/1']! - 0.5)).toBeLessThan(0.01);
    expect(punnett(T, 'extension', [0, 1], [0, 1])).toEqual({ '0/0': 0.25, '0/1': 0.5, '1/1': 0.25 });
    expect(punnett(T, 'kit', [al('kit', 'kit_w'), al('kit', 'kit_sb1')], [al('kit', 'kit_n'), al('kit', 'kit_w20')])).toEqual({ '0/1': 0.25, '0/2': 0.25, '1/3': 0.25, '2/3': 0.25 });
  });
  it('carriers look like non-carriers; two carriers give 1/4 expression (e, pearl, wobble)', () => {
    const bayHet = mk({ agouti: ['agouti_bay', 'agouti_bay'], extension: ['extension_black', 'extension_red'] });
    const bayHom = mk({ agouti: ['agouti_bay', 'agouti_bay'] });
    expect(coatPhenotype(T, bayHet, 0).key).toBe(coatPhenotype(T, bayHom, 0).key);
    const f = trueForecast(T, coats, bayHet, bayHet);
    expect(f.colour.find((r) => r.id === 'chestnut')!.p).toBeCloseTo(0.25, 12);
    const prl = mk({ cream: ['cream_none', 'cream_pearl'] });
    expect(coatPhenotype(T, prl, 0).colour).toBe('black');
    expect(trueForecast(T, coats, prl, prl).colour.find((r) => r.id === 'pearl_black')!.p).toBeCloseTo(0.25, 12);
    const wob = mk({ wobble: ['wobble_n', 'wobble_r'] });
    const fw = trueForecast(T, coats, wob, wob).specials.find((s) => s.id === 'wobble')!;
    expect(fw.p_expressed).toBeCloseTo(0.25, 12);
    expect(fw.p_carrier).toBeCloseTo(0.5, 12);
    // PATN1 is invisible without LP but transmits
    const patn = mk({ patn1: ['patn1_patn1', 'patn1_patn1'] });
    expect(coatPhenotype(T, patn, 0).pattern).toBe('solid');
    const lp = mk({ leopard: ['leopard_lp', 'leopard_lp'] }, { pattern_mod: 0 });
    expect(trueForecast(T, coats, patn, lp).pattern).toEqual([{ id: 'solid_leopard', name: 'Leopard', p: 1 }]);
  });
});

describe('lethal combinations are "did not take", never a foal', () => {
  it('O/n x O/n and W/n x W/n: no foal is ever O/O or W/W; about 1/4 did not take', () => {
    const O = mk({ frame: ['frame_o', 'frame_none'] });
    const W = mk({ kit: ['kit_w', 'kit_n'] });
    for (const [g, locus, lethal] of [
      [O, 'frame', 'frame_o'],
      [W, 'kit', 'kit_w'],
    ] as const) {
      let dnt = 0;
      const N = 8000;
      for (let i = 0; i < N; i++) {
        const r = cross(T, g, g, `lethal|${locus}|${i}`);
        if (r.outcome === 'foal') {
          const p = genotypeMap(T, r.genome)[locus]!;
          expect(p[0] === lethal && p[1] === lethal).toBe(false);
          expect(nonViableId(T.gen, genotypeMap(T, r.genome))).toBeNull();
        } else {
          dnt++;
          expect(r).not.toHaveProperty('genome');
        }
      }
      expect(Math.abs(dnt / N - 0.25)).toBeLessThan(0.02);
    }
  });
});

describe('seeding: the dice are cast when the pairing is chosen (§h.10)', () => {
  const s = founderGenome(T, rngForKey('det|s'), null);
  const d = founderGenome(T, rngForKey('det|d'), null);
  it('same pairing and attempt index -> same foal, always (also through JSON)', () => {
    const k = crossKey('save42', 'h_1', 'h_2', 3);
    const a = cross(T, s, d, k, { pConception: 0.8, damTreat: 'apple' });
    const b = cross(T, JSON.parse(JSON.stringify(s)), JSON.parse(JSON.stringify(d)), k, { pConception: 0.8, damTreat: 'apple' });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
  it('a different attempt index can give a different foal', () => {
    const keys = new Set<string>();
    for (let n = 0; n < 10; n++) {
      const r = drawConception(T, s, d, crossKey('save42', 'h_1', 'h_2', n));
      keys.add(JSON.stringify(r.genome));
    }
    expect(keys.size).toBe(10);
  });
  it('the foal genome does not depend on fertility: conception only decides whether it happens', () => {
    const k = crossKey('save42', 'h_1', 'h_2', 0);
    const lo = drawConception(T, s, d, k);
    const r = cross(T, s, d, k, { pConception: 1 });
    if (r.outcome === 'foal') expect(r.genome).toEqual(lo.genome);
    const no = cross(T, s, d, k, { pConception: lo.u_conceive });
    expect(no.outcome === 'did_not_take' && no.reason === 'no_conception').toBe(true);
  });
});

describe('mutation (§h.6)', () => {
  it('coat 5e-5, special 5e-4 per gamete and polygenic 2e-3 per slot, within 3 SD over 1M gametes', () => {
    // every coat locus away from its mutation target; specials N/N
    const parent = mk({
      extension: ['extension_black', 'extension_black'],
      agouti: ['agouti_bay', 'agouti_bay'],
      dun: ['dun_dun', 'dun_dun'],
      cream: ['cream_none', 'cream_none'],
    });
    const crosses = 500000;
    let coat = 0;
    let special = 0;
    let poly = 0;
    for (let i = 0; i < crosses; i++) {
      for (const m of drawConception(T, parent, parent, `mut|${i}`).mutations) {
        if (m.kind === 'coat') coat++;
        else if (m.kind === 'special') special++;
        else poly++;
      }
    }
    const gametes = 2 * crosses;
    const check = (n: number, trials: number, p: number) => expect(Math.abs(n - trials * p)).toBeLessThan(3 * Math.sqrt(trials * p * (1 - p)));
    check(coat, gametes * 14, 5e-5);
    check(special, gametes * 7, 5e-4);
    check(poly, crosses * 13 * 10 * 2, 2e-3);
  }, 120000);
  it('a visible coat mutation flags the foal as a sport', () => {
    const p = mk({ kit: ['kit_n', 'kit_n'] });
    let found = 0;
    for (let i = 0; i < 400000 && found < 3; i++) {
      const d = drawConception(T, p, p, `sport|${i}`);
      if (!d.mutations.some((m) => m.kind === 'coat')) continue;
      const r = cross(T, p, p, `sport|${i}`);
      if (r.outcome === 'foal' && r.mutations.some((m) => m.locus === 'kit')) {
        expect(r.sport).toBe(true);
        expect(coatPhenotype(T, r.genome, 0).pattern).toBe('dominant_white');
        found++;
      }
    }
    expect(found).toBeGreaterThan(0);
  }, 60000);
});
