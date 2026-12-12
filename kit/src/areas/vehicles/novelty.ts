import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { VPAL, addWheel, beam, bench, boxCol, finishVehicle, lanternGeo, vrng, wheelCols } from './lib';
import { steps } from './wagons';

/** Pedal crank as part `pedals` (rotation.x turns it), centred on `pivot`. */
function crank(m: ModelBuilder, pivot: Vec3, arm: number, halfW: number, parent?: import('three').Object3D) {
  const pb = new PartBuilder();
  for (const s of [-1, 1]) {
    pb.box([0.025, arm, 0.03], [s * halfW, (s * arm) / 2, 0], PAL.steel);
    pb.box([0.1, 0.03, 0.06], [s * (halfW + 0.05), s * arm, 0], PAL.ironDark);
  }
  pb.box([halfW * 2, 0.03, 0.03], [0, 0, 0], PAL.steel);
  return m.part('pedals', pb.build('pedals'), pivot, parent ?? m.root);
}

// ------------------------------------------------------------------ penny-farthing

const penny: KitEntry<{ steerRad: number }> = {
  id: 'vehicle_penny_farthing',
  name: 'Penny-farthing bicycle',
  category: 'vehicle/road/novelty',
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_penny_farthing', seed);
    const frame = rng.pick<number>([VPAL.black, PAL.paintNavy, PAL.paintRed, VPAL.coachGreen]);
    const m = new ModelBuilder('vehicle_penny_farthing');
    const b = new PartBuilder();
    const rf = 0.66, rr = 0.2, zf = -0.32, zr = 0.62;
    // steering head: the fork, handlebar and the big wheel turn together about Y at the front hub
    const st = new PartBuilder();
    for (const s of [-1, 1]) beam(st, [s * 0.07, 0, 0], [s * 0.04, rf + 0.12, 0.05], 0.03, frame);
    st.box([0.1, 0.06, 0.06], [0, rf + 0.14, 0.05], frame);
    st.box([0.62, 0.025, 0.025], [0, rf + 0.2, 0.0], PAL.steel);
    for (const s of [-1, 1]) st.box([0.03, 0.03, 0.1], [s * 0.31, rf + 0.19, 0.03], PAL.leatherDark);
    const steer = m.part('steer', st.build('steer'), [0, rf, zf]);
    steer.rotation.y = options.steerRad ?? 0;
    addWheel(m, 'wheel_f', [0, 0, 0], { r: rf, w: 0.04, sides: 14, spokes: 12, spokeT: 0.008, rimDepth: 0.035, rim: PAL.ironDark, tire: VPAL.black, spoke: PAL.nickel, hub: PAL.nickel, hubLen: 0.14, hubR: 0.045 }, steer);
    crank(m, [0, 0, 0], 0.13, 0.1, steer);
    // the backbone curving from the head down to the little wheel
    const pts: Vec3[] = [[0, rf * 2 + 0.12, zf + 0.06], [0, rf * 2 + 0.05, zf + 0.35], [0, rf * 1.4, zf + 0.68], [0, rr + 0.25, zr - 0.08], [0, rr, zr]];
    for (let i = 0; i < pts.length - 1; i++) beam(b, pts[i]!, pts[i + 1]!, 0.045, frame);
    for (const s of [-1, 1]) beam(b, [0, rr + 0.25, zr - 0.08], [s * 0.05, rr, zr], 0.025, frame);
    addWheel(m, 'wheel_r', [0, rr, zr], { r: rr, w: 0.035, sides: 8, spokes: 4, spokeT: 0.01, rim: PAL.ironDark, tire: VPAL.black, spoke: PAL.nickel });
    // saddle on its spring, a step peg on the backbone
    const sy = rf * 2 + 0.12;
    b.box([0.2, 0.04, 0.26], [0, sy + 0.05, zf + 0.28], PAL.leatherDark);
    b.box([0.03, 0.06, 0.2], [0, sy + 0.01, zf + 0.25], PAL.steel);
    b.box([0.12, 0.025, 0.04], [0.05, rr + 0.35, zr - 0.22], PAL.steel);
    m.anchor('seat_driver', [0, sy + 0.07, zf + 0.28]);
    m.anchor('step_l', [-0.35, 0, zr - 0.2], [0, -Math.PI / 2, 0]);
    m.anchor('step_r', [0.35, 0, zr - 0.2], [0, Math.PI / 2, 0]);
    m.anchor('handlebar', [0, rf * 2 + 0.2, zf]);
    m.anchor('brake', [0.28, rf * 2 + 0.2, zf]);
    boxCol(m, [-0.08, 0, zf - rf], [0.08, rf * 2 + 0.2, zf + rf], 'prop');
    boxCol(m, [-0.06, 0, zf + rf], [0.06, rf * 1.4, zr + rr], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'penny_farthing', team_size: 0, wheel_radius_m: rf, wheel_radius_rear_m: rr, cargo_capacity_kg: 0,
      pedals_drive: 'wheel_f (direct, 1:1)', needs_support_when_parked: true, steer_part: 'steer',
    });
  },
};

// ------------------------------------------------------------------ safety bicycle

const safety: KitEntry<{ steerRad: number }> = {
  id: 'vehicle_safety_bicycle',
  name: 'Safety bicycle',
  category: 'vehicle/road/novelty',
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_safety_bicycle', seed);
    const frame = rng.pick<number>([VPAL.black, PAL.paintRed, PAL.paintNavy, PAL.paintGreen, PAL.paintCream]);
    const m = new ModelBuilder('vehicle_safety_bicycle');
    const b = new PartBuilder();
    const r = 0.36, zf = -0.54, zr = 0.52, bbY = 0.3, bbZ = 0.08;
    const wo = { r, w: 0.035, sides: 12, spokes: 8, spokeT: 0.008, rimDepth: 0.03, rim: PAL.ironDark, tire: VPAL.black, spoke: PAL.nickel, hub: PAL.nickel };
    // diamond frame
    const head: Vec3 = [0, 0.78, zf + 0.1], headLow: Vec3 = [0, 0.62, zf + 0.06], seatTop: Vec3 = [0, 0.84, bbZ + 0.12], bb: Vec3 = [0, bbY, bbZ];
    beam(b, head, seatTop, 0.035, frame);
    beam(b, headLow, bb, 0.04, frame);
    beam(b, bb, seatTop, 0.035, frame);
    for (const s of [-1, 1]) {
      beam(b, [s * 0.04, bbY, bbZ], [s * 0.05, r, zr], 0.025, frame);
      beam(b, [s * 0.02, 0.82, bbZ + 0.1], [s * 0.05, r, zr], 0.022, frame);
    }
    b.prism(0.1, 0.02, 10, [0.07, bbY, bbZ], PAL.steel, { rot: [0, 0, Math.PI / 2] }); // chainring
    b.box([0.012, 0.02, zr - bbZ], [0.07, bbY + 0.03, (zr + bbZ) / 2], PAL.ironDark); // chain
    b.box([0.012, 0.02, zr - bbZ], [0.07, bbY - 0.07, (zr + bbZ) / 2], PAL.ironDark);
    b.box([0.12, 0.05, 0.24], [0, 0.92, bbZ + 0.16], PAL.leatherDark);
    b.box([0.025, 0.1, 0.025], [0, 0.87, bbZ + 0.14], PAL.steel);
    // steering: fork, stem and moustache bars turn about Y at the front hub
    const st = new PartBuilder();
    for (const s of [-1, 1]) beam(st, [s * 0.05, 0, 0], [s * 0.02, 0.42 - 0.0, 0.08], 0.022, frame);
    st.box([0.04, 0.24, 0.04], [0, 0.5, 0.1], PAL.nickel);
    for (const s of [-1, 1]) beam(st, [0, 0.62, 0.1], [s * 0.26, 0.58, 0.2], 0.022, PAL.nickel);
    for (const s of [-1, 1]) st.box([0.03, 0.03, 0.1], [s * 0.26, 0.58, 0.24], PAL.leatherDark);
    const steer = m.part('steer', st.build('steer'), [0, r, zf]);
    steer.rotation.y = options.steerRad ?? 0;
    addWheel(m, 'wheel_f', [0, 0, 0], wo, steer);
    addWheel(m, 'wheel_r', [0, r, zr], wo);
    crank(m, [0, bbY, bbZ], 0.16, 0.09);
    b.box([0.07, 0.08, 0.06], [0.0, 0.52, zf - 0.04], PAL.brass);
    b.box([0.05, 0.05, 0.01], [0.0, 0.52, zf - 0.075], PAL.glassLit);
    m.anchor('lantern', [0, 0.52, zf - 0.08]);
    m.anchor('seat_driver', [0, 0.95, bbZ + 0.16]);
    m.anchor('handlebar', [0, r + 0.6, zf + 0.15]);
    m.anchor('step_l', [-0.35, 0, 0], [0, -Math.PI / 2, 0]);
    m.anchor('step_r', [0.35, 0, 0], [0, Math.PI / 2, 0]);
    m.anchor('brake', [0.26, r + 0.58, zf + 0.24]);
    boxCol(m, [-0.08, 0, zf - r], [0.08, 0.95, zr + r], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'safety_bicycle', team_size: 0, wheel_radius_m: r, cargo_capacity_kg: 0, pedals_drive: 'wheel_r (chain, 2.5:1)',
      needs_support_when_parked: true, steer_part: 'steer',
    });
  },
};

// ------------------------------------------------------------------ horseless carriage

const motor: KitEntry<{ steerRad: number }> = {
  id: 'vehicle_horseless_carriage',
  name: 'Horseless carriage',
  category: 'vehicle/road/novelty',
  tags: ['motor', 'comedy', 'frightens_horses'],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_horseless_carriage', seed);
    const c = rng.pick<number>([PAL.paintRed, PAL.paintMustard, VPAL.coachGreen, PAL.paintBlue]);
    const wheelC = rng.pick<number>([VPAL.black, PAL.paintCream, VPAL.wheelYellow]);
    const m = new ModelBuilder('vehicle_horseless_carriage');
    const b = new PartBuilder();
    const rF = 0.42, rR = 0.5, track = 1.3, zF = -0.75, zR = 0.75;
    const wo = { w: 0.045, spokes: 8, spokeT: 0.015, rimDepth: 0.035, rim: wheelC, tire: VPAL.black, hub: PAL.brass, sides: 10 };
    addWheel(m, 'wheel_rl', [-track / 2, rR, zR], { r: rR, ...wo });
    addWheel(m, 'wheel_rr', [track / 2, rR, zR], { r: rR, ...wo });
    b.box([track, 0.06, 0.06], [0, rR, zR], PAL.ironDark);
    const ax = new PartBuilder();
    ax.box([track, 0.05, 0.05], [0, 0, 0], PAL.ironDark);
    ax.box([0.5, 0.04, 0.05], [0, 0.12, 0], PAL.ironDark); // the spring
    const axle = m.part('axle_front', ax.build('axle_front'), [0, rF, zF]);
    axle.rotation.y = options.steerRad ?? 0;
    addWheel(m, 'wheel_fl', [-track / 2, 0, 0], { r: rF, ...wo }, axle);
    addWheel(m, 'wheel_fr', [track / 2, 0, 0], { r: rF, ...wo }, axle);
    // spindly perch and springs
    beam(b, [0, rF + 0.12, zF], [0, rR + 0.1, zR], 0.05, PAL.ironDark);
    b.box([0.6, 0.04, 0.06], [0, rR + 0.12, zR], PAL.ironDark);
    // buggy body with a curly dash; the engine lives under the seat
    const y0 = 0.68, hw = 0.42;
    b.box([2 * hw, 0.3, 1.5], [0, y0 + 0.15, 0.05], c);
    b.box([2 * hw + 0.02, 0.03, 1.52], [0, y0 + 0.3, 0.05], PAL.brass);
    beam(b, [0, y0 + 0.3, -0.7], [0, y0 + 0.62, -0.85], 2 * hw, PAL.leatherDark, 0.03);
    b.box([0.66, 0.28, 0.5], [0, y0 + 0.44, 0.35], shade(c, -0.25)); // engine box
    for (let i = 0; i < 4; i++) b.box([0.68, 0.025, 0.02], [0, y0 + 0.36 + i * 0.05, 0.6], PAL.ironDark); // cooling louvres
    bench(b, [0, y0 + 0.62, 0.35], 2 * hw + 0.02, 0.48, c, 0.36, PAL.leatherDark);
    m.anchor('seat_driver', [-0.2, y0 + 0.62, 0.35]);
    m.anchor('seat_1', [0.2, y0 + 0.62, 0.35]);
    // chain drive and the exhaust, which pops
    b.prism(0.09, 0.02, 8, [0.32, y0 + 0.08, 0.5], PAL.steel, { rot: [0, 0, Math.PI / 2] });
    beam(b, [0.33, y0 + 0.08, 0.5], [0.33, rR, zR], 0.02, PAL.ironDark);
    b.prism(0.04, 0.5, 6, [-0.25, y0 - 0.06, 0.85], PAL.ironDark, { rot: [Math.PI / 2, 0, 0] });
    m.anchor('exhaust', [-0.25, y0 - 0.06, 1.12], [0, Math.PI, 0]);
    // flywheel on the left, visible and alarming
    const fw = new PartBuilder();
    fw.prism(0.18, 0.04, 10, [0, 0, 0], PAL.ironDark, { rot: [0, 0, Math.PI / 2] });
    fw.box([0.05, 0.3, 0.04], [0, 0, 0], PAL.steel);
    m.part('flywheel', fw.build('flywheel'), [-hw - 0.03, y0 + 0.2, 0.35]);
    // tiller: a bent rod rising from the floor at the driver's side; rotation.y steers
    const tl = new PartBuilder();
    tl.box([0.03, 0.5, 0.03], [0, 0.25, 0], PAL.brass);
    tl.box([0.03, 0.03, 0.3], [0, 0.5, 0.14], PAL.brass);
    tl.box([0.05, 0.05, 0.1], [0, 0.5, 0.3], PAL.leatherDark);
    m.part('tiller', tl.build('tiller'), [-0.2, y0 + 0.3, -0.35]);
    m.anchor('steering', [-0.2, y0 + 0.8, -0.05]);
    // brass lamp and the bulb horn
    lanternGeo(b, [hw + 0.08, y0 + 0.45, -0.7]);
    m.anchor('lantern', [hw + 0.08, y0 + 0.45, -0.7]);
    b.box([0.04, 0.04, 0.2], [-hw - 0.04, y0 + 0.55, -0.7], PAL.brass);
    b.prism(0.05, 0.08, 6, [-hw - 0.04, y0 + 0.55, -0.82], PAL.brass, { rot: [Math.PI / 2, 0, 0], radiusTop: 0.025 });
    b.box([0.07, 0.07, 0.07], [-hw - 0.04, y0 + 0.55, -0.58], VPAL.black);
    m.anchor('horn', [-hw - 0.04, y0 + 0.55, -0.86]);
    m.anchor('brake', [hw - 0.05, y0 + 0.55, 0.0]);
    m.anchor('cargo', [0, y0 + 0.3, -0.35]);
    steps(m, 0.95, 0.2);
    boxCol(m, [-hw, y0, -0.7], [hw, y0 + 0.3, 0.8], 'floor');
    boxCol(m, [-hw, y0 + 0.3, 0.1], [hw, y0 + 0.98, 0.6], 'prop');
    wheelCols(m, track, rF, rR, zF, zR, 0.06);
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'horseless_carriage', team_size: 0, wheel_radius_m: rR, wheel_radius_front_m: rF, cargo_capacity_kg: 60,
      top_speed_mps: 5.5, frightens_horses: true, horsepower: 2.5, steer_part: 'axle_front (driven by tiller)',
    });
  },
};

// ------------------------------------------------------------------ hot-air balloon

const balloon: KitEntry<{ envelope: 'stripes' | 'gores' }> = {
  id: 'vehicle_hot_air_balloon',
  name: 'Hot-air balloon',
  category: 'vehicle/road/novelty',
  tags: ['air'],
  build(_o = {}, seed = 1) {
    const rng = vrng('vehicle_hot_air_balloon', seed);
    const c1 = rng.pick<number>([VPAL.balloonRed, VPAL.balloonBlue, PAL.paintGreen, PAL.paintPlum]);
    const c2 = rng.pick<number>([VPAL.balloonCream, PAL.paintMustard]);
    const m = new ModelBuilder('vehicle_hot_air_balloon');
    const b = new PartBuilder();
    // wicker basket
    const bw = 1.3, bd = 1.1, bh = 1.05;
    b.box([bw, 0.08, bd], [0, 0.04, 0], PAL.woodWarm);
    for (const s of [-1, 1]) {
      b.box([0.06, bh, bd], [s * (bw / 2 - 0.03), bh / 2, 0], PAL.thatch);
      b.box([bw, bh, 0.06], [0, bh / 2, s * (bd / 2 - 0.03)], PAL.thatch);
      b.box([0.08, 0.06, bd + 0.04], [s * (bw / 2 - 0.03), bh, 0], PAL.leather);
      b.box([bw + 0.04, 0.06, 0.08], [0, bh, s * (bd / 2 - 0.03)], PAL.leather);
      b.box([0.14, 0.24, 0.16], [s * (bw / 2 + 0.07), bh - 0.25, 0.2], PAL.canvas); // sandbag
    }
    // ropes and the burner frame
    const ringY = 3.4, ringR = 0.75;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      beam(b, [sx * (bw / 2 - 0.05), bh, sz * (bd / 2 - 0.05)], [sx * ringR * 0.7, ringY, sz * ringR * 0.7], 0.025, PAL.rope);
      beam(b, [sx * (bw / 2 - 0.05), bh, sz * (bd / 2 - 0.05)], [sx * 0.3, 2.4, sz * 0.3], 0.03, PAL.ironDark);
    }
    b.box([0.66, 0.05, 0.66], [0, 2.4, 0], PAL.ironDark);
    b.prism(0.18, 0.3, 8, [0, 2.6, 0], PAL.copper, { radiusTop: 0.12 });
    m.anchor('burner', [0, 2.78, 0]);
    // the envelope: stacked frustums, banded
    const prof: [number, number][] = [[0.6, ringY], [2.2, 5.0], [3.3, 7.0], [3.5, 8.6], [3.0, 10.4], [1.7, 11.7], [0.0, 12.2]];
    for (let i = 0; i < prof.length - 1; i++) {
      const [r0, y0] = prof[i]!, [r1, y1] = prof[i + 1]!;
      b.prism(r0, y1 - y0, 10, [0, (y0 + y1) / 2, 0], i % 2 ? c2 : c1, { radiusTop: r1 });
    }
    b.prism(0.62, 0.15, 10, [0, ringY - 0.05, 0], PAL.leatherDark);
    m.anchor('seat_driver', [0.3, 0.08, 0.25]);
    m.anchor('seat_1', [-0.3, 0.08, 0.25]);
    m.anchor('seat_2', [-0.3, 0.08, -0.25]);
    m.anchor('seat_3', [0.3, 0.08, -0.25]);
    m.anchor('tether', [0, 0.3, bd / 2 + 0.05]);
    m.anchor('cargo', [0, 0.08, 0]);
    m.anchor('step_l', [-1.0, 0, 0], [0, -Math.PI / 2, 0]);
    m.anchor('step_r', [1.0, 0, 0], [0, Math.PI / 2, 0]);
    m.anchor('lantern', [0, 2.78, 0]);
    boxCol(m, [-bw / 2, 0, -bd / 2], [bw / 2, 0.08, bd / 2], 'floor');
    for (const s of [-1, 1]) {
      boxCol(m, [s > 0 ? bw / 2 - 0.06 : -bw / 2, 0.08, -bd / 2], [s > 0 ? bw / 2 : -bw / 2 + 0.06, bh, bd / 2], 'cover_low');
      boxCol(m, [-bw / 2, 0.08, s > 0 ? bd / 2 - 0.06 : -bd / 2], [bw / 2, bh, s > 0 ? bd / 2 : -bd / 2 + 0.06], 'cover_low');
    }
    m.collider([0, 8.3, 0], [6.6, 7.4, 6.6], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'hot_air_balloon', team_size: 0, cargo_capacity_kg: 350, lift_kg: 450, envelope_volume_m3: 2200 });
  },
};

// ------------------------------------------------------------------ steam traction engine

const traction: KitEntry<{ steerRad: number }> = {
  id: 'vehicle_steam_traction_engine',
  name: 'Steam traction engine',
  category: 'vehicle/road/novelty',
  tags: ['steam'],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_steam_traction_engine', seed);
    const c = rng.pick<number>([PAL.paintGreen, PAL.paintRed, PAL.paintNavy, PAL.paintBarn]);
    const wheelC = rng.pick<number>([PAL.paintRed, PAL.paintMustard, PAL.paintRed]);
    const m = new ModelBuilder('vehicle_steam_traction_engine');
    const b = new PartBuilder();
    const rR = 0.85, rF = 0.5, trackR = 1.75, trackF = 1.3, zR = 0.75, zF = -1.55;
    addWheel(m, 'wheel_rl', [-trackR / 2, rR, zR], { r: rR, w: 0.32, sides: 12, spokes: 8, spokeT: 0.05, rim: wheelC, tire: PAL.iron, hubLen: 0.5 });
    addWheel(m, 'wheel_rr', [trackR / 2, rR, zR], { r: rR, w: 0.32, sides: 12, spokes: 8, spokeT: 0.05, rim: wheelC, tire: PAL.iron, hubLen: 0.5 });
    b.box([trackR - 0.2, 0.12, 0.12], [0, rR, zR], PAL.ironDark);
    const ax = new PartBuilder();
    ax.box([trackF, 0.12, 0.12], [0, 0, 0], PAL.ironDark);
    ax.box([0.2, 0.35, 0.2], [0, 0.22, 0], PAL.ironDark);
    const axle = m.part('axle_front', ax.build('axle_front'), [0, rF, zF]);
    axle.rotation.y = options.steerRad ?? 0;
    for (const s of [-1, 1]) addWheel(m, s < 0 ? 'wheel_fl' : 'wheel_fr', [s * trackF / 2, 0, 0], { r: rF, w: 0.18, sides: 10, spokes: 6, spokeT: 0.04, rim: wheelC, tire: PAL.iron }, axle);
    // boiler, smokebox and chimney
    const by = 1.38, br = 0.45;
    b.prism(br, 2.0, 10, [0, by, -0.6], c, { rot: [Math.PI / 2, 0, 0] });
    b.prism(br + 0.04, 0.5, 10, [0, by, -1.75], PAL.ironDark, { rot: [Math.PI / 2, 0, 0] });
    for (const z of [-1.2, -0.3]) b.prism(br + 0.015, 0.05, 10, [0, by, z], PAL.brass, { rot: [Math.PI / 2, 0, 0] });
    b.prism(0.14, 1.3, 8, [0, by + 1.05, -1.75], PAL.ironDark);
    b.prism(0.2, 0.16, 8, [0, by + 1.72, -1.75], PAL.ironDark, { radiusTop: 0.17 });
    m.anchor('smoke', [0, by + 1.82, -1.75]);
    // cylinder and governor on top, the firebox at the back
    b.box([0.4, 0.3, 0.8], [0, by + br + 0.12, -1.1], shade(c, -0.25));
    b.prism(0.04, 0.3, 6, [0.1, by + br + 0.4, -0.7], PAL.brass);
    b.box([1.0, 1.25, 0.8], [0, 1.25, 0.65], c);
    b.box([1.04, 0.05, 0.84], [0, 1.9, 0.65], PAL.brass);
    b.box([0.6, 0.05, 0.05], [0, by + 0.15, 1.06], PAL.brass); // gauge rail
    m.anchor('whistle', [0.25, 2.0, 0.6]);
    // flywheel on the right (part, rotation.x) and the belt pulley shaft
    const fw = new PartBuilder();
    fw.prism(0.62, 0.12, 12, [0, 0, 0], PAL.ironDark, { rot: [0, 0, Math.PI / 2] });
    fw.prism(0.48, 0.13, 12, [0, 0, 0], shade(c, -0.1), { rot: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 2; i++) fw.box([0.14, 0.92, 0.07], [0, 0, 0], PAL.ironDark, { rot: [(i * Math.PI) / 2, 0, 0] });
    m.part('flywheel', fw.build('flywheel'), [0.62, by + 0.35, -0.95]);
    // footplate and canopy
    b.box([1.5, 0.08, 0.9], [0, 0.55, 1.4], PAL.ironDark);
    for (const s of [-1, 1]) b.box([0.08, 0.55, 0.06], [s * 0.72, 0.85, 1.83], PAL.ironDark);
    for (const sx of [-1, 1]) for (const z of [-1.1, 1.8]) b.box([0.06, 3.0 - 1.4, 0.06], [sx * 0.78, 2.2, z], PAL.ironDark);
    b.box([1.8, 0.06, 3.3], [0, 3.0, 0.35], shade(c, -0.15));
    b.box([1.84, 0.05, 0.05], [0, 2.96, -1.32], PAL.brass);
    m.anchor('seat_driver', [0.35, 0.59, 1.45]);
    m.anchor('seat_1', [-0.35, 0.59, 1.45]);
    m.anchor('step_l', [-1.25, 0, 1.5], [0, -Math.PI / 2, 0]);
    m.anchor('step_r', [1.25, 0, 1.5], [0, Math.PI / 2, 0]);
    m.anchor('steering', [-0.4, 1.3, 1.1]);
    b.prism(0.18, 0.04, 8, [-0.4, 1.3, 1.1], PAL.ironDark, { rot: [Math.PI / 2 - 0.4, 0, 0] });
    m.anchor('brake', [0.55, 1.2, 1.15]);
    m.anchor('coupler_rear', [0, 0.6, 1.9]);
    m.anchor('cargo', [0, 0.6, 1.4]);
    lanternGeo(b, [0.8, 1.6, -1.15]);
    m.anchor('lantern', [0.8, 1.6, -1.15]);
    boxCol(m, [-0.5, by - br, -2.0], [0.5, by + br, 0.25], 'cover_high');
    boxCol(m, [-0.5, 0.62, 0.25], [0.5, 1.88, 1.05], 'cover_high');
    boxCol(m, [-0.75, 0.51, 0.95], [0.75, 0.59, 1.85], 'floor');
    boxCol(m, [-0.9, 2.97, -1.3], [0.9, 3.03, 2.0], 'roof');
    for (const s of [-1, 1]) {
      m.collider([s * trackR / 2, rR, zR], [0.32, 2 * rR, 2 * rR], 'cover_low');
      m.collider([s * trackF / 2, rF, zF], [0.18, 2 * rF, 2 * rF], 'prop');
    }
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'traction_engine', team_size: 0, wheel_radius_m: rR, wheel_radius_front_m: rF, track_front_m: trackF,
      cargo_capacity_kg: 0, tow_capacity_kg: 12000, top_speed_mps: 2.2,
    });
  },
};

export const noveltyEntries: KitEntry<any>[] = [penny, safety, motor, balloon, traction];
