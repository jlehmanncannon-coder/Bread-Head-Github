/**
 * The subset of weapons.json and ammo.json (gunplay.md L.2, L.3) that ballistics reads, and the resolution of a
 * (weapon, ammunition) pair into a ProjectileLoad: everything a projectile needs, as plain data.
 */
import { kdFromBc } from './drag';
import { TTL_S } from './tuning';

export interface WeaponBallisticsDef {
  muzzle_velocity_mps: number;
  sight_height_m: number;
  zero_range_m: number;
  zero_adjustable?: { min_m: number; max_m: number; step_m: number } | null;
  scope_magnification?: number;
}

export interface WeaponDef {
  id: string;
  name?: string;
  category: string;
  action_type?: string;
  caliber_id: string | null;
  default_ammo_id: string | null;
  compatible_ammo_ids: string[];
  ballistics: WeaponBallisticsDef | null;
  spread?: { pellet_spread_deg?: number | null } | null;
  damage?: { wound_factor: number; melee?: Record<string, unknown> | null } | null;
  thrown?: { bounce_restitution?: number; stick_chance?: number; shatter_on_impact?: boolean; fuse_s?: number } | null;
  secondary?: { caliber_id: string; default_ammo_id: string; muzzle_velocity_mps: number; pellet_spread_deg?: number | null } | null;
  effective_range_m?: number;
  tags?: string[];
}

export interface AmmoDef {
  id: string;
  caliber_id: string;
  variant: string;
  name?: string;
  projectiles_per_shot: number;
  projectile_mass_kg: number;
  projectile_diameter_m: number;
  projectile_bc_g1: number;
  velocity_mult: number;
  damage_mult: number;
  penetration_mult: number;
  spread_mult: number;
  ricochet_mult: number;
  effects: string[];
}

export interface CaliberDef {
  id: string;
  propellant?: string;
  bullet_mass_kg?: number;
}

export interface WeaponsFile {
  weapons: WeaponDef[];
}
export interface AmmoFile {
  calibers: CaliberDef[];
  ammo: AmmoDef[];
}

/** Parsed data, indexed. Built once from the JSON the caller loads. Not saved. */
export interface Arsenal {
  weapons: ReadonlyMap<string, WeaponDef>;
  ammo: ReadonlyMap<string, AmmoDef>;
  calibers: ReadonlyMap<string, CaliberDef>;
}

export function buildArsenal(weaponsFile: WeaponsFile, ammoFile: AmmoFile): Arsenal {
  return {
    weapons: new Map(weaponsFile.weapons.map((w) => [w.id, w])),
    ammo: new Map(ammoFile.ammo.map((a) => [a.id, a])),
    calibers: new Map(ammoFile.calibers.map((c) => [c.id, c])),
  };
}

/** `key` or `key:value` effect strings (L.3) to a record; bare keys become 1. */
export function parseEffects(effects: readonly string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const e of effects) {
    const i = e.indexOf(':');
    if (i < 0) out[e] = 1;
    else {
      const v = Number(e.slice(i + 1));
      out[e.slice(0, i)] = Number.isFinite(v) ? v : 1;
    }
  }
  return out;
}

export type ProjectileKind = 'bullet' | 'pellet' | 'arrow' | 'thrown' | 'flare' | 'net';

/** Everything about a projectile that is fixed for a (weapon, ammunition) pair. Plain, serialisable data. */
export interface ProjectileLoad {
  key: string;
  weaponId: string;
  ammoId: string;
  kind: ProjectileKind;
  /** Muzzle velocity before per-shot multipliers, m/s (weapon or secondary barrel x ammo.velocity_mult). */
  muzzleVelocityMps: number;
  massKg: number;
  diameterM: number;
  bcG1: number;
  /** 0.5 * (pi/4) / BC_si (B.2). */
  kd: number;
  projectilesPerShot: number;
  /** Pattern cone half-angle for multi-projectile loads, deg (weapon pellet_spread_deg x ammo.spread_mult). */
  patternDeg: number;
  woundFactor: number;
  damageMult: number;
  penetrationMult: number;
  ricochetMult: number;
  maxRicochets: number;
  ttlS: number;
  despawnSpeedMps: number;
  /** Pellet despawn energy (B.8: 20 J), 0 for single projectiles. */
  despawnEnergyJ: number;
  sightHeightM: number;
  zeroRangeM: number;
  nonlethal: boolean;
  nonlethalBeyondM: number;
  bleedChanceAdd: number;
  staggerAdd: number;
  hatKnockMult: number;
  moraleHitAdd: number;
  /** H.7 incendiary strength (0 = none). */
  ignite: number;
  fireRadiusM: number;
  fireDurationS: number;
  explosive: boolean;
  fuseS: number;
  blastRadiusM: number;
  blastDamage: number;
  entangleS: number;
  netRadiusM: number;
  /** Thrown: bounce instead of stopping (blasting stick 0.3). */
  bounceRestitution: number;
  /** Thrown: breaks on the first impact (firebomb). */
  shatterOnImpact: boolean;
  tracerVisible: boolean;
  /** Raw effects for anything else (light_radius_m, lure_radius_m, retrievable_chance, ...). */
  effects: Record<string, number>;
}

export class ArsenalError extends Error {}

function classify(weapon: WeaponDef, ammo: AmmoDef): ProjectileKind {
  if (weapon.category === 'bow' || ammo.caliber_id === 'arrow') return 'arrow';
  if (weapon.category === 'thrown' || ammo.caliber_id === 'thrown') return 'thrown';
  if (ammo.variant === 'net' || (weapon.category !== 'thrown' && ammo.effects.some((e) => e.startsWith('entangle_s')))) return 'net';
  if (ammo.variant === 'flare') return 'flare';
  return ammo.projectiles_per_shot > 1 ? 'pellet' : 'bullet';
}

/**
 * Resolve a weapon and ammunition into a ProjectileLoad.
 * `secondary` selects the Grapeshot's shot barrel (its own velocity and pattern).
 */
export function resolveLoad(weapon: WeaponDef, ammo: AmmoDef, secondary = false): ProjectileLoad {
  const b = weapon.ballistics;
  if (!b) throw new ArsenalError(`weapon ${weapon.id} has no ballistics (melee or lasso)`);
  const sec = secondary ? weapon.secondary : null;
  if (secondary && !sec) throw new ArsenalError(`weapon ${weapon.id} has no secondary barrel`);
  const fx = parseEffects(ammo.effects);
  const kind = classify(weapon, ammo);
  const baseV = sec ? sec.muzzle_velocity_mps : b.muzzle_velocity_mps;
  const pelletDeg = (sec ? sec.pellet_spread_deg : weapon.spread?.pellet_spread_deg) ?? 0;
  const slow = kind === 'arrow' || kind === 'thrown' || kind === 'net' || kind === 'flare';
  const ttl = slow ? (kind === 'arrow' ? TTL_S.arrow : TTL_S.thrown) : weapon.category === 'sidearm' || weapon.category === 'shotgun' || kind === 'pellet' ? TTL_S.pistol : TTL_S.rifle;
  const thrown = weapon.thrown ?? null;
  return {
    key: `${weapon.id}|${ammo.id}${secondary ? '|secondary' : ''}`,
    weaponId: weapon.id,
    ammoId: ammo.id,
    kind,
    muzzleVelocityMps: baseV * ammo.velocity_mult,
    massKg: ammo.projectile_mass_kg,
    diameterM: ammo.projectile_diameter_m,
    bcG1: ammo.projectile_bc_g1,
    kd: kdFromBc(ammo.projectile_bc_g1),
    projectilesPerShot: Math.max(1, Math.round(ammo.projectiles_per_shot)),
    patternDeg: ammo.projectiles_per_shot > 1 ? pelletDeg * ammo.spread_mult : 0,
    woundFactor: weapon.damage?.wound_factor ?? 1,
    damageMult: ammo.damage_mult,
    penetrationMult: ammo.penetration_mult,
    ricochetMult: ammo.ricochet_mult,
    maxRicochets: ammo.variant === 'hardened' ? 2 : 1,
    ttlS: ttl,
    despawnSpeedMps: slow ? 4 : 40,
    despawnEnergyJ: kind === 'pellet' ? 20 : 0,
    sightHeightM: b.sight_height_m,
    zeroRangeM: b.zero_range_m,
    // Generic nonlethal path: an ammo effect or a weapon tag (agency tools such as nets, bolas, phials).
    nonlethal: (fx['nonlethal'] ?? 0) > 0 || (weapon.tags ?? []).includes('nonlethal'),
    nonlethalBeyondM: fx['nonlethal_vs_humans_beyond_m'] ?? -1,
    bleedChanceAdd: fx['bleed_chance_add'] ?? 0,
    staggerAdd: fx['stagger_add'] ?? 0,
    hatKnockMult: fx['hat_knock_mult'] ?? 1,
    moraleHitAdd: fx['morale_hit_add'] ?? 0,
    ignite: fx['ignite'] ?? 0,
    fireRadiusM: fx['fire_radius_m'] ?? 0,
    fireDurationS: fx['fire_duration_s'] ?? 0,
    explosive: (fx['explosive'] ?? 0) > 0,
    fuseS: fx['fuse_s'] ?? thrown?.fuse_s ?? 0,
    blastRadiusM: fx['blast_radius_m'] ?? 0,
    blastDamage: fx['blast_damage'] ?? 0,
    entangleS: fx['entangle_s'] ?? 0,
    netRadiusM: fx['net_radius_m'] ?? 0,
    bounceRestitution: thrown?.bounce_restitution ?? 0,
    shatterOnImpact: thrown?.shatter_on_impact ?? false,
    tracerVisible: (fx['tracer_visible'] ?? 0) > 0,
    effects: fx,
  };
}

/** Look up and resolve by ids. */
export function resolveLoadById(arsenal: Arsenal, weaponId: string, ammoId?: string, secondary = false): ProjectileLoad {
  const w = arsenal.weapons.get(weaponId);
  if (!w) throw new ArsenalError(`unknown weapon ${weaponId}`);
  const aid = ammoId ?? (secondary ? w.secondary?.default_ammo_id : w.default_ammo_id) ?? null;
  if (!aid) throw new ArsenalError(`weapon ${weaponId} has no ammunition`);
  const a = arsenal.ammo.get(aid);
  if (!a) throw new ArsenalError(`unknown ammo ${aid}`);
  return resolveLoad(w, a, secondary);
}
