> **Canon note (added when aligning with the game repo).** This file was written before the repo's
> `docs/BRIEF.md` was known. Canon names have been swapped in mechanically (the Territory, Harrowgate
> Transcontinental, Plunkett National Detective Agency, Cash Calloway, Grand Terminus, Adequate,
> Pickaxe, Splinter, Crawdad Landing). Still from the old draft: coordinates on a 16 x 12 km grid,
> the 12 sub-region names, minor place names, and story hooks that mention the earlier draft's cast
> (Sundown Seven, Zeke, Two-Fuse, Wendell, Granny Ott, Senator, Bramble, Marsh, Silas Crane, the
> Gilded Spurs, Mrs. Pennywhistle, "Halo and Horns"). The repo's `story/` and `design/world.md`
> win wherever they differ; see `README.md` in this folder for the region mapping.

# Wildlife, flora, weather and ecosystems: the Territory

Builds inside `00-world-frame.md`. Region codes (A-N ... D-S) and km coordinates (x east 0-16, y south 0-12) follow the frame. Everything is original and built for blocky art: animals are block rigs of 6-14 parts, plants are voxel or crossed-quad sprites.

## 1. Benchmark and targets

| Metric | Benchmark game (what's commonly cited) | Source | Our target |
|---|---|---|---|
| Animal species (mammals, birds, fish, reptiles) | "Around 200 species of animals, birds and fish" (developer statement, Sept 2018) | https://www.pushsquare.com/news/2018/09/red_dead_redemption_2_has_around_200_species_of_animal_says_rockstar , https://cogconnected.com/2018/09/red-dead-redemption-2-will-200-animal-species/ | **72 base species, 236 huntable/observable variants** (variants = regional morphs, colour phases, legendaries) |
| Total species + breeds + legendaries | 227 (fan-wiki count cited by Guinness) | https://www.guinnessworldrecords.com/world-records/560744-most-collectable-real-life-species-of-animal-in-a-videogame | **260** in the Field Almanac (236 animal variants + 24 horse breeds) |
| Fish species | 15 (same Guinness/fan-wiki count) | Guinness link above | **18 fish species** + 14 legendary fish |
| Horse breeds | 19 (same Guinness/fan-wiki count) | Guinness link above | **24 breeds**, with coat genetics and breeding |
| Legendary animals | 16 (fan count, estimate) | fan wikis, estimate | **17** (12 regional lair legendaries + 5 roaming "Tall Tales") |
| Legendary fish | 13 (fan count, estimate) | fan wikis, estimate | **14** |

The fan-wiki numbers are estimates, not official. The developer's figure is "around 200" and isn't broken down. We count variants the same way the fan counts seem to (morphs and legendaries counted separately), so the comparison is like for like.

**Variant maths:** 72 base species. Each has 1-4 regional or colour morphs (avg 2.8), giving 205. Add 17 legendary animals, 14 legendary fish, giving 236. A blocky art style makes morphs cheap: a palette swap plus one or two changed parts (horn shape, tail block).

## 2. Species list

Region abbreviations: BM Brimstone Mesa, TF Tumbleweed Flats, SC Sawtooth Canyons, WR Whitecrown Range, KV Kettle Valley, GF Glass Flats, TW Timberfall Woods, GP Goldgrass Prairie, MB Mudcat Bayou, LC Lantern Coast, CB Gilded Delta coast, OD Oyster Delta.
Rarity: C common, U uncommon, R rare, VR very rare. Role: Pred predator, Prey, Herd, Scav scavenger, Amb ambient.

### 2.1 Mammals (30 base species)

| Species (in-game name) | Regions | Rarity | Role | Drops / use |
|---|---|---|---|---|
| Plains bison ("Thunderback") | GP, KV | U | Herd | Hide (big satchel), meat x4, horn: trapper hats |
| Pronghorn ("Zipbuck") | TF, KV, GP, GF | C | Herd, flees at 60 m | Hide, horn: gun-grip upgrade |
| Mule deer | TF, BM, KV, SC | C | Prey | Venison, antler: knife handles |
| Whitetail deer | TW, GP, MB | C | Prey | Venison, hide |
| Elk ("Bugle Elk") | WR, TW | U | Herd | Antler: saddle horn, hide: coat |
| Moose ("Lumbering Lou" morph) | WR, TW | R | Prey, charges if close | Meat x5, hide: winter coat |
| Bighorn sheep | BM, SC, WR | U | Herd, cliff | Curled horn: powder horn (+ammo cap) |
| Mountain goat | WR | U | Prey, cliff | Wool: snow gloves |
| Grizzly bear ("Hump-Shoulder") | WR, TW | R | Pred | Claw: charm, fat: Fizz tonics, hide: rug |
| Black bear | TW, KV north edge | U | Pred/Scav | Fat, hide |
| Cougar ("Rimcat") | BM, SC, WR | R | Pred, ambush | Pelt: saddle, fang: charm |
| Bobcat | TF, SC, GP | U | Pred (small) | Pelt: hat band |
| Gray wolf | WR, TW | U | Pred, pack of 4-6 | Pelt, fang |
| Coyote | TF, KV, GP, GF, BM | C | Scav/Pred, packs of 2-3 | Pelt: cheap trade |
| Red fox | KV, GP, TW | C | Pred (small) | Pelt: stole (shop) |
| Gray fox | BM, SC, MB | U | Pred (small) | Pelt |
| Javelina ("Grumpig") | TF, SC, BM | C | Herd, aggressive | Meat, tusk |
| Feral hog | MB, OD | C | Herd, aggressive | Meat, lard (tonic base) |
| Jackrabbit | TF, GF, KV | C | Prey | Meat, foot: lucky charm |
| Cottontail | KV, GP, TW | C | Prey | Meat |
| Prairie dog | GP, KV | C | Prey, colony | Nothing; town-builder joke quests |
| Armadillo | TF, SC | U | Prey, rolls into a ball (block-sphere) | Shell: tonic bowl |
| Beaver | TW, MB | U | Prey | Pelt: top hat (Cash's disguise joke) |
| River otter | TW, OD | U | Prey | Pelt |
| Raccoon ("Bandit Bob") | MB, TW, CB outskirts | C | Scav, steals from camp | Pelt: cap |
| Skunk | KV, GP, MB | C | Prey, sprays (blinds 6 s) | Musk: "Eau de Skunk" tonic |
| Porcupine | TW, WR | U | Prey, quills deal 2 damage | Quills: arrow fletching |
| Opossum | MB, OD | C | Prey, plays dead | Nothing; Halo +1 for not killing |
| Ringtail | SC, BM | R | Prey, night only | Tail: charm |
| Harbor seal ("Barkbelly") | LC, CB | U | Amb | Protected: Horns +5 if killed |

### 2.2 Birds (18 base species)

| Species | Regions | Rarity | Role | Drops / use |
|---|---|---|---|---|
| Bald eagle | WR, TW, LC | R | Pred | Feather: hat, Halo hit if killed near nests |
| Golden eagle | BM, SC | U | Pred | Feather: arrow (+range) |
| Red-tailed hawk | all dry regions | C | Pred | Feather |
| Turkey vulture | TF, GF, BM, SC | C | Scav, circles carcasses | Feather; vultures circling = map hint of a kill |
| Raven ("Tattler") | all | C | Scav, follows player | Feather; caws reveal hidden player to enemies |
| Great horned owl | TW, KV, MB | U | Pred, night | Feather: stealth charm |
| Roadrunner ("Dust Bolt") | TF, GF, SC | U | Prey, races horses | Feather; racing side game |
| Wild turkey | KV, GP, TW | C | Prey | Meat x2 |
| Prairie chicken | GP | U | Prey, dance at dawn | Meat |
| Quail | TF, KV, SC | C | Prey, coveys | Meat |
| Canada goose | GP, MB, OD | C (migrates in Winterish) | Prey | Down: bedroll |
| Mallard | KV, GP, MB, OD | C | Prey | Meat |
| Great blue heron | MB, OD | U | Amb | Plume: hat |
| Pelican ("Bucket-Beak") | CB, OD, LC | U | Amb, steals fish | Plume |
| Seagull | LC, CB, OD | C | Scav, steals food | Nothing; comic stealing |
| Pigeon | CB (city) | C | Amb | Nothing |
| Hummingbird | GP, MB | R | Amb | Collectible sighting |
| Territory cardinal (fictional) | KV, GP | U | Amb | Feather: Fizz tonic |

### 2.3 Reptiles and amphibians (9)

| Species | Regions | Rarity | Role | Drops / use |
|---|---|---|---|---|
| Alligator ("Sir Chomps-a-Lot" morph) | MB, OD | U | Pred, ambush in water | Hide: boots, tooth |
| Snapping turtle | MB, KV creek | U | Pred (small) | Shell, meat: soup |
| Desert tortoise | TF, GF | R | Prey | Protected: Halo +2 to carry off road |
| Rattlesnake ("Buzztail") | TF, SC, BM, GF | C | Pred, bites (poison 20 s) | Skin: hat band, venom: tonic |
| Cottonmouth | MB | U | Pred | Skin, venom |
| Gila-style "Beaded lizard" | SC, BM | R | Prey, slow | Hide: wallet |
| Horned lizard | TF, GF | C | Amb | Collectible |
| Bullfrog | MB, OD, KV creek | C | Amb, croaks | Legs: bait, Fizz "Ribbit Rub" |
| Salamander | TW, WR lakes | U | Amb | Tonic |

### 2.4 Fish (18 species) and where to catch them

| Fish | Water | Weight range | Rarity |
|---|---|---|---|
| Rainbow trout | Molasses upper, WR lakes | 0.5-3 kg | C |
| Brook trout ("Speckle") | TW rapids | 0.3-2 kg | C |
| Lake trout | WR alpine lakes | 2-12 kg | U |
| Smallmouth bass | Kettle Creek, TW | 0.5-3 kg | C |
| Largemouth bass | MB, GP ponds | 0.5-5 kg | C |
| Channel catfish | Molasses lower, MB | 1-15 kg | C |
| Blue catfish ("Whiskerwhale") | MB, OD | 5-40 kg | R |
| Bluegill | GP ponds, KV | 0.1-0.6 kg | C |
| Yellow perch | TW, KV | 0.2-1 kg | C |
| Chain pickerel | MB | 0.5-3 kg | U |
| Longnose gar | MB, OD | 2-20 kg | U |
| Bowfin ("Mudgulper") | MB | 1-6 kg | U |
| Sturgeon | Molasses lower | 10-80 kg | R |
| Salmon ("Leaping Silas") | Molasses from LC mouth to TW | 3-15 kg | U, run in spring-ish |
| Striped bass | CB, OD | 2-20 kg | U |
| Red drum | OD, CB | 2-25 kg | U |
| Rockfish | LC | 1-8 kg | C |
| Halibut ("Flatty") | LC deep, boat only | 10-100 kg | R |

The Glass Flats has no fish. A joke "Salt Minnow" side quest from Fizz sends you to find one, and the answer is a pickled jar in Brine Junction.

### 2.5 Insects and ambient life (15)

These aren't hunted. They do sell the world, and some can be collected for tonics.

| Ambient | Regions | Note |
|---|---|---|
| Fireflies | KV, GP, MB (nights after rain) | Jar-catch: "Glow Juice" tonic |
| Monarch-style "Copper Wing" butterflies | GP | Swarm in Wildflower weather |
| Dragonflies | MB, KV creek, TW lakes | Mark fishing spots |
| Mosquito swarms | MB, OD | 1 HP/10 s without "Swamp Sauce" |
| Cicadas | TF, KV, GP | Audio layer at noon |
| Scorpion | TF, SC, GF | Sting 5 HP; ingredient |
| Tarantula | SC, BM | Catchable; Fizz quest |
| Grasshopper clouds | GP, KV | Bait |
| Honeybees | GP, KV | Hive loot: honey for tonics |
| Ants (mound) | TF | Comic hazard |
| Bats | SC caves, Hollow Throat | Flush out at dusk; guano for black powder |
| Crabs | LC, OD | Collectible, food |
| Jellyfish | CB, LC shallows | Swim hazard |
| Dolphins | CB, LC | Distant ambient |
| Whale (spout) | off LC | Visible from the lighthouse; one-off sighting |

## 3. Legendary animals

### 3.1 Regional lair legendaries (12)

Each has a lair (centre coordinate in km, 120-200 m arena). Unlock: buy the map from the Bridle Springs trapper "Mabel Thimbleroot" or find a clue in the region. Drops a unique pelt, and the trapper turns it into a named outfit piece or saddle.

| Region | Legendary | Lair (x, y km) | Lore / fight | Reward |
|---|---|---|---|---|
| Brimstone Mesa | **Old Ember**, a scarred red cougar | (1.8, 1.2) Cinder Gap overlook cave | Said to have eaten a bandit's whole hat collection. Stalks along mesa ledges at sunset and attacks from above | Ember Duster (fire-shimmer trim) |
| Tumbleweed Flats | **Sir Reginald Hopsworth**, a giant jackrabbit | (2.3, 6.1) Dry Tooth scrub ring | Outruns trains. You have to lasso it from a horse at a full gallop. Tutorial-legendary | Lucky Foot charm (+5% crit) |
| Sawtooth Canyons | **The Quartz Ram**, a bighorn with crystal-studded horns | (1.4, 10.6) slot canyon below Redhollow | Miners swear it headbutts silver out of the walls. Charges and sets off rockfalls | Quartz-horn powder flask |
| Whitecrown Range | **Grandmother Frost**, a white grizzly | (6.6, 1.1) ice cave under Mount Grumble | Hibernates in a cave full of frozen prospectors' boots. Blizzard arena | Frostback Coat |
| Kettle Valley | **Big Moo-Lasses**, a runaway prize bull bison | (5.2, 4.6) north creek bend | Escaped a rodeo in 1881 and has refused to be caught since. Stampede fight | Rodeo saddle |
| Glass Flats | **The Mirage Stag**, a pale pronghorn that "isn't there" | (6.0, 10.2) dry lakebed centre | Only seen in heat shimmer. Shoot the real one out of four heat-ghosts | Shimmer Hat (horse +stamina in heat) |
| Timberfall Woods | **Two-Ton Tobias**, a moose | (10.4, 1.6) beaver-dam lake | Knocked down a sawmill. Fight among falling logs | Lumberjack's Mackinaw |
| Goldgrass Prairie | **The Golden Monarch**, an albino bison bull | (10.0, 6.6) wildflower basin | Sacred to the prairie folk. Halo path: photograph it and leave it, for a bigger reward. Horns path: hunt it | Halo: Monarch Blanket. Horns: Gold Hide |
| Mudcat Bayou | **Grandpappy Gums**, a toothless 7 m alligator | (9.6, 10.9) sunken riverboat | Lost every tooth on a riverboat's paddle wheel, still deadly. Water arena | Gumboot Boots |
| Lantern Coast | **The Fog Wolf**, a silver-grey wolf with a lighthouse-scarred eye | (14.2, 1.4) Lantern Point headland | Howls when the lamp fails. Fog arena, track it by sound | Fog Pelt Saddle |
| Gilded Delta coast | **Commodore Squawk**, a giant pelican | (15.1, 5.2) old pier pilings | Steals the mayor's watch every summer. Shoot it off the pilings without hitting the boats | Commodore Hat (feather plume) |
| Oyster Delta | **Ol' Shuck**, a huge snapping turtle | (13.6, 11.3) oyster-bed island | 140 years old, according to the canners. Its shell is a small island | Shell Shield (cover-bash item) |

### 3.2 Roaming "Tall Tales" (5)
These roam between regions on a schedule, so the player hears about them in saloon gossip and newspapers first.

1. **Thundering Gertrude**: black wolf pack mother, roams WR and TW at night.
2. **Pastor Antlers**: elk with a 14-point rack, roams TW and GP in rut-ish season.
3. **The Accountant**: an owl that only appears near Harrowgate railway property. It "audits" Cash.
4. **Velvet Pete**: a giant black bear that raids camps in KV and TW.
5. **Dustdevil**: a roadrunner that races horses across GF. Beating it gets you a speed tonic.

### 3.3 Legendary fish (14)
One each in WR Lake Glimmer (6.2, 2.4), Kettle Creek pool (5.8, 6.2), TW Splinter falls (10.9, 0.9), TW Moonpot Pond (9.3, 2.8), Molasses trestle pool (12.0, 6.8), GP Ox-Bow Pond (9.6, 5.1), MB Gator Gut (10.4, 9.8), MB Old Mill (8.6, 11.2), OD Crab Shoal (14.7, 10.6), OD Shellback docks (14.0, 11.6), CB breakwater (14.8, 5.9), LC Smuggler's Cove (13.1, 2.2), LC sea stack (15.6, 0.8), plus **Leaping Silas**, a legendary salmon that runs the whole river once per in-game week. Names include Bishop Bassington, Mrs. Whiskers (catfish), The Banker (sturgeon), Rusty Nail (gar) and Big Flat Ferdinand (halibut).

## 4. Horses: breeds, genetics, wild herds

Horse breeding is a top pillar. Bridle Springs (C-M) is the breeding hub with stud stables, an auction ring and a foaling barn.

### 4.1 Breeds (24)

| Breed | Class | Speed / Acc / Stam / Health / Bravery (1-7) | Wild herd range | Notes |
|---|---|---|---|---|
| Territory Mustang | All-round | 5/5/6/5/4 | TF, KV | Starter wild; 9 coats |
| Mesa Painted | All-round | 5/5/5/5/5 | BM | Piebald tobiano/overo hooks |
| Canyon Burro | Pack | 2/2/7/6/6 | SC | Carries 2x loot, refuses to gallop |
| Redhollow Mule | Pack/work | 3/3/7/7/5 | SC (domestic) | Can't breed (sterile hybrid: real biology, shown as a joke) |
| Salt Ghost | Race | 7/6/4/3/2 | GF | Pale coats, heat-resistant |
| Glassrunner Arab-type | Race | 7/7/3/3/2 | GF (rare wild), CB stables | Most expensive racer |
| Prairie Quarterstride | Sprint/ranch | 6/7/4/5/5 | GP | Best at lasso work |
| Bridle Springs Thoroughbred | Race | 7/6/5/4/2 | Stable only | Auction star |
| Goldgrass Palouse-type "Speckled Sundog" | All-round | 5/5/6/5/5 | GP | Leopard spotting gene |
| Kettle Morgan-type "Kettleback" | All-round | 5/5/5/6/5 | KV stables | Good with wagons |
| Whitecrown Shaggy | Mountain | 4/4/7/7/6 | WR | Snow-resistant, long coat |
| Pickaxe Pony | Mountain | 3/5/6/6/6 | WR | Small, cliff-sure |
| Timberfall Draft "Logpuller" | Draft | 3/2/6/7/7 | TW (domestic) | Pulls logs, wagons; never spooks |
| Shellback Marsh Tacky-type "Bogtrotter" | Swamp | 4/5/5/6/6 | MB, OD | No mud slowdown |
| Bayou Creole Pony | Swamp | 4/4/6/5/5 | MB | Swims well |
| Lantern Isle Pony | Coastal | 4/4/6/6/6 | LC islands | Wild island herd |
| Calloway Carriage Trotter | Carriage | 5/4/6/5/3 | CB | Fast trot, city horse |
| Calloway Hackney "High-Stepper" | Show | 4/5/4/4/2 | CB | Dressage mini-game, Cash secretly excels |
| Port Shire-type "Clydesdozer" | Draft | 3/2/6/7/7 | CB, OD | Feathered hooves |
| Brimstone Barb | War | 6/6/5/5/7 | BM | Best combat horse, never spooks at gunfire |
| Sawtooth Wild Dun | All-round | 5/5/6/5/5 | SC | Dun dorsal stripe gene |
| Harrowgate Imperial | Prestige | 7/7/6/6/5 | Story/stable only | Cash's family horse line; huge price; NPCs ask "isn't that a rich man's horse?" |
| Feathered Gypsy-type "Tinkerfeather" | Show/draft | 4/3/6/6/5 | Travelling fair, MB | Fair-only purchase |
| Cash's "Duchess" line, "Polite Paso" | Gaited | 5/4/7/5/3 | Unique | Smoothest gait, only responds to "please" |

### 4.2 Coat genetics hooks
Coats are built from a simplified real model: a **base** (E extension: black/red), **agouti** (bay vs black), **dilutions** (cream: palomino, buckskin, cremello; dun; silver; champagne), **white patterns** (tobiano, overo, sabino, leopard/appaloosa-style LP, roan, grey progressive), and **face/leg markings**. Each horse carries 2 alleles per gene. Foals inherit one from each parent, so double-recessive surprises (a cremello from two palominos) are a real, learnable system. Blocky art renders a coat as a 16x16 per-part texture atlas with procedural pattern masks. That gives 300+ coat combinations at almost no art cost.

Breeding: put a mare and a stallion in a Bridle Springs or homestead paddock. Gestation is 3 in-game days. Stats are the parents' average ±1, plus a 5% "spark" chance of +1 to one stat (capped at the breed's max +1). Lineage is tracked to 3 generations and shown on a pedigree card in a fancy font, and Cash knows what all of it means. Bond levels 1-5 carry over as a "trust inheritance" bonus to foals from bonded mares.

### 4.3 Wild herds

| Herd | Breed | Roam centre (x, y km) | Size | Respawn |
|---|---|---|---|---|
| Dry Tooth Band | Territory Mustang | (2.0, 6.5) | 6-9 | 2 days |
| Crimson Table Herd | Mesa Painted | (1.5, 2.5) | 5-7 | 3 days |
| Redhollow Burros | Canyon Burro | (2.5, 9.5) | 3-5 | 2 days |
| Salt Ghost Band | Salt Ghost | (5.5, 10.5) | 4-6, mirage-shy | 4 days |
| Goldgrass Thunder | Quarterstride + Sundog | (10.5, 5.5) | 10-14 | 2 days |
| Kettle North Band | Territory Mustang | (5.5, 4.5) | 5-8 | 2 days |
| Grumble Shaggies | Whitecrown Shaggy | (6.5, 2.0) | 4-6 | 3 days |
| Barb Ridge Stallions | Brimstone Barb | (3.2, 1.0) | 3-4, aggressive stallion | 5 days |
| Bogtrotter Herd | Bogtrotter | (9.0, 10.0) | 4-6 | 3 days |
| Lantern Isle Ponies | Lantern Isle Pony | (15.3, 2.6) island, reached at low tide | 5-8 | 3 days |
| Sawtooth Duns | Sawtooth Wild Dun | (3.0, 11.0) | 4-6 | 3 days |
| Glassrunner rare stallion | Glassrunner | (7.0, 11.0) | 1, spawns 10% of days | 7 days |

## 5. Ecosystem simulation (cheap enough for a streamed build)

**Principle:** simulate populations as numbers per chunk, and only animate animals near the player. 192 km² at 256 m chunks is 63x47, about **2,960 chunks**.

1. **Chunk ecology record** (about 64 bytes each, 190 KB total): per species group (8 groups: large herd, deer-type, small prey, large pred, small pred, scavenger, birds, fish), a population byte (0-255), a "pressure" byte, and a habitat mask set at bake time from biome plus water plus slope.
2. **Abstract tick (every 60 s real, off main thread, Burst job):** logistic growth `P += r·P·(1 − P/K)` per group toward habitat capacity K. Predators eat: `prey −= a·pred·prey/K`, `pred += b·eaten − m·pred` (discrete Lotka-Volterra, clamped). Diffusion: 5% of each group flows to the 4 neighbours, weighted by habitat. It costs about 0.3 ms per tick for all chunks.
3. **Herd paths:** about 20 named herd entities (bison, elk, wild horses, pronghorn) are tracked as a single point with a target. They move along baked migration splines (water, graze, bed-down) by time of day and weather. Only the point is simulated far away. It costs about nothing.
4. **Materialisation:** in the 3x3 chunks around the player (768 m), spawn real agents from the chunk numbers: about 1 agent per 20 population points, max 40 animals, 12 birds and 20 fish shadows. Animals beyond 300 m use 2-bone LOD rigs ticking at 5 Hz. On despawn, write survivors back to the counts.
5. **Hunting pressure:** each kill adds +40 to the chunk's pressure. Pressure decays 10 per in-game hour. While pressure is above 100, flee distance x1.5, prey spawn x0.5, and animals diffuse outward, so overhunted chunks empty and neighbours fill. Overhunting a species territory-wide (over 60 kills in 3 days) triggers a "Gazette" article and a trapper warning, and K for that species drops 20% for 5 days. Conservation acts (rescuing a trapped animal, leaving the Monarch alive) give Halo.
6. **Scavenger loop:** carcasses become "carrion" points for 1 in-game day. Vultures circle (a visible clue to kills, both yours and predators'), coyotes, ravens and bears path to them.
7. **Respawn floor:** no group falls below 15% of K, so the world never feels dead. Legendaries respawn as "descendant" variants after 14 days. Each has its own name ("Old Ember Jr.") and gives a smaller reward.
8. **Determinism:** the seed for each chunk is fixed, so cloud stream instances can restart and rebuild state from the save. Only the counts (190 KB) go into the save file.

## 6. Flora by biome

| Biome (regions) | Trees | Shrubs / ground | Harvestables (use) |
|---|---|---|---|
| Red mesa (BM) | Juniper, pinyon pine | Sagebrush, prickly pear | **Prickly pear fruit** (stamina), **Brimstone pepper** (Fizz "Dragon Breath", which makes you exhale visible smoke rings) |
| Scrub desert (TF) | Joshua-style "Prophet Tree" (fictional), mesquite | Creosote, tumbleweeds (physics props, roll on wind) | **Desert sage** (health), **Creosote resin** (Fizz "Firm Mustache Wax", which makes your mustache too stiff to talk through) |
| Canyons (SC) | Cottonwood in washes, cliff juniper | Yucca, barrel cactus | **Yucca root** (soap: removes the Wanted "recognised" stain), **Barrel cactus water** |
| Alpine (WR) | Spruce, fir, aspen | Snowberry, alpine flowers | **Glacier lily**, **Mountain mint** (cold resist), **Yeti moss** (Fizz "Yodel Tonic": 60 s of involuntary yodeling, which alerts NPCs) |
| Grass/creek valley (KV) | Cottonwood, willow at creek | Bunchgrass, wild rose | **Wild onion**, **Rosehips** (health core), **Chamomile** (calm horse) |
| Salt flats (GF) | None, apart from 3 dead "Witness Trees" | Saltbush, pickleweed | **Salt crystals** (preserve meat), **Mirage Bloom** (VR, Fizz "Invisible Ink Tonic": your hat goes invisible) |
| Forest (TW) | Ponderosa, birch, giant "Elder Pine" | Ferns, huckleberry | **Huckleberries**, **Chanterelle**, **Birch sap** (Fizz "Glowing Teeth Tonic") |
| Prairie (GP) | Bur oak islands | Tallgrass, sunflowers, coneflowers | **Echinacea-style "Purple Cone"** (health regen), **Wild sunflower seed** (horse treat), **Prairie clover** (Fizz "Lucky Clover Fizz": you trip less) |
| Bayou (MB) | Cypress, live oak with moss | Palmetto, water hyacinth | **Spanish moss** (bedroll), **Swamp bay leaf**, **Gator-tongue fern** (Fizz "Swamp Sauce": mosquito repellent, smells awful, horses sneeze) |
| Rocky coast (LC) | Wind-bent cypress, shore pine | Sea thrift, kelp on rocks | **Kelp** (horse reviver base), **Sea fennel**, **Lighthouse lichen** (Fizz "Foghorn Throat": a whistle that calls your horse from 2x as far) |
| City hills (CB) | Planted elms, orchard trees | Hedges, flower boxes | Apples, pears (horse treats). **Gaslight Poppy** (Fizz "Fancy Talk Tonic": Cash speaks in pure aristocrat for 90 s, and NPCs grow suspicious) |
| Delta (OD) | Willow, swamp tupelo | Reeds, marsh grass | **Cattail root** (food), **Oyster pearls** (sell), **Marsh mallow root** (Fizz "Bounce Tonic": comic high jump) |

Fizz tonics usually combine 2-3 harvestables with one animal part (skunk musk, rattlesnake venom, bear fat). The joke: each tonic has one useful effect and one absurd side effect. There are 24 tonic recipes in total.

## 7. Weather

### 7.1 States and per-region probabilities (% of 2-hour weather blocks)

| Region | Clear | Cloudy | Rain | Storm | Fog | Snow | Special |
|---|---|---|---|---|---|---|---|
| BM | 50 | 20 | 5 | 10 (dry lightning) | 0 | 0 | 15 **Ember Wind** (red dust, sunsets x2 saturation) |
| TF | 55 | 15 | 5 | 5 | 0 | 0 | 20 **Dust Devil** |
| SC | 50 | 20 | 5 | 10 (**Flash Flood** in slots) | 5 | 0 | 10 Heat |
| WR | 25 | 20 | 5 | 5 | 10 | 30 | 5 **Blizzard** |
| KV | 45 | 25 | 15 | 10 | 5 | 0 | 0 |
| GF | 60 | 10 | 2 | 3 | 0 | 0 | 25 **Heat Shimmer** |
| TW | 30 | 25 | 25 | 5 | 15 | 0 | 0 |
| GP | 45 | 20 | 15 | 10 (**Supercell**, tornado event 1%) | 0 | 0 | 10 **Wildflower Breeze** |
| MB | 20 | 20 | 25 | 10 | 15 | 0 | 10 **Muggy** |
| LC | 15 | 25 | 15 | 10 | 35 | 0 | 0 |
| CB | 30 | 30 | 20 | 5 | 15 | 0 | 0 (smog after 9pm near the factories) |
| OD | 25 | 25 | 20 | 10 | 15 | 0 | 5 **King Tide** |

**Transitions:** a Markov chain over 2-hour blocks, where a state can only step to its neighbours (Clear↔Cloudy↔Rain↔Storm, Cloudy↔Fog). Blends take 8-12 minutes of game time. Fronts move west to east at about 4 km per in-game hour, so a storm in Kettle Valley reaches Goldgrass later and the player can see it coming. Regions sample their own chain, and borders blend over 300 m.

### 7.2 Gameplay effects

| Effect | Trigger | Rule |
|---|---|---|
| Mud | Rain for 1 hour or more in KV, GP, MB, TW, OD | Mud wetness 0-1 on terrain. Horse top speed −15% at 1.0 (Bogtrotter is immune), wagons −25%, footprints and hoofprints show for 20 min (trackable by Plunkett agents and bounty hunters) |
| Snow tracks | Snow in WR | Prints last 40 min. The player can track legendaries, and lawmen can track the player. Fresh snow wipes them |
| Fog | Fog states | NPC sight 250 m to 60 m, AI detection −50%, so it suits escapes. LC foghorn audio guides the way. Sniper range is useless |
| Heat shimmer | GF clear afternoons | Screen-space distortion past 150 m. NPC long-range aim −30%. Mirage decoys (fake riders) appear. Horse stamina drain x1.3 without water or a Salt Ghost |
| Humidity | MB Muggy | Black powder misfire 3% (Fizz "Dry Powder Pouch" fixes it), stamina regen −20%, mosquitoes |
| Dust devil | TF | Moving 8 m column, flings hats, spooks horses, hides the player in a stealth bubble |
| Flash flood | SC storm | Slot canyons flood in 90 s after a rumble warning. Enemies too |
| Blizzard | WR | Sight 30 m, cold damage without a coat, wolves get bolder |
| Rain | Any | Gunfire audio range −25%, campfire won't light without shelter, fish bite +30% |
| Storm/lightning | Any storm | 0.5% chance per minute of a strike within 100 m of the tallest object. It can spook herds into a stampede (a dynamic event) |
| Wind | All | Drives tumbleweeds, grass sway, and arrow and long-shot drift (small, readable via a flag/HUD feather) |

### 7.3 Seasons: recommendation
**No full calendar seasons.** Recommend **regional permanent climates plus 3 soft "moods" that cycle every 7 in-game days**: *Greenish* (wildflowers, rivers high, salmon run), *Goldish* (harvest light, elk rut, Tall Tales active), *Winterish* (snow line drops from 2,000 to 1,600 m altitude in WR, geese migrate, early sunsets). Mood changes only palettes, spawn tables and the snow line. It doesn't re-skin the whole world, which keeps the asset count and streaming cost down. Reason: full seasons would mean four foliage sets across 192 km², and story missions would conflict with the weather. Moods add variety for free.

## 8. Day-night cycle

- **Length: 48 real minutes per in-game day** (1 game minute = 2 real seconds). That's 32 min of day (06:00-22:00) and 16 min of night, so night is shorter than real life but still matters. A gallop across the map is about 33 real minutes, so you cross the map in about 2/3 of a day and see a sunset on every long ride.
- Sleep or wait skips time in 1-hour steps. The story can lock the time of day for missions.

| Moment | Time | Lighting |
|---|---|---|
| Blue hour | 05:30 | Desaturated blue, ground fog in valleys, animals drinking |
| Golden sunrise | 06:00-07:00 | Low warm key light. Long block shadows are the art-style showpiece |
| High noon | 12:00 | Flat hard light, heat shimmer, duel scheduler favourite |
| Golden hour | 18:30-19:30 | Orange key, pink sky. BM mesas glow red (special emissive tint on red rock) |
| Sunset flare | 19:45 | Sun disc on the horizon, silhouette of horse and rider (camera "ride into the sunset" prompt) |
| Twilight | 20:00-21:00 | Gaslamps come on in CB, saloon windows glow, fireflies |
| Night | 22:00-05:00 | Moonlight in 4 phases over an 8-day cycle. New moon: visibility −40%, good for heists. Full moon: Tall Tales more active |
| Lighthouse sweep | night in LC | Rotating beam, 12 s period, reveals stealthy players |

Unity 6 URP setup: one directional light whose rotation and colour are driven by gradient curves per region. Adaptive Probe Volumes with lighting scenarios (day/night) blended at runtime. See https://docs.unity3d.com/6000.0/Documentation/Manual/urp/probevolumes-bakedifferentlightingsetups.html for lighting scenarios, which would need checking against the URP version the project picks.

## 9. Ambient audio per biome

| Biome | Day bed | Night bed | One-shots |
|---|---|---|---|
| BM | Hot wind over rock, hawk calls | Coyote chorus, crackling cooling rock | Distant rockfall, cougar scream (rare) |
| TF | Cicadas, dry grass hiss | Crickets, coyotes | Rattle buzz near feet, tumbleweed scratch, train whistle from the Sunset Main |
| SC | Echoing wind in slots, canyon wren | Bats, dripping in caves | Mine-cart creak, pick strike from Redhollow |
| WR | Thin wind, creaking snow | Wolf howls, ice groan on lakes | Avalanche rumble, elk bugle |
| KV | Meadowlark, creek burble, cattle lowing | Crickets, owl | Windmill squeak, dinner bell from ranches |
| GF | Near silence, wind tick, salt crunch | Total silence plus a heartbeat-low drone (eerie) | Mirage "whispers" in shimmer, distant train |
| TW | Woodpeckers, river rapids, wind in pines | Owls, creek, wolves | Axe chops and "TIMBER!", log splash |
| GP | Grass waves, larks, bison grunts | Crickets, frogs at ponds | Thunder roll on the horizon, wind chimes at ranches |
| MB | Frogs, insects, heron croaks | Gator bellows, bullfrog bass, distant fairground organ | Riverboat paddle and steam whistle, banjo from the casino |
| LC | Surf, gulls, bell buoy | Foghorn every 30 s, surf | Seal barks, ship bell, smugglers' oars |
| CB | Trolley bells, market cries, harbour gulls | Gaslamp hiss, piano from saloons, distant dogs | Factory whistle, policeman's whistle, newsboys shouting chapter headlines |
| OD | Marsh birds, lapping water, cannery clatter | Frogs, splashing fish | Oyster boat engine, cannery shift bell |

Mix rule: 3 layers (bed, weather overlay, one-shot pool), 2D beds crossfaded at region borders over 300 m. Weather overlays (rain on wide-brim hat, wind gusts, thunder at a delay set by strike distance) duck the bed by 6 dB. Animal calls are 3D one-shots spawned from chunk population counts, so a quiet forest really is overhunted, and players can hear it.

## Issues for the lead

1. **Variant counting.** Beating 200/227 depends on counting morphs and legendaries the way fan wikis do. If the lead wants 200+ *distinct base species*, that's about 3x the animal rigs. Recommend keeping 72 base species and 236 variants.
2. **Lair coordinates** are placeholders that sit inside the right regions. The region-detail agents should snap them to real terrain features, and the frame's settlement placements win if there's a clash.
3. **The Mule sterility joke** has to be supported by the breeding UI (mules can't be bred).
4. **Mood cycle vs story.** Chapters should lock or force the mood (for example, Ch4 Crawdad Landing in Greenish for fireflies) so cutscenes stay consistent.
5. **Unity 6 Adaptive Probe Volumes lighting scenarios** need to be checked against URP on the target streaming GPU before relying on runtime day/night blending. The fallback is a single bake with a skybox and ambient gradient only.
