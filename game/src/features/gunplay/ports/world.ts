/**
 * The ballistics rules' WorldQuery port, implemented on the client's Rapier world and the characters feature.
 * - Static world (terrain heightfields, kit props, range targets): every collider the swept segment crosses,
 *   with its material mapped onto the rules' material table, thin-collider thickness, and a volume-exit probe.
 * - Figures: game.api.characters.sweep() (the characters feature owns rigs and hit zones). Without that
 *   feature, figures are simply not tested (static targets only).
 * - Character capsules (kinematic bodies) are never hit: figures are tested by their zone boxes instead.
 * One Ray object is reused; nothing here allocates per segment on the JS side apart from Rapier's own wrappers.
 */
import type RAPIER from '@dimforge/rapier3d-compat';
import type { Game } from '../../../game/game';
import type { HitZone } from '../../characters/api';
import type { NearFigure, SweepQuery, WorldHit, WorldQuery } from '@rules/ballistics';
import { rigColliderId } from '@rules/ballistics';
import type { ZoneId } from '@rules/damage';

/** Kit and engine material names -> the rules' material ids (B.6). */
export const MATERIAL_MAP: Record<string, string> = {
  dirt: 'earth', terrain: 'earth', earth: 'earth', sand: 'sand', grass: 'earth', mud: 'earth',
  wood: 'pine', pine: 'pine', plank: 'pine', hardwood: 'hardwood', oak: 'hardwood',
  metal: 'sheet_iron', iron: 'sheet_iron', sheet_iron: 'sheet_iron', steel: 'steel',
  stone: 'stone', rock: 'stone', brick: 'brick', adobe: 'adobe',
  glass: 'glass', bottle: 'bottle', cloth: 'cloth', canvas: 'cloth', leather: 'leather', paper: 'cloth',
  straw: 'hay', hay: 'hay', water: 'water', snow: 'snow', rope: 'rope', flesh: 'flesh', sandbag: 'earth',
};
export const rulesMaterial = (m: string | undefined): string => MATERIAL_MAP[m ?? 'earth'] ?? m ?? 'earth';

/** characters' HitZone -> damage ZoneId. */
const ZONE_MAP: Record<HitZone, ZoneId> = {
  head: 'head', hat: 'hat', torso: 'torso', arm_l: 'arm_l', arm_r: 'arm_r', hand_l: 'hand_l', hand_r: 'hand_r', leg_l: 'leg_l', leg_r: 'leg_r', weapon: 'held_weapon',
};
/** damage ZoneId -> characters' HitZone (for DamageEvent). */
export const toHitZone = (z: string | null): HitZone => {
  for (const [k, v] of Object.entries(ZONE_MAP)) if (v === z) return k as HitZone;
  return z === 'buckle' ? 'torso' : 'torso';
};

/** Per-collider material overrides (range targets: gongs and plates are steel, cans sheet iron). */
export type MaterialResolver = (collider: RAPIER.Collider, kitMaterial: string | undefined, data: Record<string, unknown> | undefined) => string | null;

export class ClientWorldQuery implements WorldQuery {
  private ray: RAPIER.Ray;
  private n = 0;
  private out: WorldHit[] = [];
  private q: SweepQuery | null = null;
  private readonly A = { x: 0, y: 0, z: 0 };
  private readonly B = { x: 0, y: 0, z: 0 };
  /** Optional material override hook (the lab's targets). */
  resolveMaterial: MaterialResolver | null = null;
  /** Diagnostics. */
  segments = 0;
  private readonly collect: (hit: RAPIER.RayColliderIntersection) => boolean;
  private readonly predicate: (c: RAPIER.Collider) => boolean;

  constructor(private readonly game: Game) {
    const R = game.physics.R;
    this.ray = new R.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 });
    // character capsules ride kinematic bodies: figures are hit through their zone boxes instead
    this.predicate = (c) => {
      const p = c.parent();
      return !(p && p.isKinematic());
    };
    this.collect = (h) => {
      if (this.n >= this.out.length) return false;
      const q = this.q!;
      const rec = this.out[this.n]!;
      const d = h.timeOfImpact;
      const meta = this.game.physics.metaOf(h.collider);
      rec.distance = d;
      rec.px = q.ax + q.dx * d; rec.py = q.ay + q.dy * d; rec.pz = q.az + q.dz * d;
      // normal facing against the projectile
      let nx = h.normal.x, ny = h.normal.y, nz = h.normal.z;
      if (nx * q.dx + ny * q.dy + nz * q.dz > 0) { nx = -nx; ny = -ny; nz = -nz; }
      rec.nx = nx; rec.ny = ny; rec.nz = nz;
      const data = meta.data as Record<string, unknown> | undefined;
      const over = this.resolveMaterial ? this.resolveMaterial(h.collider, meta.material, data) : null;
      rec.material = over ?? (meta.tag === 'terrain' ? 'earth' : rulesMaterial(meta.material));
      rec.thicknessM = typeof data?.thickness_m === 'number' ? (data.thickness_m as number) : 0;
      rec.colliderId = h.collider.handle;
      rec.targetId = -1;
      rec.zone = null;
      rec.blockHp = typeof data?.block_hp === 'number' ? (data.block_hp as number) : -1;
      this.n++;
      return true;
    };
  }

  sweep(q: SweepQuery, out: WorldHit[]): number {
    this.segments++;
    const ph = this.game.physics;
    this.q = q;
    this.out = out;
    this.n = 0;
    const len = q.length;
    if (!(len > 0)) return 0;
    const r = this.ray;
    r.origin.x = q.ax - ph.origin.x; r.origin.y = q.ay; r.origin.z = q.az - ph.origin.z;
    r.dir.x = q.dx; r.dir.y = q.dy; r.dir.z = q.dz;
    ph.world.intersectionsWithRay(r, len, true, this.collect, undefined, undefined, undefined, undefined, this.predicate);
    // figures, through the characters feature
    const ch = this.game.api.characters;
    if (ch && this.n < out.length) {
      this.A.x = q.ax; this.A.y = q.ay; this.A.z = q.az;
      this.B.x = q.bx; this.B.y = q.by; this.B.z = q.bz;
      const h = ch.sweep(this.A, this.B, q.ownerId >= 0 ? q.ownerId : undefined);
      if (h && h.entityId !== q.ownerId) {
        const rec = out[this.n]!;
        const zone = ZONE_MAP[h.zone] ?? 'torso';
        rec.distance = h.t * len;
        rec.px = h.point.x; rec.py = h.point.y; rec.pz = h.point.z;
        rec.nx = h.normal.x; rec.ny = h.normal.y; rec.nz = h.normal.z;
        rec.material = 'flesh';
        rec.thicknessM = 0;
        rec.colliderId = rigColliderId(h.entityId, zone);
        rec.targetId = h.entityId;
        rec.zone = zone;
        rec.blockHp = -1;
        this.n++;
      }
    }
    // order by distance (insertion sort on records, no allocation)
    for (let i = 1; i < this.n; i++) {
      const h = out[i]!;
      let j = i - 1;
      while (j >= 0 && out[j]!.distance > h.distance) { out[j + 1] = out[j]!; j--; }
      out[j + 1] = h;
    }
    return this.n;
  }

  volumeExit(px: number, py: number, pz: number, dx: number, dy: number, dz: number, maxM: number, colliderId: number): number {
    const ph = this.game.physics;
    const c = ph.world.getCollider(colliderId);
    if (!c) return -1;
    // cast back from the far end toward the entry: the first hit is the exit face
    const r = this.ray;
    r.origin.x = px + dx * maxM - ph.origin.x; r.origin.y = py + dy * maxM; r.origin.z = pz + dz * maxM - ph.origin.z;
    r.dir.x = -dx; r.dir.y = -dy; r.dir.z = -dz;
    const toi = c.castRay(r, maxM, true);
    if (toi === null || toi < 0) return -1;
    const d = maxM - toi;
    return d > 1e-4 ? d : -1;
  }

  terrainHeight(x: number, z: number): number { return this.game.terrain.height(x, z); }

  figuresNear(ax: number, ay: number, az: number, bx: number, by: number, bz: number, radius: number, out: NearFigure[]): number {
    const ch = this.game.api.characters;
    if (!ch) return 0;
    this.A.x = ax; this.A.y = ay; this.A.z = az;
    this.B.x = bx; this.B.y = by; this.B.z = bz;
    const ids = ch.near(this.A, this.B, radius);
    let n = 0;
    for (const id of ids) {
      if (n >= out.length) break;
      const e = this.game.world.entities.get(id);
      if (!e) continue;
      const rec = out[n++]!;
      rec.id = id;
      rec.x = e.transform.pos.x; rec.y = e.transform.pos.y + 1.3; rec.z = e.transform.pos.z;
      rec.isPlayer = id === ch.playerId;
    }
    return n;
  }
}
