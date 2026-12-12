/**
 * The terrain-probe port the horse rules need (rules/src/horse/ports.ts TerrainProbe), backed by the
 * client's world: ground height and normal from game.terrain, surface type from roads, rails, rivers,
 * lakes and the region's biome (mapped to the doc's §b.4 surface names), water depth, authored zones
 * (mud patches, fords, hazards) and obstacles from the Rapier colliders around a point.
 *
 * Structurally typed so it satisfies the rules' interface without importing it.
 */
import type RAPIER from '@dimforge/rapier3d-compat';
import { TerrainSample } from '../../sim/terrain';
import type { Game } from '../../game/game';
import type { Vec3 } from '../../sim/math';

export type SurfaceId =
  | 'road' | 'grass' | 'tall_grass' | 'forest' | 'stone' | 'boardwalk' | 'sand' | 'mud' | 'mud_deep'
  | 'snow_shallow' | 'snow_deep' | 'ice' | 'rail_ballast' | 'track' | 'bridge' | 'shallow_water';

export interface GroundSample {
  height: number;
  normal: Vec3;
  surface: SurfaceId;
  waterDepth: number;
  current?: { x: number; z: number };
  wetness?: number;
  snowDepth?: number;
  hazard?: 'prairie_dog_hole' | 'rail_frog' | 'broken_board' | null;
  thorns?: boolean;
}

export type ObstacleShape =
  | { type: 'circle'; x: number; z: number; r: number }
  | { type: 'box'; x: number; z: number; hx: number; hz: number; yaw: number };

export interface Obstacle {
  id: string;
  kind: 'solid' | 'soft' | 'person' | 'horse';
  shape: ObstacleShape;
  baseY: number;
  topY: number;
  vel?: { x: number; z: number };
  jumpable?: boolean;
}

/** An authored patch of ground: mud, a ford, a hazard strip. */
export interface SurfaceZone {
  id: string;
  /** Axis-aligned rectangle or circle in world metres. */
  rect?: { x0: number; z0: number; x1: number; z1: number };
  circle?: { x: number; z: number; r: number };
  surface?: SurfaceId;
  /** Water surface height (world Y) over this zone. */
  waterY?: number;
  hazard?: GroundSample['hazard'];
  thorns?: boolean;
  /** Height change inside the zone (a ditch is negative): an authored dip the terrain mesh does not show. */
  dy?: number;
}

/** Biome keyword -> surface (region biome names come from data/world/world.json). */
export const BIOME_SURFACE: [RegExp, SurfaceId][] = [
  [/swamp|bayou|marsh|cypress/, 'mud'],
  [/desert|mesa|canyon|scorch|playa/, 'sand'],
  [/forest|conifer|pine|grove|hollow|wood/, 'forest'],
  [/alpine|mountain|peak|cirque|scree|mining/, 'stone'],
  [/beach|coast|bluff/, 'sand'],
  [/city|urban|exposition/, 'boardwalk'],
  [/tallgrass|brush/, 'tall_grass'],
  [/prairie|farm|orchard|park|grass|valley|delta|ranch/, 'grass'],
];

export function surfaceForBiome(name: string): SurfaceId {
  const n = name.toLowerCase();
  for (const [re, s] of BIOME_SURFACE) if (re.test(n)) return s;
  return 'grass';
}

/** Collider tags that are never jumped (buildings) and ones that break or push aside. */
const NEVER_JUMP = new Set(['wall', 'roof', 'floor', 'door', 'stairs', 'window', 'building']);
const SOFT = new Set(['soft', 'bush', 'laundry', 'crate_soft']);

export class HorseTerrainProbe {
  readonly zones: SurfaceZone[] = [];
  /** Extra obstacles (moving figures, other horses), refreshed by the horse system each step. */
  readonly dynamic: Obstacle[] = [];
  private sampleBuf: TerrainSample;
  private regionSurface = new Map<number, SurfaceId>();
  private aabbCenter = { x: 0, y: 0, z: 0 };
  private aabbHalf = { x: 0, y: 0, z: 0 };
  private ignored = new Set<number>();
  /** Counters for the cost checks. */
  samples = 0; obstacleQueries = 0;

  constructor(private readonly game: Game) {
    this.sampleBuf = new TerrainSample(game.terrain.regions.length);
  }

  /** Colliders the probe must not report (riders' capsules, the horse's own probes). */
  ignore(handle: number, on = true): void { if (on) this.ignored.add(handle); else this.ignored.delete(handle); }

  sample(x: number, z: number): GroundSample {
    this.samples++;
    const t = this.game.terrain;
    const s = t.sample(x, z, this.sampleBuf);
    let h = s.height;
    const e = 0.5;
    const hx = t.height(x + e, z) - t.height(x - e, z);
    const hz = t.height(x, z + e) - t.height(x, z - e);
    const nl = Math.hypot(hx, 2 * e, hz);
    const normal = { x: -hx / nl, y: (2 * e) / nl, z: -hz / nl };
    let surface: SurfaceId;
    if (s.rail > 0.5) surface = 'rail_ballast';
    else if (s.road > 0.5) surface = 'road';
    else {
      let r = this.regionSurface.get(s.region);
      if (!r) { const def = t.regions[s.region]?.def; r = surfaceForBiome(`${def?.id ?? ''} ${def?.name ?? ''}`); this.regionSurface.set(s.region, r); }
      surface = r;
      if (normal.y < 0.8 && surface !== 'sand') surface = 'stone';
    }
    // water: rivers, lakes and the sea
    let waterY = -Infinity;
    if (s.riverWater > -Infinity) waterY = s.riverWater;
    if (s.lake > 0.5) for (const l of t.lakes) if ((l as { def: { has_water?: boolean; surface_m: number } }).def.has_water !== false) waterY = Math.max(waterY, (l as { def: { surface_m: number } }).def.surface_m);
    if (h < t.seaLevel) waterY = Math.max(waterY, t.seaLevel);
    let hazard: GroundSample['hazard'] = null;
    let thorns = false;
    for (const zn of this.zones) {
      if (zn.rect && (x < zn.rect.x0 || x > zn.rect.x1 || z < zn.rect.z0 || z > zn.rect.z1)) continue;
      if (zn.circle && Math.hypot(x - zn.circle.x, z - zn.circle.z) > zn.circle.r) continue;
      if (zn.surface) surface = zn.surface;
      if (zn.waterY !== undefined) waterY = Math.max(waterY, zn.waterY);
      if (zn.hazard) hazard = zn.hazard;
      if (zn.thorns) thorns = true;
      if (zn.dy) h += zn.dy;
    }
    const waterDepth = Math.max(0, waterY - h);
    if (waterDepth > 0.02 && surface !== 'mud' && surface !== 'mud_deep') surface = waterDepth < 0.4 ? 'shallow_water' : surface;
    return { height: h, normal, surface, waterDepth, hazard, thorns };
  }

  /** Obstacles near (x, z): static colliders from physics (boxes and balls) plus dynamic ones. Sorted by id. */
  obstacles(x: number, z: number, radius: number): Obstacle[] {
    this.obstacleQueries++;
    const out: Obstacle[] = [];
    const ph = this.game.physics;
    const ground = this.game.terrain.height(x, z);
    this.aabbCenter.x = x - this.game.origin.x; this.aabbCenter.y = ground + 2; this.aabbCenter.z = z - this.game.origin.z;
    this.aabbHalf.x = radius; this.aabbHalf.y = 3; this.aabbHalf.z = radius;
    ph.world.collidersWithAabbIntersectingAabb(this.aabbCenter, this.aabbHalf, (c: RAPIER.Collider) => {
      if (this.ignored.has(c.handle)) return true;
      const meta = ph.metaOf(c);
      if (meta.tag === 'terrain' || meta.tag === 'character' || meta.tag === 'horse_ignore') return true;
      const o = this.fromCollider(c, meta);
      if (o) out.push(o);
      return true;
    });
    for (const d of this.dynamic) {
      const cx = d.shape.x, cz = d.shape.z;
      if (Math.hypot(cx - x, cz - z) <= radius + 2) out.push(d);
    }
    out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    return out;
  }

  private fromCollider(c: RAPIER.Collider, meta: { tag: string; material?: string; data?: Record<string, unknown>; entityId?: number }): Obstacle | null {
    const t = c.translation();
    const ox = this.game.origin.x, oz = this.game.origin.z;
    const q = c.rotation();
    // rules box yaw is the opposite sign of three.js rotation.y (rules: +yaw turns toward +X)
    const yaw = -Math.atan2(2 * (q.w * q.y + q.x * q.z), 1 - 2 * (q.y * q.y + q.x * q.x));
    const he = c.halfExtents();
    const id = `c${c.handle}`;
    const soft = SOFT.has(meta.tag) || meta.data?.soft === true;
    let shape: ObstacleShape;
    let half: number;
    if (he) { shape = { type: 'box', x: t.x + ox, z: t.z + oz, hx: he.x, hz: he.z, yaw }; half = he.y; }
    else {
      const r = c.radius?.() ?? 0.3;
      shape = { type: 'circle', x: t.x + ox, z: t.z + oz, r };
      half = r;
    }
    const baseY = t.y - half, topY = t.y + half;
    const jumpable = !NEVER_JUMP.has(meta.tag) && meta.data?.jumpable !== false && topY - baseY < 2.2;
    return { id, kind: soft ? 'soft' : 'solid', shape, baseY, topY, jumpable };
  }
}
