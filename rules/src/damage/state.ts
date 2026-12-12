/**
 * Per-figure damage state (humans, horses, animals) and the rules that change it (C.1–C.6, D.12, D.13).
 * State is plain serialisable data. Randomness comes from the Rng the caller passes in.
 */
import type { EffectSink, EventBus, Rng, Vec3 } from '../core';
import { baseImpactDamage, blastDamageAt, zoneMultiplier, type ImpactDamageInput } from './formula';
import type { DamageSource, ZoneEffectKind } from './events';
import './events';
import {
  ARM_DROP_CHANCE,
  ARM_DROP_MIN_DAMAGE,
  ARM_WING_MIN_DAMAGE,
  ARM_WING_S,
  ARM_WING_SPREAD_MULT,
  BLEED_HP_PER_S,
  BLEED_MAX_STACKS,
  BLEED_S,
  BOSS_PLATE_HP,
  COAT_TORSO_ARMOUR_MULT,
  DOWNED_OVERFLOW_MAX,
  DOWNED_S,
  DOWNED_SURRENDER_CHANCE,
  FLINCH_AIM_ERROR_DEG,
  FLINCH_S,
  HAT_STOP_S,
  HORSE_BUCK_MIN_DAMAGE,
  HORSE_BUCK_THROW_CHANCE,
  HORSE_FALL_LEG_DAMAGE,
  HORSE_HP,
  HORSE_REIN_PANIC_S,
  KNEEL_S,
  KNOCKBACK_M_PER_NS,
  LIMP_MIN_DAMAGE,
  LIMP_S,
  LIMP_SPEED_MULT,
  MELEE_BLOCK_MULT,
  MORALE,
  NONLETHAL_KNOCKDOWN_HP,
  NONLETHAL_KNOCKDOWN_S,
  NPC_BODY_HIT_CAP_VS_PLAYER,
  NPC_HP,
  PLAYER_HP,
  SELF_BLAST_FRACTION,
  STAGGER_BASE_S,
  STAGGER_CAP_S,
  STAGGER_MIN_DAMAGE,
  STAGGER_PER_DAMAGE_S,
  TROUSERS_STUN_S,
  type AnimalSize,
} from './tuning';
import { zoneInfo, type RigKind, type ZoneClass, type ZoneInfo } from './zones';

/* ------------------------------------------------------------------ profiles */

/** Static description of what kind of figure this is. Plain data. */
export interface DamageProfile {
  kind: RigKind;
  maxHp: number;
  isPlayer?: boolean;
  /** C.3: bandits yes, bosses no, the player no. */
  allowsDowned?: boolean;
  /** C.1: bounty hunter's coat 0.9 on torso hits. */
  torsoArmourMult?: number;
  /** C.1: boss armour plates (80 HP each) that absorb torso hits until gone. */
  plates?: number;
  animalSize?: AnimalSize;
  hasHat?: boolean;
  holdsWeapon?: boolean;
}

export const PROFILES = {
  player: { kind: 'human', maxHp: PLAYER_HP, isPlayer: true, allowsDowned: false, hasHat: true, holdsWeapon: true },
  thug: { kind: 'human', maxHp: NPC_HP.thug, allowsDowned: true, hasHat: true, holdsWeapon: true },
  outlaw: { kind: 'human', maxHp: NPC_HP.outlaw, allowsDowned: true, hasHat: true, holdsWeapon: true },
  plunkett_agent: { kind: 'human', maxHp: NPC_HP.plunkett_agent, allowsDowned: true, hasHat: true, holdsWeapon: true },
  lawman: { kind: 'human', maxHp: NPC_HP.lawman, allowsDowned: true, hasHat: true, holdsWeapon: true },
  bounty_hunter: { kind: 'human', maxHp: NPC_HP.bounty_hunter, allowsDowned: true, torsoArmourMult: COAT_TORSO_ARMOUR_MULT, hasHat: true, holdsWeapon: true },
  boss: { kind: 'human', maxHp: NPC_HP.boss, allowsDowned: false, plates: 4, hasHat: true, holdsWeapon: true },
  horse: { kind: 'horse', maxHp: HORSE_HP, allowsDowned: false },
  small_game: { kind: 'animal', maxHp: 10, animalSize: 'small' },
  medium_game: { kind: 'animal', maxHp: 90, animalSize: 'medium' },
  large_game: { kind: 'animal', maxHp: 600, animalSize: 'large' },
} as const satisfies Record<string, DamageProfile>;

/* ------------------------------------------------------------------ state */

export type LifeStatus = 'alive' | 'downed' | 'dead';

/** One recorded hit on an animal, for the hunting module (C.5 clean-kill and pelt inputs). */
export interface AnimalHitRecord {
  zone: string;
  energyJ: number;
  ammoId: string | null;
  pellet: boolean;
  damage: number;
  /** Shot id (pellets of one shot share it), -1 if unknown. */
  shotId: number;
}

export interface FigureDamageState {
  id: number;
  kind: RigKind;
  maxHp: number;
  hp: number;
  isPlayer: boolean;
  allowsDowned: boolean;
  torsoArmourMult: number;
  animalSize: AnimalSize | null;
  status: LifeStatus;
  /** Seconds left in the downed state before death (C.3). */
  downedS: number;
  surrendered: boolean;
  hogtied: boolean;
  /** 0..100 (C.3 morale table). */
  morale: number;
  /** Seconds left on each bleed stack (max 3). */
  bleeds: number[];
  flinchS: number;
  /** Cannot fire while > 0. */
  staggerS: number;
  armWingS: number;
  limpS: number;
  kneelS: number;
  crawlOnly: boolean;
  /** Stopped in place (hat chase pause, trousers, chandelier). */
  stunS: number;
  /** Nonlethal knockdown or knockout. */
  knockdownS: number;
  /** Horse: reins cut panic. */
  panicS: number;
  hatOn: boolean;
  holdsWeapon: boolean;
  trousersDown: boolean;
  /** Remaining HP of each armour plate. */
  plates: number[];
  hits: number;
  lastSourceId: number;
  killedBy: number;
  animalHits: AnimalHitRecord[];
}

export function createDamageState(id: number, profile: DamageProfile, hp?: number): FigureDamageState {
  return {
    id,
    kind: profile.kind,
    maxHp: profile.maxHp,
    hp: hp ?? profile.maxHp,
    isPlayer: profile.isPlayer ?? false,
    allowsDowned: profile.allowsDowned ?? false,
    torsoArmourMult: profile.torsoArmourMult ?? 1,
    animalSize: profile.animalSize ?? null,
    status: 'alive',
    downedS: 0,
    surrendered: false,
    hogtied: false,
    morale: MORALE.start,
    bleeds: [],
    flinchS: 0,
    staggerS: 0,
    armWingS: 0,
    limpS: 0,
    kneelS: 0,
    crawlOnly: false,
    stunS: 0,
    knockdownS: 0,
    panicS: 0,
    hatOn: profile.hasHat ?? false,
    holdsWeapon: profile.holdsWeapon ?? false,
    trousersDown: false,
    plates: Array.from({ length: profile.plates ?? 0 }, () => BOSS_PLATE_HP),
    hits: 0,
    lastSourceId: -1,
    killedBy: -1,
    animalHits: [],
  };
}

/* ------------------------------------------------------------------ inputs */

/** A projectile impact on a figure. The ballistics `projectile_hit` event payload satisfies this. */
export interface ProjectileHitInput extends ImpactDamageInput {
  zone: string;
  nonlethal: boolean;
  /** Birdshot: nonlethal to humans beyond this path length, m. */
  nonlethalBeyondM?: number;
  /** Path length travelled before the hit, m. */
  distanceM?: number;
  bleedChanceAdd?: number;
  /** Extra stagger seconds (rock salt 1.0, wax 0.5, blunt 0.6, hatchet 0.8); forces a stagger. */
  staggerAdd?: number;
  /** >= 2 knocks the hat off on any head hit too (rock salt, blunt arrows). */
  hatKnockMult?: number;
  /** Extra morale loss (wax: 10). */
  moraleHitAdd?: number;
  /** Projectile momentum at impact, N·s (stagger knockback). */
  impulseNs?: number;
  ownerId?: number;
  /** Pellets of one shot share it. */
  shotId?: number;
  ammoId?: string | null;
  weaponId?: string | null;
  point?: Vec3 | null;
  dir?: Vec3 | null;
}

export interface DamageContext {
  rng: Rng;
  bus?: EventBus;
  /** Difficulty scale on this hit: NPC_DAMAGE_SCALE[difficulty] for NPC shots at the player, 1 otherwise. */
  difficultyMult?: number;
  /** Set when an NPC hit the player: applies the 149 body-hit cap (C.1). Defaults to `state.isPlayer`. */
  npcVsPlayer?: boolean;
  /**
   * Systems owns the player's health pool (INTERFACES.md 1): when the target is the player, HP lost is also sent here
   * as a `health` Effect (negative delta). The local state still tracks HP so the rules stay self-consistent.
   */
  effects?: EffectSink;
}

export interface HitOutcome {
  damage: number;
  hpLost: number;
  zone: string | null;
  zoneClass: ZoneClass | null;
  killed: boolean;
  downed: boolean;
  headshot: boolean;
  absorbed: boolean;
  effects: ZoneEffectKind[];
}

/* ------------------------------------------------------------------ internals */

/** Read the status through a call so TypeScript does not keep a narrowing across mutations. */
function isDeadNow(s: FigureDamageState): boolean {
  return s.status === 'dead';
}

interface ApplyOpts {
  source: DamageSource;
  sourceId: number;
  zone: ZoneInfo | null;
  nonlethal: boolean;
  energyJ: number;
  ammoId: string | null;
  weaponId: string | null;
  point: Vec3 | null;
  dir: Vec3 | null;
}

function effect(s: FigureDamageState, ctx: { bus?: EventBus } | undefined, out: ZoneEffectKind[], kind: ZoneEffectKind, o: ApplyOpts, durationS = 0, moraleDelta = 0, value = 0): void {
  if (moraleDelta) s.morale = Math.max(0, Math.min(100, s.morale + moraleDelta));
  out.push(kind);
  ctx?.bus?.emit('zone_effect', {
    targetId: s.id,
    sourceId: o.sourceId,
    effect: kind,
    zone: o.zone?.id ?? null,
    durationS,
    moraleDelta,
    value,
    point: o.point,
    dir: o.dir,
  });
}

/**
 * Apply an amount of damage to HP following the C.3 downed / death / nonlethal rules.
 * Returns { hpLost, killed, downed } and emits damage_dealt.
 */
function applyAmount(s: FigureDamageState, dmg: number, o: ApplyOpts, ctx: { bus?: EventBus; rng?: Rng } | undefined, out: ZoneEffectKind[], absorbed = false): { hpLost: number; killed: boolean; downed: boolean } {
  const hpBefore = s.hp;
  let killed = false;
  let downed = false;
  const isHead = o.zone?.cls === 'head';
  if (s.status === 'dead') return { hpLost: 0, killed: false, downed: false };
  if (dmg > 0 && !absorbed) {
    if (o.nonlethal) {
      // C.3: nonlethal damage floors HP at 1; below 25 HP the target is knocked down for 6 s.
      s.hp = Math.max(Math.min(1, s.hp), s.hp - dmg);
      if (s.hp < NONLETHAL_KNOCKDOWN_HP && s.status === 'alive' && !s.isPlayer && s.knockdownS <= 0) {
        s.knockdownS = NONLETHAL_KNOCKDOWN_S;
        effect(s, ctx, out, 'knockdown', o, NONLETHAL_KNOCKDOWN_S);
      }
    } else if (s.status === 'downed') {
      s.hp = 0;
      killed = true;
    } else if (dmg >= s.hp) {
      const overflow = dmg - s.hp;
      s.hp = 0;
      if (!isHead && s.allowsDowned && overflow < DOWNED_OVERFLOW_MAX) {
        downed = true;
      } else {
        killed = true;
      }
    } else {
      s.hp -= dmg;
    }
  }
  if (killed) {
    s.status = 'dead';
    s.downedS = 0;
    s.killedBy = o.sourceId;
    s.bleeds.length = 0;
    effect(s, ctx, out, 'killed', o);
  } else if (downed) {
    s.status = 'downed';
    s.downedS = DOWNED_S;
    effect(s, ctx, out, 'downed', o, DOWNED_S);
    if (ctx?.rng && ctx.rng.chance(DOWNED_SURRENDER_CHANCE)) {
      s.surrendered = true;
      s.holdsWeapon = false;
      effect(s, ctx, out, 'surrender', o);
    }
  }
  if (o.sourceId >= 0) s.lastSourceId = o.sourceId;
  const hpLost = hpBefore - s.hp;
  if (s.isPlayer && hpLost > 0) (ctx as DamageContext | undefined)?.effects?.apply({ kind: 'health', delta: -hpLost });
  if (o.source === 'projectile' || o.source === 'melee') {
    ctx?.bus?.emit('gunplay.hit', { target: s.id, zone: o.zone?.id ?? null, damage: dmg, nonlethal: o.nonlethal, shooter: o.sourceId, weapon_id: o.weaponId });
  }
  ctx?.bus?.emit('damage_dealt', {
    targetId: s.id,
    sourceId: o.sourceId,
    source: o.source,
    zone: o.zone?.id ?? null,
    zoneClass: o.zone?.cls ?? null,
    damage: dmg,
    hpBefore,
    hpAfter: s.hp,
    killed,
    downed,
    headshot: isHead || o.zone?.cls === 'animal_head' || o.zone?.cls === 'horse_head',
    nonlethal: o.nonlethal,
    absorbed,
    energyJ: o.energyJ,
    ammoId: o.ammoId,
    weaponId: o.weaponId,
    point: o.point,
    marker: killed ? 'kill' : dmg <= 0 && !absorbed ? 'none' : isHead ? 'head' : 'body',
  });
  return { hpLost, killed, downed };
}

function trick(s: FigureDamageState, ctx: { bus?: EventBus } | undefined, kind: 'hat' | 'disarm' | 'buckle' | 'ricochet', by: number): void {
  ctx?.bus?.emit('gunplay.trick', { kind, target: s.id, by });
}

function applyStagger(s: FigureDamageState, dmg: number, staggerAdd: number, impulseNs: number, o: ApplyOpts, ctx: DamageContext | undefined, out: ZoneEffectKind[], allowPlayer: boolean): void {
  if (s.status !== 'alive') return;
  if (s.isPlayer && !allowPlayer) return; // C.3: the player never staggers from ordinary hits
  if (dmg < STAGGER_MIN_DAMAGE && !(staggerAdd > 0)) return;
  const dur = Math.min(STAGGER_CAP_S, STAGGER_BASE_S + STAGGER_PER_DAMAGE_S * dmg) + Math.max(0, staggerAdd);
  s.staggerS = Math.max(s.staggerS, dur);
  effect(s, ctx, out, 'stagger', o, dur, 0, KNOCKBACK_M_PER_NS * Math.max(0, impulseNs));
}

function disarm(s: FigureDamageState, o: ApplyOpts, ctx: DamageContext | undefined, out: ZoneEffectKind[], kind: 'disarm' | 'weapon_dropped'): void {
  if (!s.holdsWeapon || s.isPlayer) return; // pillar 1: the player never loses their gun to a hit
  s.holdsWeapon = false;
  effect(s, ctx, out, kind, o, 0, MORALE.disarmed);
  trick(s, ctx, 'disarm', o.sourceId);
}

function hatOff(s: FigureDamageState, o: ApplyOpts, ctx: DamageContext | undefined, out: ZoneEffectKind[]): void {
  if (!s.hatOn) return;
  s.hatOn = false;
  const stop = s.isPlayer ? 0 : HAT_STOP_S;
  if (stop > 0) s.stunS = Math.max(s.stunS, stop);
  effect(s, ctx, out, 'hat_off', o, stop, s.isPlayer ? 0 : MORALE.hatOff);
  if (!s.isPlayer) trick(s, ctx, 'hat', o.sourceId);
}

function addBleed(s: FigureDamageState, o: ApplyOpts, ctx: DamageContext | undefined, out: ZoneEffectKind[]): void {
  if (s.bleeds.length < BLEED_MAX_STACKS) {
    s.bleeds.push(BLEED_S);
    effect(s, ctx, out, 'bleed', o, BLEED_S, s.isPlayer ? 0 : MORALE.bleedStack, s.bleeds.length);
  } else {
    // Stacks are capped: refresh the oldest instead.
    let k = 0;
    for (let i = 1; i < s.bleeds.length; i++) if (s.bleeds[i]! < s.bleeds[k]!) k = i;
    s.bleeds[k] = BLEED_S;
  }
}

function legHit(s: FigureDamageState, dmg: number, o: ApplyOpts, ctx: DamageContext | undefined, out: ZoneEffectKind[]): void {
  if (s.isPlayer || s.status !== 'alive' || dmg < LIMP_MIN_DAMAGE) return;
  if (s.limpS > 0) {
    // C.3: a second leg hit within 8 s: kneel for 3 s, then crawl only.
    s.kneelS = KNEEL_S;
    effect(s, ctx, out, 'kneel', o, KNEEL_S);
  }
  s.limpS = LIMP_S;
  effect(s, ctx, out, 'limp', o, LIMP_S, 0, LIMP_SPEED_MULT);
}

function emptyOutcome(zone: ZoneInfo | null): HitOutcome {
  return { damage: 0, hpLost: 0, zone: zone?.id ?? null, zoneClass: zone?.cls ?? null, killed: false, downed: false, headshot: false, absorbed: false, effects: [] };
}

/* ------------------------------------------------------------------ public rules */

/**
 * Apply one projectile impact (C.1–C.6). Returns what happened; emits damage_dealt and zone_effect when a bus is given.
 */
export function applyProjectileHit(s: FigureDamageState, hit: ProjectileHitInput, ctx: DamageContext): HitOutcome {
  const zone = zoneInfo(hit.zone) ?? null;
  const out = emptyOutcome(zone);
  if (s.status === 'dead') return out;
  const cls = zone?.cls ?? 'torso';
  const nonlethal = hit.nonlethal || (s.kind === 'human' && hit.nonlethalBeyondM !== undefined && (hit.distanceM ?? 0) > hit.nonlethalBeyondM);
  const o: ApplyOpts = {
    source: 'projectile',
    sourceId: hit.ownerId ?? -1,
    zone,
    nonlethal,
    energyJ: hit.energyJ,
    ammoId: hit.ammoId ?? null,
    weaponId: hit.weaponId ?? null,
    point: hit.point ?? null,
    dir: hit.dir ?? null,
  };
  const zm = zone ? zoneMultiplier(zone, s.animalSize) : 1;
  const armour = cls === 'torso' || cls === 'buckle' ? s.torsoArmourMult : 1;
  let dmg = baseImpactDamage(hit) * zm * armour * (ctx.difficultyMult ?? 1);
  const npcVsPlayer = ctx.npcVsPlayer ?? s.isPlayer;
  if (s.isPlayer && npcVsPlayer && cls !== 'head') dmg = Math.min(dmg, NPC_BODY_HIT_CAP_VS_PLAYER);
  out.damage = dmg;
  out.headshot = cls === 'head' || cls === 'animal_head' || cls === 'horse_head';
  s.hits++;

  // Morale for any hit, nonlethal ammo extra (C.3).
  if (!s.isPlayer && s.kind === 'human') {
    let dm = MORALE.hit;
    if (nonlethal) dm += MORALE.nonlethalHit;
    dm -= hit.moraleHitAdd ?? 0;
    s.morale = Math.max(0, Math.min(100, s.morale + dm));
  }

  // Zone-specific comedy and disarm hooks that do not depend on HP.
  if (cls === 'hat') hatOff(s, o, ctx, out.effects);
  if ((hit.hatKnockMult ?? 1) >= 2 && cls === 'head') hatOff(s, o, ctx, out.effects);
  if (cls === 'held_weapon' || cls === 'hand') disarm(s, o, ctx, out.effects, 'disarm');
  if (cls === 'buckle' && !s.trousersDown && !s.isPlayer) {
    s.trousersDown = true;
    s.stunS = Math.max(s.stunS, TROUSERS_STUN_S);
    effect(s, ctx, out.effects, 'trousers_down', o, TROUSERS_STUN_S, MORALE.trousers);
    trick(s, ctx, 'buckle', o.sourceId);
  }

  // Armour plates absorb torso hits until gone.
  let absorbed = false;
  if ((cls === 'torso' || cls === 'buckle') && s.plates.length > 0 && dmg > 0) {
    s.plates[0]! -= dmg;
    absorbed = true;
    if (s.plates[0]! <= 0) {
      s.plates.shift();
      effect(s, ctx, out.effects, 'plate_broken', o, 0, 0, s.plates.length);
    }
  }
  out.absorbed = absorbed;

  // Flinch on any hit (C.3).
  if (s.status === 'alive') {
    s.flinchS = FLINCH_S;
    effect(s, ctx, out.effects, 'flinch', o, FLINCH_S, 0, FLINCH_AIM_ERROR_DEG);
  }

  const r = applyAmount(s, dmg, o, ctx, out.effects, absorbed);
  out.hpLost = r.hpLost;
  out.killed = r.killed;
  out.downed = r.downed;
  // B.7: a ricochet kill is a style event.
  if (r.killed && hit.ricocheted) trick(s, ctx, 'ricochet', o.sourceId);

  if (s.status === 'alive' && !absorbed) {
    applyStagger(s, dmg, hit.staggerAdd ?? 0, hit.impulseNs ?? 0, o, ctx, out.effects, false);
    if (cls === 'arm' && dmg >= ARM_WING_MIN_DAMAGE && !s.isPlayer) {
      s.armWingS = ARM_WING_S;
      effect(s, ctx, out.effects, 'arm_wing', o, ARM_WING_S, 0, ARM_WING_SPREAD_MULT);
      if (dmg >= ARM_DROP_MIN_DAMAGE && ctx.rng.chance(ARM_DROP_CHANCE)) disarm(s, o, ctx, out.effects, 'weapon_dropped');
    }
    if (cls === 'leg') legHit(s, dmg, o, ctx, out.effects);
  }
  // Horse hooks (C.4): the horse agent animates them.
  if (s.kind === 'horse' && !isDeadNow(s)) {
    if (cls === 'horse_body' && dmg > HORSE_BUCK_MIN_DAMAGE) {
      effect(s, ctx, out.effects, 'buck', o);
      if (ctx.rng.chance(HORSE_BUCK_THROW_CHANCE)) effect(s, ctx, out.effects, 'rider_thrown', o);
    }
    if (cls === 'horse_leg' && dmg >= HORSE_FALL_LEG_DAMAGE) {
      effect(s, ctx, out.effects, 'horse_fall', o);
      effect(s, ctx, out.effects, 'rider_thrown', o);
    }
  }
  if (cls === 'saddlebag') effect(s, ctx, out.effects, 'saddlebag_cut', o);
  if (cls === 'tack') {
    s.panicS = HORSE_REIN_PANIC_S;
    effect(s, ctx, out.effects, 'reins_cut', o, HORSE_REIN_PANIC_S);
  }
  // Bleed (C.3): only weapons and ammo with a bleed chance.
  const bleedP = hit.bleedChanceAdd ?? 0;
  if (bleedP > 0 && dmg > 0 && !nonlethal && !absorbed && !isDeadNow(s) && ctx.rng.chance(bleedP)) addBleed(s, o, ctx, out.effects);
  // Hunting record (C.5).
  if (s.kind === 'animal' && s.animalHits.length < 16) {
    s.animalHits.push({ zone: hit.zone, energyJ: hit.energyJ, ammoId: hit.ammoId ?? null, pellet: hit.pellet, damage: dmg, shotId: hit.shotId ?? -1 });
  }
  return out;
}

/** A melee strike (D.13). Damage comes from the weapon data, not energy; zone multipliers do not apply. */
export interface MeleeHitInput {
  damage: number;
  sourceId: number;
  zone?: string;
  nonlethal?: boolean;
  /** Seconds of stagger (weapon `melee.stagger`). */
  staggerS?: number;
  bleedChance?: number;
  disarmChance?: number;
  hatFlick?: boolean;
  /** Skillet: chance to knock out on a head hit. */
  knockoutChanceHead?: number;
  /** Target is blocking (hold ADS): x0.3. */
  blocked?: boolean;
  weaponId?: string | null;
  point?: Vec3 | null;
  dir?: Vec3 | null;
}

export function applyMeleeHit(s: FigureDamageState, m: MeleeHitInput, ctx: DamageContext): HitOutcome {
  const zone = (m.zone ? zoneInfo(m.zone) : undefined) ?? null;
  const out = emptyOutcome(zone);
  if (s.status === 'dead') return out;
  const o: ApplyOpts = { source: 'melee', sourceId: m.sourceId, zone, nonlethal: !!m.nonlethal, energyJ: 0, ammoId: null, weaponId: m.weaponId ?? null, point: m.point ?? null, dir: m.dir ?? null };
  let dmg = m.damage * (m.blocked ? MELEE_BLOCK_MULT : 1) * (ctx.difficultyMult ?? 1);
  if (s.isPlayer && (ctx.npcVsPlayer ?? true) && zone?.cls !== 'head') dmg = Math.min(dmg, NPC_BODY_HIT_CAP_VS_PLAYER);
  out.damage = dmg;
  out.headshot = zone?.cls === 'head';
  s.hits++;
  if (!s.isPlayer && s.kind === 'human') s.morale = Math.max(0, s.morale + MORALE.hit);
  if (m.hatFlick) hatOff(s, o, ctx, out.effects);
  if (s.status === 'alive') {
    s.flinchS = FLINCH_S;
    effect(s, ctx, out.effects, 'flinch', o, FLINCH_S, 0, FLINCH_AIM_ERROR_DEG);
  }
  const r = applyAmount(s, dmg, o, ctx, out.effects);
  out.hpLost = r.hpLost;
  out.killed = r.killed;
  out.downed = r.downed;
  if (s.status === 'alive') {
    if ((m.staggerS ?? 0) > 0 && !s.isPlayer) {
      s.staggerS = Math.max(s.staggerS, m.staggerS!);
      effect(s, ctx, out.effects, 'stagger', o, m.staggerS!);
    } else applyStagger(s, dmg, 0, 0, o, ctx, out.effects, false);
    if ((m.disarmChance ?? 0) > 0 && ctx.rng.chance(m.disarmChance!)) disarm(s, o, ctx, out.effects, 'disarm');
    if (zone?.cls === 'head' && (m.knockoutChanceHead ?? 0) > 0 && !s.isPlayer && ctx.rng.chance(m.knockoutChanceHead!)) {
      s.knockdownS = NONLETHAL_KNOCKDOWN_S;
      effect(s, ctx, out.effects, 'knockout', o, NONLETHAL_KNOCKDOWN_S);
    }
  }
  if ((m.bleedChance ?? 0) > 0 && !m.nonlethal && !isDeadNow(s) && ctx.rng.chance(m.bleedChance!)) addBleed(s, o, ctx, out.effects);
  return out;
}

/** An explosion at a distance (B.6 keg, D.12 blasting stick, C.6 self-inflicted at 60 %). Explosions may stagger the player. */
export interface BlastInput {
  centreDamage: number;
  radiusM: number;
  distanceM: number;
  sourceId: number;
  selfInflicted?: boolean;
  point?: Vec3 | null;
  weaponId?: string | null;
}

export function applyBlast(s: FigureDamageState, b: BlastInput, ctx: DamageContext): HitOutcome {
  const out = emptyOutcome(null);
  if (s.status === 'dead') return out;
  let dmg = blastDamageAt(b.centreDamage, b.radiusM, b.distanceM) * (b.selfInflicted ? SELF_BLAST_FRACTION : 1) * (ctx.difficultyMult ?? 1);
  if (dmg <= 0) return out;
  out.damage = dmg;
  const o: ApplyOpts = { source: 'blast', sourceId: b.sourceId, zone: null, nonlethal: false, energyJ: 0, ammoId: null, weaponId: b.weaponId ?? null, point: b.point ?? null, dir: null };
  s.hits++;
  const r = applyAmount(s, dmg, o, ctx, out.effects);
  out.hpLost = r.hpLost;
  out.killed = r.killed;
  out.downed = r.downed;
  if (s.status === 'alive') applyStagger(s, dmg, 0, 0, o, ctx, out.effects, true);
  return out;
}

/** A falling object such as a chandelier (C.6: 80 damage and a 2 s stun). */
export function applyCrush(s: FigureDamageState, damage: number, stunS: number, sourceId: number, ctx: DamageContext): HitOutcome {
  const out = emptyOutcome(null);
  if (s.status === 'dead') return out;
  const o: ApplyOpts = { source: 'crush', sourceId, zone: null, nonlethal: false, energyJ: 0, ammoId: null, weaponId: null, point: null, dir: null };
  out.damage = damage * (ctx.difficultyMult ?? 1);
  s.hits++;
  const r = applyAmount(s, out.damage, o, ctx, out.effects);
  out.hpLost = r.hpLost;
  out.killed = r.killed;
  out.downed = r.downed;
  if (s.status === 'alive' && stunS > 0) s.stunS = Math.max(s.stunS, stunS);
  return out;
}

export interface StepDamageContext {
  /** Morale recovers +2/s only out of combat (C.3). */
  inCombat: boolean;
  bus?: EventBus;
  rng?: Rng;
}

/**
 * Advance timers, bleed, the downed countdown and morale recovery by dt seconds.
 * Deterministic and independent of how dt is batched (bleed is integrated exactly per stack).
 */
export function stepDamageState(s: FigureDamageState, dt: number, ctx: StepDamageContext): void {
  if (s.status === 'dead' || dt <= 0) return;
  // Bleed: 2 HP/s per stack while the stack lasts.
  if (s.bleeds.length) {
    let loss = 0;
    for (let i = s.bleeds.length - 1; i >= 0; i--) {
      const t = Math.min(dt, s.bleeds[i]!);
      loss += BLEED_HP_PER_S * t;
      s.bleeds[i]! -= dt;
      if (s.bleeds[i]! <= 1e-9) s.bleeds.splice(i, 1);
    }
    if (loss > 0) {
      const o: ApplyOpts = { source: 'bleed', sourceId: s.lastSourceId, zone: null, nonlethal: false, energyJ: 0, ammoId: null, weaponId: null, point: null, dir: null };
      if (s.status === 'downed' || loss < s.hp) {
        // While downed, HP is already 0 and the downed timer decides death.
        s.hp = Math.max(0, s.hp - loss);
      } else {
        applyAmount(s, loss, o, ctx, []);
      }
    }
  }
  const dec = (v: number) => (v > 0 ? Math.max(0, v - dt) : 0);
  s.flinchS = dec(s.flinchS);
  s.staggerS = dec(s.staggerS);
  s.armWingS = dec(s.armWingS);
  s.limpS = dec(s.limpS);
  s.stunS = dec(s.stunS);
  s.knockdownS = dec(s.knockdownS);
  s.panicS = dec(s.panicS);
  if (s.kneelS > 0) {
    s.kneelS = dec(s.kneelS);
    if (s.kneelS === 0) s.crawlOnly = true;
  }
  if (s.status === 'downed' && !s.hogtied) {
    s.downedS -= dt;
    if (s.downedS <= 0) {
      s.downedS = 0;
      s.status = 'dead';
      s.killedBy = s.lastSourceId;
      s.bleeds.length = 0;
      ctx.bus?.emit('zone_effect', { targetId: s.id, sourceId: s.lastSourceId, effect: 'killed', zone: null, durationS: 0, moraleDelta: 0, value: 0, point: null, dir: null });
    }
  }
  if (!ctx.inCombat && s.status === 'alive' && s.kind === 'human' && !s.isPlayer) s.morale = Math.min(100, s.morale + MORALE.recoveryPerS * dt);
}

/* ------------------------------------------------------------------ queries and hooks */

/** Tie up a downed or surrendered figure: it no longer dies from the downed timer (bounty: alive). */
export function hogtie(s: FigureDamageState): void {
  if (s.status === 'dead') return;
  s.hogtied = true;
}

/** Morale hooks from the C.3 table that are triggered by other systems. */
export function applyMoraleEvent(s: FigureDamageState, ev: 'ally_downed' | 'leader_downed' | 'grand_finale'): void {
  const d = ev === 'ally_downed' ? MORALE.allyDowned : ev === 'leader_downed' ? MORALE.leaderDowned : MORALE.grandFinale;
  s.morale = Math.max(0, Math.min(100, s.morale + d));
}

export const isAlive = (s: FigureDamageState): boolean => s.status !== 'dead';
/** C.3: below 40 fall back to farther cover. */
export const wantsFallBack = (s: FigureDamageState): boolean => s.morale < MORALE.fallBackBelow;
/** C.3: below 15 surrender or flee. */
export const wantsSurrender = (s: FigureDamageState): boolean => s.surrendered || s.morale < MORALE.surrenderBelow;

/** Can this figure pull a trigger right now? (Downed NPCs may still fire a sidearm every 2 s: the AI owns that cadence.) */
export function canFire(s: FigureDamageState): boolean {
  if (s.status === 'dead' || s.surrendered) return false;
  if (!s.holdsWeapon && !s.isPlayer) return false;
  return s.staggerS <= 0 && s.stunS <= 0 && s.knockdownS <= 0;
}

/** Movement speed multiplier from limb effects (C.3). 0 while stunned or knocked down. */
export function moveSpeedMult(s: FigureDamageState): number {
  if (s.status === 'dead' || s.stunS > 0 || s.knockdownS > 0 || s.kneelS > 0) return 0;
  if (s.status === 'downed' || s.crawlOnly) return 0.2;
  return s.limpS > 0 ? LIMP_SPEED_MULT : 1;
}

/** Weapon spread multiplier from limb effects (arm wing x2, downed x3). */
export function spreadMult(s: FigureDamageState): number {
  let m = 1;
  if (s.armWingS > 0) m *= ARM_WING_SPREAD_MULT;
  if (s.status === 'downed') m *= 3;
  return m;
}

/** NPC aim error from a flinch: +3 deg decaying to 0 over 0.5 s. */
export function flinchAimErrorDeg(s: FigureDamageState): number {
  return s.flinchS > 0 ? FLINCH_AIM_ERROR_DEG * (s.flinchS / FLINCH_S) : 0;
}
