import { describe, expect, it } from 'vitest';
import { SIM_DT } from '../../src/core';
import { addOwnShot, addStimulus, defaultFactors, fearMultiplier, kTemp, newFear, referenceStats, stepFear, resolveTack, type Stimulus } from '../../src/horse';
import { EAST, ride, rig, tackData, type Rig } from './helpers';

const HORSES = {
  hotThoroughbred: { courage: 45, calmness: 30, k: 1.125 },
  steadyQuarter: { courage: 60, calmness: 65, k: 0.875 },
  calmPercheron: { courage: 70, calmness: 86, k: 0.72 },
  waryMustang: { courage: 50, calmness: 40, k: 1.05 },
};

const f = (k: number, extra = {}) => defaultFactors({ kTemp: k, ...extra });

describe('fear meter (§d.4)', { timeout: 60_000 }, () => {
  it('worked examples: explosion at 10 m, rattle at 2 m, bear seen + charging', () => {
    const table: [keyof typeof HORSES, number, number, number][] = [
      ['hotThoroughbred', 67.5, 84.4, 90.0],
      ['steadyQuarter', 52.5, 65.6, 70.0],
      ['calmPercheron', 43.2, 54.0, 57.6],
      ['waryMustang', 63.0, 78.8, 84.0],
    ];
    for (const [name, explosion, rattle, bear] of table) {
      const h = HORSES[name];
      expect(kTemp(h.courage, h.calmness)).toBeCloseTo(h.k, 6);
      const e = newFear();
      addStimulus(e, 'explosion', 10, f(h.k), 0);
      expect(e.value).toBeCloseTo(explosion, 1);
      const r = newFear();
      addStimulus(r, 'rattlesnake', 2, f(h.k), 0);
      expect(r.value).toBeCloseTo(rattle, 1);
      const b = newFear();
      addStimulus(b, 'predator_seen', 20, f(h.k), 0, { predator: 'bear' });
      addStimulus(b, 'predator_charging', 20, f(h.k), 0);
      expect(b.value).toBeCloseTo(bear, 1);
    }
  });
  it('bond 3 multiplies by 0.76', () => {
    const e = newFear();
    addStimulus(e, 'explosion', 10, f(1.125, { bondLevel: 3 }), 0);
    expect(e.value).toBeCloseTo(67.5 * 0.76, 6);
  });
  it('three pistol shots in 1.5 s stack (literal formula with habituation and the 0.5 s decay delay)', () => {
    // Shots at 0, 0.75, 1.5 s. The doc's table value (3 × 15k − 10) leaves out habituation; see the report.
    for (const [name, docValue] of [
      ['hotThoroughbred', 40.6],
      ['steadyQuarter', 29.4],
      ['calmPercheron', 22.4],
      ['waryMustang', 37.3],
    ] as const) {
      const k = HORSES[name].k;
      const fe = newFear();
      let t = 0;
      for (let shot = 0; shot < 3; shot++) {
        addStimulus(fe, 'pistol_shot', 15, f(k), t);
        if (shot < 2) for (let i = 0; i < 45; i++) {
          stepFear(fe, SIM_DT, false, 0, 1, false);
          t += SIM_DT;
        }
      }
      const literal = 15 * k * (1 + 0.8 + 0.64) - 2 * 2.5;
      expect(fe.value).toBeCloseTo(literal, 1);
      expect(fe.value).toBeLessThan(50); // same outcome class as the doc: no startle
      expect(docValue).toBeCloseTo(45 * k - 10, 1);
    }
  });
  it('falloff: 1 inside R, linear to 0 at 2R', () => {
    const a = newFear();
    addStimulus(a, 'pistol_shot', 30, f(1), 0);
    expect(a.value).toBeCloseTo(7.5, 6);
    const b = newFear();
    addStimulus(b, 'pistol_shot', 41, f(1), 0);
    expect(b.value).toBe(0);
  });
  it('decay −10/s starts 0.5 s after the last event', () => {
    const fe = newFear();
    addStimulus(fe, 'explosion', 0, f(1), 0);
    for (let i = 0; i < 30; i++) stepFear(fe, SIM_DT, false, 0, 1, false);
    expect(fe.value).toBeCloseTo(60, 6);
    for (let i = 0; i < 60; i++) stepFear(fe, SIM_DT, false, 0, 1, false);
    expect(fe.value).toBeCloseTo(50, 6);
  });
  it('calm −30/s at any bond; Easy Now −60/s at bond 2 and only it works mid-bolt', () => {
    const run = (bond: number, bolting: boolean) => {
      const fe = newFear();
      fe.value = 90;
      fe.sinceEvent = 0;
      for (let i = 0; i < 30; i++) stepFear(fe, SIM_DT, true, bond, 1, bolting);
      return 90 - fe.value;
    };
    expect(run(0, false)).toBeCloseTo(15, 6);
    expect(run(2, false)).toBeCloseTo(30, 6);
    expect(run(1, true)).toBeCloseTo(0, 6);
    expect(run(2, true)).toBeCloseTo(30, 6);
  });
  it('habituation 0.8^n for the same stimulus in the last 60 s (max n 5)', () => {
    const fe = newFear();
    const added: number[] = [];
    for (let i = 0; i < 8; i++) added.push(addStimulus(fe, 'flushed_bird', 0, f(0.5), i * 2));
    expect(added[1]! / added[0]!).toBeCloseTo(0.8, 6);
    expect(added[5]! / added[0]!).toBeCloseTo(Math.pow(0.8, 5), 6);
    expect(added[7]! / added[0]!).toBeCloseTo(Math.pow(0.8, 5), 6);
  });
  it('own shots: +6 × (1 − gun_broke); gun_broke +0.004 per shot, cap 0.8; none at bond 4 (Steady Deck)', () => {
    const fe = newFear();
    const first = addOwnShot(fe, f(1), 0);
    expect(first).toBeCloseTo(6, 6);
    expect(fe.gunBroke).toBeCloseTo(0.004, 9);
    for (let i = 0; i < 400; i++) addOwnShot(fe, f(1), 100 + i * 100);
    expect(fe.gunBroke).toBeCloseTo(0.8, 9);
    const steady = newFear();
    expect(addOwnShot(steady, f(1, { bondLevel: 4 }), 0)).toBe(0);
  });
  it('multipliers: blinkers 0.85, night 1.25 (owl eye 1.0), csnb × 1.4, mule 0.7, donkey 0.6, stoneheart gunfire × 0.4', () => {
    const blink = resolveTack(tackData(), { bridle: 'bridle_blinkers' });
    expect(fearMultiplier(f(1, { tackMult: blink.spookFearMult }))).toBeCloseTo(0.85, 6);
    expect(fearMultiplier(f(1, { isNight: true }))).toBeCloseTo(1.25, 6);
    expect(fearMultiplier(f(1, { isNight: true, owlEye: true }))).toBeCloseTo(1.0, 6);
    expect(fearMultiplier(f(1, { isNight: true, nightFearMult: 1.4 }))).toBeCloseTo(1.75, 6);
    expect(fearMultiplier(f(1, { speciesMult: 0.7 }))).toBeCloseTo(0.7, 6);
    expect(fearMultiplier(f(1, { speciesMult: 0.6 }))).toBeCloseTo(0.6, 6);
    expect(fearMultiplier(f(1, { gunfireMult: 0.4 }), { gunfire: true })).toBeCloseTo(0.4, 6);
    expect(fearMultiplier(f(1, { gunfireMult: 0.4 }), { gunfire: false })).toBeCloseTo(1, 6);
  });
  it('rattlesnake only at halt or walk; wolf howl only at night', () => {
    const a = newFear();
    addStimulus(a, 'rattlesnake', 1, f(1, { slow: false }), 0);
    expect(a.value).toBe(0);
    const w = newFear();
    addStimulus(w, 'wolf_howl', 50, f(1), 0);
    expect(w.value).toBe(0);
    addStimulus(w, 'wolf_howl', 50, f(1, { isNight: true }), 0);
    expect(w.value).toBeCloseTo(5 * 1.25, 6);
  });
  it('sustained sources add per second (train passing +10/s within 25 m)', () => {
    const fe = newFear();
    for (let i = 0; i < 60; i++) addStimulus(fe, 'train_passing', 10, f(1), i * SIM_DT, { dt: SIM_DT });
    expect(fe.value).toBeCloseTo(10, 6);
  });
});

describe('fear responses while ridden and riderless (§d.4, §d.7)', { timeout: 60_000 }, () => {
  const spook = (stats: { courage: number; calmness: number }, stim: Stimulus[], opts: { bondXp?: number; moving?: boolean; holdOn?: boolean } = {}): Rig => {
    const r = rig({ stats: referenceStats({ courage: stats.courage, calmness: stats.calmness }), bondXp: opts.bondXp ?? 0 });
    if (opts.moving) ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 3);
    else ride(r, {}, 0.2);
    r.ctx.stimuli = stim;
    ride(r, { moveHeld: !!opts.moving, gait: opts.moving ? 'canter' : null, desiredHeading: EAST }, SIM_DT);
    r.ctx.stimuli = [];
    ride(r, (rr) => ({ moveHeld: !!opts.moving, gait: opts.moving ? 'canter' : null, desiredHeading: EAST, holdOn: !!opts.holdOn && rr.h.fear.tellT > 0 }), 6);
    return r;
  };
  const levels = (r: Rig) => r.outs.flatMap((o) => o.cues).filter((c) => c.type === 'spooked').map((c) => (c.type === 'spooked' ? c.level : ''));
  const at = (x: number) => ({ x, z: 0 });
  it('per temperament: hot horse startles at an explosion and rears and bolts at a rattle', () => {
    expect(levels(spook(HORSES.hotThoroughbred, [{ id: 'explosion', pos: at(10) }]))).toEqual(['startle']);
    expect(levels(spook(HORSES.hotThoroughbred, [{ id: 'rattlesnake', pos: at(2) }]))).toEqual(['startle', 'rear', 'bolt'].filter((l) => l !== 'startle'));
  });
  it('steady horse only flinches; calm Percheron ignores the explosion; wary Mustang rears at a charging bear', () => {
    expect(levels(spook(HORSES.steadyQuarter, [{ id: 'rattlesnake', pos: at(2) }]))).toEqual(['startle']);
    expect(levels(spook(HORSES.calmPercheron, [{ id: 'explosion', pos: at(10) }]))).toEqual([]);
    expect(levels(spook(HORSES.waryMustang, [{ id: 'predator_seen', pos: at(20), predator: 'bear' }, { id: 'predator_charging', pos: at(20) }]))).toEqual(['rear', 'bolt']);
  });
  it('rear 1.2 s (no control), then bolt away from the source; cruise cancels', () => {
    const r = spook(HORSES.hotThoroughbred, [{ id: 'rattlesnake', pos: { x: 2, z: 0 } }]);
    const bolt = r.outs.findIndex((o) => o.action === 'bolt');
    const rear = r.outs.findIndex((o) => o.action === 'rear');
    expect((bolt - rear) * SIM_DT).toBeCloseTo(1.2, 1);
    // bolts away from a source that was east of it, i.e. heads west
    expect(Math.cos(r.outs[bolt + 120]!.heading - -EAST)).toBeGreaterThan(0.7);
  });
  it('fear 100 with a bond 0 rider: 0.8 s tell, then thrown unless Hold On; bond 2+ never thrown by fear', () => {
    const big: Stimulus[] = [{ id: 'explosion', pos: at(2) }, { id: 'rattlesnake', pos: at(1) }];
    const thrown = spook(HORSES.hotThoroughbred, big);
    expect(thrown.outs.flatMap((o) => o.cues).some((c) => c.type === 'tell')).toBe(true);
    expect(thrown.outs.flatMap((o) => o.cues).find((c) => c.type === 'rider_thrown')).toMatchObject({ reason: 'fear' });
    const held = spook(HORSES.hotThoroughbred, big, { holdOn: true });
    expect(held.h.rider.phase).toBe('mounted');
    const bond2 = spook(HORSES.hotThoroughbred, big, { bondXp: 300 });
    expect(bond2.h.rider.phase).toBe('mounted');
  });
  it('riderless: flees 60 to 120 m past fear 40, then grazes; the whistle still works', () => {
    const r = rig({ stats: referenceStats(HORSES.hotThoroughbred), mounted: false });
    r.ctx.player = { pos: { x: -10, y: 0, z: 0 }, vel: { x: 0, y: 0, z: 0 }, facing: 0, onFoot: true };
    ride(r, {}, 0.2);
    r.ctx.stimuli = [{ id: 'rifle_shot', pos: { x: -5, z: 0 } }, { id: 'rifle_shot', pos: { x: -5, z: 0 } }, { id: 'pistol_shot', pos: { x: -5, z: 0 } }];
    ride(r, {}, SIM_DT);
    r.ctx.stimuli = [];
    expect(r.h.brain.mode).toBe('fleeing');
    ride(r, {}, 30);
    expect(r.h.brain.mode).toBe('grazing');
    const d = Math.hypot(r.h.pos.x, r.h.pos.z);
    expect(d).toBeGreaterThan(55);
    expect(d).toBeLessThan(125);
  });
  it('design target: a bond-3, half gun-broke horse never rears at its own rider\'s shots', () => {
    const r = rig({ stats: referenceStats(HORSES.hotThoroughbred), bondXp: 700 });
    r.h.fear.gunBroke = 0.4;
    for (let i = 0; i < 240; i++) {
      r.ctx.riderShots = i % 15 === 0 ? 1 : 0; // 4 shots a second for 4 s
      ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, SIM_DT);
    }
    expect(Math.max(...r.outs.map((o) => o.fear))).toBeLessThan(50);
    expect(r.outs.some((o) => o.action === 'rear')).toBe(false);
  });
  it('kicks a predator within 2 m when fear is under 80 (40 damage, 2 s cooldown)', () => {
    const r = rig({ mounted: false });
    r.ctx.threats = [{ id: 'wolf_1', pos: { x: 1.5, y: 0, z: 0 }, kind: 'wolf' }];
    ride(r, {}, 3);
    const kicks = r.outs.flatMap((o) => o.cues).filter((c) => c.type === 'kick');
    expect(kicks.length).toBe(2);
    expect(kicks[0]).toMatchObject({ damage: 40, target: 'wolf_1' });
  });
});
