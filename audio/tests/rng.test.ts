import { describe, expect, it } from 'vitest';
import { Rng, hashString, stableUnit } from '../src/engine/rng';

describe('seeded variation', () => {
  it('is deterministic for a seed', () => {
    const a = new Rng(42), b = new Rng(42);
    for (let i = 0; i < 1000; i++) expect(a.next()).toBe(b.next());
  });
  it('differs between seeds and stays in range', () => {
    const a = new Rng(1), b = new Rng(2);
    let same = 0;
    for (let i = 0; i < 1000; i++) {
      const x = a.next(), y = b.next();
      if (x === y) same++;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
    expect(same).toBeLessThan(3);
  });
  it('vary and cents stay within bounds', () => {
    const r = new Rng(7);
    for (let i = 0; i < 1000; i++) {
      const v = r.vary(100, 0.1);
      expect(v).toBeGreaterThanOrEqual(90);
      expect(v).toBeLessThanOrEqual(110);
      const c = r.cents(1000, 50);
      expect(c).toBeGreaterThan(1000 * Math.pow(2, -50 / 1200) - 1e-9);
      expect(c).toBeLessThan(1000 * Math.pow(2, 50 / 1200) + 1e-9);
    }
  });
  it('forks are stable and independent', () => {
    expect(new Rng(9).fork('x').next()).toBe(new Rng(9).fork('x').next());
    expect(new Rng(9).fork('x').next()).not.toBe(new Rng(9).fork('y').next());
    expect(hashString('arbiter')).toBe(hashString('arbiter'));
    expect(stableUnit('a', 'ring')).toBe(stableUnit('a', 'ring'));
  });
});
