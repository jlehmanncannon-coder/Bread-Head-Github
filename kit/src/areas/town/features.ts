import { PAL, PartBuilder, measureText, shade } from '../../core';
import { drawTextMerged as drawText } from './lettering';
import type { Vec3 } from '../../core';
import type { TownBuilding } from './building';
import type { SignStyle } from './colors';
import { boxF, decal, decalUp } from './prim';

// ------------------------------------------------------------------ false front

export type FalseFrontShape = 'square' | 'stepped' | 'pediment' | 'arched';

/**
 * Dress the top of a front wall that was raised with walls({ frontTop }).
 * Adds a cornice (or crest) and diagonal braces behind, visible from the back.
 */
export function falseFront(b: TownBuilding, o: { top: number; shape?: FalseFrontShape; braceFoot?: number }): void {
  const { pb, col, W, zF, t } = b;
  const top = o.top;
  const shape = o.shape ?? 'square';
  const trim = col.frontTreat === 'brick' ? PAL.stoneLight : col.trim;
  const zc = zF + t / 2;
  if (shape === 'arched') {
    const R = W * 0.36;
    pb.push([0, top, zc + 0.03], [Math.PI / 2, 0, 0], [1, 1, 0.34]);
    pb.prism(R + 0.14, t * 0.7, 10, [0, 0, 0], trim);
    pb.pop();
    pb.push([0, top, zc], [Math.PI / 2, 0, 0], [1, 1, 0.34]);
    pb.prism(R, t * 0.98, 10, [0, 0, 0], col.front);
    pb.pop();
    boxF(pb, [W + 0.16, 0.14, t + 0.12], [0, top - 0.07, zc], trim, 'XxYyZz');
    b.top = Math.max(b.top, top + R * 0.34 + 0.05);
  } else {
    let capTop = top;
    if (shape === 'stepped') {
      const sw = W * 0.42;
      boxF(pb, [sw, 0.62, t], [0, top + 0.31, zc], col.front, 'XxYZz', { Z: col.inner });
      boxF(pb, [W + 0.3, 0.16, 0.3], [0, top + 0.02, zF + 0.08], trim, 'XxYyz');
      capTop = top + 0.62;
      boxF(pb, [sw + 0.3, 0.18, 0.32], [0, capTop + 0.09, zF + 0.09], trim, 'XxYyZz');
      for (const sx of [-1, 1]) boxF(pb, [0.24, 0.3, 0.24], [sx * (W / 2 - 0.05), top + 0.25, zF + 0.04], trim, 'XxYyZz');
      b.top = Math.max(b.top, capTop + 0.2);
    } else if (shape === 'pediment') {
      const pw = W * 0.62, ph = Math.min(1.1, W * 0.13);
      boxF(pb, [W + 0.32, 0.18, 0.32], [0, top + 0.09, zF + 0.09], trim, 'XxYyZz');
      pb.gable([t, ph, pw], [0, top + 0.18 + ph / 2, zc], col.front, { endColor: col.front, rot: [0, Math.PI / 2, 0] });
      const a = Math.atan2(ph, pw / 2), len = Math.hypot(pw / 2, ph) + 0.2;
      for (const s of [-1, 1]) {
        pb.box([len, 0.14, t + 0.14], [(s * pw) / 4, top + 0.18 + ph / 2 + 0.05, zc], trim, { rot: [0, 0, -s * a] });
      }
      b.top = Math.max(b.top, top + 0.18 + ph + 0.1);
    } else {
      boxF(pb, [W + 0.36, 0.2, 0.36], [0, top + 0.1, zF + 0.1], trim, 'XxYyZz');
      boxF(pb, [W + 0.14, 0.14, 0.16], [0, top - 0.08, zF - 0.02], trim, 'XxYyz');
      const n = Math.max(3, Math.round(W / 1.3));
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + 0.25 + ((W - 0.5) * i) / (n - 1);
        boxF(pb, [0.1, 0.32, 0.16], [x, top - 0.3, zF - 0.08], trim, 'XxYyz');
      }
      b.top = Math.max(b.top, top + 0.2);
    }
  }
  // braces behind the false front, visible from the back of the lot
  const foot = o.braceFoot ?? b.Ht;
  if (top - foot > 0.8) {
    for (const sx of [-1, 1]) {
      const x = sx * W * 0.3;
      const z0 = zF + t, y0 = top - 0.3;
      const z1 = zF + t + (top - foot) * 0.9, y1 = foot;
      const len = Math.hypot(z1 - z0, y0 - y1);
      const a = Math.atan2(y0 - y1, z1 - z0);
      pb.box([0.12, 0.12, len], [x, (y0 + y1) / 2, (z0 + z1) / 2], shade(col.side, -0.2), { rot: [a, 0, 0] });
    }
  }
}

// ------------------------------------------------------------------ porch / boardwalk / balcony

export interface PorchOpts {
  /** Roof over the boardwalk: 'shed' slopes to the street, 'balcony' carries a balcony deck, 'none' open boardwalk. */
  roof?: 'shed' | 'balcony' | 'none';
  /** Height where the porch roof meets the wall. */
  roofY?: number;
  railing?: boolean;
  /** x-ranges along the front edge left open (steps, door line). Default: centre gap for the main door. */
  gaps?: [number, number][];
  /** Balcony gets its own roof (posts carry on up). */
  balconyRoof?: boolean;
  posts?: number;
}

export function porch(b: TownBuilding, o: PorchOpts = {}): void {
  const { pb, m, col, W, P, FL, zPorch, zF } = b;
  if (P <= 0.05) return;
  const zc = zPorch + P / 2;
  const roof = o.roof ?? 'shed';
  // deck
  boxF(pb, [W, FL, P], [0, FL / 2, zc], col.deck, 'XxYz', { z: shade(col.deck, -0.25), X: shade(col.deck, -0.2), x: shade(col.deck, -0.2) });
  for (let z = zPorch + 0.3; z < zF - 0.1; z += 0.32) decalUp(pb, -W / 2, W / 2, z, z + 0.025, FL + 0.003, shade(col.deck, -0.18));
  m.collider([0, FL / 2, zc], [W, Math.max(FL, 0.05), P], 'floor');
  // steps to the street
  const door = b.doors.find((d) => d.wall === 'front');
  const dx = door ? door.center[0] : 0;
  const gaps = o.gaps ?? [[dx - 0.9, dx + 0.9]];
  if (FL > 0.12) {
    for (const [g0, g1] of gaps) {
      const s: Vec3 = [g1 - g0, FL / 2, 0.34];
      const c: Vec3 = [(g0 + g1) / 2, FL / 4, zPorch - 0.17];
      boxF(pb, s, c, shade(col.deck, -0.08), 'XxYz');
      m.collider(c, s, 'stairs');
    }
  }
  if (roof === 'none' && !o.railing) return;
  // posts
  const nPosts = o.posts ?? Math.max(2, Math.round(W / 2.6) + 1);
  const upper = roof === 'balcony' ? b.y(1) - 0.18 : o.roofY ?? Math.min(b.Ht, b.y(1)) - 0.2;
  const slope = roof === 'shed' ? Math.min(0.5, P * 0.18) : 0;
  const postTop = upper - slope - 0.18;
  const pz = zPorch + 0.12;
  const xs: number[] = [];
  for (let i = 0; i < nPosts; i++) xs.push(-W / 2 + 0.12 + ((W - 0.24) * i) / (nPosts - 1));
  const postC = col.frontTreat === 'clapboard' ? col.trim : shade(col.deck, -0.12);
  if (roof !== 'none') {
    for (const x of xs) {
      boxF(pb, [0.16, postTop - FL, 0.16], [x, (postTop + FL) / 2, pz], postC, 'XxZz');
      m.collider([x, (postTop + FL) / 2, pz], [0.16, postTop - FL, 0.16], 'prop');
      // small brackets
      boxF(pb, [0.06, 0.3, 0.36], [x, postTop - 0.15, pz + 0.1], postC, 'XxYyZz');
    }
    // beam
    boxF(pb, [W, 0.2, 0.2], [0, postTop + 0.1, pz], postC, 'XxYyZz');
  }
  if (roof === 'shed') {
    const zw = zF, yw = upper;
    const zs = zPorch - 0.25, ys = postTop + 0.2 - 0.05;
    const L = Math.hypot(zw - zs, yw - ys);
    const a = Math.atan2(yw - ys, zw - zs);
    const th = 0.1;
    pb.box([W + 0.2, th, L], [0, (yw + ys) / 2 + Math.cos(a) * (th / 2), (zw + zs) / 2 - Math.sin(a) * (th / 2)], col.roof, {
      rot: [-a, 0, 0],
      faceColors: [undefined, undefined, undefined, shade(col.roof, -0.35)],
    });
    m.collider([0, (yw + ys) / 2 + 0.05, (zw + zs) / 2], [W, 0.25, L], 'roof');
  } else if (roof === 'balcony') {
    const by = b.y(1);
    const s: Vec3 = [W, 0.18, P + 0.1];
    const c: Vec3 = [0, by - 0.09, zc - 0.05];
    boxF(pb, s, c, col.deck, 'XxYyZz', { y: shade(col.deck, -0.3), z: postC });
    for (let z = zPorch + 0.3; z < zF - 0.1; z += 0.32) decalUp(pb, -W / 2, W / 2, z, z + 0.025, by + 0.003, shade(col.deck, -0.18));
    m.collider(c, s, 'floor');
    railing(b, by, [-W / 2 + 0.08, W / 2 - 0.08], [], zPorch + 0.06, true);
    b.m.anchor('balcony', [0, by, zc]);
    if (o.balconyRoof) {
      const top = by + 2.6;
      for (const x of [xs[0]!, xs[xs.length - 1]!]) {
        boxF(pb, [0.14, top - by, 0.14], [x, (top + by) / 2, pz], postC, 'XxZz');
        m.collider([x, (top + by) / 2, pz], [0.14, top - by, 0.14], 'prop');
      }
      for (const x of xs.slice(1, -1)) boxF(pb, [0.14, top - by, 0.14], [x, (top + by) / 2, pz], postC, 'XxZz');
      const yw = Math.min(b.Ht - 0.15, top + 0.5);
      const zs = zPorch - 0.2, ys = top;
      const L = Math.hypot(zF - zs, yw - ys);
      const a = Math.atan2(yw - ys, zF - zs);
      pb.box([W + 0.2, 0.1, L], [0, (yw + ys) / 2 + 0.05, (zF + zs) / 2], col.roof, {
        rot: [-a, 0, 0],
        faceColors: [undefined, undefined, undefined, shade(col.roof, -0.35)],
      });
      boxF(pb, [W, 0.18, 0.18], [0, top - 0.09, pz], postC, 'XxYyZz');
    }
  }
  if (o.railing) railing(b, FL, [-W / 2 + 0.1, W / 2 - 0.1], gaps, zPorch + 0.12, true);
}

/**
 * A railing along X at depth z, at floor height y, with gaps. Adds 'cover_low' colliders.
 * With `sides`, also runs back to the wall at both ends.
 */
export function railing(b: TownBuilding, y: number, span: [number, number], gaps: [number, number][], z: number, sides = false): void {
  const { pb, m, col } = b;
  const c = col.frontTreat === 'clapboard' ? col.trim : shade(col.deck, -0.15);
  const segs: [number, number][] = [];
  let x = span[0];
  for (const [g0, g1] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (g0 > x + 0.2) segs.push([x, g0]);
    x = Math.max(x, g1);
  }
  if (span[1] > x + 0.2) segs.push([x, span[1]]);
  const run = (x0: number, x1: number, zz: number, alongZ: boolean): void => {
    const len = x1 - x0;
    const mid = (x0 + x1) / 2;
    const at = (u: number, yy: number, sz: Vec3, faces: string): void => {
      if (alongZ) boxF(pb, [sz[2], sz[1], sz[0]], [zz, yy, u], c, faces === 'Zz' ? 'Xx' : 'XxYyZz');
      else boxF(pb, sz, [u, yy, zz], c, faces);
    };
    at(mid, y + 0.95, [len, 0.08, 0.1], 'YyZz');
    at(mid, y + 0.22, [len, 0.06, 0.06], 'YyZz');
    const n = Math.max(1, Math.round(len / 0.4));
    // flat slats: front and back faces only, the 3 cm sides are invisible at any distance
    for (let i = 0; i <= n; i++) at(x0 + (len * i) / n, y + 0.58, [0.07, 0.72, 0.03], 'Zz');
    if (alongZ) m.collider([zz, y + 0.5, mid], [0.12, 1.0, len], 'cover_low');
    else m.collider([mid, y + 0.5, zz], [len, 1.0, 0.12], 'cover_low');
  };
  for (const [a, bb] of segs) run(a, bb, z, false);
  if (sides) {
    for (const sx of [span[0], span[1]]) run(z + 0.05, b.zF - 0.02, sx, true);
  }
}

// ------------------------------------------------------------------ signs

export interface SignOpts {
  text: string;
  sub?: string;
  /** Centre of the board face, model space. Boards face -Z (the street). */
  x?: number;
  y: number;
  /** z of the wall face the board is fixed to. Default: front wall face. */
  z?: number;
  w: number;
  h: number;
  style?: SignStyle;
  /** Painted straight on the wall (no board). */
  painted?: boolean;
  /** Name of the anchor (default 'sign' if free). */
  anchor?: string;
}

/** Fit one or two lines of text into a width, choosing the split that gives the tallest letters. */
export function fitLines(text: string, w: number, h: number): { lines: string[]; height: number } {
  const one = Math.min(h, (h * w) / Math.max(measureText(text, h), 1e-3));
  const words = text.split(' ');
  let best = { lines: [text], height: one };
  if (words.length > 1) {
    for (let i = 1; i < words.length; i++) {
      const l1 = words.slice(0, i).join(' '), l2 = words.slice(i).join(' ');
      const lh = Math.min(h * 0.46, (h * 0.46 * w) / Math.max(measureText(l1, h * 0.46), measureText(l2, h * 0.46), 1e-3));
      if (lh > best.height * 1.12) best = { lines: [l1, l2], height: lh };
    }
  }
  return best;
}

export function signBoard(b: TownBuilding, o: SignOpts): void {
  const { pb } = b;
  const st = o.style ?? b.col.sign;
  const x = o.x ?? 0;
  const zw = o.z ?? b.zF;
  const tilt = b.wear > 0.8 && !o.painted ? (b.rng.fork('tilt').next() - 0.5) * 0.08 : 0;
  pb.push([x, o.y, zw], [0, 0, tilt]);
  let face = -0.005;
  if (!o.painted) {
    boxF(pb, [o.w + 0.16, o.h + 0.16, 0.05], [0, 0, -0.025], st.border, 'XxYyz');
    boxF(pb, [o.w, o.h, 0.05], [0, 0, -0.075], st.board, 'XxYyz');
    face = -0.105;
  }
  const textC = o.painted ? (st.text === b.col.front ? PAL.ink : st.text) : st.text;
  const hasSub = !!o.sub;
  const mainH = hasSub ? o.h * 0.58 : o.h * 0.78;
  const mainY = hasSub ? o.h * 0.14 : 0;
  const tw = o.w * 0.9;
  const fit = fitLines(o.text, tw, mainH);
  if (fit.lines.length === 1) {
    drawText(pb, fit.lines[0]!, { height: Math.min(fit.height, mainH * 0.8), center: [0, mainY, face], color: textC, maxWidth: tw });
  } else {
    const lh = fit.height;
    drawText(pb, fit.lines[0]!, { height: lh * 0.85, center: [0, mainY + lh * 0.55, face], color: textC, maxWidth: tw });
    drawText(pb, fit.lines[1]!, { height: lh * 0.85, center: [0, mainY - lh * 0.55, face], color: textC, maxWidth: tw });
  }
  if (hasSub) {
    const sh = Math.min(o.h * 0.15, 0.22);
    drawText(pb, o.sub!, { height: sh, center: [0, -o.h * 0.33, face], color: shade(textC, st.board === PAL.ink ? -0.15 : 0.0), maxWidth: tw });
    decal(pb, -o.w * 0.3, o.w * 0.3, -o.h * 0.19, -o.h * 0.17, face, textC);
  }
  pb.pop();
  const name = o.anchor ?? 'sign';
  if (!b.m.anchors[name]) b.m.anchor(name, [x, o.y, zw - 0.12]);
}

/** A sign hanging from a bracket, perpendicular to the wall, readable from both directions along the street. */
export function hangingSign(b: TownBuilding, o: { x: number; y: number; text: string; w?: number; h?: number; out?: number; style?: SignStyle }): void {
  const { pb } = b;
  const st = o.style ?? b.col.sign;
  const w = o.w ?? 1.2, h = o.h ?? 0.6, out = o.out ?? 1.2;
  const z0 = b.zF;
  const zc = z0 - out / 2 - 0.15;
  // bracket arm from the wall
  boxF(pb, [0.06, 0.06, out + 0.2], [o.x, o.y + h / 2 + 0.2, z0 - (out + 0.2) / 2], PAL.ironDark, 'XxYyz');
  for (const dz of [-w / 2 + 0.1, w / 2 - 0.1]) boxF(pb, [0.02, 0.2, 0.02], [o.x, o.y + h / 2 + 0.1, zc + dz], PAL.ironDark, 'XxZz');
  pb.push([o.x, o.y, zc], [0, -Math.PI / 2, 0]);
  boxF(pb, [w + 0.1, h + 0.1, 0.05], [0, 0, 0], st.border, 'XxYyZz');
  boxF(pb, [w, h, 0.07], [0, 0, 0], st.board, 'XxYyZz');
  const fit = fitLines(o.text, w * 0.86, h * 0.7);
  for (const facing of ['front', 'back'] as const) {
    const z = facing === 'front' ? -0.04 : 0.04;
    if (fit.lines.length === 1) drawText(pb, o.text, { height: fit.height * 0.85, center: [0, 0, z], color: st.text, maxWidth: w * 0.86, facing });
    else
      fit.lines.forEach((l, i) =>
        drawText(pb, l, { height: fit.height * 0.85, center: [0, (i === 0 ? 1 : -1) * fit.height * 0.55, z], color: st.text, maxWidth: w * 0.86, facing }),
      );
  }
  pb.pop();
  if (!b.m.anchors.sign) b.m.anchor('sign', [o.x, o.y, zc]);
}

/** Striped canvas awning over a window, sloping down to the street. */
export function awning(b: TownBuilding, o: { x: number; w: number; y: number; depth?: number; colors?: [number, number] }): void {
  const { pb } = b;
  const d = o.depth ?? 1.1;
  const drop = d * 0.45;
  const [c1, c2] = o.colors ?? [PAL.canvas, b.col.accent];
  const n = Math.max(3, Math.round(o.w / 0.4)) | 1;
  const a = Math.atan2(drop, d);
  const L = Math.hypot(d, drop);
  const z0 = b.zF;
  for (let i = 0; i < n; i++) {
    const sw = o.w / n;
    const x = o.x - o.w / 2 + sw * (i + 0.5);
    const c = i % 2 ? c2 : c1;
    const end = i === 0 ? 'x' : i === n - 1 ? 'X' : '';
    pb.push([x, o.y - drop / 2, z0 - d / 2], [-a, 0, 0]);
    boxF(pb, [sw, 0.04, L], [0, 0, 0], c, 'Yy' + end, { y: shade(c, -0.2) });
    pb.pop();
    boxF(pb, [sw, 0.25, 0.03], [x, o.y - drop - 0.12, z0 - d], c, 'zZ' + end);
  }
}

// ------------------------------------------------------------------ chimneys, rails, troughs, lamps

export function chimney(b: TownBuilding, o: { x: number; z: number; base: number; top: number; kind?: 'brick' | 'stone' | 'pipe' }): void {
  const { pb, m } = b;
  const kind = o.kind ?? 'brick';
  if (kind === 'pipe') {
    pb.prism(0.13, o.top - o.base, 8, [o.x, (o.top + o.base) / 2, o.z], PAL.ironDark);
    pb.prism(0.26, 0.14, 8, [o.x, o.top + 0.07, o.z], PAL.iron, { radiusTop: 0.08 });
    m.collider([o.x, (o.top + o.base) / 2, o.z], [0.26, o.top - o.base, 0.26], 'prop', undefined, 'metal');
  } else {
    const c = kind === 'brick' ? PAL.brickRed : PAL.stoneGrey;
    boxF(pb, [0.62, o.top - o.base, 0.62], [o.x, (o.top + o.base) / 2, o.z], c, 'XxYZz');
    for (let y = o.base + 0.3; y < o.top - 0.2; y += 0.36) {
      boxF(pb, [0.64, 0.03, 0.64], [o.x, y, o.z], shade(c, -0.2), 'XxZz');
    }
    boxF(pb, [0.78, 0.14, 0.78], [o.x, o.top + 0.07, o.z], shade(c, -0.15), 'XxYyZz');
    boxF(pb, [0.42, 0.04, 0.42], [o.x, o.top + 0.15, o.z], PAL.coal, 'Y');
    m.collider([o.x, (o.top + o.base) / 2, o.z], [0.62, o.top - o.base, 0.62], 'prop', undefined, kind === 'brick' ? 'brick' : 'stone');
  }
  m.anchor('chimney_smoke', [o.x, o.top + 0.25, o.z]);
  b.top = Math.max(b.top, o.top + 0.2);
}

export function hitchRail(b: TownBuilding, x: number, w = 2.4): void {
  const { pb, m } = b;
  const z = b.zStreet + 0.3;
  const c = PAL.woodWeathered;
  for (const sx of [-1, 1]) boxF(pb, [0.14, 1.05, 0.14], [x + (sx * w) / 2, 0.525, z], c, 'XxYZz');
  boxF(pb, [w + 0.3, 0.12, 0.12], [x, 0.98, z], shade(c, -0.1), 'XxYyZz');
  m.collider([x, 0.52, z], [w + 0.3, 1.05, 0.16], 'cover_low');
  if (!m.anchors.hitch) m.anchor('hitch', [x, 0, z - 0.5]);
}

export function trough(b: TownBuilding, x: number): void {
  const { pb, m } = b;
  const z = b.zStreet + 0.35;
  boxF(pb, [1.6, 0.6, 0.55], [x, 0.3, z], PAL.woodWarm, 'XxYZz', { Y: PAL.woodDark });
  decalUp(pb, x - 0.72, x + 0.72, z - 0.2, z + 0.2, 0.603, PAL.glass);
  for (const sx of [-0.7, 0.7]) boxF(pb, [0.05, 0.62, 0.58], [x + sx, 0.31, z], PAL.iron, 'XxYZz');
  m.collider([x, 0.3, z], [1.6, 0.6, 0.55], 'cover_low');
}

export function bench(b: TownBuilding, x: number, w = 1.6): void {
  const { pb, m } = b;
  const z = b.zF - 0.35;
  const y = b.FL;
  boxF(pb, [w, 0.06, 0.4], [x, y + 0.45, z], PAL.woodWarm, 'XxYyZz');
  boxF(pb, [w, 0.4, 0.05], [x, y + 0.75, z + 0.2], PAL.woodWarm, 'XxYZz');
  for (const sx of [-1, 1]) boxF(pb, [0.06, 0.45, 0.36], [x + sx * (w / 2 - 0.1), y + 0.225, z], PAL.woodDark, 'XxZz');
  m.collider([x, y + 0.4, z], [w, 0.8, 0.45], 'prop');
}

/** Wall lamp beside a door. Glows when lit. */
export function wallLamp(b: TownBuilding, x: number, y: number): void {
  const { pb } = b;
  const z = b.zF;
  boxF(pb, [0.04, 0.04, 0.25], [x, y + 0.2, z - 0.12], PAL.ironDark, 'XxYyz');
  boxF(pb, [0.2, 0.28, 0.2], [x, y, z - 0.25], b.o.lit ? PAL.lampGlow : PAL.glassDark, 'XxYyZz');
  boxF(pb, [0.26, 0.06, 0.26], [x, y + 0.17, z - 0.25], PAL.ironDark, 'XxYyZz');
}

/** Barber pole on a bracket: the striped barrel is a part 'barber_pole' spinning about Y. */
export function barberPole(b: TownBuilding, x: number, y: number): void {
  const { pb, m } = b;
  const z = b.zF - 0.3;
  boxF(pb, [0.06, 0.06, 0.3], [x, y + 0.5, z + 0.15], PAL.brass, 'XxYyz');
  boxF(pb, [0.06, 0.06, 0.3], [x, y - 0.5, z + 0.15], PAL.brass, 'XxYyz');
  pb.prism(0.13, 0.12, 8, [x, y + 0.5, z], PAL.brass);
  pb.prism(0.13, 0.12, 8, [x, y - 0.5, z], PAL.brass);
  pb.prism(0.07, 0.14, 8, [x, y + 0.62, z], PAL.brass, { radiusTop: 0 });
  const p = new PartBuilder();
  const cols = [PAL.paintRed, PAL.paintWhite, PAL.paintBlue, PAL.paintWhite];
  const n = 8;
  for (let i = 0; i < n; i++) {
    // tilted bands read as a spiral at a distance
    p.prism(0.1, 0.11, 8, [0, -0.39 + i * 0.11 + 0.055, 0], cols[i % 4]!, { phase: i * 0.4 });
  }
  m.part('barber_pole', p.build('barber_pole'), [x, y, z]);
  b.motion.barber_pole = { axis: 'y', open_rad: 0, spin_rad_s: 2.5, note: 'spins forever, like the barber' };
}

/** A bell hung from a yoke: part 'bell' pivots at the yoke and swings about X. */
export function bell(b: TownBuilding, x: number, y: number, z: number, r = 0.3): void {
  const { pb, m } = b;
  boxF(pb, [r * 2.6, 0.1, 0.1], [x, y + 0.05, z], PAL.woodDark, 'XxYyZz');
  const p = new PartBuilder();
  p.prism(r, r * 1.4, 8, [0, -r * 0.8, 0], PAL.brass, { radiusTop: r * 0.55 });
  p.prism(r * 0.55, r * 0.3, 8, [0, -r * 0.0, 0], shade(PAL.brass, -0.1), { radiusTop: r * 0.3 });
  p.box([0.08, 0.18, 0.08], [0, -r * 1.55, 0], PAL.ironDark);
  m.part('bell', p.build('bell'), [x, y, z]);
  b.motion.bell = { axis: 'x', open_rad: 0.6, swings_both: true, note: 'swing +/- to ring' };
  m.anchor('bell', [x, y - r, z]);
}

/** Clock face on a wall facing -Z with hands as parts 'clock_hour' and 'clock_minute' (rotate about Z). */
export function clock(b: TownBuilding, x: number, y: number, z: number, r = 0.55, hour = 2, minute = 50): void {
  const { pb, m } = b;
  pb.push([x, y, z], [-Math.PI / 2, 0, 0]);
  pb.prism(r + 0.1, 0.06, 12, [0, 0.03, 0], b.col.trim);
  pb.prism(r, 0.05, 12, [0, 0.06, 0], PAL.paintCream);
  pb.pop();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tx = Math.sin(a) * r * 0.82, ty = Math.cos(a) * r * 0.82;
    decal(pb, x + tx - 0.025, x + tx + 0.025, y + ty - 0.025, y + ty + 0.025, z - 0.09, PAL.ink);
  }
  const hand = (name: 'clock_hour' | 'clock_minute', len: number, ang: number): void => {
    const p = new PartBuilder();
    p.box([0.05, len, 0.02], [0, len / 2 - 0.05, -0.1], PAL.ink);
    const part = m.part(name, p.build(name), [x, y, z]);
    part.rotation.z = ang;
    b.motion[name] = { axis: 'z', open_rad: 0, note: 'rotation.z = angle clockwise as seen from the street, 0 = 12 o\'clock' };
  };
  hand('clock_hour', r * 0.5, ((hour % 12) / 12) * Math.PI * 2 + (minute / 60) * (Math.PI / 6));
  hand('clock_minute', r * 0.78, (minute / 60) * Math.PI * 2);
  m.anchor('clock', [x, y, z - 0.1]);
}

/** A 1.8 m grey block person, for scale in demos. Writes into any PartBuilder. */
export function scaleFigure(p: PartBuilder, x: number, z: number, ry = 0): void {
  const g = PAL.stoneGrey;
  p.push([x, 0, z], [0, ry, 0]);
  p.box([0.16, 0.85, 0.2], [-0.11, 0.425, 0], shade(g, -0.15));
  p.box([0.16, 0.85, 0.2], [0.11, 0.425, 0], shade(g, -0.15));
  p.box([0.46, 0.62, 0.26], [0, 1.16, 0], g);
  p.box([0.12, 0.6, 0.14], [-0.3, 1.17, 0], g);
  p.box([0.12, 0.6, 0.14], [0.3, 1.17, 0], g);
  p.box([0.26, 0.3, 0.26], [0, 1.65, 0], shade(g, 0.15));
  p.pop();
}


/** Barrel (cover_low). y is the floor it stands on. */
export function barrel(b: TownBuilding, x: number, z: number, y = b.FL, color: number = PAL.woodWarm): void {
  const { pb, m } = b;
  pb.prism(0.3, 0.9, 8, [x, y + 0.45, z], color, { capColor: shade(color, -0.2) });
  for (const hy of [0.18, 0.72]) pb.prism(0.315, 0.06, 8, [x, y + hy, z], PAL.iron);
  m.collider([x, y + 0.45, z], [0.6, 0.9, 0.6], 'cover_low', undefined, 'wood');
}

/** Hay bale (cover_low). */
export function hayBale(b: TownBuilding, x: number, z: number, y = 0, rotY = 0): void {
  const { pb, m } = b;
  pb.box([1.0, 0.5, 0.55], [x, y + 0.25, z], PAL.hay, { rot: [0, rotY, 0] });
  pb.box([1.01, 0.04, 0.56], [x, y + 0.35, z], shade(PAL.hay, -0.25), { rot: [0, rotY, 0] });
  m.collider([x, y + 0.25, z], [1.0, 0.5, 1.0], 'cover_low', undefined, 'straw');
}

/** Paper notices pinned to the front wall (wanted posters, menus, notices). */
export function posters(b: TownBuilding, x: number, y: number, n = 2): void {
  const { pb } = b;
  const r = b.rng.fork('posters' + x);
  const z = b.zF - 0.012;
  for (let i = 0; i < n; i++) {
    const px = x + i * 0.55 + r.range(-0.05, 0.05), py = y + r.range(-0.1, 0.1);
    decal(pb, px - 0.22, px + 0.22, py - 0.3, py + 0.3, z, PAL.chalk);
    decal(pb, px - 0.15, px + 0.15, py + 0.17, py + 0.22, z - 0.002, PAL.ink);
    decal(pb, px - 0.1, px + 0.1, py - 0.05, py + 0.12, z - 0.002, shade(PAL.chalk, -0.35));
    decal(pb, px - 0.16, px + 0.16, py - 0.2, py - 0.16, z - 0.002, PAL.signRed);
  }
}

/** A sign standing on the roof on two legs (smithies, liveries): board faces the street. */
export function roofSign(b: TownBuilding, o: { y: number; z: number; w: number; h: number; text: string; sub?: string }): void {
  const { pb } = b;
  for (const sx of [-1, 1]) boxF(pb, [0.12, o.h + 0.9, 0.12], [sx * o.w * 0.35, o.y - 0.45, o.z + 0.08], PAL.woodDark, 'XxZz');
  signBoard(b, { text: o.text, sub: o.sub, y: o.y, z: o.z, w: o.w, h: o.h });
}
