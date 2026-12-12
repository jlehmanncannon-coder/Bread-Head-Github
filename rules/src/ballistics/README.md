# ballistics

The physical truth of every shot (design/gunplay.md B, L.1). Pure, deterministic, data-driven. No rendering, no
physics engine: the world is reached through the `WorldQuery` port.

## Public API (`index.ts`)

| Item | What it does |
|---|---|
| `buildArsenal(weaponsJson, ammoJson)` | Index the parsed data (caller loads the JSON). |
| `resolveLoad(weapon, ammo, secondary?)` / `resolveLoadById(arsenal, weaponId, ammoId?, secondary?)` | A `ProjectileLoad`: muzzle velocity (weapon x ammo `velocity_mult`), mass, diameter, BC -> `kd`, pellets and pattern cone, wound factor, multipliers, TTL, nonlethal and effect flags. Cache it per equipped weapon. |
| `createBallisticsSim(capacity = 1024)` | The state: SoA `ProjectileStore` (Float64Array/Int32Array, free-list, dense live list), registered loads, zero cache, accumulator. |
| `fireShot(sim, ShotRequest, {bus, playerId})` | Spawns 1 projectile or one per pellet. Solves/caches the B.3 zero, offsets the origin by the sight height, applies the E.2 shot spread (centre-weighted) and the pellet pattern (uniform disk), all from `seed`. |
| `stepBallistics(sim, dt, StepContext)` | Runs whole 120 Hz substeps out of `dt` (world time, already scaled in the Gilded Hour) and keeps the rest. Batching-independent. |
| `snapshotBallistics` / `restoreBallistics` | Plain JSON-safe state, valid mid-flight. |
| `listProjectiles`, `liveCount`, `renderAlpha`, `simTimeS` | Reading. For rendering read `sim.store` directly: for `i < store.count`, `slot = store.live[i]`, previous position `qx/qy/qz`, current `px/py/pz`, lerp by `renderAlpha(sim)`. |
| `integrateStep`, `flyToRanges`, `solveZeroElevation` | The B.1 integrator (shared by pool, zero solver and harness) and B.3 bisection. |
| `segmentVsObb`, `segmentVsCapsule`, `BoxRigHitTester`, `humanRig`, `horseRig`, `animalRig`, `localBox` | Pure hit geometry for the client's port. Rig templates use the C.2 box sizes. |
| `makeGustWind` | B.4 wind: `W_base x gust(t) x local(p)`. |
| `runScenario`, `formatArsenalTable`, `shootFigure`, `RangeWorld` | Scenario harness: drop, time of flight, energy, POI, drift, penetration and damage by zone for any weapon and ammunition; a live round at a figure. |
| `MATERIALS`, tuning constants | B.6 materials and the L.1 values. |

`ShotRequest` (what the weapons-handling module supplies per shot): `load`, `origin` (sight or E.6 eye-line origin),
`aim` (line of sight after sway and recoil), `up` (camera up), `spreadDeg` (E.2 sigma, fully computed by weapons,
including `M_ammo`), `patternMult` (choke and barrel), `velocityMult` (upgrades; changes the zero), `launchSpeedMult`
(bow draw `0.35 + 0.65 f`, throw windup; does not change the zero), `zeroRangeM` (adjustable sights), `scoped`
(0.045 m sight height), `applySightOffset` (false in third person), `ownerId`, `seed`, `nonlethal` (agency tools),
`tracer`, `isPlayer`, `pelletCountMult` (Coach Gun both barrels = 2), `fuseS` (cooked stick).
The pellet cone is `pellet_spread_deg x ammo.spread_mult x patternMult`; weapons should not fold `ammo.spread_mult`
into anything else for the pattern.

## Ports the client implements (`ports.ts`)

```ts
interface WorldQuery {
  sweep(q: SweepQuery, out: WorldHit[]): number;            // required: ordered hits on segment q.a -> q.b
  volumeExit?(px, py, pz, dx, dy, dz, maxM, colliderId): number; // B.6 reverse cast through volumes (-1 = no exit)
  terrainHeight?(x, z): number;                              // despawn below terrain - 2 m
  figuresNear?(ax, ay, az, bx, by, bz, radius, out: NearFigure[]): number; // near misses (grid lookup is fine)
}
interface WindField { sample(x, y, z, t, out: Float64Array): void }
```

`sweep` must report every surface the segment crosses, sorted by distance (use `sortHits`), into the preallocated
`out` records: world colliders (Rapier `castRayAndGetNormal`/`intersectionsWithRay`, two-sided for thin geometry,
`colliderId >= 0`, `material`, `thicknessM` for thin colliders, `blockHp` for destructible blocks, else -1) and figure
rigs (call `BoxRigHitTester.sweepRig(rig, ...)` for each candidate rig from your 8 m grid; it writes the hat and
other pass-through zones then the first body zone, tests the previous pose too if `rig.prevBoxes` is set, and uses
negative collider ids). Skip the rig whose `targetId === q.ownerId`. Ropes: capsules tested at radius 0.05 m with
`material: 'rope'`. Hit materials: see `materials.ts` (`pine`, `hardwood`, `stone`, `steel`, `glass`, `water`,
`lantern`, `powder_keg`, ...; unknown ids behave as `earth`).

## Events (`events.ts`)

| Event | When |
|---|---|
| `projectile_spawned` | Every projectile (pellets included): id, shot id, pellet index, kind, origin, velocity, tracer flags. |
| `projectile_hit` | Every interaction: point, normal, dir, material and `fx` (J.5), target and zone, outcome (`stopped`, `penetrated`, `overpenetrated`, `passed`, `ricocheted`, `bounced`, `stuck`, `shattered`), speed, energy, impulse, path distance, `supersonic`, damage inputs (feed it straight to `damage.applyProjectileHit`), `blockDamage`/`blockDestroyed`, `ropeCutWeight`, the load's `effects`. |
| `projectile_penetrated` | Entry, exit, thickness, energy in/out (flesh over-penetration too). |
| `projectile_ricocheted` | In/out direction, grazing angle, speeds, `spark`. |
| `projectile_expired` | Reason: `ttl`, `slow`, `low_energy`, `below_terrain`, `too_far`, `stopped`, `recycled`, `exploded`, `shattered`, `netted`. |
| `projectile_near_miss` | Closest approach within 1.5 m of a figure (once per figure), with `supersonic` for crack vs whoosh. |
| `projectile_exploded` | Blasting-stick fuse or a broken powder keg: position, radius, centre damage (apply with `damage.applyBlast`). |
| `projectile_ignited` | Incendiary on flammable material or a figure, firebomb, lantern or oil lamp. |
| `projectile_netted` | Any projectile whose ammo has `entangle_s` (Parcel Gun, future thrown nets and bolas). |
| `gunplay.near_miss` | Contract (INTERFACES.md 2): `{projectile_id, shooter, target, pos, closest_m}`. |
| `gunplay.block_destroyed` | Contract: `{block_id, pos, by}`. |
| `gunplay.trick` | `kind: 'rope'` for a bullet hit on a rope (pellet thirds are summed by the client). |

## Per-frame call sequence (client, 60 Hz)

```ts
const dtWorld = SIM_DT * worldScale;                 // Gilded Hour scales world time
for (const shot of weaponsModule.drainShots()) fireShot(sim, shot, { bus, playerId });   // before stepping
stepBallistics(sim, dtWorld, { world: rapierPort, bus, wind, playerPos, playerId });
// projectile_hit -> damage.applyProjectileHit(stateOf(e.targetId), e, ctx) for figure hits; impacts, decals, sounds
// render: streaks from (q*, p*) of sim.store lerped by renderAlpha(sim)
```

Spawning before the step resolves a point-blank hit in the firing frame (B.9 item 3).
