# camp

The gang camp: Spirits, the Kitty and its ledger, weekly dues, upgrades and their unlocks, chores, systemic camp
events on the daily tick, companion-activity hooks, moving camp, and the Chapter 6 suspension.
Spec: `design/systems.md` 12, 6.3.1 (kitty excess), 11.6 (gang split); data `economy.json camp`.

## Plain data

`CampState {region, site, spirits, kitty_c, kitty_ledger[], kitty_totals, upgrades{id: tier}, chore_spirits_today,
day, week_known_take_c, week_paid_c, known_take_since_contribution_c, daily{tonics, ammo_refill, fast_travel},
close_call_days, forced_move_by, party_nights_left, log[], moves, suspended}`.

## API

- `createCamp(data, region, site)`; `campDailyTick(data, camp, day, CampDayContext, worldSeed)` at 04:00
  (catches up several days; returns events, effects and the weekly dues result).
- Kitty: `contribute(camp, inv, cents, membersPresent)` (cash only, Fresh Notes refused; the 6.3.1 excess rule
  returns `hunch` + `gossip` Effects), `receiveKitty(camp, cents, reason)` (gang job 40% share), `noteKnownTake`,
  `duesExpected`.
- Upgrades: `nextUpgradeCost(data, camp, id, balanceBooks)`, `buyUpgrade(data, camp, id, {balanceBooks, memberLooking})`,
  `campFacts` (free stew/coffee, tonics per day, stash slots, search cut, lookout radius, Trail decay mult, map-table
  fast travel, bathtub, games box, dog), `claimFree`.
- `doChore`, `companionOffers`, `completeCompanionActivity`, `resolveCampEvent(id, choice)`, `partyNight`,
  `spiritsBand`, `spiritsEffects`.
- Moving: `campSites(world, region)` (POIs tagged `gang_camp_candidate`), `moveCamp(data, camp, to, {chapter, story,
  allowedRegions, sites})` ($150 from the Kitty from Ch3; story moves free; returns a `trail_reset` Effect),
  `setCampSuspended` (Chapter 6 exile).

## Ports and events

`CampPorts {now?, bus?}`, `CampDayContext {members, region_tier, region_trail, newspaper?, birthday?}`.
Emits `camp_upgraded {upgrade, tier, cost_c}`, `contribution_made {amount_c, kitty_c, excess_c}`, `camp_event {id, day}`.

## Camp screen

Ledger tab: `kitty_c`, `kitty_ledger`, `duesExpected`, `week_paid_c`; the "balance the books" toggle passes
`balanceBooks` (and the watching member) to `buyUpgrade`. Upgrade tiles: `nextUpgradeCost` and `campFacts`.
