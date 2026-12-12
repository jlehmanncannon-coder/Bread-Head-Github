/**
 * Early semi-automatic pistol (D.4, Ostrander M93). Fire → next shot after min_shot_interval_s (trigger reset;
 * holding does not repeat). Magazine swap: tactical 1.45 s (chamber kept: capacity + 1), empty 1.70 s
 * (includes cycling the toggle). Commit point 60%: cancelling before it keeps the old magazine.
 * Jams: 0.4% at condition 100, linear to 4% at 30; clear with a reload tap (0.7 s).
 */
import type { Family, K } from '../kit';
import { fireBuffered, canShoot, consumeFire, consumeReload, cue, emptyClick, event, finishReload, isIdle, newSpec, progress, pull, rest, startAct, wantFire, wantReload } from '../kit';
import type { WeaponState } from '../state';
import { capacityOf } from '../state';
import { clamp, lerp } from '../../core';
import { m1 } from '../types';
import * as T from '../tuning';
import { reserve } from './common';

/** Empty reload minus tactical: the toggle cycle that chambers a round. */
const chamberS = (k: K): number => Math.max(0, (k.def.reload.full_s ?? 1.7) - (k.def.reload.full_tactical_s ?? 1.45)) * m1(k.mods.reload_time_mult);

export function semiJamChance(condition: number, mult = 1): number {
  const t = clamp((100 - condition) / (100 - T.CONDITION_BAD), 0, 1);
  return lerp(T.SEMI_JAM_AT_100, T.SEMI_JAM_AT_30, t) * mult;
}

function applyMag(w: WeaponState, k: K, chamberToo: boolean): void {
  const cap = capacityOf(k.def, k.mods);
  for (const a of w.tube) k.supply.give(a, 1);
  const a = w.ammoId;
  const got = a ? k.supply.take(a, cap) : 0;
  w.tube = Array.from({ length: got }, () => a!);
  event(k, { type: 'round_loaded', count: got, ammoId: a ?? '' });
  cue(w, k, 'mag_in');
  if (chamberToo && w.chambers[0]!.r !== 'L' && w.tube.length) {
    w.chambers[0] = { r: 'L', a: w.tube.shift()! };
    w.needsCycle = false;
  } else if (w.chambers[0]!.r !== 'L') w.needsCycle = w.tube.length > 0;
}

function startMag(w: WeaponState, k: K, auto: boolean): void {
  consumeReload(w);
  w.fireBufUntil = -1;
  const tactical = w.chambers[0]!.r === 'L';
  w.reloading = true;
  w.rl = { stage: 'item', kind: tactical ? 'mag_tactical' : 'mag_empty', order: [], pos: 0, holding: null, target: -1, stopAfterItem: false, auto };
  event(k, { type: 'reload_started', kind: w.rl.kind });
  cue(w, k, 'mag_out');
  if (k.ctx.gilded?.valet) {
    startAct(w, 'valet_mag', 0.2);
    cue(w, k, 'valet');
    return;
  }
  const full = tactical ? k.def.reload.full_tactical_s ?? 1.45 : k.def.reload.full_s ?? 1.7;
  startAct(w, 'mag_swap', full * m1(k.mods.reload_time_mult));
}

export const semiauto: Family = {
  react(w, k) {
    if (w.reloading) {
      if (fireBuffered(w) && canShoot(w, k) && w.act === 'mag_swap') {
        consumeFire(w);
        w.pendingFire = true;
        if (progress(w) < T.SEMI_MAG_COMMIT_FRAC) {
          rest(w);
          finishReload(w, k, true, 'fire');
        } else if (w.rl) w.rl.stopAfterItem = true;
        return true;
      }
      return false;
    }
    if (!isIdle(w)) return false;
    if (w.jammed) {
      if (wantReload(w)) {
        consumeReload(w);
        startAct(w, 'jam_clear', T.JAM_CLEAR_S);
        return true;
      }
      if (wantFire(w)) {
        emptyClick(w, k);
        return true;
      }
      return false;
    }
    if (wantReload(w)) {
      consumeReload(w);
      if (this.canReload(w, k)) {
        this.startReload(w, k, false);
        return true;
      }
      cue(w, k, 'no_ammo');
      return false;
    }
    const ch = w.chambers[0]!;
    if (ch.r === 'L') {
      if (wantFire(w) && canShoot(w, k)) {
        const a = ch.a ?? w.ammoId ?? '';
        ch.r = 'S';
        const flags: Record<string, unknown> = { ...w.pendingFlags };
        consumeFire(w);
        pull(w, k, newSpec(a, { extraSpreadDeg: flags.drawFire ? T.DRAW_FIRE_SPREAD_ADD_DEG : 0, flags }));
        return true;
      }
      return false;
    }
    if (w.needsCycle && w.tube.length && wantFire(w) && canShoot(w, k)) {
      consumeFire(w);
      w.pendingFire = true;
      startAct(w, 'chamber', chamberS(k));
      cue(w, k, 'action_close');
      return true;
    }
    if (wantFire(w) && canShoot(w, k)) {
      emptyClick(w, k);
      return true;
    }
    return false;
  },

  complete(w, k) {
    switch (w.act) {
      case 'mag_swap':
      case 'valet_mag': {
        const empty = w.chambers[0]!.r !== 'L';
        applyMag(w, k, empty);
        if (w.act === 'valet_mag') k.out.valetConsumed = true;
        rest(w);
        finishReload(w, k, false);
        return;
      }
      case 'chamber':
        cue(w, k, 'action_close');
        if (w.tube.length) w.chambers[0] = { r: 'L', a: w.tube.shift()! };
        w.needsCycle = false;
        rest(w);
        return;
      default:
        rest(w);
    }
  },

  afterShot(w, k) {
    // the toggle cycles itself: eject and feed, unless it jams (failure to feed)
    cue(w, k, 'shell_drop');
    const p = semiJamChance(w.condition, m1(k.mods.jam_chance_mult));
    if (p > 0 && w.tube.length && k.rng.chance(p)) {
      w.chambers[0] = { r: 'E', a: null };
      w.jammed = true;
      cue(w, k, 'jam');
      event(k, { type: 'jam', cause: 'jam' });
    } else if (w.tube.length) w.chambers[0] = { r: 'L', a: w.tube.shift()! };
    else w.chambers[0] = { r: 'E', a: null };
    startAct(w, 'recover', k.def.timings.min_shot_interval_s);
  },

  afterJamClear(w) {
    if (w.tube.length) w.chambers[0] = { r: 'L', a: w.tube.shift()! };
  },

  canReload(w, k) {
    const cap = capacityOf(k.def, k.mods);
    return reserve(w, k) + w.tube.length > 0 && (w.tube.length < cap || w.chambers[0]!.r !== 'L') && reserve(w, k) > 0;
  },

  startReload(w, k, auto) {
    startMag(w, k, auto);
  },

  interrupt(w, k, reason) {
    if (w.act === 'mag_swap') {
      if (progress(w) >= T.SEMI_MAG_COMMIT_FRAC) applyMag(w, k, w.rl?.kind === 'mag_tactical');
      rest(w);
      w.pendingFire = false;
      finishReload(w, k, true, reason);
      return;
    }
    if (w.act === 'chamber') rest(w);
    w.pendingFire = false;
  },

  pose(w, k, p) {
    const pr = isIdle(w) ? 0 : progress(w);
    // toggle/slide: snaps back after each shot during 'recover', and during the chamber pull
    p.parts.slide = w.act === 'recover' ? Math.max(0, 1 - pr * 2) : w.act === 'chamber' ? Math.sin(Math.PI * pr) : w.jammed ? 0.35 : 0;
    p.parts.trigger = k.fireHeld ? 1 : 0;
    p.parts.magazine = w.act === 'mag_swap' ? Math.sin(Math.PI * pr) : 0;
    p.chambers = [w.chambers[0]!.r === 'L' ? 'live' : w.chambers[0]!.r === 'S' ? 'spent' : 'empty'];
    p.tubeCount = w.tube.length;
  },
};
