import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { EventBus, SIM_DT } from '../../src/core';
import { cloneHorse, courseD, makeTerrain, runCourse, stepHorse, stepHorseInPlace, withoutEdges, type HorseInput, type Obstacle } from '../../src/horse';
import { EAST, input, ride, rig } from './helpers';

const script = (t: number): Partial<HorseInput> => ({
  moveHeld: true,
  gait: t < 6 ? 'gallop' : 'canter',
  desiredHeading: EAST + 0.6 * Math.sin(t * 0.7),
  jump: Math.abs(t - 3) < 1e-9,
  push: t > 4 && t < 5,
});

describe('determinism and saves', { timeout: 60_000 }, () => {
  it('same inputs, same outputs, run after run', () => {
    const a = rig();
    const b = rig();
    for (let i = 0; i < 600; i++) {
      ride(a, script(i * SIM_DT), SIM_DT);
      ride(b, script(i * SIM_DT), SIM_DT);
    }
    expect(JSON.stringify(a.h)).toBe(JSON.stringify(b.h));
  });
  it('step batching: one 1/30 s step equals two 1/60 s steps (edges fire once)', () => {
    const a = rig();
    const b = rig();
    for (let i = 0; i < 300; i++) {
      const inp = input(script(i * 2 * SIM_DT));
      stepHorseInPlace(a.h, inp, 2 * SIM_DT, a.ctx);
      stepHorseInPlace(b.h, inp, SIM_DT, b.ctx);
      stepHorseInPlace(b.h, withoutEdges(inp), SIM_DT, b.ctx);
    }
    expect(JSON.stringify(a.h)).toBe(JSON.stringify(b.h));
  });
  it('stepHorse is pure: the input state is not mutated and equals the in-place result', () => {
    const r = rig();
    ride(r, script(0), 2);
    const before = JSON.stringify(r.h);
    const res = stepHorse(r.h, input(script(2)), SIM_DT, r.ctx);
    expect(JSON.stringify(r.h)).toBe(before);
    const copy = cloneHorse(r.h);
    stepHorseInPlace(copy, input(script(2)), SIM_DT, r.ctx);
    expect(JSON.stringify(copy)).toBe(JSON.stringify(res.state));
  });
  it('state survives a JSON round trip mid-gallop', () => {
    const a = rig();
    ride(a, { moveHeld: true, gait: 'gallop', desiredHeading: EAST }, 7.3);
    const b = rig();
    b.h = JSON.parse(JSON.stringify(a.h));
    b.ctx.gameTime = a.ctx.gameTime;
    for (let i = 0; i < 400; i++) {
      ride(a, script(7.3 + i * SIM_DT), SIM_DT);
      ride(b, script(7.3 + i * SIM_DT), SIM_DT);
    }
    expect(JSON.stringify(b.h)).toBe(JSON.stringify(a.h));
  });
  it('no outcome depends on the cosmetic seed: different seeds ride the forest identically', () => {
    const a = runCourse({ ...courseD(), duration: 30, seed: 1 });
    const b = runCourse({ ...courseD(), duration: 30, seed: 999999 });
    expect(a.finalState.pos).toEqual(b.finalState.pos);
    expect(a.collisions).toEqual(b.collisions);
    expect(a.riderFalls).toEqual(b.riderFalls);
  });
  it('no unseeded randomness or wall clock anywhere in the horse area', () => {
    const dir = resolve(__dirname, '../../src/horse');
    for (const f of readdirSync(dir).filter((n) => n.endsWith('.ts'))) {
      const text = readFileSync(join(dir, f), 'utf8');
      expect(/Math\.random|Date\.now|performance\.now|new Date/.test(text), f).toBe(false);
    }
  });
});

describe('events on the core EventBus (docs/INTERFACES.md names)', { timeout: 60_000 }, () => {
  it('horse.tick_state every step, plus gait, jump, landed, skid, spooked, rider thrown, trampled', () => {
    const bus = new EventBus();
    const seen: Record<string, any[]> = {};
    for (const name of ['horse.tick_state', 'horse.gait_changed', 'horse.jump', 'horse.landed', 'horse.skid', 'horse.spooked', 'horse.rider_thrown', 'horse.trampled', 'horse.downed'] as const)
      bus.on(name, (e: any) => (seen[name] = [...(seen[name] ?? []), e]));
    const person: Obstacle = { id: 'npc', kind: 'person', shape: { type: 'circle', x: 120, z: 0, r: 0.3 }, baseY: 0, topY: 1.8 };
    const r = rig({ ctx: { bus }, terrain: makeTerrain({ baseSurface: 'mud', regions: [], obstacles: [person] }) });
    ride(r, { moveHeld: true, gait: 'gallop', desiredHeading: EAST }, 6);
    ride(r, { moveHeld: true, gait: 'gallop', desiredHeading: EAST, jump: true }, 1);
    ride(r, { moveHeld: true, gait: 'gallop', steerMode: 'rein', steer: 1 }, 0.5);
    r.ctx.stimuli = [{ id: 'explosion', pos: { x: r.h.pos.x + 5, z: r.h.pos.z } }];
    ride(r, { moveHeld: true, gait: 'gallop', desiredHeading: EAST }, SIM_DT);
    r.ctx.stimuli = [];
    r.ctx.hits = [{ amount: 1000, kind: 'bullet' }];
    ride(r, {}, SIM_DT);
    expect(seen['horse.tick_state']!.length).toBe(r.outs.length);
    expect(Object.keys(seen['horse.tick_state']![0]).sort()).toEqual(['airborne', 'gait', 'mount_sway', 'stride_hz', 'stride_phase', 'suspension', 'uid', 'yaw_rate_dps']);
    for (const k of ['horse.gait_changed', 'horse.jump', 'horse.landed', 'horse.skid', 'horse.spooked', 'horse.rider_thrown', 'horse.downed']) expect(seen[k]?.length, k).toBeGreaterThan(0);
    const t = rig({ ctx: { bus }, terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [{ ...person, x: 0, shape: { type: 'circle', x: 20, z: 0, r: 0.3 } } as Obstacle] }) });
    t.h.avoidOverrideId = 'npc';
    ride(t, { moveHeld: true, gait: 'canter', steerMode: 'rein' }, 6);
    expect(seen['horse.trampled']![0]).toMatchObject({ uid: 'h1', victim: 'npc' });
    expect(seen['horse.trampled']![0]).toHaveProperty('v_n');
    expect(seen['horse.trampled']![0]).toHaveProperty('damage');
  });
});
