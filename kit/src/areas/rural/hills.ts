import { PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { win } from './house';
import { Bld, barrel, beam, chimney, deck, door, frontPorch, gableRoof, ladder, shedRoof, shell, stovePipe, table, woodpile } from './lib';
import type { Opening } from './lib';

const CAT = 'building/rural/hills';

/** Stoneware jug with XXX on it. */
function jug(pb: PartBuilder, x: number, y: number, z: number): void {
  pb.prism(0.13, 0.26, 6, [x, y + 0.13, z], PAL.paintCream, { radiusTop: 0.08 });
  pb.prism(0.04, 0.08, 6, [x, y + 0.3, z], PAL.woodDark);
  pb.box([0.12, 0.04, 0.01], [x, y + 0.14, z - 0.125], PAL.ink);
}

// ------------------------------------------------------------------ stone-and-timber hill cabin

const hillCabin: KitEntry<{ w: number; d: number; doorOpen: number }> = {
  id: 'rural_hill_cabin',
  name: 'Stone-and-timber hill cabin',
  category: CAT,
  tags: ['hills', 'hickory_hollows', 'cabin', 'enterable'],
  variants: [{ id: 'open', name: 'Door open', options: { doorOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_hill_cabin', seed);
    const rng = B.rng;
    const w = options.w ?? 6.5;
    const d = options.d ?? 5.2;
    const fy = 0.25;
    const base = 0.85;
    const H = 2.6;
    const t = 0.3;
    const stone = rng.pick([PAL.stoneGrey, PAL.stoneLight, shade(PAL.stoneGrey, -0.1)]);
    const timber = rng.pick([PAL.woodWarm, PAL.woodWeathered, PAL.woodRed, PAL.woodHoney]);
    B.box([w + 0.1, fy, d + 0.1], [0, fy / 2, 0], PAL.stoneDark, 'floor');
    const dx = -w * 0.15;
    // fieldstone base with the door gap, then squared-log walls above
    shell(B, { w, d, h: base, y0: fy, t, color: stone, siding: 'stone', openings: [{ side: 'front', at: dx, w: 1.0, h: 2.0, kind: 'door' }], mat: 'stone' });
    const up: Opening[] = [
      { side: 'front', at: dx, w: 1.0, h: 2.0 - base, sill: 0, kind: 'door' },
      win('front', w * 0.25, 0.1, 0.8, 0.9, true),
      win('left', d * 0.1, 0.1, 0.7, 0.8),
      win('right', -d * 0.15, 0.1, 0.7, 0.8),
      win('back', 0, 0.2, 0.6, 0.6),
    ];
    shell(B, { w, d, h: H - base, y0: fy + base, t: t - 0.06, color: timber, siding: 'logflat', frame: PAL.woodDark, shutter: rng.pick([PAL.paintRed, PAL.paintGreen, PAL.woodDark]), openings: up, logExt: 0.2 });
    const wallTop = fy + H;
    gableRoof(B, { w, d, y: wallTop, rise: 2.0, color: rng.pick([PAL.shingle, PAL.woodDark, PAL.tinRoof]), gableColor: timber, over: 0.45, overEnd: 0.4, courses: 3 });
    chimney(B, w / 2 + 0.35, 0, 0, wallTop + 2.6, stone, 0.75);
    B.b.box([1.0, 1.6, 1.0], [w / 2 + 0.35, 0.8, 0], shade(stone, -0.05));
    door(B, { w, d, t, at: dx, y0: fy, dw: 1.0, dh: 2.0, color: PAL.woodDark, open: options.doorOpen ?? 0 });
    frontPorch(B, { w: 3.2, x: dx, z: -d / 2, depth: 1.8, floorY: fy, roofY: wallTop - 0.2, wallTopY: wallTop + 0.25, color: PAL.woodWeathered, post: PAL.woodDark, roof: PAL.tinRoof, stepsAt: dx });
    // porch: rocking chair, jug, a hound-sized rug; woodpile
    B.b.box([0.55, 0.06, 0.55], [dx + 1.0, fy + 0.45, -d / 2 - 0.9], PAL.woodHoney);
    B.b.box([0.55, 0.7, 0.06], [dx + 1.0, fy + 0.8, -d / 2 - 0.65], PAL.woodHoney);
    for (const s of [-1, 1]) B.b.box([0.06, 0.08, 0.8], [dx + 1.0 + s * 0.25, fy + 0.04, -d / 2 - 0.85], PAL.woodDark, { rot: [0.1, 0, 0] });
    jug(B.b, dx + 1.5, fy, -d / 2 - 0.5);
    B.b.box([0.9, 0.02, 0.6], [dx - 0.9, fy + 0.01, -d / 2 - 0.9], PAL.paintRed);
    woodpile(B, -w / 2 - 0.6, 0.4, 2.2, 1.1, Math.PI / 2);
    table(B, w * 0.15, 0.6, fy, 1.1, 0.7);
    B.anchor('door', [dx, fy, -d / 2 - 1.1]);
    B.anchor('interior', [0.4, fy, 0.3]);
    return B.finish({ footprint_m: [w + 1.6, d + 2.4], storeys: 1, type: 'hill_cabin', region_style: 'hickory_hollows', enterable: true, material: 'stone' });
  },
};

// ------------------------------------------------------------------ still shed

const stillShed: KitEntry<{ fire: boolean }> = {
  id: 'rural_still_shed',
  name: 'Still shed with copper still',
  category: CAT,
  tags: ['hills', 'hickory_hollows', 'moonshine', 'still', 'illegal', 'enterable'],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_still_shed', seed);
    const rng = B.rng;
    const w = 5.2;
    const d = 3.8;
    const wall = rng.pick([PAL.woodGrey, PAL.woodWeathered, PAL.woodDark]);
    B.box([w - 0.2, 0.04, d - 0.2], [0, 0.02, 0], shade(PAL.woodDark, 0.1), 'floor', undefined, 'dirt');
    // back and sides of rough planks, open front
    shell(B, { w, d, h: 2.3, t: 0.08, color: wall, siding: 'plank', skip: ['front'], sideH: { left: 2.3, right: 2.3 } });
    for (const s of [-1, 1]) B.post(s * (w / 2 - 0.08), -d / 2 + 0.08, 0, 2.3, 0.14, PAL.woodDark, 'prop');
    shedRoof(B, { w, d, yLow: 2.3, yHigh: 2.9, color: PAL.rust, over: 0.4, flip: true });
    // brush piled on the roof for camouflage
    const br = rng.fork('brush');
    for (let i = 0; i < 7; i++) B.b.box([br.range(0.8, 1.6), 0.3, br.range(0.6, 1.2)], [br.range(-w / 2, w / 2), 2.75 + br.range(0, 0.2), br.range(-d / 2, d / 2)], shade(PAL.paintGreen, br.range(-0.25, 0.1)), { rot: [0.1, br.range(0, 3), -0.08] });
    // the still: stone firebox, copper pot with cap, gooseneck to the thump keg, worm in a tub
    const sx = -0.8;
    const sz = 0.3;
    B.box([1.4, 0.7, 1.4], [sx, 0.35, sz], PAL.stoneGrey, 'cover_low', undefined, 'stone');
    if (options.fire !== false) B.b.box([0.5, 0.3, 0.02], [sx, 0.28, sz - 0.71], PAL.lampGlow);
    else B.b.box([0.5, 0.3, 0.02], [sx, 0.28, sz - 0.71], PAL.coal);
    B.b.prism(0.62, 0.9, 10, [sx, 1.15, sz], PAL.copper, { capColor: shade(PAL.copper, -0.1) });
    B.b.prism(0.62, 0.3, 10, [sx, 1.75, sz], PAL.copper, { radiusTop: 0.25 });
    B.b.prism(0.25, 0.4, 8, [sx, 2.1, sz], shade(PAL.copper, 0.1), { radiusTop: 0.1 });
    beam(B.b, [sx, 2.3, sz], [sx + 1.2, 2.0, sz], 0.08, PAL.copper);
    beam(B.b, [sx + 1.2, 2.0, sz], [sx + 1.5, 1.2, sz], 0.08, PAL.copper);
    barrel(B, sx + 1.5, sz, 0, PAL.woodWarm, 'cover_low');
    beam(B.b, [sx + 1.5, 0.95, sz], [sx + 2.6, 1.1, sz + 0.2], 0.06, PAL.copper);
    B.b.prism(0.45, 1.0, 8, [sx + 2.6, 0.5, sz + 0.2], PAL.woodHoney, { capColor: PAL.paintTeal });
    for (let k = 0; k < 3; k++) B.b.prism(0.36, 0.05, 8, [sx + 2.6, 0.75 + k * 0.08, sz + 0.2], PAL.copper);
    B.col([sx + 2.6, 0.5, sz + 0.2], [0.9, 1.0, 0.9], 'cover_low', undefined, 'wood');
    stovePipe(B, sx - 0.45, sz + 0.5, 0.7, 3.4, 'smoke');
    B.anchor('still', [sx, 0, sz - 1.1]);
    // jugs, corn sacks, a bench, warning sign
    const jr = rng.fork('jugs');
    for (let i = 0; i < 6; i++) jug(B.b, w / 2 - 0.5 - (i % 3) * 0.3 + jr.range(-0.04, 0.04), 0, -d / 2 + 0.5 + Math.floor(i / 3) * 0.3);
    for (let i = 0; i < 3; i++) B.b.box([0.5, 0.6, 0.35], [-w / 2 + 0.5, 0.3, d / 2 - 0.5 - i * 0.45], PAL.canvas, { rot: [0, i * 0.3, 0] });
    B.box([1.4, 0.45, 0.4], [w / 2 - 0.9, 0.225, d / 2 - 0.4], PAL.woodWarm, 'prop');
    B.post(-w / 2 - 1.2, -d / 2 - 1.0, 0, 1.4, 0.08, PAL.woodDark, 'prop');
    B.b.box([1.1, 0.45, 0.04], [-w / 2 - 1.2, 1.3, -d / 2 - 1.04], PAL.woodWeathered, { rot: [0, 0, 0.08] });
    drawText(B.b, 'KEEP OUT', { height: 0.14, center: [-w / 2 - 1.2, 1.38, -d / 2 - 1.065], color: PAL.signRed, maxWidth: 1.0 });
    drawText(B.b, 'NO REVENUERS', { height: 0.08, center: [-w / 2 - 1.2, 1.18, -d / 2 - 1.065], color: PAL.ink, maxWidth: 1.0 });
    B.anchor('door', [0, 0, -d / 2 - 0.8]);
    B.anchor('interior', [0.6, 0.04, 0]);
    return B.finish({ footprint_m: [w + 2.4, d + 1.6], storeys: 1, type: 'still_shed', region_style: 'hickory_hollows', enterable: true, illegal: true });
  },
};

// ------------------------------------------------------------------ coal tipple

const tipple: KitEntry<{ gateOpen: number }> = {
  id: 'rural_coal_tipple',
  name: 'Coal tipple over the rail siding',
  category: CAT,
  tags: ['hills', 'hickory_hollows', 'coal', 'industrial', 'rail'],
  variants: [{ id: 'open', name: 'Chute open', options: { gateOpen: 1 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_coal_tipple', seed);
    const rng = B.rng;
    const timber = rng.pick([PAL.woodWeathered, PAL.woodGrey, PAL.woodDark]);
    const W = 7;
    const D = 6;
    const legH = 6;
    // the rail siding runs along X under the tipple
    for (const s of [-0.72, 0.72]) B.b.box([W + 8, 0.12, 0.08], [0, 0.18, s], PAL.steel);
    for (let x = -W / 2 - 4; x < W / 2 + 4; x += 0.7) B.b.box([0.2, 0.1, 2.2], [x, 0.05, 0], PAL.woodDark);
    // bents: legs either side of the track
    for (const x of [-W / 2 + 0.2, 0, W / 2 - 0.2]) {
      for (const s of [-1, 1]) B.post(x, s * (D / 2 - 0.2), 0, legH, 0.3, timber, 'prop');
      beam(B.b, [x, 0.5, -D / 2 + 0.2], [x, legH - 0.5, D / 2 - 0.2], 0.14, shade(timber, -0.15));
    }
    // the house on top: board walls, gable roof, coal-blackened
    B.box([W, 0.3, D], [0, legH + 0.15, 0], shade(timber, -0.2), 'floor');
    B.b.push([0, legH + 0.3, 0]);
    shell(B, { w: W, d: D, h: 3.2, t: 0.12, color: timber, siding: 'board', frame: PAL.woodDark, glass: PAL.ink, openings: [win('front', -1.5, 1.4, 1.0, 0.8), win('front', 1.5, 1.4, 1.0, 0.8), { side: 'back', at: 0, w: 2.0, h: 2.4, kind: 'gap' }], noCollide: true });
    gableRoof(B, { w: W, d: D, y: 3.2, rise: 1.8, color: PAL.tinRoof, gableColor: timber, noCollide: true });
    B.b.pop();
    B.col([0, legH + 1.9, -D / 2 + 0.06], [W, 3.2, 0.12], 'wall', undefined, 'wood');
    for (const s of [-1, 1]) B.col([s * (W / 2 - 0.06), legH + 1.9, 0], [0.12, 3.2, D], 'wall', undefined, 'wood');
    B.col([0, legH + 3.5 + 0.6, 0], [W, 1.2, D], 'roof', undefined, 'metal');
    for (let i = 0; i < 4; i++) B.b.box([rng.range(0.6, 1.4), rng.range(0.4, 1.2), 0.01], [rng.range(-3, 3), legH + rng.range(0.6, 2.8), -D / 2 - 0.005], shade(PAL.coal, 0.15));
    // hopper funnels under the floor with chute gates (parts) over the track
    for (const [i, x] of [-1.6, 1.6].entries()) {
      B.b.prism(1.2, 1.4, 4, [x, legH - 0.7, 0], shade(timber, -0.3), { radiusTop: 1.5, phase: Math.PI / 4 });
      B.b.box([0.9, 1.0, 0.9], [x, legH - 1.9, 0], PAL.ironDark);
      const g = new PartBuilder();
      g.box([0.8, 0.06, 0.8], [0.4, 0, 0], PAL.iron);
      const gp = B.part(`chute_gate_${i + 1}`, g, [x - 0.4, legH - 2.42, 0], { kind: 'hinge', axis: 'z', open_rad: -1.3 });
      gp.rotation.z = -1.3 * (options.gateOpen ?? 0);
      B.anchor(`chute_${i + 1}`, [x, legH - 2.5, 0]);
    }
    // inclined conveyor from the mine side (+Z) up into the back of the house
    const cz0 = D / 2 + 9;
    beam(B.b, [0, 0.6, cz0], [0, legH + 1.2, D / 2 - 0.2], 1.6, timber, 0.3);
    beam(B.b, [0, 0.82, cz0], [0, legH + 1.42, D / 2 - 0.2], 1.0, PAL.coal, 0.12);
    for (let k = 1; k < 4; k++) {
      const f = k / 4;
      const z = cz0 + (D / 2 - cz0) * f;
      const y = 0.6 + (legH + 0.6) * f;
      for (const s of [-1, 1]) B.post(s * 0.7, z, 0, y - 0.15, 0.2, timber, 'prop');
    }
    B.col([0, legH * 0.5 + 0.6, (cz0 + D / 2) / 2], [1.6, 1.0, 2], 'prop', undefined, 'wood');
    // a coal hopper car waiting on the siding
    B.b.box([3.4, 1.3, 2.0], [-W / 2 - 1.2, 1.15, 0], PAL.ironDark);
    B.b.box([3.2, 0.2, 1.8], [-W / 2 - 1.2, 1.8, 0], PAL.coal);
    for (const s of [-1, 1]) for (const z of [-0.75, 0.75]) B.b.prism(0.35, 0.12, 8, [-W / 2 - 1.2 + s * 1.1, 0.4, z], PAL.iron, { rot: [Math.PI / 2, 0, 0] });
    B.col([-W / 2 - 1.2, 1.1, 0], [3.4, 1.6, 2.0], 'cover_high', undefined, 'metal');
    ladder(B, W / 2 - 0.2, -D / 2 - 0.3, 0, legH + 1.0, PAL.woodDark);
    B.anchor('tipple_floor', [0, legH + 0.3, 0]);
    B.anchor('siding', [0, 0.2, 0]);
    return B.finish({ footprint_m: [W + 8, D + 10], storeys: 2, storey_height_m: legH, type: 'coal_tipple', region_style: 'hickory_hollows', enterable: false, landmark: true });
  },
};

// ------------------------------------------------------------------ company-town row house

const rowHouse: KitEntry<{ units: number; doorOpen: number }> = {
  id: 'rural_company_row_house',
  name: 'Company-town row house',
  category: CAT,
  tags: ['hills', 'hickory_hollows', 'company_town', 'two_storey', 'enterable'],
  variants: [{ id: 'four', name: 'Four units', options: { units: 4 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_company_row_house', seed);
    const rng = B.rng;
    const n = Math.max(2, Math.min(5, Math.round(options.units ?? 3)));
    const uw = 4.2;
    const w = uw * n;
    const d = 6;
    const fy = 0.45;
    const sh = 2.7;
    // the company paints them all the same; the seed picks the company
    const wall = rng.pick([PAL.paintMustard, PAL.paintBarn, PAL.paintSage, PAL.woodWeathered]);
    const trim = PAL.paintWhite;
    B.box([w + 0.08, fy, d + 0.08], [0, fy / 2, 0], PAL.brickBrown, 'floor', undefined, 'brick');
    const ops: Opening[] = [];
    const x0 = -w / 2;
    for (let i = 0; i < n; i++) {
      const cx = x0 + uw * (i + 0.5);
      ops.push({ side: 'front', at: cx - 1.0, w: 0.9, h: 2.1, kind: 'door' });
      ops.push(win('front', cx + 0.9, 0.9, 0.8, 1.1));
      ops.push(win('front', cx, sh + 0.8, 0.8, 1.0));
      ops.push(win('back', cx, 0.9, 0.8, 1.0));
    }
    shell(B, { w, d, h: sh * 2, y0: fy, color: wall, siding: 'board', trim, frame: trim, openings: ops });
    const wallTop = fy + sh * 2;
    gableRoof(B, { w, d, y: wallTop, rise: 1.4, color: PAL.tinRoof, gableColor: wall, over: 0.35, overEnd: 0.3 });
    // per unit: door, party wall, stoop roof, number, chimney stub
    for (let i = 0; i < n; i++) {
      const cx = x0 + uw * (i + 0.5);
      const name = i === 0 ? 'door' : `door_${i + 1}`;
      door(B, { name, w, d, at: cx - 1.0, y0: fy, dw: 0.9, color: shade(wall, -0.35), style: 'panel', open: options.doorOpen ?? 0 });
      B.anchor(name, [cx - 1.0, 0, -d / 2 - 1.2]);
      B.anchor(i === 0 ? 'interior' : `interior_${i + 1}`, [cx, fy, 0]);
      if (i > 0) B.box([0.16, sh * 2, d - 0.32], [x0 + uw * i, fy + sh, 0], shade(wall, -0.1), 'wall', undefined, 'wood');
      B.box([1.6, 0.2, 1.2], [cx - 1.0, fy + 2.5, -d / 2 - 0.6], PAL.tinRoof, undefined, [0.25, 0, 0]);
      for (const s of [-1, 1]) B.b.box([0.05, 0.05, 1.2], [cx - 1.0 + s * 0.7, fy + 2.35, -d / 2 - 0.6], PAL.woodDark, { rot: [-0.6, 0, 0] });
      B.box([1.4, fy, 0.9], [cx - 1.0, fy / 2, -d / 2 - 0.45], PAL.brickBrown, 'stairs', undefined, 'brick');
      B.b.box([0.3, 0.3, 0.02], [cx - 0.3, fy + 2.0, -d / 2 - 0.01], trim);
      drawText(B.b, String(10 + i), { height: 0.18, center: [cx - 0.3, fy + 2.0, -d / 2 - 0.025], color: PAL.ink, maxWidth: 0.26 });
      chimney(B, x0 + uw * (i + 0.5), 0.8, wallTop + 0.4, wallTop + 2.0, PAL.brickRed, 0.5, i === 0 ? 'chimney_smoke' : `chimney_smoke_${i + 1}`);
      // little fenced front yard and a washtub
    }
    // upper floor (one per unit, a stair inside each unit along the party wall)
    B.box([w - 0.32, 0.14, d - 0.32 - 1.6], [0, fy + sh - 0.07, 0.8], PAL.woodWarm, 'floor');
    // laundry line across the back
    B.post(-w / 2 - 0.4, d / 2 + 2.0, 0, 2.3, 0.1, PAL.woodDark, 'prop');
    B.post(w / 2 + 0.4, d / 2 + 2.0, 0, 2.3, 0.1, PAL.woodDark, 'prop');
    B.b.box([w + 0.8, 0.02, 0.02], [0, 2.2, d / 2 + 2.0], PAL.rope);
    const lr = rng.fork('laundry');
    for (let k = 0; k < n * 2; k++) B.b.box([lr.range(0.35, 0.7), lr.range(0.4, 0.8), 0.02], [-w / 2 + 0.6 + k * ((w - 1) / (n * 2)), 1.85, d / 2 + 2.0], lr.pick([PAL.paintWhite, PAL.paintBlue, PAL.paintRed, PAL.cloth]));
    return B.finish({ footprint_m: [w + 1, d + 3], storeys: 2, storey_height_m: sh, type: 'company_row_house', region_style: 'hickory_hollows', enterable: true, units: n });
  },
};

// ------------------------------------------------------------------ covered bridge

const coveredBridge: KitEntry<{ length: number; deckY: number }> = {
  id: 'rural_covered_bridge',
  name: 'Covered bridge (walkable)',
  category: CAT,
  tags: ['hills', 'hickory_hollows', 'bridge', 'road', 'walkable', 'enterable'],
  variants: [{ id: 'long', name: 'Long span', options: { length: 30 } }],
  build(options = {}, seed = 1) {
    const B = new Bld('rural_covered_bridge', seed);
    const rng = B.rng;
    const L = options.length ?? 20;
    const dy = options.deckY ?? 0.3;
    const W = 5.2;
    const H = 4.4;
    const wall = rng.pick([PAL.paintBarn, PAL.paintBarn, PAL.woodWeathered, PAL.paintRed]);
    const trim = wall === PAL.woodWeathered ? PAL.woodDark : PAL.paintWhite;
    // stone abutments at each end, dropping to the creek bed
    for (const s of [-1, 1]) {
      B.box([W + 0.8, 3.0, 2.0], [0, dy - 1.5 - 0.15, s * (L / 2 - 1.0)], PAL.stoneGrey, 'wall', undefined, 'stone');
      B.b.box([W + 1.2, 0.3, 2.2], [0, dy - 0.3, s * (L / 2 - 1.0)], PAL.stoneLight);
    }
    // deck (walkable floor) with plank lines and wheel runners
    deck(B, 0, 0, W, L, dy, PAL.woodWeathered, 0.3, false);
    for (const s of [-0.9, 0.9]) B.b.box([0.5, 0.03, L], [s, dy + 0.015, 0], PAL.woodHoney);
    // walls: solid boards to 1.4 m, a long daylight slot, then boards to the eaves
    const t = 0.15;
    for (const s of [-1, 1]) {
      const x = s * (W / 2 - t / 2);
      B.box([t, 1.4, L - 0.4], [x, dy + 0.7, 0], wall, 'wall', undefined, 'wood');
      B.box([t, H - 2.0, L - 0.4], [x, dy + 2.0 + (H - 2.0) / 2, 0], wall, 'wall', undefined, 'wood');
      B.col([x, dy + 1.7, 0], [t, 0.6, L - 0.4], 'window', undefined, 'glass');
      // the slot's frame posts
      for (let z = -L / 2 + 1.2; z < L / 2 - 1; z += 2.0) B.b.box([t + 0.02, 0.6, 0.18], [x, dy + 1.7, z], PAL.woodDark);
      // board lines on the outside
      for (let z = -L / 2 + 0.6; z < L / 2 - 0.2; z += Math.max(0.6, L / 26)) B.b.box([0.01, H - 0.05, 0.05], [x + s * (t / 2 + 0.005), dy + H / 2, z], shade(wall, -0.2));
      // truss (visible inside): an arch of beams
      const segs = 6;
      for (let k = 0; k < segs; k++) {
        const za = -L / 2 + 0.5 + ((L - 1) * k) / segs;
        const zb = -L / 2 + 0.5 + ((L - 1) * (k + 1)) / segs;
        const ya = dy + 0.6 + Math.sin((Math.PI * k) / segs) * (H - 1.4);
        const yb = dy + 0.6 + Math.sin((Math.PI * (k + 1)) / segs) * (H - 1.4);
        beam(B.b, [x - s * 0.12, ya, za], [x - s * 0.12, yb, zb], 0.18, PAL.woodDark);
      }
    }
    // roof
    gableRoof(B, { w: W, d: L, y: dy + H, rise: 1.8, color: rng.pick([PAL.shingle, PAL.tinRoof, PAL.shingleRed]), gableColor: wall, axis: 'z', over: 0.5, overEnd: 0.4, courses: 4 });
    // portals: trim boards around each opening and a sign over the -Z end
    for (const s of [-1, 1]) {
      const z = s * (L / 2 + 0.05);
      B.b.box([W + 0.1, 0.25, 0.1], [0, dy + H - 0.1, z], trim);
      for (const sx of [-1, 1]) B.b.box([0.2, H, 0.1], [sx * (W / 2 - 0.05), dy + H / 2, z], trim);
    }
    B.b.box([3.6, 0.6, 0.06], [0, dy + H + 0.6, -L / 2 - 0.12], PAL.paintCream);
    drawText(B.b, 'WALK YOUR HORSE', { height: 0.22, center: [0, dy + H + 0.68, -L / 2 - 0.155], color: PAL.ink, maxWidth: 3.4 });
    drawText(B.b, 'OR ELSE', { height: 0.12, center: [0, dy + H + 0.42, -L / 2 - 0.155], color: PAL.signRed, maxWidth: 3.4 });
    // approach ramps
    for (const s of [-1, 1]) {
      B.b.wedge([W - 0.4, dy, 1.2], [0, dy / 2, s * (L / 2 + 0.6)], PAL.stoneGrey, { rot: [0, s < 0 ? Math.PI : 0, 0] });
      B.col([0, dy / 2, s * (L / 2 + 0.6)], [W - 0.4, dy, 1.2], 'stairs', undefined, 'stone');
    }
    B.anchor('door', [0, 0, -L / 2 - 1.4]);
    B.anchor('end_b', [0, 0, L / 2 + 1.4]);
    B.doorMeta('door', W - 0.4, 'outside');
    B.doorMeta('end_b', W - 0.4, 'outside');
    B.anchor('interior', [0, dy, 0]);
    B.stairRun([0, 0, -L / 2 - 1.3], [0, dy, -L / 2 + 0.3]);
    B.stairRun([0, 0, L / 2 + 1.3], [0, dy, L / 2 - 0.3]);
    return B.finish({ footprint_m: [W + 1.2, L + 2.4], storeys: 1, storey_height_m: H, type: 'covered_bridge', region_style: 'hickory_hollows', enterable: true, deck_height_m: dy, clear_width_m: W - 2 * t, clear_height_m: H });
  },
};

export const hillsEntries: KitEntry<any>[] = [hillCabin, stillShed, tipple, rowHouse, coveredBridge];
