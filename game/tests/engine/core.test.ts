import { describe, expect, it } from 'vitest';
import { FixedStepper } from '../../src/sim/fixedStep';
import { ActionMap, PressLatch, emptyRawInput, type BindingSet, type RawInput } from '../../src/sim/actions';
import { lerpAngle, lerpVec3, wrapAngle, smoothstep } from '../../src/sim/math';
import { FloatingOrigin } from '../../src/sim/origin';
import { EventBus } from '../../src/sim/events';
import { EntityWorld } from '../../src/sim/entities';
import { DayClock, sunDirection, daylight } from '../../src/sim/dayNight';
import bindings from '../../src/data/bindings.json';

describe('fixed-step accumulator', () => {
  it('runs whole steps and carries the remainder as alpha', () => {
    const s = new FixedStepper(1 / 60);
    let n = 0;
    expect(s.advance(1 / 120, () => n++)).toBe(0);
    expect(s.alpha).toBeCloseTo(0.5);
    expect(s.advance(1 / 120, () => n++)).toBe(1);
    expect(s.alpha).toBeCloseTo(0, 6);
    expect(s.advance(0.05, () => n++)).toBe(3);
    expect(n).toBe(4);
    expect(s.simTime).toBeCloseTo(4 / 60);
  });
  it('is frame-rate independent: same sim time for 30, 60, 144 Hz frames', () => {
    for (const hz of [30, 60, 144, 37.3]) {
      const s = new FixedStepper(1 / 60);
      let steps = 0;
      for (let t = 0; t < Math.round(hz * 2); t++) steps += s.advance(1 / hz, () => undefined);
      expect(Math.abs(steps - 120)).toBeLessThanOrEqual(1);
    }
  });
  it('clamps huge frames (tab switch) instead of spiralling', () => {
    const s = new FixedStepper(1 / 60, 8, 0.25);
    expect(s.advance(10, () => undefined)).toBe(8);
    expect(s.alpha).toBeLessThan(1);
  });
});

describe('interpolation helpers', () => {
  it('lerpVec3 and lerpAngle take the short way round', () => {
    const out = { x: 0, y: 0, z: 0 };
    expect(lerpVec3(out, { x: 0, y: 0, z: 0 }, { x: 10, y: -2, z: 4 }, 0.25)).toEqual({ x: 2.5, y: -0.5, z: 1 });
    expect(lerpAngle(3.0, -3.0, 0.5)).toBeCloseTo(Math.PI, 2);
    expect(Math.abs(wrapAngle(7))).toBeLessThan(Math.PI);
    expect(smoothstep(0, 1, 0.5)).toBe(0.5);
  });
});

const raw = (p: Partial<RawInput>): RawInput => ({ ...emptyRawInput(), ...p });

describe('action mapping', () => {
  const set = bindings as BindingSet;
  it('maps keys to buttons with press/release edges', () => {
    const m = new ActionMap(set);
    m.update(raw({ keys: new Set(['Space']) }), 1 / 60);
    expect(m.pressed('jump')).toBe(true);
    expect(m.held('jump')).toBe(true);
    m.update(raw({ keys: new Set(['Space']) }), 1 / 60);
    expect(m.pressed('jump')).toBe(false);
    expect(m.held('jump')).toBe(true);
    m.update(raw({}), 1 / 60);
    expect(m.released('jump')).toBe(true);
  });
  it('composes axes from keys and gamepad with deadzone', () => {
    const m = new ActionMap(set);
    m.update(raw({ keys: new Set(['KeyW', 'KeyA']) }), 1 / 60);
    expect(m.value('move_y')).toBe(1);
    expect(m.value('move_x')).toBe(-1);
    m.update(raw({ padAxes: [0.1, -0.6, 0, 0] }), 1 / 60);
    expect(m.value('move_x')).toBe(0); // inside the deadzone
    expect(m.value('move_y')).toBeCloseTo((0.6 - 0.15) / 0.85);
    m.update(raw({ keys: new Set(['KeyW', 'KeyS']) }), 1 / 60);
    expect(m.value('move_y')).toBe(0);
  });
  it('look deltas: mouse pixels * scale and stick * rate * dt', () => {
    const m = new ActionMap(set);
    m.update(raw({ mouseDx: 100 }), 1 / 60);
    expect(m.value('look_x')).toBeCloseTo(0.22);
    m.update(raw({ padAxes: [0, 0, 1, 0] }), 0.5);
    expect(m.value('look_x')).toBeCloseTo(3.2 * 0.5);
  });
  it('bindings are data: rebinding changes behaviour without code', () => {
    const m = new ActionMap(set);
    m.rebind('jump', [{ key: 'KeyJ' }]);
    m.update(raw({ keys: new Set(['Space']) }), 1 / 60);
    expect(m.held('jump')).toBe(false);
    m.update(raw({ keys: new Set(['KeyJ']) }), 1 / 60);
    expect(m.held('jump')).toBe(true);
    expect(() => m.value('nope')).toThrow(/unknown action/);
    expect(() => new ActionMap({ deadzone: 0, actions: [{ id: 'a', type: 'button', bindings: [] }, { id: 'a', type: 'button', bindings: [] }] })).toThrow(/duplicate/);
  });
  it('PressLatch keeps a tap until a fixed step consumes it', () => {
    const m = new ActionMap(set);
    const latch = new PressLatch(['jump']);
    m.update(raw({ keys: new Set(['Space']) }), 1 / 240);
    latch.capture(m);
    m.update(raw({}), 1 / 240); // released before any fixed step ran
    latch.capture(m);
    expect(latch.consume('jump')).toBe(true);
    expect(latch.consume('jump')).toBe(false);
  });
});

describe('floating origin', () => {
  it('rebases past the threshold and snaps', () => {
    const o = new FloatingOrigin(1024, 256);
    expect(o.update(500, 500)).toBeNull();
    const d = o.update(13500, 11800)!;
    expect(d.dx).toBe(13568);
    expect(o.x % 256).toBe(0);
    // local coordinates stay small near the focus: float32 keeps sub-millimetre precision
    const local = Math.fround(o.toLocalX(13500.1234));
    expect(Math.abs(local - (13500.1234 - o.x))).toBeLessThan(1e-4);
  });
});

describe('events, entities, systems', () => {
  it('event bus delivers and unsubscribes', () => {
    const bus = new EventBus();
    let got = 0;
    const off = bus.on('camera:mode', ({ mode }) => { if (mode === 'fp') got++; });
    bus.emit('camera:mode', { mode: 'fp' });
    off();
    bus.emit('camera:mode', { mode: 'fp' });
    expect(got).toBe(1);
  });
  it('systems run in order; fixedUpdate snapshots prev transforms for interpolation', () => {
    const w = new EntityWorld<{ log: string[] }>();
    const e = w.create('thing', { x: 0, y: 0, z: 0 });
    const ctx = { log: [] as string[] };
    w.addSystem({ name: 'b', fixedUpdate: (c) => { c.log.push('b'); e.transform.pos.x += 1; } });
    w.addSystem({ name: 'a', fixedUpdate: (c) => c.log.push('a') }, 'b');
    w.fixedUpdate(ctx, 1 / 60);
    w.fixedUpdate(ctx, 1 / 60);
    expect(ctx.log).toEqual(['a', 'b', 'a', 'b']);
    expect(e.transform.prevPos.x).toBe(1);
    expect(e.transform.pos.x).toBe(2);
  });
});

describe('day/night', () => {
  it('sun rises in the east, is high in the south at noon, sets in the west', () => {
    const rise = sunDirection(6.5), noon = sunDirection(12), set = sunDirection(17.5);
    expect(rise.x).toBeGreaterThan(0.9);
    expect(noon.y).toBeGreaterThan(0.7);
    expect(noon.z).toBeGreaterThan(0);
    expect(set.x).toBeLessThan(-0.9);
    expect(daylight(0)).toBe(0);
    expect(daylight(12)).toBe(1);
    const c = new DayClock(23, 240);
    c.advance(20); // 2 game hours
    expect(c.hours).toBeCloseTo(1);
  });
});
