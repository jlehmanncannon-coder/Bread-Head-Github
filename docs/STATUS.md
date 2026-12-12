# Status at the pause (2026-12-12, about 04:45 UTC)

The owner paused work to save usage. Every sub-agent was stopped mid-task and everything on
disk was committed and pushed. This file is the hand-over: what is finished, what was in
progress and how far it got, what has not been started, and how to resume. A new session
should read `docs/BRIEF.md`, `docs/DECISIONS.md`, `docs/INTERFACES.md`, then this file.

## Health of the tree, measured after everything was stopped

| Package | Type-check | Tests |
|---|---|---|
| `rules/` | clean | 1,045 of 1,048 pass. The 3 failures are in `tests/economy` (campaign band, bounty posters, money-curve totals): the tuning pass was half-way through re-balancing the economy. |
| `kit/` | clean | 3,620 of 3,620 pass. |
| `audio/` | clean under its own config | 43 of 43 pass. Under the client's stricter config it has 8 unused-variable errors (`src/sounds/ambience.ts`, `ui.ts`). |
| `game/` | clean except those 8 audio lines | 181 of 187 pass, 1 skipped. The 5 failures: `tests/atmosphere/recipe.test.ts` (lighting recipe continuity), `tests/settlements` (3: kit footprint versus lot, building on roads, door reachability), `tests/vegetation/models.test.ts` (yucca over budget). |

The client boots headlessly with no errors with all ten features loaded together
(`rules, hud, materials, characters, movement, dressing, gunplay, horse, settlements, sample`):
`cd game && node scripts/lab.cjs sample --features rules,materials,sample,gunplay,horse,movement,characters,hud,settlements,dressing`.

## Finished and verified

- **Specs and data:** gunplay, horses, systems, story (bible, cast, 67-mission plot, Chapter 1
  fully scripted with 28 dialogue choices, jokes, barks), world (153 km2, 29 settlements, 341
  points of interest, every story location placed, rendered map), enemy AI, nature (wildlife,
  hunting, fishing, weather). Reconciled with each other in `docs/DECISIONS.md` (53 rulings) and
  `docs/INTERFACES.md`.
- **Engine** (`game/src/sim`, `engine`, `physics`, `render`, `game`): streamed terrain from the
  real world data, physics, the blocky character, three cameras, the feature plug-in system,
  labs, placement and collider helpers.
- **Rules package** (`rules/src/`), each with a README and tests: `ballistics`, `damage`,
  `weapons`, `gildedhour`, `upgrades`, `horse`, `genetics`, `stable`, `deeds`, `coverstory`,
  `decency`, `law`, `agency`, `player`, `inventory`, `economy`, `progression`, `camp`,
  `missions`, `dialogue`, `save`.
- **Model kit** (`kit/src/areas/`), all nine areas: `town` (26 buildings), `rural` (60), `city`
  (54), `rail` (53), `vehicles` (37), `props` (112), `interior` (173), `weapons` (45 guns, 36
  gear), `wardrobe` (218 pieces, 26 outfits). Plus the surface materials system in
  `kit/src/core` that paints every model from its colours.

## In progress when stopped

Nothing below has had a final report or a review. Treat each as a draft to be picked up,
checked against its tests and screenshots, and finished.

| Workstream | Where | How far it got | What remains |
|---|---|---|---|
| Shooting range (gunplay client) | `game/src/features/gunplay/` (19 files, README), `screenshots/labs/gunplay/` | First- and third-person weapons with hands, every weapon selectable from a rack, real ballistics and weapon rules wired (its own readout shows input-to-shot of 0 steps), range targets, tuning sliders, ammunition read-out, smoke. It was starting to wire real sound. | Sound through `audio/`; kit weapon models for all 45 guns if not yet swapped in; the automated checks in its brief; non-player shooters; a review of feel by a person. |
| Horse paddock (horse client) | `game/src/features/horse/` (17 files) | Horse rig and gait animation; the riding rules and genetics wired, with Biscuit as the template mare. It was starting the full paddock lab. | The paddock courses and scripted helpers, checks, whistle and herd behaviour, sound, README. |
| On-foot movement and camera | `game/src/features/movement/` (10 files) and the engine's character files | Motor, verbs and the obstacle-course lab under way; it was fixing the player snagging on a raised plinth. | Finish and measure against the spec; README. **Check the player floating above the ground in the Scorch** (see known issues). |
| Characters (health, hit zones, reactions, crowds) | `game/src/features/characters/` (18 files) | Hit zones pass their checks; it was working on wound effects. | Reactions, dressing from the wardrobe kit, the crowd renderer, the street lab, README. |
| HUD, menus, controls | `game/src/features/hud/` (25 files, README), `screenshots/labs/hud/` | Core display (compass ribbon, health bars, weapon card with the Gilded Hour watch, Cover panel with gang faces, wanted poster, objective, region banners), settings, map, glyph switching. It was writing `feature.ts` and the lab. | Finish feature wiring and the lab, dialogue choice and Reflex card, checks. |
| Art direction: sky, light, post | `design/art.md` (213 lines), `game/src/render/atmosphere/` (8 files), `post/`, `sky.ts` | Lit blocky clouds, haze, cloud shadows, grading; shadow-readability fix applied after review. It was re-shooting the beauty set. | Whole-picture review with everyone's work, weather visuals, the failing recipe test. |
| Terrain surfaces and cliffs | `game/src/render/terrain/` (4 files) | Early: it was starting the terrain material itself. Not switched into the engine. | Almost all of its brief: surface detail, cliffs and mesa walls, roads and fields, snow line. |
| Vegetation, rocks, grass | `game/src/render/vegetation/` (22 files) | Plant library and tests; it was fixing a type error and budgets. Not visibly switched in. | Switch-over, the grass field, wind, levels of detail, colliders, the failing yucca test. |
| Water | `game/src/render/water/` (10 files), `sim/waterFlow.ts` | Far along: merged river geometry (draw calls down about a quarter); it was checking the waterfalls. | Finish falls, shore foam, checks, final screenshots. |
| Set dressing and ambient life | `game/src/features/dressing/` (28 files), `screenshots/labs/dressing/` | Railway track laid along the rail lines with trestles, truss and girder bridges, viaducts, tunnel portals, signposts and crossings (16 tour screenshots). | Fences, points of interest, ambient life, checks, README. |
| Settlements | `game/src/features/settlements/` (19 files, README) | Town planner and catalogue; it was fixing the planner (footpaths, fort, estate). | The 3 failing tests, Adequate as the showpiece, Grand Terminus, far levels of detail, night lighting. |
| Enemy AI brains (rules) | `rules/src/ai/` (40 files, no README) | Modules built and type-clean; it was starting the headless arena. | The arena and its 200-seed survey, remaining tests, README. |
| Navigation (rules) | `rules/src/nav/` (24 files, no README) | Near the end: it was writing the debug dump. | Remaining tests, performance numbers, README. |
| Sound library | `audio/` (35 source files, 140 events in `events.json`, README) | Engine, event table and many sounds; only 3 rendered WAV files exist. | Render and review every sound, music pieces, `audio/music/FORMAT.md`, the 8 lint errors. |
| Tuning pass | `docs/TUNING.md`, `rules/src/economy`, data | Three items marked resolved; it was half-way through the economy (hence the 3 failing tests). | Everything else in `docs/TUNING.md`, most importantly the Cover slip mini-game and the horse's 180-degree gallop turn. |
| Wildlife, hunting, fishing, weather (rules) | `rules/src/weather/` (8 files) | Barely started (weather only). | Nearly all of its brief. |

## Not started

- Enemy AI wired into the 3D client (an arena: five outlaws in a small town set).
- Trains running in the client; wildlife and weather in the client.
- Integration: wiring the rules modules' ports together into one playable game loop
  (Cover, law, economy and missions driving the HUD and the world), then Chapter 1 playable.
- Horse breeding screens; shops; the camp.
- Everything assigned to the project chat (P1 to P13 in `docs/QUESTIONS.md`): nothing has
  been pushed to `main` for any of them. Its only push is the `world-reference` branch.

## Known issues to look at first

- In `game/screenshots/look/pause/scorch_noon.png` the player stands above the ground with a
  gap under the feet. Something changed either the visual terrain height or the character's
  resting height in the Scorch; physics and visuals must agree again.
- Horse: a 180-degree turn at the gallop takes 2.67 s without the bond trick (target 1.8 s).
- Cover: the slip mini-game is won by simply holding the input, so a careful player's secret
  is never at risk; a careless player is tried every two hours.
- Economy: income falls short of targets from Chapter 2; two money exploits are open.
- The machine: about thirty agents at once pushed the load to ten times its four cores.
  Fifteen to twenty is the practical limit here, or use extra sessions on their own machines.

## Waiting on the owner

- Whether to start extra cloud sessions on their own machines when work resumes.
- Hosts to allow for free texture and sound packs (`kenney.nl`, `opengameart.org`, `itch.io`,
  `freesound.org`); see `docs/ASSETS.md`.
- GitHub Pages (or the repo made public) for a link the game can be played from.
- The five taste questions under "Needs the owner" in `docs/DECISIONS.md`.

## How to resume

1. Start from `main`. Sub-agent conversations from this session may no longer exist, so
   brief new agents from this table, the README in each folder, and the design docs.
2. Finish in this order, which follows the owner's priorities (feel first): gunplay client,
   horse client, movement, characters; then HUD; then the art pass; then AI and navigation
   and the arena; then the tuning pass; then integration and Chapter 1.
3. Rules for many agents in one repo are in `README.md`, `rules/README.md`, `kit/README.md`
   and `game/README.md` ("Working here alongside other programmers").
