/**
 * Events the horse module announces on the core EventBus.
 */
import type { EventBus } from '../core';
import type { Gait } from './tunables';
import type { HorseCue } from './types';

declare module '../core/events' {
  interface RuleEvents {
    horse_gait_changed: { horseId: string; from: Gait; to: Gait };
    horse_skid: { horseId: string; speed: number; surface: string };
    horse_jump: { horseId: string; height: number; manual: boolean };
    horse_landed: { horseId: string; dropM: number; hard: boolean };
    horse_spooked: { horseId: string; level: 'startle' | 'rear' | 'bolt' | 'flee'; fear: number };
    horse_rider_thrown: { horseId: string; reason: string; launch: { x: number; y: number; z: number } };
    horse_whistle_answered: { horseId: string; result: string; arrivalS?: number };
    horse_bond_level_up: { horseId: string; from: number; to: number };
    horse_downed: { horseId: string };
    horse_revived: { horseId: string; hpFrac: number };
    horse_carted: { horseId: string };
    horse_refused: { horseId: string; reason: string; dropM?: number };
    /** systems decides whether it is a crime (§b.7.7). Damage is on a 100-HP adult-human scale. */
    trampled: { horseId: string; victim: string; v_n: number; damage: number; result: string };
    /** systems deed hook `horse_abuse` (Decency −2). */
    horse_abused: { horseId: string; reason: string; xpLost: number };
    /** systems deed hook `tend_horse` (Decency +0.5, capped by systems). */
    horse_tended: { horseId: string; action: string };
  }
}

/** Forward the bus-worthy cues of one step to the EventBus, in cue order (deterministic). */
export function emitCues(bus: EventBus | undefined, horseId: string, cues: readonly HorseCue[]): void {
  if (!bus) return;
  for (const c of cues) {
    switch (c.type) {
      case 'gait_changed':
        bus.emit('horse_gait_changed', { horseId, from: c.from, to: c.to });
        break;
      case 'skid':
        bus.emit('horse_skid', { horseId, speed: c.speed, surface: c.surface });
        break;
      case 'jump':
        bus.emit('horse_jump', { horseId, height: c.height, manual: c.manual });
        break;
      case 'landed':
        bus.emit('horse_landed', { horseId, dropM: c.dropM, hard: c.hard });
        break;
      case 'spooked':
        bus.emit('horse_spooked', { horseId, level: c.level, fear: c.fear });
        break;
      case 'rider_thrown':
        bus.emit('horse_rider_thrown', { horseId, reason: c.reason, launch: c.launch });
        break;
      case 'downed':
        bus.emit('horse_downed', { horseId });
        break;
      case 'revived':
        bus.emit('horse_revived', { horseId, hpFrac: c.hpFrac });
        break;
      case 'carted':
        bus.emit('horse_carted', { horseId });
        break;
      case 'refuse':
        bus.emit('horse_refused', { horseId, reason: c.reason, dropM: c.dropM });
        break;
      case 'trample':
        bus.emit('trampled', { horseId, victim: c.victim, v_n: c.vN, damage: c.damage, result: c.result });
        break;
      case 'bond_level_up':
        bus.emit('horse_bond_level_up', { horseId, from: c.from, to: c.to });
        break;
      case 'abuse':
        bus.emit('horse_abused', { horseId, reason: c.reason, xpLost: c.xpLost });
        break;
      default:
        break;
    }
  }
}
