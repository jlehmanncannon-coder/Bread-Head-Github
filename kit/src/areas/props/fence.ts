import { PAL, shade } from '../../core';
import type { KitEntry, ModelBuilder, PartBuilder, Rng } from '../../core';
import { post } from './bits';
import { PP, addBody, addPart, bar, block, colMinMax, cube, num, prop, tube, vary, woodTone } from './util';

/**
 * Fences and boundaries. Every fence generator runs along X from -length/2 to +length/2,
 * with anchors `start` and `end` on the ground at each end so runs can be chained.
 */
const CAT = 'prop/fence';

interface FenceOpts {
  length: number;
  height: number;
}

function ends(m: ModelBuilder, len: number): void {
  m.anchor('start', [-len / 2, 0, 0]);
  m.anchor('end', [len / 2, 0, 0]);
}

/** Positions of posts spaced at most `span` apart along a run of `len`. */
function postXs(len: number, span: number): number[] {
  const n = Math.max(1, Math.ceil(len / span - 1e-6));
  const xs: number[] = [];
  for (let i = 0; i <= n; i++) xs.push(-len / 2 + (len * i) / n);
  return xs;
}

/** A pointed picket (or iron spike) top: two triangles front and back and two sloped quads. 6 triangles. */
function point(pb: PartBuilder, x: number, y: number, z: number, w: number, h: number, d: number, color: number): void {
  const l = x - w / 2, r = x + w / 2, f = z - d / 2, b = z + d / 2, t = y + h;
  pb.tri([r, y, f], [l, y, f], [x, t, f], color);
  pb.tri([l, y, b], [r, y, b], [x, t, b], color);
  pb.quad([l, y, f], [l, y, b], [x, t, b], [x, t, f], shade(color, 0.08));
  pb.quad([r, y, b], [r, y, f], [x, t, f], [x, t, b], shade(color, -0.08));
}

// ---------------------------------------------------------------------------------------------

const postRail = prop<FenceOpts & { rails: number }>({
  id: 'prop_fence_post_rail',
  name: 'Post-and-rail fence (generator)',
  category: CAT,
  tags: ['fence', 'generator'],
  budget: { tris: 800, reason: 'Generator: posts and rails scale with length.' },
  variants: [
    { id: 'short', name: '2.4 m', options: { length: 2.4 } },
    { id: 'long', name: '12 m, two rails', options: { length: 12, rails: 2 } },
  ],
  make(o, rng, m) {
    const len = num(o.length, 6, 1, 24);
    const h = num(o.height, 1.25, 0.6, 2);
    const rails = Math.round(num(o.rails, 3, 1, 5));
    const wood = woodTone(rng, true);
    const xs = postXs(len, 2.5);
    addBody(m, (pb) => {
      for (const x of xs) post(pb, x + rng.range(-0.02, 0.02), 0, h + rng.range(0, 0.08), 0.12, vary(rng, shade(wood, -0.1), 0.06));
      for (let i = 0; i < xs.length - 1; i++) {
        for (let r = 0; r < rails; r++) {
          const y = h - 0.12 - r * ((h - 0.35) / Math.max(1, rails - 1));
          const sag = rng.range(-0.03, 0.03);
          bar(pb, [xs[i]!, y, -0.08], [xs[i + 1]!, y + sag, -0.08], 0.04, 0.11, vary(rng, wood, 0.06), ['px', 'nx']);
        }
      }
    });
    ends(m, len);
    colMinMax(m, [-len / 2, 0, -0.1], [len / 2, h, 0.06], 'prop');
    return { material: 'wood', breakable: true, destructible_hits: 6, bullet_stop: false, length_m: len, height_m: h, footprint_m: [len, 0.16] };
  },
});

const picket = prop<FenceOpts & { paint: number }>({
  id: 'prop_fence_picket',
  name: 'Picket fence (generator)',
  category: CAT,
  tags: ['fence', 'generator'],
  budget: { tris: 800, reason: 'Generator: one pointed picket per 0.16 m.' },
  variants: [{ id: 'weathered', name: 'Unpainted, weathered', options: { paint: PAL.woodWeathered } }],
  make(o, rng, m) {
    const len = num(o.length, 3, 0.6, 5);
    const h = num(o.height, 1.0, 0.6, 1.4);
    const paint = vary(rng, o.paint ?? PAL.paintWhite, 0.03);
    const xs = postXs(len, 2.5);
    const n = Math.floor(len / 0.16);
    addBody(m, (pb) => {
      for (const x of xs) {
        block(pb, [0.1, h + 0.06, 0.1], [x, (h + 0.06) / 2, 0.04], shade(paint, -0.08), { top: shade(paint, -0.2) });
      }
      for (const y of [0.25, h - 0.28]) cube(pb, [len, 0.08, 0.04], [0, y, 0.04], shade(paint, -0.12), { skip: ['px', 'nx'] });
      for (let i = 0; i < n; i++) {
        const x = -len / 2 + (len * (i + 0.5)) / n;
        if (xs.some((px) => Math.abs(px - x) < 0.08)) continue;
        const c = vary(rng, paint, 0.03);
        const ph = h - 0.1 + rng.range(-0.02, 0.02);
        cube(pb, [0.085, ph, 0.022], [x, ph / 2 + 0.03, -0.011], c, { skip: ['ny', 'py'] });
        point(pb, x, ph + 0.03, -0.011, 0.085, 0.08, 0.022, c);
      }
    });
    ends(m, len);
    colMinMax(m, [-len / 2, 0, -0.05], [len / 2, h, 0.09], 'prop');
    return { material: 'wood', breakable: true, destructible_hits: 3, bullet_stop: false, length_m: len, height_m: h, footprint_m: [len, 0.14] };
  },
});

const splitRail = prop<FenceOpts>({
  id: 'prop_fence_split_rail',
  name: 'Split-rail zigzag fence (generator)',
  category: CAT,
  tags: ['fence', 'generator'],
  budget: { tris: 800, reason: 'Generator: zigzag sections scale with length.' },
  make(o, rng, m) {
    const len = num(o.length, 9, 2, 20);
    const rails = 4;
    const wood = woodTone(rng, true);
    const sections = Math.max(1, Math.round(len / 2.6));
    const zz = 0.38;
    const pts: [number, number][] = [];
    for (let i = 0; i <= sections; i++) pts.push([-len / 2 + (len * i) / sections, i % 2 ? zz : -zz]);
    addBody(m, (pb) => {
      for (let i = 0; i < sections; i++) {
        const [x0, z0] = pts[i]!;
        const [x1, z1] = pts[i + 1]!;
        for (let r = 0; r < rails; r++) {
          // rails interleave at the corners: odd sections sit a half step higher
          const y = 0.12 + r * 0.24 + (i % 2) * 0.12;
          const ext = 0.18;
          const dx = (x1 - x0), dz = (z1 - z0);
          const l = Math.hypot(dx, dz);
          const ux = dx / l, uz = dz / l;
          bar(pb, [x0 - ux * ext, y + rng.range(-0.02, 0.02), z0 - uz * ext], [x1 + ux * ext, y + rng.range(-0.02, 0.02), z1 + uz * ext], 0.1, 0.1, vary(rng, wood, 0.08));
        }
      }
      // stake pairs at alternate corners lock the stack
      for (let i = 1; i < pts.length - 1; i += 2) {
        const [x, z] = pts[i]!;
        bar(pb, [x - 0.15, 0, z], [x + 0.05, 1.2, z], 0.06, 0.06, shade(wood, -0.15));
        bar(pb, [x + 0.15, 0, z], [x - 0.05, 1.2, z], 0.06, 0.06, shade(wood, -0.15));
      }
    });
    for (let i = 0; i < sections; i++) {
      const [x0, z0] = pts[i]!;
      const [x1, z1] = pts[i + 1]!;
      const l = Math.hypot(x1 - x0, z1 - z0);
      m.collider([(x0 + x1) / 2, 0.6, (z0 + z1) / 2], [l, 1.2, 0.12], 'prop', Math.atan2(-(z1 - z0), x1 - x0));
    }
    ends(m, len);
    return { material: 'wood', breakable: true, destructible_hits: 8, bullet_stop: false, length_m: len, height_m: 1.1, footprint_m: [len, zz * 2 + 0.2] };
  },
});

const barbed = prop<FenceOpts>({
  id: 'prop_fence_barbed_wire',
  name: 'Barbed-wire fence (generator)',
  category: CAT,
  tags: ['fence', 'generator', 'hazard'],
  budget: { tris: 800, reason: 'Generator: posts, three strands and barbs scale with length.' },
  make(o, rng, m) {
    const len = num(o.length, 9, 2, 10);
    const h = num(o.height, 1.2, 0.8, 1.6);
    const wood = woodTone(rng, true);
    const xs = postXs(len, 3.2);
    const wire = PAL.ironDark;
    addBody(m, (pb) => {
      for (const x of xs) {
        const lean = rng.range(-0.05, 0.05);
        bar(pb, [x, 0, 0], [x + lean, h + 0.05, 0], 0.1, 0.1, vary(rng, shade(wood, -0.1), 0.08));
      }
      for (const y of [h - 0.08, h - 0.4, h - 0.72]) {
        for (let i = 0; i < xs.length - 1; i++) {
          const sag = -0.03;
          const xa = xs[i]!, xb = xs[i + 1]!;
          const xm = (xa + xb) / 2;
          bar(pb, [xa, y, -0.055], [xm, y + sag, -0.055], 0.012, 0.012, wire, ['px', 'nx', 'pz']);
          bar(pb, [xm, y + sag, -0.055], [xb, y, -0.055], 0.012, 0.012, wire, ['px', 'nx', 'pz']);
          // barbs: little crosses every 0.5 m
          for (let b = xa + 0.25; b < xb - 0.1; b += 0.5) {
            const t = Math.abs(b - xm) / ((xb - xa) / 2);
            const yy = y + sag * (1 - t);
            cube(pb, [0.06, 0.012, 0.012], [b, yy, -0.06], wire, { rot: [0, 0, 0.785], skip: ['px', 'nx', 'pz', 'ny'] });
            cube(pb, [0.06, 0.012, 0.012], [b, yy, -0.06], wire, { rot: [0, 0, -0.785], skip: ['px', 'nx', 'pz', 'ny'] });
          }
        }
      }
    });
    ends(m, len);
    colMinMax(m, [-len / 2, 0, -0.08], [len / 2, h, 0.06], 'prop');
    return { material: 'metal', breakable: false, bullet_stop: false, hazard: 'barbed', snag_damage: 'light', length_m: len, height_m: h, footprint_m: [len, 0.14] };
  },
});

const plankCorral = prop<FenceOpts>({
  id: 'prop_fence_plank_corral',
  name: 'Plank corral fence (generator)',
  category: CAT,
  tags: ['fence', 'generator', 'cover'],
  budget: { tris: 800, reason: 'Generator: posts and boards scale with length.' },
  make(o, rng, m) {
    const len = num(o.length, 6, 1, 20);
    const h = num(o.height, 1.6, 1, 2.2);
    const wood = woodTone(rng);
    const xs = postXs(len, 2.4);
    addBody(m, (pb) => {
      for (const x of xs) post(pb, x, 0.02, h + 0.1, 0.16, vary(rng, shade(wood, -0.12), 0.05));
      const boards = 4;
      for (let i = 0; i < xs.length - 1; i++) {
        for (let b = 0; b < boards; b++) {
          const y = h - 0.13 - b * ((h - 0.3) / (boards - 1));
          cube(pb, [xs[i + 1]! - xs[i]! + 0.1, 0.2, 0.035], [(xs[i]! + xs[i + 1]!) / 2, y + rng.range(-0.015, 0.015), -0.1], vary(rng, wood, 0.07), {
            rot: [0, 0, rng.range(-0.012, 0.012)],
          });
        }
      }
    });
    ends(m, len);
    colMinMax(m, [-len / 2, 0, -0.12], [len / 2, h, 0.1], 'cover_high');
    return { material: 'wood', breakable: true, destructible_hits: 12, cover_height_m: h, bullet_stop: false, length_m: len, height_m: h, footprint_m: [len, 0.22] };
  },
});

const stoneWall = prop<FenceOpts>({
  id: 'prop_fence_stone_wall',
  name: 'Dry-stone wall (generator)',
  category: CAT,
  tags: ['fence', 'generator', 'cover'],
  budget: { tris: 800, reason: 'Generator: one block per stone.' },
  variants: [{ id: 'short', name: '2 m', options: { length: 2 } }],
  make(o, rng, m) {
    const len = num(o.length, 4, 1, 4.5);
    const h = num(o.height, 0.95, 0.4, 1.3);
    const base = vary(rng, PAL.stoneGrey, 0.04);
    const d = 0.55;
    addBody(m, (pb) => {
      // core with sloping faces, then a skin of stones on the front, back and top
      block(pb, [len - 0.04, h - 0.1, d - 0.12], [0, (h - 0.1) / 2, 0], shade(base, -0.25));
      const courses = Math.max(2, Math.round((h - 0.12) / 0.22));
      const ch = (h - 0.12) / courses;
      for (let c = 0; c < courses; c++) {
        let x = -len / 2 + (c % 2 ? -0.1 : 0);
        while (x < len / 2 - 0.05) {
          const w = rng.range(0.3, 0.55);
          const x1 = Math.min(len / 2, x + w);
          const x0 = Math.max(-len / 2, x);
          if (x1 - x0 > 0.06) {
            const col = vary(rng, rng.pick([PAL.stoneGrey, PAL.stoneLight, PAL.stoneGrey]), 0.08);
            const dd = d - c * 0.04;
            cube(pb, [x1 - x0 - 0.02, ch - 0.02, dd], [(x0 + x1) / 2, c * ch + ch / 2, rng.range(-0.015, 0.015)], col, { skip: ['ny'], top: shade(col, 0.06) });
          }
          x += w;
        }
      }
      // capstones set on edge
      let x = -len / 2;
      while (x < len / 2 - 0.05) {
        const w = Math.min(rng.range(0.14, 0.22), len / 2 - x);
        const col = vary(rng, PAL.stoneLight, 0.08);
        cube(pb, [w - 0.02, 0.14, d - 0.16], [x + w / 2, h - 0.07, 0], col, { skip: ['ny'], rot: [0, 0, rng.range(-0.15, 0.15)] });
        x += w;
      }
    });
    ends(m, len);
    colMinMax(m, [-len / 2, 0, -d / 2], [len / 2, h, d / 2], h < 1.3 ? 'cover_low' : 'cover_high');
    return { material: 'stone', breakable: false, bullet_stop: true, length_m: len, height_m: h, footprint_m: [len, d] };
  },
});

const brush = prop<FenceOpts>({
  id: 'prop_fence_brush',
  name: 'Brush fence (dead branches between stakes)',
  category: CAT,
  tags: ['fence', 'generator', 'concealment'],
  budget: { tris: 800, reason: 'Generator: branch count scales with length.' },
  make(o, rng, m) {
    const len = num(o.length, 5, 1, 7);
    const h = num(o.height, 1.1, 0.6, 1.6);
    const wood = vary(rng, PAL.woodGrey, 0.05);
    addBody(m, (pb) => {
      for (const x of postXs(len, 1.6)) {
        for (const z of [-0.22, 0.22]) bar(pb, [x, 0, z], [x + rng.range(-0.06, 0.06), h + 0.15, z * 0.7], 0.06, 0.06, shade(wood, -0.15));
      }
      const n = Math.round(len * 6);
      for (let i = 0; i < n; i++) {
        const x = rng.range(-len / 2, len / 2);
        const l = rng.range(0.8, 1.6);
        const a = rng.range(-0.5, 0.5);
        const y = rng.range(0.1, h - 0.1);
        const z = rng.range(-0.16, 0.16);
        const xa = Math.max(-len / 2, x - (Math.cos(a) * l) / 2);
        const xb = Math.min(len / 2, x + (Math.cos(a) * l) / 2);
        const c = vary(rng, rng.pick([PAL.woodGrey, PAL.woodWeathered, PAL.woodDark]), 0.08);
        bar(pb, [xa, Math.max(0.03, y - (Math.sin(a) * l) / 2), z], [xb, Math.min(h, y + (Math.sin(a) * l) / 2), z + rng.range(-0.1, 0.1)], 0.045, 0.045, c, ['px', 'nx']);
        if (i % 3 === 0) {
          // a twig fork
          const tx = (xa + xb) / 2;
          bar(pb, [tx, y, z], [tx + rng.range(-0.25, 0.25), Math.min(h + 0.1, y + rng.range(0.15, 0.3)), z + rng.range(-0.1, 0.1)], 0.025, 0.025, c, ['px', 'nx']);
        }
      }
      // a few dry leaves clinging on
      for (let i = 0; i < Math.round(len); i++) {
        cube(pb, [0.16, 0.1, 0.12], [rng.range(-len / 2 + 0.2, len / 2 - 0.2), rng.range(0.3, h), rng.range(-0.15, 0.15)], vary(rng, rng.pick([PAL.woodWarm, PAL.rust, PP.leafDark]), 0.1), { rot: [rng.range(0, 1), rng.range(0, 1), 0] });
      }
    });
    ends(m, len);
    colMinMax(m, [-len / 2, 0, -0.25], [len / 2, h, 0.25], 'prop');
    return { material: 'wood', breakable: true, destructible_hits: 4, bullet_stop: false, concealment: true, length_m: len, height_m: h, footprint_m: [len, 0.5] };
  },
});

const cemetery = prop<FenceOpts>({
  id: 'prop_fence_cemetery_iron',
  name: 'Cemetery iron fence (generator)',
  category: CAT,
  tags: ['fence', 'generator', 'graveyard'],
  budget: { tris: 800, reason: 'Generator: one spiked bar per 0.14 m.' },
  make(o, rng, m) {
    const len = num(o.length, 3, 0.8, 5);
    const h = num(o.height, 1.1, 0.6, 1.6);
    const iron = vary(rng, PAL.ironDark, 0.04);
    const kerb = vary(rng, PAL.stoneLight, 0.04);
    const xs = postXs(len, 2.6);
    const kh = 0.22;
    addBody(m, (pb) => {
      block(pb, [len, kh, 0.26], [0, kh / 2, 0], kerb, { top: shade(kerb, 0.06) });
      for (const x of xs) {
        block(pb, [0.09, h + 0.1 - kh, 0.09], [x, kh + (h + 0.1 - kh) / 2, 0], iron, { skip: ['py'] });
        tube(pb, 0.07, 0.1, 4, [x, h + 0.15, 0], shade(iron, 0.15), { radiusTop: 0, phase: Math.PI / 4 });
      }
      for (const y of [kh + 0.1, h - 0.12]) cube(pb, [len, 0.035, 0.035], [0, y, 0], iron, { skip: ['px', 'nx'] });
      const n = Math.floor(len / 0.14);
      for (let i = 0; i < n; i++) {
        const x = -len / 2 + (len * (i + 0.5)) / n;
        if (xs.some((px) => Math.abs(px - x) < 0.07)) continue;
        cube(pb, [0.022, h - kh, 0.022], [x, kh + (h - kh) / 2, 0], iron, { skip: ['ny', 'py'] });
        point(pb, x, h, 0, 0.05, 0.09, 0.022, shade(iron, 0.1));
      }
    });
    ends(m, len);
    colMinMax(m, [-len / 2, 0, -0.13], [len / 2, h, 0.13], 'prop');
    return { material: 'metal', breakable: false, bullet_stop: false, length_m: len, height_m: h, footprint_m: [len, 0.26] };
  },
});

// ---------------------------------------------------------------------------------------------

export type GateStyle = 'rail' | 'picket' | 'plank' | 'iron';

/** Draw one gate leaf of width w, hinged at x=0 and opening along +X, into pb. */
function gateLeaf(pb: PartBuilder, style: GateStyle, w: number, h: number, rng: Rng, c: number): void {
  if (style === 'iron') {
    for (const y of [0.15, h - 0.1]) cube(pb, [w, 0.035, 0.035], [w / 2, y, 0], c);
    const n = Math.max(2, Math.floor(w / 0.16));
    for (let i = 0; i <= n; i++) {
      const x = 0.03 + ((w - 0.06) * i) / n;
      cube(pb, [0.022, h - 0.1, 0.022], [x, 0.1 + (h - 0.1) / 2, 0], c, { skip: ['py', 'ny'] });
      point(pb, x, h, 0, 0.05, 0.09, 0.022, shade(c, 0.1));
    }
    return;
  }
  if (style === 'picket') {
    for (const y of [0.25, h - 0.3]) cube(pb, [w, 0.08, 0.04], [w / 2, y, 0.03], shade(c, -0.12));
    bar(pb, [0.06, 0.25, 0.03], [w - 0.06, h - 0.3, 0.03], 0.035, 0.07, shade(c, -0.12));
    const n = Math.max(2, Math.floor(w / 0.16));
    for (let i = 0; i < n; i++) {
      const x = (w * (i + 0.5)) / n;
      cube(pb, [0.085, h - 0.1, 0.022], [x, (h - 0.1) / 2 + 0.03, -0.011], c, { skip: ['ny', 'py'] });
      point(pb, x, h - 0.07, -0.011, 0.085, 0.08, 0.022, c);
    }
    return;
  }
  // rail and plank: a framed gate with a diagonal brace
  cube(pb, [0.09, h, 0.07], [0.045, h / 2, 0], shade(c, -0.08));
  cube(pb, [0.09, h, 0.07], [w - 0.045, h / 2, 0], shade(c, -0.08));
  const boards = style === 'plank' ? 5 : 3;
  for (let b = 0; b < boards; b++) {
    const y = 0.12 + (b * (h - 0.24)) / (boards - 1);
    cube(pb, [w, style === 'plank' ? 0.22 : 0.11, 0.04], [w / 2, y, -0.045], vary(rng, c, 0.05));
  }
  bar(pb, [0.09, 0.15, -0.075], [w - 0.09, h - 0.12, -0.075], 0.03, 0.1, shade(c, -0.1));
}

const gate = prop<{ style: GateStyle; width: number; double: boolean; openRad: number }>({
  id: 'prop_fence_gate',
  name: 'Gate with hinged leaves (rail, picket, plank, iron)',
  category: CAT,
  tags: ['fence', 'gate', 'interactable'],
  variants: [
    { id: 'picket', name: 'Picket gate', options: { style: 'picket', width: 1.1 } },
    { id: 'plank_double', name: 'Double plank gate', options: { style: 'plank', double: true, width: 3.6 } },
    { id: 'iron', name: 'Cemetery iron gate', options: { style: 'iron', double: true, width: 2.0 } },
    { id: 'open', name: 'Rail gate, open', options: { openRad: 1.3 } },
  ],
  make(o, rng, m) {
    const style: GateStyle = o.style ?? 'rail';
    const w = num(o.width, style === 'picket' ? 1.1 : 3.0, 0.8, 5);
    const dbl = o.double ?? false;
    const h = style === 'iron' ? 1.2 : style === 'picket' ? 1.0 : 1.35;
    const c = style === 'iron' ? vary(rng, PAL.ironDark, 0.04) : style === 'picket' ? vary(rng, PAL.paintWhite, 0.03) : woodTone(rng, style === 'rail');
    const postC = style === 'iron' ? vary(rng, PAL.stoneLight, 0.04) : shade(c, -0.15);
    const pw = style === 'iron' ? 0.3 : 0.16;
    const ph = h + (style === 'iron' ? 0.25 : 0.2);
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        block(pb, [pw, ph, pw], [s * (w / 2 + pw / 2), ph / 2, 0], postC, { top: shade(postC, -0.15) });
        if (style === 'iron') block(pb, [pw + 0.06, 0.08, pw + 0.06], [s * (w / 2 + pw / 2), ph + 0.04, 0], shade(postC, 0.08));
      }
    });
    const leafW = dbl ? w / 2 - 0.02 : w - 0.04;
    const open = o.openRad ?? 0;
    const g1 = addPart(m, dbl ? 'gate_l' : 'gate', [-w / 2 + 0.01, 0.05, 0], (pb) => gateLeaf(pb, style, leafW, h - 0.05, rng, c));
    g1.rotation.y = open;
    if (dbl) {
      const g2 = addPart(m, 'gate_r', [w / 2 - 0.01, 0.05, 0], (pb) => {
        pb.push([0, 0, 0], [0, Math.PI, 0]);
        gateLeaf(pb, style, leafW, h - 0.05, rng, c);
        pb.pop();
      });
      g2.rotation.y = -open;
    }
    m.anchor('through', [0, 0, 0]);
    for (const s of [-1, 1]) colMinMax(m, [s * (w / 2 + pw / 2) - pw / 2, 0, -pw / 2], [s * (w / 2 + pw / 2) + pw / 2, ph, pw / 2], 'prop', style === 'iron' ? 'stone' : 'wood');
    if (open === 0) colMinMax(m, [-w / 2, 0, -0.1], [w / 2, h, 0.1], 'door');
    return {
      material: style === 'iron' ? 'metal' : 'wood',
      breakable: style !== 'iron',
      interact: 'open',
      style,
      leaves: dbl ? ['gate_l', 'gate_r'] : ['gate'],
      hinge_axis: 'y',
      open_rad: 1.5,
      note: 'gate_l opens with positive Y rotation, gate_r with negative; the door collider is for the closed state',
      opening_width_m: w,
      footprint_m: [w + 2 * pw, pw],
    };
  },
});

// ---------------------------------------------------------------------------------------------

const corral = prop<{ width: number; depth: number; radius: number; gateWidth: number }>({
  id: 'prop_fence_corral',
  name: 'Horse corral (generator: square or round, with gate)',
  category: CAT,
  tags: ['fence', 'generator', 'horse'],
  budget: { tris: 1200, reason: 'Generator: a whole paddock (up to 24 x 24 m or 15 m radius) with gate, as one mesh.' },
  variants: [
    { id: 'round', name: 'Round pen, 8 m radius', options: { radius: 8 } },
    { id: 'small', name: '8 x 6 m', options: { width: 8, depth: 6 } },
  ],
  make(o, rng, m) {
    const wood = woodTone(rng, true);
    const h = 1.5;
    const gw = num(o.gateWidth, 3, 2, 5);
    const pts: [number, number][] = [];
    const round = typeof o.radius === 'number';
    if (round) {
      const r = num(o.radius, 8, 3, 15);
      const n = Math.max(8, Math.round((2 * Math.PI * r) / 3.2));
      // the gate gap sits on the front (-Z) between the first and last post
      const half = Math.asin(Math.min(0.9, gw / 2 / r));
      for (let i = 0; i <= n; i++) {
        const a = -Math.PI / 2 + half + ((2 * Math.PI - 2 * half) * i) / n;
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
    } else {
      const w = num(o.width, 12, 4, 24);
      const d = num(o.depth, 12, 4, 24);
      const corners: [number, number][] = [
        [gw / 2, -d / 2],
        [w / 2, -d / 2],
        [w / 2, d / 2],
        [-w / 2, d / 2],
        [-w / 2, -d / 2],
        [-gw / 2, -d / 2],
      ];
      for (let i = 0; i < corners.length - 1; i++) {
        const [x0, z0] = corners[i]!;
        const [x1, z1] = corners[i + 1]!;
        const l = Math.hypot(x1 - x0, z1 - z0);
        const k = Math.max(1, Math.ceil(l / 3.2));
        for (let j = 0; j < k; j++) pts.push([x0 + ((x1 - x0) * j) / k, z0 + ((z1 - z0) * j) / k]);
      }
      pts.push(corners[corners.length - 1]!);
    }
    addBody(m, (pb) => {
      for (const [x, z] of pts) post(pb, x, z, h + 0.08, 0.14, vary(rng, shade(wood, -0.12), 0.05));
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, z0] = pts[i]!;
        const [x1, z1] = pts[i + 1]!;
        for (const y of [h - 0.1, h - 0.55, h - 1.0]) bar(pb, [x0, y, z0], [x1, y + rng.range(-0.03, 0.02), z1], 0.06, 0.11, vary(rng, wood, 0.06), ['px', 'nx']);
      }
    });
    // gate across the front gap, hinged on the left post
    const [gx0, gz0] = pts[pts.length - 1]!;
    const [gx1, gz1] = pts[0]!;
    const gl = Math.hypot(gx1 - gx0, gz1 - gz0);
    const g = addPart(m, 'gate', [gx0, 0.05, gz0], (pb) => gateLeaf(pb, 'rail', gl - 0.04, h - 0.1, rng, vary(rng, wood, 0.05)));
    g.rotation.y = Math.atan2(-(gz1 - gz0), gx1 - gx0);
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0] = pts[i]!;
      const [x1, z1] = pts[i + 1]!;
      m.collider([(x0 + x1) / 2, h / 2, (z0 + z1) / 2], [Math.hypot(x1 - x0, z1 - z0), h, 0.14], 'prop', Math.atan2(-(z1 - z0), x1 - x0));
    }
    m.collider([(gx0 + gx1) / 2, h / 2, (gz0 + gz1) / 2], [gl, h - 0.1, 0.12], 'door', Math.atan2(-(gz1 - gz0), gx1 - gx0));
    m.anchor('gate', [(gx0 + gx1) / 2, 0, (gz0 + gz1) / 2]);
    m.anchor('centre', [0, 0, 0]);
    m.anchor('tie_1', [pts[1]![0], h - 0.1, pts[1]![1]]);
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [x, z] of pts) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minZ = Math.min(minZ, z); maxZ = Math.max(maxZ, z);
    }
    return {
      material: 'wood',
      breakable: false,
      interact: ['open', 'tie_horse'],
      shape: round ? 'round' : 'rect',
      gate_part: 'gate',
      gate_open_rad: 1.5,
      gate_width_m: gl,
      footprint_m: [+(maxX - minX).toFixed(2), +(maxZ - minZ).toFixed(2)],
      capacity_horses: Math.max(1, Math.floor(((maxX - minX) * (maxZ - minZ)) / 18)),
    };
  },
});

const chute = prop<{ length: number }>({
  id: 'prop_fence_cattle_chute',
  name: 'Cattle chute with head gate',
  category: CAT,
  tags: ['fence', 'ranch', 'interactable'],
  budget: { tris: 500, reason: 'Two plank walls, walkway and head-gate part.' },
  make(o, rng, m) {
    const len = num(o.length, 4, 2, 8);
    const w = 0.8;
    const h = 1.6;
    const wood = woodTone(rng, true);
    const xs = postXs(len, 2);
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        for (const z of xs) post(pb, s * (w / 2 + 0.07), z, h + 0.15, 0.13, vary(rng, shade(wood, -0.12), 0.05));
        for (let b = 0; b < 5; b++) {
          const y = 0.2 + b * 0.32;
          cube(pb, [0.04, 0.2, len], [s * (w / 2 - 0.0), y, 0], vary(rng, wood, 0.06), { skip: ['pz', 'nz'] });
        }
      }
      // cross-ties over the top keep the walls from spreading
      for (const z of xs) cube(pb, [w + 0.3, 0.1, 0.1], [0, h + 0.2, z], shade(wood, -0.15));
      block(pb, [w - 0.06, 0.06, len], [0, 0.03, 0], vary(rng, PP.dirtDark, 0.05));
    });
    // head gate at the -Z end: two halves that close on the neck, modelled as one swinging frame
    addPart(m, 'head_gate', [-w / 2, 0.05, -len / 2 - 0.12], (pb) => {
      cube(pb, [0.08, h + 0.1, 0.08], [0.04, (h + 0.1) / 2, 0], PAL.iron);
      cube(pb, [0.08, h + 0.1, 0.08], [w - 0.04, (h + 0.1) / 2, 0], PAL.iron);
      for (const y of [0.3, 1.1, h]) cube(pb, [w, 0.08, 0.06], [w / 2, y, 0], PAL.iron);
      cube(pb, [0.06, 0.8, 0.06], [w / 2 - 0.11, 0.7, 0], PAL.iron);
      cube(pb, [0.06, 0.8, 0.06], [w / 2 + 0.11, 0.7, 0], PAL.iron);
    });
    m.anchor('entry', [0, 0, len / 2 + 0.5]);
    m.anchor('head', [0, 1.0, -len / 2 - 0.1]);
    for (const s of [-1, 1]) colMinMax(m, [s * (w / 2 + 0.07) - 0.07, 0, -len / 2 - 0.07], [s * (w / 2 + 0.07) + 0.07, h, len / 2 + 0.07], 'cover_high');
    colMinMax(m, [-w / 2, 0, -len / 2 - 0.16], [w / 2, h, -len / 2 - 0.08], 'door');
    return { material: 'wood', breakable: false, interact: 'use', head_gate_axis: 'y', footprint_m: [w + 0.3, len + 0.3] };
  },
});

export const fenceEntries: KitEntry<any>[] = [postRail, picket, splitRail, barbed, plankCorral, stoneWall, brush, cemetery, gate, corral, chute];
