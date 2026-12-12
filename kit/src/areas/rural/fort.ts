import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { win } from './house';
import { Bld, sideQuad, barrel, beam, crate, deck, door, figure, gableRoof, ladder, shedRoof, shell, steps, stovePipe } from './lib';
import type { Opening } from './lib';

const CAT = 'building/rural/fort';

/** A run of palisade along X from x0 to x1 at z: a solid core plus pointed log tops and log lines. */
function palisade(B: Bld, x0: number, x1: number, z: number, h: number, color: number, alongZ = false, lw = 0.5): void {
  const L = x1 - x0;
  const n = Math.max(1, Math.round(L / lw));
  const step = L / n;
  const t = 0.42;
  const rng = B.rng.fork('pal' + x0 + z);
  const c = alongZ ? ([z, h / 2, (x0 + x1) / 2] as [number, number, number]) : ([(x0 + x1) / 2, h / 2, z] as [number, number, number]);
  const s = alongZ ? ([t, h, L] as [number, number, number]) : ([L, h, t] as [number, number, number]);
  B.box(s, c, shade(color, -0.12), 'wall', undefined, 'wood');
  for (let i = 0; i < n; i++) {
    const u = x0 + step * (i + 0.5);
    const tipH = 0.45 + rng.range(-0.08, 0.1);
    const lc = shade(color, rng.range(-0.08, 0.06));
    const p: [number, number, number] = alongZ ? [z, h + tipH / 2, u] : [u, h + tipH / 2, z];
    B.b.prism(step * 0.62, tipH, 4, p, lc, { radiusTop: 0, phase: Math.PI / 4 });
    // vertical log line on both faces
    for (const f of [z < 0 ? -1 : 1]) {
      const o = (t / 2 + 0.004) * f;
      const ua = u - step / 2 + 0.02;
      const ub = u + step / 2 - 0.02;
      if (alongZ) {
        const x = z + o;
        if (f > 0) B.b.quad([x, 0, ua], [x, 0, ub], [x, h, ub], [x, h, ua], lc);
        else B.b.quad([x, 0, ub], [x, 0, ua], [x, h, ua], [x, h, ub], lc);
      } else {
        const zz = z + o;
        if (f < 0) B.b.quad([ub, 0, zz], [ua, 0, zz], [ua, h, zz], [ub, h, zz], lc);
        else B.b.quad([ua, 0, zz], [ub, 0, zz], [ub, h, zz], [ua, h, zz], lc);
      }
    }
  }
}

// ------------------------------------------------------------------ stockade fort

const stockade: KitEntry<{ size: number; depth: number; gateOpen: number; towers: boolean }> = {
  id: 'rural_stockade_fort',
  name: 'Timber stockade fort (generator)',
  category: CAT,
  tags: ['fort', 'stockade', 'defensive', 'landmark', 'enterable', 'generator'],
  variants: [
    { id: 'open', name: 'Gates open', options: { gateOpen: 1 } },
    { id: 'big', name: 'Big', options: { size: 30, depth: 26 } },
  ],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_stockade_fort', seed);
    const rng = B.rng;
    const W = options.size ?? 22;
    const D = options.depth ?? options.size ?? 20;
    const h = 3.6;
    const logC = rng.pick([PAL.woodWarm, PAL.woodWeathered, PAL.woodHoney]);
    const gw = 3.6;
    const lw = Math.max(0.5, (2 * (W + D)) / 150);
    // walls: front has the gate, the rest are full runs (towers sit over the corners)
    palisade(B, -W / 2, -gw / 2 - 0.3, -D / 2, h, logC, false, lw);
    palisade(B, gw / 2 + 0.3, W / 2, -D / 2, h, logC, false, lw);
    palisade(B, -W / 2, W / 2, D / 2, h, logC, false, lw);
    palisade(B, -D / 2 + 0.25, D / 2 - 0.25, -W / 2, h, logC, true, lw);
    palisade(B, -D / 2 + 0.25, D / 2 - 0.25, W / 2, h, logC, true, lw);
    // gate posts, lintel and the two gate leaves (parts)
    for (const s of [-1, 1]) B.post(s * (gw / 2 + 0.15), -D / 2, 0, h + 1.2, 0.45, shade(logC, -0.2), 'wall');
    B.b.box([gw + 1.2, 0.4, 0.5], [0, h + 1.0, -D / 2], shade(logC, -0.25));
    B.b.box([3.0, 0.6, 0.06], [0, h + 0.4, -D / 2 - 0.27], PAL.paintCream);
    const fortName = rng.pick(['FORT REASONABLE', 'FORT ADEQUATE', 'FORT PROBABLY', 'FORT NOTHING']);
    drawText(B.b, fortName, { height: 0.26, center: [0, h + 0.4, -D / 2 - 0.305], color: PAL.paintNavy, maxWidth: 2.8 });
    const open = options.gateOpen ?? 0;
    for (const [name, side] of [
      ['gate_l', -1],
      ['gate_r', 1],
    ] as const) {
      const g = new PartBuilder();
      const lw = gw / 2;
      const dir = -side; // leaf extends toward the centre
      for (let i = 0; i < 4; i++) g.box([lw / 4 - 0.03, h, 0.22], [dir * (lw / 8 + (i * lw) / 4), h / 2, 0], shade(logC, i % 2 ? -0.05 : 0.03));
      for (const y of [0.7, h - 0.7]) g.box([lw, 0.22, 0.08], [(dir * lw) / 2, y, -0.15], shade(logC, -0.3));
      beam(g, [dir * 0.1, 0.8, -0.16], [dir * (lw - 0.1), h - 0.8, -0.16], 0.18, shade(logC, -0.3), 0.06);
      const gp = B.part(name, g, [side * (gw / 2), 0, -D / 2], { kind: 'hinge', axis: 'y', open_rad: side < 0 ? -1.7 : 1.7 });
      gp.rotation.y = (side < 0 ? -1.7 : 1.7) * open;
    }
    B.col([0, h / 2, -D / 2], [gw, h, 0.3], 'door', undefined, 'wood');
    // firing step (banquette) inside along all walls, with ladders
    const bh = 1.5;
    const bw = 1.1;
    for (const s of [-1, 1]) {
      B.box([W - 0.6, 0.15, bw], [0, bh, s * (D / 2 - 0.25 - bw / 2)], PAL.woodWeathered, 'floor');
      B.box([bw, 0.15, D - 0.6 - 2 * bw], [s * (W / 2 - 0.25 - bw / 2), bh, 0], PAL.woodWeathered, 'floor');
    }
    for (let x = -W / 2 + 2; x < W / 2 - 1; x += 3.5) {
      if (Math.abs(x) < gw / 2 + 0.5) continue;
      for (const s of [-1, 1]) B.b.box([0.16, bh, 0.16], [x, bh / 2, s * (D / 2 - 0.25 - bw + 0.1)], PAL.woodDark);
    }
    ladder(B, -W / 4, -D / 2 + 0.25 + bw + 0.25, 0, bh + 0.9, PAL.woodDark);
    ladder(B, W / 4, D / 2 - 0.25 - bw - 0.25, 0, bh + 0.9, PAL.woodDark);
    // corner towers: blockhouses on stilts above the corners
    if (options.towers !== false) {
      const tw = 3.4;
      const ty = h - 0.2;
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const cx = sx * (W / 2 - 0.6);
          const cz = sz * (D / 2 - 0.6);
          for (const px of [-1, 1]) for (const pz of [-1, 1]) B.post(cx + px * (tw / 2 - 0.15), cz + pz * (tw / 2 - 0.15), 0, ty, 0.24, shade(logC, -0.2), 'prop');
          B.box([tw, 0.2, tw], [cx, ty + 0.1, cz], PAL.woodWeathered, 'floor');
          B.b.push([cx, ty + 0.2, cz]);
          shell(B, { w: tw, d: tw, h: 1.3, t: 0.14, color: logC, siding: 'plank', noCollide: true });
          B.b.pop();
          for (const [ox, oz, sw, sd] of [
            [0, -tw / 2 + 0.07, tw, 0.14],
            [0, tw / 2 - 0.07, tw, 0.14],
            [-tw / 2 + 0.07, 0, 0.14, tw],
            [tw / 2 - 0.07, 0, 0.14, tw],
          ] as const)
            B.col([cx + ox, ty + 0.85, cz + oz], [sw, 1.3, sd], 'cover_high', undefined, 'wood');
          for (const px of [-1, 1]) for (const pz of [-1, 1]) B.b.box([0.14, 1.4, 0.14], [cx + px * (tw / 2 - 0.1), ty + 2.2, cz + pz * (tw / 2 - 0.1)], PAL.woodDark);
          B.b.prism(tw * 0.85, 1.3, 4, [cx, ty + 3.45, cz], rng.pick([PAL.shingle, PAL.woodDark]), { radiusTop: 0, phase: Math.PI / 4 });
          B.col([cx, ty + 3.2, cz], [tw, 0.8, tw], 'roof', undefined, 'wood');
          const k = (sx < 0 ? 0 : 1) + (sz < 0 ? 0 : 2) + 1;
          B.anchor(`tower_${k}`, [cx, ty + 0.2, cz]);
        }
      }
      ladder(B, -W / 2 + 0.6 + 1.9, -D / 2 + 0.6 + 1.0, bh, h + 0.8, PAL.woodDark, true);
    }
    // flagpole, a well, supply crates, a cannon-shaped log (budget cuts)
    B.b.prism(0.08, 10, 6, [W / 4, 5, D / 6], PAL.woodPale);
    B.b.box([1.4, 0.9, 0.03], [W / 4 + 0.72, 9.4, D / 6], PAL.paintRed);
    B.b.box([1.4, 0.3, 0.035], [W / 4 + 0.72, 9.4, D / 6], PAL.paintWhite);
    B.col([W / 4, 5, D / 6], [0.2, 10, 0.2], 'prop', undefined, 'wood');
    B.anchor('flag', [W / 4, 9.9, D / 6]);
    B.b.prism(0.7, 0.8, 8, [-W / 4, 0.4, D / 6], PAL.stoneGrey, { capColor: PAL.ink });
    B.col([-W / 4, 0.4, D / 6], [1.3, 0.8, 1.3], 'cover_low', undefined, 'stone');
    crate(B, W / 2 - 2.5, -D / 2 + 2.6, 0, 0.8);
    crate(B, W / 2 - 3.4, -D / 2 + 2.4, 0, 0.7, PAL.woodWarm, 0.3);
    barrel(B, W / 2 - 2.6, -D / 2 + 3.5);
    B.b.prism(0.25, 1.8, 7, [-W / 2 + 3, 0.55, -D / 2 + 3], PAL.ironDark, { rot: [Math.PI / 2 - 0.25, 0.3, 0], radiusTop: 0.18 });
    for (const s of [-1, 1]) B.b.prism(0.4, 0.1, 8, [-W / 2 + 3 + s * 0.3, 0.4, -D / 2 + 3.2], PAL.woodDark, { rot: [0, 0, Math.PI / 2] });
    B.col([-W / 2 + 3, 0.5, -D / 2 + 3], [0.9, 1.0, 1.8], 'cover_low', undefined, 'metal');
    B.anchor('door', [0, 0, -D / 2 - 1.2]);
    B.doorMeta('door', gw, 'outside');
    B.anchor('interior', [0, 0, 0]);
    B.anchor('parade_ground', [0, 0, -D / 6]);
    return B.finish({ footprint_m: [W + 1.2, D + 1.2], storeys: 1, storey_height_m: h, type: 'stockade_fort', region_style: 'territory', enterable: true, fort_name: fortName });
  },
};

// ------------------------------------------------------------------ watchtower (frontier blockhouse)

const watchtower: KitEntry<{ doorOpen: number }> = {
  id: 'rural_watchtower',
  name: 'Watchtower (overhanging blockhouse)',
  category: CAT,
  tags: ['fort', 'tower', 'blockhouse', 'defensive', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_watchtower', seed);
    const rng = B.rng;
    const w = 4.4;
    const logC = rng.pick([PAL.woodWarm, PAL.woodWeathered, PAL.woodHoney]);
    const sh = 2.8;
    B.box([w + 0.2, 0.3, w + 0.2], [0, 0.15, 0], PAL.stoneGrey, 'floor', undefined, 'stone');
    // ground storey with loopholes (tiny windows)
    const lo: Opening[] = [{ side: 'front', at: 0, w: 1.0, h: 2.0, kind: 'door' }];
    for (const s of ['left', 'right', 'back'] as const) lo.push({ side: s, at: 0, w: 0.2, h: 0.35, sill: 1.4, kind: 'window' });
    for (const x of [-1.4, 1.4]) lo.push({ side: 'front', at: x, w: 0.2, h: 0.35, sill: 1.4, kind: 'window' });
    shell(B, { w, d: w, h: sh, y0: 0.3, t: 0.3, color: logC, siding: 'logflat', glass: PAL.ink, frame: PAL.woodDark, openings: lo, logExt: 0.2 });
    door(B, { w, d: w, t: 0.3, at: 0, y0: 0.3, color: PAL.woodDark, style: 'barn', open: options.doorOpen ?? 0 });
    // the overhanging upper storey, rotated 45 degrees like a proper blockhouse would not be, so square but bigger
    const w2 = w + 1.4;
    const y2 = 0.3 + sh;
    B.box([w2, 0.25, w2], [0, y2 + 0.12, 0], PAL.woodDark, 'floor');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) beam(B.b, [sx * (w / 2 - 0.1), y2 - 0.9, sz * (w / 2 - 0.1)], [sx * (w2 / 2 - 0.2), y2, sz * (w2 / 2 - 0.2)], 0.14, PAL.woodDark);
    B.b.push([0, y2 + 0.25, 0]);
    shell(B, { w: w2, d: w2, h: 2.2, t: 0.25, color: shade(logC, 0.05), siding: 'logflat', noCollide: true, logExt: 0.2 });
    for (const sd of ['front', 'back', 'left', 'right'] as const) for (const a of [-1.6, 0, 1.6]) sideQuad(B.b, sd, w2, w2, a - 0.1, a + 0.1, 1.1, 1.5, 0.008, PAL.ink);
    gableRoof(B, { w: w2, d: w2, y: 2.2, rise: 1.8, color: rng.pick([PAL.shingle, PAL.woodDark, PAL.shingleRed]), gableColor: logC, over: 0.4, noCollide: true });
    B.b.pop();
    for (const [ox, oz, sw, sd] of [
      [0, -w2 / 2 + 0.125, w2, 0.25],
      [0, w2 / 2 - 0.125, w2, 0.25],
      [-w2 / 2 + 0.125, 0, 0.25, w2],
      [w2 / 2 - 0.125, 0, 0.25, w2],
    ] as const)
      B.col([ox, y2 + 1.35, oz], [sw, 2.2, sd], 'wall', undefined, 'wood');
    B.col([0, y2 + 2.45 + 0.6, 0], [w2, 1.2, w2], 'roof', undefined, 'wood');
    // murder holes are a bit much; a trapdoor ladder inside instead
    ladder(B, w / 2 - 0.7, w / 2 - 0.5, 0.3, y2 + 0.9, PAL.woodDark);
    // lantern on a bracket and a bell to warn the valley
    B.b.box([0.08, 0.08, 0.6], [w2 / 2 + 0.2, y2 + 1.8, -w2 / 2 + 0.4], PAL.iron);
    B.b.prism(0.18, 0.3, 6, [w2 / 2 + 0.2, y2 + 1.55, -w2 / 2 + 0.1], PAL.brass, { radiusTop: 0.1 });
    B.anchor('door', [0, 0, -w / 2 - 0.7]);
    B.anchor('interior', [0, 0.3, 0]);
    B.anchor('upstairs', [0, y2 + 0.25, 0]);
    return B.finish({ footprint_m: [w2 + 0.4, w2 + 0.4], storeys: 2, storey_height_m: sh, type: 'watchtower', region_style: 'territory', enterable: true });
  },
};

// ------------------------------------------------------------------ toll booth (gallows-free)

const tollBooth: KitEntry<{ barrierUp: number; doorOpen: number }> = {
  id: 'rural_toll_booth',
  name: 'Toll booth and barrier',
  category: CAT,
  tags: ['road', 'toll', 'comedy', 'enterable'],
  variants: [{ id: 'up', name: 'Barrier up', options: { barrierUp: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_toll_booth', seed);
    const rng = B.rng;
    const w = 2.2;
    const d = 2.0;
    const wall = rng.pick([PAL.paintWhite, PAL.paintMustard, PAL.paintCream, PAL.paintSage]);
    const trim = rng.pick([PAL.paintRed, PAL.paintNavy, PAL.paintGreen]);
    const bx = -3.6; // booth sits at the left side of the road, road runs along Z through x = 0
    B.box([w + 0.1, 0.2, d + 0.1], [bx, 0.1, 0], PAL.stoneGrey, 'floor', undefined, 'stone');
    B.b.push([bx, 0, 0]);
    shell(B, { w, d, h: 2.3, y0: 0.2, t: 0.1, color: wall, siding: 'clap', lineStep: 0.25, trim, frame: trim, openings: [{ side: 'back', at: 0, w: 0.8, h: 1.9, kind: 'door' }, win('right', 0, 0.9, 1.2, 1.0), win('front', 0, 0.9, 0.9, 0.9)], noCollide: true });
    gableRoof(B, { w, d, y: 2.5, rise: 0.9, color: trim, gableColor: wall, over: 0.35, overEnd: 0.3, noCollide: true });
    B.b.pop();
    // colliders (door on the back, the booth keeper's side)
    B.col([bx, 1.35, -d / 2 + 0.05], [w, 2.3, 0.1], 'wall', undefined, 'wood');
    B.col([bx - w / 2 + 0.05, 1.35, 0], [0.1, 2.3, d], 'wall', undefined, 'wood');
    B.col([bx + w / 2 - 0.05, 0.65, 0], [0.1, 0.9, d], 'wall', undefined, 'wood');
    B.col([bx + w / 2 - 0.05, 2.25, 0], [0.1, 0.5, d], 'wall', undefined, 'wood');
    B.col([bx + w / 2 - 0.05, 1.6, 0], [0.04, 1.0, 1.2], 'window', undefined, 'glass');
    for (const s of [-1, 1]) B.col([bx + s * (0.4 + (w / 2 - 0.4) / 2), 1.35, d / 2 - 0.05], [w / 2 - 0.4, 2.3, 0.1], 'wall', undefined, 'wood');
    B.col([bx, 3.0, 0], [w, 0.8, d], 'roof', undefined, 'wood');
    door(B, { side: 'back', w, d, t: 0.1, at: 0, y0: 0.2, dw: 0.8, dh: 1.9, color: trim, open: options.doorOpen ?? 0, noCollider: true });
    B.m.parts.door!.position.x += bx;
    B.col([bx, 1.15, d / 2 - 0.05], [0.8, 1.9, 0.1], 'door', undefined, 'wood');
    stovePipe(B, bx - 0.5, 0.3, 2.6, 3.8);
    // the barrier: a striped pole on a counterweighted post, pivots up about Z
    const px = bx + w / 2 + 0.6;
    B.post(px, 0, 0, 1.1, 0.25, PAL.woodDark, 'prop');
    const bar = new PartBuilder();
    const bl = 6.2;
    for (let i = 0; i < 8; i++) bar.box([bl / 8, 0.14, 0.14], [0.2 + (i + 0.5) * (bl / 8), 0, 0], i % 2 ? PAL.paintWhite : PAL.paintRed);
    bar.box([0.4, 0.3, 0.3], [-0.3, 0, 0], PAL.stoneGrey);
    const bp = B.part('barrier', bar, [px, 1.15, 0], { kind: 'hinge', axis: 'z', open_rad: 1.35 });
    bp.rotation.z = 1.35 * (options.barrierUp ?? 0);
    B.col([px + bl / 2 + 0.2, 1.15, 0], [bl, 0.2, 0.2], 'door', undefined, 'wood');
    B.post(px + bl + 0.4, 0, 0, 1.0, 0.15, PAL.woodDark, 'prop');
    B.b.box([0.25, 0.08, 0.25], [px + bl + 0.4, 1.04, 0], PAL.iron);
    // price board, facing travellers coming from -Z
    const sz = -3.2;
    for (const s of [-1, 1]) B.post(bx + 0.4 + s * 0.9, sz, 0, 2.6, 0.1, PAL.woodDark, 'prop');
    B.b.box([2.2, 1.5, 0.06], [bx + 0.4, 1.95, sz], PAL.paintCream);
    drawText(B.b, 'TOLL', { height: 0.3, center: [bx + 0.4, 2.45, sz - 0.035], color: PAL.signRed, maxWidth: 2.0 });
    drawText(B.b, 'HORSE 5C', { height: 0.13, center: [bx + 0.4, 2.1, sz - 0.035], color: PAL.ink, maxWidth: 2.0 });
    drawText(B.b, 'WAGON 10C', { height: 0.13, center: [bx + 0.4, 1.86, sz - 0.035], color: PAL.ink, maxWidth: 2.0 });
    drawText(B.b, 'GOAT 1C', { height: 0.13, center: [bx + 0.4, 1.62, sz - 0.035], color: PAL.ink, maxWidth: 2.0 });
    drawText(B.b, 'OPINIONS FREE', { height: 0.1, center: [bx + 0.4, 1.36, sz - 0.035], color: PAL.paintNavy, maxWidth: 2.0 });
    B.b.box([0.5, 0.35, 0.3], [bx + w / 2 + 0.2, 1.1, -0.4], PAL.ironDark);
    B.b.box([0.3, 0.06, 0.01], [bx + w / 2 + 0.2, 1.2, -0.555], PAL.brass);
    B.anchor('door', [bx, 0, d / 2 + 0.7]);
    B.anchor('interior', [bx, 0.2, 0]);
    B.anchor('toll_window', [bx + w / 2 + 0.6, 0, 0.0]);
    B.anchor('road', [0, 0, 0]);
    return B.finish({ footprint_m: [bx * -2 + 6, 7], storeys: 1, type: 'toll_booth', region_style: 'territory', enterable: true, door_dir: '-z', road_axis: 'z', gallows: 'none, thank you' });
  },
};

// ------------------------------------------------------------------ curiosity stand

const curiosity: KitEntry<{ exhibit: string }> = {
  id: 'rural_curiosity_stand',
  name: 'Roadside curiosity stand',
  category: CAT,
  tags: ['road', 'roadside', 'comedy', 'attraction', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_curiosity_stand', seed);
    const rng = B.rng;
    const w = 4.6;
    const d = 3.2;
    const fy = 0.3;
    const wall = rng.pick([PAL.paintPlum, PAL.paintTeal, PAL.paintRed, PAL.paintMustard]);
    const exhibit = options.exhibit ?? rng.pick(['THE PETRIFIED COWBOY', 'A VERY LARGE ROCK', 'GENUINE MYSTERY BOX']);
    deck(B, 0, 0, w, d, fy, PAL.woodWeathered, fy, false);
    shell(B, { w, d, h: 2.6, y0: fy, t: 0.1, color: wall, siding: 'board', skip: ['front'], frame: PAL.paintWhite, openings: [win('back', 1.4, 1.0, 0.6, 0.6)] });
    for (const s of [-1, 1]) B.post(s * (w / 2 - 0.08), -d / 2 + 0.08, fy, fy + 2.6, 0.14, PAL.paintWhite, 'prop');
    // striped awning
    const aw = new PartBuilder();
    for (let i = 0; i < 9; i++) aw.box([(w + 0.4) / 9, 0.05, 1.3], [-(w + 0.4) / 2 + ((i + 0.5) * (w + 0.4)) / 9, 0, -0.65], i % 2 ? PAL.paintWhite : PAL.paintRed);
    const ap = B.part('awning', aw, [0, fy + 2.6, -d / 2], { kind: 'hinge', axis: 'x', open_rad: -0.35 });
    ap.rotation.x = 0.3;
    shedRoof(B, { w, d, yLow: fy + 2.6, yHigh: fy + 3.1, color: PAL.tinRoof, over: 0.2, flip: true });
    for (const s of [-1, 1]) B.b.wedge([0.1, 0.5, d], [s * (w / 2 - 0.05), fy + 2.85, 0], wall);
    // the big hand-painted sign on top
    B.b.box([w + 0.6, 1.2, 0.08], [0, fy + 3.85, -d / 2 + 0.3], PAL.paintCream);
    B.b.box([w + 0.8, 1.35, 0.05], [0, fy + 3.85, -d / 2 + 0.35], wall);
    drawText(B.b, 'SEE IT!', { height: 0.42, center: [0, fy + 4.15, -d / 2 + 0.255], color: PAL.signRed, maxWidth: w });
    drawText(B.b, exhibit, { height: 0.2, center: [0, fy + 3.6, -d / 2 + 0.255], color: PAL.ink, maxWidth: w + 0.3 });
    // the exhibit on a plinth under a rope barrier
    B.box([1.4, 0.5, 1.0], [-0.6, fy + 0.25, 0.4], PAL.paintWhite, 'cover_low', undefined, 'wood');
    if (exhibit === 'THE PETRIFIED COWBOY') {
      figure(B.b, -0.6, 0.4, fy + 0.5, 0.2);
      B.b.box([0.6, 0.08, 0.6], [-0.6, fy + 2.4, 0.4], PAL.stoneGrey);
      B.b.box([0.36, 0.2, 0.36], [-0.6, fy + 2.5, 0.4], PAL.stoneGrey);
    } else if (exhibit === 'A VERY LARGE ROCK') {
      B.b.box([1.1, 1.2, 0.9], [-0.6, fy + 1.1, 0.4], PAL.stoneGrey, { rot: [0.1, 0.4, 0.05] });
    } else {
      B.b.box([0.8, 0.8, 0.8], [-0.6, fy + 0.9, 0.4], PAL.woodDark);
      B.b.box([0.3, 0.3, 0.02], [-0.6, fy + 0.9, -0.01], PAL.ink);
    }
    for (const x of [-1.5, 0.3]) B.b.box([0.06, 0.9, 0.06], [x, fy + 0.45, -0.3], PAL.brass);
    beam(B.b, [-1.5, fy + 0.85, -0.3], [0.3, fy + 0.85, -0.3], 0.04, PAL.velvet);
    // ticket counter and price
    B.box([1.2, 1.0, 0.5], [1.4, fy + 0.5, -d / 2 + 0.6], shade(wall, -0.2), 'cover_low', undefined, 'wood');
    B.b.box([0.7, 0.35, 0.03], [1.4, fy + 1.3, -d / 2 + 0.36], PAL.paintCream);
    drawText(B.b, '5 CENTS', { height: 0.12, center: [1.4, fy + 1.3, -d / 2 + 0.34], color: PAL.ink, maxWidth: 0.6 });
    // roadside arrow signs
    for (const [x, z, r] of [
      [-w / 2 - 2.5, -d / 2 - 2.0, 0.2],
      [w / 2 + 2.2, -d / 2 - 3.0, -0.3],
    ] as const) {
      B.post(x, z, 0, 1.6, 0.08, PAL.woodDark, 'prop');
      B.b.push([x, 1.45, z], [0, r, 0]);
      B.b.box([1.2, 0.3, 0.04], [0, 0, 0], PAL.paintMustard);
      B.b.wedge([0.3, 0.4, 0.3], [0.7, 0, 0], PAL.paintMustard, { rot: [Math.PI / 2, 0, Math.PI / 2] });
      drawText(B.b, 'THIS WAY', { height: 0.11, center: [0, 0, -0.025], color: PAL.ink, maxWidth: 1.0 });
      B.b.pop();
    }
    steps(B, 0, -d / 2 - 0.3, fy, w - 0.4, PAL.woodWeathered);
    B.anchor('door', [0, 0, -d / 2 - 0.8]);
    B.anchor('interior', [0.6, fy, 0.2]);
    B.anchor('exhibit', [-0.6, fy + 0.5, 0.4]);
    B.anchor('vendor', [1.4, fy, -d / 2 + 1.2]);
    return B.finish({ footprint_m: [w + 5, d + 3.5], storeys: 1, type: 'curiosity_stand', region_style: 'territory', enterable: true, exhibit, admission_cents: 5 });
  },
};

export const fortEntries: KitEntry<any>[] = [stockade, watchtower, tollBooth, curiosity];
