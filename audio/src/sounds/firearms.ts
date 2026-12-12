/**
 * Gunshots built from the gunplay doc's layer list (J.2), driven by weapon data:
 *  1 mechanism pre-click, 2 crack, 3 body sweep with saturation, 4 mid bark, 5 black-powder
 *  whoomph, 6 local roll and air shimmer (environment tail is the engine's reverb send),
 *  frame ring (per-weapon identity), semi-auto slide cycle and case, and 10 the distant report,
 *  crossfaded by distance with the close layers.
 */
import { Synth, clamp } from '../engine/synth';
import type { Rng } from '../engine/rng';
import { airCutoffHz, distantMix } from '../engine/spatial';
import type { SoundHandle, SoundParams } from '../engine/types';
import { brassTink, hammerFall, metalClack, whoosh } from './prims';
import { fireKind, shotRecipe, weaponProfile, type WeaponProfile } from './weaponProfile';
import { bowRelease, lassoThrow, meleeSwing, thrownWhoosh } from './weaponFoley';

export function weaponFire(ctx: BaseAudioContext, dest: AudioNode, p: SoundParams, rng: Rng): SoundHandle {
  const s = new Synth(ctx, dest, p, rng);
  const w = weaponProfile(s.str('weapon_id', 'bellweather_arbiter'));
  switch (fireKind(w)) {
    case 'firearm':
      firearmShot(s, w, 0);
      break;
    case 'crank':
      firearmShot(s, w, 0);
      metalClack(s, 0.03, 0.12, 0.03, { hz1: 1600, hz2: 900 });
      break;
    case 'net':
      netCharge(s);
      break;
    case 'flare':
      flareShot(s);
      break;
    case 'bow':
      bowRelease(s, 0, w.id.includes('longbow') ? 1.25 : 1);
      break;
    case 'thrown':
      thrownWhoosh(s, 0, w.id.includes('hatchet') ? 'hatchet' : w.id.includes('blasting') ? 'blasting_stick' : w.id.includes('firebomb') ? 'firebomb' : 'knife');
      break;
    case 'melee':
      meleeSwing(s, 0, w.id.includes('skillet') ? 'skillet' : w.id.includes('cane') ? 'cane' : 'knife');
      break;
    case 'lasso':
      lassoThrow(s, 0);
      break;
  }
  return s.handle();
}

/** One firearm discharge at local time `at`. Used by weapon_fire, crank_gun_burst and fanning. */
export function firearmShot(s: Synth, w: WeaponProfile, at: number, opts: { noMech?: boolean } = {}): void {
  const r = shotRecipe(w);
  const rng = s.rng;
  const d = s.num('distance', 0);
  const x = distantMix(d);
  const air = airCutoffHz(d);
  const v = (val: number, f = 0.08) => rng.vary(val, f);
  const pitch = rng.cents(1, 45);
  const t0 = at + 0.006 + r.ignitionDelay;

  if (x < 0.999) {
    const close = s.group({ gain: 1 - x, filters: d > 8 ? [{ type: 'lowpass', f: air, q: 0.5 }] : undefined });
    // 1. Mechanism (dropped beyond 60 m).
    if (!opts.noMech && d < 60) {
      if (r.mech === 'hammer') hammerFall(s, at, 0.16, close);
      else if (r.mech === 'striker') s.noise({ at: at + 0.002, env: { a: 0.0002, d: 0.0015 }, gain: 0.3, filters: [{ type: 'bandpass', f: 3000, q: 3 }], dest: close });
      else if (r.mech === 'rimfire') hammerFall(s, at, 0.08, close);
      else if (r.mech === 'cap') {
        hammerFall(s, at, 0.14, close);
        // Percussion cap: a sharp little "pap" before the main charge catches.
        s.noise({ at: at + 0.004, env: { a: 0.0002, d: 0.005 }, gain: 0.55, filters: [{ type: 'highpass', f: 1500 }], dest: close });
      }
    }
    // 2. Crack: a full-band snap plus a 2-4 ms highpassed burst. Supersonic rounds add a sharper edge.
    s.noise({ at: t0, env: { a: 0.0001, d: 0.0011 }, gain: 1.1 * r.crackGain * v(1, 0.06), dest: close });
    s.noise({ at: t0, env: { a: 0.0002, d: r.crackMs / 1000 }, gain: 1.5 * r.crackGain * v(1), filters: [{ type: 'highpass', f: r.crackHp, q: 0.7 }], dest: close });
    if (r.supersonic) s.noise({ at: t0, env: { a: 0.0001, d: 0.0009 }, gain: 0.9 * r.crackGain, filters: [{ type: 'highpass', f: 4000 }], dest: close });
    // 3. Body: exponential sine sweep through soft saturation.
    const body = s.group({ dest: close, drive: 2.4, gain: 0.3 });
    s.tone({ at: t0, f: r.bodyF0 * pitch, fEnd: r.bodyF1 * pitch, fTime: r.bodyDur, env: { a: 0.0012, h: 0.006, d: r.bodyDur * 1.25 }, gain: r.bodyGain * v(1), dest: body });
    s.tone({ at: t0, type: 'triangle', f: r.bodyF0 * 2.02 * pitch, fEnd: r.bodyF1 * 2 * pitch, fTime: r.bodyDur * 0.5, env: { a: 0.001, d: r.bodyDur * 0.5 }, gain: r.bodyGain * 0.3, dest: body });
    // 4. Bark: pink noise around the muzzle-blast band.
    s.noise({ at: t0, color: 'pink', env: { a: 0.001, d: v(r.barkDecay, 0.1) }, gain: 6 * r.barkGain, filters: [{ type: 'bandpass', f: r.barkHz * pitch, q: r.barkQ }], dest: close });
    s.noise({ at: t0, color: 'pink', env: { a: 0.0008, d: r.barkDecay * 0.5 }, gain: 2.6 * r.barkGain, filters: [{ type: 'bandpass', f: r.barkHz * 2.3 * pitch, q: 1 }], dest: close });
    // 5. Black-powder whoomph: slow brown-noise push.
    if (r.whoomphGain > 0) {
      s.noise({ at: t0 + 0.002, color: 'brown', env: { a: 0.006, d: v(r.whoomphDecay, 0.12) }, gain: 2.4 * r.whoomphGain, filters: [{ type: 'lowpass', f: r.whoomphLp, q: 0.8 }], dest: close });
    }
    // 6. Local roll (the air and ground around the shooter) and a short bright shimmer.
    s.noise({ at: t0 + 0.012, color: 'brown', env: { a: 0.03, d: v(r.rollDecay, 0.12) }, gain: 2.2 * r.rollGain, filters: [{ type: 'lowpass', f: 240 }], dest: close });
    s.noise({ at: t0 + 0.004, color: 'pink', env: { a: 0.004, d: 0.22 }, gain: 0.28 * r.loud, filters: [{ type: 'bandpass', f: 2600, q: 0.6 }], dest: close });
    // Frame ring: per-weapon identity.
    s.modal({ at: t0 + 0.0005, freqs: r.ringFreqs.map((f) => f * pitch), decays: r.ringDecay, amps: [1, 0.55, 0.3], gain: r.ringGain, dest: close });
    if (r.autoCycle && d < 60) {
      metalClack(s, t0 + 0.022, 0.22, 0.03, { hz1: 2900, hz2: 1600, dest: close });
      brassTink(s, t0 + v(0.42, 0.1), 0.06, 4300, 0.1, close);
      brassTink(s, t0 + v(0.52, 0.1), 0.035, 4500, 0.08, close);
    }
  }
  if (x > 0.001) {
    // 10. Distant report: softer attack, low boom, long roll; everything above `air` is gone.
    const far = s.group({ gain: x * r.distantGain, filters: [{ type: 'lowpass', f: air, q: 0.4 }] });
    s.noise({ at: t0, color: 'pink', env: { a: 0.003, d: 0.14 }, gain: 2.2, filters: [{ type: 'bandpass', f: clamp(air * 0.5, 300, 1100), q: 0.6 }], dest: far });
    s.noise({ at: t0, color: 'brown', env: { a: 0.01, d: v(r.distantDecay, 0.1) }, gain: 3.2, filters: [{ type: 'lowpass', f: 320 }], dest: far });
    s.tone({ at: t0, f: r.bodyF0 * 0.8 * pitch, fEnd: r.bodyF1, fTime: 0.22, env: { a: 0.005, d: 0.35 }, gain: r.bodyGain * 0.7, dest: far });
    // Terrain rolls: two soft delayed repeats.
    for (const [dt, gg] of [
      [0.35, 0.45],
      [0.8, 0.25],
    ] as const) {
      s.noise({ at: t0 + v(dt, 0.15), color: 'brown', env: { a: 0.05, d: r.distantDecay * 0.9 }, gain: 3 * gg, filters: [{ type: 'lowpass', f: 260 }], dest: far });
    }
  }
}

function netCharge(s: Synth): void {
  const r = s.rng;
  // A muffled "fwump": big low pop, no crack, then the net unfurling.
  const body = s.group({ drive: 1.8 });
  s.tone({ at: 0.004, f: r.vary(95, 0.05), fEnd: 38, fTime: 0.18, env: { a: 0.002, d: 0.25 }, gain: 1.1, dest: body });
  s.noise({ at: 0.004, color: 'brown', env: { a: 0.004, d: 0.35 }, gain: 2.4, filters: [{ type: 'lowpass', f: 380 }] });
  s.noise({ at: 0.004, color: 'pink', env: { a: 0.002, d: 0.07 }, gain: 1.4, filters: [{ type: 'bandpass', f: 420, q: 0.8 }] });
  hammerFall(s, 0, 0.12);
  // Weighted net unfurling: fluttering noise.
  s.noise({
    at: 0.07,
    color: 'pink',
    env: [
      [0, 0],
      [0.1, 0.35],
      [0.5, 0.15],
      [0.8, 0],
    ],
    filters: [{ type: 'bandpass', f: 1200, fEnd: 700, fTime: 0.8, q: 0.9 }],
  });
  whoosh(s, 0.08, 0.6, 900, 500, 0.25, 1.5, { rate: 24, depth: 0.7 });
}

function flareShot(s: Synth): void {
  const r = s.rng;
  hammerFall(s, 0, 0.14);
  s.noise({ at: 0.006, env: { a: 0.0002, d: 0.003 }, gain: 0.6, filters: [{ type: 'highpass', f: 1500 }] });
  s.noise({ at: 0.006, color: 'pink', env: { a: 0.001, d: 0.09 }, gain: 1.6, filters: [{ type: 'bandpass', f: 800, q: 0.8 }] });
  s.tone({ at: 0.006, f: 120, fEnd: 50, fTime: 0.1, env: { a: 0.001, d: 0.15 }, gain: 0.5 });
  // The burning star hissing away.
  s.noise({
    at: 0.02,
    env: [
      [0, 0],
      [0.05, 0.5],
      [1.2, 0.25],
      [2.0, 0],
    ],
    filters: [{ type: 'bandpass', f: r.vary(5200, 0.05), fEnd: 2400, fTime: 2.0, q: 1.4 }],
  });
}

/** Rapid sequence of shots: the crank gun (battery of barrels turned by a handle). */
export function crankGunBurst(ctx: BaseAudioContext, dest: AudioNode, p: SoundParams, rng: Rng): SoundHandle {
  const s = new Synth(ctx, dest, p, rng);
  const w = weaponProfile('crankworth_battery_gun');
  const rounds = Math.round(s.num('rounds', 10));
  const rpm = s.num('rpm', 400);
  const iv = 60 / rpm;
  for (let i = 0; i < rounds; i++) {
    const t = i * iv + rng.range(-0.004, 0.004);
    firearmShot(s, w, t, { noMech: true });
    // Gear and feed clatter between rounds.
    metalClack(s, t + iv * 0.45, 0.12, iv * 0.2, { hz1: 1500, hz2: 2400, ring: 0.6 });
  }
  return s.handle();
}

/** Fanning: palm slaps on the hammer between rapid shots (gunplay D.2). */
export function fanning(ctx: BaseAudioContext, dest: AudioNode, p: SoundParams, rng: Rng): SoundHandle {
  const s = new Synth(ctx, dest, p, rng);
  const w = weaponProfile(s.str('weapon_id', 'bellweather_arbiter'));
  const shots = Math.round(s.num('shots', 6));
  const iv = w.fan_interval_s ?? 0.13;
  for (let i = 0; i < shots; i++) {
    const t = i * iv + rng.range(-0.006, 0.006);
    // Palm slap: flesh on steel.
    s.noise({ at: t, color: 'pink', env: { a: 0.001, d: 0.025 }, gain: 0.5, filters: [{ type: 'bandpass', f: 900, q: 1 }] });
    firearmShot(s, w, t + 0.012, {});
  }
  return s.handle();
}
