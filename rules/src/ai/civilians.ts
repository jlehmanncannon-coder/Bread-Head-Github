/**
 * Civilians and crowds (l): the combat behaviour of each systems reaction state (alarmed, fleeing, cowering, gawking,
 * reporting, hostile, looting), fire-lane avoidance, and the witness hand-off to the law system as events.
 * The AI never edits Law, Decency, Cover or Trail: it only reports what NPCs perceived.
 */
import type { Vec3 } from '../core';
import { anim, face, moveTo, setStance, stopMove, u } from './act';
import { bark } from './barks';
import { activeNpc, aliveNpc, arch, emit, type AiContext } from './context';
import { hdir, hdist, pointSegmentDist } from './detMath';
import { findSlot } from './memory';
import { interrupt } from './perception';
import type { NpcState } from './types';

export type CivState = 'calm' | 'alarmed' | 'fleeing' | 'cowering' | 'gawk' | 'reporting' | 'hostile' | 'loot';

/** Live fire lanes (d.8): capsules of radius 1 m from each token holder to its target. */
export function fireLanes(ctx: AiContext): { a: Vec3; b: Vec3 }[] {
  const out: { a: Vec3; b: Vec3 }[] = [];
  for (const n of ctx.st.npcs) {
    if (!n.tokens.fire || !n.target) continue;
    const s = findSlot(n, n.target);
    if (s) out.push({ a: { x: n.pos.x, y: n.pos.y + 1.2, z: n.pos.z }, b: { x: s.lkp.x, y: s.lkp.y + 1.2, z: s.lkp.z } });
  }
  return out;
}

export function inFireLane(p: Vec3, lanes: readonly { a: Vec3; b: Vec3 }[]): boolean {
  const q = { x: p.x, y: p.y + 1.0, z: p.z };
  for (const l of lanes) if (pointSegmentDist(q, l.a, l.b) < 1.0) return true;
  return false;
}

/** Where the trouble is: the loudest recent gunfight position this NPC knows of. */
function panicSource(ctx: AiContext, n: NpcState): Vec3 | null {
  let best: Vec3 | null = null;
  let ba = -1;
  for (const s of n.memory) if (s.awareness > ba) {
    ba = s.awareness;
    best = s.lkp;
  }
  if (!best && ctx.player && n.alarm >= 30) best = ctx.player.pos;
  return best;
}

/** The civilian intent: a small FSM over the systems reaction states. */
export function bCivilian(ctx: AiContext, n: NpcState): void {
  const a = arch(ctx, n);
  const b = n.beh;
  const src = panicSource(ctx, n);
  const aw = Math.max(n.alarm, ...n.memory.map((m) => m.awareness), 0);
  if (!n.mode) n.mode = 'calm';
  const setMode = (m: CivState) => {
    if (n.mode === m) return;
    n.mode = m;
    n.modeSince = ctx.t;
    emit(ctx, 'ai.civilian.state', { npc: n.id, state: m, t: ctx.t });
  };
  const since = ctx.t - n.modeSince;
  const lanes = fireLanes(ctx);
  switch (n.mode as CivState) {
    case 'calm':
      if (aw >= 30 && src) {
        setMode('alarmed');
        b.n['freeze'] = 0.5 + u(ctx, n);
      }
      return;
    case 'alarmed': {
      if (src) face(ctx, n, src);
      stopMove(ctx, n);
      if (since < (b.n['freeze'] ?? 1)) return;
      const c = a.combat.courage;
      const armed = !!a.loadout.primary;
      const d = src ? hdist(n.pos, src) : 99;
      if (armed && a.behaviours.includes('intervene') && c > 0.7) {
        setMode('hostile');
        interrupt(ctx, n);
        return;
      }
      if (armed && a.behaviours.includes('defend_building') && c > 0.7) {
        setMode('hostile');
        interrupt(ctx, n);
        return;
      }
      // One reporter per alarm cluster: the first non-hostile civilian with fetch_law and courage < 0.6.
      const someoneReporting = ctx.st.npcs.some((m) => m !== n && m.mode === 'reporting' && hdist(m.pos, n.pos) < 80);
      if (!someoneReporting && a.behaviours.includes('fetch_law') && c < 0.6 && u(ctx, n) < 0.5) {
        setMode('reporting');
        bark(ctx, n, 'ai.civilian.report_started');
        emit(ctx, 'ai.civilian.report_started', { npc: n.id, t: ctx.t });
        return;
      }
      if (inFireLane(n.pos, lanes)) return setMode('cowering');
      if (a.behaviours.includes('gawk') && c >= 0.4 && c <= 0.7 && d >= 25) return setMode('gawk');
      if (a.behaviours.includes('flee') || !a.behaviours.includes('cower')) {
        bark(ctx, n, 'ai.civilian.panic');
        return setMode('fleeing');
      }
      return setMode('cowering');
    }
    case 'fleeing': {
      // Flow field away from the source; never run through a live fire lane: stop and cower instead.
      if (inFireLane(n.pos, lanes)) return setMode('cowering');
      const from = src ?? n.home;
      const fd = ctx.ports.nav.fleeDirection(n.pos, from) ?? hdir(from, n.pos);
      const goal = { x: n.pos.x + fd.x * 15, y: n.pos.y, z: n.pos.z + fd.z * 15 };
      const ahead = { x: n.pos.x + fd.x * 3, y: n.pos.y, z: n.pos.z + fd.z * 3 };
      if (inFireLane(ahead, lanes)) {
        stopMove(ctx, n);
        return setMode('cowering');
      }
      moveTo(ctx, n, goal, 'sprint', 3, 1.5);
      if (src && hdist(n.pos, src) > 80) {
        stopMove(ctx, n);
        setMode('calm');
        n.alarm = 0;
      }
      return;
    }
    case 'cowering': {
      setStance(ctx, n, 'crouch');
      if (since < 0.05) {
        anim(ctx, n, 'cower', 999);
        bark(ctx, n, 'ai.civilian.cowering');
        // Behind the nearest cover point if within 3 m.
        for (const c of ctx.ports.cover.near(n.pos, 3)) {
          b.v['cover'] = c.pos;
          break;
        }
      }
      if (b.v['cover']) moveTo(ctx, n, b.v['cover']!, 'run', 3, 0.4);
      // Stays until 10 s of quiet.
      const quiet = ctx.t - lastNoiseNear(ctx, n) > 10;
      if (quiet && since > 2) {
        setStance(ctx, n, 'stand');
        setMode(a.behaviours.includes('loot') ? 'loot' : 'calm');
      }
      return;
    }
    case 'gawk': {
      // Watch from a safe spot >= 25 m away, comment; leave if a projectile passes within 5 m.
      if (src) face(ctx, n, src);
      if (src && hdist(n.pos, src) < 25) {
        const away = hdir(src, n.pos);
        moveTo(ctx, n, { x: src.x + away.x * 28, y: n.pos.y, z: src.z + away.z * 28 }, 'walk', 3, 1.5);
      } else stopMove(ctx, n);
      if (since > 1 && Math.floor(since / 15) !== Math.floor((since - ctx.dt) / 15)) bark(ctx, n, 'ai.civilian.gawking');
      if (ctx.t - n.lastNearMissAt < 0.1 || lastShotWithin(ctx, n, 5)) setMode('fleeing');
      return;
    }
    case 'reporting': {
      // Run to the report point (systems decides where; we run away from the trouble toward home).
      const from = src ?? n.home;
      const away = hdir(from, n.pos);
      moveTo(ctx, n, { x: n.pos.x + away.x * 20, y: n.pos.y, z: n.pos.z + away.z * 20 }, 'sprint', 3, 1.5);
      if (since > 30) setMode('calm');
      return;
    }
    case 'loot': {
      // Comic: sneak to bodies after 20 s of quiet; flee if the player looks at them.
      const body = ctx.st.npcs.find((m) => m.flags.dead && !activeNpc(m) && hdist(m.pos, n.pos) < 30);
      if (!body || since < 20) return;
      if (ctx.player && ctx.player.aimDir.x * (n.pos.x - ctx.player.pos.x) + ctx.player.aimDir.z * (n.pos.z - ctx.player.pos.z) > 0.9 * hdist(n.pos, ctx.player.pos)) return setMode('fleeing');
      if (moveTo(ctx, n, body.pos, 'walk', 4, 1.0) && b.n['looted'] !== 1) {
        b.n['looted'] = 1;
        bark(ctx, n, 'ai.civilian.looting');
        emit(ctx, 'ai.civilian.looting', { npc: n.id, body: body.id, t: ctx.t });
      }
      return;
    }
    default:
      return;
  }
}

function lastNoiseNear(ctx: AiContext, n: NpcState): number {
  let t = n.modeSince;
  for (const m of n.memory) t = Math.max(t, m.lastStimulusTime);
  return Math.max(t, n.lastNearMissAt);
}

function lastShotWithin(ctx: AiContext, n: NpcState, r: number): boolean {
  return ctx.inputs.nearMisses.some((m) => m.victimId === n.id && m.dist <= r) || ctx.inputs.explosions.some((e) => hdist(e.pos, n.pos) < r * 2);
}

// ------------------------------------------------------------------------------------------------- witness hand-off

/**
 * l: ai.witness(npcId, deedId, channel, clarity, identified, t) for every NPC whose perception of a deed's actor
 * crosses the systems thresholds (sight awareness >= 30, or the deed's sound within hearing). Emitted as an event;
 * the law system decides what is a crime.
 */
export function witnessDeeds(ctx: AiContext): void {
  for (const d of ctx.inputs.deeds) {
    for (const n of ctx.st.npcs) {
      if (!aliveNpc(n) || n.lod > 1 || n.id === d.actorId) continue;
      const slot = findSlot(n, d.actorId);
      const sawRecently = !!slot && ctx.t - slot.lastSeenTime < 0.5 && slot.awareness >= 30;
      const dist = hdist(n.pos, d.pos);
      const heard = d.soundRadius > 0 && dist <= d.soundRadius * arch(ctx, n).perception.hearing_mult;
      if (!sawRecently && !heard) continue;
      const channel = sawRecently ? 'sight' : 'sound';
      const key = `${n.id}|${d.deedId}|${channel}`;
      if (ctx.st.witnessed[key] !== undefined) continue;
      ctx.st.witnessed[key] = ctx.t;
      const clarity = sawRecently ? Math.min(1, (slot!.awareness / 100) * slot!.visFrac + 0.2) : Math.max(0, 1 - dist / Math.max(1, d.soundRadius)) * 0.5;
      // Hearing never identifies who (systems rule); sight identifies inside half the notice range.
      const identified = sawRecently && dist <= 22;
      emit(ctx, 'ai.witness', { npc_id: n.id, deed_id: d.deedId, channel, clarity, identified, t: ctx.t });
      if (arch(ctx, n).class === 'civilian' && n.mode === 'calm') {
        n.alarm = Math.max(n.alarm, 50);
        n.alarmHoldUntil = ctx.t + 10;
      }
    }
  }
}
