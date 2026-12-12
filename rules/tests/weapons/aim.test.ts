/** Aim maths (E, G): spread, bloom, kick, recoil spring, sway, FOV and sensitivity, stick and aim assist. */
import { describe, expect, it } from 'vitest';
import { catalog, DT } from './helpers';
import { Rng, DEG, dot, normalize } from '../../src/core';
import {
  spreadDeg, addBloom, decayBloom, defaultEnv, kickPitchDeg, newRecoil, applyKick, stepRecoil, newSway, stepSway, sampleBullet, samplePellet, deflect,
  fovSensitivityMult, currentFovV, adsFovV, cmPer360, mouseDegrees, conditionAdsSpreadMult, conditionCycleMult, atStrideApex, dirFromAngles, anglesFromDir, stepAds,
  processStick, stickRates, newTurnBoost, applyAssist, newAssist, bubbleDeg, ASSIST_PRESETS, type AssistTarget,
} from '../../src/weapons';

const cat = catalog();
const arb = cat.weapons.bellweather_arbiter!;
const t73 = cat.weapons.thackeray_m73_homesteader!;

describe('E.2 spread', () => {
  it('lerps hip → ADS by eased ADS progress, times the movement table', () => {
    expect(spreadDeg(arb, {}, 100, 0, defaultEnv(), null)).toBeCloseTo(0.9, 9);
    expect(spreadDeg(arb, {}, 100, 0, { ...defaultEnv(), ads: 1 }, null)).toBeCloseTo(0.1, 9);
    const half = spreadDeg(arb, {}, 100, 0, { ...defaultEnv(), ads: 0.5 }, null);
    expect(half).toBeCloseTo(0.5, 9);
    const rows: [string, number, number][] = [['crouched', 0.85, 0.8], ['walking', 1.3, 1.15], ['running', 1.9, 1.45], ['airborne', 3.0, 2.5], ['landing', 1.5, 1.3]];
    for (const [m, hip, ads] of rows) {
      expect(spreadDeg(arb, {}, 100, 0, { ...defaultEnv(), move: m as never }, null)).toBeCloseTo(0.9 * hip, 9);
      expect(spreadDeg(arb, {}, 100, 0, { ...defaultEnv(), move: m as never, ads: 1 }, null)).toBeCloseTo(0.1 * ads, 9);
    }
  });
  it('mounted gait table, stride apex ×0.6, upgrade mounted mult', () => {
    const env = { ...defaultEnv(), mount: { gait: 'gallop' as const, strideHz: 2, stridePhase: 0 } };
    expect(spreadDeg(arb, {}, 100, 0, env, null)).toBeCloseTo(0.9 * 2.8, 9);
    const apex = { ...env, mount: { ...env.mount, stridePhase: 0.25 } };
    expect(atStrideApex(apex.mount)).toBe(true);
    expect(spreadDeg(arb, {}, 100, 0, apex, null)).toBeCloseTo(0.9 * 2.8 * 0.6, 9);
    expect(spreadDeg(arb, { mounted_spread_mult: 0.8 }, 100, 0, env, null)).toBeCloseTo(0.9 * 2.8 * 0.8, 9);
  });
  it('dual wield hip ×1.5, focus ×0.8; arm wound ×2; blind fire +8; condition 70→30 ADS ×1→1.25', () => {
    expect(spreadDeg(arb, {}, 100, 0, { ...defaultEnv(), dual: 'right' }, null)).toBeCloseTo(1.35, 9);
    expect(spreadDeg(arb, {}, 100, 0, { ...defaultEnv(), dual: 'right', focus: true }, null)).toBeCloseTo(1.35 * 0.8, 9);
    expect(spreadDeg(arb, {}, 100, 0, { ...defaultEnv(), armWound: true }, null)).toBeCloseTo(1.8, 9);
    expect(spreadDeg(arb, {}, 100, 0, { ...defaultEnv(), blindFire: true }, null)).toBeCloseTo(8.9, 9);
    expect(conditionAdsSpreadMult(70)).toBe(1);
    expect(conditionAdsSpreadMult(30)).toBeCloseTo(1.25, 9);
    expect(conditionAdsSpreadMult(50)).toBeCloseTo(1.125, 9);
    expect(conditionCycleMult(30)).toBeCloseTo(1.1, 9);
    expect(spreadDeg(arb, {}, 30, 0, { ...defaultEnv(), ads: 1 }, null)).toBeCloseTo(0.125, 9);
  });
  it('bloom: per shot, capped, held 0.08 s, then decays', () => {
    let b = 0;
    for (let i = 0; i < 20; i++) b = addBloom(arb, {}, b);
    expect(b).toBe(2.5);
    let [x, h] = decayBloom(arb, 1, 0.08, 0.05);
    expect(x).toBe(1);
    [x, h] = decayBloom(arb, x, h, 0.05);
    expect(x).toBeCloseTo(1 - 4 * 0.02, 9);
  });
  it('direction sampling stays inside the cone; bullets are centre-weighted, pellets uniform', () => {
    const rng = new Rng(1);
    const d = { x: 0, y: 0, z: -1 };
    let inner = 0;
    for (let i = 0; i < 2000; i++) {
      const s = sampleBullet(d, 2, rng);
      const a = Math.acos(Math.min(1, dot(s, d))) / DEG;
      expect(a).toBeLessThanOrEqual(2 + 1e-9);
      if (a < 1) inner++;
    }
    expect(inner / 2000).toBeGreaterThan(0.7); // |u2+u3-1| < 0.5 has probability 0.75
    let pin = 0;
    for (let i = 0; i < 2000; i++) {
      const a = Math.acos(Math.min(1, dot(samplePellet(d, 2, rng), d))) / DEG;
      if (a < Math.SQRT1_2 * 2) pin++;
    }
    expect(pin / 2000).toBeGreaterThan(0.45);
    expect(pin / 2000).toBeLessThan(0.55);
    expect(dot(deflect(d, 0, 1), d)).toBeCloseTo(1, 12);
  });
});

describe('E.1 recoil', () => {
  it('kick multipliers: ADS long 0.8 / one-handed 0.85, crouch 0.85, mount 1.1, dual 1.2', () => {
    expect(kickPitchDeg(arb, {}, defaultEnv(), 1)).toBeCloseTo(6.03, 9);
    expect(kickPitchDeg(arb, {}, { ...defaultEnv(), ads: 1 }, 1)).toBeCloseTo(6.03 * 0.85, 9);
    expect(kickPitchDeg(t73, {}, { ...defaultEnv(), ads: 1 }, 1)).toBeCloseTo(2.53 * 0.8, 9);
    expect(kickPitchDeg(arb, {}, { ...defaultEnv(), crouched: true }, 1)).toBeCloseTo(6.03 * 0.85, 9);
    expect(kickPitchDeg(arb, {}, { ...defaultEnv(), mount: { gait: 'walk', strideHz: 1, stridePhase: 0 } }, 1)).toBeCloseTo(6.03 * 1.1, 9);
    expect(kickPitchDeg(arb, {}, { ...defaultEnv(), dual: 'left' }, 1)).toBeCloseTo(6.03 * 1.2, 9);
    expect(kickPitchDeg(arb, { kick_mult: 0.5 }, defaultEnv(), 1.2)).toBeCloseTo(6.03 * 0.6, 9);
  });
  it('residual = (1 - recovery_frac) of the kick; transient ≥ 85% gone within recovery_time_s, no overshoot', () => {
    for (const w of [arb, t73, cat.weapons.gristmill_trapdoor!, cat.weapons.ostrander_m93!]) {
      const r = newRecoil();
      const rc = w.recoil!;
      const res = applyKick(r, rc.kick_pitch_deg, 0, rc.recovery_frac, rc.recovery_time_s);
      expect(res.pitch).toBeCloseTo(rc.kick_pitch_deg * (1 - rc.recovery_frac), 9);
      const peak = r.pitch;
      let t = 0;
      let min = peak;
      while (t < rc.recovery_time_s - 1e-9) {
        stepRecoil(r, DT);
        t += DT;
        min = Math.min(min, r.pitch);
      }
      expect(r.pitch / peak).toBeLessThanOrEqual(0.15);
      for (let i = 0; i < 120; i++) {
        stepRecoil(r, DT);
        min = Math.min(min, r.pitch);
      }
      expect(min).toBeGreaterThanOrEqual(-1e-12);
    }
  });
  it('the spring is frame-rate independent', () => {
    const a = newRecoil();
    const b = newRecoil();
    applyKick(a, 5, 1, 0.85, 0.22);
    applyKick(b, 5, 1, 0.85, 0.22);
    for (let i = 0; i < 60; i++) stepRecoil(a, 1 / 60);
    for (let i = 0; i < 144; i++) stepRecoil(b, 1 / 144);
    expect(a.pitch).toBeCloseTo(b.pitch, 9);
  });
});

describe('E.3 sway', () => {
  const run = (secs: number, inp: Parameters<typeof stepSway>[3], s = newSway()) => {
    let amp = 0;
    for (let i = 0; i < Math.round(secs / DT); i++) amp = stepSway(s, t73, {}, inp, DT).amp;
    return { amp, s };
  };
  it('figure-eight amplitude; crouch ×0.7; fatigue to ×1.5 after 4 s + 3 s (long guns only); steady breath ×0.2 for 4 s then ×1.3 for 2 s', () => {
    const base = 0.08;
    expect(run(1, { ads: 1, steady: false, crouched: false, longGun: true }).amp).toBeCloseTo(base, 9);
    expect(run(1, { ads: 1, steady: false, crouched: true, longGun: true }).amp).toBeCloseTo(base * 0.7, 9);
    expect(run(7.5, { ads: 1, steady: false, crouched: false, longGun: true }).amp).toBeCloseTo(base * 1.5, 9);
    expect(run(7.5, { ads: 1, steady: false, crouched: false, longGun: false }).amp).toBeCloseTo(base, 9);
    expect(run(2, { ads: 1, steady: true, crouched: false, longGun: false }).amp).toBeCloseTo(base * 0.2, 9);
    expect(run(4.5, { ads: 1, steady: true, crouched: false, longGun: false }).amp).toBeCloseTo(base * 1.3, 9);
  });
  it('stamina, suppression, wounds and the horse mount sway', () => {
    expect(run(1, { ads: 1, steady: false, crouched: false, longGun: false, stamina: 0 }).amp).toBeCloseTo(0.08 * 2.5, 9);
    const s = newSway();
    stepSway(s, t73, {}, { ads: 1, steady: false, crouched: false, longGun: false, nearMisses: 4 }, DT);
    expect(stepSway(s, t73, {}, { ads: 1, steady: false, crouched: false, longGun: false }, DT).amp).toBeCloseTo(0.08 * 1.15, 9);
    expect(run(1, { ads: 1, steady: false, crouched: false, longGun: false, woundMult: 2 }).amp).toBeCloseTo(0.16, 9);
    const m = stepSway(newSway(), t73, {}, { ads: 0, steady: false, crouched: false, longGun: false, mount: { gait: 'trot', strideHz: 2, stridePhase: 0.25, mountSway: { pitch_deg: 0.4, yaw_deg: -0.1 } } }, DT);
    expect(m.pitch).toBeCloseTo(0.4, 9);
    expect(m.yaw).toBeCloseTo(-0.1, 9);
    const synth = stepSway(newSway(), t73, {}, { ads: 0, steady: false, crouched: false, longGun: false, mount: { gait: 'gallop', strideHz: 2, stridePhase: 0.25 } }, DT);
    expect(synth.pitch).toBeCloseTo(1.0, 9);
  });
});

describe('E.4, G.3 FOV and sensitivity', () => {
  it('FOV: hip 60, irons 48, pistols 52, scopes hip / magnification', () => {
    expect(adsFovV(arb, {})).toBe(52);
    expect(adsFovV(t73, {})).toBe(48);
    expect(adsFovV(t73, { scope_magnification: 4 })).toBe(15);
    expect(currentFovV(t73, {}, 0)).toBe(60);
    expect(currentFovV(t73, {}, 1)).toBe(48);
    expect(currentFovV(arb, {}, 0, 60, true)).toBeCloseTo(54, 9);
  });
  it('focal-length matched sensitivity and the 75% monitor option; cm/360; no acceleration', () => {
    expect(fovSensitivityMult(60, 60)).toBeCloseTo(1, 12);
    expect(fovSensitivityMult(48, 60)).toBeCloseTo(Math.tan(24 * DEG) / Math.tan(30 * DEG), 12);
    expect(fovSensitivityMult(48, 60, 1, 'monitor75')).toBeCloseTo(Math.atan(0.75 * Math.tan(24 * DEG)) / Math.atan(0.75 * Math.tan(30 * DEG)), 12);
    expect(mouseDegrees(100, 2.5)).toBeCloseTo(2.5, 12);
    expect(mouseDegrees(200, 2.5)).toBeCloseTo(2 * mouseDegrees(100, 2.5), 12);
    expect(cmPer360(2.5, 800)).toBeCloseTo((14400 / 800) * 2.54, 9);
  });
  it('ADS progress moves at 1/ads_in_s and 1/ads_out_s', () => {
    let a = 0;
    for (let i = 0; i < 6; i++) a = stepAds(a, true, 0.14, 0.1, DT);
    expect(a).toBeCloseTo(6 * DT / 0.14, 9);
    for (let i = 0; i < 3; i++) a = stepAds(a, false, 0.14, 0.1, DT);
    expect(a).toBeCloseTo(6 * DT / 0.14 - 3 * DT / 0.1, 9);
  });
  it('yaw/pitch round trip', () => {
    const d = dirFromAngles(0.3, -0.2);
    const a = anglesFromDir(d);
    expect(a.yaw).toBeCloseTo(0.3, 12);
    expect(a.pitch).toBeCloseTo(-0.2, 12);
    expect(normalize(dirFromAngles(0, 0)).z).toBeCloseTo(-1, 12);
  });
});

describe('G gamepad', () => {
  it('radial deadzone 0.10 → 0.97 rescaled, curve γ = 2', () => {
    expect(processStick(0.09, 0).mag).toBe(0);
    expect(processStick(0.97, 0).mag).toBeCloseTo(1, 9);
    const mid = processStick(0.535, 0).mag;
    expect(mid).toBeCloseTo(0.25, 6);
  });
  it('turn boost: after 0.20 s above 0.95, yaw ramps to ×1.6 over 0.25 s (hip only)', () => {
    const tb = newTurnBoost();
    let r = { yaw: 0, pitch: 0 };
    for (let i = 0; i < Math.round(0.6 / DT); i++) r = stickRates({ x: 1, y: 0 }, 1, false, 1, tb, DT);
    expect(r.yaw).toBeCloseTo(480, 6);
    const ads = stickRates({ x: 1, y: 1 }, 1, true, 0.5, newTurnBoost(), DT);
    expect(ads.yaw).toBeCloseTo(150, 9);
    expect(ads.pitch).toBeCloseTo(150 * 0.65, 9);
  });
  const eye = { x: 0, y: 1.6, z: 0 };
  const target = (z: number, extra: Partial<AssistTarget> = {}): AssistTarget => ({ id: 't', torso: { x: 0, y: 1.3, z }, head: { x: 0, y: 1.7, z }, hostile: true, alive: true, visible: true, ...extra });
  const base = { eye, look: normalize({ x: 0, y: -0.3 / 20, z: -1 }), ads: false, deflection: 0.5, rates: { yaw: 100, pitch: 0 }, playerMoving: false, maxRange_m: 60, mouseActive: false, adsInS: 0.14 };
  it('bubble radius atan(0.5/d) clamped to 0.6..4 deg', () => {
    expect(bubbleDeg(1)).toBe(4);
    expect(bubbleDeg(200)).toBe(0.6);
    expect(bubbleDeg(20)).toBeCloseTo(Math.atan(0.025) / DEG, 9);
  });
  it('friction f_centre at the centre (Standard hip 0.60, ADS 0.45), 1 at the edge; no assist on Off; none for horses or the surrendered', () => {
    const r = applyAssist(newAssist(), { ...base, preset: 'standard', targets: [target(-20)] }, DT);
    expect(r.friction).toBeCloseTo(0.6, 2);
    const a = applyAssist(newAssist(), { ...base, preset: 'standard', ads: true, targets: [target(-20)] }, DT);
    expect(a.friction).toBeCloseTo(0.45, 2);
    expect(applyAssist(newAssist(), { ...base, preset: 'off', targets: [target(-20)] }, DT).yaw).toBe(100);
    expect(applyAssist(newAssist(), { ...base, preset: 'standard', targets: [target(-20, { isHorse: true })] }, DT).friction).toBe(1);
    expect(applyAssist(newAssist(), { ...base, preset: 'standard', targets: [target(-20, { surrendered: true })] }, DT).friction).toBe(1);
  });
  it('adhesion follows a moving target only with stick input, capped at 30 deg/s', () => {
    const moving = target(-5, { vel: { x: 5, y: 0, z: 0 } });
    const still = applyAssist(newAssist(), { ...base, preset: 'standard', deflection: 0, rates: { yaw: 0, pitch: 0 }, targets: [moving] }, DT);
    expect(still.yaw).toBe(0);
    const go = applyAssist(newAssist(), { ...base, preset: 'standard', deflection: 0.5, rates: { yaw: 0, pitch: 0 }, targets: [moving] }, DT);
    expect(go.yaw).toBeGreaterThan(0);
    expect(go.yaw).toBeLessThanOrEqual(30 + 1e-9);
  });
  it('Standard never snaps; Relaxed settles 65% of the gap over ads_in_s on ADS entry, with cooldown and spam guard', () => {
    expect(ASSIST_PRESETS.standard.settle).toBe(false);
    const off = { x: Math.sin(3 * DEG) * 20, y: 1.3, z: -Math.cos(3 * DEG) * 20 };
    const t = target(0, { torso: off, head: { ...off, y: 1.7 } });
    const std = applyAssist(newAssist(), { ...base, preset: 'standard', ads: true, look: { x: 0, y: -0.3 / 20, z: -1 }, targets: [t] }, DT);
    expect(std.settleYaw).toBe(0);
    const st = newAssist();
    let total = 0;
    for (let i = 0; i < 20; i++) total += applyAssist(st, { ...base, preset: 'relaxed', ads: true, look: { x: 0, y: -0.3 / 20, z: -1 }, targets: [t] }, DT).settleYaw;
    expect(total).toBeCloseTo(3 * 0.65, 1);
    expect(st.settleCooldown).toBeGreaterThan(0.6);
  });
  it('assist switches off within 0.5 s of mouse input', () => {
    const st = newAssist();
    applyAssist(st, { ...base, preset: 'standard', mouseActive: true, targets: [target(-20)] }, DT);
    expect(applyAssist(st, { ...base, preset: 'standard', targets: [target(-20)] }, DT).friction).toBe(1);
    for (let i = 0; i < 31; i++) applyAssist(st, { ...base, preset: 'standard', targets: [target(-20)] }, DT);
    expect(applyAssist(st, { ...base, preset: 'standard', targets: [target(-20)] }, DT).friction).toBeLessThan(1);
  });
});
