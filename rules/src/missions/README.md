# missions

Mission data loader and validator, the Rail DSL, the mission runtime, encounters on the same machinery, and the
script importer (story markdown → draft mission data). Spec: design/systems.md 17, 24.1, 13; data:
data/systems/mission_schema.json, data/systems/missions/*.json.

## Public API (`src/missions/index.ts`)

| | |
|---|---|
| `validateMission(data, schema, lint?)`, `loadMission`, `formatValidation`, `MissionValidationError` | schema (a strict JSON Schema 2020-12 subset validator driven by the schema file, `JsonSchemaValidator`) then the 24.1 load-time lint; `lint` takes `slipIds` (cover.json), `encounterIds` (encounters.json), `missionIds` |
| `compile(src, {mode, vars})`, `evaluate`, `test`, `checkExpression`, `printExpression`, `RAIL_DSL` | the Rail DSL |
| `worldDslEnv(world, scope)`, `makeConditionTester(world, {mode})` | DSL over `WorldFacts` (outside missions too) |
| `regionOpenChapters(gates, proposal)` | region → opening chapter from progression.json + world.json (D51; epilogue = 8) |
| `MissionManager` | the runtime (below); also a `Saveable` (`id: 'missions'`, `version: 1`) |
| `encounterGates`, `resolveEncounterOutcome` | encounters.json templates |
| `importScript(md, opts)`, `summarizeImport`, `writerConditionToStrict` | the script importer |
| `nullDirector()`, `recordingDirector()` | Director stand-ins |

## Rail DSL

Grammar of 17.3 plus unary minus. Hand-written tokenizer and parser, no dynamic evaluation. `compile` checks
names, arity and types statically and throws `DslError` with a caret; `&&`/`||` short-circuit (so
`x && chance(p)` only draws when `x` is true). Reads: `story.chapter`, `player.*` (+ extension `player.outfit`),
`cover.*`, `agency.*`, `law.*`, `time.*`, `var.<declared>`; functions of 17.3 plus extensions `has_item`, `stashed`,
`mission_done`, `mission_state`, `region_open`. `flag("global.x")` reads a story flag; `flag("x")` reads the
mission's flag, else story flag `global.x`, else `x`. **Writer mode** (script conditions): bare words are strings,
`global.x` is a string, `outfit` means `player.outfit`; `printExpression` turns it into strict text.

## Runtime (`MissionManager`)

`new MissionManager(missions, {world, director, sink, bus, lines?, worldSeed, dialogue?}, config?, encounterTemplates?)`.

- `tick(dt)`: timers, objective timers, fail card, dialogues every call; on each Slow tick (1 s): availability,
  auto-start, then per run fail states → triggers → objectives → stage completion → continuous embellishments.
- `notifyEvent(name)`: `event(name)` is true during the pass it triggers. Counting objectives with `count_var`
  count `use:<interactable>`, `collect:<item_tag>`, `detected:<zone>`/`detected`. `reflex_failed`/`reflex_stifled`
  resolve a pending dialogue Reflex and complete `reflex` objectives.
- `reportObjective(id, objectiveId, 'done'|'failed')`, or implement `WorldFacts.objectiveStatus` for simulated types.
- `reportActivity(id, activityId, result)`: `minigame` objectives call `Director.startActivity` on activation and
  complete when the result equals `params.win` (default `"won"`), fail otherwise.
- `dialogueView(id)`, `advanceLine`, `skipLines`, `choose(id, key)`, `resolveReflex(id, outcome)`.
- `start(id, {replay})`, `abandon(id)`, `restartFromCheckpoint(id)`, `canStart`, `suppressions()`,
  `startEncounter`/`resolveEncounter`/`despawnEncounter`, `journal()`, `serialize()`/`deserialize()`.

Rules implemented: LOCKED → AVAILABLE when `story.chapter >= meta.chapter` (config `chapter_gate`), the
mission's region is open (config `region_open`) and every requirement holds; AVAILABLE → ACTIVE when `start.when`
holds (or `start()`). Stages run `objectives_mode` all / any / sequence; optional objectives never block; `stealth`
is a constraint (satisfied unless failed); a required objective that fails or whose `timer_s` runs out fails the
mission. Entering a `checkpoint: true` stage snapshots the run (an implicit checkpoint at the start); a fail shows
the 2 s card, then restores the snapshot exactly, restores the world snapshot through the Director if provided,
re-runs the stage's `on_enter`, and (config `revert_on_restart`) emits inverse Effects for standing changes made
since the checkpoint. A sync `dialogue` action blocks the rest of its action list and the stage; `async: true` does
not. `complete` (or finishing a stage with `next: null`) evaluates `on_complete` embellishments, applies rewards and
deltas, records medals: rating = embellishments earned; ≥ 2 (ever) unlocks the dime novel; each embellishment's
`reward` is granted once. Replays (from COMPLETED, if `replay.allowed`) are sandboxed: no Effects and no items,
only embellishments. Concurrency: one scripted (story, gang_job, stranger) mission, any systemic ones, one
capture (which freezes the others). `suppressions()` tells the Pursuit Director (`no_agency`), the Slip Director
(`no_slips`) and bounty hunters (8.6: not in a mission).

Effects out: `money` (cash_c), `custom kitty`, `custom known_take`, `custom unlock`, `custom reward`, deltas
(`hunch` per role's bound member, `decency`, `trail` in meta.region, `dossier`, `loyalty` from `fondness`,
`custom gossip/polish/grime/standing`), `flag` (`global.` keys only; mission flags stay in the run).

## Ports (`ports.ts`)

`WorldFacts`: chapter, player fields, cover, hunch, agency, law, time, in_area, distance, alive, detected,
seen_by_gang, `flag(key)` (story flags with the `global.` prefix), items, stashed, optional `objectiveStatus`,
`isPresent`, `stat`. `Director`: spawn, despawn, moveTo, teleport, playLine, startCutscene, setMarker, giveItem,
takeItem, setOutfit, startGunfight, fade, camera, music, hudText, slip, lawAlert, startEncounter,
**startActivity(activityId, params, missionId)**, failCard, optional captureSnapshot/restoreSnapshot.

## Events

`mission.available`, `mission.locked`, `mission.started`, `mission.stage` `{mission_id, stage_id}`,
`mission.objective`, `mission.checkpoint`, `mission.failed`, `mission.complete` `{mission_id, replay,
embellishments, rating, dime_novel, effects}`, `mission.abandoned`, `mission.status`, `mission.journal`,
`encounter.started`, `encounter.resolved`; plus the dialogue events for mission dialogues and `say` barks.

## Script importer

`importScript(markdown, {file, knownCharacters, knownMissions, gangMembers, schema})` returns header fields,
numbered objectives, scenes with their lines (speaker, `chr_*` id, direction, kind: dialogue / bark / cutscene /
direction), the parsed choice blocks (lossless: the same objects the parser returns, raw YAML kept), the block flow
with `goto` labels resolved to heading slugs, Habit Checks, fail conditions, the Cover/honor table, rewards, the
story flags set, read and mentioned, a line table (`strings`), a draft `MissionData` and its validation, and a
problem list. Run it over a folder from a test (see tests/missions/importer.test.ts, whose summary snapshot is
tests/missions/ch1_import_summary.txt). The draft passes the schema; what it cannot know is listed in
`meta.placeholders` (real start trigger, typed objectives, embellishments, goto branches).

## For writers and data authors: what the validator catches

Unknown fields, wrong enums and patterns (with the allowed values), missing required fields, fewer than 2 or more
than 4 options, no choice anywhere, not exactly 3 embellishments; `next`/`entry`/`stage_goto`/`default_option`
that do not resolve; roles not in the cast; unknown dialogue, slip, encounter or objective ids; conditions that
do not compile, use undeclared vars or name unknown roles/stages/choices; unreachable nodes and stages,
non-`once` state triggers, POSH options without a Hunch gain or a reflex, timed choices without a default,
action params a verb does not use (all warnings).
