import type * as THREE from 'three';
import { ModelBuilder, PAL, PartBuilder, Rng, drawText, shade } from '../../core';
import type { ColorInput, KitEntry, KitModel, KitVariant, Vec3 } from '../../core';

/**
 * Shared helpers for the `props` area. Nothing here is exported outside the area.
 * Conventions: metres, Y up, front is -Z, origin on the ground at the footprint centre.
 */

/** Extra colours in the same dusty-toy range as PAL. */
export const PP = {
  bottleGreen: 0x5c8f4e,
  bottleBrown: 0x8a5528,
  bottleClear: 0xb9d6dc,
  bottleBlue: 0x4f72a0,
  paper: 0xeadfc4,
  paperOld: 0xd9c79c,
  burlap: 0xbca27a,
  burlapDark: 0x9b8160,
  sandbag: 0xb8a47c,
  straw: 0xd8bd66,
  clay: 0xd8743a,
  canRed: 0xb5412f,
  canBlue: 0x4f79a8,
  canYellow: 0xd6a63a,
  coat: 0x6b5a48,
  flannel: 0x9c3d33,
  dirt: 0x8c6c48,
  dirtDark: 0x6a4f35,
  ash: 0x55504a,
  ember: 0xe0662e,
  flame: 0xf2a43a,
  flameTip: 0xf7d27a,
  leaf: 0x6f8a4a,
  leafDark: 0x52693a,
  feather: 0x2f2b2c,
  beak: 0xd6a63a,
  flagBlue: 0x3d5a88,
  rug: 0x8c3a30,
  rugTrim: 0xd6a63a,
  water: 0x5b8fa8,
  pickle: 0x6f8a3a,
  card: 0xece6d8,
  felt: 0x3f6f4a,
} as const;

export type Material = 'wood' | 'metal' | 'glass' | 'cloth' | 'stone' | 'straw' | 'paper';
export type Interact = 'open' | 'sit' | 'loot' | 'read' | 'tie_horse' | 'drink' | 'use';

export interface PropMeta {
  material: Material;
  breakable: boolean;
  mass_kg?: number;
  interact?: Interact | Interact[];
  [key: string]: unknown;
}

/** Per-part gameplay facts for shootable / openable parts, stored under meta.part_meta. */
export interface PartMeta {
  material: Material;
  breakable?: boolean;
  mass_kg?: number;
  /** What the game should do when the part is hit: 'shatter', 'knock_off', 'swing', 'fall', 'open', 'spin'. */
  on_hit?: string;
}

/** Triangle budgets. Default 300; anything else is recorded here with a reason (tests read it). */
export const BUDGETS = new Map<string, { tris: number; reason: string }>();

export interface PropDef<O> {
  id: string;
  name: string;
  category: string;
  tags?: string[];
  variants?: KitVariant<O>[];
  /** Override the 300-triangle prop budget. */
  budget?: { tris: number; reason: string };
  make(o: Partial<O>, rng: Rng, m: ModelBuilder, seed: number): PropMeta;
}

/** Wrap a make() function into a KitEntry: seeded Rng, ModelBuilder, meta finish. */
export function prop<O>(d: PropDef<O>): KitEntry<O> {
  if (d.budget) BUDGETS.set(d.id, d.budget);
  return {
    id: d.id,
    name: d.name,
    category: d.category,
    tags: d.tags,
    variants: d.variants,
    build(options: Partial<O> = {}, seed = 1): KitModel {
      const rng = new Rng(seed);
      const m = new ModelBuilder(d.id);
      const meta = d.make(options, rng, m, seed);
      const model = m.finish(meta);
      coverMeta(model);
      return model;
    },
  };
}

export function budgetOf(id: string): number {
  return BUDGETS.get(id)?.tris ?? 300;
}

// ---------------------------------------------------------------------------------------------
// Colour

/** Small seed-driven tint so no two props are identical. */
export function vary(rng: Rng, hex: number, amount = 0.07): number {
  return shade(hex, rng.range(-amount, amount * 0.6));
}

export function woodTone(rng: Rng, weathered = false): number {
  const list = weathered
    ? [PAL.woodWeathered, PAL.woodGrey, PAL.woodPale]
    : [PAL.woodHoney, PAL.woodWarm, PAL.woodPale, PAL.woodWarm];
  return vary(rng, rng.pick(list));
}

// ---------------------------------------------------------------------------------------------
// Geometry

export type Face = 'px' | 'nx' | 'py' | 'ny' | 'pz' | 'nz';

export interface CubeOpts {
  rot?: Vec3;
  /** Faces to leave out (hidden ones: bottoms on the ground, ends buried in a post). */
  skip?: Face[];
  top?: ColorInput;
  /** Colour of the -Z face (front). */
  front?: ColorInput;
}

/** A box like PartBuilder.box but with optional hidden faces left out, to save triangles. */
export function cube(pb: PartBuilder, size: Vec3, center: Vec3, color: ColorInput, o: CubeOpts = {}): void {
  const [hx, hy, hz] = [size[0] / 2, size[1] / 2, size[2] / 2];
  const skip = o.skip ?? [];
  pb.push(center, o.rot ?? [0, 0, 0]);
  const v = (x: number, y: number, z: number): Vec3 => [x * hx, y * hy, z * hz];
  if (!skip.includes('px')) pb.quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), color);
  if (!skip.includes('nx')) pb.quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), color);
  if (!skip.includes('py')) pb.quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), o.top ?? color);
  if (!skip.includes('ny')) pb.quad(v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), color);
  if (!skip.includes('pz')) pb.quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), color);
  if (!skip.includes('nz')) pb.quad(v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), o.front ?? color);
  pb.pop();
}

/** A box resting on the ground or on something: bottom face left out. */
export function block(pb: PartBuilder, size: Vec3, center: Vec3, color: ColorInput, o: CubeOpts = {}): void {
  cube(pb, size, center, color, { ...o, skip: [...(o.skip ?? []), 'ny'] });
}

/**
 * A beam from point a to point b (centre-line), cross-section w (horizontal) x h.
 * Good for rails, braces, zigzag fences, legs that lean.
 */
export function bar(pb: PartBuilder, a: Vec3, b: Vec3, w: number, h: number, color: ColorInput, skip: Face[] = []): void {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-6) return;
  const pitch = Math.asin(dy / len);
  const yaw = Math.atan2(-dz, dx);
  cube(pb, [len, h, w], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], color, { rot: [0, yaw, pitch], skip });
}

export interface TubeOpts {
  rot?: Vec3;
  radiusTop?: number;
  top?: boolean;
  bottom?: boolean;
  capColor?: ColorInput;
  phase?: number;
}

/** Upright prism with optional caps (PartBuilder.prism always draws both). */
export function tube(pb: PartBuilder, radius: number, height: number, sides: number, center: Vec3, color: ColorInput, o: TubeOpts = {}): void {
  const rt = o.radiusTop ?? radius;
  const cap = o.capColor ?? color;
  const ph = o.phase ?? Math.PI / sides;
  const h = height / 2;
  pb.push(center, o.rot ?? [0, 0, 0]);
  for (let i = 0; i < sides; i++) {
    const a0 = ph + (i / sides) * Math.PI * 2;
    const a1 = ph + ((i + 1) / sides) * Math.PI * 2;
    const b0: Vec3 = [Math.sin(a0) * radius, -h, Math.cos(a0) * radius];
    const b1: Vec3 = [Math.sin(a1) * radius, -h, Math.cos(a1) * radius];
    const t0: Vec3 = [Math.sin(a0) * rt, h, Math.cos(a0) * rt];
    const t1: Vec3 = [Math.sin(a1) * rt, h, Math.cos(a1) * rt];
    pb.quad(b0, b1, t1, t0, color);
    if ((o.top ?? true) && rt > 1e-6) pb.tri([0, h, 0], t0, t1, cap);
    if ((o.bottom ?? true) && radius > 1e-6) pb.tri([0, -h, 0], b1, b0, cap);
  }
  pb.pop();
}

/** Inside walls of a ring (faces point inward): well shafts, troughs, buckets seen from above. No caps. */
export function tubeIn(pb: PartBuilder, radius: number, height: number, sides: number, center: Vec3, color: ColorInput, phase = Math.PI / sides): void {
  const [cx, cy, cz] = center;
  const h = height / 2;
  for (let i = 0; i < sides; i++) {
    const a0 = phase + (i / sides) * Math.PI * 2;
    const a1 = phase + ((i + 1) / sides) * Math.PI * 2;
    const b0: Vec3 = [cx + Math.sin(a0) * radius, cy - h, cz + Math.cos(a0) * radius];
    const b1: Vec3 = [cx + Math.sin(a1) * radius, cy - h, cz + Math.cos(a1) * radius];
    const t0: Vec3 = [b0[0], cy + h, b0[2]];
    const t1: Vec3 = [b1[0], cy + h, b1[2]];
    pb.quad(b1, b0, t0, t1, color);
  }
}

/** A flat regular polygon facing up (+Y): water surfaces, rugs, well openings, fire pits. */
export function hdisc(pb: PartBuilder, radius: number, sides: number, center: Vec3, color: ColorInput, phase = Math.PI / sides): void {
  const [cx, cy, cz] = center;
  for (let i = 0; i < sides; i++) {
    const a0 = phase + (i / sides) * Math.PI * 2;
    const a1 = phase + ((i + 1) / sides) * Math.PI * 2;
    pb.tri(center, [cx + Math.sin(a0) * radius, cy, cz + Math.cos(a0) * radius], [cx + Math.sin(a1) * radius, cy, cz + Math.cos(a1) * radius], color);
  }
}

/** A prism lying along X (barrels on their side, logs, rollers). */
export function tubeX(pb: PartBuilder, radius: number, length: number, sides: number, center: Vec3, color: ColorInput, o: TubeOpts = {}): void {
  tube(pb, radius, length, sides, center, color, { ...o, rot: [0, 0, Math.PI / 2] });
}

/** A prism lying along Z (wheels, gongs and targets seen from the front). */
export function tubeZ(pb: PartBuilder, radius: number, length: number, sides: number, center: Vec3, color: ColorInput, o: TubeOpts = {}): void {
  tube(pb, radius, length, sides, center, color, { ...o, rot: [Math.PI / 2, 0, 0] });
}

/** A flat regular polygon facing -Z (front) or +Z, one triangle per side. For painted rings and dials. */
export function disc(pb: PartBuilder, radius: number, sides: number, center: Vec3, color: ColorInput, facing: 'front' | 'back' = 'front', phase = Math.PI / sides): void {
  const [cx, cy, cz] = center;
  for (let i = 0; i < sides; i++) {
    const a0 = phase + (i / sides) * Math.PI * 2;
    const a1 = phase + ((i + 1) / sides) * Math.PI * 2;
    const p0: Vec3 = [cx + Math.cos(a0) * radius, cy + Math.sin(a0) * radius, cz];
    const p1: Vec3 = [cx + Math.cos(a1) * radius, cy + Math.sin(a1) * radius, cz];
    if (facing === 'front') pb.tri(center, p1, p0, color);
    else pb.tri(center, p0, p1, color);
  }
}

/** A flat rectangle facing -Z (front) or +Z, for paint, posters and labels. */
export function panel(pb: PartBuilder, w: number, h: number, center: Vec3, color: ColorInput, facing: 'front' | 'back' = 'front'): void {
  const [cx, cy, cz] = center;
  const l = cx - w / 2, r = cx + w / 2, b = cy - h / 2, t = cy + h / 2;
  if (facing === 'front') pb.quad([r, b, cz], [l, b, cz], [l, t, cz], [r, t, cz], color);
  else pb.quad([l, b, cz], [r, b, cz], [r, t, cz], [l, t, cz], color);
}

/** A flat rectangle facing up, for rugs, cards, paint on table tops. */
export function floorPanel(pb: PartBuilder, w: number, d: number, center: Vec3, color: ColorInput): void {
  const [cx, cy, cz] = center;
  pb.quad([cx - w / 2, cy, cz + d / 2], [cx + w / 2, cy, cz + d / 2], [cx + w / 2, cy, cz - d / 2], [cx - w / 2, cy, cz - d / 2], color);
}

/** Lettering on the front face, with an optional copy on the back. */
export function letter(pb: PartBuilder, text: string, height: number, center: Vec3, color: ColorInput, maxWidth?: number, backZ?: number): void {
  drawText(pb, text, { height, center, color, maxWidth });
  if (backZ !== undefined) drawText(pb, text, { height, center: [center[0], center[1], backZ], color, maxWidth, facing: 'back' });
}

/** A rope or chain drawn as a thin bar. */
export function rope(pb: PartBuilder, a: Vec3, b: Vec3, color: ColorInput = PAL.rope, w = 0.025): void {
  bar(pb, a, b, w, w, color);
}

/** A part built relative to its pivot and registered on the model. */
export function addPart(
  m: ModelBuilder,
  name: string,
  pivot: Vec3,
  draw: (pb: PartBuilder) => void,
  parent?: THREE.Object3D,
): THREE.Object3D {
  const pb = new PartBuilder();
  draw(pb);
  return m.part(name, pb.build(name), pivot, parent);
}

/** Add a static body built by `draw`. */
export function addBody(m: ModelBuilder, draw: (pb: PartBuilder) => void, name = 'body'): void {
  const pb = new PartBuilder();
  draw(pb);
  if (pb.triangleCount > 0) m.add(pb.build(name));
}

/** Collider materials (bullets and sound); falls back to meta.material when omitted. */
export type ColliderMaterial = Material | 'brick' | 'adobe' | 'dirt';

/** Box collider from min / max corners, with an optional per-collider material. */
export function colMinMax(m: ModelBuilder, min: Vec3, max: Vec3, tag: string, material?: ColliderMaterial): void {
  m.collider(
    [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
    [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
    tag,
    undefined,
    material,
  );
}

/** Hits before a breakable cover prop gives way, by material (meta.destructible_hits default). */
export const HITS_BY_MATERIAL: Partial<Record<Material, number>> = { wood: 8, glass: 1, paper: 1, cloth: 12, straw: 10 };

/**
 * Cover data for the AI, filled in after make(): meta.cover_height_m from the tallest cover or flippable
 * collider, and meta.destructible_hits for breakable cover unless the entry set it.
 */
function coverMeta(model: KitModel): void {
  const cover = model.colliders.filter((c) => c.tag === 'cover_low' || c.tag === 'cover_high' || c.tag === 'flippable');
  if (!cover.length) return;
  const meta = model.meta as PropMeta;
  if (meta.cover_height_m === undefined) {
    meta.cover_height_m = +Math.max(...cover.map((c) => c.center[1] + c.size[1] / 2)).toFixed(2);
  }
  if (meta.breakable && meta.destructible_hits === undefined) meta.destructible_hits = HITS_BY_MATERIAL[meta.material] ?? 8;
}

/** Cover tag from the height of a solid thing: under 1.3 m is waist-high cover. */
export function coverTag(height: number): 'cover_low' | 'cover_high' {
  return height < 1.3 ? 'cover_low' : 'cover_high';
}

export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** Deterministic numeric option with a default and clamp. */
export function num(v: number | undefined, def: number, lo: number, hi: number): number {
  return clamp(typeof v === 'number' && Number.isFinite(v) ? v : def, lo, hi);
}

export { ModelBuilder, PartBuilder, Rng, PAL, shade, drawText };
export type { Vec3, ColorInput, KitEntry };
