import { ModelBuilder, PAL, PartBuilder, Rng, shade } from '../../core';
import type { KitEntry } from '../../core';
import { RAIL_X, bar, boxF, cylY, endText, panel, round3, seatAnchor, sideText, wheelDisc, wheelset } from './common';
import { carShell, finishCar, lamp } from './carshell';

// ---------------------------------------------------------------------------------------------
// Hand-pump car
// ---------------------------------------------------------------------------------------------
export interface HandcarOptions {
  /** Walking-beam angle in radians (rocks about X). */
  pumpRad: number;
}

export const handcar: KitEntry<HandcarOptions> = {
  id: 'rail_handcar',
  name: 'Hand-pump car (two riders)',
  category: 'vehicle/rail/small',
  tags: ['small', 'drivable', 'two_riders'],
  variants: [{ id: 'pumping', name: 'Mid-pump', options: { pumpRad: 0.35 } }],
  build(o = {}) {
    const m = new ModelBuilder('rail_handcar');
    const b = new PartBuilder();
    const r = 0.3;
    const deckY = 0.62;
    const len = 2.3;
    const wid = 1.9;
    const wood = PAL.woodHoney;
    // frame and deck
    for (const s of [-1, 1]) b.box([0.12, 0.16, len], [s * 0.88, deckY - 0.14, 0], PAL.woodDark);
    for (const e of [-1, 1]) b.box([wid, 0.16, 0.14], [0, deckY - 0.14, e * (len / 2 - 0.07)], PAL.woodDark);
    for (let k = 0; k < 7; k++) boxF(b, [wid, 0.05, len / 7 - 0.03], [0, deckY - 0.025, -len / 2 + (k + 0.5) * (len / 7)], k % 2 ? wood : shade(wood, -0.08), []);
    m.collider([0, deckY - 0.08, 0], [wid, 0.16, len], 'floor');
    // axle boxes
    for (const s of [-1, 1]) for (const z of [-0.7, 0.7]) b.box([0.12, 0.2, 0.2], [s * 0.88, r + 0.02, z], PAL.iron);
    // the pump: an A-frame post with the walking beam on top
    const postTop = deckY + 1.0;
    for (const z of [-0.25, 0.25]) bar(b, [0, deckY, z], [0, postTop, 0], 0.09, PAL.signRed);
    b.box([0.22, 0.14, 0.18], [0, postTop, 0], PAL.iron);
    // gearbox and drive down to the rear axle
    b.box([0.4, 0.3, 0.35], [0, deckY + 0.15, 0.45], PAL.iron);
    bar(b, [0, deckY + 0.05, 0.45], [0, r, 0.7], 0.07, PAL.iron);
    const beam = new PartBuilder();
    beam.box([0.1, 0.1, 2.0], [0, 0.06, 0], PAL.signRed);
    for (const e of [-1, 1]) {
      beam.box([1.1, 0.06, 0.06], [0, 0.08, e * 1.0], PAL.woodDark);
      for (const s of [-1, 1]) beam.box([0.18, 0.08, 0.08], [s * 0.5, 0.08, e * 1.0], PAL.woodPale);
    }
    const bp = m.part('pump_handle', beam.build('pump_handle'), [0, postTop + 0.05, 0]);
    bp.rotation.x = o.pumpRad ?? 0.2;
    // brake lever and bumper planks with coupler loops
    b.box([0.06, 0.7, 0.06], [0.75, deckY + 0.3, -0.9], PAL.iron);
    for (const e of [-1, 1] as const) {
      b.box([wid - 0.2, 0.2, 0.08], [0, deckY - 0.2, e * (len / 2 + 0.04)], PAL.woodDark);
      b.box([0.12, 0.1, 0.12], [0, deckY - 0.2, e * (len / 2 + 0.12)], PAL.iron);
      m.anchor(e < 0 ? 'coupler_front' : 'coupler_rear', [0, deckY - 0.2, e * (len / 2 + 0.18)], [0, e < 0 ? 0 : Math.PI, 0]);
    }
    // wheelsets
    for (const [i, z] of [-0.7, 0.7].entries()) {
      const w = new PartBuilder();
      wheelset(w, r, { sides: 8, wheel: PAL.iron, tyre: PAL.steel, spokes: 4, spokeColor: PAL.signRed, axle: true });
      m.part(`axle_${i + 1}`, w.build('axle'), [0, r, z]);
    }
    m.anchor('rider_1', [0, deckY, -0.75], [0, Math.PI, 0]);
    m.anchor('rider_2', [0, deckY, 0.75], [0, 0, 0]);
    m.anchor('handle_1', [0, postTop + 0.13, -1.0]);
    m.anchor('handle_2', [0, postTop + 0.13, 1.0]);
    m.collider([0, (deckY + postTop) / 2, 0], [0.3, postTop - deckY, 0.6], 'prop');
    m.add(b.build('body'));
    return m.finish({
      kind: 'handcar',
      material: 'wood',
      length_m: round3(len + 0.16),
      coupler_spacing_m: round3(len + 0.36),
      bogie_centres_m: [],
      axles_m: [-0.7, 0.7],
      wheel_radius_m: r,
      seats: 2,
      couples: false,
      riders: ['rider_1', 'rider_2'],
      pump: 'pump_handle rocks about X between -0.4 and +0.4 rad; one stroke per wheel turn is a fine fiction',
    });
  },
};

// ---------------------------------------------------------------------------------------------
// Track inspection velocipede
// ---------------------------------------------------------------------------------------------
export const velocipede: KitEntry<{ crankRad: number }> = {
  id: 'rail_velocipede',
  name: 'Track inspection velocipede (three wheels)',
  category: 'vehicle/rail/small',
  tags: ['small', 'drivable', 'one_rider'],
  build(o = {}) {
    const m = new ModelBuilder('rail_velocipede');
    const b = new PartBuilder();
    const x = RAIL_X; // main frame rides the right rail
    const rf = 0.45;
    const rr = 0.36;
    const ro = 0.22;
    const zf = -0.65;
    const zr = 0.6;
    const frame = PAL.paintGreen;
    // single-wheel helper: a spoked wheel centred on the rail
    const wheel = (name: string, r: number, wx: number, z: number) => {
      const w = new PartBuilder();
      wheelDisc(w, r, 0.06, 0, 1, 12, PAL.ironDark, PAL.ironDark);
      wheelDisc(w, r, 0.06, 0, -1, 12, PAL.ironDark, PAL.ironDark);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI;
        for (const s of [-1, 1]) w.box([0.012, r * 1.7, 0.025], [s * 0.035, 0, 0], PAL.steel, { rot: [a, 0, 0] });
      }
      w.box([0.12, 0.08, 0.08], [0, 0, 0], PAL.brass);
      return m.part(name, w.build(name), [wx, r, z]);
    };
    wheel('axle_1', rf, x, zf);
    wheel('axle_2', rr, x, zr);
    wheel('axle_3', ro, -x, 0.0);
    // frame: backbone from front hub to rear hub with a seat post
    bar(b, [x, rf, zf], [x, 0.95, -0.05], 0.06, frame);
    bar(b, [x, 0.95, -0.05], [x, rr, zr], 0.06, frame);
    bar(b, [x, rf, zf], [x, rr, zr], 0.05, frame);
    bar(b, [x, 0.95, -0.05], [x, 1.05, 0.25], 0.05, frame);
    b.box([0.28, 0.06, 0.34], [x, 1.08, 0.28], PAL.leatherDark);
    // outrigger to the far rail: two struts and a cross bar
    bar(b, [x, 0.5, -0.4], [-x, ro, 0.0], 0.05, frame);
    bar(b, [x, 0.5, 0.35], [-x, ro, 0.0], 0.05, frame);
    b.box([0.08, 0.06, 0.4], [-x, ro + 0.06, 0], frame);
    // handlebars and the hand-crank drive to the front wheel
    bar(b, [x, 0.95, -0.05], [x, 1.25, -0.35], 0.04, frame);
    b.box([0.5, 0.04, 0.04], [x, 1.25, -0.35], PAL.ironDark);
    const crank = new PartBuilder();
    crank.box([0.04, 0.4, 0.04], [0.06, 0, 0], PAL.steel);
    crank.box([0.12, 0.05, 0.05], [0.12, 0.18, 0], PAL.woodDark);
    crank.box([0.04, 0.4, 0.04], [-0.06, 0, 0], PAL.steel);
    crank.box([0.12, 0.05, 0.05], [-0.12, -0.18, 0], PAL.woodDark);
    const cp = m.part('crank', crank.build('crank'), [x, 0.72, -0.3]);
    cp.rotation.x = o.crankRad ?? 0;
    bar(b, [x, 0.72, -0.3], [x, rf, zf], 0.03, PAL.ironDark);
    // a lantern and the inspector's tool box on the outrigger
    b.box([0.4, 0.22, 0.25], [0, 0.42, 0.0], PAL.woodWarm);
    b.box([0.14, 0.2, 0.14], [x, 0.95, -0.6], PAL.lampGlow, { faceColors: [PAL.ironDark, PAL.ironDark, PAL.ironDark, PAL.ironDark] });
    m.anchor('rider', [x, 1.11, 0.28], [0, 0, 0]);
    m.anchor('headlamp', [x, 0.95, -0.68]);
    m.anchor('coupler_front', [x, 0.45, zf - rf - 0.05]);
    m.anchor('coupler_rear', [x, 0.45, zr + rr + 0.05], [0, Math.PI, 0]);
    m.collider([x, 0.6, 0], [0.3, 1.0, 1.6], 'prop');
    m.add(b.build('body'));
    return m.finish({
      kind: 'velocipede',
      material: 'metal',
      length_m: round3(zr + rr - (zf - rf)),
      coupler_spacing_m: round3(zr + rr + 0.05 - (zf - rf - 0.05)),
      bogie_centres_m: [],
      wheel_radius_m: rf,
      wheel_radii_m: { axle_1: rf, axle_2: rr, axle_3: ro },
      seats: 1,
      couples: false,
    });
  },
};

// ---------------------------------------------------------------------------------------------
// Streetcars for Grand Terminus
// ---------------------------------------------------------------------------------------------
export interface StreetcarOptions {
  routeName: string;
  number: number;
  poleUp: boolean;
  cutaway: boolean;
}

function routeBoard(b: PartBuilder, text: string, y: number, z: number, end: 1 | -1, w: number): void {
  b.box([w, 0.3, 0.06], [0, y, z], PAL.paintCream);
  b.box([w + 0.06, 0.04, 0.07], [0, y + 0.16, z], PAL.ironDark);
  endText(b, text, end, 0, y, z + end * 0.03, 0.17, PAL.ink, w - 0.12);
}

export const horseStreetcar: KitEntry<StreetcarOptions> = {
  id: 'rail_streetcar_horse',
  name: 'Horse-drawn streetcar (Grand Terminus)',
  category: 'vehicle/rail/small',
  tags: ['streetcar', 'city', 'interior', 'walkable'],
  variants: [{ id: 'cutaway', name: 'Cutaway', options: { cutaway: true } }],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const number = o.number ?? 10 + rng.int(0, 30);
    const route = o.routeName ?? 'UNION DEPOT';
    const body = PAL.paintMustard;
    const ctx = carShell({
      id: 'rail_streetcar_horse',
      bodyLen: 5.0,
      width: 2.15,
      floorY: 0.82,
      wallH: 2.05,
      platformLen: 0.95,
      roof: 'clerestory',
      windows: { count: 5, w: 0.62, sill: 0.8, top: 1.65 },
      singleTruck: { wheelbase: 1.8 },
      bogie: { wheelR: 0.36 },
      dash: true,
      body,
      trim: PAL.signRed,
      roofCol: PAL.paintCream,
      interiorWall: PAL.woodHoney,
      railCol: PAL.brass,
      ladders: 'diagonal',
      cutaway: o.cutaway,
    });
    const { b, m, floorY, innerX, eaveY } = ctx;
    const hz = ctx.halfLen;
    const w2 = ctx.o.width / 2;
    for (const s of [-1, 1] as const) {
      sideText(b, 'GRAND TERMINUS', s, s * w2, (floorY + 1.65 + eaveY) / 2 + 0.02, 0, 0.16, PAL.signRed, 4.2);
      sideText(b, 'CITY RAILWAY', s, s * w2, floorY + 0.4, 0, 0.14, PAL.signRed, 3.0);
    }
    // longitudinal benches along both walls
    let n = 1;
    for (const s of [-1, 1]) {
      boxF(b, [0.45, 0.45, hz * 2 - 0.4], [s * (innerX - 0.22), floorY + 0.225, 0], PAL.woodWarm, ['-y'], [undefined, undefined, PAL.velvet]);
      m.collider([s * (innerX - 0.22), floorY + 0.225, 0], [0.45, 0.45, hz * 2 - 0.4], 'cover_low');
      for (let k = 0; k < 5; k++) {
        seatAnchor(m, `seat_${n}`, [s * (innerX - 0.25), floorY + 0.47, -hz + 0.7 + k * ((hz * 2 - 1.4) / 4)], true);
        m.anchors[`seat_${n}`]!.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        n++;
      }
    }
    // strap rail, fare box, lamps
    for (const s of [-1, 1]) b.box([0.03, 0.03, hz * 2 - 0.3], [s * 0.45, eaveY - 0.1, 0], PAL.brass);
    b.box([0.2, 0.3, 0.15], [0, floorY + 1.3, -hz + 0.12], PAL.brass);
    for (const e of [-1, 1] as const) {
      routeBoard(b, route, eaveY + 0.45, e * (hz + 0.2), e, 1.6);
      b.box([0.3, 0.3, 0.25], [0.6, floorY + 1.15, e * (hz + 0.95)], PAL.signRed); // dash lamp
      panel(b, 'z', e, [0.6, floorY + 1.15, e * (hz + 1.08)], 0.18, 0.18, PAL.lampGlow);
      // brake staff on each platform
      cylY(b, 0.03, 1.1, [-0.7, floorY + 0.55, e * (hz + 0.7)], PAL.iron, 6);
      cylY(b, 0.18, 0.04, [-0.7, floorY + 1.12, e * (hz + 0.7)], PAL.iron, 8);
    }
    endText(b, String(number), -1, 0, floorY + 0.55, -(hz + 0.95) - 0.035, 0.22, PAL.signRed, 0.8);
    // the draw bar to the horse (part), hinged under the front platform
    const dp = new PartBuilder();
    dp.box([0.1, 0.1, 1.6], [0, 0, -0.8], PAL.woodDark);
    dp.box([0.9, 0.08, 0.08], [0, 0, -1.55], PAL.woodDark);
    const dbar = m.part('draw_bar', dp.build('draw_bar'), [0, 0.75, -(hz + 0.95) - 0.05]);
    m.anchor('horse_hitch', [0, 0, -1.6], [0, 0, 0], dbar);
    m.anchor('driver', [0.2, floorY, -(hz + 0.5)], [0, 0, 0]);
    m.anchor('conductor', [0.2, floorY, hz + 0.5], [0, Math.PI, 0]);
    lamp(b, 0, eaveY + 0.15, 0);
    return finishCar(ctx, 'streetcar_horse', n - 1, {
      wheel_radius_m: 0.36,
      axles_m: [-0.9, 0.9],
      route,
      road_number: number,
      couples: false,
      motive_power: 'one horse at anchor horse_hitch (draw_bar part pivots about Y for steering, about X to droop)',
    });
  },
};

export const electricStreetcar: KitEntry<StreetcarOptions> = {
  id: 'rail_streetcar_electric',
  name: 'Electric streetcar with trolley pole (Grand Terminus)',
  category: 'vehicle/rail/small',
  tags: ['streetcar', 'city', 'interior', 'walkable', 'electric'],
  variants: [
    { id: 'pole_down', name: 'Trolley pole hooked down', options: { poleUp: false } },
    { id: 'cutaway', name: 'Cutaway', options: { cutaway: true } },
  ],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const number = o.number ?? 100 + rng.int(0, 80);
    const route = o.routeName ?? 'EXPOSITION';
    const body = 0x8e2b25;
    const ctx = carShell({
      id: 'rail_streetcar_electric',
      bodyLen: 6.8,
      width: 2.35,
      floorY: 0.95,
      wallH: 2.1,
      platformLen: 1.25,
      roof: 'clerestory',
      windows: { count: 6, w: 0.68, sill: 0.82, top: 1.75 },
      singleTruck: { wheelbase: 2.2 },
      bogie: { wheelR: 0.42 },
      dash: true,
      body,
      trim: PAL.paintCream,
      roofCol: 0x4a4440,
      interiorWall: PAL.woodHoney,
      railCol: PAL.brass,
      ladders: 'diagonal',
      cutaway: o.cutaway,
    });
    const { b, m, floorY, innerX, eaveY, roofTopY } = ctx;
    const hz = ctx.halfLen;
    const w2 = ctx.o.width / 2;
    for (const s of [-1, 1] as const) {
      sideText(b, 'GRAND TERMINUS', s, s * w2, (floorY + 1.75 + eaveY) / 2 + 0.02, 0, 0.17, PAL.paintCream, 5);
      sideText(b, 'ELECTRIC', s, s * w2, floorY + 0.42, 0, 0.18, PAL.gold, 3);
    }
    // cross benches (walkover) either side of the aisle
    let n = 1;
    ctx.windowZs.forEach((wz) => {
      for (const s of [-1, 1]) {
        const bw = innerX - 0.32;
        const x = s * (0.3 + bw / 2);
        boxF(b, [bw, 0.45, 0.45], [x, floorY + 0.225, wz], PAL.woodHoney, ['-y'], [PAL.woodWarm, PAL.woodWarm]);
        boxF(b, [bw, 0.5, 0.07], [x, floorY + 0.7, wz + 0.2], PAL.woodHoney, ['-y']);
        m.collider([x, floorY + 0.4, wz], [bw, 0.8, 0.5], 'cover_low');
        for (const k of [-1, 1]) seatAnchor(m, `seat_${n++}`, [x + (k * bw) / 4, floorY + 0.47, wz], true);
      }
    });
    // platforms: controller (part) and brake handle at each end, headlamp, fender
    for (const e of [-1, 1] as const) {
      const pz = e * (hz + 0.85);
      boxF(b, [0.3, 1.0, 0.25], [0.55, floorY + 0.5, pz], PAL.ironDark, ['-y']);
      const cpb = new PartBuilder();
      cpb.box([0.04, 0.04, 0.3], [0, 0, 0.15], PAL.brass);
      cpb.box([0.06, 0.08, 0.06], [0, 0.03, 0.3], PAL.woodDark);
      const cpart = m.part(e < 0 ? 'controller' : 'controller_rear', cpb.build('controller'), [0.55, floorY + 1.02, pz]);
      cpart.rotation.y = e < 0 ? 0 : Math.PI;
      cylY(b, 0.03, 1.1, [-0.6, floorY + 0.55, pz], PAL.iron, 6);
      cylY(b, 0.17, 0.04, [-0.6, floorY + 1.12, pz], PAL.iron, 8);
      m.anchor(e < 0 ? 'motorman' : 'motorman_rear', [0.2, floorY, pz - e * 0.05], [0, e < 0 ? 0 : Math.PI, 0]);
      // headlamp on the dash
      const dz = e * (hz + 1.25 - 0.04);
      cylY(b, 0.16, 0.3, [0, floorY + 0.85, dz + e * 0.14], PAL.ironDark, 8);
      panel(b, 'z', e, [0, floorY + 0.85, dz + e * 0.305], 0.2, 0.2, PAL.lampGlow);
      m.anchor(e < 0 ? 'headlamp' : 'headlamp_rear', [0, floorY + 0.85, dz + e * 0.32]);
      // slatted fender (lifeguard) under the dash
      for (let k = 0; k < 4; k++) b.box([1.6, 0.04, 0.06], [0, 0.22 + k * 0.09, dz + e * (0.1 + k * 0.05)], PAL.ironDark);
      routeBoard(b, route, eaveY + 0.5, e * (hz + 0.35), e, 1.7);
      endText(b, String(number), e, 0, floorY + 0.45, dz + e * 0.035, 0.2, PAL.paintCream, 0.8);
    }
    // roof: trolley base and pole (part). The pole trails toward +Z; rotation.x lifts it to the wire.
    const baseZ = 1.6;
    b.box([0.5, 0.12, 0.5], [0, roofTopY + 0.06, baseZ], PAL.ironDark);
    b.box([0.12, 0.12, 2.6], [0.5, roofTopY + 0.03, 0], PAL.woodGrey); // trolley board
    const pole = new PartBuilder();
    const poleLen = 4.2;
    pole.box([0.18, 0.18, 0.4], [0, 0.0, 0.1], PAL.iron);
    pole.box([0.06, 0.06, poleLen], [0, 0, poleLen / 2], PAL.ironDark);
    pole.box([0.1, 0.16, 0.16], [0, 0.06, poleLen], PAL.brass); // trolley wheel harp
    const pp = m.part('trolley_pole', pole.build('trolley_pole'), [0, roofTopY + 0.15, baseZ]);
    const wireY = 5.6;
    const lift = Math.asin(Math.min(1, (wireY - (roofTopY + 0.15)) / poleLen));
    pp.rotation.x = (o.poleUp ?? true) ? -lift : -0.08;
    m.anchor('trolley_tip', [0, 0.14, poleLen], [0, 0, 0], pp);
    // a rope from the pole end to the rear dash for the conductor
    b.box([0.25, 0.25, 0.4], [0, roofTopY + 0.05, -1.6], PAL.iron); // resistor grid box
    lamp(b, 0, eaveY + 0.15, -1.2);
    lamp(b, 0, eaveY + 0.15, 1.2);
    return finishCar(ctx, 'streetcar_electric', n - 1, {
      wheel_radius_m: 0.42,
      axles_m: [-1.1, 1.1],
      route,
      road_number: number,
      couples: false,
      trolley: { part: 'trolley_pole', tip_anchor: 'trolley_tip', length_m: poleLen, wire_height_m: wireY, rule: 'rotation.x = -asin((wire_y - pivot_y) / length_m)' },
    });
  },
};
