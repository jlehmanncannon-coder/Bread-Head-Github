import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { VPAL, beam, boxCol, face, face2, finishVehicle, hull, lanternGeo, lightRail, sheerLine, sideText, vrng } from './lib';
import type { Station } from './lib';
import { boatMeta } from './boats';
import { propeller } from './workboats';
import { vText } from './text';

/**
 * Coastal passenger steamship: the future route out of Grand Terminus to another city.
 * Walkable main deck (y 4.5) and promenade deck (y 7.3), bridge above (y 9.9).
 */
const MAIN = 4.5, PROM = 7.3, BRIDGE = 9.9;

interface ShipOpts { name: string; gangwayDown: boolean }

const steamship: KitEntry<ShipOpts> = {
  id: 'vehicle_coastal_steamship',
  name: 'Coastal steamship',
  category: 'vehicle/water/steamer',
  tags: ['travel', 'big_city_route', 'walkable'],
  variants: [{ id: 'gangway_down', name: 'Gangway lowered', options: { gangwayDown: true } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_coastal_steamship', seed);
    const hullC = rng.pick<number>([VPAL.black, PAL.paintNavy, 0x3a3a3a]);
    const house = rng.pick<number>([PAL.paintWhite, PAL.paintCream]);
    const funnelC = rng.pick<number>([PAL.paintMustard, PAL.paintRed, PAL.woodHoney]);
    const band = rng.pick<number>([PAL.paintRed, PAL.paintNavy, PAL.paintGreen]);
    const name = (options.name ?? 'CORMORANT').toUpperCase();
    const m = new ModelBuilder('vehicle_coastal_steamship');
    const b = new PartBuilder();
    const deckC = PAL.woodPale;

    // ------------------------------------------------------------ hull
    const st: Station[] = [
      { z: -32, hb: 0, deck: 6.2, keel: 0.8 },
      { z: -27, hb: 3.7, deck: 5.3, keel: -3.6 },
      { z: -17, hb: 5.0, deck: 4.7, keel: -4.0 },
      { z: 16, hb: 5.0, deck: 4.5, keel: -4.0 },
      { z: 27, hb: 4.1, deck: 4.7, keel: -3.4 },
      { z: 31.5, hb: 2.6, deck: 5.0, keel: -0.8 },
    ];
    hull(b, st, hullC, { deckColor: deckC, bottom: PAL.paintRed, bootY: 0.0 });
    sheerLine(b, st, house, 0.15, 0.9);
    for (const s of [-1, 1] as const) {
      sideText(b, name, s, 5.08, 5.1, -14.5, 0.5, hullC, 4.4);
      b.box([0.4, 0.4, 0.8], [s * 3.6, 3.5, -27.5], PAL.ironDark); // ship's anchors at the hawse
    }
    vText(b, name, { height: 0.5, center: [0, 4.0, 31.56], color: house, facing: 'back', maxWidth: 4.4 });
    vText(b, 'GRAND TERMINUS', { height: 0.3, center: [0, 3.35, 31.4], color: house, facing: 'back', maxWidth: 4.0 });
    // hatches, winches and bollards on the main deck
    for (const z of [-20, 22]) {
      b.box([4.0, 0.7, 4.0], [0, MAIN + 0.35, z], shade(deckC, -0.3));
      b.box([4.2, 0.08, 4.2], [0, MAIN + 0.72, z], VPAL.tarp);
      b.box([1.0, 0.8, 0.8], [0, MAIN + 0.4, z + (z < 0 ? 3.2 : -3.2)], PAL.ironDark);
      boxCol(m, [-2.0, MAIN, z - 2.0], [2.0, MAIN + 0.76, z + 2.0], 'cover_low');
    }
    m.anchor('cargo', [0, MAIN + 0.76, -20]);
    m.anchor('cargo_aft', [0, MAIN + 0.76, 22]);
    for (const [nm, z] of [['mooring_fore', -28.5], ['mooring_aft', 28.5]] as const) {
      for (const s of [-1, 1]) b.prism(0.22, 0.6, 6, [s * 2.6, (z < 0 ? 5.2 : 4.7) + 0.3, z], PAL.ironDark);
      m.anchor(nm, [-2.6, z < 0 ? 5.7 : 5.2, z]);
    }
    // main deck bulwark rails
    const rail = (a: Vec3, c: Vec3, h = 1.0) => {
      lightRail(b, a, c, h, house, 2.4, 0.07);
      boxCol(m, [Math.min(a[0], c[0]) - 0.05, Math.min(a[1], c[1]), Math.min(a[2], c[2]) - 0.05], [Math.max(a[0], c[0]) + 0.05, Math.max(a[1], c[1]) + h + 0.05, Math.max(a[2], c[2]) + 0.05], 'cover_low');
    };

    // ------------------------------------------------------------ deckhouse (main deck) and promenade deck
    const hz0 = -13, hz1 = 15, hx = 3.6;
    b.box([2 * hx, PROM - MAIN - 0.2, hz1 - hz0], [0, (MAIN + PROM - 0.2) / 2, (hz0 + hz1) / 2], house);
    for (const s of [-1, 1]) {
      const x = s * (hx + 0.005);
      for (let i = 0; i < 12; i++) {
        const z = hz0 + 1.2 + i * 2.25;
        if (i === 5) {
          face(b, [[x, MAIN, z - 0.5], [x, MAIN, z + 0.5], [x, MAIN + 2.1, z + 0.5], [x, MAIN + 2.1, z - 0.5]], [s, 0, 0], shade(PAL.woodDark, 0.1));
          continue;
        }
        face(b, [[x, MAIN + 1.2, z - 0.35], [x, MAIN + 1.2, z + 0.35], [x, MAIN + 1.9, z + 0.35], [x, MAIN + 1.9, z - 0.35]], [s, 0, 0], PAL.glassDark);
      }
      boxCol(m, [s > 0 ? hx - 0.2 : -hx, MAIN, hz0], [s > 0 ? hx : -hx + 0.2, PROM - 0.2, hz1], 'cover_high');
    }
    boxCol(m, [-hx, MAIN, hz0], [hx, PROM - 0.2, hz0 + 0.2], 'wall');
    boxCol(m, [-hx, MAIN, hz1 - 0.2], [hx, PROM - 0.2, hz1], 'wall');
    m.anchor('door_saloon_l', [-hx - 0.4, MAIN, hz0 + 1.2 + 5 * 2.25], [0, -Math.PI / 2, 0]);
    m.anchor('door_saloon_r', [hx + 0.4, MAIN, hz0 + 1.2 + 5 * 2.25], [0, Math.PI / 2, 0]);
    // promenade deck slab overhanging the house, with rails and benches
    const pz0 = -15, pz1 = 18, px = 4.9;
    b.box([2 * px, 0.2, pz1 - pz0], [0, PROM - 0.1, (pz0 + pz1) / 2], deckC, { faceColors: [house, house, undefined, house, house, house] });
    boxCol(m, [-px, PROM - 0.2, pz0], [px, PROM, pz1], 'floor');
    for (const s of [-1, 1]) for (let i = 0; i <= 8; i++) b.box([0.14, PROM - MAIN - 0.2, 0.14], [s * (px - 0.2), (MAIN + PROM - 0.2) / 2, pz0 + 0.3 + i * ((pz1 - pz0 - 0.6) / 8)], house);
    for (const s of [-1, 1]) rail([s * (px - 0.05), PROM, pz0 + 0.05], [s * (px - 0.05), PROM, pz1 - 0.05]);
    rail([-px + 0.05, PROM, pz0 + 0.05], [px - 0.05, PROM, pz0 + 0.05]);
    rail([-px + 0.05, PROM, pz1 - 0.05], [-1.6, PROM, pz1 - 0.05]);
    rail([1.6, PROM, pz1 - 0.05], [px - 0.05, PROM, pz1 - 0.05]);
    let seat = 1;
    for (const s of [-1, 1]) for (const z of [3.0, 9.0]) {
      b.box([0.5, 0.08, 1.8], [s * 3.0, PROM + 0.45, z], PAL.woodHoney);
      b.box([0.08, 0.45, 1.8], [s * 3.3, PROM + 0.7, z], PAL.woodHoney);
      for (const dz of [-0.45, 0.45]) m.anchor(`seat_${seat++}`, [s * 3.0, PROM + 0.49, z + dz], [0, s * Math.PI / 2, 0]);
    }
    // stairs from the main deck up to the promenade, at the aft end (centre)
    {
      const zBot = 21.5, zTop = pz1 - 0.1, w = 2.8;
      const n = 11, rise = (PROM - MAIN) / n, run = (zTop - zBot) / n;
      for (let i = 0; i < n; i++) b.box([w, 0.06, Math.abs(run) + 0.04], [0, MAIN + (i + 1) * rise - 0.03, zBot + (i + 0.5) * run], deckC);
      for (const s of [-1, 1]) beam(b, [s * (w / 2 + 0.05), MAIN + 1.0, zBot], [s * (w / 2 + 0.05), PROM + 1.0, zTop], 0.07, house);
      m.collider([0, (MAIN + PROM) / 2, (zBot + zTop) / 2], [w, PROM - MAIN, zBot - zTop], 'stairs');
      m.anchor('stairs_bottom', [0, MAIN, zBot + 0.4], [0, 0, 0]);
      m.anchor('stairs_top', [0, PROM, zTop - 0.4], [0, 0, 0]);
    }

    // ------------------------------------------------------------ upper house, bridge and wings
    const uz0 = -12.5, uz1 = 3, ux = 2.6;
    b.box([2 * ux, BRIDGE - PROM - 0.15, uz1 - uz0], [0, (PROM + BRIDGE - 0.15) / 2, (uz0 + uz1) / 2], house);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) face(b, [[s * (ux + 0.005), PROM + 0.9, uz0 + 1.5 + i * 2.4], [s * (ux + 0.005), PROM + 0.9, uz0 + 2.2 + i * 2.4], [s * (ux + 0.005), PROM + 1.6, uz0 + 2.2 + i * 2.4], [s * (ux + 0.005), PROM + 1.6, uz0 + 1.5 + i * 2.4]], [s, 0, 0], PAL.glassDark);
    boxCol(m, [-ux, PROM, uz0], [ux, BRIDGE - 0.15, uz1], 'cover_high');
    b.box([2 * px, 0.15, 3.6], [0, BRIDGE - 0.075, -11.0], deckC, { faceColors: [house, house, undefined, house, house, house] });
    boxCol(m, [-px, BRIDGE - 0.15, -12.8], [px, BRIDGE, -9.2], 'floor');
    for (const s of [-1, 1]) rail([s * (px - 0.05), BRIDGE, -12.75], [s * (px - 0.05), BRIDGE, -9.25], 1.1);
    rail([-px + 0.05, BRIDGE, -12.75], [px - 0.05, BRIDGE, -12.75], 1.1);
    const wx = 2.0, wz0 = -12.4, wz1 = -9.6, wy1 = BRIDGE + 2.3;
    b.box([2 * wx, 1.0, wz1 - wz0], [0, BRIDGE + 0.5, (wz0 + wz1) / 2], house);
    for (const s of [-1, 1]) for (const z of [wz0, wz1]) b.box([0.12, 1.3, 0.12], [s * (wx - 0.06), BRIDGE + 1.65, z], house);
    face2(b, [[-wx + 0.1, BRIDGE + 1.0, wz0], [wx - 0.1, BRIDGE + 1.0, wz0], [wx - 0.1, wy1 - 0.1, wz0], [-wx + 0.1, wy1 - 0.1, wz0]], [0, 0, -1], PAL.glass, PAL.glassDark);
    for (const s of [-1, 1]) face2(b, [[s * wx, BRIDGE + 1.0, wz0 + 0.1], [s * wx, BRIDGE + 1.0, wz1 - 0.1], [s * wx, wy1 - 0.1, wz1 - 0.1], [s * wx, wy1 - 0.1, wz0 + 0.1]], [s, 0, 0], PAL.glass, PAL.glassDark);
    b.box([2 * wx, wy1 - BRIDGE - 1.0, 0.1], [0, (BRIDGE + 1.0 + wy1) / 2, wz1], house);
    b.box([2 * wx + 0.6, 0.15, wz1 - wz0 + 0.6], [0, wy1 + 0.075, (wz0 + wz1) / 2], shade(house, -0.25));
    b.prism(0.45, 0.06, 10, [0, BRIDGE + 1.3, wz0 + 0.6], PAL.woodRed, { rot: [Math.PI / 2, 0, 0] });
    m.anchor('bridge', [0, BRIDGE, (wz0 + wz1) / 2]);
    m.anchor('seat_driver', [0, BRIDGE, wz0 + 1.2], [0, 0, 0]);
    m.anchor('tiller', [0, BRIDGE + 1.3, wz0 + 0.6]);
    m.anchor('wheelhouse', [0, BRIDGE, (wz0 + wz1) / 2]);
    boxCol(m, [-wx, BRIDGE, wz0], [wx, wy1, wz1], 'wall');
    boxCol(m, [-wx - 0.3, wy1, wz0 - 0.3], [wx + 0.3, wy1 + 0.15, wz1 + 0.3], 'roof');
    lanternGeo(b, [0, wy1 + 0.3, wz0 + 0.2]);
    m.anchor('lantern', [0, wy1 + 0.3, wz0 + 0.2]);
    m.anchor('whistle', [0, 16.0, -3.2]);

    // ------------------------------------------------------------ funnel, masts, rigging
    const fz = -3.0, ftop = 17.5;
    b.prism(1.35, ftop - BRIDGE, 10, [0, (BRIDGE + ftop) / 2, fz], funnelC, { rot: [0.06, 0, 0] });
    b.prism(1.37, 0.9, 10, [0, ftop - 0.7, fz + 0.45], VPAL.black, { rot: [0.06, 0, 0] });
    b.prism(1.37, 0.6, 10, [0, ftop - 2.4, fz + 0.35], band, { rot: [0.06, 0, 0] });
    b.prism(0.12, 1.4, 6, [0, 16.0 - 0.7, -3.2 - 1.3], PAL.brass);
    m.anchor('smoke', [0, ftop + 0.2, fz + 0.5]);
    boxCol(m, [-1.35, BRIDGE, fz - 1.35], [1.35, ftop, fz + 1.35], 'prop');
    for (const [z, h] of [[-24, 24], [22, 21]] as const) {
      const y0 = z < 0 ? 5.0 : MAIN;
      b.prism(0.28, h, 8, [0, y0 + h / 2, z], PAL.woodHoney, { radiusTop: 0.14 });
      b.box([5.0, 0.2, 0.2], [0, y0 + h * 0.62, z], PAL.woodHoney);
      beam(b, [0, y0 + 1.6, z], [0, y0 + 3.2, z + (z < 0 ? 6.0 : -6.0)], 0.18, PAL.woodHoney); // cargo boom
      for (const s of [-1, 1]) beam(b, [0, y0 + h * 0.85, z], [s * 4.6, MAIN + 0.9, z + 1.0], 0.04, PAL.rope);
      beam(b, [0, y0 + h, z], [0, BRIDGE + 4.0, z < 0 ? -12.0 : 15.0], 0.04, PAL.rope);
      boxCol(m, [-0.3, y0, z - 0.3], [0.3, y0 + h, z + 0.3], 'prop');
    }
    m.anchor('mast', [0, 5.0, -24]);
    m.anchor('masthead', [0, 29.0, -24]);
    face2(b, [[0, 28.8, -24], [0, 28.8, -22.6], [0, 28.0, -22.6], [0, 28.0, -24]], [1, 0, 0], band);

    // ------------------------------------------------------------ lifeboats on davits (parts, lower on rotation/position)
    const lbSt: Station[] = [
      { z: -3.0, hb: 0, deck: 0.45, keel: -0.3 },
      { z: -2.0, hb: 0.8, deck: 0.35, keel: -0.5 },
      { z: 2.0, hb: 0.8, deck: 0.35, keel: -0.5 },
      { z: 3.0, hb: 0, deck: 0.45, keel: -0.3 },
    ];
    let n = 1;
    for (const s of [-1, 1]) for (const z of [-6.5, 10.5]) {
      const x = s * 4.2, y = PROM + 1.6;
      const lb = new PartBuilder();
      hull(lb, lbSt, PAL.paintWhite, { open: true, inner: PAL.woodHoney });
      lb.box([1.4, 0.05, 0.3], [0, 0.2, 0], PAL.woodHoney);
      lb.box([1.7, 0.12, 6.2], [0, 0.5, 0], VPAL.canvasWhite); // cover
      m.part(`lifeboat_${n}`, lb.build(`lifeboat_${n}`), [x, y, z]);
      m.anchor(`lifeboat_${n}`, [x, y, z]);
      for (const dz of [-2.6, 2.6]) {
        beam(b, [s * 4.5, PROM, z + dz], [s * 4.5, PROM + 2.6, z + dz], 0.14, house);
        beam(b, [s * 4.5, PROM + 2.6, z + dz], [x, PROM + 2.9, z + dz], 0.12, house);
        beam(b, [x, PROM + 2.9, z + dz], [x, y + 0.5, z + dz], 0.03, PAL.rope);
      }
      boxCol(m, [x - 0.8, y - 0.5, z - 3.0], [x + 0.8, y + 0.56, z + 3.0], 'prop');
      n++;
    }

    // ------------------------------------------------------------ gangway (accommodation ladder) on the port side
    const gz = 4.0;
    const gw = new PartBuilder();
    const gl = 6.0;
    gw.box([0.9, 0.1, gl], [0, 0, gl / 2], PAL.woodHoney);
    for (const sx of [-1, 1]) {
      gw.box([0.05, 0.05, gl], [sx * 0.45, 0.9, gl / 2], house);
      for (let i = 0; i < 4; i++) gw.box([0.04, 0.9, 0.04], [sx * 0.45, 0.45, 0.3 + i * (gl - 0.6) / 3], house);
    }
    const gp = m.part('gangway', gw.build('gangway'), [-5.25, MAIN + 0.05, gz]);
    // stowed: slung fore-and-aft along the outside of the hull; down: swung out and sloping to a pier below
    gp.rotation.set(options.gangwayDown ? 0.38 : 0, options.gangwayDown ? -Math.PI / 2 : Math.PI, 0, 'YXZ');
    m.anchor('gangway', [-4.9, MAIN, gz], [0, -Math.PI / 2, 0]);
    // propeller, rudder
    propeller(m, [0, -2.4, 29.8], 1.6, PAL.brass);
    const rd = new PartBuilder();
    rd.box([0.14, 3.0, 1.6], [0, -1.5, 0.8], hullC);
    m.part('rudder', rd.build('rudder'), [0, -0.9, 30.6]);

    // hull colliders
    boxCol(m, [-5.0, -4.0, -27], [5.0, MAIN, 27], 'floor');
    for (const s of [-1, 1]) boxCol(m, [s > 0 ? 4.85 : -5.0, MAIN, -26], [s > 0 ? 5.0 : -4.85, MAIN + 0.9, 27], 'cover_low');

    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'coastal_steamship', team_size: 0, cargo_capacity_kg: 900000, ...boatMeta(st), freeboard_m: MAIN, propulsion: 'steam, single screw',
      deck_heights_m: { main: MAIN, promenade: PROM, bridge: BRIDGE }, passengers: 140, crew: 35, top_speed_mps: 6.5, boat_name: name,
      lifeboats: 4, route: 'Grand Terminus to the Big City',
    });
  },
};

export const steamshipEntries: KitEntry<any>[] = [steamship];
