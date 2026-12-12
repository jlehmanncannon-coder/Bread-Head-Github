# Off the Rails: world map design

This is the design reference for the world of *Off the Rails*: where the eight regions sit, what is in them, how big it all is, how long it takes to ride across, and how a browser engine can stream it. The game repo's own files win wherever they differ: `docs/BRIEF.md`, `story/` and the world owner's `design/world.md`. The build session can pull anything useful from here. The same material is on the repo branch `world-reference`, in `design/world-reference/`.

The region map (shapes from `game/src/sim/placeholderWorld.ts`) is drawn in the shared design doc.

## The Territory at a glance

| Target | Value | Where it comes from |
|---|---|---|
| World box | 14 km east-west by 12 km north-south (168 km²) | Brief |
| Playable land | At least 120 km² | Brief; the rest is sea, cliffs and the map edge |
| Units | 1 unit = 1 m, Y up, +X east, +Z south, origin at the north-west corner | Brief |
| Regions | 8, each with an anchor town | Brief |
| Ride across, east to west | About 17 minutes at a full gallop (14 m/s) | 14 km at the brief's gallop speed |
| Ride corner to corner | About 22 minutes at a gallop | 18.4 km diagonal |
| Rail | One trunk line west to east, ending at Grand Terminus, plus branches proposed in the travel tab | Repo placeholder world; travel tab |
| Day length | 48 real minutes | Wildlife tab |

## The eight regions

| Region | Where | Land | Anchor towns | Detail from this pack |
|---|---|---|---|---|
| Hollerhorn Mountains | North | Alpine, snow line, mines | Pickaxe | Central west tab (the high range, its mines and avalanche chutes) |
| The Whisperpines | North-west | Giant conifers, logging | Splinter | Central east tab (the forest, log-drive chase, river crossings) |
| Buttermilk Valley | North-centre | Farms, orchards, old money | Humble Pie, Harrowgate Hall | East coast tab (the family estate, villas, racecourse) |
| Big Lonesome | Centre | Tallgrass prairie, cattle | Adequate | Central west tab (a full 64-building plan of Adequate) and central east tab (the horse-breeding hub, wild herds, races) |
| Hickory Hollows | East | Wooded hills, coal, moonshine | Second Thoughts | Nothing yet: open for the world owner |
| The Gilded Delta | South-east coast | Delta, industry, wealth | Grand Terminus | City tab (9 districts) and east coast tab (delta, cannery town, smuggling coves, tides) |
| Mudcat Bayou | South | Swamp, stilt shacks, gators | Crawdad Landing | Central east tab (the bayou town, boat channels, riverboat) |
| The Scorch | South-west | Desert, mesas, canyons | Last Resort, Mild Peril | West tab (mesas, canyons, the cave shootout mapped phase by phase, the gang's church hideout) and central west tab (salt flats) |

The region tabs were first drafted on a 16 by 12 km grid of twelve smaller areas. Sizes, layouts, counts and mechanics carry over to the eight regions above. Their x and y coordinates do not: re-place them on the region shapes in the map.

## How much is in it

All numbers are design targets. The content tab compares them with the genre benchmark; those benchmark figures are estimates from public sources, not official counts. The story mission count sits just above the benchmark of 104 to 110, as asked.

| Content | This plan |
|---|---|
| Story missions | 112 |
| Stranger mission chains | 30 |
| Random encounter types | 48 |
| Points of interest | About 560 |
| Secrets | 44 |
| Collectible sets | 12 sets, 382 items |
| Hideouts | 18 |
| Animal species | 72 base species, 236 variants |
| Legendary animals and fish | 17 animals, 14 fish |
| Horse breeds | 24, with a coat-genetics model |
| The city | 9 districts, about 1,640 buildings, 152 interiors |

The places, secrets and content tab breaks this down by region.

## Story ties

The repo's `story/plot.md` is the story. Each chapter leans on one region, so a region can be built and polished in the order the chapters need it.

| Chapter | Main region |
|---|---|
| 1. It'll Do | Big Lonesome (Adequate) |
| 2. Old Money | Buttermilk Valley (Harrowgate Hall) |
| 3. Tall Timber | The Whisperpines |
| 4. The Deep Dark | Hollerhorn Mountains |
| 5. Dry Spell | The Scorch |
| 6. Low Water | Mudcat Bayou |
| 7. Roll Call | Grand Terminus and the Convention |
| Epilogue: Second Thoughts | Hickory Hollows |

The brief also pins a later Big City expansion, reached by steamship from Grand Terminus or by rail over the mountains. The travel plan keeps a ship route and a rail line that leave the map edge so that expansion can plug in.

## How it gets built in the browser

The full plan is in the build and streaming tab. It builds on the engine code already in the repo (`game/src/sim/`).

- **Chunks.** 256 m square chunks, a 55 by 47 grid (2,585 chunks). Terrain is generated from the world data in Web Workers, so nothing large is downloaded for the ground itself.
- **Look.** Terrain columns are quantised into blocky steps; buildings and props come from the shared model kit as instanced and batched meshes.
- **Streaming rings.** Full detail near the player, simpler meshes further out, and a cheap far ring so mountains and the city skyline are always visible.
- **Floating origin.** The world shifts back to the player every 1,024 m so physics and rendering stay precise across 14 km.
- **Physics.** Rapier heightfield colliders only for nearby chunks.
- **Trains.** They run on a timetable everywhere, and are only simulated in full near the player.
- **Budgets.** Mid-range PC: 900 draw calls, 3 million triangles, 2 GB. Low-end: 350 draw calls, 1 million triangles, 1.2 GB. Download under 250 MB, about 10 MB to start playing.

## Open questions for the build team

1. **First playable slice.** Build Big Lonesome and Adequate first, since Chapter 1 happens there and the owner wants a playable build before more content, or rough in all eight regions at low detail first.
2. **Blocky or smooth terrain.** The plan assumes quantised blocky terrain; the engine owner should confirm.
3. **Hickory Hollows** has no detailed design yet.
4. **Coordinates** in the region tabs need re-placing on the eight region shapes.
5. **Minor place names** in the region tabs don't yet follow the brief's plain, honest naming style (Adequate, Mild Peril) and can be renamed freely.
