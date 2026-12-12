import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { VPAL, beam, boxCol, face2, finishVehicle, hull, lanternGeo, lightRail, openBar, sideText, vrng, wheelGeo } from './lib';
import type { Station } from './lib';
import { boatMeta } from './boats';
import { vText } from './text';

/**
 * The stern-wheel riverboat: a floating gambling hall. Three walkable levels:
 *   main deck (y 1.02): boilers, cargo, the grand staircase forward, the landing stage (gangway) at the bow
 *   boiler deck (y 4.25): the saloon you can walk through (card tables, bar), promenades fore and aft
 *   hurricane deck (y 7.6): the texas cabin, the pilot house on top (y 9.95), stairs down at the stern
 * Paddle wheel at the stern is part `paddle_wheel` (rotation.x; negative = ahead).
 */

const MAIN = 1.02, BOIL = 4.25, HURR = 7.6, TEXAS = 9.95;
const HW = 5.4; // half width of the decks (guards overhang the hull)

/** Straight stair of boxes from a (bottom, front edge) to b (top, back edge), width w, along Z. */
function stair(pb: PartBuilder, x: number, zBot: number, yBot: number, zTop: number, yTop: number, w: number, color: number, side: number) {
  const n = Math.max(3, Math.round((yTop - yBot) / 0.26));
  const rise = (yTop - yBot) / n, run = (zTop - zBot) / n;
  for (let i = 0; i < n; i++) pb.box([w, 0.06, Math.abs(run) + 0.04], [x, yBot + (i + 1) * rise - 0.03, zBot + (i + 0.5) * run], color);
  for (const s of [-1, 1]) beam(pb, [x + s * (w / 2 + 0.04), yBot, zBot], [x + s * (w / 2 + 0.04), yTop, zTop], 0.08, side, 0.25);
  for (const s of [-1, 1]) beam(pb, [x + s * (w / 2 + 0.04), yBot + 0.95, zBot], [x + s * (w / 2 + 0.04), yTop + 0.95, zTop], 0.06, side);
}

interface RiverOpts { name: string; stageDown: boolean }

const riverboat: KitEntry<RiverOpts> = {
  id: 'vehicle_riverboat',
  name: 'Stern-wheel riverboat (floating gambling hall)',
  category: 'vehicle/water/steamer',
  tags: ['mission', 'gambling', 'walkable'],
  variants: [{ id: 'stage_down', name: 'Landing stage lowered', options: { stageDown: true } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_riverboat', seed);
    const white = rng.pick<number>([PAL.paintWhite, PAL.paintCream]);
    const trim = rng.pick<number>([PAL.paintRed, PAL.paintTeal, PAL.paintNavy, PAL.paintGreen]);
    const wheelC = rng.pick<number>([PAL.paintRed, PAL.paintBarn]);
    const name = (options.name ?? 'MISS FORTUNE').toUpperCase();
    const m = new ModelBuilder('vehicle_riverboat');
    const b = new PartBuilder();
    const deckC = PAL.woodHoney, dark = shade(white, -0.45);

    // ------------------------------------------------------------ hull and main deck
    const st: Station[] = [
      { z: -20, hb: 1.6, deck: 1.45, keel: 0.5 },
      { z: -17, hb: 4.7, deck: 1.1, keel: -1.1 },
      { z: -11, hb: 5.0, deck: 1.0, keel: -1.25 },
      { z: 16.5, hb: 5.0, deck: 1.0, keel: -1.25 },
      { z: 18, hb: 4.6, deck: 1.0, keel: -0.5 },
    ];
    hull(b, st, white, { shape: 'flat', deckColor: deckC, bottom: shade(trim, -0.3), bootY: 0.15 });
    b.box([2 * HW, 0.24, 34.5], [0, MAIN - 0.12, -0.25], deckC, { faceColors: [white, white, undefined, shade(deckC, -0.4), white, white] });
    b.box([2 * HW + 0.06, 0.12, 34.6], [0, MAIN - 0.26, -0.25], trim);
    // main-deck posts holding up the boiler deck
    for (const s of [-1, 1]) for (let i = 0; i <= 11; i++) {
      const z = -16 + i * 2.95;
      b.push([s * (HW - 0.15), (MAIN + BOIL) / 2 - 0.1, z]);
      openBar(b, 0.18, (BOIL - MAIN) / 2 - 0.1, 0.18, white);
      b.pop();
    }
    // boilers, fireboxes and cargo
    for (const s of [-1, 1]) {
      b.prism(0.65, 7.0, 10, [s * 1.9, 2.0, -7.5], PAL.iron, { rot: [Math.PI / 2, 0, 0], capColor: PAL.ironDark });
      b.box([1.5, 1.7, 0.9], [s * 1.9, 1.9, -11.4], PAL.brickRed);
    }
    m.anchor('firebox', [0, 1.6, -12.0]);
    const r = rng.fork('cargo');
    for (let i = 0; i < 6; i++) {
      const x = (i % 2 ? 1 : -1) * r.range(2.0, 3.6), z = 2 + Math.floor(i / 2) * 2.2;
      b.box([1.2, r.range(0.7, 1.1), 1.0], [x, MAIN + 0.45, z], r.pick<number>([PAL.canvas, PAL.woodPale, VPAL.canvasWhite]));
    }
    b.box([6.0, 2.6, 4.0], [0, MAIN + 1.3, 14.5], shade(white, -0.08)); // engine room
    b.box([1.2, 2.1, 0.05], [0, MAIN + 1.05, 12.48], dark);
    m.anchor('cargo', [2.5, MAIN, 4.0]);
    // bollards, jackstaff and flag at the bow
    for (const [nm, z] of [['mooring_fore', -18.4], ['mooring_aft', 16.8]] as const) {
      for (const s of [-1, 1]) b.prism(0.16, 0.5, 6, [s * 3.6, MAIN + 0.25, z], PAL.ironDark);
      m.anchor(nm, [-3.6, MAIN + 0.4, z]);
    }
    b.prism(0.08, 6.0, 6, [0, 1.45 + 3.0, -19.6], PAL.woodPale, { radiusTop: 0.05 });
    face2(b, [[0, 6.9, -19.6], [0, 6.9, -18.2], [0, 6.0, -18.2], [0, 6.0, -19.6]], [1, 0, 0], trim);
    m.anchor('mast', [0, 1.45, -19.6]);
    // the landing stage: a long gangway on a derrick at the bow; rotation.x lowers it
    b.prism(0.14, 8.0, 6, [0, MAIN + 4.0, -16.6], PAL.woodPale, { radiusTop: 0.1 });
    beam(b, [0, MAIN + 7.6, -16.6], [0, MAIN + 3.8, -23.4], 0.04, PAL.rope);
    const sg = new PartBuilder();
    const sL = 7.0;
    sg.box([1.6, 0.12, sL], [0, 0.06, -sL / 2], deckC);
    for (const s of [-1, 1]) {
      sg.box([0.06, 0.06, sL], [s * 0.78, 0.95, -sL / 2], white);
      for (let i = 0; i < 5; i++) sg.box([0.05, 0.9, 0.05], [s * 0.78, 0.5, -0.3 - i * (sL - 0.6) / 4], white);
    }
    const stage = m.part('gangway', sg.build('gangway'), [0, MAIN + 0.05, -17.6]);
    stage.rotation.x = options.stageDown ? 0 : 0.55; // stowed: hoisted on the derrick, tip up
    m.anchor('gangway', [0, MAIN, -17.6], [0, Math.PI, 0]);
    m.anchor('gangway_end', [0, 0.12, -sL], [0, Math.PI, 0], stage);

    // ------------------------------------------------------------ boiler deck: slab with the stairwell
    const bz0 = -16.5, bz1 = 16.5, stW = 1.5, swz0 = bz0, swz1 = -13.2;
    const slab = (x0: number, x1: number, z0: number, z1: number, y: number, c: number) => {
      b.box([x1 - x0, 0.22, z1 - z0], [(x0 + x1) / 2, y - 0.11, (z0 + z1) / 2], c, { faceColors: [white, white, undefined, shade(white, -0.15), white, white] });
      boxCol(m, [x0, y - 0.22, z0], [x1, y, z1], 'floor');
    };
    slab(-HW, HW, swz1, bz1, BOIL, deckC);
    slab(-HW, -stW, swz0, swz1, BOIL, deckC);
    slab(stW, HW, swz0, swz1, BOIL, deckC);
    b.box([2 * HW + 0.06, 0.16, bz1 - bz0 + 0.06], [0, BOIL - 0.3, 0], trim);
    stair(b, 0, -18.0, MAIN, swz1, BOIL, 2 * stW - 0.2, deckC, white);
    m.collider([0, (MAIN + BOIL) / 2, (-18.0 + swz1) / 2], [2 * stW - 0.2, BOIL - MAIN, swz1 + 18.0], 'stairs');
    m.anchor('stairs_main_bottom', [0, MAIN, -18.3], [0, Math.PI, 0]);
    m.anchor('stairs_main_top', [0, BOIL, swz1 + 0.3]);
    // boiler-deck railings (cover_low), open at the stairwell
    const rail = shade(white, -0.05);
    const railAt = (a: Vec3, c: Vec3) => {
      lightRail(b, a, c, 1.0, rail, 2.2);
      boxCol(m, [Math.min(a[0], c[0]) - 0.05, a[1], Math.min(a[2], c[2]) - 0.05], [Math.max(a[0], c[0]) + 0.05, a[1] + 1.05, Math.max(a[2], c[2]) + 0.05], 'cover_low');
    };
    for (const s of [-1, 1]) railAt([s * (HW - 0.06), BOIL, bz0 + 0.06], [s * (HW - 0.06), BOIL, bz1 - 0.06]);
    railAt([-HW + 0.06, BOIL, bz0 + 0.06], [-stW - 0.05, BOIL, bz0 + 0.06]);
    railAt([stW + 0.05, BOIL, bz0 + 0.06], [HW - 0.06, BOIL, bz0 + 0.06]);
    railAt([-HW + 0.06, BOIL, bz1 - 0.06], [HW - 0.06, BOIL, bz1 - 0.06]);
    for (const s of [-1, 1]) railAt([s * (stW + 0.04), BOIL, swz0 + 0.3], [s * (stW + 0.04), BOIL, swz1 - 0.05]);

    // ------------------------------------------------------------ the saloon (walk-through)
    const sz0 = -8.5, sz1 = 12.0, sx = 3.2, top = 7.38;
    const bands = { low: 5.25, high: 6.75 };
    const bays = 10, bay = (sz1 - sz0) / bays, doorBay = 5;
    for (const s of [-1, 1]) {
      const x = s * (sx - 0.06);
      b.box([0.12, top - bands.high, sz1 - sz0], [x, (bands.high + top) / 2, (sz0 + sz1) / 2], white);
      for (let i = 0; i < bays; i++) {
        const z0 = sz0 + i * bay, z1 = z0 + bay;
        if (i !== doorBay) {
          b.box([0.12, bands.low - BOIL, bay], [x, (BOIL + bands.low) / 2, (z0 + z1) / 2], white);
          face2(b, [[x, bands.low, z0 + 0.25], [x, bands.low, z1 - 0.25], [x, bands.high, z1 - 0.25], [x, bands.high, z0 + 0.25]], [s, 0, 0], PAL.glassLit, PAL.glass);
        }
        b.box([0.14, bands.high - BOIL, 0.5], [x, (BOIL + bands.high) / 2, z0], white);
      }
      b.box([0.14, bands.high - BOIL, 0.5], [x, (BOIL + bands.high) / 2, sz1], white);
      b.box([0.16, 0.1, sz1 - sz0], [x + s * 0.02, bands.low, (sz0 + sz1) / 2], trim);
      boxCol(m, [x - 0.06, BOIL, sz0], [x + 0.06, top, sz0 + doorBay * bay], 'wall');
      boxCol(m, [x - 0.06, BOIL, sz0 + (doorBay + 1) * bay], [x + 0.06, top, sz1], 'wall');
      boxCol(m, [x - 0.06, bands.high, sz0 + doorBay * bay], [x + 0.06, top, sz0 + (doorBay + 1) * bay], 'wall');
    }
    // end walls with wide double doorways
    for (const z of [sz0, sz1]) {
      for (const s of [-1, 1]) {
        b.box([sx - 0.9, top - BOIL, 0.12], [s * (0.9 + (sx - 0.9) / 2), (BOIL + top) / 2, z], white);
        boxCol(m, [s > 0 ? 0.9 : -sx, BOIL, z - 0.06], [s > 0 ? sx : -0.9, top, z + 0.06], 'wall');
      }
      b.box([1.8, top - 6.75, 0.12], [0, (6.75 + top) / 2, z], white);
      b.box([1.9, 0.3, 0.14], [0, 6.75, z], trim);
    }
    vText(b, 'SALOON', { height: 0.32, center: [0, 7.08, sz0 - 0.07], color: trim });
    // carpet, card tables with four stools each, the bar
    b.box([2 * sx - 0.24, 0.02, sz1 - sz0 - 0.12], [0, BOIL + 0.01, (sz0 + sz1) / 2], PAL.velvet);
    const felt = rng.pick<number>([PAL.paintGreen, 0x3d6b45]);
    const tables: Vec3[] = [];
    for (const z of [-6.0, -2.2, 5.6]) for (const x of [-1.6, 1.6]) tables.push([x, BOIL, z]);
    let seat = 1;
    tables.forEach((t, i) => {
      b.box([1.2, 0.06, 1.2], [t[0], t[1] + 0.76, t[2]], felt);
      b.box([0.14, 0.73, 0.14], [t[0], t[1] + 0.38, t[2]], PAL.woodDark);
      for (const [dx, dz, rot] of [[0, -0.85, 0], [0, 0.85, Math.PI], [-0.85, 0, -Math.PI / 2], [0.85, 0, Math.PI / 2]] as const) {
        b.box([0.42, 0.46, 0.42], [t[0] + dx, t[1] + 0.23, t[2] + dz], PAL.woodRed);
        m.anchor(`seat_${seat++}`, [t[0] + dx, t[1] + 0.46, t[2] + dz], [0, rot + Math.PI, 0]);
      }
      m.anchor(`card_table_${i + 1}`, [t[0], t[1] + 0.79, t[2]]);
      boxCol(m, [t[0] - 0.6, t[1], t[2] - 0.6], [t[0] + 0.6, t[1] + 0.79, t[2] + 0.6], 'cover_low');
    });
    b.box([4.2, 1.1, 0.6], [0, BOIL + 0.55, 10.4], PAL.woodRed);
    b.box([4.3, 0.06, 0.7], [0, BOIL + 1.12, 10.4], PAL.woodDark);
    b.box([5.6, 1.6, 0.3], [0, BOIL + 1.6, 11.7], PAL.woodDark);
    b.box([5.2, 0.3, 0.12], [0, BOIL + 1.7, 11.5], PAL.glassDark);
    m.anchor('bar', [0, BOIL + 1.15, 10.4]);
    m.anchor('bartender', [0, BOIL, 11.2], [0, 0, 0]);
    boxCol(m, [-2.1, BOIL, 10.1], [2.1, BOIL + 1.15, 10.7], 'cover_low');
    for (const z of [-4.0, 2.0, 8.0]) {
      b.prism(0.35, 0.3, 6, [0, top - 0.45, z], PAL.gold, { radiusTop: 0.15 });
      b.box([0.03, 0.3, 0.03], [0, top - 0.15, z], PAL.gold);
    }
    m.anchor('saloon', [0, BOIL, 0]);

    // ------------------------------------------------------------ hurricane deck, posts, stairs aft
    const hz0 = -10.0, hz1 = 16.5, hsx0 = 3.7, hsx1 = 5.2, hsz0 = 13.0;
    for (const s of [-1, 1]) for (let i = 0; i <= 9; i++) {
      const z = hz0 + 0.3 + i * ((hz1 - hz0 - 0.6) / 9);
      b.push([s * (HW - 0.15), (BOIL + HURR) / 2 - 0.1, z]);
      openBar(b, 0.14, (HURR - BOIL) / 2 - 0.1, 0.14, white);
      b.pop();
    }
    slab(-HW, HW, hz0, hsz0, HURR, shade(deckC, -0.1));
    slab(-HW, hsx0, hsz0, hz1, HURR, shade(deckC, -0.1));
    slab(hsx1, HW, hsz0, hz1, HURR, shade(deckC, -0.1));
    // gingerbread fascia under the hurricane deck edge
    for (const s of [-1, 1]) b.box([0.05, 0.3, hz1 - hz0], [s * (HW + 0.02), HURR - 0.35, (hz0 + hz1) / 2], trim);
    b.box([2 * HW, 0.3, 0.05], [0, HURR - 0.35, hz0 - 0.02], trim);
    stair(b, (hsx0 + hsx1) / 2, 16.2, BOIL, hsz0 + 0.1, HURR, hsx1 - hsx0 - 0.2, deckC, white);
    m.collider([(hsx0 + hsx1) / 2, (BOIL + HURR) / 2, (16.2 + hsz0) / 2], [hsx1 - hsx0 - 0.2, HURR - BOIL, 16.2 - hsz0], 'stairs');
    m.anchor('stairs_upper_bottom', [(hsx0 + hsx1) / 2, BOIL, 16.4], [0, 0, 0]);
    m.anchor('stairs_upper_top', [(hsx0 + hsx1) / 2, HURR, hsz0 - 0.3], [0, 0, 0]);
    // hurricane-deck railings
    const hr = (a: Vec3, c: Vec3) => {
      lightRail(b, a, c, 0.95, rail, 2.6);
      boxCol(m, [Math.min(a[0], c[0]) - 0.05, a[1], Math.min(a[2], c[2]) - 0.05], [Math.max(a[0], c[0]) + 0.05, a[1] + 1.0, Math.max(a[2], c[2]) + 0.05], 'cover_low');
    };
    for (const s of [-1, 1]) hr([s * (HW - 0.06), HURR, hz0 + 0.06], [s * (HW - 0.06), HURR, hz1 - 0.06]);
    hr([-HW + 0.06, HURR, hz0 + 0.06], [HW - 0.06, HURR, hz0 + 0.06]);
    hr([-HW + 0.06, HURR, hz1 - 0.06], [hsx0 - 0.05, HURR, hz1 - 0.06]);
    hr([hsx0 - 0.04, HURR, hsz0 + 0.2], [hsx0 - 0.04, HURR, hz1 - 0.06]);

    // ------------------------------------------------------------ texas cabin and pilot house
    const tz0 = -6.0, tz1 = 6.5, tx = 2.3;
    b.box([2 * tx, TEXAS - HURR - 0.1, tz1 - tz0], [0, (HURR + TEXAS - 0.1) / 2, (tz0 + tz1) / 2], white);
    b.box([2 * tx + 0.5, 0.12, tz1 - tz0 + 0.5], [0, TEXAS - 0.06, (tz0 + tz1) / 2], shade(white, -0.15));
    for (const s of [-1, 1] as const) {
      for (let i = 0; i < 6; i++) b.box([0.03, 1.2, 0.8], [s * (tx + 0.01), HURR + 1.1, tz0 + 1.0 + i * 2.1], i === 2 ? dark : PAL.glassDark);
      sideText(b, name, s, tx, TEXAS - 0.45, (tz0 + tz1) / 2, 0.42, trim, tz1 - tz0 - 0.8);
    }
    boxCol(m, [-tx, HURR, tz0], [tx, TEXAS, tz1], 'wall');
    boxCol(m, [-tx - 0.25, TEXAS - 0.12, tz0 - 0.25], [tx + 0.25, TEXAS, tz1 + 0.25], 'roof');
    b.box([0.5, 2.3, 0.5], [0, HURR + 1.15, tz1 + 0.6], white); // ladder trunk to the texas roof
    for (let i = 0; i < 7; i++) b.box([0.45, 0.04, 0.06], [0, HURR + 0.3 + i * 0.33, tz1 + 0.88], PAL.ironDark);
    m.anchor('ladder_texas', [0, HURR, tz1 + 1.1], [0, Math.PI, 0]);
    // pilot house: glass all round, a big wheel, a fancy roof
    const pz = -3.6, pw = 1.7, ph = 2.3, pd = 2.8;
    const py0 = TEXAS;
    for (const s of [-1, 1]) for (const z of [pz - pd / 2, pz + pd / 2]) b.box([0.12, ph, 0.12], [s * (pw - 0.06), py0 + ph / 2, z], white);
    b.box([2 * pw, 0.9, pd], [0, py0 + 0.45, pz], white);
    for (const s of [-1, 1]) face2(b, [[s * (pw - 0.02), py0 + 0.9, pz - pd / 2 + 0.1], [s * (pw - 0.02), py0 + 0.9, pz + pd / 2 - 0.1], [s * (pw - 0.02), py0 + ph - 0.1, pz + pd / 2 - 0.1], [s * (pw - 0.02), py0 + ph - 0.1, pz - pd / 2 + 0.1]], [s, 0, 0], PAL.glass, PAL.glassDark);
    for (const s of [-1, 1]) face2(b, [[-pw + 0.1, py0 + 0.9, pz + s * (pd / 2 - 0.02)], [pw - 0.1, py0 + 0.9, pz + s * (pd / 2 - 0.02)], [pw - 0.1, py0 + ph - 0.1, pz + s * (pd / 2 - 0.02)], [-pw + 0.1, py0 + ph - 0.1, pz + s * (pd / 2 - 0.02)]], [0, 0, s], PAL.glass, PAL.glassDark);
    b.box([2 * pw + 0.7, 0.14, pd + 0.7], [0, py0 + ph + 0.07, pz], trim);
    b.gable([2 * pw + 0.4, 0.5, pd + 0.4], [0, py0 + ph + 0.39, pz], shade(white, -0.1), { endColor: trim });
    b.prism(0.12, 0.6, 6, [0, py0 + ph + 0.9, pz], PAL.gold, { radiusTop: 0.02 });
    b.prism(0.9, 0.08, 12, [0, py0 + 0.85, pz - 0.6], PAL.woodRed, { rot: [Math.PI / 2, 0, 0] }); // the big wheel, half sunk
    m.anchor('wheelhouse', [0, py0, pz]);
    m.anchor('seat_driver', [0, py0, pz - 0.1], [0, 0, 0]);
    m.anchor('tiller', [0, py0 + 0.85, pz - 0.6]);
    boxCol(m, [-pw, py0, pz - pd / 2], [pw, py0 + ph, pz + pd / 2], 'wall');
    boxCol(m, [-pw - 0.35, py0 + ph, pz - pd / 2 - 0.35], [pw + 0.35, py0 + ph + 0.14, pz + pd / 2 + 0.35], 'roof');
    // the bell
    b.box([1.0, 0.8, 0.1], [0, TEXAS + 0.4, tz0 + 0.5], PAL.woodDark);
    b.prism(0.22, 0.3, 8, [0, TEXAS + 0.5, tz0 + 0.5], PAL.brass, { radiusTop: 0.14 });
    m.anchor('bell', [0, TEXAS + 0.5, tz0 + 0.5]);
    lanternGeo(b, [0, py0 + ph - 0.25, pz - pd / 2 - 0.1]);
    m.anchor('lantern', [0, py0 + ph - 0.25, pz - pd / 2 - 0.1]);

    // ------------------------------------------------------------ the stacks
    const stackTop = 19.0;
    for (const s of [-1, 1]) {
      const x = s * 2.0, z = -10.8;
      b.prism(0.55, stackTop - 2.6, 10, [x, (stackTop + 2.6) / 2, z], VPAL.black);
      b.prism(0.6, 0.4, 10, [x, 12.0, z], trim);
      b.prism(0.6, 1.0, 10, [x, stackTop + 0.5, z], VPAL.black, { radiusTop: 1.0 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        b.box([0.18, 0.55, 0.06], [x + Math.sin(a) * 0.95, stackTop + 1.2, z + Math.cos(a) * 0.95], PAL.gold, { rot: [0, a, 0] });
      }
      m.anchor(s < 0 ? 'smoke_1' : 'smoke_2', [x, stackTop + 1.1, z]);
      boxCol(m, [x - 0.55, 2.6, z - 0.55], [x + 0.55, stackTop, z + 0.55], 'prop');
    }
    beam(b, [-2.0, 15.5, -10.8], [2.0, 15.5, -10.8], 0.1, PAL.ironDark);
    beam(b, [-1.0, 16.2, -10.8], [-0.2, TEXAS, -5.0], 0.06, PAL.ironDark);
    beam(b, [1.0, 16.2, -10.8], [0.2, TEXAS, -5.0], 0.06, PAL.ironDark);

    // ------------------------------------------------------------ the stern wheel
    const wz = 21.0, wy = 2.85, wr = 3.15, wHalf = 4.2;
    const pw2 = new PartBuilder();
    for (const s of [-1, 1]) {
      pw2.push([s * (wHalf - 0.2), 0, 0]);
      wheelGeo(pw2, { r: wr, w: 0.22, sides: 12, spokes: 12, spokeT: 0.14, rimDepth: 0.22, rim: wheelC, tire: shade(wheelC, -0.3), hubR: 0.35, hubLen: 0.5 });
      pw2.pop();
    }
    pw2.box([2 * wHalf + 0.6, 0.3, 0.3], [0, 0, 0], PAL.ironDark, { rot: [Math.PI / 4, 0, 0] });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      pw2.box([2 * wHalf - 0.3, 0.6, 0.08], [0, Math.sin(a) * (wr - 0.45), Math.cos(a) * (wr - 0.45)], shade(wheelC, -0.15), { rot: [-a, 0, 0] });
    }
    m.part('paddle_wheel', pw2.build('paddle_wheel'), [0, wy, wz]);
    for (const s of [-1, 1]) {
      const x = s * (wHalf + 0.45);
      beam(b, [x, MAIN, 15.5], [x, wy, wz], 0.35, white, 0.3); // outrigger cylinders' timbers
      beam(b, [x, BOIL, 16.4], [x, wy + 0.2, wz], 0.22, white);
      b.box([0.5, 0.5, 0.6], [x, wy, wz], PAL.ironDark);
      b.prism(0.22, 2.6, 8, [x, MAIN + 1.0, 17.0], PAL.iron, { rot: [Math.PI / 2 - 0.4, 0, 0] }); // steam cylinders
    }
    b.box([2 * wHalf + 1.2, 0.8, 0.12], [0, wy + wr + 0.6, wz - 0.3], white); // name board over the wheel
    vText(b, name, { height: 0.42, center: [0, wy + wr + 0.6, wz - 0.23], color: trim, facing: 'back', maxWidth: 2 * wHalf });
    for (let i = 0; i < 2; i++) {
      const rb = new PartBuilder();
      rb.box([0.08, 1.6, 1.0], [0, -0.8, 0.5], white);
      m.part(`rudder_${i + 1}`, rb.build(`rudder_${i + 1}`), [i ? 2 : -2, 0.6, 17.6]);
    }
    boxCol(m, [-wHalf, wy - wr, wz - wr], [wHalf, wy + wr, wz + wr], 'prop');

    // ------------------------------------------------------------ hull colliders
    boxCol(m, [-HW, -1.25, -17], [HW, MAIN, 16.5], 'floor');
    boxCol(m, [-3.0, MAIN, 12.5], [3.0, MAIN + 2.6, 16.5], 'wall');
    for (const s of [-1, 1]) boxCol(m, [s * 1.9 - 0.75, MAIN, -12.0], [s * 1.9 + 0.75, MAIN + 1.65, -4.0], 'cover_high');

    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'riverboat', team_size: 0, cargo_capacity_kg: 180000, ...boatMeta(st), freeboard_m: MAIN, propulsion: 'steam, stern wheel',
      deck_heights_m: { main: MAIN, boiler: BOIL, hurricane: HURR, texas_roof: TEXAS }, card_tables: tables.length, crew: 30,
      passengers: 120, top_speed_mps: 4.0, boat_name: name, paddle_wheel_ahead_sign: -1, gangway_rot_x: { stowed: 0.55, down: 0 },
    });
  },
};

export const riverboatEntries: KitEntry<any>[] = [riverboat];
