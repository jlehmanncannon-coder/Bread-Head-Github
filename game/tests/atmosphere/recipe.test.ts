import { describe, expect, it } from 'vitest';
import { LIGHT_KEYS, REGION_MOODS, blendMoods, hexToLinear, sampleLight } from '../../src/render/atmosphere/recipe';
import { WEATHER_IDS, WeatherBlender } from '../../src/render/atmosphere/weather';
import { atmoNoise, cloudDensity, coverageThreshold } from '../../src/render/atmosphere/shared';
import { parseArtOptions } from '../../src/render/atmosphere/options';
import { sunDirection } from '../../src/sim/dayNight';

const lum = (c: number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

describe('lighting recipe', () => {
  it('keys are sorted by elevation', () => {
    for (let i = 1; i < LIGHT_KEYS.length; i++) expect(LIGHT_KEYS[i].elev).toBeGreaterThan(LIGHT_KEYS[i - 1].elev);
  });
  it('hits the table exactly at a key and interpolates between', () => {
    const noon = sampleLight(0.82, 0);
    expect(noon.sunI).toBeCloseTo(3.0, 5);
    const mid = sampleLight((0.42 + 0.82) / 2, 0);
    expect(mid.sunI).toBeGreaterThan(2.85);
    expect(mid.sunI).toBeLessThan(3.0);
  });
  it('clamps outside the table', () => {
    expect(sampleLight(-1, 0).sunI).toBeCloseTo(LIGHT_KEYS[0].sunI, 5);
    expect(sampleLight(1, 0).sunI).toBeCloseTo(3.0, 5);
  });
  it('night is never black and dusk is warm', () => {
    const night = sampleLight(-0.35, 0);
    expect(lum(night.skyAmb)).toBeGreaterThan(0.02);
    const dusk = sampleLight(-0.03, 0);
    expect(dusk.sun[0]).toBeGreaterThan(dusk.sun[2] * 3);
    // dawn variant is pinker than dusk
    const dawn = sampleLight(-0.03, 1);
    expect(dawn.sun[2]).toBeGreaterThan(dusk.sun[2]);
  });
  it('is continuous across a full day', () => {
    let prev = sampleLight(sunDirection(0).y, 1).sunI;
    for (let h = 0.05; h < 24; h += 0.05) {
      const s = sampleLight(sunDirection(h).y, h < 12 ? 1 : 0).sunI;
      expect(Math.abs(s - prev)).toBeLessThan(0.3);
      prev = s;
    }
  });
});

describe('region moods', () => {
  it('cover the eight regions with distinct haze colours', () => {
    const ids = Object.keys(REGION_MOODS);
    expect(ids.length).toBe(8);
    const hazes = new Set(ids.map((i) => REGION_MOODS[i].haze));
    expect(hazes.size).toBe(8);
  });
  it('blend by weight and fall back to the default', () => {
    const a = blendMoods({ the_scorch: 1 });
    expect(a.humidity).toBeCloseTo(0.6, 5);
    const b = blendMoods({ the_scorch: 1, mudcat_bayou: 1 });
    expect(b.humidity).toBeCloseTo(1.1, 5);
    const c = blendMoods({ unknown_region: 1 });
    expect(c.humidity).toBeCloseTo(REGION_MOODS.big_lonesome.humidity, 5);
    const d = blendMoods({});
    expect(d.haze).toEqual(hexToLinear(REGION_MOODS.big_lonesome.haze).map((x) => expect.closeTo(x, 6)));
  });
});

describe('weather', () => {
  it('knows the nature weather ids', () => {
    for (const id of ['clear', 'cloudy', 'overcast', 'fog', 'rain', 'storm', 'snow', 'blizzard', 'dust_storm', 'supercell', 'scorching', 'muggy']) {
      expect(WEATHER_IDS).toContain(id);
    }
  });
  it('blends smoothly and rejects unknown ids', () => {
    const w = new WeatherBlender('clear');
    expect(w.set('nope')).toBe(false);
    expect(w.set('storm', 10)).toBe(true);
    const c0 = w.current.cover;
    w.update(5);
    expect(w.current.cover).toBeGreaterThan(c0);
    expect(w.current.cover).toBeLessThan(1);
    w.update(6);
    expect(w.current.cover).toBeCloseTo(1, 5);
    expect(w.current.rain).toBeCloseTo(1, 5);
    w.set('clear', 0);
    expect(w.current.rain).toBe(0);
    expect(w.current.visM).toBe(0);
  });
});

describe('cloud field', () => {
  it('is deterministic, in range and has a sensible cover fraction', () => {
    let cloudy = 0, n = 0;
    const thr = coverageThreshold(0.4);
    for (let j = -60; j < 60; j++) for (let i = -60; i < 60; i++) {
      const d = cloudDensity(i + 0.5, j + 0.5);
      expect(d).toBeGreaterThanOrEqual(0);
      expect(d).toBeLessThanOrEqual(1);
      if (d > thr) cloudy++;
      n++;
    }
    expect(cloudDensity(3.5, -7.5)).toBe(cloudDensity(3.5, -7.5));
    const frac = cloudy / n;
    expect(frac).toBeGreaterThan(0.15);
    expect(frac).toBeLessThan(0.6);
  });
  it('noise is continuous', () => {
    expect(Math.abs(atmoNoise(1.999, 2.5) - atmoNoise(2.001, 2.5))).toBeLessThan(0.01);
  });
});

describe('art options', () => {
  it('parses switches', () => {
    const o = parseArtOptions('?quality=low&clouds=0&post=0&weather=rain&outline=1');
    expect(o.quality).toBe('low');
    expect(o.clouds).toBe(false);
    expect(o.post).toBe(false);
    expect(o.bloom).toBe(false);
    expect(o.weather).toBe('rain');
    expect(o.outline).toBe(true);
    const d = parseArtOptions('');
    expect(d.quality).toBe('medium');
    expect(d.sky && d.post && d.clouds && d.bloom && d.aa).toBe(true);
  });
});
