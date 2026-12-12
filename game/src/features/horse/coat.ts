/**
 * Coats for box horses, from the colour recipes in data/horses/coats.json (pure: no three, no DOM).
 *
 * A coat is the factorised phenotype key colour|pattern|face|legs|primitive|grey|finish (§h.3, §k.5).
 * The rig asks `CoatPainter.color(...)` for the colour of every cell of every box: boxes on patterned
 * coats are cut into ~8 cm cells and each cell is painted from masks evaluated in model space at the
 * rest pose, so patterns cross box seams continuously (coats.json render_notes.box_texture).
 * Layers are applied in coats.json render_order.
 */
import coatsJson from '../../../../data/horses/coats.json';

export interface ColourRecipe {
  body_hex: string; mane_hex: string; tail_hex: string; legs_hex: string; muzzle_hex: string; skin_hex: string;
  eye_hex: string; hoof_hex: string; dorsal_stripe_hex: string | null; leg_barring: boolean; dapples: boolean;
}
interface PatternLayer { kind: 'spotting' | 'roan' | 'leopard'; mask: string; white_coverage?: number; params: Record<string, unknown> }
interface CoatsFile {
  render_notes: { spotting_white_hex: string; white_skin_hex: string };
  colours: { id: string; display_name: string; recipe: ColourRecipe }[];
  patterns: { id: string; display_name: string; layers: PatternLayer[] }[];
  face_markings: { id: string; display_name: string; recipe: { white_boxes: { on: string; u: number; v: number; w_m: number; h_m: number }[] } }[];
  leg_markings: { id: string; display_name: string; recipe: { white_height_frac_of_leg: number; legs_affected: number } }[];
  primitive_marks: { id: string; recipe: { faint_dorsal_stripe_alpha: number } }[];
  grey_stages: { id: string; display_name: string; recipe: { white_mix: number; dapples: boolean; flecks: boolean; head_first?: boolean; target_hex?: string; mane_target_hex?: string; dapple_hex?: string; eye_rings?: boolean } }[];
  finishes: { id: string; recipe: { specular: number; metallic_tint: number } }[];
}
export const COATS = coatsJson as unknown as CoatsFile;

export interface CoatSpec {
  colour: string;
  pattern: string;
  face: string;
  legs: string;
  primitive: string;
  grey: string;
  finish: string;
  /** Seed for per-horse pattern placement (spots, patch edges, which legs). */
  uid: number;
}

export function parseCoatKey(key: string, uid = 1): CoatSpec {
  const [colour = 'bay', pattern = 'solid', face = 'none', legs = 'none', primitive = 'none', grey = 'none', finish = 'matte'] = key.split('|');
  return { colour, pattern, face, legs, primitive, grey, finish, uid };
}
export const coatKey = (c: CoatSpec): string => [c.colour, c.pattern, c.face, c.legs, c.primitive, c.grey, c.finish].join('|');

/** Parts of the rig, so masks know what they are painting. */
export type Part =
  | 'barrel' | 'chest' | 'quarters' | 'withers' | 'neck' | 'head' | 'muzzle' | 'jaw' | 'nostril' | 'ear' | 'ear_inner'
  | 'eye' | 'eye_white' | 'eyelid' | 'mane' | 'forelock' | 'tail' | 'upper_leg' | 'lower_leg' | 'fetlock' | 'hoof' | 'feather';

/** Cell description handed to the painter. Positions in metres in the horse's model space at rest (faces -Z). */
export interface Cell {
  part: Part;
  /** Leg index LH LF RH RF for leg parts, else -1. */
  leg: number;
  /** Model-space position, normalised by the body scale s (so 1.0 = 1 m on the 1.6 m reference). */
  x: number; y: number; z: number;
  /** Outward normal of the face in model space. */
  nx: number; ny: number; nz: number;
  /** For head and muzzle: face-local coordinates. u across (0 left .. 1 right), v along (0 muzzle end .. 1 poll), face id. */
  u?: number; v?: number; face?: 'front' | 'side' | 'bottom' | 'back' | 'muzzle_front';
  /** Fraction up the leg from the ground (0 at the hoof sole, 1 at the elbow or stifle), for leg parts. */
  legFrac?: number;
}

export type RGB = [number, number, number];

export function hexToRgb(hex: string): RGB {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const darken = (a: RGB, k: number): RGB => [a[0] * (1 - k), a[1] * (1 - k), a[2] * (1 - k)];

/** Integer hash noise in [0,1) for (x, y, z, seed): stable across machines. */
export function hash3(x: number, y: number, z: number, seed: number): number {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(z | 0, 0x9e3779b1) ^ Math.imul(seed | 0, 0x85ebca6b);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
/** Smooth value noise in [0,1). */
export function vnoise(x: number, y: number, z: number, seed: number): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const s = (t: number) => t * t * (3 - 2 * t);
  const u = s(xf), v = s(yf), w = s(zf);
  let r = 0;
  for (let dz = 0; dz < 2; dz++) for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
    const k = (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
    r += k * hash3(xi + dx, yi + dy, zi + dz, seed);
  }
  return r;
}

const BODY_PARTS: ReadonlySet<Part> = new Set(['barrel', 'chest', 'quarters', 'withers', 'neck', 'upper_leg', 'jaw']);

export class CoatPainter {
  readonly spec: CoatSpec;
  readonly colourName: string;
  readonly patternName: string;
  readonly recipe: ColourRecipe;
  readonly layers: PatternLayer[];
  readonly specular: number;
  /** Shown name: "Bay Tobiano", "Dapple Grey (born Black)"... */
  readonly displayName: string;
  private body: RGB; private mane: RGB; private tail: RGB; private legsC: RGB; private muzzle: RGB; private skin: RGB;
  private eye: RGB; private hoofC: RGB; private stripe: RGB | null;
  private white: RGB; private whiteSkin: RGB;
  private greyMix: number; private greyTarget: RGB; private greyMane: RGB | null; private greyDapples: boolean; private greyFlecks: boolean; private greyHeadFirst: boolean;
  private dappleHex: RGB;
  private faceBoxes: { on: string; u: number; v: number; w_m: number; h_m: number }[];
  private legWhite: number; private legsWhite: boolean[];
  private faintStripe: number;
  private seed: number;
  /** Patterned or marked coats need subdivided boxes; plain coats stay at 12 triangles a box. */
  readonly detailed: boolean;

  constructor(spec: CoatSpec) {
    this.spec = spec;
    const colour = COATS.colours.find((c) => c.id === spec.colour) ?? COATS.colours.find((c) => c.id === 'bay')!;
    const pattern = COATS.patterns.find((p) => p.id === spec.pattern) ?? { id: 'solid', display_name: '', layers: [] };
    const face = COATS.face_markings.find((f) => f.id === spec.face) ?? COATS.face_markings[0]!;
    const legs = COATS.leg_markings.find((f) => f.id === spec.legs) ?? COATS.leg_markings[0]!;
    const prim = COATS.primitive_marks.find((f) => f.id === spec.primitive) ?? COATS.primitive_marks[0]!;
    const grey = COATS.grey_stages.find((f) => f.id === spec.grey) ?? COATS.grey_stages[0]!;
    const finish = COATS.finishes.find((f) => f.id === spec.finish) ?? COATS.finishes[0]!;
    this.seed = spec.uid | 0;
    this.colourName = colour.display_name;
    this.patternName = pattern.display_name;
    this.recipe = colour.recipe;
    this.layers = pattern.layers;
    const r = colour.recipe;
    this.body = hexToRgb(r.body_hex); this.mane = hexToRgb(r.mane_hex); this.tail = hexToRgb(r.tail_hex);
    this.legsC = hexToRgb(r.legs_hex); this.muzzle = hexToRgb(r.muzzle_hex); this.skin = hexToRgb(r.skin_hex);
    this.eye = hexToRgb(r.eye_hex); this.hoofC = hexToRgb(r.hoof_hex);
    this.stripe = r.dorsal_stripe_hex ? hexToRgb(r.dorsal_stripe_hex) : null;
    this.white = hexToRgb(COATS.render_notes.spotting_white_hex);
    this.whiteSkin = hexToRgb(COATS.render_notes.white_skin_hex);
    this.greyMix = grey.recipe.white_mix;
    this.greyTarget = hexToRgb(grey.recipe.target_hex ?? '#FFFFFF');
    this.greyMane = grey.recipe.mane_target_hex ? hexToRgb(grey.recipe.mane_target_hex) : null;
    this.greyDapples = grey.recipe.dapples;
    this.greyFlecks = grey.recipe.flecks;
    this.greyHeadFirst = !!grey.recipe.head_first;
    this.dappleHex = hexToRgb(grey.recipe.dapple_hex ?? '#5E5E62');
    this.faceBoxes = face.recipe.white_boxes;
    this.legWhite = legs.recipe.white_height_frac_of_leg;
    // hind legs first (LH, RH, LF, RF); the uid's low bit swaps the fore order (coats.json leg_markings_note)
    const order = (this.seed & 1) ? [0, 2, 3, 1] : [0, 2, 1, 3];
    this.legsWhite = [false, false, false, false];
    for (let i = 0; i < legs.recipe.legs_affected; i++) this.legsWhite[order[i]!] = true;
    this.faintStripe = prim.recipe.faint_dorsal_stripe_alpha;
    if (this.faintStripe > 0 && !this.stripe) this.stripe = darken(this.body, 0.25);
    this.specular = finish.recipe.specular + (finish.recipe.metallic_tint > 0 ? 0 : 0);
    this.detailed = this.layers.length > 0 || this.greyDapples || this.greyFlecks || !!r.dorsal_stripe_hex || r.leg_barring || this.faintStripe > 0;
    const g = grey.recipe.white_mix >= 0.85 ? grey.display_name : null;
    this.displayName = [g ?? (grey.display_name ? grey.display_name + ' ' + this.colourName : this.colourName), pattern.display_name].filter(Boolean).join(' ').trim();
  }

  /** Cells per metre for a part (0 = one cell per face). */
  detail(part: Part): number {
    if (part === 'eye' || part === 'eye_white' || part === 'nostril' || part === 'hoof' || part === 'ear_inner' || part === 'eyelid') return 0;
    if (part === 'mane' || part === 'forelock' || part === 'tail') return this.greyFlecks ? 6 : 0;
    if (part === 'head' || part === 'muzzle') return this.faceBoxes.length || this.layers.length || this.greyHeadFirst ? 14 : 0;
    if (part === 'lower_leg' || part === 'fetlock') return this.legWhite > 0 || this.layers.length || this.recipe.leg_barring ? 14 : 0;
    return this.detailed ? 12 : 0;
  }

  /** Paint one cell: sRGB 0..1. */
  color(c: Cell): RGB {
    const p = c.part;
    // ----- fixed parts -----
    if (p === 'eye') return this.leopardSclera() ? [0.1, 0.07, 0.05] : this.eye;
    if (p === 'eye_white') return this.leopardSclera() ? [0.95, 0.93, 0.9] : darken(this.eye, 0.2);
    if (p === 'nostril') return [0.12, 0.09, 0.08];
    if (p === 'ear_inner') return mix(this.skin, [0.35, 0.25, 0.22], 0.5);
    if (p === 'hoof') {
      const whiteLeg = c.leg >= 0 && (this.legsWhite[c.leg] || this.allWhite());
      const base = whiteLeg ? hexToRgb('#B49B78') : this.hoofC;
      if (this.leopardSclera() && Math.floor(c.x * 40 + c.z * 10) % 2 === 0) return hexToRgb('#B49B78');
      return base;
    }
    // ----- colour layer -----
    let col: RGB;
    if (p === 'mane' || p === 'forelock') col = this.mane;
    else if (p === 'tail') col = this.tail;
    else if (p === 'muzzle' || p === 'nostril') col = this.muzzle;
    else if (p === 'lower_leg' || p === 'fetlock' || p === 'feather') col = this.legsC;
    else if (p === 'eyelid') col = darken(this.body, 0.1);
    else col = this.body;
    if (p === 'ear') col = mix(this.body, this.mane, 0.35);
    // points shade into the upper leg near the knee/hock
    if (p === 'upper_leg' && (c.legFrac ?? 1) < 0.62) col = mix(this.body, this.legsC, 0.6);
    // ----- primitive: dorsal stripe and leg barring (dun) -----
    if (this.stripe && Math.abs(c.x) < 0.045 && c.ny > 0.5 && (BODY_PARTS.has(p) || p === 'barrel')) {
      col = mix(col, this.stripe, this.recipe.dorsal_stripe_hex ? 1 : this.faintStripe);
    }
    if (this.recipe.leg_barring && (p === 'lower_leg' || p === 'upper_leg') && (c.legFrac ?? 1) > 0.32 && (c.legFrac ?? 1) < 0.66) {
      if (Math.floor((c.legFrac ?? 0) * 26) % 3 === 0) col = darken(this.legsC, 0.25);
    }
    let white = 0;
    const solidMane = p === 'mane' || p === 'forelock' || p === 'tail';
    // ----- pattern layers -----
    for (const L of this.layers) {
      if (L.kind === 'roan') {
        const excl = (L.params.exclude as string[] | undefined) ?? [];
        const ex = (p === 'head' || p === 'muzzle' || p === 'ear') && excl.includes('head') || (p === 'lower_leg' || p === 'fetlock') && excl.includes('lower_legs') || solidMane;
        if (!ex) {
          const frac = (L.params.white_hair_fraction as number) ?? 0.45;
          const n = hash3(Math.floor(c.x * 30), Math.floor(c.y * 30), Math.floor(c.z * 30), this.seed + 7);
          col = mix(col, this.white, frac * (0.6 + 0.8 * n) * 0.8);
        }
      } else if (L.kind === 'leopard') {
        if (solidMane) continue;
        white = Math.max(white, this.leopard(L, c, col));
        if (white < 0) { white = 0; }
      } else {
        if (solidMane && L.mask !== 'all_white' && L.mask !== 'nearly_white') {
          // tobiano tails are often two-tone
          if (p === 'tail' && L.mask.startsWith('vertical') && hash3(1, 2, 3, this.seed) < 0.5) white = Math.max(white, 1);
          continue;
        }
        white = Math.max(white, this.spotting(L, c));
      }
    }
    // ----- grey: lerp pigment toward the stage target (white areas stay white) -----
    if (this.greyMix > 0 && p !== 'eye') {
      let k = this.greyMix;
      const target = solidMane && this.greyMane ? this.greyMane : this.greyTarget;
      if (this.greyHeadFirst && (p === 'head' || p === 'muzzle' || p === 'ear' || p === 'eyelid')) k = Math.min(1, k * 1.8);
      if (this.greyHeadFirst && k < 0.3 && !(p === 'head' || p === 'muzzle')) k *= 0.5;
      col = mix(col, target, k);
      if (this.greyDapples && (p === 'barrel' || p === 'quarters' || p === 'chest' || p === 'neck' || p === 'upper_leg')) {
        const d = vnoise(c.x * 9, c.y * 9, c.z * 9, this.seed + 3);
        if (d > 0.62) col = mix(col, this.greyTarget, 0.0); else col = mix(col, this.dappleHex, 0.55);
      }
      if (this.greyFlecks && hash3(Math.floor(c.x * 40), Math.floor(c.y * 40), Math.floor(c.z * 40), this.seed + 11) < 0.18) col = mix(col, this.body, 0.8);
    }
    // ----- face markings -----
    if ((p === 'head' || p === 'muzzle' || p === 'nostril') && this.faceBoxes.length) {
      if (this.faceWhite(c)) white = Math.max(white, 1);
    }
    // ----- leg markings: white from the coronet up -----
    if ((p === 'lower_leg' || p === 'fetlock' || p === 'upper_leg' || p === 'feather') && c.leg >= 0 && this.legsWhite[c.leg]) {
      const lf = c.legFrac ?? 1;
      const edge = this.legWhite + (hash3(Math.floor(c.x * 50), 0, Math.floor(c.z * 50), this.seed + 5) - 0.5) * 0.04;
      if (lf <= edge) white = Math.max(white, 1);
    }
    if (p === 'feather' && (this.spec.legs !== 'none')) white = Math.max(white, 0.85);
    if (white > 0) col = mix(col, this.white, white);
    if (p === 'muzzle' && white > 0.5) col = mix(col, this.whiteSkin, 0.45);
    return col;
  }

  private allWhite(): boolean { return this.layers.some((l) => l.mask === 'all_white' || l.mask === 'nearly_white'); }
  private leopardSclera(): boolean { return this.layers.some((l) => l.kind === 'leopard' && l.params.white_sclera === true); }

  /** Spotting masks (tobiano, frame, sabino, splash, white). Returns 0..1 whiteness. */
  private spotting(L: PatternLayer, c: Cell): number {
    const s = this.seed, x = c.x, y = c.y, z = c.z;
    const head = c.part === 'head' || c.part === 'muzzle' || c.part === 'ear' || c.part === 'jaw';
    const leg = c.part === 'lower_leg' || c.part === 'fetlock' || c.part === 'upper_leg';
    const cov = L.white_coverage ?? 0.4;
    const n = (f: number, k: number) => vnoise(x * f, y * f, z * f, s + k);
    switch (L.mask) {
      case 'all_white': {
        // keep a few coloured flecks on the topline
        if ((L.params.keep_coloured as string[] | undefined)?.includes('topline_flecks') && c.ny > 0.6 && Math.abs(x) < 0.08 && hash3(Math.floor(z * 12), 0, 0, s) < 0.25) return 0;
        return 1;
      }
      case 'nearly_white': return c.part === 'ear' || (c.ny > 0.7 && Math.abs(x) < 0.06 && n(5, 1) < 0.3) ? 0 : 1;
      case 'vertical_bands':
        return this.tobiano(c, cov, head, leg);
      case 'lateral_patches':
        return this.frame(c, cov, head);
      case 'from_legs_and_belly': {
        if (leg) return (c.legFrac ?? 1) < 0.35 + n(6, 2) * 0.5 ? 1 : 0;
        if (head) return 0;
        const belly = 0.95 + n(4, 3) * 0.35 * (cov / 0.25);
        const spots = L.params.belly_spots && y < 1.05 && n(10, 4) > 0.72 ? 1 : 0;
        return y < belly - 0.1 ? 1 : spots;
      }
      case 'dipped_from_below': {
        const frac = (L.params.dip_height_frac as number) ?? 0.35;
        if (leg) return 1;
        if (head) return c.face === 'front' || c.part === 'muzzle' ? 1 : 0;
        const level = 0.8 + frac * 0.9;
        return y < level + (n(3, 5) - 0.5) * 0.06 ? 1 : 0;
      }
      case 'lateral_and_dipped':
        return Math.max(this.frame(c, cov * 0.7, head), !head && y < 0.98 ? 1 : 0, leg ? 1 : 0);
      case 'vertical_bands_plus_lateral':
        return Math.max(this.tobiano(c, cov * 0.8, head, leg), this.frame(c, cov * 0.6, head));
      default:
        return 0;
    }
  }

  /** Tobiano: white rising from the legs and crossing the back at the withers and the hips; head stays dark. */
  private tobiano(c: Cell, cov: number, head: boolean, leg: boolean): number {
    if (head) return 0;
    if (leg) return 1;
    const s = this.seed;
    const n = vnoise(c.x * 2.2, c.y * 2.2, c.z * 2.2, s + 9);
    // bands centred over the shoulder and the hips, widened by coverage
    const zA = -0.45 + (hash3(1, 0, 0, s) - 0.5) * 0.3, zB = 0.5 + (hash3(2, 0, 0, s) - 0.5) * 0.3;
    const w = 0.12 + cov * 0.55;
    const band = Math.max(1 - Math.abs(c.z - zA) / w, 1 - Math.abs(c.z - zB) / (w * 1.1));
    const fromBelow = c.y < 0.95 + cov * 0.6 ? 0.6 : 0;
    const neck = c.part === 'neck' ? (hash3(3, 0, 0, s) < 0.5 ? 0.4 : -0.3) : 0;
    return band + fromBelow + neck + (n - 0.5) * 0.5 > 0.55 ? 1 : 0;
  }

  /** Frame overo: jagged horizontal white on the mid flank and neck, never over the topline or the legs. */
  private frame(c: Cell, cov: number, head: boolean): number {
    const s = this.seed;
    if (head) return c.face === 'front' ? 1 : 0; // frames usually carry a lot of face white
    if (c.part !== 'barrel' && c.part !== 'neck' && c.part !== 'chest') return 0;
    if (c.ny > 0.5) return 0; // never across the topline
    const n = vnoise(c.x * 4, c.y * 7, c.z * 7, s + 13);
    const midY = c.part === 'neck' ? 1.5 : 1.1;
    const dy = Math.abs(c.y - midY);
    return n * 0.9 + cov * 0.9 - dy * 1.6 > 0.55 ? 1 : 0;
  }

  /** Leopard complex. Returns 0..1 whiteness, or paints spots by returning 0 inside a spot on a white ground. */
  private leopard(L: PatternLayer, c: Cell, _col: RGB): number {
    const s = this.seed;
    const head = c.part === 'head' || c.part === 'muzzle' || c.part === 'ear';
    const spot = () => {
      const size = ((L.params.spot_size_m as number) ?? 0.1) * 1.4;
      const gx = Math.floor(c.x / size), gy = Math.floor(c.y / size), gz = Math.floor(c.z / size);
      const h = hash3(gx, gy, gz, s + 21);
      return h < 0.3;
    };
    switch (L.mask) {
      case 'whole_body_spots': return spot() ? 0 : head ? 0.4 : 1;
      case 'whole_body_white': return spot() && hash3(Math.floor(c.x * 5), Math.floor(c.y * 5), 0, s) < 0.3 ? 0 : head ? 0.5 : 1;
      case 'hip_blanket': {
        const inBlanket = c.z > -0.05 + (vnoise(c.x * 3, c.y * 3, 0, s) - 0.5) * 0.3 && c.y > 1.0 && (c.part === 'barrel' || c.part === 'quarters' || c.part === 'upper_leg' && c.y > 0.9);
        if (!inBlanket) return 0;
        return L.params.spots === false || !spot() ? 1 : 0;
      }
      case 'bony_point_roan': {
        // varnish: white hairs, darker over bony points (face, hips, knees)
        if (head && c.face !== 'front') return 0;
        const bony = Math.abs(c.z - 0.55) < 0.12 && c.y > 1.2;
        return bony ? 0 : 0.35 * vnoise(c.x * 12, c.y * 12, c.z * 12, s + 2);
      }
      default: return 0;
    }
  }

  /** Face white boxes on the head front, sides and muzzle (u across, v along the face). */
  private faceWhite(c: Cell): boolean {
    for (const b of this.faceBoxes) {
      const on = b.on;
      const face = c.part === 'muzzle' || c.part === 'nostril' ? (c.face === 'side' ? 'muzzle_side' : 'muzzle_front') : c.face === 'front' ? 'head_front' : c.face === 'side' ? 'head_sides' : 'other';
      const matches = on === face || (on === 'muzzle_all' && face.startsWith('muzzle')) || (on === 'muzzle_front' && face === 'muzzle_front');
      if (!matches) continue;
      if (on.startsWith('muzzle') && c.part === 'muzzle') {
        if (on === 'muzzle_all') return true;
        if (Math.abs((c.u ?? 0.5) - b.u) < 0.4) return true;
        continue;
      }
      const u = c.u ?? 0.5, v = c.v ?? 0.5;
      // head front face is about 0.26 m wide and 0.56 m long on the reference horse
      const du = Math.abs(u - b.u) * 0.26, dv = Math.abs(v - b.v) * 0.56;
      const wob = (hash3(Math.floor(u * 9), Math.floor(v * 9), 0, this.seed) - 0.5) * 0.02;
      if (on === 'head_sides') { if (v > b.v - b.h_m / 1.1 && v < b.v + b.h_m / 1.1 && u > 1 - b.w_m * 4) return true; continue; }
      if (du <= b.w_m / 2 + wob && dv <= b.h_m / 2 + wob) return true;
    }
    return false;
  }
}

/** A few named coats for the lab and tests (keys use coats.json ids). */
export const SAMPLE_COATS: Record<string, string> = {
  bay_blaze: 'bay|solid|blaze|sock|none|none|matte',
  chestnut_star: 'chestnut|solid|star|coronet|none|none|matte',
  black: 'black|solid|none|none|none|none|matte',
  palomino: 'cream_chestnut|solid|strip|sock|none|none|matte',
  buckskin_dun: 'dun_cream_bay|solid|none|none|none|none|matte',
  grullo: 'dun_black|solid|none|none|none|none|matte',
  bay_tobiano: 'bay|tobiano|blaze|stocking|none|none|matte',
  black_frame: 'black|frame|bald|none|none|none|matte',
  dapple_grey: 'black|solid|none|none|none|dapple|matte',
  fleabitten: 'bay|solid|none|none|none|fleabitten|matte',
  leopard: 'bay|solid_leopard|star|none|none|none|matte',
  blanket: 'black|solid_blanket|none|sock|none|none|matte',
  blue_roan: 'black|solid_roan|star|none|none|none|matte',
  splash: 'bay|splash|bald|stocking|none|none|matte',
  perlino_metallic: 'double_cream_bay|solid|none|none|none|none|metallic',
  sabino_chestnut: 'chestnut|sabino|blaze|stocking|none|none|matte',
};
