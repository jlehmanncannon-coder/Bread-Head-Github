/** Segment versus oriented box and capsule, and the BoxRigHitTester for human, horse and animal rigs. */
import { describe, expect, it } from 'vitest';
import {
  animalRig,
  BoxRigHitTester,
  horseRig,
  humanRig,
  localBox,
  makeSegmentHitResult,
  makeWorldHit,
  segmentVsCapsule,
  segmentVsObb,
  type OrientedBox,
} from '../../src/ballistics';

const r = makeSegmentHitResult();
const unitBox = (yaw = 0): OrientedBox => localBox({ x: 0, y: -0.5, z: 0 }, yaw, { x: 0, y: 0.5, z: 0 }, { x: 1, y: 1, z: 1 });

describe('segment versus oriented box', () => {
  it('axis-aligned entry distance and face normal', () => {
    expect(segmentVsObb(-5, 0, 0, 1, 0, 0, 10, unitBox(), r)).toBe(true);
    expect(r.t).toBeCloseTo(4.5, 12);
    expect([r.nx, r.ny, r.nz].map((v) => v + 0)).toEqual([-1, 0, 0]);
    expect(segmentVsObb(0, 5, 0, 0, -1, 0, 10, unitBox(), r)).toBe(true);
    expect(r.t).toBeCloseTo(4.5, 12);
    expect(r.ny).toBe(1);
  });

  it('misses beside, behind and short of the box', () => {
    expect(segmentVsObb(-5, 0.6, 0, 1, 0, 0, 10, unitBox(), r)).toBe(false);
    expect(segmentVsObb(5, 0, 0, 1, 0, 0, 10, unitBox(), r)).toBe(false);
    expect(segmentVsObb(-5, 0, 0, 1, 0, 0, 4.4, unitBox(), r)).toBe(false);
  });

  it('rotated box (45 deg yaw): the corner is hit at the right distance', () => {
    expect(segmentVsObb(-5, 0, 0, 1, 0, 0, 10, unitBox(Math.PI / 4), r)).toBe(true);
    expect(r.t).toBeCloseTo(5 - Math.SQRT1_2, 9);
  });

  it('a segment starting inside reports t = 0 (contact shot)', () => {
    expect(segmentVsObb(0.1, 0, 0, 1, 0, 0, 10, unitBox(), r)).toBe(true);
    expect(r.t).toBe(0);
    expect(r.nx).toBe(-1);
  });

  it('thin slab: a 5 cm wall is never skipped by a long segment', () => {
    const wall = localBox({ x: 10.025, y: -5, z: 0 }, 0, { x: 0, y: 5, z: 0 }, { x: 0.05, y: 10, z: 10 });
    for (let x0 = 0; x0 < 10; x0 += 0.37) {
      expect(segmentVsObb(x0, 0, 0, 1, 0, 0, 50, wall, r)).toBe(true);
      expect(r.t).toBeCloseTo(10 - x0, 9);
    }
  });
});

describe('segment versus capsule', () => {
  const p0 = { x: 0, y: 0, z: 0 };
  const p1 = { x: 0, y: 3, z: 0 };
  it('side hit on the cylinder, with an outward normal', () => {
    expect(segmentVsCapsule(-5, 1, 0, 1, 0, 0, 10, p0, p1, 0.05, r)).toBe(true);
    expect(r.t).toBeCloseTo(4.95, 9);
    expect(r.nx).toBeCloseTo(-1, 9);
  });
  it('cap hit and misses', () => {
    expect(segmentVsCapsule(0, 10, 0, 0, -1, 0, 20, p0, p1, 0.05, r)).toBe(true);
    expect(r.t).toBeCloseTo(6.95, 9);
    expect(segmentVsCapsule(-5, 1, 0.06, 1, 0, 0, 10, p0, p1, 0.05, r)).toBe(false);
    expect(segmentVsCapsule(-5, 3.2, 0, 1, 0, 0, 10, p0, p1, 0.05, r)).toBe(false);
  });
  it('rope test radius (0.05 m) catches a bullet passing 4 cm from a 1.5 cm rope axis', () => {
    expect(segmentVsCapsule(-5, 1, 0.04, 1, 0, 0, 10, p0, p1, 0.05, r)).toBe(true);
    expect(segmentVsCapsule(-5, 1, 0.04, 1, 0, 0, 10, p0, p1, 0.015, r)).toBe(false);
  });
});

describe('BoxRigHitTester', () => {
  const tester = new BoxRigHitTester();
  const buf = Array.from({ length: 8 }, makeWorldHit);
  const sweep = (rig: ReturnType<typeof humanRig>, ox: number, oy: number, oz: number, dx: number, dy: number, dz: number) => {
    const l = Math.hypot(dx, dy, dz);
    const n = tester.sweepRig(rig, ox, oy, oz, dx / l, dy / l, dz / l, 50, buf, 0);
    return buf.slice(0, n).map((h) => ({ zone: h.zone, d: h.distance, target: h.targetId }));
  };
  // A figure at x = 10 facing the shooter at the origin (-X).
  const fig = humanRig(3, { x: 10, y: 0, z: 0 }, -Math.PI / 2);

  it('C.2 box sizes: the figure is 1.8 m tall with the hat', () => {
    const top = Math.max(...fig.boxes.map((b) => b.c.y + b.h.y));
    expect(top).toBeCloseTo(1.8, 9);
    const torso = fig.boxes.find((b) => b.zone === 'torso')!;
    expect([torso.h.x * 2, torso.h.y * 2, torso.h.z * 2]).toEqual([0.42, 0.58, 0.24]);
  });

  it('frontal shots hit the expected zones', () => {
    expect(sweep(fig, 0, 1.15, 0, 1, 0, 0)).toEqual([{ zone: 'torso', d: expect.closeTo(9.88, 6), target: 3 }]);
    expect(sweep(fig, 0, 1.57, 0, 1, 0, 0)[0]!.zone).toBe('head');
    expect(sweep(fig, 0, 0.5, 0.105, 1, 0, 0)[0]!.zone).toMatch(/^leg_/);
    expect(sweep(fig, 0, 0.89, 0, 1, 0, 0)[0]!.zone).toBe('buckle');
    expect(sweep(fig, 0, 1.15, 0.27, 1, 0, 0)[0]!.zone).toMatch(/^arm_/);
    expect(sweep(fig, 0, 0.79, -0.27, 1, 0, 0)[0]!.zone).toBe('held_weapon');
  });

  it('hat is reported before the head and does not hide it', () => {
    const hits = sweep(fig, 0, 1.8, 0, 10, -0.12, 0);
    expect(hits.map((h) => h.zone)).toEqual(['hat', 'head']);
    expect(hits[0]!.d).toBeLessThan(hits[1]!.d);
    expect(sweep(fig, 0, 1.76, 0, 1, 0, 0).map((h) => h.zone)).toEqual(['hat']);
  });

  it('the previous pose is tested too and the earlier hit wins', () => {
    const now = humanRig(3, { x: 10, y: 0, z: 2 }, -Math.PI / 2);
    const prev = humanRig(3, { x: 10, y: 0, z: 0 }, -Math.PI / 2);
    expect(sweep(now, 0, 1.15, 0, 1, 0, 0)).toEqual([]);
    expect(sweep({ ...now, prevBoxes: prev.boxes }, 0, 1.15, 0, 1, 0, 0)[0]!.zone).toBe('torso');
  });

  it('horse zones (C.4) and animal zones with vitals inside the chest (C.5)', () => {
    const horse = horseRig(4, { x: 10, y: 0, z: 0 }, 0); // side-on to a shooter on -X... facing +Z
    expect(sweep(horse, 0, 1.25, 0, 1, 0, 0)[0]!.zone).toBe('horse_body');
    expect(sweep(horse, 0, 1.2, -0.45, 1, 0, 0).map((h) => h.zone)).toEqual(['saddlebag', 'horse_body']);
    expect(sweep(horse, 0, 1.75, 1.4, 1, 0, 0)[0]!.zone).toBe('horse_head');
    expect(sweep(horse, 0, 0.4, 0.6, 1, 0, 0)[0]!.zone).toMatch(/^horse_leg_/);
    const deer = animalRig(5, { x: 10, y: 0, z: 0 }, 0, { lengthM: 1.5, heightM: 1.1 });
    expect(sweep(deer, 0, 0.83, 0.33, 1, 0, 0)[0]!.zone).toBe('animal_vitals');
    expect(sweep(deer, 0, 0.83, -0.5, 1, 0, 0)[0]!.zone).toBe('animal_body');
  });

  it('nearest() convenience returns the body hit with world point and normal', () => {
    const h = tester.nearest(fig, { x: 0, y: 1.15, z: 0 }, { x: 20, y: 1.15, z: 0 })!;
    expect(h.zone).toBe('torso');
    expect(h.px).toBeCloseTo(9.88, 6);
    expect(h.nx).toBeCloseTo(-1, 9);
    expect(h.colliderId).toBeLessThan(0);
  });
});
