/**
 * Ambience: every recipe named in data/nature/ambient.json (plus a few of our own: city,
 * campfire, river, snow, dust storm), and a looping generator that plays a region's palette
 * for a time of day and weather. Beds are chunked noise with crossfades and gusts from smooth
 * value noise; events are Poisson one-shots placed at a distance (air lowpass, random pan).
 */
import { Synth, clamp, dbToGain, midiToHz } from '../engine/synth';
import { runLoop } from '../engine/loop';
import { airCutoffHz } from '../engine/spatial';
import { hashString } from '../engine/rng';
import type { SoundFn, SoundParams } from '../engine/types';
import { creak, grains, thud, woodKnock } from './prims';
import { birdPhrase, cattle, coyote, crow, goose, hawk, owl, rattlesnake, wolfHowl } from './creatures';
import { playNote } from '../music/instruments';
import { ambiencePalette, NAMED_PALETTES, recipeGainDb, type PaletteLayer } from './ambiencePalette';

type Pts = Array<[number, number]>;
interface BedCtx {
  seed: number;
  state: Record<string, unknown>;
  p: SoundParams;
}
type BedFn = (s: Synth, t: number, len: number, env: Pts, dest: AudioNode, c: BedCtx) => void;
type EventFn = (s: Synth, at: number, dest: AudioNode, p: SoundParams) => number;

interface BedRecipe {
  kind: 'bed';
  fn: BedFn;
  /** Overlapping crossfaded chunks (noise beds) or back-to-back chunks (pattern beds). */
  overlap: boolean;
  chunk?: number;
  gust?: { rate: number; depth: number };
}
interface EventRecipe {
  kind: 'event';
  fn: EventFn;
  /** Rate used when a palette lists the recipe without events_per_game_min. */
  baseRate: number;
}
type Recipe = BedRecipe | EventRecipe;

// ------------------------------------------------------------------ smooth value noise
function vnoise(seed: number, x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const h = (k: number) => {
    let z = (Math.imul(seed ^ (k * 374761393), 668265263) ^ (k * 1274126177)) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 1274126177) >>> 0;
    return (z / 4294967296) * 2 - 1;
  };
  const u = (1 - Math.cos(Math.PI * f)) / 2;
  return h(i) * (1 - u) + h(i + 1) * u;
}

const FADE = 1.0;
/** Chunk envelope: equal-power crossfade in and out, times gust modulation, sampled every 0.25 s. */
function chunkEnv(t: number, len: number, g: number, seed: number, gust?: { rate: number; depth: number }, fadeIn = FADE, fadeOut = FADE): Pts {
  const pts: Pts = [];
  const n = Math.max(2, Math.ceil(len / 0.25));
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * len;
    const xin = fadeIn > 0 ? Math.min(1, x / fadeIn) : 1;
    const xout = fadeOut > 0 ? Math.min(1, (len - x) / fadeOut) : 1;
    const xf = Math.sin((Math.PI / 2) * Math.min(xin, xout));
    const gu = gust ? Math.max(0.05, 1 + gust.depth * vnoise(seed, (t + x) * gust.rate)) : 1;
    pts.push([x, g * xf * gu]);
  }
  pts[pts.length - 1][1] = 0;
  pts[0][1] = 0;
  return pts;
}
const scalePts = (e: Pts, k: number): Pts => e.map(([t, v]) => [t, v * k]);

// ------------------------------------------------------------------ helpers
const blip = (s: Synth, at: number, f0: number, f1: number, d: number, g: number, dest: AudioNode) => s.tone({ at, f: f0, fEnd: f1, fTime: d, env: [[0, 0], [d * 0.15, g], [d, 0]], dest });

function bell(s: Synth, at: number, f: number, g: number, decay: number, dest: AudioNode, partials = [1, 2.0, 2.4, 3.0, 4.2]): number {
  return s.modal({ at, freqs: partials.map((k) => f * k * s.rng.vary(1, 0.004)), decays: partials.map((_, i) => decay / (1 + i * 0.5)), amps: partials.map((_, i) => 1 / (1 + i * 0.6)), gain: g, dest });
}

/** A short original march phrase (distant brass band). */
const MARCH: Array<[number, number, number]> = [
  [0, 67, 0.5], [0.5, 72, 0.5], [1, 76, 0.75], [1.75, 74, 0.25], [2, 72, 0.5], [2.5, 67, 0.5], [3, 69, 1],
  [4, 71, 0.5], [4.5, 74, 0.5], [5, 77, 0.75], [5.75, 76, 0.25], [6, 74, 0.5], [6.5, 71, 0.5], [7, 72, 1],
];
const MARCH_BASS: Array<[number, number]> = [[0, 48], [1, 55], [2, 48], [3, 53], [4, 55], [5, 50], [6, 55], [7, 48]];

// ------------------------------------------------------------------ recipes
export const RECIPES: Record<string, Recipe> = {
  wind_bed: {
    kind: 'bed', overlap: true, gust: { rate: 0.12, depth: 0.55 },
    fn: (s, t, len, env, dest, c) => {
      const w = clamp(Number(c.p.wind ?? 3), 0, 8);
      s.noise({ at: t, color: 'pink', env: scalePts(env, 3.2), filters: [{ type: 'lowpass', f: 300 + 60 * w, q: 0.7 }], dest });
      s.noise({ at: t, color: 'brown', env: scalePts(env, 0.8), filters: [{ type: 'lowpass', f: 140 }], dest });
    },
  },
  wind_over_rock: {
    kind: 'bed', overlap: true, gust: { rate: 0.09, depth: 0.6 },
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      s.noise({ at: t, color: 'pink', env: scalePts(env, 9), filters: [{ type: 'bandpass', f: 900 * r.range(0.85, 1.15), fEnd: 900 * r.range(0.85, 1.15), fTime: len, q: 4 }], dest });
      s.noise({ at: t, color: 'pink', env: scalePts(env, 7), filters: [{ type: 'bandpass', f: 1400 * r.range(0.85, 1.15), fEnd: 1400 * r.range(0.85, 1.15), fTime: len, q: 6 }], dest });
    },
  },
  wind_in_needles: {
    kind: 'bed', overlap: true, gust: { rate: 0.3, depth: 0.6 },
    fn: (s, t, len, env, dest) => {
      s.noise({ at: t, env: scalePts(env, 1.8), filters: [{ type: 'highpass', f: 2000 }, { type: 'lowpass', f: 7000 }], dest });
    },
  },
  wind_in_grass: {
    kind: 'bed', overlap: true, gust: { rate: 0.2, depth: 0.7 },
    fn: (s, t, len, env, dest) => {
      s.noise({ at: t, color: 'pink', env: scalePts(env, 6), filters: [{ type: 'bandpass', f: 1200, q: 1.5 }], dest });
      s.noise({ at: t, env: scalePts(env, 0.9), filters: [{ type: 'highpass', f: 4000 }], dest });
    },
  },
  creek: {
    kind: 'bed', overlap: true,
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      // Random 6-12 Hz amplitude flutter (4 dB) on a 1.5 kHz band, plus bubble blips 10 per s.
      const pts: Pts = [];
      for (let x = 0; x <= len; x += 1 / r.range(6, 12)) {
        const base = env[Math.min(env.length - 1, Math.round((x / len) * (env.length - 1)))][1];
        pts.push([x, base * dbToGain(r.range(-4, 0))]);
      }
      pts.push([len, 0]);
      s.noise({ at: t, color: 'pink', env: scalePts(pts, 9), filters: [{ type: 'bandpass', f: 1500, q: 2 }], dest });
      const g = env[Math.floor(env.length / 2)][1];
      for (let x = 0.2; x < len - 0.2; x += r.range(0.03, 0.17)) blip(s, t + x, r.range(600, 1200), r.range(900, 1700), 0.02, g * 0.6, dest);
    },
  },
  creek_roar: {
    kind: 'bed', overlap: true, gust: { rate: 0.1, depth: 0.2 },
    fn: (s, t, len, env, dest) => {
      s.noise({ at: t, color: 'brown', env: scalePts(env, 1.2), filters: [{ type: 'lowpass', f: 2000 }], dest });
      const fl = s.lfoGain({ at: t, end: t + len, rate: 8, depth: 0.25, dest });
      s.noise({ at: t, color: 'pink', env: scalePts(env, 2), filters: [{ type: 'lowpass', f: 2000 }], dest: fl });
    },
  },
  rain_bed: {
    kind: 'bed', overlap: true, gust: { rate: 0.15, depth: 0.2 },
    fn: (s, t, len, env, dest, c) => {
      const k = clamp(Number(c.p.intensity ?? 0.7), 0.1, 1.5);
      const r = s.rng;
      s.noise({ at: t, env: scalePts(env, 3.5 * Math.sqrt(k)), filters: [{ type: 'bandpass', f: 3000, q: 0.8 }], dest });
      s.noise({ at: t, color: 'brown', env: scalePts(env, 0.6 * k), filters: [{ type: 'lowpass', f: 400 }], dest });
      const g = env[Math.floor(env.length / 2)][1];
      const rate = 80 * k;
      for (let x = FADE * 0.5; x < len - FADE * 0.5; x += r.range(0.2, 1.8) / rate) {
        s.noise({ at: t + x, env: { a: 0.0003, d: r.range(0.002, 0.008) }, gain: g * r.range(1, 4), filters: [{ type: 'highpass', f: 4000 }], dest });
      }
    },
  },
  surf: {
    kind: 'bed', overlap: false, chunk: 7.5,
    fn: (s, t, len, env, dest) => {
      // One swell per chunk: attack 2 s, release 4 s, overlapping the next.
      const g = Math.max(...env.map((e) => e[1]));
      s.noise({ at: t, color: 'pink', env: [[0, 0], [2, g * 5], [3, g * 4], [7.5, 0]], filters: [{ type: 'lowpass', f: 800 }], dest });
      s.noise({ at: t + 1.8, env: [[0, 0], [0.5, g * 0.6], [3, 0]], filters: [{ type: 'bandpass', f: 3000, q: 0.7 }], dest });
    },
  },
  cicadas: {
    kind: 'bed', overlap: false, chunk: 7,
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      const g = Math.max(...env.map((e) => e[1]));
      const d = Math.min(len, r.range(3, 7));
      const am = s.lfoGain({ at: t, end: t + d, rate: r.vary(50, 0.05), depth: 0.9, dest });
      s.noise({ at: t, env: [[0, 0], [d * 0.4, g * 12], [d, 0]], filters: [{ type: 'bandpass', f: r.vary(4500, 0.04), q: 8 }], dest: am });
    },
  },
  crickets: {
    kind: 'bed', overlap: false, chunk: 4,
    fn: (s, t, len, env, dest, c) => {
      const r = s.rng;
      const g = Math.max(...env.map((e) => e[1]));
      const voices = (c.state.crickets ??= Array.from({ length: 8 }, (_, i) => ({ f: 4500 * (1 + ((hashString('c' + i + c.seed) % 1000) / 1000 - 0.5) * 0.1), per: 0.6 + ((hashString('p' + i + c.seed) % 1000) / 1000) * 0.4, ph: ((hashString('h' + i) % 1000) / 1000) * 0.6, g: 0.4 + ((hashString('g' + i) % 1000) / 1000) * 0.6 }))) as Array<{ f: number; per: number; ph: number; g: number }>;
      for (const v of voices) {
        let x = (v.ph + Math.ceil((t - v.ph) / v.per) * v.per) - t;
        for (; x < len; x += v.per) {
          for (let k = 0; k < 3; k++) s.tone({ at: t + x + k / 30, f: v.f, env: [[0, 0], [0.004, g * 2.2 * v.g], [0.014, g * 1.8 * v.g], [0.02, 0]], dest });
        }
      }
      void r;
    },
  },
  katydids: {
    kind: 'bed', overlap: false, chunk: 4,
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      const g = Math.max(...env.map((e) => e[1]));
      for (let v = 0; v < 3; v++) {
        for (let x = r.range(0, 1.5); x < len - 0.6; x += r.range(1.2, 2)) {
          for (let k = 0; k < 3; k++) s.noise({ at: t + x + k * 0.2, env: [[0, 0], [0.005, g * 9], [0.04, 0]], filters: [{ type: 'bandpass', f: r.vary(6000, 0.05), q: 4 }], dest });
        }
      }
    },
  },
  insect_drone: {
    kind: 'bed', overlap: true, gust: { rate: 0.2, depth: 0.5 },
    fn: (s, t, len, env, dest) => {
      s.tone({ at: t, type: 'sawtooth', f: 600, env: scalePts(env, 0.5), filters: [{ type: 'lowpass', f: 2000 }], dest });
      s.tone({ at: t, type: 'sawtooth', f: 610, env: scalePts(env, 0.5), filters: [{ type: 'lowpass', f: 2000 }], dest });
    },
  },
  mosquito_whine: {
    kind: 'bed', overlap: true,
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      const fp: Pts = [];
      for (let x = 0; x <= len; x += 0.2) fp.push([x, r.range(550, 650)]);
      s.tone({ at: t, type: 'sawtooth', fPoints: fp, fLin: true, env: scalePts(env, 0.4), filters: [{ type: 'lowpass', f: 3000 }], dest });
    },
  },
  bee_hum: {
    kind: 'bed', overlap: true,
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      const fp: Pts = [];
      for (let x = 0; x <= len; x += 0.3) fp.push([x, r.range(220, 240)]);
      s.tone({ at: t, type: 'sawtooth', fPoints: fp, fLin: true, env: scalePts(env, 0.5), filters: [{ type: 'lowpass', f: 1500 }], dest });
      s.tone({ at: t, type: 'sawtooth', fPoints: fp.map(([x, f]) => [x, f * 2]), fLin: true, env: scalePts(env, 0.25), filters: [{ type: 'lowpass', f: 1500 }], dest });
    },
  },
  frog_chorus: {
    kind: 'bed', overlap: false, chunk: 4,
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      const g = Math.max(...env.map((e) => e[1]));
      // Peepers: many sine up-slurs at 2.8 kHz.
      for (let i = 0; i < Math.round(len * 6); i++) {
        const x = r.range(0, len - 0.15);
        const f = r.vary(2800, 0.05);
        s.tone({ at: t + x, f, fEnd: f * 1.1, fTime: 0.1, env: [[0, 0], [0.02, g * r.range(0.6, 1.6)], [0.1, g * 0.5], [0.12, 0]], dest });
      }
      // Bullfrogs: sawtooth 90-110 Hz, lowpass 300, vibrato 6 Hz, "jug-o-rum" x3.
      if (r.chance(0.6)) {
        const f = r.range(90, 110);
        const x0 = r.range(0, Math.max(0.1, len - 2));
        for (let k = 0; k < 3; k++) s.tone({ at: t + x0 + k * 0.6, type: 'sawtooth', f, fEnd: f * 0.92, fTime: 0.5, vib: { rate: 6, depth: 30 }, env: [[0, 0], [0.05, g * 6], [0.4, g * 5], [0.5, 0]], filters: [{ type: 'lowpass', f: 300 }], dest });
      }
    },
  },
  songbird_dawn: {
    kind: 'bed', overlap: false, chunk: 4,
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      const g = Math.max(...env.map((e) => e[1]));
      const n = r.int(3, 6);
      for (let i = 0; i < n; i++) birdPhrase(s, t + r.range(0, len - 1), g * r.range(1, 3), r.range(2000, 6000) * 0.8);
      void dest;
    },
  },
  drip: {
    kind: 'bed', overlap: false, chunk: 4,
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      const g = Math.max(...env.map((e) => e[1]));
      for (let x = r.range(0, 1); x < len - 0.05; x += r.range(0.33, 2)) {
        const f = r.range(1600, 2400);
        blip(s, t + x, f, f * 0.7, 0.015, g * 4, dest);
      }
    },
  },
  canyon_echo_wind: {
    kind: 'bed', overlap: true, gust: { rate: 0.1, depth: 0.5 },
    fn: (s, t, len, env, dest) => {
      [0, 0.3, 0.6, 0.9].forEach((d, i) => s.noise({ at: t + d, color: 'pink', env: scalePts(env, 6 * Math.pow(0.5, i)), filters: [{ type: 'bandpass', f: 600, q: 1.2 }], dest }));
    },
  },
  brass_band: {
    kind: 'bed', overlap: false, chunk: 8 * 0.5,
    fn: (s, t, len, env, dest) => {
      const g = Math.max(...env.map((e) => e[1])) * 3;
      const beat = 0.5; // 120 bpm
      const far = s.group({ dest, filters: [{ type: 'lowpass', f: 2000 }] });
      for (const [b, m, d] of MARCH) if (b * beat < len) playNote(s, 'cornet', t + b * beat, m, d * beat * 0.9, g, far);
      for (const [b, m] of MARCH_BASS) if (b * beat < len) playNote(s, 'cornet', t + b * beat, m - 12, beat * 0.45, g * 0.8, far);
      for (let b = 0; b < 8; b++) if (b * beat < len) playNote(s, 'drums', t + b * beat, b % 2 ? 'snare' : 'kick', 0.1, g * 0.4, far);
    },
  },
  stamp_mill: {
    kind: 'bed', overlap: false, chunk: 5,
    fn: (s, t, len, env, dest) => {
      const g = Math.max(...env.map((e) => e[1])) * 6;
      for (let x = 0; x < len - 0.1; x += 1 / 1.2) {
        s.tone({ at: t + x, f: 50, env: { a: 0.002, d: 0.08 }, gain: g, dest });
        s.noise({ at: t + x, env: { a: 0.0005, d: 0.01 }, gain: g * 0.3, filters: [{ type: 'bandpass', f: 1500, q: 1 }], dest });
      }
    },
  },
  windmill_creak: {
    kind: 'bed', overlap: false, chunk: 5,
    fn: (s, t, len, env, dest) => {
      const g = Math.max(...env.map((e) => e[1])) * 2;
      for (let x = 0; x < len - 0.6; x += 2.5) s.tone({ at: t + x, type: 'sawtooth', fPoints: [[0, 80], [0.3, 92], [0.6, 76]], env: [[0, 0], [0.15, g], [0.5, g * 0.7], [0.7, 0]], filters: [{ type: 'bandpass', f: 700, q: 5 }], dest });
    },
  },
  snow_hush: {
    kind: 'bed', overlap: true, gust: { rate: 0.08, depth: 0.4 },
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      s.noise({ at: t, color: 'brown', env: scalePts(env, 1.5), filters: [{ type: 'lowpass', f: 300 }], dest });
      s.noise({ at: t, env: scalePts(env, 0.25), filters: [{ type: 'highpass', f: 6000 }], dest });
      if (len > 1.2 && r.chance(0.3)) grains(s, t + r.range(0.5, len - 0.5), 0.3, 8, 1500, 4000, env[2][1] * 2, 0.006, 4, dest); // snow off a branch
    },
  },
  dust_storm_bed: {
    kind: 'bed', overlap: true, gust: { rate: 0.4, depth: 0.7 },
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      s.noise({ at: t, color: 'pink', env: scalePts(env, 4), filters: [{ type: 'bandpass', f: 500, q: 0.7 }], dest });
      s.noise({ at: t, env: scalePts(env, 1.6), filters: [{ type: 'highpass', f: 3000 }], dest });
      if (len > 1.2) grains(s, t + 0.5, len - 1, Math.round(len * 25), 2500, 8000, env[2][1] * 3, 0.004, 3, dest);
      if (r.chance(0.4)) woodKnock(s, t + r.range(0.5, len - 0.5), r.range(400, 900), env[2][1] * 2, 0.04, dest);
    },
  },
  crowd_murmur: {
    kind: 'bed', overlap: true,
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      // Six talkers: noise through syllable formants that jump every 0.15-0.3 s.
      for (let k = 0; k < 6; k++) {
        const talker = s.group({ dest, filters: [{ type: 'lowpass', f: 3000 }], pan: r.range(-0.8, 0.8) });
        let x = 0;
        while (x < len - 0.2) {
          const d = r.range(0.12, 0.3);
          const f1 = r.range(350, 800), f2 = r.range(1000, 2200);
          const gg = env[Math.min(env.length - 1, Math.round((x / len) * (env.length - 1)))][1] * r.range(0.5, 1.2) * 5;
          s.noise({ at: t + x, color: 'pink', env: [[0, 0], [d * 0.3, gg], [d, 0]], filters: [{ type: 'bandpass', f: f1, q: 4 }], dest: talker });
          s.noise({ at: t + x, color: 'pink', env: [[0, 0], [d * 0.3, gg * 0.6], [d, 0]], filters: [{ type: 'bandpass', f: f2, q: 5 }], dest: talker });
          x += d + (r.chance(0.2) ? r.range(0.2, 0.6) : 0.02);
        }
      }
    },
  },
  distant_industry: {
    kind: 'bed', overlap: true, gust: { rate: 0.05, depth: 0.2 },
    fn: (s, t, len, env, dest) => {
      s.noise({ at: t, color: 'brown', env: scalePts(env, 1.5), filters: [{ type: 'lowpass', f: 150 }], dest });
      const g = env[Math.floor(env.length / 2)][1];
      for (let x = FADE; x < len - FADE; x += 1.6) {
        s.tone({ at: t + x, f: 55, fEnd: 40, fTime: 0.1, env: { a: 0.003, d: 0.25 }, gain: g * 5, dest }); // steam hammer
        s.modal({ at: t + x + 0.002, freqs: [430, 1130], decays: 0.3, gain: g * 0.6, dest });
      }
    },
  },
  river_flow: {
    kind: 'bed', overlap: true, gust: { rate: 0.07, depth: 0.25 },
    fn: (s, t, len, env, dest) => {
      s.noise({ at: t, color: 'brown', env: scalePts(env, 1.5), filters: [{ type: 'lowpass', f: 1200 }], dest });
      s.noise({ at: t, color: 'pink', env: scalePts(env, 4), filters: [{ type: 'bandpass', f: 420, q: 1 }], dest });
    },
  },
  campfire: {
    kind: 'bed', overlap: true, gust: { rate: 0.3, depth: 0.3 },
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      s.noise({ at: t, color: 'brown', env: scalePts(env, 1.5), filters: [{ type: 'lowpass', f: 220 }], dest }); // roar
      s.noise({ at: t, env: scalePts(env, 0.15), filters: [{ type: 'highpass', f: 5000 }], dest }); // hiss
      const g = env[Math.floor(env.length / 2)][1];
      for (let x = FADE * 0.6; x < len - FADE * 0.6; x += r.range(0.03, 0.35)) {
        const pop = r.chance(0.15);
        s.noise({ at: t + x, env: { a: 0.0002, d: pop ? 0.006 : 0.002 }, gain: g * (pop ? r.range(8, 16) : r.range(2, 6)), filters: [{ type: 'bandpass', f: r.range(1500, 7000), q: 1.5 }], dest });
      }
      if (r.chance(0.15)) {
        const x = r.range(FADE, Math.max(FADE + 0.1, len - FADE));
        thud(s, t + x, 120, g * 3, 0.08, 800, dest); // log settles
        grains(s, t + x, 0.4, 12, 2000, 6000, g * 6, 0.004, 2, dest);
      }
    },
  },
  mountain_gust: {
    kind: 'bed', overlap: true, gust: { rate: 0.15, depth: 0.8 },
    fn: (s, t, len, env, dest) => {
      const r = s.rng;
      s.noise({ at: t, color: 'pink', env: scalePts(env, 12), filters: [{ type: 'bandpass', f: r.range(350, 450), fEnd: r.range(550, 750), fTime: len, q: 12 }], dest });
    },
  },

  // ---------------------------------------------------------------- events
  thunder: { kind: 'event', baseRate: 0.05, fn: (s, at, dest, p) => thunderAt(s, at, dest, Number(p.distance_m ?? 2000)) },
  owl_hoot: { kind: 'event', baseRate: 0.05, fn: (s, at, dest) => s.sub(owl, at, {}, dest) },
  coyote_yips: { kind: 'event', baseRate: 0.05, fn: (s, at, dest) => s.sub(coyote, at, {}, dest) },
  wolf_howl: { kind: 'event', baseRate: 0.03, fn: (s, at, dest) => s.sub(wolfHowl, at, {}, dest) },
  hawk_scream: { kind: 'event', baseRate: 0.05, fn: (s, at, dest) => s.sub(hawk, at, {}, dest) },
  crow_caw: { kind: 'event', baseRate: 0.1, fn: (s, at, dest) => s.sub(crow, at, {}, dest) },
  goose_honk: { kind: 'event', baseRate: 0.1, fn: (s, at, dest) => s.sub(goose, at, {}, dest) },
  cattle_low: { kind: 'event', baseRate: 0.1, fn: (s, at, dest) => s.sub(cattle, at, {}, dest) },
  rattle: { kind: 'event', baseRate: 0.05, fn: (s, at, dest) => s.sub(rattlesnake, at, { duration: 1.6 }, dest) },
  elk_bugle: {
    kind: 'event', baseRate: 0.05,
    fn: (s, at, dest) => {
      s.tone({ at, fPoints: [[0, 700], [1.5, 1500], [2.0, 1450]], env: [[0, 0], [0.3, 0.3], [1.9, 0.3], [2.05, 0]], vib: { rate: 6, depth: 20 }, dest });
      s.noise({ at, env: [[0, 0], [0.3, 0.05], [2, 0]], filters: [{ type: 'highpass', f: 3000 }], dest });
      let e = at + 2;
      for (let k = 0; k < 3; k++) e = s.tone({ at: at + 2.2 + k * 0.3, type: 'sawtooth', f: 120, env: [[0, 0], [0.03, 0.25], [0.2, 0]], filters: [{ type: 'lowpass', f: 700 }], dest });
      return e;
    },
  },
  meadowlark: {
    kind: 'event', baseRate: 0.1,
    fn: (s, at, dest) => {
      const r = s.rng;
      // Flute-like descending notes 2-4 kHz (an original generated phrase each time).
      let t = at;
      let f = r.range(3400, 4000);
      for (let k = 0; k < r.int(5, 8); k++) {
        const d = r.range(0.06, 0.15);
        s.tone({ at: t, f, fEnd: f * r.range(0.85, 1.05), fTime: d, vib: { rate: 30, depth: 25 }, env: [[0, 0], [d * 0.2, 0.3], [d, 0]], dest });
        t += d + r.range(0.02, 0.06);
        f = Math.max(2000, f * r.range(0.86, 0.98));
      }
      return t;
    },
  },
  eagle_chirp: {
    kind: 'event', baseRate: 0.03,
    fn: (s, at, dest) => {
      let e = at;
      for (let k = 0; k < s.rng.int(6, 8); k++) e = blip(s, at + k / 8, 2500, 2700, 0.05, 0.25, dest);
      return e;
    },
  },
  turkey_gobble: {
    kind: 'event', baseRate: 0.05,
    fn: (s, at, dest) => s.tone({ at, type: 'sawtooth', fPoints: [[0, 400], [0.3, 460], [0.6, 380], [0.8, 420]], am: { rate: 15, depth: 0.9 }, env: [[0, 0], [0.05, 0.3], [0.7, 0.25], [0.8, 0]], filters: [{ type: 'bandpass', f: 1100, q: 2 }], dest }),
  },
  prairie_chicken_boom: {
    kind: 'event', baseRate: 0.1,
    fn: (s, at, dest) => {
      s.tone({ at, f: 300, fEnd: 290, fTime: 1.5, env: [[0, 0], [0.6, 0.35], [1.2, 0.3], [1.5, 0]], dest });
      return s.tone({ at, f: 600, env: [[0, 0], [0.6, 0.06], [1.5, 0]], dest });
    },
  },
  grouse_drum: {
    kind: 'event', baseRate: 0.02,
    fn: (s, at, dest) => {
      // Thumps accelerating from 1 per s to 20 per s over 8 s.
      let t = 0;
      let e = at;
      while (t < 8) {
        const rate = 1 * Math.pow(20, t / 8);
        e = s.tone({ at: at + t, f: 40, env: { a: 0.003, d: 0.03 }, gain: 0.8, dest });
        t += 1 / rate;
      }
      return e;
    },
  },
  woodpecker_drum: {
    kind: 'event', baseRate: 0.05,
    fn: (s, at, dest) => {
      const rate = s.rng.range(15, 20);
      let e = at;
      for (let k = 0; k < rate * 2; k++) e = s.noise({ at: at + k / rate, env: { a: 0.0004, d: 0.01 }, gain: 0.4 * (1 - k / (rate * 2.5)), filters: [{ type: 'bandpass', f: 1800, q: 2 }], dest });
      return e;
    },
  },
  marmot_whistle: { kind: 'event', baseRate: 0.1, fn: (s, at, dest) => s.tone({ at, f: 2800, fEnd: 2650, fTime: 0.3, env: [[0, 0], [0.008, 0.35], [0.25, 0.3], [0.3, 0]], dest }) },
  pika_eep: { kind: 'event', baseRate: 0.2, fn: (s, at, dest) => blip(s, at, 3500, 3700, 0.06, 0.3, dest) },
  gull_laugh: {
    kind: 'event', baseRate: 0.2,
    fn: (s, at, dest) => {
      let e = at;
      for (let k = 0; k < s.rng.int(4, 7); k++) e = s.tone({ at: at + k * 0.14, type: 'sawtooth', f: 1100 * Math.pow(0.96, k), fEnd: 950 * Math.pow(0.96, k), fTime: 0.12, env: [[0, 0], [0.02, 0.2], [0.12, 0]], filters: [{ type: 'bandpass', f: 1600, q: 2 }], dest });
      return e;
    },
  },
  heron_croak: { kind: 'event', baseRate: 0.05, fn: (s, at, dest) => s.tone({ at, type: 'sawtooth', f: 150, fEnd: 130, fTime: 0.5, am: { rate: 40, depth: 0.8 }, env: [[0, 0], [0.03, 0.4], [0.45, 0.3], [0.5, 0]], filters: [{ type: 'bandpass', f: 600, q: 1.5 }], dest }) },
  gator_bellow: {
    kind: 'event', baseRate: 0.03,
    fn: (s, at, dest) => {
      s.tone({ at, f: 25, fEnd: 60, fTime: 1.0, env: [[0, 0], [0.4, 0.8], [1.6, 0.6], [2, 0]], dest });
      s.noise({ at, color: 'brown', env: [[0, 0], [0.4, 1.2], [2, 0]], filters: [{ type: 'lowpass', f: 200 }], dest });
      return grains(s, at + 0.4, 1.2, 30, 3000, 8000, 0.08, 0.008, 2, dest); // water dance
    },
  },
  dove_coo: {
    kind: 'event', baseRate: 0.05,
    fn: (s, at, dest) => {
      // "coo-OO-oo-oo" 0.3 / 0.6 / 0.3 / 0.3 s.
      let t = at;
      let e = at;
      for (const [d, g, f] of [[0.3, 0.2, 420], [0.6, 0.3, 450], [0.3, 0.2, 400], [0.3, 0.18, 390]] as const) {
        e = s.tone({ at: t, f, fEnd: f * 0.95, fTime: d, env: [[0, 0], [d * 0.3, g], [d, 0]], filters: [{ type: 'lowpass', f: 900 }], dest });
        s.noise({ at: t, color: 'pink', env: [[0, 0], [d * 0.3, g * 0.08], [d, 0]], filters: [{ type: 'bandpass', f: f * 2, q: 3 }], dest });
        t += d + 0.12;
      }
      return e;
    },
  },
  squirrel_chatter: {
    kind: 'event', baseRate: 0.1,
    fn: (s, at, dest) => {
      let e = at;
      for (let k = 0; k < 12; k++) e = s.noise({ at: at + k / 12, env: { a: 0.0005, d: 0.02 }, gain: 0.4, filters: [{ type: 'bandpass', f: 3000, q: 3 }], dest });
      return e;
    },
  },
  cowbell: {
    kind: 'event', baseRate: 0.2,
    fn: (s, at, dest) => {
      let e = at;
      for (let k = 0; k < s.rng.int(1, 3); k++) e = s.modal({ at: at + k * s.rng.range(0.3, 0.6), freqs: [540, 800, 1300].map((f) => s.rng.vary(f, 0.02)), decays: 0.6, amps: [1, 0.7, 0.4], gain: 0.25, dest });
      return e;
    },
  },
  goat_bell: { kind: 'event', baseRate: 0.1, fn: (s, at, dest) => s.modal({ at, freqs: [1200, 2100].map((f) => s.rng.vary(f, 0.02)), decays: 0.3, gain: 0.3, dest }) },
  church_bell: {
    kind: 'event', baseRate: 1 / 60,
    fn: (s, at, dest) => {
      let e = at;
      for (let k = 0; k < 6; k++) e = bell(s, at + k * 1.6, 220, 0.3, 4, dest, [1, 2, 2.38, 3.0, 4.0]);
      return e;
    },
  },
  distant_dynamite: {
    kind: 'event', baseRate: 0.03,
    fn: (s, at, dest) => {
      let e = s.noise({ at, color: 'brown', env: { a: 0.02, d: 1.5 }, gain: 3, filters: [{ type: 'lowpass', f: 100 }], dest });
      for (const [d, g] of [[0.4, 0.5], [0.9, 0.25]] as const) e = s.noise({ at: at + d, color: 'brown', env: { a: 0.03, d: 1.2 }, gain: 3 * g, filters: [{ type: 'lowpass', f: 100 }], dest });
      return e;
    },
  },
  distant_axe: {
    kind: 'event', baseRate: 0.03,
    fn: (s, at, dest) => {
      let e = at;
      for (let k = 0; k < s.rng.int(6, 12); k++) {
        const t = at + k * s.rng.vary(1.5, 0.1);
        s.noise({ at: t, env: { a: 0.0005, d: 0.02 }, gain: 0.5, filters: [{ type: 'bandpass', f: 1000, q: 2 }], dest });
        e = s.tone({ at: t, f: 300, env: { a: 0.001, d: 0.06 }, gain: 0.3, dest });
      }
      return e;
    },
  },
  saw_whine: {
    kind: 'event', baseRate: 0.03,
    fn: (s, at, dest) => s.tone({ at, type: 'sawtooth', f: 1100, fEnd: 1300, fTime: 4, am: { rate: 20, depth: 0.5 }, env: [[0, 0], [0.3, 0.12], [3.8, 0.12], [4.1, 0]], filters: [{ type: 'bandpass', f: 1800, q: 1 }], dest }),
  },
  banjo_drift: {
    kind: 'event', baseRate: 0.02,
    fn: (s, at, dest) => {
      // A 3-chord forward roll, 8 notes per second, 6 s (an original pattern).
      const chords = [[55, 59, 62, 67], [60, 64, 67, 72], [62, 66, 69, 74]];
      const roll = [0, 2, 3, 1, 2, 3, 0, 3];
      let e = at;
      for (let k = 0; k < 48; k++) {
        const ch = chords[Math.floor(k / 16) % 3];
        e = playNote(s, 'banjo', at + k / 8, ch[roll[k % 8]], 0.2, 0.7, dest, { seed: k });
      }
      return e;
    },
  },
  hound_baying: { kind: 'event', baseRate: 0.03, fn: (s, at, dest) => s.tone({ at, type: 'sawtooth', f: 450, fEnd: 380, fTime: 0.8, vib: { rate: 5, depth: 20 }, env: [[0, 0], [0.08, 0.35], [0.7, 0.3], [0.85, 0]], filters: [{ type: 'bandpass', f: 900, q: 2 }], dest }) },
  accordion_porch: {
    kind: 'event', baseRate: 0.02,
    fn: (s, at, dest) => {
      // A simple original waltz phrase in 3/4 (oom-pah-pah under a tune).
      const tune: Array<[number, number, number]> = [[0, 69, 1], [1, 72, 1], [2, 71, 1], [3, 69, 2], [5, 67, 1], [6, 65, 1], [7, 67, 1], [8, 69, 3], [11, 64, 1]];
      const beat = 0.42;
      let e = at;
      for (const [b, m, d] of tune) e = playNote(s, 'accordion', at + b * beat, m, d * beat * 0.95, 0.5, dest);
      for (let b = 0; b < 12; b++) playNote(s, 'accordion', at + b * beat, b % 3 === 0 ? 45 : 57, beat * 0.5, 0.3, dest);
      return e;
    },
  },
  train_whistle_far: {
    kind: 'event', baseRate: 1 / 45,
    fn: (s, at, dest) => {
      const g = s.group({ dest, filters: [{ type: 'lowpass', f: 1500 }] });
      let e = at;
      for (const f of [440, 554, 659]) e = s.tone({ at, f: f * 0.97, fEnd: f, fTime: 0.2, env: [[0, 0], [0.2, 0.18], [1.7, 0.15], [2, 0]], dest: g });
      s.noise({ at, env: [[0, 0], [0.2, 0.06], [2, 0]], filters: [{ type: 'bandpass', f: 1500, q: 1 }], dest: g });
      return e;
    },
  },
  steam_whistle: {
    kind: 'event', baseRate: 0.03,
    fn: (s, at, dest) => {
      let e = at;
      for (const f of [349, 440, 523]) e = s.tone({ at, type: 'triangle', f: f * 0.97, fEnd: f, fTime: 0.15, env: [[0, 0], [0.15, 0.18], [1.3, 0.15], [1.5, 0]], dest });
      s.noise({ at, env: [[0, 0], [0.15, 0.08], [1.5, 0]], filters: [{ type: 'bandpass', f: 1800, q: 1 }], dest });
      return e;
    },
  },
  foghorn: {
    kind: 'event', baseRate: 1 / 30,
    fn: (s, at, dest) => {
      s.tone({ at, type: 'sawtooth', f: 110, env: [[0, 0], [0.4, 0.4], [2.6, 0.35], [3, 0]], filters: [{ type: 'lowpass', f: 600 }], dest });
      return s.tone({ at, type: 'sawtooth', f: 165, env: [[0, 0], [0.4, 0.25], [2.6, 0.2], [3, 0]], filters: [{ type: 'lowpass', f: 600 }], dest });
    },
  },
  streetcar_bell: {
    kind: 'event', baseRate: 0.05,
    fn: (s, at, dest) => {
      s.modal({ at, freqs: [1500, 2400], decays: 0.5, gain: 0.3, dest });
      return s.modal({ at: at + 0.25, freqs: [1500, 2400], decays: 0.5, gain: 0.3, dest });
    },
  },
  yard_hammering: {
    kind: 'event', baseRate: 0.2,
    fn: (s, at, dest) => {
      let e = at;
      for (let k = 0; k < s.rng.int(3, 6); k++) e = s.modal({ at: at + k * s.rng.range(0.4, 0.7), freqs: [420, 1130, 2210].map((f) => s.rng.vary(f, 0.03)), decays: [0.5, 0.35, 0.2], gain: 0.3, dest });
      return e;
    },
  },
  heat_tick: { kind: 'event', baseRate: 0.5, fn: (s, at, dest) => s.noise({ at, env: { a: 0.0003, d: 0.003 }, gain: 0.5, filters: [{ type: 'highpass', f: 3000 }], dest }) },
  spadefoot_bleat: { kind: 'event', baseRate: 0.3, fn: (s, at, dest) => s.tone({ at, type: 'sawtooth', f: 1200, fEnd: 1100, fTime: 0.6, am: { rate: 30, depth: 0.8 }, env: [[0, 0], [0.05, 0.25], [0.55, 0.2], [0.6, 0]], filters: [{ type: 'bandpass', f: 1300, q: 3 }], dest }) },
  tree_creak: { kind: 'event', baseRate: 0.1, fn: (s, at, dest) => creak(s, at, s.rng.range(0.8, 1.6), s.rng.range(250, 450), 0.3, dest) },
  cart_traffic: {
    kind: 'event', baseRate: 0.1,
    fn: (s, at, dest) => {
      const r = s.rng;
      // A wagon passing on a hard street: wheels rumble and a walking horse.
      s.noise({ at, color: 'brown', env: [[0, 0], [1.5, 1.2], [3, 0]], filters: [{ type: 'lowpass', f: 500 }], dest });
      grains(s, at + 0.5, 2, 25, 800, 3000, 0.1, 0.01, 2, dest);
      let e = at;
      for (let k = 0; k < 8; k++) e = s.noise({ at: at + 0.2 + k * 0.33 + r.range(-0.02, 0.02), env: { a: 0.0005, d: 0.03 }, gain: 0.35 * Math.sin((Math.PI * (k + 1)) / 9), color: 'pink', filters: [{ type: 'bandpass', f: 900, q: 1.5 }], dest });
      return Math.max(e, at + 3);
    },
  },
};

export function thunderAt(s: Synth, at: number, dest: AudioNode, distanceM: number): number {
  const r = s.rng;
  const near = distanceM < 800;
  const dur = r.range(3, 6);
  // Rolling: brown noise lowpass 150 Hz with an irregular decaying 4-8 Hz flutter.
  const pts: Pts = [[0, 0]];
  for (let x = 0.05; x < dur; x += 1 / r.range(4, 8)) pts.push([x, Math.exp(-x / (dur * 0.45)) * r.range(0.4, 1) * (x < 0.3 ? x / 0.3 : 1)]);
  pts.push([dur, 0]);
  s.noise({ at, color: 'brown', env: scalePts(pts, 5), filters: [{ type: 'lowpass', f: near ? 400 : 150 }], dest });
  s.tone({ at, f: 45, fEnd: 28, fTime: 1.5, env: [[0, 0], [0.2, 0.4], [2, 0]], dest });
  if (near) {
    s.noise({ at, env: { a: 0.0005, d: 0.03 }, gain: 1.2, dest }); // the 30 ms white crack
    s.noise({ at: at + 0.02, color: 'pink', env: [[0, 0], [0.05, 0.8], [0.6, 0]], filters: [{ type: 'bandpass', f: 1200, fEnd: 300, fTime: 0.6, q: 0.7 }], dest }); // tearing
  }
  return at + dur;
}

export const RECIPE_IDS = Object.keys(RECIPES);

// ------------------------------------------------------------------ the generator
/** Build cursors that play a palette into `dest`. Shared by the region and named ambiences. */
export function paletteCursors(s: Synth, layers: PaletteLayer[], dest: AudioNode, p: SoundParams): Array<{ start?: number; step: (t: number, endAt: number) => number }> {
  const cursors: Array<{ start?: number; step: (t: number, endAt: number) => number }> = [];
  layers.forEach((L, idx) => {
    const rec = RECIPES[L.recipe];
    if (!rec) return;
    const g = dbToGain(L.gainDb + 6) * Number(p.level ?? 1);
    const ctxB: BedCtx = { seed: hashString(L.recipe + idx) ^ Number(p.seed_salt ?? 0), state: {}, p };
    if (rec.kind === 'bed' && L.mode === 'bed') {
      const chunk = rec.chunk ?? 6;
      cursors.push({
        start: 0,
        step: (t, endAt) => {
          const last = t + chunk >= endAt;
          const len = last ? endAt - t : chunk;
          if (len < 0.3) return t + chunk;
          const fadeIn = rec.overlap ? (t === 0 ? 0.5 : FADE) : 0;
          const env = chunkEnv(t, len, g, ctxB.seed, rec.gust, fadeIn, rec.overlap || last ? Math.min(FADE, len / 2) : 0);
          rec.fn(s, t, len, env, dest, ctxB);
          return t + (rec.overlap ? Math.max(0.5, len - FADE) : len);
        },
      });
    } else {
      const fn = rec.kind === 'event' ? rec.fn : null;
      const rate = L.mode === 'events' ? L.ratePerSec : rec.kind === 'event' ? rec.baseRate : 0;
      if (!fn || rate <= 0) return;
      const rr = s.rng.fork(L.recipe + idx);
      let first = true;
      cursors.push({
        start: 0,
        step: (t, endAt) => {
          const wait = first ? rr.range(0.3, Math.min(6, 1.5 / rate)) : Math.max(0.4, -Math.log(1 - rr.next() * 0.999) / rate);
          first = false;
          const at = t + wait;
          if (at >= endAt - 0.5) return at;
          const d = L.distance ? rr.range(L.distance[0], L.distance[1]) : 20;
          const near = L.distance ? 1 - 0.5 * ((d - L.distance[0]) / Math.max(1, L.distance[1] - L.distance[0])) : 1;
          const grp = s.group({ dest, gain: g * near * 2, pan: rr.range(-0.8, 0.8), filters: [{ type: 'lowpass', f: airCutoffHz(d) }] });
          fn(s, at, grp, { distance_m: d });
          return at;
        },
      });
    }
  });
  return cursors;
}

export const ambienceRegion: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const layers = ambiencePalette(String(p.region ?? 'big_lonesome'), String(p.time_of_day ?? 'day'), String(p.weather ?? 'clear'), String(p.season ?? 'summer'));
  return runLoop(s, paletteCursors(s, layers, s.out, p), { tail: 3 });
};

/** One of the brief's named ambiences (amb_wind_grass, amb_city, ...). */
export function namedAmbience(name: string): SoundFn {
  return (ctx, dest, p, rng) => {
    const s = new Synth(ctx, dest, p, rng);
    const layers = NAMED_PALETTES[name].map((l) => ({ ...l, gainDb: l.gainDb + (name === 'amb_rain' ? 20 * Math.log10(Math.max(0.1, Number(p.intensity ?? 0.7)) / 0.7) : 0) }));
    return runLoop(s, paletteCursors(s, layers, s.out, p), { tail: 3 });
  };
}

/** A single recipe as a positioned emitter (creek near water, church bell in town, ...). */
export const ambienceLayer: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const recipe = String(p.recipe ?? 'wind_bed');
  const rec = RECIPES[recipe];
  const layer: PaletteLayer = { recipe, mode: rec?.kind === 'event' ? 'events' : 'bed', ratePerSec: rec?.kind === 'event' ? Math.max(rec.baseRate, 0.2) : 0, distance: null, gainDb: recipeGainDb(recipe) };
  return runLoop(s, paletteCursors(s, [layer], s.out, p), { tail: 3 });
};

export const thunder: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const d = Number(p.distance_m ?? 1500);
  const g = s.group({ filters: [{ type: 'lowpass', f: airCutoffHz(d / 4) }], gain: 1.4 });
  thunderAt(s, 0, g, d);
  return s.handle();
};

export { midiToHz };
