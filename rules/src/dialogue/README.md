# dialogue

The choice engine for the writers' `choice` blocks (story/bible.md section 10) and the systems doc's dialogue
trees (design/systems.md 17.6), the line-delivery model the client presents, and Palaver, the tone dial for
ordinary NPCs (systems.md 4). Pure: no clock, no randomness except an `Rng` you pass to Palaver.

## Public API (`src/dialogue/index.ts`)

| Function | What it does |
|---|---|
| `extractChoiceBlocks(md)` | every fenced `choice` block with its script line; reports unclosed or misspelt fences |
| `parseChoiceBlock(raw, opts)` / `parseScriptChoices(md, opts)` / `parseScriptChoicesStrict` | strict validation; errors read `file:line [block id]: message` |
| `convertWriterEffects`, `writerEffectsToCore` | `honor` → `decency`, `money_usd` → `money` cents, `loyalty` → one `loyalty` per member, `trust` → `trust`, `flags_set` → `flag` `global.<name>`, `cover: N` → `hunch` −N per witness (D21) |
| `blockToGraph(block)`, `treeToGraph(tree, {region})` | both formats become one `DialogueGraph` |
| `deltasToConsequences`, `deltasToEffects`, `treeFlag` | systems-doc deltas to Effects (shared with missions) |
| `startDialogue`, `advanceDialogue`, `skipToChoice`, `chooseOption`, `resolveReflex`, `tickDialogue`, `fuseRemaining`, `runDialogue` | the runtime; the session is plain JSON |
| `deliverLine`, `parseScriptLine`, `estimateDuration`, `DEFAULT_LINE_TIMING` | line model |
| `layoutDial(options)` | Brim Dial slots (WARM top, HARD right, COOL bottom, WRY left, ASK centre, POSH gold in COOL; a second option of a tone takes the centre; HARD needs a 0.4 s dwell) |
| `nextBlock(flow, from, test, goto)` | block-to-block flow in a script, with `goto` labels (the importer builds the flow) |
| `computeDisposition`, `dispositionBand`, `resolvePalaver`, `resolveGangTone` | Palaver from honor.json `interaction` |

## Runtime in one paragraph

`startDialogue(graph, env)` plays node lines one by one (`phase: 'line'`, `session.current` is a `DeliveredLine`),
then presents the node's choice (`phase: 'choice'`, `session.choice` is a `PresentedChoice` with options filtered by
their conditions, dial placements, the fuse and the default). `chooseOption` applies the consequences and plays
Cash's line and the reply; a POSH option with a `reflex` first enters `phase: 'reflex'` until `resolveReflex`.
`tickDialogue(dt)` auto-advances lines by their duration and takes the default when the fuse runs out.
A writers' block with a false `condition` is skipped (transcript entry `skipped`). The session records
`choices` (for `chose()`), the last `goto` label, and a transcript of every line, choice and Reflex.

**Witnesses.** A writers' `cover` applies only for listed witnesses present (`env.isPresent`), as one `hunch`
Effect per present witness (delta −cover, `coverMode: 'hunch'`, the default per DECISIONS D21); `coverMode: 'meter'`
emits one bare `cover` Effect instead. Systems-doc `hunch` deltas apply per role, only if that role is present
(systems 6.2: absent members get nothing directly). `env.coverRetired()` (true once `global.cover_retired`) drops
Cover and Hunch and lets `trust` through; before the reveal `trust` is dropped. Spending is capped by `env.cash_c()`.

## Ports (`ports.ts`, `DialogueEnv`)

`test(expr)` (wire the missions Rail DSL: `makeConditionTester(world, {mode: 'writer'})`), `isPresent`, `cash_c`,
`memberFor` (role → `chr_*`), `sink: EffectSink`, `bus`, `setFlag` (missions keep mission-scoped flags), `onLine`
(to `Director.playLine`), `lineText` (line id → text), `timing`, `coverMode`, `coverRetired`, `tagTones`,
`hard_dwell_s`, `autoAdvance`, `missionId`.

## Events

`dialogue.line` `{dialogue_id, line, mission_id?}`, `choice.presented` `{dialogue_id, choice_id, choice}`,
`choice.made` `{choice_id, option_key, dialogue_id, timed_out, effects, flags, witnesses_present, mission_id?}`
(INTERFACES.md names `choice.made` with `{choice_id, option_key}`), `dialogue.ended` `{dialogue_id, goto}`.

## Line model (`DeliveredLine`)

`speaker` (display name or role), `speakerRole?`, `lineId?`, `text` (null when only an id is known and no
line table is loaded), `direction?` (the leading parenthetical), `kind` (`bark` plays over gameplay and cannot be
skipped; `dialogue`, `cutscene`, `narration` hold the scene and can be skipped), `duration_s` (0.6 s + words / 2.6,
+0.35 s per "..." or dash beat, clamped 1.2..12 s; direction-only lines at least 2 s), `skippable`,
`interruptsGameplay`, `ref` (where it came from).

## For writers: what the validator catches

- A block with 1 option or more than 4; duplicate or non a–d keys; keys out of order (warning).
- `timer_s` without `default`; `default` that is not a key; `default` without `timer_s` (warning).
- Unknown fields (`promt:`), unknown effects (`honour:`), a `tag` outside the eight; non-integer `cover`/`honor`/`trust`.
- `money_usd` that is not whole cents (0.005).
- Missing `prompt`, `witnesses` (write `[]`), `line`, `reply` or `effects` (write `effects: {}`).
- A reply that is a dead "..." (rule 2).
- An `id` not starting with the file's mission id; duplicate ids in a script.
- With the cast and plot lists passed in: witnesses and loyalty keys not in characters.md, a script whose id is
  not in plot.md (same rules as tools/check_consistency.py).
- Conditions that do not compile (`flag(x) &&`); a `cover` delta with empty `witnesses` (warning: it can never apply);
  labels over 6 words (warning).
- YAML errors, with the script line.
