/**
 * Shared colours so everything in the world reads as one toy set. Add to it; do not fork it.
 * Saturated but slightly dusty. Avoid pure black and pure white.
 */
export const PAL = {
  // timber
  woodPale: 0xd9b98a,
  woodHoney: 0xc49a5e,
  woodWarm: 0xa8743f,
  woodRed: 0x8f4f33,
  woodDark: 0x5e3b25,
  woodWeathered: 0x9a8c7a,
  woodGrey: 0x7b7468,
  // paint
  paintCream: 0xf0e2c0,
  paintWhite: 0xece6d8,
  paintRed: 0xb5412f,
  paintBarn: 0x9c2f24,
  paintMustard: 0xd6a63a,
  paintSage: 0x8faa7a,
  paintTeal: 0x3f8f8a,
  paintBlue: 0x4f79a8,
  paintNavy: 0x2f4763,
  paintPlum: 0x7a4a6a,
  paintPink: 0xd98f8f,
  paintGreen: 0x4f7d4a,
  // masonry
  brickRed: 0xa5523c,
  brickBrown: 0x7d4a35,
  brickYellow: 0xc9a86a,
  stoneLight: 0xbdb5a4,
  stoneGrey: 0x8e8a80,
  stoneDark: 0x5f5d58,
  adobe: 0xd3a577,
  plaster: 0xe6d6b8,
  // metal
  iron: 0x4a4d52,
  ironDark: 0x2d2f33,
  steel: 0x8a9099,
  gunBlue: 0x3a4250,
  brass: 0xc9a23f,
  copper: 0xb86b3c,
  tin: 0xa9adab,
  rust: 0x8a4b2a,
  gold: 0xe0b83a,
  nickel: 0xc4c8cc,
  // soft goods
  canvas: 0xd8ccae,
  leather: 0x7a4e2c,
  leatherDark: 0x4a2f1c,
  cloth: 0xb9a888,
  velvet: 0x7a1f2e,
  // roofs and glass
  shingle: 0x6a5a4c,
  shingleRed: 0x7f4336,
  slate: 0x555c66,
  tinRoof: 0x9aa3a6,
  thatch: 0xbfa25a,
  glass: 0x9fc4d6,
  glassLit: 0xf2d27a,
  glassDark: 0x4b6272,
  // misc
  rope: 0xb99b63,
  coal: 0x2b2b2e,
  hay: 0xd9bf62,
  chalk: 0xe9e4d6,
  ink: 0x2a2420,
  signRed: 0xb03a2e,
  signGold: 0xd9a93a,
  lampGlow: 0xffd98a,
} as const;

export type PaletteName = keyof typeof PAL;

/** Darken (t < 0) or lighten (t > 0) a hex colour by a fraction, for trim and weathering. */
export function shade(hex: number, t: number): number {
  const r = (hex >> 16) & 255;
  const g = (hex >> 8) & 255;
  const b = hex & 255;
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(t < 0 ? v * (1 + t) : v + (255 - v) * t)));
  return (f(r) << 16) | (f(g) << 8) | f(b);
}
