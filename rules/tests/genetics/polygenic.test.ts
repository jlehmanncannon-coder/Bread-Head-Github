import { describe, expect, it, vi } from 'vitest';
import {
  breedersEquation,
  createFounder,
  drawConception,
  founderGenome,
  geneticScore,
  knowledgeForecast,
  maskFromPairs,
  rngForKey,
  traitG,
  traitHetLoci,
  trueForecast,
  type Genome,
} from '../../src/genetics';
import { T, breeds, coats, mk } from './fixture';

// heavy statistical suites: allow time when the whole package runs in parallel
vi.setConfig({ testTimeout: 180000 });

describe('polygenic score (§h.6)', () => {
  it('score = clamp(5 (G + z sd_env), 0, 100)', () => {
    expect(geneticScore(T, mk({}, { speed: 10 }, { speed: 0 }), 'speed')).toBe(50);
    expect(geneticScore(T, mk({}, { speed: 20 }, { speed: 3 }), 'speed')).toBe(100);
    expect(geneticScore(T, mk({}, { speed: 0 }, { speed: -1 }), 'speed')).toBe(0);
    expect(geneticScore(T, mk({}, { speed: 10 }, { speed: 1 }), 'speed')).toBeCloseTo(5 * (10 + 2.2361), 9);
    // sd_env = sqrt(5 (1 - h2) / h2) matches the data for every trait
    for (const tr of T.traits) expect(tr.environment_sd_allele_units).toBeCloseTo(Math.sqrt((5 * (1 - tr.heritability_h2)) / tr.heritability_h2), 3);
  });

  it('heritability: parent-offspring regression over 20,000 crosses in a p = 0.5 population lands on h2 (+-0.05)', () => {
    const rng = rngForKey('herit|pop');
    const founders: Genome[] = Array.from({ length: 4000 }, () => founderGenome(T, rng, null));
    const N = 20000;
    const results: string[] = [];
    for (const tr of T.traits) {
      let sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (let i = 0; i < N; i++) {
        const s = founders[Math.floor(rng.next() * founders.length)]!;
        const d = founders[Math.floor(rng.next() * founders.length)]!;
        const foal = drawConception(T, s, d, `herit|${tr.id}|${i}`).genome;
        const x = (geneticScore(T, s, tr.id) + geneticScore(T, d, tr.id)) / 2;
        const y = geneticScore(T, foal, tr.id);
        sx += x; sy += y; sxx += x * x; sxy += x * y;
      }
      const slope = (sxy - (sx * sy) / N) / (sxx - (sx * sx) / N);
      results.push(`${tr.id}=${slope.toFixed(3)} (h2 ${tr.heritability_h2})`);
      expect(Math.abs(slope - tr.heritability_h2)).toBeLessThan(0.05);
    }
    console.log(`measured heritability: ${results.join(', ')}`);
  }, 120000);

  it("Example E: sire G 16 (4 het), dam G 12 (6 het) -> mean 70, SD 13.7, and the doc's band table", () => {
    const sireMask = maskFromPairs([[1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 0], [1, 0], [0, 1], [0, 1]]);
    const damMask = maskFromPairs([[1, 1], [1, 1], [1, 1], [1, 0], [1, 0], [1, 0], [0, 1], [0, 1], [0, 1], [0, 0]]);
    const ti = T.traitIndex['speed']!;
    const s = mk({});
    const d = mk({});
    s.poly[ti] = sireMask;
    d.poly[ti] = damMask;
    expect([traitG(s, ti), traitHetLoci(s, ti), traitG(d, ti), traitHetLoci(d, ti)]).toEqual([16, 4, 12, 6]);
    const f = trueForecast(T, coats, s, d).stats['speed']!;
    expect(f.mean).toBeCloseTo(70, 9);
    expect(f.sd).toBeCloseTo(5 * Math.sqrt(7.5), 2);
    const doc = [0.23, 0.54, 0.16, 0.07];
    f.bins.forEach((b, i) => expect(Math.abs(b.p - doc[i]!)).toBeLessThan(0.015));
    expect(f.bins.reduce((a, b) => a + b.p, 0)).toBeCloseTo(1, 9);
    // and by simulation through the real cross
    const N = 20000;
    const hist = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) {
      const sc = geneticScore(T, drawConception(T, s, d, `exE|${i}`).genome, 'speed');
      hist[sc < 60 ? 0 : sc < 80 ? 1 : sc < 90 ? 2 : 3]!++;
    }
    hist.forEach((n, i) => expect(Math.abs(n / N - f.bins[i]!.p)).toBeLessThan(0.015));
  });

  it("breeder's equation with phenotypes only: two mustangs scoring 84 and 72 (pop 60) -> about 69", () => {
    const tr = T.traits[T.traitIndex['speed']!]!;
    expect(breedersEquation(tr, 60, 84, 72)).toBe(69);
    // the forecast screen with nothing known uses the same idea with the breed's own h2 (mustang p = 0.6 -> h2 0.49)
    const mustang = (uid: string, score: number) => {
      const h = createFounder(T, breeds, { uid, key: uid, breedId: 'mustang', birthDay: -20 });
      const ti = T.traitIndex['speed']!;
      h.genome.poly[ti] = maskFromPairs(Array.from({ length: 10 }, (_, i) => [i < 6 ? 1 : 0, i < 6 ? 1 : 0] as [number, number]));
      h.genome.z_env[ti] = (score / 5 - 12) / tr.environment_sd_allele_units;
      return h;
    };
    const a = mustang('m1', 84);
    const b = mustang('m2', 72);
    expect(geneticScore(T, a.genome, 'speed')).toBeCloseTo(84, 9);
    const f = knowledgeForecast(T, breeds, coats, a, b, 0);
    expect(Math.abs(f.stats['speed']!.mean - 69)).toBeLessThan(0.5);
    expect(f.stats['speed']!.bins.reduce((s, x) => s + x.p, 0)).toBeCloseTo(1, 9);
  });
});
