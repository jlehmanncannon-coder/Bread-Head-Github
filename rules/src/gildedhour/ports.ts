/**
 * What the Gilded Hour needs from outside. Systems owns the Nerve pool (player area: `nerve.spend`,
 * `nerve.gain`, `nerve.value`, `nerve.cap`); the Hour only spends from it and reports style gains to it.
 */
export interface NervePool {
  value(): number;
  cap(): number;
  /** Spend up to `amount`; returns what was actually spent (the pool never goes negative). */
  spend(amount: number, reason: string): number;
  /** Report a style gain; the pool applies its own caps (+30 per 10 s for style sources, D12). Returns what was gained. */
  gain(amount: number, source: string): number;
}

/** A plain-number pool for tests and NPC-free tools. */
export function simpleNervePool(start = 100, cap = 100): NervePool & { v: number } {
  const p = {
    v: start,
    value: () => p.v,
    cap: () => cap,
    spend(amount: number) {
      const t = Math.max(0, Math.min(p.v, amount));
      p.v -= t;
      return t;
    },
    gain(amount: number) {
      const g = Math.max(0, Math.min(cap - p.v, amount));
      p.v += g;
      return g;
    },
  };
  return p;
}
