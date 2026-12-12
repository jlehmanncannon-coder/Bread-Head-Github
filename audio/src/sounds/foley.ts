/**
 * Movement and foley: footsteps by surface and pace, jumps, landings, slides, mantles, cloth,
 * spurs, fist fights, body falls, doors, saloon doors, furniture, crates, money, shop bells.
 */
import { Synth, oneShot } from '../engine/synth';
import type { SoundFn } from '../engine/types';
import { brassTink, creak, grains, rattle, slide, thud, whoosh, woodKnock } from './prims';
import { impactLayers } from './impacts';

export const SURFACES = ['boardwalk', 'dirt', 'grass', 'sand', 'snow', 'mud', 'stone', 'water', 'gravel'] as const;
export const PACES = ['walk', 'jog', 'run', 'sprint'] as const;
const PACE = { walk: { g: 0.5, gap: 0.07, bright: 0.85 }, jog: { g: 0.68, gap: 0.045, bright: 1 }, run: { g: 0.85, gap: 0.03, bright: 1.1 }, sprint: { g: 1, gap: 0.022, bright: 1.2 } } as const;

/** One boot contact on a surface: heel strike then toe roll. `w` = weight 0..1.5. */
export function footContact(s: Synth, at: number, surface: string, w: number, gap: number, bright = 1): void {
  const r = s.rng;
  const g = w * r.vary(1, 0.12);
  switch (surface) {
    case 'boardwalk': {
      // Hollow plank: boot heel knock, board resonance below, toe tap, sometimes a nail creak.
      woodKnock(s, at, r.vary(230, 0.12) * bright, 0.5 * g, 0.07);
      s.tone({ at, f: r.vary(115, 0.1), fEnd: 95, fTime: 0.08, env: { a: 0.002, d: 0.12 }, gain: 0.25 * g });
      woodKnock(s, at + gap, r.vary(420, 0.1) * bright, 0.22 * g, 0.03);
      if (r.chance(0.15)) creak(s, at + 0.02, 0.18, r.range(700, 1100), 0.02 * g);
      break;
    }
    case 'stone': {
      s.noise({ at, env: { a: 0.0004, d: 0.012 }, gain: 0.7 * g, filters: [{ type: 'bandpass', f: r.vary(2600, 0.15) * bright, q: 1.6 }] });
      thud(s, at, 140, 0.18 * g, 0.03, 1500);
      s.noise({ at: at + gap, env: { a: 0.0004, d: 0.01 }, gain: 0.35 * g, filters: [{ type: 'bandpass', f: r.vary(3400, 0.15), q: 2 }] });
      grains(s, at + gap, 0.05, 3, 3000, 7000, 0.05 * g, 0.005, 3);
      break;
    }
    case 'gravel': {
      thud(s, at, 110, 0.25 * g, 0.04, 900);
      grains(s, at, 0.09 + gap, 22, 1200, 6500, 0.16 * g, 0.009, 2.5);
      break;
    }
    case 'grass': {
      thud(s, at, 85, 0.25 * g, 0.05, 500);
      s.noise({ at, env: [[0, 0], [0.02, 0.18 * g], [0.12 + gap, 0]], filters: [{ type: 'bandpass', f: r.vary(3800, 0.15) * bright, q: 0.7 }] });
      s.noise({ at: at + gap, env: [[0, 0], [0.015, 0.1 * g], [0.08, 0]], filters: [{ type: 'highpass', f: 2500 }] });
      break;
    }
    case 'sand': {
      thud(s, at, 75, 0.2 * g, 0.05, 400);
      s.noise({ at, env: [[0, 0], [0.03, 0.22 * g], [0.16 + gap, 0]], filters: [{ type: 'bandpass', f: r.vary(5200, 0.12), q: 0.6 }] });
      grains(s, at + 0.01, 0.12, 10, 3000, 8000, 0.05 * g, 0.006, 2);
      break;
    }
    case 'snow': {
      // Compressed-snow squeak: a dense packet of small crunch grains plus a faint pitched squeak.
      thud(s, at, 90, 0.15 * g, 0.05, 500);
      grains(s, at, 0.11 + gap, 26, 900, 3500, 0.17 * g, 0.006, 5);
      s.tone({ at: at + 0.02, type: 'sawtooth', f: r.range(700, 1100), fEnd: r.range(500, 800), fTime: 0.06, env: [[0, 0], [0.02, 0.015 * g], [0.07, 0]], filters: [{ type: 'bandpass', f: 1600, q: 3 }] });
      break;
    }
    case 'mud': {
      // Squelch: wet lowpassed slap, then the suction release as the boot lifts.
      s.noise({ at, color: 'pink', env: { a: 0.003, d: 0.09 }, gain: 0.5 * g, filters: [{ type: 'lowpass', f: 700 }, { type: 'peaking', f: 380, q: 3, gain: 9 }] });
      thud(s, at, 80, 0.2 * g, 0.06, 400);
      const tl = at + 0.12 + gap * 2;
      s.tone({ at: tl, f: r.range(180, 260), fEnd: r.range(450, 650), fTime: 0.05, env: { a: 0.005, d: 0.05 }, gain: 0.12 * g, filters: [{ type: 'bandpass', f: 500, q: 2 }] });
      s.noise({ at: tl, color: 'pink', env: { a: 0.004, d: 0.05 }, gain: 0.25 * g, filters: [{ type: 'bandpass', f: 900, q: 2 }] });
      break;
    }
    case 'water': {
      // Wading: push of water, splash, droplets.
      s.noise({ at, color: 'pink', env: [[0, 0], [0.04, 0.45 * g], [0.3, 0]], filters: [{ type: 'lowpass', f: 1400, fEnd: 600, fTime: 0.3 }] });
      s.noise({ at: at + 0.02, env: [[0, 0], [0.02, 0.12 * g], [0.2, 0]], filters: [{ type: 'bandpass', f: 3500, q: 0.8 }] });
      for (let i = 0; i < 5; i++) s.tone({ at: at + r.range(0.05, 0.35), f: r.range(600, 1600), fEnd: r.range(1200, 2600), fTime: 0.02, env: { a: 0.001, d: 0.03 }, gain: 0.05 * g });
      break;
    }
    case 'dirt':
    default: {
      thud(s, at, 95, 0.35 * g, 0.05, 700);
      s.noise({ at, color: 'pink', env: { a: 0.002, d: 0.05 }, gain: 0.25 * g, filters: [{ type: 'bandpass', f: r.vary(1600, 0.15) * bright, q: 1 }] });
      grains(s, at + gap * 0.5, 0.06 + gap, 8, 1500, 5000, 0.07 * g, 0.007, 2);
    }
  }
}

function spurs(s: Synth, at: number, g: number): void {
  // Rowel spin: a short bright jingle with a ringing tail.
  rattle(s, at, 0.05, 4, 5200, 0.05 * g);
  s.modal({ at: at + 0.01, freqs: [s.rng.vary(3900, 0.03), s.rng.vary(6100, 0.03)], decays: [0.25, 0.15], gain: 0.03 * g });
}

export const footstep: SoundFn = oneShot((s) => {
  const pace = PACE[(s.str('pace', 'walk') as keyof typeof PACE)] ?? PACE.walk;
  footContact(s, 0, s.str('surface', 'dirt'), pace.g * s.num('weight', 1), pace.gap, pace.bright);
  if (s.bool('spurs', false)) spurs(s, 0.005, pace.g);
});

export const jump: SoundFn = oneShot((s) => {
  const surf = s.str('surface', 'dirt');
  // Push-off scuff, then cloth.
  footContact(s, 0, surf, 0.35, 0.02, 1.1);
  whoosh(s, 0.03, 0.25, 700, 1300, 0.12, 0.8);
});

export const land: SoundFn = oneShot((s) => {
  const surf = s.str('surface', 'dirt');
  const h = Math.max(0.2, s.num('height', 1));
  const g = Math.min(1.4, 0.6 + 0.25 * h);
  footContact(s, 0, surf, g, 0.012, 0.9);
  footContact(s, 0.018, surf, g * 0.8, 0.01, 0.9);
  thud(s, 0, 70, 0.3 * g, 0.09, 400);
  // Gear settling: holster, belt, hat.
  s.noise({ at: 0.03, color: 'pink', env: { a: 0.01, d: 0.12 }, gain: 0.08 * g, filters: [{ type: 'bandpass', f: 1200, q: 0.8 }] });
  rattle(s, 0.02, 0.06, 2, 4300, 0.03);
});

export const slideFoley: SoundFn = oneShot((s) => {
  const surf = s.str('surface', 'dirt');
  const dur = s.num('duration', 0.8);
  const map: Record<string, [number, number, number]> = { boardwalk: [900, 600, 3], stone: [2400, 1800, 1.2], sand: [4500, 3500, 0.6], snow: [2000, 1400, 1], mud: [500, 350, 2], grass: [3000, 2400, 0.7], water: [800, 500, 0.8], dirt: [1600, 1100, 0.8], gravel: [2500, 1800, 0.8] };
  const [f0, f1, q] = map[surf] ?? map.dirt;
  slide(s, 0, dur, f0, f1, 0.3, q, 'pink');
  if (surf === 'dirt' || surf === 'gravel' || surf === 'stone') grains(s, 0, dur, Math.round(dur * 40), 1500, 6000, 0.08, 0.008, 2);
  if (surf === 'boardwalk') creak(s, 0.05, dur * 0.8, 800, 0.04);
  footContact(s, dur, surf, 0.4, 0.02);
});

export const mantle: SoundFn = oneShot((s) => {
  // Hands slap the ledge, boots scrabble, body hauls over with cloth.
  const mat = s.str('surface', 'wood');
  if (mat === 'stone') {
    s.noise({ env: { a: 0.0005, d: 0.02 }, gain: 0.4, color: 'pink', filters: [{ type: 'bandpass', f: 1800, q: 1 }] });
    s.noise({ at: 0.04, env: { a: 0.0005, d: 0.02 }, gain: 0.35, color: 'pink', filters: [{ type: 'bandpass', f: 1700, q: 1 }] });
  } else {
    woodKnock(s, 0, 320, 0.3, 0.05);
    woodKnock(s, 0.045, 340, 0.25, 0.05);
  }
  slide(s, 0.12, 0.35, 900, 1500, 0.12, 0.8, 'pink');
  whoosh(s, 0.2, 0.4, 600, 1100, 0.1, 0.8);
  footContact(s, 0.55, mat === 'stone' ? 'stone' : 'boardwalk', 0.45, 0.02);
});

export const clothRustle: SoundFn = oneShot((s) => {
  const k = s.num('intensity', 0.5);
  const fabric = s.str('fabric', 'duster');
  const f = fabric === 'leather' ? 900 : fabric === 'silk' ? 3500 : 1800;
  const r = s.rng;
  const n = 2 + Math.round(k * 3);
  for (let i = 0; i < n; i++) {
    const t = r.range(0, 0.3);
    s.noise({ at: t, color: 'pink', env: [[0, 0], [r.range(0.02, 0.06), 0.12 * k + 0.03], [r.range(0.1, 0.2), 0]], filters: [{ type: 'bandpass', f: r.vary(f, 0.3), q: 0.9 }] });
  }
  if (fabric === 'leather') creak(s, 0.05, 0.2, 700, 0.02 * k);
});

export const spurJingle: SoundFn = oneShot((s) => spurs(s, 0, s.num('intensity', 1)));

export const punch: SoundFn = oneShot((s) => {
  const k = s.num('strength', 1);
  const target = s.str('target', 'body');
  const r = s.rng;
  // Cartoon-free but toy-like: knuckle slap + padded thud; jaw shots add the woody tok.
  s.noise({ env: { a: 0.0006, d: 0.03 }, gain: 0.6 * k, color: 'pink', filters: [{ type: 'bandpass', f: r.vary(1300, 0.15), q: 1 }] });
  s.noise({ env: { a: 0.0003, d: 0.006 }, gain: 0.3 * k, filters: [{ type: 'highpass', f: 2500 }] });
  if (target === 'face') {
    impactLayers(s, 0.001, 'head', 0.7 * k);
    thud(s, 0, 130, 0.35 * k, 0.08, 800);
  } else if (target === 'block') {
    thud(s, 0, 160, 0.25 * k, 0.05, 1200);
    s.noise({ at: 0.002, color: 'pink', env: { a: 0.001, d: 0.04 }, gain: 0.2, filters: [{ type: 'bandpass', f: 700, q: 1 }] });
  } else {
    thud(s, 0, 95, 0.55 * k, 0.12, 600);
    s.noise({ at: 0.004, color: 'pink', env: { a: 0.002, d: 0.1 }, gain: 0.15 * k, filters: [{ type: 'bandpass', f: 1500, q: 0.7 }] }); // shirt
  }
});

export const grapple: SoundFn = oneShot((s) => {
  const r = s.rng;
  const dur = s.num('duration', 1.2);
  // Tussle: cloth grabs, boot scuffs, a couple of shoves.
  for (let t = 0; t < dur; t += r.range(0.12, 0.25)) {
    s.noise({ at: t, color: 'pink', env: [[0, 0], [0.03, r.range(0.1, 0.22)], [0.15, 0]], filters: [{ type: 'bandpass', f: r.range(900, 2200), q: 0.9 }] });
    if (r.chance(0.35)) footContact(s, t + 0.05, 'dirt', 0.3, 0.02);
    if (r.chance(0.25)) thud(s, t + 0.02, 110, 0.25, 0.07, 600);
  }
});

export const bodyFall: SoundFn = oneShot((s) => {
  const surf = s.str('surface', 'dirt');
  const r = s.rng;
  // Blocky figure falling flat: big thud, a bounce of limbs, gear clatter, hat roll.
  const hard = surf === 'boardwalk' || surf === 'stone';
  thud(s, 0, hard ? 85 : 70, 0.8, 0.18, hard ? 1200 : 600);
  if (hard) {
    woodKnock(s, 0.002, surf === 'stone' ? 900 : 260, 0.35, 0.08);
    woodKnock(s, 0.11, surf === 'stone' ? 1100 : 320, 0.2, 0.05);
  } else impactLayers(s, 0.002, surf === 'mud' || surf === 'water' || surf === 'snow' || surf === 'sand' ? surf : 'dirt', 0.8);
  thud(s, r.range(0.09, 0.14), 110, 0.3, 0.07, 800);
  s.noise({ at: 0.01, color: 'pink', env: { a: 0.005, d: 0.2 }, gain: 0.12, filters: [{ type: 'bandpass', f: 1300, q: 0.8 }] });
  rattle(s, 0.02, 0.1, 3, 4200, 0.04);
});

export const door: SoundFn = oneShot((s) => {
  const action = s.str('action', 'open');
  const r = s.rng;
  if (action === 'open') {
    s.click(0, 1800, 0.25, 4, 3); // latch
    s.modal({ at: 0.002, freqs: [1450, 2900], decays: 0.04, gain: 0.05 });
    creak(s, 0.08, r.range(0.6, 0.9), r.range(800, 1300), 0.06);
  } else if (action === 'close') {
    creak(s, 0, 0.35, r.range(900, 1300), 0.04);
    woodKnock(s, 0.38, 150, 0.5, 0.12);
    thud(s, 0.38, 80, 0.4, 0.12, 500);
    s.click(0.4, 1700, 0.25, 4, 3);
  } else {
    // Slam (kicked).
    thud(s, 0, 70, 0.7, 0.2, 700);
    woodKnock(s, 0, 140, 0.6, 0.15);
    s.click(0.005, 1500, 0.3, 4, 3);
    rattle(s, 0.02, 0.1, 3, 3000, 0.04);
  }
});

export const saloonDoors: SoundFn = oneShot((s) => {
  const r = s.rng;
  const k = s.num('force', 1);
  // Two batwing flaps: hinge squeak each swing, the flaps knock as they pass, amplitude decays.
  let t = 0;
  let a = 1;
  const period = r.vary(0.62, 0.08);
  for (let i = 0; i < 5; i++) {
    creak(s, t, period * 0.45, r.vary(1500, 0.1) * (1 + 0.05 * i), 0.05 * a * k);
    if (i > 0) {
      woodKnock(s, t + period * 0.48, r.vary(380, 0.1), 0.35 * a * k, 0.06);
      woodKnock(s, t + period * 0.48 + r.range(0.01, 0.03), r.vary(420, 0.1), 0.25 * a * k, 0.05);
    }
    t += period * Math.pow(0.9, i);
    a *= 0.55;
  }
  whoosh(s, 0, 0.3, 500, 900, 0.1 * k, 0.8);
});

export const chairScrape: SoundFn = oneShot((s) => {
  const r = s.rng;
  const dur = s.num('duration', 0.45);
  // Stick-slip chatter of wooden legs on floorboards.
  s.tone({ type: 'sawtooth', fPoints: [[0, r.range(45, 70)], [dur * 0.5, r.range(70, 110)], [dur, r.range(40, 60)]], env: [[0, 0], [0.04, 0.12], [dur * 0.8, 0.1], [dur, 0]], filters: [{ type: 'bandpass', f: r.range(500, 800), q: 3 }, { type: 'peaking', f: 1500, q: 2, gain: 6 }] });
  slide(s, 0, dur, 1200, 900, 0.06, 1, 'pink');
  woodKnock(s, dur, 300, 0.25, 0.05);
});

export const tableFlip: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Scrape and tip, the crash, glassware and cards going everywhere.
  slide(s, 0, 0.25, 700, 1100, 0.12, 1.5, 'pink');
  creak(s, 0.05, 0.25, 600, 0.05);
  thud(s, 0.38, 65, 0.9, 0.25, 900);
  woodKnock(s, 0.38, 120, 0.7, 0.18);
  woodKnock(s, 0.4, 210, 0.4, 0.1);
  for (let i = 0; i < 3; i++) impactLayers(s, r.range(0.42, 0.9), 'glass', 0.4);
  for (let i = 0; i < 4; i++) brassTink(s, r.range(0.4, 1.1), 0.05, r.range(3500, 6000), 0.15);
  // Playing cards fluttering down.
  for (let i = 0; i < 12; i++) s.noise({ at: r.range(0.5, 1.6), env: { a: 0.002, d: 0.03 }, gain: 0.04, filters: [{ type: 'bandpass', f: r.range(3000, 6000), q: 1.2 }] });
});

export const crateBreak: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Planks crack (sharp splits), the box collapses, splinters and nails scatter.
  for (let i = 0; i < 4; i++) {
    const t = r.range(0, 0.06);
    s.noise({ at: t, env: { a: 0.0003, d: 0.012 }, gain: 0.5, filters: [{ type: 'bandpass', f: r.range(1500, 3500), q: 1.2 }] });
    woodKnock(s, t, r.range(250, 650), 0.35, 0.06);
  }
  thud(s, 0.02, 90, 0.6, 0.15, 900);
  grains(s, 0.03, 0.5, 40, 1200, 6000, 0.18, 0.012, 2.5);
  for (let i = 0; i < 5; i++) woodKnock(s, r.range(0.15, 0.7), r.range(300, 800), 0.15, 0.04);
  rattle(s, 0.2, 0.4, 3, 3800, 0.03);
});

export const coins: SoundFn = oneShot((s) => {
  const n = Math.max(1, Math.round(s.num('count', 5)));
  const r = s.rng;
  // Coins: bright FM pings, a few landing on each other.
  for (let i = 0; i < n; i++) {
    const t = i === 0 ? 0 : r.range(0, 0.08 + n * 0.02);
    brassTink(s, t, r.range(0.05, 0.12), r.range(4800, 7500), r.range(0.15, 0.35));
    if (r.chance(0.4)) brassTink(s, t + r.range(0.03, 0.08), 0.04, r.range(5000, 7000), 0.1);
  }
  s.noise({ env: { a: 0.002, d: 0.05 }, gain: 0.05, filters: [{ type: 'highpass', f: 4000 }] });
});

export const banknotes: SoundFn = oneShot((s) => {
  const n = Math.max(1, Math.round(s.num('count', 4)));
  const r = s.rng;
  // Crisp bills counted out: flick, snap.
  for (let i = 0; i < n; i++) {
    const t = i * r.vary(0.16, 0.15);
    s.noise({ at: t, env: [[0, 0], [0.015, 0.25], [0.06, 0]], filters: [{ type: 'bandpass', f: r.range(2500, 4500), q: 0.8 }] });
    s.noise({ at: t + 0.05, env: { a: 0.0004, d: 0.008 }, gain: 0.25, filters: [{ type: 'highpass', f: 3000 }] });
  }
});

export const shopBell: SoundFn = oneShot((s) => {
  const r = s.rng;
  // A small brass bell on a coiled spring above the door: struck, then wobbling for a few extra taps.
  const f = r.vary(2350, 0.04);
  let t = 0;
  let a = 0.4;
  for (let i = 0; i < 5; i++) {
    s.modal({ at: t, freqs: [f, f * 2.32, f * 3.86, f * 5.1], decays: [0.9, 0.6, 0.4, 0.25], amps: [0.6, 0.4, 0.25, 0.15], gain: a });
    t += r.range(0.09, 0.15);
    a *= 0.45;
  }
});

export const cashRegister: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Keys, the crank, bell "ching", drawer shooting out.
  for (let i = 0; i < 3; i++) {
    s.click(i * 0.12, 1800, 0.3, 4, 3);
    woodKnock(s, i * 0.12 + 0.003, 900, 0.1, 0.03);
  }
  for (let i = 0; i < 10; i++) s.click(0.42 + i * 0.022, r.range(2000, 2600), 0.12, 2, 3);
  s.modal({ at: 0.66, freqs: [2650, 3990, 6350, 8800], decays: [1.1, 0.8, 0.5, 0.3], amps: [0.5, 0.4, 0.3, 0.12], gain: 0.4 });
  slide(s, 0.68, 0.22, 600, 400, 0.18, 1.2, 'pink');
  thud(s, 0.9, 120, 0.4, 0.08, 1000);
  rattle(s, 0.9, 0.12, 5, 6000, 0.05);
});
