/**
 * Drag model (B.2): one reference curve scaled by a G1-style ballistic coefficient.
 *
 *   k(M)  = 0.5 * rho(y) * Cd_ref(M) * (pi/4) / BC_si    [1/m]
 *   accel = -k * |v_rel| * v_rel
 */
import { BC_G1_TO_SI, CD_REF_CD, CD_REF_MACH, RHO0_KGM3, RHO_SCALE_H_M, SPEED_OF_SOUND_MPS } from './tuning';

/** Exact piecewise-linear Cd_ref(M) from the B.2 table, clamped at both ends. */
export function cdRefExact(mach: number): number {
  if (!(mach > 0)) return CD_REF_CD[0];
  const n = CD_REF_MACH.length;
  if (mach >= CD_REF_MACH[n - 1]!) return CD_REF_CD[n - 1]!;
  for (let i = 0; i < n - 1; i++) {
    const m1 = CD_REF_MACH[i + 1]!;
    if (mach <= m1) {
      const m0 = CD_REF_MACH[i]!;
      const t = (mach - m0) / (m1 - m0);
      return CD_REF_CD[i]! + t * (CD_REF_CD[i + 1]! - CD_REF_CD[i]!);
    }
  }
  return CD_REF_CD[n - 1]!;
}

/**
 * Lookup table over M in [0, 3]. The doc suggests 64 entries; every breakpoint of the B.2 table is a multiple of 0.05,
 * so a 61-entry table with step 0.05 reproduces the piecewise-linear curve exactly (a 64-entry table would not, and
 * drifts 1.2 cm at 400 m for the .45 Colt).
 */
export const CD_LUT_STEP = 0.05;
export const CD_LUT_SIZE = Math.round(3 / CD_LUT_STEP) + 1;
export const CD_LUT: Float64Array = (() => {
  const t = new Float64Array(CD_LUT_SIZE);
  for (let i = 0; i < CD_LUT_SIZE; i++) t[i] = cdRefExact(i * CD_LUT_STEP);
  return t;
})();
const INV_STEP = 1 / CD_LUT_STEP;
const LAST = CD_LUT_SIZE - 1;

/** Fast Cd_ref(M) from the lookup table (identical to cdRefExact up to rounding). */
export function cdRef(mach: number): number {
  const f = mach * INV_STEP;
  if (!(f > 0)) return CD_LUT[0]!;
  if (f >= LAST) return CD_LUT[LAST]!;
  const i = f | 0;
  const a = CD_LUT[i]!;
  return a + (f - i) * (CD_LUT[i + 1]! - a);
}

/** Air density at altitude y (m), kg/m^3. */
export function airDensity(y: number): number {
  return RHO0_KGM3 * Math.exp(-y / RHO_SCALE_H_M);
}

/** Converted once at spawn: kd = 0.5 * (pi/4) / BC_si. Multiply by rho * Cd_ref(M) for k. */
export function kdFromBc(bcG1: number): number {
  return (0.5 * (Math.PI / 4)) / (bcG1 * BC_G1_TO_SI);
}

export const INV_SPEED_OF_SOUND = 1 / SPEED_OF_SOUND_MPS;
