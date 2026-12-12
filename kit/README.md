# Asset kit

Every model in the game that is not terrain or a living creature: buildings, props, vehicles,
trains, weapons, gear. All of it is generated in code from boxes, prisms, wedges and gables.
There are no binary art files. The kit depends only on `three`, so it can be viewed here in
its own gallery and imported by the game client later.

## Layout

```
src/core/            shared types, PartBuilder/ModelBuilder, palette, seeded RNG (coordinator owns)
src/gallery/         the viewer and screenshot harness (coordinator owns)
src/areas/<area>/    one folder per owner; exports `entries: KitEntry[]` from index.ts
scripts/shots.cjs    headless screenshots of the gallery
tests/<area>/        Vitest tests per area
screenshots/         output of `npm run shots`
```

Work only inside your own `src/areas/<area>/` and `tests/<area>/`. If `core` is missing
something you need, add a helper inside your own area and say so in your report; do not edit
`core`, `gallery`, `package.json` or the configs.

## Conventions

- Metres. Y up. A model's front / forward is **-Z**; +X is its right.
- Buildings, props, vehicles: origin on the ground at the footprint centre.
- Hand-held items: origin at the grip, business end toward -Z, +Y up.
- One `PartBuilder` per rigid piece, so a whole static body is one mesh and one draw call.
  Moving parts (`hammer`, `door_l`, `wheel_fl`) are separate meshes registered with
  `ModelBuilder.part()` with the pivot where they rotate.
- Colour comes from `PAL` in `core/palette.ts`. Flat colours, no textures. Extend the
  palette in your own area file if you must, in the same dusty-toy range.
- Generators are deterministic: same options and seed, same model. Use `Rng`, never
  `Math.random`.
- Entry ids are `snake_case`, unique across the kit, and never renamed once shipped.
- Give every solid thing box colliders (`tag` them: `wall`, `floor`, `cover_low`,
  `cover_high`, `door`, `stairs`, `prop`). Gunfights use the cover tags.
- Budgets: a prop under 300 triangles, a hand-held item under 600, a town building under
  2,500, a locomotive under 4,000. Report anything over.
- Originality: our own designs in a generic blocky toy style. Do not imitate any platform's
  look, any existing game's buildings or weapons models, or any real brand marks.

## Commands

```bash
npm install
npm run dev            # gallery at http://localhost:5273
npm run typecheck
npm test
npm run shots -- --only <category prefix>          # sheet per category
npm run shots -- --only <category prefix> --each   # plus one image per entry
npm run shots -- --id <entry id> --view front --colliders --anchors
```

`src/areas/sample/` is a worked example of the pattern.
