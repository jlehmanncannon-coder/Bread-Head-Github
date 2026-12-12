/**
 * Manually cycled repeaters: lever (D.5), pump (D.6) and bolt (D.7).
 * Chamber + tube/box magazine. Shot → NeedsCycle → Cycling (auto by default; bolt cycles on trigger release)
 * → Ready. Fire during cycling is buffered (0.20 s). The lever throw dips the viewmodel only; aim is untouched.
 * Reload: start → insert × n → end → cycle if the chamber is empty. Buttstock repeater swaps preloaded tubes.
 * Nordvik: magazine cut-off toggle; with it on, every shot is single-loaded through the action (0.45 s).
 */
import type { Family, K } from '../kit';
import { fireBuffered, beginReload, canShoot, commitFrac, consumeFire, consumeReload, cue, cycleS, emptyClick, endS, event, finishReload, fireDuringReload, isIdle, newSpec, openActionReact, perRoundS, progress, pull, rest, startAct, wantFire, wantReload } from '../kit';
import type { WeaponState } from '../state';
import { capacityOf } from '../state';
import * as T from '../tuning';
import { interruptBasic, reserve, take } from './common';

const isPump = (k: K): boolean => k.def.action_type === 'pump';
const isBolt = (k: K): boolean => k.def.action_type === 'bolt';
const isButt = (k: K): boolean => k.def.reload_type === 'tube_butt_swap';
const hasCutoff = (k: K): boolean => k.def.reload_type === 'side_gate_single';

function startCycle(w: WeaponState, k: K): void {
  const c = cycleS(w, k.def, k.mods);
  startAct(w, 'cycling', isButt(k) ? c * T.BUTTSTOCK_LEVER_FRAC : c);
  cue(w, k, isPump(k) ? 'pump_back' : isBolt(k) ? 'bolt_open' : 'lever_out');
}

function feed(w: WeaponState, k: K): void {
  const ch = w.chambers[0]!;
  if (ch.r === 'S') cue(w, k, 'shell_drop');
  if (!w.cutoff && w.tube.length > 0) {
    const a = w.tube.shift()!;
    w.chambers[0] = { r: 'L', a };
  } else w.chambers[0] = { r: 'E', a: null };
  w.needsCycle = false;
}

function shoot(w: WeaponState, k: K, slam: boolean): void {
  const ch = w.chambers[0]!;
  const a = ch.a ?? w.ammoId ?? '';
  ch.r = 'S';
  const flags: Record<string, unknown> = { ...w.pendingFlags };
  let add = flags.drawFire ? T.DRAW_FIRE_SPREAD_ADD_DEG : 0;
  if (slam) {
    flags.slamFire = true;
    add += T.SLAM_FIRE_SPREAD_ADD_DEG;
  }
  consumeFire(w);
  cue(w, k, 'hammer_fall');
  pull(w, k, newSpec(a, { extraSpreadDeg: add, flags }));
}

function bestSpare(w: WeaponState): number {
  const sp = w.spares ?? [];
  let j = -1;
  for (let i = 0; i < sp.length; i++) if (j < 0 || sp[i]! > sp[j]!) j = i;
  return j;
}

function tubeSwapReady(w: WeaponState): boolean {
  const j = bestSpare(w);
  return j >= 0 && w.spares![j]! > w.tube.length;
}

function startTubeSwap(w: WeaponState, k: K, auto: boolean): void {
  consumeReload(w);
  w.fireBufUntil = -1;
  w.reloading = true;
  w.rl = { stage: 'item', kind: 'tube_swap', order: [], pos: 0, holding: null, target: -1, stopAfterItem: false, auto };
  event(k, { type: 'reload_started', kind: 'tube_swap' });
  startAct(w, 'tube_swap', (k.def.reload.full_s ?? 1.4) * (k.mods.reload_time_mult ?? 1));
  cue(w, k, 'tube_swap');
}

function finishTubeSwap(w: WeaponState, k: K): void {
  const j = bestSpare(w);
  if (j >= 0) {
    const incoming = w.spares![j]!;
    w.spares![j] = w.tube.length;
    const a = w.spareAmmo ?? w.ammoId ?? '';
    w.tube = Array.from({ length: incoming }, () => a);
    event(k, { type: 'round_loaded', count: incoming, ammoId: a });
  }
  cue(w, k, 'tube_swap', 'done');
  rest(w);
  finishReload(w, k, false);
  if (w.chambers[0]!.r !== 'L' && w.tube.length > 0) startCycle(w, k);
}

export const repeater: Family = {
  react(w, k) {
    if (w.reloading) {
      if (fireBuffered(w) && canShoot(w, k)) {
        if (w.act === 'tube_swap') {
          consumeFire(w);
          w.pendingFire = true;
          if (progress(w) < commitFrac(k.def)) {
            rest(w);
            finishReload(w, k, true, 'fire');
          } else if (w.rl) w.rl.stopAfterItem = true;
          return true;
        }
        if (w.act === 'reload_end') return false;
        fireDuringReload(w, k);
        return true;
      }
      return false;
    }
    if (!isIdle(w)) return false;
    if (openActionReact(w, k)) return true;
    if (w.open) return false; // an open gate or breech waits for reload (resume) or fire (close)
    if (hasCutoff(k) && take(k, 'altReloadPressed')) {
      startAct(w, 'toggle', T.CUTOFF_TOGGLE_S);
      cue(w, k, 'toggle');
      return true;
    }
    const ch = w.chambers[0]!;
    if (wantReload(w)) {
      consumeReload(w);
      if (this.canReload(w, k)) {
        this.startReload(w, k, false);
        return true;
      }
      cue(w, k, 'no_ammo');
      return false;
    }
    // cycling after a shot
    if (w.needsCycle) {
      const auto = isBolt(k) ? k.settings.bolt === 'auto' || !k.fireHeld : k.settings.autoCycle;
      if (auto) {
        startCycle(w, k);
        return true;
      }
      if (!isBolt(k) && wantFire(w)) {
        consumeFire(w);
        startCycle(w, k);
        return true;
      }
      return false;
    }
    if (ch.r === 'L') {
      const slam = isPump(k) && k.fireHeld && w.heldSinceShot;
      if ((wantFire(w) || slam) && canShoot(w, k)) {
        shoot(w, k, slam && !wantFire(w));
        return true;
      }
      return false;
    }
    // chamber empty or spent, no cycle pending
    if (ch.r === 'S' || (ch.r === 'E' && w.tube.length > 0 && !w.cutoff)) {
      w.needsCycle = true;
      return true;
    }
    if (w.cutoff && ch.r === 'E' && wantFire(w) && reserve(w, k) > 0) {
      consumeFire(w);
      w.pendingFire = true;
      startAct(w, 'single_load', T.CUTOFF_SINGLE_LOAD_S * (k.mods.reload_time_mult ?? 1));
      cue(w, k, 'insert');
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
      case 'cycling':
        cue(w, k, isPump(k) ? 'pump_forward' : isBolt(k) ? 'bolt_close' : 'lever_in');
        feed(w, k);
        if (isButt(k)) {
          const c = cycleS(w, k.def, k.mods);
          startAct(w, 'hammer', c * (1 - T.BUTTSTOCK_LEVER_FRAC));
          cue(w, k, 'hammer_cock');
          return;
        }
        rest(w);
        return;
      case 'hammer':
        cue(w, k, 'hammer_cock', 'done');
        rest(w);
        return;
      case 'toggle':
        w.cutoff = !w.cutoff;
        rest(w);
        return;
      case 'single_load': {
        const a = w.ammoId;
        if (a && k.supply.take(a, 1) > 0) {
          w.chambers[0] = { r: 'L', a };
          event(k, { type: 'round_loaded', count: 1, ammoId: a });
        }
        rest(w);
        return;
      }
      case 'tube_swap':
        finishTubeSwap(w, k);
        return;
      default:
        rest(w);
    }
  },

  afterShot(w) {
    w.needsCycle = true;
    rest(w, 'needs_cycle');
  },

  canReload(w, k) {
    if (isButt(k) && tubeSwapReady(w)) return true;
    const cap = capacityOf(k.def, k.mods);
    if (w.tube.length < cap && reserve(w, k) > 0) return true;
    return w.chambers[0]!.r !== 'L' && w.tube.length > 0 && !w.cutoff;
  },

  startReload(w, k, auto) {
    consumeReload(w);
    if (isButt(k) && tubeSwapReady(w)) return startTubeSwap(w, k, auto);
    const cap = capacityOf(k.def, k.mods);
    if (!(w.tube.length < cap && reserve(w, k) > 0)) {
      // tube full but chamber empty: just cycle
      startCycle(w, k);
      return;
    }
    beginReload(w, k, k.def.reload_type === 'tube_front' ? 'tube_front' : k.def.reload_type === 'side_gate_single' ? 'side_gate' : 'tube', auto);
  },

  interrupt(w, k, reason) {
    if (w.act === 'tube_swap') {
      if (progress(w) >= commitFrac(k.def)) finishTubeSwap(w, k);
      else {
        rest(w);
        finishReload(w, k, true, reason);
      }
      return;
    }
    interruptBasic(w, k, reason, (s) => {
      if (s.act === 'cycling' || s.act === 'hammer') s.needsCycle = s.chambers[0]!.r !== 'L';
      rest(s, s.needsCycle ? 'needs_cycle' : 'idle');
    });
  },

  rNext(w, k) {
    const cap = capacityOf(k.def, k.mods);
    if (w.tube.length >= cap) return null;
    return { type: 'insert', target: -1, dur: perRoundS(k.def, k.mods) };
  },
  rApply(w, _k, type, _target, ammo) {
    if (type === 'insert' && ammo) w.tube.push(ammo);
  },
  rEndDur: (_w, k) => endS(k.def, k.mods),
  rClosed(w, k) {
    if (w.chambers[0]!.r !== 'L' && (w.tube.length > 0 || w.chambers[0]!.r === 'S') && (k.def.reload.chamber_cycle_on_end || true)) startCycle(w, k);
  },
  rFillAll(w, k) {
    const cap = capacityOf(k.def, k.mods);
    const a = w.ammoId;
    if (!a) return;
    const got = k.supply.take(a, cap - w.tube.length);
    for (let i = 0; i < got; i++) w.tube.push(a);
    event(k, { type: 'round_loaded', count: got, ammoId: a });
  },

  pose(w, k, p) {
    const pr = isIdle(w) ? 0 : progress(w);
    const cyc = w.act === 'cycling' ? Math.sin(Math.PI * pr) : 0;
    if (isPump(k)) p.parts.pump = cyc;
    else if (isBolt(k)) p.parts.bolt = w.act === 'cycling' ? Math.sin(Math.PI * pr) : w.needsCycle && w.act === 'needs_cycle' ? 0 : 0;
    else {
      p.parts.lever = cyc;
      p.viewmodelDip_deg = T.LEVER_VIEWMODEL_DIP_DEG * cyc;
    }
    let hammer = w.chambers[0]!.r === 'S' || w.needsCycle ? 0 : 1;
    if (w.act === 'cycling') hammer = Math.max(cyc, pr > 0.5 ? 1 : 0);
    if (w.act === 'hammer') hammer = pr;
    if (!isBolt(k)) p.parts.hammer = hammer;
    p.parts.trigger = k.fireHeld ? 1 : 0;
    const gate = w.act === 'reload_start' ? pr : w.act === 'reload_end' ? 1 - pr : w.open || w.reloading ? 1 : 0;
    p.parts.loading_gate = gate;
    if (isBolt(k) && w.act === 'single_load') p.parts.bolt = 1;
    p.chambers = [w.chambers[0]!.r === 'L' ? 'live' : w.chambers[0]!.r === 'S' ? 'spent' : 'empty'];
    p.tubeCount = w.tube.length;
    if (hasCutoff(k)) p.parts.cutoff = w.cutoff ? 1 : 0;
  },
};
