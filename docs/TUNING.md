# Tuning and follow-up backlog

Things the builders found while implementing the specs: places where the design as written
does not produce the play it intends, and small mismatches between a design doc and its data.
Each has an owner area. Nothing here blocks the build; it is the list to work through once the
first playable pieces exist.

## Balance findings

| Area | Finding | Suggested fix | Status |
|---|---|---|---|
| Cover (slips) | Holding Stifle for the whole window wins every difficulty tier, and a 0.68 s reaction wins even the hardest. Skilled players will almost never gain Hunch from slips. | Make the gauge punish over-holding (a second failure zone), or shorten the window by tier. | **Resolved (D54).** Two-sided gauge: composure band 42-75%, holding through over-stifles at 0%; a stifle still leaks half the slip to witnesses. Simulated win rates by tier (quick / average / slow hands): 100/96/60, 100/57/17, 87/29/3%. `cover.json reflex`, systems.md 6.5.2, coverstory reflex.ts. |
| Cover (pacing) | A careful player's mean Hunch sits far below the design's target band of 30 to 55 (simulated Cover 70 to 97, mean 90.5 over 40 hours). The secret is never under real threat. | Raise slip frequency or Hunch per slip once the Stifle fix is in; re-run the 40-hour simulation. | **Resolved (D54, D56).** Slip weight ×2.5, chapter_mult 0.8-1.5, decay -1/day, rough cap -4/day, targets 28-42. Before/after below and in `rules/tests/coverstory/campaign-40h.txt`. |
| Cover (trial loop) | A careless player is put on trial about every 2 hours, because acquittal resets Hunch to 55 and it climbs straight back. | Lower the post-trial reset or add a grace period. | **Resolved (D55).** Verdicts only lower Hunch (40 / 45), 7 game days of grace, trial needs Cover still Unmasked. Careless trials 19 → 7 in 40 h (1/1/1/1/3 by chapter). |
| Economy (income) | From Chapter 2 on, a typical player earns less than the design's wallet targets (for example $176 against $290 at the end of Chapter 2, $919 against $1,720 at the end of Chapter 7). The hourly activity rates only reach the targets if more than half of play time is spent outside missions. | Raise mission and gang-job payouts, or lower the targets. | open |
| Economy (Chapter 1) | Income is volatile: one stagecoach strongbox can be half the chapter's earnings, and 2 of 12 simulated runs miss the band. | Cap early strongbox payouts or add a steadier early earner. | open |
| Economy (exploit, open) | Handing bounty hunters to a sheriff is an uncapped income loop while the player carries a bounty of $100 or more. | Diminishing returns per region per day. | open |
| Economy (exploit, open) | Store robberies reset every 7 days per store, so a circuit of stores out-earns the whole of Chapter 1. | Shared regional cooldown, or rising heat per repeat. | open |
| Gunplay (head shots) | The spec says a head shot kills with any firearm. Against a 100 HP outlaw it does not for the Navy Conversion, Pocket Persuader, Sparrow .22 and the signal pistol. | Raise the head multiplier for sub-calibre rounds or soften the claim in the spec. | open |

### Cover: 40-hour simulation, before and after (seed 7; seeds 11, 23, 42 agree within a few points)

| Player | Before: mean / min Cover, Hard Questions, trials | After: mean / min Cover | Mean Hunch Ch1-5 (target 28/30/33/37/42) | Hard Questions by chapter | Trials by chapter |
|---|---|---|---|---|---|
| Careful | 90.5 / 70.0, 0, 0 (mean Hunch 1-5 from Ch2) | 55.3 / 39.7, close calls (someone at Hunch 70+) for 726 real minutes | 28/23/20/22/27 | 0/0/0/0/0 | 0 |
| Average (new) | not simulated | 34.8 / 20.7 | 33/45/33/40/40 | 0/2/0/0/1 (other seeds 1/0/1/1/0, 0/1/2/1/0) | 0 |
| Careless | 21.6 / 15.4, 5, 19 | 18.7 / 13.0 | 50/56/59/60/60 | 6/0/0/0/0 | 1/1/1/1/3 |

Taste call for the owner: the average player lives in Threadbare (Cover ~35) because Cover weights the most
suspicious member; if that feels too grim, lower `reflex.slip_gain_mult` (2.5) toward 2.0, which lifts average
play to Cover ~40 but leaves careful play with almost no close calls.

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

## Where the story's geography does not fit the map

The world data now contains every place the story names (`design/world.md` section 15 is the
table of mission, place, world id and coordinates). These lines in the scripts and plot need
adjusting to match it:

| Story says | The map says |
|---|---|
| Chapter 1 distances (camp 5 km from town, 6 km ride to the water tank) | About 2.5 times too long: the camp is 2.0 km out and the tank 1.5 km. Scale spoken distances and ride times. |
| Adequate is south-west of Coyote Bridge | It is west-north-west. |
| The "Big Lonesome Branch" line | Does not exist as a separate line; it is an alias of the H.T. main line. |
| `ch4_down_the_mountain`: the ore train runs to the Scorch | No rail route exists. Send it down the Pickaxe & Peak narrow gauge to Humble Pie. |
| The Gilded Comet reaches Widowmaker Trestle directly | It must detour up the Whisperpine Branch. |
| No gang camp in Chapter 6 (decision D39) | `plot.md` makes Stiltwater one. Pick one. |
| The Chapter 3 escape along the Old Ore Road | Climbs into the Hollerhorn Mountains, which only open in Chapter 4. Allow it as a scripted exception or reroute. |

## Gaps (from `docs/DECISIONS.md`)

Minigames the plot uses that no spec defines (Keep It Down, baking, dance, axe throw, log
rolling, sawing, a social con, trapping); data entries for the agency's net, bolas,
catch-pole and sleeping-draught phial; prices for the ranch and stable; gang roster traits
as data; a global item registry; story horse templates.

## Law and agency findings (added by the coordinator, 2026-12-12)

| Area | Finding |
|---|---|
| Law data | Big Lonesome response time is 75 s in `law.json`, the doc says 60 to 90 s. `return_to_sender` lacks its $1 fine. `town_talk_weight`, the capture-car interiors and the difficulty sliders exist only as code defaults. |
| Agency data | Context lists omit the impostor encounter (doc number 40) and the Plunkett Special. |
| Progression data | Region gates are keyed by gate id; the code hard-codes which chapter opens each region. World gates now carry `opens_chapter`. |
| Law/agency choices to confirm | Manhunt ends 240 s after leaving the region even if seen; Fresh Notes count double for agent bribes; agents shadow 45 s before ambushing; 25% of bounty-hunter groups are agency-hired. |
| Agency pacing | 30-hour simulation: a free-spending player's agency tier is set by the chapter caps, not the Dossier. Intended? |

## Genetics findings (added by the coordinator, 2026-12-12)

| Area | Finding |
|---|---|
| Temperament labels | horses.md d.4 examples contradict d.3 (50/40 is "steady" not "wary"; 70/86 is "bold" not "calm"); Biscuit 55/35 is "spirited" not "hot". |
| Reference numbers | Acceleration 4.0 and stamina 150 cannot both hold with MSTN (`0.70 + 0.35 x energy` = 1.05 at full). Foal groundwork gives courage in f, but h.11's list has no courage. |
| Invented numbers to confirm | breeding-value letter grades, "rare colour" taming cut-off (8 rarity bits), 60/25/15 purse split, show scoring, non-player race fields. |
| Doc-only tables | Legendary horses, wild herds, doctor services, donkey stat frequencies live in `rules/src/genetics/doc_tables.ts`; move to data/horses/. Check herd table against world wild-horse range tags. |
| Templates | Story horse templates to `data/horses/templates.json`. |

## Weapon-handling findings (added by the coordinator, 2026-12-12)

| Area | Finding |
|---|---|
| Handling data vs doc | Crank gun dismount 0.3 s (doc) vs `holster_s` 0.6; Hide Rifle `ads_in_s` 0.22 vs long-rifle band 0.26-0.28; '92 and saddle carbine draw 0.42/0.44 vs long-gun band 0.50-0.60; Pocket Persuader barrel interval 0.12 s (doc) vs 0.25 (data, code uses data); reload-per-round floor 0.30 s above base values 0.24/0.26; bow mounted arc 150 deg (data) vs +-135 (doc). |
| Upgrades | Three parts exceed the +-40% cap (sawn-off pattern x1.55, gold wash glint x2, 8x scope glint x2). Tune-point rule wording (tier-1 = 1, tier-2 = 2) disagrees with data and the doc's own build table. |
| Choices to confirm | Recoil spring starts back at once (95% by recovery time); wet-grip spread +0.25 deg; single-action revolvers cock during the draw (quick draw 0.30 s); On the Account emits custom `on_the_account`, `cover_money_deed` and a `trail` effect, not `money` (D13). New events `gunplay.tick_hit`, `gunplay.tick_missed`. |
| Inventory | Spare magazines for the one magazine-fed pistol are not modelled as inventory. |

## Horse locomotion findings (added by the coordinator, 2026-12-12)

| Area | Finding |
|---|---|
| Turning (feel, high priority) | 180-degree turn at the gallop takes 2.67 s at bond 0; target is 1.8 s or less (Whip-Around at bond 3: 1.27 s). |
| Reference horse | Max stamina 150 needs energy 6/7 (full gives 157.5); at that energy the gallop is 14.17 m/s; the 125 s gallop ignores the ~100 kg rider (about 100 s loaded). Mustang 14.8 and Shetland 10.5 examples ignore size and mass (formula 14.6-15.0 and 10.8). Three-shot fear example leaves out habituation (36.2, not 40.6). Clean matte `shine` 0.24 in table, 0.35 by formula. |
| Tack and breeds data | Blinkers use a key the schema lacks; curb bit skid-fear key and pack saddle no-rider/jump-cap keys not in the doc; one `mud` shoe row for two mud surfaces; temperament `stubborn_wise` not in the schema. |
| Cross-doc | gunplay.md's "50% chance to throw the rider on a 60-damage hit" contradicts horses.md "never by chance" (code follows horses). Footfall suspension windows disagree with duty factors. |
| Interpretations to confirm | One skid per over-steer; refusals never throw the rider; owned horses never die even on the hardest setting. |
| Unowned | Stolen-horse flag, horse thieves, trails posses can follow. |
