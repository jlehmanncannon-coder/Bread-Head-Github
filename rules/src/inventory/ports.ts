import type { EventBus, GameTime } from '../core';
import type { ItemLookup } from './types';

/** What the inventory needs from outside. Integration supplies these. */
export interface InventoryPorts {
  /** The game clock (game seconds). Used to stamp ledger entries. */
  now?: () => GameTime;
  /** Item definitions; the economy's catalogue provides `lookup`. */
  items: ItemLookup;
  /** Events go here when given. */
  bus?: EventBus;
  /**
   * Gunplay: may this upgrade be fitted to this weapon with these parts already on it?
   * When absent every fit is allowed (gunplay checks compat and Tune budget on its side).
   */
  canFitUpgrade?: (weaponId: string, upgradeId: string, fitted: readonly string[]) => boolean;
}

/** Satchel tunables (economy.json `satchel`). */
export interface SatchelData {
  consumable_stacks: number;
  stack_size: number;
  valuables: number;
  pelts: { small: number; medium: number; large: number };
  keepsakes: number;
  upgrade_tiers: number;
  upgrade_stacks: number;
  post_office_stash_c_per_day: number;
}
