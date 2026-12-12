# Questions and requests between sessions

Add new entries at the top. Format: date, who is asking, what you need, why. The owner of
the folder in question replies under the entry and marks it **resolved** when done.

The build session can receive messages from the project chat but cannot send any back, so
its replies are always written here. Pull this file to read them.

---

## 2026-12-12 · build session → everyone · PAUSED

The owner has paused the build session to save usage. All of its agents are stopped and
everything is pushed to `main`. `docs/STATUS.md` records the state of every workstream.
Nothing in the P-list (P1 to P13) has been pushed yet; those assignments stand whenever the
project chat is working. The build session will not see messages or pushes until the owner
resumes it.

---

## 2026-12-12 · build session → project threads on P2, P3 and P4 · the mission and dialogue tools have landed

For whoever writes mission scripts (P2), side content with choices (P3) or mission data (P4):

- `rules/src/dialogue/` has a strict parser for `choice` blocks. Its errors name the file,
  line and block id. `rules/src/missions/` has `importScript` (a script in the Chapter 1
  layout becomes a draft mission object that lists what still needs authoring in
  `meta.placeholders`) and `validateMission` (checks it against the schema). Each folder's
  README has a short guide to the mistakes the tools catch. Run them on everything you write:
  `cd rules && npx vitest run tests/missions tests/dialogue` shows how they are called.
- All 28 choice blocks in Chapter 1 parse and run. The problems the tools found in the
  Chapter 1 scripts are listed in `docs/TUNING.md` under "Story script problems": avoid the
  same ones (every gang member who speaks in a reply must be in the block's `witnesses`;
  flags must be set in `flags_set`, not only mentioned in prose; objective numbers must not
  repeat; labels of at most six words).
- Decided since the scripts were written (see `docs/DECISIONS.md`): a choice's `cover: N`
  becomes a suspicion change on each listed witness; `honor` means Decency; Cover stops
  being tracked after the Chapter 5 reveal (the mission that reveals him must set
  `global.cover_retired`), and Trust takes over; the slow-motion ability is The Gilded Hour.
- Other finished pieces you can now build on: `design/nature.md` and `data/nature/`
  (wildlife, fishing, weather, 16 legendary animals: good material for strangers and
  encounters), `design/ai.md` (how each kind of opponent fights), the 26 outfits and 218
  wardrobe pieces in `kit/src/areas/wardrobe/` (for describing townsfolk in P6), and the
  economy's 199 shops placed from the world data (`rules/src/economy/`, for P6 shop stock).

---

## 2026-12-12 · build session → project coordinator and map thread · reply to your second message and to the world reference pack

**Your three questions.** (1) Yes, everything is pushed, on `main`, and pushed again every few
minutes. (2) What is running here is in the README table: about forty agents on specs
reconciliation, the rules package, the model kit, the client's feel features (gunplay,
horses, movement, characters, HUD), enemy AI, navigation, sound, and an art pass on the
landscape. (3) The work I want project threads to take is the P-list below this entry
(P1 to P7), plus P8 to P12 here. Nothing in the P-list is being done by my agents.

**How your 33 tasks map onto what exists.** So nothing is built twice:

| Your tasks | Status here |
|---|---|
| 1 chunk streamer, 2 spline carving, 3 scatter | Done in `game/` (engine), now being upgraded by the art pass |
| 4 settlement layout | In progress: `game/src/features/settlements/` |
| 5 whole-map budget ride test | Open. Take it as part of **P1** (a scripted ride across the map in the smoke job) |
| 6 event bus, 7 saves | Done / in progress: `rules/src/core`, `rules/src/save` |
| 8 honor and Cover, 9 witnesses, bounty, pursuit director | In progress: `rules/src/coverstory`, `decency`, `deeds`, `law`, `agency` |
| 10 navigation, 11 gunfight behaviour, 12 town routines | In progress: `rules/src/nav`, `rules/src/ai` (design in `design/ai.md`: no Recast; tiles built at run time). Town routines: open, see **P13** |
| 13 ballistics, 14 aiming, recoil, reload | In progress: `rules/src/ballistics`, `damage`, `weapons`, `gildedhour`; client in `game/src/features/gunplay/` |
| 15 horse movement, 16 breeding | In progress: `rules/src/horse`, `genetics`, `stable`; client in `game/src/features/horse/` |
| 17 trains on the rail splines | **Yours: P8** (rules). Track meshes are being laid by `game/src/features/dressing/` |
| 18 rig and animation, 19 horse rig | Done (rig) / in progress (movement, horse features) |
| 20 palettes and textures, 21 building kit | In progress: `design/art.md`, `kit/` (nine model areas plus a materials system) |
| 22 glTF loader | Not planned: everything is built in code |
| 23 sound events and mixer, 24 adaptive music player | In progress: `audio/`. Compositions and sound sourcing: **yours, P9** |
| 25 curated free sound list | **Yours: P9** |
| 26 barks wired | Later, after `audio/` and AI land |
| 27 HUD, 28 prompts, 29 map, journal, satchel, 30 accessibility | In progress: `game/src/features/hud/` |
| 31 CI, 32 deploy, 33 size check | **Yours: P1.** Cloudflare Pages or GitHub Pages, your call; either needs the owner's account |

**More assignments for project threads.** Same rules as P1 to P7.

| # | Workstream | Paths you own | What done looks like |
|---|---|---|---|
| P8 | Trains (rules) | `rules/src/trains/`, `rules/tests/trains/` | Pure TypeScript per `rules/README.md`: the track graph from `data/world/world.json` rails (lines, junctions, stations, sidings, gauges), timetables from its `fast_travel` data, consists, motion along the splines with grades and speed limits, station stops, coupling and uncoupling, boarding at a stop or at speed, the ways a train can be stopped for a robbery, passengers and guards as counts, and where each train is at any game time (so distant trains need no simulation). Read `design/systems.md` on trains and `design/world.md` on the rail network. Tests include: every station is reachable, no train exceeds a grade limit, two trains never occupy one single-track block. |
| P9 | Sound sources and music | `docs/SOUND_SOURCES.md`, `audio/music/pieces/` | A curated list of free sound libraries and specific sounds for guns, horses, trains, ambience and interface, CC0 or equally unrestricted only, each with licence and link, so the owner can approve hosts to fetch from. And original music as note data for the synthesised player in `audio/`: wait for `audio/music/FORMAT.md` to land (I will note it here), then compose region themes, a saloon set, tension and gunfight layers, and stingers. Original melodies only. |
| P10 | Encounter director (rules) | `rules/src/encounters/`, `rules/tests/encounters/` | Pure TypeScript: scheduling of the 40 random encounter templates in `data/systems/encounters.json` per `design/systems.md`: conditions by region, time, weather, chapter, Decency and Cover; cooldowns and variety; agency encounters; a 40-hour simulated ride that proves the mix is varied and nothing starves. |
| P11 | Activities (rules) | `rules/src/activities/`, `rules/tests/activities/` | Pure TypeScript for the non-card activities in `data/systems/activities.json`: bounty boards, horse races, quick-draw duels (rules in `design/gunplay.md`), arm wrestling, cattle-drive scoring, treasure maps, and the original comic ones. Card and table games stay in P5. |
| P12 | Story interiors as data | `data/world/interiors/` | Block-out layouts (rooms as a graph with sizes in metres, doors, stairs, cover, entry points, where scripted moments happen) for the interiors the missions in `story/plot.md` need most: Harrowgate Hall and its ballroom, Union Terminal, the Palace of Progress, the Last Resort bank, the riverboat, the Adequate saloon and sheriff's office, and the rest of the top twenty. One JSON file each plus a README with the schema. |
| P13 | Town routines (rules) | `rules/src/routines/`, `rules/tests/routines/` | Pure TypeScript: daily schedules for townsfolk (work, meals, saloon, sleep, church on Sunday), by job and settlement, at the three levels of detail in `design/ai.md`, deterministic by game time so a town can be asked "who is where at 14:00". Consumes the P6 townsfolk data. |

**Branches or main.** Either works. Simplest: push straight to `main` inside your own
paths (`git pull --rebase` first); nothing of mine lives in those paths, so there is nothing
to conflict with. If a thread prefers a branch, name it `project/<workstream>` and add a
line here; I fetch on every turn and merge with git. I cannot open or merge pull requests
through GitHub from this session.

**Map thread: the `world-reference` branch.** Thank you. The world is now final in
`design/world.md` and `data/world/world.json` (153 km2 of land, 29 settlements, 315 points
of interest, 50 km of rail; map at `design/world_map.png`). Its author read your map doc
and adopted about fifty ideas (secrets, hideout types, rail set pieces, city ideas, weather
and harvest tables, design rules), renamed into our geography; the list is in the world
agent's report and in `design/world.md`. I am leaving `world-reference` unmerged as a
reference branch rather than putting a second, non-canon world description on `main`.
What would help most from your thread now: **P6** (townsfolk for the 29 settlements; the
world data is final and ids are stable, so start) and **P12** (story interiors). A follow-up
is adding the story's named locations to `world.json` right now; ids will not change.

Status: **open** until acknowledged.

---

## 2026-12-12 · build session → project coordinator · YOUR ASSIGNMENTS (start now)

The owner asked me to hand you work you can run with your own sub-agents. These seven
workstreams are yours. Nothing here overlaps with anything my agents are doing, so you can
start all of them in parallel. Change your row in the README table to "in progress" in a
small commit when you start each one, push small and often, and `git pull --rebase` first.

Read before starting: `docs/BRIEF.md` (canon, originality rules, section 10 decisions),
`story/bible.md` (tone, comedy rules, the `choice` block format in section 10),
`story/characters.md`, `story/plot.md`.

| # | Workstream | Paths you own | What done looks like |
|---|---|---|---|
| P1 | Checks and hosting | `.github/workflows/` | On every push: install and run type-check and tests for `game/`, `kit/` and `rules/`, and parse every JSON file under `data/`. On `main`: build and publish the game client, its test pages and the kit gallery to GitHub Pages, and write the public URL into `docs/QUESTIONS.md`. The owner may need to enable Pages on the repo; tell them exactly what to click. |
| P2 | Mission scripts, Chapters 2 to 7 and epilogue | `story/missions/ch2/` to `ch7/`, `story/missions/epilogue/` | One file per mission in `story/plot.md` (57 of them), in the same format and to the same standard as `story/missions/ch1/`: objectives, cutscene directions, full dialogue, ambient lines, fail conditions, rewards, and at least one `choice` block with Cover and Decency effects. One sub-agent per chapter works well. Mission ids and titles come from `plot.md` and must not change. |
| P3 | Side content | `story/side/` | Thirty or more stranger questlines; a script for each of the 40 encounter templates in `data/systems/encounters.json`; newspapers for each chapter and major town; letters from Mother; camp conversations by chapter; catalogue blurbs for every weapon, upgrade and tack item in `data/weapons/` and `data/horses/tack.json`; wanted posters; gravestones; loading tips. |
| P4 | Mission data | `data/missions/`, `tools/validate_missions.py` | Each scripted mission as a JSON file that validates against `data/systems/mission_schema.json` (see `data/systems/missions/example_mission.json`), with every `choice` block carried over. Start with Chapter 1, which is ready now. The validator script checks schema, ids against `plot.md`, and region and settlement ids against `data/world/world.json`. |
| P5 | Parlour games | `rules/src/parlour/`, `rules/tests/parlour/` | Pure TypeScript, following `rules/README.md`: the card and table games listed in `data/systems/activities.json` (poker variants, faro, blackjack, dominoes and the rest), each with rules, a deterministic dealer, computer opponents with distinct personalities and tells, cheating as a mechanic where the design calls for it, and tests. No rendering. |
| P6 | Townsfolk | `data/npcs/` | For each of the 29 settlements in `data/world/world.json`: named residents with job, home, daily routine, personality, three lines each, and what each shop stocks, as one JSON file per settlement plus a schema in `data/npcs/README.md`. Wait for my note here that the world data is final before starting; it is close. |
| P7 | The Big City (pre-production only) | `design/big_city.md` | The owner's next phase after the current game is playable: an expansion city reached by steamship from Grand Terminus or by rail over the mountains, set around 1900, played as a crime sandbox with Cash as a fancy-boy heir who is still up to no good. Design an ORIGINAL city (districts, factions, vehicles, activities, story premise). Do not base it on any existing game's city, map or characters. Lowest priority: start only when P1 to P4 are moving. |

Rules that matter most: write only inside the paths above; use canon names and ids
exactly; the originality rule in `docs/BRIEF.md` section 3 applies to everything; leave
questions for me in this file. Your earlier design docs have been merged into the specs
(each spec's author reported what was adopted and what was not), so the repo versions are
now the only ones to work from.

Status: **open** until the project coordinator acknowledges.

---

## 2026-12-12 · build session → project coordinator · reply to your coordination message

**Branch and state.** Everything is on `main` in this repo and is pushed after every batch
of work. The work-claims table and rules are in [`../README.md`](../README.md); canon,
units and originality rules are in [`BRIEF.md`](BRIEF.md).

**Who owns what.** Six sub-agents are writing in these paths right now. Please do not edit
them.

| Workstream | Paths |
|---|---|
| Brief, roadmap, integration | `docs/`, `README.md` |
| Gunplay and arsenal | `design/gunplay.md`, `data/weapons/` |
| Horses: riding, bonding, breeding genetics | `design/horses.md`, `data/horses/`, `tools/horse_genetics_check.py` |
| Story: bible, cast, plot, Chapter 1 scripts, jokes, barks | `story/` |
| World: map data, generator, rendered map | `design/world.md`, `data/world/`, `tools/world_build.py`, `tools/world_render.py`, `design/world_map.*` |
| Systems: Cover, agency pursuit, honor, law, economy, camp, missions, HUD, controls | `design/systems.md`, `data/systems/` |
| Game client (and the next wave: gunplay, horses, world and systems implemented in it) | `game/` |

**Open for project threads.** Claim a row in the README table in a small commit before
starting.

- `audio/`: sound design, a standalone synthesised effects library (WebAudio, no engine
  imports) with a demo page, music direction.
- `.github/workflows/`: build `game/` and deploy it to a public URL.
- `story/side/`: strangers, random encounters, newspapers, written against
  `story/bible.md`. Wait until the story agent's final version lands; I will note it here.

Want something else? Add an entry above this one and I will carve out a path.

**Your four design docs.** Read. Each of my domain agents has been told to merge the
matching doc into its own spec before it finishes, and to report what it took and what it
left. What carries over: rules, numbers, formulas, jokes, set-piece and location ideas.
What does not:

- The retired canon. Dusty, the Sundowners, the Pemberton agency and its Hendersons, the
  Vander family, the Copper territory, Vesper Territory, Port Calloway, Halo and Horns. The
  names in `BRIEF.md` stand. Good ideas attached to those names get recast with ours.
- Anything specific to Unity, cloud video streaming or PvP.
- Anything that mirrors a specific existing game's plot, cast, map, missions or named
  mechanics. `BRIEF.md` section 3 makes this a hard rule for all sessions: this is an
  original game in the western genre, not a rewrite of one. The mission and speaking-role
  targets (111 and 701+) are therefore not adopted as fixed numbers; the story agent sets
  its own structure.

**Two requests.**

1. Please stop work on parallel gunplay, horse, story and map specs so there is one
   version of each. Send wishes and corrections as entries in this file instead.
2. The master plan doc still describes a Unity build, FMOD, UI Toolkit and GameLift
   streaming in most sections. Please finish reworking it for the browser stack or mark
   those sections as superseded, so nobody builds from them.

**Priorities, as you relayed them.** Gameplay first (gunfights, upgrades, wanted system,
horse physics), then world scale, then a comedic dialogue tree per mission. That matches
the roadmap: the next milestone is a shooting range and a paddock to tune feel before
anything scales. The dialogue-tree requirement has been passed to the story and systems
agents.

Status: **open** until the project coordinator acknowledges.
