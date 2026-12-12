import { PartBuilder, drawText, measureText } from '../../core';
import type { TextOpts } from '../../core';

/**
 * Cheaper lettering with exactly core's 5x7 font. Core's drawText emits one quad per horizontal
 * pixel run in every row; this merges identical runs in consecutive rows into one rectangle, which
 * roughly halves the triangles (an "H" drops from 26 to 10). The glyph bitmaps are read back from
 * core's own output, so the font stays defined in one place.
 */
const cache = new Map<string, boolean[][]>();

function glyph(ch: string): boolean[][] {
  const hit = cache.get(ch);
  if (hit) return hit;
  const bmp: boolean[][] = Array.from({ length: 7 }, () => [false, false, false, false, false]);
  if (ch !== ' ') {
    const pb = new PartBuilder();
    // height 7 makes one pixel one metre; centred on the origin the glyph spans x 2.5..-2.5, y 3.5..-3.5
    drawText(pb, ch, { height: 7, center: [0, 0, 0], color: 0 });
    const pos = pb.build().geometry.getAttribute('position');
    for (let t = 0; t < pos.count; t += 3) {
      let xl = Infinity, xr = -Infinity, yb = Infinity, yt = -Infinity;
      for (let k = 0; k < 3; k++) {
        xl = Math.min(xl, pos.getX(t + k)); xr = Math.max(xr, pos.getX(t + k));
        yb = Math.min(yb, pos.getY(t + k)); yt = Math.max(yt, pos.getY(t + k));
      }
      const r0 = Math.round(3.5 - yt), r1 = Math.round(3.5 - yb);
      const c0 = Math.round(2.5 - xr), c1 = Math.round(2.5 - xl);
      for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) if (r >= 0 && r < 7 && c >= 0 && c < 5) bmp[r]![c] = true;
    }
  }
  cache.set(ch, bmp);
  return bmp;
}

/** Rectangles [col0, col1, row0, row1) covering a glyph, runs merged down the rows. */
function rects(bmp: boolean[][]): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  let open: [number, number, number, number][] = [];
  for (let r = 0; r < 7; r++) {
    const runs: [number, number][] = [];
    let c = 0;
    while (c < 5) {
      if (!bmp[r]![c]) { c++; continue; }
      let e = c;
      while (e + 1 < 5 && bmp[r]![e + 1]) e++;
      runs.push([c, e + 1]);
      c = e + 1;
    }
    const next: [number, number, number, number][] = [];
    for (const [a, b] of runs) {
      const i = open.findIndex((o) => o[0] === a && o[1] === b);
      if (i >= 0) { const o = open.splice(i, 1)[0]!; o[3] = r + 1; next.push(o); }
      else next.push([a, b, r, r + 1]);
    }
    out.push(...open);
    open = next;
  }
  out.push(...open);
  return out;
}

/** Same options and placement as core drawText (flat faces only). Returns the width used. */
export function vText(pb: PartBuilder, text: string, opts: TextOpts): number {
  const str = text.toUpperCase();
  if (!str.length) return 0;
  let h = opts.height;
  let width = measureText(str, h);
  if (opts.maxWidth && width > opts.maxWidth) {
    h *= opts.maxWidth / width;
    width = opts.maxWidth;
  }
  const px = h / 7;
  const front = (opts.facing ?? 'front') === 'front';
  const dir = front ? -1 : 1;
  const [cx, cy, cz] = opts.center;
  const x0 = cx - (dir * width) / 2;
  const yTop = cy + h / 2;
  for (let i = 0; i < str.length; i++) {
    for (const [c0, c1, r0, r1] of rects(glyph(str[i]!))) {
      const a = x0 + dir * (i * 6 + c0) * px;
      const b = x0 + dir * (i * 6 + c1) * px;
      const xl = Math.min(a, b), xr = Math.max(a, b);
      const yt = yTop - r0 * px, yb = yTop - r1 * px;
      if (front) pb.quad([xr, yb, cz], [xl, yb, cz], [xl, yt, cz], [xr, yt, cz], opts.color);
      else pb.quad([xl, yb, cz], [xr, yb, cz], [xr, yt, cz], [xl, yt, cz], opts.color);
    }
  }
  return width;
}
