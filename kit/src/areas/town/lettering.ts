import { drawText } from '../../core';
import type { PartBuilder, TextOpts, Vec3 } from '../../core';

/**
 * Same lettering as core drawText, about 40% fewer triangles: the per-row runs drawText emits are
 * merged with identical runs in the rows below (an 'I' stem becomes one quad, not seven).
 * Flat lettering only (depth is ignored).
 */
export function drawTextMerged(pb: PartBuilder, text: string, opts: TextOpts): number {
  const rects: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const recorder = {
    quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3) {
      const xs = [a[0], b[0], c[0], d[0]], ys = [a[1], b[1], c[1], d[1]];
      rects.push({ x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) });
      return recorder;
    },
    box() {
      return recorder;
    },
  };
  const width = drawText(recorder as unknown as PartBuilder, text, { ...opts, depth: 0 });
  const k = (v: number): string => v.toFixed(5);
  // merge vertically: same x-span, touching in y
  rects.sort((p, q) => (p.x0 - q.x0) || (p.x1 - q.x1) || (q.y1 - p.y1));
  const merged: typeof rects = [];
  for (const r of rects) {
    const last = merged[merged.length - 1];
    if (last && k(last.x0) === k(r.x0) && k(last.x1) === k(r.x1) && Math.abs(last.y0 - r.y1) < 1e-6) last.y0 = r.y0;
    else merged.push({ ...r });
  }
  const z = opts.center[2];
  const front = (opts.facing ?? 'front') === 'front';
  for (const r of merged) {
    if (front) pb.quad([r.x1, r.y0, z], [r.x0, r.y0, z], [r.x0, r.y1, z], [r.x1, r.y1, z], opts.color);
    else pb.quad([r.x0, r.y0, z], [r.x1, r.y0, z], [r.x1, r.y1, z], [r.x0, r.y1, z], opts.color);
  }
  return width;
}
