/**
 * Broad phase for figure queries (pure): a uniform hash grid on the ground plane. A bullet segment only
 * visits the cells it crosses (2D DDA), plus a margin for the figure's own size, so a sweep tests a few
 * figures rather than all of them.
 */
export const CELL_M = 4;

const key = (ix: number, iz: number): number => (ix + 32768) * 65536 + (iz + 32768);

export class FigureGrid {
  private cells = new Map<number, number[]>();
  private pool: number[][] = [];
  /** Per-query visit stamps, so a figure seen from two cells is reported once. */
  private seen = new Map<number, number>();
  private stamp = 0;
  /** Largest figure radius inserted since the last clear (bounds the search margin). */
  maxRadius = 1.3;

  clear(): void {
    for (const list of this.cells.values()) { list.length = 0; this.pool.push(list); }
    this.cells.clear();
    this.maxRadius = 1.3;
  }

  insert(id: number, x: number, z: number, radius = 1.3): void {
    const k = key(Math.floor(x / CELL_M), Math.floor(z / CELL_M));
    let list = this.cells.get(k);
    if (!list) { list = this.pool.pop() ?? []; this.cells.set(k, list); }
    list.push(id);
    if (radius > this.maxRadius) this.maxRadius = radius;
  }

  /** Call `visit(id)` once for every figure whose cell lies within `margin` of the segment's ground track. */
  segment(ax: number, az: number, bx: number, bz: number, margin: number, visit: (id: number) => void): void {
    this.stamp++;
    const m = margin + this.maxRadius;
    const minx = Math.min(ax, bx) - m, maxx = Math.max(ax, bx) + m, minz = Math.min(az, bz) - m, maxz = Math.max(az, bz) + m;
    const ix0 = Math.floor(minx / CELL_M), ix1 = Math.floor(maxx / CELL_M), iz0 = Math.floor(minz / CELL_M), iz1 = Math.floor(maxz / CELL_M);
    if ((ix1 - ix0 + 1) * (iz1 - iz0 + 1) <= 24) {
      for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) this.visitCell(ix, iz, visit);
      return;
    }
    // Long segment: walk the cells along the line and look at the ring of neighbours the margin reaches.
    const ring = Math.ceil(m / CELL_M);
    let ix = Math.floor(ax / CELL_M), iz = Math.floor(az / CELL_M);
    const ex = Math.floor(bx / CELL_M), ez = Math.floor(bz / CELL_M);
    const dx = bx - ax, dz = bz - az;
    const sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1;
    const tdx = dx !== 0 ? Math.abs(CELL_M / dx) : Infinity, tdz = dz !== 0 ? Math.abs(CELL_M / dz) : Infinity;
    let tmx = dx !== 0 ? ((dx > 0 ? (ix + 1) * CELL_M - ax : ax - ix * CELL_M) / Math.abs(dx)) : Infinity;
    let tmz = dz !== 0 ? ((dz > 0 ? (iz + 1) * CELL_M - az : az - iz * CELL_M) / Math.abs(dz)) : Infinity;
    for (let guard = 0; guard < 100000; guard++) {
      for (let ox = -ring; ox <= ring; ox++) for (let oz = -ring; oz <= ring; oz++) this.visitCell(ix + ox, iz + oz, visit);
      if (ix === ex && iz === ez) break;
      if (tmx < tmz) { tmx += tdx; ix += sx; } else { tmz += tdz; iz += sz; }
      if (tmx > 1 + tdx && tmz > 1 + tdz) break;
    }
  }

  /** Every figure in cells within `radius` of (x, z). */
  around(x: number, z: number, radius: number, visit: (id: number) => void): void {
    this.segment(x, z, x, z, radius, visit);
  }

  private visitCell(ix: number, iz: number, visit: (id: number) => void): void {
    const list = this.cells.get(key(ix, iz));
    if (!list) return;
    for (const id of list) {
      if (this.seen.get(id) === this.stamp) continue;
      this.seen.set(id, this.stamp);
      visit(id);
    }
  }
}
