# economy

The price index and the single price function, shops placed in the world with daily-restocked shelves, buying,
selling, fences, On the Account, Fresh H.T. Notes and laundering, robbery payouts and heat, bounty hunting,
pelts, horse-sale hooks, bills and fines, the 7-chapter money curve and a campaign simulator.
Spec: `design/systems.md` 7, 8.7, 8.8, 11, 14.2-14.3; DECISIONS D13, D19, D23, D33, D51.

## Build once

```ts
const rules = createEconomyRules({ economy, weapons, ammo, upgrades, tack, breeds, world, honorUnlocks });
const state = createEconomyState();               // save this
```
`rules.cat` is the catalogue (every item as an `ItemDef`; `rules.cat.report` lists assigned prices, out-of-band
prices, stock exemptions and data overrides). `rules.world` is the shop world: `shops`, `byId`, `stockedAt`.
Shop ids are `<settlement>:<type>`, e.g. `adequate:gunsmith`. Region ids are world.json's; others are normalised.

## Prices: one function

`priceOf(rules.pricer, item, shop, ctx)`:
`base x region_mult x (1 - 0.001 x Decency) x town_talk x polish_mult (0.95 at Polish >= 40 in upper-tier shops)
x difficulty_mult x (1 - standing/100 x 5%) x (1 - sale)`; upgrades also x `class_cost_factor` of the weapon.
Fences sell at `x (1 + 0.0005 x Decency)` (Mild Peril's black market x1.5). `sellQuote` = base x buy fraction
(general store pelts 70%, trinkets 50%; gunsmith weapons 40%, parts 50% from rep level 2; butcher/trapper pelts
100%; jeweller gold 85%; fence stolen goods 55-70% per fence) x quality x condition x region; fences x(1 - 0.0005 x
Decency). **No-arbitrage cap**: an offer is always at least 1 cent below the cheapest price that item could be
bought for anywhere in the same context (deepest sale and Polish discount assumed), so no loop profits.
Chapter changes stock, not prices.

## Runtime API

- `economyDailyTick(rules, state, inv, ports)` at 04:00: restocks every shop (`shop_restocked`), settles laundering.
- Shop screen: `listShop(rules, state, shopId, ports)` -> `[{item, price_c, stock, locked, on_sale}]`;
  `quote`, `buy(rules, state, inv, shopId, itemId, ports, {count, payWith: 'cash'|'notes'|'signet', weaponCategory})`,
  `sellQuoteAt`, `sell(..., {count, stolen, quality, weaponUid})`, `shopsIn(rules, settlement)`.
  `buy` returns `use` (hand to `player.consume`) and `effects` (Trail, Polish, ledger marks, Cover deeds) to route.
- On the Account (signet, D13): upper-tier shops and signet-eligible stable stock, up to $500; no money spent; the
  wallet gets a net-zero pair of `on_the_account:...` entries for the ledger; Trail +20 +1/$10, Polish +10, a ledger mark,
  `fortune_drawn`, and Major money + recognition deeds if gang members watch.
- Fresh Notes: `receiveFreshNotes`, pay with `payWith:'notes'` (Trail +5 per $100), `launderAtFence` (75%, Trail +5),
  `launderViaJeweller` (80%, next day), `notesBuyIn` (tables 1:1), `splitHaul({stashNotes_c})` (<= $200 per job).
- Gunsmith reputation: `state.gunsmith_rep`, Territory-wide, 1 per $1 at gunsmiths; `gunsmithLevel` (0/200/600/1400/3000).
- Robbery: `robStore`, `robStagecoach`, `robTrain`, `robBank`, `burgleMansion` -> `{haul, heat, ...}`; `splitHaul`
  (40/30/30); `heatFor` (law/agency apply it; H.T. property: no bounty, Trail +20, Dossier +3, gang Hunch -3).
- Bounties: `generatePosters` (3 per region per week, deterministic), `bountyPay`, `targetBribe`, `hunterDeliveryPay`.
- Hunting: `peltQuality`, `peltIdFor`, `peltValue`.
- Bills: `bountyPayoffCost`/`payBounty`, `lawmanBribeCost`, `jailCost`, `codFee`, `payBill` (debts, never negative),
  `ticketPrice`, `stashRent`. Horses: `horseStableOffer`, `horseFairOffers` (bought horses capped below the stable price).
- Curve and sim: `targetCurve(money_curve, 7)`, `runCampaign`, `formatReport`. The report is written by
  `tests/economy/campaign.test.ts` to `tests/economy/campaign_report.txt`.

## Ports

`EconomyPorts { now, chapter, decency, worldSeed, decencyBand?, polish? (Cover), standing? (progression),
townTalk?, storyFlag? (missions), gangWatching? (Cover), difficulty?, bus? }`.

## Events

`purchase {shop, item, count, price_c, total_c, paid_with}`, `sale {shop, item, count, price_c, total_c, stolen}`,
`shop_restocked {shop, day, sale}`. Money moves raise the inventory's `money_changed`.
