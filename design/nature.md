# Nature: wildlife, hunting, fishing, foraging, livestock, weather and time of day

Owner: nature designer. Data: `data/nature/` (8 files). Check: `python3 tools/nature_check.py`.
Reads (does not edit): `docs/BRIEF.md`, `data/world/world.json` (the world designer's per-region wildlife, vegetation, climate, weather, POIs; there is no `design/world.md` yet), `design/gunplay.md` (damage model C.1 and C.5, ballistics B.5, wind B.4, bows D.11, thrown D.12, lasso D.14, ammo H.7), `design/horses.md` (fear d.4, surfaces b.4, wild herds d.9, care e.3, mules and wagons j), `design/systems.md` (clock 1.1, survival 2.2, NPC LOD 3.1, perception 1.5, economy 11, hunting 11.9, Satchel 11.7, encounters 13, Habits 15.1), `kit/README.md` and `kit/src/core/builder.ts` (box, prism, wedge, gable primitives; front is −Z).

Conventions: SI units, Y up, +X east, +Z south. Prices are integer cents (`_c`), as in systems. Every number in this document is a tunable unless marked otherwise; the master table is in section o. Figures from real natural history are typical adult values from general knowledge: no web search was available for this pass, so species sizes, speeds and 1893 prices should be spot-checked; the least certain are marked (unverified).

Tone rule for every section: the animals are toys with attitude, and the world is deadpan about it. A furious goose gets the same music sting, the same horse ear-pin and the same "DANGER" bark from bystanders as a grizzly. Nothing bleeds. A shot animal tips over like a dropped toy and comes apart into neat, wrapped goods.

---

## a. Goals and the failure modes we avoid

**Goals**

1. The wilderness looks alive within ten seconds, anywhere, at any hour.
2. Hunting is satisfying in ten minutes and optional for the story.
3. Animals are characters: each behaviour class is readable from a distance, and animals do things to each other when the player is not involved.
4. Hundreds of animals at browser cost: full simulation only near the player.
5. Day, night, weather and spawns are deterministic from the world seed and the game clock.

| Failure mode | What it looks like | The rule that prevents it |
|---|---|---|
| Empty wilderness | Riding for a minute and seeing nothing | **Liveliness floor**: in wilderness by day the ambient director guarantees at least 3 life events per real minute inside 120 m (a bird flyover, a critter crossing, a call with a visible source, a flock lifting). Cheap instanced critters (prairie dogs, frogs, squirrels, marmots) count. Night has its own floor of 2 (owls, bats, eyeshine pairs at the edge of lantern light, frog chorus). Spawn densities (d.1) are tuned so the floor is met without the director 80% of the time. |
| Hunting as a chore | Mandatory meat, rotting carcasses, weight management | No spoilage (e.8). No weight: carcasses use slots and the horse's game rack. Food is never required (systems 2.2: Fed never damages). No kill-count challenges. |
| Hunting as a spreadsheet | Choosing between 14 ammo types and 5 quality grades per animal | One quality rule with three stars and three inputs (e.4). The tracking sense tells you the proper load in words, not numbers. One extra axis only: 10% of animals are "prime". |
| Animals as moving loot boxes | Animals that exist only to drop items | Every class has a life (feeding, travelling, bedding, calling, fighting each other) and a food web (c.8) that produces visible stories with no player present. Drops are fixed and realistic (a deer gives a pelt, venison and, if male, antlers); no random loot tables. |
| Predators that are only jump scares | A cougar materialises behind you and bites | Telegraph rule: every attack has a tell of at least 0.6 s, almost all at least 1.0 s, and the horse's ears pin before the player could see the threat (k.1). Predators spawn by the same never-in-view rules as everything else (d.4). A **predator director** caps unprovoked attacks on the player at one per 6 real minutes (k.2). |
| Pop-in | Deer appearing on an open hill | Existence changes only out of view or beyond 1.5 km (d.4). Detail changes at 80 and 350 m; existence does not. |
| Weather as wallpaper | Rain that changes nothing | Weather changes tracks, scent, hearing, footing, fire, animal activity, NPC routines and fishing (l.5). |
| Fishing as a quick-time event | Button prompts | Continuous analogue tension with two inputs, a rod angle and a reel (h.5). |
| Legendary grind | Farming a respawning boss | One per save, each a bespoke encounter with a non-lethal resolution (g). |

---

## b. The roster

**90 species in total: 65 land, air and insect species in `species.json` plus 25 fish in `fish.json`.** Subspecies are regional variants of one species, which is both honest biology and cheaper: the black-tailed deer is a mule deer variant, the Roosevelt elk an elk variant, the desert bighorn a bighorn variant, and the bayou "panther" a cougar variant. Smaller creatures that would cost AI but add little play (pika, woodpecker, muskrat, gulls, doves, lizards, hellbenders, bats, fireflies) are ambient life (section m), not AI species.

Columns: class = behaviour class (c.3); size = gunplay size class (C.5); mass in kg; L = body length without tail and H = shoulder or standing height, in m; walk and run in m/s; activity = daily pattern (c.6). Region codes: HH Hollerhorn Mountains, WP The Whisperpines, BV Buttermilk Valley, HK Hickory Hollows, BL Big Lonesome, GD The Gilded Delta, MB Mudcat Bayou, SC The Scorch.

| id | name | class | size | mass | L × H | walk / run | temper | activity | regions | HP | pelt ★★ | whole | player can |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| whitetail_deer | Whitetail Deer | herd_grazer | medium | 60 | 1.75 × 0.95 | 1.4 / 13 | timid | crepuscular | BV HK BL MB | 80 | $1.50 | $2.42 | hunt, call_lure |
| mule_deer | Mule Deer | herd_grazer | medium | 70 | 1.7 × 1 | 1.4 / 13.5 | wary | crepuscular | HH WP BL SC | 90 | $1.60 | $2.54 | hunt |
| elk | Elk | herd_grazer | large | 300 | 2.3 × 1.45 | 1.5 / 17 | wary | crepuscular | HH WP | 320 | $3.00 | $5.09 | hunt, call_lure |
| pronghorn | Pronghorn | herd_grazer | medium | 50 | 1.4 × 0.9 | 1.6 / 24 | curious | diurnal | BL SC | 70 | $1.80 | $3.14 | hunt |
| bison | Bison | herd_grazer | large | 700 | 3 × 1.8 | 1.4 / 15 | ornery | diurnal | BL | 500 | $8.00 | $12.79 | hunt |
| bighorn_sheep | Bighorn Sheep | herd_grazer | medium | 90 | 1.6 × 1 | 1.3 / 13 | wary | diurnal | HH SC | 110 | $3.50 | $4.70 | hunt |
| mountain_goat | Mountain Goat | herd_grazer | medium | 80 | 1.5 × 1 | 1.2 / 8 (climb 2) | wary | diurnal | HH | 100 | $3.00 | $4.46 | hunt |
| javelina | Javelina | territorial_bruiser | medium | 22 | 0.95 × 0.55 | 1.1 / 9.5 | ornery | crepuscular | SC | 60 | 80 c | $1.52 | hunt, lasso_or_catch_alive |
| feral_hog | Feral Hog | territorial_bruiser | medium | 80 | 1.5 × 0.8 | 1.2 / 13 | ornery | nocturnal | HK MB | 110 | 90 c | $1.58 | hunt, lasso_or_catch_alive |
| grizzly_bear | Grizzly Bear | territorial_bruiser | large | 270 | 2 × 1.05 | 1.3 / 15 | aggressive | cathemeral | HH WP | 650 | $10.00 | $15.17 | hunt |
| black_bear | Black Bear | territorial_bruiser | large | 120 | 1.6 × 0.85 | 1.2 / 13 (climb 1) | wary | crepuscular | WP HK | 320 | $6.00 | $9.29 | hunt |
| cougar | Cougar | ambush_predator | medium | 60 | 1.3 × 0.7 | 1.2 / 17 (climb 1) | wary | crepuscular | HH WP MB SC | 100 | $5.00 | $6.05 | hunt |
| gray_wolf | Gray Wolf | pack_hunter | medium | 40 | 1.2 × 0.8 | 1.5 / 16 | wary | nocturnal | HH WP BL | 85 | $4.00 | $4.85 | hunt, call_lure |
| coyote | Coyote | pack_hunter | medium | 13 | 0.95 × 0.6 | 1.4 / 17 | curious | crepuscular | HH BV BL SC | 60 | $1.00 | $1.25 | hunt, trap, call_lure |
| red_fox | Red Fox | skittish_small_game | small | 6 | 0.65 × 0.4 | 1.2 / 13 | wary | crepuscular | WP BV HK GD MB | 15 | $1.20 | $1.44 | hunt, trap |
| wolverine | Wolverine | territorial_bruiser | medium | 15 | 0.85 × 0.45 | 1 / 13 | aggressive | cathemeral | HH | 60 | $4.50 | $5.45 | hunt, trap |
| american_alligator | American Alligator | ambush_predator | medium | 200 | 3.4 × 0.5 | 0.8 / 4.5 (swim 4) | aggressive | cathemeral | GD MB | 120 | $6.00 | $8.22 | hunt |
| cottontail_rabbit | Cottontail Rabbit | skittish_small_game | small | 1.2 | 0.4 × 0.22 | 0.8 / 8 | timid | crepuscular | BV HK BL GD MB | 6 | 15 c | 24 c | hunt, trap, lasso_or_catch_alive |
| jackrabbit | Black-tailed Jackrabbit | skittish_small_game | small | 2.5 | 0.55 × 0.32 | 1 / 17 | timid | nocturnal | BL SC | 8 | 20 c | 30 c | hunt, trap |
| gray_squirrel | Gray Squirrel | skittish_small_game | small | 0.5 | 0.25 × 0.13 | 0.7 / 7 (climb 1) | curious | diurnal | WP BV HK GD | 5 | 10 c | 18 c | hunt, trap, call_lure |
| prairie_dog | Prairie Dog | burrower | small | 1 | 0.35 × 0.15 | 0.6 / 5.5 | curious | diurnal | BL | 5 | 8 c | 16 c | hunt, trap |
| marmot | Yellow-bellied Marmot | burrower | small | 4 | 0.5 × 0.2 | 0.6 / 4.5 | curious | diurnal | HH | 10 | 30 c | 42 c | hunt, trap |
| beaver | Beaver | burrower | medium | 20 | 0.85 × 0.35 | 0.5 / 2.5 (swim 2) | timid | nocturnal | HH WP HK | 60 | $1.50 | $2.90 | hunt, trap |
| raccoon | Raccoon | scavenger | small | 7 | 0.6 × 0.3 | 0.9 / 6.7 (climb 1) | curious | nocturnal | WP BV HK GD MB | 12 | 40 c | 54 c | hunt, trap |
| opossum | Opossum | scavenger | small | 3 | 0.45 × 0.2 | 0.6 / 2 (climb 1) | timid | nocturnal | BV HK GD MB | 8 | 15 c | 24 c | hunt, trap, lasso_or_catch_alive |
| striped_skunk | Striped Skunk | coiled_defender | small | 2.5 | 0.45 × 0.2 | 0.7 / 4.5 | bold | nocturnal | WP BV HK BL | 10 | 60 c | $1.08 | hunt, trap |
| brown_rat | Brown Rat | scavenger | small | 0.3 | 0.22 × 0.08 | 0.5 / 3 | bold | nocturnal | BV HK BL GD MB SC | 5 | 1 c | 1 c | hunt, trap |
| wild_turkey | Wild Turkey | flocking_bird | small | 7.5 | 1 × 0.9 | 1.2 / 7 (fly 15) | wary | diurnal | BV HK MB | 15 | - | 29 c | hunt, lasso_or_catch_alive, observe, call_lure |
| ruffed_grouse | Ruffed Grouse | skittish_small_game | small | 0.6 | 0.45 × 0.25 | 0.8 / 4 (fly 15) | timid | diurnal | HH WP HK | 5 | - | 14 c | hunt, observe |
| prairie_chicken | Greater Prairie Chicken | flocking_bird | small | 1 | 0.43 × 0.3 | 0.8 / 5 (fly 15) | wary | diurnal | BL | 6 | - | 14 c | hunt, observe |
| ring_necked_pheasant | Ring-necked Pheasant | skittish_small_game | small | 1.2 | 0.75 × 0.35 | 0.9 / 6 (fly 17) | timid | diurnal | BV | 6 | - | 14 c | hunt, observe |
| gambels_quail | Gambel's Quail | flocking_bird | small | 0.18 | 0.25 × 0.18 | 0.6 / 6 (fly 13) | timid | diurnal | SC | 5 | - | 12 c | hunt, observe |
| canada_goose | Canada Goose | water_bird | small | 4 | 0.95 × 0.75 | 0.8 / 4 (swim 1, fly 18) | aggressive | diurnal | WP BV HK GD MB | 12 | - | 50 c | hunt, observe, call_lure |
| mallard | Mallard | water_bird | small | 1.1 | 0.6 × 0.35 | 0.6 / 3 (swim 1, fly 20) | timid | diurnal | WP BV HK BL GD MB | 6 | - | 14 c | hunt, observe, call_lure |
| mute_swan | Mute Swan | water_bird | small | 11 | 1.4 × 1.1 | 0.7 / 4 (swim 1.2, fly 18) | aggressive | diurnal | BV | 15 | - | 77 c | hunt, observe |
| great_blue_heron | Great Blue Heron | water_bird | small | 2.3 | 0.6 × 1.2 | 0.5 / 3 (fly 9) | wary | diurnal | WP BV HK GD MB | 8 | - | 10 c | hunt, observe |
| great_egret | Great Egret | water_bird | small | 1 | 0.5 × 1 | 0.5 / 3 (fly 9) | wary | diurnal | GD MB | 6 | - | $3.62 | hunt, observe |
| brown_pelican | Brown Pelican | water_bird | small | 3.5 | 0.9 × 0.7 | 0.5 / 3 (swim 1, fly 12) | curious | diurnal | GD MB | 14 | - | 10 c | hunt, observe |
| golden_eagle | Golden Eagle | raptor | small | 4.5 | 0.85 × 0.4 | 0.4 / 2 (fly 16) | wary | diurnal | HH BL SC | 12 | - | 10 c | hunt, observe |
| red_tailed_hawk | Red-tailed Hawk | raptor | small | 1.1 | 0.55 × 0.3 | 0.4 / 2 (fly 13) | wary | diurnal | HH BV HK BL SC | 8 | - | 7 c | hunt, observe |
| turkey_vulture | Turkey Vulture | scavenger | small | 1.6 | 0.7 × 0.35 | 0.4 / 1.5 (fly 12) | bold | diurnal | BV HK BL MB SC | 10 | - | 10 c | hunt, observe |
| great_horned_owl | Great Horned Owl | raptor | small | 1.4 | 0.55 × 0.35 | 0.3 / 1.5 (fly 11) | wary | nocturnal | all | 8 | - | 7 c | hunt, observe |
| american_crow | American Crow | flocking_bird | small | 0.45 | 0.45 × 0.2 | 0.6 / 2.5 (fly 11) | curious | diurnal | HH WP BV HK BL GD MB | 5 | - | 7 c | hunt, observe |
| roadrunner | Greater Roadrunner | skittish_small_game | small | 0.3 | 0.55 × 0.3 | 1.2 / 9 (fly 6) | curious | diurnal | SC | 5 | - | 5 c | hunt, observe |
| western_diamondback | Western Diamondback Rattlesnake | coiled_defender | small | 2.5 | 1.2 × 0.12 | 0.6 / 0.9 | bold | crepuscular | BL SC | 10 | - | 78 c | hunt |
| copperhead | Copperhead | coiled_defender | small | 0.3 | 0.75 × 0.06 | 0.4 / 0.6 | bold | nocturnal | HK | 6 | - | 48 c | hunt |
| cottonmouth | Cottonmouth | coiled_defender | small | 1.2 | 0.9 × 0.08 | 0.5 / 0.8 (swim 0.8) | bold | cathemeral | GD MB | 8 | - | 48 c | hunt |
| alligator_snapping_turtle | Alligator Snapping Turtle | coiled_defender | medium | 70 | 0.8 × 0.35 | 0.2 / 0.6 (swim 1) | ornery | nocturnal | GD MB | 90 | - | $2.40 | hunt |
| bullfrog | Bullfrog | skittish_small_game | small | 0.5 | 0.18 × 0.08 | 0.3 / 2 (swim 0.8) | timid | nocturnal | BV HK GD MB | 5 | - | 12 c | hunt, lasso_or_catch_alive, pocket |
| spadefoot_toad | Spadefoot Toad | burrower | small | 0.03 | 0.07 × 0.03 | 0.2 / 0.8 | timid | nocturnal | SC | 5 | - | - | hunt |
| mosquito_swarm | Mosquito Swarm | swarm | swarm | 0.001 | 3 × 2 | 0.6 / 2 | aggressive | crepuscular | GD MB | 0 | - | - | repel |
| honeybee_swarm | Wild Honeybee Swarm | swarm | swarm | 0.001 | 2 × 1.5 | 1 / 5 | territorial | diurnal | BV HK | 0 | - | - | smoke_and_rob_hive |
| bark_scorpion | Bark Scorpion | coiled_defender | small | 0.005 | 0.07 × 0.02 | 0.05 / 0.2 | bold | nocturnal | SC | 5 | - | - | hunt |
| longhorn_cattle | Longhorn Cattle | livestock | large | 450 | 2.4 × 1.4 | 1.2 / 10 | wary | diurnal | BL SC | 400 | - | $2.57 | herd, buy, sell, lasso_or_catch_alive |
| dairy_cow | Dairy Cow | livestock | large | 550 | 2.4 × 1.4 | 1 / 6 | docile | diurnal | WP BV HK | 420 | - | $1.85 | herd, buy, sell, lasso_or_catch_alive |
| ox | Ox | livestock | large | 800 | 2.8 × 1.65 | 1 / 5 | docile | diurnal | HH WP BL | 500 | - | $2.93 | herd, buy, sell, lasso_or_catch_alive |
| sheep | Sheep | livestock | medium | 60 | 1.2 × 0.75 | 1 / 9 | timid | diurnal | HH BV BL | 60 | - | $1.22 | herd, buy, sell, lasso_or_catch_alive |
| goat | Goat | livestock | medium | 45 | 1.1 × 0.7 | 1 / 8 | ornery | diurnal | HH BV HK SC | 60 | - | 50 c | herd, buy, sell, lasso_or_catch_alive |
| pig | Pig | livestock | medium | 120 | 1.4 × 0.75 | 0.9 / 5 | docile | diurnal | BV HK MB | 90 | - | 74 c | herd, buy, sell, lasso_or_catch_alive |
| chicken | Chicken | livestock | small | 2 | 0.35 × 0.4 | 0.5 / 4 (fly 4) | timid | diurnal | all | 5 | - | 14 c | herd, buy, sell, lasso_or_catch_alive, collect_eggs |
| domestic_turkey | Domestic Turkey | livestock | small | 9 | 1 × 0.9 | 0.6 / 5 (fly 1.5) | ornery | diurnal | BV HK BL | 15 | - | 26 c | herd, buy, sell, lasso_or_catch_alive |
| domestic_goose | Domestic Goose | livestock | small | 5 | 0.85 × 0.7 | 0.7 / 4.5 (swim 1, fly 2) | aggressive | diurnal | BV HK GD MB | 12 | - | 43 c | herd, buy, sell, lasso_or_catch_alive |
| dog | Dog | pet | medium | 25 | 0.9 × 0.6 | 1.4 / 12 | curious | diurnal | all | 70 | - | - | pet, command, lasso_or_catch_alive |
| cat | Cat | pet | small | 4 | 0.45 × 0.25 | 0.8 / 8 (climb 1) | bold | cathemeral | all | 8 | - | - | pet, feed, lasso_or_catch_alive |
| mule | Mule | livestock | large | 400 | 2.1 × 1.5 | 1.5 / 11 | ornery | diurnal | HH HK BL SC | 300 | - | - | herd, buy, sell, lasso_or_catch_alive |

Species notes (behaviour hooks and jokes the builders need):

- **Whitetail Deer**: Raises a white tail flag when alarmed; the flag is the herd's alarm signal.
- **Mule Deer**: Stots: bounces on all four legs at once when fleeing, which looks like a toy on springs (it is).
- **Elk**: Bulls bugle at dawn in autumn. The bugle is a whistle that slides 700 to 1500 Hz and ends in grunts.
- **Pronghorn**: Fastest land animal in the Territory (24 m/s burst, 20 m/s for minutes). Curious: waves of a cloth from cover bring it closer.
- **Bison**: Few left by 1893; the Big Lonesome herd is a remnant. Over-hunting rules apply double (section d).
- **Bighorn Sheep**: Rams clash heads at dawn; the crack carries 1 km.
- **Mountain Goat**: Escape terrain is any slope over 40 degrees. It climbs at 2 m/s where horses refuse.
- **Javelina**: Collared peccary. Smells of skunk, travels in squads, poor eyesight, short temper. Not a pig, and will tell you so.
- **Feral Hog**: Wild boar and escaped farm pigs, crossed. Roots up roads.
- **Grizzly Bear**: Bluff charges more often than it commits. Cannot climb trees well; black bears can.
- **Black Bear**: Climbs trees to escape. Raids camps, stills and pie windowsills.
- **Cougar**: Also called panther in the bayou (the world table's 'florida panther' maps here, swamp variant colour #8f6c4a).
- **Gray Wolf**: Scarce by 1893 (bounty wolfers); here a few packs hold on. Howl at dusk, louder at full moon.
- **Coyote**: Follows wolves, hunters and wagons for leftovers. Yips in chorus at dusk.
- **Red Fox**: Steals eggs from the camp chicken, which knows.
- **Wolverine**: Will drive a bear off a carcass. Will drive you off your lunch.
- **American Alligator**: Lunges up to 4 m from water, then drags. Sprints on land for 15 m only.
- **Cottontail Rabbit**: Zig-zags. Freezes first, runs second.
- **Black-tailed Jackrabbit**: Leaps 3 m. Ears act as radiators; in the Scorch midday they lie in shade and flick them.
- **Gray Squirrel**: Scolds from trees with a rasping chatter that tells every deer within 60 m where you are.
- **Prairie Dog**: Colonies (towns) of hundreds. Sentries stand up and bark; the whole town drops underground in 0.5 s. Burrows trip horses (horse doc hazard: visible).
- **Yellow-bellied Marmot**: Whistles a warning at everything, including other marmots. Hibernates October to April.
- **Beaver**: Slaps its tail on water as an alarm: a flat crack heard 200 m away.
- **Raccoon**: Opens satchels left on the ground. Washes stolen food. Washes stolen non-food.
- **Opossum**: Plays dead for up to 60 s when threatened. It is a better actor than you.
- **Striped Skunk**: Warns by stamping and raising its tail. Spray is a 4 m cone; sprayed: Grime 100, horses refuse you for 2 game hours, NPCs flee 15 m.
- **Brown Rat**: Town pest. Grain stores, docks, rail yards. Cats eat them; you sell them for one cent and the butcher's contempt.
- **Wild Turkey**: Gobblers answer loud noises, including gunshots (world POI). Roosts in trees at dusk.
- **Ruffed Grouse**: Flushes from underfoot with a wing roar (horse fear +30 at 4 m). Males drum on logs at dawn: 40 Hz thumps accelerating.
- **Greater Prairie Chicken**: Dawn leks: males inflate orange neck sacs and boom (a hollow 300 Hz moan). Judges score them (world POI).
- **Ring-necked Pheasant**: Introduced from Asia (Oregon, 1881). Estate-bred; the Harrowgate gamekeepers release them for shoots.
- **Gambel's Quail**: Coveys burst from brush in all directions at once (world POI 'Quail Brush').
- **Canada Goose**: Migrates through in spring and autumn in V formations. Hisses, then charges, at anything near the gosling.
- **Mute Swan**: Imported to estate lakes. Not actually mute: snorts and hisses. Wing buffet knocks a figure down for 1.5 s.
- **Great Blue Heron**: Stands motionless for minutes, then stabs. Rookeries: very judgemental (world POI).
- **Great Egret**: Breeding plumes were worth more than their weight in gold to 1890s milliners. Selling plumes costs Decency (hook).
- **Brown Pelican**: Plunge-dives from 10 m. Begs on piers. Swallows things it should not (see Lord Gulliver).
- **Golden Eagle**: Snatches rabbits and marmots; stoops from 300 m. The fastest thing you will ever see miss you.
- **Red-tailed Hawk**: Its scream (a falling 3 kHz rasp) is the sound of the open prairie.
- **Turkey Vulture**: Circles anything dead or nearly dead. Circles you below 25% HP (comic dread, no attack).
- **Great Horned Owl**: Hoots 'hoo, h-hoo, hoo, hoo' at 200 to 400 Hz. Silent flight (noise radius 0).
- **American Crow**: Sentinels caw an alarm that every animal within 80 m respects. Remembers faces (true) and holds grudges (here, for 3 game days).
- **Greater Roadrunner**: Runs rather than flies. Kills and eats rattlesnakes (true). Not a cartoon, and very tired of the question.
- **Western Diamondback Rattlesnake**: Rattles 3 s before striking. Strike reach 0.6 m. Snakebite status on the player and the horse (horse doc).
- **Copperhead**: Freezes instead of fleeing; most bites happen when you step on one. Visible hazard rule applies (section k).
- **Cottonmouth**: Gapes to show a white mouth as its warning (1.5 s).
- **Alligator Snapping Turtle**: Lures fish with a worm-shaped tongue. Bite: 25 damage, breaks a rifle stock if you poke it with one (cosmetic).
- **Bullfrog**: 'Jug-o-rum' call: 100 Hz bowed tone. Frog legs: a delicacy; Cash knows the French name (Cover slip hook).
- **Spadefoot Toad**: Underground for months; emerges in thousands on the first storm night (weather link). Bleating call.
- **Mosquito Swarm**: Follows the player within 3 m. While inside: 1 HP per 10 s, aim sway x1.2, horse tail-swish. Repelled by gator-tongue fern, smoke, Grime >= 70.
- **Wild Honeybee Swarm**: Lives in hollow trees (forage: honeycomb). Robbing the hive without smoke: chased 40 m, 2 HP per s, run through water to lose them.
- **Bark Scorpion**: Found in boots left outside overnight (camp joke). Sting: 5 damage, aim sway x1.3 for 60 s. Glows under moonlight (true: UV fluorescence; here, full moon).
- **Longhorn Cattle**: Range cattle. Half-wild, horns 1.8 m tip to tip. Branded (rustling rules, section j).
- **Dairy Cow**: Moos at the player in a tone suggesting he has forgotten something.
- **Ox**: Logging teams and freight. Stampedes only when on fire, and then reluctantly.
- **Sheep**: Flocks follow the leader off any edge (capped by the 3 m fall rule: they bounce, comic).
- **Goat**: Eats one non-weapon item left on the ground per game hour (hats first). Headbutts from behind: 4 damage, no knockdown, maximum indignity.
- **Pig**: Escapes pens. Wallows: Grime +30 if it shakes off near you.
- **Chicken**: Every homestead. The camp chicken is a named individual (section j).
- **Domestic Turkey**: Gobbles at any sound, in unison, which gives away anyone sneaking past a farm.
- **Domestic Goose**: The world treats a furious goose as seriously as a grizzly: same music sting, same horse ear-pin, same 'DANGER' bark from NPCs. 3 damage per bite.
- **Dog**: Every dog can be petted (section j).
- **Cat**: Petting succeeds 60% of the time. Kills rats.
- **Mule**: Behaviour-level only here; stats, genetics and riding belong to the horse designer (breeds.json other_mounts). Brays at predators.

**Regional variants** (same species record, different colours and scale, chosen by the spawn region):

- Mule Deer in The Whisperpines: **Black-tailed Deer**, primary #7d5f45. coastal subspecies; the world table's black-tailed deer
- Elk in The Whisperpines: **Roosevelt Elk**, primary #8a6847, scale ×1.08, HP 360. coastal subspecies, heavier and darker; the world table's roosevelt elk
- Bighorn Sheep in The Scorch: **Desert Bighorn**, primary #b39572, scale ×0.85, HP 95. desert subspecies; the world table's desert bighorn
- Cougar in Mudcat Bayou: **mudcat_bayou**, primary #8f6c4a. 
- Dog breed/colour variant `camp_dog`: primary #a0703e
- Dog breed/colour variant `bloodhound`: primary #8a5a34, ears long_floppy
- Dog breed/colour variant `cattle_dog`: primary #6e7a86
- Dog breed/colour variant `lapdog`: primary #f2ede4, scale 0.45
- Cat breed/colour variant `tabby`: primary #8d7a62
- Cat breed/colour variant `ginger`: primary #c97a3a
- Cat breed/colour variant `black`: primary #222124
- Cat breed/colour variant `calico`: primary #efe9df

**World table mapping.** The world designer's per-region wildlife lists map to this roster as follows. Everything listed in `world.json` is present either as a species or as ambient life.

| Region | World table species → nature id |
|---|---|
| Hollerhorn Mountains | mountain goat → mountain_goat; bighorn sheep → bighorn_sheep; elk → elk; marmot → marmot; golden eagle → golden_eagle; grizzly bear → grizzly_bear; cougar → cougar; pika → ambient (pika) |
| The Whisperpines | black bear → black_bear; roosevelt elk → elk (Roosevelt variant); black-tailed deer → mule_deer (black-tailed variant); lynx → ambient sign only (cut from AI roster); beaver → beaver; great horned owl → great_horned_owl; woodpecker → ambient (pileated woodpecker); ruffed grouse → ruffed_grouse |
| Buttermilk Valley | ring-necked pheasant → ring_necked_pheasant; cottontail rabbit → cottontail_rabbit; whitetail deer → whitetail_deer; red fox → red_fox; mute swan → mute_swan; canada goose → canada_goose; dairy cow → dairy_cow (anchored) |
| Hickory Hollows | whitetail deer → whitetail_deer; black bear → black_bear; wild boar → feral_hog; wild turkey → wild_turkey; gray squirrel → gray_squirrel; opossum → opossum; raccoon → raccoon; copperhead → copperhead |
| Big Lonesome | bison → bison; pronghorn → pronghorn; prairie dog → prairie_dog; coyote → coyote; greater prairie chicken → prairie_chicken; red-tailed hawk → red_tailed_hawk; longhorn cattle → longhorn_cattle (anchored) |
| The Scorch | western diamondback rattlesnake → western_diamondback; coyote → coyote; turkey vulture → turkey_vulture; black-tailed jackrabbit → jackrabbit; javelina → javelina; roadrunner → roadrunner; desert bighorn → bighorn_sheep (desert variant); scorpion → bark_scorpion |
| Mudcat Bayou | american alligator → american_alligator; great blue heron → great_blue_heron; alligator snapping turtle → alligator_snapping_turtle; cottonmouth → cottonmouth; bullfrog → bullfrog; florida panther → cougar (bayou panther variant); mosquito swarm → mosquito_swarm |
| The Gilded Delta | brown pelican → brown_pelican; great egret → great_egret; alligator → american_alligator; mallard → mallard; blue crab → fish.json shellfish blue_crab; muskrat → ambient (muskrat); seagull → ambient (laughing gulls) |

---

## c. Behaviour model

### c.1 Architecture

Each animal = **behaviour class** (state machine, senses, thresholds, group rules; `behaviour_classes.json`) + **species parameters** (stats, overrides, attack, prey; `species.json`) + **group** (herd, pack, flock or solitary) + the two **directors** (ambient liveliness, a.; predator budget, k.2). Classes are pure logic: `step(state, inputs, dt) -> state, events`. Sixteen classes cover the roster:

| Class | Used by | One-line identity |
|---|---|---|
| herd_grazer | deer, elk, pronghorn, bison, bighorn, mountain goat | safety in numbers; one spook spooks all |
| skittish_small_game | rabbits, squirrels, grouse, pheasant, roadrunner, red fox, bullfrog | freeze first, bolt second |
| ambush_predator | cougar, alligator | stalk and pounce from cover; avoids fair fights |
| pursuit_predator | reserved (legend variants, eagle runs) | runs prey down over 100 to 400 m |
| pack_hunter | gray wolf, coyote | flank, harry, test the weakest |
| scavenger | turkey vulture, raccoon, opossum, brown rat | drawn to carcasses, camps and loot |
| territorial_bruiser | bears, wolverine, javelina, feral hog | bluff, then commit |
| flocking_bird | wild turkey, prairie chicken, quail, crow | the flock moves as one, sentinels |
| raptor | eagle, hawk, owl | soar or perch, stoop on small game |
| water_bird | geese, ducks, swan, heron, egret, pelican | water is the refuge; geese and swans defend it |
| burrower | prairie dog, marmot, beaver, spadefoot | the burrow is home and exit |
| fish | all fish (fish.json) | hold, cruise, inspect bait |
| livestock | cattle, sheep, goats, pigs, poultry, ox, mule | habituated, herdable, stampedes |
| pet | dog, cat | owned, friendly, pettable |
| swarm | mosquitoes, bees | a volume, not individuals |
| coiled_defender | rattlesnake, copperhead, cottonmouth, skunk, snapping turtle, scorpion | warn loudly, strike if you stay; never chase |

### c.2 Senses and awareness

Each animal keeps one **awareness** value (0 to 100) per stimulus source, the same shape as systems' NPC awareness meter (systems 1.5) so the two can share code.

```
sight fill/s   = lerp(60, 8, d / sight_m) * stance * motion * cover * light * weather_vis * (0.5 if outside fov) * species.awareness_fill_mult
                 only with line of sight, d <= sight_m * light * weather_vis
stance         = stand 1.0, crouch 0.5, mounted walk 0.8, trot 1.5, gallop 2.5      (a walking horse is a stalking blind; real period practice)
motion         = still 0.2, walk 1.0, run 1.5, sprint 2.0
cover          = open 1.0, tall grass 0.5, brush 0.6, forest 0.7, deep shadow 0.6
light          = day 1.0, dusk 0.6, night 0.25 (new moon) to 0.5 (full moon); owls 1.0
hearing        = instantaneous +70 * (1 - d / (noise_radius * hearing_mult * weather.sound_mult)) per noise event
smell          = +40/s if the animal is downwind of the source, inside a 30 deg half-angle cone, within smell_m * (1 + 0.1 * wind_mps)
                 x grime (Grime 0: 1.0, 50: 0.7, 80: 0.5) x 1.5 after a bath or cologne x 1.5 when carrying a carcass
decay          = -decay_per_s after decay_delay_s with no stimulus
```

Noise radii (m): crouch-walk 3, walk 8, run 20, sprint 30, horse walk 25, trot 45, gallop 80, talk 15, shout 60, whistle 120, reload 6, branch snap 15, wading 20, wagon 120, train 800. Gunfire is not a noise radius but a spook radius (c.7).

Grime makes Cash smell like the land, which helps hunting and hurts nothing (systems keeps Grime as a comic Cover tool). A freshly bathed Cornelius smells of bay rum at 200 m.

Thresholds (class defaults; temperament multiplies fill speed: timid 1.2, wary 1.0, curious 0.8, bold 0.7, aggressive 0.9, ornery 0.9, territorial 1.0, docile 0.6):

| State | Awareness | What the player sees |
|---|---|---|
| calm | below alert | feeding, travelling, grooming |
| alert | alert (20 to 40) | head up, ears to the source, stops chewing. Deer stamp a forefoot |
| wary | wary (40 to 70) | walks or trots away keeping the source in view; alarm call; white tail flag |
| spooked | spooked (55 to 95) | flees, or fights if aggression is at or above the fight threshold |

In cells with hunting pressure above 0.3 (d.5) all three thresholds drop by 15%: hunted ground is jumpy.

### c.3 Class parameters

| Class | sight m / fov | hearing ×, smell m | alert / wary / spooked | FID m | flee m | aggression / fight at / bluff | group: cohesion m, alarm (+add within m, delay s) |
|---|---|---|---|---|---|---|---|
| herd_grazer | 220 / 300° | ×1.2, 250 | 30 / 60 / 90 | 70 | 200–450 to away and uphill or cover | 5 / 80 / 0.5 | 25, +50 within 50 after 0.3 |
| skittish_small_game | 60 / 300° | ×1.3, 30 | 20 / 40 / 60 | 15 | 20–60 to nearest cover or burrow or tree | 0 / 101 / 0 | 10, +40 within 10 after 0.2 |
| ambush_predator | 150 / 200° | ×1.2, 200 | 25 / 55 / 85 | 50 | 100–300 to cover or water or tree | 20 / 75 / 0.2 | solitary |
| pursuit_predator | 250 / 220° | ×1.1, 250 | 25 / 55 / 85 | 60 | 150–400 to away | 20 / 70 / 0.3 | 15, +40 within 40 after 0.3 |
| pack_hunter | 180 / 250° | ×1.4, 400 | 25 / 50 / 80 | 60 | 150–400 to away as pack | 15 / 70 / 0.6 | 30, +50 within 80 after 0.3 |
| scavenger | 400 / 260° | ×1.0, 300 | 30 / 55 / 80 | 20 | 20–80 to air or tree | 0 / 101 / 0 | 15, +30 within 20 after 0.5 |
| territorial_bruiser | 80 / 240° | ×1.0, 500 | 25 / 50 / 80 | 40 | 80–200 to away or tree | 35 / 75 / 0.6 | 10, +40 within 30 after 0.5 |
| flocking_bird | 120 / 330° | ×1.1, 0 | 25 / 45 / 65 | 25 | 60–250 to air then trees | 0 / 101 / 0 | 8, +60 within 40 after 0.15 |
| raptor | 800 / 250° | ×1.0, 0 | 30 / 60 / 85 | 60 | 100–400 to air | 5 / 90 / 0.5 | solitary |
| water_bird | 250 / 300° | ×1.0, 0 | 25 / 50 / 75 | 40 | 80–300 to open water then air | 5 / 70 / 0.4 | 6, +60 within 40 after 0.2 |
| burrower | 150 / 300° | ×1.2, 40 | 20 / 40 / 55 | 30 | 5–30 to burrow | 0 / 101 / 0 | 20, +60 within 60 after 0.2 |
| fish | 6 / 180° | ×1.0, 3 | 30 / 60 / 85 | 4 | 5–15 to deep water | 0 / 101 / 0 | 2, +60 within 6 after 0.1 |
| livestock | 120 / 320° | ×1.0, 120 | 40 / 70 / 95 | 6 | 30–150 to toward herd or pen | 0 / 90 / 0.3 | 12, +35 within 30 after 0.4 |
| pet | 80 / 240° | ×1.5, 300 | 40 / 70 / 95 | 0 | 10–40 to owner or under porch | 10 / 80 / 0.7 | solitary |
| swarm | 6 / 360° | ×1.0, 20 | 0 / 0 / 50 | 0 | 0–0 to none | 100 / 0 / 0 | solitary |
| coiled_defender | 10 / 300° | ×1.0, 5 | 20 / 40 / 70 | 3 | 2–10 to rock or burrow | 60 / 60 / 0 | solitary |

FID = flight initiation distance against an upright walking human in plain view. Timid species ×1.3, bold and curious ×0.7. A fight threshold of 101 means the class never fights (it only flees). Species aggression = class base + temperament (timid −15, curious −5, docile −20, bold +10, ornery +20, territorial +25, aggressive +30); for example a grizzly starts at 65 and needs only a surprise, cubs, a kill or a wound to reach 75 and charge.

### c.4 State machines

Every class shares a core machine; classes add states. `*` means any state.

```
             activity roll                    awareness >= alert
   IDLE  <----------------->  TRAVEL   ---------------------------->  ALERT
   ^  |                                                            /    |  ^
   |  | activity < 0.3, in cover                    awareness < alert-10 for 4 s
   |  v                                                                 | awareness >= wary
  BEDDED                                                                v
                                                                      WARY
                       hp <= 0                                          | awareness >= spooked
   * ------------------------------> DEAD (Toy Tip-Over)                | or source inside FID
                                                                        v
                     aggression >= fight_threshold                    FLEE ---- distance reached, awareness < wary ----> IDLE
                     ------------------------------> FIGHT (class-specific)
```

Fight decision when spooked: `aggression = species.aggression_base + 35 (surprised: within 25 m, unseen for 1 s) + 30 (cornered: no escape direction with 10 m clear) + 25 (young present) + 20 (wounded) + 30 (defending a kill) − 10 per extra human in view`. If `aggression >= fight_threshold` the animal fights; otherwise it flees.

Class additions (full transition lists in `behaviour_classes.json`):

| Class | Extra states | Key transitions and numbers |
|---|---|---|
| herd_grazer | expiring | sentinels: 1 in 5 keeps its head up (full sight; grazers 0.6). Mortal wound (single vitals or head hit ≥ 40% of max HP) → expiring: runs ≤ 60 m at 70% speed for ≤ 6 s, then tips. Rut (autumn): males +30 aggression, 6 calls per game hour |
| skittish_small_game | freeze, flush | awareness 20 to 59 in cover → freeze (player sees it at ×0.5 visibility); source within 4 m → flush (birds: wing roar, horse fear +30) |
| ambush_predator | stalk, pounce, feed, stalk_player, fight | hunger rises 0.04 per game hour; > 0.6 and prey in sight → stalk downwind at 1 m/s; pounce from pounce range when prey awareness < 60; one burst of 15 to 40 m, then gives up; feeds 2 to 6 game h and defends the kill |
| pursuit_predator | chase | hunger > 0.5, prey within 150 m: chase up to 400 m |
| pack_hunter | howl, hunt, flank, harry, scavenge | hunt at pack hunger > 0.6; flank ±60° at 20 to 30 m; harry with bite-and-retreat every 1.5 to 3 s, never more than 2 biting at once; pack morale 100, −25 per member hit, −40 per member killed, −60 leader killed, flee below 40 |
| scavenger | circle, feed, pilfer, play_dead | carcass within 1 km for 10 game min → circle 40 to 80 m up, land when no threat within 30 m for 20 s; pilfer one loose item at camp; opossum plays dead 20 to 60 s |
| territorial_bruiser | display, bluff_charge, charge, attack, guard | display tell 1.0 to 2.5 s; bluff chance 0.6 (stops 2 to 6 m short); committed charge turns at 90°/s (dodgeable); breaks off below 35% HP; backing away at a walk while facing it lowers aggression 10/s |
| flocking_bird | roost, flush | flush within 0.3 s, scatter ±40°, regroup 150 m on; roost 19:30 to 06:00 |
| raptor | soar, perch, stoop, carry | stoop success 70% on unaware prey; shooting a carrying raptor drops the prey |
| water_bird | swim, wade_hunt, dive, hiss_charge | herons: still 30 to 120 s then stab; geese and swans: hiss 1.0 s then charge within 12 m of nest or young |
| burrower | sentry, underground | 1 in 10 is a sentry; whole colony underground in 0.5 s; re-emerge after 20 to 90 s |
| fish | hold, cruise, inspect, hooked, spooked | see h.5 |
| livestock | herded, stampede, mill | see j |
| pet | follow, sniff, point, retrieve, bark_warn, petted, sleep | see j.5 |
| swarm | hover, follow, disperse | follows within sight 6 m; dispersed by smoke, fire, water or repellent for 60 to 300 s |
| coiled_defender | bask, warn, strike, retreat | warn when the source is within 4 m (rattlesnake 5 m): rattle 3 s, gape 1.5 s, tail-raise 2 s; strike only if the source stays within reach + 0.5 m after the warning; never pursues |

### c.5 Group cohesion

Boids per group: separation, alignment weight, cohesion radius (class table). Alarm propagation: when one member reaches spooked, every member within `alarm_radius_m` gains `alarm_awareness_add` after `alarm_delay_s` (herd grazer: +50 within 50 m after 0.3 s), which is enough to flush a herd in a readable ripple rather than all at once. Herds flee as a group toward escape terrain: deer and elk to cover, goats and bighorn uphill onto slopes over 40°, pronghorn and bison across open ground, ducks onto open water, gators into water, prairie dogs underground.

### c.6 Daily activity

Four 24-value curves (`species.json activity_curves`): diurnal, nocturnal, crepuscular, cathemeral. An animal is active (travel or feed) with probability `activity(hour)` per 20 game seconds; inactive animals bed in cover (sight ×0.6). So dawn and dusk are the best hunting hours for most game, owls and wolves own the night, and turkeys are on the roost at dusk. Weather scales activity (`weather.json states[].animal_activity_mult`): storm ×0.4, blizzard ×0.15, dust storm ×0.2, the Scorch at midday ×0.3 (everything in shade, except snakes and vultures).

### c.7 Reactions

| Stimulus | Reaction (class defaults; habituation multiplies the add) |
|---|---|
| Gunfire | spook radius pistol 250 m, rifle 400, shotgun 300, long rifle 600, bow 15, thrown 10. Awareness +100 × (1 − d/R); inside 0.3 R instantly spooked. Livestock ×0.4, pets ×0.5, scavengers ×0.6 (they have learned shots mean dinner), raptors ×0.8. Turkeys gobble back at shots (world POI) |
| Train | flee within 60 m, alert within 200 m; animals spawned within 150 m of rails are habituated (×0.3). Livestock flee only within 30 m. Bison and cattle that are on the line stop the train (systems trains hook) |
| Fire | flee within 40 m; grass fire 150 m; predators keep 25 m from a lit campfire (territorial bruisers 15 m). Legendaries ignore this rule |
| Horses | an unridden horse is not a threat (grazers mix with grazing horses); a ridden horse multiplies detection by stance (c.2) |
| Thunder | +40 awareness to every animal within 2 km; herds near a storm may stampede (j.3) |
| Weather | rain hearing ×0.7, storm ×0.5, snow ×0.8, fog ×1.1; fog cuts sight for animals too (grazer FID ×0.7) |
| Each other | prey sees a hunting predator as a threat source with the predator's own noise and visibility; crows and squirrels raise alarms that add +40 to every animal within 80 m (crow) or 60 m (squirrel), including against the player |

What horses feel from us, using the horse document's stimulus names (horses d.4):

| Our event | Horse stimulus |
|---|---|
| any species with an attack first seen within 30 m | predator first seen (cougar ×1.5, bear ×2) |
| any charge state toward the horse | predator charging the horse |
| bear display | bear roar |
| rattlesnake warn | rattlesnake rattle |
| gator lunge | alligator lunge |
| stampede within 25 m | bison or cattle stampede |
| grouse, quail, pheasant flush within 4 m | flushed bird, surprise |
| wolf howl at night | wolf howl at night |
| dust devil | dust devil |
| **proposals for the horse designer**: goose or swan hiss-charge within 5 m (+30, R 5); thunder (+12, R 2000); hail (+5 per s); skunk spray within 4 m (+40, and the horse refuses the rider for 2 game hours) | new rows |

### c.8 Food web and visible stories

Predators carry a `prey` list (species.json). A predator whose hunger exceeds its threshold hunts the nearest prey it can perceive. Kills create a **carcass entity** (the prey's toy armature, e.6) that scavengers find. Stories the player should see without any script, each produced only by these rules:

| Story | Rules that make it |
|---|---|
| A red-tailed hawk stoops on a rabbit 40 m from the road and flies off with it | raptor stoop + carry; shooting the hawk drops the rabbit |
| Coyotes trail a wolf pack at 100 m and eat after them | pack_hunter scavenge state |
| Vultures spiral over something two ridges away | scavenger circle at 40 to 80 m over any carcass (a free waypoint to the player's own or a predator's kill) |
| A bear walks up to a cougar on a deer kill; the cougar leaves | territorial_bruiser aggression vs ambush_predator defend: bigger mass wins, the smaller flees |
| A gator takes a heron at the water's edge | ambush_predator pounce from water, lunge 4 m |
| A crow mobs an owl at dawn and every deer in the glade looks up | crow alarm (+40 within 80 m) |
| A roadrunner kills a rattlesnake on the trail | prey list; snake warn state does not deter roadrunners |
| A fox raids the camp chicken; the chicken fights back | red fox prey includes chicken; chickens kill snakes and scorpions (camp joke j.7) |
| Prairie dogs drop as a golden eagle's shadow passes | burrower alarm from raptor in sight |
| Wolves test a bison herd and lose | pack harry vs herd bull defence (bison aggression); morale flee |

### c.9 Simulation levels of detail

| Level | Distance | Decisions | Physics | Animation | Cap |
|---|---|---|---|---|---|
| N0 | 0 to 80 m | 10 Hz (small game 5 Hz) | capsule or box vs terrain | full gaits and idles | 24 / 48 / 72 individuals by quality setting |
| N1 | 80 to 350 m | 2 Hz | none, heightfield snap | gait cycle only | 200 individuals |
| N2 | 350 to 1,500 m | 1 Hz per group | none | one merged impostor mesh per group with a 4-frame bob | 120 groups |
| N3 | beyond 1,500 m | none | none | none | cell counters only; closed-form catch-up |

Hysteresis 15 m. Tiny creatures (prairie dogs, marmots, frogs, scorpions, rats) are **instanced critters** at every level: one instanced mesh per species, a 3-state machine (idle, alert, hide), no individual records (cap 600). Fish exist only around fishing spots and only when the player is within 60 m of water (spot counters otherwise). Swarms are particle volumes. Budget target: all nature logic under 1.5 ms per frame on a mid laptop at the default cap.

### c.10 Interface with the combat AI

Predators and stampedes need the combat AI (design/ai.md, not yet written). The contract:

**Nature provides to combat AI**
- `AnimalThreat` events: `{animal_id, species, pos, vel, state (display | charge | attack | flee), attack_reach_m, threat_level 0..1}` at 10 Hz while a dangerous animal is within 60 m of any human NPC or the player.
- `Stampede` volumes: `{herd_id, polygon (convex hull + 6 m), velocity, ends_at_game_s}`.
- Every animal is a damageable target with gunplay zones (hit_zone_profile) and accepts `applyDamage(zone, damage, source)` and `applyStagger(seconds)` (animals stagger like NPCs: `0.15 + 0.01 × damage` s, cap 0.8, per gunplay C.3).
- `animal.isHostileTo(entity)` and `animal.currentTarget`.

**Nature needs from combat AI**
- NPCs perceive `AnimalThreat` and choose flee, climb onto something, or shoot (lawmen and bounty hunters shoot; townsfolk flee and shout; Plunkett agents produce a net, because they are professionals).
- NPCs path around stampede volumes and wagons; NPCs caught in one take trample damage (j.3) and ragdoll.
- Combat AI emits gunfire events with weapon class (for c.7 spook radii) and a `combat_active` region flag (animals within 300 m treat the whole area as spooked: no wildlife wanders into a gunfight).
- An attack-token budget shared with animals: an animal attacking the player takes one of the player's attack tokens (gunplay K.3), so a bear plus four outlaws never all hit at once.
- Animals pick targets among humans by distance and provocation (last attacker, then nearest); bears do not care whose side anyone is on.

---

## d. Spawning and ecology

### d.1 Densities by region

Base densities in animals per km² before modifiers (`spawn_tables.json`). Where the world table gave a density, it is used unchanged; mine fill the rest. Biome multipliers apply in the world's sub-region biomes (for example the Harrowgate deer park multiplies whitetail ×4).

| Region | Species: density per km² (biome multipliers in spawn_tables.json) |
|---|---|
| Hollerhorn Mountains | mountain_goat 1.5, bighorn_sheep 1, elk 2, mule_deer 2, marmot 20, golden_eagle 0.3, grizzly_bear 0.15, cougar 0.1, gray_wolf 0.12, coyote 0.3, wolverine 0.05, beaver 1, ruffed_grouse 4, red_tailed_hawk 0.3, great_horned_owl 0.5, american_crow 3 |
| The Whisperpines | black_bear 0.6, elk 2.5, mule_deer 6, beaver 4, great_horned_owl 1, ruffed_grouse 8, grizzly_bear 0.05, cougar 0.08, gray_wolf 0.1, gray_squirrel 30, raccoon 4, striped_skunk 2, red_fox 0.5, canada_goose 6, mallard 8, great_blue_heron 1, american_crow 4 |
| Buttermilk Valley | ring_necked_pheasant 12, cottontail_rabbit 30, whitetail_deer 3, red_fox 0.8, mute_swan 2, canada_goose 15, coyote 0.4, raccoon 6, opossum 6, striped_skunk 3, gray_squirrel 20, wild_turkey 3, american_crow 12, red_tailed_hawk 0.5, great_horned_owl 0.8, mallard 10, great_blue_heron 1, bullfrog 40, honeybee_swarm 0.5, brown_rat 10, turkey_vulture 0.3 |
| Hickory Hollows | whitetail_deer 7, black_bear 0.4, feral_hog 2, wild_turkey 10, gray_squirrel 60, opossum 8, raccoon 8, copperhead 1, red_fox 0.6, striped_skunk 3, ruffed_grouse 3, great_horned_owl 1, american_crow 6, red_tailed_hawk 0.4, turkey_vulture 0.6, beaver 1, canada_goose 2, mallard 4, bullfrog 30, honeybee_swarm 1, great_blue_heron 0.5, brown_rat 4, cottontail_rabbit 15 |
| Big Lonesome | bison 3, pronghorn 4, prairie_dog 200, coyote 0.8, prairie_chicken 6, red_tailed_hawk 0.5, gray_wolf 0.08, mule_deer 1.5, whitetail_deer 1, jackrabbit 8, cottontail_rabbit 10, western_diamondback 1, striped_skunk 2, golden_eagle 0.1, turkey_vulture 0.6, american_crow 5, mallard 2, great_horned_owl 0.4, brown_rat 2 |
| The Gilded Delta | brown_pelican 10, great_egret 6, american_alligator 0.3, mallard 20, great_blue_heron 2, canada_goose 4, raccoon 6, opossum 5, gray_squirrel 15, brown_rat 60, cottontail_rabbit 4, red_fox 0.3, cottonmouth 0.5, alligator_snapping_turtle 0.3, american_crow 8, great_horned_owl 0.3, mosquito_swarm 3, bullfrog 20 |
| Mudcat Bayou | american_alligator 3, great_blue_heron 4, alligator_snapping_turtle 2, cottonmouth 3, bullfrog 300, cougar 0.05, mosquito_swarm 6, great_egret 3, feral_hog 1.5, whitetail_deer 2, raccoon 6, opossum 5, wild_turkey 2, mallard 10, canada_goose 2, brown_pelican 2, red_fox 0.2, turkey_vulture 1, great_horned_owl 0.8, cottontail_rabbit 6, brown_rat 3 |
| The Scorch | western_diamondback 4, coyote 1, turkey_vulture 2, jackrabbit 25, javelina 2, roadrunner 3, bighorn_sheep 0.4, bark_scorpion 20, cougar 0.05, mule_deer 0.8, gambels_quail 10, golden_eagle 0.1, red_tailed_hawk 0.4, great_horned_owl 0.3, spadefoot_toad 0, brown_rat 2 |

Livestock, pets and town animals are **anchored** to places rather than spread by density:

| Place | Animals (count range; region limits) |
|---|---|
| settlement | chicken 6–14; dog 2–5; cat 2–6; brown_rat 4–30 [x4 in Grand Terminus]; pig 0–4 (BV HK MB); mule 0–6 (HH SC); domestic_goose 0–3 |
| homestead | chicken 4–8; dog 1–1; cat 0–1; pig 0–3; goat 0–4; dairy_cow 0–2; domestic_turkey 0–4 (BV HK BL); domestic_goose 0–4 (BV HK GD MB) |
| ranch | longhorn_cattle 20–60 (BL SC); dairy_cow 6–16 (WP BV HK); sheep 20–80 (HH BV BL); dog 1–3; chicken 4–10; ox 0–4 |
| mill | ox 2–8 (WP); brown_rat 4–12 |
| mine | mule 2–8; brown_rat 2–8 |
| gang_camp | chicken 1–1 [the camp chicken, a named individual]; dog 1–1 [the camp dog]; cat 0–1 [arrives at Spirits >= 60] |
| open_range_herd | longhorn_cattle 15–40 (BL) [2 drives per game week on the Adequate trail (section j.2)] |

### d.2 Modifiers

```
expected_count(cell, species) = density_per_km2 x cell_area_km2 (0.0655 for a 256 m cell)
                                x biome_mult x habitat_fraction (share of the cell matching the species' habitat tags)
                                x season_mult(species, season) x weather_mult(class, state) x (1 - 0.6 x pressure)
groups = Poisson(expected_count / mean_group_size); members uniform in [size_min, size_max]
```

Time of day does not change how many animals exist; it changes what they are doing (active or bedded, c.6), which is what the player notices. Season multipliers (spring, summer, autumn, winter) are per species: bears and marmots hibernate (winter ×0.1: a hibernating bear in a den is a rare, very quiet encounter), snakes brumate (winter ×0.05), Canada geese migrate (spring ×1.5, summer ×0.4, autumn ×1.6), mosquitoes and bees vanish in winter, elk come down into the forests in winter (×1.3). Weather multipliers by class (storm: flocking birds ×0.3, raptors ×0.1, burrowers ×0.1; blizzard and dust storm ×0.15 and ×0.2 for everything) live in `spawn_tables.json weather_mult`.

### d.3 Home ranges and territories

Each group gets a home-range anchor in its spawn cell and a radius by class: herd grazer 1.5 km, small game 150 m, ambush predator 4 km, pack 8 km, scavenger 2 km, bruiser 3 km, flock 800 m, raptor 3 km, water bird 1.5 km, burrower 60 m, livestock 500 m. Within the range the group travels between three nodes generated deterministically from the anchor: food, water (snapped to the nearest water within the range, if any) and bed (snapped to cover). Territorial bruisers and ambush predators hold exclusive ranges: one individual per range; a second spawn roll in an occupied range is rejected. Packs hold exclusive ranges too. Herds overlap freely.

### d.4 Determinism and never popping in view

- Spawning uses systems' named streams: `rng('nature_spawn', world_seed, cell_x, cell_z, species_id, epoch)`, where epoch = game day (rolling over at 04:00, the systems daily tick). A cell rolls its population only while it is at N3 (beyond 1.5 km) when the epoch turns; nearer cells keep yesterday's animals until they go far away. So the same seed and clock always give the same animals, and populations never visibly reshuffle.
- An individual **materialises** (becomes N1) only if at least 150 m away and outside the camera frustum plus a 10° margin, or terrain-occluded from the eye, or beyond 350 m where its group impostor is already drawn. Despawn uses the same rule. So nothing appears or vanishes where the player is looking; on the open prairie a herd is a small impostor at 1 km long before it is a set of deer.
- Group impostors exist for every group out to 1.5 km on open terrain, so a distant herd is visible before it is simulated in detail.
- Killed or captured individuals are recorded per cell for the epoch (a bitset by group and member index), so a reload or a walk-away does not resurrect them.

### d.5 Over-hunting and recovery (decision: yes, light and local)

Include it, because it makes the world answer back (a valley you shot out goes quiet and jumpy), it pushes the player to explore other ground instead of farming one spot, and the cost is one float per square kilometre. Keep it forgiving: it never drives anything extinct and it heals in a few game days.

```
pressure (per 1 km range cell, per species)   += 1 / expected_count_in_range   (min 0.05 per kill)
density multiplier                            = max(0.4, 1 - 0.6 x pressure)
decay                                         = half-life 3 game days (bison 6: there are very few left in 1893, and the game says so)
wariness                                      = pressure > 0.3: alert, wary and spooked thresholds -15%
excluded                                      = legendaries, livestock, pets, swarms
```

The trapper's line in any town where the player has pressured a range: "You've cleaned out the Swells, friend. Give it a week." No numbers on screen.

### d.6 Anchored spawns

Livestock and pets spawn at their places (d.1 anchored table): settlement, homestead, ranch, mill, mine, gang camp and open-range herds. They follow schedules (out to pasture at 07:00, in at 18:00) and are reconstructed deterministically like systems' L3 towns: `state = f(anchor, world_time_gm, persistent flags)`.

---

## e. Hunting loop

### e.1 The loop in four beats

**Find** sign or hear a call, read it with the Keeper's Eye, and pick a trail. **Stalk** downwind, crouched, using cover or your walking horse as a blind. **Shoot** with a proper load into the vitals for a clean kill and three stars. **Bundle** the toy-tipped animal into wrapped goods, sling it over the horse, and sell, cook or craft at town or camp.

### e.2 Finding animals

**Sign.** Moving animals at N0 and N1 drop sign into a per-cell ring buffer (256 entries per cell, oldest overwritten). For N2 and N3 groups the system **synthesises** plausible sign along the group's recorded travel path when the player looks (deterministic from the group seed and path history), so animals that are not simulated in detail can still be tracked.

| Sign | Made by | Rate | Visible | Life |
|---|---|---|---|---|
| tracks | every walking animal | one print per stride | normal view on mud, snow, sand and dust; Keeper's Eye only on grass and forest floor; never on rock or road | by surface (below) × weather |
| scat | mammals | 1 per 2 game h per individual | always (a small dark cube cluster) | 2 game days |
| rubs and scrapes | deer, elk (autumn) | on trees along the route | always | the season |
| beds | grazers | where bedded | Keeper's Eye | 6 game h |
| feathers | birds | at roosts and kills | always | 1 game day |
| wallows | hogs, bison, elk | fixed per range | always | permanent |
| burrows and lodges | burrowers | fixed | always | permanent |
| stuffing tufts | wounded animals (e.4) | every 3 m | always | 30 game min |
| calls | rutting elk, turkeys, wolves, prairie chickens | per species | heard (section m) | instant |

Track life in game hours by surface (weather.json `tracks`): mud 48, snow 24 (matches systems: snow shows tracks for a full game day), dust 6, sand 6, forest floor 4, grass 2, road 1, rock 0; multiplied by the weather state's `track_life_mult` (rain 0.25, storm 0.1, snow fall covers prints in 2 game h, dust storm 0.1). Prints made in mud after rain last the full 48 h.

**The Keeper's Eye** (our tracking sense). Cornelius learned to stalk from the Harrowgate estate's gamekeeper as a boy; under the cowboy hat he still reads the ground like a lord's ghillie, and he still talks like one.

| Rule | Value |
|---|---|
| Input | hold Sense (proposal for systems controls: keyboard T, gamepad D-pad up). Release exits instantly |
| Settle | 0.6 s; cancelled by running |
| While held | move capped at walk (1.5 m/s); weapon lowered (no firing; re-aim is the normal draw, gunplay D.1, no extra lock); on horseback at walk only, radius ×0.6 |
| View | "ledger view": saturation −60%, sign within the radius drawn as amber ink outlines with a tiny label (species silhouette and age: fresh < 1 game h bright, hours 1 to 6 h pale, old > 6 h grey); wind shown as drifting motes; the player's own scent drawn as a faint fan downwind; live animals in line of sight within 60 m get an ink tag (species, sex, "prime" if prime, and the proper load in words: "small bore", "rifle", "heavy rifle", "bird shot", "leave it") |
| Radius | 25 m; 30 m at systems Trail Sense rank 2; at rank 3 legendary sign shows from 1 km |
| Lock a trail | look at a sign and press Fire: the next 8 sign within 40 m glow in sequence for 120 real s after release |
| Cost | time and exposure (you cannot shoot or run) and Cover: holding it more than 6 real s within 15 m of a gang member makes Cash murmur estate jargon ("A royal, unless I'm much mistaken. Twelve points.") as a systems Minor slip opportunity, respecting the systems slip cooldown (8 real min). No meter, no cooldown otherwise |

**Scent and wind.** Wind comes from weather (l.4, 0 to 8 m/s, the same vector gunplay uses for bullets and smoke). Animals downwind smell you (c.2). Bears smell 600 to 800 m, deer 250 m. Approach into the wind and smoke tells you how: campfire smoke, your own black-powder smoke, dust from the horse.

**Calls and lures** (general store, $0.50 to $1.50): elk bugle tube (autumn: bulls answer and approach to 120 m), turkey box call (spring gobblers to 30 m), duck call (water birds land within 40 m), predator squeal (a dying-rabbit squeal: coyotes, foxes and cougars approach to 50 m; at night it sometimes brings something you did not want), gunplay's whistler arrow (lure within 30 m), and a waved bandana for curious pronghorn (to 40 m, a real period trick).

**The camp dog** follows when invited, points at the nearest huntable within 60 m for 3 s (once per animal), retrieves downed birds within 40 m, and barks at predators within 50 m (j.5).

### e.3 Stalking

Everything in c.2 is the stalking game: crouch (sight ×0.5, noise 3 m), stay downwind, use tall grass (×0.5), stop when they look up (still ×0.2), and approach grazers on a walking horse (×0.8, and they do not hear boots). Sentinels in a herd see at full range; feeding animals at 0.6. Alert animals stamp and stare; give them 4 s of stillness and they go back to feeding.

### e.4 The shot and clean-kill rules

All damage is gunplay's (C.1): `damage = 2.25 × sqrt(E_impact) × wound_factor × ammo.damage_mult × zone_mult`, with gunplay's animal zones (C.5).

**Zones on the blocky animal rigs** (sizes from the model params, n.): head = the head box; vitals = a box inside the body box, centred at 25% of the body length from the front, size 0.6 body.w × 0.5 body.h × 0.3 body.l; legs = the leg boxes; body = the rest of the body box and the neck. Small animals are one collider. Reptile back armour and turtle shells per `hit_zone_profiles`.

**Proper load** (our extension of gunplay's ideal energy bands, which assume bullets):

| Weapon | Proper for |
|---|---|
| bullet or slug | the species' band: small 40 to 300 J, medium 300 to 1,500 J, large 1,500 to 3,500 J (energy at impact, gunplay C.5) |
| broadhead arrow | small and medium; large only from the longbow at full draw (f ≥ 0.9) |
| blunt arrow | small only |
| thrown knife or hatchet | small only |
| shot pellets (birdshot or buckshot) | small only |

**Quality grade** (stars, systems 11.9 multipliers ×0.5 / ×1.0 / ×1.6):

```
grade = 2
      + 1  if the killing hit was head or vitals (any hit for one-collider small game) AND the load was proper
      - 1  if more than 2 shots hit the animal
      - 1  if overkill: bullet energy at impact above 2 x the band's top (a .44-40 on a rabbit)
      - 1  if shot pellets hit medium or large game
grade = 1 if fire or explosives killed it ("singed")
clamp 1..3;  "Clean" = 3 stars from a single hit: +10% price, double Trail Sense credit, and a quiet wooden "tok"
```

This is the systems rule (start at 2 stars, a bonus for the right weapon and for vitals, a penalty for extra hits) made strict in one place: the third star needs both the right load and the right place, so a three-star pelt is a skill shot, achievable on the first try with the right gun. **Flag for systems**: their table gives +1 for each condition separately, which makes three stars too easy; this document proposes requiring both.

**Mortal wounds.** A single hit to vitals or head that deals at least 40% of max HP puts a grazer into `expiring`: it runs up to 60 m at 70% speed for at most 6 s, then tips over. This gives large game a one-shot kill with the right rifle without changing gunplay's HP numbers, and produces the real heart-shot run. Anything less is a wound.

**Wounds.** A wounded animal flees at 85% speed, leaves a stuffing tuft every 3 m (0.08 m cotton-white cubes, 30 game min), and beds down after 150 to 400 m unless closely pursued. If the player has not reached it in 10 game minutes (5 real minutes), it is lost. Finishing a bedded wounded animal is a systems deed hook (`humane_finish`, Decency +1 proposed).

**Worked examples** (energies from gunplay B.5):

| Target (HP) | Weapon, range | Hit | Damage | Result | Stars |
|---|---|---|---|---|---|
| whitetail (80) | '73 Homesteader .44-40, 100 m (635 J, in band) | vitals | 113 | dead on the spot | ★★★ Clean |
| whitetail (80) | same | body | 57 | wounded, runs, stuffing trail; second body hit kills | ★★ |
| whitetail (80) | Coach Gun buckshot, 15 m (about 230 J per pellet, × 0.4) | 5 pellets, 2 in vitals | about 97 | dies; pellets on medium | ★ |
| elk (320) | Trapdoor .45-70, 100 m (1,630 J, in band) | vitals | 182 (57%) | expiring: 40 m run, tips | ★★★ Clean |
| elk (320) | Trapdoor .45-70, 200 m (1,322 J, below band) | vitals | 164 (51%) | expiring | ★★ (not proper) |
| elk (320) | '73 .44-40, 100 m (635 J) | vitals | 113 (35%) | wounded; needs 3 hits | ★ |
| grizzly (650) | Trapdoor .45-70, 50 m (1,871 J) | vitals | 195 (30%) | wounded and furious; 4 vitals hits to kill | ★ |
| grizzly (650) | Express Double .577, 50 m (about 5,000 J, unverified at range) | vitals | about 318 (49%) | expiring | ★★ (above band, not overkill) |
| cottontail (6) | Sparrow .22, 30 m (about 140 J) | any | 27 | dead | ★★★ Clean |
| cottontail (6) | Arbiter .45 Colt, 25 m (about 560 J) | any | 53 | dead, not proper | ★★ |
| wild turkey (15) | birdshot, 25 m | 3 pellets | about 27 | dead | ★★★ |
| whitetail (80) | Self Bow broadhead, 20 m (about 40 J × wound factor 4.0) | vitals | about 114 | dead | ★★★ Clean |

**Prime animals.** 10% of spawned individuals (rng per individual) are prime: scale ×1.08, coat 10% brighter, Keeper's Eye tag "prime", all goods ×1.25.

### e.5 Quality and prices

Price of goods = `base_price_c × star_mult (0.5 / 1.0 / 1.6) × prime (1.25) × clean (1.1) × region_mult (systems) × shop share (butcher and trapper 100%, general store 70%, systems 11.2)`. Pelt anchors are the systems price index: rabbit 15 c, deer 150 c, wolf 400 c, bear 1,000 c, legendary 4,000 c. Every species' pelt price and drops are in `species.json` (roster, b. column "whole").

### e.6 What a kill becomes: the Toy Tip-Over and Bundling

**Toy Tip-Over** (on death, 0.35 s): physics off; the model freezes rigid and rotates 90° onto its side about its long axis with a 0.1 m hop; legs stay straight and stick out sideways like a dropped toy; a wooden "tok" (sine 900 Hz plus 1.6 kHz, 25 ms; the same family as gunplay's head "tok"); six 0.03 m sawdust cubes (#d9b98a) puff; the eyes become two tiny crosses (two 0.01 m boxes each). Birds fall, bounce once and land feet-up. Hits on living animals puff stuffing (cotton cubes #efe9dc), never blood.

**Bundling** (hold Interact 1.5 s, systems' skinning time): the toy comes apart into its kit, with a pop and a ribbon of sawdust:

- the **pelt** rolls into a bundle (a box in the species' primary colour, two darker twine bands);
- the **meat** becomes brown-paper parcels tied with string and stamped with the species ("VENISON. PROBABLY.", "BEAR. ALLEGEDLY.", "GATOR. DO NOT ASK.");
- **antlers, horns, tusks, feathers** pop off as separate toy parts;
- what is left is the **armature**: a plain pale-wood frame in the species' silhouette, which stays 60 s (scavengers circle it) and then sinks into the ground.

The first bundle of a save is a systems `squeamish` slip opportunity: Cash turns his head away and holds his nose like a duke at a fish market.

### e.7 Carrying

| Carcass | Rule |
|---|---|
| small game and birds | straight into the Satchel's small-pelt slots as a **brace** (whole, sells as a carcass); or bundle on the spot |
| medium up to 90 kg | **shoulder carry** (pick up 1.0 s): stiff toy over the shoulder, legs up; move at ×0.85 run speed, no sprint, one-handed sidearm only; dropped instantly on taking damage |
| medium or large 90 to 140 kg | **drag** on foot at 1.0 m/s, or lift onto the horse's game rack (2 s, horse within 2 m) |
| large over 140 kg | **lasso-drag** behind the horse (horse capped at trot; the carcass slides on its side, leaving a furrow) or into a wagon (buckboard holds 1 large, chuckwagon 2); or bundle on the spot |
| horse game rack (hook for the horse designer) | behind the saddle: 1 medium carcass or 4 braces; mass counts in `load_mult` (horses b.5); a 60 kg deer on a reference horse with rider makes `load_mult` about 1.57 |
| pelts after bundling | Satchel slots (systems 11.7: small 20, medium 6, large 2) plus the horse's cargo slots |

A **whole carcass** sold to a butcher or trapper pays the sum of its goods × 1.2 (it is fresher-dressed and less trouble). That is the reason to haul: a deer is about $2.40 whole against $2.00 in pieces.

### e.8 Spoilage (decision: none)

No spoilage. Systems already decided this (11.9) and it is right: timers on meat turn a 10-minute delight into a delivery job, and the toy fiction has no rot to show. One comic substitute with no economic cost: a whole carcass carried for more than 2 game days becomes **Fragrant** (a few fly-specks orbit it): NPCs mention it, dogs follow you, bears smell you at ×2 range. Bundle it and the effect ends.

### e.9 Selling, cooking and crafting

- **Selling**: butcher and trapper 100%, general store 70%, the Grand Terminus fish market for fish, milliners for plumes (with a Decency cost), the Exposition's natural-history professor for oddities (owl pellets, hellbenders in a jar). Hook for systems: **trapper's orders**, three per region per week ("3 three-star coyote pelts") at +50%.
- **Cooking** at a campfire: 3 s per item; Fed per `goods.cooked_fed` (small game 20, fowl 25, venison 35, big game 45, bear 40, gator tail 40, turtle 40). A forage booster in the same cook (wild onion, ramps, bay leaf, juniper) adds Fed +5 to +20. Meat given to the camp stew pot: Spirits +1 per contribution, max +5 per game day (systems camp hook).
- **Crafting**: pelts into satchel upgrades and outfit pieces (systems trapper crafting); feathers and animal bone are gunplay's crafting materials (`feathers`, `animal_bone`); bear grease (period hair pomade: Polish +4 for a game day, a Cover tool), castoreum (trap lure ×1.5, perfume), skunk essence (a Stink Jar throwable: NPCs within 8 m flee, horses fear +40), gar scales (broadheads, bleed ×1.25), turkey fan (decoy).

### e.10 The ten-minute test

A designed first hunt with no tutorial text: (0:00) A stranger in Adequate mentions the Swells. (1:30) Riding out, a hawk takes a rabbit beside the road. (3:00) Fresh tracks in the mud at a creek: Keeper's Eye shows deer, hours old. (4:00) Lock the trail, dismount, crouch, check the motes: wind from the west, so circle north. (6:30) Five does and a buck bedded in the breaks; a sentinel stamps; stillness for 4 s. (7:30) '73 at 90 m into the vitals: tok, tip-over, three stars, Clean. The does flag and bound away in a ripple. (8:30) Bundle it, or shoulder it and whistle the horse. (10:00) Vultures are already circling the armature as you ride off.

### e.11 Optional for the story

No mission requires a kill unless the story agent asks for one. Hunting income is deliberately modest (systems 11.3: $20 to $40 per real hour early). Legendary rewards are cosmetic, camp and comfort items, never power that the story assumes.

---

## f. Trapping, bows and thrown weapons

**Trapping**

| Trap | Price | Catches | Notes |
|---|---|---|---|
| wire snare | 10 c | rabbits, squirrels | single use |
| box trap | $1.00 | raccoon, opossum, skunk (careful), rat, rabbit | catches alive (sell live to the Grand Terminus menagerie at ×1.5, or release: Decency +0.5 hook) |
| padded foothold trap | $1.50 | coyote, fox, beaver, skunk (with great care) | reusable; animal held alive |
| minnow trap | 25 c | minnows (bait) | |
| crawfish and crab pots | 40 c | crawfish, blue crab | fish.json shellfish |

Place a trap on sign (Keeper's Eye marks "runs" and "slides": ×2 catch); bait or lure it (castoreum ×1.5); come back after at least 2 game hours. The catch is resolved once, when the trap is checked, in closed form: `P(catch) = 1 − exp(−λ × hours)`, `λ = 0.08 × trappable density in the cell (per km²) / 10 × spot mult × bait mult`, species drawn by relative density. Six traps out at most; each shows on the map. Raccoons steal bait (20% per check). Trapped pelts are always ★★ (★★★ with castoreum and checked within 6 game h). A trapped animal sits in the trap blinking at you.

**Bows** (gunplay D.11). Silence is the point: a bow's spook radius is 15 m against 250 to 600 m for guns, so the rest of the herd keeps grazing. Broadheads are proper for small and medium game; the longbow at full draw for large. Arrows are retrievable per gunplay. Blunt arrows: small game and birds clean; stun medium game 2 s. Fire arrows singe (★). Whistler arrows lure.

**Thrown.** Knife and hatchet (gunplay D.12) are proper for small game within 8 m. **Rocks**: pick up on any rocky ground (0.5 s), throw 10 to 15 m; flushes birds, pulls an animal's attention to the landing point (a noise event at the impact), knocks hats. A blasting stick on game singes everything (★) and every animal within 600 m leaves.

**Lasso** (gunplay D.14). Catches small and medium animals alive: pigs, goats, sheep, turkeys, geese, cattle (the ranch work in j), and even deer and javelinas within 14 m. A hogtied live animal can be carried (as a carcass of its mass) and sold live: ranches buy strays back, and the Harrowgate deer park buys live deer (a Cover risk: the gamekeeper knows the young master's knots).

---

## g. Legendary animals

Sixteen legends, two per region. Eight sit on the world designer's `legendary_animal` POIs (the names, places and one-line gags are theirs, and this section designs the hunts); eight are new and are placed on existing world POIs of other types, so no geography changes are needed. Rules for all of them (`legendary.json rules`):

- One per save. No respawn. Each has a **non-lethal resolution** that is at least as funny as the kill and pays in Decency, comfort or story instead of a pelt.
- A town character tells the legend (the role is given; the story agent names the person). Hearing it marks the POI.
- Two failed visits and the legend relocates within 1 km, and the town tale gains a line ("He's moved. He does that when he's embarrassed.").
- Legendary stats multiply the base species (scale, HP, speed, awareness, damage). Legendary HP may exceed the gunplay size-class range, the same way gunplay lets named human bosses reach 400 to 600 HP; the zones and multipliers stay gunplay's.
- Every attack has a bespoke tell of at least 0.5 s, and each legend has a weak point that a player can see.
- Pelts and trophies are always ★★★ (systems: legendary pelt 4,000 c; each gives a unique trophy and an outfit piece). Outfit pieces are proposals for systems.

| Legend | Region | Base | POI | Scale / HP / speed / awareness / damage | Outfit or camp reward | Non-lethal way |
|---|---|---|---|---|---|---|
| **The Abominable Goat** | Hollerhorn Mountains | mountain_goat | the_abominable_goat | ×1.6 / 360 / ×1.2 / ×1.3 / ×2.0 | Abominable fleece coat (cold weather: cancels the wrong-outfit penalty below 5 C) | yes |
| **Foreman Grumbles** | Hollerhorn Mountains | wolverine | the_bottomless_shaft (world POI of another type) | ×1.5 / 240 / ×1.1 / ×1.2 / ×1.6 | Wolverine-fur gloves (no cold penalty; reload in snow at full speed) | yes |
| **The Gentleman Bear** | The Whisperpines | grizzly_bear | the_gentleman_bear | ×1.35 / 900 / ×1.0 / ×1.0 / ×1.2 | Gentleman's greatcoat (Palaver +5 with upper class; Cover: Polish +2 while worn) | yes |
| **Old Hatrack** | The Whisperpines | elk | elk_parlour (world POI of another type) | ×1.3 / 500 / ×1.1 / ×1.5 / ×1.3 | Camp hat rack instead of an outfit piece (camp decoration, Spirits +3) | no |
| **The Duchess of Churn Lake** | Buttermilk Valley | mute_swan | duchess_of_churn_lake | ×1.5 / 60 / ×1.2 / ×1.2 / ×4.0 | Swan-down vest (Rested +1 game h) | yes |
| **Pemberton** | Buttermilk Valley | whitetail_deer | pheasant_preserve_private (world POI of another type) | ×1.3 / 120 / ×1.2 / ×2.0 / ×1.0 | Stag-leather riding gloves (horse handling: bond gain +5%) | yes |
| **Big Brenda** | Big Lonesome | bison | big_brenda | ×1.45 / 900 / ×1.15 / ×1.0 / ×1.6 | Buffalo-robe coat (cold weather; NPCs in Big Lonesome remark on it) | no |
| **Mister Whistlestop** | Big Lonesome | pronghorn | pronghorn_flats (world POI of another type) | ×1.15 / 150 / ×1.25 / ×1.5 / ×1.0 | Racing gloves (rider sprint stamina drain -10%) | yes |
| **Big Hamhock** | Hickory Hollows | feral_hog | big_hamhock | ×2.0 / 400 / ×1.1 / ×1.0 / ×2.0 | Boar-hide boots (no slowdown in mud) | no |
| **Deacon Slopjar** | Hickory Hollows | black_bear | the_still (world POI of another type) | ×1.4 / 600 / ×0.9 / ×0.7 / ×1.4 | Bear-pelt hat (cold weather) | yes |
| **Old Lady Snapjaw** | Mudcat Bayou | american_alligator | old_lady_snapjaw | ×2.0 / 900 / ×1.0 / ×1.0 / ×1.6 | Gator-hide boots and belt (no swamp slowdown on foot) | no |
| **Mossback** | Mudcat Bayou | alligator_snapping_turtle | drowned_ferry_landing (world POI of another type) | ×3.0 / 400 / ×1.0 / ×1.0 / ×2.0 | Camp washtub instead of an outfit piece (bath at camp: Grime to 0) | yes |
| **Lord Gulliver** | The Gilded Delta | brown_pelican | lord_gulliver | ×1.6 / 60 / ×1.1 / ×1.0 / ×1.0 | Pouch-leather satchel (+2 Valuables slots) | yes |
| **Alderman Whiskers** | The Gilded Delta | brown_rat | the_great_roundhouse (world POI of another type) | ×6.0 / 40 / ×1.4 / ×1.2 / ×1.0 | The Alderman's sash (city Palaver +5) | yes |
| **Sir Rattlesworth** | The Scorch | western_diamondback | sir_rattlesworth | ×3.0 / 80 / ×1.3 / ×1.0 / ×3.0 | Rattlesnake hatband (rattles on draw; intimidation) | yes |
| **Mortimer the Undertaker** | The Scorch | turkey_vulture | boot_hill_of_last_resort (world POI of another type) | ×1.6 / 40 / ×1.0 / ×1.5 / ×0.0 | Undertaker's plume (hat decoration; Nerve +5 when below 25% HP) | yes |

#### The Abominable Goat (Hollerhorn Mountains)

*"Took the 4:15 off the rails in '91. The 4:15 had it coming."* (told by the switchman at Pickaxe station)

Behaviour:
- Hears a train whistle up to 3 km away and goes to meet it.
- Stands on ledges no hoof could hold (snaps to authored 'impossible ledge' anchors).
- Headbutt: knockback 6 m and 30 damage; never pushes the player off a drop over 4 m without a 0.8 s ledge-grab prompt (fairness).

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| summons | Get him to come down | blow a train whistle (signal pistol or a borrowed engine whistle) at the trestle, or wait for the 16:15 to pass | none |
| ledge duel | Fight on the trestle approach and scree | he arrives; marmots whistle when you move fast (alerts him) | knocked flat: he goes back up; retry from summons |
| the train | He charges the next train; finish him before impact or he wins again | a scheduled train enters the 600 m trestle segment | the train stops dented; he climbs away; legend +1 dent |

- **Tells**: lowers his head and paws twice (1.0 s) before every charge; a whistle-shaped snort before he leaps
- **Weak points**: vitals open only during the 1.0 s charge wind-up (vitals x2.0); head is armoured (x0.3) - he is famous for it
- **Rewards**: trophy `abominable_horns` ($25.00), pelt $40.00 where it has one; Abominable fleece coat (cold weather: cancels the wrong-outfit penalty below 5 C); keepsake 'Locomotive Dent' (a piece of cowcatcher).
- **Non-lethal**: lasso him on the trestle and walk him to the goatherd's hut (the goats run the place; they accept him as foreman): Decency +3, the goatherd's thanks

#### Foreman Grumbles (Hollerhorn Mountains)

*"He's worked the Bottomless Shaft three years and never once been paid. The union is thinking of making him an honorary."* (told by a miner at the Pickaxe company store)

Behaviour:
- Steals the first unattended consumable or ammo box within 30 m and carries it into the shaft.
- Uses ore carts: rides them downhill at 8 m/s.
- Will not leave the mine in daylight; at night patrols the spoil heaps.

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| theft | Notice something missing | he steals from your satchel while you are crouched or busy (not combat) within 30 m of the shaft | none |
| the shaft | Chase him through 300 m of tunnels (authored mine segment) | follow the trail of dropped items (Keeper's Eye shows them) | he escapes into a vent; returns next night |
| the lunch room | Corner him in the old lunch room | he defends his hoard: attacks every 2 s, retreats under tables | none |

- **Tells**: chitters faster before each lunge (0.7 s); lantern light on his eyes
- **Weak points**: shooting the hanging lantern blinds him for 4 s (vitals and head both exposed); otherwise small and fast
- **Rewards**: trophy `foremans_lunch_pail` ($15.00), pelt $40.00 where it has one; Wolverine-fur gloves (no cold penalty; reload in snow at full speed); his hoard: all stolen items back plus $6 in old scrip and a miner's lucky spoon.
- **Non-lethal**: leave a lunch pail with a pie at the shaft for 3 nights: he stops stealing in the region forever and leaves you a gold nugget ($8)
- **Comedy beats**: Miners tip their hats to him. His hoard contains a pay envelope addressed to 'Foreman'.

#### The Gentleman Bear (The Whisperpines)

*"Six hundred kilos of manners. Only goes for the rude. My cousin didn't tip his hat. My cousin is now very polite."* (told by the barber at Splinter)

Behaviour:
- Within 30 m, checks etiquette: the player must Tip Hat (emote) within 3 s of first eye contact. Polite: he nods and passes. Rude (no tip, weapon drawn first, running, shouting): offended state.
- Will not attack a hatless man (cannot tip what you do not have): he waits, deadpan, for you to fetch your hat.
- Formal challenge: leave a calling card on the Stump of Grievances at his POI; he appears at the next dawn 30 m away, upwind, for a duel.

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| introduction | Meet him and either pass politely or give offence | enter his 200 m territory | none |
| the duel | Ten paces: he walks away 10 steps, turns, rears | calling card left; dawn | fleeing the duel: Decency -2, he will not accept another card for 3 game days |
| the brawl | Survive and finish him | after the rear | knocked flat: he leaves your hat on your chest, straightened |

- **Tells**: rears and adjusts his moss cravat (1.5 s) before a swipe; jaw-pop twice before a charge
- **Weak points**: rearing exposes vitals at the chest (x2.0); head x1.2; hitting the moss cravat makes him stop to fix it (2 s)
- **Rewards**: trophy `gentlemans_cravat` ($30.00), pelt $40.00 where it has one; Gentleman's greatcoat (Palaver +5 with upper class; Cover: Polish +2 while worn); the Gentleman's Card (keepsake).
- **Non-lethal**: duel him with fists only and fall 3 times without fleeing, or simply never be rude: on your third polite meeting he leaves a salmon and his card at your camp (Decency +2)
- **Comedy beats**: Cash's calling cards are engraved 'C. P. Harrowgate IV': using one is a Minor Cover slip if a gang member is within 20 m. Hat flies off from a near miss: he waits.

#### Old Hatrack (The Whisperpines)

*"Old Hatrack's wearing my brother's Sunday hat. Brother's fine. Hat's gone."* (told by the general store clerk at Splinter)

Behaviour:
- Antlers carry 11 hats of hunters who missed. Every near miss within 2 m of the player's head knocks the player's hat onto the antlers (+1 hat, his damage +5% per hat).
- Bugles at dawn and dusk; answers an elk call within 600 m by approaching to 120 m.
- Charges riders to snag their hats; ignores hatless riders.

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| bugle | Call him in | use an elk call at dawn or dusk in the Elk Parlour | spooked: he leaves for 1 game day |
| the hat dance | Fight in the glade while he tries to collect your hat | he closes to 60 m | your hat joins the rack; he leaves; he is now harder |
| recovery | Collect the hats | he falls; the hats scatter in a ring | none |

- **Tells**: bugle and head shake (1.2 s) before each charge; antler tines catch light
- **Weak points**: vitals x2.0 during the head shake; head x1.2; each hat on the antlers absorbs one head hit
- **Rewards**: trophy `hatrack_antlers` ($30.00), pelt $40.00 where it has one; Camp hat rack instead of an outfit piece (camp decoration, Spirits +3); every hat on the rack: return each to its owner in Splinter for $1 to $5 and a story.
- **Comedy beats**: One of the hats is a Plunkett agent's bowler, with a business card in the band.

#### The Duchess of Churn Lake (Buttermilk Valley)

*"Has broken two arms and a parasol. The parasol was the Reverend's."* (told by the postmistress at Churnwood)

Behaviour:
- Steals bait from anyone fishing at Churn Lake (she takes the bait off the hook during the wait phase).
- Patrols 25 m around her nest island; land pursuit at 6 m/s.
- Wing buffet: knockdown 1.5 s and 12 damage; hiss telegraph 1.0 s.
- Property of the Churnwood Ladies' Improvement Society: killing her is a crime (vandalism of property, sev 1) and Decency -3.

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| bait thief | Lose three baits | fish at Churn Lake Jetty | none |
| the jetty | Survive her on the jetty; get the lasso on her | she lands on the jetty after the third theft | knocked into the lake: Grime +10, she honks once |
| delivery | Deliver her to the Society, or not | lassoed | none |

- **Tells**: hiss and wings raised (1.0 s) before a buffet; head low and forward before a charge
- **Weak points**: none when lassoed; any hit at all ends it badly (HP 60, a lasso ends it well), which is the point: the hunt is a capture
- **Rewards**: trophy `duchess_quill` ($12.00), pelt $40.00 where it has one; Swan-down vest (Rested +1 game h); the Society's reward: $25 and a cake.
- **Non-lethal**: the intended resolution: lasso and deliver (Decency +3, Society reward $25)
- **Comedy beats**: The Society's chairwoman recognises 'such a well-bred young man' (Hunch +3 if gang present).

#### Pemberton (Buttermilk Valley)

*"The Harrowgate stag. Silver collar, family crest. Comes to one whistle only, and the boy who whistled it ran off years ago."* (told by a Harrowgate under-gamekeeper drinking in Humble Pie)

Behaviour:
- Awareness fill x2 and flees at 150 m from anyone, except Cash whistling the estate tune (a specific 4-note whistle input): then he trots to Cash and nuzzles him.
- If a gang member sees the nuzzle within 30 m: Hunch +8 (Cover).
- Gamekeepers patrol the preserve (trespass).

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| the preserve | Get into the preserve unseen | trespass zone, 2 gamekeepers on schedules | caught: escorted out, $2 fine |
| the whistle | Whistle the tune where he can hear | within 300 m | wrong whistle: he bolts |
| the choice | Shoot him, lead him home, or let him go | he arrives and lowers his head to be scratched | none |

- **Tells**: none: he is never dangerous
- **Weak points**: any; he stands still. The narration notes it: 'He trusted you. That is, unfortunately, how it works.'
- **Rewards**: trophy `pemberton_collar` ($40.00), pelt $40.00 where it has one; Stag-leather riding gloves (horse handling: bond gain +5%); if shot: Decency -6.
- **Non-lethal**: lead him (walk; he follows) to the Harrowgate Hall gamekeeper: $40 and a Cover-risky family thank-you note; or let him go: he appears at your camp once per game week and eats the camp chicken's feed
- **Comedy beats**: The collar's engraving reads 'Pemberton. If found, return to Master Cornelius.'

#### Big Brenda (Big Lonesome)

*"Derailed two cattle trains and one marriage. The marriage was in the dining car."* (told by the stationmaster at Adequate)

Behaviour:
- Leads a herd of 30 to 40; the herd moves with her and stampedes when she does.
- Every 3 game days at noon she leads the herd across the main line at Thumb Meadows as a train is due.
- Charges horses specifically (horse fear +35 at 25 m, horse doc).
- Her forelock absorbs the first two head hits (hairdo armour).

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| the crossing | Find the herd on the line | check the schedule at Adequate station; be there at noon | the train stops; you are now in a herd |
| the cut | Split her from the herd by riding into the herd's flank (herding rules, section j.1) | within 60 m of the herd | the herd stampedes (j.3); she leads it 600 m |
| the chase | Run her down | she is isolated (no herd member within 40 m for 5 s) | she rejoins the herd |

- **Tells**: lowers her head and snorts dust (1.5 s) before a charge; tail goes straight up before a stampede
- **Weak points**: vitals x2.0 from the side only; head x1.2 after the forelock is gone
- **Rewards**: trophy `brendas_horns` ($30.00), pelt $40.00 where it has one; Buffalo-robe coat (cold weather; NPCs in Big Lonesome remark on it); keepsake 'The Wedding Ring' found in her mane: return it to the divorcee in Tolerable for a Palaver scene.
- **Comedy beats**: The H.T. has a standing bounty on her; turning in the horns to an H.T. agent pays double and is a Cover risk.

#### Mister Whistlestop (Big Lonesome)

*"He was racing the Express before the Express was a twinkle in the railroad's eye. Engineers wave. He doesn't."* (told by an H.T. fireman at Fair-to-Middling)

Behaviour:
- Top speed 28 m/s; no horse catches him (gallop 13 to 15 m/s).
- Races every train on the main line within 2 km and runs alongside at 30 m for 1.5 km.
- Curious like all pronghorn: a cloth waved from cover (flag emote) draws him to 40 m.

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| spotting | See him race a train | be near the main line when a train passes Pronghorn Flats | none |
| the flag | Lure him: wave a bandana from cover | prone or crouched in tall grass within 300 m | standing up or moving: he flags and leaves |
| alternative the train | Or shoot from the train while he races it | be aboard (passenger, roof or robbery) | missing 3 shots: he pulls ahead and leaves |

- **Tells**: rump patch flares white (0.5 s) before he bolts
- **Weak points**: small target at speed; vitals x2.0; he slows to 6 m/s for 2 s after each train passes (he is winded and smug)
- **Rewards**: trophy `whistlestop_horns` ($20.00), pelt $40.00 where it has one; Racing gloves (rider sprint stamina drain -10%); pennant 'Undefeated'.
- **Non-lethal**: touch him: get within 3 m during the flag lure and press interact. He is so offended he never races again; engineers write to the paper (Trail +5, Decency +1)

#### Big Hamhock (Hickory Hollows)

*"Size of a stove. Smells worse. You'll smell him before you see him, and he'll smell you first."* (told by the moonshiner who runs the night shift at the Still)

Behaviour:
- Smell range x3; cannot be approached unless the player's Grime >= 60 (dirt is camouflage; systems Grime) or he is upwind.
- Charges in straight lines at 13 m/s with 45 deg/s turn rate.
- Hits a tree or rock while charging: stuck for 2 s.

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| the wallow | Get filthy | roll in his wallow (Grime +30) or arrive grimy | detected: he charges from 80 m |
| the matador | Make him hit trees | he charges | knocked flat: he eats your lunch |
| the finish | Finish him while stuck | stuck state | none |

- **Tells**: grunts three times and paws (1.2 s) before a charge
- **Weak points**: stuck state exposes vitals (x2.0); head x3.0 but tusks block head shots from the front
- **Rewards**: trophy `hamhock_tusks` ($25.00), pelt $40.00 where it has one; Boar-hide boots (no slowdown in mud); a ham of legendary proportions: camp party, Spirits +15.

#### Deacon Slopjar (Hickory Hollows)

*"Saved four times at the revival. Never sticks. Comes down the hollow for the mash every Saturday."* (told by the preacher at Second Thoughts)

Behaviour:
- Raids the Still on Saturday nights and drinks the mash.
- Drunk phase: random-walk movement (path changes every 0.8 s), swipes at whatever is nearest, including trees.
- Sober phase: after any explosion near him (the still blows up if shot: blast 4.5 m, fire), he is sober, fast and furious.

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| the raid | Catch him at the still | Saturday 21:00 to 03:00 | none |
| drunk | Hit vitals while he staggers | he is drunk | shooting the still: phase sober |
| sober | Survive the sober Deacon | explosion or 90 s elapsed | knocked flat: he goes back to the mash |

- **Tells**: hiccup (a comic 0.6 s stop) before every drunk swipe; jaw-pop and ground slap before sober charges
- **Weak points**: drunk: vitals x2.0 but erratic; sober: rears to swipe (vitals exposed 0.8 s)
- **Rewards**: trophy `deacons_jug` ($20.00), pelt $40.00 where it has one; Bear-pelt hat (cold weather); the moonshiners' gratitude: shine at half price in Hickory Hollows.
- **Non-lethal**: leave a jug of shine at the revival tent on a Sunday: he attends, falls asleep in the front row, and the preacher claims a fifth salvation (Decency +2)

#### Old Lady Snapjaw (Mudcat Bayou)

*"Seven metres. Ate two boats and the instructions for a third."* (told by the trapper who lives on a raft)

Behaviour:
- Uses large_armoured_reptile profile.
- Capsizes boats within 10 m (the player swims; she gets one free lunge).
- Takes whole carcasses left at the waterline within 200 m (the hunting loop is the bait).

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| the bait | Leave a whole carcass at Gator Wallow | a medium or large carcass at the water's edge | nothing happens for 1 game hour: she is elsewhere |
| the eyes | Find her: only eyes and nostrils show | she approaches the bait | spooked by noise: she sinks for 60 s |
| the roll | Survive the death roll and strike when the jaws open | she lunges | pinned and rolled: knocked flat if HP 0 |

- **Tells**: eyes sink (0.8 s) before a lunge; hiss and jaw gape on land (1.0 s)
- **Weak points**: mouth counts as vitals while open (x2.0); back armour x0.7 from above
- **Rewards**: trophy `snapjaw_teeth` ($35.00), pelt $40.00 where it has one; Gator-hide boots and belt (no swamp slowdown on foot); a page of the 'instructions for a third boat': the trapper builds you a punt.

#### Mossback (Mudcat Bayou)

*"The river didn't move away from the landing in '72. The landing was on Mossback. Folks camped on him in '78. Woke up in the Gulf."* (told by the ferryman's widow at Crawdad Landing)

Behaviour:
- Is an island: a 2.4 m shell with a small tree, moss and a heron on it. Drifts 0.1 m/s along the bayou.
- Bites with 60 damage, reach 1.2 m; shell x0.2.
- Takes a whole fish on a trotline; then the fishing tension interaction applies with a 'line_strength' of the trotline (section h.6).

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| the wandering island | Notice the island moved | Keeper's Eye shows a wake behind an island | none |
| the line | Hook him on a trotline baited with a fish over 5 kg | line set within 30 m of him | line snaps: he keeps the fish and the hook (his shell shows your hooks) |
| the landing | Fight him on the bank | landed | he walks back into the water at 0.6 m/s |

- **Tells**: tongue lure wiggles (bright red) 1 s before a bite; the tree on his back shakes
- **Weak points**: head only, when extended (x3.0)
- **Rewards**: trophy `mossback_shell` ($30.00), pelt $40.00 where it has one; Camp washtub instead of an outfit piece (bath at camp: Grime to 0); turtle soup: Fed +100 for the whole camp (Spirits +8).
- **Non-lethal**: let him go after landing him: he walks back into the bayou and the tree on his back drops a muscadine vine (forage spot at camp)

#### Lord Gulliver (The Gilded Delta)

*"Swallowed a sheriff's badge, a pocket watch and a small dog. The dog was returned. Under protest."* (told by a fishmonger at Pier Pressure)

Behaviour:
- Dives at the player when fish are on the stringer and swallows one random small satchel item (never weapons, story items or the heirloom watch).
- Flies a circuit of masts and piers; lands on a mast for 20 s.
- Thrown fish: he catches it and burps up one swallowed item.

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| the theft | Get robbed | fishing or carrying fish on the waterfront | none |
| the chase | Follow him along the waterfront circuit | he flies to the masts | loses you: returns to Lord Gulliver POI |
| the recovery | Make him give it all back | a blunt arrow, a thrown fish or a cane to the pouch | none |

- **Tells**: pouch wobble (0.6 s) before a dive
- **Weak points**: pouch: any hit to the pouch makes him burp everything (no kill needed)
- **Rewards**: trophy `gulliver_pouch_leather` ($15.00), pelt $40.00 where it has one; Pouch-leather satchel (+2 Valuables slots); the sheriff's badge: return to the Pier Pressure sheriff for $15; a pocket watch (not yours).
- **Non-lethal**: the burp resolution is non-lethal and complete

#### Alderman Whiskers (The Gilded Delta)

*"The Third Ward put a rat on the ballot as a joke. He won. He has attended more council meetings than the mayor."* (told by a newsboy outside Convention Hall)

Behaviour:
- Lives in the H.T. roundhouse at Harrowgate Yards (Cover: the player's own family's yard).
- Summons his constituency: 20 to 40 rats swarm the player (1 damage per bite, slows to 70%).
- Hides behind ballot boxes and crates; cats make him flee (bring a cat: the camp cat bonus).
- Killing him triggers a by-election headline (systems newspaper hook).

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| the ward | Enter the roundhouse at night | 21:00 to 04:00 | yard bulls (law) if seen |
| the constituency | Survive the rat swarm | he squeaks | knocked flat: wake up outside with Grime +40 |
| the floor | Catch him in the turntable pit | swarm dispersed (fire, lantern oil, or a cat) | he escapes down a drain; back next night |

- **Tells**: squeak-whistle (0.5 s) before a swarm call; tail thump
- **Weak points**: any hit; he is small (HP 15) and fast; the challenge is reaching him
- **Rewards**: trophy `aldermans_sash` ($15.00), pelt $40.00 where it has one; The Alderman's sash (city Palaver +5); rat density in Grand Terminus x0.5 for 7 game days.
- **Non-lethal**: trap him alive in a box trap baited with cheese and deliver him to City Hall: he is sworn in again (Trail -5: everyone's watching the rat)

#### Sir Rattlesworth (The Scorch)

*"As thick as a fence post. Rattles in Morse. Mostly rude words."* (told by the telegraph operator at Last Resort)

Behaviour:
- Rattles real Morse (audio): idle insults ('GO AWAY'), and 'STRIKE' before each strike: the warning is the rhythm.
- Lunge reach 3 m; venom: snakebite status x2 duration.
- Den in a rock pile; emerges at dusk to bask on the trail.

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| the den | Find the den: listen for Morse | dusk at his POI | none |
| the conversation | Read his rhythm and dodge three strikes | within 8 m | bitten: snakebite; he retreats into the den |
| the finish | Strike back in the 1.0 s after each lunge (he is fully extended) | after a dodged strike | none |

- **Tells**: Morse 'STRIKE' (1.6 s) before every lunge; a different word means he is not about to strike
- **Weak points**: fully extended after a lunge: head x3.0 for 1.0 s
- **Rewards**: trophy `rattlesworth_rattle` ($25.00), pelt $40.00 where it has one; Rattlesnake hatband (rattles on draw; intimidation); keepsake that rattles Morse at camp; a gang member who knows Morse translates (comedy).
- **Non-lethal**: tap 'PEACE' on the telegraph key at Telegraph to Nowhere and he leaves the trail forever (the key replies 'FINE')

#### Mortimer the Undertaker (The Scorch)

*"If Mortimer lands on your hitching post, settle your accounts. He's measured everyone in Last Resort twice."* (told by the undertaker at Last Resort (no relation))

Behaviour:
- Appears only when the player is in the Scorch below 50% HP: circles at 40 m and tilts his head as if measuring.
- Never attacks.
- Lands only on someone lying still: the 'Lie Still' emote for 10 s near Boot Hill.

| Phase | Goal | Trigger | Fail |
|---|---|---|---|
| the omen | Notice you are being measured | HP < 50% in the Scorch | none |
| the wake | Play dead at Boot Hill | Lie Still for 10 s within 50 m of the graves | moving early: he leaves for 1 game day |
| the fitting | Grab or shoot him as he measures you | he lands within 2 m and tilts his head | none |

- **Tells**: none: he is harmless
- **Weak points**: any (HP 40)
- **Rewards**: trophy `mortimers_ledger` ($20.00), pelt $40.00 where it has one; Undertaker's plume (hat decoration; Nerve +5 when below 25% HP); Mortimer's Ledger: everyone he has measured, including three gang members (camp comedy).
- **Non-lethal**: grab him (interact) instead of shooting: he becomes a camp visitor who measures each gang member once (camp event)


---

## h. Fishing

### h.1 Water bodies

Waters are keyed to the world designer's rivers, lakes and coast (`fish.json waters`). One proposal: **stock ponds** at ranches and homesteads (bluegill, bass, catfish), which the world agent would place.

| Water | Type | Regions | World reference | Temp | Current m/s | Depth m |
|---|---|---|---|---|---|---|
| pickaxe_creek_upper | mountain_stream | HH | rivers.pickaxe_creek | cold | 1.2 | 0.3–1.5 |
| dawdle_river_upper | mountain_stream | HH BV | rivers.dawdle_river (above 300 m) | cold | 1.0 | 0.5–2.0 |
| dawdle_river_middle | slow_river | BV BL | rivers.dawdle_river (Dawdle Bend, Middling Ford) | warm | 0.6 | 0.5–4.0 |
| dawdle_river_lower | slow_river | GD | rivers.dawdle_river (below Grand Terminus) and west_pass | warm | 0.4 | 2.0–8.0 |
| shavings_river | river | WP BV | rivers.shavings_river | cold | 1.1 | 0.5–3.0 |
| holler_creek | creek | HK | rivers.holler_creek | cool | 0.6 | 0.3–3.5 |
| thistledown_creek | creek | BL | rivers.thistledown_creek | warm | 0.4 | 0.3–2.0 |
| sulk_river_pool | canyon_pool | SC | rivers.sulk_river (Sulk River Pool) | cool | 0.2 | 0.5–4.0 |
| bayou_lethargic | bayou_channel | MB | rivers.bayou_lethargic | warm | 0.1 | 1.0–3.0 |
| cypress_maze_channels | bayou_channel | MB | regions.cypress_maze | warm | 0.05 | 0.5–2.0 |
| lake_hush | glacial_lake | WP | lakes.lake_hush | cold | 0 | 1–18 |
| chilblain_tarn | alpine_tarn | HH | lakes.chilblain_tarn | cold | 0 | 1–22 |
| churn_lake | oxbow_lake | BV | lakes.churn_lake | warm | 0 | 0.5–9 |
| lake_murk | swamp_lake | MB | lakes.lake_murk | warm | 0 | 0.5–4 |
| delta_salt_marsh | salt_marsh | GD MB | regions.delta_marshes, regions.saltmarsh_fringe | warm | 0.3 | 0.2–2.0 |
| terminus_bay | bay | GD | coast.bay_name (Terminus Bay) | warm | 0.2 | 2–15 |
| gulf_shore | surf | HK GD MB | coast (Gulf of Ennui: Hickory Bluffs, Pinkie Point, saltmarsh fringe) | warm | 0.4 | 0.5–6 |
| stock_ponds | stock_pond | BV HK BL SC | PROPOSED: ranch and homestead ponds (world agent to place) | warm | 0 | 0.5–2.5 |

### h.2 Fish species (25)

Weights and lengths are typical catchable ranges (unverified at the extremes). Price is per kg, ★★ equivalent.

| id | Name | kg | cm | Regions | Waters | Bait | When | Habit | ¢/kg | Fight (strength, stamina s, jump) |
|---|---|---|---|---|---|---|---|---|---|---|
| cutthroat_trout | Cutthroat Trout | 0.3–2.5 | 25–55 | HH WP | pickaxe_creek_upper, dawdle_river_upper, shavings_river, lake_hush, chilblain_tarn | dry_fly, wet_fly, worm, grasshopper | dawn_dusk | holds behind rocks in current; rises to flies | 25 | 0.5, 20, 0.4 |
| rainbow_trout | Rainbow Trout | 0.3–3 | 25–60 | HH WP BV | dawdle_river_upper, shavings_river, pickaxe_creek_upper, lake_hush | wet_fly, dry_fly, worm, spinner, cricket | dawn_dusk | fast water; leaps when hooked | 25 | 0.6, 22, 0.7 |
| lake_trout | Lake Trout | 2–15 | 50–100 | HH WP | chilblain_tarn, lake_hush | spoon, minnow, cut_bait | day | deep and cold; comes shallow in autumn | 20 | 0.8, 35, 0.05 |
| arctic_grayling | Arctic Grayling | 0.3–1.2 | 25–45 | HH | chilblain_tarn, pickaxe_creek_upper | dry_fly, wet_fly | day | sail-like dorsal fin; rises to dry flies in the afternoon. Native in the Montana high country (the Territory's north edge). | 30 | 0.4, 15, 0.3 |
| gila_trout | Gila Trout | 0.2–1 | 20–40 | SC | sulk_river_pool | dry_fly, grasshopper, cricket | dawn_dusk | a desert trout in one canyon pool; spooks at shadows | 40 | 0.4, 14, 0.4 |
| roundtail_chub | Roundtail Chub | 0.3–1.5 | 25–45 | SC | sulk_river_pool | worm, grasshopper, wet_fly | day | schools in the pool tail | 8 | 0.4, 12, 0.1 |
| sonora_sucker | Sonora Sucker | 0.3–1.5 | 25–50 | SC | sulk_river_pool | dough_ball, worm | any | bottom feeder; ignores everything clever | 4 | 0.3, 10, 0.0 |
| desert_pupfish | Desert Pupfish | 0.005–0.02 | 3–6 | SC | sulk_river_pool | worm | day | tiny, shiny, territorial; males turn blue. Smallest catch in the game: sells for 1 cent, or keep it in a jar (keepsake). | 100 | 0.05, 2, 0.0 |
| smallmouth_bass | Smallmouth Bass | 0.4–3 | 25–55 | BV HK BL | holler_creek, dawdle_river_middle, thistledown_creek | crawfish, minnow, spinner, plug | day | rocky runs; leaps and head-shakes | 15 | 0.7, 22, 0.5 |
| largemouth_bass | Largemouth Bass | 0.5–5 | 30–65 | BV HK BL MB | churn_lake, lake_murk, bayou_lethargic, cypress_maze_channels, stock_ponds | frog, minnow, plug, spinner, worm | dawn_dusk | ambushes from weed beds and cypress knees | 15 | 0.7, 22, 0.4 |
| yellow_perch | Yellow Perch | 0.1–0.6 | 15–30 | WP BV | churn_lake, lake_hush | worm, minnow, cricket | day | schools near the bottom; bites all day | 10 | 0.25, 8, 0.0 |
| northern_pike | Northern Pike | 1–10 | 45–110 | WP BV | churn_lake, lake_hush | spoon, minnow, frog, plug | day | lies in weeds like a log; explosive strike. Bites through gut leaders 30% of the time unless a wire leader is fitted. | 12 | 0.9, 25, 0.2 |
| bluegill | Bluegill | 0.1–0.5 | 12–25 | BV HK BL MB SC | churn_lake, stock_ponds, lake_murk, holler_creek, thistledown_creek | worm, cricket, dough_ball, wet_fly | day | everywhere; the first fish every child catches. In the Scorch only in ranch stock ponds. | 8 | 0.3, 8, 0.0 |
| channel_catfish | Channel Catfish | 0.5–7 | 30–75 | BV HK BL MB | dawdle_river_middle, thistledown_creek, holler_creek, bayou_lethargic, stock_ponds, churn_lake | stink_bait, cut_bait, worm, chicken_liver | night | night feeder; bites on still bait on the bottom | 12 | 0.7, 25, 0.0 |
| blue_catfish | Blue Catfish | 2–40 | 50–130 | BV BL GD MB | dawdle_river_middle, dawdle_river_lower, bayou_lethargic | cut_bait, stink_bait, chicken_liver | night | big rivers, deep holes | 10 | 1.0, 45, 0.0 |
| flathead_catfish | Flathead Catfish | 1–30 | 40–120 | BV HK BL | holler_creek, dawdle_river_middle, thistledown_creek | minnow, crawfish, live_bait | night | takes only live bait; lives under one log for years | 12 | 1.0, 40, 0.0 |
| common_carp | Common Carp | 1–12 | 40–90 | BV BL | churn_lake, dawdle_river_middle, stock_ponds | dough_ball, corn, worm | any | introduced and stocked in the 1880s; suspicious of everything. Low price: 'Nobody in Grand Terminus admits to eating carp.' | 3 | 0.8, 30, 0.05 |
| alligator_gar | Alligator Gar | 5–60 | 100–220 | GD MB | lake_murk, bayou_lethargic, dawdle_river_lower | cut_bait, live_bait | any | rolls at the surface to gulp air; armoured scales. Its scales were used as arrowheads (true). Crafting: gar-scale broadheads. | 6 | 1.1, 50, 0.3 |
| bowfin | Bowfin | 1–4 | 45–80 | MB | lake_murk, cypress_maze_channels, bayou_lethargic | minnow, cut_bait, frog | dawn_dusk | gulps air; survives in mud; never gives up | 4 | 0.9, 30, 0.2 |
| paddlefish | Paddlefish | 5–30 | 100–180 | BV BL | dawdle_river_middle | snag_rig_hooks | day | filter feeder: never takes bait; caught only by snagging in spring runs. Roe sold as 'Territory caviar' in Grand Terminus (Cover: Cash can tell it from Russian). | 10 | 1.0, 40, 0.1 |
| red_drum | Red Drum | 1–20 | 40–110 | HK GD MB | delta_salt_marsh, terminus_bay, gulf_shore | shrimp, crab, cut_bait, spoon | dawn_dusk | tails up in the shallows; one black spot by the tail | 15 | 0.9, 35, 0.05 |
| spotted_seatrout | Speckled Trout | 0.5–3.5 | 30–65 | GD MB | delta_salt_marsh, terminus_bay | shrimp, minnow, spoon | night | grass flats at night under lights | 18 | 0.5, 18, 0.2 |
| sheepshead | Sheepshead | 1–4 | 30–60 | HK GD MB | terminus_bay, gulf_shore, delta_salt_marsh | crab, shrimp | day | around pilings and oyster beds; has human-like teeth. Landed sheepshead grin at you. Horses refuse to look at them. | 12 | 0.6, 20, 0.0 |
| black_sea_bass | Black Sea Bass | 0.5–3 | 25–55 | HK GD | gulf_shore | cut_bait, shrimp, crab | day | rocky bottoms under the bluffs | 15 | 0.6, 18, 0.0 |
| tarpon | Tarpon | 15–80 | 120–220 | GD MB | gulf_shore, terminus_bay | minnow, shrimp, spoon | dawn_dusk | silver king of the passes; leaps 3 m when hooked. Sport fish of 1890s tourists; sells for little, photographs for a lot (Polish +2 with a studio photograph in Grand Terminus). | 3 | 1.2, 60, 0.9 |

Shellfish are caught in traps or by hand, not with a rod, and are bait and food rather than species with AI: crawfish (2 c, Crawfish Flats ×3), blue crab (4 c; the world table's 50 per km² blue crabs are here), oyster (1 c, gathered at low tide, 1% pearl).

### h.3 Tackle

| Rod | Price | Line strength | Cast max | Flex τ | Reel | Notes |
|---|---|---|---|---|---|---|
| Cane Pole | 25 c | 0.6 | 6 m | 0.35 s | no | No reel: line length fixed at 6 m; landing a fish means walking backward. Snaps the pole (not the line) at max tension: comic crack. |
| Handline | 10 c | 0.5 | 10 m | 0.1 s | no | Hand-over-hand retrieve; no flex: tension spikes hard. |
| Split-Bamboo Fly Rod | $8.00 | 0.7 | 20 m | 0.45 s | yes | Fly line cast (false-cast rhythm, section h.5). Cover: a fine rod is an upper-class item. |
| Telescoping Steel Casting Rod | $5.00 | 1.0 | 25 m | 0.25 s | yes | Steel rods were new in the late 1880s. |
| Heavy Ash Rod and Multiplier | $9.00 | 1.5 | 18 m | 0.3 s | yes | For catfish, gar and tarpon. |
| Trotline | 60 c | 1.3 | 0 m | 0.05 s | no | Set across a channel with 10 hooks; check after 2+ game hours (section h.7). |
| Jug Line | 15 c | 0.9 | 0 m | 0.05 s | no | A jug floats off when a fish takes it; chase it in a boat or on foot in shallows. |
| Snag Rig | $1.20 | 1.3 | 22 m | 0.3 s | yes | Paddlefish only. |

Lines: horsehair (5 c, strength ×0.8), silk (50 c, ×1.0), wire leader (20 c, stops pike and gar biting through; pike bite through gut 30% of the time). Floats: cork (3 c), quill (5 c, shows nibbles at 15 m). Landing net 75 c (land fish over 2 kg without a tail-grab).

Baits and lures: Worms (1 c, dig at camp or any damp ground (3 s)); Crickets (1 c, forage in grass at night); Grasshoppers (1 c, forage in prairie by day); Minnows (2 c, minnow trap or general store); Crawfish (2 c, trap or hand (shellfish)); Cut Bait (1 c, any fish cut at the bank); Stink Bait (3 c, craft: meat_stringy + cheese, 1 game day in a jar); Dough Ball (1 c, general store or camp flour); Corn (1 c, general store); Chicken Liver (2 c, butcher); Frog (2 c, catch bullfrogs); Shrimp (2 c, Grand Terminus fish market); Crab (4 c, crab trap); Live Bait (sunfish) (2 c, a caught bluegill or perch under 0.3 kg); Dry Fly (10 c, tackle shop or tie at camp (feathers)); Wet Fly (10 c, tackle shop or tie); Streamer (12 c, tie); Spoon (15 c, tackle shop); Spinner (15 c, tackle shop); Wooden Plug (25 c, Grand Terminus tackle shop (rare; the newest thing)); Snag Hooks (10 c, tackle shop).

Period note: steel rods were new in the late 1880s, split-bamboo fly rods were the gentleman's tackle (a Cover-relevant upper-class item), spoons and spinners existed for decades, wooden plugs were brand new (rare in the Grand Terminus tackle shop only).

### h.4 Where fish are

Each world `fishing_spot` POI gets a featured list (`fish.json spots`). Bite rate at a cast position:

```
lambda_per_min = sum over fish species present in that water:
                 density (spot 1.0, elsewhere 0.4) x bait_match (preferred 1.0, other 0.15) x time_mult (dawn_dusk, night, day, any)
                 x weather_mult (overcast and light rain 1.2, storm 0.3, bright scorching noon 0.6) x season_mult x (1 - spot_pressure)
tuned so the mean wait is 20 to 90 real seconds; spot_pressure +0.1 per fish kept, half-life 1 game day
```

### h.5 The interaction: Give and Take

Designed around two continuous inputs that feel the same on mouse and gamepad: **reel** (an analogue hold) and **rod angle** (left-right). No button mashing, no prompts during the fight, no numbers on screen.

**1. Cast.** Hold Fire: the cast meter swings up over 1.2 s and back down if held (a pendulum, so overcharging is a timing skill). Release to cast up to 25 m (systems `cast_max_m`), scatter 1.5 m. A landing splash spooks fish within 3 m. **Fly cast** (fly rod): tap Fire on each of three swish beats 0.9 s apart (window 0.25 s); each good beat adds 6 m, to 20 m; a missed beat drops the fly short.

**2. Wait and tease.** The float bobs on its own; small reel taps twitch the bait 0.3 m. Each species prefers still bait (catfish, carp, suckers), twitching (bass, pike, perch) or a drift in current (trout), and lures need a retrieve. Nibbles (0 to 3, 0.2 s dips of the float) come before the take. Striking at a nibble spooks the fish half the time.

**3. Strike.** The float goes under: a 0.6 s window (systems `strike_window_s`). Mouse: right-click or a quick upward flick (over 300 px/s). Gamepad: RB or right stick flicked up. Lures: 0.5 s when the rod tip jerks during the retrieve.

**4. Fight.**

```
state: T line tension 0..1.2 (1.0 = line strength), F fish stamina 0..1, P fish pull 0..1.4 by behaviour,
       theta_f fish heading left/right, rod -1..1, reel 0..1, bow (held), D line out in metres

T_target = 0.55 x reel + 0.7 x P x fish.strength / (rod.line_strength x line.strength_mult) + 0.15 x side - 0.6 x bow
T       += (T_target - T) x (1 - exp(-dt / rod.flex_tau_s))          (rod flex smooths spikes: fly rod 0.45 s, handline 0.1 s)
side     = -rod x sign(theta_f)        (+1 = rod held against the fish's run: "steering"; -1 = following it)
F       -= dt / fish.stamina_s x (0.4 + T) x (1 + max(0, side))
D       -= dt x reel_speed x reel x (1 - 0.8 P);   if T > 0.95 the drag slips: D += dt x 1.5 x P
```

Fish behaviours, chosen by the fish's `fight` weights:

| Behaviour | P | Duration | What the player does |
|---|---|---|---|
| run | 1.0 | 2 to 5 s, heading changes | ease the reel, steer against it |
| sulk | 0.5 | 3 to 8 s, heading down | steady pressure; steering is weak |
| jump | 0.3 | 0.5 s tell (water bulge), 0.6 to 1.0 s airtime | **bow to the fish** (hold the bow input, the real fly-fisher's habit): F −0.08. Not bowing: T +0.5 spike and 40% hook thrown |
| dash | −0.3 | 1 to 2 s, at you | reel hard or the line goes slack |
| rest | 0.2 | 2 to 4 s | reel window |

**5. Land.** When D < 2 m and F < 0.25: Land prompt (lift under 2 kg; net or tail-grab above). At F ≥ 0.25 the fish bolts again.

**Fail states.** Line snap (T ≥ 1.0 for a cumulative 1.2 s, systems `snap_at_max_s`; the timer drains at 2× below 1.0): you lose hook and bait or lure; a legendary keeps your lure visibly in its lip. Hook thrown (T < 0.12 for 2.0 s, or an unbowed jump). Snag (the fish reaches a snag marker while T < 0.3 for 1.5 s; walk 6 m along the bank within 10 s to free it, or lose the line). Spook (noise within 10 m, a splash within 3 m, your shadow on clear water). The cane pole snaps the pole instead of the line (25 c; the crack is the joke).

**Inputs.**

| | Mouse and keyboard | Gamepad |
|---|---|---|
| reel | hold LMB (0.15 s ramp to full) or Space | RT (analogue) |
| rod angle | mouse X (clamped) or A / D | left stick X |
| bow | hold RMB during a jump | hold LT |
| land | E | A |
| feedback | a bent-rod silhouette at the screen edge whose bend is T (red above 0.9); line hum rising 200 to 900 Hz with T | the same, plus rumble: low motor = T, high motor pulses on behaviour changes |

Assists (accessibility): auto-bow, fish speed ×0.75, snap time ×1.5. Systems' 75% minigame speed option also applies.

**Why it works with both devices.** Both inputs are held and analogue, so a mouse player feels the line in the wrist and a gamepad player in the triggers; steering against the run is a direction, not a timing; the only timed input (the bow) has a 0.5 s visible tell.

### h.6 Legendary fish

The world designer placed seven (one per region except Big Lonesome); this adds an eighth there.

| Legend | Base | Water / POI | Size | Rule | Reward |
|---|---|---|---|---|---|
| **Old Glacier** (Hollerhorn Mountains) | lake_trout | chilblain_tarn / chilblain_tarn | 28 kg, 130 cm | *"Bites only when the tarn is frozen. Has been frozen into the ice cave wall twice and waved both times."* Catchable only through the ice (winter, tarn frozen): cut a hole (hatchet, 6 s). Line strength x0.8 (cold line). | $25.00 trophy; mounted on the camp wall: gang members tell lies about it |
| **The Hushed One** (The Whisperpines) | cutthroat_trout | shavings_river / shavings_rapids_pool | 6 kg, 75 cm | *"Trout bite best when nobody speaks. This one bites only when nobody has spoken for a very long time."* Bites only after 5 real minutes in which the player has not spoken (Palaver), whistled, fired or galloped within 200 m. Any noise resets the timer. | $20.00 trophy; Splinter's library (silent reading room) displays it; a quiet-hooves horseshoe pad (horse noise radius x0.7) |
| **The Magistrate** (Buttermilk Valley) | blue_catfish | dawdle_river_middle / dawdle_bend | 52 kg, 150 cm | *"Wears a wig of river weed and rules on every bait. Overrules most."* Rejects the first three different baits offered (each visible as a nudge and a slow head-shake). Accepts the fourth distinct bait type if it is one of its preferred baits; otherwise the session ends ('Case dismissed'). | $30.00 trophy; a weed wig (cosmetic hat) and a gavel-shaped bone |
| **The Old Reverend** (Hickory Hollows) | flathead_catfish | holler_creek / catfish_pool | 38 kg, 125 cm | *"Only rises on Sunday morning while the church bell at Second Thoughts rings. Never misses a service."* Bites only on Sundays between 09:00 and 11:00 game time, live bait only. | $25.00 trophy; the preacher asks to borrow it for a sermon on patience (Decency +1) |
| **The Last Trout** (The Scorch) | gila_trout | sulk_river_pool / sulk_river_pool | 2.5 kg, 55 cm | *"The only fish in the Scorch, and insufferable about it. Turns its nose up at every fly but one."* Takes only a hand-tied fly made from a roadrunner feather (craft at camp: feathers from a roadrunner + thread). Spooks if anyone else is within 30 m ('no audience'). | $20.00 trophy; the fly-tying vice (craft any fly; fly prices halved) |
| **The Murk Monarch** (Mudcat Bayou) | alligator_gar | lake_murk / lake_murk_deep | 120 kg, 260 cm | *"Wears a crown of water hyacinth. Gators make way for it. So do the gator's lawyers."* Requires a heavy rig (steel rod or trotline) and a whole fish over 2 kg as bait; appears only at night with no moon. | $35.00 trophy; gar-scale broadheads (craft): bleed x1.25 |
| **The Pearl King** (The Gilded Delta) | red_drum | delta_salt_marsh / oyster_beds | 30 kg, 130 cm | *"A red drum with a pearl the size of a cherry stuck in its gill plate. The Exposition has offered a prize. Nobody has collected."* Tails in the oyster beds at low tide (tide from weather.json day cycle: low tide 2 game h either side of 06:00 and 18:00). Crab bait only. | $30.00 trophy; the Pearl ($60 at a Grand Terminus jeweller; signet-credit bait for systems) |
| **The Surveyor** (Big Lonesome) | paddlefish | dawdle_river_middle / middling_ford | 45 kg, 200 cm | *"Has been measuring the Dawdle with its nose since before the railroad. Its figures disagree with the H.T.'s."* Snag rig only, spring only, at Middling Ford when a train crosses the Dawdle bridge (it surfaces to object). | $25.00 trophy; a surveyor's chain (keepsake); the roe: 'Territory caviar' $20 |

### h.7 Passive fishing

Trotlines (10 hooks across a channel) and jug lines are set and checked like traps (f.): closed-form catch at check time after at least 2 game hours; jug lines float off when a fish takes one, which you then chase. Mossback, the legendary turtle, is caught on a trotline and then fought with Give and Take using the trotline's line strength 1.3.

### h.8 Selling and eating

Price = weight_kg × price per kg × 1.3 if landed cleanly (no net slip, fight under 50% of the fish's stamina time); fish market and butcher 100%, general store 70%. Cooked fish Fed = 10 + 10 × kg, capped at 50. The first gutting is a systems `squeamish` slip opportunity. Fishing pays $10 to $25 per real hour (systems 11.3): it is a relaxing activity, a companion activity, and the way to bait two legendaries.

---

## i. Foraging

Forty plants, fungi and found materials (`plants.json`). Gathering is a 1.2 s tap (harmless, per systems prompt rules); nodes respawn deterministically per node and game day; out of season a node shows only the bare plant. Effects are hooks into systems (Fed, tonics, Grime, Polish) and horses (feed, calm, treats). The Keeper's Eye highlights forage at 6 m.

| id | Name | Kind | Regions | Where | Season | Uses | Effect | Price | Respawn d | Blocky look |
|---|---|---|---|---|---|---|---|---|---|---|
| glacier_lily | Glacier Lily | plant | HH | meadows above 900 m near snow patches | spring, summer | cook, tonic, sell | bulb: Fed +10; tonic ingredient (stamina) | 4 c | 3 | stem 0.04 x 0.25 x 0.04; 3 petal boxes 0.06 x 0.02 x 0.03 swept back; stem #5a7a3a, petal #f2d23a |
| mountain_mint | Mountain Mint | plant | HH WP | creek sides | spring, summer, autumn | tonic, cook | chewed: cancels the wrong-outfit cold penalty for 1 game hour (systems hook) | 3 c | 2 | 3 stacked 0.15 m cubes, top one smaller; leaf #6a9a5a, flower #c9b8e0 |
| wild_onion | Wild Onion | plant | HH WP BL | meadows, open slopes | spring, summer | cook | recipe booster: meat + onion = Fed +15 extra | 1 c | 2 | 5 thin blades 0.02 x 0.3 x 0.02 and a pink 0.06 cube ball on top; blade #6a8a4a, flower #d99ac2 |
| juniper_berries | Juniper Berries | plant | HH SC | dry slopes, pass scrub | autumn, winter | cook, craft, sell | flavours meat (Fed +5); moonshine botanicals (Hickory stills buy them) | 3 c | 4 | squat 0.8 m cone of 3 stacked boxes; blue 0.03 m berry cubes; leaf #4a6a5a, berry #5a6a9a |
| huckleberry | Huckleberry | plant | HH WP | forest understory, clearcuts | summer, autumn | cook, horse, sell | snack Fed +12; horse treat (hunger +10, stamina +15); bears love it (bear spawn x2 within 100 m in late summer) | 3 c | 2 | 0.7 m bush: 4 green cubes; 8 dark purple 0.03 m berries; leaf #3e6a3a, berry #3a2a5a |
| chanterelle | Chanterelle | fungus | WP | under old conifers after rain | summer, autumn | cook, sell | Fed +15 cooked; grand hotels pay double (Cover: Cash pronounces it correctly, a Minor slip if gang present) (Spawns x3 for 2 game days after rain.) | 8 c | 3 | funnel: inverted 0.08 m stepped prism, stem 0.03 m; cap #e6a63a, stem #efc96a |
| birch_sap | Birch Sap | found | WP | paper birch at lake edges (tap with a knife, 4 s, collect next game day) | spring | tonic, cook, sell | drink: stamina regen +15% for 10 game min (The world table lists birch sap; world vegetation has no birch: world agent to add paper birch near Lake Hush (mismatch).) | 5 c | 7 | a 0.05 m spile box on a white trunk and a tin cup 0.08 m; bark #efece4, tin #9a9ea6 |
| morel | Morel | fungus | WP HK | burned ground and old orchards, spring | spring | cook, sell | Fed +15; sells high in Grand Terminus (Spawns x4 on burned cells (fire link).) | 25 c | 5 | honeycomb cap: 0.05 x 0.09 x 0.05 box with 2 notched rings, stem 0.03; cap #8a6a44, stem #e6dcc4 |
| pine_pitch | Pine Pitch | found | HH WP | wounded conifers and stumps | any | craft | torches and fire arrows (gunplay fire arrow input 'pitch') | 2 c | 3 | amber 0.08 m cube stuck to bark; pitch #d99a2a |
| apple | Apple | plant | BV | orchards and estate gardens | summer, autumn | cook, horse, sell | snack Fed +10; horse feed apple/carrot row (horse doc) (Picking from an owned orchard in view of the farmer is petty theft (systems).) | 1 c | 1 | 0.08 m red cube with a 0.02 brown stem; fruit #c9402e, leaf #4a7a3a |
| peach | Peach | plant | BV | orchards | summer | cook, horse, sell | snack Fed +12 | 2 c | 1 | 0.08 m orange-pink cube with a darker face; fruit #f0a070, blush #d9604a |
| chamomile | Chamomile | plant | BV | field margins, hedgerows | spring, summer | horse, tonic, sell | feed to the horse: fear decay x1.5 for 10 game min (calms horses, world table) | 2 c | 2 | 6 white 0.04 m cubes with yellow centres on 0.15 m stems; petal #f2efe6, centre #e6c03a, stem #6a8a4a |
| rosehip | Rosehip | plant | WP BV | hedgerows | autumn, winter | tonic, cook, sell | tonic: Health regen +10% for 10 game min | 2 c | 3 | thorny 0.9 m bush, red 0.04 m oval boxes; leaf #4a6a3a, hip #c9382a |
| hickory_nut | Hickory Nut | plant | HK | under shagbark hickories | autumn | cook, sell | snack Fed +8; squirrels spawn x1.5 nearby in autumn | 1 c | 2 | 0.04 m pale green cube with a brown inner cube when split; husk #8a9a5a, nut #a88a5a |
| pawpaw | Pawpaw | plant | HK | creek bottoms under hardwoods | autumn | cook, sell | Fed +15; smells like a banana that went to church | 3 c | 3 | 0.12 x 0.07 x 0.07 green-yellow box; fruit #a8b84a |
| ginseng | Ginseng | plant | HK | north-facing slopes in deep hollows | summer, autumn | sell, tonic | sells high ($1.50 a root); fine tonic ingredient (1893 dried ginseng sold for several dollars a pound (UNVERIFIED exact price). Diggers guard patches (encounter hook).) | $1.50 | 10 | 0.4 m stem with 3 five-leaf whorls (flat boxes) and a cluster of red 0.02 m berries; leaf #3e6a3a, berry #c9302a |
| ramps | Ramps | plant | HK | moist hardwood slopes | spring | cook, sell | recipe booster (as wild onion, +20); eating them raw: NPCs within 3 m step back (Grime-like smell, 1 game hour) | 2 c | 4 | 2 broad flat leaves 0.05 x 0.2 x 0.005, red stem; leaf #4a8a4a, stem #a83a4a |
| sassafras_root | Sassafras Root | plant | HK MB | forest edges | any | tonic, cook, sell | tea: stamina regen +10%; root beer at camp (Spirits +2) | 3 c | 4 | 0.6 m stick with mitten-shaped leaf boxes; leaf #6a9a4a, bark #8a6a4a |
| blackberry | Blackberry | plant | BV HK MB | thickets and fencerows | summer | cook, horse, sell | snack Fed +10; brambles: bramble cuts on horses (horse doc) | 2 c | 2 | 1 m bramble: 5 cubes, thorny edges; black 0.03 m berries; leaf #3a5a32, berry #2a1e2a |
| purple_coneflower | Purple Coneflower | plant | BL | tallgrass | summer | tonic, sell | tonic: Health regen +20% for 10 game min (world table: health regen) | 3 c | 3 | 0.5 m stem, purple petal ring of 8 boxes, orange cone cube; petal #a85a9a, cone #c9702a |
| wild_sunflower_seed | Wild Sunflower Seed | plant | BV BL | prairie and roadsides | summer, autumn | horse, cook, sell | horse treat (stamina +30; world table) | 1 c | 2 | 1.6 m stalk, 0.25 m flat yellow disc with brown centre; petal #e6c03a, centre #5a3a1e, stem #6a8a3a |
| prairie_sage | Prairie Sage | plant | BL | dry prairie | any | tonic, craft | burned at camp: predators avoid camp radius +10 m; smudge removes skunk smell (Grime -40) | 1 c | 2 | silver-grey 0.4 m mound of 4 cubes; leaf #a8b0a0 |
| wild_plum | Wild Plum | plant | HK BL | thickets in draws | summer | cook, horse, sell | Fed +10 | 2 c | 2 | 0.05 m red-purple cube on a thorny 2 m thicket; fruit #8a2a4a, leaf #4a7a3a |
| buffalo_chip | Buffalo Chip | found | BL | where bison graze | any | craft | campfire fuel where there is no wood (lights instantly, burns 1 game hour); the cook is unimpressed (Real prairie fuel. Picking one up in view of a gang member: Hunch -1 (Cash is clearly common now).) | 0 c | 1 | 0.25 x 0.04 x 0.25 brown slab, slightly domed; chip #6a5a3a |
| prickly_pear_fruit | Prickly Pear Fruit | plant | SC | on prickly pear pads | summer, autumn | cook, tonic, sell | Fed +10; stamina regen +10% (world table: stamina); handling without gloves: 1 damage | 2 c | 3 | 0.06 m magenta cubes on the top edge of green paddle boxes; fruit #b8306a, pad #6a9a4a |
| desert_sage | Desert Sage | plant | SC | washes and benches | any | tonic, sell | tonic: Health +20 over 20 s (world table: health) | 2 c | 3 | pale blue-grey mound, 0.5 m; leaf #9aa8a8 |
| creosote_resin | Creosote Resin | found | SC | creosote bushes | any | craft, tonic, sell | smells of rain; poultice: snakebite cure (player); craft: waterproofing | 3 c | 3 | 1.2 m spindly bush of thin vertical sticks with tiny olive cubes; leaf #6a7a3a, stem #5a4a3a |
| mesquite_beans | Mesquite Beans | plant | BL SC | washes | summer | horse, cook | horse feed (hunger +25); flour | 1 c | 2 | hanging 0.2 x 0.02 x 0.02 tan pods on a 3 m tree; pod #d9b87a |
| yucca_root | Yucca Root | plant | SC | rocky slopes | any | craft, sell | soap: a river wash with yucca soap sets Grime to 0 and Polish +2 (systems) | 3 c | 5 | 12 spiky blades 0.03 x 0.6 radiating; a tall white flower stalk in spring; blade #7a9a6a, flower #f2efe0 |
| pinyon_nuts | Pinyon Nuts | plant | SC | pass scrub pinyon trees | autumn | cook, sell | snack Fed +8; sells to Grand Terminus confectioners | 4 c | 4 | 0.08 m brown stepped cone on a short round pine; cone #8a6a3a, tree #4a6a4a |
| salt_crust | Salt Crust | found | SC | Sulky Flats playa | any | craft, sell, horse | cures meat (no effect on value: no spoilage) - sells; horse salt lick (bond +1 once per game day) | 2 c | 1 | 0.3 x 0.03 x 0.3 white slab with cracked edges; salt #f2f0ea |
| swamp_bay_leaf | Swamp Bay Leaf | plant | MB | swamp edges | any | cook, sell | recipe booster: stew Fed +15 | 1 c | 2 | 1.5 m bush, long leaf slabs; leaf #3e6a4a |
| hanging_moss | Hanging Moss | plant | GD MB | cypress and live oak branches | any | craft, horse, sell | bedroll stuffing (Rested +1 game h; world table); comes with chiggers: Grime +5 | 1 c | 1 | grey-green 0.1 x 0.6 x 0.02 slabs hanging in clusters; moss #9aa892 |
| gator_tongue_fern | Gator-Tongue Fern | plant | MB | wet shade | spring, summer, autumn | tonic, craft | rubbed on: mosquito swarms ignore you for 1 game hour (world table) | 2 c | 2 | 5 long tongue-shaped slabs 0.06 x 0.4 arching, with a darker midrib; leaf #4a8a5a, rib #2e5a3a |
| muscadine | Muscadine Grape | plant | HK MB | vines on swamp edges | autumn | cook, sell, craft | snack Fed +10; ferment at camp: muscadine wine (Spirits +3) | 2 c | 3 | dark 0.03 m purple cubes in clusters on a twisting vine; grape #4a2a4a, leaf #4a7a3a |
| oyster_pearl | Oyster Pearl | found | GD | inside gathered oysters (1%) | any | sell | valuable: $8 to $60 by size (From fish.json shellfish oyster.) | $8.00 | 0 | 0.015 m white cube with one bevelled edge (a pearl); pearl #f2efe8 |
| cattail_root | Cattail Root | plant | WP BV GD MB | marsh edges | any | cook, craft | Fed +8; fluff is tinder; leaves weave into a fish creel (+5 fish stack) | 1 c | 2 | 1.8 m blade cluster with a brown 0.04 x 0.2 cylinder-ish box head; leaf #6a8a4a, head #6a4a2a |
| magnolia_blossom | Magnolia Blossom | plant | GD | magnolia trees in estates and parks | spring, summer | craft, sell | buttonhole: Polish +2 for 1 game day; perfume ingredient (sells to Grand Terminus perfumers) (Wearing one at camp: Hunch +1 (too fancy).) | 5 c | 3 | 6 cream 0.1 m petal slabs in a cup; petal #f2ece0, centre #c9a86a |
| shed_antler | Shed Antler | found | HH WP BV | winter ranges in spring | spring | craft, sell | knife handles and buttons; sells as antlers_small | 40 c | 14 | a single beam of 3 boxes with 2 tines, bleached; antler #e6dcc8 |
| owl_pellet | Owl Pellet | found | all | under owl roosts | any | sell | the Exposition's natural history professor pays 10 cents each and wants to talk about it (Finding 10: the professor names a beetle after Cash (newspaper: Trail +3).) | 10 c | 3 | grey 0.05 x 0.03 x 0.03 box with a tiny white bone sliver; pellet #8a8680, bone #efe9dc |

---

## j. Ranch and livestock work

### j.1 Herding (flight zone and point of balance)

Real stockmanship, as rules. Every herd animal has a **flight zone** radius r_f (range cattle 10 m, dairy 4, sheep 8, goats 5, pigs 3, poultry 2) and a **point of balance** at its shoulder.

```
pressure source  = rider, dog or person inside r_f
moves forward    if the source is behind the point of balance (more than 90 deg from the animal's heading)
turns away       if the source is ahead of it
speed            = v_walk x clamp(2 x (r_f - d) / r_f, 0, 1)   (trot when the source trots inside r_f)
heading          = away from pressure, blended with boids cohesion (12 m) and the leader's heading (weight 0.5)
leaders          = 10% of the herd (front); drag = slowest 10%
strays           = 0.002 per s per animal unpressured for 30 s; wanders to grass or water; lost beyond 300 m from the herd
stampede risk    = 0.2 per s while a rider gallops inside r_f of 3 or more animals
```

Working the edge of the flight zone at a walk moves a herd at a walk. The night herd beds down; a rider humming (the Hum emote) halves stampede chance from thunder, which is both real cowboy practice and a chance for Cash to hum something from the opera.

### j.2 Cattle drives and sheep

Drives are jobs (systems or story): deliver N head from A to B; the HUD shows a head count only. Two open-range herds per game week move along the Adequate trail (spawn_tables `open_range_herd`). Sheep need a dog: the herding dog is a pressure source with r_f ×1.3 and takes four commands from one radial (go by: circle left; away: circle right; walk up; lie down). Sheep follow the leader off any edge, capped by the 3 m fall rule (they bounce and complain).

### j.3 Stampedes

| Trigger | Condition |
|---|---|
| gunshot | within 60 m (livestock habituation 0.4 applies) |
| thunder | storm block, 5% per strike within 2 km, unless bedded and hummed to |
| train horn | within 60 m |
| predator | a charge at the herd |
| fire | within 150 m |
| rider | galloping inside the flight zone (j.1) |
| tornado, Big Brenda | always |

The herd runs at run speed (cattle 10 m/s, bison 15) along a smoothed heading (turn rate 15°/s) for 20 to 40 s or 300 to 600 m, then mills and settles over 20 to 40 s. **Trample**: anything in the path takes 40 damage and a 1.5 s knockdown (player; NPCs 60 and a ragdoll); horses take the horse doc's stampede fear (+35 within 25 m). The herd parts around solid objects at least 1.5 m tall: a wagon, a boulder or a big tree is a safe island. **Turning a stampede**: ride alongside the leaders within 8 m for 3 s and they turn 30° away from you; three turns the same way make them **mill** (circle and stop within 20 s). This is the classic way and it is the only skill the player needs.

### j.4 Rustling

Livestock carry a brand (ranch id). Driving branded animals off their range without a job is the systems crime `rustling` per head (witness rules as systems). The Double Negative Ranch (world POI with a shop) has a brand artist who "corrects" brands for $2 a head (hook). The Adequate stockyard buys cattle at $14 a head and sheep at $3 (hooks; real 1893 prices were in this range, unverified). The systems ambient encounter `rustlers` uses these rules.

### j.5 Dogs (yes, you can pet the dog)

**Every dog in the game can be petted.** Tap Interact within 2.5 m (petting is harmless, so it is a tap under the systems prompt rules); keep holding to keep petting:

| Time petting | What happens |
|---|---|
| 0 s | Cash crouches, scratches behind the ears; the tail wag rate doubles |
| 2 s | the dog leans into it; a happy groan |
| 4 s | the dog rolls over; a second tap gives a belly rub |
| any | each dog has a favourite spot (ears, chin, chest, belly) found by the first full pet; the favourite gives a sneeze of joy |

Reward: Nerve +3, once per dog per 10 game minutes (systems Nerve hook). A camp dog petted daily follows more eagerly (it points game without being asked). Guard dogs at homesteads bark until the player crouches and offers jerky, then accept petting. **Plunkett bloodhounds** (systems encounter "The Dogs") can be petted: three seconds of petting and the hound sits down and refuses to track for 60 s, which is a real escape option and the sort of thing the agency's training manual does not cover.

The camp dog: follows when invited (Palaver at camp), points at huntables, retrieves birds within 40 m, barks at predators within 50 m and at Plunkett agents within 40 m (camp lookout hook). Dogs never die from stray fire in camp: they flee and come back.

### j.6 Cats

Pet success 60%; on a fail the cat swats (1 damage, deadpan, no prompt). Cats ignore commands. Town cats keep rats down (rat density ×0.7 within 30 m of a cat). The camp cat arrives at Spirits ≥ 60, sleeps on whatever the player last put down (usually the saddle), and is the secret weapon against Alderman Whiskers.

### j.7 The camp chicken

One named hen per camp (proposed name: Mrs Featherstonehaugh, pronounced "Fanshaw"; Cash named her and will not say why; the story agent may rename). She lays one egg per game day (tap to collect, Fed +15 cooked; up to 3 accumulate, then she sits on them and dares you), follows the player around camp, kills snakes and scorpions that wander in (chickens really do), and squawks when a stranger comes within 40 m of camp (lookout hook). A fox raid on her is a camp event; she usually wins.

### j.8 Milking and eggs (decision)

Eggs yes: one tap per day, no penalty for ignoring them, and the chicken is the joke. **Milking no**: it would be a 6 s chore that produces a resource nobody needs, with no comic payoff a goose cannot do better. Dairy cows exist for herding, cowbells and staring at the player as if he forgot something.

### j.9 Pests with comic potential

Goats eat one non-weapon item left on the ground per game hour (hats first). Domestic geese attack anyone within 6 m of the flock (3 damage a bite; the world treats it as a grizzly). Raccoons open satchels left on the ground and wash what they steal. Rats in grain stores, docks and rail yards. Crows remember a face that shot at them for 3 game days and alarm-call at it. Prairie dog burrows are visible horse hazards. Mosquito swarms in the bayou. Scorpions in boots left outside at camp (Scorch). Skunks.

---

## k. Dangerous encounters and fairness

### k.1 Warnings

Every dangerous animal gives at least two of: a sound, a pose and a horse tell, before it can hurt you.

| Species | Damage, reach | Pin | Tell (sound and pose) | Context | Horse tell |
|---|---|---|---|---|---|
| Elk | 35, 1.8 m | - | bugle, head toss, antlers lowered 1.2 s | rut only | ears pin at 30 m (fear model) |
| Bison | 60, 2.0 m | - | head low, tail straight up, snorts 1.5 s | charges horses | ears pin at 30 m (fear model) |
| Bighorn Sheep | 20, 1.2 m | - | rears and drops 1.0 s | rams only | ears pin at 30 m (fear model) |
| Mountain Goat | 15, 1.0 m | - | head down, side-on stance 1.0 s | on ledges | ears pin at 30 m (fear model) |
| Javelina | 10, 0.8 m | - | tooth clacking 1.0 s | squads; poor eyesight | ears pin at 30 m (fear model) |
| Feral Hog | 30, 1.2 m | - | three grunts and pawing 1.2 s | charges in straight lines (45°/s turn) | ears pin at 30 m (fear model) |
| Grizzly Bear | 45, 1.8 m | 2.5 s | huff, jaw-pop, ground slap 1.0–2.5 s; may stand up to look | bluff 60%: stops 2–6 m short | ears pin at 30 m (fear model) |
| Black Bear | 30, 1.5 m | 1.5 s | huff and jaw-pop 1.0 s | usually bluffs and climbs away | ears pin at 30 m (fear model) |
| Cougar | 35, 1.5 m | 2.0 s | tail twitch and crouch, hiss at 20–30 m 1.5 s before the pounce | visible in the last 15 m; dusk/night only for player stalks | ears pin at 30 m (fear model) |
| Gray Wolf | 12, 1.2 m | - | howl first; growl and head-low 0.8 s before a bite | pack of 4+ only, at night, far from fire | ears pin at 30 m (fear model) |
| Coyote | 6, 1.0 m | - | yip and stiff tail 0.6 s | only cornered or defending pups | ears pin at 30 m (fear model) |
| Wolverine | 14, 0.9 m | - | chitter rising 0.7 s |  | ears pin at 30 m (fear model) |
| American Alligator | 50, 2.0 m | 2.5 s | eyes sink 0.8 s before a lunge; hiss and gape 1.0 s on land | only within 4 m of water | ears pin at 30 m (fear model) |
| Striped Skunk | 0, 4.0 m | - | stamps, tail raised, turns its back 2 s | spray cone 4 m | ears pin at 30 m (fear model) |
| Canada Goose | 3, 0.8 m | - | hiss, neck low and forward 1.0 s | within 12 m of goslings | ears pin at 30 m (fear model) |
| Mute Swan | 8, 1.2 m | - | hiss, wings raised 1.0 s | within 25 m of the nest | ears pin at 30 m (fear model) |
| Western Diamondback Rattlesnake | 10, 0.6 m | - | rattle 3 s (Morse for Sir Rattlesworth) | strikes only if you stay | ears pin at 30 m (fear model) |
| Copperhead | 8, 0.4 m | - | freezes; pale band pattern on a forest-floor tile; strike tell 0.6 s | only if stepped near | ears pin at 30 m (fear model) |
| Cottonmouth | 9, 0.5 m | - | white gape 1.5 s |  | ears pin at 30 m (fear model) |
| Alligator Snapping Turtle | 25, 0.5 m | - | mouth open, red tongue lure 1 s | reach 0.5 m | ears pin at 30 m (fear model) |
| Bark Scorpion | 5, 0.1 m | - | tail raised 0.6 s | boots at camp | ears pin at 30 m (fear model) |
| Longhorn Cattle | 40, 2.0 m | - | pawing, head swinging 1.5 s | bulls and cows with calves | ears pin at 30 m (fear model) |
| Goat | 4, 0.8 m | - | bleat and backing up 1.0 s | from behind only | ears pin at 30 m (fear model) |
| Domestic Goose | 3, 0.8 m | - | hiss and wing-spread 1.0 s | within 6 m of the flock; same music sting as a grizzly | ears pin at 30 m (fear model) |
| Dog | 8, 1.0 m | - | growl, raised hackles 1.0 s | guard dogs only; jerky fixes it | ears pin at 30 m (fear model) |
| Mule | 25, 1.5 m | - | ears pinned, hind foot cocked 0.8 s | from behind only | ears pin at 30 m (fear model) |

Visible hazards (the horse doc's fairness rule F3 applies to animals too): snakes on trails are high-contrast against the ground, coil and rattle; copperheads, which freeze rather than rattle, only spawn on forest-floor tiles where a 0.25 m pale band marks their pattern; prairie dog burrows have a mound 0.4 m wide.

### k.2 The predator director

```
unprovoked attack initiations on the player: at most 1 per 6 real minutes (provoked = the player shot, approached within FID, or stood over a kill)
cougar stalking the player: only at dusk or night, only a lone rider or walker, only after 2 real minutes in its range, and it is announced:
    horse ears pin and a hiss at 20 to 30 m, 1.5 s before the pounce; the cougar is visible in the last 15 m
wolves at night: only a pack of 4+, only when the pack's hunger > 0.8, only beyond 300 m from a campfire; the howl comes first
gators: only within 4 m of the water's edge; the eyes sink 0.8 s before the lunge
grizzly: charges only when surprised within 25 m, near cubs, on a carcass, or shot
```

### k.3 Escape options

| Option | Works on | Does not work on |
|---|---|---|
| back away at a walk, facing it | bears, moose-sized bruisers, hogs, javelinas, geese (aggression −10 per s) | cougars that have committed |
| climb (ladder, rock over 3 m, roof) | grizzly, hogs, javelinas, wolves, gators | black bears and cougars (they climb) |
| water deeper than 1.2 m | wolves, hogs, javelinas | gators (obviously), bears (they swim) |
| horse at canter or faster | almost everything gives up at 150 m | pronghorn (not dangerous anyway), cougar bursts in the first 40 m |
| fire (lantern thrown, torch, firebomb) | everything except legendaries | |
| noise (shout) | coyotes, black bears, javelinas, cougars at a distance | grizzlies (it makes them come), geese (it makes them louder) |
| Lie Still emote (play dead) | grizzly bluff charges if unprovoked (the real advice) | black bear, cougar, wolves |

### k.4 Mauling

Animal attacks use the attack blocks in `species.json` (damage, reach, cooldown, pin). No single animal hit exceeds 149 damage to the player (gunplay's no-one-shot rule); the biggest are Big Brenda's charge (96) and Old Lady Snapjaw's bite (80), and the biggest ordinary one is a bison charge (60).

**Pinned** (grizzly, black bear, cougar, gator): the player is held for `pin_s` (1.5 to 2.5 s), takes the bite again at the end if not free. Escapes:

- **Shove**: a closing ring on screen; press Interact when it aligns (window 0.25 s); each success cuts 0.8 s from the pin.
- **Sidearm**: a drawn sidearm fires while pinned at spread ×2.
- **Help**: a companion's shot, the horse's back kick (horse doc d.4: 40 damage), or the camp dog biting the animal's leg free the player at once.

At HP 0 the systems Knocked Flat rules apply, with a nature line on the card ("He was bested by a goose. The goose has been informed." / "The bear has your hat. The bear looks better in it."). Nothing else is lost.

### k.5 Horse reactions

Horses react through their own fear model (horses d.4), fed by c.7's event mapping. Horses kick predators within 2 m when fear is under 80. A horse fleeing a predator with no rider runs 60 to 120 m and grazes; the whistle still works. A predator that has a horse in reach targets the horse only if the horse is unridden and alone.

### k.6 Animals in gunfights

A gunfight flags its area `combat_active`: wildlife within 300 m flees or hides, so animals do not wander in. Animals that are already present take part as hazards: a stampede through a shootout, a bear who comes to see the noise and does not take sides, geese that defend their pond against everyone. Shooting a dangerous animal off an NPC (a bear on a lawman) is a systems Decency deed hook (`saved_from_animal`, +3 proposed). Livestock caught in crossfire are a systems property-damage matter (`livestock_killing`). Horses are gunplay's and the horse doc's.

---

## l. Weather and sky

### l.1 Decisions

| Decision | Value | Why |
|---|---|---|
| Day length | **48 real minutes per game day** (0.5 game min per real s; dawn about 05:30, dusk about 19:30 in spring) | Adopted from systems 1.1 so NPC schedules, lighting and nature share one clock. Long enough that dawn and dusk hunting windows last 4 to 6 real minutes; short enough that a 2-hour session sees two sunrises. |
| Seasons | **Yes, compressed: 14 game days per season, a 56-day year (about 45 real hours)** starting in spring (systems calendar 1893-04-03) | A full playthrough sees roughly one year: autumn rut and colours, winter snow and frozen tarns, spring leks and migrations. Real-length seasons would show one season per playthrough; no seasons would waste half the roster's behaviours and two legendary fish. The story can pin a season per chapter. **Open question for systems and story**: the displayed calendar should show the season and weekday rather than day-of-month, so the compression is not visible. |
| Moon | 8 game-day cycle, one phase per game day | Every phase is seen weekly; full-moon nights (wolves, glowing scorpions, the Murk Monarch's absence) recur often enough to plan around. |
| Weather block | 2 game hours (the world table's unit), 20-minute blends | 12 weather decisions per game day; changes are visible but not twitchy. |

Sunrise and sunset by season (game hours): spring 05:30 and 19:30 (systems' values), summer 04:48 and 20:18, autumn 06:00 and 18:42, winter 06:42 and 17:30. Twilight 60 game minutes. Sun at about 38° N: noon elevation 75° summer, 52° spring, 48° autumn, 28° winter; it rises in the east (+X), passes south (+Z) and sets west.

### l.2 Regional weather

States: clear, cloudy, overcast, fog, rain, storm, snow, blizzard, dust_storm, supercell, scorching, muggy. Annual targets per region (percent of 2-hour blocks), compared with the world table. World "cloudy" is split into cloudy and overcast; world "special" becomes blizzard (Hollerhorn), supercell plus dust storm (Big Lonesome), scorching heat haze plus dust storm (Scorch) and muggy (Mudcat). Delta coal smog is a time overlay, not a state.

| Region | clear | cloudy | overcast | fog | rain | storm | snow | blizzard | dust_storm | supercell | scorching | muggy | world.json (clear / cloudy / rain / storm / fog / snow / special) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Hollerhorn Mountains | 25 | 12 | 8 | 10 | 5 | 5 | 30 | 5 |  |  |  |  | 25 / 20 / 5 / 5 / 10 / 30 / 5 (blizzard (sight 30 m, cold damage)) |
| The Whisperpines | 28 | 15 | 10 | 14 | 23 | 5 | 5 |  |  |  |  |  | 30 / 25 / 25 / 5 / 15 / 0 / 0  |
| Buttermilk Valley | 43 | 15 | 10 | 5 | 15 | 10 | 2 |  |  |  |  |  | 45 / 25 / 15 / 10 / 5 / 0 / 0  |
| Hickory Hollows | 29 | 15 | 10 | 15 | 24 | 5 | 2 |  |  |  |  |  | 30 / 25 / 25 / 5 / 15 / 0 / 0  |
| Big Lonesome | 42 | 12 | 8 |  | 10 | 10 | 4 |  | 8 | 6 |  |  | 45 / 20 / 10 / 10 / 0 / 0 / 15 (supercell with 1% tornado event; dust storm in late summer) |
| The Gilded Delta | 30 | 18 | 12 | 15 | 20 | 5 |  |  |  |  |  |  | 30 / 30 / 20 / 5 / 15 / 0 / 0 (coal smog over the city after 21:00) |
| Mudcat Bayou | 20 | 12 | 8 | 15 | 25 | 10 |  |  |  |  |  | 10 | 20 / 20 / 25 / 10 / 15 / 0 / 10 (muggy (black powder misfire 3%, stamina regen -20%)) |
| The Scorch | 55 | 9 | 6 |  | 3 | 7 |  |  | 6 |  | 14 |  | 55 / 15 / 3 / 7 / 0 / 0 / 20 (dust devils and heat shimmer; flash flood in Mild Peril Canyon during storms) |

**Deliberate differences from the world table** (warned, not failed, by the check script): winter snow is added where the world's own climate means it should fall: The Whisperpines (winter mean −2 °C; 5% of blocks a year, all in winter), Big Lonesome (−4 °C; 4%), Buttermilk Valley (1 °C; 2%) and Hickory Hollows (2 °C; 2%). The world agent may accept or veto these.

Seasonal stationary distributions (percent; the transition matrices that produce them are in `weather.json`):

| Region | Season | clear | cloudy | overcast | fog | rain | storm | snow | blizzard | dust_storm | supercell | scorching | muggy |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Hollerhorn Mountains | spring | 23.3 | 11.9 | 8.2 | 10.3 | 6.3 | 5.5 | 32.2 | 2.3 |  |  |  |  |
| Hollerhorn Mountains | summer | 42.5 | 17.0 | 9.2 | 9.8 | 6.9 | 11.4 | 3.2 |  |  |  |  |  |
| Hollerhorn Mountains | autumn | 22.7 | 11.6 | 8.4 | 13.4 | 4.9 | 2.4 | 33.7 | 2.9 |  |  |  |  |
| Hollerhorn Mountains | winter | 11.4 | 7.5 | 6.2 | 6.5 | 1.9 | 0.7 | 51.0 | 14.8 |  |  |  |  |
| The Whisperpines | spring | 26.5 | 14.3 | 9.5 | 13.4 | 28.9 | 6.2 | 1.0 |  |  |  |  |  |
| The Whisperpines | summer | 35.3 | 15.0 | 7.7 | 9.3 | 23.2 | 9.5 |  |  |  |  |  |  |
| The Whisperpines | autumn | 27.6 | 14.9 | 10.4 | 18.6 | 24.2 | 2.9 | 1.5 |  |  |  |  |  |
| The Whisperpines | winter | 22.6 | 15.8 | 12.4 | 14.7 | 15.6 | 1.4 | 17.5 |  |  |  |  |  |
| Buttermilk Valley | spring | 40.4 | 14.0 | 9.2 | 4.6 | 18.7 | 13.0 | 0.2 |  |  |  |  |  |
| Buttermilk Valley | summer | 47.4 | 12.8 | 6.5 | 2.8 | 13.2 | 17.3 |  |  |  |  |  |  |
| Buttermilk Valley | autumn | 44.3 | 15.3 | 10.5 | 6.7 | 16.5 | 6.2 | 0.4 |  |  |  |  |  |
| Buttermilk Valley | winter | 39.9 | 17.9 | 13.8 | 5.9 | 11.7 | 3.5 | 7.5 |  |  |  |  |  |
| Hickory Hollows | spring | 26.9 | 13.9 | 9.2 | 13.9 | 29.7 | 6.2 | 0.2 |  |  |  |  |  |
| Hickory Hollows | summer | 35.6 | 14.4 | 7.4 | 9.6 | 23.6 | 9.3 |  |  |  |  |  |  |
| Hickory Hollows | autumn | 28.0 | 14.5 | 10.0 | 19.3 | 24.9 | 2.8 | 0.4 |  |  |  |  |  |
| Hickory Hollows | winter | 25.5 | 17.1 | 13.3 | 17.1 | 17.8 | 1.6 | 7.5 |  |  |  |  |  |
| Big Lonesome | spring | 39.5 | 11.1 | 7.2 |  | 12.4 | 13.4 | 0.7 |  | 4.7 | 11.0 |  |  |
| Big Lonesome | summer | 42.0 | 9.2 | 4.7 |  | 8.0 | 16.2 |  |  | 10.9 | 9.0 |  |  |
| Big Lonesome | autumn | 44.0 | 12.3 | 8.4 |  | 11.2 | 6.5 | 1.0 |  | 13.4 | 3.2 |  |  |
| Big Lonesome | winter | 42.4 | 15.4 | 11.8 |  | 8.4 | 3.9 | 14.3 |  | 3.0 | 0.8 |  |  |
| The Gilded Delta | spring | 27.7 | 16.6 | 10.9 | 13.8 | 24.6 | 6.2 |  |  |  |  |  |  |
| The Gilded Delta | summer | 36.2 | 17.0 | 8.7 | 9.4 | 19.4 | 9.3 |  |  |  |  |  |  |
| The Gilded Delta | autumn | 28.6 | 17.1 | 11.8 | 19.0 | 20.5 | 2.8 |  |  |  |  |  |  |
| The Gilded Delta | winter | 27.4 | 21.2 | 16.5 | 17.7 | 15.4 | 1.7 |  |  |  |  |  |  |
| Mudcat Bayou | spring | 18.2 | 10.7 | 6.9 | 13.1 | 30.2 | 13.0 |  |  |  |  |  | 7.9 |
| Mudcat Bayou | summer | 20.3 | 9.3 | 4.7 | 7.7 | 20.4 | 16.5 |  |  |  |  |  | 21.1 |
| Mudcat Bayou | autumn | 19.9 | 11.7 | 7.9 | 19.2 | 26.7 | 6.3 |  |  |  |  |  | 8.2 |
| Mudcat Bayou | winter | 21.5 | 16.3 | 12.5 | 20.1 | 22.7 | 4.2 |  |  |  |  |  | 2.8 |
| The Scorch | spring | 55.5 | 8.7 | 5.6 |  | 2.5 | 10.5 |  |  | 4.0 |  | 13.2 |  |
| The Scorch | summer | 44.9 | 5.5 | 2.8 |  | 4.5 | 9.6 |  |  | 7.1 |  | 25.6 |  |
| The Scorch | autumn | 55.6 | 8.7 | 5.8 |  | 2.4 | 4.6 |  |  | 10.2 |  | 12.6 |  |
| The Scorch | winter | 64.0 | 13.0 | 9.8 |  | 2.6 | 3.3 |  |  | 2.7 |  | 4.5 |  |

### l.3 Transitions (deterministic Markov chains)

Per region and season, a chain over the states present. Built by **Metropolis-Hastings on an adjacency graph**: from state i each neighbour j is proposed with probability 1/D (D = the largest degree in that region's graph), accepted with min(1, q_j / q_i), then blended with laziness 0.3. This guarantees (a) the long-run share of each state is exactly the target q, (b) weather only steps between neighbouring states (clear → cloudy → overcast → rain → storm, never clear → blizzard), and (c) rare violent states end quickly while common calm ones persist. Mean residence: clear 8 to 40 game hours, storms 4 to 9, blizzards about 14, dust storms about 8.

Adjacency: clear–cloudy, clear–fog, clear–scorching, clear–muggy, clear–dust_storm; cloudy–overcast, cloudy–fog, cloudy–dust_storm, cloudy–supercell, cloudy–muggy, cloudy–storm, cloudy–snow; overcast–rain, overcast–snow, overcast–fog, overcast–storm; rain–storm, rain–fog, rain–snow; storm–supercell, storm–muggy; snow–blizzard.

**Determinism**: `block = floor(world_time_gm / 120)`; `state(region, block)` is the chain folded from block 0 (start: clear) using `rng('weather', world_seed, region_id, block)` for each step, with the season's matrix for that block. Checkpoints every 120 blocks (10 game days) are cached, so any time is at most 120 cheap steps away; a time skip just steps forward. Story overrides are an overlay and never advance or reseed the chain. Regions blend at borders over the world's `border_blend_m` (250 m): visibility, sky and precipitation lerp; gameplay effects use the region the player stands in.

### l.4 Wind and temperature

- **Wind**: speed uniform in the state's range per block, direction = the region's prevailing wind (westerly 270°; Delta onshore 135° from 09:00 to 18:00 and offshore 315° at night; Mudcat 160°; Scorch 250°) ± 60° per block. Capped at 8 m/s (gunplay B.4 `WIND_BASE_MAX_MPS`); gust and local factors are gunplay's. Readable from smoke, grass sway (amplitude 0.03 × wind), dust and hats blowing off at 7 m/s (gunplay). It drives the scent cone (c.2).
- **Temperature**: `T = T_season + A × cos(2π (hour − 15) / 24) + state offset − 6.5 × (elevation − reference) / 1000`, with the world table's summer and winter means, a diurnal amplitude by climate band (4 to 9 °C) and state offsets (scorching +6, blizzard −10). Bands: freezing < −5, cold < 5, cool < 14, mild < 22, warm < 30, hot < 37, scorching above. Systems' wrong-outfit rule reads the band (no temperature damage: systems 2.2).

### l.5 Effects

| State | Visibility m | Sound × | Wind m/s | Temp °C | Wetness /h | Snow m/h | Tracks × | Fire × | Animal activity × | NPC | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| clear | 3000 | 1.0 | 0–4 | +1 | -0.1 | 0 | 1.0 | 1.2 | 1.0 | normal routines | Blue sky, a few block clouds. |
| cloudy | 2500 | 1.0 | 1–5 | -1 | -0.06 | 0 | 1.0 | 1.0 | 1.0 | normal routines |  |
| overcast | 1800 | 1.0 | 2–6 | -2 | -0.03 | 0 | 1.0 | 0.9 | 0.9 | laundry taken in |  |
| fog | 60 | 1.1 | 0–1.5 | -1 | +0.02 | 0 | 1.0 | 0.8 | 1.0 | lanterns lit at noon; foghorn in Terminus Bay every 30 s; stagecoaches at walk | Valley and sea fog; animals see as badly as you (grazer flight distance x0.7). |
| rain | 500 | 0.7 | 2–7 | -3 | +0.25 | 0 | 0.25 | 0.3 | 0.8 | porches fill; umbrellas (Delta upper class); field hands keep working at 0.5 |  |
| storm | 300 | 0.5 | 5–8 | -5 | +0.5 | 0 | 0.1 | 0.3 | 0.4 | everyone indoors; horses in barns; saloons full | Thunderstorm. Lightning on dry grass in Big Lonesome: 3% chance per strike within 1 km to start a grass fire. |
| snow | 250 | 0.8 | 1–5 | -6 | +0 | 0.04 | 2.0 | 0.1 | 0.7 | Pickaxe shovels paths; footsteps muffled (player noise x0.6) |  |
| blizzard | 30 | 0.4 | 6–8 | -10 | +0 | 0.12 | 0.2 | 0.05 | 0.15 | indoors; stagecoaches cancelled; roads empty | World table: sight 30 m. Systems cut cold damage; here the cost is visibility and horse footing. |
| dust_storm | 40 | 0.6 | 7–8 | +2 | -0.3 | 0 | 0.1 | 0.8 | 0.2 | every NPC raises a bandana: recognition x0.3 for everyone (systems law hook) | Gunplay condition drain 'sandstorm -1/min' applies. |
| supercell | 400 | 0.5 | 6–8 | -6 | +0.4 | 0 | 0.1 | 0.3 | 0.3 | storm cellars; church bell rings warning | World table: 1% tornado event (per 2 h block of supercell). |
| scorching | 2500 | 1.0 | 1–5 | +6 | -0.3 | 0 | 0.8 | 1.6 | 0.4 | siesta 12:00 to 15:00 in Scorch towns | Heat haze state (world 'special'). Horse desert-heat stamina x1.3 applies (horse doc). |
| muggy | 1500 | 1.0 | 0–2 | +3 | +0.02 | 0 | 1.0 | 0.7 | 0.8 | porch sitting, fanning | World table: black-powder misfire 3% and stamina regen -20% (gunplay and systems own those numbers; nature raises the flag). |

- **Visibility** limits the render fog and every perception system (systems sight, animal sight).
- **Sound** multiplies hearing for animals (c.2) and NPCs; snow also cuts the player's footstep noise ×0.6.
- **Tracks**: life multiplier (e.2).
- **Fire**: multiplier on systems' fire spread; lightning on dry grass in Big Lonesome and the Scorch: 3% per strike within 1 km to start a grass fire.
- **Footing** (horse surface names): ground wetness w rises with rain (+0.25 per game hour, storm +0.5) and dries at 0.08 per hour (Scorch 0.3, sun ×1.5) and feeds the horse doc's wetness rule (speed × (1 − 0.15 w), grip × (1 − 0.4 w)); w > 0.7 on dirt makes "mud (shallow)", w > 0.9 in the bayou and delta lowlands "mud (deep)". Snow accumulates (snow 0.04 m per game hour, blizzard 0.12) where T < 2 °C and melts at 0.004 m per hour per °C: "snow under 0.2 m", then "snow 0.2 to 0.5 m". Chilblain Tarn and Lake Hush freeze after 2 days of mean below −3 °C: "ice" (walkable, and Old Glacier's season).
- **Animals**: activity multipliers (c.6) and spawn multipliers (d.2).
- **NPC routines** (systems hooks in each state's `npc`): rain sends 60% to porches, storms 90% indoors, blizzards close roads and cancel stagecoaches, dust storms make **every NPC raise a bandana** (recognition ×0.3 for everyone: a systems law hook and a gift to outlaws), fog lights lanterns at noon and starts the Terminus foghorn, scorching brings a siesta 12:00 to 15:00 in Scorch towns.
- **Gunplay**: dust storms apply gunplay's sandstorm condition drain; rain applies its wet-grip rules; muggy raises the world table's black-powder misfire flag (gunplay owns the number).

### l.6 Events

| Event | Regions | When | Effect |
|---|---|---|---|
| dust_devil | BL SC | scorching or clear, 11:00 to 17:00, summer | horse spook +20 R 15 (horse doc); hats lifted; tracks erased in path |
| flash_flood | SC | storm block in the Scorch; chance 0.25 per block | water rises 1.5 m over 60 s in the canyon floor for 1 game hour |
| tornado | BL | supercell; chance 0.01 per block | a 30 m funnel of grey cubes crossing 2 km at 12 m/s; ragdolls props; animals stampede (world table) |
| grass_fire | BL SC | lightning strike on dry grass (wetness < 0.2); 0.03 per strike | fire front 0.5 m/s downwind; all animals flee 150 m; bison stampede |
| aurora | HH | clear winter night; 0.03 per night | green and violet ribbons of thin boxes across the north sky; NPCs stop and look |
| spadefoot_emergence | SC | first storm night of a season | spadefoot_toad x500 per km2 within 200 m of water; bleating chorus |
| grasshopper_swarm | BL | summer, clear, after 5 dry game days | a 300 m cloud of olive cubes moving 4 m/s; eats crops, laundry and hats; birds feast (crow, hawk x3) (Rocky Mountain locust (fading by 1893; extinct 1902)) |
| coal_smog | GD | 21:00 to 06:00 any state | visibility 300 m, fog colour #6a6258, sound x0.9 (world table special) |
| dawn_mist | HH WP HK MB | 05:00 to 09:30 on days whose 04:00 block is not storm/blizzard; {'hollerhorn_mountains': 0.4, 'the_whisperpines': 0.6, 'hickory_hollows': 0.7, 'mudcat_bayou': 0.6} per day | ground fog 3 m deep in valleys, visibility 80 m below 3 m, burns off by 10:00 (Hickory: world 'burns off by 10:00') |
| sea_fog | GD | dusk; 0.3 per day | fog state forced for 2 blocks from 18:00 (world: sea fog rolls in at dusk) |

### l.7 What the renderer must show (flat-shaded, blocky)

Each state has `render` values in `weather.json`: sky zenith and horizon colours, sun intensity, ambient intensity, fog colour and far distance, cloud cover and colour, precipitation and extras. Rules for the blocky look:

- **Sky**: a vertical two-colour gradient on a dome, keyed by sun elevation (keyframes: −18°, −6°, 0°, 10°, 40°) and then tinted toward the state's colours by cloud cover. Region light tint multiplies (Hollerhorn blue-white, Buttermilk butter-yellow, Scorch red-gold, Mudcat green murk), matching the world table's light notes.
- **Sun and moon**: flat squares, not discs. The moon's phase is a lit sub-rectangle. Stars: 600 single-pixel points on clear nights.
- **Clouds**: flat-bottomed stacks of 3 to 6 white boxes at 600 to 1,200 m, count = cover × 40 within 3 km, drifting with the wind. Storm clouds are taller and darker; the supercell is a 2 km-wide dark stack with a green tint.
- **Rain**: thin vertical boxes (0.01 × 0.25 m) streaking at 9 m/s, slanted by wind, with tiny box splashes; puddles are flat darker quads on road ruts. **Snow**: 0.04 m cubes drifting at 1.2 m/s; snow cover paints the top faces of terrain, rocks and roofs white (#f2f5f7) with depth. **Dust**: tan cubes moving sideways; fog colour #c8935a. **Hail**: white 0.03 m cubes that bounce once.
- **Fog**: exponential distance fog in the state's colour; dawn mist is a height fog (3 m deep in valleys).
- **Lightning**: one full-screen ambient flash ×3 for 0.08 s, then a jagged chain of thin boxes for 0.3 s; thunder at the light-delay.
- **Heat haze**: a vertical sine offset (0.4 m, 2 Hz) on terrain beyond 300 m; dust devils as spinning stacks of tan cubes 40 m tall.
- **Wetness**: terrain and figure colours darken ×0.75 at full wetness.
- **Seasons**: grass and leaf palettes per season (`weather.json seasons.visual`): autumn deciduous trees turn orange, red and gold; winter drops the snow line 250 m.

---

## m. Ambient life and sound

Ambient life is the visual layer that keeps the liveliness floor (a.) without AI cost: instanced or particle creatures, including the species cut from the AI roster. Sound is synthesised in WebAudio from the recipes in `ambient.json` (oscillators, white, pink and brown noise buffers, biquad filters, gain envelopes, delays and gunplay's regional reverbs). At most 12 ambient voices play at once; beds crossfade over 4 s; weather beds duck the rest by 6 dB; ambient emitters are placed procedurally around the listener at each recipe's distance range, toward matching habitat when known.

Time bands: dawn = sunrise − 60 to sunrise + 90 game minutes; dusk = sunset ± 60; day and night between.

| Region | Dawn | Day | Dusk | Night | Visual life |
|---|---|---|---|---|---|
| Hollerhorn Mountains | wind_over_rock, creek_roar, elk_bugle [autumn], grouse_drum [spring] | wind_over_rock, creek_roar, marmot_whistle [spring/summer], pika_eep [spring/summer/autumn], eagle_chirp, goat_bell, distant_dynamite, stamp_mill | wind_over_rock, creek_roar, elk_bugle [autumn] | wind_over_rock, creek_roar, wolf_howl, owl_hoot | pika; marmot sentries; butterflies over alpine flowers (summer); ravens on thermals |
| The Whisperpines | wind_in_needles, creek, songbird_dawn, grouse_drum [spring], elk_bugle [autumn] | wind_in_needles, creek, distant_axe, saw_whine, woodpecker_drum | wind_in_needles, creek, elk_bugle [autumn] | wind_in_needles, creek, owl_hoot, wolf_howl, crickets [summer] | pileated woodpecker on snags; chipmunks; fireflies (no: west of their range; use moths at lanterns); Canada lynx tracks only (the lynx itself is a rare sighting: no AI) |
| Buttermilk Valley | wind_bed, dove_coo, songbird_dawn | wind_bed, church_bell, cowbell, cattle_low, windmill_creak, brass_band, goose_honk, dove_coo, crow_caw | wind_bed, cattle_low, windmill_creak, goose_honk, frog_chorus [spring/summer] | wind_bed, crickets [spring/summer/autumn], frog_chorus [spring/summer] | butterflies and bees over clover; swallows over fields; fireflies on summer nights; barn owls in barns |
| Hickory Hollows | wind_bed, creek, turkey_gobble [spring], songbird_dawn | wind_bed, creek, cicadas [summer], distant_dynamite, squirrel_chatter, woodpecker_drum | wind_bed, creek, banjo_drift | wind_bed, creek, katydids [summer], banjo_drift, hound_baying, owl_hoot | fireflies (summer nights, 0.04 m yellow cubes blinking 0.5 s every 3 to 6 s); hellbender under creek rocks (pickable keepsake); box turtles on paths; bats at dusk |
| Big Lonesome | wind_in_grass, meadowlark, train_whistle_far, prairie_chicken_boom [spring], dove_coo | wind_in_grass, meadowlark, cattle_low, train_whistle_far, hawk_scream | wind_in_grass, cattle_low, train_whistle_far, coyote_yips | wind_in_grass, train_whistle_far, coyote_yips, crickets [summer/autumn], wolf_howl | grasshoppers jumping from the path; swallows chasing them; burrowing owls at prairie dog towns; badger mounds |
| The Gilded Delta | surf, gull_laugh, foghorn, heron_croak | surf, gull_laugh, steam_whistle, foghorn, streetcar_bell, brass_band, yard_hammering | surf, gull_laugh, steam_whistle, foghorn, streetcar_bell, brass_band, heron_croak | surf, foghorn, frog_chorus [spring/summer] | laughing gulls everywhere (non-AI flocks; steal food from hands within 2 m); fiddler crabs on mud; muskrats in marsh channels; pigeons in the city; roseate spoonbills in the marshes (visual only) |
| Mudcat Bayou | frog_chorus, drip, heron_croak | insect_drone, drip | insect_drone, frog_chorus, drip, accordion_porch, gator_bellow [spring/summer], heron_croak, mosquito_whine | frog_chorus, drip, accordion_porch, katydids [summer], owl_hoot, mosquito_whine | dragonflies (blue 0.05 m crosses); fireflies; turtles sunning on logs; water snakes swimming (harmless); muskrats |
| The Scorch | wind_bed, train_whistle_far, canyon_echo_wind, dove_coo | wind_bed, heat_tick, cicadas [summer], hawk_scream, train_whistle_far, canyon_echo_wind | wind_bed, rattle [spring/summer/autumn], train_whistle_far, canyon_echo_wind, coyote_yips | wind_bed, rattle [spring/summer/autumn], train_whistle_far, canyon_echo_wind, coyote_yips, owl_hoot, spadefoot_bleat | horned lizards on rocks (pocketable keepsake); lizards scurrying; ravens; bats at dusk from canyon walls; tarantulas crossing roads in autumn |

**Recipe palette** (`ambient.json recipes`, synthesiser terms):

| Recipe | Synthesis | Pattern | Gain dB |
|---|---|---|---|
| wind_bed | pink noise -> lowpass 400 Hz (Q 0.7) -> gain LFO 0.08 Hz depth 6 dB; gusts from wind.gust(t) | continuous; cutoff 300 + 60 x wind_mps Hz | -24 |
| wind_over_rock | pink noise -> bandpass 900 Hz Q 4 + second bandpass 1400 Hz Q 6 -> slow pitch wander +-15% at 0.05 Hz | continuous above 800 m | -26 |
| wind_in_needles | white noise -> highpass 2 kHz -> lowpass 7 kHz -> AM 0.3 Hz depth 8 dB | continuous in forest | -28 |
| wind_in_grass | pink noise -> bandpass 1.2 kHz Q 1.5 -> AM by gust | continuous in grassland | -26 |
| creek | pink noise -> bandpass 1.5 kHz Q 2 -> AM random 6 to 12 Hz depth 4 dB; plus sparse sine blips 600 to 1200 Hz, 20 ms, 10 per s | loop at water within 60 m | -22 |
| creek_roar | brown + pink noise -> lowpass 2 kHz, slight flutter 8 Hz | loop near pickaxe_creek and upper dawdle | -18 |
| rain_bed | white noise -> bandpass 3 kHz Q 0.8 + grains: 2 to 8 ms clicks highpassed 4 kHz at 80 per s x intensity | weather rain/storm | -20 |
| thunder | brown noise burst 3 to 6 s -> lowpass 150 Hz -> AM 4 to 8 Hz decaying; near strikes add a 30 ms white crack | per lightning flash, delay = distance / 343 m/s | -8 |
| surf | pink noise -> lowpass 800 Hz -> envelope 6 to 9 s swells (attack 2 s, release 4 s) | coastal | -20 |
| drip | sine 1.6 to 2.4 kHz, 15 ms, pitch drop 30%, random 0.5 to 3 per s | bayou | -30 |
| frog_chorus | bullfrogs: sawtooth 90 to 110 Hz -> lowpass 300 Hz -> vibrato 6 Hz, 0.5 s 'jug-o-rum' x3; peepers: sine 2.8 kHz up-slur 10% in 0.1 s, many voices | dusk and night near water, density by bullfrog spawn | -22 |
| spadefoot_bleat | sawtooth 1.2 kHz -> bandpass -> 0.6 s bleat with AM 30 Hz | emergence nights | -24 |
| cicadas | white noise -> bandpass 4.5 kHz Q 8 -> AM 50 Hz; envelope swell 3 to 8 s, rise 2 s fall 3 s | hot afternoons (summer) | -24 |
| crickets | sine 4.5 kHz, 3 pulses at 30 Hz, repeat every 0.6 to 1.0 s; 4 to 12 voices detuned +-5% | night, warm seasons | -28 |
| katydids | white noise -> bandpass 6 kHz -> 'ka-ty-did' 3 grains 40 ms at 5 Hz | summer nights in Hickory and Mudcat | -28 |
| insect_drone | sawtooth 600 Hz + 610 Hz beating, lowpass 2 kHz, AM 0.2 Hz | Mudcat day | -30 |
| mosquito_whine | sawtooth 550 to 650 Hz with fast random pitch wander and doppler | inside a mosquito swarm | -26 |
| bee_hum | sawtooth 230 Hz + 460 Hz -> lowpass 1.5 kHz -> random pitch 5% | near hives | -22 |
| owl_hoot | sine 280 Hz -> 260 Hz glide, 'hoo h-hoo hoo hoo' at 0.4 / 0.15 / 0.4 / 0.4 s | night | -18 |
| coyote_yips | 2 to 5 voices: sine 600 -> 1400 Hz random glides, 80 to 300 ms yips, plus one howl | dusk and night | -16 |
| wolf_howl | sine 300 -> 500 Hz over 1 s, hold 2 s with vibrato 5 Hz, fall to 350 Hz; formant bandpass 800 Hz Q 2 | night; x2 at full moon | -14 |
| elk_bugle | sine 700 -> 1500 Hz over 1.5 s, hold 0.5 s, then 3 grunts (sawtooth 120 Hz, 0.2 s); add noise breath highpassed 3 kHz | autumn dawn and dusk | -14 |
| meadowlark | sine flute notes 2 to 4 kHz, 5 to 8 notes descending, 60 to 150 ms each, gentle vibrato | prairie mornings | -22 |
| hawk_scream | sawtooth 3 kHz -> 2 kHz over 1.2 s + white noise bandpassed 3 kHz (rasp) | day, open country | -18 |
| eagle_chirp | sine 2.5 kHz chips, 6 to 8 at 8 Hz | mountains | -22 |
| crow_caw | sawtooth 700 Hz -> bandpass 1.2 kHz Q 3, 0.3 s with pitch drop, x3 | day | -20 |
| turkey_gobble | sawtooth 400 Hz with AM 15 Hz, 0.8 s, pitch wobble | spring dawn; reply to loud sounds | -16 |
| prairie_chicken_boom | sine 300 Hz swell 1.5 s, slight 2nd harmonic | spring dawn at leks | -18 |
| grouse_drum | sine 40 Hz thumps (30 ms) accelerating from 1 per s to 20 per s over 8 s | spring dawn in forests | -18 |
| woodpecker_drum | noise clicks bandpassed 1.8 kHz, 15 to 20 per s for 2 s | forest day | -22 |
| marmot_whistle | sine 2.8 kHz, 0.3 s, sharp attack | Hollerhorn scree, on alert | -14 |
| pika_eep | sine 3.5 kHz chirp 60 ms | Hollerhorn scree | -24 |
| gull_laugh | sawtooth 1.1 kHz -> bandpass, 'ha-ha-ha' grains 120 ms descending | Delta all day | -20 |
| heron_croak | sawtooth 150 Hz rough (noise AM 40 Hz), 0.5 s | bayou dawn and dusk | -18 |
| goose_honk | sawtooth 350 Hz -> bandpass 900 Hz, 0.25 s honks in irregular groups | Buttermilk; migration overhead | -18 |
| gator_bellow | sine 25 to 60 Hz + brown noise rumble, 2 s, with water-dance spray of white noise grains | Mudcat spring evenings | -12 |
| rattle | white noise -> highpass 5 kHz -> AM 50 Hz (60 Hz when agitated) | on warning | -10 |
| dove_coo | sine 400 Hz with breath noise, 'coo-OO-oo-oo' 0.3/0.6/0.3/0.3 s | farm and desert mornings | -24 |
| songbird_dawn | 6 to 10 random sine-chirp voices 2 to 6 kHz, short trills | dawn in wooded regions | -24 |
| squirrel_chatter | noise clicks bandpassed 3 kHz at 12 per s for 1 s | Hickory day; on alert | -20 |
| cowbell | modal sines 540, 800, 1300 Hz, decay 0.6 s, random 0.3 to 2 s | near dairy herds | -22 |
| cattle_low | sawtooth 110 Hz -> lowpass 600 Hz, 1.5 s swell | near herds | -18 |
| goat_bell | modal sines 1200, 2100 Hz, decay 0.3 s | Hollerhorn goats | -24 |
| church_bell | modal sines 220, 440, 523, 660, 880 Hz, decay 4 s | Sundays 09:00 to 11:00 and noon (town) | -14 |
| windmill_creak | sawtooth 80 Hz with pitch wobble 0.5 Hz, filtered; rhythmic every 2.5 s | farms | -26 |
| distant_dynamite | brown noise burst 1.5 s lowpass 100 Hz + echo taps 0.4 / 0.9 s | mining hours 07:00 to 18:00, 1 per 3 to 8 game min | -14 |
| stamp_mill | sine 50 Hz thud 80 ms + noise click, 1.2 per s | near Pickaxe | -20 |
| distant_axe | noise click bandpass 1 kHz + sine 300 Hz knock, 1 per 1.5 s, sets of 6 to 12 | logging hours | -22 |
| saw_whine | sawtooth 1.1 kHz rising to 1.3 kHz over 4 s, AM 20 Hz, then stop | near Splinter | -22 |
| banjo_drift | plucked string (Karplus-Strong) 3-chord roll, 8 notes per s, 6 s phrases | Hickory evenings | -26 |
| hound_baying | sawtooth 450 Hz -> 380 Hz, 0.8 s, formant 900 Hz | Hickory night | -18 |
| accordion_porch | 2 detuned sawtooth reeds +-3 cents, simple waltz phrase | Mudcat evenings | -28 |
| train_whistle_far | 3 sines 440, 554, 659 Hz (A major chord) + breath noise, 2 s, through lowpass 1.5 kHz and long reverb | per train within 5 km | -16 |
| steam_whistle | 3 sines 349, 440, 523 Hz + noise, 1.5 s | Delta docks and yards | -16 |
| foghorn | sawtooth 110 Hz + 165 Hz, 3 s, lowpass 600 Hz | Delta fog, every 30 s | -12 |
| streetcar_bell | modal sines 1500, 2400 Hz, 2 dings | Grand Terminus | -20 |
| brass_band | 4 sawtooth voices through lowpass 2 kHz playing a march loop | Exposition days; estate Sundays | -24 |
| yard_hammering | metal modal hits 420/1130 Hz, irregular | Harrowgate Yards day | -22 |
| heat_tick | sparse dry clicks (rocks and creosote) 1 per 2 s, highpassed | Scorch midday | -30 |
| canyon_echo_wind | pink noise bandpass 600 Hz + 3 delay taps 0.3/0.6/0.9 s -6 dB each | slot canyon | -24 |

---

## n. Model recipes

Every species is generated in code from boxes (and the kit's prism and wedge where noted) with the parameters in `species.json` `model`. A modeller or a generator script needs nothing else. Conventions follow the kit: metres, Y up, the model's front is **−Z**, +X is its right, origin on the ground under the body centre. One PartBuilder per rigid part; moving parts (legs, neck, head, jaw, tail segments, wings, ears) are registered with their pivot at the joint. Colours are flat hex values in the dusty-toy range; markings are extra thin boxes (0.005 m proud of the surface) in the marking colour.

### n.1 Parameters (shared names)

| Param | Meaning |
|---|---|
| body [w, h, l] | main body box; centre at (0, body_y, 0) |
| body_y | height of the body centre above ground |
| neck {len, w, h, pitch_deg, segments} | from the body's front-top; negative pitch raises it forward |
| head [w, h, l], muzzle [w, h, l] | head at the neck tip; muzzle in front (−Z) and 15% lower |
| leg {len, w, segments, foot, colour, hind_scale, splay_deg} | legs from the body underside to the ground |
| tail {style, len, w, segments, pitch_deg} | styles: flag (flat box that lifts to vertical when alarmed), rope (thin chain), bushy (thick chain, ×1.6 width), tuft (rope with an end box ×2), stub, puff (a cube), paddle (flat wide box), curl (3 small boxes in a spiral: pig), curl_up (scorpion), taper (chain shrinking to `taper`), fan, long, short |
| ear {style, size [w, h, d]} | upright, round, floppy, tufted, none |
| horns {style, length, base_w, tines, spread, males_only, colour} | antler_branched (beam of 3 boxes rising back, tines as thin boxes every beam/tines, spread = tip-to-tip), antler_palmate (a flat slab palm with tine edge boxes), curl (5 boxes in a spiral around the ear, each 10% smaller, rotated 55°), spike (2 tapering boxes back-swept), prong (one box with a forward prong), sweep (bovine: out sideways then up; longhorn spread 1.8 m), tusk (from the muzzle, curving up) |
| beak {style, len, colour} | short (wedge), hooked (2 boxes, tip bent down), long_spear, spoon (flat box with a wider tip box), pouch (pelican: long flat box plus a pouch box), flat (duck and goose) |
| wing_folded [w, h, l], wingspan | folded wing box on each flank; open wings are 2 segments per side for raptor_bird, 1 otherwise |
| features | named extra parts: shoulder_hump, beard, bell_dewlap, cape_fur, dorsal_bristle, wattle, comb, tail_fan, neck_ruff, neck_sacs, topknot, long_tail, neck_ring, ear_tufts, facial_disc, rattle, shell_ridges, buck_teeth, udder, cowbell, yoke, wool_block, quill_coat, ruff |
| markings [{type, on, colour}] | patch, band, stripe, mask, spots, bib, rump_patch, dorsal_stripe, diamonds, bands, patches |
| variants | regional or breed recolours and scales |
| scale_variation | ±8% per individual; males of large mammals ×1.12 (`dimorphism`) |

Marking placements (`markings[].on`); each marking is one or more boxes 0.005 m proud of the named face, in the marking colour:

| on | Placement |
|---|---|
| body (spots, patches, diamonds) | seeded positions on both body sides: spots 8 to 12 boxes of 0.12 body.h; patches 4 to 6 boxes covering about 40% of each side; diamonds a row of 6 rotated-45° boxes along the back of each snake segment |
| hindquarters (rump_patch) | the rear face of the body box plus the rear 20% of each side, from 40% height up |
| tail_under, tail_top, tail_tip | underside, top face, or last 25% of the tail |
| throat, bib | lower front of the neck, 40% of its length / front of the chest |
| muzzle (band, mask) | a ring around the muzzle box / the front face of the head and muzzle |
| face (mask) | the front face of the head between the eyes and the muzzle |
| neck_front, neck_front_2 | two bands across the neck front at 30% and 60% of its length |
| neck_ring, neck_collar | a thin ring around the neck at its base |
| head_top, head_crest | a stripe along the head top / a crest box at the back of the head |
| cheek | each side of the head, lower half |
| flank (stripe) | a stripe along each side at 60% height, 70% of the body length |
| back_double | two stripes along the top of the body, 0.2 body.w apart, continuing onto the tail |
| dorsal_stripe | one stripe along the spine |
| wing_speculum | a patch on the rear third of the folded wing |
| mouth_inside | the inner faces of the open jaw (cottonmouth gape) |
| tail (bands) | alternating bands on the last 30% of a snake or the tail chain |

### n.2 Body plans

**quadruped_ungulate**. Parts: body, chest(optional hump), neck, head, muzzle, ear x2, leg x4 (upper, lower, hoof), tail, horns/antlers.

Body box centred at (0, body_y, 0), long axis Z, front at -Z. Legs: 4 columns at x = +-0.38 body.w, z = +-0.38 body.l, from y = leg.len down to 0; upper 0.5, lower 0.38, hoof 0.12 of leg.len; hoof box 1.2x leg.w. Neck: box from the front-top corner of the body (z = -0.45 body.l, y = body_y + 0.35 body.h), pitched by neck.pitch_deg (negative = raised forward). Head at the neck end, muzzle in front of head (-Z), lower by 0.15 head.h. Ears on head top corners, angled out 25 deg. Tail at rear-top, pitched down.

**quadruped_predator**. Parts: body, neck, head, muzzle, ear x2, leg x4 (upper, lower+paw), tail chain.

As ungulate but neck short and nearly horizontal, legs at x = +-0.35 body.w, z = +-0.4 body.l, two segments (0.55 / 0.45). Tail chain of tail.segments boxes, each 1/segments of tail.len, 0.8x width per segment, pitch rising by tail.pitch_deg spread across segments. Bears: hump box (0.8 body.w, 0.35 body.h, 0.3 body.l) on the front-top.

**quadruped_small**. Parts: body, head, ear x2, leg x4 (single blocks), tail.

Body box at body_y; head box overlapping the front by 20%; ears on head top. Legs single blocks at corners; hind legs leg.hind_scale longer for hoppers. Tail at rear.

**quadruped_low**. Parts: body, head, snout, leg x4 splayed, tail chain (tapering), scutes (gators).

Body low (belly 0.3 H off the ground at walk, flat on the ground when resting). Legs splay out at splay_deg from the body sides. Tail chain tapers by 'taper' across segments. Gator snout is a long flat box; jaw hinge at head rear (opens 35 deg).

**turtle**. Parts: shell base box, shell top box, head, neck, leg x4, tail.

Shell = body box plus a smaller top box. Head on a neck that extends 0 to neck.len (retracts fully when threatened).

**biped_bird**. Parts: body, neck, head, beak, leg x2 (thigh, shank), wing x2 folded, tail (short/fan/long), features: wattle, comb, beard, topknot.

Body tilted 15 deg nose-up at rest. Legs under the body centre at x = +-0.2 body.w. Neck rises from the front-top. Tail fan: 7 thin boxes in a semicircle when displayed.

**long_bird**. Parts: body, neck x3 S-curve, head, long beak, leg x2 long, wing x2, tail.

Neck of 3 segments: pitched -60, +30, -70 deg to make an S at rest; straight when stabbing. Legs long and thin.

**water_bird**. Parts: body box plus bow wedge, neck, head, beak, leg x2 webbed, wing x2, tail.

Floats with float_draft_m below the waterline. Neck nearly vertical (swans curve it: 3 segments). Pelican beak is a long flat box plus a pouch box beneath (pouch inflates x1.6 when swallowing).

**raptor_bird**. Parts: body, head, hooked beak, leg x2 with talons, wing x2 (2 segments each), tail.

Perched: body pitched up body_pitch_deg_perched. Wings fold along the body; in flight each wing is an inner and outer box (chord 0.35 of wingspan/2 tapering to 0.25). Also used for small perching birds (crows, doves, gulls, magpies, woodpeckers) at their sizes.

**snake**. Parts: segment chain (segments), head, rattle (optional).

Chain of equal segments; the last taper_last segments shrink to taper_to of width. Rest pose: coil (segments arranged on a spiral of coil_radius_m, 1.5 turns, head raised 0.1 m). Warning pose: S-coil with head raised 0.2 m and rattle up.

**fish**. Parts: head box, mid box, tail stock box, tail fin (thin wedge), dorsal fin, pectoral fins x2, barbels (catfish), snout (gar, paddlefish).

Three body boxes along Z: head 0.3, mid 0.4, tail stock 0.3 of length; widths body_w x (0.9, 1.0, 0.5); heights body_h x (0.9, 1.0, 0.5). Tail fin thin box 0.25 L tall. Fish data in fish.json uses this plan.

**frog**. Parts: body, head with eye bumps, hind legs (thigh, shin, foot), fore legs.

Squat body; hind legs folded Z-shape at rest beside the body.

**scorpion**. Parts: body, claws x2, legs x8, tail chain (5) curled up, stinger.

Tail chain rises from the rear and curls forward over the body.

**swarm**. Parts: instanced cube particles.

Particles orbit an anchor with curl noise; density shows intensity. Mosquitoes: 0.03 m dark cubes; bees: 0.03 m yellow cubes with dark band face; grasshoppers: 0.05 m olive cubes that hop.

### n.3 Species parameters

All dimensions in metres. Body = w × h × l. Leg = length / width. Horns = style, length.

| Species | Plan | Body (y) | Head / muzzle | Neck len, pitch | Leg len / w (segments, foot) | Tail (style, len) | Ears | Horns / beak / wings | Colours (primary, secondary, belly, accent) | Markings, features |
|---|---|---|---|---|---|---|---|---|---|---|
| whitetail_deer | quadruped_ungulate | 0.327 × 0.399 × 1.085 (0.732) | 0.204 × 0.274 × 0.328 / 0.147 × 0.18 × 0.175 | 0.42, -55° | 0.532 / 0.065 (3, hoof) | flag, 0.25 | upright 0.048 × 0.123 × 0.02 | antler_branched 0.45 m, spread 0.45, tines 4 (males), #d9c7a5 | #9a6b45, #c9a27a, #efe6d6, #c9a27a | patch on tail_under #f4f0e6; band on muzzle #f4f0e6; patch on throat #f4f0e6 |
| mule_deer | quadruped_ungulate | 0.346 × 0.42 × 1.054 (0.77) | 0.216 × 0.289 × 0.319 / 0.156 × 0.189 × 0.17 | 0.408, -55° | 0.56 / 0.069 (3, hoof) | rope, 0.18 | upright 0.08 × 0.208 × 0.02 | antler_branched 0.5 m, spread 0.6, tines 4 (males), #d9c7a5 | #8b7a68, #b3a28c, #e8e0d2, #b3a28c | rump_patch on hindquarters #efe8da; patch on tail_tip #2a2420 |
| elk | quadruped_ungulate | 0.548 × 0.609 × 1.426 (1.117) | 0.343 × 0.419 × 0.431 / 0.247 × 0.274 × 0.23 | 0.552, -55° | 0.812 / 0.11 (3, hoof) | flag, 0.23 | upright 0.072 × 0.189 × 0.02 | antler_branched 1.2 m, spread 1.2, tines 6 (males), #d9c7a5 | #9b7653, #5a3e2b, #d8c7a8, #5a3e2b | rump_patch on hindquarters #e5d3ad |
| pronghorn | quadruped_ungulate | 0.309 × 0.378 × 0.868 (0.693) | 0.193 × 0.26 × 0.263 / 0.139 × 0.17 × 0.14 | 0.336, -55° | 0.504 / 0.062 (3, hoof) | flag, 0.14 | upright 0.045 × 0.117 × 0.02 | prong 0.3 m, spread 0.22, tines 1, #d9c7a5 | #c58a4a, #f1e7d6, #f6f0e4, #f1e7d6 | band on neck_front #f6f0e4; band on neck_front_2 #f6f0e4; rump_patch on hindquarters #f6f0e4; mask on face #2b2520 |
| bison | quadruped_ungulate | 0.875 × 0.847 × 1.86 (1.431) | 0.711 × 0.757 × 0.731 / 0.512 × 0.495 × 0.39 | 0.72, -15° | 1.008 / 0.175 (3, hoof) | tuft, 0.5 | upright 0.09 × 0.234 × 0.02 | sweep 0.35 m, spread 0.7, tines 1, #d9c7a5 | #4a3426, #6b4a33, #3a2a20, #6b4a33 | ; features: shoulder_hump, beard, cape_fur |
| bighorn_sheep | quadruped_ungulate | 0.349 × 0.42 × 0.992 (0.77) | 0.218 × 0.289 × 0.3 / 0.157 × 0.189 × 0.16 | 0.384, -55° | 0.56 / 0.07 (3, hoof) | flag, 0.16 | upright 0.05 × 0.13 × 0.02 | curl 0.85 m, spread 0.45, tines 1 (males), #d9c7a5 | #8a7560, #a8937c, #efe7da, #a8937c | rump_patch on hindquarters #efe7da; band on muzzle #efe7da |
| mountain_goat | quadruped_ungulate | 0.347 × 0.42 × 0.93 (0.77) | 0.217 × 0.289 × 0.281 / 0.156 × 0.189 × 0.15 | 0.36, -55° | 0.56 / 0.069 (3, hoof) | flag, 0.15 | upright 0.05 × 0.13 × 0.02 | spike 0.25 m, spread 0.12, tines 1, #1e1c1a | #f1efe8, #e3dfd4, #f6f4ee, #e3dfd4 | ; features: beard, shoulder_hump |
| javelina | quadruped_predator | 0.21 × 0.248 × 0.57 (0.399) | 0.221 × 0.223 × 0.242 / 0.126 × 0.111 × 0.171 | 0.114, -20° | 0.275 / 0.05 (2, paw) | rope, 0.285 | round 0.033 × 0.055 × 0.02 | - | #5d564e, #7a7268, #4d4740, #7a7268 | band on neck_collar #cfc8b8 |
| feral_hog | quadruped_predator | 0.306 × 0.36 × 0.9 (0.58) | 0.308 × 0.311 × 0.367 / 0.176 × 0.155 × 0.259 | 0.18, -20° | 0.4 / 0.073 (2, paw) | rope, 0.45 | upright 0.048 × 0.08 × 0.02 | tusk 0.08 m, spread 0.12, tines 1 (males), #efe6cf | #3b332d, #5a4d42, #3b332d, #5a4d42 | ; features: dorsal_bristle |
| grizzly_bear | quadruped_predator | 0.473 × 0.473 × 1.2 (0.761) | 0.496 × 0.425 × 0.51 / 0.284 × 0.213 × 0.24 | 0.24, -20° | 0.525 / 0.113 (2, paw) | stub, 0.1 | round 0.063 × 0.105 × 0.02 | - | #7a5a3c, #a88a63, #6a4d33, #a88a63 | ; features: shoulder_hump |
| black_bear | quadruped_predator | 0.383 × 0.383 × 0.96 (0.616) | 0.385 × 0.33 × 0.391 / 0.22 × 0.165 × 0.184 | 0.192, -20° | 0.425 / 0.092 (2, paw) | stub, 0.1 | round 0.061 × 0.102 × 0.02 | - | #25211e, #3a332d, #25211e, #3a332d | band on muzzle #a88a63 |
| cougar | quadruped_predator | 0.268 × 0.315 × 0.78 (0.507) | 0.234 × 0.236 × 0.276 / 0.134 × 0.118 × 0.13 | 0.156, -20° | 0.35 / 0.064 (2, paw) | rope, 0.75 | round 0.042 × 0.07 × 0.02 | - | #b28a5f, #cfb08a, #ece0cc, #cfb08a | mask on muzzle #f0e6d4; patch on tail_tip #3a2e24 |
| gray_wolf | quadruped_predator | 0.306 × 0.36 × 0.72 (0.58) | 0.268 × 0.27 × 0.255 / 0.153 × 0.135 × 0.12 | 0.144, -20° | 0.4 / 0.073 (2, paw) | bushy, 0.45 | upright 0.048 × 0.08 × 0.02 | - | #8b8680, #b8b2a8, #e2ddd3, #b8b2a8 | mask on muzzle #e2ddd3; dorsal_stripe on body #4d4943 |
| coyote | quadruped_predator | 0.23 × 0.27 × 0.57 (0.435) | 0.201 × 0.203 × 0.202 / 0.115 × 0.101 × 0.095 | 0.114, -20° | 0.3 / 0.055 (2, paw) | bushy, 0.38 | upright 0.047 × 0.078 × 0.02 | - | #a98c6a, #c9b294, #ece3d3, #c9b294 | patch on tail_tip #2e2924 |
| red_fox | quadruped_predator | 0.153 × 0.18 × 0.39 (0.29) | 0.134 × 0.135 × 0.138 / 0.077 × 0.068 × 0.065 | 0.078, -20° | 0.2 / 0.037 (2, paw) | bushy, 0.4 | upright 0.031 × 0.052 × 0.02 | - | #c4622d, #e9e1d2, #f1ebe0, #e9e1d2 | patch on tail_tip #f4efe6; bib on throat #f4efe6 |
| wolverine | quadruped_predator | 0.172 × 0.203 × 0.51 (0.326) | 0.151 × 0.152 × 0.181 / 0.086 × 0.076 × 0.085 | 0.102, -20° | 0.225 / 0.041 (2, paw) | bushy, 0.22 | round 0.022 × 0.036 × 0.02 | - | #3b2e25, #a8855c, #3b2e25, #a8855c | stripe on flank #b89468 |
| american_alligator | quadruped_low | 0.49 × 0.35 × 1.53 (0.325) | 0.429 × 0.21 × 0.51 / 0.245 × 0.122 × 0.34 | - | 0.225 / 0.098 (2, claw) | taper, 1.53 | - | - | #3f4a35, #5d6a4d, #c9c29c, #5d6a4d | - |
| cottontail_rabbit | quadruped_small | 0.139 × 0.154 × 0.3 (0.143) | 0.13 × 0.125 × 0.125 / - | - | 0.066 / 0.035 (1, paw) | puff, 0.06 | upright 0.063 × 0.095 × 0.01 | - | #8d7b67, #b19f88, #e9e2d5, #b19f88 | - |
| jackrabbit | quadruped_small | 0.202 × 0.224 × 0.413 (0.237) | 0.189 × 0.182 × 0.172 / - | - | 0.125 / 0.05 (1, paw) | stub, 0.083 | upright 0.115 × 0.173 × 0.01 | - | #a8957a, #c7b79f, #ece5d8, #c7b79f | - |
| gray_squirrel | quadruped_small | 0.082 × 0.091 × 0.188 (0.084) | 0.077 × 0.074 × 0.078 / - | - | 0.039 / 0.02 (1, paw) | bushy, 0.22 | upright 0.016 × 0.023 × 0.01 | - | #8b8a86, #a9a7a1, #ece9e2, #a9a7a1 | - |
| prairie_dog | quadruped_small | 0.095 × 0.105 × 0.262 (0.098) | 0.089 × 0.085 × 0.109 / - | - | 0.045 / 0.024 (1, paw) | stub, 0.08 | none 0.018 × 0.027 × 0.01 | - | #b08a5c, #c8a679, #e3cfaa, #c8a679 | - |
| marmot | quadruped_small | 0.126 × 0.14 × 0.375 (0.13) | 0.118 × 0.114 × 0.156 / - | - | 0.06 / 0.032 (1, paw) | bushy, 0.18 | round 0.024 × 0.036 × 0.01 | - | #7a6249, #d9a94e, #d9a94e, #d9a94e | - |
| beaver | quadruped_small | 0.22 × 0.245 × 0.637 (0.227) | 0.207 × 0.199 × 0.266 / - | - | 0.105 / 0.055 (1, paw) | paddle, 0.3 | round 0.025 × 0.038 × 0.01 | - | #6b4a30, #83603f, #7a573a, #83603f | ; features: buck_teeth |
| raccoon | quadruped_small | 0.189 × 0.21 × 0.45 (0.195) | 0.177 × 0.171 × 0.188 / - | - | 0.09 / 0.047 (1, paw) | bushy, 0.28 | round 0.036 × 0.054 × 0.01 | - | #7f7a73, #a29c93, #b9b3aa, #a29c93 | mask on face #26221f |
| opossum | quadruped_small | 0.126 × 0.14 × 0.338 (0.13) | 0.118 × 0.114 × 0.141 / - | - | 0.06 / 0.032 (1, paw) | rope, 0.35 | round 0.024 × 0.036 × 0.01 | - | #bdb7ae, #e7e3dc, #9c968d, #e7e3dc | - |
| striped_skunk | quadruped_small | 0.126 × 0.14 × 0.338 (0.13) | 0.118 × 0.114 × 0.141 / - | - | 0.06 / 0.032 (1, paw) | bushy, 0.3 | round 0.024 × 0.036 × 0.01 | - | #1f1d1c, #f1eee7, #1f1d1c, #f1eee7 | stripe on back_double #f1eee7 |
| brown_rat | quadruped_small | 0.05 × 0.056 × 0.165 (0.052) | 0.047 × 0.045 × 0.069 / - | - | 0.024 / 0.015 (1, paw) | rope, 0.2 | round 0.01 × 0.014 × 0.01 | - | #6a5e54, #857a6f, #a69d93, #857a6f | - |
| wild_turkey | biped_bird | 0.344 × 0.405 × 0.5 (0.562) | 0.172 × 0.194 × 0.215 / - | 0.18, -75° | 0.36 / 0.034 (2, claw) | fan, 0.2 | - | beak short 0.086 #d8c7a0; wingspan 1.4 | #4a3a2c, #8a6b45, #3a2e24, #c94b3c | ; features: wattle, beard, tail_fan |
| ruffed_grouse | biped_bird | 0.096 × 0.113 × 0.225 (0.156) | 0.048 × 0.054 × 0.06 / - | 0.05, -75° | 0.1 / 0.012 (2, claw) | fan, 0.09 | - | beak short 0.024 #3a332d; wingspan 0.63 | #7d634a, #a3866a, #d8c6ad, #a3866a | ; features: neck_ruff, tail_fan |
| prairie_chicken | biped_bird | 0.115 × 0.135 × 0.215 (0.188) | 0.057 × 0.065 × 0.072 / - | 0.06, -75° | 0.12 / 0.012 (2, claw) | short, 0.086 | - | beak short 0.029 #3a332d; wingspan 0.602 | #9c7b55, #6d5640, #d9c8a8, #6d5640 | ; features: neck_sacs |
| ring_necked_pheasant | biped_bird | 0.134 × 0.158 × 0.375 (0.219) | 0.067 × 0.075 × 0.084 / - | 0.07, -75° | 0.14 / 0.013 (2, claw) | long, 0.338 | - | beak short 0.033 #e3d3a7; wingspan 1.05 | #b06a2c, #2f5a3c, #7c4a2a, #2c5f4a | ; features: long_tail, neck_ring |
| gambels_quail | biped_bird | 0.069 × 0.081 × 0.125 (0.112) | 0.034 × 0.039 × 0.043 / - | 0.036, -75° | 0.072 / 0.012 (2, claw) | short, 0.05 | - | beak short 0.017 #2a2522; wingspan 0.35 | #7e7a74, #a8856a, #e2d5bb, #a8856a | ; features: topknot |
| canada_goose | water_bird | 0.289 × 0.262 × 0.57 (0.319) | 0.108 × 0.108 × 0.144 / - | 0.3, -85° | 0.188 / 0.03 (2, webbed) | short, 0.114 | - | beak flat 0.087 #262321; wingspan 1.52 | #6d6156, #2a2624, #d8d0c3, #2a2624 | patch on cheek #f3efe7 |
| mallard | water_bird | 0.135 × 0.122 × 0.36 (0.149) | 0.051 × 0.051 × 0.067 / - | 0.14, -85° | 0.087 / 0.03 (2, webbed) | short, 0.072 | - | beak flat 0.04 #d9b23d; wingspan 0.96 | #8a8178, #2e6a4a, #d5ccc0, #2e6a4a | band on neck_ring #f2efe8; patch on wing_speculum #3c5aa0 |
| mute_swan | water_bird | 0.424 × 0.385 × 0.84 (0.468) | 0.159 × 0.159 × 0.212 / - | 0.704, -85° | 0.275 / 0.03 (2, webbed) | short, 0.168 | - | beak flat 0.127 #d9682e; wingspan 2.24 | #f4f2ec, #ece8de, #f4f2ec, #ece8de | - |
| great_blue_heron | long_bird | 0.211 × 0.264 × 0.33 (0.6) | 0.106 × 0.106 × 0.145 / - | 0.42, -80° | 0.54 / 0.02 (2, claw) | short, 0.09 | - | beak long_spear 0.15 #d6b14a; wingspan 1.92 | #7d8c9c, #5b6a7a, #c9cfd6, #eef0f2 | stripe on head_crest #1f2328 |
| great_egret | long_bird | 0.176 × 0.22 × 0.275 (0.5) | 0.088 × 0.088 × 0.121 / - | 0.35, -80° | 0.45 / 0.02 (2, claw) | short, 0.075 | - | beak long_spear 0.12 #e2b52f; wingspan 1.6 | #f6f5f1, #eeece6, #f6f5f1, #eeece6 | - |
| brown_pelican | water_bird | 0.269 × 0.245 × 0.54 (0.297) | 0.101 × 0.101 × 0.135 / - | 0.28, -85° | 0.175 / 0.03 (2, webbed) | short, 0.108 | - | beak pouch 0.33 #c9a35a; wingspan 1.44 | #8b8379, #5e564d, #a49c92, #efe6c9 | - |
| golden_eagle | raptor_bird | 0.253 × 0.297 × 0.425 (0.229) | 0.205 × 0.19 × 0.205 / - | - | 0.128 / 0.03 (1, talon) | fan, 0.255 | - | beak hooked 0.076 #2a2522; wingspan 2 | #5a4230, #c08a3e, #4e3a2a, #c08a3e | - |
| red_tailed_hawk | raptor_bird | 0.164 × 0.193 × 0.275 (0.176) | 0.133 × 0.123 × 0.133 / - | - | 0.083 / 0.02 (1, talon) | fan, 0.165 | - | beak hooked 0.049 #2a2522; wingspan 1.2 | #6d5038, #c46a3a, #efe4d2, #c46a3a | - |
| turkey_vulture | raptor_bird | 0.208 × 0.245 × 0.35 (0.202) | 0.169 × 0.156 × 0.169 / - | - | 0.105 / 0.025 (1, talon) | fan, 0.21 | - | beak hooked 0.062 #e9e3d4; wingspan 1.75 | #2d2623, #8d8680, #2d2623, #b8463a | - |
| great_horned_owl | raptor_bird | 0.164 × 0.193 × 0.275 (0.176) | 0.133 × 0.123 × 0.133 / - | - | 0.083 / 0.02 (1, talon) | fan, 0.165 | - | beak hooked 0.049 #2a2522; wingspan 1.25 | #7a6248, #a88d6c, #d7c7ad, #a88d6c | ; features: ear_tufts, facial_disc |
| american_crow | raptor_bird | 0.134 × 0.158 × 0.225 (0.159) | 0.109 × 0.1 × 0.109 / - | - | 0.068 / 0.016 (1, talon) | fan, 0.135 | - | beak short 0.04 #141416; wingspan 0.99 | #1f1f22, #2c2c31, #1f1f22, #2c2c31 | - |
| roadrunner | biped_bird | 0.115 × 0.135 × 0.275 (0.188) | 0.057 × 0.065 × 0.072 / - | 0.06, -75° | 0.12 / 0.012 (2, claw) | long, 0.248 | - | beak long_spear 0.06 #2a2522; wingspan 0.77 | #6e5a44, #d9cbb0, #e9e0cc, #d9cbb0 | spots on body #3e3228; features: topknot, long_tail |
| western_diamondback | snake | - (-) | 0.119 × 0.063 × 0.126 / - | - | - | - | - | 10 segments 0.079 × 0.059 × 0.12, coil r 0.144, rattle | #a8957a, #5e4a38, #d9ccb4, #5e4a38 | diamonds on body #5e4a38; bands on tail #efe9dd; features: rattle |
| copperhead | snake | - (-) | 0.045 × 0.024 × 0.048 / - | - | - | - | - | 10 segments 0.03 × 0.022 × 0.075, coil r 0.09 | #b87c4c, #7a4a2e, #e0c6a8, #7a4a2e | bands on body #7a4a2e |
| cottonmouth | snake | - (-) | 0.082 × 0.044 × 0.088 / - | - | - | - | - | 10 segments 0.055 × 0.041 × 0.09, coil r 0.108 | #3c3a33, #57534a, #c9bfa8, #57534a | patch on mouth_inside #f4f1ea |
| alligator_snapping_turtle | turtle | 0.6 × 0.175 × 0.68 (0.158) | 0.2 × 0.105 × 0.24 / - | 0.096, 0° | 0.105 / 0.096 (1, claw) | taper, 0.32 | - | - | #4c4a3c, #6b6752, #a39b80, #6b6752 | ; features: shell_ridges |
| bullfrog | frog | 0.126 × 0.08 × 0.126 (0.05) | 0.113 × 0.056 × 0.063 / - | - | - | - | - | - | #5f7a3e, #8ea35c, #e7e1b8, #8ea35c | - |
| spadefoot_toad | frog | 0.049 × 0.03 × 0.049 (0.025) | 0.044 × 0.021 × 0.025 / - | - | - | - | - | - | #8a8a5a, #a3a170, #e3dcc0, #a3a170 | - |
| mosquito_swarm | swarm | - (-) | - / - | - | - | - | - | particles 0.03 m × 40–200, cloud r 1.5 | #3a3732, #5a5650, #3a3732, #5a5650 | - |
| honeybee_swarm | swarm | - (-) | - / - | - | - | - | - | particles 0.03 m × 40–200, cloud r 1.0 | #d9a52e, #2a2420, #d9a52e, #2a2420 | - |
| bark_scorpion | scorpion | 0.025 × 0.012 × 0.035 (0.01) | - / - | - | - | curl_up, 0.045 | - | claws 0.012 × 0.008 × 0.02, tail 5 × 0.045 curled, 8 legs 0.02 | #c9a96a, #a6884e, #d9be86, #a6884e | - |
| longhorn_cattle | quadruped_ungulate | 0.626 × 0.659 × 1.488 (1.113) | 0.391 × 0.453 × 0.45 / 0.282 × 0.296 × 0.24 | 0.576, -55° | 0.784 / 0.125 (3, hoof) | flag, 0.24 | upright 0.07 × 0.182 × 0.02 | sweep 0.9 m, spread 1.8, tines 1, #e9dcc0 | #b8643a, #efe5d3, #e6d8c0, #efe5d3 | patches on body #efe5d3 |
| dairy_cow | quadruped_ungulate | 0.648 × 0.659 × 1.488 (1.113) | 0.405 × 0.453 × 0.45 / 0.291 × 0.296 × 0.24 | 0.576, -55° | 0.784 / 0.13 (3, hoof) | flag, 0.24 | upright 0.07 × 0.182 × 0.02 | spike 0.15 m, spread 0.3, tines 1, #e9dcc0 | #f0ece4, #2a2624, #f0ece4, #2a2624 | patches on body #2a2624; features: udder, cowbell |
| ox | quadruped_ungulate | 0.815 × 0.776 × 1.736 (1.312) | 0.509 × 0.534 × 0.525 / 0.367 × 0.349 × 0.28 | 0.672, -55° | 0.924 / 0.163 (3, hoof) | flag, 0.28 | upright 0.083 × 0.214 × 0.02 | sweep 0.45 m, spread 0.9, tines 1, #e2d4b4 | #8a5a36, #6a4429, #c9a985, #6a4429 | ; features: yoke |
| sheep | quadruped_ungulate | 0.258 × 0.315 × 0.744 (0.578) | 0.161 × 0.217 × 0.225 / 0.116 × 0.142 × 0.12 | 0.288, -55° | 0.42 / 0.052 (3, hoof) | flag, 0.12 | upright 0.038 × 0.098 × 0.02 | - | #e9e2d2, #2a2624, #e9e2d2, #2a2624 | ; features: wool_block |
| goat | quadruped_ungulate | 0.24 × 0.294 × 0.682 (0.539) | 0.15 × 0.202 × 0.206 / 0.108 × 0.132 × 0.11 | 0.264, -55° | 0.392 / 0.048 (3, hoof) | flag, 0.11 | upright 0.035 × 0.091 × 0.02 | spike 0.2 m, spread 0.15, tines 1, #d9c7a5 | #d8cbb6, #6b5a48, #e9e1d4, #6b5a48 | ; features: beard |
| pig | quadruped_predator | 0.338 × 0.338 × 0.84 (0.544) | 0.34 × 0.291 × 0.342 / 0.194 × 0.146 × 0.241 | 0.168, -20° | 0.375 / 0.081 (2, paw) | curl, 0.12 | floppy 0.045 × 0.075 × 0.02 | - | #e9b3a6, #d79a8c, #f0c4b8, #d79a8c | - |
| chicken | biped_bird | 0.153 × 0.18 × 0.175 (0.25) | 0.077 × 0.086 × 0.096 / - | 0.08, -75° | 0.16 / 0.015 (2, claw) | short, 0.07 | - | beak short 0.038 #e3b232; wingspan 0.49 | #c97a3a, #8a4a22, #d9955a, #8a4a22 | ; features: comb, wattle |
| domestic_turkey | biped_bird | 0.344 × 0.405 × 0.5 (0.562) | 0.172 × 0.194 × 0.215 / - | 0.18, -75° | 0.36 / 0.034 (2, claw) | fan, 0.2 | - | beak short 0.086 #e0c08a; wingspan 1.4 | #e9e3d6, #c9c1b2, #e9e3d6, #c94b3c | ; features: wattle, tail_fan, beard |
| domestic_goose | water_bird | 0.269 × 0.245 × 0.51 (0.297) | 0.101 × 0.101 × 0.135 / - | 0.28, -85° | 0.175 / 0.03 (2, webbed) | short, 0.102 | - | beak flat 0.081 #e48a2e; wingspan 1.36 | #ece9e2, #a9a49b, #ece9e2, #a9a49b | - |
| dog | quadruped_predator | 0.23 × 0.27 × 0.54 (0.435) | 0.201 × 0.203 × 0.191 / 0.115 × 0.101 × 0.09 | 0.108, -20° | 0.3 / 0.055 (2, paw) | bushy, 0.35 | floppy 0.036 × 0.06 × 0.02 | - | #a0703e, #efe6d4, #efe6d4, #efe6d4 | - |
| cat | quadruped_predator | 0.096 × 0.113 × 0.27 (0.181) | 0.084 × 0.084 × 0.096 / 0.048 × 0.042 × 0.045 | 0.054, -20° | 0.125 / 0.03 (2, paw) | rope, 0.3 | upright 0.013 × 0.023 × 0.02 | - | #7d7a76, #c97a3a, #efe9df, #c97a3a | - |
| mule | quadruped_ungulate | 0.659 × 0.706 × 1.302 (1.193) | 0.412 × 0.485 × 0.394 / 0.296 × 0.318 × 0.21 | 0.504, -55° | 0.84 / 0.132 (3, hoof) | tuft, 0.5 | upright 0.15 × 0.39 × 0.02 | - | #5e4636, #8a6e58, #c9b8a2, #8a6e58 | - |

Feature boxes (relative to the body or head, in the part's local metres):

| Feature | Box |
|---|---|
| shoulder_hump | 0.8 body.w × 0.35 body.h × 0.3 body.l on the front-top of the body |
| beard | 0.3 head.w × 0.5 head.h × 0.2 head.l under the jaw (goats, bison 0.8 head.h) |
| bell_dewlap | 0.15 × 0.25 × 0.1 hanging from the throat |
| cape_fur | a box 1.15× the front half of the body, secondary colour |
| dorsal_bristle | a row of 6 thin boxes along the spine, 0.04 tall |
| wattle / comb | red (#c94b3c) boxes 0.3 head size under the beak / on the crown |
| tail_fan | 7 thin boxes in a semicircle, radius = tail.len (turkeys display it upright) |
| neck_sacs | two orange (#e6802e) 0.06 m boxes on the neck sides, inflate ×1.6 when booming |
| topknot | a 0.04 m box on a thin stalk curving forward (quail) or a crest box (roadrunner) |
| ear_tufts / facial_disc | two 0.04 m upright boxes on the head top / a flat lighter box on the face |
| rattle | 4 boxes at the tail tip, pale |
| shell_ridges | 3 rows of 5 raised 0.05 m boxes along the shell |
| udder / cowbell / yoke | pink box under the rear belly / a brass box at the throat on a strap / a wood beam across two oxen's necks |
| wool_block | body box ×1.25 in wool white with the legs and head dark |
| quill_coat / ruff | spiky boxes over the back / a box collar around the neck |
| buck_teeth | two 0.02 × 0.03 × 0.01 orange (#d9902e) boxes at the bottom front of the muzzle (beaver) |
| neck_ruff | a dark box collar at the neck base that rises ×1.5 during display (grouse) |
| neck_ring | a thin white (#f2efe8) ring box at the neck base (pheasant) |
| long_tail | tail style "long": one box of tail.len, narrow, held level (pheasant, roadrunner) |

### n.4 Gait and idle notes per plan

- **quadruped_ungulate**: gait: Walk: 4-beat lateral sequence (LH, LF, RH, RF at 0, 0.25, 0.5, 0.75), stride 0.9 x leg.len. Trot: diagonal pairs. Run: bounding gallop; deer and pronghorn add a 0.15 s suspension; mule deer stot (all four legs together, 1.2 m hops). Body pitch +-4 deg at run. Idles: Graze (head to ground 2 to 6 s), head-up scan, ear flick (each 3 to 7 s), tail swish (livestock and in mosquito areas), weight shift. Ruminants chew in bedded state.
- **quadruped_predator**: gait: Walk: lateral sequence. Trot (canids) diagonal. Run: rotary gallop with spine flex: body splits visually by pitching the head and tail opposite (+-6 deg). Cats crouch-walk: body_y x0.75, stride x0.7. Bears: pacing walk (same-side legs together) and a rolling gallop. Idles: Sniff ground, sit (canids, cats), scratch with hind leg, yawn (jaw: muzzle lower half hinges 25 deg), tail flick. Bears: stand on hind legs to look (2.5 s, a body pivot of 70 deg about the hind hips).
- **quadruped_small**: gait: Hop (rabbits, hares): both hind then both fore, 2.5 hops per s at run, hop length 0.6 to 3 m. Scurry (rodents, mustelids): rapid lateral, 6 to 10 steps per s. Waddle (porcupine, skunk, opossum): body roll +-6 deg. Idles: Sit up (burrowers: sentry pose, body pitches up 70 deg), nibble (head bob 4 Hz), wash face, ear swivel.
- **quadruped_low**: gait: Belly crawl (rest to slow): body on ground, legs row. High walk: body lifted to 0.3 H, lateral sequence with S-curve of body and tail (yaw wave 8 deg). Swim: legs folded back, tail yaw wave 15 deg at 1.5 Hz. Idles: Bask motionless (eyes blink every 6 to 15 s), jaw gape (gators thermoregulate with mouth open), tongue flick (lizards).
- **turtle**: gait: Slow lateral walk, body sway 3 deg. Swim: paddle with fore legs. Idles: Head extend-retract, mouth gape with tongue lure.
- **biped_bird**: gait: Walk: head bob forward-back 0.05 m per step (pigeon-style for doves, turkeys, chickens). Run: body horizontal, legs 4 to 6 Hz. Flush: wings unfold to wingspan in 0.15 s. Idles: Peck (head down 0.2 s), scratch ground (one leg back-kick), preen, puff feathers (body x1.15 for 1 s), strut and fan display (turkeys, prairie chickens: neck sacs as two orange boxes).
- **long_bird**: gait: Slow high-stepping wade (1 step per 1.2 s). Flight: neck folded (herons) or extended (egrets, spoonbills), slow deep wingbeats 2 Hz. Idles: Statue still with occasional head tilt; stab (neck straightens in 0.12 s); spoonbill sweep (head yaw +-30 deg at 1 Hz).
- **water_bird**: gait: Waddle on land (body roll +-8 deg). Paddle on water (no visible legs). Take-off run across water for geese and swans (6 to 10 slaps). Flight: fast shallow wingbeats (ducks 5 Hz, geese 3 Hz, swans 2.5 Hz). Idles: Dabble (tail up, head under), preen, wing flap stretch, hiss pose (neck low and forward, wings half open).
- **raptor_bird**: gait: Soar: wings flat, slight dihedral (vultures 15 deg V), banking circles. Flap: 2 to 4 Hz large, 6 to 8 Hz small. Stoop: wings tucked, body pitched -70 deg. Hop on ground (crows, magpies). Idles: Head swivel (owls 180 deg, comedic), feather rouse, beak wipe, wing mantle over prey.
- **snake**: gait: Serpentine: travelling sine wave along the chain, amplitude 0.15 L, wavelength 0.5 L, 1.2 Hz at full speed. Swim: same, on the surface. Idles: Tongue flick (thin red box 0.04 m, every 2 s), rattle buzz (rattle box shakes at 50 Hz visually aliased to a blur: alternate 2 poses each frame).
- **fish**: gait: Swim: yaw wave across the 3 boxes (+-6, +-12, +-25 deg), 2 to 6 Hz with speed. Hooked: fast thrash 8 Hz. Out of water: flop (body roll 90, tail flick). Idles: Hover with pectoral flutter, slow tail sweep.
- **frog**: gait: Hop: hind legs extend in 0.08 s, 0.5 to 2 m arcs. Swim: frog kick. Idles: Throat pulse (a box under the head scales x1.4 at 2 Hz while calling).
- **scorpion**: gait: Scuttle, legs alternate in two sets of 4. Idles: Claws open-close; tail sway.
- **swarm**: gait: Anchor moves at swarm speed toward the target with 0.4 s lag. Idles: Brownian jitter amplitude 0.3 m, flicker 12 Hz.

Fish use the fish plan (body of three boxes along Z, tail fin, dorsal, pectorals; catfish barbels as 4 thin boxes; gar and paddlefish snouts as a long flat box). `fish.json` gives each fish its body width and height as fractions of length, head and tail-fin fractions, colours and feature list. Legendary animals use their base species' parameters × `stats.scale`, plus their props (Hatrack's hats as hat boxes on the tines, the Duchess's crown of nothing, Pemberton's silver collar, Mossback's tree and moss slabs, Lord Gulliver's bulging pouch, Alderman Whiskers' sash).

---

## o. Tunables, schemas, modules and build order

### o.1 Master tunables

| Tunable | Value | Section | Data |
|---|---|---|---|
| Liveliness floor day / night | 3 / 2 life events per real min within 120 m | a | (director constant) |
| Awareness sight fill at 5 m / edge | 60 / 8 per s | c.2 | behaviour_classes awareness_model |
| Stance mult stand / crouch / horse walk / trot / gallop | 1.0 / 0.5 / 0.8 / 1.5 / 2.5 | c.2 | same |
| Smell fill, cone, wind factor | 40 per s, 30°, +10% per m/s | c.2 | same |
| Grime smell mult 0 / 50 / 80 | 1.0 / 0.7 / 0.5 | c.2 | same |
| Gunfire spook radius pistol / rifle / shotgun / long rifle / bow | 250 / 400 / 300 / 600 / 15 m | c.7 | classes reactions.gunfire |
| Herd alarm add, radius, delay | +50, 50 m, 0.3 s | c.5 | classes group |
| Mortal wound fraction | 0.40 of max HP, single vitals or head hit | e.4 | herd_grazer mortal_wound_frac |
| Expiring run | ≤ 60 m, ≤ 6 s, 70% speed | e.4 | |
| Wounded lost after | 10 game min unreached | e.4 | |
| Quality: start, bonus, penalties | 2; +1 (vitals and proper); −1 hits > 2; −1 overkill > 2× band; −1 pellets on medium/large | e.4 | |
| Prime chance, value | 10%, ×1.25 goods, scale ×1.08 | e.4 | |
| Clean kill bonus | +10% price | e.4 | |
| Whole carcass premium | ×1.2 | e.7 | species carcass |
| Shoulder carry limit / speed | 90 kg / ×0.85 run, no sprint | e.7 | |
| Keeper's Eye settle, radius, lock, slip trigger | 0.6 s, 25 m (30 rank 2), 8 signs × 120 s, 6 s near gang | e.2 | |
| LOD ranges | 80 / 350 / 1,500 m, hysteresis 15 m | c.9 | classes lod |
| LOD caps | N0 24 / 48 / 72; N1 200; N2 120 groups; critters 600 | c.9 | |
| Spawn cell, epoch, materialise distance | 256 m, game day at 04:00, ≥ 150 m and out of view | d.4 | spawn_tables rules |
| Pressure per kill, floor, half-life | 1 / expected count (min 0.05), ×0.4, 3 game days (bison 6) | d.5 | spawn_tables pressure |
| Predator director | 1 unprovoked attack per 6 real min | k.2 | |
| Pin escape window, time cut | 0.25 s, 0.8 s per success | k.4 | |
| Trample damage player / NPC | 40 + 1.5 s knockdown / 60 + ragdoll | j.3 | |
| Stampede run, turn rate, turn trick | 20–40 s or 300–600 m, 15°/s, 3 s alongside within 8 m = 30° | j.3 | |
| Flight zones range / dairy / sheep / goat / pig / poultry | 10 / 4 / 8 / 5 / 3 / 2 m | j.1 | classes livestock |
| Petting reward | Nerve +3 per dog per 10 game min | j.5 | |
| Bloodhound pet | 3 s → no tracking for 60 s | j.5 | |
| Trap catch rate | λ = 0.08 × density/10 × spot × bait per game hour; max 6 traps | f | |
| Fishing cast, strike, snap, slack | 25 m, 0.6 s, 1.2 s, 2.0 s below T 0.12 | h.5 | fish interaction |
| Fishing tension weights | reel 0.55, pull 0.7, side 0.15, bow −0.6 | h.5 | |
| Fishing mean wait | 20 to 90 real s | h.4 | |
| Day length | 48 real min (0.5 game min per real s) | l.1 | weather clock |
| Season length, year | 14 game days, 56 | l.1 | weather seasons |
| Moon cycle | 8 game days | l.1 | weather moon |
| Weather block, blend, laziness | 120 game min, 20 game min, 0.3 | l.3 | weather clock |
| Wind cap | 8 m/s | l.4 | weather wind |
| Lapse rate | 6.5 °C per km | l.4 | weather temperature |
| Wetness rain / storm / dry | +0.25 / +0.5 / −0.08 per game h | l.5 | weather states, ground |
| Snow rate snow / blizzard, melt | 0.04 / 0.12 m per game h, 0.004 per °C | l.5 | |
| Track life mud / snow / dust / grass | 48 / 24 / 6 / 2 game h | e.2 | weather tracks |
| Ambient voices, bed crossfade | 12, 4 s | m | ambient mix |

### o.2 JSON schemas

All files: `{schema_version: 1, file, owner: "nature", doc: "design/nature.md", ...}`. Ids are snake_case and stable. Region ids are snake_case of the brief's region names; region `name` fields equal the brief's names exactly.

**species.json**

| Field | Type | Notes |
|---|---|---|
| hit_zone_profiles{id} | `{gunplay_size_class, zones{zone: mult}, ideal_energy_j[lo, hi], hp_range[lo, hi], notes}` | gunplay C.5 classes plus armoured reptile, shelled, swarm |
| activity_curves{id} | number[24] | 0..1 per game hour |
| body_plans{id} | `{parts[], rules, gait, idle}` | n.2 |
| goods{id} | `{id, name, kind (meat, pelt, pelt_small, trophy, material, food), satchel_slot (consumable, valuable, pelt_small, pelt_medium, pelt_large), base_price_c:int, uses[], cooked_fed?, gunplay_material?, decency_on_sell?, species?, note?}` | prices at ★★ |
| species[] | see below | |

species[]: `id, name, taxon (mammal, bird, reptile, amphibian, insect), domestic:bool, behaviour_class, temperament, activity, regions[], size_class (small, medium, large, swarm), hit_zone_profile, hp:int, mass_kg, length_m, height_m, speeds{walk_mps, trot_mps, run_mps, sprint_duration_s, swim_mps?, fly_mps?, dive_mps?, climb_mps?}, senses{sight_m, fov_deg, hearing_mult, smell_m, night_sight_mult}, thresholds{alert, wary, spooked, awareness_fill_mult, flight_initiation_m, aggression_base, fight_threshold}, group{size_min, size_max}, attack{damage, reach_m, cooldown_s, pin, pin_s?, pounce_m?, lunge_m?, venom?, knockdown?} | null, prey[] (species ids), drops[{item (goods id), qty, sex (any, male), quality_graded}], carcass{whole_carcass_price_c, carry (satchel_brace, shoulder, horse_rack, drag_or_wagon), mass_kg} | null, player_actions[], season_mult[4], crime_on_kill | null, decency_on_kill, armour_back_mult?, model{plan, colours{primary, secondary, belly, eye, accent, head?}, body, body_y, neck, head, muzzle, ear, leg, tail, horns, beak, wing_folded, wingspan, features[], markings[], variants, seasonal_coat, scale_variation, dimorphism}, note`.

**behaviour_classes.json**: `classes[{id, description, senses{…}, awareness{alert, wary, spooked, decay_per_s, decay_delay_s}, flight_initiation_m, flee{distance_m[2], max_duration_s, escape_terrain, zigzag_amplitude_m}, fight{aggression_base, fight_threshold, bluff_chance, charge_distance_m, give_up_distance_m}, group{cohesion_m, separation_m, alignment_weight, alarm_radius_m, alarm_delay_s, alarm_awareness_add}, states[{id, anim, speed, desc}], transitions[{from, to, when}], reactions{gunfire{radius_m{}, add_at_source, falloff, instant_spook_frac, habituation_mult}, train{}, fire{}, horse{}, weather{}, thunder{}}, lod{}, …class extras}]`, `awareness_model{sight, hearing, smell, decay, pressure_wariness}`, `lod{levels[], hysteresis_m, instanced_critter_cap}`.

**spawn_tables.json**: `rules{cell_size_m, population_epoch, rng_stream, expected_count, groups, never_in_view{}, caps{}, time_of_day, home_range_m{class: m}, territory_rules}`, `pressure{…}`, `weather_mult{state: {class or "*": mult}}`, `anchored{place: [{species, count[2], regions[]?, note?}]}`, `regions[{id, name, biomes[], area_km2, entries[{species, density_per_km2, biome_mult{biome: mult}?, habitat[]?, group_override?, note?}]}]`.

**legendary.json**: `rules{…}`, `legendaries[{id, name, region, base_species, poi (world POI id), pos[x, z], is_new_poi, legend, told_by, stats{scale, hp, speed_mult, awareness_mult, damage_mult}, hit_zone_profile, unique_behaviours[], encounter[{phase, goal, trigger, fail}], telegraphs, weak_points, rewards{trophy, trophy_price_c, outfit_piece, extra, pelt_price_c}, nonlethal_resolution, respawn, max_visits_before_relocate, comedy_beats[]?}]`.

**fish.json**: `waters[{id, type, regions[], world_ref, temp, current_mps, depth_m[2], salinity?, freezes?}]`, `fish[{id, name, weight_kg[2], length_cm[2], waters[], regions[], preferred_bait[] (tackle.baits ids), habit, active_time (dawn_dusk, day, night, any), season_mult[4], base_price_c_per_kg, water_temp, fight{strength, stamina_s, jump_chance, run_chance, sulk_chance, dash_chance}, model{plan: "fish", body_w_h_frac[2], head_frac, tail_fin_frac, colours{}, fins, features[]}, note}]`, `shellfish[]`, `legendary_fish[{id, name, base_species, water, poi, region, weight_kg, length_cm, legend, rule, fight{}, reward{}}]`, `tackle{rods[], lines[], floats[], landing[], baits[]}`, `interaction{cast, fly_cast, wait, strike, fight{state[], tension, side, stamina, distance, behaviours{}, snap, slack, snag, land, reel_speed_mps}, inputs{}, assists{}, fail_states[], eating_and_selling{}}`, `spots[{poi, region, water, featured[]}]`.

**plants.json**: `rules{…}`, `plants[{id, name, kind (plant, fungus, found), regions[], habitat, season[] (spring, summer, autumn, winter, any), uses[] (cook, tonic, horse, craft, sell, bait), effect, price_c, respawn_game_days, look{shape, boxes, colours{}}, density_per_ha, note}]`.

**weather.json**: `clock{…}`, `seasons{order[4], game_days_per_season, year_game_days, start, index, story_pin, visual{}}`, `day{sunrise_game_h{season}, sunset_game_h{season}, twilight_game_min, sun_max_elevation_deg{season}, sky_keyframes[{sun_elev_deg, zenith, horizon, sun, ambient}], region_light_tint{region: hex}, tide{}}`, `moon{cycle_game_days, phases[8], phase_index, moonrise_offset_game_h, night_ambient, effects{}, render}`, `temperature{formula, T_season{}, bands[{id, max_c}], outfit_hook}`, `wind{…}`, `ground{wetness{}, surface_overrides[{when, surface (horse doc names)}], snow_melt_m_per_game_h_per_c, lake_ice{}}`, `tracks{life_game_h{surface: h}}`, `events[{id, regions[], when, effect, …}]`, `states[{id, description, visibility_m, sound_mult, wind_mps[2], temp_offset_c, wetness_per_game_h, snow_m_per_game_h, track_life_mult, fire_spread_mult, animal_activity_mult, render{sky_zenith, sky_horizon, sun_intensity, ambient_intensity, fog_colour, fog_far_m, cloud_cover, cloud_colour, precipitation{kind, particle_m[3], colour, alpha, per_100m2, fall_mps, drift?, wind_slant, splash?} | null, extra[]}, npc{seek_shelter_prob, outdoor_work_mult, notes}, flags[]}]`, `regions[{id, name, annual_target_pct{state: pct}, seasons{season: {states[], stationary_pct{}, transition[n][n]}}, climate{summer_mean_c, winter_mean_c, reference_elev_m, diurnal_amplitude_c, prevailing_wind_deg, fog_note}, start_state}]`.

**ambient.json**: `engine`, `mix{…}`, `time_bands{dawn, day, dusk, night}`, `recipes{id: {description, synth, pattern, gain_db, spatial (point, bed, diffuse, distant, line_source)}}`, `regions[{id, name, layers[{recipe, times[], events_per_game_min?, distance_m[2]?, seasons[]?, weather_mute[], note?}], visual_life[]}]`.

### o.3 Pure-logic modules and their unit tests

All in `game/src/nature/` (engine agent's tree; proposals), TypeScript, no rendering imports, Vitest. Randomness only through systems' `rng(stream, seed, ...keys)`.

| Module | Responsibility | Unit tests |
|---|---|---|
| `nature/data.ts` | load and validate the 8 JSON files; typed accessors | every cross-reference resolves (mirror of tools/nature_check.py); region names equal the brief |
| `nature/clock.ts` | game time → hour, day, season, moon phase, sun elevation and azimuth, tide | spring dawn at 05:30; season index flips at day 14; full moon on day (4 − offset) mod 8; noon sun elevation per season ±0.5° |
| `nature/weather.ts` | chain step, `stateAt(region, block)` with checkpoints, wind, temperature, wetness, snow depth, lake ice | same seed and time give the same state twice and after a save-reload; every row sums to 1; 200,000-block run per region within ±1.5 points of the stationary targets; no transition between non-adjacent states; snow never accumulates above 2 °C |
| `nature/awareness.ts` | sight, hearing, smell fill and decay | crouched still player in tall grass at 40 m is not detected by a deer in 10 s; standing walking player is detected (wary) in under 2 s at 40 m; smell triggers only downwind; Grime 80 halves smell range |
| `nature/behaviour.ts` | class state machines: `step(state, inputs, dt)` | each class reaches flee or fight per its thresholds; bluff chance statistically 0.6 over 10,000 rolls; coiled_defender never enters a chase state; herd alarm ripple timing 0.3 s |
| `nature/boids.ts` | herd, flock and pack steering | separation never below 0.8 × separation_m in a 30-member herd over 60 s; flock regroups within 150 m after a flush |
| `nature/spawn.ts` | cell expected counts, Poisson groups, epoch rules, never-in-view gate, killed bitsets | determinism across runs; a cell inside 1.5 km never repopulates on epoch change; materialise refused inside the frustum below 350 m; densities averaged over 1,000 cells within 5% of the table |
| `nature/pressure.ts` | over-hunting pressure, decay | 10 kills of a 10-animal range gives ×0.4 floor; half-life 3 days ±1%; legendaries excluded |
| `nature/killQuality.ts` | proper load, stars, clean, mortal wound | every worked example row in e.4 reproduces exactly (uses gunplay's damage function) |
| `nature/sign.ts` | track emission, lifetimes by surface and weather, synthesised sign for far groups | snow prints last 24 game h; rain multiplies life by 0.25; synthesised sign is identical on two calls |
| `nature/carry.ts` | carry modes, horse load contribution, whole-carcass price | 60 kg deer on the rack gives load_mult 1.57 with a 100 kg rider and carry 110 |
| `nature/trap.ts` | closed-form catch at check time | P(catch) after 0 h is 0; monotone in time; castoreum ×1.5 |
| `nature/fishing.ts` | Give and Take: tension, stamina, behaviours, fail states | a held max reel against a running 10 kg pike on a casting rod snaps in 1.2 s ±1 tick; bowing through a jump never throws the hook; slack 2.0 s throws it; deterministic replay of an input log gives the same outcome |
| `nature/herding.ts` | flight zone, point of balance, strays, stampede triggers and turning | a rider behind the point of balance moves the animal forward; 3 turns cause a mill; a 1.5 m obstacle parts a stampede |
| `nature/forage.ts` | node respawn and season gates | node respawn day is deterministic; out-of-season nodes yield nothing |

### o.4 Build order (smallest alive wilderness first)

1. **Clock and sky** (`clock.ts`, sky gradient, sun and moon squares): a day passes in 48 minutes on the existing terrain scaffold.
2. **Weather cycling** for one region (Big Lonesome): chain, wind, rain and dust particles, fog, wetness tint. Deterministic from the seed.
3. **A deer herd** (herd_grazer + awareness + boids + quadruped_ungulate model + walk and bound gaits): it grazes, looks up, flags and flees in a ripple.
4. **Rabbits** (instanced skittish small game), **crows** (flocking bird with an alarm call that spooks the deer), **one hawk** (raptor soar and stoop on a rabbit), and **a coyote** (pack_hunter of one that trails the player and yips at dusk). Ambient sound beds and four recipes. This is the "alive" milestone.
5. Spawning and LOD (cells, epochs, never-in-view, impostors) with the Big Lonesome table.
6. The hunting loop: gunplay hit zones on animals, `killQuality`, Toy Tip-Over, Bundling, shoulder carry and the horse rack, selling. Keeper's Eye with tracks.
7. Dangerous animals and fairness: territorial_bruiser (black bear), coiled_defender (rattlesnake), the predator director, pins, horse event mapping.
8. Fishing (Give and Take) at one spot with four species.
9. Livestock, herding, stampedes; the camp dog and petting; the camp chicken.
10. The remaining regions' tables, all weather states and events, foraging, trapping.
11. Legendaries, one region at a time, starting with Big Brenda (uses herding) and the Gentleman Bear (uses the bruiser and etiquette).

### o.5 Open questions for the owner and coordinator

1. **Seasons and the calendar** (systems, story): compressed 14-day seasons need the calendar to show "Spring, Tuesday" rather than "3 April", and a 56-day year rolls the year past 1893 after about 45 real hours; the story may prefer to pin the year and loop seasons.
2. **Quality rule** (systems): adopt "third star needs both the proper load and vitals"?
3. **Roster cap**: the brief's 70 to 90 roster includes fish, which forced subspecies into variants and some small critters into ambient life. Confirm the reading.
4. **Sense input** (systems controls): T and D-pad up for the Keeper's Eye.
5. **Horse doc rows** (horse designer): goose or swan charge, thunder, hail, skunk spray as fear stimuli; the game rack and its slots.
6. **World data** (world designer): adopt winter snow for four regions; add paper birch near Lake Hush (birch sap); place ranch stock ponds; confirm the eight legendaries placed on non-legendary POIs; the world table's lynx and the black-tailed deer, Roosevelt elk and desert bighorn are variants here.
7. **Combat AI** (design/ai.md does not exist yet): accept the c.10 contract.
8. **Legendary count** (systems says 12 common-legendary species and 6 legendary fish; world placed 8 and 7): this document has 16 and 8.
