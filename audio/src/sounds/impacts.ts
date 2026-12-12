/**
 * Bullets and impacts: fly-bys, supersonic cracks, ricochets, impacts by material (gunplay doc
 * J.2 and J.5), shooting-gallery targets, hat shot off, and the honest hit confirmations (J.1).
 * Figures are toys: flesh is a soft padded thud, heads a woody "tok". Never gore.
 */
import { Synth, oneShot } from '../engine/synth';
import type { SoundFn } from '../engine/types';
import { brassTink, grains, thud, whoosh, woodKnock } from './prims';

export const MATERIALS = ['wood', 'metal', 'glass', 'stone', 'dirt', 'sand', 'water', 'cloth', 'straw', 'snow', 'flesh', 'head'] as const;
export type Material = (typeof MATERIALS)[number];

const NWAVES = new WeakMap<BaseAudioContext, AudioBuffer>();
/** N-wave of a supersonic bullet: instant rise, linear fall through zero, instant return (about 0.6 ms). */
function nWave(ctx: BaseAudioContext): AudioBuffer {
  let b = NWAVES.get(ctx);
  if (b) return b;
  const sr = ctx.sampleRate;
  const len = Math.ceil(sr * 0.0006);
  b = ctx.createBuffer(1, len + 4, sr);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = 1 - (2 * i) / (len - 1);
  NWAVES.set(ctx, b);
  return b;
}

export const bulletWhizz: SoundFn = oneShot((s) => {
  // Subsonic bullet passing: bandpassed whoosh with a Doppler glide (J.2 layer 12).
  const r = s.rng;
  const f0 = r.vary(2200, 0.15);
  s.noise({ env: [[0, 0], [0.06, 0.55], [0.07, 0.6], [0.14, 0]], filters: [{ type: 'bandpass', f: f0, fEnd: f0 * 0.42, fTime: 0.14, q: 3 }] });
  s.tone({ type: 'sine', f: f0 * 0.5, fEnd: f0 * 0.22, fTime: 0.14, env: [[0, 0], [0.065, 0.05], [0.14, 0]] });
});

export const bulletCrack: SoundFn = oneShot((s) => {
  // Supersonic bullet passing close: a sharp N-wave (J.2 layer 9), then the air tearing behind it.
  const b = nWave(s.ctx);
  s.buffer({ buffer: b, env: [[0, 1], [0.0007, 1], [0.0009, 0]], gain: 0.9, filters: [{ type: 'highpass', f: 1000 }] });
  s.noise({ at: 0.0004, env: { a: 0.0003, d: 0.004 }, gain: 0.35, filters: [{ type: 'highpass', f: 3000 }] });
  s.noise({ at: 0.001, env: [[0, 0], [0.01, 0.18], [0.09, 0]], filters: [{ type: 'bandpass', f: 3500, fEnd: 1400, fTime: 0.09, q: 1.5 }] });
});

export const ricochet: SoundFn = oneShot((s) => {
  // Spark crack, then the whine: sine glide 2.5 -> 0.9 kHz over 0.35 s, vibrato ±40 Hz at 25 Hz, hiss (J.2 layer 11).
  const r = s.rng;
  const f0 = r.vary(2500, 0.18);
  const dur = r.vary(0.38, 0.2);
  s.noise({ env: { a: 0.0002, d: 0.006 }, gain: 0.7, filters: [{ type: 'highpass', f: 2500 }] });
  s.tone({ at: 0.004, f: f0, fEnd: f0 * 0.36, fTime: dur, vib: { rate: 25, depth: 45 }, env: [[0, 0], [0.02, 0.3], [dur * 0.6, 0.22], [dur, 0]] });
  s.tone({ at: 0.004, type: 'triangle', f: f0 * 1.5, fEnd: f0 * 0.5, fTime: dur, vib: { rate: 25, depth: 45 }, env: [[0, 0], [0.02, 0.05], [dur, 0]] });
  s.noise({ at: 0.004, env: [[0, 0], [0.02, 0.15], [dur, 0]], filters: [{ type: 'bandpass', f: f0 * 1.2, fEnd: f0 * 0.5, fTime: dur, q: 2 }] });
});

/** Impact body by material; also used by arrows, punches and debris. */
export function impactLayers(s: Synth, at: number, m: string, energy = 1): void {
  const r = s.rng;
  const e = Math.sqrt(energy);
  switch (m) {
    case 'wood':
      woodKnock(s, at, r.vary(560, 0.15), 0.45 * e, 0.06);
      s.noise({ at, color: 'pink', env: { a: 0.0005, d: 0.05 }, gain: 0.7 * e, filters: [{ type: 'bandpass', f: 600, q: 1.2 }] });
      grains(s, at + 0.003, 0.08, 10, 1500, 6000, 0.12 * e, 0.008, 3); // splinter crackle
      break;
    case 'metal':
      s.noise({ at, env: { a: 0.0002, d: 0.004 }, gain: 0.8 * e, filters: [{ type: 'highpass', f: 2000 }] });
      s.modal({ at, freqs: [r.vary(420, 0.1), r.vary(1130, 0.1), r.vary(2210, 0.1), r.vary(3350, 0.1)], decays: [0.9, 0.7, 0.5, 0.3], amps: [0.6, 0.5, 0.35, 0.2], gain: 0.4 * e });
      break;
    case 'glass':
      s.noise({ at, env: { a: 0.0002, d: 0.003 }, gain: 0.6 * e, filters: [{ type: 'highpass', f: 3000 }] });
      grains(s, at, 0.25, 30, 4000, 9000, 0.25 * e, 0.012, 6);
      break;
    case 'stone':
      s.noise({ at, env: { a: 0.0002, d: 0.005 }, gain: 0.9 * e, filters: [{ type: 'highpass', f: 2200 }] }); // spark crack
      woodKnock(s, at, r.vary(1400, 0.1), 0.15 * e, 0.02);
      grains(s, at + 0.004, 0.2, 22, 1200, 7000, 0.18 * e, 0.01, 2.5); // chips and gravel
      break;
    case 'dirt':
      thud(s, at, 90, 0.4 * e, 0.07, 600);
      grains(s, at + 0.005, 0.25, 18, 700, 4000, 0.12 * e, 0.015, 2);
      break;
    case 'sand':
      thud(s, at, 80, 0.25 * e, 0.06, 500);
      s.noise({ at, env: [[0, 0], [0.01, 0.3 * e], [0.3, 0]], filters: [{ type: 'bandpass', f: 4500, q: 0.8 }] });
      break;
    case 'snow':
      thud(s, at, 110, 0.2 * e, 0.05, 700);
      s.noise({ at, color: 'pink', env: { a: 0.005, d: 0.12 }, gain: 0.25 * e, filters: [{ type: 'bandpass', f: 1800, q: 0.7 }] });
      break;
    case 'water':
      // Noise lowpass 700 Hz plus a "plop" sine dropping 400 -> 150 Hz, then droplets.
      s.noise({ at, color: 'pink', env: { a: 0.002, d: 0.15 }, gain: 0.7 * e, filters: [{ type: 'lowpass', f: 700 }] });
      s.tone({ at: at + 0.004, f: r.vary(400, 0.1), fEnd: 150, fTime: 0.08, env: { a: 0.003, d: 0.1 }, gain: 0.3 * e });
      for (let i = 0; i < 6; i++) s.tone({ at: at + r.range(0.08, 0.45), f: r.range(900, 2200), fEnd: r.range(1500, 3200), fTime: 0.02, env: { a: 0.001, d: 0.03 }, gain: 0.05 * e });
      break;
    case 'cloth':
      s.noise({ at, color: 'pink', env: { a: 0.001, d: 0.06 }, gain: 0.45 * e, filters: [{ type: 'bandpass', f: 1500, q: 0.8 }] });
      thud(s, at, 140, 0.12 * e, 0.04, 900);
      break;
    case 'straw':
      s.noise({ at, env: [[0, 0], [0.005, 0.35 * e], [0.15, 0]], filters: [{ type: 'bandpass', f: 3000, q: 0.7 }] });
      grains(s, at, 0.15, 15, 2000, 7000, 0.1 * e, 0.006, 3);
      thud(s, at, 120, 0.15 * e, 0.05, 700);
      break;
    case 'head':
      // Toy-figure identity: a woody "tok" (sine 900 Hz plus 1.6 kHz, 25 ms, J.1).
      s.tone({ at, f: r.vary(900, 0.04), env: { a: 0.0006, d: 0.035 }, gain: 0.45 * e });
      s.tone({ at, f: r.vary(1600, 0.04), env: { a: 0.0006, d: 0.025 }, gain: 0.3 * e });
      s.noise({ at, env: { a: 0.0003, d: 0.006 }, gain: 0.3 * e, filters: [{ type: 'bandpass', f: 2500, q: 2 }] });
      break;
    case 'flesh':
    default:
      // A padded toy thud: sine 180 Hz 40 ms plus lowpassed noise; nothing wet.
      s.tone({ at, f: r.vary(180, 0.06), fEnd: 120, fTime: 0.04, env: { a: 0.001, d: 0.07 }, gain: 0.5 * e });
      s.noise({ at, color: 'pink', env: { a: 0.001, d: 0.05 }, gain: 0.6 * e, filters: [{ type: 'lowpass', f: 1000 }] });
      s.noise({ at, color: 'pink', env: { a: 0.0008, d: 0.03 }, gain: 0.25 * e, filters: [{ type: 'bandpass', f: 1400, q: 1.2 }] });
  }
}

export const bulletImpact: SoundFn = oneShot((s) => impactLayers(s, 0, s.str('material', 'dirt'), s.num('energy', 1)));

export const bottleShatter: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Hit: a pitched tink of the bottle body, the burst, then shards tumbling.
  s.modal({ freqs: [r.vary(1900, 0.1), r.vary(4300, 0.1), r.vary(6900, 0.1)], decays: [0.05, 0.04, 0.03], amps: [0.4, 0.3, 0.2], gain: 0.4 });
  s.noise({ env: { a: 0.0002, d: 0.01 }, gain: 0.8, filters: [{ type: 'highpass', f: 2500 }] });
  thud(s, 0, 220, 0.12, 0.03, 2000);
  grains(s, 0.002, 0.18, 40, 3500, 10000, 0.3, 0.014, 6);
  // Shards landing over the next half second.
  for (let i = 0; i < 14; i++) s.modal({ at: r.range(0.12, 0.7), freqs: [r.range(3000, 8500), r.range(5000, 11000)], decays: [r.range(0.02, 0.06), 0.02], gain: r.range(0.04, 0.12) });
  // A little liquid if it had any in it.
  if (s.bool('full', false)) s.noise({ at: 0.01, color: 'pink', env: { a: 0.01, d: 0.3 }, gain: 0.3, filters: [{ type: 'lowpass', f: 900 }] });
});

export const tinCanPing: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Thin steel can: bright ping with fast-decaying partials, then it clatters as it lands.
  s.noise({ env: { a: 0.0002, d: 0.003 }, gain: 0.6, filters: [{ type: 'highpass', f: 2500 }] });
  const f = r.vary(1150, 0.1);
  s.modal({ freqs: [f, f * 2.41, f * 3.9, f * 5.6], decays: [0.28, 0.18, 0.12, 0.08], amps: [0.5, 0.45, 0.3, 0.2], gain: 0.35 });
  let t = r.range(0.35, 0.5);
  for (let i = 0; i < 4; i++) {
    s.modal({ at: t, freqs: [f * r.vary(1, 0.03), f * 2.4], decays: [0.08, 0.05], gain: 0.12 * Math.pow(0.6, i) });
    s.noise({ at: t, env: { a: 0.0005, d: 0.01 }, gain: 0.1 * Math.pow(0.6, i), filters: [{ type: 'bandpass', f: 2500, q: 1 }] });
    t += r.range(0.07, 0.14) * Math.pow(0.8, i);
  }
});

export const targetGong: SoundFn = oneShot((s) => {
  const r = s.rng;
  // Steel plate: modal sines 420, 1130, 2210 Hz decaying over 1.2 s (J.2), with slow beating pairs.
  const k = s.num('size', 1);
  s.noise({ env: { a: 0.0002, d: 0.004 }, gain: 0.7, filters: [{ type: 'highpass', f: 1800 }] });
  const base = [420, 1130, 2210, 3180, 4400].map((f) => r.vary(f / k, 0.03));
  s.modal({ freqs: base, decays: [1.6, 1.2, 0.9, 0.6, 0.4], amps: [0.6, 0.5, 0.35, 0.25, 0.15], gain: 0.35 });
  s.modal({ freqs: base.slice(0, 3).map((f) => f * 1.004), decays: [1.5, 1.1, 0.8], amps: [0.4, 0.3, 0.2], gain: 0.3 });
});

export const hatFlyOff: SoundFn = oneShot((s) => {
  const r = s.rng;
  // The bullet clips felt (soft pop), then the hat flutters away.
  s.noise({ env: { a: 0.0004, d: 0.02 }, gain: 0.5, color: 'pink', filters: [{ type: 'bandpass', f: 1300, q: 1.1 }] });
  s.noise({ env: { a: 0.0002, d: 0.003 }, gain: 0.25, filters: [{ type: 'highpass', f: 2500 }] });
  whoosh(s, 0.02, 0.9, 1000, 600, 0.16, 1.1, { rate: r.vary(11, 0.15), depth: 0.8 });
  thud(s, r.range(0.85, 1.0), 160, 0.06, 0.04, 900);
});

export const hitConfirm: SoundFn = oneShot((s) => {
  const zone = s.str('zone', 'body');
  if (zone === 'head') {
    // The toy "tok".
    s.tone({ f: 900, env: { a: 0.0005, d: 0.04 }, gain: 0.5 });
    s.tone({ f: 1600, env: { a: 0.0005, d: 0.03 }, gain: 0.35 });
    s.tone({ f: 2950, env: { a: 0.0005, d: 0.015 }, gain: 0.12 });
    return;
  }
  // Body or limb: a short muted tick, dry and small, so it sits on top of the world impact.
  const f = zone === 'limb' ? 700 : 560;
  s.tone({ f, fEnd: f * 0.8, fTime: 0.03, env: { a: 0.0005, d: 0.045 }, gain: 0.4 });
  s.noise({ env: { a: 0.0004, d: 0.012 }, gain: 0.25, filters: [{ type: 'bandpass', f: 2200, q: 1.5 }] });
});

export const killConfirm: SoundFn = oneShot((s) => {
  // Gold pulse: a lower two-stroke "tok-tonk" and a faint ring. Restrained: confirms, never celebrates.
  s.tone({ f: 620, env: { a: 0.0005, d: 0.06 }, gain: 0.45 });
  s.tone({ f: 1240, env: { a: 0.0005, d: 0.03 }, gain: 0.15 });
  s.tone({ at: 0.07, f: 415, env: { a: 0.0005, d: 0.12 }, gain: 0.45 });
  s.tone({ at: 0.07, f: 830, env: { a: 0.0005, d: 0.06 }, gain: 0.15 });
  s.modal({ at: 0.07, freqs: [2900, 4300], decays: [0.35, 0.25], amps: [0.5, 0.3], gain: 0.05 });
  brassTink(s, 0.0, 0.0001, 4000, 0.01); // keeps a consistent tiny transient for the meter
});
