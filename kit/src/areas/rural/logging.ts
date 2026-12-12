import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { buildHouse, win } from './house';
import { Bld, barrel, beam, deck, gableRoof, shedRoof, steps, stovePipe, table, woodpile } from './lib';

const CAT = 'building/rural/logging';

/** A log lying along X (or rotated by yaw) centred at (x, y, z). Bark sides, pale cut ends. */
export function log(pb: PartBuilder, x: number, y: number, z: number, len: number, r: number, bark: number, yaw = 0): void {
  pb.push([x, y, z], [0, yaw, 0]);
  pb.prism(r, len, 7, [0, 0, 0], bark, { rot: [0, 0, Math.PI / 2], capColor: PAL.woodPale });
  pb.pop();
}

// ------------------------------------------------------------------ log pile

const logPile: KitEntry<{ rows: number; length: number; radius: number }> = {
  id: 'rural_log_pile',
  name: 'Log pile (generator)',
  category: CAT,
  tags: ['logging', 'whisperpines', 'cover', 'generator'],
  variants: [
    { id: 'big', name: 'Big', options: { rows: 5, length: 8, radius: 0.35 } },
    { id: 'small', name: 'Small', options: { rows: 2, length: 4 } },
  ],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_log_pile', seed);
    const rng = B.rng;
    const rows = Math.max(1, Math.min(6, Math.round(options.rows ?? 3)));
    const L = options.length ?? 6;
    const r = options.radius ?? 0.28;
    const bark = rng.pick([PAL.woodDark, PAL.leather, shade(PAL.woodDark, 0.1)]);
    const base = rows + 2;
    const dz = r * 2.02;
    for (let k = 0; k < rows; k++) {
      const n = base - k;
      const y = r + k * r * 1.75;
      for (let i = 0; i < n; i++) {
        const z = -((n - 1) * dz) / 2 + i * dz;
        log(B.b, rng.range(-0.25, 0.25), y, z, L + rng.range(-0.3, 0.3), r * rng.range(0.9, 1.05), shade(bark, rng.range(-0.1, 0.08)));
      }
      B.col([0, y, 0], [L, r * 1.75, n * dz], k === 0 ? 'cover_low' : 'cover_high', undefined, 'wood');
    }
    // stakes at the ends of the bottom row
    for (const s of [-1, 1]) {
      for (const ex of [-L / 3, L / 3]) B.b.box([0.1, r * 2 + 0.6, 0.1], [ex, r + 0.3, s * ((base * dz) / 2 + 0.06)], PAL.woodWeathered);
      for (const ex of [-L / 3, L / 3]) B.col([ex, r + 0.3, s * ((base * dz) / 2 + 0.06)], [0.12, r * 2 + 0.6, 0.12], 'prop', undefined, 'wood');
    }
    const top = r + (rows - 1) * r * 1.75 + r;
    B.anchor('top', [0, top, 0]);
    B.anchor('climb', [0, 0, -(base * dz) / 2 - 0.5]);
    return B.finish({ footprint_m: [L + 0.6, base * dz + 0.3], storeys: 1, type: 'log_pile', region_style: 'whisperpines', enterable: false, logs: (rows * (2 * base - rows + 1)) / 2 });
  },
};

// ------------------------------------------------------------------ flume

const flume: KitEntry<{ length: number; height: number; drop: number }> = {
  id: 'rural_log_flume',
  name: 'Log flume section (generator)',
  category: CAT,
  tags: ['logging', 'whisperpines', 'water', 'generator', 'modular'],
  variants: [
    { id: 'long', name: 'Long and high', options: { length: 16, height: 5 } },
    { id: 'low', name: 'Low, into the log pond', options: { length: 8, height: 1.2, drop: 1.0 } },
  ],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_log_flume', seed);
    const rng = B.rng;
    const L = options.length ?? 10;
    const H = options.height ?? 3;
    const drop = options.drop ?? 0.4;
    const timber = rng.pick([PAL.woodWeathered, PAL.woodHoney, PAL.woodGrey]);
    const yA = H + drop / 2; // at -Z end (upstream)
    const yB = H - drop / 2;
    const pitch = Math.atan2(yA - yB, L);
    const ym = H;
    // V trough: two planks leaning outward, water strip, rim boards
    B.b.push([0, ym, 0], [pitch, 0, 0]);
    for (const s of [-1, 1]) {
      B.b.box([0.08, 0.75, L], [s * 0.34, 0.3, 0], timber, { rot: [0, 0, s * 0.55] });
      B.b.box([0.12, 0.08, L], [s * 0.53, 0.62, 0], shade(timber, -0.2));
    }
    B.b.box([0.62, 0.04, L - 0.05], [0, 0.34, 0], shade(PAL.glass, -0.1));
    for (let z = -L / 2 + 0.6; z < L / 2; z += 2.4) {
      B.b.box([1.3, 0.08, 0.08], [0, 0.66, z], shade(timber, -0.25));
      for (const s of [-1, 1]) B.b.box([0.08, 0.7, 0.1], [s * 0.6, 0.32, z], shade(timber, -0.25), { rot: [0, 0, s * 0.55] });
    }
    // a log riding the water
    log(B.b, 0, 0.42, L * 0.15, 2.4, 0.18, PAL.woodDark, Math.PI / 2);
    B.b.pop();
    // trestle bents
    const nb = Math.max(2, Math.round(L / 3) + 1);
    for (let i = 0; i < nb; i++) {
      const z = -L / 2 + 0.4 + ((L - 0.8) * i) / (nb - 1);
      const y = ym - Math.tan(pitch) * z - 0.05;
      for (const s of [-1, 1]) {
        beam(B.b, [s * 0.9, 0, z], [s * 0.45, y, z], 0.16, timber);
        B.col([s * 0.8, 0.6, z], [0.25, 1.2, 0.25], 'prop', undefined, 'wood');
      }
      B.b.box([1.3, 0.16, 0.16], [0, y, z], shade(timber, -0.1));
      if (y > 1.8) {
        beam(B.b, [-0.85, 0.3, z - 0.1], [0.55, y - 0.3, z - 0.1], 0.08, shade(timber, -0.2));
        B.b.box([1.4, 0.1, 0.1], [0, y * 0.45, z], shade(timber, -0.1));
      }
    }
    // the trough itself (for stray bullets and brave players)
    B.col([0, H + 0.3, 0], [1.3, 0.7, L], 'cover_high', undefined, 'wood');
    B.anchor('in', [0, yA + 0.2, -L / 2]);
    B.anchor('out', [0, yB + 0.2, L / 2]);
    return B.finish({ footprint_m: [1.9, L], storeys: 1, type: 'log_flume', region_style: 'whisperpines', enterable: false, length_m: L, connects: 'in -> out, chain the next section at out' });
  },
};

// ------------------------------------------------------------------ sawmill

const sawmill: KitEntry<{ length: number; bladeAngle: number; carriage: number }> = {
  id: 'rural_sawmill',
  name: 'Sawmill (open-sided, big blade)',
  category: CAT,
  tags: ['logging', 'whisperpines', 'mill', 'industrial', 'landmark', 'enterable'],
  variants: [{ id: 'long', name: 'Long', options: { length: 22 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_sawmill', seed);
    const rng = B.rng;
    const W = 9;
    const D = options.length ?? 16;
    const fy = 1.2;
    const H = 3.4;
    const timber = rng.pick([PAL.woodWeathered, PAL.woodHoney, PAL.woodWarm]);
    const roofC = rng.pick([PAL.tinRoof, PAL.shingle, PAL.rust]);
    // raised mill floor on cribbing
    deck(B, 0, 0, W, D, fy, PAL.woodWarm, 0.2, false);
    B.b.box([W - 0.6, fy - 0.2, D - 0.6], [0, (fy - 0.2) / 2, 0], shade(timber, -0.45));
    // posts and plates; open sides
    const nb = Math.round(D / 3.2) + 1;
    for (let i = 0; i < nb; i++) {
      const z = -D / 2 + 0.15 + ((D - 0.3) * i) / (nb - 1);
      for (const s of [-1, 1]) B.post(s * (W / 2 - 0.15), z, fy, fy + H, 0.26, timber, 'prop');
      // knee braces
      for (const s of [-1, 1]) beam(B.b, [s * (W / 2 - 0.15), fy + H - 0.9, z], [s * (W / 2 - 1.0), fy + H - 0.05, z], 0.12, shade(timber, -0.15));
    }
    for (const s of [-1, 1]) B.b.box([0.3, 0.3, D], [s * (W / 2 - 0.15), fy + H + 0.1, 0], shade(timber, -0.15));
    gableRoof(B, { w: W, d: D, y: fy + H + 0.25, rise: 2.2, color: roofC, axis: 'z', over: 0.6, overEnd: 0.5, gableColor: timber });
    // log carriage track down the middle, a carriage (part), the head saw (part)
    const tx = -1.2;
    for (const s of [-0.5, 0.5]) B.b.box([0.08, 0.1, D - 1], [tx + s, fy + 0.05, 0], PAL.steel);
    const car = new PartBuilder();
    car.box([1.4, 0.3, 4.0], [0, 0.35, 0], PAL.woodDark);
    for (const z of [-1.5, 0, 1.5]) car.box([0.2, 0.5, 0.2], [0.6, 0.7, z], PAL.iron);
    car.prism(0.42, 5.0, 8, [-0.05, 0.95, 0], PAL.woodDark, { rot: [Math.PI / 2, 0, 0], capColor: PAL.woodPale });
    const cp = B.part('carriage', car, [tx, fy, 2], { kind: 'slide', axis: 'z', travel_m: -6 });
    cp.position.z = 2 - 6 * (options.carriage ?? 0);
    B.col([tx, fy + 0.7, 2], [1.4, 1.2, 4], 'cover_low', undefined, 'wood');
    const sx = tx + 0.85;
    const sz = -3;
    B.box([0.6, 1.0, 2.4], [sx + 0.35, fy + 0.5, sz], PAL.ironDark, 'cover_low');
    const blade = new PartBuilder();
    const R = 1.35;
    blade.prism(R, 0.03, 12, [0, 0, 0], PAL.nickel, { rot: [0, 0, Math.PI / 2], capColor: PAL.steel });
    for (let i = 0; i < 12; i++) {
      blade.push([0, 0, 0], [((i + 0.5) / 12) * Math.PI * 2, 0, 0]);
      blade.wedge([0.025, 0.14, 0.18], [0, R + 0.03, 0], PAL.steel);
      blade.pop();
    }
    blade.prism(0.16, 0.1, 8, [0, 0, 0], PAL.ironDark, { rot: [0, 0, Math.PI / 2] });
    const bp = B.part('saw_blade', blade, [sx, fy + 1.1, sz], { kind: 'spin', axis: 'x', rate_rad_s: 40 });
    bp.rotation.x = options.bladeAngle ?? 0;
    B.anchor('saw', [sx, fy + 1.1, sz]);
    // drive belt to the engine house and the engine house itself (lean-to on the right)
    beam(B.b, [sx + 0.4, fy + 1.1, sz], [W / 2 + 1.6, fy + 0.4, sz], 0.25, PAL.leatherDark, 0.04);
    const ex = W / 2 + 2.0;
    B.b.push([ex, 0, sz]);
    shedRoof(B, { w: 3.2, d: 4, yLow: 3.0, yHigh: 3.8, color: roofC, over: 0.3, noCollide: true, flip: false });
    B.b.pop();
    for (const [x, z] of [
      [ex - 1.5, sz - 1.9],
      [ex + 1.5, sz - 1.9],
      [ex - 1.5, sz + 1.9],
      [ex + 1.5, sz + 1.9],
    ] as const)
      B.post(x, z, 0, z < sz ? 3.0 : 3.8, 0.2, timber, 'prop');
    B.col([ex, 3.4, sz], [3.2, 0.8, 4], 'roof', undefined, roofC === PAL.tinRoof || roofC === PAL.rust ? 'metal' : 'wood');
    B.b.prism(0.7, 3.0, 10, [ex, 1.0, sz + 0.2], PAL.ironDark, { rot: [Math.PI / 2, 0, 0], capColor: PAL.iron });
    B.b.box([1.4, 0.5, 3.2], [ex, 0.25, sz + 0.2], PAL.brickRed);
    B.col([ex, 1.0, sz + 0.2], [1.5, 2.0, 3.2], 'cover_high', undefined, 'metal');
    B.b.prism(0.5, 0.8, 8, [ex, 0.9, sz - 1.4], PAL.rust, { rot: [0, 0, Math.PI / 2] });
    B.b.prism(0.3, 7.5, 8, [ex, 1.7 + 3.75, sz + 1.2], PAL.ironDark);
    B.b.prism(0.42, 0.3, 8, [ex, 9.3, sz + 1.2], PAL.ironDark, { radiusTop: 0.3 });
    B.anchor('smoke', [ex, 9.6, sz + 1.2]);
    // log deck / skidway up to the floor from the left, with waiting logs
    const lx = -W / 2 - 2.2;
    for (const z of [-2, 2, 6].map((v) => v - D * 0.1)) beam(B.b, [lx - 1.8, 0.1, z], [-W / 2 + 0.2, fy, z], 0.24, PAL.woodDark);
    for (let i = 0; i < 4; i++) log(B.b, lx - 1.2 + i * 0.8, 0.45 + i * 0.22, 2 - D * 0.1, 5.5, 0.32, PAL.woodDark, Math.PI / 2);
    B.col([lx - 0.1, 0.7, 2 - D * 0.1], [3.0, 1.4, 5.4], 'cover_high', undefined, 'wood');
    // lumber stacks and sawdust heap out the end
    const rz = D / 2 + 1.6;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 6; k++) B.b.box([2.2, 0.08, 4.0], [s * 2.0, 0.1 + k * 0.12, rz + 0.6], k % 2 ? PAL.woodPale : PAL.woodHoney);
      B.col([s * 2.0, 0.4, rz + 0.6], [2.2, 0.8, 4.0], 'cover_low', undefined, 'wood');
    }
    B.b.prism(1.8, 1.2, 8, [-W / 2 + 1.5, 0.6, -D / 2 - 2.2], PAL.woodPale, { radiusTop: 0.2 });
    // access stairs to the floor at the front
    steps(B, 2.5, -D / 2 - 0.28 * 6, fy, 1.4, PAL.woodWeathered);
    // sign
    B.b.box([4.4, 0.8, 0.08], [0, fy + H + 1.0, -D / 2 - 0.55], PAL.paintCream);
    drawText(B.b, 'SPLINTER MILL', { height: 0.38, center: [0, fy + H + 1.0, -D / 2 - 0.6], color: PAL.paintBarn, maxWidth: 4.0 });
    barrel(B, 3.5, -D / 2 + 1.0, fy);
    B.anchor('door', [2.5, 0, -D / 2 - 2.2]);
    B.doorMeta('door', 1.4, 'stairs');
    B.anchor('interior', [0, fy, 0]);
    return B.finish({ footprint_m: [W + 8, D + 6], storeys: 1, type: 'sawmill', region_style: 'whisperpines', enterable: true, open_sided: true, storey_height_m: H });
  },
};

// ------------------------------------------------------------------ cookhouse

const cookhouse: KitEntry<{ w: number; doorOpen: number }> = {
  id: 'rural_cookhouse',
  name: 'Logging camp cookhouse',
  category: CAT,
  tags: ['logging', 'whisperpines', 'camp', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_cookhouse', seed);
    const rng = B.rng;
    const w = options.w ?? 12;
    const d = 7;
    const fy = 0.4;
    const wall = rng.pick([PAL.woodHoney, PAL.woodWeathered, PAL.paintBarn]);
    const roof = rng.pick([PAL.shingle, PAL.tinRoof, PAL.woodDark]);
    const info = buildHouse(B, {
      w,
      d,
      wallH: 3.0,
      fy,
      siding: 'board',
      wall,
      frame: PAL.paintCream,
      roof: { kind: 'gable', rise: 1.9, color: roof, over: 0.45, courses: roof === PAL.shingle ? 3 : 0 },
      door: { at: -w * 0.15, color: PAL.woodDark },
      extraDoors: [{ name: 'door_kitchen', side: 'right', at: d * 0.2, color: PAL.woodDark }],
      windows: [win('front', -w * 0.38, 1.0, 1.0, 1.0), win('front', w * 0.1, 1.0, 1.0, 1.0), win('front', w * 0.33, 1.0, 1.0, 1.0), win('back', -w * 0.25, 1.0, 1.0, 1.0), win('back', w * 0.15, 1.0, 1.0, 1.0), win('left', 0, 1.0, 0.9, 0.9)],
      stoop: true,
      doorOpen: options.doorOpen,
    });
    // two big range pipes over the kitchen end
    stovePipe(B, w / 2 - 1.2, -0.8, info.wallTop, info.roofTop + 1.0);
    stovePipe(B, w / 2 - 1.2, 1.2, info.wallTop, info.roofTop + 0.8, 'chimney_smoke_2');
    B.box([1.8, 0.85, 0.9], [w / 2 - 1.2, fy + 0.45, 0.2], PAL.ironDark, 'cover_low');
    // long tables and benches (the main hall)
    for (const z of [-1.4, 1.2]) {
      table(B, -w * 0.12, z, fy, w * 0.5, 0.8, PAL.woodPale);
      for (const s of [-1, 1]) B.box([w * 0.5, 0.08, 0.3], [-w * 0.12, fy + 0.45, z + s * 0.6], PAL.woodWarm, 'prop');
      for (let i = 0; i < 4; i++) B.b.prism(0.08, 0.1, 6, [-w * 0.32 + i * w * 0.13, fy + 0.83, z], PAL.tin);
    }
    // sign, dinner gong, woodshed lean-to on the left
    B.b.box([3.4, 0.6, 0.06], [0, info.wallTop + 0.45, -d / 2 - 0.47], PAL.paintCream);
    drawText(B.b, 'COOKHOUSE', { height: 0.3, center: [0, info.wallTop + 0.45, -d / 2 - 0.505], color: PAL.ink, maxWidth: 3.1 });
    B.b.prism(0.3, 0.05, 10, [-w * 0.15 - 1.1, fy + 2.1, -d / 2 - 0.05], PAL.brass, { rot: [Math.PI / 2, 0, 0] });
    B.b.box([0.04, 0.5, 0.04], [-w * 0.15 - 0.8, fy + 1.9, -d / 2 - 0.06], PAL.iron, { rot: [0, 0, 0.3] });
    B.b.push([-w / 2 - 1.2, 0, 0], [0, -Math.PI / 2, 0]);
    shedRoof(B, { w: d - 1, d: 2.4, yLow: 2.4, yHigh: 3.2, color: roof, over: 0.2, noCollide: true });
    B.b.pop();
    B.col([-w / 2 - 1.2, 2.8, 0], [2.4, 0.8, d - 1], 'roof', undefined, roof === PAL.tinRoof ? 'metal' : 'wood');
    for (const z of [-(d - 1) / 2 + 0.1, (d - 1) / 2 - 0.1]) B.post(-w / 2 - 2.3, z, 0, 2.4, 0.14, PAL.woodDark, 'prop');
    woodpile(B, -w / 2 - 1.2, -1.0, 2.2, 1.4, Math.PI / 2);
    woodpile(B, -w / 2 - 1.2, 1.4, 2.2, 1.0, Math.PI / 2);
    barrel(B, w / 2 + 0.5, -d / 2 + 0.5);
    barrel(B, w / 2 + 0.5, -d / 2 + 1.2, 0, PAL.woodHoney);
    return B.finish({ footprint_m: [w + 3, d + 1.4], storeys: 1, type: 'cookhouse', region_style: 'whisperpines', enterable: true, seats: 24 });
  },
};

// ------------------------------------------------------------------ bunk shack on skids

const bunkShack: KitEntry<{ w: number; doorOpen: number }> = {
  id: 'rural_loggers_bunk_shack',
  name: "Loggers' bunk shack (on skids)",
  category: CAT,
  tags: ['logging', 'whisperpines', 'camp', 'bunk', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_loggers_bunk_shack', seed);
    const rng = B.rng;
    const w = options.w ?? 8;
    const d = 3.6;
    const fy = 0.6;
    const wall = rng.pick([PAL.paintBarn, PAL.woodWeathered, PAL.paintGreen, PAL.woodHoney]);
    // log skids, so the camp can be dragged to the next stand of timber
    for (const s of [-1, 1]) {
      log(B.b, 0, 0.25, s * (d / 2 - 0.4), w + 1.2, 0.25, PAL.woodDark);
      B.col([0, 0.25, s * (d / 2 - 0.4)], [w + 1.2, 0.5, 0.5], 'cover_low', undefined, 'wood');
      B.b.box([0.3, 0.3, 0.2], [-w / 2 - 0.5, 0.25, s * (d / 2 - 0.4)], PAL.iron);
    }
    for (let i = 0; i < 6; i++) B.b.box([0.08, 0.08, 0.15], [-w / 2 - 0.65 - i * 0.12, 0.2, 0], PAL.iron, { rot: [0, 0, i % 2 ? 0.5 : -0.5] });
    const info = buildHouse(B, {
      w,
      d,
      wallH: 2.3,
      fy,
      siding: 'board',
      wall,
      foundation: PAL.woodDark,
      frame: PAL.woodDark,
      roof: { kind: 'gable', rise: 0.8, color: rng.pick([PAL.tinRoof, PAL.canvas, PAL.woodDark]), over: 0.3, overEnd: 0.4 },
      door: { at: 0, dw: 0.9, dh: 1.9, color: PAL.woodDark, side: 'front' },
      windows: [win('front', -w * 0.3, 0.9, 0.6, 0.6), win('front', w * 0.3, 0.9, 0.6, 0.6), win('back', -w * 0.25, 0.9, 0.6, 0.6), win('back', w * 0.25, 0.9, 0.6, 0.6)],
      stoop: true,
      doorOpen: options.doorOpen,
    });
    stovePipe(B, -0.8, 0.4, info.wallTop, info.roofTop + 0.7);
    for (let i = 0; i < 3; i++) {
      for (const s of [-1, 1]) {
        const x = s * (w / 2 - 1.2 - i * 0.0);
        if (i > 0) continue;
        for (const yy of [0.35, 1.35]) {
          B.b.box([1.9, 0.12, 0.85], [x, fy + yy, d / 2 - 0.6], PAL.woodDark);
          B.b.box([1.8, 0.1, 0.8], [x, fy + yy + 0.1, d / 2 - 0.6], rng.pick([PAL.paintRed, PAL.cloth]));
        }
        B.col([x, fy + 0.9, d / 2 - 0.6], [1.9, 1.7, 0.85], 'prop', undefined, 'wood');
      }
    }
    // laundry line, axes on the wall
    B.post(w / 2 + 0.6, -d / 2 - 0.2, 0, 2.2, 0.08, PAL.woodPale, 'prop');
    beam(B.b, [w / 2 + 0.6, 2.1, -d / 2 - 0.2], [w / 2 - 0.1, fy + 2.1, -d / 2 - 0.05], 0.02, PAL.rope);
    B.b.box([0.3, 0.45, 0.02], [w / 2 + 0.35, 1.75, -d / 2 - 0.15], PAL.paintRed, { rot: [0, 0.2, 0] });
    B.b.box([0.25, 0.5, 0.02], [w / 2 + 0.05, 1.8, -d / 2 - 0.1], PAL.cloth, { rot: [0, 0.2, 0] });
    for (const x of [-w * 0.15, -w * 0.15 + 0.3]) {
      B.b.box([0.04, 0.8, 0.04], [x, fy + 1.4, -d / 2 - 0.03], PAL.woodHoney, { rot: [0, 0, 0.2] });
      B.b.box([0.2, 0.1, 0.03], [x - 0.08, fy + 1.78, -d / 2 - 0.04], PAL.steel);
    }
    return B.finish({ footprint_m: [w + 1.4, d + 1.2], storeys: 1, type: 'loggers_bunk_shack', region_style: 'whisperpines', enterable: true, beds: 4, towable: true });
  },
};

export const loggingEntries: KitEntry<any>[] = [sawmill, flume, cookhouse, bunkShack, logPile];
