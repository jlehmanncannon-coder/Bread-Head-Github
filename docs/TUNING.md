# Tuning and follow-up backlog

Things the builders found while implementing the specs: places where the design as written
does not produce the play it intends, and small mismatches between a design doc and its data.
Each has an owner area. Nothing here blocks the build; it is the list to work through once the
first playable pieces exist.

## Balance findings

| Area | Finding | Suggested fix |
|---|---|---|
| Cover (slips) | Holding Stifle for the whole window wins every difficulty tier, and a 0.68 s reaction wins even the hardest. Skilled players will almost never gain Hunch from slips. | Make the gauge punish over-holding (a second failure zone), or shorten the window by tier. |
| Cover (pacing) | A careful player's mean Hunch sits far below the design's target band of 30 to 55 (simulated Cover 70 to 97, mean 90.5 over 40 hours). The secret is never under real threat. | Raise slip frequency or Hunch per slip once the Stifle fix is in; re-run the 40-hour simulation. |
| Cover (trial loop) | A careless player is put on trial about every 2 hours, because acquittal resets Hunch to 55 and it climbs straight back. | Lower the post-trial reset or add a grace period. |
| Economy (income) | From Chapter 2 on, a typical player earns less than the design's wallet targets (for example $176 against $290 at the end of Chapter 2, $919 against $1,720 at the end of Chapter 7). The hourly activity rates only reach the targets if more than half of play time is spent outside missions. | Raise mission and gang-job payouts, or lower the targets. |
| Economy (Chapter 1) | Income is volatile: one stagecoach strongbox can be half the chapter's earnings, and 2 of 12 simulated runs miss the band. | Cap early strongbox payouts or add a steadier early earner. |
| Economy (exploit, open) | Handing bounty hunters to a sheriff is an uncapped income loop while the player carries a bounty of $100 or more. | Diminishing returns per region per day. |
| Economy (exploit, open) | Store robberies reset every 7 days per store, so a circuit of stores out-earns the whole of Chapter 1. | Shared regional cooldown, or rising heat per repeat. |
| Gunplay (head shots) | The spec says a head shot kills with any firearm. Against a 100 HP outlaw it does not for the Navy Conversion, Pocket Persuader, Sparrow .22 and the signal pistol. | Raise the head multiplier for sub-calibre rounds or soften the claim in the spec. |

## Doc and data mismatches to settle

| Area | Mismatch |
|---|---|
| Weapons data | Sight height: Arbiter 0.018 m in data, 0.016 m in the doc; the '73 0.022 m in data, 0.020 m in the doc. |
| Ammunition data | 19 variants in data; the doc says 18. |
| AI data | `data/ai/difficulty.json` has `default_preset: "standard"`, which is not one of the current preset ids. |
| Upgrades data | `scope_tube_4x` uses a compatibility tag no weapon has. |
| Systems data | `prison_library` learning is 0.4 in data, 0.8 in the doc. Ending input is `fortune_drawn_c` in data, `fortune_drawn_usd` in the doc. `honor.json` uses `loot_civilian_body` and `cheat_at_cards_caught` where the doc says `loot_body` and `cheat_at_cards`. Several Cover tunables exist only as code defaults (difficulty multipliers, Scrubbed size, ostentation rates, Bought grace period, glance and Yarn cooldowns, shine threshold) and should be in `cover.json`. |
| Systems doc | The camp upgrade table adds up to $3,670, not the "about $2,800" it states. Spirits needed for a gang breakout is 60 in one section and 70 in another. `progression.json` has no feat rewards table. Signet credit adds Dossier +2 in `cover.json` but not in the doc. No rule is given for sales or for what a stable pays for a horse (assumed: a 10 percent sale one day in seven; 50 percent). Outfits have no data file. |
| World vs economy | `world.json` has no fence in the Whisperpines or Buttermilk Valley and no gunsmith in Crawdad Landing (the economy code adds them). Blasting sticks are sold by gunsmiths in data but are fences-only in the doc. |
| Prices | Assigned by the economy code because none existed: starter tack, the presentation revolver ($60), two special guns, six legendary parts, the ranch and its upgrades, stable slots, horse insurance. Outside the price bands: 8 cheap guns, 9 premium ammunition boxes, the rare horse breeds. |
| Nature vs world | The world's snow table has no snow in four regions with freezing winters. Wolves, and grizzlies in the Whisperpines, are in the nature spec but not the world's wildlife tables. Birch sap is harvestable but the world has no birch. Systems' counts of legendary animals and fish differ from the nature spec's. |
| Nature vs horses | Fear rows wanted for goose charges, thunder, hail and skunk spray; game-rack slots on the saddle. |

## Story script problems found by the mission tools

| Where | Problem |
|---|---|
| `ch1_penny_ante` | Uses objective number 3 twice. |
| Chapter 1 choices | A gang member speaks in a reply without being listed as a witness: Goldie in `excuse_tails` option a and `letters` option d, Deacon in `uncle` option a, Dee in `campfire` option c. Witness lists decide who gains suspicion, so these matter. |
| `ch1_horse_sense` | Unlocks `side_tallgrass_relocators`, which is not in `plot.md`. |
| A Chapter 1 choice | `goto: mile_40` leads to a scene with no later choice block. |
| Story flags | `mile40_friendly`, `knows_thorne_crossing` and `hob_breeding_dream` appear only in prose, never in a `flags_set`. No script sets `global.cover_retired` or `global.on_the_account`. |
| One option label | "In the name of the Grim Particulars!" is 7 words; labels should be shorter. |
| Format | The bible's choice format has things the mission schema lacks (a meter-style `cover` effect, tags, option keys a to d, `goto`, conditions on whole blocks, `trust`). Mission ids are `mission_*` in data and `ch1_*` in scripts. The dialogue code accepts the writers' form; the schema should be extended to match. |

## Gaps (from `docs/DECISIONS.md`)

Minigames the plot uses that no spec defines (Keep It Down, baking, dance, axe throw, log
rolling, sawing, a social con, trapping); data entries for the agency's net, bolas,
catch-pole and sleeping-draught phial; prices for the ranch and stable; gang roster traits
as data; a global item registry; story horse templates.
