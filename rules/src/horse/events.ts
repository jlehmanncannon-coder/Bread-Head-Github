/**
 * Events the horse module announces on the core EventBus. Names and payloads follow docs/INTERFACES.md §2 where it
 * names them (`horse.tick_state`, `horse.trampled`, `horse.state`, `horse.care`); the rest use the same `horse.` prefix.
 * Horses are identified by `uid` (HorseState.id).
 */
import type { EventBus } from '../core';
import type { Gait } from './tunables';
import type { HorseCue } from './types';

declare module '../core/events' {
  interface RuleEvents {
    /** Every sim tick for gunplay's mounted aim (DECISIONS D27) and the camera. */
    'horse.tick_state': { uid: string; gait: Gait; mount_sway: number; stride_phase: number; stride_hz: number; suspension: boolean; airborne: boolean; yaw_rate_dps: number };
    /** systems decides whether it is a crime (§b.7.7). Damage is on a 100-HP adult-human scale. */
    'horse.trampled': { uid: string; victim: string; v_n: number; damage: number; result: string };
    /** Horse state for systems (Cover shine, law description, Trail) and the HUD. */
    'horse.state': { uid: string; hp: number; stamina: number; winded: boolean; shine: number; coat_id: string | null; distinctiveness: number; value_c: number; flags: string[] };
    /** Care actions for systems Decency (`tend_horse`) and Habits. */
    'horse.care': { uid: string; action: string };
    'horse.gait_changed': { uid: string; from: Gait; to: Gait };
    'horse.skid': { uid: string; speed: number; surface: string };
    'horse.jump': { uid: string; height: number; manual: boolean };
    'horse.landed': { uid: string; dropM: number; hard: boolean };
    'horse.spooked': { uid: string; level: 'startle' | 'rear' | 'bolt' | 'flee'; fear: number };
    'horse.rider_thrown': { uid: string; reason: string; launch: { x: number; y: number; z: number } };
    'horse.whistle_answered': { uid: string; result: string; arrivalS?: number };
    /** Bond level change; `to < from` only ever after abuse. */
    'horse.bond_level_up': { uid: string; from: number; to: number };
    'horse.downed': { uid: string };
    'horse.revived': { uid: string; hpFrac: number };
    'horse.carted': { uid: string };
    'horse.refused': { uid: string; reason: string; dropM?: number };
    /** systems deed hook `horse_abuse` (Decency −2). */
    'horse.abused': { uid: string; reason: string; xpLost: number };
  }
}

/** Forward the bus-worthy cues of one step to the EventBus, in cue order (deterministic). */
export function emitCues(bus: EventBus | undefined, uid: string, cues: readonly HorseCue[]): void {
  if (!bus) return;
  for (const c of cues) {
    switch (c.type) {
      case 'gait_changed':
        bus.emit('horse.gait_changed', { uid, from: c.from, to: c.to });
        break;
      case 'skid':
        bus.emit('horse.skid', { uid, speed: c.speed, surface: c.surface });
        break;
      case 'jump':
        bus.emit('horse.jump', { uid, height: c.height, manual: c.manual });
        break;
      case 'landed':
        bus.emit('horse.landed', { uid, dropM: c.dropM, hard: c.hard });
        break;
      case 'spooked':
        bus.emit('horse.spooked', { uid, level: c.level, fear: c.fear });
        break;
      case 'rider_thrown':
        bus.emit('horse.rider_thrown', { uid, reason: c.reason, launch: c.launch });
        break;
      case 'downed':
        bus.emit('horse.downed', { uid });
        break;
      case 'revived':
        bus.emit('horse.revived', { uid, hpFrac: c.hpFrac });
        break;
      case 'carted':
        bus.emit('horse.carted', { uid });
        break;
      case 'refuse':
        bus.emit('horse.refused', { uid, reason: c.reason, dropM: c.dropM });
        break;
      case 'trample':
        bus.emit('horse.trampled', { uid, victim: c.victim, v_n: c.vN, damage: c.damage, result: c.result });
        break;
      case 'bond_level_up':
        bus.emit('horse.bond_level_up', { uid, from: c.from, to: c.to });
        break;
      case 'abuse':
        bus.emit('horse.abused', { uid, reason: c.reason, xpLost: c.xpLost });
        break;
      default:
        break;
    }
  }
}
