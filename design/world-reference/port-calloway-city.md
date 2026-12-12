> **Canon note (added when aligning with the game repo).** This file was written before the repo's
> `docs/BRIEF.md` was known. Canon names have been swapped in mechanically (the Territory, Harrowgate
> Transcontinental, Plunkett National Detective Agency, Cash Calloway, Grand Terminus, Adequate,
> Pickaxe, Splinter, Crawdad Landing). Still from the old draft: coordinates on a 16 x 12 km grid,
> the 12 sub-region names, minor place names, and story hooks that mention the earlier draft's cast
> (Sundown Seven, Zeke, Two-Fuse, Wendell, Granny Ott, Senator, Bramble, Marsh, Silas Crane, the
> Gilded Spurs, Mrs. Pennywhistle, "Halo and Horns"). The repo's `story/` and `design/world.md`
> win wherever they differ; see `README.md` in this folder for the region mapping.

# Grand Terminus: the big city (D-M, Gilded Delta coast)

Level design for the Territory's only big city: the hub for Chapter 6 (The Grand Continental Railway Convention & Exposition) and the epilogue. It is built inside the fixed frame in `00-world-frame.md`.

## 1. Footprint and benchmark

| Item | Value |
|---|---|
| Built-up land | x 13.20-14.95 km, y 5.20-6.80 km: 1.75 km x 1.60 km = **2.8 km²** |
| Piers and breakwater | out into Gilded Delta coast to x 15.25 (the Long Pier is 300 m) |
| Elevation | shore at 2 m; Main Street rises to 16 m at the Exposition Hall; Prospect Hill (Velvet Heights) peaks at 38 m |
| Buildings | **~1,640** solid building volumes |
| Enterable interiors | **152** full interiors, plus 70 "pocket rooms" (one room each: stairwells, back rooms, loot closets) |
| Daytime pedestrians | 600-900 simulated at peak (see section 14) |
| Trolley | 3 lines, 9.6 km of track, 31 stops |

Change from the brief: the land footprint is 1.75 km x 1.6 km, about 3% under the brief's 1.8 x 1.6 km, so the bay shoreline can sit at x 14.95. The piers bring the full extent to 2.05 km east-west. That is inside the allowed 20%.

**Benchmark comparison (estimates, labelled).** The genre benchmark's biggest city is described as the largest settlement in its series (https://reddead.fandom.com/wiki/Saint_Denis). I found no official area or interior count. Our working estimate from fan map overlays is about 1.0-1.3 km² of built-up area and roughly 25-40 enterable interiors (shops, saloons, hotel, theatre and so on). Both figures are **unverified estimates** for the lead to check. Grand Terminus's targets are **about 2.2-2.8x the area and about 4x the full interiors**, with three trolley lines instead of one network-style line. It also has a canal, a riverboat landing and a sea port in one city.

## 2. City layout at a glance

```
y5.2 +-----------------------------------------------------------+
     | DEPOT WARD (rail yards)  | VELVET HEIGHTS (Prospect Hill)  |
y5.6 |  Grand Union Depot       |  mansions, Heights Incline      |
     +-----+--------------------+----------------------+----------+
     |MOL- | EXPOSITION GROUNDS | FOUNDERS' ROW        |  bay     |
     |ASSES|  Grand Exposition  |  City Hall, bank,    |  piers   |
     |LAND-|  Hall, Jubilee Park|  Plunkett HQ, square    |          |
y5.95|ING  |====== MAIN STREET (y 5.95) ===================> Long Pier
     |river|~~~~~~ TIDEWATER CUT canal (y 6.08) ~~~~~~~~~~~> bay
     |boat | CANAL WARD (Brine Market, drawbridges)         |          |
y6.15|land-+--------------------------+--------------------+ WHARF-   |
     |ing  | GASLAMP QUARTER          |                    | SIDE     |
y6.45|     +--------------------------+                    | docks,   |
     |     | THE KETTLEWORKS (factories, tenements)        | cannery  |
y6.8 +-----+-----------------------------------------------+----------+
   x13.2  13.55                   14.05               14.5        14.95
```

**The Molasses River at the city.** The frame says the river runs south along the C/D boundary (x 12) past the city's west outskirts. To give the city its riverboat landing, this design adds a 1.3 km eastward bend, the **Terminus Bend**: the river leaves x 12.0 at y 5.0, touches x 13.2 between y 5.6 and 6.7, and returns to about x 12.3 by y 7.6. The **Tidewater Cut** is a 1.75 km, 22 m wide canal along y 6.08 that links the Bend to the bay. Riverboats from Crawdad Landing can use it to reach the harbour. (See Issues.)

## 3. Districts

There are nine districts. Building counts are solid volumes. "Int." means full interiors.

| # | District | Grid (km) | Area | Bldgs | Int. | Character |
|---|---|---|---|---|---|---|
| 1 | **Depot Ward** | x 13.2-13.8, y 5.2-5.6 | 0.24 km² | 120 | 14 | Soot, steam and porters. The Grand Union Depot, rail yards, a roundhouse, cheap rail hotels, the freight office and baggage halls. The ward smells of coal and coffee. |
| 2 | **Velvet Heights** | x 13.8-14.95, y 5.2-5.55 | 0.40 km² | 95 | 16 | Mansions on Prospect Hill with lawns, iron fences and topiary shaped like locomotives. The Harrowgate townhouse "Cinderholt" is here, and so is Silas Crane's rented villa. The Heights Incline (a funicular) runs up from Founders' Row. |
| 3 | **Molasses Landing** | x 13.2-13.55, y 5.6-6.8 | 0.42 km² | 150 | 15 | The river waterfront: the Sweetwater Sugar Refinery (two 48 m chimneys), cotton and molasses warehouses, the riverboat landing and the casino boat *Belle of the Bend*. There is a Gilded Spurs safehouse here. Its streets are sticky, and that is a gameplay surface (see section 11). |
| 4 | **Exposition Grounds** | x 13.55-14.05, y 5.6-5.95 | 0.18 km² | 22 | 9 | The Grand Exposition Hall (it counts as one building but holds 6 interior cells), Jubilee Park with the 52 m **Jubilee Wheel**, flag avenues and pavilion kiosks. During Ch6 it is packed with convention-goers in top hats. |
| 5 | **Founders' Row** | x 14.05-14.95, y 5.55-5.95 | 0.36 km² | 280 | 32 | The civic and money core: City Hall, the Terminus Mercantile Bank, Plunkett HQ, the Grand Territory Hotel, Pettibone's Department Emporium and Founders' Square with its bandstand. The facades are cast-iron and stone, 4-7 storeys tall. |
| 6 | **Canal Ward** | x 13.55-14.95, y 5.95-6.15 | 0.28 km² | 190 | 18 | Both banks of the Tidewater Cut: the covered **Brine Market** (fish), chandlers, boat repair, three drawbridges, a steam ferry and gambling cellars. It is a dense two-level world, with towpaths below and streets above. |
| 7 | **Gaslamp Quarter** | x 13.55-14.5, y 6.15-6.45 | 0.29 km² | 270 | 26 | The nightlife district: the Footlight Palace theatre, the Bucket of Knuckles boxing club, a bathhouse, a photo studio, saloons, music halls and an oyster bar. It has the brightest gaslight in the city and the most pickpockets. |
| 8 | **The Kettleworks** | x 13.55-14.5, y 6.45-6.8 | 0.33 km² | 310 | 12 | The industrial south: the Ironmonger foundry, a rivet works (the convention's sponsor, which is a joke), a gasworks with two gasometers, tenements, laundries, a pawn and fence shop, and a soup kitchen. Fog and red light. |
| 9 | **Wharfside** | x 14.5-14.95 (+piers to 15.25), y 6.15-6.8 | 0.30 km² | 203 | 10 | The sea port: five piers, the Long Pier (300 m, at the foot of Main Street), the customs house, Cannery Row, a shipyard slip, the harbourmaster's tower and sailors' boarding houses. Pier-end fights happen over open water. |
| | **Total** | | **2.80 km²** | **1,640** | **152** | |

## 4. Street grid and main avenues

The **block module** is 96 m (east-west) x 64 m (north-south): two building rows of 28 m depth with an 8 m service alley between them. Streets are 16 m wide (8 m roadway plus 4 m boardwalks), avenues 24 m, and Main Street 32 m. The grid runs about 18 blocks east-west by 22 north-south. Velvet Heights breaks the grid with curving drives, and Molasses Landing follows the river.

| Street | Direction / position | Length | Notes |
|---|---|---|---|
| **Main Street** | E-W at y 5.95, x 13.25-14.95 | 1.70 km | 32 m wide, Red Line trolley in the median, gas lamps every 24 m. Runs downhill eastward at 1.0-1.3% from the Hall (16 m) to the shore (2 m). It ends at the Long Pier. During the convention it carries the temporary **Exposition Spur** rail (section 8). |
| **Harrowgate Avenue** | E-W at y 5.60 | 1.50 km | Depot to Velvet Heights foot; Green Line. |
| **Towpath Row** (N and S) | both banks of the Cut, y 6.06 and 6.10 | 1.70 km each | Lower towpaths 3 m below street level, reached by stairs every 100 m. |
| **Lamplighter Avenue** | E-W at y 6.30 | 1.30 km | The Gaslamp Quarter spine. |
| **Smokestack Road** | E-W at y 6.62 | 1.40 km | Kettleworks, freight wagons. |
| **Rivet Street** | N-S at x 13.70 | 1.50 km | From the Depot south to the Kettleworks; Blue Line. |
| **Bolt Street** | N-S at x 14.15 | 1.20 km | Crosses the Cut on the **Bolt Street Lift Bridge**. |
| **Spike Street** | N-S at x 14.50 | 1.50 km | Founders' Square to Wharfside; crosses the Cut on the **Gull Swing Bridge**. |
| **Bayfront Esplanade** | N-S at x 14.93 | 1.55 km | The seawall promenade with piers off it. |
| Numbered cross-streets | 1st (west) to 17th (east) | | Every 96 m between the named streets. |

Three bridges cross the Cut: Rivet Street (a fixed stone arch), Bolt Street (a lift bridge) and Spike Street (a swing bridge). The two moving bridges open for boats on a 6-minute cycle, and that drives the chases: jump a rising bridge, or get cut off by it. There are 14 alleys with fire escapes, and 9 of them are **rooftop access points** to the "high city". The high city is a continuous rooftop route of about 3.5 km over Founders' Row, Canal Ward and Gaslamp, with planks, laundry lines and sign gantries over the streets.

## 5. Trolleys

The trolleys are horse-drawn on the Green Line. The Red and Blue lines use cable-and-steam "dummy" trolleys, a deliberate mix to show off. A trolley runs at 5 m/s with a stop dwell of 12 s. The player can ride (2 cents), drive one in a side job, hijack one when wanted, or fight on its roof.

| Line | Route | Length | Stops | Headway |
|---|---|---|---|---|
| **Red Line** (Main Street) | Molasses Landing (x 13.25) - Main Street - Founders' Square - Long Pier | 1.75 km | 8: Landing, Rivet St, **Exposition Hall**, Bolt St, Founders' Sq, Spike St, Customs House, Long Pier | 3 min |
| **Green Line** (Loop) | Depot - Harrowgate Ave - Heights Incline foot - Spike St - Lamplighter Ave - Rivet St - Depot | 4.6 km | 13: **Grand Union Depot**, Yard Gate, Jubilee Park, Pettibone's, City Hall, Incline Foot, Gull Bridge, Wharfside, Cannery Row, Footlight Palace, Bathhouse Corner, Kettleworks Gate, Rivet & Lamplighter | 5 min |
| **Blue Line** (Rivet St) | Depot - Rivet St - Kettleworks - Smokestack Rd - Wharfside freight piers | 3.25 km | 10: Depot South, Exposition West, Rivet Bridge, Brine Market, Gaslamp West, Foundry, Gasworks, Smokestack Mid, Shipyard, Pier 5 | 6 min |
| **Heights Incline** (funicular) | Founders' Row (14 m) to Prospect Hill (38 m) | 180 m at a 14% grade | 2 | 4 min |

## 6. Grand Union Depot and the rail yards

- **The Depot** (x 13.62-13.78, y 5.36-5.46) is 160 m x 100 m. The head-house is brick and limestone, 22 m tall, with a 44 m clock tower whose faces show four clocks, all wrong (a Bramble gag). Behind it is an iron-and-glass train shed, 180 m long and 60 m wide, over 8 platform tracks.
- **Arrivals.** The **Sunset Main** comes in from the west over the Molasses trestle (x 11.75-12.1, y 5.5; the Ch5 "Bridge Out" site), then across the Terminus Bend on the Sweetwater Viaduct (x 12.9-13.2), and into tracks 1-4. The **Bayou Branch** leaves tracks 5-8 heading south on a cutting along x 13.3 next to Molasses Landing. It crosses the Cut on a bascule rail bridge, then follows the river south toward Shellback.
- **Interiors (one cell each):** the Grand Concourse (a 70 x 30 m waiting hall with a ticket hall, shoeshine and a newsstand), the baggage hall, the stationmaster's office, the telegraph room (where Dad's telegrams come from), the H.T. directors' lounge (Cash has a key) and the Depot Lunch Room.
- **Yards** (x 13.2-13.62, y 5.22-5.58): 14 sidings, a 20-stall roundhouse with turntable, a coal tipple, a water tower, a car shop and a freight house. The **Courtesy (the private rail car)** parks on Siding 9 after Ch5 and is the player's city safehouse. It holds about 40 freight cars, about 10 locomotives and about 30 yard workers. This is a high-security H.T. zone: if you are seen without a pass, yard bulls give chase.

## 7. Docks and the riverboat landing

| Site | Location | Size | Use |
|---|---|---|---|
| **Molasses Landing wharf** | x 13.2-13.25, y 5.65-6.05 | 400 m of timber wharf | Riverboat landing for the Bayou line (*Delta Duchess*, *Pride of Crawdad Landing*); the river leg to Crawdad Landing and Shellback; fast travel by boat. |
| ***Belle of the Bend*** | moored at y 5.85 | 90 m sternwheeler | Casino boat (poker, faro, dice), a Ch4 callback; side missions. |
| **Tidewater Cut** | y 6.08, 1.75 km | 22 m wide, no locks, tidal gates at each end | Rowboats, steam launches, barges; boat chases under three bridges. |
| **Bay piers 1-5** | x 14.95-15.2, y 6.2-6.75 | 180-250 m each | Freighters, a whaler and a clipper; cranes, cargo nets, crate stacks (cover). |
| **The Long Pier** | x 14.95-15.25 at y 5.95 | 300 m x 18 m | Pleasure pier with a carousel, a shooting gallery and the excursion steamer. The Thunderbolt stops here (section 9). |
| **Customs House** | x 14.85, y 6.18 | 60 x 40 m | Interior; there is a smuggling side line with Lantern Point. |
| **Shipyard slip** | x 14.75, y 6.7 | 120 m slipway | A half-built steamship hull with climbable scaffolding. |

## 8. The Grand Exposition Hall

**Placement:** north side of Main Street, x 13.74-13.98 km, y 5.80-5.93. The footprint is **240 m E-W x 130 m N-S**. The south facade faces Main Street across the 40 m Exposition Plaza. This is the city's tallest building: the central dome lantern reaches **64 m**. The Hall has its own lighting: 40 electric arc lamps on its roofline, the only electric light in the Territory, so it glows over the whole bay at night.

| Space | Size | Notes |
|---|---|---|
| **Grand Vestibule** (centre front) | 40 x 30 m, 26 m dome | Marble stairs, coat check, a gift kiosk selling commemorative rivets; entry from the Plaza. |
| **Grand Ballroom** (west wing) | 64 x 40 m, 14 m ceiling | 3 chandeliers (each weighs 1.2 t and can be shot down, which kills or stuns anyone under it), 50 banquet tables, a 2.5 m gallery balcony on three sides, kitchens on the west side (the gang's caterer entry). The **stage** is at the north end. |
| **The Stage** | 18 m wide x 10 m deep, 1.4 m above the floor | Proscenium arch, a speaking trumpet on a stand, red curtains, a fly gallery 11 m up. Wings 6 m each side. |
| **Under the stage** | 18 x 12 m, 2.2 m clear, floor 2.2 m below ballroom level | Three trap-lift shafts, rope and counterweight machinery, prop crates, a boiler-heat pipe run and Silas's bomb strapped to the centre-trap counterweight. Five ways in: 3 traps, 2 side hatches from the wings, and a 60 m service tunnel from the boiler room. |
| **Hall of Locomotion** (centre, the exhibit floor) | 120 x 50 m, 34 m iron-and-glass vault | The **Harrowgate Thunderbolt** sits on a 90 m display track pointing at the **East Engine Doors** (10 m tall). The **steam engine exhibit** is a 15 m stationary "Colossus" beam engine with 12 shootable valves (each blasts steam in a 6 m cone and stuns for 3 s; each refills in 20 s). There are also driving-wheel displays (rolling cover), a cutaway sleeping car and 30 rail-company booths. |
| **"Future of Rail" hall** (east wing) | 56 x 40 m | Silly inventions: a horse-powered monorail (a working 40 m loop at 4 m height that the player can ride and shoot from); a sleeping car with bunks ten high (a vertical climbing fight); a steam-powered luggage cannon (it fires trunks and can be used once); a "pneumatic passenger tube" demo; a model railway diorama of the Territory (a mini-map Easter egg). |
| **Rooftop catwalk** | 160 m along the vault ridge at 30 m, plus a 40 m link to the dome | Iron grating 1.2 m wide, skylight panes you can break to drop shots or bodies through, 4 ladders, and 2 rope hoists to the floor. This is Wendell's sniper perch. A hatch leads down to the backstage wing. |
| **Service level** | basement, 240 x 40 m | Boiler room, kitchen stores, freight lift, coal chute to the rear yard. |
| **Rear service yard** | 240 x 20 m on the north side | Loading docks, crates, a laundry wagon, and a 15 m loading crane up to the roof. |

The Hall streams as **6 interior cells**: vestibule, ballroom plus stage, under-stage plus service level, Hall of Locomotion, Future of Rail, roof. Section 14 covers how they stream.

## 9. Chapter 6 shootout: the physical route

The route is about **2.5 km in total**, plus the Ch6 mission start from the Courtesy (the private rail car). Each phase has hard edges: closed doors or fences that open as the fight moves forward, so the fight always flows forward.

| Phase | Start → end | Distance | Route and set dressing | Cover / mechanics |
|---|---|---|---|---|
| **1. The Ballroom** | Stage → East ballroom doors | ~70 m | Starts at the chandelier drop centre stage. The fight crosses the 50-table floor east to the double doors to the Vestibule. | Ice sculptures (break after 6 hits), 4 champagne towers (glass spray, short blind), a 6 m cake locomotive (soft cover: shots pass through after 3 hits). Serving trays block 3 hits. Each broken item shows a floating price ("$340") and plays Cash's wince bark. Enemy waves: 18 fake guards from the gallery and kitchens. |
| **2. The Exhibit Floor** | Vestibule → Hall of Locomotion → Future of Rail → back west along catwalk view | ~260 m | Through the Vestibule (30 m), down the length of the Hall of Locomotion (120 m) past the Colossus engine, into Future of Rail (56 m), around the monorail loop. Wendell's sniper fire comes from the catwalk (he has 160 m sightlines) and Wendell calls targets in rhyme. | Steam valves, rolling driving wheels, the 10-high bunk car, a single luggage cannon shot. Enemies: 30 total, including 4 rifle "convention guards" on the catwalk, whom Wendell takes out over time. Exit: Spurs blow the front doors, which pushes the fight outside. |
| **3. Main Street Mayhem** | Exposition Plaza → Main St east → Bolt St → Brine Market → rooftops west → over Main St → Hall rear roof | ~950 m | (a) Plaza to Bolt St along Main Street, **280 m**, fighting between moving Red Line trolleys (the trolleys are moving cover and a hazard). (b) South down Bolt St, **120 m**, over the Lift Bridge as it starts to rise (you have to jump it). (c) Through the **Brine Market** (x 14.12-14.22, y 6.03-6.08, a 100 x 45 m covered hall), **100 m**: ice tables, hanging fish, slippery floors, eel tanks. (d) Up the market's net hoist onto **Chandler's Row rooftops**, then **310 m** west along the canal-front roofs. (e) North across Main Street on the Pettibone's advert gantry (a 32 m span), then **140 m** over shopfronts to the Hall's rear yard, where the loading crane lifts you onto the roof and in through a skylight to backstage. | Halo: townsfolk roll fruit carts into 6 alley mouths (blocking flankers). Horns: 2 bounty-hunter posses come in from Gaslamp. If Bramble was saved: 8 Plunkett agents join at the Bolt St corner and argue about overtime. Enemies: about 60 in waves. Civilians flee using crowd panic (section 14). |
| **4. The Bomb Under the Stage** | Backstage wing → under-stage arena | ~60 m | Down the wing hatch to the under-stage. Two-Fuse defuses at the centre counterweight. The player defends a 30 m radius covering the under-stage, wings and orchestra pit. Attackers come from 3 lanes: ballroom traps, the boiler tunnel and the backstage loading door. | **Quiet Zone:** any explosion, shotgun blast or steam valve within 12 m of Two-Fuse adds 15 s to the timer. Melee, the knife, silenced shots (a gun upgrade) and the "hush" takedown cost nothing. A noise meter in the HUD shows it. Timer: 3:00. 6 waves, about 40 enemies, and the last wave includes Lucky Graves's lieutenant. |
| **5. Last Stop** | Hall of Locomotion → East Engine Doors → Main Street → Long Pier | ~1,150 m | Silas fires up the **Thunderbolt** and bursts through the East Engine Doors (x 13.98) onto the Exposition Spur down the centre of Main Street. Duchess is waiting at the Plaza hitching rail. The chase runs east and downhill: **parade float** (the "Spirit of Rivets" float, x 14.25, at 270 m), **Founders' Square bandstand** (the spur crosses the square lawn; bandstand at x 14.50, at 520 m), then the **Last Drop Tea Room** (a 2-storey tea shop facing the pier at the foot of Main Street, x 14.92, at 940 m; Mrs. Pennywhistle is inside with a tray). The train then runs out onto the Long Pier. If the player pulls the "DO NOT PULL" brake, the engine stops 6 m from the pier end. | The train speeds up from 6 to 18 m/s on the grade. Duchess gallops at 11 m/s, so the player has to use the **trolley rail slipstream** and two shortcuts (the Bolt St alley and the Square's south path) to catch it by x 14.4. After jumping aboard: the cab fight with Silas across 3 zones (tender, cab, boiler walkway). Debris from each smash changes the cover. Fail state: the train reaches the pier end without the brake pulled, which restarts at the bandstand checkpoint. |

## 10. Landmarks and skyline

All of these are built big enough to read from across the map. Visibility assumes clear weather; fog in Lantern Coast cuts it.

| Landmark | Location | Height | Seen from |
|---|---|---|---|
| Exposition Hall dome + arc lights | x 13.86, y 5.86 | 64 m | Goldgrass Prairie (8 km); the night glow is visible from Bridle Springs |
| Jubilee Wheel (lit at night) | x 13.62, y 5.72 | 52 m | Most of D-M, D-N and D-S |
| Sweetwater Refinery twin chimneys | x 13.30, y 6.40 | 48 m | The Molasses River approach and Crawdad Landing's northern edge |
| City Hall clock tower | x 14.40, y 5.78 | 56 m | Bay and Lantern Coast |
| Depot clock tower | x 13.70, y 5.38 | 44 m | The Sunset Main from about 6 km |
| Cinderholt (Harrowgate townhouse) | Prospect Hill, x 14.3, y 5.3 | 38 m hill + 20 m house | Visible from the whole city; Cash refuses to look at it |
| Harbourmaster's tower | x 14.95, y 6.4 | 30 m | Sea approaches |
| Gasometers (two) | x 14.1, y 6.7 | 34 m | Oyster Delta |
| Half-built steamship | Shipyard | 28 m | The bay |

The skyline silhouette, read west to east, is chimneys, the depot tower, the wheel, the dome, the clock tower and ship masts, so no two landmarks share a profile. Seen from Goldgrass at dusk, the dome and wheel make a clear "lightbulb and ring" shape.

## 11. Shops and services

| Service | Name | District | Notes |
|---|---|---|---|
| Gunsmith (flagship) | **Barrel & Bolt Gunworks** | Founders' Row | The biggest gun upgrade shop in the game: engraving, rifling, the silencer kit (needed for Phase 4) and a test range in the basement (shooting challenges). |
| Gunsmith (cheap) | Ironmonger's Back Room | Kettleworks | Illegal mods, sawn-offs, sold at Horns-friendly prices. |
| Department store | Pettibone's Department Emporium | Founders' Row | 4 floors: clothing, tailoring, tuxedos, toys, a tea counter. |
| Tailor | Stitchwell & Daughters | Founders' Row | Disguises; Ch6 Dress Rehearsal. |
| General store | Canal Provisions | Canal Ward | |
| Grocer, butcher, fishmonger | Brine Market stalls (24) | Canal Ward | Sell pelts and fish. |
| Bank | Terminus Mercantile Bank | Founders' Row | A side heist; Cash's secret account (a gag). |
| Hotels | Grand Territory Hotel / Sailors' Rest / Depot Inn | Founders' Row / Wharfside / Depot | Rest and save. |
| Stables | Lamplighter Livery, Yard Stables | Gaslamp, Depot | |
| Doctor, barber, post and telegraph | 2 each | Founders, Gaslamp | |
| Fence and pawn | Ott's Cousin's Pawn | Kettleworks | |
| Tonics | Professor Fizz's stand | Jubilee Park | Rotating stock. |
| Saloons | 11 total | Gaslamp 6, Wharfside 3, Depot 2 | |

**Molasses streets.** In Molasses Landing, the spilled-molasses surface slows feet and hooves by 40% and makes ragdolls stick. It works both as a chase hazard and as a joke.

## 12. Crime, law and the Plunkett agents

- **Calloway Constabulary**: 3 precincts (Founders' Row HQ, Canal Ward, Kettleworks), about 90 officers on shift. Officers whistle-relay through the street grid, with a 25 s average response in the core, against 60 s in Adequate. Paddy wagons use the main avenues. The wanted search area shrinks or grows by block, not by circle, so breaking line of sight in alleys, rooftops or the canal matters.
- **Plunkett Agency, Calloway Office**: x 14.32, y 5.66. A 5-storey stone building with a giant lobby schedule board. Interiors: lobby, Bramble's office (where itinerary pages 28-30 are collectables), the evidence room and the telegraph floor. Plunkett agents patrol in bowler squads of 6, and from Ch6 they also wait at the depot and the trolley stops.
- **Gangs**: the Gilded Spurs safehouse is in a Molasses Landing warehouse (x 13.35, y 6.2), and you can hear their spurs from 40 m. The Canal Ward dock smugglers, the "Tidewater Tens", run gambling cellars. Kettleworks has pickpocket crews of street kids (Halo players can recruit them as lookouts).
- **Crime events**: about 25 random city encounters, for example muggings, runaway trolley horses, a pickpocket chase, a bank robbery in progress and a duel at dawn on the Long Pier.

## 13. Side activities

| Activity | Venue | District | Loop |
|---|---|---|---|
| Theatre | **The Footlight Palace** (900 seats) | Gaslamp | 4 shows, watchable, including a melodrama about a runaway heir (Cash heckles it). Stagehand side job. |
| Boxing | **The Bucket of Knuckles** | Gaslamp | A 10-fight ladder with betting; the champion is a retired Plunkett. |
| Photo studio | **Flashpan Portrait Parlour** | Gaslamp | Costume portraits with the gang; the pictures turn into camp decorations. |
| Bathhouse | **Steam & Scrub Bathhouse** | Gaslamp | Heals and cleans. Senator refuses to enter (callback to the bath ban). |
| Gambling | *Belle of the Bend* + **The Lucky Rivet** card hall + cellar dice dens | Landing / Gaslamp / Canal | Poker, blackjack, faro, dominoes; Granny Ott cheat minigame. |
| Shooting gallery | Long Pier | Wharfside | Weapon skill challenges, prize hats. |
| Trolley driver | Green Line depot | Depot | A timed route job. |
| Canal rowing races | Tidewater Cut | Canal | A 1.7 km course under 3 bridges. |
| Exposition pavilions | Jubilee Park | Expo | Strongman bell, wheel ride, invention booths. |
| Bounty board | Plunkett HQ | Founders | City bounties, a funny one each time. |

## 14. NPC density targets

| Zone | Daytime simulated peds | Night | Notes |
|---|---|---|---|
| Main Street core (x 13.8-14.6) | 1 per 25 m² of walkable boardwalk, about 180 visible | 1 per 60 m² | Plus trolleys, wagons and riders |
| Convention day (Ch6) | 300 in the Expo Grounds + 400 guests in the Hall cells | | |
| Founders' Row | 140 | 50 | |
| Canal Ward / Brine Market | 120 (morning peak) | 40 | |
| Gaslamp | 80 | 220 (night peak) | |
| Kettleworks | 110 (shift changes at 6 AM/6 PM) | 30 | |
| Wharfside | 90 | 40 | |
| Depot | 120 around train arrivals | 30 | |
| City total | **~900 peak daytime simulated** (~600 average) | ~450 | Plus about 40 vehicles |

**Crowd LOD:**

- **Full agents** within 40 m: up to 80, with full AI, barks and reactions.
- **Simple agents** from 40 to 120 m: up to 300, on navmesh paths with animation LOD and no perception.
- **Instanced crowd** from 120 to 400 m: GPU-animated vertex-animation blocky figures, about 500, on path splines only.
- **None** past 400 m; facade windows show lit silhouettes instead.

Panic is a district-wide flow field. Fleeing runs on the simple-agent tier, so gunfights can send 200 people running.

## 15. Blocky construction: modular kits

Everything is built on a 1 m block grid. A **facade bay is 4 m wide** and a **storey is 4 m tall**. Buildings are assembled from kits of prefab voxel modules with baked AO and vertex colour. There are no unique meshes except the hero landmarks.

| Kit | Pieces | Used for | Storeys |
|---|---|---|---|
| A: Brick commercial | 64 (shopfronts, cornices, awnings, signs) | Founders, Gaslamp, Canal | 2-5 |
| B: Cast-iron front | 40 | Founders' Row, Pettibone's | 4-7 |
| C: Stone civic | 48 (columns, domes, clock modules) | City Hall, bank, Plunkett HQ, Depot | 3-6 + towers |
| D: Clapboard | 56 | Wharfside, edges | 1-3 |
| E: Warehouse / industrial | 52 (roll doors, chimneys, gantries) | Landing, Kettleworks, docks | 2-6 |
| F: Mansion | 60 (porches, turrets, fences, topiary) | Velvet Heights | 2-4 |
| G: Tenement | 36 (fire escapes, laundry lines) | Kettleworks, Gaslamp | 4-5 |
| H: Street furniture | 120 (gas lamps, hydrants, crates, carts, trolley poles, wires) | All | |
| Hero builds | Exposition Hall, Depot, Jubilee Wheel, Thunderbolt | | Unique, with destructible pieces |

A procedural lot-filler places kit buildings onto block lots by district rules: height range, kit mix and sign palette. Designers then hand-tune about 200 hero lots and every enterable interior. Signs use a text-on-block shader, so the 700+ shop signs are data rather than art. Destructible props (cake, ice sculptures, fruit carts, float, bandstand, tea shop) are voxel chunk meshes that break apart.

## 16. Performance approach (Unity 6 URP, cloud-streamed)

- **Streaming:** the city uses **128 m sub-chunks** inside the frame's 256 m grid, because the city's object density is about 15x the wilderness. The city is about 14 x 13 sub-chunks. Cloud streaming means the GPU is a known server class, so the target is a locked 60 fps at the encoded resolution, and memory is the main limit.
- **Interiors as separate cells:** all 152 interiors are additive scenes loaded when the player is within 30 m of a door or on a scripted cue. Doors are portals: interior lights and NPCs exist only while the cell is loaded. A loaded cell keeps 1 interior "warm" behind the player. The Exposition Hall's 6 cells stream as a group during Ch6.
- **Facade LOD:**
  - **LOD0** within 80 m: full kit modules and props.
  - **LOD1** from 80 to 300 m: each block's facades merged into one mesh per side, with window detail baked into textures.
  - **LOD2** from 300 m to 2 km: one block-mass mesh per city block with emissive window atlases at night.
  - **LOD3** past 2 km: a skyline impostor ring with landmark meshes kept at LOD2.
- **Rendering:** the **GPU Resident Drawer** for instanced kit modules (https://docs.unity3d.com/6000.0/Documentation/Manual/urp/gpu-resident-drawer.html) and **GPU occlusion culling** (https://docs.unity3d.com/6000.0/Documentation/Manual/urp/gpu-culling.html). Dense streets block sight, so occlusion pays off. Gas lamps are baked light probes plus about 32 real-time point lights near the player, with the rest as emissive sprites.
- **Crowds:** see the LOD tiers in section 14. Simple agents tick at 5 Hz and full agents at 30 Hz. Trolleys and wagons follow rail and road splines with no physics past 150 m.
- **Destruction budget:** at most 400 live debris bodies; older pieces freeze into static voxels.
- **Set-piece budget (Ch6):** ambient traffic shuts down in the Phase 5 corridor, and the parade crowd uses the instanced tier, which leaves CPU for the train physics and fights.

## Issues for the lead

1. **River bend:** the frame puts the Molasses on the C/D boundary (x 12). This design adds the **Terminus Bend** (river reaching x 13.2 between y 5.6 and 6.7) so the riverboat landing sits at the city's edge. If the river must stay at x 12, move the landing to the Tidewater Cut, extended west 1.2 km to the river, and nothing else changes.
2. **Sunset Main approach:** the trestle stays at x 11.75-12.1, y 5.5. The added Sweetwater Viaduct (x 12.9-13.2) crosses the Bend, so the rail agent should match it.
3. **Benchmark figures** (city area about 1.0-1.3 km², about 25-40 interiors) are unverified estimates. Please confirm before they are used in marketing.
4. **Electric arc lamps in 1889:** the arc lamps are historically plausible, and they matter for the skyline. Flag it if the art direction wants gas only.
5. **152 full interiors** is a large content cost: roughly 60% can be kit-assembled shop templates (bar, store, office, flat), with about 60 handcrafted.
