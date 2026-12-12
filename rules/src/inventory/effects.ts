/**
 * The inventory's EffectSink: handles `money` and `item`, ignores every other kind.
 * Money effects that would overdraw the wallet pay what they can and leave a Debt (never a negative balance).
 * Item effects that do not fit are reported through `onOverflow` (the client drops them on the ground).
 */
import type { Effect, EffectSink } from '../core';
import { addItem, removeItem } from './inventory';
import type { InventoryPorts, SatchelData } from './ports';
import type { InventoryState } from './types';
import { charge, credit } from './wallet';

export interface InventorySinkOptions {
  onOverflow?: (id: string, count: number) => void;
  /** Reason used when an effect carries none. */
  defaultReason?: string;
}

export function applyInventoryEffect(inv: InventoryState, e: Effect, ports: InventoryPorts, data: SatchelData, opts: InventorySinkOptions = {}): void {
  if (e.kind === 'money') {
    const reason = e.reason ?? opts.defaultReason ?? 'effect';
    const c = Math.trunc(e.cents);
    if (c >= 0) credit(inv.wallet, c, reason, ports);
    else charge(inv.wallet, -c, reason, ports);
  } else if (e.kind === 'item') {
    if (e.count >= 0) {
      const r = addItem(inv, e.id, Math.trunc(e.count), ports, data, { reason: 'effect' });
      if (r.overflow > 0) {
        opts.onOverflow?.(e.id, r.overflow);
        ports.bus?.emit('item_lost', { id: e.id, count: r.overflow, where: 'dropped', reason: 'no_room' });
      }
    } else removeItem(inv, e.id, Math.trunc(-e.count), ports, { reason: 'effect' });
  }
}

export function createInventorySink(inv: InventoryState, ports: InventoryPorts, data: SatchelData, opts: InventorySinkOptions = {}): EffectSink {
  return { apply: (e) => applyInventoryEffect(inv, e, ports, data, opts) };
}
