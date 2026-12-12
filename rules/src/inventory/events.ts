import type { Currency } from './types';

/** Events the inventory announces on the core EventBus. */
export interface MoneyChangedEvent {
  currency: Currency;
  delta_c: number;
  balance_c: number;
  reason: string;
}

export interface ItemMovedEvent {
  id: string;
  count: number;
  /** satchel, saddlebags, cargo, stash:<id>, weapons, ammo, parts, outfits, tack, dropped */
  where: string;
  stolen?: boolean;
  reason?: string;
}

declare module '../core/events' {
  interface RuleEvents {
    money_changed: MoneyChangedEvent;
    item_gained: ItemMovedEvent;
    item_lost: ItemMovedEvent;
  }
}

export {};
