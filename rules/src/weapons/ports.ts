/**
 * What the weapons area needs from outside. Integration supplies implementations; tests use the
 * plain-data ones in loadout.ts (loadoutSupply) and harness.ts.
 */
import type { Shot } from './output';

/** Reserve ammunition, by ammo id. The loadout implements it (loadoutSupply); NPCs may use infiniteSupply. */
export interface AmmoSupply {
  /** Rounds of this ammo id available to load. */
  count(ammoId: string): number;
  /** Remove up to n rounds; returns how many were actually taken. */
  take(ammoId: string, n: number): number;
  /** Return rounds to the reserve (ejected live rounds, aborted inserts). */
  give(ammoId: string, n: number): void;
}

/**
 * Hands shots to the ballistics area. stepWeapon only RETURNS shots; call dispatchShots(out.shots, spawner)
 * (or do it yourself) once per step. Each Shot carries every projectile with its perturbed direction.
 */
export interface ProjectileSpawner {
  spawn(shot: Shot): void;
}

export function dispatchShots(shots: readonly Shot[], spawner: ProjectileSpawner): void {
  for (const s of shots) spawner.spawn(s);
}

/** For NPCs and tests: a supply that never runs out. */
export const infiniteSupply: AmmoSupply = {
  count: () => Number.POSITIVE_INFINITY,
  take: (_id, n) => n,
  give: () => {},
};

/**
 * The fields of ballistics' `ShotRequest` (rules/src/ballistics/sim.ts) that come from a Shot, by the same
 * names. Integration adds `load` (ballistics.resolveLoad(weapon, ammo)) and `ownerId`, then calls
 * ballistics.fireShot. Ballistics samples the cone from `spreadDeg` and `seed`; do not also use
 * `shot.projectiles` (that would apply spread twice).
 */
export interface ShotRequestFields {
  origin: import('../core').Vec3;
  aim: import('../core').Vec3;
  spreadDeg: number;
  patternMult: number;
  velocityMult: number;
  launchSpeedMult: number;
  pelletCountMult: number;
  seed: number;
  fuseS?: number;
  isPlayer: boolean;
  tracer: boolean;
  scoped: boolean;
}

export function toShotRequestFields(shot: Shot, isPlayer = true): ShotRequestFields {
  const f: ShotRequestFields = {
    origin: shot.origin,
    aim: shot.aimDir,
    spreadDeg: shot.spread_deg,
    patternMult: shot.pattern_mult,
    velocityMult: shot.velocity_mult,
    launchSpeedMult: shot.launch_speed_mult,
    pelletCountMult: shot.pellet_count_mult,
    seed: shot.seed,
    isPlayer,
    tracer: isPlayer,
    scoped: shot.scoped,
  };
  if (shot.fuse_s !== undefined) f.fuseS = shot.fuse_s;
  return f;
}
