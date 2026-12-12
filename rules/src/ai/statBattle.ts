/**
 * Statistical exchange model for A2 clashes (b.4): a posse catching a gang out of sight. Pure and deterministic:
 * rolls come from rng("ai_stat", seed, clashId, second).
 */
import type { Vec3 } from '../core';
import { rngAt } from './aiRng';
import type { CoverPoint, StatClash, StatGroup } from './types';

export const WEAPON_CLASS_K: Record<string, number> = { revolver: 1.0, pistol: 1.0, repeater: 1.4, rifle: 1.6, single_shot: 1.6, shotgun: 0.8 };

export function groupPower(g: StatGroup): number {
  let p = 0;
  for (const m of g.members) p += (0.5 + m.skill) * m.hp_frac * (WEAPON_CLASS_K[m.weaponClass] ?? 1);
  return p;
}

/** P(G1 loses a member this second) = clamp(0.04 × power(G2) / max(1, |G1|), 0, 0.5) × cover_k(G1). */
export function lossProbability(g1: StatGroup, g2: StatGroup): number {
  const p = Math.min(0.5, Math.max(0, (0.04 * groupPower(g2)) / Math.max(1, g1.members.length)));
  return p * (g1.inSettlement ? 0.6 : 1);
}

/** Advance one second of a clash. Returns true while the clash continues. */
export function stepClash(seed: number, clash: StatClash, a: StatGroup, b: StatGroup): boolean {
  if (clash.over) return false;
  const pa = lossProbability(a, b);
  const pb = lossProbability(b, a);
  const ra = rngAt(seed, 'ai_stat', clash.id, clash.second * 2);
  const rb = rngAt(seed, 'ai_stat', clash.id, clash.second * 2 + 1);
  clash.second++;
  if (ra < pa && a.members.length) {
    // The weakest member falls (deterministic choice).
    let wi = 0;
    for (let i = 1; i < a.members.length; i++) if (a.members[i]!.hp_frac < a.members[wi]!.hp_frac) wi = i;
    a.members.splice(wi, 1);
    a.morale -= 12;
  }
  if (rb < pb && b.members.length) {
    let wi = 0;
    for (let i = 1; i < b.members.length; i++) if (b.members[i]!.hp_frac < b.members[wi]!.hp_frac) wi = i;
    b.members.splice(wi, 1);
    b.morale -= 12;
  }
  for (const g of [a, b]) {
    if (g.morale < 20 || !g.members.length) {
      g.activity = 'rout';
      clash.over = true;
    }
  }
  if (clash.over) {
    for (const g of [a, b]) {
      if (g.activity === 'rout' && g.members.length) {
        // Routers move away 300 m.
        const o = g === a ? b : a;
        const dx = g.pos.x - o.pos.x;
        const dz = g.pos.z - o.pos.z;
        const l = Math.sqrt(dx * dx + dz * dz) || 1;
        g.pos = { x: g.pos.x + (dx / l) * 300, y: g.pos.y, z: g.pos.z + (dz / l) * 300 };
      }
      if (g.activity === 'clash') g.activity = 'idle';
    }
  }
  return !clash.over;
}

/** Run a whole clash to its end (tests, offline). */
export function resolveClash(seed: number, clash: StatClash, a: StatGroup, b: StatGroup, maxSeconds = 600): void {
  while (!clash.over && clash.second < maxSeconds) stepClash(seed, clash, a, b);
}

export interface PromotedMember {
  archetype: string;
  pos: Vec3;
  coverPoint: number | null;
  downed: boolean;
  limping: boolean;
}

/**
 * Promotion of an ongoing clash when the player comes within 400 m: survivors spawn on cover points around the clash
 * centre in a deterministic order (by distance, then id); wounded members (hp_frac < 0.5) spawn downed or limping.
 */
export function promoteSurvivors(seed: number, g: StatGroup, centre: Vec3, cover: readonly CoverPoint[]): PromotedMember[] {
  const pts = [...cover].sort((p, q) => {
    const dp = (p.pos.x - centre.x) ** 2 + (p.pos.z - centre.z) ** 2;
    const dq = (q.pos.x - centre.x) ** 2 + (q.pos.z - centre.z) ** 2;
    return dp - dq || p.id - q.id;
  });
  return g.members.map((m, i) => {
    const cp = pts[i] ?? null;
    const wounded = m.hp_frac < 0.5;
    const downed = wounded && rngAt(seed, 'ai_stat', g.squadId, 1000 + i) < 0.5;
    return { archetype: m.archetype, pos: cp ? cp.pos : { x: centre.x + i, y: centre.y, z: centre.z }, coverPoint: cp ? cp.id : null, downed, limping: wounded && !downed };
  });
}
