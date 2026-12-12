/**
 * Public commands on a horse. Every function is pure: it takes a HorseState and returns a new one plus a result.
 */
import type { EventBus, Vec3 } from '../core';
import type { HorseState } from './state';
import type { HorseContext } from './types';
import type { HorseStats } from './ports';
import { neutralTack, type TackEffects } from './tack';
import { derive, vetBill, type Derived } from './derive';
import { HORSE_TUNABLES, type HorseTunables } from './tunables';
import { cloneHorse } from './step';
import * as bond from './bond';
import * as brain from './brain';
import * as mount from './mount';
import { emitCues } from './events';
import type { HorseCue } from './types';

export interface ApiCtx {
  stats: HorseStats;
  tack?: TackEffects;
  tunables?: HorseTunables;
  gameTime: number;
  bus?: EventBus;
}

function prep(h: HorseState, c: ApiCtx): { s: HorseState; tack: TackEffects; tun: HorseTunables; d: Derived; cues: HorseCue[]; up: (a: number, b: number) => void } {
  const s = cloneHorse(h);
  const tack = c.tack ?? neutralTack();
  const tun = c.tunables ?? HORSE_TUNABLES;
  const d = derive(c.stats, tack, s.care, s.bond.level, tun);
  const cues: HorseCue[] = [];
  return { s, tack, tun, d, cues, up: (a, b) => cues.push({ type: 'bond_level_up', from: a, to: b }) };
}

function tended(c: ApiCtx, id: string, action: string): void {
  c.bus?.emit('horse.care', { uid: id, action });
}

/** Derived values for the HUD, fitting screen and other systems. */
export function horseDerived(h: HorseState, c: ApiCtx): Derived {
  return derive(c.stats, c.tack ?? neutralTack(), h.care, h.bond.level, c.tunables ?? HORSE_TUNABLES);
}

// ---- brain commands -------------------------------------------------------------------------------

export function whistleHorse(h: HorseState, ctx: HorseContext): { state: HorseState; outcome: brain.WhistleOutcome } {
  const s = cloneHorse(h);
  const tun = ctx.tunables ?? HORSE_TUNABLES;
  const d = derive(ctx.stats, ctx.tack ?? neutralTack(), s.care, s.bond.level, tun);
  const outcome = brain.whistle(s, ctx, d, tun);
  if (outcome.result !== 'cooldown') ctx.bus?.emit('horse.whistle_answered', { uid: s.id, result: outcome.result, arrivalS: outcome.arrivalS });
  return { state: s, outcome };
}

export function followPlayer(h: HorseState): { state: HorseState; ok: boolean } {
  const s = cloneHorse(h);
  return { state: s, ok: brain.startFollow(s) };
}

export function leadHorse(h: HorseState, on: boolean): { state: HorseState; ok: boolean } {
  const s = cloneHorse(h);
  return { state: s, ok: brain.leadByRein(s, on) };
}

export function hitchHorse(h: HorseState, post: Vec3): { state: HorseState; ok: boolean } {
  const s = cloneHorse(h);
  return { state: s, ok: brain.hitch(s, post) };
}

export function unhitchHorse(h: HorseState): { state: HorseState; ok: boolean } {
  const s = cloneHorse(h);
  return { state: s, ok: brain.unhitch(s) };
}

// ---- mount ------------------------------------------------------------------------------------------

export function mountHorse(h: HorseState, rider: mount.RiderApproach, c: ApiCtx, riderMassKg = 80): { state: HorseState; result: mount.MountResult } {
  const { s, tack, tun, d } = prep(h, c);
  const result = mount.chooseMount(s, rider, c.stats, tack, d, tun);
  if (result.ok) mount.beginMount(s, result, riderMassKg);
  return { state: s, result };
}

export function dismountHorse(h: HorseState, kind: mount.DismountKind, combatActive: boolean, cameraYaw: number, c: ApiCtx): { state: HorseState; result: mount.DismountResult } {
  const { s, tun, d } = prep(h, c);
  const result = mount.chooseDismount(s, kind, combatActive, cameraYaw, d, tun);
  if (result.ok) mount.beginDismount(s, result);
  return { state: s, result };
}

export function transferLeap(h: HorseState, targetSpeed: number, gapM: number, c: ApiCtx): { state: HorseState; result: mount.DismountResult } {
  const { s, tun } = prep(h, c);
  const result = mount.canTransfer(s, targetSpeed, gapM, tun);
  if (result.ok) mount.beginDismount(s, result);
  return { state: s, result };
}

/** The thrown rider is back on their feet (the client calls this when its ragdoll recovery finishes). */
export function riderRecovered(h: HorseState): HorseState {
  const s = cloneHorse(h);
  if (s.rider.phase === 'thrown') s.rider.phase = 'none';
  return s;
}

// ---- care and bond ----------------------------------------------------------------------------------

export function feedHorse(h: HorseState, itemId: string, c: ApiCtx): { state: HorseState; result: bond.CareResult } {
  const { s, tack, tun, d, cues, up } = prep(h, c);
  const result = bond.feed(s, itemId, c.stats, tack, c.gameTime, d.sMax, d.hpMax, tun, up);
  emitCues(c.bus, s.id, cues);
  if (result.ok) tended(c, s.id, 'feed');
  return { state: s, result };
}

export function brushHorse(h: HorseState, quality: number, c: ApiCtx): { state: HorseState; result: bond.CareResult } {
  const { s, tack, tun, cues, up } = prep(h, c);
  const result = bond.brush(s, quality, c.stats, tack, c.gameTime, tun, up);
  emitCues(c.bus, s.id, cues);
  tended(c, s.id, 'brush');
  return { state: s, result };
}

export function pickHorseHooves(h: HorseState, c: ApiCtx): { state: HorseState; result: bond.CareResult } {
  const { s, tack, tun, cues, up } = prep(h, c);
  const result = bond.pickHooves(s, c.stats, tack, c.gameTime, tun, up);
  emitCues(c.bus, s.id, cues);
  tended(c, s.id, 'hoof_pick');
  return { state: s, result };
}

export function patHorse(h: HorseState, c: ApiCtx): { state: HorseState; result: bond.CareResult } {
  const { s, tack, tun, cues, up } = prep(h, c);
  const result = bond.pat(s, c.stats, tack, c.gameTime, tun, up);
  emitCues(c.bus, s.id, cues);
  return { state: s, result };
}

/** Bond XP from events the horse module does not see itself (races, foaling, taming, dangerous events survived). */
export function awardBondXp(h: HorseState, source: bond.BondSource, c: ApiCtx, baseXp?: number): { state: HorseState; xp: number } {
  const { s, tack, tun, cues, up } = prep(h, c);
  const table: Partial<Record<bond.BondSource, number>> = { race: tun.bond.raceXp, foal: tun.bond.foalXp, danger: tun.bond.dangerXp, region: tun.bond.regionXp, release_watched: 10 };
  const xp = bond.awardBond(s, source, baseXp ?? table[source] ?? 0, c.stats, tack, c.gameTime, cues, tun, up);
  emitCues(c.bus, s.id, cues);
  return { state: s, xp };
}

export function abuseHorse(h: HorseState, reason: string, xpLoss: number, c: ApiCtx): { state: HorseState; from: number; to: number } {
  const { s, tun } = prep(h, c);
  const r = bond.abuse(s, xpLoss, tun);
  c.bus?.emit('horse.abused', { uid: s.id, reason, xpLost: xpLoss });
  return { state: s, ...r };
}

export function stableHand(h: HorseState, c: ApiCtx): HorseState {
  const { s, tun } = prep(h, c);
  bond.stableHandCare(s, c.gameTime, tun);
  return s;
}

export function vetHealHorse(h: HorseState, c: ApiCtx): { state: HorseState; priceUsd: number } {
  const { s, d } = prep(h, c);
  const price = bond.vetHeal(s, d.hpMax, c.stats.market_value_usd ?? 100);
  return { state: s, priceUsd: price };
}

// ---- downed and revival (§d.8) -----------------------------------------------------------------------

/** Get-Up Tonic during the downed window: restores 40% HP. */
export function reviveWithTonic(h: HorseState, c: ApiCtx): { state: HorseState; ok: boolean } {
  const { s, tun, d } = prep(h, c);
  if (s.brain.mode !== 'downed') return { state: s, ok: false };
  s.hp = d.hpMax * tun.downed.tonicHpFrac;
  s.stamina = Math.min(d.sMax, s.stamina + 20);
  s.injuries.bleeding = false;
  brain.setMode(s, 'waiting');
  c.bus?.emit('horse.revived', { uid: s.id, hpFrac: tun.downed.tonicHpFrac });
  return { state: s, ok: true };
}

/** Vet bill to fetch a carted horse at once: 5% of market value, $5 to $60. */
export function cartedVetBill(c: ApiCtx): number {
  return vetBill(c.stats.market_value_usd ?? 100, c.tunables ?? HORSE_TUNABLES);
}

/** Can a carted horse be fetched now (3 real minutes, or paid)? */
export function canFetchCarted(h: HorseState, paid: boolean): boolean {
  return h.brain.mode === 'carted' && (paid || h.brain.cartedT <= 0);
}

/** Bring a carted or stabled horse back (stable hand delivery): 50% HP and 0.3 energy when it was carted. No bond is lost. */
export function fetchHorse(h: HorseState, at: Vec3, heading: number, c: ApiCtx, paid = false): { state: HorseState; ok: boolean } {
  const { s, tun, d } = prep(h, c);
  if (s.brain.mode === 'carted') {
    if (!canFetchCarted(s, paid)) return { state: s, ok: false };
    s.hp = d.hpMax * tun.downed.returnHpFrac;
    s.care.energy = tun.downed.returnEnergy;
    s.injuries = bond.newInjuries();
    c.bus?.emit('horse.revived', { uid: s.id, hpFrac: tun.downed.returnHpFrac });
  } else if (s.brain.mode !== 'stabled') return { state: s, ok: false };
  s.pos = { ...at };
  s.heading = heading;
  s.velYaw = heading;
  s.speed = 0;
  brain.setMode(s, 'waiting');
  return { state: s, ok: true };
}

/** Rest at a stable or picket for game hours: energy +0.25/h, HP +5%/h stabled above 60% (§d.6). */
export function restHorse(h: HorseState, gameHours: number, stabled: boolean, c: ApiCtx): HorseState {
  const { s, tun, d, tack } = prep(h, c);
  s.care.energy = Math.min(1, s.care.energy + tun.hitchEnergyPerGameHour * gameHours * (s.care.hunger < tun.care.lowHunger ? 0.5 : 1));
  if (stabled) s.hp = Math.min(d.hpMax, s.hp + 0.05 * d.hpMax * gameHours * tack.healthRegenMult);
  if (s.injuries.lame && s.injuries.liniment) {
    s.injuries.lameRestGameS += gameHours * 3600 * tack.lamenessRecoverMult;
    if (s.injuries.lameRestGameS >= 3600) {
      s.injuries.lame = false;
      s.injuries.liniment = false;
    }
  }
  s.stamina = d.sMax;
  return s;
}

// ---- cargo and storage hooks (§i.5) ------------------------------------------------------------------

export function weaponSlotsLong(c: ApiCtx): number {
  return (c.tack ?? neutralTack()).weaponSlotsLong;
}

/** False when the horse is more than 2 m away or downed. */
export function isReachable(h: HorseState, playerPos: Vec3): boolean {
  if (h.brain.mode === 'downed' || h.brain.mode === 'dead' || h.brain.mode === 'carted' || h.brain.mode === 'stabled') return false;
  return Math.hypot(playerPos.x - h.pos.x, playerPos.z - h.pos.z) <= 2.0;
}

/** Store a long gun in a scabbard (0.6 s on the client), only within 2.0 m of the flank. */
export function storeWeapon(h: HorseState, slot: number, weaponId: string, playerPos: Vec3, c: ApiCtx): { state: HorseState; ok: boolean; reason?: string } {
  const s = cloneHorse(h);
  const slots = weaponSlotsLong(c);
  if (!isReachable(s, playerPos)) return { state: s, ok: false, reason: 'unreachable' };
  if (slot < 0 || slot >= slots) return { state: s, ok: false, reason: 'no_slot' };
  while (s.cargo.longGuns.length < slots) s.cargo.longGuns.push(null);
  if (s.cargo.longGuns[slot]) return { state: s, ok: false, reason: 'occupied' };
  s.cargo.longGuns[slot] = weaponId;
  return { state: s, ok: true };
}

export function takeWeapon(h: HorseState, slot: number, playerPos: Vec3): { state: HorseState; weaponId: string | null } {
  const s = cloneHorse(h);
  if (!isReachable(s, playerPos)) return { state: s, weaponId: null };
  const id = s.cargo.longGuns[slot] ?? null;
  if (id) s.cargo.longGuns[slot] = null;
  return { state: s, weaponId: id };
}

/** Stow a hogtied body or carcass across the saddle (systems R-M5 `stow_body`). Counts in the load. */
export function stowBody(h: HorseState, id: string, massKg: number, playerPos: Vec3): { state: HorseState; ok: boolean } {
  const s = cloneHorse(h);
  if (!isReachable(s, playerPos) || s.cargo.stowed) return { state: s, ok: false };
  s.cargo.stowed = { id, massKg };
  return { state: s, ok: true };
}

export function unstowBody(h: HorseState): { state: HorseState; body: { id: string; massKg: number } | null } {
  const s = cloneHorse(h);
  const body = s.cargo.stowed;
  s.cargo.stowed = null;
  return { state: s, body };
}

export function setInventoryMass(h: HorseState, kg: number): HorseState {
  const s = cloneHorse(h);
  s.cargo.inventoryKg = Math.max(0, kg);
  return s;
}

/** Load in kg (rider, kit, bags, stowed body) and the load stamina multiplier (§b.5). */
export function loadInfo(h: HorseState, c: ApiCtx): { loadKg: number; carryKg: number; loadMult: number } {
  const tack = c.tack ?? neutralTack();
  const tun = c.tunables ?? HORSE_TUNABLES;
  const d = derive(c.stats, tack, h.care, h.bond.level, tun);
  const loadKg = (h.rider.phase === 'mounted' ? h.rider.riderMassKg : 0) + tack.massKg + h.cargo.inventoryKg + (h.cargo.stowed?.massKg ?? 0);
  return { loadKg, carryKg: d.carryKg, loadMult: 1 + tun.stamina.loadPer * Math.max(0, loadKg / d.carryKg - tun.stamina.loadFree) };
}

/**
 * Distinctiveness 0..1 for the law system's description match (systems §8.4): how memorable this horse is to a
 * witness. Rare coat (rarity bits), refined tack with a Cover leak tag, a glossy show coat and sheen add to it.
 */
export function distinctiveness(h: HorseState, c: ApiCtx): number {
  const tack = c.tack ?? neutralTack();
  const bits = c.stats.coat_rarity_bits ?? 2;
  let x = 0.15 + 0.06 * Math.min(bits, 10);
  x += 0.1 * Math.min(2, tack.coverLeakTags.length);
  if (bond.isGlossy(h.care, c.gameTime)) x += 0.05;
  if (c.stats.height_m >= 1.75 || c.stats.height_m <= 1.1) x += 0.1;
  return Math.max(0, Math.min(1, x));
}

// ---- systems hooks (docs/INTERFACES.md: shine, value_c, cargo_slots, bond_resist, reins_grabbed, board_at, on_rider_respawn)

/** `shine` 0..1 (§f, DECISIONS D31): (0.35 + 0.65 × metallic) × cleanliness / 100, × 1.1 while Glossy, cap 1. */
export function shine(h: HorseState, c: ApiCtx): number {
  const metallic = c.stats.coat_finish === 'metallic' ? 1 : 0;
  let x = ((0.35 + 0.65 * metallic) * h.care.cleanliness) / 100;
  if (bond.isGlossy(h.care, c.gameTime)) x *= 1.1;
  return Math.max(0, Math.min(1, x));
}

/** Market value in integer cents (INTERFACES: money is `_c` in code). */
export function valueC(c: ApiCtx): number {
  return Math.round((c.stats.market_value_usd ?? 0) * 100);
}

/** Extra inventory slots the horse's saddlebags add (systems inventory `cargo_slots`). */
export function cargoSlots(c: ApiCtx): number {
  return (c.tack ?? neutralTack()).inventorySlots;
}

/**
 * `bond_resist` 0..1 for the agency Roper's pull-off chance (systems §1171): throw resist R / 30 (rear severity),
 * so a rider the horse would keep seated on a rear (R ≥ 30) is never pulled off. systems multiplies its chance by (1 − bond_resist).
 */
export function bondResist(h: HorseState, c: ApiCtx): number {
  const tun = c.tunables ?? HORSE_TUNABLES;
  const tack = c.tack ?? neutralTack();
  const R = tack.throwResistAdd + tun.rider.throwResistPerBond * h.bond.level;
  return Math.max(0, Math.min(1, R / tun.rider.rearSeverity));
}

export function horseFlags(h: HorseState): string[] {
  const f: string[] = [];
  if (h.brain.mode === 'downed') f.push('downed');
  if (h.brain.mode === 'carted') f.push('carted');
  if (h.brain.mode === 'stabled') f.push('stabled');
  if (h.brain.mode === 'hitched') f.push('hitched');
  if (h.injuries.lame) f.push('lame');
  if (h.injuries.bleeding) f.push('bleeding');
  if (h.cargo.stowed) f.push('body_stowed');
  if (h.boardedAt) f.push('boarded');
  return f;
}

/** The `horse.state` payload; emit it on change or at a low rate (the client decides when). */
export function horseStatePayload(h: HorseState, c: ApiCtx): {
  uid: string; hp: number; stamina: number; winded: boolean; shine: number; coat_id: string | null; distinctiveness: number; value_c: number; flags: string[];
} {
  return {
    uid: h.id,
    hp: h.hp,
    stamina: h.stamina,
    winded: h.windedT > 0,
    shine: shine(h, c),
    coat_id: c.stats.coat_id ?? null,
    distinctiveness: distinctiveness(h, c),
    value_c: valueC(c),
    flags: horseFlags(h),
  };
}

export function emitHorseState(h: HorseState, c: ApiCtx): void {
  c.bus?.emit('horse.state', horseStatePayload(h, c));
}

/**
 * An agency agent grabs the reins (AI §1092): the horse is brought to a stop and held (no injury, no fear spike
 * beyond a startle). The hold lasts `holdS` seconds; the rider stays seated (getting pulled off is the lasso's rule).
 */
export function reinsGrabbed(h: HorseState, agentId: string, holdS = 2.0): HorseState {
  const s = cloneHorse(h);
  s.cruise = false;
  s.action = { kind: 'refuse', t: 0, dur: holdS };
  s.heldBy = agentId;
  return s;
}

/** Bolas tangle the legs: the horse stops, no injury (AI §1092). */
export function legsTangled(h: HorseState, holdS = 3.0): HorseState {
  const s = cloneHorse(h);
  s.cruise = false;
  s.action = { kind: 'stagger', t: 0, dur: holdS };
  s.speed = Math.min(s.speed, 2);
  return s;
}

/** Board the horse at a stable (systems §1307: the agency boards it free after a capture). Nothing is lost. */
export function boardAt(h: HorseState, stableId: string, paidBy: string): HorseState {
  const s = cloneHorse(h);
  if (s.rider.phase !== 'none') s.rider.phase = 'none';
  brain.setMode(s, 'stabled');
  s.boardedAt = { stableId, paidBy };
  s.speed = 0;
  return s;
}

/**
 * The rider respawned at `pos` (systems §326): an alive horse waits where it is if the whistle could reach it from
 * there, otherwise it is boarded at `nearestStableId` (the client resolves the stable).
 */
export function onRiderRespawn(h: HorseState, pos: Vec3, nearestStableId: string, c: ApiCtx): HorseState {
  const tun = c.tunables ?? HORSE_TUNABLES;
  const m = h.brain.mode;
  if (m === 'downed' || m === 'carted' || m === 'stabled' || m === 'dead') return cloneHorse(h);
  const dist = Math.hypot(pos.x - h.pos.x, pos.z - h.pos.z);
  if (dist <= brain.recallRange(h.bond.level, tun)) {
    const s = cloneHorse(h);
    if (s.rider.phase !== 'none') s.rider.phase = 'none';
    if (m === 'ridden' || m === 'returning' || m === 'called' || m === 'following' || m === 'led' || m === 'sheltering' || m === 'fleeing') brain.setMode(s, 'waiting');
    return s;
  }
  return boardAt(h, nearestStableId, 'player');
}
