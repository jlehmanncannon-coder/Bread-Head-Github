import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { bindingGlyph, gestureGlyphs, keyLabel, detectPadStyle } from '../../src/features/hud/controls/glyphs';
import { bearingTo, buildMapData, cardinal, distanceText, headingFromYaw, pointInPolygon, regionAt, relBearing, settlementAt, simplify } from '../../src/features/hud/world/mapData';
import { DEFAULT_SETTINGS, SettingsStore, sanitize } from '../../src/features/hud/settings';
import { effectLine } from '../../src/features/hud/core/feed';
import { coverBand, decencyBand, hunchBand, readPool } from '../../src/features/hud/core/readings';
import { formatMoney, prettyId } from '../../src/features/hud/ui/dom';

const world = JSON.parse(readFileSync(resolve(__dirname, '../../../data/world/world.json'), 'utf8'));

describe('glyphs', () => {
  it('labels keys and draws pad buttons per style', () => {
    expect(keyLabel('KeyE')).toBe('E');
    expect(keyLabel('ShiftLeft')).toBe('Shift');
    expect(keyLabel('Digit3')).toBe('3');
    expect(bindingGlyph({ key: 'Space' }, 'xbox')).toMatchObject({ kind: 'key', label: 'Space', wide: true });
    expect(bindingGlyph({ mouseButton: 2 }, 'xbox')).toMatchObject({ kind: 'mouse', variant: 'r' });
    expect(bindingGlyph({ padButton: 0 }, 'xbox')).toMatchObject({ kind: 'face', label: 'A' });
    expect(bindingGlyph({ padButton: 0 }, 'ps')).toMatchObject({ kind: 'face', label: '', variant: 'cross' });
    expect(bindingGlyph({ padButton: 5 }, 'ps')).toMatchObject({ kind: 'shoulder', label: 'R1' });
    expect(bindingGlyph({ padButton: 14 }, 'xbox')).toMatchObject({ kind: 'dpad', variant: 'left' });
    expect(bindingGlyph({ padButton: 10 }, 'xbox')).toMatchObject({ kind: 'stick', label: 'L', variant: 'click' });
    expect(gestureGlyphs({ inputs: [{ padButton: 10 }, { padButton: 11 }], mode: 'press', text: '' }, 'xbox').glyphs).toHaveLength(2);
    expect(gestureGlyphs({ inputs: [{ key: 'KeyR' }], mode: 'hold', hold_s: 0.4, text: '' }, 'xbox').mode).toBe('hold');
    expect(detectPadStyle('Sony DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c)')).toBe('ps');
    expect(detectPadStyle('Xbox 360 Controller (XInput STANDARD GAMEPAD)')).toBe('xbox');
  });
});

describe('compass maths', () => {
  it('turns camera yaw into a heading (yaw 0 = north, positive yaw turns west)', () => {
    expect(headingFromYaw(0)).toBe(0);
    expect(headingFromYaw(-Math.PI / 2)).toBeCloseTo(90);
    expect(headingFromYaw(Math.PI / 2)).toBeCloseTo(270);
  });
  it('gives bearings clockwise from north (+Z is south)', () => {
    expect(bearingTo(0, 0, 0, -10)).toBeCloseTo(0);
    expect(bearingTo(0, 0, 10, 0)).toBeCloseTo(90);
    expect(bearingTo(0, 0, 0, 10)).toBeCloseTo(180);
    expect(bearingTo(0, 0, -10, 0)).toBeCloseTo(270);
    expect(relBearing(10, 350)).toBeCloseTo(20);
    expect(relBearing(350, 10)).toBeCloseTo(-20);
    expect(cardinal(44)).toBe('NE');
    expect(distanceText(342)).toBe('340 m');
    expect(distanceText(2412)).toBe('2.4 km');
  });
  it('bearing from the default spawn to Adequate', () => {
    const d = buildMapData(world);
    const a = d.settlements.find((s) => s.id === 'adequate')!;
    const b = bearingTo(7150, 6050, a.x, a.z);
    const expected = (Math.atan2(a.x - 7150, -(a.z - 6050)) * 180 / Math.PI + 360) % 360;
    expect(b).toBeCloseTo(expected, 6);
    expect(b).toBeGreaterThan(180); // Adequate lies west of the spawn
  });
});

describe('map data', () => {
  const d = buildMapData(world);
  it('has the 29 settlements, every point of interest, every rail line and the 8 regions', () => {
    expect(d.settlements).toHaveLength(29);
    expect(d.pois).toHaveLength(world.pois.length); // 315 when the task was written; the world team keeps adding
    expect(d.rails.length).toBe(world.rails.lines.length);
    expect(d.regions.filter((r) => r.level === 'region')).toHaveLength(8);
    expect(d.companies.map((c) => c.style).sort()).toEqual(['black_white_dash', 'purple_thin', 'red_ticked', 'thin_brown_dash']);
  });
  it('finds the region and settlement under a point', () => {
    expect(regionAt(d, 7150, 6050).region?.id).toBe('big_lonesome');
    const a = d.settlements.find((s) => s.id === 'adequate')!;
    expect(settlementAt(d, a.x + 10, a.z)?.id).toBe('adequate');
    expect(pointInPolygon(5, 5, [[0, 0], [10, 0], [10, 10], [0, 10]])).toBe(true);
  });
  it('simplifies polylines but keeps the ends', () => {
    const line = d.rails[0]!.points;
    const s = simplify(line, 50);
    expect(s.length).toBeLessThan(line.length);
    expect(s[0]).toEqual(line[0]);
    expect(s[s.length - 1]).toEqual(line[line.length - 1]);
  });
});

describe('settings', () => {
  it('sanitises stored values and persists through a store', () => {
    expect(sanitize({ fov: 500, palette: 'neon', invertY: true, junk: 1 })).toMatchObject({ fov: 100, palette: 'standard', invertY: true });
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
    const a = new SettingsStore(storage);
    let seen: string[] = [];
    a.on((_s, changed) => { seen = changed; });
    a.set({ mouseSensitivity: 1.7, difficulty: 'purist' });
    expect(seen.sort()).toEqual(['difficulty', 'mouseSensitivity']);
    const b = new SettingsStore(storage);
    expect(b.get().mouseSensitivity).toBe(1.7);
    expect(b.preset().healthRegen).toBeNull();
    b.reset();
    expect(new SettingsStore(storage).get()).toEqual(DEFAULT_SETTINGS);
  });
});

describe('feed and readings', () => {
  it('words effects deadpan, with real minus signs', () => {
    expect(effectLine({ kind: 'money', cents: 420, reason: 'tip' })).toMatchObject({ text: '+$4.20', kind: 'money', why: 'tip' });
    expect(effectLine({ kind: 'cover', delta: -3 })?.text).toBe('Cover −3');
    expect(effectLine({ kind: 'hunch', member: 'chr_pratt', delta: 4 })?.text).toBe('Pratt squints +4');
    expect(effectLine({ kind: 'flag', key: 'x', value: true })).toBeNull();
    expect(formatMoney(-12345)).toBe('−$123.45');
    expect(prettyId('chr_captain')).toBe('Captain');
  });
  it('bands Cover, Decency (with hysteresis) and Hunch per the spec', () => {
    expect(coverBand(70)).toBe('Snug');
    expect(coverBand(0)).toBe('Unmasked');
    expect(decencyBand(5)).toBe(3);
    expect(decencyBand(12, 3)).toBe(3); // needs 3 points past the edge
    expect(decencyBand(14, 3)).toBe(4);
    expect(hunchBand(72)).toBe('onto_something');
    expect(hunchBand(100)).toBe('squint');
    expect(readPool(50)).toEqual({ value: 50, max: 100 });
  });
});
