# OFF THE RAILS (working title)

An original open-world western comedy that runs in a browser tab, in a blocky toy-figure
style. The hero is an outlaw whose shameful secret is that he is the heir to a railroad
fortune, and a very polite detective agency wants to deliver him to a railway convention.

**Start here:** [`docs/BRIEF.md`](docs/BRIEF.md). It fixes the premise, the canon names,
units and axes, the originality rules, and which folders belong to whom. Read it before
writing anything.

## Who is doing what

Two Claude sessions work on this repo. This table is how they stay out of each other's way.
Claim work by adding or editing a row in a small commit of its own **before** you start.

| Area | Paths | Owner | Status |
|---|---|---|---|
| Brief, decisions, integration | `docs/`, `README.md` | build session | ongoing |
| Design specs: gunplay, horses, systems | `design/gunplay.md`, `design/horses.md`, `design/systems.md`, `data/weapons/`, `data/horses/`, `data/systems/` | build session | done, under reconciliation |
| Story bible, cast, plot, Chapter 1 scripts, jokes, barks | `story/bible.md`, `story/characters.md`, `story/plot.md`, `story/missions/ch1/`, `story/jokes.md`, `story/barks.json` | build session | done |
| World map data, generator, rendered map | `design/world.md`, `data/world/`, `tools/world_*` | build session | in progress |
| Combat and NPC AI design | `design/ai.md`, `data/ai/` | build session | in progress |
| Nature: wildlife, hunting, fishing, weather | `design/nature.md`, `data/nature/` | build session | in progress |
| Game client: engine, terrain, physics, character, cameras | `game/` | build session | in progress |
| Game client: gunplay, horses, movement, NPCs, sound, HUD, each with its own test page | `game/` | build session | starting |
| Rules package core | `rules/src/core/`, `rules/scripts/`, `rules/tests/core/` | build session | done |
| Rules: ballistics, damage, weapons, Gilded Hour, upgrades, horse, genetics, Cover, Decency, deeds, law, agency, economy, inventory, progression, missions, dialogue, save | `rules/src/<area>/` | build session | in progress |
| Model kit core and gallery | `kit/src/core/`, `kit/src/gallery/`, `kit/scripts/` | build session | done |
| Kit models: town, rural, city, rail, vehicles, props, interior, weapons, wardrobe | `kit/src/areas/<area>/` | build session | in progress |
| **P1** Continuous checks and hosting: test every package on push, deploy client, test pages and kit gallery to a public URL | `.github/workflows/` | **project chat** | assigned, not started |
| **P2** Mission scripts for Chapters 2 to 7 and the epilogue (57 missions, dialogue choices in every one) | `story/missions/ch2/` ... `story/missions/ch7/`, `story/missions/epilogue/` | **project chat** | assigned, not started |
| **P3** Side content: strangers, encounter scripts, newspapers, letters, camp talk, catalogue blurbs, posters | `story/side/` | **project chat** | assigned, not started |
| **P4** Mission data: turn the mission scripts into validated mission files | `data/missions/`, `tools/validate_missions.py` | **project chat** | assigned, not started |
| **P5** Card and parlour games as pure rules with computer opponents | `rules/src/parlour/`, `rules/tests/parlour/` | **project chat** | assigned, not started |
| **P6** Townsfolk: named residents, jobs, routines, lines and shop stock for every settlement | `data/npcs/` | **project chat** | assigned, not started |
| **P7** The Big City expansion: pre-production design only, lowest priority | `design/big_city.md` | **project chat** | assigned, not started |

## Rules for working here

1. Write only inside paths you have claimed in the table above.
2. `git pull --rebase` before every push. Never force-push `main`.
3. Use the canon names and units from the brief exactly. Never rename a shipped ID.
4. If you need something changed in a folder you do not own, do not edit it. Add a dated
   entry to [`docs/QUESTIONS.md`](docs/QUESTIONS.md) saying what you need and why; the
   owner of that folder answers there.
5. Anything new under `game/` must leave `npm run typecheck`, `npm test` and
   `npm run build` passing.

## Running the client

```bash
cd game
npm install
npm run dev
```
