import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { KitEntry } from '../../core';
import {
  VPAL, archEnd, archShell, boxBed, boxCol, brakeLever, finishVehicle, lanternGeo, openBar, runningGear, sideText,
  vrng, wheelCols,
} from './lib';
import { frontSeat, paints, steps } from './wagons';

// ------------------------------------------------------------------ medicine show

interface MedOpts { stageOpen: boolean }

const medicine: KitEntry<MedOpts> = {
  id: 'vehicle_medicine_show_wagon',
  name: 'Travelling medicine-show wagon',
  category: 'vehicle/road/show',
  tags: ['comedy', 'tonic'],
  variants: [{ id: 'stage_open', name: 'Stage folded out', options: { stageOpen: true } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_medicine_show_wagon', seed);
    const c = rng.pick<number>([PAL.paintTeal, PAL.paintPlum, PAL.paintBarn, PAL.paintNavy]);
    const letter = rng.pick<number>([PAL.signGold, PAL.paintCream]);
    const wheelC = rng.pick<number>([VPAL.wheelYellow, VPAL.wheelRed]);
    const m = new ModelBuilder('vehicle_medicine_show_wagon');
    const b = new PartBuilder();
    const track = 1.6, rF = 0.48, rR = 0.6;
    const gear = runningGear(m, b, { wheelbase: 2.3, track, rF, rR, wood: shade(wheelC, -0.25), team: 2, draught: 'pole', top: 0.86, wheel: { rim: wheelC } });
    const y0 = 0.9, hw = 0.68, z0 = -1.3, z1 = 1.4, yT = 2.5, L = z1 - z0, zc = (z0 + z1) / 2;
    const yS = 1.02; // stage hinge height
    // floor, front and back walls, left wall with the lettering
    b.box([2 * hw, 0.12, L], [0, y0 + 0.06, zc], shade(c, -0.4));
    for (const z of [z0 + 0.03, z1 - 0.03]) b.box([2 * hw, yT - y0, 0.06], [0, (y0 + yT) / 2, z], c);
    b.box([0.06, yT - y0, L], [-hw + 0.03, (y0 + yT) / 2, zc], c);
    sideText(b, "PIPWICK'S", -1, hw, 2.08, zc, 0.3, letter, L - 0.2);
    sideText(b, 'VOLCANIC TONIC', -1, hw, 1.55, zc, 0.2, PAL.paintCream, L - 0.3);
    // right side: corner posts and a header above the stage opening
    for (const z of [z0 + 0.04, z1 - 0.04]) b.box([0.08, yT - yS, 0.08], [hw - 0.04, (yS + yT) / 2, z], shade(c, -0.3));
    b.box([0.07, 0.12, L], [hw - 0.03, yT - 0.06, zc], c);
    // roof: low arch with a cornice
    b.box([2 * hw + 0.16, 0.06, L + 0.16], [0, yT + 0.03, zc], letter);
    archShell(b, hw + 0.06, 0.28, z0 - 0.06, z1 + 0.06, yT + 0.06, 4, shade(c, -0.25));
    archEnd(b, hw + 0.06, 0.28, z0 - 0.06, yT + 0.06, 4, shade(c, -0.25), -1);
    archEnd(b, hw + 0.06, 0.28, z1 + 0.06, yT + 0.06, 4, shade(c, -0.25), 1);
    // inside: a shelf of bottles behind the stage, and a curtain
    const sx = hw - 0.45;
    b.box([0.3, 1.2, L - 0.3], [sx - 0.1, 1.6, zc], shade(PAL.woodDark, -0.2));
    for (const y of [1.35, 1.9]) {
      b.box([0.3, 0.03, L - 0.3], [sx + 0.05, y, zc], PAL.woodHoney);
      b.box([0.08, 0.2, L - 0.5], [sx + 0.08, y + 0.12, zc], rng.pick<number>([PAL.copper, PAL.paintGreen, PAL.glassDark, PAL.paintRed]));
    }
    m.anchor('bottles', [sx + 0.1, 1.65, zc]);
    // the fold-out stage: the whole right wall, hinged at the bottom; rotation.z = -PI/2 lays it flat
    const st = new PartBuilder();
    const ph = yT - 0.12 - yS;
    st.box([0.05, ph, L - 0.12], [0.025, ph / 2, 0], c);
    st.box([0.055, 0.08, L - 0.12], [0.025, ph - 0.04, 0], letter);
    st.box([0.01, ph - 0.1, L - 0.2], [-0.003, ph / 2, 0], PAL.woodHoney); // the boards you stand on
    sideText(st, 'CURES ALL!', 1, 0.05, ph * 0.5, 0, 0.26, letter, L - 0.4);
    const stage = m.part('stage', st.build('stage'), [hw, yS, zc]);
    const open = options.stageOpen ?? false;
    stage.rotation.z = open ? -Math.PI / 2 : 0;
    for (const [i, z] of [[1, -(L / 2 - 0.2)], [2, L / 2 - 0.2]] as const) {
      const lg = new PartBuilder();
      lg.box([0.05, yS + 0.0, 0.07], [0, -yS / 2, 0], PAL.woodDark);
      const leg = m.part(`stage_leg_${i}`, lg.build(`stage_leg_${i}`), [0.08, ph - 0.05, z], stage);
      leg.rotation.z = open ? Math.PI / 2 : 0;
    }
    m.anchor('stage', [hw + ph / 2, yS + 0.06, zc]);
    m.anchor('performer', [hw + ph * 0.6, yS + 0.06, zc], [0, Math.PI / 2, 0]);
    // driver's seat on the front, back door and steps
    const zSeat = z0 - 0.3, seatY = 1.75;
    b.box([1.2, 0.08, 0.6], [0, seatY - 0.45, zSeat], shade(c, -0.3));
    frontSeat(m, b, zSeat, seatY, 1.2, shade(c, -0.3), PAL.leatherDark, 0.4, seatY - 0.41);
    brakeLever(m, [0.66, seatY - 0.4, zSeat - 0.1], 0.65);
    b.box([0.8, 1.35, 0.04], [0, 1.65, z1 + 0.01], shade(c, -0.15));
    m.anchor('door', [0, 0, z1 + 0.8], [0, Math.PI, 0]);
    lanternGeo(b, [-(hw + 0.1), 2.2, z0 - 0.05]);
    m.anchor('lantern', [-(hw + 0.1), 2.2, z0 - 0.05]);
    m.anchor('cargo', [0, y0 + 0.12, zc]);
    steps(m, 1.15, zSeat);
    boxCol(m, [-hw, y0, z0], [hw, y0 + 0.12, z1], 'floor');
    boxCol(m, [-hw, y0, z0], [-hw + 0.06, yT, z1], 'cover_high');
    boxCol(m, [-hw, y0, z0], [hw, yT, z0 + 0.06], 'wall');
    boxCol(m, [-hw, y0, z1 - 0.06], [hw, yT, z1], 'wall');
    boxCol(m, [-hw - 0.08, yT, z0 - 0.08], [hw + 0.08, yT + 0.34, z1 + 0.08], 'roof');
    if (open) boxCol(m, [hw, yS, z0 + 0.06], [hw + ph, yS + 0.06, z1 - 0.06], 'floor');
    else boxCol(m, [hw - 0.06, yS, z0], [hw + 0.02, yT, z1], 'cover_high');
    wheelCols(m, track, rF, rR, gear.zF, gear.zR);
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'medicine_show_wagon', team_size: 2, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: rR,
      wheel_radius_front_m: rF, cargo_capacity_kg: 700, animal: 'horse', stage_open_rot_z: -Math.PI / 2, stage_leg_open_rot_z: Math.PI / 2,
      product: "Pipwick's Volcanic Tonic",
    });
  },
};

// ------------------------------------------------------------------ circus cage wagon

const circus: KitEntry<{ doorOpenRad: number }> = {
  id: 'vehicle_circus_wagon',
  name: 'Circus cage wagon',
  category: 'vehicle/road/show',
  variants: [{ id: 'door_open', name: 'Cage door open (uh oh)', options: { doorOpenRad: 1.5 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_circus_wagon', seed);
    const c = rng.pick<number>([PAL.paintRed, PAL.paintBlue, PAL.paintPlum, PAL.paintTeal]);
    const g = VPAL.gilt;
    const m = new ModelBuilder('vehicle_circus_wagon');
    const b = new PartBuilder();
    const track = 1.6, rF = 0.5, rR = 0.62;
    const gear = runningGear(m, b, {
      wheelbase: 2.2, track, rF, rR, wood: shade(c, -0.3), team: 2, draught: 'pole', top: 0.88,
      wheel: { rim: PAL.paintMustard, spoke: PAL.paintRed, hub: g, spokes: 8 },
    });
    const y0 = 0.92, hw = 0.7, z0 = -1.25, z1 = 1.35, L = z1 - z0, zc = (z0 + z1) / 2, yB = 1.32, yT = 2.42;
    b.box([2 * hw, yB - y0, L], [0, (y0 + yB) / 2, zc], c);
    b.box([2 * hw + 0.06, 0.06, L + 0.06], [0, yB, zc], g);
    // cage: posts and bars
    for (const sx of [-1, 1]) {
      for (const z of [z0 + 0.05, z1 - 0.05]) b.box([0.09, yT - yB, 0.09], [sx * (hw - 0.04), (yB + yT) / 2, z], g);
      const n = 8;
      for (let i = 1; i < n; i++) {
        b.push([sx * (hw - 0.04), (yB + yT) / 2, z0 + (i * L) / n]);
        openBar(b, 0.03, (yT - yB) / 2, 0.03, PAL.ironDark);
        b.pop();
      }
    }
    b.box([2 * hw, yT - yB, 0.06], [0, (yB + yT) / 2, z0 + 0.03], c);
    // roof, crest board with the word on both sides, little flags
    b.box([2 * hw + 0.2, 0.08, L + 0.2], [0, yT + 0.04, zc], g);
    b.box([2 * hw + 0.05, 0.14, L + 0.05], [0, yT + 0.15, zc], c);
    b.box([0.06, 0.42, 1.8], [0, yT + 0.43, zc], PAL.paintCream);
    b.box([0.07, 0.05, 1.84], [0, yT + 0.65, zc], g);
    sideText(b, 'CIRCUS', 1, 0.03, yT + 0.42, zc, 0.24, PAL.signRed, 1.6);
    sideText(b, 'CIRCUS', -1, 0.03, yT + 0.42, zc, 0.24, PAL.signRed, 1.6);
    b.box([0.03, 0.5, 0.03], [0, yT + 0.9, zc], PAL.ironDark);
    b.wedge([0.02, 0.18, 0.3], [0, yT + 1.05, zc + 0.15], rng.pick<number>([PAL.paintMustard, PAL.paintRed, PAL.paintBlue]));
    // the occupant: a large and unimpressed cat
    const cat = rng.pick<number>([0xc99a4e, 0xb58a52, 0x9a8a7a]);
    b.box([0.5, 0.42, 1.0], [0.05, yB + 0.24, zc + 0.15], cat);
    b.box([0.48, 0.44, 0.38], [0.05, yB + 0.4, zc - 0.48], shade(cat, -0.35));
    b.box([0.32, 0.3, 0.3], [0.05, yB + 0.4, zc - 0.6], cat);
    b.box([0.06, 0.06, 0.55], [0.05, yB + 0.08, zc + 0.85], cat);
    m.anchor('occupant', [0, yB + 0.03, zc]);
    // driver's seat out front
    const zSeat = z0 - 0.3, seatY = 1.85;
    b.box([1.2, 0.5, 0.55], [0, 1.37, zSeat], c);
    frontSeat(m, b, zSeat, seatY, 1.2, c, PAL.velvet, 0.25);
    brakeLever(m, [0.66, 1.2, zSeat - 0.1], 0.7);
    lanternGeo(b, [-0.75, 2.0, z0]);
    m.anchor('lantern', [-0.75, 2.0, z0]);
    // barred rear door, hinged on the left
    const dw = 2 * hw - 0.1, dh = yT - yB;
    const d = new PartBuilder();
    for (const y of [0.04, dh - 0.04]) d.box([dw, 0.08, 0.05], [dw / 2, y, 0], g);
    for (let i = 1; i < 5; i++) {
      d.push([(i * dw) / 5, dh / 2, 0]);
      openBar(d, 0.03, dh / 2 - 0.05, 0.03, PAL.ironDark);
      d.pop();
    }
    d.box([0.1, 0.12, 0.05], [dw - 0.06, dh / 2, 0.03], PAL.brass);
    const door = m.part('door_rear', d.build('door_rear'), [-hw + 0.05, yB, z1 + 0.02]);
    door.rotation.y = -(options.doorOpenRad ?? 0);
    m.anchor('cargo', [0, yB, zc]);
    steps(m, 1.15, zSeat);
    boxCol(m, [-hw, y0, z0], [hw, yB, z1], 'cover_low');
    boxCol(m, [-hw, yB, z0], [hw, yT + 0.22, z1], 'cover_high');
    boxCol(m, [-0.6, 1.1, zSeat - 0.28], [0.6, seatY + 0.3, zSeat + 0.28], 'prop');
    wheelCols(m, track, rF, rR, gear.zF, gear.zR);
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'circus_wagon', team_size: 2, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: rR,
      wheel_radius_front_m: rF, cargo_capacity_kg: 500, animal: 'horse', door_open_sign: -1,
    });
  },
};

// ------------------------------------------------------------------ crank-gun wagon

const gunWagon: KitEntry<{ team: 2 | 4; aimRad: number }> = {
  id: 'vehicle_crank_gun_wagon',
  name: 'Crank-gun wagon',
  category: 'vehicle/road/show',
  tags: ['combat', 'mount'],
  variants: [{ id: 'aimed_back', name: 'Mount turned to the rear', options: { aimRad: Math.PI } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_crank_gun_wagon', seed);
    const p = paints(rng);
    const c = rng.pick<number>([PAL.paintGreen, PAL.woodGrey, PAL.paintNavy]);
    const team = options.team ?? 2;
    const m = new ModelBuilder('vehicle_crank_gun_wagon');
    const b = new PartBuilder();
    const track = 1.5, rF = 0.45, rR = 0.56;
    const gear = runningGear(m, b, { wheelbase: 1.9, track, rF, rR, wood: shade(c, -0.25), team, draught: 'pole', top: 0.78, wheel: { rim: shade(c, 0.1) } });
    const y0 = gear.top, len = 2.8, w = 1.05;
    boxBed(b, w, len, 0.3, y0, 0, c, { stakes: 0, floor: p.wood, tail: true });
    // iron plate on the sides and a taller shield behind the seat
    for (const s of [-1, 1]) b.box([0.04, 0.32, len - 0.6], [s * (w / 2 + 0.03), y0 + 0.48, 0.2], PAL.iron);
    b.box([w + 0.1, 0.5, 0.05], [0, y0 + 0.56, -0.6], PAL.iron);
    for (const x of [-0.3, 0.3]) b.box([0.06, 0.06, 0.03], [x, y0 + 0.62, -0.63], PAL.ironDark); // rivet strip
    // ammunition chests
    for (const z of [0.95, 1.18]) b.box([0.45, 0.22, 0.2], [-0.3, y0 + 0.17, z], PAL.woodHoney);
    b.box([0.47, 0.03, 0.42], [-0.3, y0 + 0.29, 1.07], PAL.brass);
    m.anchor('ammo', [-0.3, y0 + 0.3, 1.07]);
    // the turntable: rotates about Y; the gun agent mounts their crank gun at `gun_mount`
    const tt = new PartBuilder();
    tt.prism(0.38, 0.06, 8, [0, 0.03, 0], PAL.ironDark);
    tt.prism(0.08, 0.5, 6, [0, 0.31, 0], PAL.iron, { radiusTop: 0.06 });
    tt.box([0.2, 0.06, 0.2], [0, 0.57, 0], PAL.ironDark);
    tt.box([0.36, 0.06, 0.28], [0, 0.42, 0.55], PAL.leatherDark); // gunner's saddle
    tt.box([0.06, 0.36, 0.06], [0, 0.22, 0.55], PAL.iron);
    const turn = m.part('gun_turntable', tt.build('gun_turntable'), [0, y0 + 0.06, 0.25]);
    turn.rotation.y = options.aimRad ?? 0;
    m.anchor('gun_mount', [0, 0.6, 0], [0, 0, 0], turn);
    m.anchor('seat_1', [0, 0.45, 0.55], [0, 0, 0], turn);
    // driver up front
    const zSeat = -len / 2 + 0.35, seatY = y0 + 0.6;
    frontSeat(m, b, zSeat, seatY, w + 0.04, c, PAL.leatherDark, 0.2, y0 + 0.36);
    b.box([w, 0.04, 0.35], [0, y0 + 0.35, -len / 2 - 0.16], p.wood, { rot: [-0.5, 0, 0] });
    brakeLever(m, [w / 2 + 0.06, y0 + 0.3, zSeat - 0.1], 0.9);
    lanternGeo(b, [-w / 2 - 0.1, seatY + 0.1, zSeat - 0.1]);
    m.anchor('lantern', [-w / 2 - 0.1, seatY + 0.1, zSeat - 0.1]);
    m.anchor('cargo', [0, y0 + 0.06, 0.9]);
    steps(m, 1.15, zSeat);
    boxCol(m, [-w / 2, y0, -len / 2], [w / 2, y0 + 0.06, len / 2], 'floor');
    for (const s of [-1, 1]) boxCol(m, [s > 0 ? w / 2 - 0.04 : -w / 2 - 0.05, y0 + 0.06, -len / 2], [s > 0 ? w / 2 + 0.05 : -w / 2 + 0.04, y0 + 0.64, len / 2], 'cover_low');
    boxCol(m, [-w / 2 - 0.05, y0 + 0.3, -0.63], [w / 2 + 0.05, y0 + 0.81, -0.57], 'cover_low');
    boxCol(m, [-w / 2, rF, gear.zF], [w / 2, y0, gear.zR], 'cover_low');
    wheelCols(m, track, rF, rR, gear.zF, gear.zR);
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'crank_gun_wagon', team_size: team, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: rR,
      wheel_radius_front_m: rF, cargo_capacity_kg: 600, animal: 'horse', gun_mount_turns: 'gun_turntable rotation.y',
    });
  },
};

export const showEntries: KitEntry<any>[] = [medicine, circus, gunWagon];
