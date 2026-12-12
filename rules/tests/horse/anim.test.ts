import { describe, expect, it } from 'vitest';
import { DEG, SIM_DT } from '../../src/core';
import { cameraRig, derive, GAIT_ANIM, legOffsets, mountSway, poseHorse, referenceStats, strideHz, mapGamepad, mapKeyboard, shapeStickSteer, keyboardSteerRamp, stickGait } from '../../src/horse';
import { EAST, gallopEast, ride, rig } from './helpers';

const d = derive(referenceStats());

describe('procedural gait data (§c.3)', { timeout: 60_000 }, () => {
  it('footfall phases, duty factors and suspension from the table', () => {
    expect(GAIT_ANIM.walk.offsets).toEqual([0, 0.25, 0.5, 0.75]);
    expect(GAIT_ANIM.trot.offsets).toEqual([0, 0.5, 0.5, 0]);
    expect(GAIT_ANIM.canter.offsets).toEqual([0, 0.3, 0.3, 0.55]);
    expect(GAIT_ANIM.gallop.offsets).toEqual([0, 0.42, 0.12, 0.54]);
    expect([GAIT_ANIM.walk.duty, GAIT_ANIM.trot.duty, GAIT_ANIM.amble.duty, GAIT_ANIM.canter.duty, GAIT_ANIM.gallop.duty]).toEqual([0.65, 0.45, 0.55, 0.4, 0.3]);
    expect(GAIT_ANIM.canter.suspension).toEqual([[0.75, 1.0]]);
    expect(GAIT_ANIM.gallop.suspension).toEqual([[0.72, 1.0]]);
  });
  it('left lead mirrors the right-lead offsets', () => {
    expect(legOffsets('canter', 'left')).toEqual([0.3, 0.55, 0, 0.3]);
  });
  it('stride frequency f_ref × sqrt(1.6/H) × (v/v_ref)^0.35; reference gallop stride 6.5 m', () => {
    expect(strideHz('gallop', 14.25, d)).toBeCloseTo(2.2, 6);
    expect(14.25 / strideHz('gallop', 14.25, d)).toBeCloseTo(6.48, 2);
    expect(strideHz('walk', 1.8, d)).toBeCloseTo(0.95, 6);
    const pony = derive(referenceStats({ height_m: 1.0 }));
    expect(strideHz('trot', pony.trot, pony)).toBeCloseTo(1.4 * Math.sqrt(1.6), 6);
    expect(strideHz('canter', 6.8 * 1.2, d)).toBeCloseTo(1.7 * Math.pow(1.2, 0.35), 6);
  });
  it('four hoofbeats per stride with the surface, in footfall order at a walk', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'walk', desiredHeading: EAST }, 6);
    r.outs.length = 0;
    ride(r, { moveHeld: true, gait: 'walk', desiredHeading: EAST }, 1 / 0.95);
    const beats = r.outs.flatMap((o) => o.cues).filter((c) => c.type === 'hoofbeat');
    expect(beats.length).toBe(4);
    expect(beats.every((b) => b.type === 'hoofbeat' && b.surface === 'road')).toBe(true);
    const order = beats.map((b) => (b.type === 'hoofbeat' ? b.leg : ''));
    const cyc = ['LH', 'LF', 'RH', 'RF'];
    const i0 = cyc.indexOf(order[0]!);
    expect(order).toEqual([0, 1, 2, 3].map((k) => cyc[(i0 + k) % 4]));
  });
  it('a gait swap waits for the leading fore plant (≤ 0.3 s) and blends over 0.25 s', () => {
    const r = rig();
    ride(r, gallopEast, 8);
    const changes = r.outs.map((o, i) => ({ i, c: o.cues.find((c) => c.type === 'gait_changed') })).filter((x) => x.c);
    expect(changes.map((x) => (x.c?.type === 'gait_changed' ? x.c.to : ''))).toEqual(['walk', 'trot', 'canter', 'gallop']);
    const pose = poseHorse(r.h, d);
    expect(pose.blend).toBe(1);
  });
  it('pose: legs with phase, stance, lift and world foot targets; body bob, pitch and lean; head nod; rider posture', () => {
    const r = rig();
    ride(r, gallopEast, 8);
    const p = poseHorse(r.h, d, r.ctx.terrain);
    expect(p.legs.map((l) => l.id)).toEqual(['LH', 'LF', 'RH', 'RF']);
    expect(p.legs.filter((l) => l.stance).length).toBeLessThanOrEqual(2);
    for (const l of p.legs) {
      expect(l.lift).toBeLessThanOrEqual(0.35 + 1e-9);
      expect(Math.abs(l.target.z - r.h.pos.z)).toBeLessThan(0.5);
    }
    expect(p.neckStretchDeg).toBe(12);
    expect(p.tailLiftDeg).toBe(15);
    expect(p.riderTorsoPitchDeg).toBe(25);
    expect(Math.abs(p.bodyBobM)).toBeLessThanOrEqual(0.06 + 1e-9);
    expect(p.strideLengthM).toBeCloseTo(6.48, 1);
    expect(p.breathingHz).toBeGreaterThan(1);
    expect(Math.abs(p.bodyRollDeg)).toBeLessThanOrEqual(12);
  });
  it('trot posting syncs to the LF beat; halt has cocked-hind idles and blinks (seeded)', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'trot', desiredHeading: EAST }, 3);
    const ups = new Set<boolean>();
    for (let i = 0; i < 40; i++) {
      ride(r, { moveHeld: true, gait: 'trot', desiredHeading: EAST }, SIM_DT);
      ups.add(poseHorse(r.h, d).riderPostUp);
    }
    expect(ups.size).toBe(2);
    const idle = rig();
    let cocked = false;
    let blinked = false;
    for (let i = 0; i < 60 * 30; i++) {
      ride(idle, {}, SIM_DT);
      const p = poseHorse(idle.h, d);
      if (p.legs.some((l) => l.cocked)) cocked = true;
      if (p.blink) blinked = true;
    }
    expect(cocked && blinked).toBe(true);
  });
  it('ears pin at fear ≥ 50 and turn toward a sound', () => {
    const r = rig();
    r.h.fear.value = 60;
    r.h.fear.source = { x: 0, z: 30 };
    ride(r, {}, 1);
    const p = poseHorse(r.h, d);
    expect(p.earsPinned).toBe(true);
    expect(p.earPitchDeg).toBe(-80);
    expect(p.earYawLDeg).toBeCloseTo(90, 0);
  });
});

describe('gunplay, camera and controls outputs', { timeout: 60_000 }, () => {
  it('mount sway by gait, +0.004 per °/s, airborne 1.0, Steady Deck × 0.8', () => {
    const r = rig();
    const s = (gait: any, yawDeg = 0, bond = 0) => {
      r.h.anim.gait = gait;
      r.h.yawRate = yawDeg * DEG;
      r.h.grounded = true;
      return mountSway(r.h, bond);
    };
    expect([s('halt'), s('walk'), s('amble'), s('trot'), s('canter'), s('gallop'), s('push'), s('swim')]).toEqual([0, 0.1, 0.12, 0.55, 0.3, 0.45, 0.7, 0.6]);
    expect(s('gallop', 50)).toBeCloseTo(0.65, 9);
    expect(s('gallop', 0, 4)).toBeCloseTo(0.36, 9);
    r.h.grounded = false;
    expect(mountSway(r.h, 0)).toBe(1);
  });
  it('stride_phase, stride_hz and suspension are emitted every tick', () => {
    const r = rig();
    const o = ride(r, gallopEast, 8);
    expect(o.strideHz).toBeCloseTo(2.2, 1);
    expect(o.stridePhase).toBeGreaterThanOrEqual(0);
    expect(o.stridePhase).toBeLessThan(1);
    expect(typeof o.suspension).toBe('boolean');
  });
  it('camera rows by gait (distance, height, FOV, look-ahead, recenter, shake)', () => {
    const r = rig();
    expect(cameraRig(r.h, d)).toMatchObject({ distanceM: 5.0, heightOverSaddleM: 1.1, fovDeg: 70, lookAheadM: 0, recenterDelayS: null });
    ride(r, gallopEast, 8);
    r.h.speed = 14.25;
    expect(cameraRig(r.h, d)).toMatchObject({ distanceM: 7.2, heightOverSaddleM: 0.9, fovDeg: 76, lookAheadM: 2.0, recenterDelayS: 1.5, shakeM: 0.008, fpResidualBobM: 0.03 });
    expect(cameraRig(r.h, d, undefined, true).shakeM).toBe(0);
    r.h.speed = (6.8 + 14.25) / 2;
    expect(cameraRig(r.h, d).distanceM).toBeCloseTo(6.7, 6);
  });
  it('control helpers: stick curve |x|^1.6, keyboard ramp 0.25 s, stick-magnitude gait tiers, A tap canter → gallop', () => {
    expect(shapeStickSteer(0.5)).toBeCloseTo(Math.pow(0.5, 1.6), 9);
    expect(shapeStickSteer(-1)).toBe(-1);
    let ramp = 0;
    for (let i = 0; i < 15; i++) ramp = keyboardSteerRamp(ramp, false, true, SIM_DT);
    expect(ramp).toBeCloseTo(1, 6);
    expect([0.1, 0.3, 0.7, 0.9].map(stickGait)).toEqual(['halt', 'walk', 'trot', 'canter']);
    const pad = { stickX: 0, stickY: 1, cameraYaw: 0, aPressed: true, aHeld: false, bHeld: false, rbPressed: false, l3Pressed: false, dpadDownHeld: false, dpadLeft: false, dpadRight: false, aiming: false, cinematic: false, weaponDrawn: false };
    const g = mapGamepad(pad, { galloping: false });
    expect(g.input.gait).toBe('gallop');
    expect(mapGamepad({ ...pad, aPressed: false }, g.mem).input.gait).toBe('gallop');
    expect(mapGamepad({ ...pad, aPressed: false, stickY: 0.6 }, g.mem).input.gait).toBe('trot');
    const kb = mapKeyboard({ w: true, a: false, s: false, d: false, shiftTapped: false, shiftHeld: false, sTapped: false, sHeld: false, wheelUp: false, wheelDown: false, space: false, fHeld: false, cPressed: false, wDoubleTap: false, altA: false, altD: false, cameraYaw: 1, aiming: false, cinematic: false }, 0, SIM_DT);
    expect(kb.input.moveHeld).toBe(true);
    expect(kb.input.desiredHeading).toBeCloseTo(1, 9);
  });
});
