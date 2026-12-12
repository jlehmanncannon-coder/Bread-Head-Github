/**
 * Tactical query service (b.3 stage 5): queued cover queries, at most `budgetQueries` per tick and
 * `budgetQueryRays` validation rays, oldest first, ties by slot. Results land on the NPC (coverPoint, coverResult).
 */
import type { Vec3 } from '../core';
import { activeNpc, aliveNpc, arch, castRay, type AiContext } from './context';
import { playerShelterPoint, scoreCandidates, validateTop, type AimRay, type CoverQuery, type CoverQueryMode, type Threat } from './coverScore';
import { hdist } from './detMath';
import { findSlot } from './memory';
import { eyeHeight } from './perception';
import type { CoverPoint, NpcState } from './types';

/** JSON-safe "unset" sentinel (NaN would not survive a JSON round trip). */
const UNSET = -1e9;
const isSet = (v: number): boolean => v > -1e8;

export interface CoverRequestOpts {
  center?: Vec3;
  radius?: number;
  objective?: { pos: Vec3; id: string | null } | null;
  anchor?: { pos: Vec3; min: number; max: number } | null;
  profile?: string;
}

/** Queue a cover query for this NPC. */
export function requestCover(ctx: AiContext, n: NpcState, mode: CoverQueryMode, opts: CoverRequestOpts = {}): void {
  n.coverQuery = mode;
  n.coverQueryTick = ctx.tick;
  n.coverResult = -2;
  n.coverOpts = {
    cx: opts.center?.x ?? UNSET,
    cy: opts.center?.y ?? UNSET,
    cz: opts.center?.z ?? UNSET,
    radius: opts.radius ?? -1,
    ox: opts.objective?.pos.x ?? UNSET,
    oz: opts.objective?.pos.z ?? UNSET,
    objective: opts.objective?.id ?? '',
    ax: opts.anchor?.pos.x ?? UNSET,
    az: opts.anchor?.pos.z ?? UNSET,
    amin: opts.anchor?.min ?? 0,
    amax: opts.anchor?.max ?? 0,
    profile: opts.profile ?? '',
  };
}

export function releaseCover(ctx: AiContext, n: NpcState): void {
  if (n.coverPoint >= 0 && ctx.st.reserved[String(n.coverPoint)] === n.id) delete ctx.st.reserved[String(n.coverPoint)];
  n.coverPoint = -1;
  n.flags.inCover = false;
}

export function reserveCover(ctx: AiContext, n: NpcState, p: CoverPoint): void {
  if (n.coverPoint !== p.id) releaseCover(ctx, n);
  n.coverPoint = p.id;
  ctx.st.reserved[String(p.id)] = n.id;
}

export function aimRaysRecent(ctx: AiContext): AimRay[] {
  const out: AimRay[] = [];
  for (const a of ctx.st.player.aimHistory) if (ctx.t - a.t <= 0.5) out.push({ origin: a.origin, dir: a.dir, t: a.t });
  // Thin to at most 4 rays (oldest to newest) to keep scoring cheap.
  if (out.length <= 4) return out;
  const step = out.length / 4;
  return [0, 1, 2, 3].map((i) => out[Math.floor(i * step)]!);
}

/** Threats known to the NPC: primary (its target) and others (hostile slots), as eye positions. */
export function threatsOf(ctx: AiContext, n: NpcState): { primary: Threat | null; others: Threat[]; targetPos: Vec3 | null } {
  const p = ctx.data.perception;
  let primary: Threat | null = null;
  let targetPos: Vec3 | null = null;
  const others: Threat[] = [];
  for (const s of n.memory) {
    if (s.threat <= 0 || s.awareness < 30) continue;
    const fig = ctx.figById[s.entityId];
    const standing = fig ? fig.stance === 'crouch' ? 'crouch' : 'stand' : 'stand';
    const eye = { x: s.lkp.x, y: s.lkp.y + eyeHeight(p, standing, !!fig?.mounted), z: s.lkp.z };
    if (s.entityId === n.target) {
      primary = { pos: eye, weight: 1 };
      targetPos = s.lkp;
    } else others.push({ pos: eye, weight: s.threat });
  }
  return { primary, others, targetPos };
}

function buildQuery(ctx: AiContext, n: NpcState): { q: CoverQuery; candidates: readonly CoverPoint[] } {
  const a = arch(ctx, n);
  const cfg = ctx.data.cover;
  const o = n.coverOpts;
  const mode = n.coverQuery as CoverQueryMode;
  const center = isSet(o.cx) ? { x: o.cx, y: o.cy, z: o.cz } : n.pos;
  const radius = o.radius > 0 ? o.radius : cfg.scoring.candidate_radius_m;
  const near = ctx.ports.cover.near(center, radius);
  // Cap: the closest `candidate_cap` points to the search centre.
  let candidates: readonly CoverPoint[] = near;
  if (near.length > cfg.scoring.candidate_cap) {
    candidates = [...near]
      .sort((p, q) => hdist(p.pos, center) - hdist(q.pos, center) || p.id - q.id)
      .slice(0, cfg.scoring.candidate_cap);
  }
  const th = threatsOf(ctx, n);
  const pl = ctx.player;
  const allies: Vec3[] = [];
  for (const m of ctx.st.npcs) {
    if (m === n || !activeNpc(m) || m.faction !== n.faction) continue;
    if (hdist(m.pos, n.pos) > 35) continue;
    if (m.coverPoint >= 0) {
      const cp = ctx.ports.cover.get(m.coverPoint);
      if (cp) allies.push(cp.pos);
    } else allies.push(m.pos);
  }
  const profileId = o.profile || (mode === 'flank' ? 'flanker' : mode === 'companion' ? 'companion' : mode === 'civilian' ? 'civilian' : a.cover_profile);
  const profile = cfg.profiles[profileId] ?? cfg.profiles['rifleman']!;
  const tgtSlot = n.target ? findSlot(n, n.target) : null;
  const shelter = pl && n.target === pl.id ? playerShelterPoint(pl.pos, pl.coverNormal, pl.coverState) : null;
  const q: CoverQuery = {
    npcPos: n.pos,
    center,
    radius,
    primary: th.primary,
    others: th.others,
    targetPos: th.targetPos,
    prefRange: a.ranges_m.preferred,
    minRange: a.ranges_m.min,
    profile,
    mode,
    currentPoint: n.coverPoint,
    reservedByOthers: (id) => {
      const r = ctx.st.reserved[String(id)];
      return !!r && r !== n.id;
    },
    allyPositions: allies,
    dangers: ctx.st.dangers,
    aimRays: pl ? (mode === 'companion' ? [{ origin: pl.aimOrigin, dir: pl.aimDir, t: ctx.t }] : aimRaysRecent(ctx)) : [],
    playerShelter: shelter,
    objective: isSet(o.ox) ? { pos: { x: o.ox, y: n.pos.y, z: o.oz }, id: o.objective || null } : null,
    boundMax_m: ctx.cfg.boundMax_m,
    retreatMin_m: 8,
    retreatMax_m: 20,
    anchor: isSet(o.ax) ? { pos: { x: o.ax, y: n.pos.y, z: o.az }, min: o.amin, max: o.amax } : null,
    pathLen: (f, t) => ctx.ports.nav.pathDistance(f, t),
    routeCover: candidates,
    aimingAtMe: !!tgtSlot && pl !== null && n.target === pl?.id,
    t: ctx.t,
  };
  return { q, candidates };
}

/** Run one query now (used by the service and by tests). Returns the chosen point or null. */
export function runCoverQuery(ctx: AiContext, n: NpcState): CoverPoint | null {
  const { q, candidates } = buildQuery(ctx, n);
  const scored = scoreCandidates(ctx.data.cover, candidates, q);
  const best = validateTop(ctx.data.cover, scored, q, (f, t) => castRay(ctx, f, t, 'queryRays'));
  return best ? best.point : null;
}

/** Stage 5: process queued queries within the budget. */
export function runTacticalQueries(ctx: AiContext): void {
  const queued: NpcState[] = [];
  for (const n of ctx.st.npcs) if (n.coverQuery && aliveNpc(n)) queued.push(n);
  queued.sort((a, b) => a.coverQueryTick - b.coverQueryTick || a.slot - b.slot);
  for (const n of queued) {
    if (ctx.used.queries >= ctx.budget.queries) break;
    if (ctx.used.queryRays >= ctx.budget.queryRays) break;
    ctx.used.queries++;
    const p = runCoverQuery(ctx, n);
    n.coverQuery = '';
    if (p) {
      reserveCover(ctx, n, p);
      n.coverResult = p.id;
    } else n.coverResult = -1;
  }
}

/** Nearest cover point (no scoring) within r that protects against the target; for cheap checks (F1, e.5). */
export function coverExistsWithin(ctx: AiContext, n: NpcState, r: number, threat: Vec3 | null): boolean {
  for (const c of ctx.ports.cover.near(n.pos, r)) {
    if (!threat) return true;
    const dx = threat.x - c.pos.x;
    const dz = threat.z - c.pos.z;
    if (c.normal.x * dx + c.normal.z * dz > 0) return true;
  }
  return false;
}
