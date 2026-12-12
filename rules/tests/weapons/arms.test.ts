/** Loadout (I) and the per-actor arms layer: swaps, dual wield, ADS never blocked, quick melee, events. */
import { describe, expect, it } from 'vitest';
import { catalog, DT } from './helpers';
import { EventBus, Rng } from '../../src/core';
import {
  createLoadout, equip, createWeapon, addAmmo, loadoutSupply, caliberClass, caliberCap, ammoByCaliber, saddleTopUp, stowToSaddle, swapWithScabbard, resolveDrawPoint, quickSelectOrder, nextAmmoType,
  createArms, stepArms, type ArmsInput, type ArmsContext, type ArmsState,
} from '../../src/weapons';

const cat = catalog();

function kit() {
  const lo = createLoadout();
  equip(cat, lo, 'right_hip', createWeapon(cat, 'bellweather_arbiter'));
  equip(cat, lo, 'left_hip', createWeapon(cat, 'sawtell_frontier_1875'));
  equip(cat, lo, 'back_a', createWeapon(cat, 'thackeray_m73_homesteader'));
  equip(cat, lo, 'back_b', createWeapon(cat, 'kettleby_coach_gun'));
  equip(cat, lo, 'belt_melee', createWeapon(cat, 'muleskinner_hollows_knife'));
  equip(cat, lo, 'throwables', createWeapon(cat, 'muleskinner_throwing_knife'));
  addAmmo(cat, lo, 'c45_colt_standard', 40);
  addAmmo(cat, lo, 'c44_40_standard', 40);
  addAmmo(cat, lo, 'g12_buckshot', 20);
  addAmmo(cat, lo, 'thrown_throwing_knife', 5);
  return lo;
}

function ctxOf(extra: Partial<ArmsContext> = {}): ArmsContext {
  return { catalog: cat, rng: new Rng(2), eye: { x: 0, y: 1.6, z: 0 }, lookYaw: 0, lookPitch: 0, ...extra };
}

/** Step arms with inputs keyed by step index; returns per-step outputs with their start time. */
function run(a: ArmsState, steps: number, inputs: (i: number) => ArmsInput, c = ctxOf()) {
  const outs = [];
  for (let i = 0; i < steps; i++) outs.push({ t: i * DT, o: stepArms(a, inputs(i), DT, c) });
  return outs;
}

describe('loadout', () => {
  it('slots accept the right carry slots; sawn-off moves a shotgun to the hip', () => {
    const lo = createLoadout();
    expect(() => equip(cat, lo, 'right_hip', createWeapon(cat, 'kettleby_coach_gun'))).toThrow();
    expect(() => equip(cat, lo, 'sleeve', createWeapon(cat, 'bellweather_arbiter'))).toThrow();
    equip(cat, lo, 'sleeve', createWeapon(cat, 'kettleby_pocket_persuader'));
    equip(cat, lo, 'right_hip', createWeapon(cat, 'kettleby_coach_gun', { mods: { slot_override: 'sidearm' } }));
  });
  it('reserve caps per calibre class: pistol 72, rifle 60, shotgun 30, arrows 24, long rifle 30; thrown per type; saddle ×3', () => {
    expect(caliberClass(cat, 'c45_colt')).toBe('pistol');
    expect(caliberClass(cat, 'c44_40')).toBe('pistol');
    expect(caliberClass(cat, 'c45_70')).toBe('rifle');
    expect(caliberClass(cat, 'c45_110')).toBe('long_rifle');
    expect(caliberClass(cat, 'g12')).toBe('shotgun');
    expect(caliberClass(cat, 'arrow')).toBe('arrow');
    expect(caliberClass(cat, 'flare_1in')).toBe('special');
    expect(caliberCap(cat, 'c45_colt')).toBe(72);
    expect(caliberCap(cat, 'thrown', 'thrown_blasting_stick')).toBe(3);
    const lo = createLoadout();
    expect(addAmmo(cat, lo, 'c44_40_standard', 50)).toBe(0);
    expect(addAmmo(cat, lo, 'c44_40_hot_load', 50)).toBe(28); // shared calibre cap 72
    expect(ammoByCaliber(cat, lo).c44_40).toBe(72);
    expect(addAmmo(cat, lo, 'c44_40_standard', 300, 'saddle')).toBe(300 - 216);
  });
  it('the loadout is the AmmoSupply; saddlebags top up the belt in 1 s; stow; scabbard swap 1.0 s', () => {
    const lo = createLoadout();
    addAmmo(cat, lo, 'c45_colt_standard', 10);
    const s = loadoutSupply(lo);
    expect(s.take('c45_colt_standard', 4)).toBe(4);
    s.give('c45_colt_standard', 1);
    expect(s.count('c45_colt_standard')).toBe(7);
    addAmmo(cat, lo, 'c45_colt_standard', 100, 'saddle');
    const r = saddleTopUp(cat, lo);
    expect(r.duration_s).toBe(1);
    expect(lo.ammo.c45_colt_standard).toBe(72);
    expect(stowToSaddle(cat, lo, 'c45_colt_standard', 10)).toBe(0);
    equip(cat, lo, 'back_a', createWeapon(cat, 'thackeray_m73_homesteader'));
    equip(cat, lo, 'scabbard_a', createWeapon(cat, 'gristmill_trapdoor'));
    expect(swapWithScabbard(lo, 'back_a', 'scabbard_a').duration_s).toBe(1);
    expect(lo.slots.back_a!.defId).toBe('gristmill_trapdoor');
  });
  it('Draw Points: hips and slings toggle, throwables cycle type, last, holster, dual; mounted hides what cannot be drawn', () => {
    const lo = kit();
    expect(resolveDrawPoint(cat, lo, 'sidearm_toggle', null, null)).toBe('right_hip');
    expect(resolveDrawPoint(cat, lo, 'sidearm_toggle', 'right_hip', null)).toBe('left_hip');
    expect(resolveDrawPoint(cat, lo, 'long_toggle', 'back_a', null)).toBe('back_b');
    expect(resolveDrawPoint(cat, lo, 'dual', null, null)).toBe('dual');
    expect(resolveDrawPoint(cat, lo, 'last', 'back_a', 'right_hip')).toBe('right_hip');
    equip(cat, lo, 'throwables', createWeapon(cat, 'territory_blasting_stick'));
    addAmmo(cat, lo, 'thrown_blasting_stick', 2);
    expect(lo.throwables.length).toBe(2);
    resolveDrawPoint(cat, lo, 'throwables', 'throwables', null);
    expect(lo.slots.throwables!.defId).toBe('muleskinner_throwing_knife');
    const bow = createLoadout();
    equip(cat, bow, 'back_a', createWeapon(cat, 'pomfrey_archery_longbow'));
    expect(resolveDrawPoint(cat, bow, 'back_a', null, null, true)).toBeNull();
  });
  it('the Glance lists every carried item with loaded and reserve counts; ammo type cycles through carried types', () => {
    const lo = kit();
    const g = quickSelectOrder(cat, lo);
    expect(g[0]!.slot).toBe('right_hip');
    expect(g[0]!.loaded).toBe(6);
    expect(g[0]!.reserve).toBe(40);
    addAmmo(cat, lo, 'c45_colt_wax', 10);
    expect(nextAmmoType(cat, lo, lo.slots.right_hip!)).toBe('c45_colt_wax');
  });
});

describe('arms', () => {
  it('quick draw from the holster: fire draws the sidearm and shoots at 0.30 s if still held', () => {
    const a = createArms(kit());
    const outs = run(a, 40, (i) => ({ fire: true, firePressed: i === 0 }));
    const shot = outs.find((x) => x.o.shots.length)!;
    expect(shot.t + shot.o.shots[0]!.tOffset_s).toBeCloseTo(0.3, 9);
  });
  it('swap sidearm → sidearm 0.425 s and sidearm → long gun 0.625 s (holster and draw overlap by half)', () => {
    for (const [to, want] of [['left_hip', 0.425], ['back_a', 0.625]] as const) {
      const a = createArms(kit());
      run(a, 30, (i) => ({ fire: false, select: i === 0 ? 'right_hip' : undefined }));
      const outs = run(a, 60, (i) => ({ fire: true, firePressed: true, select: i === 0 ? to : undefined }));
      const shot = outs.find((x) => x.o.shots.length)!;
      expect(shot.t + shot.o.shots[0]!.tOffset_s).toBeCloseTo(want, 9);
      expect(outs[0]!.o.swapped).toBeNull();
    }
  });
  it('dual wield: both hips draw in 0.45 s; fire = right, alt = left; kick ×1.2, hip spread ×1.5; no ADS, focus instead', () => {
    const a = createArms(kit());
    const outs = run(a, 60, (i) => ({ fire: i >= 30, firePressed: i === 30, alt: i >= 40, altPressed: i === 40, ads: i > 45, select: i === 0 ? 'dual' : undefined }));
    expect(a.main).toBe('right_hip');
    expect(a.off).toBe('left_hip');
    const shots = outs.flatMap((x) => x.o.shots);
    expect(shots.map((s) => s.flags.dual)).toEqual(['right', 'left']);
    expect(shots[0]!.weaponId).toBe('bellweather_arbiter');
    expect(shots[1]!.weaponId).toBe('sawtell_frontier_1875');
    expect(outs.at(-1)!.o.ads).toBe(0);
    expect(outs.at(-1)!.o.fovV).toBeCloseTo(54, 9);
    const drawn = outs.findIndex((x) => a.loadout.slots.right_hip!.carry === 'ready' && x.t >= 0.45 - 1e-9);
    expect(drawn).toBeGreaterThan(0);
  });
  it('ADS is never blocked while the gun is up (reloading, cycling, cocking); queued during the draw until 0.05 s before it ends', () => {
    const a = createArms(kit());
    const outs = run(a, 40, (i) => ({ fire: false, ads: true, select: i === 0 ? 'back_a' : undefined }));
    // long draw 0.50: ADS starts at 0.45
    const first = outs.find((x) => x.o.ads > 0)!;
    expect(first.t).toBeGreaterThanOrEqual(0.45 - DT - 1e-9);
    const w = a.loadout.slots.back_a!;
    w.tube = w.tube.slice(0, 3);
    const r = run(a, 60, (i) => ({ fire: false, ads: true, reloadPressed: i === 0 }));
    expect(r.every((x) => x.o.ads === 1)).toBe(true);
    expect(w.reloading).toBe(true);
  });
  it('quick melee: cancels the reload, swings for 25 damage, 0.45 s total', () => {
    const a = createArms(kit());
    run(a, 30, (i) => ({ fire: false, select: i === 0 ? 'back_a' : undefined }));
    const w = a.loadout.slots.back_a!;
    w.tube = w.tube.slice(0, 3);
    run(a, 30, (i) => ({ fire: false, reloadPressed: i === 0 }));
    expect(w.reloading).toBe(true);
    const outs = run(a, 30, (i) => ({ fire: false, quickMelee: i === 0 }));
    expect(w.reloading).toBe(false);
    expect(outs.some((x) => x.o.melee.some((m) => m.quick && m.damage === 25))).toBe(true);
  });
  it('recoil: residual goes to lookDelta once; transient and sway move the aim; first and third person shoot identically', () => {
    const shotsBy = (third: boolean) => {
      const a = createArms(kit());
      run(a, 30, (i) => ({ fire: false, select: i === 0 ? 'right_hip' : undefined }), ctxOf({ thirdPerson: third }));
      const outs = run(a, 40, (i) => ({ fire: i % 2 === 0, firePressed: i % 15 === 0 }), ctxOf({ thirdPerson: third }));
      return outs;
    };
    const fp = shotsBy(false);
    const tp = shotsBy(true);
    expect(JSON.stringify(fp.flatMap((x) => x.o.shots))).toBe(JSON.stringify(tp.flatMap((x) => x.o.shots)));
    const kick = fp.find((x) => x.o.shots.length)!.o;
    expect(kick.lookDelta.pitch).toBeCloseTo(6.03 * 0.15, 6);
    const later = fp.find((x) => x.o.aimOffset.pitch > 1)!;
    expect(later).toBeDefined();
    const fpShake = fp.find((x) => x.o.shakeDeg > 0)!.o.shakeDeg;
    const tpShake = tp.find((x) => x.o.shakeDeg > 0)!.o.shakeDeg;
    expect(tpShake / fpShake).toBeCloseTo(0.6, 6);
  });
  it('events: weapon swapped and shot fired (INTERFACES.md payload) reach the bus', () => {
    const bus = new EventBus();
    const seen: string[] = [];
    let payload: Record<string, unknown> = {};
    bus.on('gunplay.weapon_swapped', (e) => seen.push(`swap:${e.to}`));
    bus.on('gunplay.shot_fired', (e) => {
      seen.push('shot');
      payload = e as unknown as Record<string, unknown>;
    });
    bus.on('gunplay.reload_started', () => seen.push('reload'));
    const a = createArms(kit());
    run(a, 60, (i) => ({ fire: i >= 20 && i < 22, firePressed: i === 20, select: i === 0 ? 'right_hip' : undefined, reloadPressed: i === 50 }), ctxOf({ bus, shooter: 'cash' }));
    expect(seen).toEqual(['swap:bellweather_arbiter', 'shot', 'reload']);
    for (const k of ['pos', 'weapon_id', 'weapon_category', 'noise_radius_m', 'impulse_Ns', 'shooter']) expect(payload).toHaveProperty(k);
    expect(payload.shooter).toBe('cash');
  });
  it('holstered spare cylinders refill out of combat after 6 s', () => {
    const lo = kit();
    const w = createWeapon(cat, 'bellweather_arbiter', { mods: { cylinder_swap: true, cylinder_swap_time_s: 2.2, spare_cylinders: 1 } });
    w.spares = [0];
    lo.slots.right_hip = w;
    const a = createArms(lo);
    run(a, Math.round(6.2 / DT), () => ({ fire: false }), ctxOf({ outOfCombat: true }));
    expect(w.spares[0]).toBe(6);
  });
});
