# stable

The breeding loop over game time and the horse market (design/horses.md §h.11, §i.1, §i.2, §d.8): ownership and
capacity, sire and dam choice, eligibility, stud fees paid and earned, gestation and birth, growth stages, foal
groundwork and training, naming, the pedigree book, selling, vet and insurance, shows and races, wild taming
numbers and shop pricing. Built on `genetics`. Functions mutate the plain `StableState` they are given and return
`Effect`s; money only moves through those Effects.

## Ports (`ports.ts`)

```ts
const ctx: StableContext = { t, breeds, coats, tack, bus, ports: {
  clock:    { now(): GameTime },
  money:    { balanceCents(): number },                       // refuse what the player cannot afford
  economy:  { priceCents(id, ctx?), vendorBuyRatio(stableId), vendorSellMarkup(stableId),
              breederReputationBonus(), insuranceRates() },   // systems owns every price (D32, D33)
  capacity: { rosterSlots(): number /* 5..15 */, paddockSlots(): number /* 0 | 6 | 12 | 24 */ },
}};
```
`PriceId`s: roster_slot, ranch_upgrade, breeding_stall_day, stable_hand_day, doctor_* (5 services), vet_heal_base,
vet_carted_min/max, show_entry, event_purse. `defaultEconomy()` and `DEFAULT_PRICES_C` hold the horse doc's hook
values for tests and until economy.json has the rows. The stable never buys slots or the ranch itself: systems sells
them and the capacity port reports the result.

## Events (`horse.` namespace, declared in `events.ts`)

`horse.pairing_made`, `horse.pairing_did_not_take` (reason, non_viable_id, `doctor_explains`, `rebooking_credit`),
`horse.foal_born` (coat key and book name), `horse.foal_grew` (from, to), `horse.sold`, `horse.trait_discovered`
(locus, status, label, source pedigree/doctor/observed), `horse.show_placed`.

## API

- State: `newStable(saveSeed, worldSeed, day)`, `addOwned`, `addExternal`, `moveHorse` (roster, paddock, camp x2),
  `capacity`, `buyHorse`, `keepTamedHorse`, `releaseHorse`, `nowDay(ctx)`.
- Breeding: `studListings(ctx, s, stableId, region, day)` (2-4 papered NPC stallions, refreshed every 4 days),
  `planPairing(ctx, s, sire, damUid, day)` -> eligibility, F + warning, conception chance, fees, **the forecast**;
  `bookCover(...)` (fee + stall Effects, dice cast now), `advanceStable(ctx, s, day)` (morning results, births at
  cover + 2 days, growth events, daily stud bookings, stable hands, weekly premiums; call every slow tick),
  `breedingEligibility`, `studFeeCents`, `postStudCard` / `withdrawStudCard`, `bookingChance`, `npcFoal`.
- Foals: `doGroundwork(ctx, s, uid, 'lead'|'sack_out'|'pick_up_feet'|'pole_walk', day)` (paddock, once a day,
  +1 point capped at 3 per trait, +15 bond XP), `addTrainingXp`, `nameSuggestions`, `nameHorse`.
- Book: `pedigreeTree(ctx, s, uid, day, 4)` (nodes with birth coat + swatch, current coat, F, locus badges, EBV
  grades, record, flags, health), `getOfSire`, `doctorVisit(ctx, s, uid, service, day, locus?)`, `refreshBook`.
- Money: `saleQuote` / `sellHorse` (value x buy ratio x reputation; fair offers 60-110%; buyer bond 2 if yours was
  4+), `valueCents`, `vetCartedBillCents`, `vetHealCents`, `insure` / `insuranceClaim` (Hardcore only).
- Events: `SHOW_EVENTS`, `enterEvent(ctx, s, {eventId, uid, nowDay, tack?, glossy?, liveScore?})`, `simulateRace`.
- Taming: `tamingTier`, `tamingProfile`, `buckSchedule(uid, attempt, profile)`, `classifyLean`, `applyLean`,
  `warinessRate`, `murmurBeat`, `sniffTimeS`.
- Market: `shopStock(ctx, worldSeed, vendorId, region, day)`, `purchasePriceCents`.

## How the screens call it

Stable screen: `capacity`, `owned`, `moveHorse`, `shopStock` + `buyHorse`, `saleQuote` + `sellHorse`, `doctorVisit`.
Pedigree book: `pedigreeTree`, `getOfSire`, `planPairing` (the forecast table), `bookCover`; then sleep and call
`advanceStable`. Apply every returned Effect to the economy; listen to the `horse.*` events for HUD toasts.
