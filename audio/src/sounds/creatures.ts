/**
 * Animal calls for the common wildlife and livestock. Source-filter voices (vocal.ts) for
 * mammals, FM and sine chirps for birds, pulse trains for insects and the rattlesnake.
 */
import { Synth, oneShot } from '../engine/synth';
import { runLoop } from '../engine/loop';
import type { SoundFn } from '../engine/types';
import { scale, vocal } from './vocal';

export const coyote: SoundFn = oneShot((s) => {
  const r = s.rng;
  // A few yips, then a wavering howl that breaks into more yips.
  let t = 0;
  for (let i = 0; i < r.int(3, 5); i++) {
    const f = r.range(750, 1000);
    vocal(s, { at: t, source: 'triangle', f0: [[0, f], [0.05, f * 1.45], [0.11, f * 1.1]], amp: [[0, 0], [0.015, 0.4], [0.1, 0.2], [0.12, 0]], formants: [{ f: 1200, q: 3, g: 1 }, { f: 2500, q: 4, g: 0.3 }], breath: 0.1, gain: 0.5 });
    t += r.range(0.14, 0.24);
  }
  t += 0.1;
  const f = r.range(650, 780);
  vocal(s, {
    at: t,
    source: 'triangle',
    f0: [[0, f], [0.3, f * 1.45], [0.8, f * 1.5], [1.3, f * 1.2], [1.6, f * 0.95]],
    amp: [[0, 0], [0.15, 0.45], [1.2, 0.35], [1.6, 0]],
    formants: [{ f: 900, q: 2.5, g: 1, fEnd: 1300, fTime: 0.8 }, { f: 2300, q: 4, g: 0.25 }],
    vib: { rate: 7, depth: 70 },
    breath: 0.08,
    gain: 0.5,
  });
  t += 1.6;
  for (let i = 0; i < 2; i++) {
    const g = r.range(850, 1050);
    vocal(s, { at: t + i * 0.16, source: 'triangle', f0: [[0, g], [0.05, g * 1.4], [0.1, g]], amp: [[0, 0], [0.015, 0.3], [0.11, 0]], formants: [{ f: 1300, q: 3, g: 1 }], gain: 0.5 });
  }
});

export const wolfHowl: SoundFn = oneShot((s) => {
  const r = s.rng;
  const k = r.vary(1, 0.06);
  // Long, pure, "ooo" opening to "ahh", gently falling at the end.
  vocal(s, {
    source: 'triangle',
    f0: scale([[0, 330], [0.4, 470], [1.6, 500], [2.5, 470], [3.1, 360]], k),
    amp: [[0, 0], [0.4, 0.5], [2.4, 0.42], [3.1, 0]],
    formants: [{ f: 500, q: 3, g: 1, fEnd: 900, fTime: 1.5 }, { f: 1100, q: 4, g: 0.35, fEnd: 1500, fTime: 1.5 }],
    vib: { rate: 5, depth: 25 },
    breath: 0.05,
    gain: 0.6,
  });
});

export const crow: SoundFn = oneShot((s) => {
  const r = s.rng;
  const n = Math.round(s.num('calls', r.int(2, 3)));
  for (let i = 0; i < n; i++) {
    const t = i * r.range(0.45, 0.6);
    vocal(s, {
      at: t,
      source: 'saw',
      f0: [[0, r.vary(560, 0.08)], [0.12, r.vary(620, 0.08)], [0.3, r.vary(480, 0.08)]],
      amp: [[0, 0], [0.02, 0.45], [0.22, 0.35], [0.32, 0]],
      formants: [{ f: 1250, q: 3, g: 1 }, { f: 2400, q: 4, g: 0.5 }, { f: 3500, q: 5, g: 0.2 }],
      rough: { rate: 75, depth: 0.7 },
      breath: 0.35,
      gain: 0.45,
    });
  }
});

export const hawk: SoundFn = oneShot((s) => {
  const r = s.rng;
  // A raspy descending scream "kee-eeeer".
  vocal(s, {
    source: 'saw',
    f0: [[0, r.vary(2700, 0.05)], [0.12, 3100], [0.9, 2300], [1.6, 1700]],
    amp: [[0, 0], [0.05, 0.4], [1.0, 0.3], [1.6, 0]],
    formants: [{ f: 2900, q: 2, g: 1, fEnd: 2100, fTime: 1.5 }, { f: 4800, q: 3, g: 0.3 }],
    rough: { rate: 110, depth: 0.6 },
    breath: 0.55,
    gain: 0.4,
  });
});

export const owl: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Great horned pattern: hoo, h-hoo, hoo, hoo.
  const f = r.vary(330, 0.06);
  const pat: Array<[number, number]> = [
    [0, 0.35],
    [0.55, 0.12],
    [0.72, 0.3],
    [1.3, 0.38],
    [1.95, 0.38],
  ];
  for (const [t, d] of pat) {
    s.tone({ at: t, f: f * 1.03, fEnd: f * 0.97, fTime: d, env: [[0, 0], [d * 0.3, 0.35], [d * 0.7, 0.3], [d, 0]], filters: [{ type: 'lowpass', f: 800 }] });
    s.noise({ at: t, color: 'pink', env: [[0, 0], [d * 0.3, 0.03], [d, 0]], filters: [{ type: 'bandpass', f: f * 2, q: 3 }] });
  }
});

export const rattlesnake: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  // Tail rattle: keratin segments buzzing at about 50 Hz, in bursts.
  const step = (t: number, endAt: number): number => {
    const dur = Math.min(s.rng.range(0.8, 2.2), endAt - t);
    const rate = s.rng.range(45, 60);
    const n = Math.floor(dur * rate);
    for (let i = 0; i < n; i++) {
      const a = Math.min(1, i / 8, (n - i) / 8);
      s.noise({ at: t + i / rate + s.rng.range(-0.001, 0.001), env: { a: 0.0005, d: 0.008 }, gain: 0.3 * a, filters: [{ type: 'highpass', f: 3000 }, { type: 'peaking', f: 7000, q: 1, gain: 6 }] });
    }
    return t + dur + s.rng.range(0.15, 0.5);
  };
  return runLoop(s, [{ step }]);
};

export const cattle: SoundFn = oneShot((s) => {
  const r = s.rng;
  const k = r.vary(1, 0.1);
  const d = r.vary(1.6, 0.15);
  // "Mmm-ooo-uh": nasal start, mouth opens, falls away.
  vocal(s, {
    source: 'saw',
    f0: scale([[0, 115], [0.3, 140], [d * 0.7, 132], [d, 95]], k),
    amp: [[0, 0], [0.2, 0.35], [0.45, 0.55], [d * 0.8, 0.4], [d, 0]],
    formants: [{ f: 280, q: 3, g: 1, fEnd: 650, fTime: 0.45 }, { f: 900, q: 4, g: 0.4, fEnd: 1100, fTime: 0.5 }, { f: 2400, q: 6, g: 0.12 }],
    rough: { rate: 25, depth: 0.2 },
    breath: 0.12,
    gain: 0.55,
  });
});

export const sheep: SoundFn = oneShot((s) => {
  const r = s.rng;
  const k = r.vary(1, 0.12);
  // Bleat: tremolo at about 9 Hz on an "aah".
  vocal(s, {
    source: 'saw',
    f0: scale([[0, 290], [0.1, 330], [0.6, 300], [0.75, 260]], k),
    amp: [[0, 0], [0.05, 0.45], [0.6, 0.35], [0.75, 0]],
    formants: [{ f: 800, q: 3, g: 1 }, { f: 1500, q: 4, g: 0.5 }, { f: 2700, q: 5, g: 0.2 }],
    rough: { rate: r.vary(9, 0.1), depth: 0.8 },
    breath: 0.15,
    gain: 0.5,
  });
});

export const chicken: SoundFn = oneShot((s) => {
  const r = s.rng;
  // A few contented clucks, then a "ba-GAWK".
  let t = 0;
  for (let i = 0; i < r.int(3, 5); i++) {
    vocal(s, { at: t, source: 'saw', f0: [[0, r.range(380, 460)], [0.05, r.range(330, 380)]], amp: [[0, 0], [0.01, 0.35], [0.06, 0]], formants: [{ f: 900, q: 3, g: 1 }, { f: 2000, q: 4, g: 0.4 }], breath: 0.2, gain: 0.5 });
    t += r.range(0.18, 0.3);
  }
  vocal(s, { at: t, source: 'saw', f0: [[0, 420], [0.06, 400]], amp: [[0, 0], [0.01, 0.3], [0.07, 0]], formants: [{ f: 900, q: 3, g: 1 }], gain: 0.5 });
  vocal(s, { at: t + 0.12, source: 'saw', f0: [[0, 620], [0.08, 820], [0.35, 700]], amp: [[0, 0], [0.02, 0.5], [0.3, 0.35], [0.38, 0]], formants: [{ f: 1300, q: 3, g: 1 }, { f: 2600, q: 4, g: 0.5 }], rough: { rate: 60, depth: 0.4 }, breath: 0.3, gain: 0.5 });
});

export const dog: SoundFn = oneShot((s) => {
  const r = s.rng;
  const n = Math.round(s.num('barks', r.int(2, 3)));
  const size = s.num('size', 1);
  for (let i = 0; i < n; i++) {
    const t = i * r.range(0.28, 0.4);
    const f = r.vary(420 / size, 0.08);
    vocal(s, {
      at: t,
      source: 'saw',
      f0: [[0, f * 0.85], [0.03, f * 1.2], [0.14, f * 0.8]],
      amp: [[0, 0], [0.008, 0.6], [0.06, 0.4], [0.16, 0]],
      formants: [{ f: 600 / size, q: 2.5, g: 1, fEnd: 950 / size, fTime: 0.05 }, { f: 1500 / size, q: 3, g: 0.5 }, { f: 2800, q: 4, g: 0.2 }],
      rough: { rate: 40, depth: 0.3 },
      breath: 0.5,
      gain: 0.55,
    });
  }
});

export const cat: SoundFn = oneShot((s) => {
  const r = s.rng;
  const k = r.vary(1, 0.08);
  // "Mee-ow": formants slide i -> a -> u.
  vocal(s, {
    source: 'saw',
    f0: scale([[0, 560], [0.25, 740], [0.55, 640], [0.8, 470]], k),
    amp: [[0, 0], [0.06, 0.35], [0.5, 0.4], [0.8, 0]],
    formants: [
      { f: 400, q: 4, g: 1, fEnd: 900, fTime: 0.35 },
      { f: 2300, q: 5, g: 0.5, fEnd: 1100, fTime: 0.7 },
      { f: 3200, q: 6, g: 0.15 },
    ],
    vib: { rate: 6, depth: 20 },
    breath: 0.1,
    gain: 0.45,
  });
});

export const frog: SoundFn = oneShot((s) => {
  const r = s.rng;
  const kind = s.str('kind', 'bullfrog');
  if (kind === 'tree') {
    // Spring peeper style: short rising peeps.
    for (let i = 0; i < 4; i++) s.tone({ at: i * r.range(0.35, 0.5), f: r.vary(2600, 0.05), fEnd: 3100, fTime: 0.12, env: [[0, 0], [0.02, 0.25], [0.12, 0.2], [0.15, 0]] });
    return;
  }
  // Bullfrog "jug-o-rum": low pulsed drones.
  for (let i = 0; i < r.int(2, 3); i++) {
    const t = i * r.range(0.6, 0.8);
    vocal(s, { at: t, source: 'pulse', duty: 0.1, f0: [[0, r.vary(105, 0.08)], [0.4, 95]], amp: [[0, 0], [0.05, 0.6], [0.35, 0.5], [0.45, 0]], formants: [{ f: 220, q: 4, g: 1 }, { f: 480, q: 5, g: 0.4 }], rough: { rate: r.vary(28, 0.1), depth: 0.9 }, gain: 0.7 });
  }
});

export const goose: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Nasal honks, two or three.
  for (let i = 0; i < r.int(2, 3); i++) {
    const t = i * r.range(0.25, 0.4);
    vocal(s, { at: t, source: 'pulse', duty: 0.12, f0: [[0, r.vary(420, 0.06)], [0.05, r.vary(500, 0.06)], [0.18, 380]], amp: [[0, 0], [0.015, 0.45], [0.15, 0.35], [0.2, 0]], formants: [{ f: 1000, q: 4, g: 1 }, { f: 2300, q: 5, g: 0.6 }, { f: 3500, q: 6, g: 0.25 }], breath: 0.15, gain: 0.45 });
  }
});

/** A short, original songbird phrase (generated, never a real species' song verbatim). */
export function birdPhrase(s: Synth, at: number, g = 0.12, seedFreq?: number): number {
  const r = s.rng;
  const base = seedFreq ?? r.range(2200, 4200);
  let t = at;
  const n = r.int(3, 7);
  let end = at;
  for (let i = 0; i < n; i++) {
    const d = r.range(0.04, 0.14);
    const f0 = base * r.range(0.8, 1.35);
    const f1 = f0 * r.range(0.7, 1.4);
    end = s.tone({ at: t, f: f0, fEnd: f1, fTime: d, env: [[0, 0], [d * 0.2, g], [d * 0.8, g * 0.8], [d, 0]], vib: r.chance(0.3) ? { rate: r.range(25, 60), depth: 60 } : undefined });
    t += d + r.range(0.01, 0.08);
  }
  return end;
}

export const songbird: SoundFn = oneShot((s) => {
  birdPhrase(s, 0, 0.15);
});

export const cricketChirp = (s: Synth, at: number, f: number, g: number, pulses = 3): number => {
  let end = at;
  for (let i = 0; i < pulses; i++) end = s.tone({ at: at + i * 0.033, f, env: [[0, 0], [0.004, g], [0.014, g * 0.8], [0.02, 0]] });
  return end;
};
