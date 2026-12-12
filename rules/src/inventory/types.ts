/**
 * Plain data shapes shared by inventory, economy and camp. Everything here is JSON-safe.
 * Money is integer cents everywhere.
 */
import type { GameTime } from '../core';

export type ItemCategory =
  | 'food'
  | 'drink'
  | 'tonic'
  | 'tobacco'
  | 'tool'
  | 'explosive'
  | 'ammo'
  | 'weapon'
  | 'upgrade'
  | 'tack'
  | 'outfit'
  | 'disguise'
  | 'pelt'
  | 'meat'
  | 'trinket'
  | 'gold'
  | 'valuable'
  | 'book'
  | 'document'
  | 'keepsake'
  | 'horse'
  | 'service';

/** Where an item lives when the player owns it. */
export type ContainerClass =
  | 'consumable'
  | 'valuable'
  | 'pelt_small'
  | 'pelt_medium'
  | 'pelt_large'
  | 'document'
  | 'keepsake'
  | 'ammo'
  | 'weapon'
  | 'upgrade'
  | 'tack'
  | 'outfit'
  | 'none';

export type ItemClass = 'low' | 'middle' | 'upper';

/** Stock gating copied from the source data (gunplay/horse files) or set by the economy. */
export interface StockGate {
  min_gunsmith_tier?: number;
  min_gunsmith_rep?: number;
  /** Settlement ids that carry it regardless of tier. */
  shops?: string[];
  story_flag?: string;
  min_chapter?: number;
  /** Not on any shelf at all (for example an emplaced gun). */
  never_stocked?: boolean;
}

/** What using a consumable does. The player module applies it. */
export interface ItemUse {
  fed?: number;
  health?: number;
  nerve?: number;
  nerve_regen_per_s?: number;
  nerve_regen_s?: number;
  health_cap_bonus_frac?: number;
  health_cap_bonus_game_h?: number;
  polish?: number;
  grime?: number;
  grime_set?: number;
  /** For lockpicks, disguises: uses before the item is gone. */
  uses?: number;
}

/**
 * The item record every shop understands (systems.md 11.2 "Shop interface for other agents"):
 * `{item_id, base_price_c, shop_tags[], class, legal, signet_eligible}` plus inventory fields.
 */
export interface ItemDef {
  item_id: string;
  name: string;
  category: ItemCategory;
  container: ContainerClass;
  base_price_c: number;
  shop_tags: string[];
  class: ItemClass;
  legal: boolean;
  signet_eligible: boolean;
  stack_size: number;
  /** Which data file the record came from. */
  source: 'price_index' | 'weapons' | 'ammo' | 'upgrades' | 'tack' | 'outfits' | 'pelts' | 'supplement';
  gate?: StockGate;
  use?: ItemUse;
  /** True when the price was not in the data and the economy had to assign one. */
  price_assigned?: string;
  rounds_per_box?: number;
  weapon_category?: string;
  upgrade_slot?: string;
  tack_slot?: string;
  inventory_slots?: number;
  outfit_class?: ItemClass;
  disguise?: number;
  /** Rough consumables are confiscated by the agency's valet (10.6). */
  rough?: boolean;
}

export type ItemLookup = (id: string) => ItemDef | undefined;

export interface Stack {
  id: string;
  count: number;
  stolen?: boolean;
  /** Pelt quality 1..3 stars. */
  quality?: number;
}

export interface WeaponRecord {
  uid: string;
  weapon_id: string;
  /** Upgrade ids fitted, in slot order. */
  fitted: string[];
  /** 0..1, for resale. Gunplay owns wear; this is a copy for pricing. */
  condition: number;
  stolen: boolean;
  location: 'carried' | 'horse' | 'camp' | 'trunk' | 'cod';
}

export type Currency = 'cash' | 'notes';

export interface LedgerEntry {
  seq: number;
  t: GameTime;
  currency: Currency;
  delta_c: number;
  balance_c: number;
  reason: string;
}

export interface LedgerTotals {
  in_c: number;
  out_c: number;
  count: number;
}

export interface Debt {
  id: string;
  reason: string;
  amount_c: number;
  created_t: GameTime;
}

export interface WalletState {
  cash_c: number;
  /** Fresh H.T. Notes: wired money, spendable at shops, never in the Kitty until washed. */
  fresh_notes_c: number;
  seq: number;
  /** The most recent entries (ring buffer, newest last). */
  ledger: LedgerEntry[];
  /** Lifetime totals keyed by the full reason string. */
  totals: Record<string, LedgerTotals>;
  debts: Debt[];
  next_debt: number;
}

export interface SatchelState {
  /** Trapper-crafted satchel upgrades, 0..3. */
  tier: number;
  stacks: Stack[];
}

export interface SaddlebagState {
  tack_id: string;
  /** Number of stacks it holds (tack.json `inventory_slots`). */
  slots: number;
  stacks: Stack[];
}

export interface CargoState {
  small: number;
  medium: number;
  large: number;
  stacks: Stack[];
}

export interface StashState {
  /** null = unlimited stacks. */
  slots: number | null;
  stacks: Stack[];
}

export interface InventoryState {
  wallet: WalletState;
  satchel: SatchelState;
  saddlebags: SaddlebagState | null;
  cargo: CargoState;
  stashes: Record<string, StashState>;
  weapons: WeaponRecord[];
  next_weapon: number;
  /** Rounds per ammo id. Gunplay owns how many fit on the belt; this is the owned count. */
  ammo: Record<string, number>;
  /** Unfitted gun parts. */
  parts: Record<string, number>;
  outfits: string[];
  tack: string[];
}

export type ContainerRef =
  | { kind: 'satchel' }
  | { kind: 'saddlebags' }
  | { kind: 'cargo' }
  | { kind: 'stash'; id: string };
