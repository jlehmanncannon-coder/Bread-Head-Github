/**
 * Break actions (D.8): Coach Gun, Best Grade, Goose Gun, Express Double Rifle, Parcel Gun, and the
 * break-action pistols (Pocket Persuader, Signal Pistol).
 * Fire → barrel 1; the next press fires barrel 2 after min_shot_interval_s. Coach Gun (external hammers,
 * two barrels) alt-fire: both at once (kick ×1.8, pellets ×2). External hammers are cocked during the close;
 * an uncocked barrel cocks in 0.12 s when fire is held. Reload: open (ejectors throw empties) → pluck each
 * spent barrel without ejectors → insert → close. Fire while open closes at once with what is loaded.
 * The derringer re-cocks its single hammer between barrels (cycle_s), so its interval is max(cycle, min interval).
 */
import type { Family, K } from '../kit';
import { fireBuffered, beginReload, canShoot, consumeFire, consumeReload, cue, emptyClick, endS, event, fireDuringReload, isIdle, newSpec, openActionReact, perRoundS, perSpentS, progress, pull, rest, startAct, startS, wantFire, wantReload } from '../kit';
import type { WeaponState } from '../state';
import * as T from '../tuning';
import { interruptBasic, reserve, take } from './common';

const hasEjectors = (k: K): boolean => k.def.tags.includes('has_ejectors');
const manualHammers = (k: K): boolean => k.def.tags.includes('manual_hammer');
const isPistol = (k: K): boolean => k.def.action_type === 'break_action_pistol';
const canDouble = (k: K): boolean => manualHammers(k) && k.def.capacity >= 2 && k.def.tags.includes('smoothbore');

function nextBarrel(w: WeaponState): number {
  return w.chambers.findIndex((c) => c.r === 'L');
}

function interval(k: K): number {
  return isPistol(k) ? Math.max(k.def.timings.min_shot_interval_s, k.def.timings.cycle_s) : k.def.timings.min_shot_interval_s;
}

export const breakaction: Family = {
  react(w, k) {
    if (w.reloading) {
      if (fireBuffered(w) && canShoot(w, k)) {
        if (w.act === 'reload_end') return false;
        fireDuringReload(w, k);
        return true;
      }
      return false;
    }
    if (!isIdle(w)) return false;
    if (openActionReact(w, k)) return true;
    if (w.open) return false; // an open gate or breech waits for reload (resume) or fire (close)
    if (wantReload(w)) {
      consumeReload(w);
      if (this.canReload(w, k)) {
        this.startReload(w, k, false);
        return true;
      }
      cue(w, k, 'no_ammo');
      return false;
    }
    // both barrels (Coach Gun)
    if (canDouble(k) && k.altPressed && canShoot(w, k)) {
      take(k, 'altPressed');
      const loaded = w.chambers.filter((c) => c.r === 'L');
      if (loaded.length >= 2) {
        const a = loaded[0]!.a ?? w.ammoId ?? '';
        for (const c of w.chambers) if (c.r === 'L') c.r = 'S';
        w.cocked = w.cocked.map(() => false);
        consumeFire(w);
        cue(w, k, 'hammer_fall');
        pull(w, k, newSpec(a, { kickMult: T.DOUBLE_DISCHARGE_KICK_MULT, pelletsMult: 2, wearMult: 2, flags: { bothBarrels: true } }));
        return true;
      }
      if (loaded.length === 1) w.fireBufUntil = w.clock + T.INPUT_BUFFER_FIRE_S;
    }
    if (wantFire(w) && canShoot(w, k)) {
      const i = nextBarrel(w);
      if (i < 0) {
        emptyClick(w, k);
        return true;
      }
      if (manualHammers(k) && w.cocked[i] === false) {
        if (k.fireHeld) {
          w.pendingFire = true;
          w.fireBufUntil = -1;
          w.idx = i;
          startAct(w, 'cock', T.HAMMER_COCK_S);
          cue(w, k, 'hammer_cock');
          return true;
        }
        return false;
      }
      const ch = w.chambers[i]!;
      const a = ch.a ?? w.ammoId ?? '';
      ch.r = 'S';
      w.cocked[i] = false;
      w.idx = i;
      const flags: Record<string, unknown> = { ...w.pendingFlags };
      consumeFire(w);
      cue(w, k, 'hammer_fall');
      pull(w, k, newSpec(a, { extraSpreadDeg: flags.drawFire ? T.DRAW_FIRE_SPREAD_ADD_DEG : 0, flags }));
      return true;
    }
    return false;
  },

  complete(w, k) {
    if (w.act === 'cock') {
      w.cocked[w.idx] = true;
      rest(w);
      return;
    }
    rest(w);
    void k;
  },

  afterShot(w, k) {
    if (isPistol(k)) cue(w, k, 'hammer_cock');
    startAct(w, 'recover', interval(k));
    if (isPistol(k)) w.cocked = w.cocked.map(() => true);
  },

  canReload(w, k) {
    return reserve(w, k) > 0 && w.chambers.some((c) => c.r !== 'L');
  },

  startReload(w, k, auto) {
    consumeReload(w);
    beginReload(w, k, 'break', auto);
  },

  interrupt(w, k, reason) {
    interruptBasic(w, k, reason, (s) => rest(s));
  },

  rStartDur: (_w, k) => startS(k.def, k.mods),
  rOpened(w, k) {
    w.rl!.order = w.chambers.map((_, i) => i);
    w.rl!.pos = 0;
    if (hasEjectors(k) && w.rl!.stage !== 'resumed') {
      let n = 0;
      for (const c of w.chambers)
        if (c.r === 'S') {
          c.r = 'E';
          c.a = null;
          n++;
        }
      if (n) cue(w, k, 'eject');
    }
  },
  rNext(w, k) {
    const rl = w.rl!;
    if (reserve(w, k) <= 0) return null;
    while (rl.pos < rl.order.length) {
      const i = rl.order[rl.pos]!;
      const c = w.chambers[i]!;
      if (c.r === 'S') return { type: 'eject', target: i, dur: perSpentS(k.def, k.mods) };
      if (c.r === 'E') return { type: 'insert', target: i, dur: perRoundS(k.def, k.mods) };
      rl.pos++;
    }
    return null;
  },
  rApply(w, _k, type, target, ammo) {
    if (target < 0) return;
    if (type === 'eject') w.chambers[target] = { r: 'E', a: null };
    else {
      w.chambers[target] = { r: 'L', a: ammo };
      if (w.rl) w.rl.pos++;
    }
  },
  rEndDur: (_w, k) => endS(k.def, k.mods),
  rClosed(w) {
    w.cocked = w.chambers.map(() => true);
    w.idx = Math.max(0, nextBarrel(w));
  },
  rFillAll(w, k) {
    const a = w.ammoId;
    let n = 0;
    for (let i = 0; i < w.chambers.length; i++)
      if (w.chambers[i]!.r !== 'L' && a && k.supply.take(a, 1) > 0) {
        w.chambers[i] = { r: 'L', a };
        n++;
      }
    event(k, { type: 'round_loaded', count: n, ammoId: a ?? '' });
  },

  pose(w, k, p) {
    const pr = isIdle(w) ? 0 : progress(w);
    const open = w.act === 'reload_start' ? pr : w.act === 'reload_end' ? 1 - pr : w.open || w.reloading ? 1 : 0;
    p.parts.barrel_group = open;
    p.parts.hammer = manualHammers(k) || isPistol(k) ? (w.act === 'cock' ? pr : w.cocked[w.idx] ? 1 : 0) : 0;
    p.parts.hammer_left = manualHammers(k) && w.cocked.length > 1 ? (w.cocked[1] ? 1 : 0) : 0;
    p.parts.trigger = k.fireHeld ? 1 : 0;
    p.parts.ejector_rod = w.act === 'reload_start' && hasEjectors(k) ? pr : 0;
    p.chambers = w.chambers.map((c) => (c.r === 'L' ? 'live' : c.r === 'S' ? 'spent' : 'empty'));
  },
};
