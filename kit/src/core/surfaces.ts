import { PAL } from './palette';
import type { PaletteName } from './palette';

/**
 * Surface classes: what a triangle is MADE OF, so the kit material can paint plank lines,
 * brick courses, shingles, weave and so on over the flat vertex colour.
 *
 * Every triangle gets a class automatically from its colour (see `surfaceOf`). Modellers never
 * have to think about it; when colour is not enough they can say it explicitly:
 *
 *   pb.box(size, centre, PAL.paintRed, { material: SURF.metalPaint })
 *   pb.withMaterial(SURF.canvas, () => { pb.box(...); pb.gable(...); })
 *
 * The numeric ids are baked into geometry (attribute `kitSurf.x`), so never renumber them.
 * 0 means "no class" and draws exactly like the old flat look.
 */
export const SURF = {
  none: 0,
  timber: 1, // raw boards: plank seams, grain, nails
  paint: 2, // painted boards: as timber but smooth paint, lap shadows, chips with wear
  brick: 3,
  stone: 4, // dressed stone blocks (ashlar)
  rubble: 5, // rough fieldstone
  adobe: 6,
  plaster: 7,
  shingle: 8,
  slate: 9,
  tin: 10, // corrugated sheet
  thatch: 11,
  glass: 12,
  iron: 13, // wrought / cast iron, steel plate: hammered, rivets, rust
  brass: 14, // brass, gold, copper, nickel: polished
  gunmetal: 15, // blued steel: brushed, worn bright at edges
  cloth: 16,
  canvas: 17,
  leather: 18,
  rope: 19,
  paper: 20,
  hay: 21,
  coal: 22,
  skin: 23,
  hair: 24,
  sign: 25, // sign paint, lettering, ink: flat with only a whisper of brush
  glow: 26, // lit window, lamp: emissive at night
  metalPaint: 27, // painted sheet metal (locomotive cabs, tenders, safes): smooth, panel seams, rivets
  felt: 28, // hat felt, wool: soft mottle, no weave
  wood: 29, // fine-grained wood on small objects (gun stocks, handles): grain only, no seams
} as const;

export type SurfaceName = keyof typeof SURF;
export type SurfaceClass = (typeof SURF)[SurfaceName];

const CLASS_NAMES: string[] = [];
for (const [k, v] of Object.entries(SURF)) CLASS_NAMES[v] = k;
export function surfaceName(cls: number): string {
  return CLASS_NAMES[cls] ?? 'none';
}

/** The palette, by family. Every PAL name must appear here (checked by tests/materials). */
export const PALETTE_SURFACE: Record<PaletteName, SurfaceClass> = {
  woodPale: SURF.timber,
  woodHoney: SURF.timber,
  woodWarm: SURF.timber,
  woodRed: SURF.timber,
  woodDark: SURF.timber,
  woodWeathered: SURF.timber,
  woodGrey: SURF.timber,
  paintCream: SURF.paint,
  paintWhite: SURF.paint,
  paintRed: SURF.paint,
  paintBarn: SURF.paint,
  paintMustard: SURF.paint,
  paintSage: SURF.paint,
  paintTeal: SURF.paint,
  paintBlue: SURF.paint,
  paintNavy: SURF.paint,
  paintPlum: SURF.paint,
  paintPink: SURF.paint,
  paintGreen: SURF.paint,
  brickRed: SURF.brick,
  brickBrown: SURF.brick,
  brickYellow: SURF.brick,
  stoneLight: SURF.stone,
  stoneGrey: SURF.stone,
  stoneDark: SURF.rubble,
  adobe: SURF.adobe,
  plaster: SURF.plaster,
  iron: SURF.iron,
  ironDark: SURF.iron,
  steel: SURF.iron,
  gunBlue: SURF.gunmetal,
  brass: SURF.brass,
  copper: SURF.brass,
  tin: SURF.iron,
  rust: SURF.iron,
  gold: SURF.brass,
  nickel: SURF.brass,
  canvas: SURF.canvas,
  leather: SURF.leather,
  leatherDark: SURF.leather,
  cloth: SURF.cloth,
  velvet: SURF.cloth,
  shingle: SURF.shingle,
  shingleRed: SURF.shingle,
  slate: SURF.slate,
  tinRoof: SURF.tin,
  thatch: SURF.thatch,
  glass: SURF.glass,
  glassLit: SURF.glow,
  glassDark: SURF.glass,
  rope: SURF.rope,
  coal: SURF.coal,
  hay: SURF.hay,
  chalk: SURF.sign,
  ink: SURF.sign,
  signRed: SURF.sign,
  signGold: SURF.sign,
  lampGlow: SURF.glow,
};

/**
 * Colours used by area palettes that the nearest-palette rule would get wrong. Exact hex only.
 * (Areas own their palettes; this table only steers the automatic guess.)
 */
const EXTRA_EXACT: Record<number, SurfaceClass> = {
  // city
  0x4f4b47: SURF.slate, // roof tar
  0x625d57: SURF.slate,
  0xcfc6ae: SURF.metalPaint, // cast-iron front, painted cream
  0x3e5a48: SURF.metalPaint, // iron green
  0x6f9c88: SURF.brass, // verdigris
  0x7a5a36: SURF.brass, // bronze
  0xc7b893: SURF.rubble, // gravel
  0xa59d8e: SURF.stone, // paving
  0x8a8376: SURF.stone,
  0x7a7266: SURF.rubble, // road
  0xc9b48a: SURF.paper, // wallpaper
  0x8a9e7a: SURF.paper,
  0xe2d6bc: SURF.plaster, // ceiling
  0x9a6b40: SURF.timber, // floor plank
  0xd4cbb6: SURF.stone, // tile
  0xb8673f: SURF.brick, // terracotta
};

/** Colours that mean "this is a person or what they wear" (wardrobe and character rigs). */
const SKIN_TONES = [0xf1d2b6, 0xeab48c, 0xe2a589, 0xcf9a6c, 0xbb8a5c, 0xa06c46, 0x845436, 0x5f3b26];
const HAIR_TONES = [0x26201e, 0x3a2a22, 0x5e3a22, 0x7a4a28, 0x8f4526, 0xb7622e, 0xb99560, 0xd8bd7c, 0x9c907c, 0x9a968e, 0xc7c4bc, 0xe6e1d4, 0x6a3f22];
const LEATHER_TONES = [0xc49a66, 0x8c5a34, PAL.leather, PAL.leatherDark, 0x5a3520, 0x3b2618, 0x2f2016];
const FELT_TONES = [0xb98a52, 0xcdb284, 0x775233, 0x4e3426, 0x86827a, 0xd5cbb4, 0x2c2829, 0x1c1a1f, 0x7a5a3c, 0xa88a62, 0x4a3526];
const STRAW_TONES = [0xdcc07c, 0xbf9c58];

interface Ref {
  rgb: [number, number, number];
  cls: SurfaceClass;
}

const toRgb = (hex: number): [number, number, number] => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];

const REFS: Ref[] = (Object.keys(PALETTE_SURFACE) as PaletteName[])
  .filter((k) => k !== 'chalk' && k !== 'ink') // too generic: everything dark or pale would snap to them
  .map((k) => ({ rgb: toRgb(PAL[k]), cls: PALETTE_SURFACE[k] }));
for (const [hex, cls] of Object.entries(EXTRA_EXACT)) REFS.push({ rgb: toRgb(Number(hex)), cls });

const EXACT = new Map<number, SurfaceClass>();
for (const k of Object.keys(PALETTE_SURFACE) as PaletteName[]) EXACT.set(PAL[k], PALETTE_SURFACE[k]);
for (const [hex, cls] of Object.entries(EXTRA_EXACT)) EXACT.set(Number(hex), cls);

/**
 * Residual of explaining colour c as `shade(ref, t)` for the best t (darken = scale toward black,
 * lighten = blend toward white), plus a small penalty for large t. Lower is a better match.
 */
function shadeResidual(c: [number, number, number], r: [number, number, number]): number {
  // darken: c = k * r, k in [0.2, 1]
  const rr = r[0] * r[0] + r[1] * r[1] + r[2] * r[2] || 1;
  let k = (c[0] * r[0] + c[1] * r[1] + c[2] * r[2]) / rr;
  let best = Infinity;
  if (k <= 1.02) {
    k = Math.max(0.2, k);
    const d = (c[0] - k * r[0]) ** 2 + (c[1] - k * r[1]) ** 2 + (c[2] - k * r[2]) ** 2;
    best = d + (1 - k) ** 2 * 900;
  }
  // lighten: 255 - c = k * (255 - r)
  const ir = [255 - r[0], 255 - r[1], 255 - r[2]];
  const ic = [255 - c[0], 255 - c[1], 255 - c[2]];
  const ii = ir[0]! * ir[0]! + ir[1]! * ir[1]! + ir[2]! * ir[2]! || 1;
  let k2 = (ic[0]! * ir[0]! + ic[1]! * ir[1]! + ic[2]! * ir[2]!) / ii;
  if (k2 <= 1.02) {
    k2 = Math.max(0.2, k2);
    const d = (ic[0]! - k2 * ir[0]!) ** 2 + (ic[1]! - k2 * ir[1]!) ** 2 + (ic[2]! - k2 * ir[2]!) ** 2;
    best = Math.min(best, d + (1 - k2) ** 2 * 900);
  }
  return best;
}

const cache = new Map<number, SurfaceClass>();

/**
 * The surface class for a colour: exact palette match first, then the nearest palette colour
 * allowing for `shade()` (trim and weathering are shades of a palette colour), else plain sign
 * paint (flat). Cached; cheap enough to call per shape.
 */
export function surfaceOf(hex: number): SurfaceClass {
  const hit = cache.get(hex);
  if (hit !== undefined) return hit;
  let cls: SurfaceClass | undefined = EXACT.get(hex);
  if (cls === undefined) {
    const c = toRgb(hex);
    let best = Infinity;
    let bestCls: SurfaceClass = SURF.sign;
    for (const r of REFS) {
      const d = shadeResidual(c, r.rgb);
      if (d < best) {
        best = d;
        bestCls = r.cls;
      }
    }
    // Far from everything (an invented accent colour): treat as painted boards if it is a mid
    // value, otherwise flat sign paint. 1600 ~ 23 levels of RGB error.
    if (best > 1600) {
      const lum = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
      bestCls = lum > 0.25 && lum < 0.9 ? SURF.paint : SURF.sign;
    }
    cls = bestCls;
  }
  if (cache.size > 4096) cache.clear();
  cache.set(hex, cls);
  return cls;
}

const dist = (c: [number, number, number], list: number[]): number =>
  Math.min(...list.map((h) => {
    const r = toRgb(h);
    return Math.abs(c[0] - r[0]) + Math.abs(c[1] - r[1]) + Math.abs(c[2] - r[2]);
  }));

const wearCache = new Map<number, SurfaceClass>();

/**
 * Classes for things a person wears (wardrobe pieces, character rigs): skin, hair, leather, felt,
 * metal fittings, and cloth for everything else. Planks and bricks never appear on a shirt.
 */
export function wearableSurfaceOf(hex: number): SurfaceClass {
  const hit = wearCache.get(hex);
  if (hit !== undefined) return hit;
  const c = toRgb(hex);
  let cls: SurfaceClass;
  // nearest of the wearable families, within a tolerance
  const fams: [number[], SurfaceClass, number][] = [
    [LEATHER_TONES, SURF.leather, 14], [SKIN_TONES, SURF.skin, 18], [HAIR_TONES, SURF.hair, 10],
    [FELT_TONES, SURF.felt, 10], [STRAW_TONES, SURF.thatch, 12],
  ];
  let best = Infinity;
  let fam: SurfaceClass | undefined;
  for (const [list, fc, tol] of fams) {
    const dd = dist(c, list);
    if (dd <= tol && dd < best) { best = dd; fam = fc; }
  }
  if (fam !== undefined) cls = fam;
  else {
    const auto = surfaceOf(hex);
    const keep: number[] = [SURF.brass, SURF.iron, SURF.gunmetal, SURF.glass, SURF.glow, SURF.sign, SURF.leather, SURF.rope, SURF.canvas, SURF.cloth];
    cls = keep.includes(auto) ? (auto === SURF.iron ? SURF.brass : auto) : SURF.cloth;
    // small dark accents (eyes, ink) stay flat
    const lum = (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255;
    if (lum < 0.12) cls = SURF.sign;
  }
  if (wearCache.size > 4096) wearCache.clear();
  wearCache.set(hex, cls);
  return cls;
}

/**
 * How a model-level hint (`meta.material`, the bullet/sound material every model already has)
 * reinterprets colour-derived classes. Only clear cases: a painted locomotive is metal, not boards.
 */
export function remapForModelMaterial(material: string, cls: number): number {
  if (material === 'metal') {
    if (cls === SURF.paint) return SURF.metalPaint;
  }
  if (material === 'cloth') {
    if (cls === SURF.paint) return SURF.canvas;
  }
  return cls;
}

/** Class ids in the order the test sheet shows them. */
export const SURFACE_LIST: SurfaceName[] = [
  'timber', 'paint', 'wood', 'brick', 'stone', 'rubble', 'adobe', 'plaster', 'shingle', 'slate',
  'tin', 'thatch', 'glass', 'glow', 'iron', 'metalPaint', 'brass', 'gunmetal', 'cloth', 'canvas',
  'felt', 'leather', 'rope', 'paper', 'hay', 'coal', 'skin', 'hair', 'sign',
];
