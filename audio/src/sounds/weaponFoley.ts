/**
 * Weapon handling foley: cocking, cylinders, gates, levers, pumps, bolts, break actions,
 * cases, bows, thrown weapons, melee swings, lasso, holster and draw, dynamite and explosions.
 */
import { Synth, oneShot, clamp } from '../engine/synth';
import { runLoop } from '../engine/loop';
import { airCutoffHz, distantMix } from '../engine/spatial';
import type { SoundFn } from '../engine/types';
import { brassTink, creak, grains, hammerFall, metalClack, ratchet, slide, thud, whoosh, woodKnock } from './prims';

// ---------- helpers used by weapon_fire ----------

export function bowRelease(s: Synth, at: number, size = 1): void {
  const r = s.rng;
  // String slap on the bracer and limb thump.
  s.tone({ at, type: 'triangle', f: r.vary(118 / size, 0.05), fEnd: 90 / size, fTime: 0.15, env: { a: 0.001, d: 0.18 }, gain: 0.45 * size });
  s.noise({ at, color: 'pink', env: { a: 0.0005, d: 0.03 }, gain: 0.9 * size, filters: [{ type: 'bandpass', f: 1400, q: 1.2 }] });
  thud(s, at + 0.002, 70, 0.25 * size, 0.08, 500);
  // String vibration buzz, damped quickly.
  s.tone({ at, type: 'sawtooth', f: r.vary(160 / size, 0.05), env: { a: 0.001, d: 0.12 }, gain: 0.06, filters: [{ type: 'lowpass', f: 1800 }] });
  // Arrow leaving.
  whoosh(s, at + 0.01, 0.16, 2600, 900, 0.22, 1.5);
}

export type ThrownKind = 'knife' | 'hatchet' | 'blasting_stick' | 'firebomb';
export function thrownWhoosh(s: Synth, at: number, kind: ThrownKind): void {
  const r = s.rng;
  // Arm swing and cloth.
  whoosh(s, at, 0.22, 600, 1400, 0.18, 0.9);
  if (kind === 'knife') whoosh(s, at + 0.12, 0.45, 2400, 1500, 0.22, 2.2, { rate: r.vary(14, 0.1), depth: 0.8 });
  if (kind === 'hatchet') whoosh(s, at + 0.12, 0.55, 900, 600, 0.35, 1.6, { rate: r.vary(7.5, 0.1), depth: 0.9 });
  if (kind === 'blasting_stick') {
    whoosh(s, at + 0.12, 0.6, 1100, 700, 0.25, 1.4, { rate: r.vary(5, 0.1), depth: 0.8 });
    fuseSizzle(s, at, 0.9, 0.12);
  }
  if (kind === 'firebomb') {
    whoosh(s, at + 0.12, 0.6, 500, 350, 0.35, 1.1, { rate: 3.5, depth: 0.6 });
    // Liquid slosh and the rag's flame flutter.
    s.noise({ at: at + 0.05, color: 'pink', env: { a: 0.02, h: 0.1, d: 0.3 }, gain: 0.2, filters: [{ type: 'bandpass', f: 450, q: 3 }] });
    s.noise({ at: at + 0.1, color: 'brown', env: { a: 0.05, h: 0.3, d: 0.3 }, gain: 0.4, filters: [{ type: 'lowpass', f: 300 }] });
  }
}

export function meleeSwing(s: Synth, at: number, kind: 'knife' | 'cane' | 'skillet' | 'fist'): void {
  const p = { knife: [3000, 1800, 0.2, 0.22, 2.4], cane: [1900, 900, 0.28, 0.3, 2], skillet: [700, 420, 0.38, 0.45, 1.2], fist: [1100, 600, 0.22, 0.25, 1.1] }[kind];
  whoosh(s, at, p[2] * s.rng.vary(1, 0.1), p[0], p[1], p[3], p[4]);
  s.noise({ at, color: 'pink', env: { a: 0.02, d: 0.12 }, gain: 0.08, filters: [{ type: 'bandpass', f: 500, q: 1 }] });
}

export function lassoThrow(s: Synth, at: number): void {
  // Three overhead loops, then the cast.
  whoosh(s, at, 1.2, 700, 900, 0.22, 1.3, { rate: 2.6, depth: 0.85 });
  whoosh(s, at + 1.2, 0.5, 1100, 500, 0.3, 1.1);
  creak(s, at + 1.25, 0.25, 900, 0.03);
}

function fuseSizzle(s: Synth, at: number, dur: number, g: number): number {
  const r = s.rng;
  let t = at;
  let end = at;
  while (t < at + dur) {
    const len = Math.min(0.12, at + dur - t);
    end = s.noise({
      at: t,
      env: [
        [0, 0],
        [len * 0.3, g * r.range(0.5, 1)],
        [len, 0],
      ],
      filters: [{ type: 'bandpass', f: r.range(3500, 7000), q: 1.5 }],
    });
    if (r.chance(0.35)) s.noise({ at: t + r.range(0, len), env: { a: 0.0003, d: 0.004 }, gain: g * 2.5, filters: [{ type: 'highpass', f: 2500 }] });
    t += len * 0.6;
  }
  return end;
}

// ---------- sound functions ----------

export const dryFire: SoundFn = oneShot((s) => {
  hammerFall(s, 0, 0.35);
  s.noise({ at: 0.001, color: 'pink', env: { a: 0.0005, d: 0.02 }, gain: 0.2, filters: [{ type: 'lowpass', f: 1200 }] });
});

export const hammerCock: SoundFn = oneShot((s) => {
  const kind = s.str('action', 'single_action_revolver');
  const r = s.rng;
  if (kind === 'double_action_revolver') {
    slide(s, 0, 0.06, 1800, 2600, 0.05, 2);
    hammerFall(s, 0.07, 0.15);
    return;
  }
  // Single action: thumb drag, then the two-stage click (half cock, full cock) with the cylinder advancing.
  slide(s, 0, 0.09, 1200, 2200, 0.06, 1.5);
  metalClack(s, 0.06, 0.18, r.vary(0.05, 0.1), { hz1: 3200, hz2: 2200 });
  s.click(0.155, 4200, 0.2, 2, 5);
});

export const cylinderSpin: SoundFn = oneShot((s) => {
  const n = Math.round(s.num('clicks', 16));
  ratchet(s, 0, n, s.rng.vary(0.028, 0.08), 3600, 0.12, 1.09);
});

export const cylinderClick: SoundFn = oneShot((s) => {
  ratchet(s, 0, 1, 0.03, 3600, 0.2);
  s.modal({ freqs: [2900, 5100], decays: 0.03, gain: 0.04 });
});

export const loadingGate: SoundFn = oneShot((s) => {
  const open = s.str('state', 'open') === 'open';
  s.click(0, open ? 2600 : 3000, 0.25, 2.5, 4);
  s.modal({ at: 0.002, freqs: open ? [2200, 3500] : [2600, 4100], decays: 0.025, gain: 0.06 });
  if (open) slide(s, 0.005, 0.04, 1500, 1200, 0.04, 2);
});

export const roundInsert: SoundFn = oneShot((s) => {
  const into = s.str('into', 'cylinder');
  const r = s.rng;
  if (into === 'tube') {
    // Pushed against the follower spring: brass slide, then the click past the gate.
    slide(s, 0, 0.09, 1800, 3000, 0.07, 2);
    s.click(0.09, 2800, 0.22, 3, 4);
    brassTink(s, 0.092, 0.035, 3800, 0.05);
  } else if (into === 'chamber') {
    slide(s, 0, 0.06, 2000, 2600, 0.05, 2);
    s.click(0.06, 2400, 0.2, 3, 3);
  } else {
    // Into a cylinder chamber: brass on steel, short.
    slide(s, 0, 0.05, 2800, 3600, 0.05, 2);
    s.click(0.05, r.vary(3300, 0.05), 0.15, 2, 4);
    brassTink(s, 0.051, 0.04, 5200, 0.04);
  }
});

export const shellInsert: SoundFn = oneShot((s) => {
  // 1893 shotgun shells: paper hull with a brass head. Duller, thumbier than a cartridge.
  slide(s, 0, 0.11, 900, 1500, 0.08, 1.5, 'pink');
  s.noise({ at: 0.11, color: 'pink', env: { a: 0.0005, d: 0.02 }, gain: 0.45, filters: [{ type: 'bandpass', f: 1100, q: 1.5 }] });
  s.click(0.112, 2300, 0.12, 2, 3);
});

export const leverThrow: SoundFn = oneShot((s) => {
  const speed = clamp(s.num('speed', 1), 0.5, 2);
  const r = s.rng;
  // Open: lever unlatch, bolt back, case ejected; close: bolt forward, lifter, latch (three clacks, J.2 layer 7).
  metalClack(s, 0, 0.26, 0.05 / speed, { hz1: 2500, hz2: 1200 });
  slide(s, 0.03, 0.08 / speed, 1500, 2300, 0.08, 1.6);
  const close = 0.15 / speed;
  slide(s, close - 0.04, 0.07 / speed, 2300, 1500, 0.07, 1.6);
  metalClack(s, close, 0.3, 0.035 / speed, { hz1: 2200, hz2: 1500 });
  s.click(close + 0.07 / speed, r.vary(1800, 0.05), 0.35, 4, 2);
  s.noise({ at: close + 0.07 / speed, color: 'pink', env: { a: 0.001, d: 0.03 }, gain: 0.2, filters: [{ type: 'lowpass', f: 800 }] });
  if (s.bool('eject', true)) brassTink(s, 0.07 / speed, 0.05, 4000, 0.06);
});

export const pumpCycle: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Back: rack slides, shell kicked out; forward: chunky lockup.
  s.click(0, 1500, 0.2, 4, 2);
  slide(s, 0.005, 0.1, 900, 1600, 0.14, 1.2, 'pink');
  metalClack(s, 0.1, 0.3, 0.02, { hz1: 1500, hz2: 900, ring: 0.6 });
  slide(s, 0.2, 0.08, 1600, 900, 0.12, 1.2, 'pink');
  metalClack(s, 0.28, 0.42, 0.025, { hz1: 1300, hz2: 800, ring: 0.8 });
  thud(s, 0.28, 120, 0.15, 0.05, 900);
  void r;
});

export const boltOpen: SoundFn = oneShot((s) => {
  s.click(0, 2000, 0.25, 4, 2);
  slide(s, 0.02, 0.1, 1400, 2400, 0.1, 1.5);
  metalClack(s, 0.12, 0.2, 0.02, { hz1: 2600, hz2: 3400 });
  if (s.bool('eject', true)) brassTink(s, 0.14, 0.05, 4100, 0.08);
});

export const boltClose: SoundFn = oneShot((s) => {
  slide(s, 0, 0.09, 2400, 1400, 0.1, 1.5);
  metalClack(s, 0.09, 0.32, 0.04, { hz1: 2000, hz2: 1300 });
  s.click(0.17, 1700, 0.3, 4, 2);
});

export const breakOpen: SoundFn = oneShot((s) => {
  // Top lever, barrels swing down on the hinge, extractor lifts the shells.
  metalClack(s, 0, 0.25, 0.03, { hz1: 1800, hz2: 2600 });
  creak(s, 0.03, 0.15, 1500, 0.03);
  thud(s, 0.15, 150, 0.15, 0.04, 1200);
  s.click(0.16, 1400, 0.2, 5, 2);
  if (s.bool('eject', true)) {
    s.noise({ at: 0.18, color: 'pink', env: { a: 0.001, d: 0.03 }, gain: 0.15, filters: [{ type: 'bandpass', f: 1000, q: 1 }] });
  }
});

export const snapShut: SoundFn = oneShot((s) => {
  slide(s, 0, 0.05, 900, 1300, 0.05, 1.5, 'pink');
  metalClack(s, 0.05, 0.45, 0.012, { hz1: 1500, hz2: 2400, ring: 1.2 });
  thud(s, 0.05, 160, 0.2, 0.05, 1500);
});

export const magazineSwap: SoundFn = oneShot((s) => {
  s.click(0, 2400, 0.2, 3, 3);
  slide(s, 0.01, 0.12, 2200, 1500, 0.06, 2);
  slide(s, 0.35, 0.08, 1500, 2400, 0.06, 2);
  metalClack(s, 0.43, 0.3, 0.02, { hz1: 2600, hz2: 1800 });
  metalClack(s, 0.6, 0.3, 0.03, { hz1: 2900, hz2: 1600 });
});

export const muzzleLoad: SoundFn = oneShot((s) => {
  // Powder poured, ball started, three ramrod strokes, rod returned, cap pressed on.
  s.noise({ at: 0, env: [[0, 0], [0.05, 0.1], [0.4, 0.08], [0.5, 0]], filters: [{ type: 'bandpass', f: 4500, q: 0.8 }] });
  for (let i = 0; i < 3; i++) {
    const t = 0.7 + i * 0.32;
    slide(s, t, 0.18, 1800, 1100, 0.07, 2);
    thud(s, t + 0.18, 260, 0.18, 0.04, 1500);
    s.modal({ at: t + 0.18, freqs: [1250, 2900], decays: 0.05, gain: 0.05 });
  }
  slide(s, 1.8, 0.3, 1500, 2300, 0.05, 2);
  s.click(2.25, 2500, 0.2, 3, 3);
});

export const caseEjectLand: SoundFn = oneShot((s) => {
  const surface = s.str('surface', 'wood');
  const kind = s.str('case', 'brass');
  const r = s.rng;
  if (kind === 'shell') {
    // Paper shotgun hull: hollow tok on wood, soft on dirt.
    if (surface === 'dirt' || surface === 'grass') thud(s, 0, 220, 0.1, 0.03, 900);
    else {
      woodKnock(s, 0, 520, 0.12, 0.03);
      woodKnock(s, 0.11, 560, 0.06, 0.025);
    }
    return;
  }
  if (surface === 'dirt' || surface === 'grass' || surface === 'sand') {
    thud(s, 0, 300, 0.07, 0.03, 1400);
    brassTink(s, 0.001, 0.02, 4200, 0.03);
    return;
  }
  // Two or three bounces, each quieter and shorter (FM bell, J.2 layer 8).
  const n = r.int(2, 3);
  let t = 0;
  for (let i = 0; i < n; i++) {
    const g = 0.11 * Math.pow(0.55, i);
    brassTink(s, t, g, r.vary(surface === 'stone' ? 4600 : 4200, 0.04), 0.12 * Math.pow(0.7, i));
    if (surface === 'wood') woodKnock(s, t, 700, g * 0.6, 0.02);
    t += r.range(0.06, 0.12) * Math.pow(0.75, i);
  }
});

export const bowDraw: SoundFn = oneShot((s) => {
  const dur = s.num('draw_time', 0.9);
  creak(s, 0.05, dur * 0.9, 700, 0.05);
  creak(s, dur * 0.3, dur * 0.6, 1300, 0.025);
  slide(s, 0, 0.15, 3000, 2000, 0.03, 2);
  // Arrow nocked and fletching brushing the hand.
  s.click(0, 2600, 0.12, 2, 3);
});

export const bowReleaseFn: SoundFn = oneShot((s) => bowRelease(s, 0, s.num('size', 1)));

export const arrowFlight: SoundFn = oneShot((s) => {
  // Passing arrow with fletching flutter and Doppler drop.
  const r = s.rng;
  s.noise({
    env: [
      [0, 0],
      [0.18, 0.4],
      [0.22, 0.45],
      [0.45, 0],
    ],
    filters: [
      { type: 'bandpass', f: r.vary(2400, 0.05), fEnd: 1400, fTime: 0.45, q: 2.5 },
    ],
  });
  s.tone({ f: 620, fEnd: 470, fTime: 0.45, type: 'triangle', env: [[0, 0], [0.2, 0.05], [0.45, 0]], am: { rate: 60, depth: 0.8 } });
});

export const arrowHit: SoundFn = oneShot((s) => {
  const m = s.str('material', 'wood');
  if (m === 'flesh' || m === 'cloth' || m === 'straw') {
    thud(s, 0, 140, 0.35, 0.06, 900);
    s.noise({ color: 'pink', env: { a: 0.001, d: 0.05 }, gain: 0.25, filters: [{ type: 'bandpass', f: 1800, q: 1 }] });
  } else if (m === 'dirt') {
    thud(s, 0, 110, 0.3, 0.05, 700);
    grains(s, 0.002, 0.06, 8, 1500, 4000, 0.08, 0.01);
  } else {
    // Thunk into wood, then the shaft quivering.
    woodKnock(s, 0, 380, 0.45, 0.06);
    thud(s, 0, 160, 0.25, 0.05, 1200);
    s.tone({ at: 0.01, type: 'triangle', f: 95, env: { a: 0.002, d: 0.5 }, gain: 0.12, am: { rate: 22, depth: 0.9 }, filters: [{ type: 'lowpass', f: 1200 }] });
  }
});

export const thrownWhooshFn: SoundFn = oneShot((s) => thrownWhoosh(s, 0, s.str('kind', 'knife') as ThrownKind));
export const meleeSwingFn: SoundFn = oneShot((s) => meleeSwing(s, 0, s.str('kind', 'fist') as 'fist'));
export const lassoThrowFn: SoundFn = oneShot((s) => lassoThrow(s, 0));

export const dynamiteFuse: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  // Lighting: match strike flare.
  s.noise({ env: { a: 0.005, d: 0.25 }, gain: 0.2, filters: [{ type: 'bandpass', f: 2500, q: 0.7 }] });
  return runLoop(s, [{ start: 0.2, step: (t, endAt) => fuseSizzle(s, t, Math.min(0.5, endAt - t), 0.11) }]);
};

export const explosion: SoundFn = oneShot((s) => {
  const r = s.rng;
  const size = clamp(s.num('size', 1), 0.3, 3);
  const d = s.num('distance', 0);
  const x = distantMix(d, 40, 400);
  const air = airCutoffHz(d);
  const close = s.group({ gain: 1 - x, filters: d > 8 ? [{ type: 'lowpass', f: air }] : undefined });
  if (x < 0.999) {
    s.noise({ env: { a: 0.0002, d: 0.004 }, gain: 1.4 * size, dest: close });
    const body = s.group({ dest: close, drive: 3 });
    s.tone({ f: r.vary(85, 0.05), fEnd: 24, fTime: 0.7, env: { a: 0.002, h: 0.04, d: 0.9 }, gain: 1.0 * Math.sqrt(size), dest: body });
    s.noise({ color: 'brown', env: { a: 0.006, d: 1.6 * Math.sqrt(size) }, gain: 3.5 * Math.sqrt(size), filters: [{ type: 'lowpass', f: 650, fEnd: 200, fTime: 1.5 }], dest: close });
    s.noise({ color: 'pink', env: { a: 0.002, d: 0.35 }, gain: 2.0 * Math.sqrt(size), filters: [{ type: 'bandpass', f: 700, q: 0.6 }], dest: close });
    // Debris raining down: dirt and splinters.
    grains(s, 0.25, 1.8, Math.round(40 * size), 600, 5000, 0.12, 0.02, 2, close);
    for (let i = 0; i < 6; i++) thud(s, r.range(0.4, 1.8), r.range(90, 200), 0.1, 0.05, 900, close);
  }
  if (x > 0.001) {
    const far = s.group({ gain: x, filters: [{ type: 'lowpass', f: air }] });
    s.noise({ color: 'brown', env: { a: 0.02, d: 2.2 }, gain: 4 * Math.sqrt(size), filters: [{ type: 'lowpass', f: 260 }], dest: far });
    s.tone({ f: 60, fEnd: 25, fTime: 0.9, env: { a: 0.01, d: 1.2 }, gain: 0.8, dest: far });
    s.noise({ at: 0.6, color: 'brown', env: { a: 0.1, d: 1.6 }, gain: 2, filters: [{ type: 'lowpass', f: 200 }], dest: far });
  }
});

export const holster: SoundFn = oneShot((s) => {
  // Leather: soft friction, then the gun seats with a muffled knock.
  slide(s, 0, 0.18, 700, 450, 0.12, 0.8, 'pink');
  creak(s, 0.05, 0.12, 600, 0.03);
  thud(s, 0.18, 180, 0.15, 0.04, 1200);
  s.click(0.185, 2200, 0.05, 2, 2);
});

export const draw: SoundFn = oneShot((s) => {
  const fast = s.bool('quick', false);
  const k = fast ? 0.6 : 1;
  slide(s, 0, 0.14 * k, 450, 900, 0.14, 0.8, 'pink');
  // A small metallic whisper as the barrel clears the leather.
  s.noise({ at: 0.13 * k, env: { a: 0.005, d: 0.06 }, gain: 0.05, filters: [{ type: 'bandpass', f: 5200, q: 3 }] });
  s.click(0.15 * k, 2800, 0.06, 2, 3);
});
