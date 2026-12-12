/**
 * Floating origin. Sim positions are float64 world metres; anything float32 (GPU vertices,
 * Rapier bodies) is expressed relative to `origin`. When the focus moves farther than
 * `threshold` from the origin, the origin jumps (snapped to `snap` metres) and listeners shift.
 */
export class FloatingOrigin {
  x = 0;
  z = 0;
  constructor(public readonly threshold = 1024, public readonly snap = 256) {}

  /** Set the origin directly (e.g. at spawn). Returns the shift applied (new - old). */
  set(x: number, z: number): { dx: number; dz: number } {
    const nx = Math.round(x / this.snap) * this.snap, nz = Math.round(z / this.snap) * this.snap;
    const d = { dx: nx - this.x, dz: nz - this.z };
    this.x = nx; this.z = nz;
    return d;
  }

  /** Re-centre if (x,z) is too far from the origin. Returns the shift, or null if none. */
  update(x: number, z: number): { dx: number; dz: number } | null {
    if (Math.abs(x - this.x) < this.threshold && Math.abs(z - this.z) < this.threshold) return null;
    return this.set(x, z);
  }

  toLocalX(x: number): number { return x - this.x; }
  toLocalZ(z: number): number { return z - this.z; }
}
