# World reference pack (map design thread)

Design reference for the world of *Off the Rails*, produced in the project's "Design the open world
map" thread on 2026-12-12 by nine parallel design agents. It is **reference material for the world
owner** (`design/world.md`, `data/world/`), not canon: `docs/BRIEF.md`, `story/` and `design/world.md`
win wherever they differ. Pull whatever helps; ignore the rest.

## What is here

| File | Contents |
|---|---|
| `regions-A-west.md` | Desert, mesa and canyon country in depth: towns, landmarks, hideouts, the cave shootout mapped phase by phase, the gang hideout church |
| `regions-B-central-west.md` | Mountains, a full 64-building cattle-town plan (the six saloons), salt flats, a train-heist site |
| `regions-C-central-east.md` | Forest, prairie with a full horse-breeding hub (auction ring, studbook, paddocks, races), bayou town plan, the trestle "bridge out" set piece |
| `regions-D-east-coast.md` | Foggy smuggling coast, the city's hinterland and family estate, delta and cannery town, a tide system |
| `port-calloway-city.md` | The metropolis (now Grand Terminus): 9 districts, ~1,640 buildings, 152 interiors, trolleys, the Exposition Hall, a 2.5 km city-shootout route |
| `wildlife-weather.md` | 72 base species / 236 variants, 17 legendary animals, 14 legendary fish, 24 horse breeds with a coat-genetics model, wild herds, cheap ecosystem sim, weather, 48-minute day |
| `poi-secrets-content.md` | Content budget vs the genre benchmark (estimates, cited), ~560 points of interest, 44 secrets, 12 collectible sets, 48 random-encounter types, 22 activities, 18 hideouts |
| `travel-network.md` | Rail lines, stations, bridges and tunnels, a timetable, roads, fords and ferries, a horse travel-time matrix, fast-travel rules, landmark sight lines |
| `build-streaming-browser.md` | Streaming and build plan for the repo's actual stack (TypeScript, Three.js, Rapier, Web Workers), built on `game/src/sim/` |

## Region mapping to the brief's 8 regions

The pack was drafted on a 16 x 12 km grid of 12 sub-regions. Each maps onto one brief region. Sizes,
counts, layouts and mechanics carry over; **x/y coordinates do not** and must be re-placed on the
brief's polygons.

| Brief region | Sub-regions from this pack | Anchor mapping |
|---|---|---|
| The Whisperpines (NW) | Timberfall Woods | Splitrail → **Splinter** |
| Hollerhorn Mountains (N) | Whitecrown Range (Mount Grumble), Brimstone Mesa's high country | Tin Cup → **Pickaxe** |
| Buttermilk Valley (N-centre) | The city's hinterland villas, orchards and racecourse; the family estate | Gildenmere → **Harrowgate Hall** |
| Big Lonesome (centre) | Kettle Valley, Goldgrass Prairie (horse breeding hub, Twin Forks) | Rusty Kettle → **Adequate** |
| Hickory Hollows (E) | Nothing yet: open for the world owner | Second Thoughts |
| The Gilded Delta (SE coast) | The city, Oyster Delta, Lantern Coast coves | Port Calloway → **Grand Terminus** |
| Mudcat Bayou (S) | Mudlick Bayou | Mudlick → **Crawdad Landing** |
| The Scorch (SW) | Tumbleweed Flats, Sawtooth Canyons (cave shootout), Glass Flats, Brimstone Mesa | Redhollow or the canyon hideout → **Mild Peril**; a desert spa town → **Last Resort** |

Minor place names do not yet follow the brief's "honest naming" house style (Adequate, Mild Peril);
rename freely.
