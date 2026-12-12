> **Canon note (added when aligning with the game repo).** This file was written before the repo's
> `docs/BRIEF.md` was known. Canon names have been swapped in mechanically (the Territory, Harrowgate
> Transcontinental, Plunkett National Detective Agency, Cash Calloway, Grand Terminus, Adequate,
> Pickaxe, Splinter, Crawdad Landing). Still from the old draft: coordinates on a 16 x 12 km grid,
> the 12 sub-region names, minor place names, and story hooks that mention the earlier draft's cast
> (Sundown Seven, Zeke, Two-Fuse, Wendell, Granny Ott, Senator, Bramble, Marsh, Silas Crane, the
> Gilded Spurs, Mrs. Pennywhistle, "Halo and Horns"). The repo's `story/` and `design/world.md`
> win wherever they differ; see `README.md` in this folder for the region mapping.

# Column B: Whitecrown Range, Kettle Valley, Glass Flats

Region design for cells B-N, B-M and B-S (x 4-8 km). Builds on `00-world-frame.md`; nothing in the frame is changed. Elevations are metres above sea level (1 block = 1 m). The east coast is 0 m; column B sits between 140 m (salt pan) and 1,180 m (Mount Grumble).

Water through column B: Kettle Creek rises in Frostbite Basin (x 6.0, y 1.6), drops south through Kettle Gap (x 6.1, y 3.9), runs along Adequate's east edge (x 6.2, y 6.1) and dies in Kettle Sink on the Glass Flats (x 6.4, y 9.6). The Molasses River rises at Molasses Springs (x 7.0, y 1.0) and leaves east into Timberfall Woods at (x 8.0, y 1.3).

Rail through column B: Sunset Main enters from Dry Tooth at (x 4.0, y 6.35), passes the Crooked Elbow Cut (repeatable robbery site), reaches Adequate Depot (x 5.75, y 5.95) and exits east to Twin Forks at (x 8.0, y 5.9). The Silver Spur enters from Splinter at (x 8.0, y 2.7) and ends at Pickaxe (x 6.9, y 2.4). The Bayou Branch enters from Crawdad Landing at (x 8.0, y 10.4), crosses the Glass Flats on a causeway, stops at Brine Junction (x 5.6, y 10.2) and exits west to Redhollow at (x 4.0, y 10.1).

---

## B-N: Whitecrown Range (x 4-8, y 0-4)

**Identity.** The roof of the Territory: a white wall of peaks that the whole map can see, with Mount Grumble grumbling (literally: it emits low rumbles before avalanches) over everything. It is the survival region: cold meter, deep snow that slows horses to a trot, the best pelts, and the loneliest views in the game. Nobody in the story has to come here, which is exactly why the player will want to.

**Terrain and elevation.** Foothills 420-600 m along the south edge (y 3.4-4.0), pine belt 600-800 m, treeline at 820 m, snowline at 880 m (drops to 760 m in winter weather states). Mount Grumble summit 1,180 m, the highest point of the map. Northern edge (y 0-0.4) is impassable cornice and sheer cliff, the world border.

| Sub-zone | Centre (x, y) | Elevation | Character |
|---|---|---|---|
| Grumble Massif | 6.2, 1.0 | 900-1,180 m | Summit block, ridges, glacier tongue, avalanche chutes |
| Frostbite Basin | 5.4, 1.8 | 840-900 m | Bowl of three alpine lakes, wind-scoured meadows, Kettle Creek source |
| Molasses Springs | 7.2, 1.1 | 860 m | Steaming hot springs that birth the Molasses River; warm zone that resets the cold meter |
| Pickaxe Shelf | 6.9, 2.4 | 720 m | Bench of mine dumps, the rail terminus, Pickaxe camp |
| Pinewalk Foothills | 5.0, 3.4 | 420-650 m | Pine and aspen slopes, elk country, the gentle way up from Kettle Valley |

**Settlement: Pickaxe (mining camp).** Centre (6.9, 2.4), 720 m. Population 45 (all men except the cook and the assayer). 19 structures on a 260 m x 140 m shelf, laid out as one crooked street ("The Drift") climbing from the rail turntable at the east end to the Lucky Strike adit at the west end.

| Building / service | Notes |
|---|---|
| Silver Spur terminus: platform, turntable, coal bin, water tank | Fast travel by rail to Splinter and Bridle Springs |
| Pickaxe Assay and Post (shop, post) | Buys ore, nuggets, pelts at +15%; sells cold-weather gear (bearskin coat, mittens that reduce gun handling by 10%) |
| The Snowed-In (saloon, 1 room) | Has been "temporarily closed due to snow" for eleven years; it is open |
| Cookhouse and bunkhouse x3 | Cook Nellie Frostbuckle sells hot stew (cold meter refill) |
| Doc's tent | Frostbite cures, a dentist chair made of a mine cart |
| Stable and sled shed | Rents a dog sled (4 huskies, 9 m/s on snow, 3 m/s on dirt) |
| Lucky Strike adit (enterable mine, 3 levels, 420 m of tunnel) | Mine foreman quest line |
| 9 miners' shacks, 1 enterable | Interior: card game, bounty board |

NPC roles: foreman Ambrose Tallow (mine quests), assayer Dorcas Penny (fence for ore), cook Nellie Frostbuckle, trapper Fenwick "Two Hats" Lark (wears two hats for warmth; hunting quest giver), sled master Olaf Brisket, 8 ambient miners.
**Unique hook:** Pickaxe has a camp-wide "Echo Law": nobody may fire a gun or shout above the camp, because the Rumble Chutes hang directly over it. Gunfire inside town raises an avalanche warning bar; three shots in 30 s trigger a scripted (survivable) slide that buries the street to roof height and starts a dig-out side event. Wanted level in Pickaxe is raised by noise, not by crime.

**Landmarks and POIs.**

| # | Name | x, y | Elev. | What happens there |
|---|---|---|---|---|
| 1 | Mount Grumble summit | 6.2, 1.0 | 1,180 | Climb via the Goat Stair (switchback path, foot only for the last 120 m). Summit cairn with a register book; signing it is a collectible. View of the whole map; the sea is visible on clear days. Rare Whitecrown eagle feathers |
| 2 | The Rumble Chutes | 6.0-6.6, 1.3-2.1 | 900-1,100 | Five named avalanche paths (see Hazards) |
| 3 | Frostbite Basin lakes: Teacup, Saucer and Spill | 5.1, 1.7 / 5.5, 1.9 / 5.8, 1.6 | 850-880 | Ice fishing (cutthroat-style trout), frozen-lake horse-sliding physics, Spill Lake drains into Kettle Creek |
| 4 | Molasses Springs | 7.2, 1.1 | 860 | Hot pools, steam vents; bathing restores health core and Cash sighs "Finally, civilization"; Mrs. Pennywhistle appearance spot (holding a towel) |
| 5 | Old Snowbelly's Den | 4.6, 1.2 | 870 | Legendary white grizzly lair, a cave in a moraine; legendary hunt |
| 6 | Crag Goat Ledges | 4.3-4.8, 0.6-0.9 | 950-1,050 | Mountain goat herd on cliff bands; ledge-walking hunt, fall risk |
| 7 | Bighorn Saddle | 7.5, 0.7 | 980 | Bighorn rams rutting in autumn weather states; headbutt sounds audible at 600 m |
| 8 | Elk Meadow (Pinewalk) | 5.0, 3.3 | 520 | Elk herds at dawn, wolf pack (6) at dusk; best early pelts |
| 9 | Frozen Stagecoach | 5.6, 2.8 | 760 | 1870s coach locked in ice; treasure map piece 1 of the "Whitecrown Strongbox" hunt |
| 10 | Kettle Gap | 6.1, 3.9 | 430 | Gorge where Kettle Creek leaves the mountains; rope bridge, salmon-style fish run in spring |
| 11 | The Listening Post | 7.6, 2.0 | 830 | Abandoned H.T. survey station with a working heliograph; flash messages to Adequate for a side-quest chain |
| 12 | Marmot Meadows | 5.3, 2.4 | 800 | Marmots that whistle when the player is spotted (an alarm system you can exploit: they also whistle at hidden predators) |

**Hideouts, camps, caves.**

- **Frostjaw Camp** (4.5, 2.6): band of 10 mountain bandits in a cluster of snow-caves and a lean-to; they use avalanche triggers as traps.
- **Lucky Strike lower level** (inside Pickaxe adit): claim-jumpers (6), unlocked by Tallow's quest.
- **Trapper cabin, Two Hats' place** (5.2, 3.0): player camp spot with stove and stash.
- **Icehouse Cave** (7.0, 0.5): ice cave with blue light, a frozen mammoth-sized bison skeleton, collectible.

**Roads and trails.** Grumble Road (wagon, 4 m wide) from Adequate north through Kettle Gap to Pickaxe, 6.4 km with 11 switchbacks. Goat Stair (foot path) Pickaxe to summit, 2.1 km. Basin Trail (horse) Pickaxe to Frostbite Basin to Old Snowbelly's Den. Springs Trail Pickaxe to Molasses Springs, 1.5 km. Silver Spur rail along the south flank, with one snowshed tunnel (220 m) at (7.6, 2.6).

**Hazards and weather.** Cold meter above 820 m (drains in 4 min without coat, 20 min with bearskin coat; refills by fire, stew, springs). Deep snow: horse max speed trot above 880 m except on packed trails. Whiteout weather state (visibility 30 m, 15% of time above 900 m). Thin ice on the three lakes (cracks at 2 levels of warning; breaks under a horse). Avalanches in the **Rumble Chutes**: Old Grouch (6.0, 1.4), the Long Sigh (6.2, 1.6), Pennywhistle's Drop (6.4, 1.7), Twin Grumbles (6.5, 1.9), the Tin Roof (6.7, 2.1, the one above Pickaxe). Each has a trigger meter fed by gunfire, explosions and the player's weight on the release zone; the mountain rumbles 3 s before a slide (audio and controller rumble). Slides are physics debris volumes that bury and carry; dig out by button mash in 10 s or lose a health core.

**Signature activities.** Legendary hunt (Old Snowbelly), goat ledge hunting, ice fishing, summit climb, avalanche ambushes (trigger a chute onto a bandit camp), dog sledding, Whitecrown Strongbox treasure hunt, the noise-law Pickaxe town.

---

## B-M: Kettle Valley (x 4-8, y 4-8)

**Identity.** Golden scrub grassland in a broad creek valley, cattle on every hill and the first real town of the game. The Sunset Main runs straight through it, which makes it the place where the player's two lives collide first: the train robbery, the reward poster, the Plunkett agents' arrival. Warm, busy and easy to ride, it is the game's "home town" region.

**Terrain and elevation.** Valley floor 220-260 m along Kettle Creek (x 6.0-6.3). Rolling benches 280-340 m east and west. The Elbow Hills ridge (x 4.0-4.9, y 5.8-6.8) rises to 360 m and is where the railroad has to cut through. Southern edge slopes down to the salt at 160 m (y 8.0).

| Sub-zone | Centre (x, y) | Elevation | Character |
|---|---|---|---|
| Elbow Hills | 4.5, 6.3 | 300-360 m | Broken ridge, rock outcrops, the Crooked Elbow ambush site |
| Kettle Bottoms | 6.1, 5.0 | 230 m | Creek meadows, cottonwoods, fishing holes |
| Adequate and the Stockyards | 5.8, 6.1 | 240 m | Town, rail yard, cattle pens |
| Dewlap Range | 7.2, 6.8 | 270-310 m | Open cattle range, line camps, windmills |
| Simmer Bench | 5.0, 7.5 | 200-260 m | Dry south bench sloping to the Glass Flats, homesteads, rattlesnakes |

**Settlements.**

| Settlement | x, y | Size | Notes |
|---|---|---|---|
| Adequate | 5.8, 6.1 | Town, pop. 310, 64 buildings | Full plan below |
| Dewlap Ranch | 7.3, 6.6 | 9 buildings | Biggest cattle outfit; source of the Ch2 stampede herd (1,200 head). Ranch boss Marigold Dewlap gives cattle-drive and rustler jobs; ranch-hand jobs pay daily |
| Ladle Bend Trading Post | 7.6, 4.6 | 4 buildings | Trading post on the Grumble Road junction: store, smithy, corral, outhouse with a famous view. Trader Bartholomew Quill buys anything shaped like a horseshoe |
| Pickering Homestead | 4.9, 7.4 | 3 buildings | Widow Pickering and nine children; Halo side chain (fix the windmill, chase off rustlers) |

### Adequate town plan

Footprint 820 m E-W x 480 m N-S, centred on (5.8, 6.1). Town grid in metres from the town's NW corner (5.39, 5.86).

**Street layout.**

- **Spout Street** (main street, E-W, 24 m wide, 700 m long, y 180 m): every saloon fronts it. Plank boardwalks both sides, hitching rails every 20 m.
- **Rail Row** (E-W, y 80 m): runs along the tracks; depot, freight, stockyard spur.
- **Handle Lane** (N-S, x 220 m), **Lid Street** (N-S, x 420 m), **Steam Alley** (N-S, x 600 m, narrow 6 m, the stealth route behind the saloons).
- **Copper Row** (E-W, y 300 m): homes, church, school.
- **Creek Road** along the east edge (x 760 m) with the **Rattle Bridge** (wooden, 30 m) crossing Kettle Creek to the stockyards and "The Other One".
- **Grumble Road** leaves north from Lid Street; **Glass Road** leaves south from Handle Lane.

**Why six saloons.** The six founding families arrived on the same wagon train, fell out over the last pickle, and each built a saloon so they would never have to drink together. All six still feud. A town side chain ("Peace Pipe") tries to reconcile them.

**Buildings (64 total; E = enterable interior).**

| # | Building | Grid (m) | E | Notes |
|---|---|---|---|---|
| 1 | Adequate Depot (H.T.) | 400, 70 | E | Ticket office, telegraph key, waiting room, platform 180 m. **Poster site A**: depot notice board |
| 2 | Water tower and coal stage | 470, 60 | | Climbable; sniper spot |
| 3 | Freight shed | 300, 70 | E | Crates for cover, stealth loot |
| 4 | Dewlap Stockyards (pens for 400 head, loading chute) | 800-900, 40-160 | | Across the creek; stampede start |
| 5 | **The Whistling Kettle Saloon and Hotel** (saloon 1, 2 floors) | 380, 160 | E | Main saloon, piano, 6 rooms upstairs, **the Velvet Room** back parlour with the "Full House" poker table, a gang meeting room on the 2nd floor |
| 6 | **The Second Saloon** (saloon 2) | 300, 160 | E | Named by a founder who lost the race to open first |
| 7 | **The Brass Spittoon** (saloon 3) | 470, 200 | E | Rough bar, brawls, arm-wrestling minigame |
| 8 | **The Soggy Biscuit** (saloon 4) | 560, 160 | E | Saloon and food; free soggy biscuit with every drink (health snack) |
| 9 | **Temperance Hall** (saloon 5) | 200, 200 | E | A saloon that serves only lemonade; owner Prudence Lemmon is the most dangerous drunk-tosser in town |
| 10 | **The Other One** (saloon 6) | 830, 220 | E | One-room shack across Rattle Bridge; nobody remembers its real name; Plunkett agents always search it last |
| 11 | **Sheriff's Office and Jail** (Sheriff Hap Doolittle) | 470, 150 | E | Front office, gun rack, 3 cells (one with a loose bar), Hap's rocking chair on the porch with a flip sign "RETIRED / UN-RETIRED". Bounty board inside. **Poster site B**: office porch board |
| 12 | **Grand Territory Hotel** | 260, 140 | E | Nicest hotel; restaurant serves "Potage à la Harrowgate". Plunkett agents' HQ in Ch2: Bramble's suite, room 3 (clipboard on desk at dawn, on Bramble's belt by day) |
| 13 | Mercantile and General Store (Hiram Sallow) | 340, 200 | E | Guns lite, food, hats; Cash buys the bigger hat here. **Poster site C, the hero poster wall**: the 3 m board on the store's west wall facing Spout Street, where the Ch1 "Poster Child" REWARD poster is pasted up live |
| 14 | Gunsmith: Barrel and Bore (Odalys Ruiz) | 520, 200 | E | Weapon upgrades, range out back |
| 15 | Bank of the Territory (H.T.-owned) | 430, 200 | E | Robbable; vault 2 x 2 m |
| 16 | Telegraph and Post | 410, 120 | E | Dad's telegrams arrive here; Bramble stands outside it in the stampede |
| 17 | Barber, bath and dentist (one chair, three jobs) | 600, 200 | E | Hair and beard styling |
| 18 | Stable and Livery (Josiah Hock) | 150, 160 | E | Horse care, rental, saddle shop |
| 19 | Blacksmith | 120, 200 | | Horseshoe upgrades |
| 20 | Doctor (Dr. Amity Gauze) | 650, 160 | E | Medicine, tonics |
| 21 | Undertaker (Mortimer Gloam) | 680, 200 | E | Buys bodies, sells caskets as hiding spots (works in Bramble's Itinerary) |
| 22 | Butcher | 720, 160 | | Sells meat, buys carcasses |
| 23 | Fizz's Wagon pitch | 360, 240 | E | Professor Fizz's tonic wagon parks here Ch2; "Disguise the Disguise" shop |
| 24 | Kettle Gazette (newspaper) | 240, 240 | E | Headlines update with player deeds |
| 25 | Church of the Patient Kettle | 400, 320 | E | Bell tower (climbable) |
| 26 | Schoolhouse | 520, 320 | E | Night-school etiquette class Cash is suspiciously good at |
| 27 | Town Hall and Mayor's office | 300, 320 | E | Mayor Thaddeus Purl |
| 28 | Cattlemen's Club | 640, 300 | E | Ranch bosses' poker (higher stakes than the Velvet Room) |
| 29 | Laundry (Mei Lin Ho) | 700, 260 | | Washes outfits, quietly finds Cash's monogram |
| 30 | **Mulberry's Barn** | 120, 400 | E | Big empty red barn on the SW edge, 20 x 30 m, hayloft. The "Bramble's Itinerary" decoy: the rewritten schedule sends all twelve Plunkett agents here to guard nothing |
| 31-34 | Corrals, wagon yard, windmill, cistern | various | | |
| 35-64 | 30 houses (6 enterable), outhouses, sheds | Copper Row and south | | Ambient life, burglary targets |

**NPC roles.** Sheriff Hap Doolittle; Deputy Clyde Ferrule (eager, 19); 6 saloon owners (Gus Kettleby, Whistling Kettle; Annabel Second; Big Lou Spittle, Brass Spittoon; Ma Crumb, Soggy Biscuit; Prudence Lemmon, Temperance Hall; "Nobody", The Other One); hotel clerk Percival Doily; storekeeper Hiram Sallow; gunsmith Odalys Ruiz; banker Ignatius Plume; telegraph clerk Wilma Dot; doctor Amity Gauze; undertaker Mortimer Gloam; stableman Josiah Hock; Mayor Thaddeus Purl; Gazette editor Fern Inkwell; 40 ambient townsfolk on schedules.

**Unique hook.** Adequate is the game's living "reaction town": its poster wall, newspaper headlines, saloon chatter and Hap's sign all change after every mission, and after the Ch1 poster goes up any NPC can play a "Hey, don't you look like..." recognition beat unless Cash's hat/disguise score is high enough.

**Mission staging in town.**

- **Ch1 "Poster Child".** Cash rides in along Spout Street from the west; at 330 m Hiram is pasting the poster on the store wall (#13). Copies appear at the depot (#1) and sheriff's porch (#11); the player can tear them down (Horns +1 if seen).
- **Ch2 "Disguise the Disguise".** Fizz's wagon (#23).
- **Ch2 "Bramble's Itinerary".** Plunkett agents sweep saloons in itinerary order (#5 at 9:00, #6 at 9:05, then #7, #8, #9, #10). Player uses Steam Alley, rooftops of the saloon row and the undertaker's caskets to reach Bramble at the hotel (#12), swap the clipboard page, and watch the squad march to Mulberry's Barn (#30). Optional: lock them in.
- **Ch2 "Full House".** Velvet Room in the Whistling Kettle (#5): round table for 5, Granny Ott facing the door, Bramble with his back to the mirror (Granny reads his cards in it), Hap dozing, Marsh watching Cash's grip from the bar arch.
- **Ch2 "Stampede!" route.** A Gilded Spur gunshot spooks 1,200 head in the Dewlap Stockyards (#4). The herd pours over Rattle Bridge (it collapses after 200 head; the rest ford the creek), funnels into Spout Street at the east end (x 760 m), runs the full 700 m of saloons west, splits around the bank and the sheriff's office, and exits onto the open range past the livery (x 120 m), then fans out on Simmer Bench. Bramble freezes mid-street outside the telegraph office (#16) reading his schedule; the honor choice is a rope-and-yank rescue from horseback in a 6 s window or riding past. Breakable props along the route: 40 barrels, 12 hitching rails, Fizz's wagon (explodes in pink smoke). Mrs. Pennywhistle stands on the Whistling Kettle balcony with tea.

### Crooked Elbow Cut: repeatable train-robbery site (the Ch1 Great Train Job itself is at Bellyache Cut, 3.8, 6.6, in column A; this design is reused for free-roam robberies and as the Ch1 escape route)

The Sunset Main climbs over the Elbow Hills between Dry Tooth and Adequate. The section from (4.20, 6.40) to (4.95, 6.15) is designed for robbery.

| Feature | Position | Spec |
|---|---|---|
| Approach grade | 4.00-4.30 | Track climbs 1.6% from 290 m to 335 m; trains slow from 15 m/s to 7 m/s |
| West Cutting ("The Throat") | 4.30-4.45, 6.38 | 150 m long, walls 9 m high, 8 m apart; loose boulders on top (dynamite drops them on the track) |
| The Elbow (S-curve) | 4.45-4.70, 6.25-6.40 | Two reverse curves of 180 m radius; driver cannot see past 60 m. Blind spot at 4.58, 6.33: the **quiet approach** cow (Granny's fake cow on wheels) goes here |
| Thirsty Tom water tower | 4.75, 6.22 | 12 m wooden tower, 40,000 l tank, scheduled water stop (60 s). **Loud approach**: Two-Fuse blows two legs; the tank falls across the track and floods the cutting |
| East Cutting ("The Gullet") | 4.78-4.92, 6.18 | 140 m, walls 6 m; escape route for the gang's horses on a goat path up the south wall |
| Section-hand shack | 4.72, 6.25 | Telegraph line pole; cut the wire or the Adequate sheriff arrives in 3 min |
| Overlook Rock | 4.62, 6.48 | 30 m above track; Wendell's sniper perch |
| Gang horses picket | 4.55, 6.55 | Hidden in a draw |

Train (the 3:10 Harrowgate Express), front to back: locomotive, tender, mail car, express car (safe), two passenger coaches, dining car, **two Harrowgate luggage cars** (Cash's monogrammed underwear on a line in the second; the doors are what the player must keep the gang away from), caboose with 4 guards. 120 m total; stopped at Thirsty Tom it fills the curve so the caboose is still in the West Cutting.

**Landmarks and POIs (Kettle Valley).**

| # | Name | x, y | What happens there |
|---|---|---|---|
| 1 | Crooked Elbow Cut and Thirsty Tom | 4.3-4.9, 6.2-6.4 | Repeatable train robbery; Ch1 escape route east of Bellyache Cut |
| 2 | Kettle Bottoms fishing holes (Deep Hole, Lazy Bend) | 6.1, 4.8 / 6.2, 5.4 | Fishing, catfish legend "Admiral Whiskers" |
| 3 | Dewlap windmills | 7.0-7.8, 6.4-7.4 | 5 climbable windmills; cattle-drive checkpoints |
| 4 | Hangman's Cottonwood | 6.6, 5.2 | Old tree, a "nobody was ever hanged here, it just looks like that" sign; stranger mission |
| 5 | Pickering windmill | 4.9, 7.4 | Fix-it Halo chain |
| 6 | Rustlers' Draw | 7.6, 7.7 | Lariat Boys camp (12 rustlers), stolen Dewlap cattle |
| 7 | Simmer Hot Rocks | 5.3, 7.8 | Rattlesnake den, snake-oil ingredient for Fizz |
| 8 | Kettle Valley Race Track | 6.8, 5.6 | 1.2 km oval; weekly horse races |
| 9 | Painted Bluff | 4.3, 5.0 | Old petroglyph wall; drawn trains, then a drawn cow, then a drawn Cash (collectible joke) |
| 10 | The Sleeping Stagecoach | 5.0, 4.5 | Wrecked coach and H.T. strongbox; road ambush spot on the Grumble Road |
| 11 | Ladle Bend Trading Post | 7.6, 4.6 | Trader and fence |

**Roads and trails.** Sunset Main (rail). Territorial Road parallels it 80 m south: Dry Tooth - Adequate - Twin Forks (stagecoach route, coach every 20 in-game min). Grumble Road north to Pickaxe. Glass Road south to Brine Junction (4.3 km). Creek Trail along Kettle Creek. Cattle trails radiating from Dewlap.

**Hazards and weather.** Thunderstorms in summer evenings with lightning-strike grass fires on the benches; flash rises of Kettle Creek (ford depth doubles). Rattlesnakes on Simmer Bench. Stampedes can recur randomly from Dewlap if gunfire happens within 150 m of a herd.

**Signature activities.** Train robbery, cattle drives (Dewlap to Adequate stockyards), horse racing, six-saloon crawl (a drink in each; reward: the "Founders' Pickle"), poker in two tiers, bounty hunting from Hap's board, the poster/disguise system.

---

## B-S: Glass Flats (x 4-8, y 8-12)

**Identity.** A dead-flat white salt pan so bright it hurts, where the horizon floats and things that are not there shimmer into view. It is the speed and sightline region: speed trials, long-range rifle duels, and a desert that lies to you. The Bayou Branch railroad crosses it on a long causeway, and Brine Junction is the only shade for 3 km.

**Terrain and elevation.** Salt pan 140-145 m, flat to within 0.5 m across 10 km² (lowest inland point of the map: Kettle Sink, 138 m). Crust fields and shallow brine pools on the east. Rimrock and low dunes 160-220 m on the south and west edges. Glass Road descends from Kettle Valley at (5.6, 8.0).

| Sub-zone | Centre (x, y) | Elevation | Character |
|---|---|---|---|
| The Mirror Pan | 6.0, 9.8 | 140 m | Hard salt, 2.5 x 2 km, speed trials and duels |
| Kettle Sink | 6.4, 9.6 | 138 m | Where Kettle Creek dies: reed marsh, brine bog, flamingo-pink birds |
| Crust Fields | 7.3, 10.6 | 142 m | Thin crust over mud; breaks under fast horses |
| Bone Dunes | 5.2, 11.4 | 160-210 m | Low gypsum dunes, fossil bones, the region's caves |
| Saltworks Flats | 4.6, 9.2 | 145 m | Evaporation ponds and an abandoned salt company |

**Settlements.**

| Settlement | x, y | Size | Notes |
|---|---|---|---|
| Brine Junction | 5.6, 10.2 | Rail water stop, pop. 28, 14 buildings | See below |
| Saltlick Works (abandoned) | 4.6, 9.2 | 7 ruins | Bandit hideout and salt-boiler interior |

**Brine Junction.** A single row of buildings along the north side of the Bayou Branch, 300 m long, plus the speed-trial grandstand. Buildings: depot with telegraph (E); 2 water towers (one drinks, one leaks); windmill pump; general store "Pinch of Salt" (E) selling water canteens, goggles and the salt-cured jerky that restores stamina; saloon "The Dry Lake" (E) whose beer is warm and proud of it; speed-trial office and timing hut (E); grandstand (200 seats); stable with sand shoes for horses; hotel of 4 rooms (E); 3 houses; cemetery. NPCs: station master Ezra Grit, store owner Opal Shaker, timekeeper Lavinia Tock (runs speed trials with a stopwatch she wears on each wrist), duel master "Far Sight" Hollis Penrose (long-range duels), bartender Cork.
**Unique hook:** Brine Junction is where the Territory comes to set records. A record board on the grandstand shows the player's best times and the fastest NPC times; beating all 6 NPC records unlocks the "Salt Comet" thoroughbred and a speed-sight scope.

**Speed-trial course: The Mirror Mile.** Start line at (5.7, 9.4) in front of a flag gantry. Courses on the Mirror Pan marked by red flags on 3 m poles:

- **Straight Mile:** 1,600 m due east, timed sprint (record to beat: 2 min 21 s, set by Ada "Whipcrack" Fane).
- **Grand Loop:** 4.6 km oval around the pan with 6 flag gates.
- **Mirage Run:** 3.1 km slalom where 3 of the 9 gates are mirages; riding through a mirage gate costs 5 s.
- **Rail Race:** race the 4:40 Bayou Branch freight along the causeway, 2.8 km.
- **Wagon Dash:** Granny Ott's unlockable trial, wagon physics, 2.0 km.
Horses on hard salt gain +8% top speed and lose stamina 15% slower (flat, cool footing) but the ground is so flat that every rider is visible from 2 km.

**Mirage mechanics.** Active 11:00-16:00 in-game on clear days.

- **Heat shimmer:** distortion shader on everything beyond 250 m; rifle scope sway +30% past 400 m.
- **Phantom objects:** a spawn pool of 12 mirage set-dressings (Nowhere Springs, a lake with palm trees, a floating train, a second Brine Junction upside down, a herd of horses, a giant teacup with Mrs. Pennywhistle). Rendered past 400 m, fade between 300 and 150 m, gone inside 150 m. The player's map pins and compass do not show them.
- **Ghost riders:** enemies beyond 500 m show 1-2 offset duplicates; only the real one has a muzzle flash and casts a shadow (the readable tell).
- **Double horizon:** distant landmarks appear 30-60 m higher than true; affects rangefinding (bullet drop matters).
- The slow-aim ability ("Squint") strips mirage duplicates for its duration.

**Landmarks and POIs.**

| # | Name | x, y | What happens there |
|---|---|---|---|
| 1 | The Mirror Mile gantry and grandstand | 5.7, 9.4 | Speed trials |
| 2 | The Thousand Paces | 6.6, 9.0 | Long-range duel ground: two stone markers 1,000 m apart; Hollis Penrose's six duelists (scoped rifles, mirage active) |
| 3 | Kettle Sink | 6.4, 9.6 | Bird hunting, reed stalking, Kettle Creek's end; brine bog hazard |
| 4 | The Salt Causeway | 5.6-8.0, 10.2-10.4 | Bayou Branch embankment 2.4 km long, 3 m high; train robbery spot with a swing bridge over the Crust Fields drain |
| 5 | Nowhere Springs | 7.0, 11.0 (mirage) | A town that only appears in the heat; at 16:00 the real ruin is revealed: a well with a treasure map piece |
| 6 | Saltlick Works | 4.6, 9.2 | Abandoned saltworks; Brine Rats gang hideout |
| 7 | The Sunk Stagecoach | 7.4, 10.8 | Stagecoach half-sunk in crust; gold strongbox, mud-physics recovery |
| 8 | Bone Dunes fossil bed | 5.0, 11.5 | Giant fossil skeleton; paleontologist side quest (Dr. Euphemia Rake) |
| 9 | Echo Arch | 4.4, 11.0 | Gypsum arch; long-range sniper perch over the pan |
| 10 | Glass Road Descent | 5.6, 8.0 | Switchback down the rim; first view of the Flats |
| 11 | Lightning Field | 7.5, 9.0 | Iron-rich salt where storms strike; fulgurite "glass" collectibles (why the Flats are called Glass) |

**Hideouts, camps, caves.**

- **Saltlick Works** (4.6, 9.2): Brine Rats gang, 14 members, boiler house interior, salt cart rail for a mine-cart-style escape.
- **Dune Cave** (5.3, 11.6): Bone Dunes cave with a smuggler's cache and an underground brine lake.
- **Causeway culvert** (6.8, 10.3): player hideout spot under the railroad.

**Roads and trails.** Glass Road (Adequate to Brine Junction). Old Salt Track west to Redhollow along the rail. Causeway service track east toward Crawdad Landing. Open pan: ride anywhere.

**Hazards and weather.** Salt glare: without goggles the screen whites out by 20% at noon. Heat: stamina drain doubles 12:00-15:00. Brine bogs in Kettle Sink and Crust Fields: horses at gallop break crust (8% chance per 50 m on Crust Fields), sinking to the knees for 5 s. Dust devils (pull loose items, can unseat a rider). Flash storms (5% of days): 2 cm of water floods the pan, turning it into a literal sky-mirror (perfect reflections, rider visibility at night rises), and lightning strikes the Lightning Field.

**Signature activities.** Speed trials, long-range duels, mirage-hunting (find all 12 mirages), fulgurite collecting, causeway train robbery, salt-crust strongbox recovery.

---

## Unlock proposal for column B

- **Kettle Valley:** open from Ch1 (with Tumbleweed Flats).
- **Whitecrown Range:** opens after Ch2 "Telegram for Mr. Harrowgate" (Two Hats Lark writes to the gang asking for a hand with Old Snowbelly). Before that, Grumble Road is blocked at Kettle Gap by a "ROAD CLOSED: SNOW" sign and a sleeping deputy; walking past it is allowed but a blizzard state stays locked on above 600 m.
- **Glass Flats:** opens at Ch3 start, because the gang rides through Brine Junction toward Sawtooth Canyons and later takes the Bayou Branch to Crawdad Landing in Ch4. The speed trials unlock with Lavinia Tock's introduction on that ride.

## Issues for the lead

- Elevations assume a sea-level baseline of 0 m at the east coast and a total relief of about 1,180 m. Over 4 km cells that is steep but workable for voxel terrain; the build team may need to compress vertical scale if Unity terrain or chunk streaming struggles with tall columns.
- Mirage phantom objects and ghost-rider duplicates need a render-distance rule that works with GameLift streaming at 1080p; worth a build-agent check.
- The Crooked Elbow Cut sits at x 4.2-4.95, just inside B-M; its approach grade starts at the A-M/B-M boundary (x 4.0), so the A-M designer should match the track and Territorial Road entry at (4.0, 6.35).
