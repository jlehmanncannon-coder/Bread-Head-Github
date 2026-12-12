# town: main-street buildings and the building system

26 building types (`building/town/<type>`, ids `town_*`) and 2 demos (`demo/town`), all made by one
parametric system. Every entry takes the same options:

| option | meaning |
|---|---|
| `width`, `depth` | body size in metres (depth excludes the porch and street strip) |
| `storeys` | 3.2 m each (stables and churches use taller storeys) |
| `style` | `frontier_timber`, `clapboard`, `log`, `hill_stone` |
| `paint` | `auto` (seeded) or `cream white red mustard sage teal blue plum pink navy natural` |
| `signText`, `signSub` | lettering; `''` for none |
| `interior` | floors, counter, stairs, furniture, partitions |
| `lit` | glowing windows and lamps |
| `cutaway` | roof and upper floors left off (dollhouse / debug view) |

The seed varies paint, false-front shape, sign style, window counts, door hinge side and wear
(a boarded window, a crooked sign).

## Making a new building type

```ts
import { storefront, townEntry } from './presets';
import { opts } from './types_main';
import { counter, shelves } from './interior';
import { hitchRail } from './features';

export const cooper = townEntry({
  id: 'town_cooper',
  name: 'Cooper',
  type: 'cooper',                       // category becomes building/town/cooper
  defaults: opts({ width: 7, depth: 9, signText: 'BARRELS', signSub: 'NOW ROUNDER' }),
  layout: { porch: 2.4 },               // optional: porch, street, plinth, storeyH
  build(b) {
    storefront(b, {
      roof: 'gable_z',                  // gable_z | gable_x | hip | shed | flat
      falseFront: 'stepped',            // square | stepped | pediment | arched | omit
      porch: 'shed',                    // shed | balcony | none
      door: { kind: 'double_door' },    // door | double_door | swing | big_door | heavy_door
      ground: 'shop',                   // shop | window | barred | none
      chimney: 'pipe',
      interior: (b) => {                // only called when interior is on
        const r = b.inside;
        counter(b, { x0: r.x0 + 0.5, x1: r.x1 - 1.5, z: r.z1 - 2.5 }); // sets the 'counter' anchor
        shelves(b, { x0: r.x0 + 0.3, x1: r.x1 - 0.3, z: r.z1 - 0.3 });
      },
      extras: (b) => hitchRail(b, -b.W / 4),
    });
  },
});
```

Add it to an array in `index.ts`. Run `npx vitest run tests/town`: the tests check door gap,
anchors, budgets and colliders for every entry automatically.

For something `storefront` cannot express, use the pieces directly (see `types_civic.ts`):
`new TownBuilding(id, type, options, seed, layout)`, then `b.walls({ front, back, left, right, frontTop, sideTop })`
with openings from `b.door(x, kind)`, `b.window(x, storey)`, `b.windowRow(side, storey, n)`, then
`b.floors(stairwell)`, a roof (`gableRoof`, `hipRoof`, `shedRoof`, `flatRoof`, `spire`),
`falseFront`, `porch`, `signBoard` / `hangingSign`, `chimney`, and `b.finish()`.

## Files

| file | contents |
|---|---|
| `building.ts` | `TownBuilding`: layout, walls with door leaves, floors, anchors, meta |
| `walls.ts` | wall-with-holes decomposition, plank/clapboard/log/stone/brick treatments, window and door trim |
| `roofs.ts` | gable, hip, shed, flat + parapet + roof ladder, spires |
| `features.ts` | false fronts, porch/boardwalk/balcony, railings, signs, awnings, chimneys, bells, clocks, rails, troughs |
| `interior.ts` | counter, partition, stairs, shelves, tables, desks, pews, beds, bars |
| `props.ts` | type-specific dressing (coffins, rifle sign, press, telegraph pole, water tank...) |
| `presets.ts` | `storefront()` recipe and `townEntry()` wrapper |
| `lettering.ts` | `drawTextMerged`: core lettering with ~40% fewer triangles |
| `types_*.ts`, `demo.ts` | the entries |

## Coordinates

Front faces -Z. Origin on the ground at the centre of the whole lot: along Z the lot is
street strip (`meta.street_edge_z`), boardwalk, then the body from `meta.front_wall_z`.
`meta.footprint_m` is the lot; `meta.body_m` the enclosed part. Line buildings up by putting the
street edge on the street. Flat-roof buildings put a ladder 0.2 m behind the back wall.

## Game data

- **Parts**: `door` (and `door_2`...), `door_l`/`door_r` (double, batwing, stable doors), `loft_door`,
  `cell_door`, `vault_door`, `bell`, `clock_hour`/`clock_minute`, `barber_pole`. Pivots are on the hinge; `meta.part_motion[name]`
  gives the axis and the open angle (`rotation.y = open_rad` opens inward; batwings `swings_both`).
- **Anchors**: `door` (outside the main entrance, on the street side; +Z of the anchor points in),
  one more per extra doorway, `sign`, `chimney_smoke`, `interior` and `counter` (interior on),
  `stairs_N_bottom`/`stairs_N_top`, `upstairs`, `balcony`, `bell`, `clock`, `hitch`, `ladder_bottom`/`ladder_top`/`roof_access`,
  `cell`, `vault`, `loft`, `steeple`.
- **Collider tags**: `wall`, `window` (thin, glass: bullets and sight pass), `door` (disable when the door part opens),
  `floor`, `roof` (3 stepped boxes for slopes), `stairs` (the whole flight; treat as a ramp), `cover_low`,
  `cover_high`, `prop`, `flippable` (tables), `ladder`, `bars` (jail and teller cages: block bodies, not bullets).
  Every collider has a `material`; `meta.material` is the main wall material.
- **meta**: `type`, `footprint_m`, `body_m`, `storeys`, `storey_height_m`, `has_interior`, `sign_text`, `sign_sub`,
  `doors` (`{ anchor, width_m, leads }`), `doorways` (geometry of each opening), `part_motion`, `floor_y`, `front_wall_z`.

## Budgets

2,500 triangles (4,000 with interior). Exception: `town_hotel` (3 storeys, ~30 windows, two-tier
gallery): about 3,300 / 4,000. Demos are scenes and are not budgeted.
