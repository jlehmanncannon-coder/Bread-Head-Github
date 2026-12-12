import * as THREE from 'three';
import { ModelBuilder, PAL, PartBuilder, Rng, hashString, shade } from '../../core';
import type { ColorInput, KitCollider, KitEntry, KitModel, KitVariant, Vec3 } from '../../core';

/**
 * Shared helpers for the `interior` area: an entry factory that fills in meta and budgets,
 * terse box/prism helpers that drop floor-facing faces, and small reusable sub-assemblies.
 */

export type Material = 'wood' | 'metal' | 'glass' | 'cloth' | 'stone' | 'paper' | 'food';
export type Interact = 'sit' | 'open' | 'loot' | 'play' | 'read' | 'sleep' | 'shop' | 'use' | 'drink' | 'eat';
export type Budget = 'item' | 'furniture' | 'large' | 'demo';
export const BUDGET_TRIS: Record<Budget, number> = { item: 150, furniture: 300, large: 800, demo: Infinity };

export interface Meta {
  material: Material;
  breakable: boolean;
  interact?: Interact;
  mass_kg?: number;
  hold?: 'one_hand' | 'two_hand';
  flippable?: boolean;
  [key: string]: unknown;
}

export interface Ctx<O> {
  o: O;
  rng: Rng;
  m: ModelBuilder;
  /** The static body. Everything not moving goes here: one mesh, one draw call. */
  b: PartBuilder;
  seed: number;
}

interface Spec<O> {
  id: string;
  name: string;
  category: string;
  tags?: string[];
  defaults: O;
  variants?: KitVariant<O>[];
  /** Triangle budget class. Defaults: item/* -> item, demo/* -> demo, otherwise furniture. */
  budget?: Budget;
  /** Why this entry is allowed past its budget. Tests require it when the budget is exceeded. */
  over?: string;
  build(c: Ctx<O>): Meta;
}

/** Floor-face culling: boxes whose bottom sits on y=0 skip their bottom face (never seen). Items keep theirs. */
let skipFloor = true;

export function def<O extends object>(spec: Spec<O>): KitEntry<O> {
  const budget: Budget =
    spec.budget ?? (spec.category.startsWith('item/') ? 'item' : spec.category.startsWith('demo/') ? 'demo' : 'furniture');
  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    tags: spec.tags,
    variants: spec.variants,
    build(options: Partial<O> = {}, seed = 1) {
      const saved = skipFloor;
      skipFloor = budget !== 'item';
      try {
        const o = { ...spec.defaults, ...options } as O;
        const rng = new Rng((Math.imul(seed, 0x9e3779b1) ^ hashString(spec.id)) >>> 0);
        const m = new ModelBuilder(spec.id);
        const b = new PartBuilder();
        const meta = spec.build({ o, rng, m, b, seed });
        if (b.triangleCount > 0) m.add(b.build('body'));
        coverMeta(m, meta);
        return m.finish({ ...meta, budget, ...(spec.over ? { over_budget: spec.over } : {}) });
      } finally {
        skipFloor = saved;
      }
    },
  };
}

/** Hits (of an average revolver round) before a breakable cover piece of this material is wrecked. */
export const DESTRUCTIBLE_HITS: Record<Material, number> = { wood: 8, metal: 40, glass: 1, cloth: 3, stone: 60, paper: 1, food: 2 };
const COVER_TAGS = ['cover_low', 'cover_high', 'flippable'];

/** Cover pieces get cover_height_m (top of their tallest cover collider) and, if breakable, destructible_hits. */
function coverMeta(m: ModelBuilder, meta: Meta): void {
  const cover = m.colliders.filter((c) => COVER_TAGS.includes(c.tag ?? ''));
  if (!cover.length) return;
  if (meta.cover_height_m === undefined) {
    meta.cover_height_m = Math.round(Math.max(...cover.map((c) => c.center[1] + c.size[1] / 2)) * 100) / 100;
  }
  if (meta.breakable && meta.destructible_hits === undefined) meta.destructible_hits = DESTRUCTIBLE_HITS[meta.material];
}

// ---------------------------------------------------------------- colour

export const WOODS = [PAL.woodHoney, PAL.woodWarm, PAL.woodRed, PAL.woodDark] as const;
export const PAINTS = [PAL.paintRed, PAL.paintTeal, PAL.paintBlue, PAL.paintSage, PAL.paintMustard, PAL.paintPlum, PAL.paintGreen] as const;

/** Small seed-driven tint so two copies of a piece in one room are not identical. */
export function vary(rng: Rng, hex: number, amount = 0.07): number {
  return shade(hex, rng.range(-amount, amount));
}
export function woodOf(rng: Rng, list: readonly number[] = WOODS): number {
  return vary(rng, rng.pick(list), 0.05);
}
export const felt = 0x3f7a4f;
export const feltDark = 0x2f5e3c;
export const mirrorCol = 0xb9d2dc;
export const skinTone = 0xe2b48a;
export const silver = 0xd4d8dc;

// ---------------------------------------------------------------- geometry

const FACES = {
  r: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]],
  l: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]],
  t: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]],
  b: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]],
  k: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
  f: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]],
} as const;
type FaceKey = keyof typeof FACES;

/**
 * Box of size s centred at c. `skip` lists faces to omit: r l t b k(+z back) f(-z front).
 * The bottom face is dropped automatically when the box stands on the floor (furniture only).
 * `fc` overrides face colours by key.
 */
export function bx(
  b: PartBuilder,
  s: Vec3,
  c: Vec3,
  col: ColorInput,
  opt: { skip?: string; rot?: Vec3; fc?: Partial<Record<FaceKey, ColorInput>> } = {},
): void {
  let skip = opt.skip ?? '';
  if (!opt.rot && skipFloor && Math.abs(c[1] - s[1] / 2) < 0.002) skip += 'b';
  const h: Vec3 = [s[0] / 2, s[1] / 2, s[2] / 2];
  b.push(c, opt.rot ?? [0, 0, 0]);
  for (const k of Object.keys(FACES) as FaceKey[]) {
    if (skip.includes(k)) continue;
    const q = FACES[k].map((v) => [v[0] * h[0], v[1] * h[1], v[2] * h[2]] as Vec3);
    b.quad(q[0]!, q[1]!, q[2]!, q[3]!, opt.fc?.[k] ?? col);
  }
  b.pop();
}

/** Upright prism standing with its base at y = base[1]. */
export function cyl(
  b: PartBuilder,
  r: number,
  h: number,
  sides: number,
  base: Vec3,
  col: ColorInput,
  opt: { rt?: number; cap?: ColorInput; phase?: number } = {},
): void {
  b.prism(r, h, sides, [base[0], base[1] + h / 2, base[2]], col, { radiusTop: opt.rt, capColor: opt.cap, phase: opt.phase });
}

/** Prism lying along X (axis 'x') or Z (axis 'z'), centred at c. */
export function rod(b: PartBuilder, r: number, len: number, sides: number, c: Vec3, col: ColorInput, axis: 'x' | 'z' = 'x', rt?: number): void {
  b.prism(r, len, sides, c, col, { rot: axis === 'x' ? [0, 0, -Math.PI / 2] : [Math.PI / 2, 0, 0], radiusTop: rt });
}

/** Four legs under a top of w x d, legs of height h and thickness t, inset from the edge. */
export function legs(b: PartBuilder, w: number, d: number, h: number, t: number, col: ColorInput, inset = 0.04): void {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    bx(b, [t, h, t], [sx * (w / 2 - inset - t / 2), h / 2, sz * (d / 2 - inset - t / 2)], col, { skip: 't' });
  }
}

/** Turned leg: square block with a collar, reads as lathe work at toy scale. */
export function turnedLeg(b: PartBuilder, x: number, z: number, h: number, t: number, col: number): void {
  bx(b, [t, h, t], [x, h / 2, z], col, { skip: 't' });
  bx(b, [t * 1.5, 0.05, t * 1.5], [x, h * 0.72, z], shade(col, -0.15));
}

export interface Placement {
  pos: Vec3;
  rotY?: number;
}

/** Put a finished model inside another one (demos, sets). Colliders come along, transformed. */
export function place(m: ModelBuilder, model: KitModel, pos: Vec3, rotY = 0, keepColliders = true): THREE.Group {
  model.root.position.set(...pos);
  model.root.rotation.y = rotY;
  m.add(model.root);
  if (keepColliders) {
    const cs = Math.cos(rotY), sn = Math.sin(rotY);
    for (const c of model.colliders) {
      const [x, y, z] = c.center;
      const col: KitCollider = {
        shape: 'box',
        center: [pos[0] + x * cs + z * sn, pos[1] + y, pos[2] - x * sn + z * cs],
        size: c.size,
        tag: c.tag,
        rotY: (c.rotY ?? 0) + rotY || undefined,
        material: c.material ?? (model.meta.material as string | undefined),
      };
      m.colliders.push(col);
    }
  }
  return model.root;
}

/** Build a moving part: draw geometry relative to the pivot, register it, return the holder. */
export function part(m: ModelBuilder, name: string, pivot: Vec3, draw: (p: PartBuilder) => void, parent?: THREE.Object3D): THREE.Object3D {
  const p = new PartBuilder();
  const saved = skipFloor;
  skipFloor = false; // parts move, so they keep every face
  draw(p);
  skipFloor = saved;
  return m.part(name, p.build(name), pivot, parent);
}

/** Simple grey 1.8 m scale figure for demo scenes (not a character model). */
export function figure(b: PartBuilder, x: number, z: number, rotY = 0): void {
  const g = 0x9a9a9a, d = 0x7d7d7d;
  b.push([x, 0, z], [0, rotY, 0]);
  bx(b, [0.16, 0.82, 0.2], [-0.1, 0.41, 0], d);
  bx(b, [0.16, 0.82, 0.2], [0.1, 0.41, 0], d);
  bx(b, [0.44, 0.62, 0.26], [0, 1.13, 0], g);
  bx(b, [0.12, 0.6, 0.16], [-0.29, 1.12, 0], g);
  bx(b, [0.12, 0.6, 0.16], [0.29, 1.12, 0], g);
  bx(b, [0.3, 0.3, 0.28], [0, 1.6, 0], shade(g, 0.15));
  bx(b, [0.18, 0.05, 0.02], [0, 1.62, -0.15], d); // a face, so you can see which way it looks
  b.pop();
}

/** A row of books along X between x0 and x1, standing on y, spines facing -Z at z. */
export function bookRow(b: PartBuilder, rng: Rng, x0: number, x1: number, y: number, z: number, depth: number, hMax: number): void {
  const cols = [PAL.paintRed, PAL.paintNavy, PAL.paintGreen, PAL.woodRed, PAL.paintPlum, PAL.leather, PAL.paintMustard];
  let x = x0;
  while (x < x1 - 0.03) {
    const w = Math.min(rng.range(0.07, 0.16), x1 - x);
    const h = hMax * rng.range(0.72, 1);
    const lean = rng.chance(0.12) && x > x0 + 0.1;
    bx(b, [w - 0.006, h, depth], [x + w / 2, y + h / 2, z + depth / 2], vary(rng, rng.pick(cols), 0.08), {
      skip: 'kb',
      rot: lean ? [0, 0, 0.12] : undefined,
    });
    x += w;
    if (rng.chance(0.1)) x += 0.05;
  }
}

/** Glass bottle standing at base, kind sets shape. ~30 to 50 triangles. */
export function bottle(b: PartBuilder, base: Vec3, kind: 'whiskey' | 'wine' | 'beer' | 'tonic' | 'champagne', col?: number): void {
  const c = col ?? { whiskey: 0x8a5a2a, wine: 0x3e5a35, beer: 0x6b4a22, tonic: 0x4f79a8, champagne: 0x2f4d33 }[kind];
  const [x, y, z] = base;
  if (kind === 'whiskey' || kind === 'tonic') {
    const w = kind === 'tonic' ? 0.06 : 0.08;
    bx(b, [w, 0.18, w * 0.7], [x, y + 0.09, z], c);
    bx(b, [w * 0.7, 0.07, 0.005], [x, y + 0.09, z - w * 0.35 - 0.003], PAL.paintCream, { skip: 'k' });
    cyl(b, 0.014, 0.08, 4, [x, y + 0.18, z], c);
    cyl(b, 0.018, 0.022, 4, [x, y + 0.26, z], kind === 'tonic' ? PAL.signRed : PAL.woodDark);
  } else {
    const r = kind === 'beer' ? 0.032 : 0.04;
    const h = kind === 'beer' ? 0.15 : 0.2;
    cyl(b, r, h, 6, [x, y, z], c);
    cyl(b, r, 0.05, 6, [x, y + h, z], c, { rt: r * 0.35 });
    cyl(b, r * 0.35, 0.06, 4, [x, y + h + 0.05, z], kind === 'champagne' ? PAL.gold : c);
    bx(b, [r * 1.4, h * 0.4, 0.005], [x, y + h * 0.5, z - r * 0.9 - 0.003], kind === 'champagne' ? PAL.paintCream : PAL.chalk, { skip: 'k' });
  }
}

/** Cheap shelf bottle, about 18 triangles: body with a label-coloured front, neck. */
export function bottleLo(b: PartBuilder, base: Vec3, col: number, label: number = PAL.paintCream, w = 0.07, h = 0.17, neck = true): void {
  const [x, y, z] = base;
  bx(b, [w, h, w], [x, y + h / 2, z], col, { skip: 'bk', fc: { f: label } });
  if (neck) bx(b, [w * 0.35, h * 0.45, w * 0.35], [x, y + h * 1.22, z], col, { skip: 'bkf' });
}

/** Shop goods on a shelf from x0 to x1 at height y, shelf front edge at z, depth d, at most hMax tall. */
export type Stock = 'general' | 'grocery' | 'hardware' | 'tailor' | 'apothecary' | 'saloon' | 'ammo';
export const STOCKS: Stock[] = ['general', 'grocery', 'hardware', 'tailor', 'apothecary', 'saloon', 'ammo'];
export function goods(b: PartBuilder, rng: Rng, stock: Stock, x0: number, x1: number, y: number, z: number, d: number, hMax: number, maxTris = Infinity): void {
  const t0 = b.triangleCount;
  const kinds: Record<Stock, string[]> = {
    general: ['tin', 'jar', 'box', 'cloth', 'tin', 'box', 'sack', 'bottle'],
    grocery: ['tin', 'tin', 'jar', 'sack', 'box', 'tin', 'jar'],
    hardware: ['box', 'box', 'coil', 'tin', 'lamp', 'box'],
    tailor: ['cloth', 'cloth', 'cloth', 'box', 'hat'],
    apothecary: ['phial', 'phial', 'jar', 'phial', 'box'],
    saloon: ['bottle', 'bottle', 'bottle', 'glass'],
    ammo: ['ammo', 'ammo', 'ammo', 'box'],
  };
  const labelCols = [PAL.signRed, PAL.paintBlue, PAL.paintMustard, PAL.paintGreen, PAL.paintCream];
  const zc = z + d * 0.45;
  let x = x0 + 0.02;
  const sk = { skip: 'bk' };
  while (x < x1 - 0.08 && b.triangleCount - t0 + 24 <= maxTris) {
    const k = rng.pick(kinds[stock]);
    let w = 0.1;
    const room = x1 - x;
    if (k === 'tin') {
      const n = Math.max(1, Math.min(rng.int(2, 4), Math.floor(room / 0.08)));
      const lab = rng.pick(labelCols);
      w = n * 0.075;
      bx(b, [w, 0.1, 0.07], [x + w / 2, y + 0.05, zc], PAL.tin, { ...sk, fc: { f: lab } });
      for (let i = 1; i < n; i++) decal(b, 0.008, 0.1, [x + i * 0.075, y + 0.05, zc - 0.036], shade(lab, -0.4));
      if (n >= 3 && hMax > 0.22) bx(b, [0.15, 0.1, 0.07], [x + w / 2, y + 0.15, zc], PAL.tin, { skip: 'k', fc: { f: lab } });
    } else if (k === 'jar' || k === 'phial') {
      const big = k === 'jar';
      const n = big ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const col = big ? rng.pick([0xc98a3a, 0xa24b3a, 0x7a9a4a, 0xd8c070]) : rng.pick([0x4f79a8, 0x6b4a22, 0x7a4a6a, 0x3f8f8a]);
        const xx = x + (big ? 0.05 : 0.03) + i * (big ? 0.1 : 0.065);
        if (big) {
          const h = Math.min(0.14, hMax - 0.03);
          bx(b, [0.085, h, 0.085], [xx, y + h / 2, zc], col, sk);
          bx(b, [0.09, 0.025, 0.09], [xx, y + h + 0.012, zc], PAL.tin, { skip: 'kb' });
        } else bottleLo(b, [xx, y, zc], col, PAL.paintWhite, 0.05, 0.1, i === 1);
      }
      w = big ? 0.2 : 0.19;
    } else if (k === 'box' || k === 'ammo') {
      const ammo = k === 'ammo';
      w = Math.min(room, ammo ? 0.3 : rng.range(0.14, 0.26));
      const col = ammo ? rng.pick([PAL.signRed, PAL.paintGreen, PAL.paintMustard, PAL.paintBlue]) : rng.pick([PAL.canvas, PAL.woodPale, PAL.paintCream, PAL.paintRed, PAL.paintSage]);
      if (ammo) {
        const rows = Math.max(1, Math.min(3, Math.floor(hMax / 0.07)));
        for (let r = 0; r < rows; r++) bx(b, [0.13, 0.06, 0.09], [x + 0.07 + (r % 2) * 0.12, y + 0.03 + Math.floor(r / 2) * 0.062, zc], col, { ...sk, fc: { f: PAL.paintCream } });
      } else {
        const h = Math.min(hMax, rng.range(0.1, 0.2));
        bx(b, [w - 0.01, h, d * 0.8], [x + w / 2, y + h / 2, zc], col, { ...sk, fc: { f: shade(col, -0.2) } });
      }
    } else if (k === 'cloth') {
      w = 0.22;
      const n = Math.max(1, Math.min(3, Math.floor(hMax / 0.07)));
      for (let i = 0; i < n; i++) bx(b, [0.2, 0.065, d * 0.85], [x + 0.11, y + 0.033 + i * 0.068, zc], vary(rng, rng.pick(PAINTS), 0.1), sk);
    } else if (k === 'sack') {
      w = 0.2;
      const h = Math.min(hMax, 0.22);
      bx(b, [0.18, h, d * 0.7], [x + 0.1, y + h / 2, zc], PAL.canvas, { ...sk, fc: { f: shade(PAL.canvas, -0.05) } });
      bx(b, [0.1, 0.04, d * 0.4], [x + 0.1, y + h + 0.02, zc], shade(PAL.canvas, -0.15), { skip: 'bk' });
    } else if (k === 'coil') {
      w = 0.2;
      cyl(b, 0.09, 0.06, 6, [x + 0.1, y, zc], PAL.rope, { cap: shade(PAL.rope, -0.2) });
    } else if (k === 'lamp') {
      w = 0.13;
      bx(b, [0.09, 0.05, 0.09], [x + 0.065, y + 0.025, zc], PAL.brass, sk);
      bx(b, [0.06, Math.min(0.11, hMax - 0.06), 0.06], [x + 0.065, y + 0.05 + Math.min(0.11, hMax - 0.06) / 2, zc], PAL.glass, sk);
    } else if (k === 'hat') {
      w = 0.26;
      bx(b, [0.24, 0.02, 0.2], [x + 0.13, y + 0.01, zc], PAL.ink, sk);
      bx(b, [0.13, Math.min(0.1, hMax - 0.02), 0.11], [x + 0.13, y + 0.02 + Math.min(0.1, hMax - 0.02) / 2, zc], PAL.ink, sk);
    } else if (k === 'glass') {
      w = 0.18;
      for (let i = 0; i < 3; i++) bx(b, [0.045, 0.08, 0.045], [x + 0.03 + i * 0.06, y + 0.04, zc], PAL.glass, sk);
    } else {
      w = 0.09;
      bottleLo(b, [x + 0.045, y, zc], rng.pick([0x8a5a2a, 0x3e5a35, 0x6b4a22, 0x4f79a8]), rng.pick([PAL.paintCream, PAL.chalk, PAL.signGold]));
    }
    x += w + rng.range(0.01, 0.05);
  }
}

/** Gilt picture frame of w x h, centred at c, facing -Z, depth d. Returns inner rect half sizes. */
export function frame(b: PartBuilder, w: number, h: number, c: Vec3, col: number = PAL.gold, t = 0.07, d = 0.05): void {
  const [x, y, z] = c;
  bx(b, [w, t, d], [x, y + h / 2 - t / 2, z], col);
  bx(b, [w, t, d], [x, y - h / 2 + t / 2, z], col);
  bx(b, [t, h - 2 * t, d], [x - w / 2 + t / 2, y, z], col);
  bx(b, [t, h - 2 * t, d], [x + w / 2 - t / 2, y, z], col);
}

/** Small upholstered chair seat/back helper for dining-type chairs. Front is -Z. */
export function simpleChair(b: PartBuilder, col: number, seatCol: number | null, style: 'spindle' | 'ladder' | 'plain' | 'padded' = 'plain'): void {
  const sw = 0.44, sd = 0.42, sh = 0.45;
  for (const sx of [-1, 1]) {
    bx(b, [0.045, sh, 0.045], [sx * 0.19, sh / 2, -0.18], col, { skip: 't' });
    bx(b, [0.045, sh + 0.48, 0.045], [sx * 0.19, (sh + 0.48) / 2, 0.18], col);
  }
  bx(b, [sw, 0.045, sd], [0, sh - 0.022, 0], col);
  if (seatCol !== null) bx(b, [sw - 0.06, 0.04, sd - 0.06], [0, sh + 0.02, -0.01], seatCol, { skip: 'b' });
  bx(b, [0.34, 0.03, 0.03], [0, 0.16, -0.18], shade(col, -0.15));
  if (style === 'spindle') {
    bx(b, [sw, 0.06, 0.05], [0, sh + 0.46, 0.18], col);
    for (const x of [-0.1, 0, 0.1]) bx(b, [0.025, 0.4, 0.025], [x, sh + 0.23, 0.18], shade(col, 0.1), { skip: 'tb' });
  } else if (style === 'ladder') {
    for (const yy of [0.18, 0.31, 0.44]) bx(b, [0.34, 0.055, 0.025], [0, sh + yy, 0.18], shade(col, 0.08));
  } else if (style === 'padded') {
    bx(b, [0.36, 0.36, 0.05], [0, sh + 0.26, 0.18], seatCol ?? col);
    bx(b, [0.42, 0.05, 0.06], [0, sh + 0.48, 0.18], col);
  } else {
    bx(b, [0.38, 0.16, 0.03], [0, sh + 0.38, 0.18], shade(col, 0.08));
    bx(b, [0.06, 0.2, 0.025], [0, sh + 0.2, 0.18], shade(col, 0.08));
  }
}

export function rad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Flat polygon (convex, fan-triangulated) whose normal is flipped to agree with `hint`. */
export function poly(b: PartBuilder, pts: Vec3[], col: ColorInput, hint: Vec3): void {
  const [a, p1, p2] = pts as [Vec3, Vec3, Vec3];
  const e1 = [p1[0] - a[0], p1[1] - a[1], p1[2] - a[2]];
  const e2 = [p2[0] - a[0], p2[1] - a[1], p2[2] - a[2]];
  const n = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
  const ok = n[0]! * hint[0] + n[1]! * hint[1] + n[2]! * hint[2] >= 0;
  for (let i = 1; i < pts.length - 1; i++) {
    if (ok) b.tri(pts[0]!, pts[i]!, pts[i + 1]!, col);
    else b.tri(pts[0]!, pts[i + 1]!, pts[i]!, col);
  }
}

/**
 * Pie-slice slab (half-moon tables, arcs). Angle a: point = (sin a, cos a) * r in x,z, so a = PI is -Z.
 * Base at base[1], height h. Pass a0 < a1.
 */
export function arcSlab(b: PartBuilder, r: number, h: number, base: Vec3, a0: number, a1: number, segs: number, col: ColorInput, topCol?: ColorInput): void {
  const [cx, y0, cz] = base;
  const y1 = y0 + h;
  const P = (a: number, y: number): Vec3 => [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r];
  for (let i = 0; i < segs; i++) {
    const a = a0 + ((a1 - a0) * i) / segs;
    const c = a0 + ((a1 - a0) * (i + 1)) / segs;
    b.quad(P(a, y0), P(c, y0), P(c, y1), P(a, y1), col);
    b.tri([cx, y1, cz], P(a, y1), P(c, y1), topCol ?? col);
    if (!skipFloor || y0 > 0.002) b.tri([cx, y0, cz], P(c, y0), P(a, y0), col);
  }
  if (a1 - a0 < Math.PI * 2 - 1e-3) {
    b.quad(P(a1, y0), [cx, y0, cz], [cx, y1, cz], P(a1, y1), col);
    b.quad([cx, y0, cz], P(a0, y0), P(a0, y1), [cx, y1, cz], col);
  }
}

/** Ring of n boxes approximating a circular rail of radius r at height y (rail thickness t x h). */
export function ring(b: PartBuilder, r: number, y: number, n: number, t: number, h: number, col: ColorInput, cx = 0, cz = 0, a0 = 0, a1 = Math.PI * 2): void {
  const full = a1 - a0 >= Math.PI * 2 - 1e-3;
  const segs = full ? n : n;
  const step = (a1 - a0) / segs;
  const len = 2 * r * Math.sin(step / 2) + t * 0.5;
  for (let i = 0; i < segs; i++) {
    const a = a0 + step * (i + 0.5);
    const rr = r * Math.cos(step / 2);
    bx(b, [len, h, t], [cx + Math.sin(a) * rr, y, cz + Math.cos(a) * rr], col, { rot: [0, a, 0] });
  }
}

/** Upright barrel with a bulge and two hoops. base = bottom centre. */
export function barrel(b: PartBuilder, r: number, h: number, base: Vec3, col: number, sides = 8): void {
  const [x, y, z] = base;
  cyl(b, r * 0.86, h / 2, sides, [x, y, z], col, { rt: r, cap: shade(col, 0.1) });
  cyl(b, r, h / 2, sides, [x, y + h / 2, z], col, { rt: r * 0.86, cap: shade(col, 0.1) });
  tube(b, r * 0.95, 0.04, sides, [x, y + h * 0.16, z], PAL.iron, r * 0.98);
  tube(b, r * 0.98, 0.04, sides, [x, y + h * 0.8, z], PAL.iron, r * 0.95);
}

/** Convex outline in the XY plane (counter-clockwise or not), extruded along Z by depth, centred at c. */
export function extrude(b: PartBuilder, pts: [number, number][], depth: number, c: Vec3, col: ColorInput, frontCol?: ColorInput, skipBack = false): void {
  const [cx, cy, cz] = c;
  const zf = cz - depth / 2, zb = cz + depth / 2;
  const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const my = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  poly(b, pts.map(([x, y]) => [cx + x, cy + y, zf] as Vec3), frontCol ?? col, [0, 0, -1]);
  if (!skipBack) poly(b, pts.map(([x, y]) => [cx + x, cy + y, zb] as Vec3), col, [0, 0, 1]);
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i]!, [x1, y1] = pts[(i + 1) % pts.length]!;
    const ex = (x0 + x1) / 2 - mx, ey = (y0 + y1) / 2 - my;
    poly(b, [[cx + x0, cy + y0, zf], [cx + x1, cy + y1, zf], [cx + x1, cy + y1, zb], [cx + x0, cy + y0, zb]], col, [ex, ey, 0]);
  }
}

/** A single flat quad (2 triangles) of w x h centred at c, facing 'f' (-Z), 'k' (+Z), 't' (+Y), 'r' (+X) or 'l' (-X). */
export function decal(b: PartBuilder, w: number, h: number, c: Vec3, col: ColorInput, face: 'f' | 'k' | 't' | 'r' | 'l' = 'f'): void {
  const [x, y, z] = c;
  const hw = w / 2, hh = h / 2;
  if (face === 'f') b.quad([x + hw, y - hh, z], [x - hw, y - hh, z], [x - hw, y + hh, z], [x + hw, y + hh, z], col);
  else if (face === 'k') b.quad([x - hw, y - hh, z], [x + hw, y - hh, z], [x + hw, y + hh, z], [x - hw, y + hh, z], col);
  else if (face === 't') b.quad([x - hw, y, z + hh], [x + hw, y, z + hh], [x + hw, y, z - hh], [x - hw, y, z - hh], col);
  else if (face === 'r') b.quad([x, y - hh, z + hw], [x, y - hh, z - hw], [x, y + hh, z - hw], [x, y + hh, z + hw], col);
  else b.quad([x, y - hh, z - hw], [x, y - hh, z + hw], [x, y + hh, z + hw], [x, y + hh, z - hw], col);
}

/** Open tube (side walls only, no caps) standing on base: hoops, bands, rims. */
export function tube(b: PartBuilder, r: number, h: number, sides: number, base: Vec3, col: ColorInput, rt = r): void {
  const [x, y, z] = base;
  for (let i = 0; i < sides; i++) {
    const a0 = Math.PI / sides + (i / sides) * Math.PI * 2, a1 = Math.PI / sides + ((i + 1) / sides) * Math.PI * 2;
    b.quad(
      [x + Math.sin(a0) * r, y, z + Math.cos(a0) * r], [x + Math.sin(a1) * r, y, z + Math.cos(a1) * r],
      [x + Math.sin(a1) * rt, y + h, z + Math.cos(a1) * rt], [x + Math.sin(a0) * rt, y + h, z + Math.cos(a0) * rt], col,
    );
  }
}

export interface ItemSpec<O> {
  id: string;
  name: string;
  /** item/<kind> */
  kind: string;
  material: Material;
  mass_kg: number;
  hold?: 'one_hand' | 'two_hand';
  breakable?: boolean;
  interact?: Interact;
  /** Where the hand grips, relative to the base-centre origin. Rotation: anchor -Z points the item's business end. */
  grip: Vec3;
  gripRot?: Vec3;
  defaults?: O;
  variants?: KitVariant<O>[];
  over?: string;
  draw(b: PartBuilder, rng: Rng, o: O, m: ModelBuilder): Record<string, unknown> | void;
}

/**
 * Small hand-sized item. Origin at the base centre (so it sits on a table with no offset);
 * the `grip` anchor marks where a hand holds it. No colliders: the game uses a bounds box or a small sphere.
 */
export function item<O extends object = Record<string, never>>(s: ItemSpec<O>): KitEntry<O> {
  return def<O>({
    id: s.id,
    name: s.name,
    category: `item/${s.kind}`,
    defaults: (s.defaults ?? {}) as O,
    variants: s.variants,
    over: s.over,
    build({ o, rng, m, b }) {
      const extra = s.draw(b, rng, o, m) ?? {};
      m.anchor('grip', s.grip, s.gripRot ?? [0, 0, 0]);
      return {
        material: s.material,
        breakable: s.breakable ?? (s.material === 'glass' || s.material === 'paper' || s.material === 'food'),
        interact: s.interact ?? 'use',
        mass_kg: s.mass_kg,
        hold: s.hold ?? 'one_hand',
        origin: 'base_centre',
        ...extra,
      };
    },
  });
}
