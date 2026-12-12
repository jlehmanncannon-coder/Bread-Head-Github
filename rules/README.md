# Rules

All gameplay logic, with no rendering, no browser, no physics engine and no file access:
ballistics, weapon handling, damage, horse locomotion, genetics, the Cover and Decency
meters, law, the agency, economy, missions, dialogue, saves. The game client feeds it input
and data and draws what it says. Because it is pure and deterministic it is unit-tested
here and can run on a server later.

## Layout

```
src/core/        shared primitives: Vec3 and math, seeded Rng, game clock, Effect, EventBus (coordinator owns)
src/<area>/      one folder per owner; public API exported from index.ts; README.md says how to use it
tests/<area>/    Vitest tests for that area
tests/helpers/   loadData() to read ../data/*.json in tests
scripts/         typecheck-area.cjs
```

## The rules of rules

1. **Pure.** No `three`, no DOM, no Node modules, no wall clock, no `Math.random`. A test
   in `tests/core` fails the build if any file breaks this.
2. **Deterministic.** Same inputs and seed, same outputs, on any machine. Randomness comes
   from an `Rng` that the caller passes in. State is plain data that can be JSON-serialised
   for saves; no classes with hidden state in saved data.
3. **Fixed step.** Simulation advances with an explicit `dt` (the client uses 1/60 s; some
   systems sub-step). Never accumulate real time yourself.
4. **Data in, not hard-coded.** Tunables come from the JSON under `/data`. Functions take
   the parsed data as an argument; tests load it with `loadData()`. If the data and the
   design doc disagree, the design doc wins: report the mismatch rather than papering over it.
5. **Ports, not imports.** Other areas are being written at the same time as yours. Do not
   import from another area's folder. When you need something from outside (a ray cast
   against the world, the player's money, another meter), declare a small interface for it
   in your own `ports.ts` and take an implementation as a parameter. Integration wires the
   ports together. `core` is the only shared import.
6. **Speak in `Effect`s and events.** Changes to the player's standing leave your module as
   `Effect` values (see `core/effects.ts`) or `EventBus` events, so missions, dialogue,
   deeds and shops all use one vocabulary.
7. **SI units**, Y up, +X east, +Z south. Units in field names (`speed_mps`, `reload_s`).
   Money in integer cents.
8. Names: the secret-identity meter is **Cover** (0 to 100, higher is safer); per-member
   suspicion is **Hunch**; the honour axis is **Decency**; the pool the slow-motion ability
   spends is **Nerve**; the ability is **The Gilded Hour**. Physical cover in a gunfight
   is `shelter` in rules code, so the two never get confused.

## Commands

```bash
node scripts/typecheck-area.cjs <area> [<area> ...]   # type-check, reporting only your areas
npx vitest run tests/<area>                           # your tests
```

Do not run `npm run typecheck` or a bare `npm test` while other areas are in flux: they
cover everyone's half-written code.
