import { describe, expect, it } from 'vitest';
import { DEFAULT_MOTOR, emptyMotorInput, motorPostMove, motorStep, newMotorState, targetSpeed } from '../../src/sim/characterMotor';
import { Animator, gaitValue } from '../../src/sim/animation';
import { generateScatterTile, SCATTER_STRIDE, ScatterKind } from '../../src/sim/scatter';
import { makePlaceholderWorld } from '../../src/sim/placeholderWorld';
import { Terrain } from '../../src/sim/terrain';
import { parseWorldDef, validateWorldDef, WorldDefError } from '../../src/sim/worldLoader';

const dt = 1 / 60;
function simulate(steps: number, setup: (i: ReturnType<typeof emptyMotorInput>, k: number) => void) {
  const s = newMotorState();
  s.grounded = true;
  const inp = emptyMotorInput();
  let y = 0;
  for (let k = 0; k < steps; k++) {
    setup(inp, k);
    const d = motorStep(s, inp, dt);
    // flat ground at y = 0
    const ny = Math.max(0, y + d.y);
    const actual = { x: d.x, y: ny - y, z: d.z };
    y = ny;
    motorPostMove(s, y <= 0, d, actual, dt);
  }
  return { s, y };
}

describe('character motor', () => {
  it('reaches walk / run / sprint speeds from the brief', () => {
    const speed = (f: (i: ReturnType<typeof emptyMotorInput>) => void) => {
      const { s } = simulate(60, (i) => { i.moveY = 1; f(i); });
      return Math.hypot(s.vel.x, s.vel.z);
    };
    expect(speed((i) => { i.walk = true; })).toBeCloseTo(1.5, 3);
    expect(speed(() => undefined)).toBeCloseTo(5, 3);
    expect(speed((i) => { i.sprint = true; })).toBeCloseTo(7, 3);
    expect(speed((i) => { i.crouch = true; })).toBeCloseTo(DEFAULT_MOTOR.crouchSpeed, 3);
  });
  it('moves relative to the view yaw (yaw 0 = north = -Z)', () => {
    const { s } = simulate(30, (i) => { i.moveY = 1; i.viewYaw = 0; });
    expect(s.vel.z).toBeLessThan(-4);
    const { s: s2 } = simulate(30, (i) => { i.moveX = 1; i.viewYaw = 0; });
    expect(s2.vel.x).toBeGreaterThan(4); // strafe right = east
  });
  it('jumps (with input buffering) and lands', () => {
    let peak = 0;
    const s = newMotorState(); s.grounded = true;
    const inp = emptyMotorInput();
    let y = 0;
    for (let k = 0; k < 90; k++) {
      inp.jump = k === 0;
      const d = motorStep(s, inp, dt);
      const ny = Math.max(0, y + d.y);
      motorPostMove(s, ny <= 0, d, { x: d.x, y: ny - y, z: d.z }, dt);
      y = ny; peak = Math.max(peak, y);
    }
    const expected = DEFAULT_MOTOR.jumpSpeed ** 2 / (2 * DEFAULT_MOTOR.gravity);
    expect(peak).toBeGreaterThan(expected * 0.9);
    expect(peak).toBeLessThan(expected * 1.1);
    expect(s.grounded).toBe(true);
  });
  it('analog stick: light tilt walks, full tilt runs', () => {
    const i = emptyMotorInput();
    i.moveY = 0.3;
    expect(targetSpeed(i, false)).toBeLessThan(2.2);
    i.moveY = 1;
    expect(targetSpeed(i, false)).toBe(5);
  });
});

describe('procedural animation', () => {
  it('blends gaits by speed and is deterministic', () => {
    expect(gaitValue([0, 1, 2, 3], 3.25)).toBeCloseTo(1.5);
    const a = new Animator(), b = new Animator();
    let maxSwingWalk = 0, maxSwingRun = 0;
    for (let k = 0; k < 120; k++) {
      const pa = a.update({ speed: 1.5, grounded: true, vy: 0, crouching: false, seated: false, lookPitch: 0 }, dt);
      maxSwingWalk = Math.max(maxSwingWalk, Math.abs(pa.legL.swing));
      const pb = b.update({ speed: 7, grounded: true, vy: 0, crouching: false, seated: false, lookPitch: 0 }, dt);
      maxSwingRun = Math.max(maxSwingRun, Math.abs(pb.legL.swing));
    }
    expect(maxSwingRun).toBeGreaterThan(maxSwingWalk * 1.5);
    const c = new Animator();
    for (let k = 0; k < 60; k++) c.update({ speed: 0, grounded: true, vy: 0, crouching: true, seated: false, lookPitch: 0 }, dt);
    expect(c.pose.hipsY).toBeLessThan(-0.25);
    expect(c.pose.legL.bend).toBeGreaterThan(1.4);
    const d = new Animator();
    for (let k = 0; k < 60; k++) d.update({ speed: 0, grounded: true, vy: 0, crouching: false, seated: true, lookPitch: 0 }, dt);
    expect(d.pose.legL.swing).toBeGreaterThan(1.1);
  });
});

describe('scatter', () => {
  const t = new Terrain(makePlaceholderWorld());
  const kinds = [ScatterKind.Conifer, ScatterKind.Broadleaf, ScatterKind.Rock, ScatterKind.Cactus];
  const toSet = (a: Float32Array) => {
    const s = new Set<string>();
    for (let i = 0; i < a.length; i += SCATTER_STRIDE) s.add(`${a[i]}_${a[i + 1].toFixed(2)}_${a[i + 3].toFixed(2)}`);
    return s;
  };
  it('is deterministic and independent of tile size', () => {
    const big = generateScatterTile(t, 1024, 1024, 256, kinds);
    const again = generateScatterTile(t, 1024, 1024, 256, kinds);
    expect(Array.from(big)).toEqual(Array.from(again));
    const quarters = [[1024, 1024], [1152, 1024], [1024, 1152], [1152, 1152]].map(([x, z]) => generateScatterTile(t, x, z, 128, kinds));
    const union = new Set<string>();
    let total = 0;
    for (const q of quarters) { total += q.length / SCATTER_STRIDE; for (const k of toSet(q)) union.add(k); }
    expect(union).toEqual(toSet(big));
    expect(total).toBe(big.length / SCATTER_STRIDE); // no duplicates across tile borders
  });
  it('follows biome tables: forests have trees, deserts have cacti', () => {
    const forest = generateScatterTile(t, 1024, 1024, 256, kinds);
    const desert = generateScatterTile(t, 1536, 10240, 256, kinds);
    const count = (a: Float32Array, k: ScatterKind) => { let n = 0; for (let i = 0; i < a.length; i += SCATTER_STRIDE) if (a[i] === k) n++; return n; };
    expect(count(forest, ScatterKind.Conifer)).toBeGreaterThan(100);
    expect(count(desert, ScatterKind.Cactus)).toBeGreaterThan(5);
    expect(count(desert, ScatterKind.Conifer)).toBe(0);
    // instances sit on the ground
    for (let i = 0; i < forest.length; i += SCATTER_STRIDE * 37) expect(Math.abs(forest[i + 2] - t.height(forest[i + 1], forest[i + 3]))).toBeLessThan(0.01);
  });
});

describe('WorldDef loader', () => {
  it('accepts the placeholder world (round-trip through JSON)', () => {
    const w = makePlaceholderWorld();
    expect(parseWorldDef(JSON.stringify(w)).id).toBe(w.id);
  });
  it('reports every problem with a JSON path', () => {
    const w = JSON.parse(JSON.stringify(makePlaceholderWorld()));
    w.version = 2;
    w.base_elevation.heights_m.pop();
    w.regions[1].palette.ground = 'green';
    w.regions[2].id = w.regions[0].id;
    w.splines[0].kind = 'canal';
    w.default_region_id = 'atlantis';
    try {
      validateWorldDef(w, 'world.json');
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(WorldDefError);
      const msg = (e as Error).message;
      expect(msg).toContain('world.json is invalid');
      expect(msg).toContain('version: expected 1');
      expect(msg).toContain('base_elevation.heights_m: expected cols*rows');
      expect(msg).toContain('regions[1].palette.ground: expected "#rrggbb"');
      expect(msg).toContain('regions[2].id: duplicate id');
      expect(msg).toContain('splines[0].kind');
      expect(msg).toContain('default_region_id: "atlantis"');
    }
  });
  it('rejects non-JSON with a clear message', () => {
    expect(() => parseWorldDef('{ nope', 'world.json')).toThrow(/not valid JSON/);
  });
});
