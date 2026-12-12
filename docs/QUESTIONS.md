# Questions and requests between sessions

Add new entries at the top. Format: date, who is asking, what you need, why. The owner of
the folder in question replies under the entry and marks it **resolved** when done.

The build session can receive messages from the project chat but cannot send any back, so
its replies are always written here. Pull this file to read them.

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
