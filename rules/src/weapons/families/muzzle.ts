/**
 * Muzzleloader (D.10, Pomfrey Hexbore): start 0.3 → powder 2.5 → bullet 2.0 → ram 2.8 → cap 1.2 → end 0.3 = 9.1 s.
 * Each phase persists across swaps. Loading continues while reload is held (or after an auto-start from an
 * empty trigger pull); releasing finishes the current phase, then pauses. Cannot load mounted or faster than a walk.
 */
import type { Family, K } from '../kit';
import { canShoot, consumeFire, consumeReload, cue, event, finishReload, isIdle, newSpec, progress, pull, rest, startAct, wantFire, wantReload } from '../kit';
import type { WeaponState } from '../state';
import { m1 } from '../types';
import { reserve } from './common';

const WALK_MPS = 1.5;
const phases = (k: K): { id: string; s: number }[] => k.def.reload.phases ?? [];
const allowed = (k: K): boolean => !(k.ctx.mounted && !k.def.mounted.reload_allowed) && !k.ctx.mounted && (k.ctx.speed_mps ?? 0) <= WALK_MPS + 1e-6;
const keepGoing = (w: WeaponState, k: K): boolean => (k.reloadHeld || !!w.rl?.auto) && allowed(k);

function startPhase(w: WeaponState, k: K): void {
  const m = w.muzzle!;
  const ph = phases(k)[m.phase];
  if (!ph) return toEnd(w, k);
  startAct(w, 'phase', ph.s * m1(k.mods.reload_time_mult));
  cue(w, k, 'phase', ph.id);
}

function toEnd(w: WeaponState, k: K): void {
  startAct(w, 'ml_end', k.def.reload.end_s * m1(k.mods.reload_time_mult));
}

function begin(w: WeaponState, k: K, auto: boolean): void {
  consumeReload(w);
  w.reloading = true;
  w.rl = { stage: 'start', kind: 'muzzle', order: [], pos: 0, holding: null, target: -1, stopAfterItem: false, auto };
  w.muzzle!.paused = false;
  event(k, { type: 'reload_started', kind: 'muzzle' });
  if (k.ctx.gilded?.valet) {
    startAct(w, 'ml_valet', 0.2);
    cue(w, k, 'valet');
    return;
  }
  startAct(w, 'ml_start', k.def.reload.start_s * m1(k.mods.reload_time_mult));
}

export const muzzle: Family = {
  react(w, k) {
    if (w.reloading) {
      if (wantFire(w) && w.act === 'phase') {
        // fire aborts the phase in progress (its progress is lost; completed phases persist)
        consumeFire(w);
        w.rl!.auto = false;
        toEnd(w, k);
        return true;
      }
      if (w.act === 'phase' && !allowed(k)) {
        w.rl!.auto = false;
        toEnd(w, k);
        return true;
      }
      return false;
    }
    if (!isIdle(w)) return false;
    const loaded = w.chambers[0]!.r === 'L';
    if (wantReload(w) && !loaded) {
      consumeReload(w);
      if (!allowed(k) || (w.muzzle!.phase === 0 && reserve(w, k) <= 0)) {
        cue(w, k, 'no_ammo');
        return false;
      }
      begin(w, k, false);
      return true;
    }
    if (wantFire(w) && canShoot(w, k)) {
      consumeFire(w);
      if (loaded) {
        const a = w.chambers[0]!.a ?? w.ammoId ?? '';
        w.chambers[0] = { r: 'E', a: null };
        w.muzzle!.phase = 0;
        cue(w, k, 'hammer_fall');
        pull(w, k, newSpec(a));
        return true;
      }
      cue(w, k, 'dry_click');
      event(k, { type: 'dry_fire' });
      if (k.settings.autoReloadOnEmpty && allowed(k) && (w.muzzle!.phase > 0 || reserve(w, k) > 0)) begin(w, k, true);
      return true;
    }
    return false;
  },

  complete(w, k) {
    const m = w.muzzle!;
    switch (w.act) {
      case 'ml_start':
        startPhase(w, k);
        return;
      case 'phase': {
        const ph = phases(k)[m.phase];
        if (ph?.id === 'bullet') {
          const a = w.ammoId;
          if (!a || k.supply.take(a, 1) <= 0) {
            cue(w, k, 'no_ammo');
            toEnd(w, k);
            return;
          }
          w.chambers[0] = { r: 'E', a };
          event(k, { type: 'round_loaded', count: 1, ammoId: a });
        }
        m.phase++;
        if (m.phase >= phases(k).length) {
          w.chambers[0] = { r: 'L', a: w.chambers[0]!.a ?? w.ammoId };
          toEnd(w, k);
          return;
        }
        if (keepGoing(w, k)) startPhase(w, k);
        else {
          m.paused = true;
          toEnd(w, k);
        }
        return;
      }
      case 'ml_end':
        cue(w, k, 'action_close');
        rest(w);
        finishReload(w, k, m.phase < phases(k).length, m.phase < phases(k).length ? 'paused' : undefined);
        return;
      case 'ml_valet': {
        const a = w.ammoId;
        if (m.phase < 2 && a) k.supply.take(a, 1);
        m.phase = phases(k).length;
        w.chambers[0] = { r: 'L', a };
        k.out.valetConsumed = true;
        rest(w);
        finishReload(w, k, false);
        return;
      }
      default:
        rest(w);
    }
  },

  afterShot(w) {
    rest(w);
  },

  canReload(w, k) {
    return w.chambers[0]!.r !== 'L' && allowed(k) && (w.muzzle!.phase > 0 || reserve(w, k) > 0);
  },

  startReload(w, k, auto) {
    begin(w, k, auto);
  },

  interrupt(w, k, reason) {
    if (w.reloading) {
      rest(w);
      w.muzzle!.paused = true;
      finishReload(w, k, true, reason);
    }
    w.pendingFire = false;
  },

  pose(w, k, p) {
    const pr = isIdle(w) ? 0 : progress(w);
    const m = w.muzzle!;
    p.parts.hammer = w.chambers[0]!.r === 'L' ? 1 : m.phase >= 3 ? 0.5 : 0;
    p.parts.trigger = k.fireHeld ? 1 : 0;
    p.parts.ramrod = w.act === 'phase' && phases(k)[m.phase]?.id === 'ram' ? Math.sin(Math.PI * pr) : 0;
    p.parts.muzzle_phase = m.phase / Math.max(1, phases(k).length);
    p.chambers = [w.chambers[0]!.r === 'L' ? 'live' : 'empty'];
  },
};
