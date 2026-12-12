/**
 * The B.1 integrator (shared by the live projectile pool, the zero solver and the scenario harness) and sight zeroing (B.3).
 *
 *   a     = g - k(M) |v_rel| v_rel          v_rel = v - wind
 *   v'    = v + a dt
 *   p'    = p + (v + v') dt / 2             (exact under constant acceleration)
 */
import { airDensity, cdRef, INV_SPEED_OF_SOUND } from './drag';
import { GRAVITY_MPS2, SUBSTEP_S } from './tuning';

/**
 * One integration step. Writes [px, py, pz, vx, vy, vz] into `out` (which may alias nothing else).
 * Every trajectory in this module goes through this function, so the pool, the zero solver and the harness agree exactly.
 */
export function integrateStep(
  px: number,
  py: number,
  pz: number,
  vx: number,
  vy: number,
  vz: number,
  kd: number,
  wx: number,
  wy: number,
  wz: number,
  dt: number,
  out: Float64Array,
): void {
  const rx = vx - wx;
  const ry = vy - wy;
  const rz = vz - wz;
  const s = Math.sqrt(rx * rx + ry * ry + rz * rz);
  const k = airDensity(py) * cdRef(s * INV_SPEED_OF_SOUND) * kd * s;
  const nvx = vx - k * rx * dt;
  const nvy = vy + (-GRAVITY_MPS2 - k * ry) * dt;
  const nvz = vz - k * rz * dt;
  out[0] = px + (vx + nvx) * 0.5 * dt;
  out[1] = py + (vy + nvy) * 0.5 * dt;
  out[2] = pz + (vz + nvz) * 0.5 * dt;
  out[3] = nvx;
  out[4] = nvy;
  out[5] = nvz;
}

/** A trajectory sample at a downrange distance. */
export interface RangeSample {
  rangeM: number;
  tofS: number;
  /** Height relative to the launch height, m (negative is below). */
  y: number;
  /** Lateral offset (+Z), m. */
  z: number;
  speedMps: number;
  /** False if the projectile never reached this range (stopped, fell back, or ran out of time). */
  reached: boolean;
}

export interface FlightParams {
  speedMps: number;
  kd: number;
  /** Launch elevation, rad, measured from the +X axis toward +Y. */
  elevationRad: number;
  /** Launch height (altitude for air density), m. Default 0 (sea level). */
  y0?: number;
  /** Constant wind (+X downrange, +Z cross). Default none. */
  windX?: number;
  windZ?: number;
  /** Step, s. Default the B.1 120 Hz substep. */
  dt?: number;
  /** Give up after this flight time, s. Default 30. */
  maxTimeS?: number;
}

const scratch = new Float64Array(6);

/**
 * Fly a projectile down +X and sample it where it crosses each range (ascending), interpolating linearly within the step.
 */
export function flyToRanges(p: FlightParams, rangesM: readonly number[]): RangeSample[] {
  const dt = p.dt ?? SUBSTEP_S;
  const maxT = p.maxTimeS ?? 30;
  const wx = p.windX ?? 0;
  const wz = p.windZ ?? 0;
  let px = 0;
  let py = p.y0 ?? 0;
  let pz = 0;
  let vx = p.speedMps * Math.cos(p.elevationRad);
  let vy = p.speedMps * Math.sin(p.elevationRad);
  let vz = 0;
  let t = 0;
  const out: RangeSample[] = [];
  let ri = 0;
  const y0 = py;
  while (ri < rangesM.length && t < maxT && vx > 0) {
    integrateStep(px, py, pz, vx, vy, vz, p.kd, wx, 0, wz, dt, scratch);
    const nx = scratch[0]!;
    while (ri < rangesM.length && nx >= rangesM[ri]!) {
      const r = rangesM[ri]!;
      const f = nx > px ? (r - px) / (nx - px) : 0;
      const svx = vx + (scratch[3]! - vx) * f;
      const svy = vy + (scratch[4]! - vy) * f;
      const svz = vz + (scratch[5]! - vz) * f;
      out.push({
        rangeM: r,
        tofS: t + f * dt,
        y: py + (scratch[1]! - py) * f - y0,
        z: pz + (scratch[2]! - pz) * f,
        speedMps: Math.sqrt(svx * svx + svy * svy + svz * svz),
        reached: true,
      });
      ri++;
    }
    px = nx;
    py = scratch[1]!;
    pz = scratch[2]!;
    vx = scratch[3]!;
    vy = scratch[4]!;
    vz = scratch[5]!;
    t += dt;
  }
  for (; ri < rangesM.length; ri++) out.push({ rangeM: rangesM[ri]!, tofS: NaN, y: NaN, z: NaN, speedMps: 0, reached: false });
  return out;
}

/**
 * B.3: solve the launch elevation (bore pitch relative to the line of sight) so that a projectile launched from
 * `sightHeightM` below a level sight line crosses it at `zeroRangeM`. Bisection with the same integrator.
 * Returns radians; NaN if the zero is out of reach.
 */
export function solveZeroElevation(speedMps: number, kd: number, sightHeightM: number, zeroRangeM: number, iterations = 40): number {
  if (!(zeroRangeM > 0) || !(speedMps > 0)) return 0;
  const height = (theta: number): number => {
    const s = flyToRanges({ speedMps, kd, elevationRad: theta }, [zeroRangeM])[0]!;
    return s.reached ? s.y - sightHeightM : -Infinity;
  };
  let lo = -0.1;
  let hi = 0.6;
  if (height(hi) < 0) return NaN;
  for (let i = 0; i < iterations; i++) {
    const mid = 0.5 * (lo + hi);
    if (height(mid) < 0) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

/** Cache key for a zero solution. Upgrades that change velocity change the key. */
export function zeroKey(speedMps: number, kd: number, sightHeightM: number, zeroRangeM: number): string {
  return `${speedMps}|${kd}|${sightHeightM}|${zeroRangeM}`;
}
