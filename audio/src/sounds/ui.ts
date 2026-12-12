/**
 * Interface and story cues. Played straight (the bible's rule of the gap): period instruments,
 * small and sincere, never cartoon boings. The Gilded Hour's Tick is sample-accurate.
 */
import { Synth, oneShot, midiToHz } from '../engine/synth';
import { runLoop } from '../engine/loop';
import type { SoundFn, SoundParams } from '../engine/types';
import { brassTink, slide, thud, woodKnock } from './prims';
import { playNote } from '../music/instruments';
import { whistleBlast } from './vehicles';
import { tickInterval, toSample } from './tick';

export const uiTick: SoundFn = oneShot((s) => {
  woodKnock(s, 0, s.rng.vary(1800, 0.02), 0.25, 0.02);
});
export const uiSelect: SoundFn = oneShot((s) => {
  woodKnock(s, 0, 1500, 0.3, 0.03);
  woodKnock(s, 0.05, 2000, 0.22, 0.03);
});
export const uiBack: SoundFn = oneShot((s) => {
  woodKnock(s, 0, 1300, 0.28, 0.03);
  woodKnock(s, 0.05, 950, 0.22, 0.03);
});

function paperRustle(s: Synth, at: number, dur: number, g: number): void {
  const r = s.rng;
  for (let x = 0; x < dur; x += r.range(0.03, 0.08)) {
    s.noise({ at: at + x, env: [[0, 0], [0.01, g * r.range(0.3, 1)], [r.range(0.03, 0.08), 0]], filters: [{ type: 'bandpass', f: r.range(2000, 6000), q: 1.2 }] });
  }
}

export const mapOpen: SoundFn = oneShot((s) => {
  paperRustle(s, 0, 0.45, 0.3);
  s.noise({ at: 0.45, env: { a: 0.002, d: 0.05 }, gain: 0.35, filters: [{ type: 'bandpass', f: 1500, q: 0.8 }] }); // snap flat
  thud(s, 0.45, 150, 0.1, 0.05, 1500);
});
export const mapClose: SoundFn = oneShot((s) => {
  paperRustle(s, 0, 0.3, 0.25);
  slide(s, 0.25, 0.15, 3000, 1500, 0.08, 1);
  thud(s, 0.4, 180, 0.12, 0.04, 1500);
});

export const journalWrite: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Pencil strokes: rough scratch bursts with short pauses between words.
  let t = 0;
  const words = Math.round(s.num('words', 4));
  for (let w = 0; w < words; w++) {
    for (let k = 0; k < r.int(2, 4); k++) {
      const d = r.range(0.06, 0.16);
      s.noise({ at: t, env: [[0, 0], [0.01, 0.2], [d * 0.8, 0.15], [d, 0]], filters: [{ type: 'bandpass', f: r.range(3000, 5000), fEnd: r.range(2500, 5500), fTime: d, q: 1.5 }] });
      t += d + r.range(0.01, 0.04);
    }
    t += r.range(0.12, 0.25);
  }
});

export const purchase: SoundFn = oneShot((s) => {
  const r = s.rng;
  for (let i = 0; i < 4; i++) brassTink(s, r.range(0, 0.12), r.range(0.06, 0.12), r.range(5000, 7000), r.range(0.15, 0.3));
  s.modal({ at: 0.18, freqs: [2650, 3990, 6350], decays: [0.8, 0.6, 0.4], amps: [0.5, 0.35, 0.2], gain: 0.25 });
});

export const objectiveUpdated: SoundFn = oneShot((s) => {
  const d = s.group({ gain: 1 });
  playNote(s, 'piano', 0, 67, 0.4, 0.5, d);
  playNote(s, 'piano', 0.16, 74, 0.8, 0.55, d);
  journalScratch(s, 0.1);
});
function journalScratch(s: Synth, at: number): void {
  s.noise({ at, env: [[0, 0], [0.02, 0.06], [0.18, 0]], filters: [{ type: 'bandpass', f: 4000, q: 1.5 }] });
}

export const missionPassed: SoundFn = oneShot((s) => {
  // A short sincere resolution: guitar strum, fiddle rising to the tonic (original phrase in D).
  const d = s.group({ gain: 0.9 });
  [50, 57, 62, 66, 69].forEach((m, i) => playNote(s, 'guitar', i * 0.025, m, 2.2, 0.75, d, { seed: i }));
  playNote(s, 'fiddle', 0.05, 69, 0.45, 0.7, d);
  playNote(s, 'fiddle', 0.5, 71, 0.3, 0.7, d);
  playNote(s, 'fiddle', 0.8, 74, 1.4, 0.8, d);
  playNote(s, 'double_bass', 0, 38, 1.8, 0.8, d);
  [55, 59, 62, 67].forEach((m, i) => playNote(s, 'guitar', 0.8 + i * 0.03, m, 1.6, 0.55, d, { seed: 10 + i }));
  [50, 57, 62, 66].forEach((m, i) => playNote(s, 'guitar', 1.6 + i * 0.03, m, 1.6, 0.6, d, { seed: 20 + i }));
});

export const missionFailed: SoundFn = oneShot((s) => {
  // Low piano, a fiddle falling a minor third, a slow bass note. Played completely straight.
  const d = s.group({ gain: 0.9 });
  [45, 52, 57, 60].forEach((m, i) => playNote(s, 'piano', i * 0.02, m, 2.6, 0.5, d));
  playNote(s, 'fiddle', 0.3, 72, 0.9, 0.55, d);
  playNote(s, 'fiddle', 1.2, 71, 0.5, 0.5, d);
  playNote(s, 'fiddle', 1.7, 69, 1.5, 0.45, d);
  playNote(s, 'double_bass', 0, 33, 3, 0.7, d);
});

export const wantedCue: SoundFn = oneShot((s) => {
  // Law is coming: bass tremolo, a snare roll swelling, a fiddle minor-second stab.
  const d = s.group({ gain: 0.9 });
  for (let i = 0; i < 16; i++) playNote(s, 'double_bass', i * 0.07, i < 8 ? 40 : 41, 0.06, 0.5 + i * 0.02, d, { seed: i });
  for (let i = 0; i < 24; i++) playNote(s, 'drums', i * 0.045, 'snare', 0.05, 0.15 + (i / 24) * 0.5, d);
  playNote(s, 'fiddle', 1.1, 76, 0.6, 0.85, d);
  playNote(s, 'fiddle', 1.1, 77, 0.6, 0.6, d);
  playNote(s, 'drums', 1.1, 'kick', 0.2, 0.9, d);
});

export const allClear: SoundFn = oneShot((s) => {
  const d = s.group({ gain: 0.9 });
  [52, 59, 64, 68].forEach((m, i) => playNote(s, 'guitar', i * 0.04, m, 1.6, 0.5, d, { seed: i }));
  [57, 64, 69, 73].forEach((m, i) => playNote(s, 'guitar', 0.7 + i * 0.04, m, 1.8, 0.55, d, { seed: 9 + i }));
  playNote(s, 'harmonica', 0.7, 76, 1.3, 0.4, d);
});

/** The Reflex card slides down: a porcelain cup touched against its saucer, a card slide. */
export const slipWarning: SoundFn = oneShot((s) => {
  slide(s, 0, 0.25, 2500, 4500, 0.05, 1);
  s.modal({ at: 0.18, freqs: [3150, 5420, 7900].map((f) => s.rng.vary(f, 0.01)), decays: [0.35, 0.25, 0.15], amps: [0.5, 0.35, 0.2], gain: 0.25 });
  s.modal({ at: 0.27, freqs: [3150, 5420].map((f) => s.rng.vary(f, 0.01)), decays: [0.25, 0.15], gain: 0.1 });
});

export const reflexStifle: SoundFn = oneShot((s) => {
  // Composure held: the cup set down without a sound, a quiet exhale, a low piano note.
  s.noise({ color: 'pink', env: [[0, 0], [0.05, 0.12], [0.5, 0]], filters: [{ type: 'bandpass', f: 900, q: 0.8 }] });
  playNote(s, 'piano', 0.1, 50, 1.2, 0.35, s.out);
});

export const reflexIndulge: SoundFn = oneShot((s) => {
  // Breeding wins: a small music-box flourish (an original figure).
  const notes = [79, 83, 86, 91, 88, 84];
  notes.forEach((m, i) => s.modal({ at: i * 0.07, freqs: [midiToHz(m), midiToHz(m) * 3.9], decays: [0.6, 0.2], amps: [0.6, 0.15], gain: 0.25 }));
});

export const reflexFail: SoundFn = oneShot((s) => {
  // The cup rattles in its saucer.
  for (let i = 0; i < 6; i++) s.modal({ at: i * 0.045 + s.rng.range(0, 0.01), freqs: [s.rng.vary(3150, 0.01), s.rng.vary(5420, 0.01)], decays: [0.12, 0.08], gain: 0.15 * (1 - i * 0.1) });
  playNote(s, 'piano', 0.3, 46, 1.0, 0.35, s.out);
});

export const decencyUp: SoundFn = oneShot((s) => {
  playNote(s, 'piano', 0, 72, 0.4, 0.4, s.out);
  playNote(s, 'piano', 0.12, 81, 0.9, 0.45, s.out);
});
export const decencyDown: SoundFn = oneShot((s) => {
  playNote(s, 'piano', 0, 52, 0.4, 0.45, s.out);
  playNote(s, 'piano', 0.14, 51, 0.9, 0.45, s.out);
});

export const gildedEnter: SoundFn = oneShot((s) => {
  // Reverse cymbal swell: filtered noise rising over 0.4 s, cut clean (gunplay F.5).
  s.noise({ env: [[0, 0], [0.38, 0.45], [0.41, 0]], filters: [{ type: 'bandpass', f: 3000, fEnd: 7000, fTime: 0.4, q: 0.6 }] });
  s.noise({ color: 'pink', env: [[0, 0], [0.38, 0.25], [0.41, 0]], filters: [{ type: 'lowpass', f: 1200 }] });
  s.tone({ f: 110, fEnd: 82, fTime: 0.4, env: [[0, 0], [0.38, 0.2], [0.42, 0]] });
});

export const gildedExit: SoundFn = oneShot((s) => {
  // A coin "ting": two sine partials at 2.9 and 4.3 kHz decaying over 0.5 s.
  s.tone({ f: 2900, env: { a: 0.001, d: 0.5 }, gain: 0.3 });
  s.tone({ f: 4300, env: { a: 0.001, d: 0.4 }, gain: 0.2 });
});

const TICK_BUF = new WeakMap<BaseAudioContext, AudioBuffer>();
/** The watch tick: 3 ms noise click bandpassed at 4 kHz plus a 2.2 kHz sine ping over 60 ms (F.5). */
export function tickBuffer(ctx: BaseAudioContext): AudioBuffer {
  let b = TICK_BUF.get(ctx);
  if (b) return b;
  const sr = ctx.sampleRate;
  const n = Math.ceil(sr * 0.09);
  b = ctx.createBuffer(1, n, sr);
  const d = b.getChannelData(0);
  // RBJ bandpass at 4 kHz, Q 3, computed here so the buffer is identical everywhere.
  const w0 = (2 * Math.PI * 4000) / sr, al = Math.sin(w0) / (2 * 3);
  const a0 = 1 + al, b0 = al / a0, b2 = -al / a0, a1 = (-2 * Math.cos(w0)) / a0, a2 = (1 - al) / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  let seed = 12345;
  const click = Math.round(sr * 0.003);
  for (let i = 0; i < n; i++) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    const x = i < click ? ((seed / 4294967296) * 2 - 1) * (1 - i / click) : 0;
    const y = b0 * x + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    const ping = Math.sin((2 * Math.PI * 2200 * i) / sr) * Math.exp((-6.9 * i) / (sr * 0.06));
    d[i] = 1.6 * y + 0.35 * ping;
  }
  // Hard first sample so the onset is exactly at sample 0; fade the last 5 ms.
  d[0] = 0.5;
  const f = Math.round(sr * 0.005);
  for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f;
  TICK_BUF.set(ctx, b);
  return b;
}

export const gildedTick: SoundFn = oneShot((s) => {
  // Start exactly on a sample.
  const when = toSample(s.t0, s.ctx.sampleRate);
  s.t0 = when;
  s.bufferRaw(0, tickBuffer(s.ctx), 0.5 * s.num('level', 1));
});

export const gildedChain: SoundFn = oneShot((s) => {
  const c = Math.max(0, Math.min(6, Math.round(s.num('chain', 1))));
  s.tone({ f: 880 * Math.pow(1.122, c), env: { a: 0.002, d: 0.08 }, gain: 0.3 });
  s.tone({ f: 880 * Math.pow(1.122, c) * 2, env: { a: 0.002, d: 0.05 }, gain: 0.08 });
});

/**
 * A running Tick at the chain's interval (or interval_s), every tick on the sample grid with
 * no drift. update({chain}) changes the interval from the next tick.
 */
export const gildedTickTrack: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const st: SoundParams = { ...p };
  const sr = ctx.sampleRate;
  const buf = tickBuffer(ctx);
  // Ticks are placed in absolute context time from the start, each rounded to a sample.
  const t0 = s.t0;
  let k = 0;
  let base = 0; // seconds offset where the current interval began
  let baseK = 0;
  let iv = typeof st.interval_s === 'number' && st.interval_s > 0 ? st.interval_s : tickInterval(Number(st.chain ?? 0));
  const step = (t: number): number => {
    const when = toSample(t0 + base + (k - baseK) * iv, sr);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = 0.5;
    src.connect(g).connect(s.out);
    src.start(when);
    s.extend(s.L(when) + buf.duration);
    k++;
    return s.L(t0 + base + (k - baseK) * iv);
  };
  return runLoop(s, [{ step }], {
    onUpdate: (q) => {
      Object.assign(st, q);
      const next = typeof st.interval_s === 'number' && st.interval_s > 0 ? st.interval_s : tickInterval(Number(st.chain ?? 0));
      if (next !== iv) {
        base = base + (k - baseK) * iv;
        baseK = k;
        iv = next;
      }
    },
    tail: 0.1,
  });
};

export const agencyBell: SoundFn = oneShot((s) => {
  // A polite brass desk bell: one clear ding. "We Never Nap."
  const f = s.rng.vary(2093, 0.005);
  s.noise({ env: { a: 0.0003, d: 0.004 }, gain: 0.15, filters: [{ type: 'highpass', f: 3000 }] });
  s.modal({ freqs: [f, f * 2.76, f * 5.4, f * 0.5], decays: [1.6, 0.8, 0.4, 1.0], amps: [0.6, 0.3, 0.15, 0.08], gain: 0.4 });
});

export const captureWhistle: SoundFn = oneShot((s) => {
  // The Courtesy's whistle: two cheerful, slightly pompous toots in a major chord.
  const chord = [392, 494, 587];
  whistleBlast(s, 0, 0.35, chord, 0.8);
  whistleBlast(s, 0.55, 0.9, chord.map((f) => f * 1.335), 0.85);
});
