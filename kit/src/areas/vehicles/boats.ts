import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { VPAL, beam, boxCol, finishVehicle, hull, lanternGeo, railing, sheerLine, vrng } from './lib';
import type { Station } from './lib';

/**
 * Boats. Origin on the waterline at the hull's centre; bow toward -Z.
 * Every boat gives draft_m, beam_m, freeboard_m and mooring anchors fore and aft.
 */

export function boatMeta(st: Station[]) {
  const beamM = 2 * Math.max(...st.map((s) => s.hb));
  const draft = -Math.min(...st.map((s) => s.keel));
  return { beam_m: Math.round(beamM * 100) / 100, draft_m: Math.round(draft * 100) / 100 };
}

/** An oar as a part, pivoting at the rowlock; side -1 left, +1 right. rotation.y sweeps, rotation.z lifts. */
function oar(m: ModelBuilder, name: string, side: 1 | -1, lock: Vec3, inboard: number, outboard: number, color: number) {
  const pb = new PartBuilder();
  const handle: Vec3 = [-side * inboard, 0.12, 0];
  const blade: Vec3 = [side * outboard, -lock[1] + 0.02, 0];
  beam(pb, handle, blade, 0.045, color);
  const f = 0.88;
  pb.box([0.5, 0.025, 0.16], [side * outboard * f + side * 0.05, blade[1] * f + 0.1 * (1 - f) + 0.03, 0], shade(color, 0.1), { rot: [0, 0, side * Math.atan2(lock[1], outboard + inboard)] });
  pb.box([0.12, 0.05, 0.05], [handle[0], handle[1], 0], PAL.leatherDark);
  return m.part(name, pb.build(name), lock);
}

// ------------------------------------------------------------------ canoe

const canoe: KitEntry<Record<string, never>> = {
  id: 'vehicle_canoe',
  name: 'Canoe',
  category: 'vehicle/water/small',
  build(_o = {}, seed = 1) {
    const rng = vrng('vehicle_canoe', seed);
    const c = rng.pick<number>([PAL.paintRed, PAL.paintGreen, PAL.woodHoney, PAL.paintTeal, VPAL.canvasDirty]);
    const m = new ModelBuilder('vehicle_canoe');
    const b = new PartBuilder();
    const st: Station[] = [
      { z: -2.4, hb: 0, deck: 0.5, keel: 0.02 },
      { z: -1.95, hb: 0.25, deck: 0.38, keel: -0.08 },
      { z: -1.0, hb: 0.4, deck: 0.31, keel: -0.12 },
      { z: 0, hb: 0.43, deck: 0.29, keel: -0.13 },
      { z: 1.0, hb: 0.4, deck: 0.31, keel: -0.12 },
      { z: 1.95, hb: 0.25, deck: 0.38, keel: -0.08 },
      { z: 2.4, hb: 0, deck: 0.5, keel: 0.02 },
    ];
    hull(b, st, c, { open: true, inner: PAL.woodHoney });
    sheerLine(b, st, PAL.woodWarm, 0.05, 0.04);
    for (const z of [-1.45, 0, 1.45]) b.box([z === 0 ? 0.84 : 0.66, 0.03, 0.08], [0, z === 0 ? 0.28 : 0.3, z], PAL.woodWarm);
    b.box([0.4, 0.05, 0.3], [0, 0.18, 1.6], PAL.woodPale); // stern seat
    b.box([0.4, 0.05, 0.3], [0, 0.18, -1.55], PAL.woodPale);
    // a paddle laid across, as a part (the game swaps it into the hands)
    const pd = new PartBuilder();
    pd.box([0.03, 0.03, 1.1], [0, 0, 0], PAL.woodPale);
    pd.box([0.16, 0.02, 0.42], [0, 0, 0.72], PAL.woodPale);
    m.part('paddle', pd.build('paddle'), [0.12, 0.14, 0.2]).rotation.y = 0.2;
    m.anchor('seat_driver', [0, 0.23, 1.6], [0, 0, 0]);
    m.anchor('seat_1', [0, 0.23, -1.55]);
    m.anchor('seat_2', [0, 0.02, 0.2]);
    m.anchor('oar_l', [-0.42, 0.3, 1.4]);
    m.anchor('oar_r', [0.42, 0.3, 1.4]);
    m.anchor('mooring_fore', [0, 0.45, -2.35]);
    m.anchor('mooring_aft', [0, 0.45, 2.35]);
    m.anchor('cargo', [0, -0.08, 0.4]);
    boxCol(m, [-0.43, -0.13, -2.0], [0.43, 0.3, 2.0], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'canoe', team_size: 0, cargo_capacity_kg: 300, ...boatMeta(st), freeboard_m: 0.29, propulsion: 'paddle' });
  },
};

// ------------------------------------------------------------------ rowboat

const rowboat: KitEntry<{ oarSweepRad: number }> = {
  id: 'vehicle_rowboat',
  name: 'Rowboat',
  category: 'vehicle/water/small',
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_rowboat', seed);
    const c = rng.pick<number>([PAL.paintWhite, PAL.paintTeal, PAL.paintGreen, PAL.paintBlue, PAL.paintRed]);
    const m = new ModelBuilder('vehicle_rowboat');
    const b = new PartBuilder();
    const st: Station[] = [
      { z: -2.1, hb: 0, deck: 0.62, keel: 0.08 },
      { z: -1.6, hb: 0.46, deck: 0.52, keel: -0.13 },
      { z: -0.6, hb: 0.7, deck: 0.46, keel: -0.2 },
      { z: 0.6, hb: 0.68, deck: 0.46, keel: -0.2 },
      { z: 1.6, hb: 0.58, deck: 0.5, keel: -0.14 },
      { z: 2.1, hb: 0.5, deck: 0.54, keel: -0.05 },
    ];
    hull(b, st, c, { open: true, inner: PAL.woodHoney, bottom: PAL.paintRed, bootY: 0.02 });
    sheerLine(b, st, shade(c, -0.35), 0.06, 0.05);
    b.box([0.04, 0.6, 0.06], [0, 0.18, 2.1], PAL.woodDark); // rudder post
    for (const z of [-0.95, 0.1]) b.box([1.3, 0.04, 0.22], [0, 0.32, z], PAL.woodHoney);
    b.box([1.1, 0.04, 0.5], [0, 0.32, 1.65], PAL.woodHoney); // stern sheets
    b.box([1.1, 0.04, 1.6], [0, -0.1, 0.4], shade(PAL.woodHoney, -0.2)); // floorboards
    const lockZ = 0.45;
    for (const s of [-1, 1] as const) {
      b.box([0.05, 0.1, 0.05], [s * 0.69, 0.54, lockZ], PAL.brass);
      const o = oar(m, s < 0 ? 'oar_l' : 'oar_r', s, [s * 0.7, 0.56, lockZ], 0.72, 1.9, PAL.woodPale);
      o.rotation.y = s * (options.oarSweepRad ?? 0);
      m.anchor(s < 0 ? 'oar_l' : 'oar_r', [s * 0.7, 0.56, lockZ]);
    }
    m.anchor('seat_driver', [0, 0.34, 0.1], [0, Math.PI, 0]);
    m.anchor('seat_1', [0, 0.34, 1.65]);
    m.anchor('seat_2', [0, 0.34, -0.95], [0, Math.PI, 0]);
    m.anchor('tiller', [0, 0.55, 2.15]);
    m.anchor('mooring_fore', [0, 0.6, -2.05]);
    m.anchor('mooring_aft', [0, 0.55, 2.12]);
    m.anchor('cargo', [0, -0.08, -0.4]);
    m.anchor('lantern', [0, 0.6, -1.9]);
    boxCol(m, [-0.7, -0.2, -1.8], [0.7, 0.46, 2.1], 'cover_low');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'rowboat', team_size: 0, cargo_capacity_kg: 450, ...boatMeta(st), freeboard_m: 0.46, propulsion: 'oars' });
  },
};

// ------------------------------------------------------------------ bayou skiff

const skiff: KitEntry<{ poleRad: number }> = {
  id: 'vehicle_bayou_skiff',
  name: 'Flat-bottom bayou skiff',
  category: 'vehicle/water/small',
  tags: ['bayou', 'mudcat'],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_bayou_skiff', seed);
    const c = rng.pick<number>([PAL.woodWeathered, PAL.woodGrey, PAL.paintSage, PAL.woodWarm]);
    const m = new ModelBuilder('vehicle_bayou_skiff');
    const b = new PartBuilder();
    const st: Station[] = [
      { z: -2.35, hb: 0.12, deck: 0.42, keel: 0.08 },
      { z: -1.7, hb: 0.52, deck: 0.36, keel: -0.08 },
      { z: 0, hb: 0.62, deck: 0.33, keel: -0.1 },
      { z: 1.7, hb: 0.58, deck: 0.34, keel: -0.09 },
      { z: 2.3, hb: 0.46, deck: 0.38, keel: -0.02 },
    ];
    hull(b, st, c, { shape: 'flat', open: true, inner: shade(c, -0.25) });
    sheerLine(b, st, shade(c, -0.4), 0.05, 0.04);
    b.box([1.1, 0.04, 0.24], [0, 0.22, -0.4], shade(c, 0.1));
    b.box([0.9, 0.04, 0.5], [0, 0.0, 1.6], shade(c, 0.05)); // poling platform
    b.box([0.5, 0.25, 0.4], [0.15, 0.03, -1.2], PAL.woodPale); // crawfish box
    for (let i = 0; i < 3; i++) b.box([0.52, 0.02, 0.02], [0.15, 0.16, -1.35 + i * 0.14], PAL.woodDark);
    b.box([0.04, 0.9, 0.04], [0, 0.75, -2.15], PAL.woodDark);
    lanternGeo(b, [0, 1.25, -2.15]);
    m.anchor('lantern', [0, 1.25, -2.15]);
    // the push pole, held by a standing poler at the stern
    const pl = new PartBuilder();
    beam(pl, [0, 0.55, -0.25], [0, -2.6, 0.95], 0.045, PAL.woodPale);
    const pole = m.part('pole', pl.build('pole'), [0.35, 1.15, 1.5]);
    pole.rotation.x = options.poleRad ?? 0;
    m.anchor('seat_driver', [0, 0.02, 1.6], [0, 0, 0]);
    m.anchor('seat_1', [0, 0.24, -0.4]);
    m.anchor('oar_l', [-0.55, 0.35, 1.4]);
    m.anchor('oar_r', [0.55, 0.35, 1.4]);
    m.anchor('mooring_fore', [0, 0.42, -2.3]);
    m.anchor('mooring_aft', [0, 0.38, 2.28]);
    m.anchor('cargo', [0.15, -0.08, -1.2]);
    boxCol(m, [-0.6, -0.1, -2.2], [0.6, 0.34, 2.3], 'cover_low');
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'bayou_skiff', team_size: 0, cargo_capacity_kg: 400, ...boatMeta(st), freeboard_m: 0.33, propulsion: 'pole',
      driver_stands: true,
    });
  },
};

// ------------------------------------------------------------------ log raft

const raft: KitEntry<Record<string, never>> = {
  id: 'vehicle_log_raft',
  name: 'Log raft',
  category: 'vehicle/water/small',
  build(_o = {}, seed = 1) {
    const rng = vrng('vehicle_log_raft', seed);
    const m = new ModelBuilder('vehicle_log_raft');
    const b = new PartBuilder();
    const n = 6, r = 0.17, L = 4.4;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.34;
      const len = L - rng.range(0, 0.4);
      b.prism(r, len, 6, [x, 0.03, rng.range(-0.1, 0.1)], rng.pick<number>([PAL.woodWarm, PAL.woodDark, PAL.woodRed]), { rot: [Math.PI / 2, 0, 0], capColor: PAL.woodPale });
    }
    for (const z of [-1.5, 1.5]) b.prism(0.1, 2.3, 6, [0, 0.24, z], PAL.woodDark, { rot: [0, 0, Math.PI / 2] });
    for (const z of [-1.5, 1.5]) b.box([2.2, 0.03, 0.05], [0, 0.27, z + 0.12], PAL.rope);
    // a pup tent and a crate, as a raft should have
    b.gable([1.1, 0.8, 1.0], [-0.4, 0.62, -0.5], PAL.canvas, { rot: [0, Math.PI / 2, 0], endColor: shade(PAL.canvas, -0.15) });
    b.box([0.45, 0.4, 0.45], [0.55, 0.42, 0.4], PAL.woodPale);
    b.box([0.06, 0.9, 0.06], [0.6, 0.65, -1.6], PAL.woodDark);
    b.box([0.4, 0.28, 0.02], [0.6, 1.05, -1.6], PAL.paintRed); // a rag of a flag
    // steering sweep on a crutch at the stern
    b.box([0.12, 0.7, 0.12], [0, 0.55, 1.95], PAL.woodDark);
    const sw = new PartBuilder();
    beam(sw, [0, 0.0, -0.9], [0, -0.75, 2.3], 0.07, PAL.woodPale);
    sw.box([0.04, 0.4, 0.7], [0, -0.68, 2.0], PAL.woodPale, { rot: [-0.3, 0, 0] });
    m.part('sweep', sw.build('sweep'), [0, 0.92, 1.95]);
    m.anchor('tiller', [0, 1.0, 1.05]);
    m.anchor('seat_driver', [0, 0.2, 0.95], [0, 0, 0]);
    m.anchor('seat_1', [0.5, 0.2, -1.0]);
    m.anchor('mooring_fore', [0, 0.2, -2.15]);
    m.anchor('mooring_aft', [0, 0.2, 2.15]);
    m.anchor('cargo', [0.55, 0.22, 0.4]);
    boxCol(m, [-1.0, -0.14, -2.1], [1.0, 0.2, 2.1], 'floor');
    boxCol(m, [-0.95, 0.2, -1.0], [0.15, 1.02, 0.0], 'prop');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'log_raft', team_size: 0, cargo_capacity_kg: 800, beam_m: 2.04, draft_m: 0.14, freeboard_m: 0.2, propulsion: 'current, sweep' });
  },
};

// ------------------------------------------------------------------ keelboat

const keelboat: KitEntry<Record<string, never>> = {
  id: 'vehicle_keelboat',
  name: 'Keelboat',
  category: 'vehicle/water/work',
  build(_o = {}, seed = 1) {
    const rng = vrng('vehicle_keelboat', seed);
    const c = rng.pick<number>([PAL.woodWarm, PAL.woodWeathered, PAL.woodHoney]);
    const cab = rng.pick<number>([PAL.woodPale, PAL.paintCream, PAL.woodHoney]);
    const m = new ModelBuilder('vehicle_keelboat');
    const b = new PartBuilder();
    const st: Station[] = [
      { z: -7.2, hb: 0.0, deck: 1.0, keel: 0.15 },
      { z: -6.0, hb: 1.2, deck: 0.8, keel: -0.45 },
      { z: -3.0, hb: 1.6, deck: 0.7, keel: -0.6 },
      { z: 3.0, hb: 1.6, deck: 0.7, keel: -0.6 },
      { z: 6.0, hb: 1.2, deck: 0.8, keel: -0.45 },
      { z: 7.2, hb: 0.0, deck: 1.0, keel: 0.15 },
    ];
    hull(b, st, c, { deckColor: shade(c, 0.12), bottom: shade(c, -0.4), bootY: 0.05 });
    sheerLine(b, st, shade(c, -0.35), 0.1, 0.12);
    // the cargo box, with walkways along both sides
    const cw = 2.2, cz0 = -3.8, cz1 = 4.2, ch = 1.5;
    b.box([cw, ch, cz1 - cz0], [0, 0.7 + ch / 2, (cz0 + cz1) / 2], cab);
    b.box([cw + 0.2, 0.08, cz1 - cz0 + 0.2], [0, 0.7 + ch + 0.04, (cz0 + cz1) / 2], shade(cab, -0.3));
    b.box([0.8, 1.2, 0.04], [0, 1.3, cz1 + 0.02], shade(cab, -0.45)); // the door
    for (const s of [-1, 1]) for (const z of [-2.5, -0.5, 1.5, 3.2]) b.box([0.02, 0.35, 0.5], [s * (cw / 2 + 0.005), 1.6, z], shade(cab, -0.45));
    // mast for the towing line, and the long steering sweep
    b.prism(0.09, 7.0, 6, [0, 0.7 + 3.5, -4.8], PAL.woodPale, { radiusTop: 0.06 });
    b.box([0.12, 0.12, 0.6], [0, 6.8, -4.8], PAL.woodDark);
    m.anchor('mast', [0, 0.7, -4.8]);
    m.anchor('masthead', [0, 7.0, -4.8]);
    b.box([0.2, 0.9, 0.2], [0, 2.65, 5.0], PAL.woodDark);
    const sw = new PartBuilder();
    beam(sw, [0, 0, -2.0], [0, -2.2, 4.5], 0.1, PAL.woodPale);
    sw.box([0.06, 0.6, 1.4], [0, -1.95, 4.0], PAL.woodPale, { rot: [-0.32, 0, 0] });
    m.part('sweep', sw.build('sweep'), [0, 3.1, 5.0]);
    m.anchor('tiller', [0, 3.2, 3.0]);
    m.anchor('seat_driver', [0, 2.28, 3.2], [0, 0, 0]);
    for (let i = 0; i < 4; i++) m.anchor(`seat_${i + 1}`, [(i % 2 ? 1 : -1) * 1.38, 0.7, -2.0 + Math.floor(i / 2) * 3.0], [0, 0, 0]);
    m.anchor('oar_l', [-1.5, 0.8, -5.0]);
    m.anchor('oar_r', [1.5, 0.8, -5.0]);
    m.anchor('mooring_fore', [0, 0.95, -7.0]);
    m.anchor('mooring_aft', [0, 0.95, 7.0]);
    m.anchor('cargo', [0, 0.72, 0.2]);
    m.anchor('door', [0, 0.7, cz1 + 0.5], [0, Math.PI, 0]);
    lanternGeo(b, [0.3, 2.42, cz1 - 0.2]);
    m.anchor('lantern', [0.3, 2.42, cz1 - 0.2]);
    boxCol(m, [-1.6, 0.4, -6.0], [1.6, 0.7, 6.0], 'floor');
    boxCol(m, [-cw / 2, 0.7, cz0], [cw / 2, 0.7 + ch, cz1], 'cover_high');
    boxCol(m, [-cw / 2 - 0.1, 0.7 + ch, cz0 - 0.1], [cw / 2 + 0.1, 0.78 + ch, cz1 + 0.1], 'roof');
    for (const s of [-1, 1]) boxCol(m, [s > 0 ? 1.5 : -1.6, 0.7, -5.5], [s > 0 ? 1.6 : -1.5, 0.82, 5.5], 'cover_low');
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'keelboat', team_size: 0, cargo_capacity_kg: 20000, ...boatMeta(st), freeboard_m: 0.7, propulsion: 'poles, cordelle, sweep', crew: 6 });
  },
};

// ------------------------------------------------------------------ rope ferry flat

const ferry: KitEntry<{ rampsDown: boolean }> = {
  id: 'vehicle_ferry_flat',
  name: 'Ferry flat (rope ferry)',
  category: 'vehicle/water/work',
  variants: [{ id: 'ramps_down', name: 'Ramps lowered', options: { rampsDown: true } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_ferry_flat', seed);
    const c = rng.pick<number>([PAL.woodWeathered, PAL.woodGrey, PAL.woodWarm]);
    const m = new ModelBuilder('vehicle_ferry_flat');
    const b = new PartBuilder();
    const hb = 2.3, L = 12;
    const st: Station[] = [
      { z: -L / 2, hb, deck: 0.55, keel: 0.15 },
      { z: -L / 2 + 0.9, hb, deck: 0.55, keel: -0.35 },
      { z: L / 2 - 0.9, hb, deck: 0.55, keel: -0.35 },
      { z: L / 2, hb, deck: 0.55, keel: 0.15 },
    ];
    hull(b, st, shade(c, -0.15), { shape: 'flat', deckColor: c, bottom: shade(c, -0.45), bootY: 0.0 });
    for (let i = 1; i < 8; i++) b.box([2 * hb, 0.01, 0.03], [0, 0.555, -L / 2 + i * (L / 8)], shade(c, -0.3)); // plank seams
    // side rails
    for (const s of [-1, 1]) railing(b, [s * (hb - 0.06), 0.55, -L / 2 + 0.4], [s * (hb - 0.06), 0.55, L / 2 - 0.4], 0.95, shade(c, -0.35), 6, 0.08);
    // guide-rope gallows on the upstream (+X) side: two posts with sheave blocks
    for (const z of [-3.5, 3.5]) {
      b.box([0.18, 2.6, 0.18], [hb - 0.1, 0.55 + 1.3, z], PAL.woodDark);
      beam(b, [hb - 0.1, 2.6, z], [hb - 0.9, 0.6, z], 0.12, PAL.woodDark);
      b.box([0.3, 0.3, 0.2], [hb + 0.1, 3.0, z], PAL.ironDark);
      b.box([0.08, 0.08, 0.4], [hb + 0.1, 3.0, z], PAL.iron);
      m.anchor(z < 0 ? 'guide_rope_fore' : 'guide_rope_aft', [hb + 0.15, 3.0, z]);
    }
    b.box([0.04, 0.04, 7.0], [hb + 0.15, 3.18, 0], PAL.rope); // the bridle between the blocks
    // a windlass to haul along the rope
    b.box([1.0, 0.5, 0.3], [hb - 0.6, 0.8, 0], PAL.woodDark);
    b.prism(0.16, 0.9, 6, [hb - 0.6, 1.15, 0], PAL.woodHoney, { rot: [0, 0, Math.PI / 2] });
    m.anchor('seat_driver', [hb - 0.6, 0.55, 0.6], [0, Math.PI, 0]);
    // the ramps, hinged at the deck ends; rotation.x lowers them to the bank
    const rampW = 3.2, rampL = 1.6;
    for (const [name, dir] of [['ramp_fore', -1], ['ramp_aft', 1]] as const) {
      const r = new PartBuilder();
      r.box([rampW, 0.08, rampL], [0, 0.04, dir * rampL / 2], shade(c, 0.05));
      for (let i = 0; i < 4; i++) r.box([rampW, 0.03, 0.05], [0, 0.09, dir * (0.2 + i * 0.4)], shade(c, -0.3));
      const p = m.part(name, r.build(name), [0, 0.5, dir * L / 2]);
      p.rotation.x = -dir * (options.rampsDown ? -0.22 : 1.35);
    }
    m.anchor('mooring_fore', [-hb + 0.3, 0.6, -L / 2 + 0.3]);
    m.anchor('mooring_aft', [-hb + 0.3, 0.6, L / 2 - 0.3]);
    m.anchor('cargo', [0, 0.55, 0]);
    m.anchor('wagon_bay', [-0.4, 0.55, 0]);
    m.anchor('lantern', [hb - 0.1, 3.3, -3.5]);
    lanternGeo(b, [hb - 0.1, 3.3, -3.5]);
    boxCol(m, [-hb, -0.35, -L / 2], [hb, 0.55, L / 2], 'floor');
    for (const s of [-1, 1]) boxCol(m, [s > 0 ? hb - 0.12 : -hb, 0.55, -L / 2 + 0.4], [s > 0 ? hb : -hb + 0.12, 1.5, L / 2 - 0.4], 'cover_low');
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'ferry_flat', team_size: 0, cargo_capacity_kg: 9000, ...boatMeta(st), freeboard_m: 0.55, propulsion: 'guide rope and windlass',
      deck_size_m: [2 * hb - 0.2, L - 0.8], carries: 'one wagon and team, or 25 people', ramp_rot_x: { stowed: { ramp_fore: 1.35, ramp_aft: -1.35 }, down: { ramp_fore: -0.22, ramp_aft: 0.22 } },
    });
  },
};

export const smallBoatEntries: KitEntry<any>[] = [canoe, rowboat, skiff, raft, keelboat, ferry];
