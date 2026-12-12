/**
 * The Habit Check card's Composure gauge (doc 6.5.2) as a pure step function. The client renders `marker`, the
 * breeding line and the stiff line; it calls `stepGauge` each sim step with whether Stifle is held.
 *
 * Two-sided gauge (TUNING.md Cover finding; DECISIONS D54). The urge marker starts at `urge_start_frac` and rises at
 * v = rise_base + rise_per_tier x tier %/s. Holding Stifle pushes it down at push_base + push_per_tier x tier %/s,
 * so a held marker falls about as fast as a released one rises. A slow wobble of amplitude wobble_amp x tier % at
 * `wobble_hz` is added to the displayed marker. Success = at least `success_time_in_band_s` of the window with the
 * marker inside the composure band (stiff line <= marker < breeding line), never touching 100% (the urge wins) and
 * never touching the floor `over_stifle_fail_frac` (over-stifled: he chokes it down so hard it comes out anyway).
 * Holding for the whole window therefore fails, as does doing nothing; the player keeps the marker in the band with
 * a rhythm of short holds, and the tier sets how fast and how far it swings.
 *
 * Data without `stiff_line_frac` keeps the original one-sided rule (time below the breeding line, top only).
 */
import type { CoverData } from './config';
import type { GaugeState } from './types';

/** Is the two-sided (band) rule in force for this data? */
export const gaugeIsBanded = (r: CoverData['reflex']): boolean => typeof r.stiff_line_frac === 'number';

export function createGauge(tier: number, r: CoverData['reflex'], opts: { relaxed?: boolean; phase?: number } = {}): GaugeState {
  const base = r.urge_start_frac * 100;
  return {
    tier,
    t: 0,
    windowS: r.window_s * (opts.relaxed ? r.relaxed_window_mult : 1),
    base,
    marker: base,
    timeBelowS: 0,
    timeInBandS: 0,
    touchedTop: false,
    touchedBottom: false,
    phase: opts.phase ?? 0,
    done: false,
    success: false,
  };
}

/** Rise speed in %/s for a tier. */
export const urgeRise = (tier: number, r: CoverData['reflex']): number => r.rise_pct_per_s_base + r.rise_pct_per_s_per_tier * tier;

/** Stifle push speed in %/s for a tier (before the rise is added back). */
export const stiflePush = (tier: number, r: CoverData['reflex']): number => r.stifle_push_pct_per_s + (r.stifle_push_pct_per_s_per_tier ?? 0) * tier;

/** The band the client draws, in percent: [stiff line, breeding line). Stiff line 0 for the one-sided rule. */
export function gaugeBand(r: CoverData['reflex']): { stiff: number; breeding: number; floorFail: number | null } {
  return {
    stiff: (r.stiff_line_frac ?? 0) * 100,
    breeding: r.breeding_line_frac * 100,
    floorFail: gaugeIsBanded(r) ? (r.over_stifle_fail_frac ?? 0) * 100 : null,
  };
}

/** Advance the gauge by dt seconds. Pure: returns a new state. Sub-steps internally at <= 1/240 s for frame-rate independence. */
export function stepGauge(g: GaugeState, dt: number, holding: boolean, r: CoverData['reflex']): GaugeState {
  if (g.done || dt <= 0) return g;
  const out = { ...g, timeInBandS: g.timeInBandS ?? 0, touchedBottom: g.touchedBottom ?? false };
  const banded = gaugeIsBanded(r);
  const { stiff, breeding: line, floorFail } = gaugeBand(r);
  const amp = r.wobble_amp_pct_per_tier * out.tier;
  const v = urgeRise(out.tier, r) - (holding ? stiflePush(out.tier, r) : 0);
  let remaining = Math.min(dt, out.windowS - out.t);
  const n = Math.max(1, Math.ceil(remaining * 240 - 1e-9));
  const h = remaining / n;
  for (let i = 0; i < n && remaining > 1e-12; i++) {
    out.t += h;
    remaining -= h;
    out.base = Math.min(100, Math.max(0, out.base + v * h));
    out.marker = Math.min(100, Math.max(0, out.base + amp * Math.sin(2 * Math.PI * r.wobble_hz * out.t + out.phase)));
    if (out.marker < line) out.timeBelowS += h;
    if (out.marker < line && out.marker >= stiff) out.timeInBandS += h;
    if (out.marker >= 100) {
      out.touchedTop = true;
      out.done = true;
      out.success = false;
      return out;
    }
    if (floorFail !== null && out.marker <= floorFail) {
      out.touchedBottom = true;
      out.done = true;
      out.success = false;
      return out;
    }
  }
  if (out.t >= out.windowS - 1e-9) {
    out.done = true;
    const need = banded ? (r.success_time_in_band_s ?? r.success_time_below_s) : r.success_time_below_s;
    const time = banded ? out.timeInBandS : out.timeBelowS;
    out.success = !out.touchedTop && !out.touchedBottom && time >= need - 1e-9;
  }
  return out;
}

/** Why a finished gauge failed (for barks and the HUD): the urge won, he over-stifled, or not enough time in the band. */
export function gaugeFailure(g: GaugeState): 'urge' | 'over_stifled' | 'unsteady' | null {
  if (!g.done || g.success) return null;
  if (g.touchedTop) return 'urge';
  if (g.touchedBottom) return 'over_stifled';
  return 'unsteady';
}

/**
 * Play a whole gauge with a scripted input (for tests, AI and the "how hard is this tier" tooling):
 * `holdAt(t, g)` says whether Stifle is held at time t (it may read the current gauge state).
 */
export function simulateGauge(tier: number, r: CoverData['reflex'], holdAt: (t: number, g: GaugeState) => boolean, dt = 1 / 60, opts: { relaxed?: boolean; phase?: number } = {}): GaugeState {
  let g = createGauge(tier, r, opts);
  while (!g.done) g = stepGauge(g, dt, holdAt(g.t, g), r);
  return g;
}

/**
 * A model human for balance simulations (not used in play): watches the marker with a reaction delay `delayS`,
 * holds while the seen marker is above the middle of the band, with aim noise `noisePct` and a first reaction after
 * `reactS`. `rand` is a 0..1 source (pass an Rng-backed function to stay deterministic).
 */
export function playGaugeAsHuman(
  tier: number,
  r: CoverData['reflex'],
  skill: { reactS: number; delayS: number; noisePct: number; minTapS?: number },
  rand: () => number,
  opts: { relaxed?: boolean; phase?: number; dt?: number } = {},
): GaugeState {
  const dt = opts.dt ?? 1 / 60;
  const { stiff, breeding } = gaugeBand(r);
  const aim = gaugeIsBanded(r) ? (stiff + breeding) / 2 : breeding - 15;
  const seen: number[] = [];
  let holding = false;
  let lastToggle = -Infinity;
  const lag = Math.round(skill.delayS / dt);
  let g = createGauge(tier, r, opts);
  while (!g.done) {
    seen.push(g.marker);
    if (g.t >= skill.reactS && g.t - lastToggle >= (skill.minTapS ?? 0.07)) {
      const m = seen[Math.max(0, seen.length - 1 - lag)]! + skill.noisePct * (rand() * 2 - 1);
      const want = m > aim;
      if (want !== holding) { holding = want; lastToggle = g.t; }
    }
    g = stepGauge(g, dt, holding, r);
  }
  return g;
}
