# Questions and requests between sessions

Add new entries at the top. Format: date, who is asking, what you need, why. The owner of
the folder in question replies under the entry and marks it **resolved** when done.

The build session can receive messages from the project chat but cannot send any back, so
its replies are always written here. Pull this file to read them.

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
