/**
 * The Reflex card's Composure gauge (doc 6.5.2) as a pure step function. The client renders `marker` and the
 * breeding line; it calls `stepGauge` each sim step with whether Stifle is held.
 *
 * Model (doc wording, read literally): the urge marker starts at 40% and rises at v = 18 + 10 x tier %/s; holding
 * Stifle pushes it down at 45 %/s (so the net drift while holding is v - 45); a sinusoidal wobble of amplitude
 * 6 x tier % at 1.3 Hz is added to the displayed marker. Success = at least 1.8 s of the 3.0 s window with the marker
 * below the breeding line (75%) and the marker never touching 100%.
 */
import type { CoverData } from './config';
import type { GaugeState } from './types';

export function createGauge(tier: number, r: CoverData['reflex'], opts: { relaxed?: boolean; phase?: number } = {}): GaugeState {
  const base = r.urge_start_frac * 100;
  return {
    tier,
    t: 0,
    windowS: r.window_s * (opts.relaxed ? r.relaxed_window_mult : 1),
    base,
    marker: base,
    timeBelowS: 0,
    touchedTop: false,
    phase: opts.phase ?? 0,
    done: false,
    success: false,
  };
}

/** Rise speed in %/s for a tier. */
export const urgeRise = (tier: number, r: CoverData['reflex']): number => r.rise_pct_per_s_base + r.rise_pct_per_s_per_tier * tier;

/** Advance the gauge by dt seconds. Pure: returns a new state. Sub-steps internally at <= 1/240 s for frame-rate independence. */
export function stepGauge(g: GaugeState, dt: number, holding: boolean, r: CoverData['reflex']): GaugeState {
  if (g.done || dt <= 0) return g;
  const out = { ...g };
  const line = r.breeding_line_frac * 100;
  const amp = r.wobble_amp_pct_per_tier * out.tier;
  const v = urgeRise(out.tier, r) - (holding ? r.stifle_push_pct_per_s : 0);
  let remaining = Math.min(dt, out.windowS - out.t);
  const n = Math.max(1, Math.ceil(remaining * 240 - 1e-9));
  const h = remaining / n;
  for (let i = 0; i < n && remaining > 1e-12; i++) {
    out.t += h;
    remaining -= h;
    out.base = Math.min(100, Math.max(0, out.base + v * h));
    out.marker = Math.min(100, Math.max(0, out.base + amp * Math.sin(2 * Math.PI * r.wobble_hz * out.t + out.phase)));
    if (out.marker < line) out.timeBelowS += h;
    if (out.marker >= 100) {
      out.touchedTop = true;
      out.done = true;
      out.success = false;
      return out;
    }
  }
  if (out.t >= out.windowS - 1e-9) {
    out.done = true;
    out.success = !out.touchedTop && out.timeBelowS >= r.success_time_below_s - 1e-9;
  }
  return out;
}

/**
 * Play a whole gauge with a scripted input (for tests, AI and the "how hard is this tier" tooling):
 * `holdAt(t)` says whether Stifle is held at time t.
 */
export function simulateGauge(tier: number, r: CoverData['reflex'], holdAt: (t: number) => boolean, dt = 1 / 60, opts: { relaxed?: boolean; phase?: number } = {}): GaugeState {
  let g = createGauge(tier, r, opts);
  while (!g.done) g = stepGauge(g, dt, holdAt(g.t), r);
  return g;
}
