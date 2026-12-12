import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { VPAL, beam, boxCol, face, face2, finishVehicle, hull, lanternGeo, sheerLine, sideText, vrng } from './lib';
import type { Station } from './lib';
import { boatMeta } from './boats';

/** A propeller as part `propeller` (rotation.z spins it), hub at `pos`. */
export function propeller(m: ModelBuilder, pos: Vec3, r: number, color: number = PAL.brass) {
  const pb = new PartBuilder();
  pb.box([0.1, 0.1, 0.15], [0, 0, 0], color);
  for (let i = 0; i < 3; i++) pb.box([r * 0.45, r, 0.03], [0, 0, 0], color, { rot: [0.35, 0, (i * 2 * Math.PI) / 3] });
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3;
    pb.box([r * 0.4, r * 0.9, 0.025], [-Math.sin(a) * r * 0.5, Math.cos(a) * r * 0.5, 0], color, { rot: [0, 0.35, a] });
  }
  return m.part('propeller', pb.build('propeller'), pos);
}

/** Rudder blade as part `rudder` (rotation.y), stock at `pos`, blade hanging below and aft. */
export function rudder(m: ModelBuilder, pos: Vec3, h: number, d: number, color: number) {
  const pb = new PartBuilder();
  pb.box([0.06, h, d], [0, -h / 2, d / 2], color);
  return m.part('rudder', pb.build('rudder'), pos);
}

// ------------------------------------------------------------------ fishing smack

const smack: KitEntry<{ boomRad: number }> = {
  id: 'vehicle_fishing_smack',
  name: 'Fishing smack',
  category: 'vehicle/water/work',
  variants: [{ id: 'reaching', name: 'Boom out', options: { boomRad: 0.7 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_fishing_smack', seed);
    const c = rng.pick<number>([PAL.paintNavy, VPAL.black, PAL.paintGreen, PAL.paintBarn]);
    const sail = rng.pick<number>([PAL.canvas, VPAL.canvasDirty, 0xc58a5a]);
    const m = new ModelBuilder('vehicle_fishing_smack');
    const b = new PartBuilder();
    const st: Station[] = [
      { z: -5.0, hb: 0, deck: 1.35, keel: 0.4 },
      { z: -4.0, hb: 1.15, deck: 1.08, keel: -0.95 },
      { z: -1.5, hb: 1.6, deck: 0.95, keel: -1.25 },
      { z: 1.5, hb: 1.55, deck: 0.95, keel: -1.25 },
      { z: 4.0, hb: 1.2, deck: 1.0, keel: -0.95 },
      { z: 4.8, hb: 0.9, deck: 1.06, keel: -0.45 },
    ];
    hull(b, st, c, { shape: 'vee', deckColor: PAL.woodPale, bottom: PAL.paintRed, bootY: -0.05 });
    sheerLine(b, st, PAL.paintCream, 0.1, 0.22);
    // hatch, cuddy, bowsprit
    b.box([1.2, 0.25, 1.4], [0, 1.08, 0.6], PAL.woodHoney);
    b.box([1.6, 0.5, 1.6], [0, 1.2, -3.0], PAL.woodHoney);
    b.box([1.7, 0.06, 1.7], [0, 1.47, -3.0], PAL.woodDark);
    beam(b, [0, 1.3, -4.8], [0, 1.45, -6.4], 0.12, PAL.woodPale);
    // mast and jib
    const mz = -1.9;
    b.prism(0.12, 9.6, 6, [0, 0.95 + 4.8, mz], PAL.woodPale, { radiusTop: 0.07 });
    face2(b, [[0, 9.6, mz - 0.1], [0, 1.6, -6.3], [0, 1.7, -3.0]], [1, 0, 0], sail);
    m.anchor('mast', [0, 0.95, mz]);
    m.anchor('masthead', [0, 10.5, mz]);
    // the boom, carrying the gaff mainsail; rotation.y swings it
    const bm = new PartBuilder();
    beam(bm, [0, 0, 0.1], [0, 0, 5.6], 0.1, PAL.woodPale);
    beam(bm, [0, 5.0, 0.15], [0, 6.9, 4.5], 0.08, PAL.woodPale);
    face2(bm, [[0, 0.08, 0.15], [0, 0.08, 5.5], [0, 6.85, 4.45], [0, 5.0, 0.15]], [1, 0, 0], sail);
    const boom = m.part('boom', bm.build('boom'), [0, 2.1, mz]);
    boom.rotation.y = options.boomRad ?? 0;
    // tiller and rudder: one part, rotation.y steers
    const tl = new PartBuilder();
    beam(tl, [0, 0.1, 0], [0, 0.25, -1.4], 0.08, PAL.woodHoney);
    tl.box([0.08, 1.9, 0.7], [0, -0.85, 0.35], c);
    m.part('tiller', tl.build('tiller'), [0, 1.0, 4.82]);
    m.anchor('tiller', [0, 1.3, 3.45]);
    m.anchor('seat_driver', [0.5, 0.98, 3.6]);
    m.anchor('seat_1', [-0.6, 0.98, 1.8]);
    m.anchor('seat_2', [0.6, 0.98, -0.6]);
    m.anchor('mooring_fore', [0, 1.4, -4.9]);
    m.anchor('mooring_aft', [0, 1.15, 4.7]);
    m.anchor('cargo', [0, 0.6, 0.6]);
    m.anchor('nets', [-0.9, 0.98, 2.4]);
    b.box([0.7, 0.3, 0.9], [-0.8, 1.1, 2.4], 0x6d6a4c); // a heap of net
    lanternGeo(b, [0, 1.65, -2.95]);
    m.anchor('lantern', [0, 1.65, -2.95]);
    boxCol(m, [-1.55, -1.2, -4.0], [1.55, 0.95, 4.0], 'floor');
    for (const s of [-1, 1]) boxCol(m, [s > 0 ? 1.45 : -1.6, 0.95, -4.0], [s > 0 ? 1.6 : -1.45, 1.2, 4.0], 'cover_low');
    boxCol(m, [-0.8, 0.95, -3.8], [0.8, 1.5, -2.2], 'cover_low');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'fishing_smack', team_size: 0, cargo_capacity_kg: 6000, ...boatMeta(st), freeboard_m: 0.95, propulsion: 'sail (gaff main and jib)', crew: 3 });
  },
};

// ------------------------------------------------------------------ steam launch

const launch: KitEntry<Record<string, never>> = {
  id: 'vehicle_steam_launch',
  name: 'Steam launch',
  category: 'vehicle/water/work',
  build(_o = {}, seed = 1) {
    const rng = vrng('vehicle_steam_launch', seed);
    const c = rng.pick<number>([PAL.paintWhite, PAL.paintNavy, VPAL.coachGreen, PAL.paintCream]);
    const canopy = rng.pick<number>([PAL.paintCream, PAL.paintRed, PAL.paintWhite]);
    const m = new ModelBuilder('vehicle_steam_launch');
    const b = new PartBuilder();
    const st: Station[] = [
      { z: -4.5, hb: 0, deck: 1.0, keel: 0.25 },
      { z: -3.6, hb: 0.72, deck: 0.86, keel: -0.45 },
      { z: -1.5, hb: 1.0, deck: 0.78, keel: -0.62 },
      { z: 1.5, hb: 1.0, deck: 0.76, keel: -0.62 },
      { z: 3.6, hb: 0.78, deck: 0.78, keel: -0.45 },
      { z: 4.5, hb: 0, deck: 0.86, keel: 0.1 },
    ];
    hull(b, st, c, { open: true, inner: PAL.woodHoney, bottom: PAL.paintRed, bootY: -0.02 });
    sheerLine(b, st, PAL.woodHoney, 0.08, 0.06);
    b.box([1.6, 0.04, 7.0], [0, 0.0, 0], shade(PAL.woodHoney, -0.15)); // sole boards
    b.box([1.4, 0.06, 1.2], [0, 0.82, -3.7], PAL.woodHoney); // foredeck
    // boiler and the tall funnel
    b.prism(0.36, 1.3, 8, [0, 0.65, -1.1], PAL.ironDark, { capColor: PAL.iron });
    b.prism(0.37, 0.08, 8, [0, 1.0, -1.1], PAL.brass);
    b.prism(0.12, 2.3, 8, [0, 2.45, -1.1], rng.pick<number>([PAL.brass, PAL.ironDark, PAL.copper]));
    b.prism(0.16, 0.12, 8, [0, 3.6, -1.1], PAL.ironDark);
    m.anchor('smoke', [0, 3.7, -1.1]);
    m.anchor('whistle', [0.2, 2.2, -1.1]);
    // benches round the cockpit and a striped canopy on six posts
    const benchC = PAL.woodHoney;
    for (const s of [-1, 1]) b.box([0.4, 0.06, 3.0], [s * 0.7, 0.42, 1.5], benchC);
    b.box([1.2, 0.06, 0.4], [0, 0.42, 3.15], benchC);
    for (let i = 0; i < 6; i++) {
      const s = i % 2 ? 1 : -1;
      m.anchor(`seat_${i + 1}`, [s * 0.7, 0.45, 0.4 + Math.floor(i / 2) * 1.0], [0, -s * Math.PI / 2, 0]);
    }
    const ty = 2.25;
    for (const s of [-1, 1]) for (const z of [-0.2, 1.4, 2.9]) b.box([0.04, ty - 0.8, 0.04], [s * 0.85, (ty + 0.8) / 2, z], PAL.brass);
    b.box([2.0, 0.05, 3.6], [0, ty, 1.35], canopy);
    for (let i = 0; i < 4; i++) b.box([2.02, 0.08, 0.3], [0, ty, -0.3 + i * 1.1], shade(canopy === PAL.paintRed ? PAL.paintCream : PAL.paintRed, 0));
    // wheel forward of the boiler, propeller and rudder
    b.box([0.1, 0.9, 0.1], [0, 0.45, -2.3], PAL.woodHoney);
    b.prism(0.28, 0.04, 8, [0, 0.95, -2.18], PAL.woodHoney, { rot: [Math.PI / 2, 0, 0] });
    m.anchor('seat_driver', [0, 0.25, -1.8], [0, 0, 0]);
    m.anchor('wheelhouse', [0, 0.95, -2.18]);
    propeller(m, [0, -0.35, 3.95], 0.36);
    rudder(m, [0, 0.0, 4.3], 0.6, 0.35, c);
    m.anchor('tiller', [0, 0.95, -2.18]);
    m.anchor('mooring_fore', [0, 1.0, -4.4]);
    m.anchor('mooring_aft', [0, 0.9, 4.4]);
    m.anchor('cargo', [0, 0.05, 2.0]);
    lanternGeo(b, [0, 1.0, -3.9]);
    m.anchor('lantern', [0, 1.0, -3.9]);
    boxCol(m, [-0.9, -0.6, -3.6], [0.9, 0.02, 3.6], 'floor');
    for (const s of [-1, 1]) boxCol(m, [s > 0 ? 0.9 : -1.0, -0.2, -3.6], [s > 0 ? 1.0 : -0.9, 0.78, 3.6], 'cover_low');
    boxCol(m, [-1.0, ty - 0.03, -0.45], [1.0, ty + 0.03, 3.15], 'roof');
    boxCol(m, [-0.37, 0.0, -1.47], [0.37, 1.3, -0.73], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'steam_launch', team_size: 0, cargo_capacity_kg: 900, ...boatMeta(st), freeboard_m: 0.76, propulsion: 'steam, screw', top_speed_mps: 4.5 });
  },
};

// ------------------------------------------------------------------ tugboat

const tug: KitEntry<{ name: string }> = {
  id: 'vehicle_tugboat',
  name: 'Tugboat',
  category: 'vehicle/water/work',
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_tugboat', seed);
    const hullC = rng.pick<number>([VPAL.black, PAL.paintNavy, PAL.paintGreen]);
    const house = rng.pick<number>([PAL.paintCream, PAL.paintWhite, PAL.paintMustard]);
    const band = rng.pick<number>([PAL.paintRed, PAL.paintMustard, PAL.paintBlue]);
    const m = new ModelBuilder('vehicle_tugboat');
    const b = new PartBuilder();
    const st: Station[] = [
      { z: -8.0, hb: 0, deck: 2.5, keel: 0.4 },
      { z: -6.5, hb: 1.9, deck: 2.05, keel: -1.6 },
      { z: -3.0, hb: 2.5, deck: 1.65, keel: -2.0 },
      { z: 3.0, hb: 2.5, deck: 1.45, keel: -2.0 },
      { z: 6.5, hb: 2.0, deck: 1.45, keel: -1.4 },
      { z: 8.0, hb: 1.35, deck: 1.5, keel: -0.6 },
    ];
    hull(b, st, hullC, { deckColor: PAL.woodHoney, bottom: PAL.paintRed, bootY: 0.0, shape: 'round' });
    sheerLine(b, st, house, 0.12, 0.3);
    // rope fenders and the bow pudding
    for (const s of [-1, 1]) for (const z of [-4, -1.5, 1, 3.5]) b.box([0.16, 0.5, 0.35], [s * 2.55, 1.0, z], PAL.rope);
    b.box([0.6, 0.4, 0.35], [0, 2.3, -7.9], PAL.rope);
    // deckhouse, wheelhouse, funnel
    const dy = 1.55, dz0 = -3.5, dz1 = 2.8, dw = 3.0;
    b.box([dw, 2.0, dz1 - dz0], [0, dy + 1.0, (dz0 + dz1) / 2], house);
    b.box([dw + 0.2, 0.1, dz1 - dz0 + 0.2], [0, dy + 2.05, (dz0 + dz1) / 2], shade(house, -0.4));
    for (const s of [-1, 1]) {
      for (const z of [-2.5, -1.0, 0.5, 2.0]) face(b, [[s * (dw / 2 + 0.005), dy + 1.0, z - 0.3], [s * (dw / 2 + 0.005), dy + 1.0, z + 0.3], [s * (dw / 2 + 0.005), dy + 1.6, z + 0.3], [s * (dw / 2 + 0.005), dy + 1.6, z - 0.3]], [s, 0, 0], PAL.glassDark);
      b.box([0.02, 0.9, 0.7], [s * (dw / 2 + 0.01), dy + 0.45, 2.3], shade(house, -0.3)); // doors
    }
    const wy = dy + 2.1, wz0 = -3.4, wz1 = -1.3, ww = 2.4, WH = 2.2;
    b.box([ww, WH, wz1 - wz0], [0, wy + WH / 2, (wz0 + wz1) / 2], house);
    face(b, [[-ww / 2 + 0.15, wy + 1.15, wz0 - 0.005], [ww / 2 - 0.15, wy + 1.15, wz0 - 0.005], [ww / 2 - 0.15, wy + 1.95, wz0 - 0.005], [-ww / 2 + 0.15, wy + 1.95, wz0 - 0.005]], [0, 0, -1], PAL.glass);
    for (const s of [-1, 1]) face(b, [[s * (ww / 2 + 0.005), wy + 1.15, wz0 + 0.3], [s * (ww / 2 + 0.005), wy + 1.15, wz1 - 0.3], [s * (ww / 2 + 0.005), wy + 1.95, wz1 - 0.3], [s * (ww / 2 + 0.005), wy + 1.95, wz0 + 0.3]], [s, 0, 0], PAL.glass);
    b.box([ww + 0.4, 0.12, wz1 - wz0 + 0.4], [0, wy + WH + 0.06, (wz0 + wz1) / 2], shade(house, -0.4));
    const nm = (options.name ?? rng.pick(['PERSISTENT', 'STUBBORN', 'NUDGE', 'BIG LUNK'])).toUpperCase();
    b.box([1.6, 0.3, 0.04], [0, wy + WH + 0.3, wz0 + 0.02], PAL.paintCream);
    sideText(b, nm, 1, ww / 2, wy + 0.4, (wz0 + wz1) / 2, 0.2, shade(hullC, 0.1), 1.8);
    sideText(b, nm, -1, ww / 2, wy + 0.4, (wz0 + wz1) / 2, 0.2, shade(hullC, 0.1), 1.8);
    b.prism(0.6, 4.2, 10, [0, dy + 2.0 + 2.1, 0.2], VPAL.black);
    b.prism(0.62, 0.8, 10, [0, dy + 2.0 + 2.4, 0.2], band);
    m.anchor('smoke', [0, dy + 6.3, 0.2]);
    b.prism(0.08, 0.6, 6, [0.5, wy + WH + 0.3, -0.4], PAL.brass);
    m.anchor('whistle', [0.5, wy + WH + 0.6, -0.4]);
    // lifebuoys, towing bitt, mast with lamp
    for (const s of [-1, 1]) b.prism(0.32, 0.08, 8, [s * (dw / 2 + 0.05), dy + 1.3, 1.25], PAL.paintRed, { rot: [0, 0, Math.PI / 2] });
    b.box([0.8, 0.6, 0.3], [0, 1.75, 5.3], PAL.ironDark);
    b.box([1.2, 0.15, 0.15], [0, 2.0, 5.3], PAL.ironDark);
    m.anchor('tow', [0, 2.0, 5.3]);
    b.prism(0.07, 3.0, 6, [0, wy + WH + 1.6, -2.6], PAL.woodPale);
    lanternGeo(b, [0, wy + WH + 1.2, -2.75]);
    m.anchor('lantern', [0, wy + WH + 1.2, -2.75]);
    m.anchor('mast', [0, wy + WH + 0.1, -2.6]);
    // working gear
    propeller(m, [0, -1.25, 7.0], 0.9);
    rudder(m, [0, -0.6, 7.5], 1.3, 0.8, hullC);
    m.anchor('wheelhouse', [0, wy + 0.05, -2.2]);
    m.anchor('seat_driver', [0, wy + 0.05, -2.4], [0, 0, 0]);
    m.anchor('seat_1', [0.7, wy + 0.05, -1.7]);
    m.anchor('tiller', [0, wy + 1.0, -3.0]);
    m.anchor('bridge', [0, wy + 0.05, -2.2]);
    m.anchor('mooring_fore', [0, 2.4, -7.6]);
    m.anchor('mooring_aft', [0, 1.6, 7.6]);
    m.anchor('cargo', [0, 1.5, 4.0]);
    boxCol(m, [-2.4, -1.0, -6.4], [2.4, 1.5, 7.5], 'floor');
    boxCol(m, [-dw / 2, dy, dz0], [dw / 2, dy + 2.0, dz1], 'cover_high');
    boxCol(m, [-ww / 2 - 0.2, wy + WH, wz0 - 0.2], [ww / 2 + 0.2, wy + WH + 0.12, wz1 + 0.2], 'roof');
    boxCol(m, [-ww / 2, wy, wz0], [ww / 2, wy + WH, wz1], 'wall');
    for (const s of [-1, 1]) boxCol(m, [s > 0 ? 2.38 : -2.53, 1.45, -6.0], [s > 0 ? 2.53 : -2.38, 1.8, 7.0], 'cover_low');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'tugboat', team_size: 0, cargo_capacity_kg: 2000, ...boatMeta(st), freeboard_m: 1.45, propulsion: 'steam, screw', bollard_pull_kg: 9000, crew: 4 });
  },
};

export const workBoatEntries: KitEntry<any>[] = [smack, launch, tug];
