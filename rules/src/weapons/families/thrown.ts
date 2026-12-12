/**
 * Thrown weapons (D.12): knife, hatchet, blasting stick, firebomb.
 * Ready → hold fire → Windup (f 0 → 1 over windup_full_s, never released before windup_min_s) → release:
 * throw at v × (v_min_frac + (1 − v_min_frac) f) → Recover 0.35 s → Next item 0.40 s; out of items: switch back.
 * Alt-fire during windup cancels (0.2 s; pinches the fuse). Blasting stick: the fuse lights when the windup
 * starts (3.5 s), sputters at 1.0 s left, keeps burning after the throw (the shot carries what is left),
 * and goes off in the hand if held to zero.
 */
import type { Family, K } from '../kit';
import { canShoot, consumeFire, cue, discharge, event, isIdle, newSpec, progress, rest, startAct } from '../kit';
import type { WeaponState } from '../state';
import * as T from '../tuning';
import { reserve, take } from './common';

function fuseS(k: K): number {
  return k.def.thrown?.fuse_s ?? 0;
}

function doThrow(w: WeaponState, k: K, inHand = false): void {
  const th = w.thrown!;
  const td = k.def.thrown!;
  const a = w.chambers[0]!.a ?? w.ammoId ?? '';
  w.chambers[0] = { r: 'E', a: null };
  consumeFire(w);
  const extra: string[] = [];
  if (th.lit) extra.push(`fuse_s:${Math.max(0, th.fuse).toFixed(3)}`);
  const flags: Record<string, unknown> = { power: th.f };
  if (inHand) flags.inHand = true;
  cue(w, k, inHand ? 'cook_off' : 'throw');
  discharge(w, k, newSpec(a, { flags }), { speedMult: inHand ? 0 : td.v_min_frac + (1 - td.v_min_frac) * th.f, extraEffects: extra });
  if (inHand) event(k, { type: 'thrown_cooked_off' });
  th.f = 0;
  th.t = 0;
  th.lit = false;
  th.sputtered = false;
  th.fuse = fuseS(k);
  startAct(w, 'recover', T.THROW_RECOVER_S);
}

export const thrown: Family = {
  react(w, k) {
    const th = w.thrown!;
    if (w.act === 'windup') {
      if (take(k, 'altPressed')) {
        th.lit = false;
        th.fuse = fuseS(k);
        th.sputtered = false;
        th.f = 0;
        th.t = 0;
        startAct(w, 'cancel', T.THROW_CANCEL_S);
        w.heldSinceShot = true; // no new windup until fire is pressed again
        cue(w, k, th.fuse ? 'fuse_pinched' : 'let_down');
        return true;
      }
      if (!k.fireHeld) {
        const min = k.def.thrown!.windup_min_s;
        if (th.t + 1e-9 < min) {
          startAct(w, 'windup_min', min - th.t);
          return true;
        }
        doThrow(w, k);
        return true;
      }
      return false;
    }
    if (!isIdle(w)) return false;
    if (w.chambers[0]!.r === 'L' && k.fireHeld && canShoot(w, k) && (k.firePressed || !w.heldSinceShot)) {
      w.fireBufUntil = -1;
      th.f = 0;
      th.t = 0;
      rest(w, 'windup');
      cue(w, k, 'windup');
      if (fuseS(k) > 0 && k.def.thrown?.fuse_lights_on_windup) {
        th.lit = true;
        th.fuse = fuseS(k);
        cue(w, k, 'fuse_lit');
      }
      return true;
    }
    return false;
  },

  complete(w, k) {
    const th = w.thrown!;
    switch (w.act) {
      case 'windup_min':
        th.t = k.def.thrown!.windup_min_s;
        th.f = Math.min(1, th.t / k.def.thrown!.windup_full_s);
        doThrow(w, k);
        return;
      case 'recover':
        if (reserve(w, k) > 0) startAct(w, 'next', T.THROW_NEXT_ITEM_S);
        else {
          rest(w, 'empty');
          k.out.requestSwitchBack = true;
        }
        return;
      case 'next': {
        const a = w.ammoId;
        if (a && k.supply.take(a, 1) > 0) w.chambers[0] = { r: 'L', a };
        const has = w.chambers[0]!.r === 'L';
        rest(w, has ? 'idle' : 'empty');
        if (!has) k.out.requestSwitchBack = true;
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
    return w.chambers[0]!.r !== 'L' && reserve(w, k) > 0;
  },
  startReload(w) {
    startAct(w, 'next', T.THROW_NEXT_ITEM_S);
  },

  interrupt(w, k) {
    const th = w.thrown!;
    if (w.act === 'windup' || w.act === 'windup_min') {
      // putting a lit stick away is not an option: it is thrown at whatever power it has
      if (th.lit) doThrow(w, k);
      else {
        th.f = 0;
        th.t = 0;
        rest(w);
      }
    }
    w.pendingFire = false;
  },

  tick(w, k, dt) {
    const th = w.thrown!;
    if (w.act === 'windup') {
      th.t += dt;
      th.f = Math.min(1, th.t / k.def.thrown!.windup_full_s);
    }
    if (th.lit && w.chambers[0]!.r === 'L') {
      th.fuse -= dt;
      const warn = k.def.thrown?.cook_warning_s ?? 1;
      if (!th.sputtered && th.fuse <= warn) {
        th.sputtered = true;
        cue(w, k, 'fuse_sputter');
      }
      if (th.fuse <= 0) doThrow(w, k, true);
    }
  },

  pose(w, _k, p) {
    const th = w.thrown!;
    const pr = isIdle(w) ? 0 : progress(w);
    p.parts.windup = w.act === 'windup' ? th.f : w.act === 'recover' ? 1 - pr : 0;
    p.parts.fuse = th.lit ? th.fuse : 0;
    p.parts.item = w.chambers[0]!.r === 'L' ? 1 : w.act === 'next' ? pr : 0;
  },
};
