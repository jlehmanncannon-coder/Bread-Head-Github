/**
 * Trains and vehicles. Loops are phase-integrated so their rhythm follows live speed:
 * steam chuffs lock to driver-wheel revolutions (4 exhausts per revolution), rail clatter to
 * rail joints passing under the trucks, wagon creaks to wheel revolutions.
 */
import { Synth, oneShot, clamp } from '../engine/synth';
import { runLoop } from '../engine/loop';
import type { SoundFn, SoundParams } from '../engine/types';
import { creak, grains, metalClack, rattle, thud, woodKnock } from './prims';
import { hoofStrike } from './horses';
import { footfallPattern, strideFrequency } from './gait';

export const DRIVER_WHEEL_DIAMETER_M = 1.6;
export const RAIL_LENGTH_M = 12;

/** Exhaust beats per second for a given train speed (pure, tested). */
export function chuffRate(speedMps: number, driverDiameterM = DRIVER_WHEEL_DIAMETER_M): number {
  return (4 * Math.max(0, speedMps)) / (Math.PI * driverDiameterM);
}

/** Times (s) within one rail length of the four axle hits of a car passing a joint (pure). */
export function clatterPattern(speedMps: number, axleSpacingM = 2.4, truckCentresM = 10): number[] {
  const v = Math.max(0.5, speedMps);
  return [0, axleSpacingM / v, truckCentresM / v, (truckCentresM + axleSpacingM) / v];
}

function chuff(s: Synth, at: number, g: number, speed: number, accent: number): void {
  const r = s.rng;
  // Longer, breathier exhausts at low speed; short sharp ones at speed.
  const d = clamp(0.45 - speed * 0.018, 0.08, 0.45);
  s.noise({ at, color: 'pink', env: [[0, 0], [0.012, g * accent], [d * 0.35, g * 0.6 * accent], [d, 0]], filters: [{ type: 'bandpass', f: r.vary(420, 0.08), q: 0.8 }] });
  s.noise({ at, env: [[0, 0], [0.01, g * 0.35 * accent], [d * 0.8, 0]], filters: [{ type: 'highpass', f: 2500 }] });
  s.noise({ at, color: 'brown', env: [[0, 0], [0.02, g * 0.9 * accent], [d * 1.2, 0]], filters: [{ type: 'lowpass', f: 160 }] });
}

export const steamChuff: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const st: SoundParams = { ...p };
  let rev = 0; // driver revolutions
  const beat = (t: number): number => {
    const v = clamp(Number(st.speed ?? 6), 0, 40);
    const throttle = clamp(Number(st.throttle ?? 0.7), 0, 1);
    if (v < 0.2) {
      // Standing: safety-valve hiss and the air pump's slow thump.
      s.noise({ at: t, env: [[0, 0], [0.3, 0.06], [1.7, 0.06], [2.0, 0]], filters: [{ type: 'bandpass', f: 5000, q: 0.7 }] });
      thud(s, t + 0.2, 70, 0.15, 0.2, 300);
      metalClack(s, t + 0.25, 0.05, 0.05, { hz1: 1200, hz2: 900 });
      return t + 1.6;
    }
    const rate = chuffRate(v);
    const k = Math.round(rev * 4) % 4;
    chuff(s, t, 0.25 + 0.55 * throttle, v, k === 0 ? 1.15 : k === 2 ? 1.0 : 0.85);
    if (k % 2 === 0) metalClack(s, t + 0.5 / rate, 0.06, 0.02, { hz1: 1100, hz2: 700, ring: 0.5 }); // rods
    rev += 0.25;
    return t + 1 / rate;
  };
  return runLoop(s, [{ step: beat }], { onUpdate: (q) => Object.assign(st, q) });
};

export const WHISTLE_CODES: Record<string, Array<[number, number]>> = {
  // [duration s, gap s]: long = 1.6 s, short = 0.45 s.
  long: [[2.2, 0]],
  two_short: [[0.45, 0.25], [0.45, 0]],
  three_short: [[0.45, 0.25], [0.45, 0.25], [0.45, 0]],
  crossing: [[1.6, 0.3], [1.6, 0.3], [0.45, 0.3], [2.0, 0]],
  long_short: [[1.6, 0.3], [0.45, 0]],
  four_short: [[0.4, 0.2], [0.4, 0.2], [0.4, 0.2], [0.4, 0]],
};

export function whistleBlast(s: Synth, at: number, dur: number, chord: number[], g: number, dest?: AudioNode): number {
  const r = s.rng;
  // Steam chime: a few pipes, pitch sagging up into tune as pressure builds, breathy.
  const grp = s.group({ dest, filters: [{ type: 'lowpass', f: 4500 }] });
  let end = at;
  chord.forEach((f, i) => {
    const ff = r.vary(f, 0.003);
    end = s.tone({ at, type: 'triangle', fPoints: [[0, ff * 0.93], [0.12, ff * 0.995], [dur, ff]], env: [[0, 0], [0.08, g * 0.8], [Math.max(0.1, dur - 0.08), g * 0.7], [dur + 0.12, 0]], gain: 0.45 / chord.length * (i === 0 ? 1.2 : 1), vib: { rate: 5.5, depth: 6 }, dest: grp });
    s.tone({ at, type: 'sawtooth', f: ff * 0.998, env: [[0, 0], [0.08, g * 0.2], [dur + 0.12, 0]], gain: 0.25 / chord.length, dest: grp });
  });
  s.noise({ at, env: [[0, 0], [0.04, g * 0.25], [dur, g * 0.12], [dur + 0.15, 0]], filters: [{ type: 'bandpass', f: chord[1] * 3, q: 0.9 }], dest: grp });
  return end;
}

export const trainWhistle: SoundFn = oneShot((s) => {
  const code = WHISTLE_CODES[s.str('code', 'long')] ?? WHISTLE_CODES.long;
  // A three-chime whistle (an original voicing: minor third over a fifth).
  const chord = [311, 370, 466];
  let t = 0;
  for (const [d, gap] of code) {
    whistleBlast(s, t, d, chord, 0.9);
    t += d + gap;
  }
});

function bellStrike(s: Synth, at: number, g: number): number {
  const f = 520;
  // Bronze bell partials (hum, prime, tierce, quint, nominal...).
  const ratios = [0.5, 1, 1.183, 1.506, 2.0, 2.514, 2.662, 3.011];
  return s.modal({ at, freqs: ratios.map((k) => f * k * s.rng.vary(1, 0.002)), decays: [3, 2.2, 1.8, 1.4, 1.2, 0.9, 0.8, 0.6], amps: [0.4, 0.8, 0.6, 0.35, 0.5, 0.25, 0.2, 0.12], gain: g });
}

export const trainBell: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const st: SoundParams = { ...p };
  let side = 0;
  const step = (t: number): number => {
    const per = clamp(Number(st.swing_period ?? 1.1), 0.5, 3);
    bellStrike(s, t, side ? 0.22 : 0.26);
    side ^= 1;
    return t + per / 2;
  };
  return runLoop(s, [{ step }], { onUpdate: (q) => Object.assign(st, q), tail: 3 });
};

export const brakeSqueal: SoundFn = oneShot((s) => {
  const r = s.rng;
  const dur = s.num('duration', 2.5);
  // Iron shoes on steel tyres: unstable high tones wandering, plus grinding noise, then air release.
  for (const base of [2300, 3400, 4700]) {
    const pts: Array<[number, number]> = [];
    for (let x = 0; x <= dur; x += 0.12) pts.push([x, base * r.range(0.96, 1.04)]);
    s.tone({ fPoints: pts, fLin: true, env: [[0, 0], [0.3, r.range(0.05, 0.12)], [dur * 0.7, r.range(0.06, 0.12)], [dur, 0]], vib: { rate: r.range(5, 9), depth: 25 } });
  }
  s.noise({ env: [[0, 0], [0.2, 0.25], [dur, 0.15], [dur + 0.2, 0]], filters: [{ type: 'bandpass', f: 2500, q: 0.6 }] });
  s.noise({ at: dur, env: [[0, 0], [0.05, 0.3], [1.4, 0]], filters: [{ type: 'highpass', f: 3000 }] });
});

export const railClatter: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const st: SoundParams = { ...p };
  const joint = (t: number): number => {
    const v = clamp(Number(st.speed ?? 15), 0.5, 40);
    const k = Math.min(1, v / 20);
    for (const [i, dt] of clatterPattern(v).entries()) {
      const g = (0.25 + 0.3 * k) * (i < 2 ? 1 : 0.8);
      metalClack(s, t + dt, g * 0.5, 0.004, { hz1: 1400, hz2: 2100, ring: 0.4 });
      thud(s, t + dt, 90, g, 0.05, 900);
    }
    // Rolling rumble between joints.
    const per = RAIL_LENGTH_M / v;
    s.noise({ at: t, color: 'brown', env: [[0, 0], [per * 0.2, 0.5 * k + 0.1], [per * 0.8, 0.5 * k + 0.1], [per + 0.05, 0]], filters: [{ type: 'lowpass', f: 300 + 200 * k }] });
    return t + per;
  };
  return runLoop(s, [{ step: joint }], { onUpdate: (q) => Object.assign(st, q) });
};

export const couplingClank: SoundFn = oneShot((s) => {
  // Knuckles slam, the whole car shudders, chains and pins rattle.
  thud(s, 0, 65, 0.9, 0.25, 900);
  s.noise({ env: { a: 0.0003, d: 0.01 }, gain: 0.7, filters: [{ type: 'bandpass', f: 1800, q: 1 }] });
  s.modal({ freqs: [310, 740, 1250, 1980].map((f) => s.rng.vary(f, 0.04)), decays: [0.6, 0.45, 0.3, 0.2], amps: [0.6, 0.5, 0.35, 0.2], gain: 0.35 });
  rattle(s, 0.05, 0.4, 8, 2500, 0.06);
  metalClack(s, 0.35, 0.15, 0.05, { hz1: 1500, hz2: 900 });
});

export const wagonWheels: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const st: SoundParams = { ...p };
  const circ = Math.PI * 1.2; // 1.2 m wheels
  const rev = (t: number): number => {
    const v = clamp(Number(st.speed ?? 3), 0.3, 12);
    const per = circ / v;
    const heavy = clamp(Number(st.load ?? 1), 0.3, 2);
    const r = s.rng;
    // Rumble with gravel pops, a hub knock and an axle creak each revolution.
    s.noise({ at: t, color: 'brown', env: [[0, 0], [per * 0.2, 0.35 * heavy], [per * 0.8, 0.35 * heavy], [per + 0.05, 0]], filters: [{ type: 'lowpass', f: 350 }] });
    grains(s, t, per, Math.round(per * 18 * Math.sqrt(v)), 600, 3500, 0.07, 0.01, 2);
    woodKnock(s, t + r.range(0, per), r.range(180, 260), 0.15 * heavy, 0.05);
    if (r.chance(0.6)) creak(s, t + r.range(0, per * 0.5), per * 0.5, r.range(500, 800), 0.04 * heavy);
    return t + per;
  };
  return runLoop(s, [{ step: rev }], { onUpdate: (q) => Object.assign(st, q) });
};

export const harnessJingle: SoundFn = oneShot((s) => {
  const k = s.num('intensity', 1);
  rattle(s, 0, 0.25, 6, 3600, 0.06 * k);
  creak(s, 0.02, 0.2, 650, 0.03 * k);
  s.modal({ at: 0.03, freqs: [2900, 4400], decays: 0.2, gain: 0.03 * k });
});

export const stagecoach: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const st: SoundParams = { ...p };
  const speed = () => clamp(Number(st.speed ?? 4), 1, 12);
  // Four-horse team trotting (or galloping above 7 m/s), each horse with its own phase.
  const horses = [0, 0.13, 0.31, 0.47].map((ph) => ({ ph, stride: ph }));
  const cursors = horses.map((h) => ({
    start: 0,
    step: (t: number): number => {
      const v = speed();
      const gait = v > 7 ? 'gallop' : 'trot';
      const f = strideFrequency(gait, v);
      const frac = h.stride - Math.floor(h.stride);
      const pat = footfallPattern(gait);
      for (const x of pat.filter((q) => Math.abs(q.phase - frac) < 1e-6)) hoofStrike(s, t, String(st.surface ?? 'dirt'), 0.55, true, x.fore);
      const next = pat.find((q) => q.phase > frac + 1e-6);
      const np = next ? Math.floor(h.stride) + next.phase : Math.floor(h.stride) + 1 + pat[0].phase;
      const dt = (np - h.stride) / f;
      h.stride = np;
      return t + dt;
    },
  }));
  // Body: heavy wheels, thoroughbrace leather creak swaying at about 0.8 Hz, harness jingle.
  const circ = Math.PI * 1.4;
  cursors.push({
    start: 0,
    step: (t: number): number => {
      const v = speed();
      const per = circ / v;
      s.noise({ at: t, color: 'brown', env: [[0, 0], [per * 0.2, 0.45], [per * 0.8, 0.45], [per + 0.05, 0]], filters: [{ type: 'lowpass', f: 300 }] });
      grains(s, t, per, Math.round(per * 14 * Math.sqrt(v)), 600, 3000, 0.06, 0.01, 2);
      woodKnock(s, t + s.rng.range(0, per), s.rng.range(150, 220), 0.18, 0.06);
      return t + per;
    },
  });
  cursors.push({
    start: 0.3,
    step: (t: number): number => {
      creak(s, t, 0.5, s.rng.range(380, 520), 0.07);
      rattle(s, t + 0.2, 0.2, 4, 3600, 0.035);
      return t + s.rng.vary(1.25, 0.1);
    },
  });
  return runLoop(s, cursors, { onUpdate: (q) => Object.assign(st, q) });
};

export const paddleWheel: SoundFn = (ctx, dest, p, rng) => {
  const s = new Synth(ctx, dest, p, rng);
  const st: SoundParams = { ...p };
  let paddle = 0;
  const step = (t: number): number => {
    const rpm = clamp(Number(st.rpm ?? 20), 4, 40);
    const per = 60 / rpm / 10; // ten paddles per revolution
    const r = s.rng;
    // Each paddle slaps in and churns out.
    s.noise({ at: t, color: 'pink', env: [[0, 0], [0.02, 0.45], [per * 1.6, 0]], filters: [{ type: 'lowpass', f: 1800 }, { type: 'peaking', f: 500, q: 1, gain: 4 }] });
    thud(s, t, 80, 0.2, 0.1, 400);
    for (let k = 0; k < 3; k++) s.tone({ at: t + r.range(0.1, per * 1.5), f: r.range(500, 1500), fEnd: r.range(1100, 2500), fTime: 0.02, env: { a: 0.001, d: 0.03 }, gain: 0.04 });
    // Twice per revolution, the engine's exhaust.
    if (paddle % 5 === 0) chuff(s, t, 0.25, 3, 1);
    paddle++;
    return t + per;
  };
  return runLoop(s, [{ step }], { onUpdate: (q) => Object.assign(st, q) });
};
