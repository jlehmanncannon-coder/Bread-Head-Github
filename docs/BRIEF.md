# OFF THE RAILS — Project Brief (working title)

Every agent working on this project reads this file first. It is the single source of truth
for premise, canon names, conventions, and who owns which files. If your work needs to
contradict it, do not silently diverge: say so in your final report.

## 1. What we are making

A giant open-world western, played in a browser tab, in a blocky toy-figure visual style.
First- and third-person. Horses, a deep arsenal, an honor system, gangs, lawmen, trains,
towns, wilderness. It is a comedy: a parody of the prestige "sad cowboy" western.

**Premise (the owner's own, do not change):** The hero is a beloved enforcer in an outlaw
gang. His secret is not that he is dying. His secret is that he is **filthy rich**: he is the
runaway sole heir to the biggest railroad in the country. A detective agency is hunting him
across the frontier, not to hang him, but to *deliver him to the Railroad Convention* so he
can take his seat. He does not want to go. He wants to have fun. And his gang, who rob
trains and despise railroad barons, must never find out.

So the thing he hides from the people he loves is privilege, not illness. Every system that
a tragic western would hang on decline, we hang on **Cover**: his upbringing keeps leaking
out (he knows which fork to use, he corrects someone's Latin, a butler recognises him).

## 2. Pillars (in priority order)

1. **Gunplay that is snappy.** Responsiveness first, spectacle second. Zero input mush, no
   animation locks on aiming, real projectile ballistics, weapons with distinct handling,
   deep upgrades. Both first-person and third-person are first-class. The bar: better
   moment-to-moment shooting than any open-world western to date.
2. **Horses as characters.** Riding that feels great, bonding, care, and real **breeding**
   with heritable genetics, not just a stable shop.
3. **A huge seamless world.** At least 120 km2 of playable land (larger than the biggest
   games in the genre), streamed, with trains as a first-class system.
4. **Comedy.** Deadpan, character-driven, affectionate toward the genre.
5. **Blocky toy look.** Cheap to author, cheap to render, charming.
6. **Runs in a browser.** Open a URL, play. No install.

## 3. Originality rules (hard requirements)

This is an original game in an established genre. Genre conventions and real history are
fair game. Specific existing works are not.

- Do NOT use names, characters, locations, mission scripts, dialogue, map layouts, UI
  designs, music, or signature named mechanics from any existing game, film, or show.
  Do not mirror any existing game's plot beat-for-beat or its map region-for-region.
- Genre staples are fine when built fresh: train heists, bank jobs that go wrong, a cave
  shootout, a big-city gunfight, duels, a slow-motion focus ability (under our own name
  and with our own twist), an honor meter, camps, bounties.
- Visual style is generic blocky/toy-figure. Do NOT copy any platform's avatars, faces,
  logos, studs texture, UI, or assets. Our own proportions and palette.
- Firearms: take specs from real 19th-century history, but give every weapon an original
  in-game name and manufacturer. Record the historical basis in a separate field.
- The detective agency is fictional (see canon). Do not use real company names.
- Horse breed names are real-world breeds (fine). Real geography and real people: no.

## 4. Canon (fixed names; use exactly these)

- **Year:** 1893. A fictional slice of the American frontier called **the Territory**.
- **Protagonist:** goes by **"Cash" Calloway**. Born **Cornelius Phineas Harrowgate IV**.
- **The family railroad:** **Harrowgate Transcontinental** (the "H.T.").
- **The agency:** **Plunkett National Detective Agency**. Motto: "We Never Nap."
  Their job is delivery, not death: nets, lassos, engraved invitations, a private rail car.
- **The Convention:** the **Grand Continental Railway Convention & Exposition**, held in
  the city of Grand Terminus.
- Everything else (gang name, gang members, villains, family, agents) is owned by the
  story agent.

### Regions (8) and anchor settlements

Rough compass placement only; the world agent owns exact geography.

| Region | Where | Character | Anchor settlement |
|---|---|---|---|
| Hollerhorn Mountains | north | alpine, snow line, mines | Pickaxe (mining camp town) |
| The Whisperpines | northwest | giant conifer forest, logging | Splinter (logging town) |
| Big Lonesome | centre | tallgrass prairie, ranches, cattle | Adequate (cattle town; motto "It'll do.") |
| Buttermilk Valley | north-centre | farmland, orchards, old money | Humble Pie (farm town); Harrowgate Hall (family estate) |
| Hickory Hollows | east | wooded hills, coal, moonshine | Second Thoughts (hill town) |
| The Gilded Delta | southeast coast | river delta, industry, wealth | Grand Terminus (the metropolis and rail hub) |
| Mudcat Bayou | south | swamp, stilt shacks, gators | Crawdad Landing (bayou village) |
| The Scorch | southwest | desert, mesas, canyons | Last Resort (failed spa town); Mild Peril (canyon hideout) |

## 5. Conventions

- **Units:** SI. 1 world unit = 1 metre. Seconds, kilograms, metres per second.
- **Axes:** Y up. +X east. +Z south. Origin at the north-west corner of the world box.
- **World box:** X in [0, 14000], Z in [0, 12000]. Playable land >= 120 km2 inside it.
  Sea level Y = 0. Highest peak around Y = 1400.
- **Scale references:** adult figure 1.8 m tall. Horse 1.6 m at the withers. Walk 1.5 m/s,
  run 5 m/s, sprint 7 m/s. Horse gallop about 13 to 15 m/s.
- **IDs:** `snake_case`, stable, unique within their file. Never rename an ID once shipped.
- **Data:** JSON, UTF-8, valid (run it through a parser before you finish). Every data file
  has a matching schema section in its design doc. Numbers carry units in the field name
  (`muzzle_velocity_mps`, `mass_kg`, `reload_time_s`).
- **Docs:** Markdown, concrete and implementable. Tables and numbers over prose. A builder
  should be able to implement from your doc without asking you anything.

## 6. Tech stack (the owner may still veto; design work stays engine-agnostic)

- TypeScript, Three.js (WebGL2), Rapier 3D physics (WASM), Vite. Vitest for unit tests.
  Playwright (pre-installed globally) for headless boot/screenshot checks.
- Everything procedural or data-driven: blocky rigs built in code, terrain from a
  deterministic seeded function plus authored splines (roads, rails, rivers) and control
  points. No binary art pipeline required for the first milestones.
- Pure game logic (ballistics, genetics, honor, economy) lives in modules with no rendering
  imports so it can be unit-tested and reused on a server later.

## 7. Repository layout and ownership

```
docs/BRIEF.md            this file (coordinator only)
design/gunplay.md        gunplay agent
design/horses.md         horse agent
design/world.md          world agent
design/systems.md        systems agent
story/                   story agent
data/weapons/            gunplay agent
data/horses/             horse agent
data/world/              world agent
data/systems/            systems agent
design/ai.md             combat and NPC AI agent
design/nature.md         nature agent (wildlife, hunting, fishing, weather)
data/ai/, data/nature/   same owners as the matching design doc
tools/                   small scripts (name yours distinctly)
game/                    the playable client (engine agent, then one owner per subfolder)
rules/                   pure gameplay logic, unit-tested, no rendering (rules/src/core: coordinator;
                         rules/src/<area>: one owner each; see rules/README.md)
kit/                     procedural models: buildings, props, vehicles, trains, weapons, gear
                         (kit/src/core and kit/src/gallery: coordinator; kit/src/areas/<area>: one owner each)
audio/, .github/, story/side/   reserved for the project chat (see README)
```

Write only inside the paths you own. Do not run git commands; the coordinator commits.

## 8. Roadmap

- **Phase 0, foundations (now):** this brief; research and design for guns, horses, world,
  systems, story; engine scaffold with streamed terrain and a walking blocky character.
- **Phase 1, the feel slice:** a shooting range and a paddock. Gunplay and riding feel are
  tuned here until they are excellent. Nothing scales until these two feel right.
- **Phase 2, living world:** full-map streaming, towns, NPC routines, law and wanted,
  honor, Cover, trains running on the rail network.
- **Phase 3, the game:** Chapter 1 playable start to finish, gun upgrades, horse breeding,
  economy, camp.
- **Phase 4, scale:** remaining chapters, side content, activities, the whole map dressed.
- **Phase 5, ship:** audio, performance, saves, hosting. Multiplayer is a later question.
- **Phase 6, the Big City (pinned, not started):** an expansion reached by steamship from
  Grand Terminus or by the railroad over the mountains. An original turn-of-the-century
  coastal metropolis, around 1900, played as a crime-sandbox: Cash arrives as a fancy-boy
  heir who is still playing poker, robbing people and up to no good. Heists, rackets, early
  motor cars and streetcars, a much denser urban map. It is its own city with its own
  story, not a copy of any existing game's city. Start with a small city district first and
  grow it. Nothing in Phases 0 to 5 should block it: keep world streaming, travel links
  (ship routes, rail lines that leave the map edge) and vehicles general enough to extend.

## 9. The owner's standing priorities

1. **Feel first.** Top-tier physics and game feel for shooting, movement, riding and combat,
   even in a browser. Several agents work on feel at all times. A playable build the owner
   can try comes before more content.
2. Then world scale.
3. Then a comedic dialogue tree for every mission.

## 10. Decisions that settle differences between specs

Where a design doc or data file disagrees with this list, this list wins and the doc gets
fixed. The full, growing list lives in `docs/DECISIONS.md`.

- **Meters and names.** Secret-identity meter: **Cover**, 0 to 100, higher is safer.
  Per-gang-member suspicion: **Hunch**. Honour axis: **Decency** (data key `decency`; the
  story's `honor` effects mean Decency). Resource pool: **Nerve**. Slow-motion ability:
  **The Gilded Hour**; it spends Nerve. The agency's private rail car: **the Courtesy**.
  The gang: **the Grim Particulars**.
- **Physical cover.** In model metadata and AI it stays `cover_low` / `cover_high` and
  "cover point". In rules code it is `shelter`. On screen the prompt never says "Cover":
  use "Duck behind" or similar, so it is never confused with the meter.
- **Ids.** Region and settlement ids are exactly those in `data/world/world.json`
  (`the_whisperpines`, `the_scorch`, `the_gilded_delta`, `grand_terminus`, ...). Other
  data files must use the same ids.
- **Clock.** One game day is 48 real minutes.
- **Story shape.** Seven chapters and an epilogue, 67 main missions (`story/plot.md`).
  Every mission has at least one dialogue choice, in the `choice` block format of
  `story/bible.md` section 10.
- **Who owns which numbers.** Gunplay owns ballistics, damage, weapon handling, melee,
  thrown weapons, the lasso and the Gilded Hour. Systems owns the meters, law, the agency's
  rules, economy and the master control map (`data/systems/controls.json`; controls proposed
  in other docs yield to it). AI owns how every kind of NPC fights, including the agency's
  non-lethal capture tactics. Horses owns everything inside the horse.
- **Player.** Health 150. On foot: walk 1.5, jog 3.5, run 5, sprint 7 m/s.
- **Tone of violence.** Bloodless toy violence: paint chips and a small puff, never gore.

## 11. The look (owner feedback: the first landscape was "a little boring"; make it pop)

**Target:** a storybook toy diorama of the American West, lit like a lovingly built model
railway at golden hour. Chunky low-poly forms with crisp facets, but RICH surfaces and a
world with a lot going on in it. It should look good enough in a single screenshot that
someone asks what game it is.

- **Surfaces have detail.** Flat colour alone reads as unfinished. Ground, rock, timber,
  brick, shingle, cloth and metal each get a stylised pattern (plank lines, courses of
  brick, rock strata, brush-stroke grass, wagon ruts), painted-looking rather than
  photographic, generated in code or taken from CC0 packs. Detail supports the form; it
  never turns the toy look into realism.
- **Big skies.** Layered blocky clouds that drift and catch the light, a real sun and moon,
  stars, weather. The sky is a third of most frames, so it must be worth looking at.
- **Light does the work.** Warm key light, cool shadows, long soft shadows, rim light on
  figures, strong aerial perspective (distance goes blue and pale), colour grading that
  shifts by time of day and region. Dusk and dawn should be showpieces.
- **Dense and alive.** Tall grass that sways, flowers, shrubs, many tree shapes, rocks and
  outcrops, cliffs and mesa edges with strata, reeds at the water, dust and pollen in the
  air, birds, tumbleweeds, distant smoke from chimneys and trains, cloud shadows crossing
  the plain. No square kilometre without something to look at or ride toward.
- **Each region has a signature.** Its own palette, plants, rock and sky mood, so a player
  knows where they are from one glance.
- **Readable.** Clean silhouettes, saturated accents against quieter fields, figures and
  interactive things always pop from the background. Colour is never muddy.
- **Ours.** Do not imitate any existing game's or platform's look. No real brands.
- **Fast.** It runs in a browser tab on a mid-range laptop: every effect has a quality
  setting and an off switch, shaders stay cheap, draw calls and triangles stay inside the
  budgets in `design/art.md`.

`design/art.md` (owned by the art director agent) holds the palettes, the lighting and
post-processing recipe, the performance budgets and the standard set of beauty-shot
viewpoints that every visual change is judged against.
