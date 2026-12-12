/**
 * Seeded random numbers (mulberry32). Every trigger gets its own generator, so the same seed
 * always produces the same sound, and successive seeds produce audibly different repeats.
 */
export class Rng {
  private s: number;
  constructor(seed: number) {
    this.s = (seed >>> 0) || 0x9e3779b9;
  }
  /** Uniform [0, 1). */
  next(): number {
    let t = (this.s = (this.s + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(a: number, b: number): number {
    return a + (b - a) * this.next();
  }
  int(a: number, b: number): number {
    return Math.floor(this.range(a, b + 1));
  }
  chance(p: number): boolean {
    return this.next() < p;
  }
  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }
  /** x scaled by a random factor in [1 - frac, 1 + frac]. */
  vary(x: number, frac: number): number {
    return x * (1 + (this.next() * 2 - 1) * frac);
  }
  /** Pitch variation: multiply by 2^(±cents/1200). */
  cents(x: number, cents: number): number {
    return x * Math.pow(2, ((this.next() * 2 - 1) * cents) / 1200);
  }
  /** Approximately normal (sum of uniforms), mean 0, sd 1. */
  normal(): number {
    return (this.next() + this.next() + this.next() + this.next() - 2) * 1.732;
  }
  /** An independent child generator (stable for a given salt). */
  fork(salt: number | string): Rng {
    const h = typeof salt === 'number' ? salt : hashString(salt);
    return new Rng((Math.imul(this.s ^ h, 0x85ebca6b) ^ (h >>> 13)) >>> 0);
  }
}

/** FNV-1a 32-bit hash, used to give each weapon or id a stable personality. */
export function hashString(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A stable value in [0,1) for (id, salt): per-weapon timbre offsets that never change. */
export function stableUnit(id: string, salt: string): number {
  return new Rng(hashString(id + '#' + salt)).next();
}
