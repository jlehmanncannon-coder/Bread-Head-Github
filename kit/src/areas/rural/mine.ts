import { PAL, PartBuilder, Rng, drawText, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { buildHouse, win } from './house';
import { Bld, barrel, beam, crate, deck, door, gableRoof, shedInfill, shedRoof, shell, stovePipe, table } from './lib';

const CAT = 'building/rural/mine';

/** A chunky blocky boulder cluster. Visual only. */
export function rock(pb: PartBuilder, rng: Rng, c: Vec3, s: Vec3, color: number = PAL.stoneGrey, n = 4): void {
  for (let i = 0; i < n; i++) {
    const f = i === 0 ? 1 : rng.range(0.45, 0.8);
    const off: Vec3 = i === 0 ? [0, 0, 0] : [rng.range(-0.4, 0.4) * s[0], rng.range(-0.2, 0.3) * s[1], rng.range(-0.4, 0.4) * s[2]];
    pb.box([s[0] * f, s[1] * f, s[2] * f], [c[0] + off[0], c[1] + off[1], c[2] + off[2]], shade(color, rng.range(-0.12, 0.1)), { rot: [rng.range(-0.15, 0.15), rng.range(-0.6, 0.6), rng.range(-0.15, 0.15)] });
  }
}

/** Mine rails along Z from z0 to z1 at x, with ties. */
export function rails(B: Bld, x: number, z0: number, z1: number, y = 0): void {
  const L = Math.abs(z1 - z0);
  const zc = (z0 + z1) / 2;
  for (const s of [-0.3, 0.3]) B.b.box([0.06, 0.08, L], [x + s, y + 0.1, zc], PAL.steel);
  const n = Math.max(1, Math.floor(L / 0.7));
  for (let i = 0; i < n; i++) B.b.box([0.9, 0.06, 0.16], [x, y + 0.03, Math.min(z0, z1) + 0.35 + i * 0.7], PAL.woodDark);
}

/** Ore cart sitting on rails at (x, z). */
export function oreCart(B: Bld, x: number, z: number, y = 0, full = true): void {
  B.b.box([0.9, 0.55, 1.2], [x, y + 0.6, z], PAL.rust);
  B.b.box([0.96, 0.08, 1.26], [x, y + 0.88, z], PAL.ironDark);
  if (full) B.b.box([0.8, 0.12, 1.1], [x, y + 0.9, z], PAL.stoneDark);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.b.prism(0.14, 0.06, 8, [x + sx * 0.33, y + 0.2, z + sz * 0.38], PAL.ironDark, { rot: [0, 0, Math.PI / 2] });
  B.col([x, y + 0.5, z], [0.95, 0.95, 1.25], 'cover_low');
}

// ------------------------------------------------------------------ mine entrance

const mineEntrance: KitEntry<{ w: number; depth: number }> = {
  id: 'rural_mine_entrance',
  name: 'Mine entrance with timber portal',
  category: CAT,
  tags: ['mine', 'hollerhorn', 'portal', 'enterable'],
  variants: [{ id: 'wide', name: 'Wide portal', options: { w: 3.4 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_mine_entrance', seed);
    const rng = B.rng;
    const pw = options.w ?? 2.6;
    const ph = 2.7;
    const depth = options.depth ?? 5;
    const timber = rng.pick([PAL.woodWarm, PAL.woodWeathered, PAL.woodHoney]);
    // the hillside: a wall of rock blocks with the tunnel cut into it
    const face = -1.0;
    const hw = 9;
    const hh = 5.5;
    const rr = rng.fork('rock');
    const sideW = (hw - pw) / 2;
    for (const s of [-1, 1]) {
      const cx = s * (pw / 2 + sideW / 2);
      B.box([sideW, hh, depth + 2], [cx, hh / 2, face + (depth + 2) / 2], PAL.stoneGrey, 'wall');
      rock(B.b, rr, [cx + s * 0.6, hh * 0.8, face - 0.2], [sideW * 0.8, 2.2, 1.6], PAL.stoneGrey, 3);
      rock(B.b, rr, [cx + s * 1.2, 0.6, face - 0.6], [1.6, 1.2, 1.4], PAL.stoneDark, 2);
    }
    B.box([pw, hh - ph - 0.4, depth + 2], [0, ph + 0.4 + (hh - ph - 0.4) / 2, face + (depth + 2) / 2], PAL.stoneGrey, 'roof');
    rock(B.b, rr, [0, hh + 0.4, face + 1.5], [hw * 0.8, 1.6, 3.5], PAL.stoneGrey, 4);
    rock(B.b, rr, [-1.5, hh + 1.2, face + 3], [3, 1.4, 2.6], shade(PAL.paintSage, -0.25), 2);
    for (const s of [-1, 1]) {
      rock(B.b, rr, [s * (hw / 2 - 0.2), hh * 0.45, face + 2], [2.2, hh * 0.95, 3.2], PAL.stoneGrey, 2);
      rock(B.b, rr, [s * (hw / 2 - 1.2), hh * 0.85, face + depth], [2.8, 2.4, 2.6], shade(PAL.stoneGrey, 0.08), 2);
      rock(B.b, rr, [s * 2.4, hh + 0.2, face + depth * 0.7], [2.6, 1.8, 2.8], PAL.stoneGrey, 2);
    }
    // tunnel interior (dark), with timber sets every 1.2 m
    B.b.box([pw - 0.02, 0.02, depth], [0, 0.01, face + depth / 2], PAL.stoneDark);
    B.b.box([pw - 0.02, ph, 0.05], [0, ph / 2, face + depth - 0.05], PAL.ink);
    B.box([pw, 0.06, depth], [0, 0.03, face + depth / 2], shade(PAL.stoneDark, -0.1), 'floor');
    for (let z = face + 1.2; z < face + depth - 0.2; z += 1.2) {
      for (const s of [-1, 1]) B.b.box([0.2, ph, 0.2], [s * (pw / 2 - 0.12), ph / 2, z], shade(timber, -0.35));
      B.b.box([pw, 0.22, 0.22], [0, ph - 0.05, z], shade(timber, -0.35));
    }
    // the portal: posts, cap, header board, knee braces
    const pz = face - 0.15;
    for (const s of [-1, 1]) {
      B.box([0.32, ph + 0.3, 0.32], [s * (pw / 2 + 0.1), (ph + 0.3) / 2, pz], timber, 'prop');
      beam(B.b, [s * (pw / 2 - 0.05), ph - 0.7, pz - 0.05], [s * (pw / 2 - 0.65), ph - 0.05, pz - 0.05], 0.14, shade(timber, -0.15));
    }
    B.box([pw + 1.2, 0.36, 0.4], [0, ph + 0.45, pz], timber, 'prop');
    B.b.box([pw + 0.6, 0.6, 0.08], [0, ph + 1.0, pz - 0.18], PAL.woodWeathered);
    const name = rng.pick(['LUCKY DIP', 'LAST CHANCE', 'NUMBER 9', 'GOOD GRIEF', 'SHAFT ALMIGHTY']);
    drawText(B.b, name, { height: 0.3, center: [0, ph + 1.0, pz - 0.225], color: PAL.ink, maxWidth: pw + 0.4 });
    // rails, ore cart, lantern hook, warning sign
    rails(B, 0, face - 5, face + depth - 0.2);
    oreCart(B, 0, face - 3.2);
    B.b.box([0.12, 0.2, 0.12], [pw / 2 - 0.1, ph - 0.25, pz - 0.25], PAL.lampGlow);
    B.anchor('lantern', [pw / 2 - 0.1, ph - 0.25, pz - 0.25]);
    const sx = -pw / 2 - 1.4;
    B.post(sx, face - 1.2, 0, 1.6, 0.1, PAL.woodDark, 'prop');
    B.b.box([1.1, 0.5, 0.05], [sx, 1.45, face - 1.25], PAL.paintCream);
    drawText(B.b, 'DANGER', { height: 0.16, center: [sx, 1.52, face - 1.28], color: PAL.signRed, maxWidth: 1.0 });
    drawText(B.b, 'NO NAPPING', { height: 0.09, center: [sx, 1.33, face - 1.28], color: PAL.ink, maxWidth: 1.0 });
    // timber pile
    for (let i = 0; i < 4; i++) B.b.box([0.2, 0.2, 2.6], [pw / 2 + 1.6 + (i % 2) * 0.22 + (i > 1 ? 0.11 : 0), 0.1 + (i > 1 ? 0.2 : 0), face - 2.2], shade(timber, rng.range(-0.1, 0.05)));
    B.col([pw / 2 + 1.75, 0.2, face - 2.2], [0.5, 0.4, 2.6], 'cover_low');
    B.anchor('door', [0, 0, face - 0.9]);
    B.anchor('interior', [0, 0.06, face + depth / 2]);
    B.anchor('tunnel', [0, 0.06, face + depth - 0.3]);
    return B.finish({ footprint_m: [hw, depth + 7], storeys: 1, type: 'mine_entrance', region_style: 'hollerhorn', enterable: true, material: 'stone', mine_name: name });
  },
};

// ------------------------------------------------------------------ headframe

const headframe: KitEntry<{ height: number; wheelAngle: number; cageY: number }> = {
  id: 'rural_headframe',
  name: 'Headframe with winding wheel',
  category: CAT,
  tags: ['mine', 'hollerhorn', 'headframe', 'landmark'],
  variants: [{ id: 'tall', name: 'Tall', options: { height: 17 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_headframe', seed);
    const rng = B.rng;
    const H = options.height ?? 13;
    const timber = rng.pick([PAL.woodWeathered, PAL.woodWarm, PAL.woodGrey]);
    const dark = shade(timber, -0.2);
    // shaft collar
    B.box([3.4, 0.5, 3.4], [0, 0.25, 0], timber, 'cover_low');
    B.b.box([1.8, 0.02, 1.8], [0, 0.51, 0], PAL.ink);
    // four main posts (slight batter), girts, cross braces on the front
    const b0 = 1.4;
    const b1 = 0.9;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      beam(B.b, [sx * b0, 0.5, sz * b0], [sx * b1, H, sz * b1], 0.3, timber);
      B.col([sx * b0, 1.5, sz * b0], [0.4, 3, 0.4], 'prop');
    }
    const lv = Math.round(H / 3);
    for (let i = 1; i <= lv; i++) {
      const y = 0.5 + ((H - 0.5) * i) / lv;
      const hs = b0 + (b1 - b0) * (i / lv);
      B.b.box([hs * 2 + 0.3, 0.18, 0.18], [0, y, -hs], dark);
      B.b.box([hs * 2 + 0.3, 0.18, 0.18], [0, y, hs], dark);
      B.b.box([0.18, 0.18, hs * 2 + 0.3], [-hs, y, 0], dark);
      B.b.box([0.18, 0.18, hs * 2 + 0.3], [hs, y, 0], dark);
      const ya = 0.5 + ((H - 0.5) * (i - 1)) / lv;
      const ha = b0 + (b1 - b0) * ((i - 1) / lv);
      const f = i % 2 ? 1 : -1;
      beam(B.b, [f * ha, ya, -ha - 0.1], [-f * hs, y, -hs - 0.1], 0.12, dark);
      beam(B.b, [-ha - 0.1, ya, f * ha], [-hs - 0.1, y, -f * hs], 0.12, dark);
      beam(B.b, [ha + 0.1, ya, -f * ha], [hs + 0.1, y, f * hs], 0.12, dark);
    }
    // back legs raking toward the hoist house (+Z)
    for (const sx of [-1, 1]) {
      beam(B.b, [sx * b1, H - 0.5, b1], [sx * 1.2, 0.2, H * 0.55], 0.28, timber);
      B.b.box([0.6, 0.4, 0.6], [sx * 1.2, 0.2, H * 0.55], PAL.stoneGrey);
      B.col([sx * 1.2, 0.8, H * 0.55], [0.5, 1.6, 0.5], 'prop');
    }
    // sheave deck and the winding wheel (part)
    B.b.box([2.6, 0.2, 2.6], [0, H + 0.1, 0], dark);
    for (const sx of [-1, 1]) B.b.box([0.2, 0.9, 0.5], [sx * 0.35, H + 0.6, 0], timber);
    const R = 1.5;
    const wheel = new PartBuilder();
    const ns = 14;
    for (let i = 0; i < ns; i++) {
      const a = ((i + 0.5) / ns) * Math.PI * 2;
      wheel.push([0, 0, 0], [a, 0, 0]);
      wheel.box([0.14, 0.12, 2 * R * Math.sin(Math.PI / ns) + 0.03], [0, R, 0], PAL.ironDark);
      wheel.pop();
    }
    for (let i = 0; i < 6; i++) {
      wheel.push([0, 0, 0], [(i * Math.PI) / 6, 0, 0]);
      wheel.box([0.06, 2 * R, 0.07], [0, 0, 0], PAL.iron);
      wheel.pop();
    }
    wheel.prism(0.2, 0.36, 8, [0, 0, 0], PAL.rust, { rot: [0, 0, Math.PI / 2] });
    const wp = B.part('wheel', wheel, [0, H + 1.05, 0], { kind: 'spin', axis: 'x', rate_rad_s: 1.5 });
    wp.rotation.x = options.wheelAngle ?? 0;
    // cable down the shaft and back to the hoist house
    B.b.box([0.03, H - 0.5, 0.03], [0, (H + 1.05 + 1.2) / 2 - 0.2, -R], PAL.steel);
    beam(B.b, [0, H + 1.05 + R * 0.3, R * 0.95], [0, 1.6, H * 0.9], 0.04, PAL.steel);
    // cage (part) hanging in the shaft, slides along Y
    const cage = new PartBuilder();
    cage.box([1.3, 0.08, 1.3], [0, 0, 0], PAL.iron);
    cage.box([1.3, 0.08, 1.3], [0, 2.1, 0], PAL.iron);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cage.box([0.06, 2.1, 0.06], [sx * 0.62, 1.05, sz * 0.62], PAL.iron);
    cage.box([1.3, 0.05, 0.05], [0, 1.05, 0.62], PAL.iron);
    cage.box([0.05, 0.05, 1.3], [-0.62, 1.05, 0], PAL.iron);
    cage.box([0.05, 0.05, 1.3], [0.62, 1.05, 0], PAL.iron);
    const cg = B.part('cage', cage, [0, 0.55, -0.4], { kind: 'slide', axis: 'y', travel_m: -40 });
    cg.position.y = 0.55 + (options.cageY ?? 0);
    B.b.box([0.03, H - 2.8, 0.03], [0, 2.65 + (H - 2.8) / 2, -0.4], PAL.steel);
    // hoist house behind
    const hz = H * 0.85 + 2.2;
    B.b.push([0, 0, hz]);
    shell(B, { w: 4.5, d: 4, h: 3.2, t: 0.12, color: rng.pick([PAL.woodWeathered, PAL.paintBarn, PAL.tinRoof]), siding: 'board', frame: PAL.woodDark, openings: [{ side: 'front', at: 0, w: 1.2, h: 1.0, sill: 1.4, kind: 'window' }], noCollide: true });
    gableRoof(B, { w: 4.5, d: 4, y: 3.2, rise: 1.2, color: PAL.tinRoof, gableColor: PAL.woodWeathered, axis: 'z', noCollide: true });
    B.b.pop();
    B.col([0, 1.6, hz], [4.5, 3.2, 4], 'wall');
    B.col([0, 3.6, hz], [4.5, 0.8, 4], 'roof');
    stovePipe(B, 1.4, hz + 0.8, 3.0, 5.6, 'smoke');
    B.anchor('shaft', [0, 0.5, 0]);
    B.anchor('cage_stop', [0, 0.55, -0.4]);
    B.anchor('hoist_house', [0, 0, hz - 2.6]);
    return B.finish({ footprint_m: [4.6, hz + 2.4], storeys: 1, type: 'headframe', region_style: 'hollerhorn', enterable: false, landmark: true });
  },
};

// ------------------------------------------------------------------ ore bin and chute

const oreBin: KitEntry<{ gateOpen: number }> = {
  id: 'rural_ore_bin',
  name: 'Ore bin and chute',
  category: CAT,
  tags: ['mine', 'hollerhorn', 'ore'],
  variants: [{ id: 'open', name: 'Gate open', options: { gateOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_ore_bin', seed);
    const rng = B.rng;
    const timber = rng.pick([PAL.woodWeathered, PAL.woodWarm, PAL.woodGrey]);
    const W = 4;
    const D = 3.6;
    const legH = 3.2;
    // legs and bracing
    for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) B.post(sx * (W / 2 - 0.15), sz * (D / 2 - 0.15), 0, legH, 0.3, timber, 'prop');
    for (const sx of [-1, 1]) beam(B.b, [sx * (W / 2 - 0.15), 0.3, -D / 2 + 0.15], [sx * (W / 2 - 0.15), legH - 0.3, D / 2 - 0.15], 0.12, shade(timber, -0.2));
    // the bin: sloped floor toward the front, plank walls
    B.box([W, 0.3, D], [0, legH + 0.15, 0], shade(timber, -0.15), 'floor');
    const bh = 2.6;
    B.b.push([0, legH + 0.3, 0]);
    shell(B, { w: W, d: D, h: bh, t: 0.16, color: timber, siding: 'plank', noCollide: true });
    B.b.pop();
    B.col([0, legH + 0.3 + bh / 2, 0], [W, bh, D], 'wall');
    for (const y of [legH + 0.9, legH + 2.2]) {
      B.b.box([W + 0.1, 0.2, 0.2], [0, y, -D / 2 - 0.05], shade(timber, -0.3));
      B.b.box([W + 0.1, 0.2, 0.2], [0, y, D / 2 + 0.05], shade(timber, -0.3));
    }
    B.b.box([W - 0.4, 0.2, D - 0.4], [0, legH + bh + 0.1, 0], PAL.stoneDark);
    // chute out of the front
    const cy = legH + 0.4;
    beam(B.b, [0, cy, -D / 2], [0, cy - 1.0, -D / 2 - 1.8], 0.9, timber, 0.1);
    for (const s of [-1, 1]) beam(B.b, [s * 0.45, cy + 0.2, -D / 2], [s * 0.45, cy - 0.8, -D / 2 - 1.8], 0.08, timber, 0.4);
    const gate = new PartBuilder();
    gate.box([0.95, 0.6, 0.06], [0, -0.3, 0], PAL.iron);
    gate.box([0.1, 0.1, 0.4], [0, -0.05, -0.2], PAL.iron);
    const gp = B.part('chute_gate', gate, [0, cy - 0.85, -D / 2 - 1.85], { kind: 'hinge', axis: 'x', open_rad: -1.2 });
    gp.rotation.x = -1.2 * (options.gateOpen ?? 0);
    // trestle ramp with rails arriving at the top, from the back
    const rz0 = D / 2;
    const rz1 = D / 2 + 7;
    const ry = legH + bh + 0.2;
    deck(B, 0, (rz0 + rz1) / 2, 1.4, rz1 - rz0, ry, timber, 0.16, false);
    for (let z = rz0 + 1.6; z < rz1; z += 2.4) for (const s of [-1, 1]) B.post(s * 0.6, z, 0, ry - 0.16, 0.22, timber, 'prop');
    for (const s of [-0.3, 0.3]) B.b.box([0.06, 0.08, rz1 - rz0], [s, ry + 0.04, (rz0 + rz1) / 2], PAL.steel);
    oreCart(B, 0, rz0 + 2, ry);
    // a spill of ore under the chute
    const rr = rng.fork('ore');
    rock(B.b, rr, [0, 0.25, -D / 2 - 2.4], [1.4, 0.5, 1.2], PAL.stoneDark, 3);
    B.anchor('chute_out', [0, cy - 1.1, -D / 2 - 2.0]);
    B.anchor('wagon_bay', [0, 0, -D / 2 - 2.6]);
    B.anchor('ramp_top', [0, ry, rz0 + 0.6]);
    return B.finish({ footprint_m: [W + 0.4, D + 9], storeys: 1, type: 'ore_bin', region_style: 'hollerhorn', enterable: false });
  },
};

// ------------------------------------------------------------------ stamp mill

const stampMill: KitEntry<{ stamps: number; stampLift: number }> = {
  id: 'rural_stamp_mill',
  name: 'Stamp mill (stepped)',
  category: CAT,
  tags: ['mine', 'hollerhorn', 'mill', 'industrial', 'landmark', 'enterable'],
  variants: [{ id: 'ten', name: 'Ten stamps', options: { stamps: 10 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_stamp_mill', seed);
    const rng = B.rng;
    const wall = rng.pick([PAL.woodWeathered, PAL.tinRoof, PAL.woodGrey, PAL.paintBarn]);
    const roofC = rng.pick([PAL.tinRoof, PAL.rust, PAL.slate]);
    const W = 10;
    // three stepped sections climbing toward the back (+Z), as mills climb a hillside
    const tiers = [
      { z: -4.5, d: 5, base: 0, h: 5 },
      { z: 0.5, d: 5, base: 2.2, h: 6.5 },
      { z: 5.5, d: 5, base: 5, h: 6 },
    ];
    // stone retaining terraces under the upper tiers
    B.box([W + 0.4, 2.2, 10], [0, 1.1, 3], PAL.stoneGrey, 'floor');
    B.box([W + 0.4, 2.8, 5], [0, 2.2 + 1.4, 5.5], PAL.stoneGrey, 'floor');
    for (let i = 0; i < 12; i++) B.b.box([rng.range(0.4, 0.8), rng.range(0.2, 0.35), 0.02], [rng.range(-W / 2 + 0.5, W / 2 - 0.5), rng.range(0.3, 2.0), -2.01], shade(PAL.stoneGrey, rng.chance(0.5) ? -0.12 : 0.1));
    for (const [i, tier] of tiers.entries()) {
      B.b.push([0, tier.base, tier.z]);
      const openings =
        i === 0
          ? [
              { side: 'front' as const, at: -2.5, w: 2.4, h: 2.8, kind: 'door' as const },
              { side: 'front' as const, at: 2, w: 1.6, h: 1.0, sill: 2.4, kind: 'window' as const },
              { side: 'left' as const, at: 0, w: 1.2, h: 1.0, sill: 2.2, kind: 'window' as const },
            ]
          : [
              { side: 'front' as const, at: -2.5, w: 1.6, h: 1.0, sill: tier.h - 1.6, kind: 'window' as const },
              { side: 'front' as const, at: 2.5, w: 1.6, h: 1.0, sill: tier.h - 1.6, kind: 'window' as const },
              { side: 'left' as const, at: 0, w: 1.4, h: 1.0, sill: tier.h - 2.0, kind: 'window' as const },
            ];
      shell(B, { w: W, d: tier.d, h: tier.h, t: 0.15, color: wall, siding: wall === PAL.tinRoof ? 'plank' : 'board', frame: PAL.woodDark, openings, noCollide: true, skip: i === 0 ? [] : ['front'], glass: PAL.glassLit });
      shedRoof(B, { w: W, d: tier.d, yLow: tier.h, yHigh: tier.h + 1.0, color: roofC, over: 0.3, noCollide: true });
      shedInfill(B, W, tier.d, tier.h, tier.h + 1.0, 0.15, wall);
      B.b.pop();
      // front wall of upper tiers sits above the lower roof
      if (i > 0) {
        const prev = tiers[i - 1]!;
        const y0 = prev.base + prev.h + 1.0;
        const y1 = tier.base + tier.h;
        B.b.box([W, y1 - y0, 0.15], [0, (y0 + y1) / 2, tier.z - tier.d / 2 + 0.075], wall);
        for (const s of [-2.5, 2.5]) B.b.box([1.6, 1.0, 0.04], [s, y1 - 1.1, tier.z - tier.d / 2 - 0.01], PAL.glassLit);
      }
      B.col([0, tier.base + tier.h / 2, tier.z + tier.d / 2 - 0.075], [W, tier.h, 0.15], 'wall');
      for (const s of [-1, 1]) B.col([s * (W / 2 - 0.075), tier.base + tier.h / 2, tier.z], [0.15, tier.h, tier.d], 'wall');
      B.col([0, tier.base + tier.h + 0.5, tier.z], [W, 1.0, tier.d], 'roof');
    }
    // lower tier front wall colliders with the big door gap
    const t0 = tiers[0]!;
    const fz = t0.z - t0.d / 2 + 0.075;
    B.col([(-W / 2 + (-3.7)) / 2, t0.h / 2, fz], [-3.7 + W / 2, t0.h, 0.15], 'wall');
    B.col([(-1.3 + W / 2) / 2, t0.h / 2, fz], [W / 2 + 1.3, t0.h, 0.15], 'wall');
    B.col([-2.5, (2.8 + t0.h) / 2, fz], [2.4, t0.h - 2.8, 0.15], 'wall');
    door(B, { name: 'door', w: W, d: t0.d, t: 0.15, at: -2.5, y0: 0, dw: 2.4, dh: 2.8, color: shade(wall, -0.25), style: 'barn', open: 0 });
    // move the door into place: door() assumed a building centred at z=0
    B.m.parts.door!.position.z += t0.z;
    B.m.colliders[B.m.colliders.length - 1]!.center[2] += t0.z;
    // the stamp battery inside the lower tier: mortar box, frame, stamps (part), cam shaft
    const n = Math.max(5, Math.min(10, Math.round(options.stamps ?? 5)));
    const bx = 1.5;
    const bz = t0.z + 0.6;
    B.box([n * 0.32 + 0.6, 1.2, 1.2], [bx, 0.6, bz], PAL.ironDark, 'cover_high');
    for (const s of [-1, 1]) B.post(bx + s * (n * 0.16 + 0.35), bz, 0, 4.6, 0.3, PAL.woodDark, 'prop');
    B.b.box([n * 0.32 + 1.2, 0.3, 0.4], [bx, 4.5, bz], PAL.woodDark);
    B.b.prism(0.12, n * 0.32 + 1.0, 8, [bx, 3.6, bz - 0.3], PAL.steel, { rot: [0, 0, Math.PI / 2] });
    const stamps = new PartBuilder();
    for (let i = 0; i < n; i++) {
      const x = -((n - 1) * 0.32) / 2 + i * 0.32;
      stamps.box([0.09, 3.0, 0.09], [x, 1.5, 0], PAL.steel);
      stamps.box([0.2, 0.35, 0.2], [x, 0.17, 0], PAL.iron);
      stamps.box([0.18, 0.12, 0.25], [x, 2.6, 0], PAL.ironDark);
    }
    const sp = B.part('stamps', stamps, [bx, 1.2, bz], { kind: 'slide', axis: 'y', travel_m: 0.35 });
    sp.position.y = 1.2 + (options.stampLift ?? 0);
    // flywheel on the outside, belts, smokestack
    const fw = new PartBuilder();
    fw.prism(1.4, 0.2, 12, [0, 0, 0], PAL.ironDark, { rot: [0, 0, Math.PI / 2] });
    fw.prism(1.15, 0.22, 12, [0, 0, 0], shade(PAL.iron, 0.1), { rot: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 3; i++) {
      fw.push([0, 0, 0], [(i * Math.PI) / 3, 0, 0]);
      fw.box([0.1, 2.3, 0.14], [0.13, 0, 0], PAL.ironDark);
      fw.pop();
    }
    fw.prism(0.18, 0.3, 8, [0, 0, 0], PAL.rust, { rot: [0, 0, Math.PI / 2] });
    B.part('flywheel', fw, [W / 2 + 0.45, 2.2, t0.z + 1.0], { kind: 'spin', axis: 'x', rate_rad_s: 3 });
    B.b.box([0.5, 0.5, 0.5], [W / 2 + 0.3, 2.2, t0.z + 1.0], PAL.iron);
    B.b.box([0.4, 2.2, 0.4], [W / 2 + 0.3, 1.1, t0.z + 1.0], PAL.stoneDark);
    B.col([W / 2 + 0.35, 2.2, t0.z + 1.0], [0.4, 2.8, 2.8], 'prop');
    const stx = -W / 2 + 1.2;
    const stz = 5.5;
    B.b.prism(0.45, 9, 8, [stx, 11 + 4.5 - 3, stz], PAL.brickRed);
    B.b.prism(0.6, 0.4, 8, [stx, 11 + 9 - 3 - 0.2, stz], PAL.ironDark);
    B.anchor('smoke', [stx, 17.2, stz]);
    // tailings and ore cart out front
    const rr = rng.fork('tail');
    rock(B.b, rr, [3.4, 0.25, t0.z - t0.d / 2 - 2], [2.2, 0.5, 1.6], PAL.stoneLight, 3);
    oreCart(B, -2.5, t0.z - t0.d / 2 - 1.6, 0, true);
    B.anchor('door', [-2.5, 0, t0.z - t0.d / 2 - 0.9]);
    B.anchor('interior', [-2.5, 0, t0.z]);
    B.anchor('battery', [bx, 0, bz - 1.0]);
    return B.finish({ footprint_m: [W + 1.4, 15], storeys: 3, type: 'stamp_mill', region_style: 'hollerhorn', enterable: true, stamps: n, storey_height_m: 5, material: wall === PAL.tinRoof ? 'metal' : 'wood' });
  },
};

// ------------------------------------------------------------------ assay shack

const assayShack: KitEntry<{ doorOpen: number }> = {
  id: 'rural_assay_shack',
  name: 'Assay shack',
  category: CAT,
  tags: ['mine', 'hollerhorn', 'assay', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_assay_shack', seed);
    const rng = B.rng;
    const w = 4.6;
    const d = 4.0;
    const fy = 0.35;
    const wall = rng.pick([PAL.paintMustard, PAL.paintCream, PAL.woodWeathered, PAL.paintSage]);
    const info = buildHouse(B, {
      w,
      d,
      wallH: 2.7,
      fy,
      siding: 'clap',
      wall,
      trim: PAL.woodDark,
      frame: PAL.woodDark,
      roof: { kind: 'shed', rise: 0.6, color: PAL.tinRoof, flip: true },
      door: { at: -1.0, color: PAL.woodDark, style: 'panel' },
      windows: [win('front', 0.9, 0.8, 1.4, 1.2), win('left', 0, 1.0, 0.7, 0.7)],
      stoop: true,
      doorOpen: options.doorOpen,
    });
    // false-front style sign board on the roof edge
    const sy = info.wallTop + 0.6;
    B.b.box([w, 1.0, 0.1], [0, sy, -d / 2 - 0.05], wall);
    B.b.box([w - 0.4, 0.7, 0.04], [0, sy, -d / 2 - 0.11], PAL.paintCream);
    drawText(B.b, 'ASSAY OFFICE', { height: 0.28, center: [0, sy + 0.1, -d / 2 - 0.135], color: PAL.ink, maxWidth: w - 0.8 });
    drawText(B.b, 'HONEST-ISH', { height: 0.14, center: [0, sy - 0.2, -d / 2 - 0.135], color: PAL.signRed, maxWidth: w - 0.8 });
    // scales in the window, furnace inside, test bench
    B.b.box([0.6, 0.06, 0.25], [0.9, fy + 1.0, -d / 2 + 0.3], PAL.brass);
    B.b.box([0.04, 0.45, 0.04], [0.9, fy + 1.25, -d / 2 + 0.3], PAL.brass);
    B.b.box([0.5, 0.03, 0.03], [0.9, fy + 1.45, -d / 2 + 0.3], PAL.brass);
    B.box([0.9, 1.1, 0.8], [w / 2 - 0.7, fy + 0.55, d / 2 - 0.6], PAL.brickRed, 'prop');
    B.b.box([0.4, 0.3, 0.02], [w / 2 - 0.7, fy + 0.6, d / 2 - 1.01], PAL.lampGlow);
    stovePipe(B, w / 2 - 0.7, d / 2 - 0.6, fy + 1.1, info.roofTop + 0.6);
    table(B, -1.0, 0.6, fy, 1.6, 0.7, PAL.woodDark);
    crate(B, -w / 2 - 0.5, -d / 2 + 0.5, 0, 0.6);
    crate(B, -w / 2 - 0.45, -d / 2 + 0.5, 0.6, 0.5, PAL.woodWarm, 0.4);
    return B.finish({ footprint_m: [w + 1.2, d + 1.4], storeys: 1, type: 'assay_shack', region_style: 'hollerhorn', enterable: true });
  },
};

// ------------------------------------------------------------------ miners' barracks

const barracks: KitEntry<{ w: number; doorOpen: number }> = {
  id: 'rural_miners_barracks',
  name: "Miners' barracks",
  category: CAT,
  tags: ['mine', 'hollerhorn', 'barracks', 'two_storey', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_miners_barracks', seed);
    const rng = B.rng;
    const w = options.w ?? 12;
    const d = 6;
    const fy = 0.4;
    const sh = 2.8;
    const wall = rng.pick([PAL.woodWeathered, PAL.paintBarn, PAL.woodGrey, PAL.paintMustard]);
    const windows = [];
    for (const u of [-0.35, -0.12, 0.12, 0.35]) {
      if (Math.abs(u) > 0.2) windows.push(win('front', u * w, 0.9, 0.7, 0.9));
      windows.push(win('front', u * w, sh + 0.9, 0.7, 0.9));
      windows.push(win('back', u * w, 0.9, 0.7, 0.9));
    }
    windows.push(win('left', -1, sh + 0.9, 0.7, 0.9));
    const info = buildHouse(B, {
      w,
      d,
      wallH: sh * 2,
      fy,
      siding: 'board',
      wall,
      frame: PAL.woodDark,
      roof: { kind: 'gable', rise: 1.6, color: rng.pick([PAL.tinRoof, PAL.rust]), over: 0.35 },
      door: { at: 0, color: PAL.woodDark },
      windows: [...windows, { side: 'right', at: -d * 0.2, w: 0.9, h: 2.0, sill: sh, kind: 'door' }],
      stoop: true,
      doorOpen: options.doorOpen,
    });
    door(B, { name: 'door_upper', side: 'right', w, d, at: -d * 0.2, y0: fy + sh, dw: 0.9, dh: 2.0, color: PAL.woodDark, open: options.doorOpen ?? 0 });
    // exterior stair up the right side to a landing
    const lz = -d * 0.2;
    const ly = fy + sh;
    deck(B, w / 2 + 0.7, lz, 1.4, 1.6, ly, PAL.woodWeathered, 0.12, true);
    for (const sz of [-1, 1]) B.post(w / 2 + 1.3, lz + sz * 0.7, 0, ly + 1.0, 0.12, PAL.woodDark, 'prop');
    const nSt = Math.round(ly / 0.2);
    for (let i = 0; i < nSt; i++) {
      const y = ((i + 1) * ly) / nSt;
      const z = lz + 0.8 + (nSt - i) * 0.26;
      B.box([1.0, 0.08, 0.28], [w / 2 + 0.6, y - 0.04, z], PAL.woodWeathered, 'stairs');
    }
    beam(B.b, [w / 2 + 1.12, 0, lz + 0.8 + nSt * 0.26], [w / 2 + 1.12, ly, lz + 0.8], 0.08, PAL.woodDark, 0.25);
    beam(B.b, [w / 2 + 1.12, 1.0, lz + 0.8 + nSt * 0.26], [w / 2 + 1.12, ly + 1.0, lz + 0.8], 0.06, PAL.woodDark);
    // second floor
    B.box([w - 0.32, 0.14, d - 0.32], [0, fy + sh - 0.07, 0], PAL.woodWarm, 'floor');
    stovePipe(B, -w * 0.25, 0.8, info.wallTop + 0.2, info.roofTop + 0.6);
    stovePipe(B, w * 0.25, 0.8, info.wallTop + 0.2, info.roofTop + 0.6, 'chimney_smoke_2');
    for (let i = 0; i < 4; i++) {
      const x = -w / 2 + 1.5 + i * ((w - 3) / 3);
      for (const yy of [fy, fy + sh]) {
        B.b.box([0.9, 0.35, 1.9], [x, yy + 0.35, d / 2 - 1.15], PAL.woodDark);
        B.b.box([0.85, 0.1, 1.5], [x, yy + 0.55, d / 2 - 1.0], rng.pick([PAL.cloth, PAL.paintRed, PAL.canvas]));
      }
    }
    barrel(B, -w / 2 - 0.5, -d / 2 + 0.6);
    B.anchor('upstairs', [0, fy + sh, 0]);
    B.anchor('door_upper', [w / 2 + 0.7, ly, lz]);
    B.doorMeta('door_upper', 0.9, 'stairs');
    B.stairRun([w / 2 + 0.6, 0, lz + 0.8 + nSt * 0.26 + 0.4], [w / 2 + 0.6, ly, lz + 0.4]);
    return B.finish({ footprint_m: [w + 2.2, d + 1.4], storeys: 2, type: 'miners_barracks', region_style: 'hollerhorn', enterable: true, beds: 8, storey_height_m: sh });
  },
};

// ------------------------------------------------------------------ powder magazine

const magazine: KitEntry<{ doorOpen: number }> = {
  id: 'rural_powder_magazine',
  name: 'Powder magazine',
  category: CAT,
  tags: ['mine', 'hollerhorn', 'explosives', 'enterable'],
  variants: [{ id: 'open', name: 'Door open', options: { doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_powder_magazine', seed);
    const rng = B.rng;
    const w = 3.2;
    const d = 3.6;
    const t = 0.45;
    const stone = rng.pick([PAL.stoneLight, PAL.stoneGrey, PAL.brickBrown]);
    B.box([w, 0.1, d], [0, 0.05, 0], PAL.stoneDark, 'floor');
    shell(B, { w, d, h: 2.3, y0: 0.1, t, color: stone, siding: 'stone', openings: [{ side: 'front', at: 0, w: 0.9, h: 1.85, kind: 'door' }] });
    // low vault: a squat gable of stone slabs, then sand bags along the base
    gableRoof(B, { w, d, y: 2.4, rise: 0.9, color: shade(stone, -0.15), gableColor: stone, axis: 'z', over: 0.2, overEnd: 0.15, thick: 0.3 });
    door(B, { w, d, t, at: 0, y0: 0.1, dw: 0.9, dh: 1.85, color: PAL.iron, trim: PAL.ironDark, style: 'panel', open: options.doorOpen ?? 0 });
    for (const s of [-1, 1]) B.b.box([0.1, 0.1, 0.05], [s * 0.3, 1.3, -d / 2 - 0.06], PAL.ironDark);
    B.b.box([1.4, 0.45, 0.05], [0, 2.6, -d / 2 - 0.15], PAL.signRed);
    drawText(B.b, 'POWDER', { height: 0.22, center: [0, 2.6, -d / 2 - 0.18], color: PAL.paintCream, maxWidth: 1.2 });
    drawText(B.b, 'NO SMOKING. NO SINGING.', { height: 0.07, center: [0, 2.0, -d / 2 - 0.006 - 0.0], color: PAL.ink, maxWidth: 0.8, facing: 'front' });
    for (let i = 0; i < 6; i++) {
      const x = -w / 2 - 0.3 + (i % 3) * 0.02;
      B.b.box([0.5, 0.25, 0.8], [x, 0.125 + Math.floor(i / 3) * 0.25, -d / 2 + 0.6 + (i % 3) * 0.85], PAL.canvas);
    }
    B.col([-w / 2 - 0.3, 0.25, -d / 2 + 1.45], [0.5, 0.5, 2.5], 'cover_low');
    // kegs and crates inside
    for (let i = 0; i < 4; i++) B.b.prism(0.22, 0.5, 8, [-0.8 + (i % 2) * 0.5, 0.35 + Math.floor(i / 2) * 0.5, d / 2 - 0.8], PAL.woodWarm, { capColor: PAL.woodDark });
    crate(B, 0.8, d / 2 - 0.9, 0.1, 0.6, PAL.woodPale);
    B.b.box([0.4, 0.02, 0.3], [0.8, 0.71, d / 2 - 0.9 - 0.31], PAL.signRed);
    B.col([-0.55, 0.6, d / 2 - 0.8], [1.0, 1.0, 0.5], 'prop');
    B.b.box([0.08, 2.5, 0.08], [w / 2 + 0.6, 1.25, -d / 2 - 0.3], PAL.woodDark);
    B.b.box([0.5, 0.35, 0.02], [w / 2 + 0.6, 2.3, -d / 2 - 0.35], PAL.signRed);
    B.anchor('door', [0, 0, -d / 2 - 0.7]);
    B.anchor('interior', [0, 0.1, 0]);
    B.anchor('explosive', [0, 0.6, d / 2 - 0.8]);
    return B.finish({ footprint_m: [w + 1.2, d + 0.6], storeys: 1, type: 'powder_magazine', region_style: 'hollerhorn', enterable: true, material: stone === PAL.brickBrown ? 'brick' : 'stone', explosive: true });
  },
};

export const mineEntries: KitEntry<any>[] = [mineEntrance, headframe, oreBin, stampMill, assayShack, barracks, magazine];
