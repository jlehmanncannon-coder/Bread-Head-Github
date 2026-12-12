import { PartBuilder, drawText, measureText } from '../../core';
import type { TextOpts } from '../../core';

/**
 * Cheaper lettering. Uses the kit font exactly as core `drawText` rasterises it, but merges the
 * lit pixels of each glyph into the fewest rectangles (vertical strokes become one quad instead of
 * one quad per pixel row). Same options and placement as `drawText`; roughly half the triangles.
 * (Core could offer this directly; see the area report.)
 */

const ROWS = 7;
const COLS = 5;
const ADVANCE = 6;
type Rect = [number, number, number, number]; // col0, row0, col1 (exclusive), row1 (exclusive)
const rectCache = new Map<string, Rect[]>();

function glyphRects(ch: string): Rect[] {
  const hit = rectCache.get(ch);
  if (hit) return hit;
  // Rasterise one glyph with core drawText at 1 unit per pixel, facing back so +X reads left to right.
  const pb = new PartBuilder();
  drawText(pb, ch, { height: ROWS, center: [0, 0, 0], color: 0, facing: 'back' });
  const geo = pb.build('glyph').geometry;
  const pos = geo.getAttribute('position');
  const bits: boolean[][] = Array.from({ length: ROWS }, () => new Array<boolean>(COLS).fill(false));
  const x0 = -COLS / 2;
  const yTop = ROWS / 2;
  for (let t = 0; t < pos.count; t += 3) {
    let xl = Infinity;
    let xr = -Infinity;
    let yb = Infinity;
    let yt = -Infinity;
    for (let k = 0; k < 3; k++) {
      xl = Math.min(xl, pos.getX(t + k));
      xr = Math.max(xr, pos.getX(t + k));
      yb = Math.min(yb, pos.getY(t + k));
      yt = Math.max(yt, pos.getY(t + k));
    }
    const c0 = Math.round(xl - x0);
    const c1 = Math.round(xr - x0);
    const r0 = Math.round(yTop - yt);
    const r1 = Math.round(yTop - yb);
    for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) if (r >= 0 && r < ROWS && c >= 0 && c < COLS) bits[r]![c] = true;
  }
  geo.dispose();
  // Greedy merge: horizontal runs, extended downward while the same run repeats.
  const used: boolean[][] = Array.from({ length: ROWS }, () => new Array<boolean>(COLS).fill(false));
  const rects: Rect[] = [];
  // prefer tall rectangles: scan columns first for vertical strokes
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r < ROWS; r++) {
      if (!bits[r]![c] || used[r]![c]) continue;
      let r1 = r;
      while (r1 + 1 < ROWS && bits[r1 + 1]![c] && !used[r1 + 1]![c]) r1++;
      if (r1 - r + 1 >= 2) {
        // widen if the neighbouring columns carry the same stroke
        let c1 = c;
        const colFull = (cc: number) => {
          for (let rr = r; rr <= r1; rr++) if (!bits[rr]![cc] || used[rr]![cc]) return false;
          return true;
        };
        while (c1 + 1 < COLS && colFull(c1 + 1)) c1++;
        for (let rr = r; rr <= r1; rr++) for (let cc = c; cc <= c1; cc++) used[rr]![cc] = true;
        rects.push([c, r, c1 + 1, r1 + 1]);
      }
    }
  }
  for (let r = 0; r < ROWS; r++) {
    let c = 0;
    while (c < COLS) {
      if (!bits[r]![c] || used[r]![c]) {
        c++;
        continue;
      }
      let c1 = c;
      while (c1 + 1 < COLS && bits[r]![c1 + 1] && !used[r]![c1 + 1]) c1++;
      let r1 = r;
      const rowSame = (rr: number) => {
        for (let cc = c; cc <= c1; cc++) if (!bits[rr]![cc] || used[rr]![cc]) return false;
        return true;
      };
      while (r1 + 1 < ROWS && rowSame(r1 + 1)) r1++;
      for (let rr = r; rr <= r1; rr++) for (let cc = c; cc <= c1; cc++) used[rr]![cc] = true;
      rects.push([c, r, c1 + 1, r1 + 1]);
      c = c1 + 1;
    }
  }
  rectCache.set(ch, rects);
  return rects;
}

/** Drop-in replacement for core drawText with merged pixels. Returns the width used. */
export function drawTextLite(pb: PartBuilder, text: string, opts: TextOpts): number {
  const str = text.toUpperCase();
  if (!str.length) return 0;
  let h = opts.height;
  let width = measureText(str, h);
  if (opts.maxWidth && width > opts.maxWidth) {
    h *= opts.maxWidth / width;
    width = opts.maxWidth;
  }
  const px = h / ROWS;
  const front = (opts.facing ?? 'front') === 'front';
  const dir = front ? -1 : 1;
  const [cx, cy, cz] = opts.center;
  const x0 = cx - (dir * width) / 2;
  const yTop = cy + h / 2;
  const depth = opts.depth ?? 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]!;
    if (ch === ' ') continue;
    for (const [c0, r0, c1, r1] of glyphRects(ch)) {
      const a = x0 + dir * (i * ADVANCE + c0) * px;
      const b = x0 + dir * (i * ADVANCE + c1) * px;
      const xl = Math.min(a, b);
      const xr = Math.max(a, b);
      const yt = yTop - r0 * px;
      const yb = yTop - r1 * px;
      if (depth > 0) {
        pb.box([xr - xl, yt - yb, depth], [(xl + xr) / 2, (yt + yb) / 2, cz + ((front ? -1 : 1) * depth) / 2], opts.color);
      } else if (front) {
        pb.quad([xr, yb, cz], [xl, yb, cz], [xl, yt, cz], [xr, yt, cz], opts.color);
      } else {
        pb.quad([xl, yb, cz], [xr, yb, cz], [xr, yt, cz], [xl, yt, cz], opts.color);
      }
    }
  }
  return width;
}
