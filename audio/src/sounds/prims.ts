/**
 * Shared physical-ish primitives built on Synth: clicks, clacks, knocks, thuds, rattles,
 * swishes, creaks. Family modules compose these. Gains are linear; `at` is local seconds.
 */
import type { Synth } from '../engine/synth';

/** Hammer or sear falling: 2 ms bandpassed burst plus a small modal tink (gunplay doc J.2 layer 1). */
export function hammerFall(s: Synth, at: number, g = 0.2, dest?: AudioNode): number {
  const r = s.rng;
  s.noise({ at, env: { a: 0.0002, d: 0.002 }, gain: g * 2.2, filters: [{ type: 'bandpass', f: r.vary(3500, 0.08), q: 4 }], dest });
  return s.modal({ at, freqs: [r.vary(2100, 0.04), r.vary(3700, 0.04), r.vary(5300, 0.04)], decays: [0.03, 0.022, 0.015], amps: [0.6, 0.45, 0.3], gain: g * 0.5, dest });
}

/** Metal-on-metal mechanism clack: two bandpassed clicks a gap apart plus a resonant tone (J.2 layer 7). */
export function metalClack(s: Synth, at: number, g = 0.3, gap = 0.06, opts: { hz1?: number; hz2?: number; ring?: number; dest?: AudioNode } = {}): number {
  const r = s.rng;
  const dest = opts.dest;
  s.noise({ at, env: { a: 0.0003, d: 0.006 }, gain: g * 2, filters: [{ type: 'bandpass', f: r.vary(opts.hz1 ?? 2500, 0.08), q: 2.5 }], dest });
  s.noise({ at, env: { a: 0.0005, d: 0.012 }, gain: g * 0.6, color: 'pink', filters: [{ type: 'lowpass', f: 900 }], dest });
  const t2 = at + r.vary(gap, 0.12);
  s.noise({ at: t2, env: { a: 0.0003, d: 0.008 }, gain: g * 1.8, filters: [{ type: 'bandpass', f: r.vary(opts.hz2 ?? 1200, 0.08), q: 2.5 }], dest });
  const ring = opts.ring ?? 1;
  return s.modal({ at: t2, freqs: [r.vary(1800, 0.05), r.vary(2600, 0.05), r.vary(4100, 0.05)], decays: [0.04, 0.035, 0.02], amps: [0.5, 0.4, 0.2], gain: g * 0.35 * ring, dest });
}

/** Friction slide (bolt travel, lever, holster leather): swept bandpassed noise. */
export function slide(s: Synth, at: number, dur: number, f0: number, f1: number, g = 0.15, q = 1.5, color: 'white' | 'pink' = 'white', dest?: AudioNode): number {
  return s.noise({
    at,
    color,
    env: [
      [0, 0],
      [dur * 0.2, g],
      [dur * 0.8, g * 0.8],
      [dur, 0],
    ],
    filters: [{ type: 'bandpass', f: f0, fEnd: f1, fTime: dur, q }],
    dest,
  });
}

/** Wooden knock: short modal body plus a noise tick. f = main mode in Hz. */
export function woodKnock(s: Synth, at: number, f: number, g = 0.3, decay = 0.05, dest?: AudioNode): number {
  const r = s.rng;
  const ff = r.vary(f, 0.06);
  s.noise({ at, env: { a: 0.0005, d: 0.01 }, gain: g * 1.2, color: 'pink', filters: [{ type: 'bandpass', f: ff * 2.2, q: 1.2 }], dest });
  return s.modal({ at, freqs: [ff, ff * 2.57, ff * 4.1], decays: [decay, decay * 0.6, decay * 0.35], amps: [1, 0.45, 0.2], gain: g, dest });
}

/** Low body thud (falls, punches into torsos, hooves on soft ground). */
export function thud(s: Synth, at: number, f: number, g = 0.5, d = 0.12, noiseLp = 700, dest?: AudioNode): number {
  const r = s.rng;
  s.tone({ at, f: r.vary(f * 1.6, 0.06), fEnd: f * 0.8, fTime: d * 0.7, env: { a: 0.002, d }, gain: g, dest });
  return s.noise({ at, color: 'brown', env: { a: 0.002, d: d * 0.8 }, gain: g * 1.4, filters: [{ type: 'lowpass', f: noiseLp }], dest });
}

/** Brass casing or small metal bounce: FM bell (J.2 layer 8). */
export function brassTink(s: Synth, at: number, g = 0.12, fc = 4200, d = 0.12, dest?: AudioNode): number {
  const r = s.rng;
  return s.fm({ at, fc: r.vary(fc, 0.06), ratio: 1.45 + r.range(-0.03, 0.03), index: 2, env: { a: 0.0004, d: r.vary(d, 0.15) }, gain: g, dest });
}

/** Air movement: swept bandpassed noise with optional amplitude modulation (whooshes, swings). */
export function whoosh(s: Synth, at: number, dur: number, f0: number, f1: number, g = 0.3, q = 1.2, am?: { rate: number; depth: number }, dest?: AudioNode): number {
  if (!am) {
    return s.noise({
      at,
      env: [
        [0, 0],
        [dur * 0.55, g],
        [dur, 0],
      ],
      filters: [{ type: 'bandpass', f: f0, fEnd: f1, fTime: dur, q }],
      dest,
    });
  }
  // Rotating objects: rebuild the envelope as pulses.
  const n = Math.max(1, Math.round(dur * am.rate));
  let end = at;
  for (let i = 0; i < n; i++) {
    const tt = at + i / am.rate;
    const prog = i / n;
    const env = Math.sin(Math.PI * (prog + 0.5 / n));
    const f = f0 * Math.pow(f1 / f0, prog);
    end = s.noise({
      at: tt,
      env: [
        [0, 0],
        [0.45 / am.rate, g * (1 - am.depth + am.depth * env)],
        [1 / am.rate + 0.02, 0],
      ],
      filters: [{ type: 'bandpass', f, q }],
      dest,
    });
  }
  return end;
}

/** Leather and wood creak: slow rate-modulated resonant buzz. */
export function creak(s: Synth, at: number, dur: number, f: number, g = 0.12, dest?: AudioNode): number {
  const r = s.rng;
  const f0 = r.vary(f, 0.1);
  // A creak is a train of tiny stick-slip pulses: a sawtooth at 20-60 Hz through resonances.
  return s.tone({
    at,
    type: 'sawtooth',
    fPoints: [
      [0, r.vary(28, 0.2)],
      [dur * 0.4, r.vary(55, 0.2)],
      [dur, r.vary(22, 0.2)],
    ],
    env: [
      [0, 0],
      [dur * 0.15, g],
      [dur * 0.7, g * 0.8],
      [dur, 0],
    ],
    filters: [
      { type: 'bandpass', f: f0, q: 6 },
      { type: 'peaking', f: f0 * 2.3, q: 4, gain: 8 },
    ],
    dest,
  });
}

/** Rattle of small loose parts (spurs, chain, coins): a burst of brief random tinks. */
export function rattle(s: Synth, at: number, dur: number, count: number, f: number, g = 0.08, dest?: AudioNode): number {
  const r = s.rng;
  let end = at;
  for (let i = 0; i < count; i++) {
    const t = at + r.range(0, dur);
    end = Math.max(end, brassTink(s, t, g * r.range(0.4, 1), r.vary(f, 0.25), r.range(0.04, 0.12), dest));
  }
  return end;
}

/** Ratchet: n evenly accelerating or decelerating clicks (cylinder spin, crank). */
export function ratchet(s: Synth, at: number, n: number, interval: number, hz: number, g = 0.15, accel = 1, dest?: AudioNode): number {
  let t = at;
  let iv = interval;
  let end = at;
  for (let i = 0; i < n; i++) {
    end = s.click(t, s.rng.vary(hz, 0.05), g * (0.85 + 0.15 * s.rng.next()), 2.5, 5);
    s.modal({ at: t, freqs: [s.rng.vary(hz * 0.62, 0.03)], decays: 0.012, gain: g * 0.3, dest });
    t += iv;
    iv *= accel;
  }
  return Math.max(end, t);
}

/** Granular debris: many tiny filtered noise grains (gravel, glass, splinters). */
export function grains(s: Synth, at: number, dur: number, count: number, fLo: number, fHi: number, g = 0.1, decay = 0.015, q = 4, dest?: AudioNode): number {
  const r = s.rng;
  let end = at;
  for (let i = 0; i < count; i++) {
    const t = at + dur * Math.pow(r.next(), 1.6);
    const f = fLo * Math.pow(fHi / fLo, r.next());
    end = Math.max(end, s.noise({ at: t, env: { a: 0.0004, d: r.vary(decay, 0.4) }, gain: g * r.range(0.3, 1) * (1 - 0.6 * ((t - at) / dur)), filters: [{ type: 'bandpass', f, q }], dest }));
  }
  return end;
}
