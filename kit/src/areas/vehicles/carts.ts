import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { KitEntry } from '../../core';
import {
  VPAL, addWheel, beam, bench, boxBed, boxCol, extrudeX, finishVehicle, lanternGeo, pairHitches, shafts, vrng,
} from './lib';
import { paints, steps } from './wagons';

// ------------------------------------------------------------------ two-wheel cart

const cart: KitEntry<{ tipRad: number }> = {
  id: 'vehicle_two_wheel_cart',
  name: 'Two-wheel cart',
  category: 'vehicle/road/cart',
  variants: [{ id: 'tipped', name: 'Tipped to unload', options: { tipRad: 0.5 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_two_wheel_cart', seed);
    const p = paints(rng);
    const m = new ModelBuilder('vehicle_two_wheel_cart');
    const b = new PartBuilder();
    const r = 0.68, track = 1.45, zA = 0.25;
    addWheel(m, 'wheel_l', [-track / 2, r, zA], { r, rim: p.wheel, spokes: 6, w: 0.08 });
    addWheel(m, 'wheel_r', [track / 2, r, zA], { r, rim: p.wheel, spokes: 6, w: 0.08 });
    b.box([track - 0.02, 0.09, 0.09], [0, r, zA], PAL.iron);
    b.box([1.0, 0.12, 0.12], [0, r + 0.1, zA], p.gear);
    // the tipping body: bed, sides, and the shafts, all one rigid part pivoting on the axle
    const t = new PartBuilder();
    const y0 = 0.17, len = 1.9, w = 1.05, zc = -0.1 - zA;
    boxBed(t, w, len, 0.4, y0, zc, p.box, { stakes: 2, floor: p.wood, tail: true });
    const front = zc - len / 2;
    for (const s of [-1, 1]) beam(t, [s * 0.46, y0 - 0.02, zc + len / 2], [s * 0.46, y0 - 0.02, front], 0.08, p.gear, 0.1);
    bench(t, [0, y0 + 0.5, front + 0.25], w - 0.04, 0.3, p.wood, 0);
    const body = m.part('body_tip', t.build('body_tip'), [0, r, zA]);
    body.rotation.x = options.tipRad ?? 0;
    // shafts ride with the body (they lift and drop as the cart tips); hinged at the bed front for unhitching
    const sh = new PartBuilder();
    const sy = 1.08 - r - (y0 - 0.02), sz = -2.7 - zA - front;
    for (const s of [-1, 1]) {
      beam(sh, [s * 0.46, 0, 0], [s * 0.37, sy, sz], 0.07, p.gear, 0.08);
      sh.box([0.05, 0.1, 0.05], [s * 0.38, sy * 0.8, sz * 0.8], PAL.iron);
    }
    sh.box([w, 0.05, 0.05], [0, 0, -0.05], p.gear);
    m.part('shafts', sh.build('shafts'), [0, y0 - 0.02, front], body);
    // a prop stick to stand it level when unhitched
    const pr = new PartBuilder();
    pr.box([0.05, 0.75, 0.05], [0, -0.375, 0], p.gear);
    m.part('prop_leg', pr.build('prop_leg'), [0, y0 - 0.05, front + 0.1], body).rotation.x = 1.4;
    m.anchor('hitch_c', [0, 1.35, -2.7 + 0.35]);
    m.anchor('seat_driver', [0.25, r + y0 + 0.5, front + 0.25 + zA], [0, 0, 0], body);
    m.anchor('seat_shotgun', [-0.25, r + y0 + 0.5, front + 0.25 + zA], [0, 0, 0], body);
    m.anchor('cargo', [0, y0 + 0.06, zc + 0.3], [0, 0, 0], body);
    lanternGeo(b, [-0.55, r + 0.2, zA - 0.25]);
    m.anchor('lantern', [-0.55, r + 0.2, zA - 0.25]);
    steps(m, 1.05, -0.6);
    boxCol(m, [-w / 2, r + y0 - 0.02, zc + zA - len / 2], [w / 2, r + y0 + 0.46, zc + zA + len / 2], 'cover_low');
    for (const s of [-1, 1]) m.collider([s * track / 2, r, zA], [0.1, 2 * r, 2 * r], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'two_wheel_cart', team_size: 1, hitch_anchors: ['hitch_c'], pole_length_m: 2.7, wheel_radius_m: r, cargo_capacity_kg: 600, animal: 'mule', tip_part: 'body_tip' });
  },
};

// ------------------------------------------------------------------ handcart

const handcart: KitEntry<Record<string, never>> = {
  id: 'vehicle_handcart',
  name: 'Handcart',
  category: 'vehicle/road/cart',
  build(_o = {}, seed = 1) {
    const rng = vrng('vehicle_handcart', seed);
    const p = paints(rng);
    const m = new ModelBuilder('vehicle_handcart');
    const b = new PartBuilder();
    const r = 0.5, track = 1.1;
    addWheel(m, 'wheel_l', [-track / 2, r, 0], { r, rim: p.wood, spokes: 6, w: 0.06, sides: 8 });
    addWheel(m, 'wheel_r', [track / 2, r, 0], { r, rim: p.wood, spokes: 6, w: 0.06, sides: 8 });
    b.box([track - 0.02, 0.07, 0.07], [0, r, 0], p.gear);
    const y0 = r + 0.06, len = 1.2, w = 0.85;
    boxBed(b, w, len, 0.3, y0, -0.1, p.wood, { stakes: 1, tail: true });
    for (const s of [-1, 1]) beam(b, [s * 0.38, y0 - 0.02, -0.7], [s * 0.38, 0.95, 1.4], 0.06, p.gear, 0.06);
    b.box([0.86, 0.05, 0.05], [0, 0.95, 1.38], p.wood); // push bar
    for (const s of [-1, 1]) b.box([0.05, 0.7, 0.05], [s * 0.38, 0.4, 0.95], p.gear, { rot: [0.2, 0, 0] }); // legs
    b.box([0.6, 0.25, 0.5], [0, y0 + 0.2, -0.2], VPAL.canvasDirty);
    b.box([0.5, 0.2, 0.35], [0.05, y0 + 0.42, -0.2], PAL.paintRed);
    m.anchor('handle', [0, 0.95, 1.38]);
    m.anchor('push', [0, 0, 1.75], [0, 0, 0]);
    m.anchor('cargo', [0, y0 + 0.06, -0.1]);
    boxCol(m, [-w / 2, y0, -0.7], [w / 2, y0 + 0.36, 0.5], 'cover_low');
    for (const s of [-1, 1]) m.collider([s * track / 2, r, 0], [0.08, 2 * r, 2 * r], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'handcart', team_size: 0, wheel_radius_m: r, cargo_capacity_kg: 250, pushed_by: 'person' });
  },
};

// ------------------------------------------------------------------ wheelbarrow

const barrow: KitEntry<Record<string, never>> = {
  id: 'vehicle_wheelbarrow',
  name: 'Wheelbarrow',
  category: 'vehicle/road/cart',
  build(_o = {}, seed = 1) {
    const rng = vrng('vehicle_wheelbarrow', seed);
    const wood = rng.pick<number>([PAL.woodHoney, PAL.woodWarm, PAL.woodWeathered, PAL.paintGreen, PAL.paintRed]);
    const m = new ModelBuilder('vehicle_wheelbarrow');
    const b = new PartBuilder();
    const r = 0.2, zW = -0.55;
    addWheel(m, 'wheel_f', [0, r, zW], { r, w: 0.07, sides: 8, spokes: 4, rim: shade(wood, -0.2), solid: false });
    // handles from the axle back to the grips
    for (const s of [-1, 1]) {
      beam(b, [s * 0.08, r, zW], [s * 0.28, 0.62, 0.75], 0.05, shade(wood, -0.25));
      b.box([0.05, 0.36, 0.05], [s * 0.24, 0.18, 0.28], shade(wood, -0.25)); // legs
    }
    // the tray: sloped front, flat floor
    const y0 = 0.42;
    b.box([0.5, 0.04, 0.6], [0, y0, 0.15], wood);
    for (const s of [-1, 1]) b.box([0.04, 0.26, 0.62], [s * 0.3, y0 + 0.12, 0.15], wood, { rot: [0, 0, s * 0.25] });
    b.box([0.66, 0.26, 0.04], [0, y0 + 0.12, 0.46], wood, { rot: [-0.2, 0, 0] });
    b.box([0.6, 0.36, 0.04], [0, y0 + 0.12, -0.2], wood, { rot: [0.55, 0, 0] });
    if (rng.chance(0.5)) b.box([0.42, 0.12, 0.42], [0, y0 + 0.08, 0.15], rng.pick<number>([PAL.hay, PAL.coal, PAL.stoneGrey]));
    m.anchor('handle', [0, 0.62, 0.75]);
    m.anchor('push', [0, 0, 1.05]);
    m.anchor('cargo', [0, y0 + 0.04, 0.15]);
    boxCol(m, [-0.34, 0.36, -0.3], [0.34, 0.7, 0.5], 'prop');
    m.collider([0, r, zW], [0.07, 2 * r, 2 * r], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'wheelbarrow', team_size: 0, wheel_radius_m: r, cargo_capacity_kg: 90, pushed_by: 'person' });
  },
};

// ------------------------------------------------------------------ mine ore cart

const oreCart: KitEntry<{ dumpRad: number; loaded: boolean }> = {
  id: 'vehicle_mine_ore_cart',
  name: 'Mine ore cart',
  category: 'vehicle/road/cart',
  tags: ['mine', 'narrow_gauge'],
  variants: [{ id: 'dumping', name: 'Tub tipped', options: { dumpRad: 0.7, loaded: false } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_mine_ore_cart', seed);
    const c = rng.pick<number>([PAL.rust, PAL.iron, PAL.paintRed, PAL.woodDark]);
    const m = new ModelBuilder('vehicle_mine_ore_cart');
    const b = new PartBuilder();
    const r = 0.17, gauge = 0.6, wb = 0.55;
    // chassis: two side frames; axles are fixed (the "axle_front" here never steers)
    for (const s of [-1, 1]) b.box([0.06, 0.1, 1.05], [s * 0.24, r + 0.05, 0], PAL.ironDark);
    for (const z of [-0.5, 0.5]) b.box([0.62, 0.1, 0.08], [0, r + 0.05, z], PAL.woodDark);
    b.box([0.08, 0.06, 0.12], [0, r + 0.05, -0.58], PAL.iron);
    b.box([0.08, 0.06, 0.12], [0, r + 0.05, 0.58], PAL.iron);
    b.box([gauge, 0.06, 0.06], [0, r, wb / 2], PAL.iron);
    const ax = new PartBuilder();
    ax.box([gauge, 0.06, 0.06], [0, 0, 0], PAL.iron);
    const axle = m.part('axle_front', ax.build('axle_front'), [0, r, -wb / 2]);
    const wo = { r, w: 0.06, solid: true, sides: 8, rim: PAL.ironDark, tire: PAL.steel };
    addWheel(m, 'wheel_fl', [-gauge / 2, 0, 0], wo, axle);
    addWheel(m, 'wheel_fr', [gauge / 2, 0, 0], wo, axle);
    addWheel(m, 'wheel_rl', [-gauge / 2, r, wb / 2], wo);
    addWheel(m, 'wheel_rr', [gauge / 2, r, wb / 2], wo);
    // the tub, pivoting sideways on a trunnion (rotation.z tips it to the right)
    const t = new PartBuilder();
    const yb = 0.03, H = 0.55;
    extrudeX(t, [[-0.42, yb], [0.42, yb], [0.55, yb + H], [-0.55, yb + H]], -0.38, 0.38, c, shade(c, -0.12));
    for (const s of [-1, 1]) {
      t.box([0.06, 0.06, 1.14], [s * 0.38, yb + H, 0], shade(c, -0.3));
      t.box([0.8, 0.06, 0.06], [0, yb + H, s * 0.55], shade(c, -0.3));
    }
    for (const z of [-0.25, 0.25]) t.box([0.79, H - 0.04, 0.04], [0, yb + H / 2, z], shade(c, -0.2));
    const ore = rng.pick<number>([PAL.stoneGrey, PAL.coal, PAL.brickYellow]);
    if (options.loaded ?? true) t.gable([1.0, 0.2, 0.7], [0, yb + H + 0.1, 0], ore, { rot: [0, Math.PI / 2, 0], endColor: shade(ore, -0.15) });
    else t.box([0.9, 0.005, 1.0], [0, yb + H + 0.003, 0], shade(c, -0.45));
    const tub = m.part('tub', t.build('tub'), [0.3, r + 0.1, 0]);
    tub.rotation.z = -(options.dumpRad ?? 0);
    tub.children[0]!.position.x = -0.3;
    m.anchor('cargo', [0, r + 0.2, 0]);
    m.anchor('push', [0, 0, 1.1], [0, 0, 0]);
    m.anchor('coupler_front', [0, r + 0.05, -0.64]);
    m.anchor('coupler_rear', [0, r + 0.05, 0.64]);
    boxCol(m, [-0.4, r + 0.1, -0.57], [0.4, r + 0.68, 0.57], 'cover_low');
    boxCol(m, [-0.33, 0, -0.45], [0.33, r + 0.1, 0.45], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'ore_cart', team_size: 0, wheel_radius_m: r, cargo_capacity_kg: 700, gauge_m: gauge, steerable: false,
      origin: 'rail head', pushed_by: 'person or mule',
    });
  },
};

// ------------------------------------------------------------------ sleigh

const sleigh: KitEntry<{ team: 1 | 2 }> = {
  id: 'vehicle_sleigh',
  name: 'Sleigh (Hollerhorn)',
  category: 'vehicle/road/cart',
  tags: ['snow', 'hollerhorn'],
  variants: [{ id: 'single', name: 'Single horse in shafts', options: { team: 1 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_sleigh', seed);
    const c = rng.pick<number>([PAL.paintRed, VPAL.coachGreen, PAL.paintNavy, VPAL.coachRed]);
    const trim = rng.pick<number>([PAL.gold, PAL.paintCream, PAL.paintMustard]);
    const team = options.team ?? 2;
    const m = new ModelBuilder('vehicle_sleigh');
    const b = new PartBuilder();
    // runners: a flat iron shoe with a curled front, knees up to the body
    for (const s of [-1, 1]) {
      const x = s * 0.55;
      b.box([0.06, 0.05, 2.2], [x, 0.025, 0.1], PAL.ironDark);
      beam(b, [x, 0.02, -1.0], [x, 0.35, -1.35], 0.06, PAL.ironDark, 0.05);
      beam(b, [x, 0.35, -1.35], [x, 0.62, -1.2], 0.06, PAL.ironDark, 0.05);
      b.box([0.08, 0.1, 0.08], [x, 0.66, -1.17], trim);
      for (const z of [-0.6, 0.2, 0.9]) b.box([0.05, 0.38, 0.06], [x, 0.22, z], shade(c, -0.3));
      b.box([0.06, 0.05, 1.7], [x, 0.42, 0.15], shade(c, -0.3));
    }
    // the swan-necked body
    const y0 = 0.42;
    extrudeX(b, [[-0.75, y0], [1.0, y0], [1.05, y0 + 0.62], [0.3, y0 + 0.55], [-0.95, y0 + 0.85], [-1.02, y0 + 0.7]], -0.5, 0.5, c, c);
    b.box([1.04, 0.04, 2.0], [0, y0 + 0.4, 0.12], trim);
    // seats with a fur robe in front
    const seatF = { z: -0.25, y: y0 + 0.5 }, seatR = { z: 0.6, y: y0 + 0.62 };
    bench(b, [0, seatF.y, seatF.z], 0.98, 0.42, c, 0.3, PAL.velvet);
    bench(b, [0, seatR.y, seatR.z], 0.98, 0.45, c, 0.45, PAL.velvet);
    b.box([0.94, 0.3, 0.4], [0, y0 + 0.28, seatR.z], c);
    b.box([0.9, 0.12, 0.35], [0, seatF.y + 0.06, seatF.z - 0.42], PAL.leatherDark); // buffalo robe
    m.anchor('seat_driver', [0.22, seatF.y, seatF.z]);
    m.anchor('seat_shotgun', [-0.22, seatF.y, seatF.z]);
    m.anchor('seat_1', [-0.22, seatR.y, seatR.z]);
    m.anchor('seat_2', [0.22, seatR.y, seatR.z]);
    // sleigh bells along the dash
    for (let i = 0; i < 5; i++) b.box([0.06, 0.06, 0.06], [-0.3 + i * 0.15, y0 + 0.82, -0.93], PAL.brass);
    m.anchor('bells', [0, y0 + 0.82, -0.93]);
    lanternGeo(b, [-0.56, y0 + 0.75, -0.85]);
    m.anchor('lantern', [-0.56, y0 + 0.75, -0.85]);
    m.anchor('cargo', [0, y0 + 0.3, 1.0]);
    // pole or shafts fixed at the runner knees (no turning axle on a sleigh)
    let hitches: string[];
    let pole: number;
    if (team === 2) {
      pole = 3.2;
      const t = new PartBuilder();
      beam(t, [0, 0, 0], [0, 0.6, -(pole - 1.3)], 0.07, shade(c, -0.3), 0.08);
      t.box([1.1, 0.06, 0.06], [0, 0.62, -(pole - 1.3) + 0.12], shade(c, -0.3));
      t.box([1.1, 0.06, 0.07], [0, 0.05, -0.3], shade(c, -0.3));
      m.part('tongue', t.build('tongue'), [0, 0.4, -1.3]);
      hitches = pairHitches(m, 2, -pole);
    } else {
      pole = 2.7;
      shafts(m, m.root, shade(c, -0.3), PAL.iron, [0, 0.4, -1.3], 0.4, pole - 1.3, 0.5);
      m.anchor('hitch_c', [0, 1.35, -pole + 0.35]);
      hitches = ['hitch_c'];
    }
    m.anchor('brake', [0.55, y0 + 0.5, -0.4]);
    steps(m, 1.0, 0.2);
    boxCol(m, [-0.5, y0, -0.95], [0.5, y0 + 0.7, 1.05], 'cover_low');
    boxCol(m, [-0.6, 0, -1.3], [0.6, y0, 1.2], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'sleigh', team_size: team, hitch_anchors: hitches, pole_length_m: pole, wheel_radius_m: 0, runners: true,
      cargo_capacity_kg: 200, animal: 'horse', surface: 'snow',
    });
  },
};

export const cartEntries: KitEntry<any>[] = [cart, handcart, barrow, oreCart, sleigh];
