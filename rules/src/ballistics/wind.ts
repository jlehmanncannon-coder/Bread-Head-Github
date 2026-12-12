/**
 * B.4 wind: w(p, t) = W_base(t) * gust(t) * local(p),  gust(t) = 1 + 0.3 sin(2 pi t / 11) + 0.2 sin(2 pi t / 4.3 + phi).
 * W_base and local exposure come from the weather and world owners; this helper composes them.
 */
import type { WindField } from './ports';
import { WIND_BASE_MAX_MPS, WIND_GUST_A1, WIND_GUST_A2, WIND_GUST_T1_S, WIND_GUST_T2_S } from './tuning';

export function gustFactor(t: number, phase: number): number {
  return 1 + WIND_GUST_A1 * Math.sin((2 * Math.PI * t) / WIND_GUST_T1_S) + WIND_GUST_A2 * Math.sin((2 * Math.PI * t) / WIND_GUST_T2_S + phase);
}

export interface GustWindOptions {
  /** Horizontal base wind, m/s (clamped to 8 m/s magnitude). */
  baseX: number;
  baseZ: number;
  /** Gust phase phi, rad. */
  phase?: number;
  /** Local exposure: 0 indoors, 0.5 forest or canyon floor, 1.0 open, 1.3 ridgelines (default 1). */
  local?: (x: number, y: number, z: number) => number;
  /** Disable gusts (constant wind), for tests and the range. */
  steady?: boolean;
}

export function makeGustWind(o: GustWindOptions): WindField {
  const mag = Math.hypot(o.baseX, o.baseZ);
  const k = mag > WIND_BASE_MAX_MPS ? WIND_BASE_MAX_MPS / mag : 1;
  const bx = o.baseX * k;
  const bz = o.baseZ * k;
  const phase = o.phase ?? 0;
  return {
    sample(x, y, z, t, out) {
      const g = o.steady ? 1 : gustFactor(t, phase);
      const l = o.local ? o.local(x, y, z) : 1;
      out[0] = bx * g * l;
      out[1] = 0;
      out[2] = bz * g * l;
    },
  };
}
