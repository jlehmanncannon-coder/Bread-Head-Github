/**
 * Barks (g.3, barks_hooks.json): hook lookup by event, per-NPC category cooldowns, the per-squad queue (one audible
 * at a time, min interval, queue of 3, low priority dropped after 1.5 s, exploitable barks never dropped), the
 * Plunkett discreet variant, landmarks and sides, and information sharing (c.5) when an info bark is spoken.
 */
import type { Vec3 } from '../core';
import { drawNamed } from './aiRng';
import { aliveNpc, arch, emit, type AiContext } from './context';
import type { BarkHook } from './data';
import { hdist } from './detMath';
import type { NpcState, QueuedBark, SquadState } from './types';

const INFO_CATEGORIES = new Set(['spot_enemy', 'lost_target', 'player_in_cover_callout', 'peek_spot_callout']);

export interface BarkOptions {
  /** Position the bark refers to (for {landmark} and {side}). */
  refPos?: Vec3 | null;
  /** Entity whose memory is shared when the bark is an information bark. */
  shareEntity?: string | null;
  /** Speak now, bypassing the queue interval (exploitable announcements whose action timing depends on it). */
  immediate?: boolean;
  /** Extra fields for the hook event payload. */
  payload?: Record<string, unknown>;
}

/** Evaluate the small condition language used in barks_hooks.json. Unknown conditions pass. */
export function hookConditionsPass(ctx: AiContext, n: NpcState, hook: BarkHook): boolean {
  for (const c of hook.conditions) {
    const neg = c.startsWith('not ');
    const body = neg ? c.slice(4) : c;
    let v = true;
    let m: RegExpExecArray | null;
    if ((m = /^gang_member_within_m\((\d+(?:\.\d+)?)\)$/.exec(body))) {
      const r = Number(m[1]);
      v = ctx.figs.some((f) => f.isGangMember && f.alive && hdist(f.pos, n.pos) <= r);
    } else if ((m = /^allies_within_m\((\d+(?:\.\d+)?)\) >= (\d+)$/.exec(body))) {
      const r = Number(m[1]);
      const k = Number(m[2]);
      let cnt = 0;
      for (const o of ctx.st.npcs) if (o !== n && aliveNpc(o) && o.faction === n.faction && hdist(o.pos, n.pos) <= r) cnt++;
      v = cnt >= k;
    } else if ((m = /^reload_time_s > ([\d.]+)$/.exec(body))) {
      v = ctx.ports.weapons.state(n.id).reload_s > Number(m[1]);
    } else if ((m = /^suppression > ([\d.]+)$/.exec(body))) {
      v = n.suppression > Number(m[1]);
    } else if ((m = /^squad_morale >= ([\d.]+)$/.exec(body))) {
      v = (ctx.squadById[n.squad]?.morale ?? 100) >= Number(m[1]);
    } else if ((m = /^faction_in\(([^)]*)\)$/.exec(body))) {
      v = m[1]!.split(',').map((s) => s.trim()).includes(n.faction);
    } else if (body === 'player_fired_at_law') {
      v = ctx.t - ctx.st.player.firedAtLawAt < 60;
    } else if ((m = /^no_higher_priority_bark_in_s\(([\d.]+)\)$/.exec(body))) {
      const sq = ctx.squadById[n.squad];
      v = !sq || ctx.t - sq.lastBarkAt >= Number(m[1]);
    }
    if (neg) v = !v;
    if (!v) return false;
  }
  return true;
}

function hookFor(ctx: AiContext, n: NpcState, event: string): BarkHook | null {
  const hooks = ctx.data.hooksByEvent[event];
  if (!hooks) return null;
  const set = arch(ctx, n).bark_set;
  for (const h of hooks) {
    if (h.bark_sets !== 'all' && !h.bark_sets.includes(set)) continue;
    if (!hookConditionsPass(ctx, n, h)) continue;
    return h;
  }
  return null;
}

/** Nearest named landmark within the lookup radius of a position (cover objects carry landmarks). */
export function landmarkNear(ctx: AiContext, p: Vec3): string | null {
  const r = ctx.data.barks.global_rules.landmark_lookup_radius_m;
  let best: string | null = null;
  let bd = 1e9;
  for (const c of ctx.ports.cover.near(p, r)) {
    if (!c.landmark) continue;
    const d = hdist(c.pos, p);
    if (d < bd || (d === bd && best !== null && c.landmark < best)) {
      bd = d;
      best = c.landmark;
    }
  }
  return best;
}

/** Side of a position relative to the squad's view of the player (left/right of centroid -> player). */
export function sideOf(ctx: AiContext, sq: SquadState | undefined, p: Vec3): 'left' | 'right' | null {
  if (!sq || !ctx.player) return null;
  let cx = 0;
  let cz = 0;
  let k = 0;
  for (const id of sq.members) {
    const m = ctx.npcById[id];
    if (!m || !aliveNpc(m)) continue;
    cx += m.pos.x;
    cz += m.pos.z;
    k++;
  }
  if (!k) return null;
  cx /= k;
  cz /= k;
  const fx = ctx.player.pos.x - cx;
  const fz = ctx.player.pos.z - cz;
  // Facing f, right = (-f.z, f.x) (see coverGen).
  const rx = -fz;
  const rz = fx;
  return (p.x - cx) * rx + (p.z - cz) * rz >= 0 ? 'right' : 'left';
}

/**
 * Ask an NPC to bark for a hook event. Returns the hook (with its action delay) if the bark was spoken or queued, so
 * the behaviour can time the announced action; null when no hook applies or the category is cooling down.
 */
export function bark(ctx: AiContext, n: NpcState, event: string, opts: BarkOptions = {}): BarkHook | null {
  if (!aliveNpc(n)) return null;
  // The hook event itself is always announced on the bus (client, audio, writers), whether or not a line plays.
  emit(ctx, event, { npc: n.id, squad: n.squad, t: ctx.t, ref: opts.refPos ?? null, entity: opts.shareEntity ?? null, ...(opts.payload ?? {}) });
  if (n.flags.downed && !event.startsWith('ai.companion') && event !== 'ai.state.surrender') return null;
  const hook = hookFor(ctx, n, event);
  if (!hook) return null;
  const sq = ctx.squadById[n.squad];
  const cdKey = `${n.id}|${hook.category}`;
  const cds = sq ? sq.barkCooldowns : ctx.st.witnessed; // squadless NPCs share the world record
  if ((cds[cdKey] ?? -1e9) > ctx.t) return null;
  cds[cdKey] = ctx.t + hook.cooldown_s;
  const landmark = opts.refPos ? landmarkNear(ctx, opts.refPos) : null;
  const side = opts.refPos ? sideOf(ctx, sq, opts.refPos) : null;
  const qb: QueuedBark = {
    npc: n.id,
    category: hook.category,
    hook: hook.event,
    priority: hook.priority,
    exploitable: hook.exploitable,
    queuedAt: ctx.t,
    landmark,
    side,
    shareEntity: opts.shareEntity ?? null,
  };
  const rules = ctx.data.barks.global_rules;
  // Announcements whose action is timed from the bark (flank order, charge, lit fuse...) and top-priority barks are
  // spoken now; everything else, exploitable or not, waits in the squad queue (exploitable ones are never dropped).
  if (!sq || opts.immediate || hook.priority >= rules.priority_preempts_at_or_above) {
    speak(ctx, sq, qb);
    return hook;
  }
  sq.barkQueue.push(qb);
  if (sq.barkQueue.length > rules.queue_max) {
    // Drop the lowest-priority, oldest non-exploitable entry.
    let drop = -1;
    for (let i = 0; i < sq.barkQueue.length; i++) {
      const b = sq.barkQueue[i]!;
      if (b.exploitable) continue;
      if (drop < 0 || b.priority < sq.barkQueue[drop]!.priority) drop = i;
    }
    if (drop >= 0) sq.barkQueue.splice(drop, 1);
  }
  return hook;
}

function speak(ctx: AiContext, sq: SquadState | undefined, b: QueuedBark): void {
  const n = ctx.npcById[b.npc];
  if (!n || !aliveNpc(n)) return;
  if (sq) sq.lastBarkAt = ctx.t;
  ctx.st.stats.barks++;
  const variant = Math.floor(drawNamed(ctx.st.seed, ctx.st.rngCounters, 'barks', n.uid) * 1e6);
  ctx.out.push({ k: 'bark', npc: n.id, category: b.category, hook: b.hook, landmark: b.landmark, side: b.side, exploitable: b.exploitable });
  emit(ctx, 'ai.bark', { npc: n.id, category: b.category, hook: b.hook, landmark: b.landmark, side: b.side, exploitable: b.exploitable, variant, t: ctx.t, squad: n.squad });
  if (INFO_CATEGORIES.has(b.category) && b.shareEntity) {
    const [lo, hi] = ctx.data.perception.communication.share_delay_s;
    const u = drawNamed(ctx.st.seed, ctx.st.rngCounters, 'ai_share', n.uid);
    ctx.st.pendingShares.push({ speaker: n.id, squad: n.squad, entity: b.shareEntity, dueAt: ctx.t + lo + (hi - lo) * u, radius: ctx.data.perception.communication.shout_radius_m.outdoor, alarmOnly: false });
  }
}

/** Per-tick queue processing: speak the head when the squad interval allows; drop stale low-priority barks. */
export function processBarkQueues(ctx: AiContext): void {
  const rules = ctx.data.barks.global_rules;
  for (const sq of ctx.st.squads) {
    if (!sq.barkQueue.length) continue;
    sq.barkQueue = sq.barkQueue.filter((b) => {
      const n = ctx.npcById[b.npc];
      if (!n || !aliveNpc(n) || n.flags.downed) return false;
      return b.exploitable || ctx.t - b.queuedAt <= rules.queue_drop_after_s;
    });
    if (!sq.barkQueue.length) continue;
    if (ctx.t - sq.lastBarkAt < Math.max(rules.min_interval_per_squad_s, ctx.cfg.barkMinInterval_s)) continue;
    // Highest priority first, then oldest.
    let best = 0;
    for (let i = 1; i < sq.barkQueue.length; i++) {
      const a = sq.barkQueue[i]!;
      const b = sq.barkQueue[best]!;
      if (a.priority > b.priority || (a.priority === b.priority && a.queuedAt < b.queuedAt)) best = i;
    }
    const b = sq.barkQueue.splice(best, 1)[0]!;
    speak(ctx, sq, b);
  }
}
