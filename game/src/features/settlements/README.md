# settlements

The 29 settlements of the Territory, standing on their pads: streets, buildings, signs, lamps,
clutter, colliders, interiors, and the Grand Terminus skyline. Owner: the settlements programmer.

```
/?lab=settlements                         Adequate's Main Street, outside the Reasonable Saloon
/?lab=settlements&at=<settlement_id>      any settlement (street view in front of its saloon or first shop)
/?lab=settlements&view=above              from above
settlements=0                             feature off
settlements_budget=<ms>                   build time per frame (default 7)
settlements_mid=<m> / settlements_near=<m> level-of-detail radii (towns 650 / 170; city 340 / 130)
```

`window.__lab` (lab only): `goto(id, {view: 'street'|'above'|'far'|'rooftop', kind})`, `rooftop(id)`,
`front(buildingId, back)`, `fly(x, z, h, yawDeg, pitchDeg)`, `time(h)`, `report()`, `planStats()`,
`warnings(id)`, `buildings(id)`, `allPlanned()`, `ready()`.

## Files

| file | what |
|---|---|
| `types.ts` | the plan format (below) |
| `worldData.ts` | the world.json parts read; `buildContext()`: corridors (roads, rails, rivers sampled like the terrain), water, height |
| `planner.ts` | the town planner (pure, deterministic); `SettlementOverride` for hand-tuned towns |
| `adequate.ts` | Adequate's hand-tuned override (Chapter 1) |
| `city.ts` | the Grand Terminus planner (pure) |
| `kinds.ts` | kind -> kit entry, lot size, storeys, roof; region -> style |
| `names.ts` | deadpan names, signs, street names, epitaphs (canon from story/jokes.md and Chapter 1) |
| `plans.ts` | `planAll`, `planOne` |
| `planWorker.ts` | plans off the main thread, nearest settlement first |
| `catalog.ts` | kit entry id -> model, stand-in fallback; kit areas loaded lazily |
| `standins.ts` | stand-in models built with `@kit/core` |
| `runtime.ts` | streaming by distance, merging, colliders, foundations/stilts/steps |
| `far.ts` | far silhouettes, lit windows, lamp glow: one draw call each for the whole map |
| `streets.ts` | street ribbons, streetcar rails, the street graph |
| `merge.ts` | merges kit meshes (keeps the kit surface attributes) |
| `api.ts` | `game.api.settlements` |

## The plan format (`types.ts`)

All coordinates are world metres (x east, z south, y up). Yaw is three.js `rotation.y`; a building's
front, where its door is, faces the world direction `(-sin yaw, -cos yaw)`.

```ts
SettlementPlan {
  id, name, region, centre: [x, z], elev, radius, population, archetype, motto,
  shape: 'main_street' | 'square' | 'crossroads' | 'waterfront' | 'gulch' | 'grid' | 'camp' | 'fort' | 'estate' | 'city',
  style: 'frontier_timber' | 'clapboard' | 'log' | 'hill_stone' | 'adobe' | 'stilt' | 'brick' | 'canvas',
  streets:  StreetPlan[]    // { id, name, kind: main|cross|side|lane|path|square|avenue|alley, pts: [x,z][], width, surface }
  buildings: BuildingPlan[] // below
  props: PropPlan[]         // { entry, options, seed, x, z, yaw, y?, absY?, collide, kind: lamp|hitch|clutter|wagon|town_sign|grave|fence|corral|platform|... }
  lamps: {x,y,z}[]          // lamp glass, glows at dusk
  chimneys: {x,y,z}[]       // plan estimates; game.api.settlements.chimneys() gives kit anchors where built
  reserved: { kind: siding|rail|pier|square|graveyard, pts, width, note }[]   // ground kept clear for others
  warnings: string[]        // data that could not be honoured, and why
  stats: { lots, services, houses, props, planMs }
}
BuildingPlan {
  id,                 // '<settlement>_<kind>' for the first of a kind, then '_2', '_3'...; GT landmarks use the world-data id
  settlement, kind, services: string[], role: service|house|industry|civic|rail|landmark|yard|camp,
  name, signText, signSub,
  entry, options, seed,   // kit entry id (or 'standin:<shape>') and the options passed to build()
  x, z, yaw, y,           // footprint centre, yaw, base height (street/porch level; stilts included)
  w, d,                   // lot frontage (local X) and depth (local Z, porch and street strip included)
  height, storeys, style, color, roofColor, roof,
  door: { x, y, z, yaw, street },   // outside the door; `street` is the street id it opens onto (or a 'path_<id>' footpath)
  interior,               // furnished, door open, no door collider
  foundation, stilts,     // metres of plinth at the lowest corner / posts under the floor
  district?, landmark?, nightLit
}
```

Ids are stable as long as the world data and this planner do not change; Adequate's Chapter 1
buildings are `adequate_saloon` (The Reasonable Saloon), `adequate_general_store` (Haverty's),
`adequate_gunsmith` (Brandt's Gunsmithing), `adequate_livery` (Crump's Livery), `adequate_sheriff`
(Fitch's office and jail), `adequate_train_station`, `adequate_barber`, `adequate_undertaker`.

## API (`game.api.settlements`, see `api.ts`)

`list()`, `planned(id)`, `whenPlanned(id)`, `plan(id)`, `at(x, z)`, `buildings(id)`, `building(id)`,
`nearest(kindOrService, x, z, settlementId?)`, `streets(id)` (graph: nodes at ends and junctions,
edges with polylines and widths), `chimneys(id?)`, `lamps(id?)`, `blocked(x, z, margin)`, `report()`.
Event: `settlements:planned { id, buildings }`.

## How a town is laid out

1. **Streets.** Main Street follows the straightest pair of road arms through the centre (the road you
   ride in on becomes Main Street); other arms become cross streets (a crossroads). Grid towns get a
   square with a green and parallel and cross streets by the data's `block_m`; camps and bayou
   hamlets get lanes and a ring path; waterfront towns a lane along the shore; the fort a parade
   road inside a palisade with corner blockhouses; the estate a drive and forecourt.
2. **Station** beside the real rail line (stations may stand on an embankment with a foundation),
   with its platform and, in railway or desert towns, a water tower. The rail bed and sidings are kept clear.
3. **Lots.** Every service the settlement lists gets a building (important ones first, ordered by
   the data's distance from the centre), then the data's houses; each takes the free street-side lot
   nearest the town's anchor and faces its street. Lots never overlap, never touch a road, rail bed
   (3.5 m margin) or water, stay inside the radius and on ground they can stand on (up to 3 m of
   foundation). Doors off the street get a footpath, kept clear of later lots.
4. **Furniture:** lamps every 24 m, barrels/crates/sacks by shop doors, hitching rails and troughs,
   parked wagons, a well or pump (or the green's flagpole, bench and notice board), the wanted board
   outside the sheriff, corrals behind liveries, washing lines and outhouses in yards, the town-limit
   sign (name, motto, population) on every road in, a graveyard outside town with jokes.md epitaphs.

## Regional styles -> kit

| region | style | town kit `style` | houses |
|---|---|---|---|
| big_lonesome | frontier timber (false fronts) | frontier_timber | town_house_family / shotgun / cabin |
| buttermilk_valley | clapboard | clapboard | family / fine |
| hollerhorn_mountains, the_whisperpines | log | log | town_house_cabin, rural_log_cabin |
| hickory_hollows | hill stone | hill_stone | cabin, shotgun, family |
| the_scorch | adobe | hill_stone (stand-in: the town kit has no adobe wall yet) | cabin, shotgun |
| mudcat_bayou | stilts | frontier_timber on stilt posts | rural_stilt_shack |
| the_gilded_delta | clapboard (towns), brick (city) | clapboard / city kit | shotgun, family, fine |

Kind -> entry is the `KINDS` table in `kinds.ts` (towns) and `CK` / `LANDMARK` in `city.ts`.
