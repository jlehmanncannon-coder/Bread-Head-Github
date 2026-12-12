/**
 * Rapier physics world with streamed heightfield colliders for terrain near the player.
 * Rapier works in float32, so everything here is in LOCAL coordinates (world - origin).
 * Call `rebase(dx, dz)` when the floating origin moves.
 *
 * Heightfield tiles sample Terrain on the same 2 m grid and the same triangle diagonal as the
 * finest render LOD, so the feet meet exactly the ground you see.
 */
import RAPIER from '@dimforge/rapier3d-compat';
import type { Terrain } from '../sim/terrain';
import type { FloatingOrigin } from '../sim/origin';

export type Rapier = typeof RAPIER;

let rapierReady: Promise<Rapier> | null = null;
/** Initialise the WASM module once. */
export function initRapier(): Promise<Rapier> {
  if (!rapierReady) rapierReady = RAPIER.init().then(() => RAPIER);
  return rapierReady;
}

export interface PhysicsTileParams {
  /** Tile edge, metres. */
  tileSize: number;
  /** Quads per tile edge (spacing = tileSize / cells). */
  cells: number;
  /** Tiles within this radius (box distance) of the focus are kept. */
  radius: number;
}

export const DEFAULT_TILES: PhysicsTileParams = { tileSize: 32, cells: 16, radius: 72 };

interface Tile { key: string; tx: number; tz: number; collider: RAPIER.Collider }

/** Build Rapier's column-major heightfield array from a row-major (z rows, x cols) grid. */
export function toRapierHeights(rowMajor: Float32Array, n: number): Float32Array {
  const out = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) out[i * n + j] = rowMajor[j * n + i];
  return out;
}

export class PhysicsWorld {
  readonly world: RAPIER.World;
  private tiles = new Map<string, Tile>();
  /** ms spent building tiles in the last update. */
  lastTileBuildMs = 0;
  tilesBuilt = 0;

  constructor(readonly R: Rapier, readonly terrain: Terrain, readonly origin: FloatingOrigin, readonly params: PhysicsTileParams = DEFAULT_TILES) {
    this.world = new R.World({ x: 0, y: -9.81, z: 0 });
    this.world.timestep = 1 / 60;
  }

  get tileCount(): number { return this.tiles.size; }

  /**
   * Make sure terrain colliders exist around world position (x, z).
   * `maxBuild` limits work per call; pass Infinity to build everything now (spawn/teleport).
   */
  updateTiles(x: number, z: number, maxBuild = 2): void {
    const { tileSize: S, radius } = this.params;
    const t0 = performance.now();
    const want = new Set<string>();
    const tx0 = Math.floor((x - radius) / S), tx1 = Math.floor((x + radius) / S);
    const tz0 = Math.floor((z - radius) / S), tz1 = Math.floor((z + radius) / S);
    const missing: { tx: number; tz: number; d: number }[] = [];
    for (let tz = tz0; tz <= tz1; tz++) for (let tx = tx0; tx <= tx1; tx++) {
      const key = `${tx}_${tz}`;
      want.add(key);
      if (!this.tiles.has(key)) {
        const cx = (tx + 0.5) * S - x, cz = (tz + 0.5) * S - z;
        missing.push({ tx, tz, d: cx * cx + cz * cz });
      }
    }
    missing.sort((a, b) => a.d - b.d);
    let built = 0;
    for (const m of missing) {
      if (built >= maxBuild) break;
      this.buildTile(m.tx, m.tz);
      built++;
    }
    // drop tiles outside the radius (with one tile of hysteresis)
    for (const [key, tile] of this.tiles) {
      if (want.has(key)) continue;
      if (tile.tx < tx0 - 1 || tile.tx > tx1 + 1 || tile.tz < tz0 - 1 || tile.tz > tz1 + 1) {
        this.world.removeCollider(tile.collider, false);
        this.tiles.delete(key);
      }
    }
    this.tilesBuilt += built;
    this.lastTileBuildMs = performance.now() - t0;
  }

  /** True if a collider tile covers world (x, z). */
  hasTileAt(x: number, z: number): boolean {
    const S = this.params.tileSize;
    return this.tiles.has(`${Math.floor(x / S)}_${Math.floor(z / S)}`);
  }

  private buildTile(tx: number, tz: number): void {
    const { tileSize: S, cells } = this.params;
    const n = cells + 1, step = S / cells;
    const x0 = tx * S, z0 = tz * S;
    const grid = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) grid[j * n + i] = this.terrain.height(x0 + i * step, z0 + j * step);
    const desc = this.R.ColliderDesc.heightfield(cells, cells, toRapierHeights(grid, n), { x: S, y: 1, z: S })
      .setTranslation(x0 + S / 2 - this.origin.x, 0, z0 + S / 2 - this.origin.z)
      .setFriction(0.8);
    const collider = this.world.createCollider(desc);
    this.tiles.set(`${tx}_${tz}`, { key: `${tx}_${tz}`, tx, tz, collider });
  }

  /** Shift all bodies and colliders after the floating origin moved by (dx, dz). */
  rebase(dx: number, dz: number): void {
    this.world.forEachRigidBody((b) => {
      const t = b.translation();
      b.setTranslation({ x: t.x - dx, y: t.y, z: t.z - dz }, true);
      if (b.isKinematic()) b.setNextKinematicTranslation({ x: t.x - dx, y: t.y, z: t.z - dz });
    });
    this.world.forEachCollider((c) => {
      if (c.parent()) return; // attached colliders follow their body
      const t = c.translation();
      c.setTranslation({ x: t.x - dx, y: t.y, z: t.z - dz });
    });
    this.refresh();
  }

  /** Push body moves to colliders and the query structures (after teleports/rebases). */
  refresh(): void {
    this.world.propagateModifiedBodyPositionsToColliders();
    this.world.step();
  }

  step(): void { this.world.step(); }

  /** Ray cast in WORLD coordinates. Returns distance or null. */
  raycast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, maxDist: number, exclude?: RAPIER.Collider): number | null {
    const ray = new this.R.Ray({ x: ox - this.origin.x, y: oy, z: oz - this.origin.z }, { x: dx, y: dy, z: dz });
    const hit = this.world.castRay(ray, maxDist, true, undefined, undefined, exclude);
    return hit ? hit.timeOfImpact : null;
  }
}
