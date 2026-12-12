> **Canon note (added when aligning with the game repo).** This file was written before the repo's
> `docs/BRIEF.md` was known. Canon names have been swapped in mechanically (the Territory, Harrowgate
> Transcontinental, Plunkett National Detective Agency, Cash Calloway, Grand Terminus, Adequate,
> Pickaxe, Splinter, Crawdad Landing). Still from the old draft: coordinates on a 16 x 12 km grid,
> the 12 sub-region names, minor place names, and story hooks that mention the earlier draft's cast
> (Sundown Seven, Zeke, Two-Fuse, Wendell, Granny Ott, Senator, Bramble, Marsh, Silas Crane, the
> Gilded Spurs, Mrs. Pennywhistle, "Halo and Horns"). The repo's `story/` and `design/world.md`
> win wherever they differ; see `README.md` in this folder for the region mapping.

# Travel network: rail, roads, rivers, fast travel

Builds on `00-world-frame.md`. Coordinates are km from the NW corner (x east, y south). Settlement points below are **this file's working coordinates** for each anchor; if the settlement or region agents place a town differently, keep the routes and shift the endpoints. Elevations are proposals (sea level = 0 m at Gilded Delta coast).

## 1. Working settlement coordinates

| Code | Place | x, y | Elev. | Notes |
|---|---|---|---|---|
| HO | Sundown Seven hideout | 1.2, 5.4 | 260 m | Half-built church, no station |
| DT | Dry Tooth | 1.8, 6.4 | 250 m | West terminus of the Sunset Main |
| RK | Adequate | 6.0, 6.0 | 200 m | Kettle Creek runs past the east edge |
| TF | Twin Forks | 9.2, 5.8 | 150 m | Flag stop; road crossroads |
| BS | Bridle Springs | 10.8, 5.2 | 130 m | Junction for the Silver Spur |
| PC | Grand Terminus Grand Union Depot | 14.0, 6.0 | 10 m | River on the west outskirts (x ~12) |
| SH | Shellback | 14.2, 10.4 | 2 m | Delta, east of the main channel |
| MU | Crawdad Landing | 11.3, 9.6 | 4 m | West bank of the Molasses |
| BJ | Brine Junction | 6.4, 10.2 | 120 m | South of where Kettle Creek dies in the salt (~6.3, 9.5) |
| RH | Redhollow | 2.4, 10.4 | 310 m | Mine town |
| HT | Hollow Throat Caverns | 1.4, 11.0 | 330 m | Mine mouth; road only |
| SP | Splinter | 10.2, 2.2 | 220 m | South bank of the Molasses |
| TC | Pickaxe | 6.2, 2.4 | 480 m | Below the snowfields; Mount Grumble summit at 5.6, 1.0 (~950 m) |
| LP | Lantern Point | 14.6, 1.6 | 30 m | East of the river bend |
| CG | Cinder Gap | 2.2, 2.0 | 420 m | On the mesa top |
| HG | Hallelujah Gulch | 3.2, 0.9 | 450 m | Ghost town |

The Molasses runs east through Timberfall at y 1.5-2.5, bends south at about (12.0, 2.4), follows x ~12 south to (12.3, 8.5), then swings south-east through the delta to the sea at (15, 12).

## 2. The H.T. rail network (43.6 km of track)

Ride times are at the frame's 15 m/s cruise. Track length is longer than the straight line because of curves and grade-easing.

### 2.1 Sunset Main Line (15.0 km, east-west)

| Segment | Straight | Track | Ride at 15 m/s |
|---|---|---|---|
| Dry Tooth to Adequate | 4.2 km | 5.2 km | 5:46 |
| Adequate to Twin Forks | 3.2 km | 3.8 km | 4:13 |
| Twin Forks to Bridle Springs | 1.7 km | 1.9 km | 2:06 |
| Bridle Springs to Grand Terminus | 3.3 km | 4.1 km | 4:33 |
| **End to end** | 12.2 km | **15.0 km** | **16:40 moving, ~19:40 with 45 s dwells** |

| Structure | Type | x, y | Size | Use |
|---|---|---|---|---|
| Dry Tooth tank | Water tower + windmill | 1.8, 6.4 | 12 m tall | Every train stops; first stencilled H.T. tower the player sees |
| Bellyache Cut | Cutting | 3.8, 6.6 | 400 m long, 8 m deep | Ch1 "Great Train Job": gang drops from both lips onto the roofs. Walls 1:1 slope, scrub on top for hiding |
| Hangnail Trestle | Timber trestle over a dry wash | 4.6, 6.2 | 140 m long, 12 m high | Under-trestle hiding spot; horses can ride the wash beneath it |
| Kettle Creek Bridge | Steel through-truss | 6.2, 6.0 | 60 m | Shared with the road bridge (side deck) |
| Adequate tank and coal stage | Water tower, coal chute | 6.0, 6.0 | 14 m | Ch2 hub; yard with 3 sidings |
| Cowlick Curve | Long reverse curve over a prairie ridge | 7.6, 5.7 | 900 m, radius 600 m | Best horse-alongside chase stretch: road runs parallel 40 m north |
| Goldgrass Cutting | Shallow cutting | 8.6, 5.8 | 250 m, 4 m deep | Ch5 gang catches the train here |
| Bridle Springs tank | Water tower, cattle pens | 10.8, 5.2 | 14 m | Junction wye for the Silver Spur at 10.9, 5.0 |
| Long Molasses Trestle | Timber trestle plus steel truss center span | 11.75-12.1, 5.5 | 350 m long, 42 m above water | Ch5 "Bridge Out": Two-Fuse blows bent 9; the train jumps the 18 m gap. Rebuilt in steel for the epilogue |
| Calloway Hill Tunnel | Brick-portal tunnel | 13.2, 5.9 | 280 m | Through the coastal hills; city skyline appears as you exit |
| Grand Union Depot | Terminus, roundhouse, 8-track yard | 14.0, 6.0 | 600 m yard | Trolley transfer; Ch6 Thunderbolt runaway starts from the exhibition siding |

### 2.2 Silver Spur (10.0 km, north)

| Segment | Straight | Track | Ride at 15 m/s |
|---|---|---|---|
| Bridle Springs to Splinter | 3.1 km | 3.6 km | 4:00 |
| Splinter to Pickaxe | 4.0 km | 6.4 km | 7:06 (real: ~11:30, trains crawl at 9 m/s on the 4% grade) |

| Structure | Type | x, y | Size | Use |
|---|---|---|---|---|
| Spur Junction wye | Track triangle | 10.9, 5.0 | 200 m legs | Locomotives turn here |
| Sawdust Creek Trestle | Curved timber trestle | 10.4, 3.2 | 180 m, 20 m high | Log-drive chase passes underneath |
| Splinter tank and lumber siding | Water tower, log loader | 10.2, 2.2 | 2 sidings | Freight spawns stacked logs (shootable chains) |
| Corkscrew Loop | Spiral where the track passes over itself | 8.6, 2.4 | 1.1 km loop, gains 40 m | Rob-from-above spot: drop from the upper level onto the lower |
| Knucklebone Tunnel | Rock tunnel, unlined | 7.4, 2.3 | 520 m, longest on the H.T. | Pitch-dark fights; lanterns on the cars |
| Grumble Snowsheds | Timber avalanche sheds | 6.6, 2.4 | 300 m | Roof is walkable |
| Icicle Bridge | Short deck bridge over upper Kettle Creek | 6.1, 2.4 | 35 m | Terminus throat |
| Pickaxe tank | Water tower, ore tipple | 6.2, 2.4 | 10 m | Line ends at a bumper made of an old ore cart |

Grade: Splinter 220 m to Pickaxe 480 m = 260 m over 6.4 km, 4.1% average, the loop and the tunnel exist to keep it there.

### 2.3 Bayou Branch (18.6 km, south loop)

| Segment | Straight | Track | Ride at 15 m/s |
|---|---|---|---|
| Grand Terminus to Shellback | 4.4 km | 4.8 km | 5:20 |
| Shellback to Crawdad Landing | 3.0 km | 3.6 km | 4:00 |
| Crawdad Landing to Brine Junction | 4.9 km | 5.4 km | 6:00 |
| Brine Junction to Redhollow | 4.0 km | 4.8 km | 5:20 |
| **End to end** | | **18.6 km** | **20:40 moving, ~23:40 with dwells** |

| Structure | Type | x, y | Size | Use |
|---|---|---|---|---|
| Cannery Viaduct | Brick arches along the bay shore | 14.1, 7.8 | 350 m | Shoot-out on the arches above the docks |
| Oystershell Embankment | Causeway across marsh | 14.3, 9.2 | 900 m, 2 m above water | Only dry line through the delta; airboat-free zone (no airboats in 1889) |
| Shellback tank | Water tower on piles | 14.2, 10.4 | 12 m | |
| Delta Drawbridge | Steel swing bridge over the main channel | 12.7, 10.6 | 240 m, 60 m swing span | Swings open for riverboats on a timer; robbing-a-stopped-train set piece |
| Cypress Trestle | Low pile trestle through swamp | 10.0, 9.9 | 1.1 km, 3 m high | Gators underneath; horses can't follow, canoes can |
| Crawdad Landing tank | Water tower, fairground siding | 11.3, 9.6 | 12 m | Showboat Special terminates here |
| Mirage Straight | Dead-straight track across Glass Flats | 7.4-9.4, 10.1 | 3.0 km | Train-vs-horse race; speed-trial checkpoint |
| Brine Junction tank | Well-fed tank, salty water | 6.4, 10.2 | 12 m | Running joke: engineers complain the boilers "taste like pickles" |
| Sawtooth High Bridge | Steel deck bridge over a slot canyon | 4.6, 10.3 | 200 m, 45 m drop | Longest fall on the map; bridge-jump stunt |
| Gullet Tunnel | Tunnel through a canyon fin | 3.6, 10.5 | 360 m | Ch3 approach to Redhollow |
| Redhollow tank and ore tipple | | 2.4, 10.4 | | Ore trains start here; road continues 1.6 km to Hollow Throat |

### 2.4 Timetable concept

Game clock proposal: 1 game day = 48 real minutes (1 real min = 30 game min; tune with the systems lead). A Sunset run is ~20 real min, so it takes ~10 game hours; the timetable is written in game time.

| Consist | Line | Count | Cars | Pattern |
|---|---|---|---|---|
| **3:10 Harrowgate Express** | Sunset Main | 1 | Loco, mail/strongbox car, 2 first-class, dining car, luggage car ("one man's luggage"), **Courtesy (the private rail car)** when Augustus orders it | Departs Dry Tooth 3:10 pm eastbound, arrives PC ~1:10 am; departs PC 3:10 am westbound ("the Night Express"). One consist shuttling: 2 runs x 20 min + 4 min layover each end = 48 min, so it fits the day exactly |
| Kettle Local | Sunset Main | 2 | Loco, 2 coaches, baggage | Opposite directions, meet at Twin Forks passing loop |
| Sunset freight | Sunset Main | 2 | Cattle, flatcars, boxcars | One cattle (west to east), one goods (east to west) |
| Silver Spur Mixed | Silver Spur | 1 | Loco, 1 coach, 4 lumber or ore cars | Shuttle, ~32 real min round trip |
| Gumbo Line Local | Bayou Branch | 2 | Loco, 2 coaches | Opposite directions, pass at Crawdad Landing |
| Bayou freight | Bayou Branch | 1 | Ore from Redhollow, salt from Brine Junction, cans from Shellback | |
| Showboat Special | PC to Crawdad Landing | 1 | Loco, 3 party coaches | Evenings only (6 pm-2 am game) |
| Courtesy (the private rail car) | Any | 1 car | Private car | Story-attached until the epilogue, then the player's own car (see 4) |

That is **10 consists** live on 43.6 km of track: a train passes any station roughly every 8-12 real minutes, and the Express passes every point on the Sunset Main twice a game day.

**How trains run and how robbable trains spawn**

- Every consist always exists as a lightweight record: line, distance along the spline, speed, cargo. A server-side tick (1 Hz) advances it even when nobody is near, so timetables are honest and a train you see leave Adequate really is the one you can catch at Cowlick Curve.
- Within **900 m** of the player the record becomes a full train (physics cars, crew, guards, loot). Beyond that it is a far-LOD silhouette with smoke so it reads on the horizon.
- Robbable by default: locals and freight (2-4 guards). The Express is robbable from Ch1 on but has 6 H.T. guards, a strongbox needing dynamite or a lockpick minigame, and (from Ch2) 2 Plunkett agents in the dining car. A robbed consist goes "to the shops" for 1 game day and is replaced by a different livery, so the player never re-robs the same train back to back.
- Stopping a train: block the track (wagon on rails, cut a tree near Splinter), hold up the engineer from the tender, or pull the emergency cord inside. Trains slow at water towers for 30 s: the natural ambush point.
- Robbing a train raises a **H.T. Railroad Police** wanted level on that line only; it decays faster in regions the line does not reach. Halo/Horns: robbing the mail car is Horns; returning a passenger's stolen watch is Halo.
- Cash gags trigger on the Express: if the luggage car is opened, Cash's monogrammed trunks are in it and the gang comments.

## 3. Roads, trails, rivers

### 3.1 Road classes

| Class | Width | Max grade | Surface | Total length |
|---|---|---|---|---|
| Stage road (the Territory Circuit) | 8 m | 6% | Packed dirt, wheel ruts, mileposts every 1 km | 38.6 km |
| Main road | 6 m | 8% | Dirt, fence lines near towns | 69.4 km (108.0 km all roads incl. the Circuit) |
| Wagon trail | 4 m | 12% | Two ruts, grass between | ~65 km |
| Game path / bridle trail | 1.5-2 m | 25% | Worn dirt, horse-only | ~140 km |

### 3.2 The Territory Circuit (stagecoach loop, 38.6 km)
Adequate - Twin Forks - Bridle Springs - Grand Terminus (Harrowgate Toll Bridge) - Crawdad Landing (Sugarloaf Swing Bridge) - Brine Junction (Salt Causeway) - Redhollow - Dry Tooth - Adequate. At 6 m/s a stagecoach laps it in **1 h 47 min real**. Coach offices in all seven towns; robbable Harrowgate stagecoaches run it in both directions, 3 at a time.

### 3.3 Road graph (road km; horse time at 8 m/s)

| Road | Ends | Road km | Straight km | Horse | Notes |
|---|---|---|---|---|---|
| Sunset Road | DT-RK | 5.4 | 4.2 | 11 min | Follows the rail, crosses it at Bellyache Cut |
| Hideout Lane | HO-DT | 1.6 | 1.2 | 3 min | Wagon trail |
| Kettle Creek Road | RK-BJ | 5.4 | 4.2 | 11 min | Along the creek; Muleshoe Ford |
| Pickaxe Grade | RK-TC | 5.4 | 3.6 | 11 min | Switchbacks above Biscuit Ford |
| Prairie Road (Circuit) | RK-TF-BS | 4.0 + 2.2 | 3.2 + 1.7 | 8 + 5 min | Runs beside Cowlick Curve |
| Calloway Turnpike (Circuit) | BS-PC | 4.6 | 3.3 | 10 min | Harrowgate Toll Bridge (12.0, 5.9), 2 cents a horse |
| Timber Road | BS-SP | 4.2 | 3.1 | 9 min | |
| Highline Trail | SP-TC | 5.6 | 4.0 | 12 min | Wagon trail, river-side, Shin-Deep Ford |
| Hatbrim Road | SP-LP | 6.0 | 4.4 | 14 min incl. ferry | Hatbrim Ferry at the river bend |
| Fog Coast Road | PC-LP | 6.2 | 4.4 | 13 min | Cliff-top, lighthouse always in view |
| Bayou Pike | TF-MU | 5.8 | 4.4 | 12 min | Main north-south road |
| Swing Bridge Road (Circuit) | MU-PC | 5.6 | 4.3 | 12 min | Sugarloaf Swing Bridge (12.1, 7.2) |
| Pelican Road | MU-SH | 3.8 | 3.0 | 9 min incl. ferry | Pelican Ferry (12.7, 10.3) |
| Shore Road | PC-SH | 5.4 | 4.4 | 11 min | Under the Cannery Viaduct |
| Salt Causeway (Circuit) | BJ-MU | 6.2 | 4.9 | 13 min | Raised road over salt and bog |
| Redhollow Road (Circuit) | BJ-RH | 5.0 | 4.0 | 10 min | |
| Canyon Road (Circuit) | RH-DT | 5.6 | 4.0 | 12 min | Through Sawtooth narrows |
| Throat Trail | RH-HT | 1.6 | 1.0 | 3 min | Wagon trail |
| Mesa Road | DT-CG | 6.0 | 4.4 | 13 min | Climbs 170 m by the Ladder switchbacks |
| Outlaw Trail | HO-CG | 4.6 | 3.4 | 10 min | Bridle trail, steep, faster than Mesa Road |
| Gulch Trail | CG-HG | 2.0 | 1.5 | 4 min | |
| Frostbite Pass | CG-TC | 5.8 | 4.0 | 12 min | Wagon trail over the range; snow slows horses to canter |

### 3.4 Fords, ferries and river crossings

| Crossing | River | x, y | Type | Notes |
|---|---|---|---|---|
| Biscuit Ford | Kettle Creek | 6.1, 4.2 | Ford, 0.6 m deep | Gallop through; splash VFX |
| Kettle Creek Bridge | Kettle Creek | 6.2, 6.0 | Road deck on the rail bridge | |
| Muleshoe Ford | Kettle Creek | 6.3, 8.0 | Ford, 0.8 m deep | Trot only; Plunkett wagons get stuck here (comedy beat) |
| Shin-Deep Ford | Molasses (upper) | 8.2, 1.7 | Ford, 0.7 m | Only ford on the Molasses; above it the river is a creek |
| Hatbrim Ferry | Molasses (bend) | 12.0, 2.6 | Cable ferry, 1 wagon, 70 s crossing | Ferryman wants exact change |
| Harrowgate Toll Bridge | Molasses | 12.0, 5.9 | Covered timber bridge, 180 m | Toll booth; shoot the booth to skip (wanted +1) |
| Sugarloaf Swing Bridge | Molasses | 12.1, 7.2 | Iron swing bridge, 150 m | Opens every 6 real min for 60 s for riverboats; jump the gap at gallop is a stunt |
| Pelican Ferry | Molasses main channel | 12.7, 10.3 | Flatboat ferry, 80 s | |
| Swimming | Molasses below the bend | anywhere | Horses swim at 2 m/s | Current carries you 1 m downstream per 2 m across |

### 3.5 Riverboats on the Molasses
Navigable from Grand Terminus south (frame). River length PC Riverfront to the sea ~7 km.

| Route | Stops | Boat | Speed | Trip |
|---|---|---|---|---|
| Molasses Packet | PC Riverfront Landing (12.3, 6.4) - Crawdad Landing Landing (11.9, 9.5) - Shellback Wharf (14.0, 10.9) | Sternwheeler *Sweet Sorghum* | 5 m/s | ~22 real min end to end, 2 boats |
| Riverboat casino | Moored at Crawdad Landing; one evening cruise PC to Crawdad Landing and back | *The Molasses Belle* | 3 m/s | Ch4 "Riverboat Bluff" |
| Delta skiffs | Shellback hub, 6 marsh islands | Rowboats for hire | 2.5 m/s | Oyster-bed side content |
| Log drive | Splinter rapids to the bend (8.5-12.0, ~2.2) | Floating logs, not boats | 4 m/s current | Timberfall chase content; non-navigable for boats |

The riverboat is a fast-travel line too (see 4). The Sugarloaf and Delta swing bridges open on the boats' real positions.

## 4. Fast travel

Rules:

1. **No teleport from the wild.** Fast travel only from a manned station, coach office or riverboat landing, or by walking into the Courtesy (the private rail car) (epilogue).
2. **Tickets cost money** (H.T. fare: 5 cents per km, Express 3x). Stagecoach is cheaper but slower. Cash pays in the fanciest coin possible; the clerk looks at him funny.
3. **You can only buy a ticket to a place you have reached once** (stepped onto that station's platform). Stations unlock by visiting, not by map reveal.
4. Fast travel advances the game clock by the real route time converted to game time (a Sunset end-to-end ticket costs ~10 game hours). The player can instead **ride the train in real time** (sit, look out the window, stand on the platform between cars, or get off at any stop).
5. **Wanted rules:** with a H.T. wanted level on a line, that line's stations refuse you. With Plunkett heat 3+, ticket clerks are sometimes Plunkett agents in disguise (cutscene ambush at the platform). Bounty with the law blocks the coach office in that town only.
6. **Horse comes too.** Every passenger train has a stock car; the horse arrives with you. On a stagecoach, the horse is tied behind.

Unlocks by chapter (story moves west to east):

| Stage | Opens |
|---|---|
| Ch1 | Dry Tooth, Adequate stations (Sunset Main west of Twin Forks); Adequate coach office |
| Ch2 | Twin Forks, Bridle Springs; Silver Spur to Splinter and Pickaxe ("snow cleared" telegram from Augustus) -> Whitecrown and Timberfall open |
| Ch3 | Bayou Branch Redhollow-Brine Junction -> Sawtooth, Glass Flats |
| Ch4 | Crawdad Landing, Shellback, the Molasses Packet -> Oyster Delta |
| Ch5 | Sunset Main east of Bridle Springs is "closed for trestle inspection" until Ch5 (the Express ride is the first crossing; story gate); Brimstone Mesa road reopens after Ch5 when a rockslide on Mesa Road is cleared |
| Ch6 | Grand Union Depot, Fog Coast Road -> Lantern Coast |
| Epilogue | **Courtesy (the private rail car)** becomes Cash's home: a free first-class car that can be called to any unlocked station (5 game-minute wait). Halo ending: free tickets everywhere ("dogs ride free" posters). Horns ending: the Caboose is stolen and must be robbed back |

Before a region opens, its roads are physically blocked by in-world reasons (washed-out ford, quarantine fence, Plunkett checkpoint), never by invisible walls.

## 5. Horse travel-time matrix (minutes, shortest road route at 8 m/s; ferries add 90 s)

| |HO|DT|RK|TF|BS|PC|SH|MU|BJ|RH|SP|TC|LP|CG|HG|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
|**HO**|-|3|15|23|28|37|44|35|25|15|33|22|47|10|14|
|**DT**|3|-|11|20|24|34|41|32|22|12|33|22|47|12|17|
|**RK**|15|11|-|8|13|22|30|20|11|22|22|11|35|23|28|
|**TF**|23|20|8|-|5|14|22|12|20|30|13|20|27|32|36|
|**BS**|28|24|13|5|-|10|21|17|24|35|9|20|22|32|37|
|**PC**|37|34|22|14|10|-|11|12|25|35|18|30|13|42|46|
|**SH**|44|41|30|22|21|11|-|9|22|33|30|41|24|53|57|
|**MU**|35|32|20|12|17|12|9|-|13|23|25|32|25|44|48|
|**BJ**|25|22|11|20|24|25|22|13|-|10|33|22|38|35|39|
|**RH**|15|12|22|30|35|35|33|23|10|-|43|33|48|24|28|
|**SP**|33|33|22|13|9|18|30|25|33|43|-|12|14|24|28|
|**TC**|22|22|11|20|20|30|41|32|22|33|12|-|26|12|16|
|**LP**|47|47|35|27|22|13|24|25|38|48|14|26|-|38|42|
|**CG**|10|12|23|32|32|42|53|44|35|24|24|12|38|-|4|
|**HG**|14|17|28|36|37|46|57|48|39|28|28|16|42|4|-|

Checks: Dry Tooth to Grand Terminus is 16.2 road km, 34 min, against 25 min straight-line, consistent with the frame's 33 min edge to edge. The longest trip (Shellback to Hallelujah Gulch, 57 min) is why fast travel matters. Going cross-country on game paths cuts 10-25% where terrain allows.

## 6. Landmark navigation

The player should be able to put the minimap away. Each landmark is a far-LOD impostor that is **never culled** inside its sight radius.

| Landmark | x, y | Height | Seen from | Role |
|---|---|---|---|---|
| Mount Grumble | 5.6, 1.0 | ~950 m | Whole north half and most of the centre | "North" for the whole west; snow cap reads at dusk |
| Grand Terminus skyline: Exposition Hall dome + clock tower | 14.4, 6.0 | 60 m dome on 10 m ground | All of Goldgrass from the ridge at Cowlick Curve (x 7.6) onward, ~7 km | The goal of the story, visible for the whole Ch5 ride |
| Lantern Point lighthouse | 14.8, 1.4 | 25 m on 40 m cliff, beam at night | Lantern Coast, Timberfall clearings, the bay | Night navigation |
| The Three Biscuits (mesas) | 2.4, 2.8 | 120 m above the flats | Tumbleweed Flats, Kettle Valley | West anchor; Cinder Gap sits behind them |
| The Sawteeth (spires) | 2.0, 9.4 | 90 m | Sawtooth and Glass Flats | Marks Redhollow |
| Salt Chimney | 7.0, 11.0 | 40 m salt pillar | Glass Flats, shimmers in mirage shader | |
| Tumbling Mule Falls | 9.0, 1.8 | 35 m drop, mist plume | Timberfall | Sound cue carries 600 m |
| Long Molasses Trestle | 11.9, 5.5 | 42 m | Goldgrass east half | Silhouette against the bay |
| Water towers and telegraph lines | every station | 10-14 m | 1.5 km | "Follow the wire" to the nearest town |

Sight-line rules: main roads are aligned so a landmark sits ahead or beside on at least 60% of their length (Prairie Road points at the dome; Sunset Road at the Three Biscuits westbound; Bayou Pike at the trestle northbound). Fog density per region keeps Lantern Coast and the bayou mysterious but never hides the skyline from the prairie.

## 7. Horse-first trail design rules

| Rule | Value |
|---|---|
| Gallop-safe road curve radius | 40 m min on stage and main roads; 15 m switchbacks on grades |
| Clear sight line ahead on main roads | 150 m (no blind crests at gallop) |
| Grades | Stage 6%, main 8%, wagon 12%, game path 25%. Horse auto-slows above 30%, refuses above 45° |
| Interest spacing | Something to see or do every 400-600 m on roads (campfire, wreck, stranger, vista) |
| Jump spots | Logs 0.8-1.2 m, fences 1.2 m, ravine gaps up to 4 m at gallop. Jumps marked by worn dirt on both sides so players read them |
| Water | Fords max 0.8 m deep; deeper means swim |
| Road edges | Soft: 2 m shoulder, then grass or scrub; no invisible rails. Fences only near ranches and towns |

Named shortcut ravines and jumps (each saves 1-3 min against the road):

| Shortcut | x, y | Saves | Detail |
|---|---|---|---|
| Hangnail Arroyo | 4.6, 6.2 | 1 min | Ride the wash under the trestle, DT to RK |
| Duchess Leap | 3.0, 9.8 | 2 min | 3.5 m canyon gap on the Canyon Road, Duchess only jumps if asked politely (hold the "please" button) |
| Gopher Gully | 7.8, 7.4 | 2 min | RK to Crawdad Landing, drops 30 m through a cut bank |
| Whiskey Notch | 10.4, 4.0 | 1 min | Bridle Springs to Splinter, two log jumps |
| Smuggler's Steps | 13.6, 3.2 | 2 min | Cliff path, PC to Lantern Point, rocky, trot only |
| Salt Shot | 6.4-9.4, 10.6 | 2 min | Straight across the flats off the causeway; fastest ground on the map, 11 m/s with no slowdowns |

## 8. Authoring roads and rail as splines in Unity 6

- **Tool:** Unity's Splines package (`com.unity.splines`, SplineContainer with per-knot data; docs at https://docs.unity3d.com/Packages/com.unity.splines@latest, check the version shipped with the project's Unity 6 release). One SplineContainer per rail line, per named road, per river; a ScriptableObject "TravelNetwork" holds the graph (nodes = stations and junctions, edges = spline refs).
- **Knot data:** class (rail, stage, main, wagon, path, river), width, target grade, bank/cant, surface, and flags (bridge, tunnel, cutting, ford).
- **Baking into voxel terrain** (editor-time, per 256 m chunk, deterministic so streaming chunks match):
  1. Sample the spline every 1 m. Rail bed: flatten a 4 m corridor to the spline height, ballast blocks, 1:2 embankment and cut slopes out to 10 m.
  2. Where terrain is more than 4 m above the bed, carve a cutting; more than 18 m, mark a tunnel (author confirms, portal prefab). Where terrain is more than 6 m below, place a trestle or bridge prefab from the bent library instead of fill.
  3. Roads: flatten to width, blend shoulders over 2 m, paint dirt and rut voxels, scatter props (mileposts, fences, telegraph poles every 50 m along rail).
  4. Rivers carve first, then rail, then roads, so crossings resolve correctly (bridge or ford prefab chosen from the knot flag).
- **Validation script:** fails the bake if any rail segment exceeds 4.5%, a road exceeds its class grade, a curve is under its minimum radius, or a road crosses water with no bridge, ford or ferry.
- **Runtime:** trains move by distance along the baked spline (kinematic, not wheel physics); cars are rigid bodies only for derailment set pieces. Roads feed the horse "follow road" auto-ride, stagecoach and NPC traffic AI, and the waypoint route on the map (Dijkstra over the same road graph used in section 5).

## Issues for the lead

- Settlement coordinates are this file's proposals; please reconcile with the settlement and region files. If a town moves, the matrix script (road graph in section 3.3) can be re-run in seconds.
- The frame lists the Sunset Main as "about 15 km"; it comes out at exactly 15.0 km of track with these placements.
- The Silver Spur climb needs Pickaxe at ~480 m and Splinter at ~220 m to stay near 4%. If the terrain agent puts Pickaxe higher, add a second loop or a switchback (Z-reverse) rather than a steeper grade.
- The game-day length (48 real min) is a proposal that the Express timetable depends on; if the systems lead changes it, re-time the Express so one consist still shuttles cleanly.
- The Molasses needs two road bridges close together near Grand Terminus (Toll Bridge at y 5.9, Swing Bridge at y 7.2). That is deliberate (the Circuit loop plus the Turnpike), but the city agent should place them so they frame the western outskirts.
