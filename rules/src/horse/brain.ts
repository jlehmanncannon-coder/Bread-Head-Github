/**
 * The unridden horse's brain (design/horses.md §d): whistle and recall, follow, lead by the rein, waiting and
 * drift, hitching, fleeing, sheltering in combat, returning after a throw, Stand Over, abandonment.
 * brainInput() turns the current mode into an abstract HorseInput so the horse moves with the same locomotion
 * (and the same auto-avoid, cliff refusal and fairness rules) as a ridden horse.
 */
import { clamp, distance, wrapAngle, Rng, type Vec3 } from '../core';
import type { HorseState } from './state';
import type { HorseContext, HorseCue, HorseInput, PlayerView } from './types';
import { emptyInput } from './types';
import type { Derived } from './derive';
import { HORSE_TUNABLES, type Gait, type HorseTunables } from './tunables';
import { fwd, right, yawOf } from './geom';

export type WhistleResult =
  | 'coming'
  | 'coming_out_of_view'
  | 'out_of_range'
  | 'hitched'
  | 'no_path'
  | 'cooldown'
  | 'already_here'
  | 'downed'
  | 'carted'
  | 'unavailable';

export interface WhistleOutcome {
  result: WhistleResult;
  /** Horse nickers (audible) — in range but hitched or without a path, and when loaded. */
  nicker: boolean;
  /** Out-of-view spawn point for a streamed-out horse, and the guaranteed arrival time. */
  spawnAt?: Vec3;
  arrivalS?: number;
  /** Short HUD hint for the explained failures (§d.1). */
  hud?: 'recall_failed: out_of_range' | 'hitched' | 'no_path';
  /** Cash's line when out of range. */
  line?: string;
}

export function recallRange(bondLevel: number, tun: HorseTunables = HORSE_TUNABLES): number {
  return tun.recallRange[clamp(Math.floor(bondLevel), 0, 5)]!;
}

/** Front-left of the player at the stop distance (where a called horse presents its left side). */
export function frontLeft(p: PlayerView, dist: number): Vec3 {
  const f = fwd(p.facing);
  const r = right(p.facing);
  const k = dist / Math.SQRT2;
  return { x: p.pos.x + f.x * k - r.x * k, y: p.pos.y, z: p.pos.z + f.z * k - r.z * k };
}

/**
 * Whistle (§d.1). Mutates h. The client plays the whistle, the nicker, or Cash's line from the outcome.
 */
export function whistle(h: HorseState, ctx: HorseContext, d: Derived, tun: HorseTunables = HORSE_TUNABLES): WhistleOutcome {
  const b = h.brain;
  const p = ctx.player;
  if (b.whistleCooldown > 0) return { result: 'cooldown', nicker: false };
  b.whistleCooldown = tun.whistleCooldown;
  if (!p) return { result: 'unavailable', nicker: false };
  if (b.mode === 'downed' || b.mode === 'dead') return { result: 'downed', nicker: false };
  if (b.mode === 'carted' || b.mode === 'stabled') return { result: b.mode === 'carted' ? 'carted' : 'unavailable', nicker: false };
  const loaded = ctx.loaded ?? true;
  const dist = Math.hypot(p.pos.x - h.pos.x, p.pos.z - h.pos.z);
  const range = recallRange(h.bond.level, tun);
  if (dist > range) return { result: 'out_of_range', nicker: false, hud: 'recall_failed: out_of_range', line: "Too far. She's got her own life." };
  if (b.mode === 'hitched') return { result: 'hitched', nicker: loaded, hud: 'hitched' };
  if (dist < tun.recall.stopDist + 1) return { result: 'already_here', nicker: loaded };
  const weave = b.mode === 'sheltering';
  if (loaded) {
    const next = ctx.nav ? ctx.nav.nextWaypoint(h.pos, p.pos) : p.pos;
    if (!next) return { result: 'no_path', nicker: true, hud: 'no_path' };
    setMode(h, 'called');
    b.weave = weave ? 1e-6 : 0;
    b.target = frontLeft(p, tun.recall.stopDist);
    b.arrivalT = null;
    return { result: 'coming', nicker: false };
  }
  // streamed out: spawn out of view 120 to 180 m away on the side the horse was on, arrive within the real path time, capped at 20 s
  const rng = new Rng(h.rng);
  const along = rng.range(tun.recall.spawnMin, tun.recall.spawnMax);
  h.rng = rng.state;
  const yaw = yawOf(h.pos.x - p.pos.x, h.pos.z - p.pos.z);
  const f = fwd(yaw);
  let spawn: Vec3 = { x: p.pos.x + f.x * along, y: p.pos.y, z: p.pos.z + f.z * along };
  if (ctx.nav?.snapToRoad) spawn = ctx.nav.snapToRoad(spawn);
  spawn.y = ctx.terrain.sample(spawn.x, spawn.z).height;
  const pathLen = ctx.nav?.pathLength?.(spawn, p.pos) ?? distance(spawn, p.pos);
  // path time at gallop plus the run-up and the slow-down at the end, capped at 20 s
  const arrival = Math.min(pathLen / Math.max(d.gallop, 1) + d.gallop / Math.max(d.a0, 0.5), tun.recall.arrivalCapS);
  h.pos = { ...spawn };
  h.heading = yawOf(p.pos.x - spawn.x, p.pos.z - spawn.z);
  h.velYaw = h.heading;
  setMode(h, 'called');
  b.target = frontLeft(p, tun.recall.stopDist);
  b.arrivalT = arrival;
  return { result: 'coming_out_of_view', nicker: false, spawnAt: spawn, arrivalS: arrival };
}

export function setMode(h: HorseState, mode: HorseState['brain']['mode']): void {
  const b = h.brain;
  if (b.mode === mode) return;
  b.mode = mode;
  b.t = 0;
  b.idleT = 0;
  if (mode === 'waiting' || mode === 'grazing' || mode === 'hitched') b.anchor = { ...h.pos };
}

/** Hold the whistle on foot: follow (§d.1). */
export function startFollow(h: HorseState): boolean {
  if (!canMove(h) || h.brain.mode === 'hitched') return false;
  setMode(h, 'following');
  return true;
}

/** Lead by the rein (hold interact 0.4 s on the reins). */
export function leadByRein(h: HorseState, on: boolean): boolean {
  if (!canMove(h)) return false;
  setMode(h, on ? 'led' : 'waiting');
  return true;
}

export function hitch(h: HorseState, post: Vec3): boolean {
  if (!canMove(h)) return false;
  setMode(h, 'hitched');
  h.brain.anchor = { ...post };
  return true;
}

export function unhitch(h: HorseState): boolean {
  if (h.brain.mode !== 'hitched') return false;
  setMode(h, 'waiting');
  return true;
}

export function canMove(h: HorseState): boolean {
  const m = h.brain.mode;
  return m !== 'downed' && m !== 'dead' && m !== 'carted' && m !== 'stabled';
}

function goTo(h: HorseState, ctx: HorseContext, target: Vec3, gait: Gait, arriveR: number): { input: HorseInput; arrived: boolean; dist: number } {
  const inp = emptyInput();
  const dist = Math.hypot(target.x - h.pos.x, target.z - h.pos.z);
  if (dist <= arriveR) return { input: inp, arrived: true, dist };
  let aim = target;
  if (ctx.nav) {
    const next = ctx.nav.nextWaypoint(h.pos, target);
    if (next) aim = next;
  }
  inp.desiredHeading = yawOf(aim.x - h.pos.x, aim.z - h.pos.z);
  inp.moveHeld = true;
  inp.gait = gait;
  return { input: inp, arrived: false, dist };
}

/** Gait for covering a distance: slow down near the target so the horse stops where it should. */
function approachGait(dist: number, far: Gait, d: Derived): Gait {
  if (dist < 3) return 'walk';
  if (dist < 8) return 'trot';
  const stopCanter = (d.canter * d.canter) / (2 * 3.0) + 4;
  if (far === 'gallop' && dist < (d.gallop * d.gallop) / (2 * 3.0) + 6) return dist < stopCanter ? 'trot' : 'canter';
  if (far === 'canter' && dist < stopCanter) return 'trot';
  return far;
}

/**
 * Turn the brain's mode into movement input for this sub-step. Also handles mode transitions that depend on the
 * world (arrival, abandonment, sheltering, flee end). Mutates h.
 */
export function brainInput(h: HorseState, ctx: HorseContext, d: Derived, dt: number, cues: HorseCue[], tun: HorseTunables = HORSE_TUNABLES): HorseInput {
  const b = h.brain;
  b.t += dt;
  b.whistleCooldown = Math.max(0, b.whistleCooldown - dt);
  const p = ctx.player;
  const idle = emptyInput();
  if (!canMove(h) || b.mode === 'ridden') return idle;
  const bond = h.bond.level;
  // global: abandonment (player > 1.5 km from an unhitched horse for 10 game minutes)
  if (p && b.mode !== 'hitched' && h.owned) {
    const far = Math.hypot(p.pos.x - h.pos.x, p.pos.z - h.pos.z) > tun.abandon.distance;
    b.farGameS = far ? b.farGameS + dt * 30 : 0;
    if (b.farGameS >= tun.abandon.gameS) {
      setMode(h, 'stabled');
      cues.push({ type: 'abandoned' });
      return idle;
    }
  }
  // global: combat while the player is on foot → shelter
  if (ctx.combatActive && p?.onFoot && h.owned && (b.mode === 'waiting' || b.mode === 'grazing' || b.mode === 'following' || b.mode === 'idle')) {
    setMode(h, 'sheltering');
    b.target = null;
  }
  if (!ctx.combatActive && b.mode === 'sheltering') setMode(h, 'waiting');
  // Stand Over (bond 5): rider downed within 30 m
  if (p?.downed && bond >= 5 && h.owned && b.mode !== 'hitched' && Math.hypot(p.pos.x - h.pos.x, p.pos.z - h.pos.z) <= 30) setMode(h, 'standing_over');
  if (b.mode === 'standing_over' && !p?.downed) setMode(h, 'waiting');

  switch (b.mode) {
    case 'hitched':
      return idle;
    case 'waiting':
    case 'grazing':
    case 'idle': {
      // drift: bond 0 up to 40 m after 60 s, bond 1 up to 15 m, bond 2+ within 6 m indefinitely
      b.idleT += dt;
      const anchor = b.anchor ?? { ...h.pos };
      b.anchor = anchor;
      const radius = bond >= 2 ? tun.waiting.stayBond2 : bond === 1 ? tun.waiting.driftBond1 : tun.waiting.driftBond0;
      const after = bond >= 2 ? 20 : tun.waiting.driftAfterS;
      if (b.target) {
        const r = goTo(h, ctx, b.target, 'walk', 0.8);
        if (!r.arrived) return r.input;
        b.target = null;
        b.idleT = 0;
      }
      if (b.idleT > 8 && b.mode === 'waiting') b.mode = 'grazing';
      if (b.idleT > after) {
        const rng = new Rng(h.rng);
        const ang = rng.range(-Math.PI, Math.PI);
        const rad = rng.range(0.3, 1) * radius;
        h.rng = rng.state;
        b.driftN++;
        b.target = { x: anchor.x + Math.sin(ang) * rad, y: anchor.y, z: anchor.z - Math.cos(ang) * rad };
        b.idleT = 0;
        if (b.mode === 'grazing') b.mode = 'waiting';
      }
      return idle;
    }
    case 'following': {
      if (!p) return idle;
      const back = fwd(p.facing);
      const r = right(p.facing);
      const target = { x: p.pos.x - back.x * tun.follow.behind - r.x * 1.5, y: p.pos.y, z: p.pos.z - back.z * tun.follow.behind - r.z * 1.5 };
      const pSpeed = Math.hypot(p.vel.x, p.vel.z);
      if (pSpeed < 0.2) b.idleT += dt;
      else b.idleT = 0;
      if (b.idleT >= tun.follow.waitAfterS) {
        setMode(h, 'waiting');
        return idle;
      }
      const dist = Math.hypot(target.x - h.pos.x, target.z - h.pos.z);
      const gait: Gait = dist > 12 ? 'canter' : pSpeed > 3.6 || dist > 6 ? 'trot' : 'walk';
      return goTo(h, ctx, target, gait, pSpeed < 0.2 ? 1.0 : 0.5).input;
    }
    case 'led': {
      if (!p) return idle;
      const back = fwd(p.facing);
      const target = { x: p.pos.x - back.x * tun.follow.leadSpring, y: p.pos.y, z: p.pos.z - back.z * tun.follow.leadSpring };
      const dist = Math.hypot(target.x - h.pos.x, target.z - h.pos.z);
      const pSpeed = Math.hypot(p.vel.x, p.vel.z);
      // match the player up to run speed (5 m/s): canter when falling behind, never faster (led horses cap at canter)
      const gait: Gait = dist > 4 || pSpeed > d.trot + 0.3 ? 'canter' : dist > 1.5 || pSpeed > d.walk + 0.2 ? 'trot' : 'walk';
      return goTo(h, ctx, target, gait, 0.3).input;
    }
    case 'called':
    case 'returning': {
      if (!p) return idle;
      if (b.mode === 'returning' && b.t < tun.rider.horseRecoverS) return idle;
      const stopDist = b.mode === 'returning' && bond === 0 ? tun.rider.bond0StopM : tun.recall.stopDist;
      const target = b.mode === 'returning' && bond === 0 ? towards(p.pos, h.pos, stopDist) : frontLeft(p, stopDist);
      b.target = target;
      if (b.arrivalT !== null) {
        b.arrivalT -= dt;
        if (b.arrivalT <= 0 && Math.hypot(target.x - h.pos.x, target.z - h.pos.z) > 15) {
          // guarantee: the horse arrives in the promised time (it is out of view; snap to just behind the player)
          const back = fwd(p.facing);
          h.pos = { x: p.pos.x - back.x * 12, y: ctx.terrain.sample(p.pos.x - back.x * 12, p.pos.z - back.z * 12).height, z: p.pos.z - back.z * 12 };
          b.arrivalT = null;
        }
      }
      const dist = Math.hypot(target.x - h.pos.x, target.z - h.pos.z);
      const far: Gait = dist > tun.recall.gallopOver ? 'gallop' : 'canter';
      const r = goTo(h, ctx, target, approachGait(dist, far, d), 1.0);
      if (b.weave > 0 && !r.arrived && r.input.desiredHeading !== null) {
        // weave on the way back from shelter: ±3 m lateral sine at 0.5 Hz
        b.weave += dt;
        const lat = tun.shelter.weaveAmp * Math.sin(2 * Math.PI * tun.shelter.weaveHz * b.weave);
        r.input.desiredHeading = wrapAngle(r.input.desiredHeading + Math.atan2(lat, Math.max(dist, 5)));
      }
      if (r.arrived && Math.abs(h.speed) < 0.6) {
        // present the left side: the player stands on the horse's left
        const toPlayer = yawOf(p.pos.x - h.pos.x, p.pos.z - h.pos.z);
        const want = wrapAngle(toPlayer + Math.PI / 2);
        if (Math.abs(wrapAngle(want - h.heading)) > 0.15) {
          const inp = emptyInput();
          inp.desiredHeading = want;
          inp.moveHeld = true;
          inp.gait = 'halt';
          h.selectedGait = 'halt';
          return inp;
        }
        if (b.mode === 'returning' && bond === 0) cues.push({ type: 'nicker' });
        setMode(h, 'waiting');
        b.arrivalT = null;
        b.weave = 0;
        cues.push({ type: 'arrived' });
        return idle;
      }
      return r.input;
    }
    case 'fleeing': {
      if (!b.target) {
        const rng = new Rng(h.rng);
        const dist = rng.range(tun.flee.min, tun.flee.max);
        h.rng = rng.state;
        const src = h.fear.source ?? { x: h.pos.x - fwd(h.heading).x, z: h.pos.z - fwd(h.heading).z };
        const yaw = yawOf(h.pos.x - src.x, h.pos.z - src.z);
        const f = fwd(yaw);
        b.target = { x: h.pos.x + f.x * dist, y: h.pos.y, z: h.pos.z + f.z * dist };
      }
      const r = goTo(h, ctx, b.target, approachGait(Math.hypot(b.target.x - h.pos.x, b.target.z - h.pos.z), 'gallop', d), 3);
      if (r.arrived) {
        b.target = null;
        setMode(h, 'grazing');
      }
      return r.input;
    }
    case 'sheltering': {
      if (!p) return idle;
      const threats = ctx.threats ?? [];
      const centroid = threats.length
        ? { x: threats.reduce((s, t) => s + t.pos.x, 0) / threats.length, y: 0, z: threats.reduce((s, t) => s + t.pos.z, 0) / threats.length }
        : { x: p.pos.x + fwd(p.facing).x * 20, y: 0, z: p.pos.z + fwd(p.facing).z * 20 };
      const threatNear = threats.some((t) => Math.hypot(t.pos.x - h.pos.x, t.pos.z - h.pos.z) < tun.shelter.threatRadius);
      if (!b.target || threatNear) {
        const mid = (tun.shelter.min + tun.shelter.max) / 2;
        let spot: Vec3 | null = ctx.nav?.findShelter?.(p.pos, centroid, tun.shelter.min, tun.shelter.max) ?? null;
        if (!spot || threatNear) {
          const away = yawOf(p.pos.x - centroid.x, p.pos.z - centroid.z);
          const rng = new Rng(h.rng);
          const jitter = threatNear ? rng.range(-1.1, 1.1) : rng.range(-0.3, 0.3);
          h.rng = rng.state;
          const f = fwd(away + jitter);
          spot = { x: p.pos.x + f.x * mid, y: p.pos.y, z: p.pos.z + f.z * mid };
        }
        b.target = spot;
      }
      const dist = Math.hypot(b.target.x - h.pos.x, b.target.z - h.pos.z);
      return goTo(h, ctx, b.target, approachGait(dist, 'canter', d), 1.5).input;
    }
    case 'standing_over': {
      if (!p) return idle;
      return goTo(h, ctx, p.pos, approachGait(Math.hypot(p.pos.x - h.pos.x, p.pos.z - h.pos.z), 'canter', d), 0.6).input;
    }
    default:
      return idle;
  }
}

function towards(from: Vec3, to: Vec3, dist: number): Vec3 {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const l = Math.hypot(dx, dz) || 1;
  return { x: from.x + (dx / l) * dist, y: from.y, z: from.z + (dz / l) * dist };
}
