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
| Brief, roadmap, integration, commits to shared files | `docs/`, `README.md` | build session | ongoing |
| Gunplay and arsenal design + data | `design/gunplay.md`, `data/weapons/` | build session | in progress |
| Horse riding and breeding design + data | `design/horses.md`, `data/horses/` | build session | in progress |
| Story bible, cast, plot, Chapter 1 script | `story/` | build session | in progress |
| World map data, generator, rendered map | `design/world.md`, `data/world/`, `tools/world_*` | build session | in progress |
| Core systems (Cover, agency, honor, law, economy, HUD, controls) | `design/systems.md`, `data/systems/` | build session | in progress |
| Game client (engine, terrain, physics, character, cameras) | `game/` | build session | in progress |
| Next up: gunplay, horses, movement and combat implemented in the client, each with its own test page | `game/` | build session | queued |
| Combat and NPC AI design | `design/ai.md`, `data/ai/` | build session | in progress |
| Nature: wildlife, hunting, fishing, weather | `design/nature.md`, `data/nature/` | build session | in progress |
| Procedural model kit: shared helpers and gallery | `kit/src/core/`, `kit/src/gallery/`, `kit/scripts/` | build session | done |
| Kit models: town buildings, city buildings, rail, vehicles and boats, props, furniture, weapons, wardrobe | `kit/src/areas/<area>/` | build session | in progress |
| Sound: design, synthesised effects library with a demo page, music direction | `audio/` | **open** (suggested for the project chat) | unclaimed |
| Hosting: build and deploy the client to a public URL | `.github/workflows/` | **open** (suggested for the project chat) | unclaimed |
| Side content: strangers, random encounters, newspapers (after `story/bible.md` lands) | `story/side/` | **open** (suggested for the project chat) | unclaimed |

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
