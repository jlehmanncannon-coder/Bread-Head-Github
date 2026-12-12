import { describe, expect, it, vi } from 'vitest';
import { ancestors, inbreedingCoefficient, inbreedingConceptionMult, inbreedingWarning, kinship, pairingRelatedness, pedigreeLookup, type PedigreeEntry } from '../../src/genetics';
import { T } from './fixture';

// heavy statistical suites: allow time when the whole package runs in parallel
vi.setConfig({ testTimeout: 180000 });

const P = (uid: string, sire: string | null = null, dam: string | null = null, origin?: PedigreeEntry['origin']): PedigreeEntry => ({ uid, sire_uid: sire, dam_uid: dam, ...(origin ? { origin } : {}) });

describe('kinship and inbreeding (§h.8)', () => {
  const book = pedigreeLookup([
    P('S'), P('D'), P('D2'), P('X'), P('Y'),
    P('fs1', 'S', 'D'), P('fs2', 'S', 'D'), P('hs', 'S', 'D2'),
    P('c1', 'fs1', 'X'), P('c2', 'fs2', 'Y'),
    P('selfish', 'S', 'fs1'),
  ]);
  it('textbook values: unrelated 0, half sibs 0.125, full sibs 0.25, parent-offspring 0.25, first cousins 0.0625', () => {
    expect(kinship(book, 'S', 'D')).toBe(0);
    expect(kinship(book, 'fs1', 'hs')).toBe(0.125);
    expect(kinship(book, 'fs1', 'fs2')).toBe(0.25);
    expect(kinship(book, 'S', 'fs1')).toBe(0.25);
    expect(kinship(book, 'c1', 'c2')).toBe(0.0625);
    expect(kinship(book, 'fs1', 'fs1')).toBe(0.5);
    expect(inbreedingCoefficient(book, 'selfish')).toBe(0.25);
    expect(kinship(book, 'selfish', 'selfish')).toBe(0.625);
  });
  it('founder assumptions: same wild herd 0.0625, same legendary bloodline 0.125', () => {
    const b = pedigreeLookup([P('w1', null, null, { herd_id: 'h' }), P('w2', null, null, { herd_id: 'h' }), P('l1', null, null, { bloodline_id: 'x' }), P('l2', null, null, { bloodline_id: 'x' }), P('f', 'w1', 'w2')]);
    expect(kinship(b, 'w1', 'w2')).toBe(0.0625);
    expect(kinship(b, 'l1', 'l2')).toBe(0.125);
    expect(inbreedingCoefficient(b, 'f')).toBe(0.0625);
    expect(kinship(b, 'f', 'w1')).toBeCloseTo(0.5 * (0.5 + 0.0625), 12);
  });
  it('depth limit: relationships beyond 8 generations are ignored', () => {
    const entries = [P('root')];
    let a = 'root';
    let b = 'root';
    for (let i = 0; i < 10; i++) {
      entries.push(P(`a${i}`, a, `ma${i}`), P(`b${i}`, b, `mb${i}`), P(`ma${i}`), P(`mb${i}`));
      a = `a${i}`;
      b = `b${i}`;
    }
    const lk = pedigreeLookup(entries);
    // a1 and b1 are second cousins... a_k and b_k share root k+1 generations up each
    expect(kinship(lk, 'a2', 'b2')).toBeCloseTo(Math.pow(0.5, 2 * 3 + 1), 12);
    expect(kinship(lk, 'a9', 'b9')).toBe(0); // root is 10 generations up
    expect(kinship(lk, 'a9', 'b9', { depthLimit: 12 })).toBeCloseTo(Math.pow(0.5, 21), 15);
    expect(ancestors(lk, 'a9').has('root')).toBe(false);
    expect(ancestors(lk, 'a9', 12).get('root')).toBe(10);
  });
  it('consequences and warnings', () => {
    expect(inbreedingConceptionMult(0.25)).toBeCloseTo(0.7, 12);
    expect(inbreedingConceptionMult(0.9)).toBe(0.2);
    expect(['none', 'caution', 'warning', 'strong'].map((_, i) => inbreedingWarning(T.gen, [0, 0.0625, 0.125, 0.25][i]!))).toEqual(['none', 'caution', 'warning', 'strong']);
    const r = pairingRelatedness(T.gen, book, 'fs1', 'fs2');
    expect(r.F).toBe(0.25);
    expect(r.warning).toBe('strong');
    expect(r.depression_points['constitution']).toBe(12);
    expect(r.common_ancestors.sort()).toEqual(['D', 'S']);
    expect(pairingRelatedness(T.gen, book, 'S', 'fs1').common_ancestors).toContain('S');
  });
});
