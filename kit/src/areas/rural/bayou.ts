import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { buildHouse, win } from './house';
import { Bld, barrel, beam, crate, deck, door, gableRoof, shedRoof, shell, stilts, steps, stovePipe, table } from './lib';

const CAT = 'building/rural/bayou';
const BAYOU_PAINT = [PAL.paintTeal, PAL.paintBlue, PAL.paintSage, PAL.woodWeathered, PAL.woodGrey, PAL.paintPink] as const;

/** A flat-bottomed rowboat / pirogue, bow toward -Z. */
export function boat(pb: PartBuilder, x: number, y: number, z: number, len = 3.6, yaw = 0, color: number = PAL.paintTeal): void {
  pb.push([x, y, z], [0, yaw, 0]);
  pb.box([1.0, 0.35, len - 0.8], [0, 0.2, 0.2], color);
  pb.wedge([1.0, 0.35, 0.8], [0, 0.2, -len / 2 + 0.6], color, { rot: [0, Math.PI, 0] });
  pb.box([0.84, 0.05, len - 1.0], [0, 0.34, 0.2], PAL.woodWarm);
  for (const z of [-0.2, 0.8]) pb.box([0.9, 0.05, 0.25], [0, 0.4, z], PAL.woodHoney);
  pb.box([0.05, 0.05, 2.0], [0.3, 0.45, 0.3], PAL.woodPale, { rot: [0, 0.1, 0] });
  pb.pop();
}

/** Crab / crawfish trap: a little wire box. */
function trap(pb: PartBuilder, x: number, y: number, z: number, yaw = 0): void {
  pb.push([x, y, z], [0, yaw, 0]);
  pb.box([0.6, 0.35, 0.45], [0, 0.175, 0], PAL.tin);
  pb.box([0.62, 0.04, 0.47], [0, 0.18, 0], PAL.iron);
  pb.box([0.2, 0.2, 0.02], [0, 0.18, -0.235], PAL.ink);
  pb.pop();
}

/** Water patch (the gallery has no water, so the bayou models carry a slab of murky water). */
function water(B: Bld, cx: number, cz: number, w: number, d: number): void {
  B.b.box([w, 0.02, d], [cx, 0.01, cz], shade(PAL.paintTeal, -0.35));
}

// ------------------------------------------------------------------ stilt shack

const stiltShack: KitEntry<{ w: number; d: number; stiltH: number; doorOpen: number }> = {
  id: 'rural_stilt_shack',
  name: 'Bayou stilt shack',
  category: CAT,
  tags: ['bayou', 'mudcat_bayou', 'stilts', 'enterable'],
  variants: [{ id: 'high', name: 'High water stilts', options: { stiltH: 2.8 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_stilt_shack', seed);
    const rng = B.rng;
    const w = options.w ?? 5.6;
    const d = options.d ?? 4.6;
    const fy = options.stiltH ?? 1.9;
    const wall = rng.pick(BAYOU_PAINT);
    const roof = rng.pick([PAL.rust, PAL.tinRoof, PAL.shingle]);
    stilts(B, w, d, fy - 0.2, PAL.woodGrey, { step: 2.0, brace: true, skew: 0.04 });
    const info = buildHouse(B, {
      w,
      d,
      wallH: 2.5,
      fy,
      raised: true,
      siding: 'plank',
      wall,
      frame: PAL.paintWhite,
      shutter: PAL.woodGrey,
      roof: { kind: 'gable', rise: 1.5, color: roof, over: 0.5, overEnd: 0.4 },
      door: { at: 0.4, color: shade(wall, -0.3) },
      windows: [win('front', -w * 0.28, 0.9, 0.8, 0.9, true), win('left', 0, 0.9, 0.8, 0.9, true), win('back', 0, 0.9, 0.8, 0.9)],
      porch: { depth: 2.2, rail: true, deck: PAL.woodGrey, post: PAL.woodGrey },
      doorOpen: options.doorOpen,
    });
    stovePipe(B, w * 0.3, d * 0.15, info.wallTop, info.roofTop + 0.5);
    // porch life: rocking chair, washtub, fish hanging, gator skull
    B.b.box([0.5, 0.06, 0.5], [w * 0.3, fy + 0.45, -d / 2 - 0.9], PAL.woodHoney);
    B.b.box([0.5, 0.6, 0.06], [w * 0.3, fy + 0.75, -d / 2 - 0.68], PAL.woodHoney);
    B.b.box([0.06, 0.06, 0.7], [w * 0.3 - 0.22, fy + 0.03, -d / 2 - 0.85], PAL.woodDark);
    B.b.box([0.06, 0.06, 0.7], [w * 0.3 + 0.22, fy + 0.03, -d / 2 - 0.85], PAL.woodDark);
    B.b.prism(0.35, 0.3, 8, [-w * 0.3, fy + 0.15, -d / 2 - 0.8], PAL.tin, { radiusTop: 0.4, capColor: shade(PAL.tin, -0.2) });
    B.b.box([1.4, 0.04, 0.04], [-w * 0.3, fy + 2.0, -d / 2 - 1.9], PAL.rope);
    for (let i = 0; i < 3; i++) B.b.box([0.08, 0.32, 0.14], [-w * 0.3 - 0.4 + i * 0.4, fy + 1.75, -d / 2 - 1.9], PAL.steel);
    B.b.box([0.5, 0.14, 0.25], [0.4, fy + 2.45, -d / 2 - 0.05], PAL.chalk);
    B.b.box([0.3, 0.06, 0.1], [0.4, fy + 2.36, -d / 2 - 0.12], PAL.chalk);
    // little dock and pirogue below
    water(B, 0, d / 2 + 2.5, w + 4, 5);
    deck(B, w / 2 - 0.8, d / 2 + 1.6, 1.4, 3.2, 0.5, PAL.woodGrey, 0.1, false);
    for (const z of [d / 2 + 0.2, d / 2 + 3.0]) B.post(w / 2 - 0.8 + 0.6, z, 0, 0.7, 0.14, PAL.woodGrey, 'prop');
    boat(B.b, w / 2 - 2.2, 0.0, d / 2 + 2.4, 3.6, 0.1, rng.pick([PAL.paintTeal, PAL.woodWarm, PAL.paintRed]));
    B.col([w / 2 - 2.2, 0.25, d / 2 + 2.4], [1.1, 0.5, 3.6], 'cover_low', undefined, 'wood');
    trap(B.b, w / 2 - 0.6, 0.5, d / 2 + 2.6);
    bedRoll(B, -w / 2 + 0.9, d / 2 - 1.2, fy);
    table(B, w * 0.15, 0.2, fy, 1.0, 0.7);
    return B.finish({ footprint_m: [w + 1, d + 7.6], storeys: 1, type: 'stilt_shack', region_style: 'mudcat_bayou', enterable: true, floor_height_m: fy, storey_height_m: 2.5 });
  },
};

function bedRoll(B: Bld, x: number, z: number, y: number): void {
  B.b.box([0.9, 0.3, 1.9], [x, y + 0.25, z], PAL.woodDark);
  B.b.box([0.86, 0.12, 1.5], [x, y + 0.45, z + 0.15], PAL.paintRed);
  B.col([x, y + 0.25, z], [0.9, 0.5, 1.9], 'prop', undefined, 'wood');
}

// ------------------------------------------------------------------ fishing shack on a pier

const fishingShack: KitEntry<{ pier: number; doorOpen: number }> = {
  id: 'rural_fishing_shack',
  name: 'Fishing shack on a pier',
  category: CAT,
  tags: ['bayou', 'mudcat_bayou', 'fishing', 'pier', 'enterable'],
  variants: [{ id: 'long', name: 'Long pier', options: { pier: 14 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_fishing_shack', seed);
    const rng = B.rng;
    const P = options.pier ?? 8;
    const fy = 1.3;
    const w = 4;
    const d = 3.6;
    const wall = rng.pick(BAYOU_PAINT);
    // the shack sits at the far (+Z) end; the pier runs back toward -Z (shore)
    const sz = P / 2;
    water(B, 0, sz - 1, w + 8, P + 6);
    // pier
    const pz0 = -P / 2 - 1;
    deck(B, 0, (pz0 + sz - d / 2) / 2, 1.6, sz - d / 2 - pz0, fy, PAL.woodGrey, 0.12, false);
    for (let z = pz0 + 0.3; z < sz - d / 2; z += 2.2) for (const s of [-1, 1]) B.post(s * 0.7, z, 0, fy + (s > 0 ? 0.9 : -0.1), 0.16, PAL.woodGrey, 'prop');
    beam(B.b, [0.7, fy + 0.85, pz0 + 0.3], [0.7, fy + 0.85, sz - d / 2], 0.04, PAL.rope);
    steps(B, 0, pz0 - 0.28 * 6, fy, 1.4, PAL.woodGrey);
    // shack platform with a deck all round
    deck(B, 0, sz, w + 2, d + 2, fy, PAL.woodWeathered, 0.14, true);
    for (const sx of [-1, 1]) for (const sz2 of [-1, 1]) B.post(sx * (w / 2 + 0.85), sz + sz2 * (d / 2 + 0.85), 0, fy - 0.14, 0.2, PAL.woodGrey, 'prop');
    B.b.push([0, 0, sz]);
    shell(B, { w, d, h: 2.3, y0: fy, t: 0.1, color: wall, siding: 'plank', frame: PAL.paintWhite, openings: [{ side: 'front', at: -0.8, w: 0.9, h: 1.9, kind: 'door' }, win('front', 0.8, 0.9, 0.8, 0.7), win('right', 0, 0.9, 0.7, 0.7)], noCollide: true });
    shedRoof(B, { w, d, yLow: fy + 2.3, yHigh: fy + 2.8, color: rng.pick([PAL.rust, PAL.tinRoof]), over: 0.5, noCollide: true, flip: true });
    B.b.pop();
    for (const sx of [-1, 1]) B.b.wedge([0.1, 0.5, d], [sx * (w / 2 - 0.05), fy + 2.55, sz], wall);
    B.box([w, 0.5, 0.1], [0, fy + 2.55, sz - d / 2 + 0.05], wall);
    // colliders for the shell (offset to sz)
    B.col([(-w / 2 + (-0.8 - 0.45)) / 2, fy + 1.15, sz - d / 2 + 0.05], [-0.8 - 0.45 + w / 2, 2.3, 0.1], 'wall', undefined, 'wood');
    B.col([(-0.35 + w / 2) / 2, fy + 1.15, sz - d / 2 + 0.05], [w / 2 + 0.35, 2.3, 0.1], 'wall', undefined, 'wood');
    B.col([0, fy + 1.15, sz + d / 2 - 0.05], [w, 2.3, 0.1], 'wall', undefined, 'wood');
    for (const s of [-1, 1]) B.col([s * (w / 2 - 0.05), fy + 1.15, sz], [0.1, 2.3, d], 'wall', undefined, 'wood');
    B.col([0, fy + 2.6, sz], [w, 0.5, d], 'roof', undefined, 'metal');
    door(B, { w, d, t: 0.1, at: -0.8, y0: fy, dw: 0.9, dh: 1.9, color: shade(wall, -0.3), open: options.doorOpen ?? 0, noCollider: true });
    B.m.parts.door!.position.z += sz;
    B.col([-0.8, fy + 0.95, sz - d / 2 + 0.05], [0.9, 1.9, 0.1], 'door', undefined, 'wood');
    // nets on poles, traps, a cleaning table, rowboat
    const nx = w / 2 + 0.7;
    for (const z of [sz - 1.2, sz + 1.2]) B.post(nx, z, fy, fy + 2.0, 0.08, PAL.woodPale, 'prop');
    B.b.box([0.03, 1.4, 2.3], [nx + 0.03, fy + 1.25, sz], shade(PAL.rope, -0.1));
    for (let k = 0; k < 4; k++) B.b.box([0.035, 0.03, 2.3], [nx + 0.05, fy + 0.65 + k * 0.4, sz], PAL.cloth);
    for (let k = 0; k < 5; k++) B.b.box([0.035, 1.4, 0.03], [nx + 0.05, fy + 1.25, sz - 1.0 + k * 0.5], PAL.cloth);
    for (let i = 0; i < 3; i++) trap(B.b, -w / 2 - 0.5, fy + i * 0.36, sz + 1.0 - (i % 2) * 0.1, i * 0.2);
    B.col([-w / 2 - 0.5, fy + 0.55, sz + 1.0], [0.6, 1.1, 0.5], 'cover_low', undefined, 'metal');
    B.box([1.2, 0.08, 0.6], [-w / 2 - 0.5, fy + 0.9, sz - 1.0], PAL.woodWarm, 'prop');
    B.b.box([0.1, 0.06, 0.3], [-w / 2 - 0.4, fy + 0.97, sz - 1.0], PAL.steel);
    barrel(B, w / 2 + 0.5, sz + d / 2 + 0.4, fy, PAL.woodWarm);
    boat(B.b, -w / 2 - 2.2, 0, sz + 0.5, 3.6, 0.15, rng.pick([PAL.paintRed, PAL.paintTeal, PAL.woodWarm]));
    beam(B.b, [-w / 2 - 1.9, 0.4, sz - 1.2], [-w / 2 - 1.0, fy, sz - 1.4], 0.03, PAL.rope);
    B.col([-w / 2 - 2.2, 0.25, sz + 0.5], [1.1, 0.5, 3.6], 'cover_low', undefined, 'wood');
    B.b.box([0.08, 0.08, 1.6], [w / 2 + 0.9, fy + 0.6, sz + d / 2 + 0.6], PAL.woodHoney, { rot: [0.5, 0.3, 0] });
    B.anchor('door', [-0.8, fy, sz - d / 2 - 0.6]);
    B.anchor('interior', [0, fy, sz]);
    B.anchor('fishing_spot', [w / 2 + 0.9, fy, sz + d / 2 + 0.8]);
    B.anchor('boat', [-w / 2 - 2.2, 0, sz + 0.5]);
    return B.finish({ footprint_m: [w + 6, P + d + 4], storeys: 1, type: 'fishing_shack', region_style: 'mudcat_bayou', enterable: true, floor_height_m: fy, storey_height_m: 2.3 });
  },
};

// ------------------------------------------------------------------ boathouse

const boathouse: KitEntry<{ doorOpen: number; bayDoor: number }> = {
  id: 'rural_boathouse',
  name: 'Boathouse',
  category: CAT,
  tags: ['bayou', 'mudcat_bayou', 'boat', 'enterable'],
  variants: [{ id: 'open', name: 'Bay door up', options: { bayDoor: 1, doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_boathouse', seed);
    const rng = B.rng;
    const W = 7;
    const D = 9;
    const fy = 0.9;
    const H = 3.4;
    const wall = rng.pick(BAYOU_PAINT);
    const roof = rng.pick([PAL.rust, PAL.tinRoof, PAL.shingleRed]);
    water(B, 0, 2, W + 4, D + 8);
    // catwalks either side of the slip, on pilings
    const cw = 1.4;
    for (const s of [-1, 1]) {
      deck(B, s * (W / 2 - cw / 2), 0, cw, D, fy, PAL.woodGrey, 0.14, false);
      for (let z = -D / 2 + 0.3; z < D / 2; z += 2.1) B.post(s * (W / 2 - 0.15), z, 0, fy - 0.14, 0.2, PAL.woodGrey, 'prop');
      for (let z = -D / 2 + 0.3; z < D / 2; z += 2.1) B.post(s * (W / 2 - cw + 0.15), z, 0, fy - 0.14, 0.2, PAL.woodGrey, 'prop');
    }
    // walls on the catwalk level: sides, front with the person door, back with the water bay
    B.b.push([0, fy, 0]);
    shell(B, {
      w: W,
      d: D,
      h: H,
      t: 0.12,
      color: wall,
      siding: 'board',
      frame: PAL.paintWhite,
      openings: [
        { side: 'front', at: -W / 2 + cw / 2, w: 0.9, h: 2.0, kind: 'door' },
        { side: 'front', at: W / 2 - cw / 2, w: 0.8, h: 0.8, sill: 1.0, kind: 'window' },
        { side: 'back', at: 0, w: W - 2 * cw, h: 2.6, kind: 'gap' },
        win('left', -1.5, 1.0, 0.9, 0.8),
        win('left', 1.5, 1.0, 0.9, 0.8),
        win('right', 0, 1.0, 0.9, 0.8),
      ],
      noCollide: true,
    });
    gableRoof(B, { w: W, d: D, y: H, rise: 2.4, color: roof, gableColor: wall, axis: 'z', over: 0.4, overEnd: 0.5, noCollide: true });
    B.b.pop();
    // colliders for walls (with the person door gap on the front-left, the water bay at the back)
    const yc = fy + H / 2;
    const dl = -W / 2 + cw / 2;
    B.col([(-W / 2 + dl - 0.45) / 2, yc, -D / 2 + 0.06], [dl - 0.45 + W / 2, H, 0.12], 'wall', undefined, 'wood');
    B.col([(dl + 0.45 + W / 2) / 2, yc, -D / 2 + 0.06], [W / 2 - dl - 0.45, H, 0.12], 'wall', undefined, 'wood');
    for (const s of [-1, 1]) B.col([s * (W / 2 - 0.06), yc, 0], [0.12, H, D - 0.24], 'wall', undefined, 'wood');
    for (const s of [-1, 1]) B.col([s * (W / 2 - cw / 2), yc, D / 2 - 0.06], [cw, H, 0.12], 'wall', undefined, 'wood');
    B.col([0, fy + 2.6 + (H - 2.6) / 2, D / 2 - 0.06], [W - 2 * cw, H - 2.6, 0.12], 'wall', undefined, 'wood');
    B.col([0, fy + H + 0.8, 0], [W, 1.6, D], 'roof', undefined, matOfRoof(roof));
    door(B, { w: W, d: D, t: 0.12, at: dl, y0: fy, dw: 0.9, dh: 2.0, color: shade(wall, -0.3), open: options.doorOpen ?? 0 });
    steps(B, dl, -D / 2 - 0.28 * 5, fy, 1.1, PAL.woodGrey);
    // the bay door over the water: hinged along its top edge, swings up and out
    const bw = W - 2 * cw;
    const bay = new PartBuilder();
    bay.box([bw, 2.6, 0.08], [0, -1.3, 0], shade(wall, -0.15));
    for (const y of [-0.4, -1.3, -2.2]) bay.box([bw, 0.12, 0.05], [0, y, 0.06], PAL.paintWhite);
    const bp = B.part('bay_door', bay, [0, fy + 2.6, D / 2 + 0.05], { kind: 'hinge', axis: 'x', open_rad: -1.5 });
    bp.rotation.x = -1.5 * (options.bayDoor ?? 0);
    B.col([0, fy + 1.3, D / 2 + 0.05], [bw, 2.6, 0.1], 'door', undefined, 'wood');
    // the boat inside, oars, life ring, a lantern
    boat(B.b, 0, 0, 0.5, 4.2, Math.PI, rng.pick([PAL.paintRed, PAL.paintWhite, PAL.paintNavy]));
    B.col([0, 0.25, 0.5], [1.1, 0.5, 4.2], 'cover_low', undefined, 'wood');
    B.b.prism(0.3, 0.1, 8, [W / 2 + 0.08, fy + 1.6, -1.0], PAL.paintWhite, { rot: [0, 0, Math.PI / 2] });
    B.b.prism(0.18, 0.12, 8, [W / 2 + 0.09, fy + 1.6, -1.0], shade(wall, -0.3), { rot: [0, 0, Math.PI / 2] });
    for (const s of [-0.2, 0.2]) B.b.box([0.06, 0.06, 2.4], [-W / 2 + 0.3, fy + 1.4 + s, 0.5], PAL.woodHoney);
    crate(B, W / 2 - cw / 2, -D / 2 + 1.2, fy, 0.6);
    B.anchor('door', [dl, 0, -D / 2 - 1.9]);
    B.anchor('interior', [W / 2 - cw / 2, fy, 0]);
    B.anchor('boat', [0, 0, 0.5]);
    B.anchor('water_exit', [0, 0, D / 2 + 1.5]);
    B.doorMeta('water_exit', bw, 'outside');
    return B.finish({ footprint_m: [W + 1, D + 3], storeys: 1, type: 'boathouse', region_style: 'mudcat_bayou', enterable: true, floor_height_m: fy, storey_height_m: H });
  },
};

function matOfRoof(c: number): 'metal' | 'wood' {
  return c === PAL.rust || c === PAL.tinRoof ? 'metal' : 'wood';
}

// ------------------------------------------------------------------ trading post on stilts

const tradingPost: KitEntry<{ w: number; doorOpen: number }> = {
  id: 'rural_trading_post',
  name: 'Bayou trading post on stilts',
  category: CAT,
  tags: ['bayou', 'mudcat_bayou', 'stilts', 'trade', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_trading_post', seed);
    const rng = B.rng;
    const w = options.w ?? 9;
    const d = 7;
    const fy = 1.8;
    const wall = rng.pick([PAL.paintTeal, PAL.paintMustard, PAL.paintSage, PAL.woodWeathered]);
    const roof = rng.pick([PAL.rust, PAL.tinRoof]);
    stilts(B, w, d, fy - 0.2, PAL.woodGrey, { step: 3.0, brace: true, skew: 0.03 });
    const info = buildHouse(B, {
      w,
      d,
      wallH: 3.1,
      fy,
      raised: true,
      siding: 'clap',
      lineStep: 0.4,
      wall,
      trim: PAL.paintWhite,
      frame: PAL.paintWhite,
      shutter: PAL.paintRed,
      roof: { kind: 'gable', rise: 2.0, color: roof, over: 0.6, overEnd: 0.4 },
      door: { at: 0, dw: 1.4, dh: 2.3, color: PAL.paintRed, style: 'panel' },
      windows: [win('front', -w * 0.3, 0.8, 1.4, 1.3, true), win('front', w * 0.3, 0.8, 1.4, 1.3, true), win('left', 0, 1.0, 0.9, 1.0), win('right', -1, 1.0, 0.9, 1.0), win('back', w * 0.2, 1.0, 0.9, 1.0)],
      porch: { depth: 2.6, rail: true, deck: PAL.woodGrey, post: PAL.paintWhite },
      doorOpen: options.doorOpen,
    });
    // false-front sign over the porch roof
    const sy = info.wallTop + 0.7;
    B.b.box([w * 0.7, 1.1, 0.12], [0, sy, -d / 2 - 0.1], PAL.paintCream);
    B.b.box([w * 0.7 + 0.2, 0.12, 0.16], [0, sy + 0.6, -d / 2 - 0.1], PAL.woodDark);
    drawText(B.b, 'TRADING POST', { height: 0.5, center: [0, sy, -d / 2 - 0.17], color: PAL.paintNavy, maxWidth: w * 0.65 });
    // hoist beam on the gable with pulley and a dangling crate
    B.b.box([0.2, 0.2, 1.6], [w / 2 + 0.2, info.wallTop + 0.9, 0.4], PAL.woodDark, { rot: [0, Math.PI / 2, 0] });
    B.b.box([0.2, 0.2, 1.4], [w / 2 + 0.6, info.wallTop + 0.9, 0.4], PAL.woodDark);
    B.b.prism(0.12, 0.08, 8, [w / 2 + 1.1, info.wallTop + 0.7, 0.4], PAL.iron, { rot: [Math.PI / 2, 0, 0] });
    B.b.box([0.02, info.wallTop - 1.4, 0.02], [w / 2 + 1.1, (info.wallTop + 1.4) / 2 + 0.2, 0.4], PAL.rope);
    crate(B, w / 2 + 1.1, 0.4, 0.8, 0.6);
    // counter inside, goods, hides on the porch wall
    B.box([3.0, 1.0, 0.6], [0, fy + 0.5, d / 2 - 1.6], PAL.woodHoney, 'cover_low');
    for (let i = 0; i < 4; i++) B.b.box([0.3, 0.3, 0.3], [-1.2 + i * 0.8, fy + 1.9, d / 2 - 0.35], rng.pick([PAL.paintRed, PAL.paintMustard, PAL.canvas, PAL.paintBlue]));
    B.b.box([3.4, 0.06, 0.4], [0, fy + 1.7, d / 2 - 0.35], PAL.woodDark);
    barrel(B, -w / 2 + 0.6, -d / 2 - 0.5, fy, PAL.woodWarm);
    barrel(B, -w / 2 + 1.3, -d / 2 - 0.5, fy, PAL.woodHoney);
    trap(B.b, w / 2 - 0.6, fy, -d / 2 - 0.6);
    // landing below: dock with a pirogue
    water(B, 0, d / 2 + 2.5, w + 4, 5);
    deck(B, -w / 2 + 1.0, d / 2 + 1.5, 1.6, 3.0, 0.5, PAL.woodGrey, 0.1, false);
    boat(B.b, -w / 2 + 2.8, 0, d / 2 + 2.2, 3.6, 0, PAL.woodWarm);
    B.col([-w / 2 + 2.8, 0.25, d / 2 + 2.2], [1.1, 0.5, 3.6], 'cover_low', undefined, 'wood');
    stovePipe(B, -w * 0.3, d * 0.2, info.wallTop, info.roofTop + 0.6);
    return B.finish({ footprint_m: [w + 2.4, d + 8], storeys: 1, type: 'trading_post', region_style: 'mudcat_bayou', enterable: true, floor_height_m: fy, storey_height_m: 3.1 });
  },
};

// ------------------------------------------------------------------ rickety walkway

const walkway: KitEntry<{ length: number; height: number; missing: number; rail: boolean }> = {
  id: 'rural_bayou_walkway',
  name: 'Rickety walkway (generator)',
  category: CAT,
  tags: ['bayou', 'mudcat_bayou', 'walkway', 'generator', 'modular'],
  variants: [
    { id: 'long', name: 'Long', options: { length: 20 } },
    { id: 'awful', name: 'Truly awful', options: { missing: 0.25, height: 1.4 } },
  ],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_bayou_walkway', seed);
    const rng = B.rng;
    const L = Math.max(2, options.length ?? 10);
    const h = options.height ?? 0.8;
    const missing = options.missing ?? 0.08;
    const segL = 2.0;
    const n = Math.max(1, Math.round(L / segL));
    const sl = L / n;
    const wW = 1.1;
    water(B, 0, 0, 3.4, L + 0.4);
    let yPrev = h;
    for (let i = 0; i < n; i++) {
      const z0 = -L / 2 + i * sl;
      const yy = i === n - 1 ? h : h + rng.range(-0.08, 0.08);
      // posts at the start of each segment, leaning a little
      for (const s of [-1, 1]) {
        const lean = rng.range(-0.08, 0.08);
        B.b.prism(0.08, yPrev + 0.4, 6, [s * 0.55, (yPrev + 0.4) / 2 - 0.2, z0], PAL.woodGrey, { rot: [lean, 0, lean * 0.5] });
      }
      // stringers
      for (const s of [-1, 1]) beam(B.b, [s * 0.45, yPrev - 0.12, z0], [s * 0.45, yy - 0.12, z0 + sl], 0.08, PAL.woodDark, 0.12);
      // planks across, some missing, some askew
      const np = Math.round(sl / 0.25);
      for (let k = 0; k < np; k++) {
        if (rng.chance(missing) && k > 0 && k < np - 1) continue;
        const f = (k + 0.5) / np;
        const y = yPrev + (yy - yPrev) * f;
        B.b.box([wW + rng.range(-0.15, 0.1), 0.05, 0.22], [rng.range(-0.05, 0.05), y - 0.025, z0 + f * sl], shade(PAL.woodWeathered, rng.range(-0.15, 0.1)), { rot: [0, rng.range(-0.08, 0.08), 0] });
      }
      B.col([0, (yPrev + yy) / 2 - 0.03, z0 + sl / 2], [wW, 0.08, sl], 'floor', undefined, 'wood');
      yPrev = yy;
    }
    for (const s of [-1, 1]) B.b.prism(0.08, h + 0.4, 6, [s * 0.55, (h + 0.4) / 2 - 0.2, L / 2], PAL.woodGrey);
    // a sagging rope rail on the right
    if (options.rail !== false) {
      for (let i = 0; i < n; i++) {
        const z0 = -L / 2 + i * sl;
        beam(B.b, [0.55, h + 0.75, z0], [0.55, h + 0.45, z0 + sl / 2], 0.03, PAL.rope);
        beam(B.b, [0.55, h + 0.45, z0 + sl / 2], [0.55, h + 0.75, z0 + sl], 0.03, PAL.rope);
        B.b.box([0.06, 0.75, 0.06], [0.55, h + 0.375, z0], PAL.woodGrey);
      }
    }
    B.anchor('end_a', [0, h, -L / 2]);
    B.anchor('end_b', [0, h, L / 2]);
    return B.finish({ footprint_m: [1.4, L], storeys: 1, type: 'walkway', region_style: 'mudcat_bayou', enterable: false, length_m: L, connects: 'end_a -> end_b; chain sections end to end' });
  },
};

export const bayouEntries: KitEntry<any>[] = [stiltShack, fishingShack, boathouse, tradingPost, walkway];
