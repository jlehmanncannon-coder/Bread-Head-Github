/**
 * Pure signal checks used by the render script (in the browser page) and unit tests:
 * onset detection, gait rhythm matching and sample-accurate tick timing.
 */
import { beatPhases, type Gait } from './sounds/gait';
import { tickInterval } from './sounds/tick';

export const STRIDE_CHECKS: Array<{ gait: Gait; strideHz: number; seconds: number }> = [
  { gait: 'walk', strideHz: 0.95, seconds: 5.5 },
  { gait: 'trot', strideHz: 1.4, seconds: 4.5 },
  { gait: 'canter', strideHz: 1.7, seconds: 4.5 },
  { gait: 'gallop', strideHz: 2.2, seconds: 4.0 },
];

/** Onsets (s): 1 ms RMS envelope rising 9 dB above the minimum of the previous 25 ms. */
export function detectOnsets(x: Float32Array, sr: number, minGapS = 0.035, relThreshold = 0.03): number[] {
  const hop = Math.max(1, Math.round(sr / 1000));
  const env: number[] = [];
  for (let i = 0; i < x.length; i += hop) {
    let s = 0;
    const e = Math.min(x.length, i + hop);
    for (let k = i; k < e; k++) s += x[k] * x[k];
    env.push(Math.sqrt(s / (e - i)));
  }
  const peak = Math.max(...env, 1e-12);
  const out: number[] = [];
  let last = -1e9;
  for (let i = 25; i < env.length; i++) {
    let mn = Infinity;
    for (let j = i - 25; j < i - 2; j++) mn = Math.min(mn, env[j]);
    if (env[i] > peak * relThreshold && env[i] > mn * 2.8 && (i - last) / 1000 >= minGapS) {
      out.push(i / 1000);
      last = i;
    }
  }
  return out;
}

export interface CheckResult {
  name: string;
  pass: boolean;
  detail: unknown;
}

/** Compare detected onsets with the gait's beat grid at a stride frequency. */
export function checkGait(x: Float32Array, sr: number, gait: Gait, strideHz: number): CheckResult[] {
  const on = detectOnsets(x, sr, 0.045, 0.05);
  if (!on.length) return [{ name: `gait_rhythm:${gait}`, pass: false, detail: 'no onsets' }];
  const t0 = on[0];
  const phases = beatPhases(gait);
  const expected: number[] = [];
  const dur = on[on.length - 1] - t0 + 0.05;
  for (let k = 0; k < 40; k++) for (const ph of phases) {
    const t = t0 + (k + ph) / strideHz;
    if (t <= t0 + dur) expected.push(t);
  }
  const tol = 0.018;
  const matched = expected.filter((t) => on.some((o) => Math.abs(o - t) <= tol)).length;
  const extra = on.filter((o) => !expected.some((t) => Math.abs(o - t) <= tol)).length;
  // Beats per stride measured over whole strides.
  const strides = Math.floor(dur * strideHz);
  const inStrides = on.filter((o) => o < t0 + strides / strideHz - tol).length;
  const measuredBeats = strides > 0 ? inStrides / strides : 0;
  const intervals = on.slice(1, phases.length + 1).map((o, i) => +(o - on[i]).toFixed(3));
  const expIntervals = phases.map((p, i) => +(((i + 1 < phases.length ? phases[i + 1] : 1) - p) / strideHz).toFixed(3));
  return [
    { name: `gait_beats_per_stride:${gait}`, pass: Math.abs(measuredBeats - phases.length) < 0.25, detail: { measured: +measuredBeats.toFixed(2), expected: phases.length, strides } },
    { name: `gait_intervals:${gait}`, pass: matched / expected.length >= 0.9 && extra <= Math.ceil(0.1 * on.length), detail: { matched, expected: expected.length, extra, intervals, expected_intervals: expIntervals } },
  ];
}

/** First sample of each tick: the first |x| above 20 % of the peak after at least 0.2 s of quiet. */
export function tickOnsetSamples(x: Float32Array, sr = 48000): number[] {
  let peak = 0;
  for (let i = 0; i < x.length; i++) peak = Math.max(peak, Math.abs(x[i]));
  const thr = peak * 0.2;
  const out: number[] = [];
  let lastHit = -1e12;
  for (let i = 0; i < x.length; i++) {
    if (Math.abs(x[i]) > thr) {
      if (i - lastHit > 0.2 * sr) out.push(i);
      lastHit = i;
    }
  }
  return out;
}

export function checkTickGrid(x: Float32Array, sr: number, intervalS: number, label: string): CheckResult[] {
  const on = tickOnsetSamples(x, sr);
  if (on.length < 3) return [{ name: `tick_sample_accurate:${label}`, pass: false, detail: { onsets: on.length } }];
  const errs = on.map((s, k) => s - on[0] - Math.round(k * intervalS * sr));
  const worst = Math.max(...errs.map(Math.abs));
  return [{ name: `tick_within_one_sample:${label}`, pass: worst <= 1, detail: { ticks: on.length, interval_samples: intervalS * sr, worst_error_samples: worst, errors: errs } }];
}

/** Browser-side registry used by scripts/render.cjs: scene name -> check. */
export function sceneChecks(): Record<string, (x: Float32Array, sr: number) => CheckResult[]> {
  const out: Record<string, (x: Float32Array, sr: number) => CheckResult[]> = {};
  for (const c of STRIDE_CHECKS) out[`gait_rhythm__${c.gait}`] = (x, sr) => checkGait(x, sr, c.gait, c.strideHz);
  out['tick_grid__chain0'] = (x, sr) => checkTickGrid(x, sr, tickInterval(0), 'chain0_0.60s');
  out['tick_grid__137bpm'] = (x, sr) => checkTickGrid(x, sr, 60 / 137, '137bpm');
  return out;
}
