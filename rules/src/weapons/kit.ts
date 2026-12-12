/**
 * Shared machinery for the per-family state machines: the per-step context (K), input buffers,
 * discharge (spread, pellets, kick, wear, misfire), and the generic insert-loop reload driver (D.1).
 */
import type { EventBus, Rng, Vec3 } from '../core';
import type { AmmoSupply } from './ports';
import type { Cue, CueType, Shot, ShotFlags, WeaponEvent, WeaponPose, WeaponStepOutput, ProjectileKind } from './output';
import type { Catalog, WeaponDef, WeaponMods, AmmoDef } from './types';
import { m1 } from './types';
import type { HangSpec, WeaponState } from './state';
import type { SpreadEnv } from './aim';
import { addBloom, ammoKickMult, conditionCycleMult, defaultEnv, kickPitchDeg, sampleBullet, samplePellet, spreadDeg, adsEase } from './aim';
import * as T from './tuning';

// ---------------------------------------------------------------- inputs and context

/**
 * One step of input for one weapon. Held states plus optional explicit edges: if an edge is omitted it is
 * derived from the previous step's held state (so a press and release inside one frame needs the edge).
 */
export interface WeaponInput {
  fire: boolean;
  firePressed?: boolean;
  alt?: boolean;
  altPressed?: boolean;
  reload?: boolean;
  reloadPressed?: boolean;
  /** Hold-reload alternative (Nordvik cut-off, Grapeshot barrel toggle). */
  altReloadPressed?: boolean;
  /** Manual cock key (optional mode, or DA single-action cocking). */
  cockPressed?: boolean;
  /** ADS held (or toggled on). Dual wield: focus. */
  ads?: boolean;
  interactPressed?: boolean;
  /** Carry requests (the arms layer sets these). */
  draw?: boolean;
  holster?: boolean;
  /** Fire was what triggered the draw (quick draw). */
  drawFire?: boolean;
  /** Cancel any reload now (swap, sprint, quick melee, mount/dismount). */
  interrupt?: 'swap' | 'sprint' | 'melee' | 'mount';
  /** Lasso results from the world (catch test is the ballistics/physics area's). */
  lasso?: { caught?: string; missed?: boolean; cut?: boolean };
}

export interface HandlingSettings {
  /** Single-action auto-cock (default on). Off = "Thumb the hammer". */
  autoCock: boolean;
  /** Lever/pump auto-cycle (default on). */
  autoCycle: boolean;
  bolt: 'on_release' | 'auto';
  autoReloadOnEmpty: boolean;
}

/** What the Gilded Hour gives the weapon this step (gildedhour.weaponModifiers()). */
export interface GildedWeaponMods {
  /** Player weapon state machine runs at real dt × this (F.1). */
  actionScale: number;
  /** Tick timing in REAL seconds at the start of the step. */
  tick?: { since_s: number; until_s: number; window_s: number };
  /** Kick multiplier for off-tick shots (tier 2: 0.8). */
  offTickKickMult?: number;
  /** Tier 3: the next reload is done by The Valet in 0.2 s. */
  valet?: boolean;
}

export interface WeaponContext {
  catalog: Catalog;
  rng: Rng;
  supply: AmmoSupply;
  shooter?: string;
  /** Shot origin (eye-line origin in third person, E.6) and the final aim direction (sway and recoil included). */
  origin: Vec3;
  dir: Vec3;
  env?: SpreadEnv;
  settings?: Partial<HandlingSettings>;
  sprinting?: boolean;
  mounted?: boolean;
  /** Ground speed (m/s): the muzzleloader cannot load above a walk. */
  speed_mps?: number;
  outOfCombat?: boolean;
  gilded?: GildedWeaponMods;
  /** Draw duration override (dual draw 0.45 s). */
  drawOverride_s?: number;
  bus?: EventBus;
}

export interface K {
  def: WeaponDef;
  mods: WeaponMods;
  ctx: WeaponContext;
  out: WeaponStepOutput;
  rng: Rng;
  supply: AmmoSupply;
  settings: HandlingSettings;
  env: SpreadEnv;
  fam: Family;
  /** Clock at step start and the action-time scale. */
  t0: number;
  scale: number;
  fireHeld: boolean;
  firePressed: boolean;
  fireReleased: boolean;
  altHeld: boolean;
  altPressed: boolean;
  altReleased: boolean;
  reloadHeld: boolean;
  reloadPressed: boolean;
  reloadReleased: boolean;
  altReloadPressed: boolean;
  cockPressed: boolean;
  adsHeld: boolean;
  interactPressed: boolean;
  input: WeaponInput;
}

export interface ReloadItem {
  type: 'eject' | 'insert' | 'batch';
  target: number;
  dur: number;
  /** Rounds a batch inserts. */
  count?: number;
}

export interface Family {
  /** React to inputs/buffers at a sub-step boundary. Return true only if the state changed. */
  react(w: WeaponState, k: K): boolean;
  /** A family-specific timed act finished. */
  complete(w: WeaponState, k: K): void;
  /** After a discharge (or a misfire that wasted the round). */
  afterShot(w: WeaponState, k: K, spec: HangSpec, discharged: boolean): void;
  canReload(w: WeaponState, k: K): boolean;
  startReload(w: WeaponState, k: K, auto: boolean): void;
  /** Swap, sprint, melee, mount: default cancels the reload and reverts transient acts. */
  interrupt?(w: WeaponState, k: K, reason: string): void;
  /** Continuous processes (bow draw, crank rate, fuse) once per step after the event loop. */
  tick?(w: WeaponState, k: K, dt: number): void;
  pose(w: WeaponState, k: K, p: WeaponPose): void;
  // insert-loop driver hooks
  rStartDur?(w: WeaponState, k: K): number;
  rOpened?(w: WeaponState, k: K): void;
  rNext?(w: WeaponState, k: K): ReloadItem | null;
  rApply?(w: WeaponState, k: K, type: ReloadItem['type'], target: number, ammo: string | null): void;
  rEndDur?(w: WeaponState, k: K): number;
  rClosed?(w: WeaponState, k: K): void;
  rFillAll?(w: WeaponState, k: K): void;
  rCommit?(w: WeaponState, k: K): number;
  afterJamClear?(w: WeaponState, k: K): void;
  afterEmptyClick?(w: WeaponState, k: K): void;
}

// ---------------------------------------------------------------- helpers

export const EPS = 1e-9;

/** Real seconds since the start of the step. */
export const nowReal = (w: WeaponState, k: K): number => Math.max(0, (w.clock - k.t0) / (k.scale || 1));

export function cue(w: WeaponState, k: K, type: CueType, detail?: string): void {
  const c: Cue = { type, tOffset_s: nowReal(w, k) };
  if (detail !== undefined) c.detail = detail;
  k.out.cues.push(c);
}

export function event(k: K, e: WeaponEvent): void {
  k.out.events.push(e);
}

export function startAct(w: WeaponState, name: string, dur: number): void {
  w.act = name;
  w.actT = 0;
  w.actDur = Math.max(0, dur);
}

/** An untimed resting state. */
export function rest(w: WeaponState, name = 'idle'): void {
  w.act = name;
  w.actT = 0;
  w.actDur = -1;
}

export const isIdle = (w: WeaponState): boolean => w.actDur < 0;
export const progress = (w: WeaponState): number => (w.actDur > 0 ? Math.min(1, w.actT / w.actDur) : w.actDur === 0 ? 1 : 0);

export const fireBuffered = (w: WeaponState): boolean => w.fireBufUntil >= w.clock - EPS;
export const wantFire = (w: WeaponState): boolean => w.pendingFire || fireBuffered(w);
export const wantReload = (w: WeaponState): boolean => w.reloadBufUntil >= w.clock - EPS;
export function consumeFire(w: WeaponState): void {
  w.fireBufUntil = -1;
  w.pendingFire = false;
}
export function consumeReload(w: WeaponState): void {
  w.reloadBufUntil = -1;
}

/** Can a shot leave now (carry ready, not sprinting or recovering from a sprint, mounted rules)? */
export function canShoot(w: WeaponState, k: K): boolean {
  if (w.carry !== 'ready') return false;
  if (k.ctx.sprinting || w.sprintLock > EPS) return false;
  if (k.ctx.mounted && k.mods.mounted_fire_allowed === false) return false;
  return true;
}

export function settingsOf(s?: Partial<HandlingSettings>): HandlingSettings {
  return { autoCock: s?.autoCock ?? T.DEFAULTS.autoCock, autoCycle: s?.autoCycle ?? T.DEFAULTS.autoCycle, bolt: s?.bolt ?? T.DEFAULTS.boltCycle, autoReloadOnEmpty: s?.autoReloadOnEmpty ?? T.DEFAULTS.autoReloadOnEmpty };
}

// ---------------------------------------------------------------- derived timings

/** If an upgrade reduced a time below `floor`, hold it at the floor (but never above the base value). */
export function floorIfReduced(base: number, value: number, floor: number): number {
  return value < base ? Math.max(value, Math.min(base, floor)) : value;
}

export const drawS = (def: WeaponDef, mods: WeaponMods): number => def.timings.draw_s * m1(mods.draw_time_mult);
export const holsterS = (def: WeaponDef, _mods: WeaponMods): number => (def.action_type === 'crank_gun' ? T.CRANK_DISMOUNT_S : def.timings.holster_s);
export const cycleS = (w: WeaponState, def: WeaponDef, mods: WeaponMods): number => def.timings.cycle_s * m1(mods.cycle_time_mult) * conditionCycleMult(w.condition);
export const startS = (def: WeaponDef, mods: WeaponMods): number => def.reload.start_s * m1(mods.reload_start_time_mult) * m1(mods.reload_time_mult);
export const perRoundS = (def: WeaponDef, mods: WeaponMods): number => {
  const base = def.reload.per_round_s ?? 0;
  return floorIfReduced(base, base * m1(mods.reload_time_mult), 0.3);
};
export const perSpentS = (def: WeaponDef, mods: WeaponMods): number => def.reload.per_spent_extra_s * m1(mods.reload_time_mult);
export const endS = (def: WeaponDef, mods: WeaponMods): number => def.reload.end_s * m1(mods.reload_time_mult);
export const commitFrac = (def: WeaponDef): number => def.reload.insert_commit_frac ?? T.INSERT_COMMIT_FRAC_DEFAULT;

// ---------------------------------------------------------------- discharge

export function newSpec(ammoId: string, o: Partial<HangSpec> = {}): HangSpec {
  return { ammoId, secondary: false, extraSpreadDeg: 0, kickMult: 1, flags: {}, wearMult: 1, pelletsMult: 1, ...o };
}

function kindOf(ammo: AmmoDef | undefined, pellets: number): ProjectileKind {
  const c = ammo?.caliber_id;
  if (c === 'arrow') return 'arrow';
  if (c === 'thrown') return 'thrown';
  if (c === 'flare_1in') return 'flare';
  if (c === 'net_charge') return 'net';
  return pellets > 1 ? 'pellet' : 'bullet';
}

function onTickNow(w: WeaponState, k: K): boolean {
  const t = k.ctx.gilded?.tick;
  if (!t) return false;
  const off = nowReal(w, k);
  return t.since_s + off <= t.window_s + EPS || t.until_s - off <= t.window_s + EPS;
}

/**
 * Pull the trigger on a round the family has already marked used. Rolls misfire (H.5: condition < 30,
 * 3%, half are hang-fires 0.25 s late) and then discharges and calls family.afterShot.
 */
export function pull(w: WeaponState, k: K, spec: HangSpec): void {
  const cal = k.ctx.catalog.calibers[k.ctx.catalog.ammo[spec.ammoId]?.caliber_id ?? ''];
  const firearm = cal && cal.propellant !== 'none';
  const mayMisfire = firearm && w.condition < T.CONDITION_BAD && k.def.action_type !== 'semi_auto_pistol' && k.def.action_type !== 'crank_gun';
  if (mayMisfire && k.rng.chance(T.MISFIRE_CHANCE)) {
    if (k.rng.chance(0.5)) {
      w.hang = spec;
      startAct(w, 'hangfire', T.HANGFIRE_DELAY_S);
      cue(w, k, 'hang_fire');
      return;
    }
    cue(w, k, 'misfire');
    cue(w, k, 'hammer_fall');
    event(k, { type: 'jam', cause: 'misfire' });
    k.fam.afterShot(w, k, spec, false);
    return;
  }
  discharge(w, k, spec);
  k.fam.afterShot(w, k, spec, true);
}

/** Build the Shot and its recoil: spread, pellets, velocity, kick, bloom, wear, noise. */
export function discharge(w: WeaponState, k: K, spec: HangSpec, o: { speedMult?: number; speedOverride?: number; spreadMult?: number; extraEffects?: string[]; originOverride?: Vec3; kind?: ProjectileKind } = {}): Shot {
  const { def, mods, ctx } = k;
  const ammo = ctx.catalog.ammo[spec.ammoId];
  const cal = ammo ? ctx.catalog.calibers[ammo.caliber_id] : undefined;
  const sec = spec.secondary && def.secondary ? def.secondary : null;
  const onTick = onTickNow(w, k);
  const flags = { ...(spec.flags as ShotFlags) };
  if (onTick) flags.onTick = true;
  if (w.setTrigger) flags.setTrigger = true;
  if (k.env.dual) flags.dual = k.env.dual;
  // spread
  const sigma = spreadDeg(def, mods, w.condition, w.bloom, k.env, sec ? null : ammo ?? null, {
    addDeg: spec.extraSpreadDeg,
    mult: o.spreadMult ?? 1,
    setTrigger: !!w.setTrigger,
    noBloom: onTick,
  });
  const center = sampleBullet(ctx.dir, sigma, k.rng);
  const nBase = ammo ? ammo.projectiles_per_shot : 1;
  const n = Math.max(1, Math.round(nBase * spec.pelletsMult));
  const mv = o.speedOverride ?? (sec ? sec.muzzle_velocity_mps : def.ballistics?.muzzle_velocity_mps ?? 0) * (ammo?.velocity_mult ?? 1) * m1(mods.muzzle_velocity_mult) * (o.speedMult ?? 1);
  const projectiles = [] as Shot['projectiles'];
  if (n > 1) {
    const cone = (sec ? sec.pellet_spread_deg : def.spread?.pellet_spread_deg ?? 2) * m1(mods.pellet_spread_mult) * (ammo?.spread_mult ?? 1);
    for (let i = 0; i < n; i++) projectiles.push({ dir: samplePellet(center, cone, k.rng), speed_mps: mv });
  } else projectiles.push({ dir: center, speed_mps: mv });
  // kick (E.1)
  const ammoKick = ammoKickMult(ammo ?? null, ctx.catalog.variants as Record<string, { effects: string[] }>);
  const gild = onTick ? 0 : ctx.gilded ? ctx.gilded.offTickKickMult ?? 1 : 1;
  const pitch = kickPitchDeg(def, mods, k.env, ammoKick, spec.kickMult * gild);
  const rc = def.recoil;
  const yawRatio = rc && rc.kick_pitch_deg > 0 ? rc.kick_yaw_deg / rc.kick_pitch_deg : 0.25;
  const yaw = pitch * yawRatio * k.rng.range(-1, 1);
  if (rc && pitch > 0) {
    k.out.recoil.push({
      pitch_deg: pitch,
      yaw_deg: yaw,
      recovery_frac: rc.recovery_frac,
      recovery_time_s: rc.recovery_time_s * m1(mods.recovery_time_mult),
      visual_kick_m: rc.weapon_visual_kick_m * m1(mods.kick_visual_mult) * (onTick ? 0 : 1),
      trauma: (T.TRAUMA_PER_6DEG * pitch) / 6,
      fov_punch_deg: T.FOV_PUNCH_DEG + (T.FOV_PUNCH_ADS_DEG - T.FOV_PUNCH_DEG) * adsEase(k.env.ads),
    });
  }
  // bloom (on-tick: zero bloom for that shot)
  if (!onTick) {
    w.bloom = addBloom(def, mods, w.bloom);
    w.bloomHold = T.BLOOM_DECAY_DELAY_S;
  }
  // wear (H.5)
  const wear = (T.WEAR_PER_SHOT[cal?.propellant ?? 'none'] ?? 0) * (ammo?.wear_mult ?? 1) * m1(mods.condition_wear_mult) * spec.wearMult;
  w.condition = Math.max(0, w.condition - wear);
  // scope pull-back
  if (mods.scope_pullback_s) w.pullback = mods.scope_pullback_s;
  w.seq++;
  const effects = [...(ammo?.effects ?? []), ...(o.extraEffects ?? [])];
  const impulse = (def.ballistics?.recoil_impulse_ns ?? 0) * (ammo?.velocity_mult ?? 1) * m1(mods.muzzle_velocity_mult);
  const shot: Shot = {
    id: `${ctx.shooter ?? 'p'}:${w.defId}:${w.seq}`,
    shooter: ctx.shooter ?? 'player',
    weaponId: w.defId,
    ammoId: spec.ammoId,
    kind: o.kind ?? kindOf(ammo, n),
    origin: o.originOverride ?? { ...ctx.origin },
    aimDir: { ...ctx.dir },
    projectiles,
    projectile_mass_kg: ammo?.projectile_mass_kg ?? 0,
    projectile_diameter_m: ammo?.projectile_diameter_m ?? 0,
    projectile_bc_g1: ammo?.projectile_bc_g1 ?? 0,
    damage_mult: ammo?.damage_mult ?? 1,
    penetration_mult: ammo?.penetration_mult ?? 1,
    ricochet_mult: ammo?.ricochet_mult ?? 1,
    wound_factor: def.damage?.wound_factor ?? 1,
    effects,
    tOffset_s: nowReal(w, k),
    spread_deg: sigma,
    noise_radius_m: def.noise_radius_m * m1(mods.noise_mult),
    smoke_mult: def.smoke_mult * (ammo?.smoke_mult ?? 1),
    impulse_ns: impulse,
    weapon_category: def.category,
    flags,
    seed: k.rng.int(0, 0x7fffffff),
    velocity_mult: m1(mods.muzzle_velocity_mult),
    scoped: (mods.scope_magnification ?? def.ballistics?.scope_magnification ?? 1) > 1,
    launch_speed_mult: o.speedMult ?? 1,
    pattern_mult: m1(mods.pellet_spread_mult),
    pellet_count_mult: spec.pelletsMult,
  };
  const fuse = (o.extraEffects ?? []).find((e) => e.startsWith('fuse_s:'));
  if (fuse) shot.fuse_s = Number(fuse.slice(7));
  k.out.shots.push(shot);
  cue(w, k, 'shot');
  event(k, { type: 'shot_fired', shot });
  w.heldSinceShot = k.fireHeld;
  w.releasedSinceShot = false;
  w.pendingFlags = {};
  // Front-Loader hot barrel bookkeeping (D.5)
  if (def.reload_type === 'tube_front') {
    const times = (w.shotTimes ?? []).filter((t) => w.clock - t < T.HOT_BARREL_WINDOW_S);
    times.push(w.clock);
    w.shotTimes = times.slice(-T.HOT_BARREL_SHOTS);
    if (times.length >= T.HOT_BARREL_SHOTS) w.hotUntil = 1;
  }
  return shot;
}

// ---------------------------------------------------------------- empty gun

/** Dry click (D.1): 0.15 s, then auto-reload if on. */
export function emptyClick(w: WeaponState, k: K): void {
  consumeFire(w);
  cue(w, k, 'dry_click');
  cue(w, k, 'hammer_fall');
  event(k, { type: 'dry_fire' });
  startAct(w, 'empty_click', T.EMPTY_CLICK_S);
}

// ---------------------------------------------------------------- insert-loop reload driver

export function beginReload(w: WeaponState, k: K, kind: string, auto: boolean): void {
  consumeReload(w);
  w.fireBufUntil = -1; // a press from before the reload does not interrupt it

  w.reloading = true;
  w.rl = { stage: 'start', kind, order: [], pos: 0, holding: null, target: -1, stopAfterItem: false, auto };
  event(k, { type: 'reload_started', kind });
  if (k.ctx.gilded?.valet && k.fam.rFillAll) {
    startAct(w, 'valet', 0.2);
    cue(w, k, 'valet');
    return;
  }
  if (w.open) {
    w.rl.stage = 'resumed';
    k.fam.rOpened?.(w, k);
    nextItem(w, k);
    return;
  }
  startAct(w, 'reload_start', k.fam.rStartDur ? k.fam.rStartDur(w, k) : startS(k.def, k.mods));
  cue(w, k, 'action_open');
}

export function toReloadEnd(w: WeaponState, k: K): void {
  if (w.rl) w.rl.stage = 'end';
  startAct(w, 'reload_end', k.fam.rEndDur ? k.fam.rEndDur(w, k) : endS(k.def, k.mods));
}

export function nextItem(w: WeaponState, k: K): void {
  const rl = w.rl!;
  if (rl.stopAfterItem || w.pendingFire) return toReloadEnd(w, k);
  const it = k.fam.rNext ? k.fam.rNext(w, k) : null;
  if (!it) return toReloadEnd(w, k);
  if (it.type !== 'eject') {
    const want = it.count ?? 1;
    const ammo = w.ammoId;
    const got = ammo ? k.supply.take(ammo, want) : 0;
    if (got <= 0) {
      cue(w, k, 'no_ammo');
      return toReloadEnd(w, k);
    }
    rl.holding = ammo;
    if (it.type === 'batch') rl.target = got;
    else rl.target = it.target;
  } else rl.target = it.target;
  rl.stage = 'item';
  startAct(w, it.type, it.dur);
}

export function finishReload(w: WeaponState, k: K, cancelled: boolean, reason?: string): void {
  w.reloading = false;
  w.rl = null;
  const e: WeaponEvent = { type: 'reload_finished', cancelled };
  if (reason) (e as { reason?: string }).reason = reason;
  event(k, e);
}

/** Complete one driver act. Returns false if the act is not a driver act. */
export function completeReloadAct(w: WeaponState, k: K): boolean {
  const rl = w.rl;
  switch (w.act) {
    case 'reload_start':
      w.open = true;
      k.fam.rOpened?.(w, k);
      nextItem(w, k);
      return true;
    case 'eject':
      k.fam.rApply?.(w, k, 'eject', rl ? rl.target : -1, null);
      cue(w, k, 'eject');
      nextItem(w, k);
      return true;
    case 'insert':
    case 'batch': {
      const ammo = rl?.holding ?? w.ammoId;
      const n = w.act === 'batch' ? rl?.target ?? 0 : 1;
      k.fam.rApply?.(w, k, w.act as 'insert' | 'batch', rl ? rl.target : -1, ammo);
      if (rl) rl.holding = null;
      cue(w, k, 'insert');
      event(k, { type: 'round_loaded', count: n, ammoId: ammo ?? '' });
      nextItem(w, k);
      return true;
    }
    case 'reload_end':
      w.open = false;
      cue(w, k, 'action_close');
      rest(w);
      k.fam.rClosed?.(w, k);
      finishReload(w, k, false);
      return true;
    case 'valet':
      k.fam.rFillAll?.(w, k);
      w.open = false;
      k.out.valetConsumed = true;
      rest(w);
      k.fam.rClosed?.(w, k);
      finishReload(w, k, false);
      return true;
  }
  return false;
}

/** Fire pressed during an insert-loop reload: the commit rule (D.1). */
export function fireDuringReload(w: WeaponState, k: K): void {
  consumeFire(w);
  w.pendingFire = true;
  const rl = w.rl;
  const commit = k.fam.rCommit ? k.fam.rCommit(w, k) : commitFrac(k.def);
  switch (w.act) {
    case 'reload_start':
    case 'eject':
      toReloadEnd(w, k);
      break;
    case 'insert':
    case 'batch':
      if (progress(w) < commit) {
        if (rl?.holding) k.supply.give(rl.holding, w.act === 'batch' ? rl.target : 1);
        if (rl) rl.holding = null;
        toReloadEnd(w, k);
      } else if (rl) rl.stopAfterItem = true;
      break;
    default:
      break;
  }
}

/** Swap, sprint, quick melee, mount: cancel the reload now. Inserted rounds stay; the action stays open. */
export function cancelReload(w: WeaponState, k: K, reason: string): void {
  if (!w.reloading) return;
  const rl = w.rl;
  const commit = k.fam.rCommit ? k.fam.rCommit(w, k) : commitFrac(k.def);
  if ((w.act === 'insert' || w.act === 'batch') && rl?.holding) {
    if (progress(w) >= commit) {
      k.fam.rApply?.(w, k, w.act, rl.target, rl.holding);
      event(k, { type: 'round_loaded', count: w.act === 'batch' ? rl.target : 1, ammoId: rl.holding });
    } else k.supply.give(rl.holding, w.act === 'batch' ? rl.target : 1);
    rl.holding = null;
  }
  if (w.act === 'reload_start') w.open = progress(w) >= 0.5 ? true : w.open;
  if (w.act === 'reload_end') {
    // closing is quick and physical: finish it
    w.open = false;
    rest(w);
    k.fam.rClosed?.(w, k);
    w.pendingFire = false;
    finishReload(w, k, true, reason);
    return;
  }
  if (w.act === 'valet') {
    k.fam.rFillAll?.(w, k);
    w.open = false;
    k.out.valetConsumed = true;
  }
  rest(w);
  w.pendingFire = false;
  finishReload(w, k, true, reason);
}

/**
 * An open action left from an interrupted reload: reload resumes (no start_s), fire closes it (end_s) and shoots.
 * Returns true if it acted.
 */
export function openActionReact(w: WeaponState, k: K): boolean {
  if (!w.open || w.reloading || !isIdle(w)) return false;
  if (wantReload(w) && k.fam.canReload(w, k)) {
    k.fam.startReload(w, k, false);
    return true;
  }
  if (wantFire(w) && canShoot(w, k)) {
    consumeFire(w);
    w.pendingFire = true;
    w.reloading = true;
    w.rl = { stage: 'end', kind: 'close', order: [], pos: 0, holding: null, target: -1, stopAfterItem: true, auto: false };
    toReloadEnd(w, k);
    return true;
  }
  return false;
}

export { defaultEnv };
