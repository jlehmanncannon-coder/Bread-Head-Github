# city: Grand Terminus

Brick, stone and iron city of 1893. Everything is built on one parametric block (`block.ts`).

## Make a new building with the block system

```ts
import { Ctx, addBlock } from '../city';            // or './block' and './ctx' inside this area
import { blockMeta } from '../city/common';

const ctx = new Ctx('my_bakery', seed);              // one static mesh + colliders + anchors + parts
const info = addBlock(ctx, {
  width: 9, depth: 14, storeys: 4, bays: 3,          // 2..6 storeys; doors 2.35-2.9 m; storeys 3.6 m
  material: 'brick_yellow',                          // brick_red | brick_brown | brick_yellow | stone | cast_iron
  groundFloor: 'shop',                               // shop | bank | saloon | office | warehouse | plain
  signText: 'BAKERY', interiorGround: true, lit: false,
  fireEscape: 'back', roof: 'flat', cornerTower: 'none', partyWalls: true,
});
// add your own dressing in model space, or in a facade frame:
ctx.at([0, 0, -info.D / 2], 0, () => { /* wall plane is z = 0, outward is -Z */ });
return ctx.finish(blockMeta(info, 'bakery'));
```

`addBlock` returns `BlockInfo` (W, D, N, gH, sH, wallTop, roofY, topY, doorX, bayX[], colours, a seeded
`glass()` picker) so you can hang porticos, towers or signs off it. All options: `BlockOptions` in
`block.ts` (also `friezeText`, `parapetText`, `wallAd`, `doorBay`, `doorOpen`, `doorColor`, `shopColor`,
`groundHeight`, `storeyHeight`, `waterTank`, `chimneys`, `awning`, `hoist`).

Several buildings in one model (terraces, wings): wrap each call in `ctx.scoped('2', () => ctx.at([x, 0, z], yaw, () => addBlock(...)))`.
Anchors and parts inside get `_2` appended; geometry, colliders, anchors and parts all follow the frame.
Blocks with `partyWalls: true` have blank sides and line up edge to edge when placed `width` apart.
To drop a finished entry into a scene use `place(ctx, model, pos, yaw, suffix)` from `demos.ts`.

## Data the game reads

- Colliders: `wall`, `floor`, `roof` (walkable, gunfights), `door` (closed leaf; remove when open), `window`
  (thin, in the wall plane: bullets and sight pass, bodies do not), `stairs`, `ladder`, `cover_low`
  (parapets, counters, benches), `cover_high`, `prop`. Every collider carries `material`
  (brick / stone / metal / wood / glass / cloth / dirt); `ctx.mat` is the default, `door` is wood, `window` glass.
- Anchors: `door` (outside, facing out), `sign`, `interior` + `counter` (enterable), `roof_access`,
  `stairs_N_bottom/top`, `ladder_N_bottom/top`, plus specials (`vault`, `smoke_N`, `bell`, `board`,
  `seat_N`, `hook`, `lamp`, `convention_seat`, `carriage_stop`, `statue_plinth`, `gangway`...).
- Parts: `door_l`/`door_r` (or `door`) hinged on Y, open inward with `door_l.rotation.y = -a`, `door_r = +a`;
  `fire_ladder` slides down by `gH - 2` m; `batwing_l/r`; `vault_door`; `clock_hour*`/`clock_minute*`
  (rotation.z, positive = clockwise seen from the front); `wheel` (rotation.z) with `gondola_N` children
  (set `rotation.z = -wheel.rotation.z`); crane `slew` (Y) > `jib` (X) > `hook` (keep `-jib`); gas holder `bell` (y);
  lighthouse `lens` (Y); market `gate_l/r`; factory `door_slide` (x).
- Meta: `footprint_m`, `storeys`, `storey_height_m`, `type`, `material` (bullet class), `facade_material`,
  `has_interior`, `roof_height_m`, `doors` ([{anchor, width_m, leads}]).

## Budgets

Ordinary buildings stay under 4,000 triangles (a 4-storey, 3-bay shop block is about 1,600). Landmarks
(`city_expo_hall`, `city_expo_wheel`, `city_harrowgate_hall`, `city_opera_house`, `city_city_hall`) under 12,000.
Demo scenes are not budgeted. Windows cost 20 (square) / 24 (arched) triangles on fronts, 4 on backs and sides.
