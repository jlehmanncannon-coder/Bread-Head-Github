/**
 * A weapon instance as plain, JSON-serialisable data. One per physical gun the actor owns.
 * stepWeapon() mutates it in place; JSON.parse(JSON.stringify(w)) round-trips at any moment,
 * including mid-reload, mid-cycle and mid-draw.
 */
import type { Catalog, WeaponDef, WeaponMods } from './types';
import { a0 } from './types';

/** L live, S spent (fired case still in the chamber), E empty. */
export type RoundState = 'L' | 'S' | 'E';

export interface Chamber {
  r: RoundState;
  /** Ammo id of the cartridge in the chamber (live or spent), null when empty. */
  a: string | null;
}

export type CarryPhase = 'holstered' | 'drawing' | 'ready' | 'holstering';

/** Reload bookkeeping (generic insert loop, D.1). */
export interface ReloadState {
  /** 'start' | 'item' | 'end' | 'post' */
  stage: string;
  /** Kind label for events: 'gate', 'eject_all', 'tube', 'break', 'block', 'mag', 'cylinder_swap', 'tube_swap', 'muzzle', 'secondary', 'hopper' ... */
  kind: string;
  /** Chamber/barrel order for slot-based guns. */
  order: number[];
  pos: number;
  /** Round taken from the supply for the insert in progress (returned on abort). */
  holding: string | null;
  /** Current item target index (chamber) or -1 for tube. */
  target: number;
  /** Finish the current item then close (commit rule passed). */
  stopAfterItem: boolean;
  /** Started automatically (empty gun); muzzleloader keeps loading without a held key. */
  auto: boolean;
}

export interface WeaponState {
  v: 1;
  defId: string;
  /** Ammo type selected for the next rounds loaded (T / hold-reload cycles it). */
  ammoId: string | null;
  mods: WeaponMods;
  /** Fitted part ids (informational; mods is what the rules read). */
  parts: string[];
  condition: number;
  /** Action-time clock (seconds). */
  clock: number;
  seq: number;

  carry: CarryPhase;
  carryT: number;
  carryDur: number;
  /** Quick draw armed: fire was pressed to draw. */
  drawFire: boolean;
  /** Seconds holstered continuously (spare cylinder / tube / block refills). */
  holsteredFor: number;

  act: string;
  actT: number;
  actDur: number;

  chambers: Chamber[];
  idx: number;
  tube: string[];
  /** 0 down, 0.5 half-cock, 1 cocked. Per gun; break actions use cocked[] instead. */
  hammer: number;
  cocked: boolean[];
  /** Gate, breech, sleeve or action open (persists across swaps, D.1). */
  open: boolean;
  needsCycle: boolean;
  jammed: boolean;

  reloading: boolean;
  rl: ReloadState | null;
  pendingFire: boolean;
  pendingFlags: { slam?: boolean; drawFire?: boolean };
  fireBufUntil: number;
  reloadBufUntil: number;
  /** Fire has been held continuously since the last shot (slam-fire, hold-repeat). */
  heldSinceShot: boolean;
  /** Fire was released since the last shot (bolt cycle-on-release, semi-auto reset). */
  releasedSinceShot: boolean;
  prevFire: boolean;
  prevAlt: boolean;
  prevReload: boolean;

  bloom: number;
  bloomHold: number;
  sprintLock: number;
  wasSprinting: boolean;
  /** Hang-fire in progress: the shot spec waits here (serialisable). */
  hang: HangSpec | null;

  // ---- family extras (present only where used) ----
  fanning?: boolean;
  /** Grapeshot shot barrel. */
  sec?: { active: boolean; ch: Chamber };
  /** Spare cylinders / preloaded tubes: rounds in each. */
  spares?: number[];
  spareAmmo?: string | null;
  /** Loading block loaded (Swingside / Break-Top with mag_loading_block). */
  blockLoaded?: boolean;
  cutoff?: boolean;
  setTrigger?: boolean;
  /** Recent shot times (Front-Loader hot barrel); hotUntil 1 while the barrel is hot. */
  shotTimes?: number[];
  hotUntil?: number;
  /** Scope pull-back remaining (tube scope slides forward each shot). */
  pullback?: number;
  bow?: { f: number; t: number; fullT: number; holdT: number };
  thrown?: { f: number; t: number; fuse: number; lit: boolean; sputtered: boolean };
  melee?: { chain: number; heavy: boolean; phase: string; queued: '' | 'light' | 'heavy'; quick: boolean };
  lasso?: { stage: string; t: number; target: string | null; pulled: boolean };
  crank?: { rate: number; phase: number; heat: number; taps: number[]; drumming: boolean; spinning: boolean; turns: number };
  muzzle?: { phase: number; paused: boolean };
}

export interface HangSpec {
  ammoId: string;
  secondary: boolean;
  extraSpreadDeg: number;
  kickMult: number;
  flags: Record<string, unknown>;
  wearMult: number;
  pelletsMult: number;
}

export interface CreateWeaponOptions {
  ammoId?: string | null;
  mods?: WeaponMods;
  parts?: string[];
  condition?: number;
  /** Start loaded (default true). */
  loaded?: boolean;
  /** Start drawn and ready (default false: holstered). */
  drawn?: boolean;
}

export function capacityOf(def: WeaponDef, mods: WeaponMods): number {
  return Math.max(0, def.capacity + a0(mods.capacity_add));
}

/** Which ammunition layout a family uses. */
export function layoutOf(def: WeaponDef): 'cylinder' | 'barrels' | 'tube' | 'single' | 'none' {
  switch (def.action_type) {
    case 'single_action_revolver':
    case 'double_action_revolver':
      return 'cylinder';
    case 'break_action':
    case 'break_action_pistol':
      return 'barrels';
    case 'lever':
    case 'pump':
    case 'bolt':
    case 'semi_auto_pistol':
    case 'crank_gun':
      return 'tube';
    case 'single_shot_block':
    case 'muzzleloader':
    case 'bow':
    case 'thrown':
      return 'single';
    default:
      return 'none';
  }
}

export function createWeapon(cat: Catalog, defId: string, opts: CreateWeaponOptions = {}): WeaponState {
  const def = cat.weapons[defId];
  if (!def) throw new Error(`unknown weapon '${defId}'`);
  const mods = opts.mods ?? {};
  const ammoId = opts.ammoId !== undefined ? opts.ammoId : def.default_ammo_id;
  const loaded = opts.loaded ?? true;
  const w: WeaponState = {
    v: 1,
    defId,
    ammoId,
    mods,
    parts: opts.parts ?? [],
    condition: opts.condition ?? 100,
    clock: 0,
    seq: 0,
    carry: opts.drawn ? 'ready' : 'holstered',
    carryT: 0,
    carryDur: 0,
    drawFire: false,
    holsteredFor: 0,
    act: 'idle',
    actT: 0,
    actDur: -1,
    chambers: [],
    idx: 0,
    tube: [],
    hammer: 0,
    cocked: [],
    open: false,
    needsCycle: false,
    jammed: false,
    reloading: false,
    rl: null,
    pendingFire: false,
    pendingFlags: {},
    fireBufUntil: -1,
    reloadBufUntil: -1,
    heldSinceShot: false,
    releasedSinceShot: true,
    prevFire: false,
    prevAlt: false,
    prevReload: false,
    bloom: 0,
    bloomHold: 0,
    sprintLock: 0,
    wasSprinting: false,
    hang: null,
  };
  const cap = capacityOf(def, mods);
  const live = (): Chamber => ({ r: loaded && ammoId ? 'L' : 'E', a: loaded && ammoId ? ammoId : null });
  switch (layoutOf(def)) {
    case 'cylinder':
      w.chambers = Array.from({ length: cap }, live);
      w.hammer = def.action_type === 'single_action_revolver' ? 1 : 0;
      if (mods.cylinder_swap) {
        w.spares = Array.from({ length: Math.max(1, a0(mods.spare_cylinders)) }, () => (loaded ? cap : 0));
        w.spareAmmo = ammoId;
      }
      if (mods.batch_insert) w.blockLoaded = loaded;
      if (def.secondary) {
        const s = def.secondary;
        w.sec = { active: false, ch: { r: loaded ? 'L' : 'E', a: loaded ? s.default_ammo_id : null } };
      }
      break;
    case 'barrels':
      w.chambers = Array.from({ length: cap }, live);
      w.cocked = Array.from({ length: cap }, () => true);
      w.hammer = 1;
      break;
    case 'tube':
      w.chambers = [def.action_type === 'crank_gun' ? { r: 'E', a: null } : live()];
      // capacity = magazine/tube/hopper; a topped-up gun also has one in the chamber (L.2: chamber excluded).
      w.tube = loaded && ammoId ? Array.from({ length: cap }, () => ammoId) : [];
      w.hammer = 1;
      if (def.preloaded_tubes_max !== undefined) {
        const n = def.preloaded_tubes_max + a0(mods.preloaded_tubes_add);
        w.spares = Array.from({ length: n }, () => (loaded ? cap : 0));
        w.spareAmmo = ammoId;
      }
      if (def.tags.includes('lever') || def.action_type === 'pump' || def.action_type === 'bolt') w.cutoff = false;
      if (def.action_type === 'crank_gun') w.crank = { rate: 0, phase: 0, heat: 0, taps: [], drumming: false, spinning: false, turns: 0 };
      break;
    case 'single':
      w.chambers = [live()];
      w.hammer = 1;
      if (def.action_type === 'muzzleloader') w.muzzle = { phase: loaded ? 4 : 0, paused: false };
      if (def.action_type === 'bow') w.bow = { f: 0, t: 0, fullT: 0, holdT: 0 };
      if (def.action_type === 'thrown') w.thrown = { f: 0, t: 0, fuse: def.thrown?.fuse_s ?? 0, lit: false, sputtered: false };
      break;
    case 'none':
      if (def.action_type === 'melee') w.melee = { chain: 0, heavy: false, phase: 'idle', queued: '', quick: false };
      if (def.action_type === 'lasso') w.lasso = { stage: 'ready', t: 0, target: null, pulled: false };
      break;
  }
  if (def.action_type === 'crank_gun') w.carry = opts.drawn ? 'ready' : 'holstered';
  return w;
}

/** Live rounds in the gun (chambers + tube + secondary). */
export function roundsInGun(w: WeaponState): number {
  let n = w.tube.length;
  for (const c of w.chambers) if (c.r === 'L') n++;
  return n;
}

export function cloneWeapon(w: WeaponState): WeaponState {
  return JSON.parse(JSON.stringify(w)) as WeaponState;
}
