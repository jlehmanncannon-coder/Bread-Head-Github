import { PAL, shade } from '../../core';

/** City-only additions to the shared palette, kept in the same dusty-toy range. */
export const CPAL = {
  roofTar: 0x4f4b47,
  roofTarLight: 0x625d57,
  castIron: 0xcfc6ae,
  ironGreen: 0x3e5a48,
  verdigris: 0x6f9c88,
  bronze: 0x7a5a36,
  water: 0x6fa6c2,
  waterDeep: 0x4e86a6,
  grass: 0x7d9a55,
  gravel: 0xc7b893,
  paving: 0xa59d8e,
  pavingDark: 0x8a8376,
  road: 0x7a7266,
  wallpaper: 0xc9b48a,
  wallpaperGreen: 0x8a9e7a,
  ceiling: 0xe2d6bc,
  floorPlank: 0x9a6b40,
  tile: 0xd4cbb6,
  awningA: 0xb5412f,
  awningB: 0xece6d8,
  terracotta: 0xb8673f,
  figure: 0x8a8d92,
} as const;

export type Material = 'brick_red' | 'brick_brown' | 'brick_yellow' | 'stone' | 'cast_iron';

export interface MatColors {
  wall: number;
  wallDark: number;
  trim: number;
  base: number;
  cornice: number;
}

export function matColors(m: Material): MatColors {
  switch (m) {
    case 'brick_red':
      return { wall: PAL.brickRed, wallDark: shade(PAL.brickRed, -0.12), trim: PAL.stoneLight, base: PAL.stoneGrey, cornice: shade(PAL.stoneLight, 0.1) };
    case 'brick_brown':
      return { wall: PAL.brickBrown, wallDark: shade(PAL.brickBrown, -0.12), trim: PAL.paintCream, base: PAL.stoneGrey, cornice: shade(PAL.paintCream, -0.05) };
    case 'brick_yellow':
      return { wall: PAL.brickYellow, wallDark: shade(PAL.brickYellow, -0.1), trim: PAL.brickRed, base: PAL.stoneGrey, cornice: shade(PAL.brickRed, -0.1) };
    case 'stone':
      return { wall: PAL.stoneLight, wallDark: shade(PAL.stoneLight, -0.1), trim: shade(PAL.stoneLight, 0.25), base: PAL.stoneGrey, cornice: shade(PAL.stoneLight, 0.2) };
    case 'cast_iron':
      return { wall: CPAL.castIron, wallDark: shade(CPAL.castIron, -0.12), trim: CPAL.ironGreen, base: PAL.stoneGrey, cornice: shade(CPAL.castIron, 0.15) };
  }
}

export const SHOP_COLORS = [PAL.paintGreen, PAL.paintNavy, PAL.velvet, PAL.woodDark, PAL.paintTeal, PAL.paintPlum, PAL.paintBarn] as const;
export const AWNING_PAIRS: [number, number][] = [
  [CPAL.awningA, CPAL.awningB],
  [PAL.paintGreen, PAL.paintCream],
  [PAL.paintNavy, PAL.paintCream],
  [PAL.paintMustard, PAL.paintWhite],
  [PAL.paintPlum, PAL.paintCream],
];

/** Bullet / sound material for a facade material. */
export function bulletMat(m: Material): 'brick' | 'stone' | 'metal' {
  return m === 'stone' ? 'stone' : m === 'cast_iron' ? 'metal' : 'brick';
}
