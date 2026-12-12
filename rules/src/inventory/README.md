# inventory

The wallet (integer cents, with a ledger), the satchel and other containers, and the records for owned weapons
(with fitted parts), ammo, loose parts, outfits and tack. Spec: `design/systems.md` 1.4, 7.3, 11.7, 19.6.
Handles the `money` and `item` Effects.

## Plain data

- `InventoryState`: `wallet`, `satchel {tier, stacks}`, `saddlebags {tack_id, slots, stacks} | null`,
  `cargo {small, medium, large, stacks}`, `stashes {id: {slots|null, stacks}}`, `weapons: WeaponRecord[]`,
  `ammo {ammo_id: rounds}`, `parts {upgrade_id: count}`, `outfits: string[]`, `tack: string[]`.
- `Stack {id, count, stolen?, quality?}`: stolen and clean, and pelts of different quality, never share a stack.
- `WeaponRecord {uid, weapon_id, fitted[], condition, stolen, location}`.
- `WalletState {cash_c, fresh_notes_c, ledger[], totals{reason: {in_c,out_c,count}}, debts[]}`.
- `ItemDef`: the shop interface record of 11.2 (`item_id, base_price_c, shop_tags, class, legal, signet_eligible`)
  plus `category`, `container`, `stack_size`, `use`, `gate`. The economy's catalogue builds them; this is the
  global item registry the DECISIONS gap list asks for.

## API

- Wallet: `createWallet`, `credit(w, c, reason)`, `debit(w, c, reason)` (all-or-nothing, returns false),
  `debitUpTo`, `charge` (bills: pays what it can, the rest becomes a `Debt`; never negative), `payDebts`,
  `canAfford`, `totalsBy(w, depth)`. Every call takes a non-empty reason; amounts must be non-negative integers.
  Reasons are `category:detail:...` (`buy:gunsmith:weapon:<id>`, `income:bounty`, `kitty:contribution`,
  `launder:fence`, `on_the_account:...`, `fine:...`). Pass `'notes'` as the currency for Fresh H.T. Notes.
- Items: `addItem(inv, id, n, ports, satchelData, {stolen, quality, into})` returns placed/overflow;
  `removeItem`, `countItem`, `canAdd`, `moveItem`, `setSaddlebags`, `setCargoSlots` (from the horse's
  `cargo_slots`), `addStash`, `setSatchelTier`, `spendRounds`, `fitUpgrade`/`removeUpgrade` (calls
  `ports.canFitUpgrade` for gunplay's compat and Tune checks), `removeWeapon`, `carriedStacks`, `satchelUsage`.
- Effects: `createInventorySink(inv, ports, satchelData)`.

## Ports

`InventoryPorts { items (lookup), now?, bus?, canFitUpgrade? }`. `SatchelData` is `economy.json satchel`.

## Events

`money_changed {currency, delta_c, balance_c, reason}`, `item_gained` / `item_lost {id, count, where, stolen?, reason?}`.

## Satchel screen

Tabs map to `container`: `consumable` (6 stacks of 10, +2 stacks per satchel tier), `valuable` (20),
`pelt_small/medium/large` (20/6/2), `document` (unlimited), `keepsake` (12). Draw from `carriedStacks` and
`satchelUsage`; footer shows `wallet.cash_c` and `wallet.fresh_notes_c`. Use `moveItem` for "stash at next stash
point". The Ledger journal tab reads `wallet.ledger` and `totalsBy`.
