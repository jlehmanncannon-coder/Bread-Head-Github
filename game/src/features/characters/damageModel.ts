/**
 * The client's thin adapter over the damage rules (@rules/damage). Every number comes from there: this file
 * only chooses which rule applies to a contract DamageEvent and reads the outcome back.
 */
import { EventBus as RulesBus, Rng, type EffectSink } from '@rules/core';
import {
  applyBlast, applyCrush, applyMeleeHit, applyProjectileHit, canFire, createDamageState, flinchAimErrorDeg, moveSpeedMult, PROFILES, spreadMult,
  stepDamageState, type DamageContext, type DamageDealtEvent, type DamageProfile, type FigureDamageState, type HitOutcome, type ZoneEffectEvent,
} from '@rules/damage';
import archetypesJson from '../../../../data/ai/archetypes.json';
import type { DamageEvent, FigureWounds } from './api';
import { rulesZone } from './zones';

interface ArchetypeHealth { id: string; faction?: string; health?: { hp: number; torso_armour_mult?: number; downed_allowed?: boolean }; combat?: { hat_chase_chance?: number } }
const ARCHETYPES = new Map<string, ArchetypeHealth>(((archetypesJson as { archetypes: ArchetypeHealth[] }).archetypes ?? []).map((a) => [a.id, a]));

/** Default archetype for a faction (data/ai/archetypes.json ids). */
export function defaultProfile(faction: string): string {
  switch (faction) {
    case 'player': return 'player';
    case 'law': case 'lawmen': return 'law_town_deputy';
    case 'outlaw': case 'outlaw_rival': case 'rival_gang': return 'outlaw_gunhand';
    case 'plunkett': case 'plunkett_agency': return 'plunkett_netman';
    case 'gang': case 'player_gang': return 'companion_gang_member';
    case 'bounty_hunters': return 'bounty_hunter_tracker';
    case 'rancher': return 'civilian_rancher';
    default: return 'civilian_townsfolk';
  }
}

/** Damage profile from an archetype id (AI data) or a rules PROFILES key. */
export function resolveProfile(id: string, hasHat: boolean, holdsWeapon: boolean): DamageProfile {
  const a = ARCHETYPES.get(id);
  if (a?.health) {
    return { kind: 'human', maxHp: a.health.hp, allowsDowned: a.health.downed_allowed ?? true, torsoArmourMult: a.health.torso_armour_mult ?? 1, hasHat, holdsWeapon };
  }
  const p = (PROFILES as Record<string, DamageProfile>)[id] ?? PROFILES.outlaw;
  return { ...p, hasHat, holdsWeapon: p.isPlayer ? true : holdsWeapon };
}

/** Chance (0..1) that this archetype chases its hat (AI data), for the lab brains. */
export function hatChaseChance(id: string): number {
  return ARCHETYPES.get(id)?.combat?.hat_chase_chance ?? 0.3;
}

export interface Collected {
  effects: ZoneEffectEvent[];
  dealt: DamageDealtEvent[];
}

export class DamageModel {
  /** Local bus the rules write to; forwarded to the shared rules bus when there is one. */
  readonly bus = new RulesBus();
  private sink: Collected = { effects: [], dealt: [] };
  constructor(private rng: Rng, forward: RulesBus | null) {
    this.bus.on('zone_effect', (e) => { this.sink.effects.push(e); forward?.emit('zone_effect', e); });
    this.bus.on('damage_dealt', (e) => { this.sink.dealt.push(e); forward?.emit('damage_dealt', e); });
  }

  create(id: number, profile: DamageProfile, hp?: number): FigureDamageState {
    return createDamageState(id, profile, hp);
  }

  /** Apply one contract event. Returns the rules outcome and everything the rules announced. */
  apply(s: FigureDamageState, ev: DamageEvent, opts: { difficultyMult: number; npcVsPlayer: boolean }, effects?: EffectSink): { out: HitOutcome; got: Collected } {
    const got: Collected = { effects: [], dealt: [] };
    this.sink = got;
    const ctx: DamageContext = { rng: this.rng, bus: this.bus, difficultyMult: opts.difficultyMult, npcVsPlayer: opts.npcVsPlayer, effects };
    const zone = rulesZone(ev.zone);
    const sourceId = ev.sourceId ?? -1;
    let out: HitOutcome;
    if (ev.blast) {
      out = applyBlast(s, { centreDamage: ev.damage ?? 0, radiusM: ev.blast.radiusM, distanceM: ev.blast.distanceM, selfInflicted: ev.blast.selfInflicted, sourceId, point: ev.point, weaponId: ev.weaponId ?? null }, ctx);
    } else if (ev.energy_j !== undefined && ev.energy_j !== null) {
      out = applyProjectileHit(s, {
        energyJ: ev.energy_j, woundFactor: ev.woundFactor ?? 1, damageMult: ev.damageMult ?? 1, pellet: ev.pellet ?? ev.kind === 'pellet', ricocheted: !!ev.ricocheted,
        zone, nonlethal: !!ev.nonlethal, nonlethalBeyondM: ev.nonlethalBeyondM, distanceM: ev.distanceM, bleedChanceAdd: ev.bleedChance, staggerAdd: ev.staggerAdd,
        hatKnockMult: ev.hatKnockMult, moraleHitAdd: ev.moraleHitAdd, impulseNs: ev.impulseNs, ownerId: ev.sourceId, shotId: ev.shotId,
        ammoId: ev.ammoId ?? null, weaponId: ev.weaponId ?? null, point: ev.point, dir: ev.direction,
      }, ctx);
    } else if (ev.kind === 'blade' || ev.kind === 'blunt' || ev.kind === 'net') {
      const m = ev.melee ?? {};
      out = applyMeleeHit(s, {
        damage: ev.damage ?? 0, sourceId, zone, nonlethal: !!ev.nonlethal, staggerS: m.staggerS, bleedChance: ev.bleedChance, disarmChance: m.disarmChance,
        hatFlick: m.hatFlick, knockoutChanceHead: m.knockoutChanceHead, blocked: m.blocked, weaponId: ev.weaponId ?? null, point: ev.point, dir: ev.direction,
      }, ctx);
    } else {
      out = applyCrush(s, ev.damage ?? 0, 0, sourceId, ctx);
    }
    this.sink = { effects: [], dealt: [] };
    return { out, got };
  }

  /** Advance timers, bleed and the downed countdown. Returns effects announced (bleed-out deaths). */
  step(s: FigureDamageState, dt: number, inCombat: boolean): Collected {
    const got: Collected = { effects: [], dealt: [] };
    this.sink = got;
    stepDamageState(s, dt, { inCombat, bus: this.bus, rng: this.rng });
    this.sink = { effects: [], dealt: [] };
    return got;
  }

  wounds(s: FigureDamageState): FigureWounds {
    return {
      morale: s.morale, hatOn: s.hatOn, holdsWeapon: s.holdsWeapon, surrendered: s.surrendered, trousersDown: s.trousersDown, bleedStacks: s.bleeds.length,
      flinchS: s.flinchS, staggerS: s.staggerS, stunS: s.stunS, knockdownS: s.knockdownS, armWingS: s.armWingS, limpS: s.limpS, kneelS: s.kneelS,
      crawlOnly: s.crawlOnly, downedS: s.downedS, canFire: canFire(s), moveSpeedMult: moveSpeedMult(s), spreadMult: spreadMult(s), aimErrorDeg: flinchAimErrorDeg(s),
    };
  }
}
