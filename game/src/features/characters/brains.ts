/**
 * LAB BRAINS: TEST AIDS ONLY, not the game's AI (design/ai.md is implemented later, on top of figures).
 * They exist so the street lab has people who stand, wander, run from gunfire, walk a patrol, or shoot at
 * the player on a timer. They drive figures exactly as real AI will: by writing `motorInput`, by
 * `characters.setPose` and by `gunplay.setIntent`.
 */
import { Rng } from '@rules/core';
import type { Entity } from '../../sim/entities';
import type { Vec3 } from '../../sim/math';
import type { FigureState } from './figure';

export type BrainKind = 'stand' | 'wander' | 'patrol' | 'shooter';

export interface Brain {
  kind: BrainKind;
  /** Wander pen (world rectangle). */
  pen?: { x0: number; z0: number; x1: number; z1: number };
  /** Patrol waypoints. */
  route?: { x: number; z: number }[];
  routeIx: number;
  target: { x: number; z: number } | null;
  idleS: number;
  fleeS: number;
  fleeFrom: { x: number; z: number } | null;
  /** Stand still facing this yaw. */
  yaw: number;
  /** Shooter: on/off, period, and the timer. */
  active: boolean;
  periodS: number;
  timerS: number;
  /** Shooter fired this step (gunplay trigger held for one step). */
  fired: boolean;
  /** Runs from gunfire. */
  skittish: boolean;
  hatChase: number;
}

export function makeBrain(kind: BrainKind, opts: Partial<Brain> = {}): Brain {
  return { kind, routeIx: 0, target: null, idleS: 0, fleeS: 0, fleeFrom: null, yaw: 0, active: kind !== 'shooter', periodS: 2.6, timerS: 2, fired: false, skittish: kind === 'wander', hatChase: 0.5, ...opts };
}

export interface BrainCtx {
  dt: number;
  rng: Rng;
  player: Vec3;
  /** Shots and hits heard this step: where they came from. */
  alarms: { x: number; z: number; from: { x: number; z: number } }[];
  /** Loose hat of this figure, if any, and whether it is resting. */
  hatAt(f: FigureState): { x: number; z: number; resting: boolean } | null;
  pickUpHat(id: number): boolean;
  /** Fire at the player (gunplay if present, otherwise the lab's scripted test shot). */
  shoot(e: Entity, f: FigureState, aimAt: Vec3): void;
  setAim(f: FigureState, aim: number, pitch: number): void;
}

const yawTo = (dx: number, dz: number) => Math.atan2(-dx, -dz);

export function runBrain(b: Brain, e: Entity, f: FigureState, c: BrainCtx): void {
  const inp = e.components.motorInput;
  if (!inp) return;
  const p = e.transform.pos;
  inp.moveX = 0; inp.moveY = 0; inp.sprint = false; inp.walk = false; inp.crouch = false; inp.jump = false; inp.faceView = false;
  const d = f.dmg;
  if (d.status === 'dead') return;
  const go = (x: number, z: number, pace: 'walk' | 'run' | 'sprint') => {
    inp.viewYaw = yawTo(x - p.x, z - p.z);
    inp.moveY = 1;
    inp.walk = pace === 'walk';
    inp.sprint = pace === 'sprint';
  };
  // downed: crawl away from the player
  if (d.status === 'downed' || d.crawlOnly) {
    go(p.x + (p.x - c.player.x), p.z + (p.z - c.player.z), 'walk');
    inp.crouch = true;
    return;
  }
  // hear gunfire
  if (b.skittish) for (const a of c.alarms) {
    if (Math.hypot(a.x - p.x, a.z - p.z) < 28) { b.fleeS = c.rng.range(3.5, 6); b.fleeFrom = a.from; b.target = null; }
  }
  // my hat!
  const hat = c.hatAt(f);
  if (hat && hat.resting && d.stunS <= 0 && b.fleeS <= 0 && b.kind !== 'shooter') {
    if (b.hatChase > 0) {
      const dist = Math.hypot(hat.x - p.x, hat.z - p.z);
      if (dist < 0.7) c.pickUpHat(f.id);
      else if (dist < 10) { go(hat.x, hat.z, 'walk'); return; }
    }
  }
  if (b.fleeS > 0 && b.fleeFrom) {
    b.fleeS -= c.dt;
    const ax = p.x - b.fleeFrom.x, az = p.z - b.fleeFrom.z;
    let tx = p.x + ax, tz = p.z + az;
    if (b.pen) { tx = Math.min(Math.max(tx, b.pen.x0), b.pen.x1); tz = Math.min(Math.max(tz, b.pen.z0), b.pen.z1); }
    if (Math.hypot(tx - p.x, tz - p.z) > 0.8) go(tx, tz, 'sprint');
    else { inp.crouch = true; }
    return;
  }
  switch (b.kind) {
    case 'stand':
      inp.viewYaw = b.yaw; inp.faceView = true;
      break;
    case 'wander': {
      const pen = b.pen!;
      if (b.idleS > 0) { b.idleS -= c.dt; break; }
      if (!b.target) b.target = { x: c.rng.range(pen.x0, pen.x1), z: c.rng.range(pen.z0, pen.z1) };
      if (Math.hypot(b.target.x - p.x, b.target.z - p.z) < 0.6) { b.target = null; b.idleS = c.rng.range(0.5, 4); break; }
      go(b.target.x, b.target.z, c.rng.chance(0.002) ? 'run' : 'walk');
      break;
    }
    case 'patrol': {
      const r = b.route!;
      const w = r[b.routeIx % r.length]!;
      if (Math.hypot(w.x - p.x, w.z - p.z) < 0.6) b.routeIx++;
      go(w.x, w.z, 'walk');
      break;
    }
    case 'shooter': {
      const dx = c.player.x - p.x, dz = c.player.z - p.z;
      inp.viewYaw = yawTo(dx, dz);
      inp.faceView = true;
      if (!b.active) { c.setAim(f, 0, 0); break; }
      b.timerS -= c.dt;
      const dist = Math.hypot(dx, dz);
      const pitch = -Math.atan2(c.player.y + 1.2 - (p.y + 1.4), dist);
      // telegraph: raise and hold 0.6 s before each shot (gunplay K.4)
      c.setAim(f, b.timerS < 0.75 ? 1 : 0.15, pitch);
      if (b.timerS <= 0) {
        b.timerS = b.periodS;
        if (d.holdsWeapon && d.staggerS <= 0 && d.stunS <= 0 && d.knockdownS <= 0) c.shoot(e, f, { x: c.player.x, y: c.player.y + 1.2, z: c.player.z });
      }
      break;
    }
  }
}
