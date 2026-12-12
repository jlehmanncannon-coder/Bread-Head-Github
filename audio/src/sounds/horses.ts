/**
 * Horses: hoofbeats by gait and surface with correct footfall rhythm, vocal cues, tack,
 * mounting, skids, jumps, splashes, breathing. Rhythm comes from gait.ts (pure, tested).
 */
import { Synth, oneShot, clamp } from '../engine/synth';
import { runLoop } from '../engine/loop';
import type { SoundFn, SoundParams } from '../engine/types';
import { creak, grains, rattle, slide, thud, whoosh, woodKnock } from './prims';
import { footfallPattern, strideFrequency, V_REF, type Gait } from './gait';
import { scale, vocal } from './vocal';

export const HOOF_SURFACES = ['dirt', 'grass', 'stone', 'planks', 'sand', 'mud', 'snow', 'water', 'gravel'] as const;
const GAIT_WEIGHT: Record<string, number> = { walk: 0.55, trot: 0.75, amble: 0.6, canter: 0.88, gallop: 1 };

/** One hoof hitting the ground. */
export function hoofStrike(s: Synth, at: number, surface: string, weight: number, shod: boolean, fore: boolean): void {
  const r = s.rng;
  const w = weight * (fore ? 1 : 0.82) * r.vary(1, 0.1);
  // The hollow "clop" of the hoof capsule; present on firm ground.
  const clop = (g: number, f = 650) => {
    s.tone({ at, f: r.vary(f, 0.08), fEnd: f * 0.85, fTime: 0.03, env: { a: 0.0008, d: 0.05 }, gain: 0.2 * g });
    s.noise({ at, color: 'pink', env: { a: 0.0006, d: 0.03 }, gain: 0.45 * g, filters: [{ type: 'bandpass', f: r.vary(f * 1.5, 0.1), q: 1.6 }] });
  };
  switch (surface) {
    case 'stone':
    case 'gravel':
      if (shod) {
        // Iron on stone: a bright clip with a short ring.
        s.noise({ at, env: { a: 0.0003, d: 0.008 }, gain: 0.55 * w, filters: [{ type: 'bandpass', f: r.vary(3000, 0.12), q: 1.8 }] });
        s.modal({ at, freqs: [r.vary(2300, 0.06), r.vary(3700, 0.06), r.vary(5200, 0.06)], decays: [0.05, 0.035, 0.02], amps: [0.5, 0.35, 0.2], gain: 0.08 * w });
      }
      clop(w * (shod ? 0.7 : 1), 720);
      thud(s, at, 110, 0.3 * w, 0.05, 900);
      if (surface === 'gravel') grains(s, at, 0.1, 14, 1500, 6000, 0.1 * w, 0.008, 2.5);
      break;
    case 'planks':
      // Bridge planks: loud hollow boom (horses.md: "loud hoofbeats").
      woodKnock(s, at, r.vary(190, 0.1), 0.7 * w, 0.1);
      s.tone({ at, f: r.vary(95, 0.08), fEnd: 75, fTime: 0.1, env: { a: 0.002, d: 0.16 }, gain: 0.45 * w });
      clop(w * 0.6, 600);
      if (shod) s.noise({ at, env: { a: 0.0003, d: 0.005 }, gain: 0.2 * w, filters: [{ type: 'bandpass', f: 2600, q: 2 }] });
      break;
    case 'grass':
      thud(s, at, 75, 0.45 * w, 0.07, 450);
      clop(w * 0.25, 600);
      s.noise({ at, env: [[0, 0], [0.02, 0.1 * w], [0.12, 0]], filters: [{ type: 'bandpass', f: 3500, q: 0.7 }] });
      break;
    case 'sand':
      thud(s, at, 70, 0.4 * w, 0.06, 400);
      s.noise({ at, env: [[0, 0], [0.03, 0.15 * w], [0.18, 0]], filters: [{ type: 'bandpass', f: 4800, q: 0.6 }] });
      break;
    case 'mud':
      s.noise({ at, color: 'pink', env: { a: 0.003, d: 0.1 }, gain: 0.6 * w, filters: [{ type: 'lowpass', f: 650 }, { type: 'peaking', f: 330, q: 3, gain: 9 }] });
      thud(s, at, 70, 0.35 * w, 0.07, 400);
      s.tone({ at: at + 0.14, f: r.range(170, 230), fEnd: r.range(420, 560), fTime: 0.05, env: { a: 0.004, d: 0.05 }, gain: 0.14 * w, filters: [{ type: 'bandpass', f: 480, q: 2 }] });
      break;
    case 'snow':
      thud(s, at, 80, 0.3 * w, 0.06, 450);
      grains(s, at, 0.12, 22, 900, 3200, 0.15 * w, 0.006, 5);
      break;
    case 'water':
      s.noise({ at, color: 'pink', env: [[0, 0], [0.03, 0.6 * w], [0.35, 0]], filters: [{ type: 'lowpass', f: 1600, fEnd: 600, fTime: 0.35 }] });
      s.noise({ at: at + 0.02, env: [[0, 0], [0.02, 0.2 * w], [0.25, 0]], filters: [{ type: 'bandpass', f: 3200, q: 0.7 }] });
      for (let i = 0; i < 4; i++) s.tone({ at: at + r.range(0.05, 0.4), f: r.range(500, 1400), fEnd: r.range(1000, 2400), fTime: 0.02, env: { a: 0.001, d: 0.03 }, gain: 0.05 * w });
      break;
    case 'dirt':
    default:
      thud(s, at, 85, 0.5 * w, 0.07, 600);
      clop(w * 0.55, 620);
      grains(s, at + 0.004, 0.08, 6, 1200, 4500, 0.05 * w, 0.008, 2);
  }
}

export const horseHoof: SoundFn = oneShot((s) => {
  const leg = s.str('leg', 'LF');
  hoofStrike(s, 0, s.str('surface', 'dirt'), GAIT_WEIGHT[s.str('gait', 'trot')] ?? 0.75, s.bool('shod', true), leg.endsWith('F'));
});

/** Continuous hoofbeats with the right rhythm for the gait; live-updatable gait, speed, surface, phase. */
export const horseGait: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const st: SoundParams = { ...p };
  let phase = 0; // stride count (float)
  let lastGait = String(st.gait ?? 'trot') as Gait;
  const stride = () => {
    const g = String(st.gait ?? 'trot') as Gait;
    const speed = typeof st.speed === 'number' && st.speed > 0 ? st.speed : V_REF[g];
    return typeof st.stride_hz === 'number' && st.stride_hz > 0 ? st.stride_hz : strideFrequency(g, speed, typeof st.height === 'number' ? st.height : 1.6);
  };
  const step = (t: number): number => {
    const g = String(st.gait ?? 'trot') as Gait;
    if (g !== lastGait) {
      // Gait swaps wait for the next stride boundary (horses.md c.3).
      phase = Math.ceil(phase - 1e-6);
      lastGait = g;
    }
    const pat = footfallPattern(g);
    const frac = phase - Math.floor(phase);
    const f = stride();
    // All footfalls at this exact phase (pairs in trot and canter), with a few ms of human-ish spread.
    const here = pat.filter((x) => Math.abs(x.phase - frac) < 1e-6);
    for (const x of here) hoofStrike(s, t + s.rng.range(0, 0.012), String(st.surface ?? 'dirt'), GAIT_WEIGHT[g] ?? 0.75, st.shod !== false, x.fore);
    if (here.length && here[0].phase === pat[0].phase) {
      // Once per stride: tack jingle, and at canter/gallop the breath locked to the stride.
      if (g !== 'walk') rattle(s, t + 0.03, 0.05, 2, 4300, 0.02 * (GAIT_WEIGHT[g] ?? 0.7));
      if ((g === 'canter' || g === 'gallop') && st.breath !== false) {
        s.noise({ at: t + 0.55 / f, color: 'pink', env: [[0, 0], [0.04, 0.12], [0.18, 0]], filters: [{ type: 'bandpass', f: 600, q: 1.5 }, { type: 'peaking', f: 1500, q: 3, gain: 6 }] });
      }
    }
    // Advance to the next footfall phase.
    const next = pat.find((x) => x.phase > frac + 1e-6);
    const nextPhase = next ? Math.floor(phase) + next.phase : Math.floor(phase) + 1 + pat[0].phase;
    const dt = (nextPhase - phase) / f;
    phase = nextPhase;
    return t + dt;
  };
  return runLoop(s, [{ start: 0, step }], {
    onUpdate: (q) => {
      Object.assign(st, q);
      if (typeof q.phase === 'number') {
        // Re-sync to the animation's stride phase.
        phase = Math.floor(phase) + (((q.phase % 1) + 1) % 1);
      }
    },
    tail: 0.4,
  });
};

// ---------------------------------------------------------------- vocal cues
const HORSE_FORMANTS = (k = 1) => [
  { f: 850 * k, q: 4, g: 1 },
  { f: 1650 * k, q: 5, g: 0.7 },
  { f: 2800 * k, q: 6, g: 0.35 },
  { f: 380 * k, q: 3, g: 0.4 },
];

export const whinny: SoundFn = oneShot((s) => {
  const r = s.rng;
  const k = r.vary(1, 0.08) * s.num('pitch', 1);
  const tk = r.vary(1, 0.1);
  // Rise, a long wavering trill descending, then the nasal "huh-huh" tail.
  vocal(s, {
    f0: scale([[0, 420], [0.09, 980], [0.25, 1080], [0.55, 880], [0.85, 720], [1.1, 540], [1.25, 420]], k, tk),
    amp: scale([[0, 0], [0.06, 0.5], [0.3, 0.55], [0.9, 0.4], [1.15, 0.25], [1.3, 0]], 1, tk),
    formants: HORSE_FORMANTS(r.vary(1, 0.05)),
    vib: { rate: r.vary(13, 0.1), depth: 140 },
    rough: { rate: 37, depth: 0.45 },
    breath: 0.25,
    gain: 0.5,
  });
  for (let i = 0; i < 3; i++) {
    const t = 1.3 * tk + i * 0.13;
    vocal(s, { at: t, source: 'pulse', duty: 0.2, f0: [[0, 170 * k], [0.1, 140 * k]], amp: [[0, 0], [0.02, 0.4 - i * 0.1], [0.1, 0]], formants: [{ f: 450, q: 3, g: 1 }, { f: 1100, q: 4, g: 0.4 }], breath: 0.5, gain: 0.5 });
  }
});

export const horseScream: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Spooked: a sharp snort, then a high, harsh, broken whinny.
  snortAt(s, 0, 1.2);
  vocal(s, {
    at: 0.18,
    f0: [[0, 700], [0.05, 1350], [0.18, 1450], [0.3, 1100], [0.38, 1400], [0.6, 1000], [0.85, 650]],
    amp: [[0, 0], [0.03, 0.7], [0.3, 0.6], [0.36, 0.3], [0.4, 0.65], [0.75, 0.35], [0.9, 0]],
    formants: HORSE_FORMANTS(1.15),
    vib: { rate: r.vary(18, 0.1), depth: 180 },
    rough: { rate: 55, depth: 0.6 },
    breath: 0.4,
    gain: 0.55,
  });
});

function snortAt(s: Synth, at: number, k = 1): void {
  const r = s.rng;
  // Forced air through the nostrils: flutter at ~40 Hz through nasal resonances.
  s.noise({
    at,
    color: 'pink',
    env: [[0, 0], [0.012, 0.7 * k], [0.12, 0.35 * k], [0.32, 0]],
    filters: [{ type: 'bandpass', f: r.vary(900, 0.1), q: 1.2 }, { type: 'peaking', f: 2200, q: 2, gain: 6 }],
  });
  s.tone({ at, type: 'sawtooth', f: r.vary(42, 0.1), env: [[0, 0], [0.01, 0.12 * k], [0.25, 0]], filters: [{ type: 'lowpass', f: 900 }] });
}

export const snort: SoundFn = oneShot((s) => snortAt(s, 0, 1));

export const blow: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Lip flutter "brrrr": a relaxed horse.
  const dur = r.vary(0.85, 0.12);
  s.noise({ color: 'pink', env: [[0, 0], [0.05, 0.35], [dur * 0.7, 0.25], [dur, 0]], filters: [{ type: 'lowpass', f: 1600 }] });
  s.tone({ type: 'sawtooth', f: r.vary(30, 0.1), fEnd: 24, fTime: dur, env: [[0, 0], [0.05, 0.3], [dur * 0.7, 0.2], [dur, 0]], am: { rate: 30, depth: 0.9 }, filters: [{ type: 'lowpass', f: 700 }, { type: 'peaking', f: 300, q: 2, gain: 6 }] });
});

export const nicker: SoundFn = oneShot((s) => {
  const r = s.rng;
  const k = r.vary(1, 0.08);
  // Low, closed-mouth "huh-huh-huh-huh": pulsed at about 10 Hz.
  vocal(s, {
    source: 'pulse',
    duty: 0.15,
    f0: [[0, 125 * k], [0.3, 140 * k], [0.7, 105 * k]],
    amp: [[0, 0], [0.04, 0.5], [0.5, 0.4], [0.75, 0]],
    formants: [{ f: 420, q: 3, g: 1 }, { f: 950, q: 4, g: 0.45 }, { f: 2300, q: 5, g: 0.1 }],
    rough: { rate: r.vary(10, 0.1), depth: 0.95 },
    breath: 0.35,
    gain: 0.6,
  });
});

export const horseBreathing: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const st: SoundParams = { ...p };
  // Exertion 0 (rest, 0.25 Hz) to 1 (push, 1.6 Hz), horses.md b.5.
  const step = (t: number): number => {
    const e = clamp(Number(st.exertion ?? 0.3), 0, 1);
    const rate = 0.25 + 1.35 * e;
    const per = 1 / rate;
    const g = 0.08 + 0.25 * e;
    s.noise({ at: t, color: 'pink', env: [[0, 0], [per * 0.3, g * 0.5], [per * 0.42, 0]], filters: [{ type: 'bandpass', f: 1200, q: 1 }] }); // in
    s.noise({ at: t + per * 0.45, color: 'pink', env: [[0, 0], [0.03, g], [per * 0.45, 0]], filters: [{ type: 'bandpass', f: 700, q: 1.2 }, { type: 'peaking', f: 1800, q: 3, gain: 5 }] }); // out
    if (e < 0.4 && s.rng.chance(0.08)) snortAt(s, t + per * 0.5, 0.6);
    return t + per * s.rng.vary(1, 0.06);
  };
  return runLoop(s, [{ step }], { onUpdate: (q) => Object.assign(st, q) });
};

// ---------------------------------------------------------------- tack and actions
export const tackCreak: SoundFn = oneShot((s) => {
  const r = s.rng;
  creak(s, 0, r.vary(0.35, 0.2), r.vary(650, 0.15), 0.06);
  if (r.chance(0.6)) creak(s, r.range(0.15, 0.3), 0.25, r.vary(900, 0.15), 0.035);
  rattle(s, 0.05, 0.15, 3, 4000, 0.03);
});

export const saddleMount: SoundFn = oneShot((s) => {
  // Boot into stirrup (jingle), haul up with a big leather creak, weight lands, horse shifts a foot.
  rattle(s, 0, 0.08, 3, 3800, 0.06);
  creak(s, 0.1, 0.45, 600, 0.09);
  whoosh(s, 0.25, 0.3, 600, 1000, 0.08, 0.8);
  thud(s, 0.6, 90, 0.4, 0.1, 600);
  creak(s, 0.6, 0.3, 500, 0.08);
  hoofStrike(s, 0.85, 'dirt', 0.4, true, false);
});

export const saddleDismount: SoundFn = oneShot((s) => {
  creak(s, 0, 0.3, 550, 0.07);
  whoosh(s, 0.15, 0.3, 900, 600, 0.08, 0.8);
  thud(s, 0.48, 100, 0.35, 0.07, 700);
  thud(s, 0.53, 110, 0.25, 0.05, 700);
  rattle(s, 0.48, 0.1, 4, 4500, 0.05);
});

export const horseSkid: SoundFn = oneShot((s) => {
  const surf = s.str('surface', 'dirt');
  // Hard Plant: hind hooves scrape for 0.6 s with dust, front hooves stab.
  const f = surf === 'stone' ? [2600, 1800] : surf === 'mud' ? [500, 350] : [1500, 900];
  slide(s, 0, 0.6, f[0], f[1], 0.4, surf === 'mud' ? 2 : 0.8, 'pink');
  if (surf !== 'mud') grains(s, 0, 0.7, 50, 1200, 6000, 0.12, 0.01, 2);
  hoofStrike(s, 0.05, surf, 1, true, true);
  hoofStrike(s, 0.32, surf, 0.9, true, true);
  thud(s, 0.6, 70, 0.3, 0.1, 500);
});

export const horseJump: SoundFn = oneShot((s) => {
  const surf = s.str('surface', 'dirt');
  // Takeoff: forefeet, then both hind push off together, tack rattles, air.
  hoofStrike(s, 0, surf, 0.8, true, true);
  hoofStrike(s, 0.1, surf, 1, true, false);
  hoofStrike(s, 0.112, surf, 1, true, false);
  thud(s, 0.11, 60, 0.4, 0.12, 400);
  rattle(s, 0.15, 0.2, 5, 4200, 0.04);
  whoosh(s, 0.15, 0.5, 600, 900, 0.1, 0.8);
});

export const horseLand: SoundFn = oneShot((s) => {
  const surf = s.str('surface', 'dirt');
  const h = clamp(s.num('height', 1), 0.3, 3);
  const g = Math.min(1.4, 0.7 + 0.25 * h);
  hoofStrike(s, 0, surf, g, true, true);
  hoofStrike(s, 0.03, surf, g, true, true);
  thud(s, 0, 55, 0.5 * g, 0.15, 400);
  hoofStrike(s, 0.2, surf, g * 0.9, true, false);
  hoofStrike(s, 0.215, surf, g * 0.9, true, false);
  rattle(s, 0.02, 0.15, 5, 4200, 0.05);
  // A grunt of breath on impact.
  s.noise({ at: 0.04, color: 'pink', env: [[0, 0], [0.02, 0.2], [0.2, 0]], filters: [{ type: 'bandpass', f: 500, q: 1.5 }] });
});

export const horseSplash: SoundFn = oneShot((s) => {
  const r = s.rng;
  const k = s.num('speed', 1);
  // Entering water at speed: a big sheet splash, spray, then droplets falling back.
  s.noise({ color: 'pink', env: [[0, 0], [0.03, 0.8 * k], [0.6, 0]], filters: [{ type: 'lowpass', f: 2200, fEnd: 700, fTime: 0.6 }] });
  s.noise({ at: 0.02, env: [[0, 0], [0.05, 0.3 * k], [0.8, 0]], filters: [{ type: 'bandpass', f: 4000, q: 0.6 }] });
  thud(s, 0, 60, 0.4 * k, 0.2, 400);
  for (let i = 0; i < 25; i++) s.tone({ at: r.range(0.2, 1.4), f: r.range(500, 1800), fEnd: r.range(1200, 3000), fTime: 0.015, env: { a: 0.001, d: 0.03 }, gain: r.range(0.02, 0.06) * k });
});

export const playerWhistle: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Cash's two-note call whistle for his horse (fingers): rising then falling.
  const f = r.vary(2100, 0.04);
  s.tone({ fPoints: [[0, f * 0.8], [0.06, f], [0.22, f * 1.02]], env: [[0, 0], [0.03, 0.3], [0.2, 0.28], [0.25, 0]], vib: { rate: 6, depth: 10 } });
  s.tone({ at: 0.3, fPoints: [[0, f * 1.25], [0.08, f * 1.3], [0.35, f * 0.95]], env: [[0, 0], [0.03, 0.32], [0.3, 0.25], [0.38, 0]], vib: { rate: 6, depth: 12 } });
  s.noise({ env: [[0, 0], [0.03, 0.04], [0.65, 0.03], [0.7, 0]], filters: [{ type: 'bandpass', f, q: 3 }] });
});
