# coverstory: Cover, Hunch, slips, Legends, Hard Questions, the trial, the Family Purse

design/systems.md sections 6, 7, 10.7; docs/DECISIONS.md D13, D15, D20-D22, D25, D26, D28, D31.
Named `coverstory` so it is never confused with physical cover (`shelter`). On screen: **Cover** (the meter),
**Hard Questions** (data key `squint`), **In the Know** (data key `confidant`), **Habit Check** (data key `reflex`).

## Context

Every function takes a `CoverCtx`:

```ts
{ state: CoverState,          // the ONLY saved part (plain JSON; save domain "Cover")
  cfg: buildCoverConfig(coverJson, { honor: honorJson }),
  ports: CoverPorts,          // see ports.ts
  log: DeedLogState,          // the shared deed log
  emitDeed?: (draft, witnesses) => Deed,   // route Cover's own deeds through the pipeline
  bus?: EventBus,
  rng: Rng }                  // the `slips` stream; save its state with the other streams
```
Create state with `createCoverState(cfg, rosterIds, { t })` (start Hunch from `member_defaults.start_hunch`, 30 = story Cover 70).

## Ports (`ports.ts`)

`clock` (now, chapter) and `roster` (members with traits, inCamp, awake, distanceM, spirits, partyNight) are
required. Optional: `sight.gangInView(radius)`, `player` (cash, nerve, grime, outfit class, inCamp, decency,
carried heirlooms, carried Fresh Notes, satchel-search reduction), `situation.slipSituation()` (scene tags,
combat/chase/gallop, seconds since objective change), `progression` (Silver Tongue bonus, Common Touch cap and
fatigue speed), `settings` (Gossip difficulty, Habit Check mode, relaxed window), `story.handlesUnmasking(ch)`,
`regions()` (canonical ids).

## What other modules read (`coverView(ctx)`)

`{ cover, coverRounded, band, unmasked, gossip, polish, members[{ id, hunch, floor, band, eye 0..5, status,
inTheKnow, quizDue, baitDue, squintPending, boughtPaymentDue, excuseFatigue }], confidants, activeLegends,
statuses { scrubbed, eveningDress }, reflexOpen, fibOpen, squintReady, trialReady, exiled, revealed, trust,
fortuneDrawnC, polishBenefits }`. Endings: `coverEndingInputs(ctx)`.
Mission DSL: `cover.display` = `cover`, `cover.gossip`, `hunch(role)` = member hunch, `player.polish`.

## Effects

In: `applyCoverEffect(ctx, e)` (or `coverEffectSink(ctx)`) handles
`cover` (Hunch -delta on every active member), `hunch`, `loyalty` (fondness), `trust` (after the reveal),
flags `in_the_know.<id>` (scripted; not counted toward the cap of 3), `global.cover_retired` (the reveal:
Trust = 20 + 5 per In the Know +-10 by average Cover; Cover stops), `global.on_the_account`, `status.scrubbed`,
`status.evening_dress`, and `custom` `gossip {delta}` / `polish {delta}`.
A story choice `cover: N` with witnesses: `storyCoverEffects(N, witnesses)` -> `hunch` -N on each (D21).

Out: actions return `ActionResult { ok, reason?, effects }` with Effects for other owners: `money`, `nerve`,
`decency`, `loyalty`, `trail`, `dossier`, `item`, `flag`, and `custom` types `fresh_notes {cents}`,
`agency_dispatch`, `accountant_encounter`, `clear_all_bounties`, `town_talk {settlement, tag, weight}`, `kitty`,
`spirits`, `poker_chips`, `faro_chips`, `delayed_money`, `bought_demand`, `bought_payment_missed`, `slip_reward`.
The deed consumer (`coverOnDeed`) sends its rare foreign Effects (Trail for murdering a recogniser) to `ctx.sink`.

## Ticks

| Call | When |
|---|---|
| `slipDirectorTick(ctx, realDt)` | Slow tick, 1 Hz. Returns an opened Habit Check card or null |
| `reflexStep(ctx, dt, holdingStifle)` / `reflexPress` / `reflexIndulge` | every sim step while `state.reflex` is set |
| `fibTick(ctx, dt)`, `chooseFib(ctx, excuseId or null)` | while `state.fib` is set (4 s, default say nothing) |
| `advanceCover(ctx)` | any time (each frame is fine): runs every Hourly tick and the 04:00 Daily tick crossed, so sleep, jail and capture skips catch up. Returns Effects |
| `ostentationTick(ctx, dt, { weaponRisk, tackLeaks }, viewers)` | per step while a fancy gun is drawn / fancy tack in view |
| `onTheAccountTick(ctx, dt, gangInLos)` | per step while the Gilded Hour bills the family |

## HUD

- **Habit Check card** (`state.reflex`): urge text `cfg.slipById[slipId].urge_text`, gauge `card.gauge.marker`
  (0..100) drawn against the composure band `gaugeBand(cfg.data.reflex)` = `{ stiff: 42, breeding: 75, floorFail: 0 }`
  (two-sided since D54: holding the whole window over-stifles at 0% and fails), `card.gauge.timeInBandS` for a
  fill bar, `gaugeFailure(gauge)` (`urge` / `over_stifled` / `unsteady`) for the bark, `witnessDots(card)`
  (`filled`/`half`), `canStifle(ctx)`. A stifle still costs each witness `stifled_hunch_frac` of the slip (no Fib).
- **Fib** (`state.fib`): `offered` (3 excuse ids; text in `cfg.excuseById`), `remainingS`.
- **Tintype row**: `coverView().members[].eye`; ribbon for `inTheKnow`. Collar icon: `polishBenefits.collar`.

## Actions (by file)

- slips.ts: `triggerSlip` (mission `slip` action, bait, contradictions), `fibOffer`, `excuseCancel`, `slipRatePerRealMin`.
- lifestyle.ts: `forceHabitCheck` (`[HABIT CHECK]` tags), `applyCaptureAftermath`, `arriveInCamp`, `bathe`,
  `changeOutfit`, `glanceAtWatch`, `heirloomFound`, `horseShineSeen` (D31), `drinkUnderTable`, `letThemWin`,
  `campfireYarn`, `answerQuiz`, `springBait`, `rollTailing`, `gangRescue`, `externalGossip`,
  `recognitionChance`, `resolveRecognition` (the Hush).
- legends.ts: `establishLegend`, `proveLegend`, `contradictLegend`, `unlockedLegends`.
- confrontations.ts: `squintsReady`, `startSquint`, `squintOptions`, `squintDenyRound`, `squintConfide`,
  `squintBuy`, `squintBluster`, `payBought`, `makeConfidant`, `isInTheKnow`, `trialReady`, `startTrial`
  (returns `TrialContent`: three witnesses with their real recorded slips, urge texts, outcomes, excuses used,
  co-witnesses, plus jury and confidants, for the writers' templates), `rebutTrialWitness`, `resolveTrial`,
  `completeProbationJob`.
- purse.ts: `wireHome`, `deliverWires`, `signOnFathersAccount`, `onTheAccountStart/Tick/End`,
  `spendFreshNotes`, `washNotes`, `wireFamilyLawyers`, `scheduleSocietyStory`, `buyUpEdition`, `fortuneRemainingC`.
- gains.ts: `coverOnDeed` (register as the `cover` consumer), `addKnownTake`, `hunchGain`, `computeGains`.

## Cover deed types emitters should use

`slip_<id>`, `cover_<category>`, `slip_posh_palaver`, `recognition`, `purchase {amount_c, fresh_notes?}`,
`kitty_contribution {amount_c}`, `fresh_notes_spent`, `agency_talking`, `agency_fleeing`,
`agency_capture_witnessed`, `heirloom_glance`, `heirloom_found`, `formal_wear_seen`, `scrubbed_seen`,
`horse_shine_seen`, `rough_<act>`, `hostile_downed {job}`; honor.json `posh_kindness_tip`, `baron_cruelty`;
H.T. robberies (`owner: 'ht'`) lower Hunch -3 for gang witnesses. Gang witnesses need `gang: true`.

## Events

`slip_triggered`, `slip_resolved`, `slip_indulged`, `hunch_threshold_crossed` + `cover_band_changed`,
`cover_threshold_crossed`, `squint_ready`, `squint_started`, `squint_resolved`, `confidant_added`,
`cover_unmasked {chapter, deferred}`, `trial_started {content}`, `trial_resolved`, `legend_advanced` +
`legend_proved`, `cover_retired {trust}`, and (from recordDeed) `deed_recorded` / `deed`.

## Tunables

All in cover.json since D54: the former code defaults (difficulty Gossip multipliers, witness weights, Scrubbed,
ostentation, shine threshold, Bought grace, watch glance, Yarn cooldown) are under `tunables`; `DEFAULT_EXTRAS`
remains only as a fallback for older data. Slip weight: `reflex.slip_gain_mult`, `reflex.stifled_hunch_frac`.
Trial: `unmasking.post_trial_grace_game_days` (D55); `trialReady` needs the trial pending, Cover still Unmasked and
no grace; `inTrialGrace(ctx)`; `slipIneligibleReason` may return `post_trial_grace`.

## Balance tooling

`playGaugeAsHuman(tier, reflex, { reactS, delayS, noisePct }, rand)` plays a card like a person (for simulations);
`tests/coverstory/campaign.ts` runs careful / average / careless 40-hour campaigns and writes `campaign-40h.txt`.
