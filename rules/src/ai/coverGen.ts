/**
 * Cover point generation (e.1) from tagged collider boxes. Pure geometry: the nav tile build (or the arena) calls
 * this once per tile and serves the points through the CoverSource port. Terrain lips arrive as ready-made points.
 */
import type { Vec3 } from '../core';
import type { CoverFile } from './data';
import { dcos, dsin } from './detMath';
import type { CoverPoint, HeightClass } from './types';

export interface ColliderBox {
  id: string;
  /** Kit tag: cover_low, cover_high, wall, door, prop, roof, stairs, floor, flippable... */
  tag: string;
  /** Centre of the box's footprint at its base. */
  base: Vec3;
  /** Full size (x: width along local X, y: height, z: depth along local Z). */
  size: Vec3;
  /** Rotation about Y (radians). */
  yaw: number;
  material?: string;
  landmark?: string | null;
  roomId?: number;
  /** Ground height around the box (defaults to base.y). */
  groundY?: number;
  objective?: string | null;
}

export function heightClassOf(c: CoverFile, h: number): HeightClass | null {
  const hc = c.generation.height_classes_m;
  if (h < hc.none_below) return null;
  if (h < hc.low[1]) return 'low';
  if (h < hc.low_tall[1]) return 'low_tall';
  return 'high';
}

/** Corners of a yawed box footprint (counter-clockwise seen from above), in world XZ. */
export function boxCorners(b: ColliderBox): { x: number; z: number }[] {
  const c = dcos(b.yaw);
  const s = dsin(b.yaw);
  const hx = b.size.x / 2;
  const hz = b.size.z / 2;
  const local = [
    [-hx, -hz],
    [hx, -hz],
    [hx, hz],
    [-hx, hz],
  ];
  return local.map(([lx, lz]) => ({ x: b.base.x + lx! * c + lz! * s, z: b.base.z - lx! * s + lz! * c }));
}

/** Is an XZ point inside a box footprint grown by `pad`, at a height that the box blocks? */
export function insideBox(b: ColliderBox, p: Vec3, pad: number): boolean {
  const c = dcos(b.yaw);
  const s = dsin(b.yaw);
  const dx = p.x - b.base.x;
  const dz = p.z - b.base.z;
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  if (Math.abs(lx) > b.size.x / 2 + pad || Math.abs(lz) > b.size.z / 2 + pad) return false;
  return p.y < b.base.y + b.size.y && p.y + 1.7 > b.base.y;
}

export interface GenOptions {
  /** Reject points on unwalkable ground (nav supplies it). */
  walkable?: (p: Vec3) => boolean;
  /** First id to assign. */
  firstId?: number;
}

/** Generate cover points for a set of boxes (one tile). */
export function generateCoverPoints(cfg: CoverFile, boxes: readonly ColliderBox[], opts: GenOptions = {}): CoverPoint[] {
  const g = cfg.generation;
  const out: CoverPoint[] = [];
  let nextId = opts.firstId ?? 1;
  const sources = new Set(g.source_tags.concat(['flippable_done']));
  for (const b of boxes) {
    if (!sources.has(b.tag)) continue;
    const ground = b.groundY ?? b.base.y;
    const top = b.base.y + b.size.y;
    const hc = heightClassOf(cfg, top - ground);
    if (!hc) continue;
    if (b.tag === 'prop' && top - ground < 0.6) continue;
    const corners = boxCorners(b);
    const material = b.material ?? cfg.materials.from_tag_default[b.tag] ?? 'unknown';
    for (let e = 0; e < 4; e++) {
      const a = corners[e]!;
      const c = corners[(e + 1) % 4]!;
      const ex = c.x - a.x;
      const ez = c.z - a.z;
      const width = Math.sqrt(ex * ex + ez * ez);
      if (width < g.face_min_width_m) continue;
      const tx = ex / width;
      const tz = ez / width;
      // Outward normal of a CCW polygon edge (seen from above with +Z south): (tz, -tx) points out when the
      // corners wind as built in boxCorners; check against the centre to be robust.
      let ox = tz;
      let oz = -tx;
      const midx = (a.x + c.x) / 2;
      const midz = (a.z + c.z) / 2;
      if ((midx - b.base.x) * ox + (midz - b.base.z) * oz < 0) {
        ox = -ox;
        oz = -oz;
      }
      const usable = width - 2 * g.edge_inset_m;
      const n = usable <= 0 ? 1 : Math.max(1, Math.floor(usable / g.point_spacing_m) + 1);
      const offsets: number[] = [];
      if (usable <= 0) offsets.push(width / 2);
      else if (n === 1) offsets.push(width / 2);
      else for (let i = 0; i < n; i++) offsets.push(g.edge_inset_m + (usable * i) / (n - 1));
      for (let i = 0; i < offsets.length; i++) {
        const s = offsets[i]!;
        const nearStart = s <= g.lean_edge_zone_m;
        const nearEnd = width - s <= g.lean_edge_zone_m;
        const nearEndAny = nearStart || nearEnd;
        if (b.tag === 'wall' && !nearEndAny) continue; // walls give corner points only
        const pos = { x: a.x + tx * s + ox * g.standoff_m, y: ground, z: a.z + tz * s + oz * g.standoff_m };
        // Normal INTO the cover.
        const normal = { x: -ox, z: -oz };
        // Facing the cover (direction `normal`), right = (-n.z, n.x). The edge runs along t from a (s=0) to c.
        const rightDotT = -normal.z * tx + normal.x * tz;
        const towardRightEnd = rightDotT > 0 ? nearEnd : nearStart;
        const towardLeftEnd = rightDotT > 0 ? nearStart : nearEnd;
        const cornerExposed = (endAtStart: boolean) => {
          const cx = endAtStart ? a.x : c.x;
          const cz = endAtStart ? a.z : c.z;
          const probe = { x: cx + ox * 0.5 + (endAtStart ? -tx : tx) * 0.5, y: ground + 0.5, z: cz + oz * 0.5 + (endAtStart ? -tz : tz) * 0.5 };
          return !boxes.some((o) => o !== b && insideBox(o, probe, g.corner_neighbour_gap_m * 0.5));
        };
        let leanLeft = false;
        let leanRight = false;
        const over = hc === 'low' || hc === 'low_tall';
        if (hc === 'low' || b.tag === 'door') {
          leanLeft = towardLeftEnd || b.tag === 'door';
          leanRight = towardRightEnd || b.tag === 'door';
        } else if (hc === 'high' || hc === 'low_tall') {
          const startExposed = nearStart && cornerExposed(true);
          const endExposed = nearEnd && cornerExposed(false);
          leanRight = rightDotT > 0 ? endExposed : startExposed;
          leanLeft = rightDotT > 0 ? startExposed : endExposed;
        }
        if (b.tag === 'wall' && !leanLeft && !leanRight) continue;
        if (boxes.some((o) => o !== b && insideBox(o, { ...pos, y: ground + 0.1 }, 0.3))) continue;
        if (opts.walkable && !opts.walkable(pos)) continue;
        out.push({
          id: 0,
          pos,
          normal,
          heightClass: hc,
          topY: top,
          peek: { over, leanLeft, leanRight },
          material,
          colliderId: b.id,
          integrity: 1,
          roomId: b.roomId ?? 0,
          landmark: b.landmark ?? null,
          objective: b.objective ?? null,
        });
      }
    }
  }
  // Merge points within merge_radius (keep the first; OR the peek masks).
  const merged: CoverPoint[] = [];
  for (const p of out) {
    const m = merged.find((q) => {
      const dx = q.pos.x - p.pos.x;
      const dz = q.pos.z - p.pos.z;
      return dx * dx + dz * dz < g.merge_radius_m * g.merge_radius_m && q.normal.x * p.normal.x + q.normal.z * p.normal.z > 0.5;
    });
    if (m) {
      m.peek.leanLeft ||= p.peek.leanLeft;
      m.peek.leanRight ||= p.peek.leanRight;
      m.peek.over ||= p.peek.over;
      continue;
    }
    merged.push(p);
  }
  for (const p of merged) p.id = nextId++;
  return merged;
}
