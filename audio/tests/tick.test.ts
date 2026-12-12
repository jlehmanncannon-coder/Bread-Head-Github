import { describe, expect, it } from 'vitest';
import { TickClock, tickInterval, toSample } from '../src/sounds/tick';

describe('the Tick (gunplay F.1a)', () => {
  it('interval tightens 0.04 s per chain step from 0.60 to 0.40', () => {
    expect(tickInterval(0)).toBeCloseTo(0.6);
    expect(tickInterval(1)).toBeCloseTo(0.56);
    expect(tickInterval(5)).toBeCloseTo(0.4);
    expect(tickInterval(6)).toBeCloseTo(0.4);
  });
  it('quantises to whole samples', () => {
    const sr = 48000;
    for (const t of [0.1, 1 / 3, 60 / 137, 12.3456789]) {
      const q = toSample(t, sr);
      expect(Math.abs(q * sr - Math.round(q * sr))).toBeLessThan(1e-6);
      expect(Math.abs(q - t)).toBeLessThanOrEqual(0.5 / sr + 1e-12);
    }
  });
  it('clock never drifts and judges the on-tick window', () => {
    const c = new TickClock(10, 0);
    const ticks = c.ticksUntil(10 + 600);
    expect(ticks.length).toBe(1000);
    expect(ticks[999]).toBeCloseTo(10 + 999 * 0.6, 6);
    expect(c.isOnTick(ticks[999] + 0.1)).toBe(true);
    expect(c.isOnTick(ticks[999] + 0.2)).toBe(false);
  });
  it('chain change applies from the next tick', () => {
    const c = new TickClock(0, 0);
    const a = c.ticksUntil(1.3); // 0, 0.6, 1.2
    c.setChain(5);
    const b = c.ticksUntil(2.5); // 1.6, 2.0, 2.4
    expect(a).toEqual([0, 0.6, 1.2].map((x) => expect.closeTo(x, 9)) as unknown as number[]);
    expect(b.map((x) => +x.toFixed(6))).toEqual([1.6, 2.0, 2.4]);
  });
});
