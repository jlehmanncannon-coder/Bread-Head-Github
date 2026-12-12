import { PAL, PartBuilder, Rng, shade } from '../../core';
import type { KitEntry } from '../../core';
import { RP, bar, boxF, cylY, discZ, endText, panel, railing, seatAnchor, sideText } from './common';
import { carShell, finishCar, quadSide } from './carshell';

export interface PrivateCarOptions {
  /** 0 = locked shut, up to ~1.6 = swung open. */
  lockedDoorOpenRad: number;
  wardrobeOpenRad: number;
  /** Whether the captive's chair is occupied in the cut-scene sense: straps buckled. */
  strapsBuckled: boolean;
  number: number;
  cutaway: boolean;
}

/**
 * The Plunkett National Detective Agency's private delivery car. Plush, polite and faintly
 * sinister: everything a runaway heir needs for a comfortable trip to a Convention he does not
 * want to attend. Interior, front to rear: agents' vestibule (locked door), the salon (captive's
 * chair, writing desk with engraved invitations, wardrobe of formal wear, sideboard, fern), and a
 * rear lounge opening onto a brass-railed platform.
 */
export const privatePlunkettCar: KitEntry<PrivateCarOptions> = {
  id: 'rail_car_private_plunkett',
  name: 'Plunkett Agency private car ("We Never Nap")',
  category: 'vehicle/rail/passenger',
  tags: ['passenger', 'interior', 'walkable', 'story', 'private_car'],
  variants: [
    { id: 'escape', name: 'Door forced, wardrobe raided', options: { lockedDoorOpenRad: 1.4, wardrobeOpenRad: 1.7, strapsBuckled: false } },
    { id: 'cutaway', name: 'Cutaway (no roof, for interior views)', options: { cutaway: true } },
  ],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const plum = RP.plunkettPlum;
    const number = o.number ?? 1;
    const ctx = carShell({
      id: 'rail_car_private_plunkett',
      bodyLen: 17,
      platformLen: 0.9,
      rearPlatformLen: 1.7,
      windows: { count: 8, w: 0.8, sill: 0.82, top: 1.9, z0: -8.5 + 3.2, z1: 8.5 - 0.6, bars: true, glass: 'transom' },
      bogie: { axles: 3, wheelbase: 2.6, centre: 5.8 },
      body: plum,
      trim: PAL.gold,
      roofCol: 0x2c2628,
      interiorWall: RP.mahogany,
      ceiling: 0xe8d9b5,
      railCol: PAL.brass,
      doorCol: RP.plunkettPlumDark,
      cutaway: (o as { cutaway?: boolean }).cutaway,
    });
    const { b, m, floorY, innerX, eaveY } = ctx;
    const w2 = ctx.o.width / 2;
    const hz = ctx.halfLen;

    // ---- exterior: lettering, motto, the watchful eye -----------------------------------------
    const winTop = floorY + 1.9;
    for (const s of [-1, 1] as const) {
      sideText(b, 'PLUNKETT', s, s * w2, (winTop + eaveY) / 2 + 0.02, 0.6, 0.27, PAL.gold, 6);
      sideText(b, 'WE NEVER NAP', s, s * w2, floorY + 0.42, 2.6, 0.15, PAL.gold, 2.6);
      // eye emblem: a gold lozenge with a white eye and a dark pupil
      const ez = -1.6;
      const ey = floorY + 0.42;
      b.push([s * (w2 + 0.01), ey, ez], [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
      b.box([0.5, 0.5, 0.015], [0, 0, 0], PAL.gold, { rot: [0, 0, Math.PI / 4] });
      b.box([0.42, 0.2, 0.02], [0, 0, -0.003], PAL.paintWhite);
      b.box([0.14, 0.14, 0.02], [0, 0, -0.008], RP.plunkettPlumDark, { rot: [0, 0, Math.PI / 4] });
      b.pop();
      sideText(b, String(number).padStart(2, '0'), s, s * w2, floorY + 0.42, s * (hz - 1.0), 0.14, PAL.gold, 0.5);
    }
    // velvet drapes tied back inside every window (both sides of each opening)
    for (const s of [-1, 1] as const) {
      ctx.windowZs.forEach((wz) => {
        // drapes and valance are single inward-facing panels (seen only from inside)
        const ns = (-s) as 1 | -1;
        for (const d of [-1, 1]) panel(b, 'x', ns, [s * (innerX - 0.01), floorY + 1.3, wz + d * 0.5], 0.2, 1.35, PAL.velvet);
        panel(b, 'x', ns, [s * (innerX - 0.012), winTop + 0.08, wz], 1.2, 0.2, PAL.velvet);
        panel(b, 'x', ns, [s * (innerX - 0.014), winTop - 0.02, wz], 1.2, 0.04, PAL.gold);
      });
    }
    // escape windows: anchors at each opening, looking out
    let we = 1;
    for (const s of [-1, 1] as const) {
      for (const wz of ctx.windowZs) {
        m.anchor(`window_escape_${we++}`, [s * (w2 - 0.04), floorY + 1.3, wz], [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0]);
      }
    }

    // ---- floor: carpet with gold border -------------------------------------------------------
    const salonZ0 = -hz + 3.0;
    const salonZ1 = hz - 0.1;
    panel(b, 'y', 1, [0, floorY + 0.004, (salonZ0 + salonZ1) / 2], innerX * 2 - 0.2, salonZ1 - salonZ0 - 0.2, PAL.gold);
    panel(b, 'y', 1, [0, floorY + 0.008, (salonZ0 + salonZ1) / 2], innerX * 2 - 0.4, salonZ1 - salonZ0 - 0.4, RP.plush);

    // ---- agents' vestibule at the front, behind a locked partition --------------------------------
    const pz = salonZ0;
    const doorW = 0.85;
    const doorH = 2.05;
    const partH = eaveY - floorY;
    const ptn = (x0: number, x1: number, y0: number, y1: number) => {
      b.box([x1 - x0, y1 - y0, 0.1], [(x0 + x1) / 2, floorY + (y0 + y1) / 2, pz], RP.mahogany, { faceColors: [undefined, undefined, undefined, undefined, RP.walnut, RP.walnut] });
      m.collider([(x0 + x1) / 2, floorY + (y0 + y1) / 2, pz], [x1 - x0, y1 - y0, 0.1], 'wall');
    };
    ptn(-innerX, -doorW / 2, 0, partH);
    ptn(doorW / 2, innerX, 0, partH);
    ptn(-doorW / 2, doorW / 2, doorH, partH);
    // the locked door (part): hinged at -X, opens into the salon (+Z), padlocked hasp on the salon side
    const ld = new PartBuilder();
    ld.box([doorW - 0.02, doorH - 0.02, 0.06], [(doorW - 0.02) / 2, (doorH - 0.02) / 2, 0], RP.walnut);
    for (const py of [0.55, 1.45]) ld.box([doorW - 0.22, 0.6, 0.08], [(doorW - 0.02) / 2, py, 0], shade(RP.walnut, 0.12));
    ld.box([0.06, 0.06, 0.14], [doorW - 0.14, 1.0, 0], PAL.brass);
    ld.box([0.14, 0.18, 0.06], [doorW - 0.14, 1.15, 0.07], PAL.brass); // padlock
    ld.box([0.1, 0.08, 0.03], [doorW - 0.14, 1.27, 0.07], PAL.steel);
    const ldp = m.part('door_locked', ld.build('door_locked'), [-doorW / 2 + 0.01, floorY, pz]);
    ldp.rotation.y = -(o.lockedDoorOpenRad ?? 0);
    m.collider([0, floorY + doorH / 2, pz], [doorW, doorH, 0.1], 'door');
    m.anchor('door_locked', [0, floorY, pz + 0.6], [0, 0, 0]);
    // little brass plaque above the door, salon side
    b.box([0.6, 0.14, 0.02], [0, floorY + doorH + 0.15, pz + 0.06], PAL.brass);
    endText(b, 'NO EXIT', 1, 0, floorY + doorH + 0.15, pz + 0.07, 0.08, PAL.ink, 0.5);
    // vestibule: two agents' benches facing each other, gun rack, coat hooks with bowler hats
    const vz0 = -hz + 0.1;
    for (const d of [-1, 1] as const) {
      const z = d < 0 ? vz0 + 0.45 : pz - 0.45;
      boxF(b, [1.0, 0.48, 0.5], [innerX - 0.55, floorY + 0.24, z], PAL.leather, ['-y'], [PAL.woodDark, PAL.woodDark]);
      boxF(b, [1.0, 0.6, 0.1], [innerX - 0.55, floorY + 0.78, z + d * -0.22], PAL.leather, ['-y']);
      m.collider([innerX - 0.55, floorY + 0.4, z], [1.0, 0.8, 0.6], 'cover_low');
      seatAnchor(m, `agent_seat_${d < 0 ? 1 : 2}`, [innerX - 0.55, floorY + 0.5, z], d > 0);
    }
    b.box([0.08, 0.9, 1.2], [-(innerX - 0.04), floorY + 1.4, vz0 + 1.3], RP.walnut);
    for (let k = 0; k < 3; k++) bar(b, [-(innerX - 0.12), floorY + 1.0, vz0 + 0.9 + k * 0.4], [-(innerX - 0.12), floorY + 1.8, vz0 + 0.95 + k * 0.4], 0.05, PAL.gunBlue);
    for (let k = 0; k < 2; k++) {
      const z = vz0 + 2.2 + k * 0.4;
      b.box([0.1, 0.04, 0.04], [-(innerX - 0.06), floorY + 1.75, z], PAL.brass);
      cylY(b, 0.15, 0.12, [-(innerX - 0.18), floorY + 1.83, z], PAL.ironDark, 6, 0.12); // bowler
      b.box([0.3, 0.02, 0.3], [-(innerX - 0.18), floorY + 1.77, z], PAL.ironDark);
    }
    // coiled nets and a lasso: the agency delivers, it does not shoot
    cylY(b, 0.28, 0.12, [-(innerX - 0.35), floorY + 0.06, vz0 + 0.5], PAL.rope, 8, 0.22);
    cylY(b, 0.2, 0.1, [-(innerX - 0.35), floorY + 0.17, vz0 + 0.5], PAL.rope, 8, 0.12);

    // ---- the salon ------------------------------------------------------------------------------
    // captive's wingback chair, bolted to the floor, facing the rear door (the view he cannot have)
    const capZ = -hz + 5.1;
    const capX = 0;
    b.push([capX, floorY, capZ], [0, Math.PI, 0]);
    boxF(b, [0.5, 0.12, 0.5], [0, 0.06, 0], PAL.brass, ['-y']);
    boxF(b, [0.86, 0.32, 0.72], [0, 0.32, 0], RP.plush, ['-y'], [RP.plushDark, RP.plushDark]);
    boxF(b, [0.86, 0.95, 0.16], [0, 0.95, 0.36], RP.plush, ['-y']);
    for (const s of [-1, 1]) {
      boxF(b, [0.14, 0.35, 0.72], [s * 0.43, 0.62, 0], RP.plushDark, ['-y']); // arms
      boxF(b, [0.12, 0.55, 0.3], [s * 0.46, 1.2, 0.26], RP.plush, ['-y']); // wings
    }
    if (o.strapsBuckled ?? true) {
      for (const s of [-1, 1]) b.box([0.18, 0.05, 0.1], [s * 0.43, 0.81, -0.1], PAL.leatherDark);
      b.box([0.9, 0.06, 0.08], [0, 0.82, 0.2], PAL.leatherDark);
      b.box([0.1, 0.08, 0.03], [0, 0.82, 0.16], PAL.brass);
    }
    b.pop();
    m.collider([capX, floorY + 0.6, capZ], [1.0, 1.2, 0.9], 'cover_low');
    m.anchor('captive_seat', [capX, floorY + 0.5, capZ], [0, Math.PI, 0]);
    // a tea table within reach (no one is that sinister): teapot and a single cup
    cylY(b, 0.06, 0.6, [capX, floorY + 0.3, capZ + 0.95], PAL.brass, 6);
    cylY(b, 0.36, 0.05, [capX, floorY + 0.62, capZ + 0.95], RP.walnut, 8);
    cylY(b, 0.1, 0.16, [capX + 0.08, floorY + 0.72, capZ + 0.95], PAL.paintWhite, 6, 0.06);
    cylY(b, 0.05, 0.06, [capX - 0.15, floorY + 0.67, capZ + 0.85], PAL.paintWhite, 5);
    m.collider([capX, floorY + 0.32, capZ + 0.95], [0.72, 0.64, 0.72], 'prop');
    // writing desk with engraved invitations, on the +X side
    const deskZ = -hz + 7.3;
    const deskX = innerX - 0.45;
    boxF(b, [0.75, 0.06, 1.4], [deskX, floorY + 0.78, deskZ], RP.walnut, ['-y']);
    boxF(b, [0.7, 0.72, 0.4], [deskX, floorY + 0.36, deskZ - 0.48], RP.walnut, ['-y']);
    boxF(b, [0.7, 0.72, 0.4], [deskX, floorY + 0.36, deskZ + 0.48], RP.walnut, ['-y']);
    boxF(b, [0.3, 0.55, 1.3], [innerX - 0.18, floorY + 1.08, deskZ], RP.walnut, ['-y'], [undefined, shade(RP.walnut, -0.3)]); // pigeonhole hutch
    for (let k = 0; k < 5; k++) b.box([0.22, 0.12, 0.012], [innerX - 0.22, floorY + 1.1 - k * 0.0, deskZ - 0.5 + k * 0.25], PAL.paintCream); // cards in the hutch
    const ir = rng.fork('invites');
    for (let k = 0; k < 4; k++) {
      b.box([0.2, 0.012, 0.28], [deskX - 0.12 + ir.range(-0.03, 0.03), floorY + 0.82 + k * 0.012, deskZ + 0.05], k === 3 ? PAL.paintCream : PAL.paintWhite, {
        rot: [0, ir.range(-0.3, 0.3), 0],
      });
    }
    // one engraved invitation propped up, gold edged, facing the captive
    b.box([0.24, 0.32, 0.015], [deskX - 0.2, floorY + 0.98, deskZ - 0.35], PAL.gold, { rot: [0, -0.6, 0] });
    b.box([0.2, 0.28, 0.016], [deskX - 0.205, floorY + 0.98, deskZ - 0.355], PAL.paintCream, { rot: [0, -0.6, 0] });
    cylY(b, 0.04, 0.07, [deskX + 0.1, floorY + 0.845, deskZ + 0.45], PAL.ink, 6); // inkwell
    bar(b, [deskX + 0.1, floorY + 0.85, deskZ + 0.45], [deskX + 0.05, floorY + 1.05, deskZ + 0.5], 0.015, PAL.paintWhite); // quill
    cylY(b, 0.05, 0.25, [deskX + 0.15, floorY + 0.93, deskZ - 0.55], PAL.brass, 6, 0.03); // candle lamp
    b.box([0.07, 0.1, 0.07], [deskX + 0.15, floorY + 1.1, deskZ - 0.55], PAL.lampGlow);
    m.collider([deskX, floorY + 0.4, deskZ], [0.75, 0.8, 1.4], 'cover_low');
    // desk chair
    boxF(b, [0.48, 0.48, 0.48], [deskX - 0.75, floorY + 0.24, deskZ], RP.plush, ['-y'], [RP.walnut, RP.walnut, undefined, undefined, RP.walnut, RP.walnut]);
    boxF(b, [0.1, 0.6, 0.48], [deskX - 0.98, floorY + 0.78, deskZ], RP.walnut, ['-y']);
    m.collider([deskX - 0.78, floorY + 0.45, deskZ], [0.55, 0.9, 0.5], 'cover_low');
    m.anchor('desk', [deskX - 0.75, floorY + 0.5, deskZ], [0, -Math.PI / 2, 0]);
    seatAnchor(m, 'seat_1', [deskX - 0.75, floorY + 0.5, deskZ], true);
    m.anchors['seat_1']!.rotation.y = -Math.PI / 2;
    // wardrobe of formal wear on the -X side, two doors as parts
    const wdZ = -hz + 7.3;
    const wdX = -(innerX - 0.35);
    const wdH = 2.15;
    const wdW = 1.3;
    boxF(b, [0.66, wdH, wdW], [wdX, floorY + wdH / 2, wdZ], RP.walnut, ['-y'], [shade(RP.walnut, -0.45)]);
    b.box([0.72, 0.12, wdW + 0.08], [wdX, floorY + wdH + 0.06, wdZ], shade(RP.walnut, 0.1));
    // the clothes: two tailcoats, a dress shirt, a top hat on top, a cravat
    for (const [k, col] of [
      [-0.38, PAL.ironDark],
      [-0.05, PAL.ironDark],
      [0.3, PAL.paintWhite],
    ] as const) {
      b.box([0.08, 0.04, 0.4], [wdX + 0.02, floorY + 1.88, wdZ + k], PAL.brass);
      b.box([0.36, 0.95, 0.22], [wdX + 0.02, floorY + 1.38, wdZ + k], col);
    }
    cylY(b, 0.14, 0.3, [wdX, floorY + wdH + 0.27, wdZ - 0.2], PAL.ironDark, 8);
    b.box([0.38, 0.02, 0.38], [wdX, floorY + wdH + 0.13, wdZ - 0.2], PAL.ironDark);
    b.box([0.1, 0.12, 0.06], [wdX + 0.2, floorY + 1.72, wdZ + 0.3], PAL.velvet); // cravat
    for (const d of [-1, 1] as const) {
      const dp = new PartBuilder();
      const dw = wdW / 2 - 0.02;
      dp.box([0.05, wdH - 0.1, dw], [0, (wdH - 0.1) / 2, (d * dw) / 2], RP.walnut, { faceColors: [RP.walnut, shade(RP.walnut, -0.2)] });
      dp.box([0.06, wdH * 0.55, dw - 0.18], [0.005, wdH * 0.55, (d * dw) / 2], shade(RP.walnut, 0.15));
      dp.box([0.06, 0.12, 0.04], [0.04, wdH * 0.45, d * (dw - 0.08)], PAL.brass);
      const part = m.part(d < 0 ? 'wardrobe_door_l' : 'wardrobe_door_r', dp.build('wardrobe_door'), [wdX + 0.34, floorY + 0.05, wdZ + d * (wdW / 2 - 0.01)]);
      part.rotation.y = d * (o.wardrobeOpenRad ?? 0);
    }
    m.collider([wdX, floorY + wdH / 2, wdZ], [0.66, wdH, wdW], 'cover_high');
    m.anchor('wardrobe', [wdX + 0.9, floorY, wdZ], [0, Math.PI / 2, 0]);
    // sideboard with a decanter and glasses, and a potted fern
    const sbZ = -hz + 9.8;
    boxF(b, [0.5, 0.9, 1.6], [-(innerX - 0.25), floorY + 0.45, sbZ], RP.walnut, ['-y'], [shade(RP.walnut, 0.12)]);
    cylY(b, 0.08, 0.26, [-(innerX - 0.25), floorY + 1.03, sbZ - 0.3], 0x9a3a30, 6, 0.04);
    for (const dz of [0, 0.15, 0.3]) cylY(b, 0.04, 0.1, [-(innerX - 0.25), floorY + 0.95, sbZ + dz], PAL.glass, 5);
    m.collider([-(innerX - 0.25), floorY + 0.45, sbZ], [0.5, 0.9, 1.6], 'cover_low');
    cylY(b, 0.2, 0.4, [innerX - 0.3, floorY + 0.2, sbZ + 1.2], PAL.copper, 8, 0.24);
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      b.box([0.08, 0.04, 0.55], [innerX - 0.3 + Math.sin(a) * 0.18, floorY + 0.55, sbZ + 1.2 + Math.cos(a) * 0.18], PAL.paintGreen, { rot: [0.6, a, 0] });
    }
    // portrait of a stern railroad patriarch (gilt frame), over the sideboard
    b.box([0.04, 0.9, 0.7], [-(innerX - 0.02), floorY + 1.55, sbZ], PAL.gold);
    b.box([0.045, 0.72, 0.52], [-(innerX - 0.02), floorY + 1.55, sbZ], 0x3a2e26);
    b.box([0.05, 0.26, 0.2], [-(innerX - 0.02), floorY + 1.65, sbZ], 0xd7b48f);
    b.box([0.05, 0.08, 0.22], [-(innerX - 0.02), floorY + 1.8, sbZ], PAL.paintWhite); // white whiskers
    // ---- stateroom behind a curtained archway: the brass bed he wakes up in -----------------------
    const sz = 2.8;
    const archW = 0.9;
    for (const [x0, x1] of [[-innerX, -archW / 2], [archW / 2, innerX]] as const) {
      boxF(b, [x1 - x0, eaveY - floorY, 0.08], [(x0 + x1) / 2, (floorY + eaveY) / 2, sz], RP.mahogany, ['-y', '+y']);
      m.collider([(x0 + x1) / 2, (floorY + eaveY) / 2, sz], [x1 - x0, eaveY - floorY, 0.08], 'wall');
    }
    boxF(b, [archW, eaveY - floorY - 2.1, 0.08], [0, (floorY + 2.1 + eaveY) / 2, sz], RP.mahogany, ['+y']);
    // curtain drawn aside, both faces
    for (const n of [1, -1] as const) panel(b, 'z', n, [-archW / 2 + 0.14, floorY + 1.05, sz + n * 0.05], 0.26, 2.05, PAL.velvet);
    m.anchor('stateroom', [0, floorY, sz + 0.8], [0, Math.PI, 0]);
    // brass bed along the +X wall, head toward the front
    const bedX = innerX - 0.62;
    const bedZ = 4.75;
    boxF(b, [1.15, 0.5, 2.0], [bedX, floorY + 0.25, bedZ], PAL.paintWhite, ['-y'], [RP.plush, RP.plush, undefined, undefined, RP.plush, RP.plush]);
    boxF(b, [1.05, 0.12, 1.3], [bedX, floorY + 0.56, bedZ + 0.3], RP.plush, ['-y']); // quilt
    boxF(b, [0.7, 0.12, 0.35], [bedX, floorY + 0.56, bedZ - 0.72], PAL.paintCream, ['-y']); // pillow
    for (const e of [-1, 1]) {
      const z = bedZ + e * 1.0;
      const h = e < 0 ? 1.25 : 0.85;
      for (const sx of [-1, 1]) cylY(b, 0.035, h, [bedX + sx * 0.55, floorY + h / 2, z], PAL.brass, 6);
      bar(b, [bedX - 0.55, floorY + h - 0.05, z], [bedX + 0.55, floorY + h - 0.05, z], 0.04, PAL.brass);
      bar(b, [bedX - 0.55, floorY + h - 0.35, z], [bedX + 0.55, floorY + h - 0.35, z], 0.03, PAL.brass);
    }
    m.collider([bedX, floorY + 0.3, bedZ], [1.15, 0.62, 2.05], 'cover_low');
    m.anchor('bed', [bedX, floorY + 0.65, bedZ - 0.4], [Math.PI / 2, 0, 0]);
    m.anchor('wake_up', [bedX - 0.9, floorY, bedZ - 0.3], [0, -Math.PI / 2, 0]);
    // washstand with a mirror, and the heir's steamer trunk with his (real) monogram
    boxF(b, [0.5, 0.85, 0.8], [-(innerX - 0.25), floorY + 0.425, 3.6], RP.walnut, ['-y'], [PAL.stoneLight]);
    cylY(b, 0.18, 0.08, [-(innerX - 0.25), floorY + 0.89, 3.6], PAL.paintWhite, 8, 0.22);
    b.box([0.04, 0.6, 0.45], [-(innerX - 0.02), floorY + 1.45, 3.6], PAL.gold);
    b.box([0.045, 0.52, 0.37], [-(innerX - 0.02), floorY + 1.45, 3.6], PAL.glass);
    m.collider([-(innerX - 0.25), floorY + 0.425, 3.6], [0.5, 0.85, 0.8], 'cover_low');
    boxF(b, [0.6, 0.6, 1.0], [-(innerX - 0.32), floorY + 0.3, 5.9], PAL.leather, ['-y']);
    for (const dz of [-0.35, 0.35]) b.box([0.62, 0.62, 0.05], [-(innerX - 0.32), floorY + 0.31, 5.9 + dz], PAL.brass);
    sideText(b, 'C.P.H. IV', 1, -(innerX - 0.62), floorY + 0.38, 5.9, 0.09, PAL.gold, 0.55);
    m.collider([-(innerX - 0.32), floorY + 0.3, 5.9], [0.6, 0.6, 1.0], 'cover_low');
    m.anchor('trunk', [-(innerX - 0.9), floorY, 5.9], [0, Math.PI / 2, 0]);
    let seatN = 2;
    seatAnchor(m, `seat_${seatN++}`, [bedX - 0.3, floorY + 0.5, bedZ + 0.5], true);
    m.anchors[`seat_${seatN - 1}`]!.rotation.y = Math.PI / 2;
    seatAnchor(m, `seat_${seatN++}`, [capX, floorY + 0.5, capZ], false);
    // chandelier
    for (const z of [-2.0, 1.0]) {
      b.box([0.04, 0.3, 0.04], [0, eaveY + 0.35, z], PAL.gold);
      b.box([0.5, 0.05, 0.5], [0, eaveY + 0.18, z], PAL.gold, { rot: [0, Math.PI / 4, 0] });
      for (let k = 0; k < 2; k++) {
        const a = (k / 2) * Math.PI * 2 + Math.PI / 2;
        b.box([0.08, 0.12, 0.08], [Math.sin(a) * 0.22, eaveY + 0.27, z + Math.cos(a) * 0.22], PAL.lampGlow);
      }
    }
    // vestibule and stateroom lamps
    b.box([0.2, 0.2, 0.2], [0, eaveY + 0.2, vz0 + 1.4], PAL.lampGlow);
    b.box([0.24, 0.16, 0.24], [0, eaveY + 0.2, 5.0], PAL.lampGlow);

    // ---- rear platform: brass railing, drumhead, lamps --------------------------------------------
    const zEnd = hz + 1.7 - 0.04;
    for (const s of [-1, 1]) railing(b, [s * (w2 - 0.06), hz + 0.6], [s * (w2 - 0.06), zEnd], floorY, 1.0, 2, PAL.brass, 0.045);
    b.prism(0.42, 0.08, 10, [0, floorY + 1.1, zEnd + 0.06], RP.plunkettPlumDark, { rot: [Math.PI / 2, 0, 0] });
    b.prism(0.46, 0.05, 10, [0, floorY + 1.1, zEnd + 0.03], PAL.gold, { rot: [Math.PI / 2, 0, 0] });
    endText(b, 'P.N.D.A.', 1, 0, floorY + 1.16, zEnd + 0.105, 0.11, PAL.gold, 0.62);
    // a small eye on the drumhead
    discZ(b, zEnd + 0.105, 1, 0, floorY + 0.98, 0.07, 6, PAL.paintWhite);
    discZ(b, zEnd + 0.11, 1, 0, floorY + 0.98, 0.03, 6, PAL.ink);
    m.anchor('drumhead', [0, floorY + 1.1, zEnd + 0.12]);
    for (const s of [-1, 1]) {
      b.box([0.18, 0.28, 0.18], [s * (w2 - 0.12), floorY + 1.25, zEnd], PAL.signRed);
      quadSide(b, s * (w2 - 0.12) + s * 0.092, s as 1 | -1, floorY + 1.15, floorY + 1.35, zEnd - 0.06, zEnd + 0.06, PAL.lampGlow);
    }
    return finishCar(ctx, 'private_car', seatN - 1 + 2, {
      owner: 'Plunkett National Detective Agency',
      captive_seat: 'captive_seat',
      locked_door: { part: 'door_locked', hinge_axis: 'y', open_rad: 1.4, locked: (o.lockedDoorOpenRad ?? 0) === 0 },
      wardrobe: { anchor: 'wardrobe', doors: ['wardrobe_door_l', 'wardrobe_door_r'], contents: ['tailcoat', 'tailcoat', 'dress shirt', 'top hat', 'cravat'] },
      desk: { anchor: 'desk', contents: 'engraved invitations to the Grand Continental Railway Convention & Exposition' },
      window_escapes: we - 1,
      agent_seats: ['agent_seat_1', 'agent_seat_2'],
      road_number: number,
    });
  },
};
