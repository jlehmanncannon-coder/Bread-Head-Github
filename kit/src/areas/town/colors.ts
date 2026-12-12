import { PAL, shade } from '../../core';
import type { Rng } from '../../core';

export type WallStyle = 'frontier_timber' | 'clapboard' | 'log' | 'hill_stone';
export const WALL_STYLES: readonly WallStyle[] = ['frontier_timber', 'clapboard', 'log', 'hill_stone'];

/** How a single facade is dressed. 'brick' and 'plain' are extra treatments types may ask for. */
export type Treatment = 'board' | 'clapboard' | 'log' | 'stone' | 'brick' | 'plain';

export type PaintName = 'cream' | 'white' | 'red' | 'mustard' | 'sage' | 'teal' | 'blue' | 'plum' | 'pink' | 'navy' | 'natural';
export type PaintChoice = PaintName | 'auto';
export const PAINT_NAMES: readonly PaintName[] = ['cream', 'white', 'red', 'mustard', 'sage', 'teal', 'blue', 'plum', 'pink', 'navy', 'natural'];

export interface Paint {
  body: number;
  trim: number;
  accent: number;
}

export const PAINTS: Record<PaintName, Paint> = {
  cream: { body: PAL.paintCream, trim: PAL.paintGreen, accent: PAL.paintRed },
  white: { body: PAL.paintWhite, trim: PAL.paintNavy, accent: PAL.paintRed },
  red: { body: PAL.paintBarn, trim: PAL.paintCream, accent: PAL.paintMustard },
  mustard: { body: PAL.paintMustard, trim: PAL.woodDark, accent: PAL.paintRed },
  sage: { body: PAL.paintSage, trim: PAL.paintCream, accent: PAL.paintPlum },
  teal: { body: PAL.paintTeal, trim: PAL.paintCream, accent: PAL.paintMustard },
  blue: { body: PAL.paintBlue, trim: PAL.paintWhite, accent: PAL.paintMustard },
  plum: { body: PAL.paintPlum, trim: PAL.paintCream, accent: PAL.signGold },
  pink: { body: PAL.paintPink, trim: PAL.paintWhite, accent: PAL.paintTeal },
  navy: { body: PAL.paintNavy, trim: PAL.paintCream, accent: PAL.signGold },
  natural: { body: PAL.woodHoney, trim: PAL.woodDark, accent: PAL.paintRed },
};

export interface SignStyle {
  board: number;
  text: number;
  border: number;
}

export const SIGN_STYLES: readonly SignStyle[] = [
  { board: PAL.paintCream, text: PAL.signRed, border: PAL.woodDark },
  { board: PAL.ink, text: PAL.signGold, border: PAL.signGold },
  { board: PAL.paintNavy, text: PAL.paintCream, border: PAL.signGold },
  { board: PAL.paintBarn, text: PAL.paintCream, border: PAL.woodDark },
  { board: PAL.woodPale, text: PAL.ink, border: PAL.woodDark },
  { board: PAL.paintWhite, text: PAL.paintNavy, border: PAL.paintRed },
  { board: PAL.paintGreen, text: PAL.paintCream, border: PAL.signGold },
];

/** Every colour one building uses, resolved once from style, paint and seed. */
export interface Colors {
  paint: PaintName;
  front: number; // front facade (often painted even when the sides are raw)
  side: number; // side and back walls
  frontTreat: Treatment;
  sideTreat: Treatment;
  line: number; // plank lines / chinking on the front
  sideLine: number;
  inner: number; // inside face of walls
  trim: number;
  accent: number;
  door: number;
  shutter: number;
  roof: number;
  floor: number;
  deck: number;
  found: number;
  glass: number;
  sign: SignStyle;
}

/** Paint picks that suit each style when `paint` is 'auto'. */
const AUTO_PAINT: Record<WallStyle, readonly PaintName[]> = {
  frontier_timber: ['cream', 'white', 'red', 'mustard', 'sage', 'teal', 'blue', 'natural'],
  clapboard: ['cream', 'white', 'red', 'mustard', 'sage', 'teal', 'blue', 'plum', 'pink', 'navy'],
  log: ['natural', 'red', 'cream', 'sage'],
  hill_stone: ['cream', 'white', 'red', 'teal', 'navy', 'sage'],
};

export function resolveColors(style: WallStyle, paintChoice: PaintChoice, lit: boolean, rng: Rng): Colors {
  const r = rng.fork('colors');
  const paintName: PaintName = paintChoice === 'auto' ? r.pick(AUTO_PAINT[style]) : paintChoice;
  const p = PAINTS[paintName];
  const raw = r.pick([PAL.woodWeathered, PAL.woodHoney, PAL.woodGrey, PAL.woodWarm]);
  const glass = lit ? PAL.glassLit : PAL.glassDark;
  const sign = r.pick(SIGN_STYLES);
  const deck = r.pick([PAL.woodWeathered, PAL.woodHoney, PAL.woodWarm]);
  const base = {
    paint: paintName,
    inner: PAL.woodPale,
    trim: p.trim,
    accent: p.accent,
    door: r.pick([PAL.woodWarm, PAL.woodRed, p.accent, PAL.woodDark]),
    shutter: r.pick([p.accent, p.trim, PAL.paintGreen]),
    floor: PAL.woodHoney,
    deck,
    found: PAL.stoneGrey,
    glass,
    sign,
  };
  switch (style) {
    case 'frontier_timber': {
      const front = paintName === 'natural' ? raw : p.body;
      return {
        ...base,
        front,
        side: raw,
        frontTreat: 'board',
        sideTreat: 'board',
        line: shade(front, -0.2),
        sideLine: shade(raw, -0.22),
        roof: r.pick([PAL.shingle, PAL.tinRoof, PAL.shingleRed, PAL.woodGrey]),
      };
    }
    case 'clapboard':
      return {
        ...base,
        front: p.body,
        side: p.body,
        frontTreat: 'clapboard',
        sideTreat: 'clapboard',
        line: shade(p.body, -0.16),
        sideLine: shade(p.body, -0.16),
        inner: PAL.plaster,
        trim: paintName === 'white' || paintName === 'cream' ? p.trim : PAL.paintWhite,
        roof: r.pick([PAL.slate, PAL.shingleRed, PAL.shingle]),
      };
    case 'log': {
      const logc = r.pick([PAL.woodWarm, PAL.woodHoney, PAL.woodRed]);
      return {
        ...base,
        front: logc,
        side: logc,
        frontTreat: 'log',
        sideTreat: 'log',
        line: PAL.plaster,
        sideLine: PAL.plaster,
        trim: paintName === 'natural' ? PAL.woodDark : p.body,
        door: paintName === 'natural' ? PAL.woodDark : p.accent,
        shutter: paintName === 'natural' ? PAL.paintGreen : p.body,
        found: PAL.stoneDark,
        roof: r.pick([PAL.shingle, PAL.woodGrey, PAL.thatch]),
      };
    }
    case 'hill_stone': {
      const st = r.pick([PAL.stoneLight, PAL.stoneLight, PAL.adobe, PAL.brickYellow]);
      return {
        ...base,
        front: st,
        side: st,
        frontTreat: 'stone',
        sideTreat: 'stone',
        line: shade(st, -0.14),
        sideLine: shade(st, -0.14),
        inner: PAL.plaster,
        trim: p.body === PAL.paintCream || p.body === PAL.paintWhite ? p.trim : p.body,
        found: PAL.stoneDark,
        roof: r.pick([PAL.slate, PAL.tinRoof, PAL.shingleRed]),
      };
    }
  }
}

/** Swap a facade to brick (bank fronts, courthouse). */
export function brickFront(c: Colors, which: 'front' | 'all', color: number = PAL.brickRed): void {
  c.front = color;
  c.frontTreat = 'brick';
  c.line = shade(color, -0.18);
  if (which === 'all') {
    c.side = color;
    c.sideTreat = 'brick';
    c.sideLine = shade(color, -0.18);
  }
}
