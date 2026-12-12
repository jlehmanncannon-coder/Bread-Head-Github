/**
 * Duels and showdowns (m): the AI side of gunplay K.11. Arrival at the marks, deterministic stare-down tells
 * (twitches; a nervous opponent may draw early), the draw after the signal with gunplay's draw times ± 40 ms, target
 * choice by personality, and showdown order (the first to draw twitches first; 120–200 ms between draws).
 */
import type { Vec3 } from '../core';
import { rngAt } from './aiRng';
import { face, moveTo, stopMove, telegraph } from './act';
import { bark } from './barks';
import { arch, emit, type AiContext } from './context';
import type { ArchetypeDef } from './data';
import { presetRank } from './behaviours';
import type { NpcState } from './types';

/** Gunplay K.11 tables by difficulty rank (0 = easiest): NPC draw times and first-shot hit chances. */
export interface DuelTables {
  draw_ms: number[];
  first_shot_hit: number[];
}
export const DEFAULT_DUEL_TABLES: DuelTables = { draw_ms: [750, 600, 480, 400], first_shot_hit: [0.6, 0.7, 0.8, 0.9] };

/** Nervous archetypes (greenhorn-like: low skill, slow reaction) twitch 2–3 times and may draw early (15%). */
export function isNervous(a: ArchetypeDef): boolean {
  return a.combat.accuracy_skill < 0.7 && a.combat.reaction_s >= 0.5;
}

export interface DuelPlan {
  twitchTimes: number[];
  earlyDraw: boolean;
  drawDelay_s: number;
  aim: 'gun_hand' | 'torso' | 'legs';
  order: number;
}

/** Deterministic duel plan for one opponent (rng stream `duel`). `stare_s` is the stare-down length. */
export function planDuel(seed: number, uid: number, a: ArchetypeDef, rank: number, order: number, stare_s: number, tables = DEFAULT_DUEL_TABLES): DuelPlan {
  const r = (k: number) => rngAt(seed, 'duel', uid, k);
  const nervous = isNervous(a);
  const twitches = nervous ? 2 + (r(0) < 0.5 ? 1 : 0) : 1;
  const times: number[] = [];
  for (let i = 0; i < twitches; i++) {
    // Nervous: spread through the stare-down; steady: once, late. Earlier draw order twitches first.
    const base = nervous ? (stare_s * (i + 1)) / (twitches + 1) : stare_s * 0.8;
    times.push(Math.max(0.2, base - 0.3 * (3 - Math.min(3, order)) * 0.1 + (r(1 + i) - 0.5) * 0.3));
  }
  const drawMs = tables.draw_ms[Math.max(0, Math.min(tables.draw_ms.length - 1, rank))]!;
  const jitter = (r(10) * 2 - 1) * 40;
  const honourable = a.faction === 'lawmen' || (a.combat.discipline >= 0.9 && a.faction !== 'outlaw_rival' && a.faction !== 'rival_gang');
  const aim = a.combat.aim_bias === 'legs' ? 'legs' : honourable && r(11) < 0.5 ? 'gun_hand' : 'torso';
  return { twitchTimes: times.sort((x, y) => x - y), earlyDraw: nervous && r(12) < 0.15, drawDelay_s: (drawMs + jitter) / 1000 + order * (0.12 + 0.08 * r(13)), aim, order };
}

/** Start a duel or showdown: opponents walk to marks `dist` m from the player along `facing`. */
export function startDuel(ctx: AiContext, npcIds: string[], mark: Vec3, stare_s = 4): void {
  const rank = presetRank(ctx);
  npcIds.forEach((id, order) => {
    const n = ctx.npcById[id];
    if (!n) return;
    n.mode = 'duel';
    n.modeSince = ctx.t;
    const plan = planDuel(ctx.st.seed, n.uid, arch(ctx, n), rank, order, stare_s);
    n.beh = { state: 'arrive', t: 0, n: { stare: stare_s, early: plan.earlyDraw ? 1 : 0, delay: plan.drawDelay_s, twitch: 0, order }, s: { aim: plan.aim }, v: { mark: { x: mark.x + order * 2, y: mark.y, z: mark.z } } };
    plan.twitchTimes.forEach((tt, i) => (n.beh.n[`tw${i}`] = tt));
    n.beh.n['twN'] = plan.twitchTimes.length;
    n.intent = 'duel';
    n.intentSince = ctx.t;
    n.commitUntil = 1e9;
  });
  if (npcIds[0] && ctx.npcById[npcIds[0]]) bark(ctx, ctx.npcById[npcIds[0]]!, 'ai.duel.standoff', { immediate: true });
}

export function bDuel(ctx: AiContext, n: NpcState): void {
  const b = n.beh;
  const pl = ctx.player;
  if (!pl) return;
  switch (b.state) {
    case 'arrive':
      if (moveTo(ctx, n, b.v['mark']!, 'walk', 2, 0.4)) {
        stopMove(ctx, n);
        b.state = 'stare';
        b.t = 0;
      }
      return;
    case 'stare': {
      face(ctx, n, pl.pos);
      const k = b.n['twitch']!;
      if (k < b.n['twN']! && b.t >= b.n[`tw${k}`]!) {
        b.n['twitch'] = k + 1;
        bark(ctx, n, 'ai.duel.nervous_tell', { immediate: true });
        emit(ctx, 'ai.duel.nervous_tell', { npc: n.id, t: ctx.t });
        // The early draw (honourable win for the player if he survives the first shot).
        if (b.n['early'] === 1 && k + 1 === b.n['twN']) {
          b.state = 'draw';
          b.t = 0;
          b.n['delay'] = 0.05;
          b.n['earlyDrawn'] = 1;
          emit(ctx, 'ai.duel.early_draw', { npc: n.id, t: ctx.t });
        }
      }
      if (ctx.inputs.duelSignal) {
        b.state = 'draw';
        b.t = 0;
      }
      return;
    }
    case 'draw':
      if (b.t >= b.n['delay']!) {
        telegraph(ctx, n, 'raise', 0.05, pl.id);
        const tables = DEFAULT_DUEL_TABLES;
        const rank = presetRank(ctx);
        let p = tables.first_shot_hit[Math.max(0, Math.min(tables.first_shot_hit.length - 1, rank))]!;
        if (b.n['earlyDrawn'] === 1) p *= 0.6; // early draw: m_first 0.6, no settle
        const hit = rngAt(ctx.st.seed, 'duel', n.uid, 100 + Math.floor(ctx.t * 10)) < p;
        const zone = b.s['aim'] === 'legs' ? 'leg' : b.s['aim'] === 'gun_hand' ? 'hand' : 'torso';
        emit(ctx, 'ai.duel.shot', { npc: n.id, hit, zone, t: ctx.t, early: b.n['earlyDrawn'] === 1 });
        const muzzle = { x: n.pos.x, y: n.pos.y + 1.4, z: n.pos.z };
        const tgt = { x: pl.pos.x, y: pl.pos.y + (zone === 'leg' ? 0.45 : zone === 'hand' ? 1.0 : 1.15), z: pl.pos.z };
        const dx = tgt.x - muzzle.x;
        const dy = tgt.y - muzzle.y;
        const dz = tgt.z - muzzle.z;
        const l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
        const off = hit ? 0 : 0.9 / l;
        ctx.out.push({
          k: 'fire',
          npc: n.id,
          slot: 'primary',
          origin: muzzle,
          dir: { x: dx / l + off, y: dy / l, z: dz / l },
          aimPoint: tgt,
          mode: hit ? 'hit' : 'miss',
          targetId: pl.id,
          shotId: ctx.st.nextShotId++,
          lethal: true,
          damageMult: 1,
          zone,
          predictedImpactS: ctx.t + l / 250,
        });
        b.state = 'fight';
        b.t = 0;
        n.mode = 'duel_done';
      }
      return;
    default:
      return;
  }
}
