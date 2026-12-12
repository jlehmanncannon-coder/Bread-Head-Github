# Off the Rails: browser client

The engine foundation: streamed terrain, physics, a blocky cowboy, cameras and debug tools.
TypeScript (strict), Vite, Three.js (WebGL2), Rapier (`@dimforge/rapier3d-compat`), Vitest, plain-DOM HUD.

## Run

```bash
cd game
npm install
npm run dev         # http://localhost:5173 (click to capture the mouse)
npm run typecheck   # tsc --noEmit
npm test            # Vitest unit tests (tests/)
npm run bench       # CPU budget table (bench/engine.perf.ts)
npm run build       # typecheck + production bundle in dist/
npm run preview     # serve dist/ on :4173
npm run smoke       # build, serve, headless Chromium boot, movement check, screenshots
```

`npm run smoke` uses the Playwright installed globally at `/opt/node-tools/node_modules/playwright`, which is not
a dependency of this package. `SMOKE_SKIP_BUILD=1` reuses `dist/`. It fails on any console error, page error or failed request.
Screenshots go to `screenshots/`. `node scripts/shot.cjs out.png "x=..&z=.."` takes an ad-hoc screenshot.

### Controls
WASD/left stick to move, mouse/right stick to look, Shift sprint, Alt/CapsLock walk, Space jump, C/Ctrl crouch,
V first/third person, Q shoulder swap, mouse wheel zoom, F4 fly camera (E/Q up/down), F3 debug overlay,
`` ` `` console (`help`, `tp x z`, `time 18.5`, `cam fp`, `fly`, `speed`, `fov`, `stats`), `[` `]` move the time of day.
Bindings are data: `src/data/bindings.json`.

### URL parameters
`?x=7150&z=6050` spawn, `h=` fly height, `time=17.5`, `daylen=` minutes per day (0 freezes time), `cam=tp|fp|fly`,
`yaw=`/`pitch=` degrees, `fov=`, `debug=0|1`, `seed=` (placeholder world), `world=placeholder|<url>`, `workers=`, `shadows=0`.

## World data
`src/game/worldSource.ts` bundles `../data/world/world.json`. It accepts either format:
- the native `WorldDef` (`src/sim/worldDef.ts`, validated by `src/sim/worldLoader.ts`, with errors given as JSON paths), or
- the world team's Territory schema, converted by `src/sim/territoryAdapter.ts`. The base grid, regions, rivers, rails,
  roads, mesas, settlement pads and lakes are mapped. Scatter densities come from the vegetation species keywords.

If the file is missing or invalid, the game uses the seeded placeholder world (`src/sim/placeholderWorld.ts`) and shows a banner.
Terrain is a deterministic function of the WorldDef: a bicubic base grid, plus per-region noise blended across polygon
edges, plus mesa tiers and plateaus. Splines then carve rivers and flatten roads and rails, and lakes are carved last.

## Architecture map
```
src/sim/       pure logic, no three/DOM: unit-testable and safe to use in workers
  fixedStep, actions (ActionMap, PressLatch), events (EventBus), entities (Entity/System/EntityWorld),
  terrain, spline, noise, rng, chunkMesh, lod, scatter, origin (floating origin), dayNight,
  characterMotor (walk/run/sprint/crouch/jump), animation (procedural Animator), worldDef/worldLoader/territoryAdapter
src/engine/    browser glue: input (keyboard, raw pointer lock, gamepad), urlParams, debugOverlay
src/physics/   Rapier heightfield tiles around the player (32 m @ 2 m), kinematic capsule controller
src/render/    terrainStreamer + workerPool/terrainWorker (quadtree LOD, transferable buffers, skirts),
               scatterRenderer (InstancedMesh per kind), sky (dome, sun/moon, fog), water (sea, rivers, lakes), characterRig
src/game/      game.ts (frame loop), player.ts (systems), cameraRig.ts (tp/fp/fly), console.ts, worldSource.ts
```
**Frame order** (`Game.frame`): sample input, apply look to the camera immediately (never delayed by the sim), then run
fixed 60 Hz steps (`EntityWorld.fixedUpdate`: input, movement, physics). Next, interpolate with alpha, place the camera,
re-centre the floating origin if needed, stream terrain and scatter, update sky and water, and render.
Positions are float64 world metres. GPU vertices and Rapier bodies are origin-relative (threshold 1024 m, snap 256 m).
To subscribe to origin moves, listen for `origin:rebased`.

**Entity pattern**: an `Entity` has a `transform` (pos/prevPos/yaw for interpolation) and `components`. Add a component type
by declaration merging (`declare module '../sim/entities' { interface Components { horse?: HorseState } }`), then
register a `System` with `game.world.addSystem(sys, before?)`. `fixedUpdate` runs at 60 Hz, `frameUpdate` once per render.
Per-system timings appear in `stats()`.

## Extension points
- **Gunplay**: the `aim` (RMB) and `fire` (LMB) actions already exist. The rig's `sockets.hand_r`/`hand_l` (−Z along the barrel)
  and `hip_r` take holsters and guns. `Animator` has an `armsForward` layer driven by camera pitch, used by first person and
  ready to reuse for aiming. `PhysicsWorld.raycast(ox, oy, oz, dx, dy, dz, maxDist, exclude?)` returns the hit distance and works in world coordinates. The camera has
  shoulder/zoom/FOV controls (`cameraRig.setZoom`, `fov`).
- **Horses**: the rig's `seat` socket and `seatOffset`, plus `AnimInput.seated` (a riding pose layer). Drive a horse entity with
  its own motor via `motorInput`, and parent the rider's avatar to the horse's saddle socket.
- **NPCs**: write `components.motorInput` from AI instead of `PlayerInputSystem`. The rest (motor, KCC body, Animator,
  CharacterRig) is shared. Each rig costs about 16 draw calls, so crowds need instancing or merged rigs.
- **HUD**: `#hud` in `index.html` is plain DOM. Subscribe to `game.events` (`player:teleported`, `camera:mode`, `world:loaded`, ...).
- **Missions**: add events to `GameEvents` (`src/sim/events.ts`) and console commands to `COMMANDS` (`src/game/console.ts`).
  `game.teleport`, `game.clock` and `window.__game` support scripting and tests.

## Working here alongside other programmers

Many people build in this package at once. The rules that keep that from hurting:

- **One folder per feature.** Gameplay lives in `src/features/<name>/`, owned by one programmer,
  with tests in `tests/<name>/`. A feature exports `feature: GameFeature` from `feature.ts`
  (`src/game/features.ts` explains the interface). The loader finds it; there is no shared
  registry to edit. `src/features/sample/` is the worked example.
- **Contracts between features** are the `api.ts` files (`characters`, `gunplay`, `horse`,
  `movement`, `hud`, `rules`). Import types from another feature's `api.ts` and call it through
  `game.api.<name>`, checking it exists. Never import another feature's other files. Owners
  extend their `api.ts` additively and never rename or remove what is there.
- **The engine** (`src/sim`, `src/engine`, `src/physics`, `src/render`, `src/game`, `src/main.ts`)
  is shared. If you need something from it, make a small ADDITIVE change (a new optional
  parameter, method or hook), keep `npx vitest run tests/engine` passing, and list the change
  in your report. Do not change existing behaviour or signatures.
- **Sibling packages** are imported by alias: `@rules/<area>` (pure gameplay logic, the source
  of truth for every number), `@kit/areas/<area>` (models), `@audio/...` (sound). The client
  does not re-implement what the rules package decides.
- **Your commands.** `node scripts/typecheck-area.cjs <feature>` reports only your feature
  and the engine. `npx vitest run tests/<feature>` runs your tests. `node scripts/lab.cjs
  <feature> [--shot name.png] [--eval file.js] [--query "..."]` boots your lab headlessly on
  its own port with only your features loaded, takes screenshots into
  `screenshots/labs/<feature>/`, and runs scripted checks. Do not run `npm run typecheck`,
  `npm test`, `npm run build` or `npm run smoke` while others are mid-edit: they cover
  everyone's unfinished code.

### Helpers features share
- `game.worldRoot`: parent for anything at fixed world coordinates; children use world metres.
- `placeModel(game, model, {x, z}, yaw)` (`src/game/place.ts`): puts a kit model in the world
  and registers its box colliders with their tags and material.
- `game.physics.addStaticBox`, `setMeta`, `raycastDetailed` (distance, point, normal and what
  was hit: tag, material, entity).
- `game.actions.add(...)` and `game.latch.watch(...)`: register your own input actions.
- `game.cameraRig.offsetPitch / offsetYaw / offsetRoll / fovScale / lookScale` and
  `aimForward()`: additive view offsets for recoil, sway, aim zoom and shake.
- `game.timeScale`: slows the simulation (slow motion) while look stays real-time.
- `game.api.rules`: the shared rules event bus, seeded random source, game clock and
  `apply(effect)`.
- `game.hud`: the DOM layer. Prefer `game.api.hud` once the HUD feature provides it.

### Labs
A lab is a feature's test scene: `/?lab=<name>` (add `&features=a,b` to choose what else
loads). It is where feel gets tuned, by people in a browser and by scripts through
`window.__lab`. Build it near the default spawn on the prairie unless you need other terrain.

## Performance (headless SwiftShader, so CPU numbers only; see `npm run bench` and `npm run smoke`)
| item | cost |
|---|---|
| terrain height sample | 1.4–2.0 µs |
| chunk build 128 m @ 64² (2 m spacing), worker | 6.5–12 ms (bench 9.4 ms), 32²: 2.2 ms |
| chunk memory / triangles | ~121 KiB / 8.7k tris |
| loaded at max view (9 km) | 175–207 chunks, 1.5–1.8 M terrain tris, 21–25 MB |
| rendered per frame (after frustum culling) | 740 k–1.05 M tris, 85–185 draw calls |
| scatter | 5–27 k instances in 5–6 draw calls; tile 256 m 1.8 ms; rebuild 0.4–25 ms |
| physics tile (32 m heightfield) | 0.54 ms, 30–35 live |
| sim | ~0.1 ms per 60 Hz step (motor 0.2 µs, animator 0.5 µs) |
| world load + terrain init (real world.json) | ~67 ms |
| first settle from navigation | ~5 s headless |

## Known gaps
- No rail track, bridge, building or settlement meshes yet: rails and roads are flattened and coloured only.
- Scatter rebuilds are not spread across frames (dense forest about 25 ms when crossing a 40 m step).
- River ribbons can float above the coarse far LODs. Lakes are hidden beyond 3 km for this reason.
- Draw calls grow with river pieces (48-sample ribbons). Merging them per chunk would help.
- Territory sub-regions and the per-settlement layout data are ignored. Scatter is mapped from species keywords.
- No audio, horses, weapons or NPCs (see the extension points above). Shadows cover only about 18 m around the player.
