/**
 * Simulation levels of detail (b.4): relevance, promotion by combat relevance (not only distance), demotion only after
 * every condition held for 5 s with 40 m hysteresis, the full-NPC cap (lowest relevance demoted first, token holders
 * and NPCs within 30 m never), and the on-promotion placement on nearby cover.
 */
import { activeNpc, aliveNpc, arch, emit, type AiContext } from './context';
import { angleToPointDeg, hdist } from './detMath';
import { findSlot } from './memory';
import { inPlayerFrustum } from './perception';
import type { Lod, NpcState } from './types';

/** relevance = 1/(1 + d/30) + 0.5 engaged + 0.3 on screen + 0.4 token + 0.2 leader + 0.3 companion. */
export function relevance(d: number, engaged: boolean, onScreen: boolean, holdsToken: boolean, isLeader: boolean, isCompanion: boolean): number {
  return 1 / (1 + d / 30) + 0.5 * (engaged ? 1 : 0) + 0.3 * (onScreen ? 1 : 0) + 0.4 * (holdsToken ? 1 : 0) + 0.2 * (isLeader ? 1 : 0) + 0.3 * (isCompanion ? 1 : 0);
}

export function holdsAnyToken(n: NpcState): boolean {
  return n.tokens.fire || n.tokens.advance || n.tokens.flank || n.tokens.throw || n.tokens.melee || n.tokens.capture;
}

function engagedWithPlayer(ctx: AiContext, n: NpcState): boolean {
  if (!ctx.player) return false;
  const s = findSlot(n, ctx.player.id);
  return !!s && s.awareness >= 100;
}

export function npcRelevance(ctx: AiContext, n: NpcState): number {
  const d = ctx.player ? hdist(n.pos, ctx.player.pos) : 1e6;
  const sq = ctx.squadById[n.squad];
  return relevance(d, engagedWithPlayer(ctx, n), inPlayerFrustum(ctx, n.pos, 0), holdsAnyToken(n), !!sq && sq.leader === n.id, arch(ctx, n).class === 'companion');
}

/** Should this NPC be full detail (A0) right now? */
export function wantsFull(ctx: AiContext, n: NpcState): boolean {
  const pl = ctx.player;
  if (!pl) return false;
  const d = hdist(n.pos, pl.pos);
  if (d <= ctx.cfg.fullRadius_m) return true;
  if (holdsAnyToken(n)) return true;
  const w = ctx.ports.weapons.state(n.id);
  const eff = w.weaponId ? (ctx.data.weaponById[w.weaponId]?.effective_range_m ?? 45) : 45;
  const s = findSlot(n, pl.id);
  if (s && s.awareness >= 100 && ctx.t - s.lastSeenTime < 2 && d <= 1.2 * eff) return true;
  // In the player's magnified scope view inside 400 m.
  if (pl.scoped && pl.ads && d <= 400 && angleToPointDeg(pl.aimOrigin, pl.aimDir, n.pos) < 4) return true;
  return false;
}

/** Demotion conditions (b.4): beyond 130 m, not engaged with the player or a companion, off screen, no token. */
export function demotable(ctx: AiContext, n: NpcState): boolean {
  const pl = ctx.player;
  if (!pl) return true;
  if (hdist(n.pos, pl.pos) <= ctx.cfg.fullRadius_m + ctx.cfg.fullHysteresis_m) return false;
  if (engagedWithPlayer(ctx, n)) return false;
  if (n.awarenessState === 'engaged' && n.target && ctx.npcById[n.target] && arch(ctx, ctx.npcById[n.target]!).class === 'companion') return false;
  if (inPlayerFrustum(ctx, n.pos, 0)) return false;
  if (holdsAnyToken(n)) return false;
  return true;
}

function baseLevel(ctx: AiContext, n: NpcState): Lod {
  const pl = ctx.player;
  const d = pl ? hdist(n.pos, pl.pos) : 1e9;
  if (d <= ctx.cfg.simplifiedMax_m) return 1;
  if (d <= ctx.cfg.statisticalMax_m) return 2;
  return 3;
}

/** Run every 15 ticks: promote, demote (5 s held) and enforce the cap. */
export function updateLod(ctx: AiContext): void {
  if (ctx.tick % 15 !== 0) return;
  const cap = ctx.st.quality >= 3 ? Math.min(ctx.cfg.fullCap, 28) : ctx.cfg.fullCap;
  const step = 15 * ctx.dt;
  let fullCount = ctx.st.npcs.filter((n) => n.lod === 0 && aliveNpc(n)).length;
  for (const n of ctx.st.npcs) {
    if (!aliveNpc(n)) continue;
    if (n.lod === 0) {
      if (demotable(ctx, n)) {
        n.demoteHeld += step;
        if (n.demoteHeld >= ctx.cfg.demoteDelay_s) {
          setLod(ctx, n, baseLevel(ctx, n));
          fullCount--;
        }
      } else n.demoteHeld = 0;
      continue;
    }
    if (wantsFull(ctx, n)) {
      if (fullCount >= cap) {
        // Demote the lowest-relevance A0 that is not within 30 m of the player and holds no token; else wait.
        let victim: NpcState | null = null;
        let vr = 1e9;
        for (const m of ctx.st.npcs) {
          if (m.lod !== 0 || !aliveNpc(m) || holdsAnyToken(m)) continue;
          if (ctx.player && hdist(m.pos, ctx.player.pos) <= 30) continue;
          const r = npcRelevance(ctx, m);
          if (r < vr || (r === vr && victim && m.slot > victim.slot)) {
            vr = r;
            victim = m;
          }
        }
        if (!victim || vr >= npcRelevance(ctx, n)) continue;
        setLod(ctx, victim, 1);
        fullCount--;
      }
      setLod(ctx, n, 0);
      fullCount++;
      // Promotion in combat places the NPC on the nearest cover point within 6 m (no popping out in the open).
      if (n.awarenessState === 'engaged' || n.alarm >= 70) {
        let best = null as null | { id: number; pos: { x: number; y: number; z: number } };
        for (const c of ctx.ports.cover.near(n.pos, 6)) if (!ctx.st.reserved[String(c.id)] && (!best || hdist(c.pos, n.pos) < hdist(best.pos, n.pos))) best = c;
        if (best) {
          ctx.st.reserved[String(best.id)] = n.id;
          n.coverPoint = best.id;
          n.flags.inCover = true;
          n.coverSince = ctx.t;
          emit(ctx, 'ai.lod.place', { npc: n.id, point: best.id, pos: best.pos, t: ctx.t });
        }
      }
    } else {
      const b = baseLevel(ctx, n);
      if (b !== n.lod) setLod(ctx, n, b);
    }
  }
}

export function setLod(ctx: AiContext, n: NpcState, lod: Lod): void {
  if (n.lod === lod) return;
  const from = n.lod;
  n.lod = lod;
  n.demoteHeld = 0;
  if (lod > 0) {
    for (const k of ['fire', 'capture'] as const) if (n.tokens[k]) {
      n.tokens[k] = false;
      ctx.st.holders[k] = ctx.st.holders[k].filter((h) => h.npc !== n.id);
    }
  }
  emit(ctx, 'ai.lod', { npc: n.id, from, to: lod, t: ctx.t });
  void activeNpc;
}
