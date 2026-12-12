/**
 * Single-shot block actions (D.9): trapdoor, rolling block, falling block (Hide Rifle, Creedmoor, Sparrow).
 * The shot leaves the weapon Spent; the reload is the cycle: open (with extraction) → insert → close → cock.
 * Every step persists across swaps: the breech stays open and the next reload resumes at the next step.
 * Fire pressed while Spent starts the sequence (auto_reload_on_empty); holding fire shoots as soon as it is ready.
 * Set trigger (upgrade): after cocking, a 0.15 s set step runs automatically while ADS is held.
 */
import type { Family, K } from '../kit';
import { canShoot, consumeFire, consumeReload, cue, endS, event, finishReload, isIdle, newSpec, perRoundS, progress, pull, rest, startAct, startS, wantFire, wantReload, commitFrac } from '../kit';
import type { WeaponState } from '../state';
import { m1 } from '../types';
import * as T from '../tuning';
import { reserve } from './common';

type Step = 'open' | 'blk_insert' | 'close' | 'cock' | null;

function nextStep(w: WeaponState): Step {
  const ch = w.chambers[0]!;
  if (!w.open) {
    if (ch.r === 'L') return w.hammer >= 1 ? null : 'cock';
    return 'open';
  }
  if (ch.r === 'L') return 'close';
  return 'blk_insert';
}

const cockS = (k: K): number => (k.def.reload.cock_s ?? 0) * m1(k.mods.reload_time_mult);

function startStep(w: WeaponState, k: K, s: Exclude<Step, null>): boolean {
  switch (s) {
    case 'open':
      startAct(w, 'open', startS(k.def, k.mods));
      cue(w, k, 'action_open');
      return true;
    case 'blk_insert': {
      const a = w.ammoId;
      const got = a ? k.supply.take(a, 1) : 0;
      if (!got) {
        cue(w, k, 'no_ammo');
        return false;
      }
      w.rl!.holding = a;
      startAct(w, 'blk_insert', perRoundS(k.def, k.mods));
      return true;
    }
    case 'close':
      startAct(w, 'close', endS(k.def, k.mods));
      return true;
    case 'cock':
      startAct(w, 'cock', cockS(k));
      cue(w, k, 'hammer_cock');
      return true;
  }
}

function begin(w: WeaponState, k: K, fireStarted: boolean): void {
  consumeReload(w);
  if (!w.reloading) {
    w.reloading = true;
    w.rl = { stage: 'item', kind: 'block', order: [], pos: 0, holding: null, target: 0, stopAfterItem: false, auto: fireStarted };
    event(k, { type: 'reload_started', kind: 'block' });
  }
  if (k.ctx.gilded?.valet) {
    startAct(w, 'blk_valet', 0.2);
    cue(w, k, 'valet');
    return;
  }
  advance(w, k);
}

function advance(w: WeaponState, k: K): void {
  const s = nextStep(w);
  if (!s) {
    rest(w);
    const fireStarted = !!w.rl?.auto;
    finishReload(w, k, false);
    if (fireStarted && k.fireHeld) w.pendingFire = true;
    return;
  }
  if (!startStep(w, k, s)) {
    rest(w);
    finishReload(w, k, true, 'no_ammo');
  }
}

export const block: Family = {
  react(w, k) {
    if (w.reloading) {
      // fire during the sequence arms a shot for when it is ready (there is nothing to fire before)
      if (wantFire(w) && w.act !== 'blk_valet') {
        consumeFire(w);
        if (w.rl) w.rl.auto = true;
      }
      return false;
    }
    if (!isIdle(w)) {
      if (w.act === 'set' && wantFire(w) && canShoot(w, k) && w.chambers[0]!.r === 'L') {
        rest(w); // fire wins over the set step: no lock
        return true;
      }
      return false;
    }
    const ch = w.chambers[0]!;
    const ready = !w.open && ch.r === 'L' && w.hammer >= 1;
    if (wantReload(w) && !ready) {
      if (reserve(w, k) > 0 || nextStep(w) === 'close' || nextStep(w) === 'cock') {
        begin(w, k, false);
        return true;
      }
      consumeReload(w);
      cue(w, k, 'no_ammo');
      return false;
    }
    if (ready) {
      if (k.mods.set_trigger_time_s && k.adsHeld && !w.setTrigger && !wantFire(w)) {
        startAct(w, 'set', k.mods.set_trigger_time_s);
        cue(w, k, 'set_trigger');
        return true;
      }
      if (wantFire(w) && canShoot(w, k)) {
        const a = ch.a ?? w.ammoId ?? '';
        ch.r = 'S';
        w.hammer = 0;
        const flags: Record<string, unknown> = { ...w.pendingFlags };
        consumeFire(w);
        cue(w, k, 'hammer_fall');
        pull(w, k, newSpec(a, { extraSpreadDeg: flags.drawFire ? T.DRAW_FIRE_SPREAD_ADD_DEG : 0, flags }));
        return true;
      }
      return false;
    }
    // not ready: a fire press starts (or resumes) the sequence
    if (wantFire(w) && canShoot(w, k) && k.settings.autoReloadOnEmpty) {
      consumeFire(w);
      if (reserve(w, k) > 0 || nextStep(w) === 'close' || nextStep(w) === 'cock') {
        begin(w, k, true);
        return true;
      }
      cue(w, k, 'dry_click');
      event(k, { type: 'dry_fire' });
      return false;
    }
    return false;
  },

  complete(w, k) {
    switch (w.act) {
      case 'open': {
        w.open = true;
        if (w.chambers[0]!.r === 'S') {
          w.chambers[0] = { r: 'E', a: null };
          cue(w, k, 'eject');
          cue(w, k, 'shell_drop');
        }
        advance(w, k);
        return;
      }
      case 'blk_insert': {
        const a = w.rl?.holding ?? w.ammoId;
        w.chambers[0] = { r: 'L', a };
        if (w.rl) w.rl.holding = null;
        cue(w, k, 'insert');
        event(k, { type: 'round_loaded', count: 1, ammoId: a ?? '' });
        advance(w, k);
        return;
      }
      case 'close':
        w.open = false;
        cue(w, k, 'action_close');
        if (!(k.def.reload.cock_s ?? 0)) w.hammer = 1; // cocked in the open (rolling block, Creedmoor)
        advance(w, k);
        return;
      case 'cock':
        w.hammer = 1;
        cue(w, k, 'hammer_cock', 'done');
        advance(w, k);
        return;
      case 'blk_valet': {
        const a = w.ammoId;
        if (w.chambers[0]!.r !== 'L' && a && k.supply.take(a, 1) > 0) w.chambers[0] = { r: 'L', a };
        w.open = false;
        w.hammer = 1;
        k.out.valetConsumed = true;
        advance(w, k);
        return;
      }
      case 'set':
        w.setTrigger = true;
        rest(w);
        return;
      default:
        rest(w);
    }
  },

  afterShot(w) {
    w.setTrigger = false;
    rest(w);
  },

  canReload(w, k) {
    const s = nextStep(w);
    return s !== null && (reserve(w, k) > 0 || s === 'close' || s === 'cock');
  },

  startReload(w, k, auto) {
    begin(w, k, auto);
  },

  interrupt(w, k, reason) {
    if (w.act === 'blk_insert' && w.rl?.holding) {
      if (progress(w) >= commitFrac(k.def)) w.chambers[0] = { r: 'L', a: w.rl.holding };
      else k.supply.give(w.rl.holding, 1);
      w.rl.holding = null;
    }
    if (w.act === 'set') w.setTrigger = false;
    if (w.reloading) {
      rest(w);
      finishReload(w, k, true, reason);
    } else if (!isIdle(w) && w.act !== 'hangfire') rest(w);
    w.pendingFire = false;
  },

  pose(w, k, p) {
    const pr = isIdle(w) ? 0 : progress(w);
    const open = w.act === 'open' ? pr : w.act === 'close' ? 1 - pr : w.open ? 1 : 0;
    p.parts.breech_block = open;
    if (k.def.tags.includes('falling_block')) p.parts.lever = open;
    p.parts.hammer = w.act === 'cock' ? pr : w.hammer;
    p.parts.trigger = k.fireHeld ? 1 : 0;
    p.parts.set_trigger = w.setTrigger ? 1 : w.act === 'set' ? pr : 0;
    p.parts.ejector_rod = w.act === 'open' ? pr : 0;
    p.chambers = [w.chambers[0]!.r === 'L' ? 'live' : w.chambers[0]!.r === 'S' ? 'spent' : 'empty'];
  },
};
