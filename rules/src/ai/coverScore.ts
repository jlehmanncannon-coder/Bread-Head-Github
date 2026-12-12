/**
 * Cover scoring (e.2, e.3): the ray-free protection test, the weighted terms per cover profile, lazy ray validation
 * of the top candidates, hysteresis, and reading the player's own shelter (e.7, flank term).
 */
import type { Vec3 } from '../core';
import type { CoverFile } from './data';
import { clamp01, dcos, dexp, DEG2RAD, dsmoothstep, hdist, pointRayDist, vdist } from './detMath';
import type { CoverPoint, DangerZone, HeightClass } from './types';

/** e.2 protection of point P against a threat eye position T (0..1). */
export function protection(cfg: CoverFile, P: CoverPoint, T: Vec3): number {
  const pr = cfg.protection;
  const dx = T.x - P.pos.x;
  const dz = T.z - P.pos.z;
  const d = Math.sqrt(dx * dx + dz * dz);
  if (d < 1e-6) return 0;
  const cosA = (P.normal.x * dx + P.normal.z * dz) / d;
  const leanPoint = P.heightClass === 'high' && (P.peek.leanLeft || P.peek.leanRight);
  const key: string = leanPoint ? 'lean' : P.heightClass;
  const thetaMax = (pr.half_angle_deg[key] ?? 55) * DEG2RAD;
  const c0 = dcos(thetaMax);
  const horiz = dsmoothstep(c0, c0 + pr.soft_edge_cos, cosA);
  if (horiz <= 0) return 0;
  const H = P.pos.y + (pr.hide_head_height_m[P.heightClass] ?? 1.0);
  const standoff = 0.45;
  if (d <= standoff) return 0;
  const yFace = T.y + ((H - T.y) * (d - standoff)) / d;
  const vert = yFace < P.topY - pr.vertical_margin_m ? 1 : 0;
  return horiz * vert;
}

export interface Threat {
  /** Eye position. */
  pos: Vec3;
  weight: number;
}

export interface AimRay {
  origin: Vec3;
  dir: Vec3;
  t: number;
}

export type CoverQueryMode = 'normal' | 'flank' | 'advance' | 'retreat' | 'rush' | 'companion' | 'civilian' | 'regroup' | 'sniper' | 'anchor';

export interface CoverQuery {
  npcPos: Vec3;
  /** Where to search (the NPC's position, or the target's for rushers). */
  center: Vec3;
  radius: number;
  primary: Threat | null;
  others: Threat[];
  /** Target body point used for range fit and fire lanes. */
  targetPos: Vec3 | null;
  prefRange: number;
  minRange: number;
  profile: Record<string, number>;
  mode: CoverQueryMode;
  currentPoint: number;
  /** Point ids reserved by other NPCs. */
  reservedByOthers: (id: number) => boolean;
  allyPositions: Vec3[];
  dangers: DangerZone[];
  /** Player aim rays over the last 0.5 s (aimed_at term); companions use the player's own current aim. */
  aimRays: AimRay[];
  /** Player's shelter as a cover point (for the flank term), or null when he is in the open. */
  playerShelter: CoverPoint | null;
  objective: { pos: Vec3; id: string | null } | null;
  /** Advance: must end within this distance of the target; retreat: must end at least this much farther. */
  advanceMaxEnd_m?: number;
  retreatMin_m?: number;
  retreatMax_m?: number;
  boundMax_m?: number;
  /** Companion: distance band around this point (the player). */
  anchor?: { pos: Vec3; min: number; max: number } | null;
  /** Travel estimate (path length) or null to use Euclid × 1.3. */
  pathLen?: (from: Vec3, to: Vec3) => number | null;
  /** Cover points near the route (for the exposure term). */
  routeCover: readonly CoverPoint[];
  aimingAtMe: boolean;
  t: number;
}

export interface ScoredPoint {
  point: CoverPoint;
  score: number;
  terms: Record<string, number>;
}

function materialQuality(cfg: CoverFile, m: string): number {
  return cfg.materials.quality[m] ?? cfg.materials.quality['unknown'] ?? 0.5;
}

/** Fraction of 3 m samples along the straight route with protection < 0.3 against the primary threat. */
export function routeExposure(cfg: CoverFile, from: Vec3, to: Vec3, primary: Threat | null, routeCover: readonly CoverPoint[]): number {
  if (!primary) return 0;
  const d = hdist(from, to);
  const n = Math.max(1, Math.ceil(d / 3));
  let exposed = 0;
  for (let i = 1; i <= n; i++) {
    const f = i / n;
    const s = { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f, z: from.z + (to.z - from.z) * f };
    let best = 0;
    for (const c of routeCover) {
      const dx = c.pos.x - s.x;
      const dz = c.pos.z - s.z;
      if (dx * dx + dz * dz > 2.25) continue;
      const pr = protection(cfg, c, primary.pos);
      if (pr > best) best = pr;
    }
    if (best < 0.3) exposed++;
  }
  return exposed / n;
}

/** Score every candidate without rays (e.3). Returns sorted best-first. */
export function scoreCandidates(cfg: CoverFile, candidates: readonly CoverPoint[], q: CoverQuery): ScoredPoint[] {
  const w = q.profile;
  const sc = cfg.scoring;
  const minProt = cfg.protection.min_primary_protection;
  const transit = q.mode === 'flank' || q.mode === 'advance' || q.mode === 'rush';
  const out: ScoredPoint[] = [];
  for (const P of candidates) {
    if (P.id !== q.currentPoint && q.reservedByOthers(P.id)) continue;
    let inDanger = false;
    for (const dz of q.dangers) if (dz.until > q.t && vdist(dz.pos, P.pos) < dz.radius && dz.kind !== 'aim_line') inDanger = true;
    if (inDanger) continue;
    const protP = q.primary ? protection(cfg, P, q.primary.pos) : 0.5;
    if (q.primary && protP < minProt && !transit) continue;
    const dT = q.targetPos ? hdist(P.pos, q.targetPos) : q.prefRange;
    const dNow = q.targetPos ? hdist(q.npcPos, q.targetPos) : 0;
    // Mode constraints.
    if (q.mode === 'advance') {
      if (hdist(q.npcPos, P.pos) > (q.boundMax_m ?? 12) + 0.5) continue;
      if (dT > dNow - 2) continue;
      if (dT < q.minRange) continue;
    }
    if (q.mode === 'retreat' && q.targetPos) {
      const gain = dT - dNow;
      if (gain < (q.retreatMin_m ?? 8) || gain > (q.retreatMax_m ?? 20)) continue;
    }
    if (q.mode === 'regroup' && q.targetPos && dT < dNow) continue;
    if (q.anchor) {
      const da = hdist(P.pos, q.anchor.pos);
      if (da < q.anchor.min || da > q.anchor.max) continue;
    }
    const terms: Record<string, number> = {};
    terms['prot_primary'] = protP;
    if (q.others.length) {
      let s = 0;
      let ws = 0;
      for (const o of q.others) {
        s += o.weight * protection(cfg, P, o.pos);
        ws += o.weight;
      }
      terms['prot_others'] = ws > 0 ? s / ws : 0;
    } else terms['prot_others'] = protP;
    terms['material'] = materialQuality(cfg, P.material);
    terms['integrity'] = P.integrity;
    const rp = q.mode === 'advance' ? Math.max(q.minRange, dNow - (q.boundMax_m ?? 12)) : q.prefRange;
    terms['range_fit'] = q.mode === 'retreat' || q.mode === 'civilian' || rp <= 0 ? 0 : dexp(-(((dT - rp) / (sc.range_tolerance_frac * rp)) ** 2));
    terms['fire_lane'] = 0; // filled lazily for the top K
    terms['height'] = q.targetPos ? Math.max(-1, Math.min(1, (P.pos.y - q.targetPos.y) / 4)) : 0;
    terms['flank'] = q.playerShelter ? 1 - protection(cfg, q.playerShelter, { x: P.pos.x, y: P.pos.y + 1.5, z: P.pos.z }) : 0;
    if (q.objective) {
      const dObj = hdist(P.pos, q.objective.pos);
      terms['objective'] = q.objective.id && P.objective === q.objective.id ? 1 : clamp01(1 - dObj / 15);
    } else terms['objective'] = 0;
    const pl = q.pathLen?.(q.npcPos, P.pos) ?? hdist(q.npcPos, P.pos) * 1.3;
    terms['travel'] = clamp01(pl / sc.travel_norm_m);
    let expo = routeExposure(cfg, q.npcPos, P.pos, q.primary, q.routeCover) * (q.aimingAtMe ? 1 : 0.5);
    if (q.mode === 'flank') expo *= 2;
    if (q.mode === 'retreat') expo *= 1.5;
    terms['exposure'] = Math.min(1, expo);
    let danger = 0;
    for (const dz of q.dangers) {
      if (dz.until <= q.t) continue;
      const d = vdist(dz.pos, P.pos);
      if (d < dz.radius) danger = Math.max(danger, 1 - d / dz.radius);
    }
    for (const a of q.aimRays) {
      const d = pointRayDist({ x: P.pos.x, y: P.pos.y + 1.2, z: P.pos.z }, a.origin, a.dir);
      const r = sc.danger_radius_m['player_aim_line'] ?? 3;
      if (d < r) danger = Math.max(danger, (1 - d / r) * (q.mode === 'companion' ? 1 : 0.5));
    }
    terms['danger'] = danger;
    let crowd = 0;
    for (const a of q.allyPositions) if (hdist(a, P.pos) < sc.ally_crowd_radius_m) crowd += 0.5;
    terms['crowd'] = Math.min(1, crowd);
    let aimed = 0;
    for (const a of q.aimRays) {
      if (q.t - a.t > 0.5) continue;
      if (q.mode === 'companion') {
        // Companions: never in a 10° cone around the player's aim ray.
        const v = { x: P.pos.x - a.origin.x, y: P.pos.y + 1.2 - a.origin.y, z: P.pos.z - a.origin.z };
        const along = v.x * a.dir.x + v.y * a.dir.y + v.z * a.dir.z;
        if (along > 0) {
          const off = pointRayDist({ x: P.pos.x, y: P.pos.y + 1.2, z: P.pos.z }, a.origin, a.dir);
          if (off / along < 0.17632698070846498) aimed = 1; // tan(10°)
        }
      } else if (pointRayDist({ x: P.pos.x, y: P.pos.y + 1.2, z: P.pos.z }, a.origin, a.dir) < 3) aimed = 1;
    }
    terms['aimed_at'] = aimed;
    terms['current'] = P.id === q.currentPoint ? 1 : 0;
    let s = 0;
    for (const k in terms) s += (w[k] ?? 0) * terms[k]!;
    out.push({ point: P, score: s, terms });
  }
  out.sort((a, b) => b.score - a.score || a.point.id - b.point.id);
  return out;
}

export interface RayFn {
  (from: Vec3, to: Vec3): { blocked: boolean } | null;
}

export function hideHead(cfg: CoverFile, P: CoverPoint): Vec3 {
  return { x: P.pos.x, y: P.pos.y + (cfg.protection.hide_head_height_m[P.heightClass] ?? 1) - 0.1, z: P.pos.z };
}

/** Head position when peeking over (low cover: just above the top; low_tall: standing to fire). */
export function peekPosition(_cfg: CoverFile, P: CoverPoint): Vec3 {
  const y = P.heightClass === 'low_tall' ? Math.max(P.topY + 0.15, P.pos.y + 1.62) : Math.max(P.topY + 0.2, P.pos.y + 1.05);
  return { x: P.pos.x + P.normal.x * 0.2, y, z: P.pos.z + P.normal.z * 0.2 };
}

/** Peek position for leaning: step sideways 0.45 m past the corner. */
export function leanPosition(P: CoverPoint, side: -1 | 1): Vec3 {
  const rx = -P.normal.z * side;
  const rz = P.normal.x * side;
  return { x: P.pos.x + rx * 0.55, y: P.pos.y + 1.5, z: P.pos.z + rz * 0.55 };
}

/**
 * Validate the top K with rays (e.3): the fire-lane ray from the peek position to the target, and one LOS ray from
 * the threat to the hide position to confirm protection. A point whose hide position is visible to the threat is
 * rejected. Rays come from `ray`, which returns null when the budget is spent (then the point is kept unvalidated
 * only if nothing validated survives).
 */
export function validateTop(cfg: CoverFile, scored: ScoredPoint[], q: CoverQuery, ray: RayFn): ScoredPoint | null {
  const k = Math.min(cfg.scoring.ray_validate_top_k, scored.length);
  const w = q.profile;
  const valid: ScoredPoint[] = [];
  let unvalidated: ScoredPoint | null = null;
  for (let i = 0; i < k; i++) {
    const sp = scored[i]!;
    const P = sp.point;
    if (q.primary && q.mode !== 'flank' && q.mode !== 'advance' && q.mode !== 'rush') {
      const r = ray(q.primary.pos, hideHead(cfg, P));
      if (r === null) {
        unvalidated ??= sp;
        continue;
      }
      if (!r.blocked) continue; // visible to the threat: protection claim is false
    }
    if (q.targetPos && (w['fire_lane'] ?? 0) !== 0) {
      const peeks: Vec3[] = [];
      if (P.peek.over) peeks.push(peekPosition(cfg, P));
      if (P.peek.leanLeft) peeks.push(leanPosition(P, -1));
      if (P.peek.leanRight) peeks.push(leanPosition(P, 1));
      let lane = 0;
      for (const pk of peeks.slice(0, 1)) {
        const r = ray(pk, { x: q.targetPos.x, y: q.targetPos.y + 1.15, z: q.targetPos.z });
        if (r && !r.blocked) lane = 1;
      }
      // Lean points: test the second side only if the first failed and budget allows.
      if (!lane && peeks.length > 1) {
        const r = ray(peeks[1]!, { x: q.targetPos.x, y: q.targetPos.y + 1.15, z: q.targetPos.z });
        if (r && !r.blocked) lane = 1;
      }
      sp.terms['fire_lane'] = lane;
      sp.score += (w['fire_lane'] ?? 0) * lane;
    }
    valid.push(sp);
  }
  if (!valid.length) return unvalidated;
  valid.sort((a, b) => b.score - a.score || a.point.id - b.point.id);
  return valid[0]!;
}

/** The player's shelter as a cover point for the flank term (e.7), from his cover state and normal. */
export function playerShelterPoint(pos: Vec3, normal: { x: number; z: number } | null, state: string, heightClass: HeightClass = 'low'): CoverPoint | null {
  if (state === 'none' || !normal) return null;
  return {
    id: -1,
    pos,
    normal,
    heightClass,
    topY: pos.y + (heightClass === 'high' ? 2.0 : 1.15),
    peek: { over: true, leanLeft: false, leanRight: false },
    material: 'unknown',
    colliderId: 'player_shelter',
    integrity: 1,
    roomId: 0,
    landmark: null,
  };
}
