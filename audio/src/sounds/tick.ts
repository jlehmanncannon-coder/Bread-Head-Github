/**
 * The Gilded Hour's Tick (gunplay doc F.1a): a pure clock shared by game logic and audio, so
 * the sound lands exactly where the on-tick window is judged.
 */
export const TICK_INTERVAL_CHAIN0_S = 0.6;
export const TICK_INTERVAL_MIN_S = 0.4;
export const TICK_STEP_PER_CHAIN_S = 0.04;

/** Tick interval for a chain value: 0.60 s at chain 0, -0.04 s per step, 0.40 s at chain 5+. */
export function tickInterval(chain: number): number {
  return Math.max(TICK_INTERVAL_MIN_S, TICK_INTERVAL_CHAIN0_S - TICK_STEP_PER_CHAIN_S * Math.max(0, Math.floor(chain)));
}

/** Quantise a time to the sample grid (so a buffer source starts exactly on a sample). */
export function toSample(t: number, sampleRate: number): number {
  return Math.round(t * sampleRate) / sampleRate;
}

/**
 * A tick grid that can change interval (chain steps) without drifting: each tick is the
 * previous tick plus the interval in force at that tick. Times are real seconds (the Tick
 * runs in real time, not world time).
 */
export class TickClock {
  private last: number;
  private interval: number;
  constructor(startTime: number, chain = 0) {
    this.interval = tickInterval(chain);
    this.last = startTime - this.interval;
  }
  setChain(chain: number): void {
    this.interval = tickInterval(chain);
  }
  setInterval(seconds: number): void {
    this.interval = Math.max(0.05, seconds);
  }
  /** Ticks with time in [from, until), advancing the clock. */
  ticksUntil(until: number): number[] {
    const out: number[] = [];
    while (this.last + this.interval < until) {
      this.last += this.interval;
      out.push(this.last);
    }
    return out;
  }
  /** The nearest tick time to t (for judging on-tick shots, ±110 ms window). */
  nearest(t: number): number {
    const k = Math.round((t - this.last) / this.interval);
    return this.last + k * this.interval;
  }
  isOnTick(t: number, windowS = 0.11): boolean {
    return Math.abs(t - this.nearest(t)) <= windowS;
  }
}
