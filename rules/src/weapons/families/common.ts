/** Helpers shared by several families. */
import type { Chamber, WeaponState } from '../state';
import { capacityOf } from '../state';
import type { K } from '../kit';
import { cancelReload, cue, isIdle, rest } from '../kit';

export const anyLive = (ch: readonly Chamber[]): boolean => ch.some((c) => c.r === 'L');
export const countLive = (ch: readonly Chamber[]): number => ch.reduce((n, c) => n + (c.r === 'L' ? 1 : 0), 0);
export const live = (a: string | null): Chamber => ({ r: 'L', a });
export const empty = (): Chamber => ({ r: 'E', a: null });

/** Rounds of the selected ammo available in the reserve. */
export const reserve = (w: WeaponState, k: K, ammoId = w.ammoId): number => (ammoId ? k.supply.count(ammoId) : 0);

/** Consume a one-shot edge so a second react() in the same step does not see it again. */
export function take(k: K, key: 'altPressed' | 'altReloadPressed' | 'cockPressed' | 'interactPressed' | 'firePressed' | 'reloadPressed'): boolean {
  const v = k[key];
  k[key] = false;
  return v;
}

/**
 * Spare cylinders (D.2), preloaded tubes (D.5 Buttstock) and the loading block (D.3) refill from the reserve
 * after OUT_OF_COMBAT_REFILL_S holstered out of combat.
 */
export function refillWhileHolstered(w: WeaponState, k: K): void {
  const cap = capacityOf(k.def, k.mods);
  if (w.spares && w.spareAmmo !== undefined) {
    const ammo = w.ammoId;
    if (ammo) {
      for (let i = 0; i < w.spares.length; i++) {
        const need = cap - w.spares[i]!;
        if (need > 0) w.spares[i] = w.spares[i]! + k.supply.take(ammo, need);
      }
      w.spareAmmo = ammo;
    }
  }
  if (w.blockLoaded === false) w.blockLoaded = true;
}

/** Default interrupt: cancel the reload; transient acts fall back to their resting state. */
export function interruptBasic(w: WeaponState, k: K, reason: string, revert: (w: WeaponState) => void): void {
  if (w.reloading) cancelReload(w, k, reason);
  if (!isIdle(w)) revert(w);
  w.pendingFire = false;
}

export function noteNoAmmo(w: WeaponState, k: K): void {
  cue(w, k, 'no_ammo');
}

export { rest };
