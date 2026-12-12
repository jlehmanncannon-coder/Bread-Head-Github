/**
 * Scripted player bots for the arena (o.1 "headless batch"): peeker (default), rusher, camper, sniper, plus idle and
 * runner for capture tests. A bot sees only what has line of sight, uses the same cover points and protection test,
 * aims with a small human-like error, and fires real projectiles through the arena.
 */
import type { Vec3 } from '../../core';
import { gaussianOf, rngAt } from '../aiRng';
import { protection } from '../coverScore';
import { datan2, DEG2RAD, hdist, rotateDir, vnorm, vsub } from '../detMath';
import type { PlayerCoverState } from '../types';
import { bodyCenter, figHeight, figureById, playerFire, type ArenaFigure, type ArenaRuntime } from './arena';
import { rayBoxes } from './geometry';

export type BotPolicy = 'peeker' | 'rusher' | 'camper' | 'sniper' | 'idle' | 'runner';

export interface BotState {
  policy: BotPolicy;
  mode: string;
  modeAt: number;
  modeFor: number;
  coverPoint: number;
  coverState: PlayerCoverState;
  aimDir: Vec3;
  ads: boolean;
  firedThisTick: boolean;
  target: string | null;
  known: Record<string, { pos: Vec3; t: number }>;
  aimSince: number;
  lastAdvanceAt: number;
  lastSeenEnemyAt: number;
  rngCounter: number;
  dodgeUntil: number;
  immuneUntil: number;
  restraintLog: { start: number; end: number }[];
  waypoint: Vec3 | null;
}

export function newBotState(policy: BotPolicy): BotState {
  return {
    policy,
    mode: 'approach',
    modeAt: 0,
    modeFor: 0,
    coverPoint: -1,
    coverState: 'none',
    aimDir: { x: 1, y: 0, z: 0 },
    ads: false,
    firedThisTick: false,
    target: null,
    known: {},
    aimSince: -1,
    lastAdvanceAt: 0,
    lastSeenEnemyAt: -1e9,
    rngCounter: 0,
    dodgeUntil: -1,
    immuneUntil: -1,
    restraintLog: [],
    waypoint: null,
  };
}

function r(rt: ArenaRuntime): number {
  const b = rt.arena.bot;
  return rngAt(rt.arena.seed, 'bot', 0, b.rngCounter++);
}

/** Walk the player along the arena's nav (same Navigator port the NPCs use). */
function goTo(rt: ArenaRuntime, p: ArenaFigure, goal: Vec3, gait: string): void {
  rt.ports.nav.requestPath(p.id, p.pos, goal, { priority: 0 });
  const s = rt.ports.nav.steer(p.id, p.pos);
  p.moveTo = s ? s.point : goal;
  p.gait = gait;
}

function setMode(rt: ArenaRuntime, m: string, dur = 0): void {
  const b = rt.arena.bot;
  b.mode = m;
  b.modeAt = rt.arena.t;
  b.modeFor = dur;
}

function enemies(rt: ArenaRuntime): ArenaFigure[] {
  return rt.arena.figures.filter((f) => f.kind === 'npc' && f.alive && !f.downed && !f.surrendered && !f.isGang && f.faction !== 'civilians');
}

function eyeOf(p: ArenaFigure): Vec3 {
  return { x: p.pos.x, y: p.pos.y + figHeight(p) - 0.12, z: p.pos.z };
}

/** Visible enemy points from an eye position (head or torso with clear LOS). */
function visiblePoint(rt: ArenaRuntime, eye: Vec3, e: ArenaFigure): Vec3 | null {
  const h = figHeight(e);
  const c = bodyCenter(e);
  const torso = { x: c.x, y: c.y + h * 0.64, z: c.z };
  const head = { x: c.x, y: c.y + h * 0.92, z: c.z };
  if (rayBoxes(rt.arena.boxes, eye, torso).id === null) return torso;
  if (rayBoxes(rt.arena.boxes, eye, head).id === null) return head;
  return null;
}

function chooseCover(rt: ArenaRuntime, p: ArenaFigure, maxD: number, closer: boolean): number {
  const known = Object.values(rt.arena.bot.known).filter((k) => rt.arena.t - k.t < 20);
  if (!known.length) return -1;
  let cx = 0;
  let cz = 0;
  for (const k of known) {
    cx += k.pos.x;
    cz += k.pos.z;
  }
  cx /= known.length;
  cz /= known.length;
  const centroid = { x: cx, y: 0, z: cz };
  let best = -1;
  let bs = -1e9;
  for (const c of rt.cover) {
    const d = hdist(c.pos, p.pos);
    if (d > maxD) continue;
    if (rt.arena.figures.some((f) => f.kind === 'npc' && f.alive && hdist(f.pos, c.pos) < 1.2)) continue;
    let minProt = 1;
    for (const k of known) minProt = Math.min(minProt, protection(rt.data.cover, c, { x: k.pos.x, y: 1.62, z: k.pos.z }));
    if (minProt < 0.4) continue;
    const de = hdist(c.pos, centroid);
    let s = minProt * 3 - d / 15 - Math.abs(de - 18) / 12;
    if (closer) s -= de / 8;
    if (c.peek.over || c.peek.leanLeft || c.peek.leanRight) s += 0.5;
    if (s > bs) {
      bs = s;
      best = c.id;
    }
  }
  return best;
}

function coverProtectsNow(rt: ArenaRuntime, cpId: number): boolean {
  const c = rt.coverById[cpId];
  if (!c) return false;
  for (const k of Object.values(rt.arena.bot.known)) {
    if (rt.arena.t - k.t > 5) continue;
    if (protection(rt.data.cover, c, { x: k.pos.x, y: 1.62, z: k.pos.z }) < 0.3) return false;
  }
  return true;
}

export function botStep(rt: ArenaRuntime): void {
  const a = rt.arena;
  const b = a.bot;
  const p = figureById(a, a.playerId)!;
  b.firedThisTick = false;
  p.moveTo = null;
  if (p.restrainedUntil > a.t) {
    b.coverState = 'none';
    return;
  }
  // Perception: visible enemies (any direction: the bot turns its head freely).
  const eye = eyeOf(p);
  const vis: { e: ArenaFigure; pt: Vec3 }[] = [];
  for (const e of enemies(rt)) {
    if (hdist(e.pos, p.pos) > 120) continue;
    const pt = visiblePoint(rt, b.coverState === 'in_cover' ? { x: eye.x, y: p.pos.y + 1.45, z: eye.z } : eye, e);
    if (pt) {
      b.known[e.id] = { pos: { ...e.pos }, t: a.t };
      if (b.coverState !== 'in_cover') vis.push({ e, pt });
    }
  }
  for (const id of Object.keys(b.known)) {
    const f = figureById(a, id);
    if (!f || !f.alive || f.downed || f.surrendered) delete b.known[id];
  }
  // Heard shots reveal positions roughly.
  for (const s of a.pending.sounds) if (s.kind === 'gunshot' && s.sourceId && s.sourceId !== p.id && !b.known[s.sourceId]) {
    const f = figureById(a, s.sourceId);
    if (f && f.kind === 'npc' && !f.isGang) b.known[s.sourceId] = { pos: { ...f.pos }, t: a.t };
  }
  if (vis.length) b.lastSeenEnemyAt = a.t;
  const knownList = Object.values(b.known);
  // Look toward the enemies (the camera follows the aim).
  if (knownList.length) {
    let cx = 0;
    let cz = 0;
    for (const k of knownList) {
      cx += k.pos.x;
      cz += k.pos.z;
    }
    const tgt = vis.length ? vis.sort((x, y) => hdist(x.e.pos, p.pos) - hdist(y.e.pos, p.pos) || (x.e.id < y.e.id ? -1 : 1))[0]!.pt : { x: cx / knownList.length, y: 1.2, z: cz / knownList.length };
    b.aimDir = vnorm(vsub(tgt, eye));
    p.yaw = datan2(b.aimDir.x, b.aimDir.z);
  }
  // Danger: dynamite thrown at me -> leave cover radially.
  const boom = a.thrown.find((t) => !t.done && !t.firebomb && hdist(t.to, p.pos) < 6.5);
  if (boom && b.mode !== 'evade' && b.policy !== 'idle') {
    const away = vnorm({ x: p.pos.x - boom.to.x, y: 0, z: p.pos.z - boom.to.z });
    b.waypoint = { x: p.pos.x + away.x * 8, y: 0, z: p.pos.z + away.z * 8 };
    b.coverPoint = -1;
    setMode(rt, 'evade', 1.6);
  }
  switch (b.policy) {
    case 'idle':
      b.coverState = 'none';
      p.stance = 'stand';
      return;
    case 'runner':
      b.coverState = 'none';
      goTo(rt, p, { x: a.bounds.min.x + 1, y: 0, z: p.pos.z }, 'sprint');
      return;
    case 'rusher':
      return rusher(rt, p, vis);
    default:
      return coverPolicy(rt, p, vis);
  }
}

function shootAt(rt: ArenaRuntime, p: ArenaFigure, vis: { e: ArenaFigure; pt: Vec3 }[], sigmaDeg: number, settle: number): void {
  const a = rt.arena;
  const b = a.bot;
  if (!vis.length) {
    b.aimSince = -1;
    return;
  }
  const best = vis.sort((x, y) => hdist(x.e.pos, p.pos) - hdist(y.e.pos, p.pos) || (x.e.id < y.e.id ? -1 : 1))[0]!;
  if (b.target !== best.e.id) {
    b.target = best.e.id;
    b.aimSince = a.t;
  }
  if (b.aimSince < 0) b.aimSince = a.t;
  b.ads = true;
  if (a.t - b.aimSince < settle) return;
  if (p.weapon.mag <= 0) return;
  const eye = eyeOf(p);
  // Lead a moving target a little, like a decent player.
  const d = hdist(best.pt, eye);
  const tof = d / 380;
  const aim = { x: best.pt.x + best.e.vel.x * tof * 0.8, y: best.pt.y, z: best.pt.z + best.e.vel.z * tof * 0.8 };
  let dir = vnorm(vsub(aim, eye));
  const moving = Math.abs(p.vel.x) + Math.abs(p.vel.z) > 0.5;
  const sd = sigmaDeg + (moving ? 0.8 : 0);
  dir = vnorm(rotateDir(dir, gaussianOf(r(rt), r(rt)) * sd * DEG2RAD, gaussianOf(r(rt), r(rt)) * sd * DEG2RAD));
  if (playerFire(rt, dir)) {
    b.firedThisTick = true;
    b.aimSince = a.t - settle + 0.35; // re-settle a little between shots
  }
}

function rusher(rt: ArenaRuntime, p: ArenaFigure, vis: { e: ArenaFigure; pt: Vec3 }[]): void {
  const a = rt.arena;
  const b = a.bot;
  b.coverState = 'none';
  p.stance = 'stand';
  const ks = Object.entries(b.known).sort((x, y) => hdist(x[1].pos, p.pos) - hdist(y[1].pos, p.pos) || (x[0] < y[0] ? -1 : 1));
  if (p.weapon.mag <= 0 && p.weapon.reloadingUntil < a.t) p.weapon.reloadingUntil = a.t + p.weapon.reload_s;
  if (ks.length) {
    const k = ks[0]![1];
    if (hdist(k.pos, p.pos) > 6) {
      goTo(rt, p, k.pos, vis.length ? 'walk' : 'run');
    }
  } else {
    goTo(rt, p, { x: a.bounds.max.x - 3, y: 0, z: p.pos.z }, 'walk');
  }
  shootAt(rt, p, vis, 0.6, 0.35);
}

function coverPolicy(rt: ArenaRuntime, p: ArenaFigure, vis: { e: ArenaFigure; pt: Vec3 }[]): void {
  const a = rt.arena;
  const b = a.bot;
  const camper = b.policy === 'camper';
  const sniper = b.policy === 'sniper';
  const since = a.t - b.modeAt;
  const contact = a.metrics.firstShotAt >= 0 || Object.values(b.known).some((k) => hdist(k.pos, p.pos) < (sniper ? 45 : 32));
  const reloadIfNeeded = () => {
    if (p.weapon.mag < p.weapon.cap * 0.35 && p.weapon.reloadingUntil < a.t) p.weapon.reloadingUntil = a.t + p.weapon.reload_s;
  };
  switch (b.mode) {
    case 'approach': {
      b.coverState = 'none';
      p.stance = 'stand';
      if (contact && (!sniper || Object.values(b.known).some((k) => hdist(k.pos, p.pos) < 45))) {
        b.coverPoint = chooseCover(rt, p, 20, false);
        setMode(rt, b.coverPoint >= 0 ? 'move' : 'stand_fight');
        return;
      }
      goTo(rt, p, { x: a.bounds.max.x - 5, y: 0, z: (a.bounds.min.z + a.bounds.max.z) / 2 }, 'walk');
      shootAt(rt, p, vis.filter((v) => hdist(v.e.pos, p.pos) < 35), 0.7, 0.4);
      return;
    }
    case 'evade':
      b.coverState = 'none';
      p.stance = 'stand';
      if (b.waypoint) goTo(rt, p, b.waypoint, 'sprint');
      if (since > b.modeFor) {
        b.coverPoint = chooseCover(rt, p, 15, false);
        setMode(rt, b.coverPoint >= 0 ? 'move' : 'stand_fight');
      }
      return;
    case 'stand_fight':
      b.coverState = 'none';
      p.stance = 'crouch';
      reloadIfNeeded();
      shootAt(rt, p, vis, 0.6, 0.4);
      if (since > 2) {
        b.coverPoint = chooseCover(rt, p, 25, false);
        if (b.coverPoint >= 0) setMode(rt, 'move');
        else setMode(rt, 'stand_fight');
      }
      return;
    case 'move': {
      const c = rt.coverById[b.coverPoint];
      b.coverState = 'none';
      p.stance = 'stand';
      if (!c) return setMode(rt, 'stand_fight');
      goTo(rt, p, c.pos, hdist(p.pos, c.pos) > 5 ? 'sprint' : 'run');
      if (hdist(p.pos, c.pos) < 0.4) setMode(rt, 'hide', 0.6 + r(rt) * 0.8);
      if (since > 10) setMode(rt, 'stand_fight');
      return;
    }
    case 'hide': {
      const c = rt.coverById[b.coverPoint];
      p.stance = c && c.heightClass === 'high' ? 'stand' : 'crouch';
      p.peek = 'hide';
      b.coverState = 'in_cover';
      b.ads = false;
      reloadIfNeeded();
      if (since < b.modeFor || p.weapon.reloadingUntil > a.t) return;
      if (!coverProtectsNow(rt, b.coverPoint)) {
        b.coverPoint = chooseCover(rt, p, 15, false);
        return setMode(rt, b.coverPoint >= 0 ? 'move' : 'stand_fight');
      }
      // Advance to a closer cover when nothing has been visible for a while (so fights end).
      if (!camper && !sniper && a.t - b.lastSeenEnemyAt > 6 && a.t - b.lastAdvanceAt > 12) {
        b.lastAdvanceAt = a.t;
        const next = chooseCover(rt, p, 14, true);
        if (next >= 0 && next !== b.coverPoint) {
          b.coverPoint = next;
          return setMode(rt, 'move');
        }
      }
      setMode(rt, 'peek', camper ? 0.8 + r(rt) * 0.5 : sniper ? 2.5 + r(rt) : 1.3 + r(rt) * 1.0);
      return;
    }
    case 'peek': {
      const c = rt.coverById[b.coverPoint];
      const lean = c && c.heightClass === 'high';
      p.stance = lean ? 'stand' : 'crouch';
      p.peek = lean ? (c!.peek.leanRight ? 'lean_right' : 'lean_left') : 'up';
      b.coverState = lean ? 'leaning' : 'peeking';
      shootAt(rt, p, vis, sniper ? 0.25 : 0.5, sniper ? 0.5 : 0.3);
      if (since >= b.modeFor || p.weapon.mag <= 0 || (since > 0.7 && !vis.length)) setMode(rt, 'hide', camper ? 3 + r(rt) * 2 : 0.8 + r(rt) * 1.0);
      return;
    }
    default:
      setMode(rt, 'approach');
  }
}
