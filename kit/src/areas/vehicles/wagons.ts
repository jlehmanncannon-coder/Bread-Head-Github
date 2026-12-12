import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { Rng } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import {
  VPAL, archShell, bench, boxBed, boxCol, brakeBeam, brakeLever, face, finishVehicle,
  lanternGeo, runningGear, vrng, wheelCols,
} from './lib';
import type { Gear } from './lib';

/** Common paint picks. */
export function paints(rng: Rng) {
  return {
    wood: rng.pick<number>([PAL.woodHoney, PAL.woodWarm, PAL.woodPale, PAL.woodWeathered]),
    gear: rng.pick<number>([PAL.woodRed, PAL.woodWarm, PAL.woodDark]),
    box: rng.pick<number>([PAL.paintGreen, PAL.paintBlue, PAL.paintBarn, PAL.paintSage, PAL.woodWarm]),
    wheel: rng.pick<number>([VPAL.wheelRed, VPAL.wheelYellow, PAL.paintBarn, VPAL.wheelGreen, PAL.woodWarm]),
    trim: rng.pick<number>([PAL.paintRed, PAL.paintMustard, PAL.paintCream]),
  };
}

/** Driver's spring seat across the box: driver on the right (brake side), shotgun on the left. */
export function frontSeat(m: ModelBuilder, pb: PartBuilder, z: number, y: number, w: number, color: number, cushion: number = PAL.leather, rise = 0.18, riseFrom?: number): void {
  bench(pb, [0, y, z], w, 0.42, color, 0.3, cushion);
  const base = riseFrom ?? y - rise;
  if (y - base - 0.08 > 0.05) for (const s of [-1, 1]) pb.box([0.05, y - base - 0.08, 0.3], [s * (w / 2 - 0.05), (y - 0.08 + base) / 2, z], shade(color, -0.25));
  m.anchor('seat_driver', [0.24, y, z]);
  m.anchor('seat_shotgun', [-0.24, y, z]);
}

/** Step anchors on the ground beside a mounting point, facing the vehicle. */
export function steps(m: ModelBuilder, x: number, z: number): void {
  m.anchor('step_l', [-x, 0, z], [0, -Math.PI / 2, 0]);
  m.anchor('step_r', [x, 0, z], [0, Math.PI / 2, 0]);
}

interface WagonOpts {
  team: 2 | 4 | 6;
  tailgateOpenRad: number;
  canvas: boolean;
}

/** A standard farm-style wagon body on running gear. Shared by farm, covered, chuck, supply. */
function farmBase(id: string, rng: Rng, opts: Partial<WagonOpts>, d: { bedLen: number; bedW: number; sideH: number; team: 2 | 4 | 6 }) {
  const p = paints(rng);
  const m = new ModelBuilder(id);
  const body = new PartBuilder();
  const team = opts.team ?? d.team;
  const gear: Gear = runningGear(m, body, {
    wheelbase: d.bedLen * 0.62, track: 1.5, rF: 0.45, rR: 0.58, wood: p.gear, team, draught: 'pole',
    poleLen: 3.1, top: 0.8, wheel: { rim: p.wheel, spokes: 6 }, zc: 0.05,
  });
  const y0 = gear.top;
  const zc = 0;
  boxBed(body, d.bedW, d.bedLen, d.sideH, y0, zc, p.box, { stakes: 3, floor: p.wood });
  // tailgate part, hinged at the bottom rear edge
  const tg = new PartBuilder();
  tg.box([d.bedW - 0.08, d.sideH, 0.04], [0, d.sideH / 2, 0], shade(p.box, -0.08));
  tg.box([d.bedW - 0.04, 0.05, 0.06], [0, d.sideH - 0.03, 0], shade(p.box, -0.3));
  const tgp = m.part('tailgate', tg.build('tailgate'), [0, y0 + 0.06, zc + d.bedLen / 2 - 0.02]);
  tgp.rotation.x = opts.tailgateOpenRad ?? 0;
  brakeBeam(body, 1.5, 0.58, gear.zR, p.gear);
  const zSeat = zc - d.bedLen / 2 + 0.35;
  const seatY = y0 + 0.06 + d.sideH + 0.16;
  frontSeat(m, body, zSeat, seatY, d.bedW + 0.06, p.wood, PAL.leather, 0.16, y0 + d.sideH + 0.06);
  // footboard sloping ahead of the box
  body.box([d.bedW, 0.04, 0.35], [0, y0 + 0.35, zc - d.bedLen / 2 - 0.16], p.wood, { rot: [-0.5, 0, 0] });
  brakeLever(m, [d.bedW / 2 + 0.06, y0 + 0.3, zSeat - 0.1], 0.95);
  lanternGeo(body, [-d.bedW / 2 - 0.1, seatY + 0.25, zSeat - 0.1]);
  body.box([0.04, 0.3, 0.04], [-d.bedW / 2 - 0.05, seatY + 0.05, zSeat - 0.1], PAL.ironDark);
  m.anchor('lantern', [-d.bedW / 2 - 0.1, seatY + 0.25, zSeat - 0.1]);
  m.anchor('cargo', [0, y0 + 0.06, zc + 0.3]);
  steps(m, 1.15, zSeat);
  // colliders
  boxCol(m, [-d.bedW / 2, y0, zc - d.bedLen / 2], [d.bedW / 2, y0 + 0.06, zc + d.bedLen / 2], 'floor');
  for (const s of [-1, 1]) boxCol(m, [s > 0 ? d.bedW / 2 - 0.06 : -d.bedW / 2, y0 + 0.06, zc - d.bedLen / 2], [s > 0 ? d.bedW / 2 : -d.bedW / 2 + 0.06, y0 + 0.06 + d.sideH, zc + d.bedLen / 2], 'cover_low');
  boxCol(m, [-d.bedW / 2, seatY - 0.08, zSeat - 0.21], [d.bedW / 2, seatY + 0.3, zSeat + 0.21], 'prop');
  boxCol(m, [-d.bedW / 2, 0.45, gear.zF - 0.1], [d.bedW / 2, y0, gear.zR + 0.1], 'cover_low');
  wheelCols(m, 1.5, 0.45, 0.58, gear.zF, gear.zR);
  return { ...d, m, body, p, gear, y0, zc, team, zSeat, seatY };
}

/** Canvas top on bows. */
function canvasTop(b: PartBuilder, halfW: number, rise: number, z0: number, z1: number, y0: number, color: number, bows: number, bowColor: number, flare = 0.3): void {
  const n = 6;
  archShell(b, halfW, rise, z0, z1, y0, n, color);
  // flared bonnets: short tilted shells at each end
  archShell(b, halfW * 0.96, rise * 0.96, z0 - flare, z0, y0 + 0.08, n, shade(color, -0.04));
  archShell(b, halfW * 0.96, rise * 0.96, z1, z1 + flare, y0 + 0.08, n, shade(color, -0.04));
  // bows as thin proud strips
  for (let i = 0; i < bows; i++) {
    const z = z0 + ((i + 0.5) * (z1 - z0)) / bows;
    for (let k = 0; k < n; k++) {
      const a0 = Math.PI - (k * Math.PI) / n, a1 = Math.PI - ((k + 1) * Math.PI) / n;
      const e = 1.02;
      const pA: Vec3 = [Math.cos(a0) * halfW * e, y0 + Math.sin(a0) * rise * e, z];
      const pB: Vec3 = [Math.cos(a1) * halfW * e, y0 + Math.sin(a1) * rise * e, z];
      const am = (a0 + a1) / 2;
      face(b, [[pA[0], pA[1], z - 0.04], [pB[0], pB[1], z - 0.04], [pB[0], pB[1], z + 0.04], [pA[0], pA[1], z + 0.04]], [Math.cos(am), Math.sin(am), 0], bowColor);
    }
  }
}

const farm: KitEntry<WagonOpts> = {
  id: 'vehicle_farm_wagon',
  name: 'Farm wagon',
  category: 'vehicle/road/wagon',
  variants: [{ id: 'tailgate_down', name: 'Tailgate down', options: { tailgateOpenRad: 1.5 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_farm_wagon', seed);
    const w = farmBase('vehicle_farm_wagon', rng, options, { bedLen: 3.1, bedW: 1.0, sideH: 0.42, team: 2 });
    // a bit of load: a few sacks
    const r = rng.fork('load');
    const n = r.int(1, 3);
    for (let i = 0; i < n; i++) w.body.box([0.4, 0.28, 0.55], [r.range(-0.2, 0.2), w.y0 + 0.2, 0.2 + i * 0.55], PAL.canvas, { rot: [0, r.range(-0.3, 0.3), 0] });
    w.m.add(w.body.build('body'));
    return finishVehicle(w.m, { kind: 'farm_wagon', team_size: w.team, hitch_anchors: w.gear.hitches, pole_length_m: w.gear.poleLen, wheel_radius_m: 0.58, wheel_radius_front_m: 0.45, cargo_capacity_kg: 1200, animal: 'horse' });
  },
};

const covered: KitEntry<WagonOpts> = {
  id: 'vehicle_covered_wagon',
  name: 'Covered wagon',
  category: 'vehicle/road/wagon',
  variants: [{ id: 'ox_team', name: 'Team of four', options: { team: 4 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_covered_wagon', seed);
    const w = farmBase('vehicle_covered_wagon', rng, options, { bedLen: 3.3, bedW: 1.04, sideH: 0.5, team: 2 });
    const cv = rng.pick<number>([VPAL.canvasWhite, PAL.canvas, VPAL.canvasDirty]);
    const top = w.y0 + 0.06 + w.sideH;
    canvasTop(w.body, 0.66, 1.25, -w.bedLen / 2 + 0.55, w.bedLen / 2 - 0.05, top, cv, 4, shade(cv, -0.15));
    // water barrel and toolbox on the left side
    w.body.prism(0.2, 0.5, 8, [-w.bedW / 2 - 0.2, top - 0.2, 0.5], PAL.woodWarm, { capColor: PAL.woodDark });
    w.body.box([0.06, 0.06, 0.5], [-w.bedW / 2 - 0.06, top - 0.35, 0.5], PAL.ironDark);
    w.body.box([0.24, 0.24, 0.7], [w.bedW / 2 + 0.12, w.y0 + 0.2, 0.2], shade(w.p.box, -0.2));
    w.m.anchor('canvas_rear', [0, top + 0.6, w.bedLen / 2 + 0.2]);
    boxCol(w.m, [-0.68, top, -w.bedLen / 2 + 0.25], [0.68, top + 1.27, w.bedLen / 2 + 0.25], 'cover_high');
    w.m.add(w.body.build('body'));
    return finishVehicle(w.m, { kind: 'covered_wagon', team_size: w.team, hitch_anchors: w.gear.hitches, pole_length_m: w.gear.poleLen, wheel_radius_m: 0.58, wheel_radius_front_m: 0.45, cargo_capacity_kg: 1100, animal: 'horse' });
  },
};

interface ChuckOpts extends WagonOpts { lidOpenRad: number }

const chuck: KitEntry<ChuckOpts> = {
  id: 'vehicle_chuck_wagon',
  name: 'Chuck wagon',
  category: 'vehicle/road/wagon',
  variants: [{ id: 'serving', name: 'Chuck box open', options: { lidOpenRad: Math.PI / 2 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_chuck_wagon', seed);
    const w = farmBase('vehicle_chuck_wagon', rng, { ...options, tailgateOpenRad: 0 }, { bedLen: 3.0, bedW: 1.0, sideH: 0.42, team: 2 });
    const b = w.body;
    const top = w.y0 + 0.06 + w.sideH;
    const cv = rng.pick<number>([VPAL.canvasWhite, PAL.canvas]);
    canvasTop(b, 0.62, 1.05, -w.bedLen / 2 + 0.55, w.bedLen / 2 - 0.8, top, cv, 3, shade(cv, -0.15), 0.18);
    // the chuck box: a tall cupboard on the tail, with pigeonholes behind the lid
    const zb = w.bedLen / 2 + 0.05;
    const boxH = 1.05, boxD = 0.62;
    b.box([w.bedW + 0.1, boxH, boxD], [0, w.y0 + boxH / 2 + 0.06, zb - boxD / 2], PAL.woodHoney);
    b.box([w.bedW + 0.14, 0.06, boxD + 0.06], [0, w.y0 + boxH + 0.08, zb - boxD / 2], PAL.woodDark);
    const fc = shade(PAL.woodHoney, -0.35);
    b.box([w.bedW - 0.06, boxH - 0.12, 0.02], [0, w.y0 + boxH / 2 + 0.06, zb + 0.005], fc);
    for (const x of [-0.25, 0.25]) b.box([0.03, boxH - 0.12, 0.05], [x, w.y0 + boxH / 2 + 0.06, zb - 0.01], PAL.woodHoney);
    for (const y of [0.4, 0.75]) b.box([w.bedW - 0.06, 0.03, 0.05], [0, w.y0 + y, zb - 0.01], PAL.woodHoney);
    b.box([0.14, 0.16, 0.1], [-0.38, w.y0 + 0.88, zb - 0.02], PAL.tin);
    b.box([0.12, 0.2, 0.1], [0.12, w.y0 + 0.52, zb - 0.02], PAL.paintRed);
    b.box([0.2, 0.12, 0.1], [0.38, w.y0 + 0.2, zb - 0.02], PAL.canvas);
    // the lid, hinged at the bottom; lowered flat it is the cook's table, propped on a leg
    const lid = new PartBuilder();
    lid.box([w.bedW + 0.06, boxH - 0.08, 0.04], [0, (boxH - 0.08) / 2, 0.02], shade(PAL.woodHoney, 0.08));
    lid.box([w.bedW + 0.08, 0.05, 0.06], [0, boxH - 0.1, 0.03], PAL.woodDark);
    lid.box([0.04, 0.82, 0.04], [0, 0.45, 0.06], PAL.woodDark, { rot: [0, 0, 0] });
    const lidP = m_part(w.m, 'chuck_lid', lid, [0, w.y0 + 0.2, zb]);
    lidP.rotation.x = options.lidOpenRad ?? 0;
    w.m.anchor('cook', [0, 0, zb + 1.3], [0, Math.PI, 0]);
    // the boot (dutch-oven box) under the bed and a coffee pot hanging off the back
    b.box([0.8, 0.25, 0.35], [0, w.y0 - 0.12, zb - 0.3], PAL.woodWarm);
    b.prism(0.18, 0.5, 8, [w.bedW / 2 + 0.2, top - 0.25, 0.2], PAL.woodWarm, { capColor: PAL.woodDark });
    w.m.anchor('water_barrel', [w.bedW / 2 + 0.2, top, 0.2]);
    boxCol(w.m, [-w.bedW / 2 - 0.05, w.y0 + 0.06, zb - boxD], [w.bedW / 2 + 0.05, w.y0 + boxH + 0.1, zb], 'cover_high');
    boxCol(w.m, [-0.64, top, -w.bedLen / 2 + 0.4], [0.64, top + 1.07, w.bedLen / 2 - 0.6], 'cover_high');
    w.m.add(b.build('body'));
    return finishVehicle(w.m, { kind: 'chuck_wagon', team_size: w.team, hitch_anchors: w.gear.hitches, pole_length_m: w.gear.poleLen, wheel_radius_m: 0.58, wheel_radius_front_m: 0.45, cargo_capacity_kg: 900, animal: 'horse', chuck_lid_open_rad: Math.PI / 2 });
  },
};

function m_part(m: ModelBuilder, name: string, pb: PartBuilder, pivot: Vec3) {
  return m.part(name, pb.build(name), pivot);
}

const supply: KitEntry<WagonOpts> = {
  id: 'vehicle_gang_supply_wagon',
  name: 'Gang camp supply wagon',
  category: 'vehicle/road/wagon',
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_gang_supply_wagon', seed);
    const w = farmBase('vehicle_gang_supply_wagon', rng, options, { bedLen: 3.1, bedW: 1.0, sideH: 0.42, team: 2 });
    const b = w.body;
    const top = w.y0 + 0.06 + w.sideH;
    const cv = VPAL.tarp;
    canvasTop(b, 0.62, 1.1, -w.bedLen / 2 + 0.55, w.bedLen / 2 - 0.35, top, cv, 3, shade(cv, -0.2), 0.12);
    // patches on the canvas
    const r = rng.fork('patch');
    for (let i = 0; i < 4; i++) {
      const s = r.chance(0.5) ? -1 : 1;
      const z = r.range(-0.7, 1.0), y = top + r.range(0.3, 0.8);
      b.box([0.02, 0.28, 0.32], [s * 0.675, y, z], r.pick([PAL.canvas, PAL.paintRed, PAL.cloth, PAL.paintBlue]));
    }
    // crates, barrel and a lashed bedroll sticking out the back, a stolen strongbox up front
    const zt = w.bedLen / 2 - 0.25;
    b.box([0.5, 0.4, 0.45], [-0.2, top + 0.0, zt], PAL.woodPale);
    b.box([0.4, 0.3, 0.4], [0.25, top - 0.05, zt - 0.05], PAL.woodHoney);
    b.prism(0.2, 0.55, 8, [0.2, top + 0.38, zt], PAL.woodWarm, { capColor: PAL.woodDark });
    b.prism(0.12, 0.8, 6, [0, top + 0.35, zt + 0.15], PAL.paintRed, { rot: [0, 0, Math.PI / 2] });
    b.box([0.4, 0.26, 0.3], [0.3, w.seatY + 0.13 - 0.08, w.zSeat + 0.42], PAL.iron);
    b.box([0.42, 0.04, 0.32], [0.3, w.seatY + 0.28, w.zSeat + 0.42], PAL.brass);
    // pots and a lantern on the side, a shovel
    b.box([0.04, 0.03, 1.1], [-w.bedW / 2 - 0.04, top - 0.12, -0.3], PAL.woodPale);
    b.box([0.04, 0.2, 0.15], [-w.bedW / 2 - 0.04, top - 0.12, 0.3], PAL.iron);
    b.prism(0.12, 0.14, 8, [w.bedW / 2 + 0.12, top - 0.2, 0.6], PAL.ironDark);
    w.m.anchor('loot', [0.3, w.seatY + 0.3, w.zSeat + 0.42]);
    boxCol(w.m, [-0.64, top, -w.bedLen / 2 + 0.4], [0.64, top + 1.12, w.bedLen / 2 - 0.2], 'cover_high');
    w.m.add(b.build('body'));
    return finishVehicle(w.m, { kind: 'supply_wagon', team_size: w.team, hitch_anchors: w.gear.hitches, pole_length_m: w.gear.poleLen, wheel_radius_m: 0.58, wheel_radius_front_m: 0.45, cargo_capacity_kg: 1000, animal: 'horse' });
  },
};

const buckboard: KitEntry<{ team: 1 | 2 }> = {
  id: 'vehicle_buckboard',
  name: 'Buckboard',
  category: 'vehicle/road/wagon',
  variants: [{ id: 'pair', name: 'Pair with pole', options: { team: 2 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_buckboard', seed);
    const p = paints(rng);
    const team = options.team ?? 1;
    const m = new ModelBuilder('vehicle_buckboard');
    const b = new PartBuilder();
    const gear = runningGear(m, b, {
      wheelbase: 1.75, track: 1.35, rF: 0.42, rR: 0.48, wood: p.gear, team, draught: team === 1 ? 'shafts' : 'pole',
      wheel: { rim: p.wheel, spokes: 6 }, top: 0.6, reach: false, poleLen: team === 1 ? 2.6 : 3.0,
    });
    const y0 = gear.top;
    // the springy floor of long boards straight from axle to axle
    const len = 2.4, w = 0.9;
    b.box([w, 0.05, len], [0, y0 + 0.025, 0], p.wood);
    for (let i = 0; i < 5; i++) b.box([0.01, 0.052, len], [-w / 2 + (i + 0.5) * (w / 5), y0 + 0.026, 0], shade(p.wood, -0.25));
    for (const s of [-1, 1]) b.box([0.04, 0.12, len], [s * (w / 2 - 0.02), y0 + 0.1, 0], shade(p.box, -0.1));
    b.box([w, 0.2, 0.04], [0, y0 + 0.12, -len / 2 + 0.02], shade(p.box, -0.1));
    b.box([w, 0.25, 0.04], [0, y0 + 0.34, -len / 2 - 0.02], p.box, { rot: [-0.35, 0, 0] }); // dash
    // seat on two risers, a bit forward of centre
    const zSeat = -0.35, seatY = y0 + 0.42;
    frontSeat(m, b, zSeat, seatY, w - 0.04, p.box, PAL.leatherDark, 0.36, y0 + 0.05);
    b.box([0.5, 0.25, 0.4], [0, y0 + 0.17, 0.75], PAL.woodPale); // a crate behind
    brakeLever(m, [w / 2 + 0.04, y0 + 0.05, zSeat - 0.1], 0.75);
    lanternGeo(b, [-w / 2 - 0.06, seatY + 0.15, -len / 2 + 0.05]);
    m.anchor('lantern', [-w / 2 - 0.06, seatY + 0.15, -len / 2 + 0.05]);
    m.anchor('cargo', [0, y0 + 0.05, 0.6]);
    steps(m, 1.0, zSeat);
    boxCol(m, [-w / 2, y0, -len / 2], [w / 2, y0 + 0.05, len / 2], 'floor');
    boxCol(m, [-w / 2, y0 + 0.05, zSeat - 0.2], [w / 2, seatY + 0.3, zSeat + 0.22], 'prop');
    wheelCols(m, 1.35, 0.42, 0.48, gear.zF, gear.zR);
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'buckboard', team_size: team, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: 0.48, wheel_radius_front_m: 0.42, cargo_capacity_kg: 450, animal: 'horse' });
  },
};

const freight: KitEntry<{ team: 4 | 6 }> = {
  id: 'vehicle_freight_wagon',
  name: 'Freight wagon',
  category: 'vehicle/road/wagon',
  variants: [{ id: 'four', name: 'Four-mule hitch', options: { team: 4 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_freight_wagon', seed);
    const p = paints(rng);
    const team = options.team ?? 6;
    const m = new ModelBuilder('vehicle_freight_wagon');
    const b = new PartBuilder();
    const rF = 0.55, rR = 0.75, track = 1.75;
    const gear = runningGear(m, b, {
      wheelbase: 2.8, track, rF, rR, wood: p.gear, team, draught: 'pole', poleLen: 3.4, top: 0.95,
      wheel: { rim: p.wheel, spokes: 8, w: 0.11 }, zc: 0.1,
    });
    const y0 = gear.top;
    const len = 4.4, w = 1.25, h = 0.95;
    // deep box with flared, sloped ends (the classic freighter "boat" shape)
    b.box([w, 0.07, len], [0, y0 + 0.035, 0], p.wood);
    for (const s of [-1, 1]) {
      b.box([0.05, h, len], [s * (w / 2 - 0.025), y0 + h / 2 + 0.07, 0], p.box);
      b.box([0.08, 0.07, len + 0.5], [s * (w / 2 - 0.02), y0 + h + 0.07, 0], shade(p.box, -0.3));
      b.box([0.08, 0.07, len], [s * (w / 2 - 0.02), y0 + 0.1, 0], shade(p.box, -0.3));
      for (let i = 0; i < 5; i++) b.box([0.04, h, 0.06], [s * (w / 2 + 0.01), y0 + h / 2 + 0.07, -len / 2 + 0.3 + i * (len - 0.6) / 4], shade(p.box, -0.3));
    }
    b.box([w, h * 1.05, 0.05], [0, y0 + h / 2 + 0.15, -len / 2 - 0.12], p.box, { rot: [-0.25, 0, 0] });
    b.box([w, h * 1.05, 0.05], [0, y0 + h / 2 + 0.15, len / 2 + 0.12], p.box, { rot: [0.25, 0, 0] });
    // a tarp over the load, lashed down
    const ty = y0 + h + 0.1;
    b.box([w - 0.1, 0.35, len - 0.4], [0, ty + 0.12, 0], VPAL.canvasDirty);
    b.gable([len - 0.4, 0.2, w - 0.1], [0, ty + 0.39, 0], VPAL.canvasDirty, { rot: [0, Math.PI / 2, 0] });
    for (let i = 0; i < 4; i++) b.box([w - 0.07, 0.37, 0.03], [0, ty + 0.12, -len / 2 + 0.6 + i * 1.07], PAL.rope);
    // jerk-line driver rides on the lazy board on the left, by the brake
    const zSeat = -0.9;
    b.box([0.45, 0.05, 0.4], [-w / 2 - 0.25, y0 + 0.2, zSeat], p.wood);
    b.box([0.05, 0.3, 0.05], [-w / 2 - 0.25, y0 + 0.05, zSeat], PAL.ironDark);
    m.anchor('seat_driver', [-w / 2 - 0.25, y0 + 0.24, zSeat]);
    bench(b, [0, y0 + h + 0.25, -len / 2 + 0.1], w, 0.36, p.wood, 0.0, PAL.leather);
    m.anchor('seat_shotgun', [0.25, y0 + h + 0.25, -len / 2 + 0.1]);
    brakeBeam(b, track, rR, gear.zR, p.gear);
    brakeLever(m, [-w / 2 - 0.05, y0 + 0.2, zSeat - 0.35], 1.1);
    lanternGeo(b, [w / 2 + 0.08, y0 + h - 0.1, -len / 2 + 0.3]);
    m.anchor('lantern', [w / 2 + 0.08, y0 + h - 0.1, -len / 2 + 0.3]);
    m.anchor('cargo', [0, y0 + 0.07, 0]);
    // the bell team: a bell arch for the lead mules goes with the hitch, not the wagon
    steps(m, 1.35, zSeat);
    boxCol(m, [-w / 2, y0, -len / 2], [w / 2, y0 + 0.07, len / 2], 'floor');
    for (const s of [-1, 1]) boxCol(m, [s > 0 ? w / 2 - 0.08 : -w / 2, y0 + 0.07, -len / 2], [s > 0 ? w / 2 : -w / 2 + 0.08, y0 + h + 0.1, len / 2], 'cover_high');
    boxCol(m, [-w / 2 + 0.05, ty - 0.05, -len / 2 + 0.2], [w / 2 - 0.05, ty + 0.5, len / 2 - 0.2], 'cover_high');
    boxCol(m, [-w / 2, rF, gear.zF], [w / 2, y0, gear.zR], 'cover_low');
    wheelCols(m, track, rF, rR, gear.zF, gear.zR, 0.14);
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'freight_wagon', team_size: team, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: rR, wheel_radius_front_m: rF, cargo_capacity_kg: 3600, animal: 'mule' });
  },
};

const water: KitEntry<{ team: 2 | 4 }> = {
  id: 'vehicle_water_wagon',
  name: 'Water wagon',
  category: 'vehicle/road/wagon',
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_water_wagon', seed);
    const p = paints(rng);
    const team = options.team ?? 2;
    const m = new ModelBuilder('vehicle_water_wagon');
    const b = new PartBuilder();
    const gear = runningGear(m, b, { wheelbase: 1.95, track: 1.5, rF: 0.45, rR: 0.58, wood: p.gear, team, draught: 'pole', wheel: { rim: p.wheel }, top: 0.8 });
    const y0 = gear.top;
    // cradle and the big barrel tank, iron hoops
    const R = 0.62, L = 2.8, cy = y0 + R + 0.06;
    for (const z of [-0.8, 0.8]) b.box([1.1, 0.24, 0.14], [0, y0 + 0.12, z], shade(p.gear, -0.1));
    b.box([0.9, 0.06, 3.0], [0, y0 + 0.03, 0], p.gear);
    const tank = rng.pick<number>([PAL.woodHoney, PAL.woodWarm, PAL.paintRed, PAL.paintGreen]);
    b.prism(R, L, 10, [0, cy, 0.05], tank, { rot: [Math.PI / 2, 0, 0], capColor: shade(tank, -0.15) });
    for (const z of [-1.1, -0.35, 0.45, 1.2]) b.prism(R + 0.02, 0.08, 10, [0, cy, z], PAL.ironDark, { rot: [Math.PI / 2, 0, 0] });
    b.box([0.3, 0.1, 0.3], [0, cy + R + 0.04, 0], PAL.woodDark); // filler hatch
    b.prism(0.05, 0.35, 6, [0, cy - 0.35, 1.5], PAL.brass, { rot: [Math.PI / 2, 0, 0] }); // spigot
    b.box([0.14, 0.05, 0.05], [0, cy - 0.3, 1.66], PAL.brass);
    m.anchor('spigot', [0, cy - 0.35, 1.7]);
    // driver's box at the front of the tank
    const zSeat = -L / 2 - 0.2, seatY = cy + 0.15;
    b.box([1.0, seatY - y0 - 0.08, 0.5], [0, (seatY - 0.08 + y0) / 2, zSeat], shade(p.box, -0.1));
    frontSeat(m, b, zSeat, seatY, 0.95, p.box, PAL.leather, 0.01);
    b.box([0.9, 0.04, 0.4], [0, y0 + 0.35, zSeat - 0.42], p.wood, { rot: [-0.6, 0, 0] });
    brakeBeam(b, 1.5, 0.58, gear.zR, p.gear);
    brakeLever(m, [0.52, y0 + 0.3, zSeat - 0.1], 0.9);
    lanternGeo(b, [-0.55, seatY + 0.2, zSeat - 0.15]);
    m.anchor('lantern', [-0.55, seatY + 0.2, zSeat - 0.15]);
    m.anchor('cargo', [0, cy, 0]);
    steps(m, 1.15, zSeat);
    boxCol(m, [-R, cy - R, -L / 2 + 0.05], [R, cy + R, L / 2 + 0.05], 'cover_high');
    boxCol(m, [-0.5, y0, zSeat - 0.25], [0.5, seatY + 0.3, zSeat + 0.25], 'cover_low');
    wheelCols(m, 1.5, 0.45, 0.58, gear.zF, gear.zR);
    m.add(b.build('body'));
    return finishVehicle(m, { kind: 'water_wagon', team_size: team, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: 0.58, wheel_radius_front_m: 0.45, cargo_capacity_kg: 2400, water_litres: 2400, animal: 'horse' });
  },
};

export const wagonEntries: KitEntry<any>[] = [buckboard, farm, covered, chuck, freight, supply, water];
