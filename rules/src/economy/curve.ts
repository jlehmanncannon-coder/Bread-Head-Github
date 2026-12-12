/**
 * The target money curve (systems.md 11.5, seven chapters, DECISIONS D23). When the data has one row per chapter
 * the rows are used as they are; for any other chapter count the cumulative curves are read at equal fractions
 * of the total hours by linear interpolation ("scale proportionally").
 */
import type { EconomyJson } from './data';

export interface ChapterTarget {
  chapter: number;
  start_h: number;
  end_h: number;
  earned_cum_c: number;
  spent_cum_c: number;
  earned_c: number;
  spent_c: number;
  wallet_end_c: number;
  /** Acceptable wallet band at chapter end: [0.5x, 2x] target (2x is the doc's tuning trigger; 0.5x assumed). */
  band_c: [number, number];
}

export const WALLET_BAND: [number, number] = [0.5, 2.0];

function interp(points: [number, number][], h: number): number {
  if (h <= points[0]![0]) return points[0]![1];
  for (let i = 1; i < points.length; i++) {
    const [h0, v0] = points[i - 1]!;
    const [h1, v1] = points[i]!;
    if (h <= h1) return v0 + ((v1 - v0) * (h - h0)) / (h1 - h0);
  }
  return points[points.length - 1]![1];
}

export function targetCurve(curve: EconomyJson['money_curve'], chapters = 7): ChapterTarget[] {
  const rows = [...curve].sort((a, b) => a.chapter - b.chapter);
  const totalH = rows[rows.length - 1]!.hours[1];
  const earned: [number, number][] = [[0, 0]];
  const spent: [number, number][] = [[0, 0]];
  const wallet: [number, number][] = [[0, 0]];
  let e = 0;
  let s = 0;
  for (const r of rows) {
    e += r.earned_c;
    s += r.spent_c;
    earned.push([r.hours[1], e]);
    spent.push([r.hours[1], s]);
    wallet.push([r.hours[1], r.wallet_end_c]);
  }
  const out: ChapterTarget[] = [];
  if (rows.length === chapters) {
    let ce = 0;
    let cs = 0;
    for (const r of rows) {
      ce += r.earned_c;
      cs += r.spent_c;
      const w = r.wallet_end_c;
      out.push({ chapter: r.chapter, start_h: r.hours[0], end_h: r.hours[1], earned_cum_c: ce, spent_cum_c: cs, earned_c: r.earned_c, spent_c: r.spent_c, wallet_end_c: w, band_c: [Math.round(w * WALLET_BAND[0]), Math.round(w * WALLET_BAND[1])] });
    }
    return out;
  }
  let prevE = 0;
  let prevS = 0;
  for (let k = 1; k <= chapters; k++) {
    const start_h = (totalH * (k - 1)) / chapters;
    const end_h = (totalH * k) / chapters;
    const ec = Math.round(interp(earned, end_h));
    const sc = Math.round(interp(spent, end_h));
    const w = Math.round(interp(wallet, end_h));
    out.push({ chapter: k, start_h, end_h, earned_cum_c: ec, spent_cum_c: sc, earned_c: ec - prevE, spent_c: sc - prevS, wallet_end_c: w, band_c: [Math.round(w * WALLET_BAND[0]), Math.round(w * WALLET_BAND[1])] });
    prevE = ec;
    prevS = sc;
  }
  return out;
}
