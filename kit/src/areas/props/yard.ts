import { PAL, shade } from '../../core';
import type { KitEntry, PartBuilder, Vec3 } from '../../core';
import { measureText } from '../../core';
import { post, stone } from './bits';
import {
  PP,
  addBody,
  addPart,
  bar,
  block,
  colMinMax,
  cube,
  floorPanel,
  letter,
  num,
  panel,
  prop,
  tube,
  vary,
  woodTone,
} from './util';

/** Graveyard and roadside, part 1: headstones, crosses, graves, coffins, markers, bridges, docks. */
const CAT = 'prop/yard';

/**
 * A convex polygon (points in XZ, counter-clockwise seen from above) extruded from y0 to y1.
 * Draws the sides and the top; the bottom only if asked.
 */
export function extrude(pb: PartBuilder, pts: [number, number][], y0: number, y1: number, color: number, top: number = color, bottom = false): void {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x0, z0] = pts[i]!;
    const [x1, z1] = pts[(i + 1) % n]!;
    pb.quad([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], i % 2 ? color : shade(color, -0.05));
  }
  for (let i = 1; i < n - 1; i++) {
    const [ax, az] = pts[0]!;
    const [bx, bz] = pts[i]!;
    const [cx, cz] = pts[i + 1]!;
    pb.tri([ax, y1, az], [bx, y1, bz], [cx, y1, cz], top);
    if (bottom) pb.tri([ax, y0, az], [cx, y0, cz], [bx, y0, bz], shade(color, -0.2));
  }
}

// ---------------------------------------------------------------------------------------------

export type HeadstoneShape = 'round' | 'square' | 'cross' | 'obelisk' | 'board';

const EPITAPHS = [
  'HERE LIES SLIM|HE DREW|SECOND',
  'WENT FOR|HELP',
  'SAID THE HORSE|LOOKED|FRIENDLY',
  'R.I.P.|CHEATED AT|CARDS',
  'HERE LIES|A DECENT|DENTIST',
  'NOT DEAD|JUST|RESTING',
];

const headstone = prop<{ shape: HeadstoneShape; epitaph: string }>({
  id: 'prop_yard_headstone',
  name: 'Headstone (generator: shapes and epitaph)',
  category: CAT,
  tags: ['graveyard', 'generator', 'sign'],
  budget: { tris: 800, reason: 'Generator: epitaph lettering, up to three lines.' },
  variants: [
    { id: 'square', name: 'Square', options: { shape: 'square' } },
    { id: 'cross', name: 'Stone cross', options: { shape: 'cross', epitaph: 'R.I.P.' } },
    { id: 'obelisk', name: 'Obelisk', options: { shape: 'obelisk', epitaph: 'MAYOR|FOR A DAY' } },
    { id: 'board', name: 'Wooden board', options: { shape: 'board' } },
  ],
  make(o, rng, m) {
    const shape: HeadstoneShape = o.shape ?? 'round';
    const lines = (o.epitaph ?? rng.pick(EPITAPHS)).toUpperCase().split(/\||\n/).slice(0, 3);
    const isWood = shape === 'board';
    const c = isWood ? woodTone(rng, true) : vary(rng, rng.pick([PAL.stoneLight, PAL.stoneGrey, PAL.plaster]), 0.04);
    const ink = isWood ? PAL.ink : shade(c, -0.55);
    let w = 0.62;
    let h = 0.85;
    const t = isWood ? 0.04 : 0.14;
    let textY = 0.5;
    let textW = 0.5;
    addBody(m, (pb) => {
      if (shape === 'obelisk') {
        block(pb, [0.6, 0.25, 0.6], [0, 0.125, 0], shade(c, -0.08), { top: shade(c, 0.05) });
        tube(pb, 0.26, 1.3, 4, [0, 0.9, 0], c, { radiusTop: 0.17, phase: Math.PI / 4, top: false, bottom: false });
        tube(pb, 0.17, 0.25, 4, [0, 1.675, 0], c, { radiusTop: 0, phase: Math.PI / 4, bottom: false });
        w = 0.6;
        h = 1.8;
        textY = 0.95;
        textW = 0.3;
      } else if (shape === 'cross') {
        block(pb, [0.5, 0.2, 0.3], [0, 0.1, 0], shade(c, -0.08));
        cube(pb, [0.16, 1.1, 0.14], [0, 0.75, 0], c, { skip: ['ny'] });
        cube(pb, [0.6, 0.16, 0.14], [0, 1.0, 0], c);
        w = 0.6;
        h = 1.3;
        textY = 0.1;
        textW = 0.44;
      } else if (shape === 'board') {
        bar(pb, [0, 0, 0.02], [rng.range(-0.04, 0.04), 1.0, 0.02], 0.08, 0.05, shade(c, -0.15));
        pb.push([0, 0.72, -0.02], [0, 0, rng.range(-0.08, 0.08)]);
        cube(pb, [0.5, 0.42, t], [0, 0, 0], c);
        pb.tri([0.25, 0.21, -t / 2], [-0.25, 0.21, -t / 2], [0, 0.33, -t / 2], c);
        pb.tri([-0.25, 0.21, t / 2], [0.25, 0.21, t / 2], [0, 0.33, t / 2], c);
        pb.quad([-0.25, 0.21, -t / 2], [-0.25, 0.21, t / 2], [0, 0.33, t / 2], [0, 0.33, -t / 2], shade(c, 0.05));
        pb.quad([0.25, 0.21, t / 2], [0.25, 0.21, -t / 2], [0, 0.33, -t / 2], [0, 0.33, t / 2], shade(c, -0.05));
        lines.forEach((l, i) => letter(pb, l, 0.045, [0, 0.12 - i * 0.08, -t / 2 - 0.001], ink, 0.42));
        pb.pop();
        w = 0.5;
        h = 1.05;
      } else {
        // slab with a round or square top, on a small plinth
        block(pb, [w + 0.12, 0.1, t + 0.12], [0, 0.05, 0], shade(c, -0.1), { top: shade(c, -0.02) });
        const body = shape === 'round' ? h - 0.31 : h - 0.1;
        cube(pb, [w, body, t], [0, 0.1 + body / 2, 0], c, { skip: ['ny'] });
        if (shape === 'round') {
          // half-disc top made of a fan, front and back, plus the curved rim
          const r = w / 2;
          const y0 = 0.1 + body;
          const seg = 6;
          for (let i = 0; i < seg; i++) {
            const a0 = (i / seg) * Math.PI;
            const a1 = ((i + 1) / seg) * Math.PI;
            const p0: Vec3 = [Math.cos(a0) * r, y0 + Math.sin(a0) * r, 0];
            const p1: Vec3 = [Math.cos(a1) * r, y0 + Math.sin(a1) * r, 0];
            pb.tri([0, y0, -t / 2], [p0[0], p0[1], -t / 2], [p1[0], p1[1], -t / 2], c);
            pb.tri([0, y0, t / 2], [p1[0], p1[1], t / 2], [p0[0], p0[1], t / 2], c);
            pb.quad([p0[0], p0[1], t / 2], [p0[0], p0[1], -t / 2], [p1[0], p1[1], -t / 2], [p1[0], p1[1], t / 2], shade(c, 0.06));
          }
          h = y0 + r;
        } else {
          cube(pb, [w + 0.06, 0.06, t + 0.04], [0, h + 0.03, 0], shade(c, 0.05));
          h += 0.06;
        }
        textY = 0.1 + body * 0.62;
        textW = w - 0.1;
      }
      if (shape !== 'board') {
        const fz = shape === 'obelisk' ? -0.157 : -t / 2 - 0.002;
        const lh = shape === 'obelisk' ? 0.045 : 0.06;
        lines.forEach((l, i) => {
          const fitted = Math.min(textW, measureText(l, lh));
          letter(pb, l, lh, [0, textY - i * lh * 1.7 + (shape === 'cross' ? 0.6 : 0), fz], ink, fitted);
        });
      }
      // a little grave mound, unless it's an obelisk
      if (shape !== 'obelisk') {
        const dirt = vary(rng, PP.dirt, 0.06);
        // the grave lies in front of the stone, where the mourner stands
        block(pb, [0.75, 0.12, 1.7], [0, 0.06, -1.0], dirt, { top: shade(dirt, 0.06) });
        block(pb, [0.6, 0.06, 1.5], [0, 0.15, -1.0], shade(dirt, 0.04));
      }
    });
    colMinMax(m, [-w / 2, 0, -0.08], [w / 2, h, 0.08], h < 1.3 ? 'cover_low' : 'cover_high');
    return {
      material: isWood ? 'wood' : 'stone',
      breakable: isWood,
      interact: 'read',
      shape,
      epitaph: lines.join(' / '),
      footprint_m: [Math.max(w, 0.75), shape === 'obelisk' ? 0.6 : 1.85],
    };
  },
});

const woodCross = prop<{ hat: boolean }>({
  id: 'prop_yard_wooden_cross',
  name: 'Wooden grave cross',
  category: CAT,
  tags: ['graveyard'],
  variants: [{ id: 'hat', name: 'With his hat on it', options: { hat: true } }],
  make(o, rng, m) {
    const c = woodTone(rng, true);
    const lean = rng.range(-0.08, 0.08);
    addBody(m, (pb) => {
      pb.push([0, 0, 0], [0, 0, lean]);
      cube(pb, [0.08, 1.15, 0.05], [0, 0.575, 0], c, { skip: ['ny'] });
      cube(pb, [0.5, 0.08, 0.05], [0, 0.85, -0.01], shade(c, 0.05));
      panel(pb, 0.03, 0.03, [0, 0.85, -0.036], PAL.ironDark);
      if (o.hat) {
        pb.push([0, 1.15, 0]);
        // a crushed hat on top
        cube(pb, [0.36, 0.02, 0.33], [0, 0.01, 0], PAL.woodDark);
        block(pb, [0.2, 0.1, 0.18], [0, 0.07, 0], shade(PAL.woodDark, -0.05), { rot: [0, 0, 0.15] });
        pb.pop();
      }
      pb.pop();
      const dirt = vary(rng, PP.dirt, 0.06);
      block(pb, [0.7, 0.14, 1.7], [0, 0.07, -1.0], dirt, { top: shade(dirt, 0.06) });
      for (let i = 0; i < 4; i++) stone(pb, [rng.range(-0.3, 0.3), 0.1, -rng.range(0.3, 1.7)], 0.1, rng);
    });
    colMinMax(m, [-0.25, 0, -0.04], [0.25, 1.15, 0.04], 'prop');
    return { material: 'wood', breakable: true, footprint_m: [0.7, 1.85] };
  },
});

const openGrave = prop<Record<string, never>>({
  id: 'prop_yard_open_grave',
  name: 'Open grave with spoil heap and shovel',
  category: CAT,
  tags: ['graveyard', 'hazard'],
  make(_o, rng, m) {
    const dirt = vary(rng, PP.dirt, 0.05);
    const L = 2.0;
    const W = 0.8;
    const D = 1.2;
    addBody(m, (pb) => {
      // the hole: inward-facing walls and a dark floor (draw on terrain that has a matching cut-out)
      const x = W / 2, z = L / 2;
      const wall = shade(dirt, -0.3);
      pb.quad([x, 0, z], [x, 0, -z], [x, -D, -z], [x, -D, z], wall);
      pb.quad([-x, 0, -z], [-x, 0, z], [-x, -D, z], [-x, -D, -z], shade(wall, 0.08));
      pb.quad([-x, 0, z], [x, 0, z], [x, -D, z], [-x, -D, z], shade(wall, -0.05));
      pb.quad([x, 0, -z], [-x, 0, -z], [-x, -D, -z], [x, -D, -z], shade(wall, 0.04));
      floorPanel(pb, W, L, [0, -D, 0], shade(dirt, -0.5));
      // spoil heap beside it
      for (let i = 0; i < 3; i++) {
        const c = vary(rng, dirt, 0.06);
        block(pb, [0.9 - i * 0.2, 0.22, 1.9 - i * 0.35], [W / 2 + 0.6, i * 0.22 + 0.11, rng.range(-0.05, 0.05)], c, { top: shade(c, 0.08) });
      }
      // shovel stuck in the heap
      pb.push([W / 2 + 0.6, 0.55, 0.1], [0.15, 0, 0.2]);
      cube(pb, [0.2, 0.26, 0.02], [0, 0, 0], PAL.steel);
      cube(pb, [0.04, 0.9, 0.04], [0, 0.55, 0], PAL.woodHoney);
      cube(pb, [0.14, 0.04, 0.04], [0, 1.0, 0], PAL.woodHoney);
      pb.pop();
      // planks across the foot
      cube(pb, [W + 0.4, 0.04, 0.22], [0, 0.02, L / 2 - 0.2], woodTone(rng, true), { rot: [0, 0.05, 0] });
    });
    m.anchor('hole', [0, -D, 0]);
    colMinMax(m, [W / 2 + 0.15, 0, -0.95], [W / 2 + 1.05, 0.66, 0.95], 'cover_low', 'dirt');
    return {
      material: 'stone',
      breakable: false,
      hazard: 'fall',
      hole_size_m: [W, L, D],
      terrain_cutout: true,
      cover_height_m: 0.66,
      footprint_m: [W + 1.3, L],
    };
  },
});

// ---------------------------------------------------------------------------------------------

/** A rope segment without end caps (8 triangles). */
function cord(pb: PartBuilder, a: Vec3, b: Vec3, color: number, w: number): void {
  bar(pb, a, b, w, w, color, ['px', 'nx']);
}

/** Classic six-sided coffin outline, head toward -Z. */
function coffinOutline(L: number, head: number, shoulder: number, foot: number): [number, number][] {
  const hz = L / 2;
  return [
    [-head / 2, -hz],
    [head / 2, -hz],
    [shoulder / 2, -hz + L * 0.27],
    [foot / 2, hz],
    [-foot / 2, hz],
    [-shoulder / 2, -hz + L * 0.27],
  ].reverse() as [number, number][];
}

const coffin = prop<{ open: boolean; standing: boolean }>({
  id: 'prop_yard_coffin',
  name: 'Coffin (lid as a part)',
  category: CAT,
  tags: ['graveyard', 'container'],
  variants: [
    { id: 'open', name: 'Lid off', options: { open: true } },
    { id: 'standing', name: 'Stood up outside the undertaker', options: { standing: true } },
  ],
  make(o, rng, m) {
    const wood = vary(rng, rng.pick([PAL.woodDark, PAL.woodRed, PAL.woodPale]), 0.04);
    const L = 1.95;
    const h = 0.42;
    const pts = coffinOutline(L, 0.42, 0.62, 0.34);
    // the body is a part too, so the 'standing' variant can stand it on its foot
    const body = addPart(m, 'body', [0, 0, 0], (pb) => {
      extrude(pb, pts, 0.0, h, wood, shade(wood, -0.5));
      for (const y of [0.08, h - 0.04]) {
        const inset = pts.map(([x, z]) => [x * 1.02, z * 1.01] as [number, number]);
        for (let i = 0; i < inset.length; i++) {
          const [x0, z0] = inset[i]!;
          const [x1, z1] = inset[(i + 1) % inset.length]!;
          pb.quad([x0, y - 0.015, z0], [x1, y - 0.015, z1], [x1, y + 0.015, z1], [x0, y + 0.015, z0], shade(wood, -0.25));
        }
      }
      for (const s of [-1, 1]) for (const z of [-0.35, 0.35]) cube(pb, [0.03, 0.03, 0.14], [s * (0.31 - Math.abs(z + 0.35) * 0.08), h * 0.55, z], PAL.brass);
    });
    const lid = addPart(m, 'lid', [-0.31, h, 0], (pb) => {
      pb.push([0.31, 0, 0]);
      extrude(pb, pts.map(([x, z]) => [x * 1.04, z * 1.01] as [number, number]), 0, 0.05, shade(wood, 0.05), shade(wood, 0.08));
      extrude(pb, pts.map(([x, z]) => [x * 0.8, z * 0.9] as [number, number]), 0.05, 0.08, shade(wood, 0.02), shade(wood, 0.1));
      pb.pop();
    }, body);
    if (o.open) {
      lid.rotation.z = 2.4;
    }
    if (o.standing) {
      body.rotation.set(-Math.PI / 2 + 0.12, Math.PI, 0);
      body.position.set(0, L / 2 + 0.02, 0.08);
    }
    const size = o.standing ? [0.65, L, 0.5] : [0.65, h + 0.08, L];
    colMinMax(m, [-0.31, 0, o.standing ? -0.17 : -L / 2], [0.31, o.standing ? L - 0.02 : h, o.standing ? 0.24 : L / 2], o.standing ? 'prop' : 'cover_low');
    return {
      material: 'wood',
      breakable: true,
      destructible_hits: 6,
      interact: ['open', 'loot'],
      mass_kg: 45,
      lid_part: 'lid',
      lid_axis: 'z',
      lid_open_rad: 2.4,
      occupied: rng.chance(0.5),
      footprint_m: [size[0], size[2]],
    };
  },
});

const cairn = prop<Record<string, never>>({
  id: 'prop_yard_cairn',
  name: 'Cairn',
  category: CAT,
  tags: ['marker', 'roadside'],
  make(_o, rng, m) {
    addBody(m, (pb) => {
      const layers = [
        { r: 0.45, n: 7, s: 0.32 },
        { r: 0.3, n: 5, s: 0.28 },
        { r: 0.15, n: 3, s: 0.24 },
        { r: 0, n: 1, s: 0.22 },
      ];
      let y = 0;
      for (const L of layers) {
        for (let i = 0; i < L.n; i++) {
          const a = (i / L.n) * Math.PI * 2 + rng.range(0, 0.5);
          stone(pb, [Math.sin(a) * L.r, y, Math.cos(a) * L.r], L.s, rng, rng.pick([PAL.stoneGrey, PAL.stoneLight, PAL.stoneDark]));
        }
        y += L.s * 0.6;
      }
    });
    colMinMax(m, [-0.55, 0, -0.55], [0.55, 0.7, 0.55], 'cover_low', 'stone');
    return { material: 'stone', breakable: false, footprint_m: [1.1, 1.1] };
  },
});

const trailMarker = prop<Record<string, never>>({
  id: 'prop_yard_trail_marker',
  name: 'Trail marker (blazed stake and rag)',
  category: CAT,
  tags: ['marker', 'roadside'],
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    const rag = vary(rng, rng.pick([PAL.paintRed, PAL.paintMustard, PAL.paintBlue]), 0.05);
    addBody(m, (pb) => {
      for (let i = 0; i < 5; i++) stone(pb, [Math.sin(i * 1.3) * 0.18, 0, Math.cos(i * 1.3) * 0.18], 0.18, rng);
      bar(pb, [0, 0, 0], [0.05, 1.5, 0], 0.07, 0.07, wood);
      panel(pb, 0.06, 0.16, [0.03, 1.1, -0.0365], PAL.paintCream);
      // rag tied near the top, tails blowing
      tube(pb, 0.05, 0.06, 5, [0.045, 1.36, 0], rag, { top: false, bottom: false });
      cube(pb, [0.2, 0.08, 0.01], [0.15, 1.33, 0], rag, { rot: [0, 0.3, -0.3] });
      cube(pb, [0.16, 0.06, 0.01], [0.13, 1.39, 0.02], shade(rag, -0.1), { rot: [0, -0.2, -0.1] });
    });
    colMinMax(m, [-0.25, 0, -0.25], [0.25, 0.25, 0.25], 'prop', 'stone');
    return { material: 'wood', breakable: true, footprint_m: [0.5, 0.5] };
  },
});

const milePost = prop<{ text: string; miles: number }>({
  id: 'prop_yard_mile_post',
  name: 'Mile post',
  category: CAT,
  tags: ['marker', 'roadside', 'sign'],
  budget: { tris: 360, reason: 'Lettering on a small post: long place names cost ~16 triangles a letter.' },
  variants: [{ id: 'grand_terminus', name: 'Grand Terminus 212', options: { text: 'GR. TERMINUS', miles: 212 } }],
  make(o, rng, m) {
    const c = vary(rng, PAL.stoneLight, 0.04);
    const text = (o.text ?? 'ADEQUATE').toUpperCase();
    const miles = Math.round(num(o.miles, 12, 0, 9999));
    addBody(m, (pb) => {
      block(pb, [0.34, 0.85, 0.22], [0, 0.425, 0], c, { top: shade(c, 0.05) });
      pb.push([0, 0.85, 0]);
      pb.gable([0.34, 0.1, 0.22], [0, 0.05, 0], shade(c, 0.05), { rot: [0, Math.PI / 2, 0] });
      pb.pop();
      letter(pb, text, 0.045, [0, 0.72, -0.112], PAL.ink, 0.3);
      letter(pb, String(miles), 0.12, [0, 0.55, -0.112], PAL.ink, 0.28);
      letter(pb, 'MI', 0.05, [0, 0.42, -0.112], PAL.ink, 0.2);
    });
    colMinMax(m, [-0.17, 0, -0.11], [0.17, 0.9, 0.11], 'prop');
    return { material: 'stone', breakable: false, interact: 'read', text: `${text} ${miles} MI`, footprint_m: [0.34, 0.22] };
  },
});

// ---------------------------------------------------------------------------------------------

const ropeBridge = prop<{ length: number; sag: number }>({
  id: 'prop_yard_rope_bridge',
  name: 'Rope-and-plank footbridge (generator)',
  category: CAT,
  tags: ['walkable', 'generator', 'bridge'],
  budget: { tris: 800, reason: 'Generator: one plank per 0.34 m plus ropes (max 16 m).' },
  variants: [{ id: 'long', name: '16 m', options: { length: 16 } }],
  make(o, rng, m) {
    const L = num(o.length, 10, 3, 16);
    const sag = num(o.sag, L * 0.06, 0, 2);
    const W = 1.0;
    const wood = woodTone(rng, true);
    // ends sit sag + 0.3 m up, so the lowest plank clears the ground the bridge stands on
    const y0 = sag + 0.3;
    const yAt = (x: number) => y0 - sag * (1 - (2 * x / L) ** 2);
    const n = Math.round(L / 0.34);
    addBody(m, (pb) => {
      // end posts on each bank
      for (const s of [-1, 1]) for (const z of [-W / 2 - 0.05, W / 2 + 0.05]) post(pb, (s * L) / 2, z, y0 + 1.2, 0.12, shade(wood, -0.12));
      for (let i = 0; i < n; i++) {
        const x = -L / 2 + (L * (i + 0.5)) / n;
        if (rng.chance(0.06) && i > 1 && i < n - 2) continue; // a missing plank, for nerves
        const c = vary(rng, wood, 0.1);
        cube(pb, [0.22, 0.04, W + rng.range(-0.06, 0.06)], [x, yAt(x) - 0.02, rng.range(-0.02, 0.02)], c, { rot: [0, rng.range(-0.06, 0.06), 0], skip: ['ny', 'px', 'nx'] });
      }
      // foot ropes and hand ropes in segments following the sag, with vertical ties
      const seg = 6;
      for (const z of [-W / 2, W / 2]) {
        for (let i = 0; i < seg; i++) {
          const x0 = -L / 2 + (L * i) / seg;
          const x1 = -L / 2 + (L * (i + 1)) / seg;
          cord(pb, [x0, yAt(x0) - 0.03, z], [x1, yAt(x1) - 0.03, z], PAL.rope, 0.03);
          const h0 = i === 0 ? y0 + 1.15 : yAt(x0) + 0.95;
          const h1 = i === seg - 1 ? y0 + 1.15 : yAt(x1) + 0.95;
          cord(pb, [x0, h0, z], [x1, h1, z], PAL.rope, 0.03);
          if (i > 0) cord(pb, [x0, yAt(x0) - 0.03, z], [x0, h0, z], shade(PAL.rope, -0.1), 0.02);
        }
      }
    });
    // walkable: short level floor boxes that follow the sag
    const cols = Math.max(2, Math.ceil(L / 1.5));
    for (let i = 0; i < cols; i++) {
      const x0 = -L / 2 + (L * i) / cols;
      const x1 = -L / 2 + (L * (i + 1)) / cols;
      const y = (yAt(x0) + yAt(x1)) / 2;
      colMinMax(m, [x0, y - 0.08, -W / 2], [x1, y, W / 2], 'floor');
    }
    m.anchor('start', [-L / 2, y0, 0]);
    m.anchor('end', [L / 2, y0, 0]);
    return { material: 'wood', breakable: false, walkable: true, sway: true, deck_end_height_m: +y0.toFixed(2), length_m: L, sag_m: +sag.toFixed(2), deck_width_m: W, footprint_m: [L, W + 0.2] };
  },
});

const plankBridge = prop<{ length: number }>({
  id: 'prop_yard_plank_footbridge',
  name: 'Plank footbridge',
  category: CAT,
  tags: ['walkable', 'bridge'],
  make(o, rng, m) {
    const L = num(o.length, 4, 2, 6);
    const W = 1.2;
    const h = 0.35;
    const wood = woodTone(rng, true);
    addBody(m, (pb) => {
      for (const z of [-W / 2 + 0.1, W / 2 - 0.1]) cube(pb, [L + 0.3, 0.2, 0.14], [0, h - 0.14, z], shade(wood, -0.2));
      const n = Math.round(L / 0.3);
      for (let i = 0; i < n; i++) cube(pb, [L / n - 0.02, 0.05, W], [-L / 2 + (L * (i + 0.5)) / n, h - 0.015, 0], vary(rng, wood, 0.08), { skip: ['ny'] });
      for (const x of [-L / 2, 0, L / 2]) block(pb, [0.08, 1.0, 0.08], [x, h + 0.45, W / 2 + 0.02], shade(wood, -0.1));
      cube(pb, [L + 0.08, 0.08, 0.08], [0, h + 0.95, W / 2 + 0.02], wood);
      for (const s of [-1, 1]) block(pb, [0.4, h - 0.1, W + 0.2], [(s * L) / 2, (h - 0.1) / 2, 0], vary(rng, PAL.stoneGrey, 0.05));
    });
    colMinMax(m, [-L / 2, 0, -W / 2], [L / 2, h, W / 2], 'floor');
    m.anchor('start', [-L / 2, h, 0]);
    m.anchor('end', [L / 2, h, 0]);
    return { material: 'wood', breakable: false, walkable: true, deck_height_m: h, footprint_m: [L + 0.4, W + 0.2] };
  },
});

/** Piles under a deck. */
function piles(pb: PartBuilder, xs: number[], zs: number[], top: number, depth: number, c: number): void {
  for (const x of xs) for (const z of zs) tube(pb, 0.11, top + depth, 6, [x, (top - depth) / 2, z], c, { top: false, bottom: false });
}

const dock = prop<{ length: number; width: number; height: number }>({
  id: 'prop_yard_dock_segment',
  name: 'Dock segment on piles',
  category: CAT,
  tags: ['walkable', 'water', 'generator'],
  budget: { tris: 800, reason: 'Generator: planks and piles scale with size.' },
  make(o, rng, m) {
    const L = num(o.length, 4, 2, 8);
    const W = num(o.width, 3, 1.5, 5);
    const h = num(o.height, 0.8, 0.3, 2);
    const wood = woodTone(rng, true);
    addBody(m, (pb) => {
      const n = Math.round(L / 0.25);
      for (let i = 0; i < n; i++) cube(pb, [L / n - 0.015, 0.06, W], [-L / 2 + (L * (i + 0.5)) / n, h - 0.03, 0], vary(rng, wood, 0.08), { skip: ['ny'] });
      for (const z of [-W / 2 + 0.15, W / 2 - 0.15]) cube(pb, [L, 0.2, 0.12], [0, h - 0.16, z], shade(wood, -0.25), { skip: ['py'] });
      const px = [];
      for (let x = -L / 2 + 0.2; x <= L / 2 - 0.1; x += 2) px.push(x);
      piles(pb, px, [-W / 2 + 0.15, W / 2 - 0.15], h - 0.06, 1.0, shade(wood, -0.2));
      // a bollard and a coil of rope
      tube(pb, 0.09, 0.3, 6, [L / 2 - 0.3, h + 0.15, -W / 2 + 0.2], PAL.ironDark, { capColor: PAL.iron });
      tube(pb, 0.18, 0.08, 7, [L / 2 - 0.8, h + 0.04, -W / 2 + 0.3], PAL.rope, { capColor: shade(PAL.rope, -0.3) });
    });
    colMinMax(m, [-L / 2, h - 0.25, -W / 2], [L / 2, h, W / 2], 'floor');
    m.anchor('start', [-L / 2, h, 0]);
    m.anchor('end', [L / 2, h, 0]);
    m.anchor('mooring', [L / 2 - 0.3, h + 0.25, -W / 2 + 0.2]);
    return { material: 'wood', breakable: false, walkable: true, deck_height_m: h, piles_below_m: 1.0, length_m: L, footprint_m: [L, W] };
  },
});

const jetty = prop<{ length: number; end: boolean }>({
  id: 'prop_yard_jetty_segment',
  name: 'Jetty segment (narrow, optional end with ladder)',
  category: CAT,
  tags: ['walkable', 'water', 'generator', 'climbable'],
  budget: { tris: 800, reason: 'Generator: planks and piles scale with length.' },
  variants: [{ id: 'end', name: 'End piece with ladder and post', options: { end: true } }],
  make(o, rng, m) {
    const L = num(o.length, 4, 2, 8);
    const W = 1.4;
    const h = 0.8;
    const wood = woodTone(rng, true);
    addBody(m, (pb) => {
      const n = Math.round(L / 0.25);
      for (let i = 0; i < n; i++) cube(pb, [L / n - 0.015, 0.05, W + rng.range(-0.05, 0.05)], [-L / 2 + (L * (i + 0.5)) / n, h - 0.025, 0], vary(rng, wood, 0.08), { skip: ['ny'] });
      for (const z of [-W / 2 + 0.1, W / 2 - 0.1]) cube(pb, [L, 0.16, 0.1], [0, h - 0.13, z], shade(wood, -0.25), { skip: ['py'] });
      const px = [];
      for (let x = -L / 2 + 0.15; x <= L / 2 - 0.1; x += 2) px.push(x);
      if (o.end) px.push(L / 2 - 0.05);
      piles(pb, px, [-W / 2 + 0.1, W / 2 - 0.1], h + (o.end ? 0.5 : -0.05), 1.0, shade(wood, -0.2));
      if (o.end) {
        // ladder down the end face
        for (const z of [-0.22, 0.22]) cube(pb, [0.05, 1.6, 0.05], [L / 2 + 0.05, h - 0.75, z], shade(wood, -0.1));
        for (let i = 0; i < 5; i++) cube(pb, [0.04, 0.04, 0.44], [L / 2 + 0.05, h - 0.15 - i * 0.3, 0], shade(wood, -0.15), { skip: ['pz', 'nz'] });
        tube(pb, 0.22, 0.05, 8, [L / 2 - 0.5, h + 0.025, W / 2 - 0.35], PAL.rope, { capColor: shade(PAL.rope, -0.3) });
      }
    });
    colMinMax(m, [-L / 2, h - 0.2, -W / 2], [L / 2, h, W / 2], 'floor');
    if (o.end) {
      colMinMax(m, [L / 2 + 0.02, h - 1.55, -0.25], [L / 2 + 0.08, h, 0.25], 'ladder');
      m.anchor('ladder_1_bottom', [L / 2 + 0.3, h - 1.55, 0]);
      m.anchor('ladder_1_top', [L / 2 - 0.3, h, 0]);
      m.anchor('mooring', [L / 2 - 0.05, h + 0.45, W / 2 - 0.1]);
    }
    m.anchor('start', [-L / 2, h, 0]);
    m.anchor('end', [L / 2, h, 0]);
    return { material: 'wood', breakable: false, walkable: true, deck_height_m: h, interact: o.end ? 'use' : undefined, footprint_m: [L, W] };
  },
});

export const yardEntries: KitEntry<any>[] = [headstone, woodCross, openGrave, coffin, cairn, trailMarker, milePost, ropeBridge, plankBridge, dock, jetty];
