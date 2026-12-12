import { PAL } from '../../core';

/**
 * Wardrobe colours, in the same dusty-toy range as PAL. Option values may be a number (0xRRGGBB),
 * a '#rrggbb' string, or any key of PAL, SKIN, HAIR, CLOTH or FELT.
 */

/** Skin tones, light to deep. */
export const SKIN = {
  skinPorcelain: 0xf1d2b6,
  skinPeach: 0xeab48c,
  skinRosy: 0xe2a589,
  skinTan: 0xcf9a6c,
  skinOlive: 0xbb8a5c,
  skinBronze: 0xa06c46,
  skinUmber: 0x845436,
  skinDeep: 0x5f3b26,
} as const;
export const SKIN_TONES: number[] = Object.values(SKIN);

/** Natural hair colours (hair, facial hair, eyebrows). */
export const HAIR = {
  hairJet: 0x26201e,
  hairRaven: 0x3a2a22,
  hairChestnut: 0x5e3a22,
  hairBrown: 0x7a4a28,
  hairAuburn: 0x8f4526,
  hairGinger: 0xb7622e,
  hairSandy: 0xb99560,
  hairFlaxen: 0xd8bd7c,
  hairAsh: 0x9c907c,
  hairGrey: 0x9a968e,
  hairSilver: 0xc7c4bc,
  hairWhite: 0xe6e1d4,
} as const;
export const HAIR_COLORS: number[] = Object.values(HAIR);

/** Cloth: shirts, trousers, coats, dresses. */
export const CLOTH = {
  denim: 0x46658f,
  denimFaded: 0x7189a8,
  chambray: 0x93a9c0,
  shirtCream: 0xe9dcc0,
  linen: 0xf0e9da,
  ivory: 0xeee4cc,
  calico: 0xd9bc9a,
  flannelRed: 0xa8423a,
  crimson: 0xa32d2d,
  wine: 0x76283a,
  rose: 0xc98a8a,
  blush: 0xe2b4a8,
  lavender: 0xb9a7c9,
  plum: 0x6e4466,
  sky: 0x9cb8d4,
  navyWool: 0x2e3a54,
  bottle: 0x37563f,
  olive: 0x6f7445,
  sage: 0x95a882,
  mustard: 0xc99a34,
  khaki: 0xb7a479,
  butternut: 0x9a7848,
  tweed: 0x86775c,
  brownWool: 0x684630,
  charcoal: 0x48454a,
  slateWool: 0x5f6670,
  dove: 0xbab4a8,
  blackWool: 0x2b282b,
  buckskin: 0xc49a66,
  hide: 0x8c5a34,
  satinBlack: 0x1f1d22,
  stripeRed: 0xb8463c,
} as const;

/** Hat felts and straws. */
export const FELT = {
  feltTan: 0xb98a52,
  feltSand: 0xcdb284,
  feltBrown: 0x775233,
  feltChocolate: 0x4e3426,
  feltGrey: 0x86827a,
  feltPearl: 0xd5cbb4,
  feltBlack: 0x2c2829,
  feltSilk: 0x1c1a1f,
  straw: 0xdcc07c,
  strawDark: 0xbf9c58,
  fur: 0x7a5a3c,
  furLight: 0xa88a62,
  furDark: 0x4a3526,
} as const;

/** Small extras: metals and dyes for badges, jewels, flowers. */
export const TRIM = {
  brassBright: 0xd8b04a,
  silverBadge: 0xc9ccd0,
  turquoise: 0x3fa3a0,
  flowerRed: 0xc23b3b,
  flowerYellow: 0xe8c44a,
  flowerWhite: 0xf3efe4,
  flowerBlue: 0x6f8fc9,
  leafGreen: 0x5a8a46,
  lensGlass: 0xa8d0dc,
  ember: 0xf07a2a,
  bruise: 0x6c4a78,
  scar: 0xc27a6a,
  freckle: 0xa86a44,
  feather: 0xece2cc,
  plume: 0x7a3a6a,
} as const;

const ALL: Record<string, number> = { ...PAL, ...SKIN, ...HAIR, ...CLOTH, ...FELT, ...TRIM };

export type Col = number | string;

/** Resolve a colour option: number, '#rrggbb', or a palette key. */
export function col(c: Col | undefined | null, fallback: number): number {
  if (c === undefined || c === null) return fallback;
  if (typeof c === 'number') return c;
  if (c.startsWith('#')) {
    const n = parseInt(c.slice(1), 16);
    return Number.isFinite(n) ? n : fallback;
  }
  return ALL[c] ?? fallback;
}

/** Mix two colours, t = 0 gives a, 1 gives b. */
export function mix(a: number, b: number, t: number): number {
  const ch = (v: number, s: number) => (v >> s) & 255;
  const m = (s: number) => Math.round(ch(a, s) + (ch(b, s) - ch(a, s)) * t);
  return (m(16) << 16) | (m(8) << 8) | m(0);
}
