import { describe, expect, it } from 'vitest';
import { airCutoffHz, distanceGain, distantMix, occlusionCutoffHz, panFor, voiceScore } from '../src/engine/spatial';
import { buildImpulse, ENVIRONMENTS } from '../src/engine/reverb';
import { chuffRate, clatterPattern } from '../src/sounds/vehicles';
import { ambiencePalette, REGION_IDS } from '../src/sounds/ambiencePalette';
import { RECIPES } from '../src/sounds/ambience';

describe('spatial maths', () => {
  it('attenuates with distance and never boosts', () => {
    expect(distanceGain(0, 5)).toBe(1);
    expect(distanceGain(10, 5)).toBeCloseTo(0.5);
    expect(distanceGain(3000, 5, 1, 2000)).toBe(0);
    let last = 2;
    for (let d = 0; d < 1900; d += 50) {
      const g = distanceGain(d, 5, 1, 2000);
      expect(g).toBeLessThanOrEqual(last + 1e-12);
      last = g;
    }
  });
  it('air absorption matches the gunplay doc (20 kHz near, about 1.2 kHz at 800 m)', () => {
    expect(airCutoffHz(0)).toBe(20000);
    expect(airCutoffHz(800)).toBeGreaterThan(1000);
    expect(airCutoffHz(800)).toBeLessThan(1300);
    expect(occlusionCutoffHz(20000, 1)).toBeLessThan(2000);
  });
  it('crossfades close to distant layers', () => {
    expect(distantMix(0)).toBe(0);
    expect(distantMix(1000)).toBe(1);
    expect(distantMix(100)).toBeGreaterThan(0);
    expect(distantMix(100)).toBeLessThan(1);
  });
  it('pans east to the right when facing north', () => {
    expect(panFor({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, { x: 10, y: 0, z: 0 })).toBeCloseTo(1);
    expect(panFor({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, { x: -10, y: 0, z: 0 })).toBeCloseTo(-1);
  });
  it('voice stealing prefers near, high-priority sounds', () => {
    expect(voiceScore(90, 10, 10)).toBeGreaterThan(voiceScore(90, 400, 10));
    expect(voiceScore(90, 10, 10)).toBeGreaterThan(voiceScore(20, 10, 10));
  });
  it('impulse responses are finite, decaying and end at zero', () => {
    for (const env of Object.values(ENVIRONMENTS)) {
      const [l] = buildImpulse(env, 8000, 1);
      expect(l.every(Number.isFinite)).toBe(true);
      expect(Math.abs(l[l.length - 1])).toBeLessThan(1e-3);
    }
  });
});

describe('vehicle rhythm', () => {
  it('chuffs four times per driver revolution', () => {
    const v = Math.PI * 1.6; // one revolution per second
    expect(chuffRate(v)).toBeCloseTo(4);
    expect(chuffRate(0)).toBe(0);
  });
  it('clatter: four axle hits per joint, faster at speed', () => {
    const slow = clatterPattern(5), fast = clatterPattern(20);
    expect(slow.length).toBe(4);
    expect(fast[3]).toBeLessThan(slow[3]);
  });
});

describe('ambience palettes (data/nature/ambient.json)', () => {
  it('every region has a day and a night palette using implemented recipes', () => {
    for (const r of REGION_IDS) {
      for (const t of ['day', 'night']) {
        const p = ambiencePalette(r, t);
        expect(p.length).toBeGreaterThan(0);
        for (const l of p) expect(RECIPES[l.recipe], l.recipe).toBeTruthy();
      }
    }
  });
  it('weather mutes and adds layers', () => {
    const clear = ambiencePalette('hollerhorn_mountains', 'day', 'clear');
    const bliz = ambiencePalette('hollerhorn_mountains', 'day', 'blizzard');
    expect(clear.some((l) => l.recipe === 'marmot_whistle')).toBe(true);
    expect(bliz.some((l) => l.recipe === 'marmot_whistle')).toBe(false);
    expect(ambiencePalette('big_lonesome', 'day', 'storm').some((l) => l.recipe === 'thunder')).toBe(true);
  });
  it('night palettes swap in night creatures', () => {
    const n = ambiencePalette('big_lonesome', 'night').map((l) => l.recipe);
    expect(n).toContain('crickets');
    expect(n).not.toContain('meadowlark');
  });
});
