import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Rng } from '../../src/core';
import { coatPhenotype, cross, drawConception, fnv1a32, founderGenome, genotypeMap, nonViableId, poolFreqs, rngForKey } from '../../src/genetics';
import { T, breeds, fromGolden } from './fixture';

// heavy statistical suites: allow time when the whole package runs in parallel
vi.setConfig({ testTimeout: 180000 });

/** Golden vectors produced by tools/horse_genetics_check.py (see fixtures/python_golden.json). */
const golden = JSON.parse(readFileSync(resolve(__dirname, 'fixtures/python_golden.json'), 'utf8'));

describe('parity with tools/horse_genetics_check.py', () => {
  it('fnv1a32 known answers, including fnv1a32("abc") = 0x1A47E90B and UTF-8 keys', () => {
    expect(fnv1a32('abc')).toBe(0x1a47e90b);
    for (const [s, h] of Object.entries(golden.fnv as Record<string, number>)) expect(fnv1a32(s)).toBe(h);
  });

  it('mulberry32 first 5 outputs for seed 1 and Box-Muller gaussians', () => {
    const r = new Rng(1);
    expect([1, 2, 3, 4, 5].map(() => r.next())).toEqual(golden.mulberry_seed1);
    const g = rngForKey('gauss');
    golden.gauss.forEach((v: number) => expect(g.gaussian()).toBeCloseTo(v, 12));
  });

  it('founder genomes from breed tables match the Python founder() draw for draw', () => {
    for (const f of golden.founders) {
      const { locusFreqs, plusFreqs } = poolFreqs(T, breeds, { [f.breed]: 1 });
      const g = founderGenome(T, rngForKey(f.key), locusFreqs, plusFreqs);
      const want = fromGolden(f);
      expect(g.coat).toEqual(want.coat);
      expect(g.perf).toEqual(want.perf);
      expect(g.special).toEqual(want.special);
      expect(g.poly).toEqual(want.poly);
      g.z_env.forEach((z, i) => expect(z).toBeCloseTo(want.z_env[i]!, 12));
    }
  });

  it('100 fixed cross keys: identical foal genome, sex, conception draw, viability and phenotype', () => {
    expect(golden.crosses.length).toBe(100);
    for (const c of golden.crosses) {
      const sire = fromGolden(c.sire);
      const dam = fromGolden(c.dam);
      const d = drawConception(T, sire, dam, c.key);
      const want = fromGolden(c.foal);
      expect(d.u_conceive).toBe(c.u_conceive);
      expect(d.sex).toBe(c.sex);
      expect(d.genome.coat).toEqual(want.coat);
      expect(d.genome.perf).toEqual(want.perf);
      expect(d.genome.special).toEqual(want.special);
      expect(d.genome.poly).toEqual(want.poly);
      d.genome.z_env.forEach((z, i) => expect(z).toBeCloseTo(want.z_env[i]!, 12));
      expect(nonViableId(T.gen, genotypeMap(T, d.genome))).toBe(c.non_viable);
      const r = cross(T, sire, dam, c.key);
      expect(r.outcome === 'foal').toBe(c.viable);
      if (c.viable) {
        const p = coatPhenotype(T, d.genome, c.day);
        expect([p.colour, p.pattern, p.face, p.legs, p.primitive, p.grey, p.finish]).toEqual(c.phenotype);
      }
    }
  });
});
