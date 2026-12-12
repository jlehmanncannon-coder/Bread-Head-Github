import { ModelBuilder, PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import {
  VPAL, archEnd, archShell, beam, bench, boxCol, brakeLever, extrudeX, face, face2, finishVehicle,
  lanternGeo, openBar, runningGear, sideText, vrng, wheelCols,
} from './lib';
import { frontSeat, steps } from './wagons';

/** Rear-facing bench: cushion top at y, back toward -Z. */
function benchBack(pb: PartBuilder, c: Vec3, w: number, d: number, color: number, back: number, cushion: number): void {
  pb.box([w, 0.08, d], [c[0], c[1] - 0.04, c[2]], cushion);
  pb.box([w, back, 0.06], [c[0], c[1] + back / 2, c[2] - d / 2 + 0.03], color);
}

/**
 * A side door as a part. Hinge on the front edge (local z = 0), the door runs toward +Z.
 * Opening: door_r rotation.y > 0, door_l rotation.y < 0 (both swing outward).
 */
function sideDoor(m: ModelBuilder, name: string, side: 1 | -1, hinge: Vec3, w: number, h: number, color: number, trim: number, opts: { window?: boolean; glass?: boolean; crest?: string; crestColor?: number } = {}) {
  const pb = new PartBuilder();
  const low = opts.window === false ? h : h * 0.48;
  const t = 0.05;
  pb.box([t, low, w], [0, low / 2, w / 2], color);
  if (opts.window !== false) {
    pb.box([t, 0.08, w], [0, h - 0.04, w / 2], color);
    pb.box([t, h - low, 0.07], [0, (h + low) / 2, 0.035], color);
    pb.box([t, h - low, 0.07], [0, (h + low) / 2, w - 0.035], color);
    if (opts.glass) {
      const g: Vec3[] = [[0, low, 0.07], [0, low, w - 0.07], [0, h - 0.08, w - 0.07], [0, h - 0.08, 0.07]];
      face2(pb, g, [side, 0, 0], PAL.glass, PAL.glassDark);
    }
  }
  pb.box([t + 0.012, 0.035, w - 0.08], [0, low - 0.03, w / 2], trim);
  pb.box([t + 0.02, 0.06, 0.03], [side * 0.02, low + 0.02, w - 0.07], PAL.brass); // handle
  if (opts.crest) {
    pb.box([t + 0.008, low * 0.55, w * 0.55], [0, low * 0.5, w / 2], opts.crestColor ?? trim);
    sideText(pb, opts.crest, side, t / 2 + 0.004, low * 0.5, w / 2, low * 0.36, color);
  }
  return m.part(name, pb.build(name), hinge);
}

// ------------------------------------------------------------------ stagecoach

interface CoachOpts { team: 4 | 6; doorOpenRad: number; bootOpenRad: number }

const stagecoach: KitEntry<CoachOpts> = {
  id: 'vehicle_stagecoach',
  name: 'Stagecoach',
  category: 'vehicle/road/coach',
  tags: ['robbery', 'mail'],
  variants: [
    { id: 'doors_open', name: 'Doors and boot open', options: { doorOpenRad: 1.3, bootOpenRad: 1.2 } },
    { id: 'four_in_hand', name: 'Four-horse hitch', options: { team: 4 } },
  ],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_stagecoach', seed);
    const bodyC = rng.pick<number>([VPAL.coachRed, VPAL.coachGreen, VPAL.coachBlue, PAL.paintBarn]);
    const wheelC = rng.pick<number>([VPAL.wheelYellow, VPAL.wheelRed, PAL.paintMustard]);
    const trim = rng.pick<number>([PAL.paintMustard, PAL.gold, PAL.paintCream]);
    const team = options.team ?? 6;
    const m = new ModelBuilder('vehicle_stagecoach');
    const b = new PartBuilder();
    const rF = 0.55, rR = 0.75, track = 1.62;
    const gear = runningGear(m, b, {
      wheelbase: 2.55, track, rF, rR, wood: shade(wheelC, -0.2), team, draught: 'pole', poleLen: 3.3, top: 0.92,
      wheel: { rim: wheelC, spokes: 8, sides: 12, w: 0.09 }, bolsterW: 1.2,
    });
    const hw = 0.64, yB = 0.98, yW = 1.24, yT = 2.25, zE = 1.02;
    const dark = shade(bodyC, -0.45);
    // belly, the rounded "egg" of the body
    extrudeX(b, [[-0.78, yB], [0.78, yB], [1.08, yW], [-1.08, yW]], -hw, hw, bodyC);
    b.box([2 * hw + 0.03, 0.05, 2.2], [0, yW, 0], trim);
    sideText(b, 'U.S. MAIL', 1, hw, 1.1, 0, 0.15, trim, 1.5);
    sideText(b, 'U.S. MAIL', -1, hw, 1.1, 0, 0.15, trim, 1.5);
    // upper body: walls, panels either side of the doors, interior
    const upH = yT - yW;
    for (const z of [-zE, zE]) b.box([2 * hw, upH, 0.06], [0, yW + upH / 2, z], bodyC);
    for (const s of [-1, 1]) {
      const x = s * (hw - 0.025);
      for (const zc of [-0.685, 0.685]) b.box([0.05, upH, 0.69], [x, yW + upH / 2, zc], bodyC);
      b.box([0.05, 0.12, 0.66], [x, yT - 0.06, 0], bodyC);
      for (const zc of [-0.68, 0.68]) {
        const z0 = zc - 0.22, z1 = zc + 0.22;
        face(b, [[s * (hw + 0.002), 1.68, z0], [s * (hw + 0.002), 1.68, z1], [s * (hw + 0.002), 2.08, z1], [s * (hw + 0.002), 2.08, z0]], [s, 0, 0], shade(PAL.velvet, -0.45));
        b.box([0.07, 0.07, 0.48], [s * (hw + 0.01), 2.12, zc], PAL.leather); // rolled curtain
      }
      for (const z of [-1.04, -0.35, 0.35, 1.04]) b.box([0.06, upH, 0.05], [s * hw, yW + upH / 2, z], dark);
      b.box([0.1, 0.05, 0.14], [s * (hw + 0.05), 0.92, 0.12], PAL.iron); // step iron
    }
    b.box([2 * hw - 0.1, 0.05, 2 * zE - 0.1], [0, yB + 0.1, 0], shade(PAL.woodDark, -0.2));
    benchBack(b, [0, 1.42, -0.72], 2 * hw - 0.1, 0.42, dark, 0.5, PAL.velvet);
    bench(b, [0, 1.42, 0.72], 2 * hw - 0.1, 0.42, dark, 0.5, PAL.velvet);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.38;
      m.anchor(`seat_${i + 1}`, [x, 1.42, -0.68], [0, Math.PI, 0]);
      m.anchor(`seat_${i + 4}`, [x, 1.42, 0.68]);
    }
    // roof with luggage rail
    const roofC = shade(bodyC, -0.3);
    b.box([2 * hw + 0.12, 0.07, 2 * zE + 0.16], [0, yT + 0.035, 0], roofC);
    const rh = yT + 0.07, rw = hw + 0.02, rz = zE + 0.04;
    for (const s of [-1, 1]) {
      b.box([0.04, 0.04, 2 * rz], [s * rw, rh + 0.17, 0], PAL.iron);
      b.box([2 * rw, 0.04, 0.04], [0, rh + 0.17, s * rz], PAL.iron);
      for (const z of [-rz, rz]) b.box([0.04, 0.17, 0.04], [s * rw, rh + 0.085, z], PAL.iron);
    }
    const r = rng.fork('luggage');
    b.box([0.7, 0.34, 0.45], [r.range(-0.15, 0.15), rh + 0.17, 0.62], r.pick<number>([PAL.woodHoney, PAL.leather, PAL.paintGreen]));
    b.box([0.72, 0.04, 0.47], [0, rh + 0.35, 0.62], PAL.brass);
    if (r.chance(0.7)) b.box([0.45, 0.25, 0.3], [-0.25, rh + 0.13, 0.15], r.pick<number>([PAL.velvet, PAL.paintPlum, PAL.cloth]));
    m.anchor('seat_roof_1', [-0.32, rh, -0.7]);
    m.anchor('seat_roof_2', [0.32, rh, -0.7]);
    m.anchor('seat_roof_3', [0, rh, -0.15]);
    m.anchor('roof_luggage', [0, rh, 0.45]);
    // thoroughbraces and jacks
    for (const s of [-1, 1]) {
      const x = s * 0.5;
      const pts: Vec3[] = [[x, 1.14, -1.28], [x, 0.94, -0.6], [x, 1.14, 1.28]];
      for (let i = 0; i < 2; i++) beam(b, pts[i]!, pts[i + 1]!, 0.07, PAL.leatherDark, 0.04);
      for (const z of [-1.28, 1.28]) b.box([0.07, 0.3, 0.07], [x, 1.03, z], PAL.ironDark);
    }
    // driver's box with the front boot (the express box rides under the driver's feet)
    const zD = -1.32, seatY = 2.22;
    b.box([1.3, 0.62, 0.52], [0, 1.78, -1.3], dark);
    b.box([1.32, 0.04, 0.54], [0, 2.1, -1.3], trim);
    bench(b, [0, seatY, zD], 1.3, 0.42, dark, 0.26, PAL.leather);
    m.anchor('seat_driver', [0.3, seatY, zD]);
    m.anchor('seat_shotgun', [-0.3, seatY, zD]);
    beam(b, [0, 1.62, -1.56], [0, 1.28, -2.0], 1.25, shade(bodyC, -0.15), 0.04); // footboard
    for (const s of [-1, 1]) beam(b, [s * 0.64, 1.75, -1.56], [s * 0.64, 1.45, -1.98], 0.04, dark, 0.25);
    b.box([0.42, 0.24, 0.28], [-0.3, 1.47, -1.7], PAL.woodPale); // express box
    b.box([0.44, 0.04, 0.3], [-0.3, 1.6, -1.7], PAL.iron);
    m.anchor('strongbox', [-0.3, 1.47, -1.7]);
    brakeLever(m, [0.7, 1.6, -1.5], 0.85);
    for (const s of [-1, 1]) {
      lanternGeo(b, [s * 0.74, 2.0, -1.1]);
      b.box([0.08, 0.04, 0.12], [s * 0.69, 1.9, -1.08], PAL.iron);
    }
    m.anchor('lantern', [-0.74, 2.0, -1.1]);
    m.anchor('lantern_r', [0.74, 2.0, -1.1]);
    // rear boot, leather apron as a part hinged at the top
    b.box([1.24, 0.12, 0.6], [0, 1.08, 1.34], PAL.ironDark);
    b.box([1.2, 0.68, 0.5], [0, 1.48, 1.3], shade(PAL.leatherDark, 0.1));
    const flap = new PartBuilder();
    flap.box([1.26, 0.74, 0.04], [0, -0.37, 0.02], PAL.leather);
    for (const x of [-0.4, 0.4]) flap.box([0.06, 0.76, 0.05], [x, -0.37, 0.03], PAL.leatherDark);
    const fp = m.part('boot_flap', flap.build('boot_flap'), [0, 1.86, 1.56]);
    fp.rotation.x = -(options.bootOpenRad ?? 0);
    m.anchor('cargo', [0, 1.2, 1.3]);
    m.anchor('boot', [0, 1.2, 1.3]);
    // doors
    const open = options.doorOpenRad ?? 0;
    for (const s of [-1, 1] as const) {
      const d = sideDoor(m, s > 0 ? 'door_r' : 'door_l', s, [s * (hw - 0.025), yW, -0.33], 0.66, yT - 0.12 - yW, bodyC, trim);
      d.rotation.y = s * open;
    }
    steps(m, 1.2, 0.1);
    // colliders
    boxCol(m, [-hw, yB, -zE - 0.06], [hw, yT, zE + 0.06], 'cover_high');
    boxCol(m, [-hw - 0.06, yT, -zE - 0.08], [hw + 0.06, yT + 0.07, zE + 0.08], 'roof');
    boxCol(m, [-0.65, 1.47, -1.56], [0.65, seatY + 0.26, -1.06], 'prop');
    boxCol(m, [-0.62, 1.02, 1.05], [0.62, 1.86, 1.6], 'prop');
    boxCol(m, [-0.6, rF, gear.zF], [0.6, yB, gear.zR], 'cover_low');
    wheelCols(m, track, rF, rR, gear.zF, gear.zR);
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'stagecoach', team_size: team, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: rR,
      wheel_radius_front_m: rF, cargo_capacity_kg: 450, animal: 'horse', inside_seats: 6, roof_seats: 3,
      door_open_rad: 1.3, door_open_sign: { door_l: -1, door_r: 1 },
    });
  },
};

// ------------------------------------------------------------------ prison wagon

interface PrisonOpts { doorOpenRad: number; locked: boolean }

const prison: KitEntry<PrisonOpts> = {
  id: 'vehicle_prison_wagon',
  name: 'Prison wagon',
  category: 'vehicle/road/coach',
  variants: [{ id: 'door_open', name: 'Door open, unlocked', options: { doorOpenRad: 1.6, locked: false } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_prison_wagon', seed);
    const c = rng.pick<number>([PAL.woodGrey, PAL.paintNavy, PAL.paintGreen, PAL.woodDark]);
    const trim = shade(c, -0.35);
    const m = new ModelBuilder('vehicle_prison_wagon');
    const b = new PartBuilder();
    const track = 1.5, rF = 0.45, rR = 0.56;
    const gear = runningGear(m, b, { wheelbase: 2.0, track, rF, rR, wood: PAL.woodDark, team: 2, draught: 'pole', top: 0.8, wheel: { rim: shade(c, 0.1) } });
    const y0 = gear.top, hw = 0.62, z0 = -1.25, z1 = 1.35, H = 1.42, low = 0.55;
    const yTop = y0 + 0.06 + H;
    b.box([2 * hw, 0.06, z1 - z0], [0, y0 + 0.03, (z0 + z1) / 2], PAL.woodDark);
    for (const s of [-1, 1]) {
      b.box([0.05, low, z1 - z0], [s * (hw - 0.025), y0 + 0.06 + low / 2, (z0 + z1) / 2], c);
      b.box([0.06, 0.08, z1 - z0], [s * (hw - 0.02), yTop - 0.06, (z0 + z1) / 2], trim);
      const n = 9;
      for (let i = 1; i < n; i++) {
        b.push([s * (hw - 0.025), y0 + 0.06 + low + (H - low) / 2, z0 + (i * (z1 - z0)) / n]);
        openBar(b, 0.03, (H - low) / 2, 0.03, PAL.ironDark);
        b.pop();
      }
      sideText(b, 'JAIL', s as 1 | -1, hw, y0 + 0.06 + low / 2, 0.05, 0.3, PAL.paintCream, 2.2);
      for (const z of [z0 + 0.04, z1 - 0.04]) b.box([0.09, H, 0.09], [s * (hw - 0.02), y0 + 0.06 + H / 2, z], trim);
    }
    b.box([2 * hw, H, 0.05], [0, y0 + 0.06 + H / 2, z0 + 0.025], c);
    b.box([2 * hw + 0.2, 0.08, z1 - z0 + 0.25], [0, yTop + 0.04, (z0 + z1) / 2], trim);
    b.gable([z1 - z0 + 0.25, 0.16, 2 * hw + 0.2], [0, yTop + 0.16, (z0 + z1) / 2], c, { rot: [0, Math.PI / 2, 0] });
    for (const s of [-1, 1]) b.box([0.08, 0.38, z1 - z0 - 0.2], [s * (hw - 0.12), y0 + 0.55, (z0 + z1) / 2], PAL.woodWarm);
    for (let i = 0; i < 4; i++) {
      const s = i < 2 ? -1 : 1;
      m.anchor(`seat_${i + 1}`, [s * (hw - 0.14), y0 + 0.74, -0.4 + (i % 2) * 0.9], [0, s * Math.PI / 2, 0]);
    }
    m.anchor('prisoner_chain', [0, y0 + 0.1, 0]);
    // driver's seat on a raised box ahead of the cell
    const zSeat = z0 - 0.3, seatY = y0 + 0.85;
    b.box([1.1, 0.75, 0.5], [0, y0 + 0.06 + 0.37, zSeat], trim);
    frontSeat(m, b, zSeat, seatY, 1.15, c, PAL.leatherDark, 0.02);
    beam(b, [0, y0 + 0.3, zSeat - 0.25], [0, y0 + 0.02, zSeat - 0.65], 1.0, PAL.woodDark, 0.04);
    brakeLever(m, [0.6, y0 + 0.35, zSeat - 0.15], 0.85);
    lanternGeo(b, [-0.66, yTop - 0.2, z0 + 0.05]);
    m.anchor('lantern', [-0.66, yTop - 0.2, z0 + 0.05]);
    // rear barred door, hinged on the left post; padlock on the right
    const dw = 2 * hw - 0.12, dh = H - 0.06;
    const d = new PartBuilder();
    d.box([dw, 0.08, 0.05], [dw / 2, 0.04, 0], trim);
    d.box([dw, 0.08, 0.05], [dw / 2, dh - 0.04, 0], trim);
    d.box([dw, 0.06, 0.05], [dw / 2, dh * 0.45, 0], trim);
    for (const x of [0.03, dw - 0.03]) d.box([0.07, dh, 0.05], [x, dh / 2, 0], trim);
    for (let i = 1; i < 6; i++) {
      d.push([(i * dw) / 6, dh / 2, 0]);
      openBar(d, 0.03, dh / 2 - 0.05, 0.03, PAL.ironDark);
      d.pop();
    }
    d.box([0.12, 0.05, 0.03], [dw - 0.02, dh * 0.55, 0.03], PAL.iron); // hasp
    const door = m.part('door_rear', d.build('door_rear'), [-hw + 0.06, y0 + 0.06, z1 + 0.03]);
    door.rotation.y = -(options.doorOpenRad ?? 0);
    const lk = new PartBuilder();
    lk.box([0.1, 0.11, 0.05], [0, -0.08, 0], PAL.brass);
    lk.box([0.06, 0.06, 0.015], [0, 0, 0], PAL.iron);
    const lock = m.part('padlock', lk.build('padlock'), [hw - 0.06, y0 + 0.06 + dh * 0.55 + 0.02, z1 + 0.08]);
    lock.visible = options.locked ?? true;
    m.anchor('lock', [hw - 0.06, y0 + 0.06 + dh * 0.55, z1 + 0.08]);
    m.anchor('cargo', [0, y0 + 0.06, 0.2]);
    m.anchor('door', [0, 0, z1 + 0.6], [0, Math.PI, 0]);
    steps(m, 1.15, zSeat);
    boxCol(m, [-hw, y0, z0], [hw, y0 + 0.06, z1], 'floor');
    for (const s of [-1, 1]) boxCol(m, [s > 0 ? hw - 0.06 : -hw, y0 + 0.06, z0], [s > 0 ? hw : -hw + 0.06, yTop, z1], 'cover_high');
    boxCol(m, [-hw, y0 + 0.06, z0], [hw, yTop, z0 + 0.06], 'wall');
    boxCol(m, [-hw - 0.1, yTop, z0 - 0.12], [hw + 0.1, yTop + 0.24, z1 + 0.12], 'roof');
    boxCol(m, [-hw + 0.06, y0 + 0.06, z1], [hw - 0.06, yTop - 0.06, z1 + 0.06], 'door');
    boxCol(m, [-0.55, y0, zSeat - 0.25], [0.55, seatY + 0.3, zSeat + 0.25], 'prop');
    wheelCols(m, track, rF, rR, gear.zF, gear.zR);
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'prison_wagon', team_size: 2, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: rR,
      wheel_radius_front_m: rF, cargo_capacity_kg: 500, animal: 'horse', lockable: true, prisoners: 4, door_open_sign: -1,
    });
  },
};

// ------------------------------------------------------------------ hearse

const hearse: KitEntry<{ doorOpenRad: number }> = {
  id: 'vehicle_hearse',
  name: 'Hearse',
  category: 'vehicle/road/coach',
  variants: [{ id: 'door_open', name: 'Rear door open', options: { doorOpenRad: 1.6 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_hearse', seed);
    const c = rng.pick<number>([VPAL.black, VPAL.black, PAL.paintNavy]);
    const trim = rng.pick<number>([PAL.nickel, PAL.gold]);
    const m = new ModelBuilder('vehicle_hearse');
    const b = new PartBuilder();
    const track = 1.5, rF = 0.5, rR = 0.62;
    const gear = runningGear(m, b, { wheelbase: 2.3, track, rF, rR, wood: c, team: 2, draught: 'pole', top: 0.86, wheel: { rim: c, hub: trim, spokes: 8, sides: 10 } });
    const y0 = 0.9, hw = 0.6, z0 = -1.15, z1 = 1.3, yG = 1.22, yC = 2.12, yT = 2.26;
    const zc = (z0 + z1) / 2, L = z1 - z0;
    b.box([2 * hw, yG - y0, L], [0, (y0 + yG) / 2, zc], c);
    b.box([2 * hw + 0.04, 0.04, L + 0.04], [0, yG, zc], trim);
    b.box([2 * hw, yT - yC, L], [0, (yC + yT) / 2, zc], c);
    b.box([2 * hw + 0.1, 0.05, L + 0.1], [0, yC, zc], trim);
    // cornice, stepped roof, urn
    b.box([2 * hw + 0.2, 0.07, L + 0.2], [0, yT + 0.035, zc], c);
    b.box([2 * hw - 0.1, 0.12, L - 0.3], [0, yT + 0.13, zc], c);
    b.prism(0.12, 0.24, 6, [0, yT + 0.31, zc], trim, { radiusTop: 0.04 });
    // plumes on the corners
    for (const sx of [-1, 1]) for (const sz of [z0, z1]) {
      const p: Vec3 = [sx * (hw + 0.05), yT + 0.07, sz + (sz < 0 ? 0.05 : -0.05)];
      b.prism(0.04, 0.5, 5, [p[0], p[1] + 0.25, p[2]], VPAL.plumeBlack, { radiusTop: 0.15 });
      b.prism(0.15, 0.2, 5, [p[0], p[1] + 0.6, p[2]], VPAL.plumeBlack, { radiusTop: 0.0 });
    }
    // glass sides between carved posts, and the front glass behind the driver
    for (const s of [-1, 1]) {
      const n = 2;
      for (let i = 0; i <= n; i++) {
        const z = z0 + 0.04 + (i * (L - 0.08)) / n;
        b.box([0.08, yC - yG, 0.08], [s * (hw - 0.03), (yG + yC) / 2, z], c);
        b.box([0.1, 0.08, 0.1], [s * (hw - 0.03), yC - 0.08, z], trim);
      }
      const x = s * (hw - 0.03);
      face2(b, [[x, yG + 0.02, z0 + 0.08], [x, yG + 0.02, z1 - 0.08], [x, yC - 0.02, z1 - 0.08], [x, yC - 0.02, z0 + 0.08]], [s, 0, 0], PAL.glass, PAL.glassDark);
      // curtains tied at the posts
      for (let i = 0; i < n; i++) {
        const z = z0 + 0.04 + ((i + 0.5) * (L - 0.08)) / n;
        b.box([0.03, 0.12, (L - 0.08) / n - 0.1], [s * (hw - 0.07), yC - 0.12, z], PAL.velvet);
      }
    }
    face2(b, [[-hw, yG, z0 + 0.02], [hw, yG, z0 + 0.02], [hw, yC, z0 + 0.02], [-hw, yC, z0 + 0.02]], [0, 0, -1], PAL.glassDark, PAL.glassDark);
    // the coffin within
    b.box([0.55, 0.32, 1.85], [0, yG + 0.18, zc + 0.05], PAL.woodRed);
    b.box([0.6, 0.06, 1.9], [0, yG + 0.36, zc + 0.05], shade(PAL.woodRed, 0.12));
    b.box([0.4, 0.12, 0.3], [0, yG + 0.45, zc - 0.4], PAL.paintWhite); // a wreath of lilies, roughly
    m.anchor('coffin', [0, yG + 0.02, zc + 0.05]);
    m.anchor('cargo', [0, yG + 0.02, zc + 0.05]);
    // driver's box with a draped hammercloth
    const zSeat = z0 - 0.32, seatY = 2.0;
    b.box([1.15, 0.72, 0.52], [0, 1.6, zSeat + 0.02], c);
    b.box([1.2, 0.08, 0.56], [0, 1.24, zSeat + 0.02], trim);
    frontSeat(m, b, zSeat, seatY, 1.15, c, PAL.leatherDark, 0.02);
    beam(b, [0, 1.3, zSeat - 0.26], [0, 1.08, zSeat - 0.62], 1.0, c, 0.04);
    brakeLever(m, [0.62, 1.4, zSeat - 0.1], 0.7, c);
    for (const s of [-1, 1]) lanternGeo(b, [s * 0.66, 1.85, z0 + 0.02]);
    m.anchor('lantern', [-0.66, 1.85, z0 + 0.02]);
    // rear glass door, hinged on the left
    const dw = 2 * hw - 0.1, dh = yC - y0 - 0.06;
    const d = new PartBuilder();
    d.box([dw, yG - y0, 0.05], [dw / 2, (yG - y0) / 2, 0], c);
    d.box([dw, 0.08, 0.05], [dw / 2, dh - 0.04, 0], c);
    for (const x of [0.04, dw - 0.04]) d.box([0.08, dh, 0.05], [x, dh / 2, 0], c);
    face2(d, [[0.08, yG - y0, 0], [dw - 0.08, yG - y0, 0], [dw - 0.08, dh - 0.08, 0], [0.08, dh - 0.08, 0]], [0, 0, 1], PAL.glass, PAL.glassDark);
    d.box([0.05, 0.1, 0.03], [dw - 0.1, (yG - y0) * 0.7, 0.04], trim);
    const door = m.part('door_rear', d.build('door_rear'), [-hw + 0.05, y0 + 0.02, z1 + 0.03]);
    door.rotation.y = -(options.doorOpenRad ?? 0);
    m.anchor('door', [0, 0, z1 + 0.7], [0, Math.PI, 0]);
    steps(m, 1.15, zSeat);
    boxCol(m, [-hw, y0, z0], [hw, yT + 0.2, z1 + 0.05], 'cover_high');
    boxCol(m, [-0.6, 1.2, zSeat - 0.26], [0.6, seatY + 0.3, zSeat + 0.26], 'prop');
    wheelCols(m, track, rF, rR, gear.zF, gear.zR);
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'hearse', team_size: 2, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: rR,
      wheel_radius_front_m: rF, cargo_capacity_kg: 250, animal: 'horse', horse_coat_hint: 'black', door_open_sign: -1,
    });
  },
};

// ------------------------------------------------------------------ doctor's buggy

const buggy: KitEntry<{ topFoldRad: number }> = {
  id: 'vehicle_doctor_buggy',
  name: "Doctor's buggy",
  category: 'vehicle/road/coach',
  variants: [{ id: 'top_down', name: 'Top folded', options: { topFoldRad: 1.75 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_doctor_buggy', seed);
    const c = rng.pick<number>([VPAL.black, PAL.paintNavy, VPAL.coachGreen]);
    const wheelC = rng.pick<number>([VPAL.black, VPAL.wheelRed, VPAL.wheelYellow]);
    const m = new ModelBuilder('vehicle_doctor_buggy');
    const b = new PartBuilder();
    const track = 1.4, rF = 0.5, rR = 0.56;
    const gear = runningGear(m, b, {
      wheelbase: 1.6, track, rF, rR, wood: shade(wheelC, -0.1), team: 1, draught: 'shafts', poleLen: 2.7, top: 0.68,
      wheel: { rim: wheelC, spokes: 8, sides: 10, w: 0.05, spokeT: 0.022, rimDepth: 0.04 }, bolsterW: 0.7,
    });
    // elliptic springs on the bolsters
    for (const z of [gear.zF, gear.zR]) {
      b.box([0.75, 0.05, 0.07], [0, 0.71, z], PAL.ironDark);
      b.box([0.6, 0.05, 0.07], [0, 0.79, z], PAL.ironDark);
    }
    // the piano box body
    const y0 = 0.82, hw = 0.4, z0 = -0.7, z1 = 0.85;
    b.box([2 * hw, 0.28, z1 - z0], [0, y0 + 0.14, (z0 + z1) / 2], c);
    b.box([2 * hw + 0.02, 0.03, z1 - z0 + 0.02], [0, y0 + 0.28, (z0 + z1) / 2], PAL.paintMustard);
    beam(b, [0, y0 + 0.28, z0], [0, y0 + 0.62, z0 - 0.12], 2 * hw, PAL.leatherDark, 0.03); // dash
    const zS = 0.35, seatY = y0 + 0.52;
    b.box([2 * hw - 0.04, 0.22, 0.46], [0, y0 + 0.39, zS], c);
    bench(b, [0, seatY, zS], 2 * hw, 0.46, c, 0.38, PAL.leatherDark);
    for (const s of [-1, 1]) b.box([0.04, 0.18, 0.42], [s * hw, seatY + 0.1, zS], c);
    m.anchor('seat_driver', [0.18, seatY, zS]);
    m.anchor('seat_1', [-0.18, seatY, zS]);
    // the medical bag in the rear box
    b.box([0.34, 0.18, 0.16], [0, y0 + 0.37, 0.72], PAL.leatherDark);
    b.box([0.2, 0.04, 0.04], [0, y0 + 0.48, 0.72], PAL.brass);
    m.anchor('cargo', [0, y0 + 0.28, 0.72]);
    m.anchor('medical_bag', [0, y0 + 0.37, 0.72]);
    for (const s of [-1, 1]) lanternGeo(b, [s * (hw + 0.06), y0 + 0.5, z0 + 0.05]);
    m.anchor('lantern', [-(hw + 0.06), y0 + 0.5, z0 + 0.05]);
    brakeLever(m, [hw + 0.04, y0 + 0.1, zS - 0.25], 0.55);
    // folding top (calash), part `top`, hinged at the seat back; rotation.x > 0 folds it back
    const t = new PartBuilder();
    const hood = rng.pick<number>([VPAL.black, PAL.leatherDark]);
    archShell(t, hw + 0.03, 0.62, -0.78, 0, 0, 5, hood, shade(PAL.cloth, -0.2));
    archEnd(t, hw + 0.03, 0.62, 0, 0, 5, hood, 1);
    for (const s of [-1, 1]) {
      t.box([0.03, 0.03, 0.8], [s * (hw + 0.035), 0.02, -0.39], PAL.ironDark);
      beam(t, [s * (hw + 0.03), 0.02, -0.4], [s * (hw + 0.03), -0.25, -0.55], 0.025, PAL.ironDark);
    }
    const top = m.part('top', t.build('top'), [0, seatY + 0.22, zS + 0.25]);
    top.rotation.x = options.topFoldRad ?? 0;
    steps(m, 1.0, zS);
    boxCol(m, [-hw, y0, z0], [hw, y0 + 0.28, z1], 'floor');
    boxCol(m, [-hw, y0 + 0.28, zS - 0.23], [hw, seatY + 0.38, zS + 0.25], 'prop');
    boxCol(m, [-hw - 0.03, seatY + 0.22, zS - 0.53], [hw + 0.03, seatY + 0.84, zS + 0.25], 'roof');
    wheelCols(m, track, rF, rR, gear.zF, gear.zR, 0.08);
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'doctor_buggy', team_size: 1, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: rR,
      wheel_radius_front_m: rF, cargo_capacity_kg: 90, animal: 'horse', top_fold_rad: 1.75,
    });
  },
};

// ------------------------------------------------------------------ surrey

const surrey: KitEntry<{ team: 1 | 2 }> = {
  id: 'vehicle_surrey',
  name: 'Surrey with a fringe on top',
  category: 'vehicle/road/coach',
  variants: [{ id: 'single', name: 'Single horse in shafts', options: { team: 1 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_surrey', seed);
    const c = rng.pick<number>([VPAL.coachGreen, VPAL.black, PAL.paintNavy, PAL.paintPlum]);
    const wheelC = rng.pick<number>([VPAL.wheelYellow, VPAL.wheelRed, PAL.paintCream]);
    const canopy = rng.pick<number>([PAL.paintCream, PAL.paintWhite, PAL.paintPink]);
    const fringe = rng.pick<number>([PAL.paintMustard, PAL.paintRed, PAL.gold]);
    const team = options.team ?? 2;
    const m = new ModelBuilder('vehicle_surrey');
    const b = new PartBuilder();
    const track = 1.45, rF = 0.47, rR = 0.55;
    const gear = runningGear(m, b, {
      wheelbase: 2.0, track, rF, rR, wood: shade(wheelC, -0.2), team, draught: team === 1 ? 'shafts' : 'pole',
      poleLen: team === 1 ? 2.7 : 3.0, top: 0.68, wheel: { rim: wheelC, spokes: 8, sides: 10, w: 0.055, spokeT: 0.022 }, bolsterW: 0.7,
    });
    for (const z of [gear.zF, gear.zR]) b.box([0.7, 0.06, 0.07], [0, 0.74, z], PAL.ironDark);
    const y0 = 0.78, hw = 0.46, z0 = -1.0, z1 = 1.05;
    b.box([2 * hw, 0.24, z1 - z0], [0, y0 + 0.12, (z0 + z1) / 2], c);
    b.box([2 * hw + 0.02, 0.03, z1 - z0 + 0.02], [0, y0 + 0.24, (z0 + z1) / 2], fringe);
    beam(b, [0, y0 + 0.24, z0], [0, y0 + 0.62, z0 - 0.15], 2 * hw, PAL.leatherDark, 0.03);
    const seats: [number, number, string, string][] = [[-0.35, y0 + 0.5, 'seat_driver', 'seat_shotgun'], [0.6, y0 + 0.55, 'seat_2', 'seat_1']];
    for (const [z, y, right, left] of seats) {
      b.box([2 * hw - 0.04, y - y0 - 0.32, 0.5], [0, (y + y0 + 0.16) / 2, z], c);
      bench(b, [0, y, z], 2 * hw, 0.5, c, 0.42, PAL.velvet);
      for (const s of [-1, 1]) b.box([0.05, 0.22, 0.46], [s * hw, y + 0.12, z], c);
      m.anchor(right, [0.22, y, z]);
      m.anchor(left, [-0.22, y, z]);
    }
    // canopy on four posts, with the fringe on top
    const ty = 2.12, cw = hw + 0.08, cz0 = -0.78, cz1 = 1.0;
    for (const sx of [-1, 1]) for (const z of [-0.55, 0.88]) b.box([0.035, ty - y0 - 0.24, 0.035], [sx * hw, (ty + y0 + 0.24) / 2, z], PAL.ironDark);
    b.box([2 * cw, 0.05, cz1 - cz0], [0, ty, (cz0 + cz1) / 2], canopy);
    b.box([2 * cw - 0.1, 0.06, cz1 - cz0 - 0.1], [0, ty + 0.05, (cz0 + cz1) / 2], shade(canopy, -0.1));
    const tooth = 0.11, fy = ty - 0.025, depth = 0.1;
    const edge = (a: Vec3, bb: Vec3, out: Vec3) => {
      const len = Math.hypot(bb[0] - a[0], bb[2] - a[2]);
      const n = Math.round(len / tooth);
      for (let i = 0; i < n; i++) {
        const f0 = i / n, f1 = (i + 1) / n, fm = (i + 0.5) / n;
        const p0: Vec3 = [a[0] + (bb[0] - a[0]) * f0, fy, a[2] + (bb[2] - a[2]) * f0];
        const p1: Vec3 = [a[0] + (bb[0] - a[0]) * f1, fy, a[2] + (bb[2] - a[2]) * f1];
        const pm: Vec3 = [a[0] + (bb[0] - a[0]) * fm, fy - depth, a[2] + (bb[2] - a[2]) * fm];
        face2(b, [p0, p1, pm], out, fringe);
      }
    };
    edge([-cw, 0, cz0], [cw, 0, cz0], [0, 0, -1]);
    edge([-cw, 0, cz1], [cw, 0, cz1], [0, 0, 1]);
    edge([-cw, 0, cz0], [-cw, 0, cz1], [-1, 0, 0]);
    edge([cw, 0, cz0], [cw, 0, cz1], [1, 0, 0]);
    for (const s of [-1, 1]) lanternGeo(b, [s * (hw + 0.07), y0 + 0.5, z0 + 0.1]);
    m.anchor('lantern', [-(hw + 0.07), y0 + 0.5, z0 + 0.1]);
    brakeLever(m, [hw + 0.04, y0 + 0.1, -0.6], 0.55);
    m.anchor('cargo', [0, y0 + 0.24, 0.95]);
    steps(m, 1.05, 0.15);
    boxCol(m, [-hw, y0, z0], [hw, y0 + 0.24, z1], 'floor');
    for (const [z, y] of seats) boxCol(m, [-hw, y0 + 0.24, z - 0.25], [hw, y + 0.42, z + 0.25], 'prop');
    boxCol(m, [-cw, ty - 0.03, cz0], [cw, ty + 0.08, cz1], 'roof');
    wheelCols(m, track, rF, rR, gear.zF, gear.zR, 0.08);
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'surrey', team_size: team, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: rR,
      wheel_radius_front_m: rF, cargo_capacity_kg: 120, animal: 'horse',
    });
  },
};

// ------------------------------------------------------------------ the Harrowgate state carriage

const stateCarriage: KitEntry<{ doorOpenRad: number; team: 4 | 6 }> = {
  id: 'vehicle_harrowgate_state_carriage',
  name: 'Harrowgate family state carriage',
  category: 'vehicle/road/coach',
  tags: ['harrowgate', 'story'],
  variants: [{ id: 'doors_open', name: 'Doors open (for the heir)', options: { doorOpenRad: 1.3 } }],
  build(options = {}, seed = 1) {
    const rng = vrng('vehicle_harrowgate_state_carriage', seed);
    const c = rng.pick<number>([PAL.velvet, PAL.paintNavy, PAL.paintPlum]);
    const g = VPAL.gilt, gd = shade(VPAL.gilt, -0.25);
    const team = options.team ?? 6;
    const m = new ModelBuilder('vehicle_harrowgate_state_carriage');
    const b = new PartBuilder();
    const track = 1.78, rF = 0.6, rR = 0.82;
    const gear = runningGear(m, b, {
      wheelbase: 2.9, track, rF, rR, wood: gd, metal: gd, team, draught: 'pole', poleLen: 3.4, top: 1.0,
      wheel: { rim: c, tire: gd, spoke: g, hub: g, spokes: 8, sides: 12, w: 0.1 }, bolsterW: 1.3,
    });
    const hw = 0.7, yB = 1.08, yW = 1.62, yT = 2.6, zE = 1.12;
    // the swelling gilded belly
    extrudeX(b, [[-0.72, yB], [0.72, yB], [1.12, 1.38], [1.2, yW], [-1.2, yW], [-1.12, 1.38]], -hw, hw, c);
    b.box([2 * hw + 0.05, 0.06, 2.46], [0, yW, 0], g);
    b.box([2 * hw + 0.05, 0.05, 1.5], [0, yB + 0.02, 0], g);
    for (const s of [-1, 1] as const) sideText(b, 'HARROWGATE', s, hw, 1.3, 0, 0.17, g, 1.7);
    // upper body: glass all round, gilt posts and mouldings
    const upH = yT - yW;
    for (const z of [-zE, zE]) b.box([2 * hw, upH, 0.06], [0, yW + upH / 2, z], c);
    for (const s of [-1, 1]) {
      const x = s * (hw - 0.025);
      for (const zc of [-0.74, 0.74]) {
        b.box([0.05, upH, 0.76], [x, yW + upH / 2, zc], c);
        face2(b, [[s * (hw + 0.002), 1.95, zc - 0.28], [s * (hw + 0.002), 1.95, zc + 0.28], [s * (hw + 0.002), 2.45, zc + 0.28], [s * (hw + 0.002), 2.45, zc - 0.28]], [s, 0, 0], PAL.glass, PAL.glassDark);
      }
      b.box([0.05, 0.14, 0.72], [x, yT - 0.07, 0], c);
      for (const z of [-zE, -0.36, 0.36, zE]) b.box([0.08, upH, 0.08], [s * hw, yW + upH / 2, z], g);
      // footman's grab straps on the back corners
      b.box([0.04, 0.5, 0.04], [s * 0.45, 2.2, zE + 0.06], PAL.leatherDark);
    }
    face2(b, [[-0.5, 1.95, -zE - 0.032], [0.5, 1.95, -zE - 0.032], [0.5, 2.45, -zE - 0.032], [-0.5, 2.45, -zE - 0.032]], [0, 0, -1], PAL.glass, PAL.glassDark);
    b.box([2 * hw - 0.1, 0.05, 2 * zE - 0.1], [0, yB + 0.2, 0], PAL.velvet);
    benchBack(b, [0, 1.7, -0.75], 2 * hw - 0.1, 0.45, PAL.velvet, 0.6, shade(PAL.velvet, 0.15));
    bench(b, [0, 1.7, 0.75], 2 * hw - 0.1, 0.45, PAL.velvet, 0.6, shade(PAL.velvet, 0.15));
    m.anchor('seat_1', [-0.3, 1.7, -0.72], [0, Math.PI, 0]);
    m.anchor('seat_2', [0.3, 1.7, -0.72], [0, Math.PI, 0]);
    m.anchor('seat_3', [-0.3, 1.7, 0.72]);
    m.anchor('seat_4', [0.3, 1.7, 0.72]);
    // roof: cornice, gilt rail with urns, plumes, and a crown on a cushion
    b.box([2 * hw + 0.18, 0.08, 2 * zE + 0.2], [0, yT + 0.04, 0], g);
    b.box([2 * hw + 0.06, 0.1, 2 * zE + 0.06], [0, yT + 0.13, 0], c);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const p: Vec3 = [sx * (hw + 0.04), yT + 0.18, sz * (zE + 0.04)];
      b.prism(0.08, 0.18, 5, [p[0], p[1] + 0.09, p[2]], g, { radiusTop: 0.03 });
      b.prism(0.05, 0.45, 5, [p[0], p[1] + 0.4, p[2]], PAL.paintWhite, { radiusTop: 0.15 });
      b.prism(0.15, 0.22, 5, [p[0], p[1] + 0.73, p[2]], PAL.paintWhite, { radiusTop: 0 });
    }
    for (const s of [-1, 1]) {
      b.box([0.04, 0.04, 2 * zE], [s * (hw + 0.04), yT + 0.3, 0], g);
      b.box([0.03, 0.12, 2 * zE - 0.1], [s * (hw + 0.04), yT + 0.24, 0], shade(c, -0.3));
    }
    b.box([0.5, 0.1, 0.5], [0, yT + 0.23, 0], PAL.velvet);
    b.prism(0.16, 0.26, 5, [0, yT + 0.41, 0], g, { radiusTop: 0.24 });
    b.prism(0.05, 0.1, 5, [0, yT + 0.59, 0], PAL.paintRed);
    m.anchor('crown', [0, yT + 0.36, 0]);
    // braces (gilt C-springs) front and back
    for (const s of [-1, 1]) for (const z of [-1.4, 1.4]) {
      beam(b, [s * 0.5, 1.0, z], [s * 0.5, 1.5, z + (z < 0 ? -0.12 : 0.12)], 0.08, g);
      beam(b, [s * 0.5, 1.5, z + (z < 0 ? -0.12 : 0.12)], [s * 0.5, 1.45, z * 0.82], 0.06, PAL.leatherDark);
    }
    // the coachman's box with a fringed hammercloth bearing the family H
    const zS = -1.6, seatY = 2.45;
    b.box([1.3, 0.75, 0.7], [0, 1.93, zS], c);
    b.box([1.34, 0.06, 0.74], [0, 2.32, zS], g);
    b.box([1.34, 0.08, 0.74], [0, 1.56, zS], g);
    b.box([0.4, 0.4, 0.02], [0, 1.95, zS - 0.36], g);
    drawText(b, 'H', { height: 0.3, center: [0, 1.95, zS - 0.375], color: c });
    bench(b, [0, seatY, zS + 0.05], 1.2, 0.42, c, 0.2, PAL.velvet);
    m.anchor('seat_driver', [0.3, seatY, zS + 0.05]);
    m.anchor('seat_shotgun', [-0.3, seatY, zS + 0.05]);
    beam(b, [0, 1.6, zS - 0.35], [0, 1.4, zS - 0.75], 1.1, c, 0.04);
    brakeLever(m, [0.72, 1.7, zS], 0.85, gd);
    for (const s of [-1, 1]) {
      lanternGeo(b, [s * 0.76, 2.3, -zE - 0.05]);
    }
    m.anchor('lantern', [-0.76, 2.3, -zE - 0.05]);
    // footmen's platform at the back
    const zP = zE + 0.42;
    b.box([1.3, 0.07, 0.5], [0, 1.35, zP], g);
    for (const s of [-1, 1]) beam(b, [s * 0.55, 1.35, zP - 0.2], [s * 0.5, 1.05, zE - 0.2], 0.06, gd);
    m.anchor('footman_l', [-0.35, 1.39, zP], [0, 0, 0]);
    m.anchor('footman_r', [0.35, 1.39, zP], [0, 0, 0]);
    // the boot below, for the heir's twenty-seven trunks
    b.box([1.0, 0.3, 0.45], [0, 1.15, zE + 0.2], c);
    m.anchor('cargo', [0, 1.3, zE + 0.2]);
    const open = options.doorOpenRad ?? 0;
    for (const s of [-1, 1] as const) {
      const d = sideDoor(m, s > 0 ? 'door_r' : 'door_l', s, [s * (hw - 0.025), yW, -0.36], 0.72, yT - 0.14 - yW, c, g, { glass: true, crest: 'H', crestColor: g });
      d.rotation.y = s * open;
    }
    for (const s of [-1, 1]) b.box([0.14, 0.05, 0.3], [s * (hw + 0.1), 0.95, 0], g); // folding step
    steps(m, 1.35, 0);
    boxCol(m, [-hw, yB, -zE - 0.06], [hw, yT + 0.17, zE + 0.06], 'cover_high');
    boxCol(m, [-0.67, 1.52, zS - 0.37], [0.67, seatY + 0.2, zS + 0.35], 'prop');
    boxCol(m, [-0.65, 1.31, zP - 0.25], [0.65, 1.39, zP + 0.25], 'floor');
    boxCol(m, [-0.6, rF, gear.zF], [0.6, yB, gear.zR], 'cover_low');
    wheelCols(m, track, rF, rR, gear.zF, gear.zR, 0.14);
    m.add(b.build('body'));
    return finishVehicle(m, {
      kind: 'state_carriage', team_size: team, hitch_anchors: gear.hitches, pole_length_m: gear.poleLen, wheel_radius_m: rR,
      wheel_radius_front_m: rF, cargo_capacity_kg: 600, animal: 'horse', horse_coat_hint: 'grey', footmen: 2,
      door_open_rad: 1.3, door_open_sign: { door_l: -1, door_r: 1 }, mortification: 'total',
    });
  },
};

export const coachEntries: KitEntry<any>[] = [stagecoach, prison, hearse, buggy, surrey, stateCarriage];
