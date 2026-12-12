/**
 * Where the water is: the sea, rivers and lakes from the terrain, plus box-shaped volumes features add
 * (the lab's pool, troughs, flooded cellars).
 */
import { TerrainSample, type Terrain } from '../../sim/terrain';

export interface WaterVolume { minX: number; maxX: number; minZ: number; maxZ: number; surfaceY: number; bottomY: number; id: string }

export class WaterMap {
  readonly volumes: WaterVolume[] = [];
  private ts: TerrainSample;
  constructor(private terrain: Terrain) { this.ts = new TerrainSample(terrain.regions.length); }

  add(v: WaterVolume): () => void {
    this.volumes.push(v);
    return () => { const i = this.volumes.indexOf(v); if (i >= 0) this.volumes.splice(i, 1); };
  }

  /** Water surface height at (x, z) and the bottom under it; surface -Infinity when dry. */
  query(x: number, z: number, out: { surface: number; bottom: number }): { surface: number; bottom: number } {
    for (const v of this.volumes) {
      if (x >= v.minX && x <= v.maxX && z >= v.minZ && z <= v.maxZ) { out.surface = v.surfaceY; out.bottom = v.bottomY; return out; }
    }
    const s = this.terrain.sample(x, z, this.ts);
    let surface = this.terrain.seaLevel;
    if (s.riverWater > surface) surface = s.riverWater;
    if (s.lake > 0.5) {
      for (const l of this.terrain.lakes) {
        if (l.def.has_water === false) continue;
        if (x < l.minX - 10 || x > l.maxX + 10 || z < l.minZ - 10 || z > l.maxZ + 10) continue;
        surface = Math.max(surface, l.def.surface_m);
      }
    }
    out.surface = surface > s.height ? surface : -Infinity;
    out.bottom = s.height;
    return out;
  }
}
