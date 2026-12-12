> **Canon note (added when aligning with the game repo).** This file was written before the repo's
> `docs/BRIEF.md` was known. Canon names have been swapped in mechanically (the Territory, Harrowgate
> Transcontinental, Plunkett National Detective Agency, Cash Calloway, Grand Terminus, Adequate,
> Pickaxe, Splinter, Crawdad Landing). Still from the old draft: coordinates on a 16 x 12 km grid,
> the 12 sub-region names, minor place names, and story hooks that mention the earlier draft's cast
> (Sundown Seven, Zeke, Two-Fuse, Wendell, Granny Ott, Senator, Bramble, Marsh, Silas Crane, the
> Gilded Spurs, Mrs. Pennywhistle, "Halo and Horns"). The repo's `story/` and `design/world.md`
> win wherever they differ; see `README.md` in this folder for the region mapping.

# the Territory: content budget, points of interest and secrets

Owner of this file: content-budget designer. Builds inside `00-world-frame.md` (192 km², 12 regions of 4x4 km, coords in km from NW corner, x east, y south). Names of the benchmark game's features are only used to cite sources; every name in our columns is original.

## 1. Content-count table: benchmark vs. our target

Benchmark figures come from fan guides and press. There is no official publisher count for most categories, so treat them as **estimates**. Where sources disagree, the range is shown.

| Category | Benchmark (source) | Our target | Rule used |
|---|---|---|---|
| Story missions | 104-110, incl. optional honor missions; sources disagree (gtabase.com/red-dead-redemption-2/missions; gamepressure.com/red-dead-redemption-2/completing-the-game-in-100/z7b876; powerpyx.com) | **112** (25 tentpole missions from the story bible + 87 chapter missions) | Owner: "at least one more than" the benchmark. Beats the top of the range by 2 |
| Stranger / side quest chains | 26 (gtabase.com/red-dead-redemption-2/strangers/) | **30 "Odd Folks" chains** (~95 steps) | +15% |
| Random encounters | 25 needed for 100%; total variety is far larger, est. 100+ variants (gamesradar.com/red-dead-redemption-2-100-completion-guide). **Estimate** | **48 "Trail Tales" types, 190+ authored variants** | Beat the variety, not only the checklist |
| Legendary animals | 16 (pcgamesn.com/red-dead-redemption-2/rdr2-legendary-animals-hunts) | **18** | +2 |
| Legendary fish | 13 (gamesradar.com 100% guide) | **15** | +2 |
| Gang hideouts | 6 required, one per gang (gamerguides.com 100% checklist; gamepressure.com). Physical hideout count is not given, est. 10-15. **Estimate** | **18 fixed hideouts + 26 roaming camps** | 1.5 per region minimum |
| Collectible sets | Card sets 12 x 12 = 144; bones 30; dreamcatchers 20; rock carvings 10 (gamerguides.com; gamepressure.com/red-dead-redemption-2/list-of-other-collectibles-and-secrets/zc1044c) | **12 sets, 382 items** (Section 4) | Each equivalent set is bigger |
| Graves / memorials | 9 (gamesradar.com 100% guide) | **10 "Last Word" markers** | +1 |
| Treasure hunts | 4-5 map chains. **Estimate** from guide listings | **7 chains (24 maps)** | +2 chains |
| Major towns + city | ~7 named major settlements, 1 city. **Estimate** from fan maps (guides4gamers.com/red-dead-redemption-2/map/world-map/) | **14 anchor settlements + 1 city** (frame fixed) + 26 hamlets | 2x |
| Fast-travel points | Camp map plus hotel/train/stagecoach tickets; ~12 rail stops est. **Estimate** | **19 rail stops, 14 coach posts, 12 "Signal Posts"** (45 total) | ~1 per 4.3 km² |
| Mapped POIs (all types) | Not published. Fan maps list several hundred. **Estimate** ~350-400 | **~560 POIs** | Density rule, Section 2 |

Benchmark world size is itself an estimate (~75 km², frame). We have 2.56x the area, so the POI target is set by density (Section 2), not by the benchmark count times 2.56. That multiple would give ~1,000 POIs, too many to author well. Counts of hand-made missions and sets beat the benchmark outright. Spatial counts beat it per km².

### Per-region split

| Region | Story msns | Odd Folks | POIs | Hideouts (fixed / roaming) | Legendary animals / fish | Treasure maps | Signal Posts |
|---|---|---|---|---|---|---|---|
| A-N Brimstone Mesa | 2 | 3 | 42 | 2 / 2 | 2 / 0 | 3 | 1 |
| A-M Tumbleweed Flats | 16 | 2 | 44 | 1 / 2 | 1 / 1 | 1 | 1 |
| A-S Sawtooth Canyons | 15 | 3 | 46 | 2 / 2 | 2 / 1 | 3 | 1 |
| B-N Whitecrown Range | 2 | 3 | 40 | 1 / 2 | 2 / 2 | 2 | 1 |
| B-M Kettle Valley | 22 | 2 | 52 | 1 / 2 | 1 / 1 | 1 | 1 |
| B-S Glass Flats | 2 | 2 | 34 | 1 / 3 | 1 / 1 | 2 | 1 |
| C-N Timberfall Woods | 2 | 3 | 48 | 2 / 2 | 2 / 2 | 2 | 1 |
| C-M Goldgrass Prairie | 12 | 2 | 46 | 1 / 3 | 2 / 1 | 1 | 1 |
| C-S Mudcat Bayou | 16 | 3 | 50 | 2 / 2 | 2 / 2 | 3 | 1 |
| D-N Lantern Coast | 2 | 3 | 42 | 2 / 2 | 1 / 2 | 3 | 1 |
| D-M Gilded Delta coast | 19 | 2 | 72 | 1 / 2 | 1 / 1 | 1 | 1 |
| D-S Oyster Delta | 2 | 2 | 44 | 2 / 2 | 1 / 1 | 2 | 1 |
| **Total** | **112** | **30** | **560** | **18 / 26** | **18 / 15** | **24** | **12** |

Story missions in optional regions are chapter side-missions that the gang sends you to. Grand Terminus's high POI count is mostly city interiors and street spots.

## 2. POI taxonomy and density rules

Ride speed is 8 m/s, so 60-90 s of riding is 480-720 m. **Core rule: from any point on a road or trail, something worth stopping for shows up (seen or heard) within 600 m of travel.** Off-road it can stretch to 900 m. Glass Flats is allowed 1,200 m, because its emptiness is the point.

| Tier | Type | Count | Footprint | Density rule | Map icon |
|---|---|---|---|---|---|
| T1 | Anchor settlement (frame) | 14 + city | 300 m - 2.5 km | 1-2 per region | Always shown |
| T2 | Hamlet / ranch / homestead cluster | 26 | 80-200 m | Every 1.5-2.5 km along roads | Shown on discovery |
| T3 | Landmark (natural or built, visible from 1 km+) | 60 | 30-400 m | 5 per region; at least one visible from any hilltop | Shown on discovery |
| T4 | Hideout (fixed gang base) | 18 | 120-300 m | 1-2 per region, at least 1 km from T1 | Shown after a rumor or scout |
| T5 | Cave / mine / interior | 42 | 40-600 m inside | 3-4 per region; 8 in Sawtooth | Hidden until entered |
| T6 | Minor spot (shack, wreck, camp ruin, grave, well, still) | 260 | 5-40 m | One every 500-700 m off-road | Hidden |
| T7 | Vantage point ("Lookout") | 36 | single spot | 3 per region; each one reveals map fog in a 1.5 km radius | Shown on discovery |
| T8 | Encounter zone (Trail Tales spawn volume) | 104 | 200-600 m road segment | Road coverage: 70% of road km fall inside a zone | Never shown |

Rules:

- **Sightline chaining.** From every T3 landmark, at least one more T3 and one T2/T4 must be visible. Players ride toward things they can see.
- **Sound beacons.** Each T6 spot within 200 m of a road gets an audio tell: hammering, a banjo, a goat, jingling spurs (Gilded Spurs camps always jingle).
- **No dead quarter.** No 1 km x 1 km tile may hold zero POIs, except 6 deliberate "quiet tiles" in Glass Flats and Whitecrown, used for mirage and blizzard set pieces.
- **Encounter cooldown.** Trail Tales fire at most once per 90 s of riding and never repeat the same type within 10 min.
- **Story tiles.** Story mission spaces reuse T2-T5 sites. They do not add new ones.

## 3. Secrets, mysteries and easter eggs (44)

| # | Name | Region | x, y (km) | What it is |
|---|---|---|---|---|
| 1 | The Eighth Pew | A-M | 1.6, 5.9 | Under the hideout church floor, a pew with carved names of 7 "members". Four are Zeke's, in different handwriting |
| 2 | Tea on the Spire | A-N | 2.9, 1.2 | Top of the tallest mesa spire, no way up: a lace tablecloth, a steaming teapot and a note: "You're late. P." |
| 3 | Itinerary Page 31 | B-N | 6.2, 0.6 | Summit of Mount Grumble. A page that doesn't exist in the set: "Climb mountain (why?). 6:00 AM." |
| 4 | Telegraph to Nowhere | B-S | 6.0, 10.4 | A lone telegraph pole in the salt with a live key. Tap 7 times and Dad replies: "STOP TAPPING. STOP." |
| 5 | The Unfinished Ode | C-N | 9.4, 2.1 | A waterfall cave with a poem carved by Wendell's grandfather. It also stops mid-line. It runs in the family |
| 6 | Hallelujah Gulch Choir | A-N | 1.1, 2.7 | At 3:00 AM the ghost town's church bell rings and 6 ghostly hats float. Shoot all 6 for a ghost-hat reward |
| 7 | Mirage Mansion | B-S | 5.4, 9.2 | Only at noon in summer: a shimmering copy of the Harrowgate estate. Ride into it to hear Cash's childhood piano lesson |
| 8 | Senator's Campaign HQ | C-S | 10.8, 9.6 | A crawlspace under a Crawdad Landing porch with a tiny desk, a chew toy and 14 unopened ballots |
| 9 | Rivet Zero | D-M | 13.9, 5.3 | Behind the Exposition Hall, the first rivet of the Territory's first line, gilded. Prying it out raises bounty +$5 in every region |
| 10 | The DO NOT PULL Prototype | A-M | 3.1, 6.8 | Dry Tooth water tower. A lever labeled "DO NOT PULL" in a 9-year-old's paint. Pull it and the tower soaks you |
| 11 | Lucky's Gold Tooth Stash | A-S | 2.2, 10.9 | A slot canyon nook with 31 gold teeth in a jar labeled "SPARES" |
| 12 | Henderson's Grave | B-M | 6.6, 6.1 | Marker: "Here lies Henderson. Or Pemberton. Overtime pending." Visit after Ch2: twelve Plunkett agents hold a confused vigil |
| 13 | The Cloth Napkin Tree | C-M | 9.1, 5.5 | A lone oak hung with 40 folded napkin swans. Cash's rich-habit prompt fires and can't be suppressed |
| 14 | Fizz's First Tonic | B-N | 4.8, 3.3 | An abandoned lab shack. Drinking the vial lets Cash yodel permanently on horseback (toggle) |
| 15 | Bottle Message Loop | D-N | 15.6, 0.4 | Bottle on a cove beach. Each read sends you to another bottle; 5 bottles later it's a letter Cash wrote at 12 asking to be "kidnapped by nice outlaws" |
| 16 | The Locomotive That Wasn't | C-N | 11.3, 3.6 | A full steam engine 30 m up in pines, no tracks. Log-drive spill legend; a Gilded Spur is still stuck in the cab |
| 17 | Two-Fuse's Practice Quarry | A-S | 3.6, 8.4 | Hundreds of half-burned double fuses. Light all of them for a silent-dynamite crafting recipe |
| 18 | Whispering Salt | B-S | 7.7, 11.6 | Lie prone on a cracked pan at night to hear coded radio-like echoes of Silas's plans (foreshadowing Ch6) |
| 19 | The Plunkett Overtime Ledger | D-M | 12.9, 6.6 | Agency field office. A ledger with 4,112 hours of disputed overtime. Stealing it gives Plunkett agents a 10% slower response for 1 hour |
| 20 | Bathtub Island | D-S | 15.2, 11.1 | A clawfoot tub alone on a marsh islet, monogrammed "CV III". Bathe for a Halo bonus |
| 21 | Zeke's Missing Code Page | B-M | 5.9, 4.4 | Page 41 of the 40-page Honor Code, in a hollow fence post: "Don't count members. Waste of time." |
| 22 | Grumble's Echo | B-N | 6.9, 1.8 | A cliff that echoes three times. Shout "WHO SAID THAT?" and it answers in Lucky's voice |
| 23 | The Seventh Saddle | A-N | 0.7, 3.4 | A saddle-maker's order book: 7 saddles for the Sundown Seven, 1871. Three are for horses named "Also Zeke" |
| 24 | Gaslight Ghost | D-M | 14.6, 4.6 | A lamp-lighter who lights one Calloway lamp the player can never find lit by day. Follow him at 2 AM to a vault with Dad's first train ticket |
| 25 | Crab Courthouse | D-S | 13.4, 10.2 | Crabs arranged as a jury around a tiny gavel. Hogtie a Plunkett into the dock for a "Guilty" bark |
| 26 | The Heir Portrait | C-M | 10.6, 7.1 | Bridle Springs auction hall. A portrait of baby Clement on a pony. Shooting it costs Horns; straightening it earns Halo |
| 27 | Pennywhistle's Pantry | A-S | 1.4, 11.7 | Deep in a dead-end slot canyon, a fully stocked Victorian pantry with a fresh scone |
| 28 | Fog Bell Morse | D-N | 13.6, 2.2 | The lighthouse fog bell rings Morse at dusk: "WENDELL FINISH A POEM." No one owns up to it |
| 29 | Abandoned Convention Float | C-M | 11.7, 4.3 | A parade float from the 1879 convention ("Rails Forever!") ditched in a gully, with a wax figure of young Silas glaring |
| 30 | Gloved Hand Cairn | B-M | 7.4, 7.8 | A rock cairn topped with one of Silas's gloves, pointing to a buried strongbox of his early bribes |
| 31 | The Lesser Cow | B-M | 4.3, 6.7 | A small, sad cow behind a tannery with a sign: "Boot leather - discount." Pet it to unlock the "Rustic Boots" outfit |
| 32 | Bayou Bandstand | C-S | 9.3, 11.2 | A sunken bandstand. At full moon, gator eyes keep time while ghost musicians play Wendell's only complete couplet |
| 33 | Train Graveyard Chess | B-S | 4.4, 11.3 | Rusted boxcars laid out like a chessboard. Push one to finish the game Cash abandoned at 10: checkmate gives $500 |
| 34 | The Stuck Telegram | C-N | 8.3, 0.9 | A telegram frozen in a waterfall's ice. Thaw it with a lantern: "BRING A SCARF. STOP." |
| 35 | Ott's Solitaire Table | A-M | 0.5, 7.6 | A table in the scrub with a solitaire game, cheated, with 5 aces |
| 36 | Duchess's Foal Photo | C-M | 9.8, 6.4 | Stable loft, Bridle Springs: framed photo of Duchess as a foal, captioned "Please." Greeting Duchess politely afterwards gives +10% bond |
| 37 | The Ten-High Bunk | D-M | 15.3, 7.4 | A rail-yard shed holds the prototype ten-bunk sleeping car. Sleep in the top bunk to save from the highest point in the city |
| 38 | Shipwreck Ballroom | D-N | 14.9, 3.1 | A wreck on the rocks, its saloon deck set for a dance. Waltz prompt; Cash does it perfectly, then curses |
| 39 | Redhollow's Upside-Down House | A-S | 0.9, 9.4 | A miner's shack, every item nailed to the ceiling. Its owner "got tired of floors" |
| 40 | Plunkett Balloon Wreck | C-S | 11.6, 8.3 | Post-Ch4: the deflated net balloon in a cypress, with a schedule page: "Capture boy via sky. 7 PM. DONE?!" |
| 41 | The Oyster With a Ring | D-S | 14.1, 9.6 | One rare oyster holds Cash's grandmother's ring. Show it to Granny Ott for a story only she knows |
| 42 | Sunset Clock | A-N | 3.7, 0.3 | A stone ring where the sunset shadow points to a different hideout each in-game week |
| 43 | Unsent Reply | D-M | 13.2, 7.9 | Grand Union Depot telegraph desk. Draft of Cash's only reply to Dad: "FINE. STOP. NOT COMING. STOP. LOVE. STOP." He never sent it; the player can |
| 44 | The Real Seventh | B-M | 7.9, 4.1 | A barn holding a stuffed mule in a bandana, plaque: "Founding Member." Zeke denies everything |

Rules: 12 secrets change state after story beats (#12, #40, #43, etc.). 8 are time-of-day or weather locked. None are needed for 100%. They feed the "Tall Tales" journal tab.

## 4. Collectible sets (12 sets, 382 items)

| # | Set | Count | Where | Reward |
|---|---|---|---|---|
| 1 | Bramble's Itinerary Pages (story gag, fixed at 30) | 30 | Plunkett camps, offices, where Bramble last stood; 4-5 per Ch2-6 region | Each page is a crossed-off joke. Full set gives the "Bramble's Clipboard" throwable, which makes Plunkett agents stop and check their schedule for 6 s |
| 2 | Dad's Telegrams (undelivered) | 24 | Dead linemen, telegraph huts, a pigeon nest; 2 per region | Escalating costs written on each (total $41,000). Full set gives the "Gilded Key" Morse gadget that calls Mrs. Pennywhistle once per day |
| 3 | Wendell's Lost Stanzas | 20 | Pinned to trees, snipers' nests, bottle necks | Gang camp scene where Wendell almost finishes. Perk: Steady Verse (slow-aim lasts +20%) |
| 4 | Pennywhistle Teacups | 18 | Impossible spots: spires, roofs, treetops, under a waterfall | Camp tea service. Tea fills the stamina core and warms you in Whitecrown |
| 5 | Rivet Cards (rail-baron trading cards) | 156 (13 sets x 12) | Packs in stores, loose cards in loot | Cash per set. The full collection gives a H.T. bond worth $2,000 (Cash: "I'm paying myself") |
| 6 | Thunder-Lizard Bones | 32 | Brimstone, Sawtooth, Glass Flats, Whitecrown cliffs | Grand Terminus museum exhibit, "Fossil Fancy" outfit |
| 7 | Silas's Dropped Gloves | 12 pairs | Gilded Spurs camps, bank vaults, the Convention | Each glove holds a scrap of a letter. Full set gives evidence that softens the Horns ending and an extra Bramble line |
| 8 | Senator's Buried Bones | 16 | Dig spots Senator sniffs out when he rides with you | Campaign badges; Senator's camp "approval rating" rises; the dog's top hat |
| 9 | Fizz Tonic Labels | 21 | Empty bottles at old medicine-show stops | Each label unlocks one craftable silly tonic (glow teeth, yodel, horse-speak) |
| 10 | Sky Scratchings (cliff carvings) | 12 | Cliff faces seen only from Lookouts | Combined, they form a map to the "Sun-Dial Hoard" treasure |
| 11 | Seven Signatures (old wanted posters of the gang) | 7 | Sheriff archives, newspaper morgues | Each gives a different headcount (5, 9, 7, 3...). Unlocks a camp debate. The credits joke is not spoiled |
| 12 | Brass Spur Rowels | 34 | Dropped by roaming Gilded Spurs, 1 per camp cleared | Melts into "Hushed Spurs" for silent riding |

## 5. Trail Tales: random-encounter catalogue (48 types)

H = Halo outcome, R = Horns outcome. "Any" means any road region.

| # | Encounter | Regions | Hook |
|---|---|---|---|
| 1 | Plunkett checkpoint with overtime dispute | Kettle, Goldgrass, Calloway | Bluff with disguise (H) or shoot through (R) |
| 2 | Plunkett patrol lost, asking directions to Cash | Any after Ch2 | Point them wrong (neutral) or truthfully into a gator swamp (R) |
| 3 | Bramble on a broken-down buggy | Any after Ch2 | Fix it (H, he owes another favor) |
| 4 | Plunkett pay wagon | Kettle, Goldgrass | Rob it (R) or let them pass for a joke bark |
| 5 | Henderson vs. Henderson duel | Any | Referee (H) |
| 6 | Gilded Spurs ambush, jingle warning 3 s early | Any from Ch3 | Ambush the ambush |
| 7 | Spurs dressed as the Sundown Seven robbing a farm | Kettle, Tumbleweed, Crawdad Landing | Defend (H), loot the farm after (R) |
| 8 | Spurs gold-wagon convoy | Sawtooth, Glass Flats | Heist |
| 9 | Spur sniper with a gold scope glinting | Canyons, Coast | Counter-snipe |
| 10 | Lucky's recruitment stall | Crawdad Landing, Cinder Gap | Join as a spy for intel |
| 11 | Stranded stagecoach, wheel off | Any | Repair (H) or rob (R) |
| 12 | Snakebite victim | Tumbleweed, Sawtooth, Glass | Suck the poison (H) or take his boots (R) |
| 13 | Horse thief on your trail | Any | Chase |
| 14 | Lost child looking for the fair | Crawdad Landing, Goldgrass | Escort (H) |
| 15 | Runaway wagon full of pies | Kettle, Goldgrass | Stop it (H); eat pies (R, "Hide your pies, Martha") |
| 16 | Duel challenge from a vain gunslinger | Any town | Accept, spare (H) or kill (R) |
| 17 | Bounty hunter posse | Any; Horns raises frequency | Fight or flee |
| 18 | Mrs. Pennywhistle on the trail with tea | Any, rare | Tea restores cores; no explanation |
| 19 | Dad's telegram boy, exhausted | Any | Tip absurdly (rich-habit prompt) |
| 20 | Rich-habit trigger: a misprinted menu | Towns | Hold "act normal" or correct it (Plunkett agents notice) |
| 21 | Fizz tonic test subject glowing | Any | Return to Fizz (H) |
| 22 | Ambushed Harrowgate survey team | Goldgrass, Timberfall | Save (H, "you're too nice") or rob (neutral) |
| 23 | Cattle crossing jam | Kettle, Goldgrass | Herd for cash |
| 24 | Stampede (mini) | Kettle, Goldgrass | Save drovers (H) |
| 25 | Moonshiners' still explodes | Timberfall, Crawdad Landing | Rescue or loot |
| 26 | Prisoner wagon | Any | Free a prisoner (R) or hand back an escapee (H) |
| 27 | Lynch mob with the wrong man | Brimstone, Kettle | Cut him down (H) |
| 28 | Snowbound prospector | Whitecrown | Warm him (H), take his map (R) |
| 29 | Avalanche on the pass | Whitecrown | Dig out a mule train |
| 30 | Logjam with trapped sawyers | Timberfall | Dynamite with care |
| 31 | Bear vs. picnic | Timberfall, Whitecrown | Save the picnic |
| 32 | Gator in the outhouse | Crawdad Landing, Oyster | Remove it humanely (H) |
| 33 | Smugglers' handoff in fog | Lantern Coast | Intercept or join |
| 34 | Oyster pirates | Oyster Delta | Boat fight |
| 35 | Mirage rider (not real) | Glass Flats | Chase it to a real cache |
| 36 | Salt-speed racer challenge | Glass Flats | Race for a wager |
| 37 | Ghost-town tourist with a guidebook | Brimstone | Give a fake tour (neutral) |
| 38 | Rival poet heckling | Any town | Wendell beef, at camp |
| 39 | Card cheat caught out | Towns, riverboat | Expose (H) or blackmail (R) |
| 40 | Gang mutineers from a rival gang | Any | Recruit as camp hands |
| 41 | Senator fan club | Crawdad Landing, after Ch4 | Autographs (paw) |
| 42 | Election stump speech gone wrong | Crawdad Landing, Adequate | Heckle or save the speaker |
| 43 | Abandoned luxury trunk "CV III" | Rail lines | Hide it (neutral) or let a gang member open it (suspicion +1) |
| 44 | Train robbery in progress by amateurs | Rail lines | Take over (R) or stop them (H) |
| 45 | Wolf pack on a lone rider | Whitecrown, Brimstone | Rescue |
| 46 | Dance-tutor recognition | Grand Terminus, Crawdad Landing | Fake heart attack minigame |
| 47 | Plunkett balloon scout overhead | Any after Ch4 | Shoot it down (R) or hide (stealth) |
| 48 | Street preacher of the Iron Horse | Calloway, Adequate | Cash mutters corrections about Dad's dividends |

Spawn weighting: Plunkett encounters scale with the Plunkett alert level. Spurs encounters peak in Ch3-4 and in Sawtooth/Crawdad Landing. Horns raises bounty-hunter and lynch-mob weight. Halo raises "stranger needs help" weight.

## 6. Side activities

| Activity | Where | Notes |
|---|---|---|
| Poker (Granny cheats) | Adequate, Crawdad Landing riverboat casino, Grand Terminus clubs, Cinder Gap | 4 stakes tiers |
| Dominoes and "Bone Rattle" dice | Adequate, Twin Forks, Shellback | Quick bets |
| Knife-tap table game ("Nervy Fingers") | Cinder Gap, Redhollow, Crawdad Landing | Timing minigame |
| Arm wrestling | Every saloon (14) | Uses grip stamina |
| Horse racing | Bridle Springs track, Glass Flats salt course, Goldgrass point-to-point | 12 races |
| Salt-flat speed trials | Glass Flats, Brine Junction | Timed gallop + long-range duel range |
| Bounty board | Adequate, Redhollow, Crawdad Landing, Grand Terminus, Splinter, Shellback | 60 authored bounties (benchmark est. ~40) |
| Fishing | Kettle Creek, Molasses River, alpine lakes, coast | 15 legendary fish, 36 species |
| Hunting and pelts | Everywhere; best in Whitecrown and Timberfall | 18 legendary animals, 120+ species |
| Horse taming and breeding | Tumbleweed (wild herds), Bridle Springs auction ring | 22 breeds |
| Train robbery | Sunset Main, Bayou Branch, Silver Spur | Robbing H.T. property is Halo-neutral ("technically a withdrawal") |
| Stagecoach robbery | Coach roads, all regions | Harrowgate coaches flagged gold |
| Bank and homestead robbery | 6 banks: Adequate, Redhollow, Crawdad Landing, Splinter, Shellback, Grand Terminus | Scripted bank jobs per bank |
| Log-drive racing | Timberfall rapids | Ride logs downriver |
| Oyster diving and boat races | Oyster Delta | Breath meter |
| Smuggling runs | Lantern Coast coves to Grand Terminus | Night boat delivery |
| Fairground games (shooting gallery, strongman, pie toss) | Crawdad Landing fairground | Prize tickets |
| Rodeo and lasso trials | Bridle Springs, Adequate | Rope skill trees |
| Cattle drives | Kettle Valley to Bridle Springs | 3 routes |
| Ghost-town scavenging | Hallelujah Gulch | Night only |
| Photography ("Daguerreotype Tour") | 36 Lookouts | Sell plates to the Grand Terminus gazette |
| Fizz tonic delivery | Any road | Courier jobs with side effects |

## 7. Hideouts and gang camps

Fixed hideouts are clearable, then re-occupied after 7 in-game days by a different gang.

| # | Hideout | Region | x, y | Gang | Notes |
|---|---|---|---|---|---|
| 1 | Ashmouth Kiln | A-N | 2.4, 2.2 | Ashmouth Boys (mesa bandits) | Lime kilns on a cliff shelf |
| 2 | Hallelujah Gulch Bell Tower | A-N | 1.2, 2.8 | Ashmouth Boys | Ghost town, sniper tower |
| 3 | Thornpatch Corral | A-M | 2.8, 4.6 | Barbed Saints (rustlers) | Tutorial-tier, Ch1 |
| 4 | Hollow Throat Caverns | A-S | 1.8, 9.8 | Gilded Spurs (story) | Ch3 set piece, replayable after |
| 5 | Busted Lode Stamp Mill | A-S | 3.3, 11.2 | Gilded Spurs | Ore-cart cover |
| 6 | Frostbeard Lodge | B-N | 5.6, 2.6 | Frostbeard Company (fur poachers) | Snow lodge with avalanche trap |
| 7 | Old Gristmill | B-M | 7.2, 5.4 | Barbed Saints | Water-wheel interior |
| 8 | Saltglare Wreck | B-S | 6.8, 10.8 | Mirage Riders | Grounded wagon fort, heat haze |
| 9 | Sawdust Hollow | C-N | 10.2, 1.4 | Sap Hollow Sawyers | Logging camp, log-roll hazards |
| 10 | Chute Falls Den | C-N | 11.4, 2.7 | Sap Hollow Sawyers | Behind a waterfall |
| 11 | Windmill Hill | C-M | 10.9, 5.8 | Gilded Spurs | Gold-painted windmill (bad at hiding) |
| 12 | Gatorback Stilts | C-S | 9.6, 10.6 | Gatorback Kin | Stilt village, boats |
| 13 | Sunken Steamer | C-S | 11.2, 11.4 | Gatorback Kin | Half-sunk riverboat |
| 14 | Smugglers' Gullet | D-N | 15.4, 1.6 | Fogcutters (smugglers) | Sea cave, tide timed |
| 15 | Widow's Lamp Rock | D-N | 13.8, 3.6 | Fogcutters | Old light station on an islet |
| 16 | Velvet Alley Warehouse | D-M | 14.8, 6.9 | Velvet Alley Mob | City dockside, indoor |
| 17 | Shuck Shack Cannery | D-S | 13.7, 11.3 | Brackish Bunch (oyster pirates) | Conveyor hazards |
| 18 | Heron Key | D-S | 15.6, 9.8 | Brackish Bunch | Marsh island, boat-only |

Roaming camps (26): 2-3 per region, in the counts of Section 1, placed procedurally in authored "camp sockets" (60 sockets total, 5 per region). Factions: 8 gangs plus Plunkett field camps (Plunkett agents are not cleared by force without Horns cost). Gilded Spurs camps always use gold tents, jingle within 150 m, and hold a Brass Spur Rowel.

## Issues for the lead

1. **Story missions.** The story bible fixes 25 missions. The owner wants more than the benchmark (104-110). I set 112 = 25 tentpole + 87 chapter missions. The narrative team must write the 87 (about 12-15 per chapter plus epilogue). Please confirm.
2. **Benchmark counts are fan-guide estimates.** Story mission count varies 104-110 by source; hideout and POI totals are not published.
3. **Collectible #11 (Seven Signatures)** must not spoil the credits joke (Zeke can't count). The posters give wrong headcounts only.
4. **Secret coordinates** are proposals. Region-detail agents should snap them to their layouts and keep them inside the same cell.
5. **Plunkett agents as enemies.** Clearing Plunkett camps by force should cost Horns. Combat design needs to confirm that this matches the honor rules.
