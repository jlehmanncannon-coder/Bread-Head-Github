import { ModelBuilder, PAL, PartBuilder, Rng, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { RAIL_H, RAIL_X, RP, bar, boxF, endText, quadN, round3 } from './common';
import { TIE_LEN, layTrack, straightPath } from './track';

/**
 * Bridges and tunnels. Origin on the ground (gorge floor / foundation) under the middle of the
 * span; the track runs along -Z. `meta.rail_head_y_m` gives the rail-head height above the origin,
 * and anchors `rail_start` (at +Z) / `rail_end` (at -Z) sit on the rail head at the two ends, ready
 * to meet a track piece's anchors.
 */

/** Open-deck bridge track: real tie boxes (seen from below) and rails at deckY (tie bottom). */
function deckTrack(pb: PartBuilder, len: number, deckY: number, spacing = 0.8, tieCol: number = RP.tie): number {
  const n = Math.floor(len / spacing);
  const tieH = 0.2;
  for (let k = 0; k < n; k++) {
    const z = -len / 2 + (k + 0.5) * (len / n);
    boxF(pb, [TIE_LEN + 0.4, tieH, 0.22], [0, deckY + tieH / 2, z], tieCol, ['-y']);
  }
  const top = deckY + tieH;
  // rails and inner guard timbers
  for (const s of [-1, 1]) {
    boxF(pb, [0.075, RAIL_H, len], [s * RAIL_X, top + RAIL_H / 2, 0], RP.railSteel, ['-y', '+z', '-z'], [shade(RP.railSteel, -0.3), shade(RP.railSteel, -0.3)]);
    boxF(pb, [0.16, 0.14, len], [s * (RAIL_X + 0.55), top + 0.07, 0], PAL.woodDark, ['-y', '+z', '-z']);
  }
  return top + RAIL_H;
}

function trackAnchors(m: ModelBuilder, len: number, railY: number): void {
  m.anchor('rail_start', [0, railY, len / 2], [0, Math.PI, 0]);
  m.anchor('rail_end', [0, railY, -len / 2]);
}

// ---------------------------------------------------------------------------------------------
// Timber trestle
// ---------------------------------------------------------------------------------------------
export interface TrestleOptions {
  length: number;
  height: number;
  /** Bent spacing in metres. */
  bay: number;
  weathered: boolean;
}

export const trestle: KitEntry<TrestleOptions> = {
  id: 'rail_trestle',
  name: 'Timber trestle (generator: length, height)',
  category: 'rail/structure',
  tags: ['bridge', 'generator', 'walkable'],
  variants: [
    { id: 'gorge', name: 'Tall gorge crossing (60 m x 24 m)', options: { length: 60, height: 24 } },
    { id: 'low', name: 'Low creek trestle', options: { length: 24, height: 5 } },
  ],
  build(o = {}, seed = 1) {
    const rng = new Rng(seed);
    const len = o.length ?? 36;
    const height = o.height ?? 12;
    const bay = o.bay ?? 4.8;
    const wood = o.weathered === false ? PAL.woodWarm : PAL.woodWeathered;
    const dark = shade(wood, -0.25);
    const m = new ModelBuilder('rail_trestle');
    const b = new PartBuilder();
    const capY = height; // top of the caps; stringers sit on them
    const stringerH = 0.45;
    const deckY = capY + stringerH;
    const nb = Math.max(2, Math.round(len / bay) + 1);
    const step = len / (nb - 1);
    const tiers = Math.max(1, Math.ceil(height / 6.5));
    // bents: two plumb posts plus two battered posts, caps, sills, X bracing per tier
    for (let i = 0; i < nb; i++) {
      const z = -len / 2 + i * step;
      const atEnd = i === 0 || i === nb - 1;
      const baseHalf = 1.4 + height * 0.12;
      const topHalf = 1.4;
      for (const s of [-1, 1]) {
        bar(b, [s * 0.55, 0, z], [s * 0.55, capY, z], 0.28, wood);
        bar(b, [s * baseHalf, 0, z], [s * topHalf, capY, z], 0.28, wood);
      }
      b.box([topHalf * 2 + 0.6, 0.3, 0.36], [0, capY - 0.15, z], dark); // cap
      boxF(b, [baseHalf * 2 + 0.8, 0.3, 0.4], [0, 0.15, z], dark, ['-y']); // sill / mud block
      for (let t = 0; t < tiers; t++) {
        const y0 = (height * t) / tiers + 0.3;
        const y1 = (height * (t + 1)) / tiers - 0.3;
        const hw0 = baseHalf + (topHalf - baseHalf) * (y0 / height);
        const hw1 = baseHalf + (topHalf - baseHalf) * (y1 / height);
        bar(b, [-hw0, y0, z + 0.2], [hw1, y1, z + 0.2], 0.12, dark, 0.22);
        bar(b, [hw0, y0, z - 0.2], [-hw1, y1, z - 0.2], 0.12, dark, 0.22);
        if (t > 0) b.box([hw0 * 2 + 0.3, 0.2, 0.16], [0, y0 - 0.3, z], dark); // girt
      }
      // longitudinal girts between bents at each tier
      if (i < nb - 1 && !atEnd && tiers > 1) {
        for (let t = 1; t < tiers; t++) {
          const y = (height * t) / tiers;
          for (const s of [-1, 1]) b.box([0.14, 0.18, step], [s * 0.55, y, z + step / 2], dark);
        }
      }
      m.collider([0, capY / 2, z], [baseHalf * 2, capY, 0.5], 'prop');
    }
    // stringers and the deck
    for (const x of [-RAIL_X, 0, RAIL_X]) b.box([0.3, stringerH, len + 0.4], [x, capY + stringerH / 2, 0], dark);
    const railY = deckTrack(b, len + 0.4, deckY, 0.8, RP.tie);
    // walkway planks and handrails along both sides (characters fight up here)
    const walkX = 1.75;
    for (const s of [-1, 1]) {
      boxF(b, [0.8, 0.06, len + 0.4], [s * walkX, deckY + 0.23, 0], PAL.woodGrey, ['-y']);
      for (let i = 0; i < nb; i++) b.box([0.1, 1.05, 0.1], [s * (walkX + 0.35), deckY + 0.75, -len / 2 + i * step], dark);
      b.box([0.08, 0.08, len + 0.4], [s * (walkX + 0.35), deckY + 1.25, 0], dark);
      m.collider([s * walkX, deckY + 0.2, 0], [0.8, 0.12, len + 0.4], 'floor');
      m.collider([s * (walkX + 0.35), deckY + 0.75, 0], [0.1, 1.05, len + 0.4], 'cover_low');
    }
    m.collider([0, deckY + 0.1, 0], [TIE_LEN + 0.4, 0.2, len + 0.4], 'floor');
    // a water barrel platform midway (fire precaution on timber bridges)
    const bz = rng.range(-len / 4, len / 4);
    b.box([1.0, 0.08, 1.2], [walkX + 0.9, deckY + 0.2, bz], PAL.woodGrey);
    b.prism(0.36, 0.8, 8, [walkX + 0.9, deckY + 0.64, bz], PAL.woodWarm, { capColor: RP.water });
    trackAnchors(m, len + 0.4, railY);
    m.anchor('barrel', [walkX + 0.9, deckY + 1.04, bz]);
    m.add(b.build('trestle'));
    return m.finish({
      kind: 'trestle',
      material: 'wood',
      length_m: round3(len + 0.4),
      height_m: height,
      rail_head_y_m: round3(railY),
      deck_y_m: round3(deckY + 0.2),
      bents: nb,
      walkway_x_m: walkX,
    });
  },
};

// ---------------------------------------------------------------------------------------------
// Iron truss bridge (through Pratt truss on stone abutments)
// ---------------------------------------------------------------------------------------------
export interface TrussOptions {
  span: number;
  /** Rail-head height above the riverbed. */
  clearance: number;
  bridgeName: string;
}

export const trussBridge: KitEntry<TrussOptions> = {
  id: 'rail_bridge_truss',
  name: 'Iron truss bridge (generator: span)',
  category: 'rail/structure',
  tags: ['bridge', 'generator', 'walkable'],
  variants: [{ id: 'long', name: '64 m span', options: { span: 64 } }],
  build(o = {}) {
    const span = o.span ?? 40;
    const clear = o.clearance ?? 7;
    const panels = Math.max(4, Math.round(span / 5));
    const pl = span / panels;
    const H = Math.min(8, 5 + span * 0.04);
    const tx = 2.7; // truss centre lines
    const iron = 0x5a6670;
    const ironD = shade(iron, -0.3);
    const m = new ModelBuilder('rail_bridge_truss');
    const b = new PartBuilder();
    const deckY = clear - 0.2 - RAIL_H;
    const botY = deckY - 0.5;
    // abutments
    for (const e of [-1, 1]) {
      const z = e * (span / 2 + 1.5);
      boxF(b, [8, botY, 3.2], [0, botY / 2, z], PAL.stoneGrey, ['-y'], [undefined, undefined, PAL.stoneLight]);
      boxF(b, [9, botY - 1, 1.2], [0, (botY - 1) / 2, z + e * 2.2], shade(PAL.stoneGrey, -0.1), ['-y']);
      m.collider([0, botY / 2, z], [8, botY, 3.2], 'wall');
    }
    // the trusses
    const nodes = (k: number, top: boolean): Vec3 => [0, top ? botY + H : botY, -span / 2 + k * pl];
    for (const s of [-1, 1]) {
      const x = s * tx;
      const at = (p: Vec3): Vec3 => [x, p[1], p[2]];
      bar(b, at(nodes(0, false)), at(nodes(panels, false)), 0.3, iron, 0.35);
      bar(b, at(nodes(0, false)), at(nodes(1, true)), 0.34, iron);
      bar(b, at(nodes(panels, false)), at(nodes(panels - 1, true)), 0.34, iron);
      bar(b, at(nodes(1, true)), at(nodes(panels - 1, true)), 0.34, iron, 0.4);
      for (let k = 1; k < panels; k++) {
        bar(b, at(nodes(k, false)), at(nodes(k, true)), 0.18, ironD);
        if (k < panels / 2) bar(b, at(nodes(k, true)), at(nodes(k + 1, false)), 0.1, ironD, 0.2);
        else if (k > panels / 2) bar(b, at(nodes(k, true)), at(nodes(k - 1, false)), 0.1, ironD, 0.2);
        else {
          bar(b, at(nodes(k, true)), at(nodes(k + 1, false)), 0.1, ironD, 0.2);
          bar(b, at(nodes(k, true)), at(nodes(k - 1, false)), 0.1, ironD, 0.2);
        }
      }
      m.collider([x, botY + H / 2, 0], [0.4, H, span], 'cover_high');
    }
    // floor beams, stringers, top lateral struts with X bracing
    for (let k = 0; k <= panels; k++) b.box([tx * 2 + 0.3, 0.45, 0.3], [0, botY + 0.1, -span / 2 + k * pl], ironD);
    for (const x of [-RAIL_X, RAIL_X]) b.box([0.3, 0.4, span], [x, deckY - 0.2, 0], ironD);
    for (let k = 1; k < panels; k++) {
      const z = -span / 2 + k * pl;
      b.box([tx * 2, 0.2, 0.2], [0, botY + H - 0.05, z], ironD);
      if (k < panels - 1) {
        bar(b, [-tx, botY + H - 0.05, z], [tx, botY + H - 0.05, z + pl], 0.06, ironD);
        bar(b, [tx, botY + H - 0.05, z], [-tx, botY + H - 0.05, z + pl], 0.06, ironD);
      }
    }
    // portal bracing with a name board at each end
    for (const e of [-1, 1] as const) {
      const z = e * (span / 2 - pl);
      b.box([tx * 2, 0.6, 0.2], [0, botY + H - 0.7, z], iron);
      b.box([3.8, 0.55, 0.06], [0, botY + H - 0.7, z + e * 0.13], PAL.paintCream);
      endText(b, o.bridgeName ?? 'H.T. 1888', e, 0, botY + H - 0.7, z + e * 0.16, 0.34, PAL.ink, 3.5);
    }
    const railY = deckTrack(b, span + 6, deckY, 0.8);
    // walkway beside the track
    boxF(b, [0.7, 0.06, span], [tx - 0.7, deckY + 0.18, 0], PAL.woodGrey, ['-y']);
    m.collider([0, deckY + 0.1, 0], [tx * 2 - 0.4, 0.2, span + 6], 'floor');
    m.collider([0, botY + H, 0], [tx * 2 + 0.4, 0.3, span - 2 * pl], 'roof');
    trackAnchors(m, span + 6, railY);
    m.add(b.build('truss'));
    return m.finish({ material: 'metal', kind: 'truss_bridge', span_m: span, length_m: span + 6, panels, rail_head_y_m: round3(railY), truss_height_m: round3(H) });
  },
};

// ---------------------------------------------------------------------------------------------
// Stone viaduct
// ---------------------------------------------------------------------------------------------
export interface ViaductOptions {
  arches: number;
  archSpan: number;
  height: number;
}

export const viaduct: KitEntry<ViaductOptions> = {
  id: 'rail_viaduct',
  name: 'Stone arch viaduct (generator: arches, height)',
  category: 'rail/structure',
  tags: ['bridge', 'generator', 'walkable'],
  variants: [{ id: 'grand', name: 'Seven arches, 22 m high', options: { arches: 7, height: 22 } }],
  build(o = {}) {
    const n = o.arches ?? 5;
    const sp = o.archSpan ?? 8;
    const height = o.height ?? 14;
    const pierW = 2.2;
    const len = n * sp + (n + 1) * pierW;
    const width = 5.0;
    const stone = PAL.stoneLight;
    const stoneD = shade(stone, -0.15);
    const m = new ModelBuilder('rail_viaduct');
    const b = new PartBuilder();
    const r = sp / 2;
    const springY = height - 1.6 - r; // arch crown 1.6 m below the deck
    // piers (slightly battered) with cutwater caps, the end ones as abutments
    for (let i = 0; i <= n; i++) {
      const z = -len / 2 + pierW / 2 + i * (sp + pierW);
      boxF(b, [width + 0.6, springY, pierW + 0.4], [0, springY / 2, z], stoneD, ['-y']);
      boxF(b, [width + 0.8, 0.3, pierW + 0.6], [0, springY + 0.15, z], stone, ['-y']);
      m.collider([0, springY / 2, z], [width + 0.6, springY, pierW + 0.4], 'wall');
    }
    // arches: voussoir ring as boxes around a semicircle, plus spandrel fill above
    const seg = 7;
    for (let i = 0; i < n; i++) {
      const zc = -len / 2 + pierW + r + i * (sp + pierW);
      for (let k = 0; k < seg; k++) {
        const a0 = Math.PI - (k / seg) * Math.PI;
        const a1 = Math.PI - ((k + 1) / seg) * Math.PI;
        const am = (a0 + a1) / 2;
        const ri = r;
        const ro = r + 0.7;
        const p = (rr: number, a: number): [number, number] => [springY + 0.3 + Math.sin(a) * rr, zc + Math.cos(a) * rr];
        const [y0i, z0i] = p(ri, a0);
        const [y1i, z1i] = p(ri, a1);
        const [y0o, z0o] = p(ro, a0);
        const [y1o, z1o] = p(ro, a1);
        // ring faces on both sides and the intrados soffit
        for (const s of [-1, 1] as const) {
          const x = s * (width / 2 + 0.05);
          quadN(b, [x, y0i, z0i], [x, y1i, z1i], [x, y1o, z1o], [x, y0o, z0o], k % 2 ? stone : shade(stone, 0.08), [s, 0, 0]);
        }
        quadN(b, [-width / 2, y0i, z0i], [width / 2, y0i, z0i], [width / 2, y1i, z1i], [-width / 2, y1i, z1i], stoneD, [0, -Math.sin(am), -Math.cos(am)]);
      }
      // spandrel: walls between the ring and the deck, both faces, as a fan of quads
      for (const s of [-1, 1] as const) {
        const x = s * (width / 2);
        for (let k = 0; k < seg; k++) {
          const a0 = Math.PI - (k / seg) * Math.PI;
          const a1 = Math.PI - ((k + 1) / seg) * Math.PI;
          const ro = r + 0.7;
          const y0 = springY + 0.3 + Math.sin(a0) * ro;
          const y1 = springY + 0.3 + Math.sin(a1) * ro;
          const z0 = zc + Math.cos(a0) * ro;
          const z1 = zc + Math.cos(a1) * ro;
          quadN(b, [x, y0, z0], [x, y1, z1], [x, height, z1], [x, height, z0], stone, [s, 0, 0]);
        }
      }
    }
    // spandrel over the piers (between ring feet): full-height wall boxes
    for (let i = 0; i <= n; i++) {
      const z = -len / 2 + pierW / 2 + i * (sp + pierW);
      const end = i === 0 || i === n;
      const w = end ? pierW - 0.7 : pierW - 1.4;
      const zc = end ? (i === 0 ? -len / 2 + w / 2 : len / 2 - w / 2) : z;
      boxF(b, [width, height - springY - 0.3, w], [0, (springY + 0.3 + height) / 2, zc], stone, ['-y', '+y']);
    }
    // deck: string course, parapets, ballasted track on top
    boxF(b, [width + 0.4, 0.3, len], [0, height + 0.15, 0], stoneD, ['-y']);
    for (const s of [-1, 1]) {
      boxF(b, [0.4, 0.9, len], [s * (width / 2 + 0.0), height + 0.75, 0], stone, ['-y']);
      m.collider([s * (width / 2), height + 0.75, 0], [0.4, 0.9, len], 'cover_low');
    }
    m.collider([0, height / 2, 0], [width, height, len], 'wall');
    const path = straightPath(len).map((p) => ({ ...p, z: p.z + len / 2 }));
    const dy = height + 0.3 - 0.0;
    layTrack(b, path, { dy, caps: false });
    const railY = dy + 0.46;
    trackAnchors(m, len, railY);
    m.add(b.build('viaduct'));
    return m.finish({ material: 'stone', kind: 'viaduct', length_m: round3(len), arches: n, rail_head_y_m: round3(railY), height_m: height });
  },
};

// ---------------------------------------------------------------------------------------------
// Tunnel portal
// ---------------------------------------------------------------------------------------------
export interface PortalOptions {
  style: 'stone' | 'timber';
  year: string;
}

export const tunnelPortal: KitEntry<PortalOptions> = {
  id: 'rail_tunnel_portal',
  name: 'Tunnel portal (stone or timber)',
  category: 'rail/structure',
  tags: ['tunnel'],
  variants: [{ id: 'timber', name: 'Timber-lined', options: { style: 'timber' } }],
  build(o = {}) {
    const style = o.style ?? 'stone';
    const m = new ModelBuilder('rail_tunnel_portal');
    const b = new PartBuilder();
    const w = 5.0; // clear width
    const h = 6.2; // clear height at the crown
    const springH = h - w / 2;
    const depth = 8;
    const face = 0; // portal face at z = 0, tunnel runs toward -Z
    const col = style === 'stone' ? PAL.stoneGrey : PAL.woodWeathered;
    const colL = style === 'stone' ? PAL.stoneLight : PAL.woodWarm;
    const dark = 0x1f1d1b;
    const W = 12;
    const Ht = 9.5;
    // face wall around the opening: two jambs, the arch fill, the coping
    boxF(b, [(W - w) / 2, Ht, 1.2], [-(w + (W - w) / 2) / 2, Ht / 2, face - 0.6], col, ['-y']);
    boxF(b, [(W - w) / 2, Ht, 1.2], [(w + (W - w) / 2) / 2, Ht / 2, face - 0.6], col, ['-y']);
    // arch head: fan of quads from the semicircle up to the coping, front and back faces
    const seg = 8;
    for (let k = 0; k < seg; k++) {
      const a0 = Math.PI - (k / seg) * Math.PI;
      const a1 = Math.PI - ((k + 1) / seg) * Math.PI;
      const p = (a: number): [number, number] => [Math.cos(a) * (w / 2), springH + Math.sin(a) * (w / 2)];
      const [x0, y0] = p(a0);
      const [x1, y1] = p(a1);
      for (const [zf, n] of [[face, 1], [face - 1.2, -1]] as const) {
        quadN(b, [x0, y0, zf], [x1, y1, zf], [x1, Ht, zf], [x0, Ht, zf], col, [0, 0, n]);
      }
      // voussoirs / timber lagging ring on the face, and the tunnel lining inside
      const ro = w / 2 + 0.6;
      quadN(b, [x0, y0, face + 0.02], [x1, y1, face + 0.02], [Math.cos(a1) * ro, springH + Math.sin(a1) * ro, face + 0.02], [Math.cos(a0) * ro, springH + Math.sin(a0) * ro, face + 0.02], k % 2 ? colL : shade(colL, -0.08), [0, 0, 1]);
      const am = (a0 + a1) / 2;
      quadN(b, [x0, y0, face], [x1, y1, face], [x1, y1, face - depth], [x0, y0, face - depth], shade(col, -0.35), [-Math.cos(am), -Math.sin(am), 0]);
    }
    // keystone with the year, coping
    boxF(b, [0.9, 1.0, 0.3], [0, h + 0.4, face + 0.1], colL, ['-y']);
    endText(b, o.year ?? '1887', 1, 0, h + 0.4, face + 0.26, 0.3, PAL.ink, 0.8);
    boxF(b, [W + 0.6, 0.5, 1.6], [0, Ht + 0.25, face - 0.6], colL, ['-y']);
    // lining walls inside and a dark back plane
    for (const s of [-1, 1]) boxF(b, [0.3, springH, depth], [s * (w / 2 + 0.15), springH / 2, face - depth / 2], shade(col, -0.35), ['-y', '+y']);
    quadN(b, [-w / 2, 0, face - depth], [w / 2, 0, face - depth], [w / 2, h, face - depth], [-w / 2, h, face - depth], dark, [0, 0, 1]);
    // wing walls
    for (const s of [-1, 1]) {
      b.wedge([1.0, Ht - 1, 6], [s * (W / 2 + 0.2), (Ht - 1) / 2, face + 2.6], col, { rot: [0, Math.PI, 0] });
    }
    if (style === 'timber') {
      // timber sets: posts and caps every metre inside, plus a big header beam
      for (let k = 0; k < 4; k++) {
        const z = face - 0.6 - k * 2;
        for (const s of [-1, 1]) b.box([0.3, springH + 1.2, 0.3], [s * (w / 2 - 0.1), (springH + 1.2) / 2, z], PAL.woodDark);
        b.box([w, 0.35, 0.3], [0, springH + 1.4, z], PAL.woodDark);
      }
      b.box([W, 0.6, 0.4], [0, Ht - 1.2, face + 0.2], PAL.woodDark);
    }
    // mountain rock face around it so it can sit against terrain
    const rk = 0x8a7e6e;
    boxF(b, [W + 8, 3, 3], [0, Ht + 1.5, face - 2], rk, ['-y']);
    for (const s of [-1, 1]) boxF(b, [4, Ht + 1, 4], [s * (W / 2 + 3), (Ht + 1) / 2, face - 2.2], rk, ['-y']);
    for (const s of [-1, 1]) m.collider([s * (w / 2 + (W - w) / 4), Ht / 2, face - 0.6], [(W - w) / 2, Ht, 1.2], 'wall');
    m.collider([0, (springH + Ht) / 2 + 0.6, face - 0.6], [w, Ht - springH - 0.6, 1.2], 'wall');
    for (const s of [-1, 1]) m.collider([s * (w / 2 + 0.15), springH / 2, face - depth / 2], [0.3, springH, depth], 'wall');
    m.anchor('tunnel', [0, 0.46, face - 0.5], [0, 0, 0]);
    m.anchor('rail_start', [0, 0.46, face + 1.0], [0, Math.PI, 0]);
    m.anchor('rail_end', [0, 0.46, face - depth], [0, 0, 0]);
    m.add(b.build('portal'));
    return m.finish({ kind: 'tunnel_portal', material: style === 'stone' ? 'stone' : 'wood', style, clear_width_m: w, clear_height_m: h, rail_head_y_m: 0.46, lining_depth_m: depth });
  },
};

