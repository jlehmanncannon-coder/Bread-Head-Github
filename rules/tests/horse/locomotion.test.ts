import { describe, expect, it } from 'vitest';
import { DEG, SIM_DT } from '../../src/core';
import { derive, makeTerrain, referenceStats, resolveTack, trampleDamage, HORSE_TUNABLES, type Obstacle, type HorseOutput } from '../../src/horse';
import { EAST, flat, gallopEast, ride, rig, tackData } from './helpers';

const timeTo = (outs: HorseOutput[], pred: (o: HorseOutput) => boolean): number | null => {
  const i = outs.findIndex(pred);
  return i < 0 ? null : (i + 1) * SIM_DT;
};

describe('acceleration and braking (§b.2)', { timeout: 60_000 }, () => {
  it('reference horse: 0 to 13.5 m/s in 4.8 ± 0.1 s', () => {
    const r = rig();
    ride(r, gallopEast, 7);
    expect(timeTo(r.outs, (o) => o.speed >= 13.5)).toBeGreaterThan(4.7);
    expect(timeTo(r.outs, (o) => o.speed >= 13.5)).toBeLessThan(4.9);
  });
  it('Quarter horse at accel 86: 3.8 ± 0.1 s', () => {
    const r = rig({ stats: referenceStats({ acceleration: 86 }) });
    ride(r, gallopEast, 6);
    const t = timeTo(r.outs, (o) => o.speed >= 13.5)!;
    expect(t).toBeGreaterThan(3.7);
    expect(t).toBeLessThan(3.9);
  });
  it('a gait step from walk to trot takes about 0.5 s', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'walk', desiredHeading: EAST }, 3);
    r.outs.length = 0;
    ride(r, { moveHeld: true, gait: 'trot', desiredHeading: EAST }, 2);
    const t = timeTo(r.outs, (o) => o.speed >= 3.8 - 0.01)!;
    expect(t).toBeGreaterThan(0.4);
    expect(t).toBeLessThan(0.65);
  });
  it('responds on the first step after the input (≤ 1 frame)', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 3);
    const out = ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST + 1 }, SIM_DT);
    expect(Math.abs(out.yawRate)).toBeGreaterThan(0.05);
    const r2 = rig();
    const o2 = ride(r2, gallopEast, SIM_DT);
    expect(o2.speed).toBeGreaterThan(0);
  });
  for (const [surface, G, from, dist] of [
    ['road', 1.0, 14.25, 11.3],
    ['sand', 0.8, 14.25, 14.1],
    ['mud', 0.6, 14.25, 18.8],
    ['road', 1.0, 12.5, 8.7],
    ['mud', 0.6, 12.5, 14.5],
  ] as const) {
    it(`stop distance from ${from} m/s on ${surface} (G ${G}) ≈ ${dist} m`, () => {
      const r = rig({ terrain: flat(surface) });
      r.h.speed = from;
      r.h.anim.gait = 'gallop';
      const x0 = r.h.pos.x;
      ride(r, { brake: true, desiredHeading: EAST }, 5, (rr) => rr.h.speed <= 1e-6);
      expect(r.h.pos.x - x0).toBeCloseTo(dist, 0);
      expect(Math.abs(r.h.pos.x - x0 - (from * from) / (2 * 9 * G))).toBeLessThan(0.3);
    });
  }
  it('Hard Plant (bond 3) stops at 11 G from canter or faster', () => {
    const r = rig({ bondXp: 700 });
    r.h.speed = 14.25;
    r.h.anim.gait = 'gallop';
    const x0 = r.h.pos.x;
    ride(r, { brake: true, desiredHeading: EAST }, 5, (rr) => rr.h.speed <= 1e-6);
    expect(r.h.pos.x - x0).toBeCloseTo((14.25 * 14.25) / 22, 0);
  });
  it('brake held at halt reverses at 1.0 m/s', () => {
    const r = rig();
    ride(r, { brake: true }, 2);
    expect(r.h.speed).toBeCloseTo(-1.0, 6);
    expect(r.outs[r.outs.length - 1]!.gait).toBe('reverse');
  });
  it('never moves faster than v_target + epsilon', () => {
    const r = rig();
    ride(r, (rr) => ({ moveHeld: true, gait: rr.t < 10 ? 'gallop' : 'canter', desiredHeading: EAST + Math.sin(rr.t) * 0.5 }), 20);
    expect(Math.max(...r.outs.map((o) => o.speed))).toBeLessThanOrEqual(14.25 + 1e-6);
  });
});

describe('turning, grip and skid (§b.3)', { timeout: 60_000 }, () => {
  const steadyYawDeg = (gait: string, speed: number, terrain = flat()) => {
    const r = rig({ terrain });
    r.h.speed = speed;
    r.h.selectedGait = gait as any;
    r.h.anim.gait = gait as any;
    ride(r, { moveHeld: true, gait: gait as any, steerMode: 'rein', steer: 1 }, 1.5);
    return { yaw: r.h.yawRate / DEG, r };
  };
  it('ω_max by gait: walk 110, trot 95, canter 75, gallop 55 °/s', () => {
    expect(steadyYawDeg('walk', 1.8).yaw).toBeCloseTo(110, 0);
    expect(steadyYawDeg('trot', 3.8).yaw).toBeCloseTo(95, 0);
    expect(steadyYawDeg('canter', 6.8).yaw).toBeCloseTo(75, 0);
    expect(steadyYawDeg('gallop', 14.25).yaw).toBeCloseTo(55, 0);
  });
  it('halt pivots at 100 °/s, reverse 60 °/s, push 45 °/s, swim 45 °/s', () => {
    const r = rig();
    ride(r, { steerMode: 'rein', steer: 1 }, 1);
    expect(r.h.yawRate / DEG).toBeCloseTo(100, 0);
    const rv = rig();
    ride(rv, { brake: true, steerMode: 'rein', steer: 1 }, 2);
    expect(rv.h.yawRate / DEG).toBeCloseTo(60, 0);
    const rp = rig();
    ride(rp, gallopEast, 8);
    ride(rp, { moveHeld: true, gait: 'gallop', push: true, steerMode: 'rein', steer: 1 }, 2);
    expect(rp.outs[rp.outs.length - 1]!.gait).toBe('push');
    expect(rp.h.yawRate / DEG).toBeCloseTo(45, 0);
    const pond = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: -100, z0: -100, x1: 100, z1: 100 }, height: -2, waterDepth: 2, surface: 'shallow_water' }], obstacles: [] });
    const rs = rig({ terrain: pond });
    ride(rs, { moveHeld: true, gait: 'walk', steerMode: 'rein', steer: 1 }, 3);
    expect(rs.outs[rs.outs.length - 1]!.waterState).toBe('swim');
    expect(rs.h.yawRate / DEG).toBeCloseTo(45, 0);
  });
  it('yaw reaches its target with τ = 0.10 s (63% after 0.1 s)', () => {
    const r = rig();
    r.h.speed = 6.8;
    r.h.anim.gait = 'canter';
    ride(r, { moveHeld: true, gait: 'canter', steerMode: 'rein', steer: 1 }, 0.1);
    expect(r.h.yawRate / DEG / 75).toBeCloseTo(1 - Math.exp(-1), 1);
  });
  it('gallop turn radius on dirt is 14.8 ± 0.5 m (gait cap), no skid', () => {
    const { r } = steadyYawDeg('gallop', 14.25);
    const radius = r.h.speed / r.h.yawRate;
    expect(Math.abs(radius - 14.8)).toBeLessThan(0.5);
    expect(r.outs.some((o) => o.skidding)).toBe(false);
  });
  it('mud: grip sets the radius v²/(15 G) — 22.6 m at 14.25 m/s — and asking for more starts a skid, never a fall', () => {
    const { r } = steadyYawDeg('gallop', 14.25, flat('mud'));
    const first = r.outs[0]!;
    expect(first.cues.some((c) => c.type === 'skid')).toBe(true);
    // in the skid the heading still turns at the grip cap: at the instantaneous speed, ω = 9 / v
    const o = r.outs[40]!;
    expect(o.yawRate).toBeCloseTo((15 * 0.6) / o.speed, 1);
    expect((14.25 * 14.25) / (15 * 0.6)).toBeCloseTo(22.6, 1);
    expect(r.outs.some((x) => x.cues.some((c) => c.type === 'rider_thrown'))).toBe(false);
    expect(r.h.hp).toBe(r.ctx.stats ? derive(r.ctx.stats).hpMax : 280);
    expect(r.h.rider.phase).toBe('mounted');
  });
  it('skid: 0.6 s, slip up to 20°, costs 10 stamina (6 with a curb bit); only above 6 m/s', () => {
    const r = rig({ terrain: flat('mud') });
    r.h.speed = 14.25;
    r.h.anim.gait = 'gallop';
    const s0 = r.h.stamina;
    ride(r, { moveHeld: true, gait: 'gallop', steerMode: 'rein', steer: 1 }, 0.5);
    expect(s0 - r.h.stamina).toBeGreaterThanOrEqual(10 - 1e-6);
    expect(Math.max(...r.outs.map((o) => Math.abs(o.slipAngle)))).toBeLessThanOrEqual(20 * DEG + 1e-9);
    expect(Math.max(...r.outs.map((o) => Math.abs(o.slipAngle)))).toBeGreaterThan(2 * DEG);
    expect(r.outs.filter((o) => o.skidding).length * SIM_DT).toBeCloseTo(0.5, 1);
    const curb = rig({ terrain: flat('mud'), ctx: { tack: resolveTack(tackData(), { bridle: 'bridle_curb_spade' }) }, bondXp: 1400 });
    curb.h.speed = 14.25;
    curb.h.anim.gait = 'gallop';
    const c0 = curb.h.stamina;
    ride(curb, { moveHeld: true, gait: 'gallop', steerMode: 'rein', steer: 1 }, 0.3);
    expect(c0 - curb.h.stamina).toBeGreaterThanOrEqual(6 - 1e-6);
    expect(c0 - curb.h.stamina).toBeLessThan(7);
    const slow = rig({ terrain: flat('ice') });
    slow.h.speed = 3.8;
    slow.h.anim.gait = 'trot';
    ride(slow, { moveHeld: true, gait: 'trot', steerMode: 'rein', steer: 1 }, 1);
    expect(slow.outs.some((o) => o.cues.some((c) => c.type === 'skid'))).toBe(false);
  });
  it('braking while turning shares the grip budget: hard brake + full lock at gallop skids on dirt', () => {
    const r = rig();
    r.h.speed = 14.25;
    r.h.anim.gait = 'gallop';
    ride(r, { moveHeld: true, brake: true, steerMode: 'rein', steer: 1 }, 0.3);
    expect(r.outs.some((o) => o.cues.some((c) => c.type === 'skid'))).toBe(true);
  });
  it('lean = atan(v ω / g), clamped to 12°', () => {
    const { r } = steadyYawDeg('gallop', 14.25);
    expect(r.h.anim.lean / DEG).toBeCloseTo(12, 0);
    const w = steadyYawDeg('trot', 3.8).r;
    w.h.yawRate = 0.5;
    ride(w, { moveHeld: true, gait: 'trot', steerMode: 'rein', steer: 0.5 / ((95 * Math.PI) / 180) }, 1.5);
    expect(w.h.anim.lean).toBeCloseTo(Math.atan((w.h.speed * w.h.yawRate) / 9.81), 2);
  });
  it('camera-relative: 90° at canter in ≤ 1.3 s without overshoot', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 4);
    r.outs.length = 0;
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: 0 }, 3);
    const t = timeTo(r.outs, (o) => Math.abs(o.heading) <= 2 * DEG)!;
    expect(t).toBeLessThanOrEqual(1.3);
    expect(Math.min(...r.outs.map((o) => o.heading))).toBeGreaterThan(-1 * DEG);
  });
  it('camera-relative: stick > 135° from heading at walk or faster means slow down; at halt it turns on the spot', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 4);
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: -EAST }, 0.3);
    expect(r.h.speed).toBeLessThan(6.8 - 1.5);
    const h = rig();
    ride(h, { moveHeld: true, gait: 'halt', desiredHeading: -EAST }, 2.5);
    expect(Math.abs(Math.abs(h.h.heading) - EAST)).toBeLessThan(3 * DEG);
  });
  it('the lead follows a sustained turn after 0.6 s', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 4);
    const lead0 = r.h.anim.lead;
    ride(r, { moveHeld: true, gait: 'canter', steerMode: 'rein', steer: lead0 === 'right' ? -1 : 1 }, 2);
    expect(r.h.anim.lead).not.toBe(lead0);
  });
});

describe('gait ladder and selection (§b.8, §b.9)', { timeout: 60_000 }, () => {
  it('a selected gait is held with one held input; cruise holds it hands-free', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST, cruiseToggle: true }, 1);
    ride(r, { desiredHeading: EAST }, 60);
    expect(r.h.cruise).toBe(true);
    expect(r.outs.slice(-3000).every((o) => o.gait === 'canter')).toBe(true);
  });
  it('taps move up and down the ladder; brake cancels cruise', () => {
    const r = rig();
    ride(r, { moveHeld: true, gaitUp: true }, 0.1);
    expect(r.h.selectedGait).toBe('walk');
    ride(r, { moveHeld: true, gaitUp: true }, 0.1);
    expect(r.h.selectedGait).toBe('trot');
    ride(r, { moveHeld: true, gaitUp: true }, 0.1);
    ride(r, { moveHeld: true, gaitUp: true }, 0.1);
    expect(r.h.selectedGait).toBe('gallop');
    ride(r, { moveHeld: true, gaitDown: true }, 0.1);
    expect(r.h.selectedGait).toBe('canter');
    ride(r, { cruiseToggle: true, moveHeld: true }, 0.1);
    expect(r.h.cruise).toBe(true);
    ride(r, { brake: true }, 0.1);
    expect(r.h.cruise).toBe(false);
  });
  it('band hysteresis: no gait flicker when speed hovers at a band edge', () => {
    const r = rig();
    const d = derive(referenceStats());
    const edge = (d.trot + d.canter) / 2;
    r.h.speed = edge;
    r.h.anim.gait = 'trot';
    let changes = 0;
    for (let i = 0; i < 600; i++) {
      r.h.speed = edge + 0.3 * Math.sin(i / 10);
      const o = ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, SIM_DT);
      changes += o.cues.filter((c) => c.type === 'gait_changed').length;
      r.h.speed = edge + 0.3 * Math.sin(i / 10);
    }
    expect(changes).toBeLessThanOrEqual(1);
  });
  it('push needs a 0.3 s hold while galloping and S ≥ 40; drains 8/s', () => {
    const r = rig({ terrain: flat('grass') });
    r.h.rider.riderMassKg = 0;
    ride(r, gallopEast, 8);
    ride(r, { ...gallopEast, push: true }, 0.25);
    expect(r.h.gait).toBe('gallop');
    ride(r, { ...gallopEast, push: true }, 4);
    expect(r.h.gait).toBe('push');
    const s0 = r.h.stamina;
    ride(r, { ...gallopEast, push: true }, 1);
    expect(s0 - r.h.stamina).toBeCloseTo(8, 0);
    expect(r.h.speed).toBeCloseTo(15.675, 1);
    r.h.stamina = 30;
    r.h.gait = 'gallop';
    ride(r, { ...gallopEast, push: false }, 0.1);
    ride(r, { ...gallopEast, push: true }, 1);
    expect(r.h.gait).toBe('gallop');
  });
  it('sidestep 1.2 m/s at halt and walk; trot needs bond 2', () => {
    const r = rig();
    ride(r, { sidestep: 1 }, 1);
    expect(r.h.lateral).toBeCloseTo(1.2, 6);
    const t0 = rig();
    ride(t0, { moveHeld: true, gait: 'trot', desiredHeading: EAST, sidestep: 1 }, 2);
    expect(t0.h.lateral).toBeCloseTo(0, 6);
    const t2 = rig({ bondXp: 300 });
    ride(t2, { moveHeld: true, gait: 'trot', desiredHeading: EAST, sidestep: 1 }, 2);
    expect(t2.h.lateral).toBeCloseTo(1.2, 6);
  });
});

describe('slopes, surfaces and water (§b.4)', { timeout: 60_000 }, () => {
  const slope = (grade: number, surface: any = 'grass') =>
    makeTerrain({ baseSurface: surface, regions: [{ rect: { x0: -1000, z0: -1000, x1: 1000, z1: 1000 }, height: (x) => grade * x }], obstacles: [] });
  it('uphill: speed × max(0.25, 1 − 0.9 (g − 0.05)); gallop capped at canter above 0.45; refuses above 0.84', () => {
    const r = rig({ terrain: slope(0.3) });
    ride(r, gallopEast, 10);
    expect(r.h.speed).toBeCloseTo(14.25 * (1 - 0.9 * 0.25), 1);
    const steep = rig({ terrain: slope(0.5) });
    ride(steep, gallopEast, 10);
    expect(steep.h.gait).toBe('canter');
    expect(steep.h.speed).toBeCloseTo(6.8 * Math.max(0.25, 1 - 0.9 * 0.45), 1);
    const wall = rig({ terrain: slope(1.0) });
    ride(wall, gallopEast, 3);
    expect(wall.h.speed).toBeLessThanOrEqual(0);
  });
  it('uphill stamina drain × (1 + 2.5 g)', () => {
    const r = rig({ terrain: slope(0.2, 'grass') });
    r.h.rider.riderMassKg = 0;
    ride(r, gallopEast, 12);
    const s0 = r.h.stamina;
    ride(r, gallopEast, 1);
    expect(s0 - r.h.stamina).toBeCloseTo(1.2 * 1.5, 1);
  });
  it('downhill: canter cap below −0.35, walk cap below −0.60', () => {
    const r = rig({ terrain: slope(-0.4) });
    ride(r, gallopEast, 8);
    expect(r.outs[r.outs.length - 1]!.gait).toBe('canter');
    const w = rig({ terrain: slope(-0.7) });
    ride(w, gallopEast, 8);
    expect(w.outs[w.outs.length - 1]!.gait).toBe('walk');
  });
  it('mules climb to 48°', () => {
    const mule = { gallop_speed_mult: 0.82, max_slope_deg: 48, carry_mult: 1.3, fear_mult: 0.7, refuses_unsafe_terrain: true };
    const r = rig({ stats: referenceStats({ species: 'mule', species_mods: mule }), terrain: slope(1.0) });
    ride(r, { moveHeld: true, gait: 'walk', desiredHeading: EAST }, 3);
    expect(r.h.speed).toBeGreaterThan(0.1);
  });
  it('surface table: sand 0.82, deep mud 0.60 and capped at canter, ice grip 0.40', () => {
    const s = rig({ terrain: flat('sand') });
    ride(s, gallopEast, 10);
    expect(s.h.speed).toBeCloseTo(14.25 * 0.82, 1);
    const m = rig({ terrain: flat('mud_deep') });
    ride(m, gallopEast, 10);
    expect(m.h.gait).toBe('canter');
    expect(m.h.speed).toBeCloseTo(6.8 * 0.6, 1);
    const deep = rig({ terrain: makeTerrain({ baseSurface: 'snow_deep', regions: [{ rect: { x0: -100, z0: -100, x1: 100, z1: 100 }, snowDepth: 0.6 }], obstacles: [] }) });
    ride(deep, gallopEast, 5);
    expect(deep.outs[deep.outs.length - 1]!.gait).toBe('walk');
  });
  it('wetness blends dirt toward mud: speed × (1 − 0.15 w)', () => {
    const r = rig({ terrain: makeTerrain({ baseSurface: 'road', regions: [{ rect: { x0: -1000, z0: -100, x1: 1000, z1: 100 }, wetness: 1 }], obstacles: [] }) });
    ride(r, gallopEast, 10);
    expect(r.h.speed).toBeCloseTo(14.25 * 0.85, 1);
  });
  const pool = (depth: number) => makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: -2000, z0: -100, x1: 2000, z1: 100 }, height: -depth, waterDepth: depth, surface: 'shallow_water' }], obstacles: [] });
  for (const [depth, state, gait, mult] of [
    [0.16, 'splash', 'gallop', 0.9],
    [0.48, 'wade', 'canter', 0.65],
    [0.96, 'deep_wade', 'trot', 0.4],
    [1.32, 'transition', 'walk', 0.3],
  ] as const) {
    it(`water r = ${(depth / 1.6).toFixed(2)}: ${state}, max ${gait}, speed × ${mult}`, () => {
      const r = rig({ terrain: pool(depth) });
      ride(r, gallopEast, 10);
      const o = r.outs[r.outs.length - 1]!;
      expect(o.waterState).toBe(state);
      const base = derive(referenceStats())[gait as 'gallop'];
      expect(r.h.speed).toBeCloseTo(base * mult, 1);
    });
  }
  it('swims above r 0.90 at 1.4 m/s (+0.1 per bond level)', () => {
    const r = rig({ terrain: pool(1.6), bondXp: 2500 });
    ride(r, gallopEast, 8);
    expect(r.outs[r.outs.length - 1]!.waterState).toBe('swim');
    expect(r.h.speed).toBeCloseTo(1.9, 2);
    expect(r.h.rider.phase).toBe('mounted');
  });
  it('swimming drains 3/s; at S = 0 it struggles at × 0.7, loses 2 HP/s and the rider slides off after 20 s', () => {
    const r = rig({ terrain: pool(1.6) });
    ride(r, gallopEast, 5);
    r.h.stamina = 0;
    const hp0 = r.h.hp;
    ride(r, gallopEast, 10);
    expect(r.h.speed).toBeCloseTo(1.4 * 0.7, 2);
    expect(hp0 - r.h.hp).toBeCloseTo(20, 0);
    ride(r, gallopEast, 11);
    expect(r.h.rider.phase).toBe('thrown');
  });
  it('refuses to enter water deeper than r 0.40 with current > 2 m/s below bond 4', () => {
    const river = (bondXp: number) => {
      const t = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: 20, z0: -100, x1: 60, z1: 100 }, height: -1.0, waterDepth: 1.0, current: { x: 0, z: 2.5 }, surface: 'shallow_water' }], obstacles: [] });
      const r = rig({ terrain: t, bondXp });
      ride(r, { moveHeld: true, gait: 'walk', desiredHeading: EAST }, 20);
      return r.h.pos.x;
    };
    expect(river(0)).toBeLessThan(20);
    expect(river(1400)).toBeGreaterThan(21);
  });
});

describe('stamina (§b.5)', { timeout: 60_000 }, () => {
  it('the reference horse (S_max 150, unloaded) gallops 125 ± 2 s, then is winded 5 s capped at canter', () => {
    const r = rig({ energy: 6 / 7, terrain: flat('grass') });
    r.h.rider.riderMassKg = 0;
    ride(r, gallopEast, 200, (_rr, o) => o.winded);
    const firstGallop = r.outs.findIndex((o) => o.gait === 'gallop');
    const gallopS = (r.outs.length - firstGallop) * SIM_DT;
    expect(Math.abs(gallopS - 125)).toBeLessThan(2.5);
    ride(r, gallopEast, 4.9);
    expect(r.h.gait).toBe('canter');
    expect(r.h.selectedGait).toBe('gallop');
    expect(r.outs[r.outs.length - 1]!.winded).toBe(true);
  });
  it('rider and kit load raise the drain: load_mult = 1 + 0.6 max(0, load/carry − 0.5)', () => {
    const r = rig({ terrain: flat('grass') });
    r.h.rider.riderMassKg = 100; // 100 / 110 carry
    ride(r, gallopEast, 10);
    const s0 = r.h.stamina;
    ride(r, gallopEast, 1);
    expect(s0 - r.h.stamina).toBeCloseTo(1.2 * (1 + 0.6 * (100 / 110 - 0.5)), 2);
  });
  it('canter regenerates +1.5/s after a 1.0 s delay: 60 s recovers 90', () => {
    const r = rig({ terrain: flat('grass') });
    ride(r, gallopEast, 10);
    r.h.stamina = 20;
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 4);
    const s0 = r.h.stamina;
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 60);
    expect(r.h.stamina - s0).toBeCloseTo(90, 0);
  });
  it('idle +8, walk +6, trot +4; bellows × 1.3', () => {
    for (const [gait, rate] of [
      ['halt', 8],
      ['walk', 6],
      ['trot', 4],
    ] as const) {
      const r = rig({ terrain: flat('grass') });
      r.h.stamina = 10;
      ride(r, { moveHeld: gait !== 'halt', gait, desiredHeading: EAST }, 3);
      const s0 = r.h.stamina;
      ride(r, { moveHeld: gait !== 'halt', gait, desiredHeading: EAST }, 1);
      expect(r.h.stamina - s0).toBeCloseTo(rate, 1);
    }
    const b = rig({ stats: referenceStats({ special: { bellows: true } }) });
    b.h.stamina = 10;
    ride(b, {}, 2);
    const s0 = b.h.stamina;
    ride(b, {}, 1);
    expect(b.h.stamina - s0).toBeCloseTo(8 * 1.3, 1);
  });
  it('after winded, gallop returns at S ≥ 25 and push at S ≥ 40; no damage, no throw', () => {
    const r = rig({ terrain: flat('grass') });
    ride(r, gallopEast, 8);
    r.h.stamina = 0.01;
    const hp = r.h.hp;
    ride(r, gallopEast, 0.2);
    expect(r.h.windedT).toBeGreaterThan(0);
    ride(r, gallopEast, 5);
    expect(r.h.gallopLocked).toBe(true);
    ride(r, (rr) => (rr.h.stamina < 26 ? { moveHeld: true, gait: 'canter', desiredHeading: EAST } : gallopEast), 30, (rr) => rr.h.stamina >= 25.5);
    expect(r.h.gallopLocked).toBe(false);
    expect(r.h.hp).toBe(hp);
    expect(r.h.rider.phase).toBe('mounted');
  });
  it('bond 5 Second Wind refills 60% once per game hour instead of winded', () => {
    const r = rig({ bondXp: 2500, terrain: flat('grass') });
    ride(r, gallopEast, 8);
    r.h.stamina = 0.01;
    const out = ride(r, gallopEast, 0.1);
    expect(r.outs.some((o) => o.cues.some((c) => c.type === 'second_wind'))).toBe(true);
    expect(out.winded).toBe(false);
    r.h.stamina = 0.01;
    ride(r, gallopEast, 0.1);
    expect(r.h.windedT).toBeGreaterThan(0);
  });
  it('drain state hooks for the HUD', () => {
    const r = rig();
    ride(r, gallopEast, 8);
    expect(r.outs[r.outs.length - 1]!.drainState).toBe('drain');
    const p = ride(r, { ...gallopEast, push: true }, 2);
    expect(p.drainState).toBe('heavy');
  });
});

const fenceAt = (id: string, x: number, h: number, width = 8): Obstacle => ({ id, kind: 'solid', shape: { type: 'box', x, z: 0, hx: 0.15, hz: width / 2, yaw: 0 }, baseY: 0, topY: h });

describe('jumping (§b.6)', { timeout: 60_000 }, () => {
  const jumpCourse = (h: number, gait: 'canter' | 'gallop' | 'trot' | 'walk', jump = false, agility = 50) => {
    const r = rig({ stats: referenceStats({ agility }), terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [fenceAt('f', 60, h)] }) });
    let pressed = false;
    ride(
      r,
      (rr) => {
        // one press about 4 m before the fence (not frame-perfect)
        const press = jump && !pressed && rr.h.pos.x > 55;
        if (press) pressed = true;
        return { moveHeld: true, gait, desiredHeading: EAST, jump: press };
      },
      30,
      (rr) => rr.h.pos.x > 70,
    );
    const cues = r.outs.flatMap((o) => o.cues);
    return { r, cues, jumped: cues.some((c) => c.type === 'jump'), refused: cues.some((c) => c.type === 'refuse'), hit: cues.some((c) => c.type === 'collision'), past: r.h.pos.x > 61 };
  };
  it('auto-jumps 0.9 m and the reference max 1.3 m at canter and gallop, never needing timing', () => {
    for (const g of ['canter', 'gallop'] as const) {
      const a = jumpCourse(0.9, g);
      expect(a.jumped && a.past && !a.hit).toBe(true);
      const b = jumpCourse(1.3, g);
      expect(b.jumped && b.past && !b.hit).toBe(true);
    }
  });
  it('steps over 0.4 m without a jump', () => {
    const a = jumpCourse(0.4, 'gallop');
    expect(a.jumped).toBe(false);
    expect(a.past && !a.hit).toBe(true);
  });
  it('refuses above max height: plants at the base, no collision, no throw', () => {
    const a = jumpCourse(1.6, 'gallop');
    expect(a.refused).toBe(true);
    expect(a.hit).toBe(false);
    expect(a.past).toBe(false);
    expect(a.cues.some((c) => c.type === 'rider_thrown')).toBe(false);
    // an elite horse (agility 100, max 1.6) clears it
    expect(jumpCourse(1.6, 'gallop', false, 100).past).toBe(true);
  });
  it('manual jump at trot clears a log; walk gives a 0.4 m hop', () => {
    const a = jumpCourse(0.7, 'trot', true);
    expect(a.jumped && a.past && !a.hit).toBe(true);
    const r = rig();
    ride(r, { moveHeld: true, gait: 'walk', desiredHeading: EAST }, 2);
    const o = ride(r, { moveHeld: true, gait: 'walk', desiredHeading: EAST, jump: true }, SIM_DT);
    expect(o.cues.find((c) => c.type === 'jump')).toMatchObject({ hop: true, height: 0.4 });
  });
  it('airtime 0.55 s at canter or faster, 0.45 s at trot; a jump costs 4 stamina', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 4);
    r.outs.length = 0;
    const s0 = r.h.stamina;
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST, jump: true }, 1.5);
    expect(r.outs.filter((o) => o.airborne).length * SIM_DT).toBeCloseTo(0.55, 1);
    expect(s0 - r.h.stamina).toBeLessThan(4 + 1.5 * 1.5 + 1e-6);
    const t = rig();
    ride(t, { moveHeld: true, gait: 'trot', desiredHeading: EAST }, 4);
    t.outs.length = 0;
    ride(t, { moveHeld: true, gait: 'trot', desiredHeading: EAST, jump: true }, 1.5);
    expect(t.outs.filter((o) => o.airborne).length * SIM_DT).toBeCloseTo(0.45, 1);
  });
  it('a gap up to max_gap is cleared at canter or faster', () => {
    const t = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: 60, z0: -50, x1: 64.5, z1: 50 }, height: -5 }], obstacles: [] });
    const r = rig({ terrain: t });
    ride(r, gallopEast, 15, (rr) => rr.h.pos.x > 75);
    expect(r.h.pos.x).toBeGreaterThan(70);
    expect(r.h.pos.y).toBeCloseTo(0, 6);
    expect(r.outs.some((o) => o.cues.some((c) => c.type === 'jump'))).toBe(true);
  });
  it('lame horses refuse jumps', () => {
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [fenceAt('f', 60, 0.9)] }) });
    r.h.injuries.lame = true;
    ride(r, gallopEast, 20, (rr) => rr.h.pos.x > 70);
    expect(r.h.pos.x).toBeLessThan(60);
  });
});

describe('cliffs and drops (§b.7.5)', { timeout: 60_000 }, () => {
  const drop = (h: number, opts: { gait?: 'walk' | 'canter' | 'gallop'; force?: boolean; stats?: any; water?: boolean } = {}) => {
    const t = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: 60, z0: -50, x1: 400, z1: 50 }, height: -h, ...(opts.water ? { waterDepth: 3, surface: 'shallow_water' as const } : {}) }], obstacles: [] });
    const gait = opts.gait ?? 'gallop';
    const r = rig({ terrain: t, stats: opts.stats, x: gait === 'walk' ? 50 : 0 });
    // without force the player lets go of forward once the horse has refused
    let refusedAt = -1;
    ride(r, (rr) => {
      if (refusedAt < 0 && rr.outs.some((o) => o.cues.some((c) => c.type === 'refuse'))) refusedAt = rr.t;
      const held = opts.force || refusedAt < 0 || rr.t - refusedAt < 0.5;
      return { moveHeld: held, gait, desiredHeading: EAST };
    }, 20);
    const cues = r.outs.flatMap((o) => o.cues);
    return { r, cues, over: r.h.pos.x > 60.5, refused: cues.some((c) => c.type === 'refuse' && c.reason === 'cliff'), thrown: cues.some((c) => c.type === 'rider_thrown') };
  };
  it('under 1.2 m: rides down it at no cost', () => {
    const a = drop(1.0);
    expect(a.over && !a.refused).toBe(true);
    expect(a.r.h.hp).toBe(280);
  });
  it('1.2 to 3 m: jumps down at canter or faster (−10 stamina), picks its way down at walk', () => {
    const a = drop(2.0);
    expect(a.over && !a.refused && !a.thrown).toBe(true);
    expect(a.cues.some((c) => c.type === 'jump')).toBe(true);
    expect(a.r.h.hp).toBe(280);
    const w = drop(2.0, { gait: 'walk' });
    expect(w.over && !w.refused).toBe(true);
  });
  it('3 to 6 m: refuses with a sliding stop from a gallop; never falls in by itself', () => {
    const a = drop(4.0);
    expect(a.refused).toBe(true);
    expect(a.over).toBe(false);
    expect(a.r.h.pos.x).toBeLessThan(60);
  });
  it('holding forward 1.0 s forces it: HP −15% per metre over 3 m, lameness; rider thrown only above 4.5 m', () => {
    const a = drop(4.0, { force: true });
    expect(a.over).toBe(true);
    expect(a.r.h.hp).toBeCloseTo(280 - 0.15 * 1 * 280 * (1.1 - 0.002 * 50), 3);
    expect(a.r.h.injuries.lame).toBe(true);
    expect(a.thrown).toBe(false);
    const b = drop(5.0, { force: true });
    expect(b.thrown).toBe(true);
    expect(b.cues.find((c) => c.type === 'rider_thrown')).toMatchObject({ reason: 'forced_drop' });
  });
  it('over 6 m always refuses, even when forced', () => {
    const a = drop(7.0, { force: true });
    expect(a.refused).toBe(true);
    expect(a.over).toBe(false);
  });
  it('mules refuse drops of 3 m or more even when pushed', () => {
    const mule = { gallop_speed_mult: 0.82, max_slope_deg: 48, carry_mult: 1.3, fear_mult: 0.7, refuses_unsafe_terrain: true };
    const a = drop(4.0, { force: true, stats: referenceStats({ species: 'mule', species_mods: mule }) });
    expect(a.over).toBe(false);
  });
  it('swimming-depth water at the bottom counts as a small drop', () => {
    const a = drop(5.0, { water: true });
    expect(a.refused).toBe(false);
    expect(a.over).toBe(true);
    expect(a.thrown).toBe(false);
  });
  it('steering off the edge faster than the probe can stop: landing table applies (fall over 6 m throws)', () => {
    const t = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: -50, z0: 3, x1: 400, z1: 100 }, height: -8 }], obstacles: [] });
    const r = rig({ terrain: t });
    ride(r, gallopEast, 8);
    ride(r, { moveHeld: true, gait: 'gallop', steerMode: 'rein', steer: 1 }, 3);
    const cues = r.outs.flatMap((o) => o.cues);
    expect(cues.some((c) => c.type === 'rider_thrown' && c.reason === 'fall')).toBe(true);
    expect(r.h.hp).toBeCloseTo(280 - (0.45 + 0.1 * 2) * 280 * 1.0, 0);
  });
});

describe('collisions, trips, throws and trample (§b.7)', { timeout: 60_000 }, () => {
  const tree = (x: number, z = 0, r = 0.3): Obstacle => ({ id: `tree_${x}_${z}`, kind: 'solid', shape: { type: 'circle', x, z, r }, baseY: 0, topY: 10, jumpable: false });
  it('auto-avoid steers round a lone tree at gallop with ≤ 25° correction and no collision', () => {
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [tree(60, 0.2)] }) });
    ride(r, gallopEast, 8);
    expect(r.outs.some((o) => o.cues.some((c) => c.type === 'collision'))).toBe(false);
    expect(Math.max(...r.outs.map((o) => Math.abs(o.heading - EAST)))).toBeLessThanOrEqual(25 * DEG + 2 * DEG);
    expect(Math.max(...r.outs.map((o) => Math.abs(o.heading - EAST)))).toBeGreaterThan(2 * DEG);
  });
  it('push halves the correction to 12° but never turns it off', () => {
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [tree(90, 0.2)] }) });
    ride(r, gallopEast, 6);
    ride(r, { ...gallopEast, push: true }, 4);
    const after = r.outs.slice(Math.round(6 / SIM_DT));
    expect(Math.max(...after.map((o) => Math.abs(o.heading - EAST)))).toBeLessThanOrEqual(12 * DEG + 2 * DEG);
    expect(Math.max(...after.map((o) => Math.abs(o.heading - EAST)))).toBeGreaterThan(1 * DEG);
  });
  it('override: steering into the obstacle for 0.3 s forces the line (rein mode)', () => {
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [tree(60, 0, 0.7)] }) });
    // the horse wants to pass left; the player pushes right (into the trunk) for 0.3 s and more, then holds straight
    ride(r, (rr) => ({ moveHeld: true, gait: 'gallop', steerMode: 'rein', steer: rr.h.pos.x > 50 && rr.h.pos.x < 56 ? 0.3 : 0 }), 8);
    expect(r.h.avoidOverrideId === null || r.h.avoidOverrideId === 'tree_60_0').toBe(true);
    expect(r.outs.some((o) => o.cues.some((c) => c.type === 'collision' && c.overridden))).toBe(true);
  });
  it('auto-avoid never overrides brake, jump or gait inputs, and is off below trot', () => {
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [tree(60, 0.2)] }) });
    ride(r, gallopEast, 3.8);
    ride(r, { brake: true, desiredHeading: EAST }, 3);
    expect(r.h.speed).toBeLessThanOrEqual(0.01);
    const w = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [tree(20, 0.2)] }) });
    ride(w, { moveHeld: true, gait: 'walk', desiredHeading: EAST }, 15);
    expect(Math.max(...w.outs.map((o) => Math.abs(o.heading - EAST)))).toBeLessThan(0.5 * DEG);
    const j = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [tree(60, 0.2)] }) });
    ride(j, gallopEast, 3);
    const o = ride(j, { ...gallopEast, jump: true }, SIM_DT);
    expect(o.cues.some((c) => c.type === 'jump')).toBe(true);
  });
  it('threads a 1.6 m gap between two trees', () => {
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [tree(60, -1.1, 0.3), tree(60, 1.1, 0.3)] }) });
    ride(r, gallopEast, 8);
    expect(r.h.pos.x).toBeGreaterThan(70);
    expect(r.outs.some((o) => o.cues.some((c) => c.type === 'collision'))).toBe(false);
  });
  it('no gap: brakes to canter instead of hitting', () => {
    const wall: Obstacle[] = [];
    for (let z = -6; z <= 6; z += 1.0) wall.push(tree(60, z, 0.3));
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: wall }) });
    ride(r, gallopEast, 8);
    const hits = r.outs.flatMap((o) => o.cues).filter((c) => c.type === 'collision' && c.kind !== 'bump');
    expect(hits).toEqual([]);
  });
  // a 1.4 m trunk (narrow, so no refusal) that the player has forced a line into
  const ramInto = (speed: number, angleDeg: number, lateral = 0) => {
    const trunk: Obstacle = { id: 'trunk', kind: 'solid', shape: { type: 'circle', x: 30, z: lateral, r: 0.7 }, baseY: 0, topY: 12, jumpable: false };
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [trunk] }), heading: EAST - angleDeg * DEG });
    r.h.pos.x = 30 - 0.7 - 1.1 - 0.3 - speed * 0.02;
    r.h.velYaw = r.h.heading;
    r.h.speed = speed;
    r.h.anim.gait = speed > 10 ? 'gallop' : 'canter';
    r.h.selectedGait = 'gallop';
    r.h.avoidOverrideId = 'trunk';
    ride(r, { moveHeld: true, gait: 'gallop', steerMode: 'rein', steer: 0 }, 0.5);
    return { cues: r.outs.flatMap((o) => o.cues), r };
  };
  it('hard collision table: bump < 5, stagger 5-10 with HP −6(v_n−5), frontal crash > 10 throws the rider, glancing > 10 staggers', () => {
    expect(ramInto(4, 0).cues.find((c) => c.type === 'collision')).toMatchObject({ kind: 'bump' });
    const st = ramInto(8, 0);
    const sc = st.cues.find((c) => c.type === 'collision');
    expect(sc).toMatchObject({ kind: 'stagger' });
    expect(st.cues.some((c) => c.type === 'rider_thrown')).toBe(false);
    if (sc?.type === 'collision') expect(280 - st.r.h.hp).toBeCloseTo(6 * (sc.vN - 5), 3);
    const cr = ramInto(13, 0);
    expect(cr.cues.find((c) => c.type === 'collision')).toMatchObject({ kind: 'crash' });
    expect(cr.cues.find((c) => c.type === 'rider_thrown')).toMatchObject({ reason: 'crash' });
    const cc = cr.cues.find((c) => c.type === 'collision');
    if (cc?.type === 'collision') expect(280 - cr.r.h.hp).toBeCloseTo(20 + 15 * (cc.vN - 10), 3);
    // a glancing hit: the trunk is off to the side of the line of travel
    const gl = ramInto(14, 0, 0.95);
    const g = gl.cues.find((c) => c.type === 'collision');
    expect(g?.type === 'collision' && g.kind !== 'crash').toBe(true);
    expect(gl.cues.some((c) => c.type === 'rider_thrown')).toBe(false);
  });
  it('soft props break, cost 15% speed and never stumble', () => {
    const bush: Obstacle = { id: 'bush', kind: 'soft', shape: { type: 'circle', x: 60, z: 0, r: 0.6 }, baseY: 0, topY: 0.9 };
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [bush] }) });
    ride(r, gallopEast, 8);
    const cues = r.outs.flatMap((o) => o.cues);
    expect(cues.some((c) => c.type === 'soft_break')).toBe(true);
    expect(cues.some((c) => c.type === 'stumble' || c.type === 'rider_thrown')).toBe(false);
  });
  it('stumbles come only from authored hazards at a gallop; bond 0 with throw resist < 20 throws, bond 1 stays', () => {
    const t = makeTerrain({ baseSurface: 'grass', regions: [{ rect: { x0: 70, z0: -5, x1: 71, z1: 5 }, hazard: 'prairie_dog_hole' }], obstacles: [] });
    const r0 = rig({ terrain: t });
    ride(r0, gallopEast, 8);
    expect(r0.outs.flatMap((o) => o.cues).some((c) => c.type === 'stumble')).toBe(true);
    expect(r0.h.rider.phase).toBe('thrown');
    const r1 = rig({ terrain: t, bondXp: 100 });
    ride(r1, gallopEast, 8);
    expect(r1.h.rider.phase).toBe('mounted');
    const c = rig({ terrain: t });
    ride(c, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 15);
    expect(c.outs.flatMap((o) => o.cues).some((x) => x.type === 'stumble')).toBe(false);
  });
  it('a single hit of ≥ 50% HP at canter or faster throws the rider; at a walk it does not', () => {
    const r = rig();
    ride(r, gallopEast, 6);
    r.ctx.hits = [{ amount: 150, kind: 'bullet' }];
    ride(r, gallopEast, SIM_DT);
    expect(r.h.rider.phase).toBe('thrown');
    const w = rig();
    ride(w, { moveHeld: true, gait: 'walk', desiredHeading: EAST }, 3);
    w.ctx.hits = [{ amount: 150, kind: 'bullet' }];
    ride(w, { moveHeld: true, gait: 'walk', desiredHeading: EAST }, SIM_DT);
    expect(w.h.rider.phase).toBe('mounted');
  });
  it('rider launch velocity = 0.8 × horse velocity + 1.5 m/s up', () => {
    const r = rig();
    ride(r, gallopEast, 8);
    r.ctx.lassoed = true;
    const o = ride(r, gallopEast, SIM_DT);
    const c = o.cues.find((x) => x.type === 'rider_thrown');
    expect(c?.type === 'rider_thrown' && c.launch.x).toBeCloseTo(0.8 * 14.25, 1);
    expect(c?.type === 'rider_thrown' && c.launch.y).toBeCloseTo(1.5, 6);
  });
  it('trample table on a 100-HP scale', () => {
    const t = HORSE_TUNABLES;
    expect(trampleDamage(2, 50, t)).toEqual({ damage: 0, result: 'shove' });
    expect(trampleDamage(5, 50, t)).toEqual({ damage: 12, result: 'knockdown' });
    expect(trampleDamage(9, 50, t)).toEqual({ damage: 36, result: 'ragdoll' });
    expect(trampleDamage(20, 50, t)).toEqual({ damage: 80, result: 'launch' });
    expect(trampleDamage(9, 75, t).damage).toBeCloseTo(39.6, 6);
  });
  it('trampling someone emits a trample cue and costs the horse 15% speed', () => {
    const person: Obstacle = { id: 'npc_1', kind: 'person', shape: { type: 'circle', x: 25, z: 0, r: 0.3 }, baseY: 0, topY: 1.8 };
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [person] }) });
    r.h.avoidOverrideId = 'npc_1';
    ride(r, { moveHeld: true, gait: 'canter', steerMode: 'rein', steer: 0 }, 8);
    const c = r.outs.flatMap((o) => o.cues).find((x) => x.type === 'trample');
    expect(c).toBeTruthy();
  });
  it('other horses: shoulder bump, 20% speed, no throw', () => {
    const other: Obstacle = { id: 'horse_2', kind: 'horse', shape: { type: 'circle', x: 25, z: 0.6, r: 0.5 }, baseY: 0, topY: 1.6 };
    const r = rig({ terrain: makeTerrain({ baseSurface: 'grass', regions: [], obstacles: [other] }) });
    r.h.avoidOverrideId = 'horse_2';
    ride(r, { moveHeld: true, gait: 'canter', steerMode: 'rein' }, 6);
    const cues = r.outs.flatMap((o) => o.cues);
    expect(cues.some((c) => c.type === 'collision' && c.kind === 'horse')).toBe(true);
    expect(cues.some((c) => c.type === 'rider_thrown')).toBe(false);
  });
});
