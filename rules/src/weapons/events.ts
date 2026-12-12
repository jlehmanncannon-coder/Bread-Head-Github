/** Weapon events on the core EventBus (names prefixed `gunplay.`). */
import type { EventBus, Vec3 } from '../core';
import type { WeaponStepOutput } from './output';

/** INTERFACES.md: `{pos, weapon_id, weapon_category, noise_radius_m, impulse_Ns, shooter}` plus extras. */
export interface ShotFiredEvent {
  shooter: string;
  weapon_id: string;
  ammoId: string;
  shotId: string;
  pos: Vec3;
  dir: Vec3;
  /** AI hearing and the horse's spook check (E.7). */
  noise_radius_m: number;
  /** 0..1 loudness for audio, from the noise radius (400 m = 1). */
  loudness: number;
  weapon_category: string;
  impulse_Ns: number;
  onTick: boolean;
  tOffset_s: number;
}

declare module '../core/events' {
  interface RuleEvents {
    'gunplay.shot_fired': ShotFiredEvent;
    'gunplay.dry_fire': { shooter: string; weaponId: string };
    'gunplay.reload_started': { shooter: string; weaponId: string; kind: string };
    'gunplay.round_loaded': { shooter: string; weaponId: string; count: number; ammoId: string };
    'gunplay.reload_finished': { shooter: string; weaponId: string; cancelled: boolean; reason?: string };
    'gunplay.weapon_swapped': { shooter: string; from: string | null; to: string | null; dual: boolean };
    'gunplay.jam': { shooter: string; weaponId: string; cause: 'jam' | 'misfire' | 'overheat' };
    'gunplay.thrown_cooked_off': { shooter: string; weaponId: string; pos: Vec3 };
    'gunplay.lasso_attach': { target: string; by: string };
    'gunplay.lasso_release': { target: string; by: string };
  }
}

export function emitWeaponEvents(bus: EventBus, shooter: string, weaponId: string, out: WeaponStepOutput, pos: Vec3): void {
  for (const e of out.events) {
    switch (e.type) {
      case 'shot_fired':
        bus.emit('gunplay.shot_fired', {
          shooter,
          weapon_id: weaponId,
          ammoId: e.shot.ammoId,
          shotId: e.shot.id,
          pos: e.shot.origin,
          dir: e.shot.aimDir,
          noise_radius_m: e.shot.noise_radius_m,
          loudness: Math.min(1, e.shot.noise_radius_m / 400),
          weapon_category: e.shot.weapon_category,
          impulse_Ns: e.shot.impulse_ns,
          onTick: !!e.shot.flags.onTick,
          tOffset_s: e.shot.tOffset_s,
        });
        break;
      case 'dry_fire':
        bus.emit('gunplay.dry_fire', { shooter, weaponId });
        break;
      case 'reload_started':
        bus.emit('gunplay.reload_started', { shooter, weaponId, kind: e.kind });
        break;
      case 'round_loaded':
        bus.emit('gunplay.round_loaded', { shooter, weaponId, count: e.count, ammoId: e.ammoId });
        break;
      case 'reload_finished': {
        const p: { shooter: string; weaponId: string; cancelled: boolean; reason?: string } = { shooter, weaponId, cancelled: e.cancelled };
        if (e.reason) p.reason = e.reason;
        bus.emit('gunplay.reload_finished', p);
        break;
      }
      case 'jam':
        bus.emit('gunplay.jam', { shooter, weaponId, cause: e.cause });
        break;
      case 'lasso_attach':
        bus.emit('gunplay.lasso_attach', { target: e.target, by: shooter });
        break;
      case 'lasso_release':
        bus.emit('gunplay.lasso_release', { target: e.target, by: shooter });
        break;
      case 'thrown_cooked_off':
        bus.emit('gunplay.thrown_cooked_off', { shooter, weaponId, pos });
        break;
      default:
        break;
    }
  }
}
