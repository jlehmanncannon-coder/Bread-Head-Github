import { describe, expect, it } from 'vitest';
import { rulesMaterial, toHitZone } from '../../src/features/gunplay/ports/world';
import { material } from '@rules/ballistics';
import { Arsenals } from '../../src/features/gunplay/catalog';
import { createBallisticsSim, fireShot, stepBallistics, type WorldQuery } from '@rules/ballistics';
import { createArms, createLoadout, createWeapon, equip, addAmmo, stepArms, toShotRequestFields } from '@rules/weapons';
import { Rng } from '@rules/core';

describe('gunplay client helpers', () => {
  it('maps kit materials onto rules materials the ballistics know', () => {
    for (const k of ['wood', 'metal', 'stone', 'glass', 'straw', 'dirt', 'cloth', 'brick', 'adobe', 'paper', 'terrain']) {
      const m = rulesMaterial(k);
      expect(material(m).id).toBe(m);
    }
    expect(rulesMaterial('wood')).toBe('pine');
    expect(rulesMaterial('straw')).toBe('hay');
  });

  it('maps rules zones back to character hit zones', () => {
    expect(toHitZone('head')).toBe('head');
    expect(toHitZone('held_weapon')).toBe('weapon');
    expect(toHitZone('arm_l')).toBe('arm_l');
    expect(toHitZone(null)).toBe('torso');
  });

  it('loads every weapon in the arsenal and resolves a projectile load for every gun', () => {
    const a = new Arsenals();
    expect(a.list.length).toBeGreaterThan(40);
    for (const w of a.list) {
      const def = a.catalog.weapons[w.id]!;
      if (!def.ballistics || !def.default_ammo_id) continue;
      expect(a.load(w.id, def.default_ammo_id), w.id).not.toBeNull();
    }
  });

  it('a drawn Arbiter fires in the same step as the trigger, and the bullet drops as the table says at 100 m', () => {
    const a = new Arsenals();
    const lo = createLoadout();
    const w = createWeapon(a.catalog, 'bellweather_arbiter', { drawn: true });
    equip(a.catalog, lo, 'right_hip', w);
    addAmmo(a.catalog, lo, w.ammoId!, 30);
    const arms = createArms(lo);
    arms.main = 'right_hip';
    const rng = new Rng(1);
    const out = stepArms(arms, { fire: true, firePressed: true }, 1 / 60, { catalog: a.catalog, rng, eye: { x: 0, y: 1.6, z: 0 }, lookYaw: 0, lookPitch: 0 });
    expect(out.shots.length).toBe(1);
    expect(out.shots[0]!.tOffset_s).toBe(0);
    // fire it level (no zero, no sight offset, no spread) into an empty world and read the height at 100 m
    const sim = createBallisticsSim();
    const load = a.load('bellweather_arbiter', w.ammoId!)!;
    fireShot(sim, { ...toShotRequestFields(out.shots[0]!), load, ownerId: 1, spreadDeg: 0, zeroRangeM: 0, applySightOffset: false, origin: { x: 0, y: 100, z: 0 }, aim: { x: 0, y: 0, z: -1 } });
    const world: WorldQuery = { sweep: () => 0 };
    let y100 = NaN;
    for (let i = 0; i < 120 && Number.isNaN(y100); i++) {
      stepBallistics(sim, 1 / 120, { world });
      const s = sim.store;
      if (s.count && s.pz[s.live[0]!]! <= -100) {
        const k = s.live[0]!;
        const f = (-100 - s.qz[k]!) / (s.pz[k]! - s.qz[k]!);
        y100 = s.qy[k]! + (s.py[k]! - s.qy[k]!) * f;
      }
    }
    // design/gunplay.md B.5: .45 Colt bore drop 0.72 m at 100 m
    expect(100 - y100).toBeCloseTo(0.72, 1);
  });
});
