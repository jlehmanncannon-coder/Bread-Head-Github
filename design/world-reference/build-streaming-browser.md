# Off the Rails: build and streaming plan (browser: TypeScript, Three.js WebGL2, Rapier 3D, Vite)

Supersedes `build-streaming-unity.md` for the engine. Canon comes from `docs/BRIEF.md`: 1 unit = 1 m, Y up, +X east, +Z south, origin at the NW corner, world box X 0-14,000 and Z 0-12,000, at least 120 km² playable, 8 regions, sea level Y = 0, peak about Y = 1,400. Figures marked **(est.)** are planning estimates. Figures marked **(measured)** come from running the repo's own code in this session (Node 22, 4-core cloud VM, a copy of `game/` outside the repo). Expect a mid-range laptop browser worker to run 1.5-3x slower than these.

## 0. What already exists, and what to keep

| File (`game/src/sim/`) | What it does | Verdict |
|---|---|---|
| `worldDef.ts` | WorldDef schema: a 100 m base elevation grid, region polygons with noise, palette and scatter tables, and river/road/rail splines | **Keep.** It is the input for everything. Add optional `overrides` and `bricks` references later (section 7). |
| `terrain.ts` | Pure, deterministic `height(x,z)`, region weights, spline flatten/carve and colour. No three/DOM imports, so it already runs in workers and tests. | **Keep as the generator of record.** (measured) constructor 55 ms; about 1.0 µs per `height()` sample. |
| `chunkMesh.ts` | Smooth low-poly grid mesh with skirts, **chunk-local positions** (already float-safe), plus `sampleHeightGrid` for physics | **Keep** for far LODs (≥1,024 m leaves) and the skyline. Add `columnMesh.ts` next to it for near blocky LODs (section 1). (measured) a 128 m leaf at res 64 takes 7.8 ms and 173 KB; at res 128 it takes 36 ms and 666 KB. |
| `lod.ts` | Quadtree leaf selection with a fixed `res` per leaf. `DEFAULT_LOD` has a 32,768 m root at (-9,216, -10,240), minSize 128 and viewDistance 9,000. | **Keep.** The root is 256-aligned. (measured) at the world centre with lodFactor 1.6 it gives 263 leaves: 68×128 m, 43×256, 45×512, 49×1,024, 48×2,048 and 10×4,096. |
| `origin.ts` | Floating origin: threshold 1,024 m, snap 256 m | **Keep the values** (section 6). |
| `scatter.ts` | Stateless hashed scatter per cell. Large layer: 256 m tiles to 2,200 m. Small layer: 64 m tiles to 200 m. | **Keep the algorithm.** Change its output to tile-local positions (section 6). Batch tiles into super-tiles for draw calls (section 4). (measured) a 256 m Whisperpines tile takes 4.3 ms for 386 instances. |
| `spline.ts` | Centripetal Catmull-Rom, 10 m baked polylines with arc length, spatial hash, profiles | **Keep.** Trains reuse the baked rail polylines and their `s` arrays (section 9). |
| `worldLoader.ts` | WorldDef validation with JSON-path errors | **Keep.** Run it in CI against `data/world/world.json`. |
| `placeholderWorld.ts` | A built-in 14 x 12 km world with the 8 brief regions | **Keep** as the test fixture and the offline fallback. |
| `fixedStep.ts`, `entities.ts`, `characterMotor.ts` | 60 Hz fixed step, entity/system pattern, pure locomotion intent | **Keep.** The physics adapter (`physics/characterController.ts`, referenced but not yet in the tree) is where Rapier plugs in. |

The key insight carried over from measuring: **terrain is cheap enough to generate at runtime**. At about 1-2.5 µs per sample in a worker, a 1 m 128 m leaf (17k samples with apron) costs 20-45 ms (est.). The heavy offline bake and the 0.6 GB of chunk files from the Unity plan are not needed. We download the WorldDef plus sparse authored layers, and workers generate the rest.

## 1. Blocky terrain representation for WebGL

**Base: a 2.5D heightfield of 1 m columns.** Each column has a surface height and a material, both derived from `terrain.ts`. Visual heights are quantised to a **block step `q`**: 0.5 m by default, and 1.0 m in The Scorch and Hollerhorn crags for crisp ledges, set per region by a new optional `RegionDef.block_step_m`. The unquantised height is kept for physics (section 5).

**Columnar greedy meshing** (`columnMesh.ts`, pure, runs in workers):

1. Sample an (N+2)² grid with a 1-cell apron, like `buildChunkMesh` does now, so edges know their neighbours.
2. **Top faces:** greedy-merge rectangles of equal (quantised height, material id). Prairie and farmland collapse to a few hundred quads per leaf.
3. **Side faces:** for each x-edge and z-edge where neighbouring heights differ, emit a vertical quad from the lower to the higher top. Merge along runs with identical (low, high, material).
4. **Packed vertex, 8 bytes:** `Uint16x3` position (x and z in 1/16 m within the leaf; y in 1/32 m relative to the leaf's `minY`, which covers 2,048 m), then `Uint8` face normal index (0-5) and `Uint8` material. The shader decodes it. This is 3-4x smaller than the current 28-byte float layout.
5. **LOD by bigger blocks:** every leaf is meshed with 128 cells, so the block size equals leaf size / 128. That gives 1 m blocks in 128 m leaves, 2 m in 256 m leaves and 4 m in 512 m leaves. Coarser blocks take the **max** of their 2x2 children so silhouettes keep their tops. Leaves of 1,024 m and larger switch to the existing smooth `buildChunkMesh` at res 32-64. At 4 km and 1080p with a 60° FOV, one metre is about 0.23 px, so block detail is invisible there.
6. **Cracks:** keep the skirts. On blocky terrain a skirt simply reads as a cliff face.

Triangle estimate (est.): 1 m leaf 8k-30k triangles after greedy merging (prairie at the low end, mesa terraces and forest floor at the high end); 2-4 m leaves 4k-12k; smooth far leaves 2k-8k.

**Caves, overhangs, arches, mine adits:** separate meshes, never in the heightfield.
- **Sparse voxel bricks**, 16³ at 1 m (0.5 m for detail), with a palette and RLE. They are authored (data/world) or rule-made, and stored per 256 m chunk. Budget: ≤600 bricks per chunk; most chunks have none.
- Bricks are meshed with standard 3D greedy meshing in the same worker. Their result is a second geometry for the leaf.
- **Cave mouths:** columns flagged `hole` in a sparse mask are skipped by the column mesher, and the brick mesh closes the opening.
- **Big caves and mines** (the Pickaxe mine galleries, any Mild Peril caverns) are **interior cells**. Each is its own brick set at true world coordinates, streamed by proximity: load within 60 m of an entrance, unload at 120 m.

## 2. Chunk grid for the 14 km x 12 km box

- **Data/physics chunk = 256 m.** 14,000 / 256 = 54.7 and 12,000 / 256 = 46.9, so the grid is **55 x 47 = 2,585 chunks** covering 14,080 x 12,032 m. The 80 m and 32 m overhangs are sea or backdrop. Chunk id = `cx_cz`, with integers from 0. It never changes.
- **Render leaves:** 128 m to 4,096 m from `lod.ts`. A 128 m leaf is a quarter of a data chunk. All leaves sit on a 256-aligned quadtree, so the two grids nest.
- **Tile = 1,024 m (4x4 chunks):** 14 x 12 = 168 tiles. This is the unit for authored-content bundles, scatter super-tiles and city facade merges.
- A chunk belongs to the region that contains its centre. Region borders are noise-warped polygons (`terrain.ts`), so "seam chunks" are flagged by tooling, as before.

## 3. Streaming rings and look-ahead

Speeds: walking 1.5-7 m/s; **horse gallop 13-15 m/s** (brief). Trains are not yet canon. I plan for **freight 12-15 m/s and express up to 25 m/s** (about 56 mph, plausible for 1893). Everything is sized for 25 m/s.

| Ring | Reach from player (box distance) | Content | Rebuild trigger |
|---|---|---|---|
| Sim | ≤192 m | Rapier heightfield colliders, brick colliders, all interactables, T0 NPCs | player chunk change |
| L0 visual | ≤320 m (≈20-28 leaves of 128 m) | 1 m blocks, grass and shrubs (scatter small layer to 200 m), shadow casters | 100 ms tick |
| L1-L2 | ≤1,300 m | 2 m and 4 m blocks, trees as full blocky models to 600 m, then 1-box trees | 100 ms tick |
| Far | ≤9,000 m | smooth leaves (existing mesher), forest folded into terrain colour and height (section 4) | 250 ms tick |
| Skyline | whole world, always resident | one 32 m mesh of the full box (438 x 376 ≈ 165k vertices, ≈150k triangles after decimation (est.)) plus landmark proxies (Grand Terminus skyline, Harrowgate Hall, the Pickaxe headframe, rail trestles) | load once |

- **Hysteresis:** unload at the reach plus one leaf size, so boundaries cannot thrash.
- **Look-ahead:** prioritise leaves around a point projected **6 s ahead** of the player's velocity: 90 m at a 15 m/s gallop, 150 m at 25 m/s. For trains and riverboats the path is known, so the prefetcher walks the rail spline **1,500 m ahead**, which is 60 s at express speed.
- **Demand vs capacity (est.):** at 25 m/s the player crosses a 128 m leaf every 5.1 s. Each crossing needs about 5 new L0 leaves plus a few coarser re-splits, so roughly 3 jobs/s at 30-60 ms each, or 0.1-0.2 worker-seconds per second. Three workers give **≥10x headroom**. A gallop needs about 60% of that.
- **Fast travel and cutscene cuts:** a 2-4 s title card ("The 4:15 to Adequate") while Sim and L0 build at the destination (est. 25 leaves x 45 ms / 3 workers ≈ 0.4 s, plus scatter and bricks).

## 4. Worker pipeline, LOD and draw calls in Three.js

**Threads**

```
main thread: input, 60 Hz sim (fixedStep), Rapier, Three.js render, StreamingManager
  ├─ terrain workers x N   N = clamp(hardwareConcurrency - 2, 2, 4); each holds its own Terrain
  ├─ scatter worker x 1    scatter super-tiles, instance matrices (tile-local)
  ├─ world-sim worker x 1  T2/T3 NPCs, animals, timetabled trains, wanted-system ledger
  └─ io worker x 1         fetch, decompress, Cache API / IndexedDB, saves
```

- **Messages:** jobs `{leafKey, x0, z0, size, lod, wantColliderHeights}`. Results return typed arrays as **transferables**, which is zero-copy (`postMessage(msg, [buf...])`, https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects).
- **Buffer ping-pong:** after upload, the main thread transfers the ArrayBuffers back to a worker pool for reuse, so there is no GC churn.
- **SharedArrayBuffer** would let the world-sim worker and the main thread share entity arrays. It needs COOP/COEP headers (cross-origin isolation), so it depends on hosting. The plan works without it.
- **Integration cap:** at most **2 ms of main-thread upload per frame** (est. 3-5 leaf geometries). Geometry uses fixed-capacity buffer slots per LOD class. `attribute.addUpdateRange` plus `setDrawRange` avoid re-creating GL buffers. The streaming queue is a priority heap on (ring, look-ahead distance).
- **OffscreenCanvas:** do **not** move the main renderer into a worker for Phases 1-3, because input latency, DOM HUD, audio and Rapier coupling all live on the main thread. Use OffscreenCanvas in a worker only to bake **impostor atlases and minimap tiles** (https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas). Revisit render-in-worker in Phase 5 only if main-thread JS becomes the bottleneck.

**Which Three.js primitive for what**

| Content | Primitive | Draws |
|---|---|---|
| Terrain leaves | one `Mesh` per leaf (column geometry + optional brick geometry), one shared `ShaderMaterial` | about 200-270 |
| Grass, shrubs, rocks, cacti, trees | `InstancedMesh` per kind per **1,024 m super-tile**, not per 256 m tile. Instances are tile-local, and the scatter worker rebuilds a super-tile's instance buffer when its tiles change. | about 60-100 |
| Far trees | Beyond 600 m, a 1-box tree (12 triangles). Beyond 1,300 m, forest is folded into far terrain: the mesher raises heights by canopy height and colours them canopy green where tree density is above a threshold. It costs nothing at runtime. | 0 extra |
| Buildings, fences, rail ties, dressing | `BatchedMesh` per tile per material (https://threejs.org/docs/pages/BatchedMesh.html: `addGeometry`, `addInstance`, `setMatrixAt`, `setGeometryAt`, `deleteInstance`, `optimize` in r187) | about 20-60 |
| Blocky figures (people, horses) | rigid parts, so no skinning: one `InstancedMesh` per part archetype, with per-instance matrices from the animation system | about 10-20 for all figures |
| Distant landmarks | merged low-poly proxies, then camera-facing impostors past 3 km | about 10 |

**BatchedMesh caveat:** it relies on `WEBGL_multi_draw`, which Chrome and Safari support but Firefox does not (https://caniuse.com/wf-webgl-multi-draw). Three.js r187 falls back to **one draw per visible instance** (`WebGLRenderer.js`, the loop over `_multiDrawCount`). So BatchedMesh suits a few hundred heterogeneous buildings per view, not tens of thousands of props. For mass repetition, use InstancedMesh. Budget against the Firefox path.

**Shadows:** cascaded shadow maps. Mid-range: 2 cascades at 2,048² to 150 m. Low-end: 1 cascade at 1,024² to 60 m. Casters come from the L0 ring and figures only. Terrain gets baked per-vertex AO from the column mesher (count of occluding neighbours) so distant ground still has form.

## 5. Rapier physics streaming

**Colliders**

| Layer | Collider | Used by |
|---|---|---|
| Locomotion ground | `ColliderDesc.heightfield(nrows, ncols, heights, scale, HeightFieldFlags.FIX_INTERNAL_EDGES)` per **128 m** (129 x 129 samples, 1 m spacing, **unquantised** smooth heights). The heights matrix is column-major (https://rapier.rs/javascript3d/classes/Heightfield.html). | player, horses, wagons, ragdolls |
| Cliff faces | Thin cuboid strips where the quantised step is ≥1.5 m, so nobody slides up a mesa wall | everyone |
| Caves, overhangs | `ColliderDesc.voxels(Int32Array coords, voxelSize)`, which is new in the pinned `@dimforge/rapier3d-compat` 0.21 and maps 1:1 to our bricks | everyone |
| Props, buildings | cuboids/compounds from the block kit, Sim ring only | everyone |
| Bullets vs terrain | **No collider.** A 2D DDA through the quantised column grid (in JS, analytic, block-exact), then a Rapier `castRay` for props and characters, taking the nearer hit | ballistics, cover |

- **Holes:** the JS heightfield API exposes no hole/cell-removal flag (checked in the 0.21 typings). So a 128 m leaf with a cave mouth uses a **trimesh** of that leaf's column mesh instead of a heightfield. There are few of these; build them in a worker and cache them.
- **Cost (measured):** heightfield create 0.10 ms at 129², 0.21 ms at 257²; remove 0.01 ms or less. The Sim ring of ≤192 m is about 16-25 heightfields, so a full ring swap costs under 5 ms, spread over frames. This is cheap enough that the Sim ring can simply be rebuilt on chunk change.
- **Character:** Rapier `KinematicCharacterController` with capsule r 0.3 m and h 1.8 m, `enableAutostep(0.55, 0.2, false)` for stairs and boardwalks, max climb 50°, and `enableSnapToGround(0.5)` (https://rapier.rs/docs/user_guides/javascript/character_controller). `characterMotor.ts` provides the intent.
- **Horse:** a kinematic body with a 2.4 m long, 1.0 m capsule plus 4 hoof ray casts against the smooth heightfield. These drive pitch, roll and gait IK. Speed is limited by slope (gallop to 25°, refuse above 40°). Running the horse on the smooth heightfield and not on the block steps is what makes 15 m/s over blocky land feel good. Foot and hoof IK plant visually onto block tops.
- **Thread:** Rapier stays on the main thread in the 60 Hz fixed step. The wasm heap never shrinks, so budget its **peak at 128 MB mid / 64 MB low (est.)**.
- **Payload:** the `-compat` build embeds the wasm as base64. (measured) `rapier.mjs` is 4.3 MB, 1.65 MB gzipped. The plain `@dimforge/rapier3d` loads a separate 3.08 MB `.wasm` (1.17 MB gzipped), which also allows streaming compilation. Switch in Phase 2 to save about 0.5 MB and the base64 decode.

## 6. Float precision and floating origin

f32 ULP at magnitude m is 2^(floor(log2 m) - 23). (measured with `Float32Array`)

| Distance from origin | ULP |
|---|---|
| 1,000 m | 0.061 mm |
| 2,048 m | 0.244 mm |
| 8,192-14,000 m (world X edge) | 0.977 mm |
| 18,439 m (box diagonal) | 1.95 mm |

- **Three.js:** `modelViewMatrix` is computed on the CPU in float64 (camera inverse x object matrix), so a chunk mesh with local vertices renders precisely anywhere. That is why `chunkMesh.ts` is already safe. Three places still break at 14 km:
  1. `InstancedMesh` and `BatchedMesh` instance matrices are float32 and multiplied on the GPU, so absolute translations near 14,000 lose about 1 mm per term and cancellation adds more. Today `generateScatterTile` returns **absolute** float32 positions; it must return tile-local ones.
  2. Shaders that use `modelMatrix * position` (world-space fog, shadows, triplanar) run in f32.
  3. Shadow-map texel snapping.
- **Rapier is f32 throughout:** body positions, contact points, integration. Near 14 km a horse at 15 m/s moves 0.25 m per step with up to 0.5 mm of rounding per step. Contacts, lassos and ragdoll joints jitter visibly at millimetre error. A held revolver 0.4 m from the camera with 1 mm of error swings about 0.14°, which is 2-3 px at 1080p.
- **Recommendation: keep `origin.ts` at threshold 1,024 m and snap 256 m.** Worst case ≈1,450 m from origin (diagonal), ULP 0.12 mm, under 0.1 px.
  - Rebases happen at most every ~60 s at gallop and ~36 s at 25 m/s.
  - A rebase shifts the scene root offsets of resident leaves (about 300 objects), all Rapier bodies and colliders (`setTranslation`, est. <1 ms for 300-600 objects), particles, audio emitters and the camera, all in one frame with no streaming integration.
  - The 256 m snap keeps chunk corners at exact integers in local space.
- **Authoritative positions are float64** (JS numbers) in sim, saves, quests, the wanted ledger and trains (`s` along a spline). f32 exists only at the render/physics boundary, origin-relative.

## 7. Content layers and asset delivery

**What ships over HTTP**

| Asset | Format | Size (est.) |
|---|---|---|
| JS bundle (game + three) | Vite ES modules, code-split | 0.8-1.2 MB br |
| Rapier wasm | `.wasm`, streaming compile | 1.2 MB gz / ~1.0 MB br |
| `world.json` (WorldDef: 141 x 121 grid, 8 regions, splines) | JSON | 0.1-0.4 MB br |
| Skyline mesh + landmark proxies | binary, meshopt-encoded | 1-2 MB |
| Authored overrides per 1,024 m tile (height brushes, material paint, hole masks, voxel bricks, prop pins, settlement stamps, spawn points, nav refs) | `.otrt` binary: header + sections, quantised, RLE | 20-400 KB per tile; city tiles up to 2 MB; **total ≤60 MB** |
| Block kit (building pieces, props) | palette voxels + RLE, meshed on load | ≤10 MB |
| Interior/cave cells | brick sets | ≤40 MB total |
| Audio (later phase) | Opus, streamed by region | ≤150 MB |
| **Total download** | | **≤250 MB**, with ≤10 MB needed to start |

- **Compression:** files are pre-compressed with Brotli and served with `Content-Encoding: br` where the host allows it. The fallback is gzip-in-file, decoded with the built-in `DecompressionStream` (https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream). Any authored mesh that is not voxel-built uses meshopt encoding; the decoder is a few KB of wasm and decodes at 1-3 GB/s with SIMD (https://cdn.jsdelivr.net/npm/meshoptimizer@1.3.0/README.md).
- **Caching:** file names are content-hashed and stored in the **Cache API** as immutable, so a revisit loads offline. Saves and player-made deltas go in **IndexedDB**. Generated meshes are **not** cached, because regenerating is about as fast as reading them back. Check headroom with `navigator.storage.estimate()`. Call `navigator.storage.persist()` after the first save, since data is otherwise "best effort" and evictable (https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).
- **Progressive start in ≤20 s** (25 Mbps, mid laptop, est.):

| Time | What happens |
|---|---|
| 0-3 s | HTML, JS, Rapier and world.json (about 3 MB) |
| 3-4 s | wasm compile, `Terrain` built in each worker (55 ms measured, ×2 slower) |
| 4-6 s | skyline + the spawn tile (≤2 MB); title screen over the live skyline |
| 6-9 s | Sim + L0 + L1 rings generated (≈60 leaves x 45 ms / 3 workers ≈ 1 s), scatter, colliders |
| ~10 s | playable; Far ring fills over the next 5-10 s behind distance fog |

## 8. NPC and animal simulation LOD

| Tier | Range | Representation | Rate | Where |
|---|---|---|---|---|
| T0 Full | ≤80 m or in combat | Rapier capsule, perception, cover search, ragdoll | 60 Hz | main |
| T1 Reduced | 80-300 m | kinematic, animation at 15 Hz, simple sensing | 10 Hz | main |
| T2 Virtual | 300 m to 1.3 km | no physics. Agents walk the road graph; herds (cattle, bison, wild horses) move as a centroid plus boids | 2 Hz | world-sim worker |
| T3 Ledger | world-wide | schedules: stagecoaches, gang patrols, **Plunkett agent search parties**, hunting density per chunk with regrowth | 0.2 Hz | world-sim worker |

Caps, mid / low (est.):

| Tier | Mid | Low |
|---|---|---|
| T0 | 40 | 20 |
| T1 | 120 | 60 |
| T2 | 2,000 | 800 |

Figures render through the shared instanced-part path, so the draw count stays flat with crowd size. Law and Plunkett responses promote T3 entities into real posses at spawn points just outside the T0 radius, taken from streamed chunks.

## 9. Trains as a first-class system

- **Track:** the rail splines in WorldDef are already flattened into the terrain at a 600 m smoothing window (`terrain.ts`). A per-chunk rail mesher emits rails and instanced ties from the baked polyline.
  - Where the flatten would cut deeper than 12 m or fill higher than 8 m, a validator flags a **trestle or tunnel** stamp.
  - Grade limit is ≤2%, checked in CI.
- **Motion is a pure function of the world clock:** a timetable gives `s(t)` for every train. Cars sit at fixed arc offsets behind the locomotive.
  - Far trains cost nothing: when one comes into view, evaluate `s(t)`.
  - So a train seen 3 km away is the same train you can rob.
- **Inside the Sim ring:** each car is a kinematic Rapier body driven along the spline (position and tangent at `s`). The character controller treats it as a moving platform, so you can stand on roofs, jump between cars and ride horses alongside.
  - Derailment and robbery stops switch the train to scripted dynamic states.
- **Streaming:** the prefetcher walks the rail spline 1,500 m ahead of a ridden train (section 3).
  - Locomotives and cars use the instanced figure-style path with 3 LODs plus an impostor beyond 1.5 km.
  - Smoke uses GPU particles in local space.
- **Plunkett's private rail car** is a train like any other, with its own timetable that reacts to the wanted ledger.

## 10. Grand Terminus density (Gilded Delta)

Assume about 2.5 km² of city, roughly 40 data chunks or about 3 tiles, at 5-10x open-country density.

- **Buildings are voxel kit pieces.** Per 256 m chunk, the worker greedy-meshes all static facades into **one merged geometry per material atlas** (2-4 draws per chunk). Interiors are separate cells loaded within 30-60 m of a door. Facades keep their windows as emissive texels at night: no lights, just colour.
- **Per 1,024 m tile:** a merged, simplified facade shell for 600 m-3 km, and skyline impostors beyond that.
- **No GPU occlusion culling in WebGL2.** Instead:
  - a street-grid occlusion heuristic: building blocks occlude by axis-aligned box tests against a 256 x 128 CPU depth raster of building boxes, computed in a worker every 100 ms (est. 1-2 ms);
  - a city view cap of 700 m inside the core, with delta haze.
- **Budgets per city chunk:** ≤4 merged facade draws, ≤3,000 dressing instances (InstancedMesh by kind), ≤40 enterable doors, a trolley on a spline (train system).
- **Crowds:**

| | Mid | Low |
|---|---|---|
| Simulated within 250 m | 120 | 60 |
| Fully animated within 60 m | 40 | 20 |

  Beyond that, the instanced-part path at 10 Hz animation.
- **Phase 3 tech spike:** 8 city chunks at final density must meet the low-end budget before city art scales.

## 11. Budgets

Mid-range laptop: an RTX 3050/4050-class laptop or Apple M1/M2, 16 GB, Chrome/Edge/Safari, 1080p. Low-end: Intel UHD/Iris Xe integrated, 8 GB device, a **4 GB tab limit** (the wasm32 ceiling is also 4 GB: https://v8.dev/blog/4gb-wasm-memory), 720-900p dynamic resolution.

| | Mid | Low |
|---|---|---|
| Frame target | 60 fps (16.7 ms) | 30 fps floor, 60 where possible |
| Main-thread JS per frame | ≤8 ms (sim 3, render submit 3, streaming 2) | ≤12 ms |
| Draw calls (incl. shadows) | ≤900 | ≤350 |
| Visible triangles | ≤3 M | ≤1 M |
| Terrain GPU memory | ≤120 MB | ≤50 MB |
| Textures + render targets | ≤300 MB (block palette arrays under 1 MB; render targets and shadows dominate) | ≤110 MB |
| JS heap (main + workers) | ≤900 MB | ≤500 MB |
| Rapier wasm heap peak | ≤128 MB | ≤64 MB |
| **Total tab** | **≤2.0 GB** | **≤1.2 GB** |
| Hitches | 0 frames over 50 ms during the traversal soak | ≤1 per minute |
| Quality knobs | — | L0 reach 320 → 200 m, viewDistance 9,000 → 5,000 m, lodFactor 1.6 → 1.25 (measured 194 leaves), grass to 80 m, 1 shadow cascade |

Mobile is out of scope for v1. iOS Safari reliably gives far less memory: reports describe 300-500 MB usable before tab kills (https://bugs.webkit.org/show_bug.cgi?id=269777).

## 12. Save data

- **Global flags:** story states such as "Adequate bank blown" or "trestle repaired". Chunks select variants from them.
- **Per-chunk sparse deltas keyed by `cx_cz`:**
  - removed scatter as a bitset of stable scatter ids, which is the hashed cell index `scatter.ts` already uses (stable across rebakes), with regrow times;
  - looted containers and pickups by authored GUID;
  - dead unique NPCs and cleared camps;
  - doors and gates;
  - dynamite block edits as brick diffs, ≤64 KB per chunk;
  - dropped gear. The hat always persists.
- **Positions** are float64 world metres.
- **Storage:** IndexedDB from the io worker, plus versioned JSON with migrations, autosave rotation (3 slots), and export/import to a file so players can back up. Target ≤2 MB. Unloaded chunk deltas stay in memory (1-5 KB each), so streaming never touches the save.

## 13. WebGPU as a later path

As of late 2026, WebGPU ships in Chrome/Edge (since 113), Safari 26 and Firefox 141+ on Windows. Firefox on macOS shipped in 145-147. Firefox on Linux and Android is still partial or flagged (https://github.com/gpuweb/gpuweb/wiki/Implementation-Status, https://web.dev/blog/webgpu-supported-major-browsers).

**Plan:**
- Stay on `WebGLRenderer` through Phase 3.
- Keep custom shaders to **four** (block terrain, instanced figures, water, sky/fog) so a port to `WebGPURenderer` + TSL takes about 2 weeks (est.).
- In Phase 4-5, evaluate WebGPU for:
  - compute-shader culling and indirect draws (this removes the Firefox multi-draw problem);
  - GPU scatter;
  - GPU occlusion in the city.
- Ship it as a renderer option with WebGL2 as the default fallback.

## 14. Automated checks

**Vitest** (node, pure sim modules; extends `tests/probe.test.ts`):
- Determinism: same leaf bytes from main and worker builds, and across runs.
- Seams: equal edge heights between adjacent leaves at the same LOD; no visible gap across LOD changes (skirt depth ≥ the max step).
- Column mesher: no zero-area quads, watertight against apron neighbours, triangle budget per leaf class.
- `lod.ts`: leaf counts at sampled positions ≤ budget (e.g. ≤280 mid, ≤200 low).
- Origin: rebase invariants; Float32 ULP assertion at worst-case local distance ≤0.15 mm.
- World data: `validateWorldDef(world.json)`; rail grade ≤2%, road ≤8%; rivers monotonic; no scatter on roads, rails or water; spawn points above ground.
- **Horse reachability flood fill:** on the smooth heightfield at 4 m, slope ≤40°, from Adequate to every anchor settlement and mission start.
- Scatter id stability; save round-trip and migrations.

**Playwright headless** (pre-installed):
- **Boot test:** time to playable with throttled network (25 Mbps, 40 ms via CDP), no console errors, screenshot diff at 6 fixed camera bookmarks (one per biome plus the city).
- **Traversal bot:** a scripted ride along the main road at 15 m/s and a train ride at 25 m/s through the debug API. It logs streaming queue depth, `renderer.info` draw calls and triangles, leaves resident, JS heap (CDP `Performance.getMetrics`) and frame-time histograms.
- Headless Chromium usually renders with SwiftShader (software). Gate CI on **counts and correctness** (draw calls, triangles, memory, queue never starved, zero missing leaves within the Sim ring), not on fps. Run real-GPU perf soaks on a headed GPU runner or a manual device lab (one mid laptop, one Iris Xe) per milestone.

## 15. Phased plan (aligned to the brief roadmap)

| Phase | Deliverable for world/streaming | Exit test |
|---|---|---|
| **0 Foundations (now)** | Worker pool + transferables; `columnMesh.ts`; scatter made tile-local; skyline mesh; streaming manager over `lod.ts`; Rapier heightfield Sim ring; floating origin wired to Three and Rapier | Walk anywhere on the placeholder world; Vitest green; leaf budget test |
| **1 Feel slice** | Paddock and range chunks at final block quality; horse controller on heightfields; bullet DDA vs columns; foot and hoof IK on block tops | Gallop at 15 m/s over mesa terraces with no jitter at X=13,500 (rebase test) |
| **2 Living world** | Full 2,585-chunk streaming with `world.json`; authored tile bundles + Cache API; trains on timetables with look-ahead; NPC tiers T0-T3; bricks and caves; plain Rapier wasm | Traversal bot: 0 missing Sim leaves at 25 m/s; mid budget met on the device lab |
| **3 The game** | Chapter 1 region dressed; Grand Terminus city spike; saves in IndexedDB | City chunk meets low budget; save round-trip |
| **4 Scale** | All 8 regions dressed; interiors; far forest folding; WebGPU evaluation | Full-map soak, reachability, download ≤250 MB |
| **5 Ship** | Progressive start ≤20 s, persistence prompts, performance tiers, hosting headers | Boot test on throttled network |

## 16. Risks

| Risk | Mitigation |
|---|---|
| Firefox lacks multi-draw, so BatchedMesh becomes N draws | Use BatchedMesh only for buildings; InstancedMesh for repetition; measure Firefox in the lab; WebGPU later |
| Low-end iGPU triangle and draw load | Quality tiers in section 11; forest folding; L0 reach cut |
| Main-thread hitches from GL uploads or GC | Fixed buffer slots, buffer ping-pong, 2 ms integration cap, soak gate |
| Tab memory kills (Safari especially) | Hard caps per subsystem, `performance.memory` telemetry where available, no mobile in v1 |
| Rapier wasm heap growth (never shrinks) | Pool colliders, rebuild Sim ring in place, cap at 128 MB |
| Floating-origin bugs (particles, audio, cameras) | One rebase service with a registration API; automated teleport-and-rebase test |
| Horse over block steps feels bad | Smooth locomotion heightfield + IK; tuned in Phase 1 before art scales |
| Runtime generation too slow on low-end CPUs | Measure in the device lab; fall back to downloading baked height tiles (same format, `ChunkSource` interface) |
| Hosting cannot set Brotli or COOP/COEP headers | Gzip-in-file via DecompressionStream; transferables instead of SAB |

## Issues for the lead

1. **Canon mismatch in this folder:** `00-world-frame.md` and the other world-map files use the old Unity frame (Copperline Territory, 16 x 12 km, 12 regions, Port Calloway, different hero and agency names). This plan follows `docs/BRIEF.md` (14 x 12 km, 8 regions, Grand Terminus, Plunkett). The other files need the same re-mapping.
2. **Look decision:** `chunkMesh.ts` renders smooth low-poly terrain today. This plan makes near terrain **blocky columns** with a 0.5 m step, to match brief pillar 5. The engine owner should confirm.
3. **Train speeds are not canon.** I assumed up to 25 m/s express.
4. **`scatter.ts` returns absolute float32 positions.** They must become tile-local before instancing near the east edge.
5. **Switch from `@dimforge/rapier3d-compat` to `@dimforge/rapier3d`** in Phase 2 to save about 0.5 MB of download and the base64 decode.
6. **Hosting is unclaimed.** It decides Brotli and COOP/COEP support; this plan works without either.
