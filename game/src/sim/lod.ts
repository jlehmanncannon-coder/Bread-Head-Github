/**
 * Quadtree LOD selection for terrain chunks. Pure.
 * Leaves get smaller near the camera; every leaf is meshed with the same `res`, so
 * vertex spacing = size / res. Each quadtree level is one LOD ring.
 */
export interface LodParams {
  rootX0: number;
  rootZ0: number;
  rootSize: number;
  minSize: number;
  /** A node splits while (distance to it) < size * lodFactor. */
  lodFactor: number;
  /** Nodes farther than this (box distance) are dropped. */
  viewDistance: number;
}

export interface ChunkSpec {
  key: string;
  x0: number;
  z0: number;
  size: number;
  /** 0 = finest. */
  lod: number;
}

export const DEFAULT_LOD: LodParams = {
  rootX0: -9216, rootZ0: -10240, rootSize: 32768, minSize: 128, lodFactor: 1.25, viewDistance: 9000,
};

export const chunkKey = (x0: number, z0: number, size: number): string => `${x0}_${z0}_${size}`;

function boxDistance(px: number, pz: number, x0: number, z0: number, size: number): number {
  const dx = Math.max(x0 - px, 0, px - (x0 + size));
  const dz = Math.max(z0 - pz, 0, pz - (z0 + size));
  return Math.hypot(dx, dz);
}

/** Select leaves for a camera at (x, z) with height `agl` above the ground. */
export function selectChunks(x: number, z: number, agl: number, p: LodParams = DEFAULT_LOD): ChunkSpec[] {
  const out: ChunkSpec[] = [];
  const maxLod = Math.round(Math.log2(p.rootSize / p.minSize));
  const visit = (x0: number, z0: number, size: number, lod: number): void => {
    const d = boxDistance(x, z, x0, z0, size);
    if (d > p.viewDistance) return;
    const d3 = Math.hypot(d, Math.max(0, agl));
    if (size > p.minSize && d3 < size * p.lodFactor) {
      const h = size / 2;
      visit(x0, z0, h, lod - 1);
      visit(x0 + h, z0, h, lod - 1);
      visit(x0, z0 + h, h, lod - 1);
      visit(x0 + h, z0 + h, h, lod - 1);
    } else {
      out.push({ key: chunkKey(x0, z0, size), x0, z0, size, lod });
    }
  };
  visit(p.rootX0, p.rootZ0, p.rootSize, maxLod);
  return out;
}
