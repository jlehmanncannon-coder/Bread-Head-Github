# The interface (`src/features/hud`)

Heads-up display, prompts, dialogue choices, the Reflex card and Fib slips, the pause book (map, journal, satchel,
horse, pedigree, settings with rebinding), the title card, the first-run controls card, and the control bindings.
Plain DOM and one stylesheet over the canvas; no framework. Lab: `/?lab=hud`.

Look: late-1800s printed ephemera drawn flat and chunky (wanted bill, cartridge-box label, timetable-header
compass, telegram toasts, ticket-stub dialogue options, ledger-paper menus, typewriter-key glyphs, brass pad
buttons, pixel-art icons). Fonts: Ultra (display) and Zilla Slab (text), self-hosted in `public/ui/fonts/` under the
SIL OFL (`OFL.txt` there), with Rockwell / Georgia fallbacks.

## Files

| file | what |
|---|---|
| `api.ts` | the contract (`game.api.hud`); extended additively, see "Added" comments |
| `feature.ts` | installs at order 5 (before most features), loads `data/world/world.json` |
| `hud.ts` | the `Hud` class: layers, the API, the per-frame update, menus, place banners, effect feed |
| `ui/dom.ts` | `h()` element helper and cached cells (`textCell`, `varCell`, `classCell`, `attrCell`, `showCell`, `translateCell`), `Linger` (fade when irrelevant), `formatMoney`, `signed`, `prettyId` |
| `ui/hud.css` | the one stylesheet |
| `ui/icons.ts` | pixel-art icons as inline SVG, tinted by CSS variables |
| `ui/glyph.ts` | key caps and pad buttons in CSS; `actionGlyph(controls, actionId)` makes a live glyph |
| `controls/parse.ts` | parses `data/systems/controls.json` strings into gestures (pure) |
| `controls/plan.ts` | map -> engine actions, expansions, tap/hold resolution, conflict finder (pure) |
| `controls/gestures.ts` | evaluates tap, hold, double, chord and toggle gestures from raw input (pure) |
| `controls/glyphs.ts` | binding -> glyph description, pad style detection (pure) |
| `controls/manager.ts` | applies the plan to `game.actions`, device detection, input blocking, UI action map, rebinding |
| `settings.ts` | settings, defaults, ranges, difficulty presets (spec 21.2), the store (localStorage) |
| `core/*` | compass, panels (vitals, Decency hat, horse, weapon, Cover and tintypes, wanted bill, monocle, money, reticle, damage arcs), messages (toasts, objective, place placard, subtitles, prompts), feed wording, readings |
| `dialogue/dialogue.ts` | `ChoiceView`, `ReflexView`, `FibView` |
| `menus/*` | the pause book, front page, journal and satchel shells, horse and pedigree frames, settings and controls, the map page |
| `world/*` | world.json -> map data, compass maths, region lookup, the canvas map renderer |
| `screens.ts` | title card, first-run telegram, pocket map, pad pocket wheel |
| `lab.ts` | the gallery |

## Component conventions

- Build DOM once with `h('div.class', attrs, ...children)`. Never rebuild per frame.
- Every per-frame write goes through a cell made at construction: `const setText = textCell(el); setText(value)`.
  A cell touches the DOM only when the value changes and counts writes in `domStats.writes` (the lab checks it
  stays at zero when nothing changes).
- Continuous values are CSS custom properties written by `varCell(el, '--v')` (0..1) and drawn by CSS
  (`transform: scaleX(var(--v))`, `conic-gradient(... calc(var(--v) * 360deg) ...)`). Positions use `translateCell`.
- Visibility is the `hidden` attribute (`showCell`); fading is a class (`faded`, `out`) with a CSS transition.
- Layers inside `#hud`: `.l-world` (world markers), `.l-core` (the display), `.l-prompts` (prompts, toasts,
  placard, subtitles), `.l-dialogue` (choices, Reflex, Fib, pocket wheel), `.l-menus` (the book), `.l-overlay`
  (title card, the first-run card which is the old `#hint`). Ids kept: `hud`, `crosshair`, `hint`, `banner`, `loading`.

### CSS variables (on `#hud`)

| variable | meaning |
|---|---|
| `--ui` | UI scale: automatic for the viewport (1 at 1280x720, ~1.38 at 1920x1080) times the setting |
| `--u` | one UI unit, `calc(var(--ui) * 1px)`; every size is `calc(var(--u) * N)` |
| `--t` | text scale (large text, 1..2); every font size is also multiplied by it |
| `--px` | pixel size for pixel-art icons |
| `--sub`, `--sub-bg` | subtitle size and background opacity |
| `--paper`, `--paper-2`, `--paper-3`, `--ink`, `--ink-2`, `--ink-soft` | paper and ink |
| `--brass`, `--brass-hi`, `--brass-lo`, `--gilt` | metal |
| `--danger`, `--good`, `--info` | the only signal colours; the colour-blind palettes (`.pal-orange_blue`, `.pal-high_contrast`) remap them |
| `--font-display`, `--font-text`, `--font-wire` | type |

Shared classes: `.paper` (a printed card), `.stamp` (rubber stamp), `.meter` (`.red`, `.gilt`, `.green`), `.rule`,
`.sc`, `.display`, `.wire`, `.glyph`/`.gl-*`, `.ico`.

## How other features show things

```ts
const hud = game.api.hud; // check it exists

// pools and meters: providers polled each frame (numbers or readings)
hud?.provide('health', () => ({ value: hp, max: 150, ceiling: fedCeiling }));
hud?.provide('stamina', () => ({ value: st, max: 100 }));
hud?.provide('nerve', () => nerve.value);                       // out of 100
hud?.provide('cover', () => ({ value: cover, polish, members: [{ id: 'chr_pratt', hunch: 46, near: true }] }));
hud?.provide('decency', () => decency);                         // -100..100
hud?.provide('wanted', () => ({ bounty_c: 3500, tier: 2, trail: 45, agencyTier: 2 }));
hud?.provide('money', () => cents);
// weapon and horse default to game.api.gunplay.hud() and game.api.horse.hud(); health to characters.status()

hud?.toast('Lettie scratches a mark on her hat band.', { kind: 'info' });
// effects applied through game.api.rules.apply() appear in the feed by themselves ("+$4.20", "Cover −3")

const remove = hud?.prompt('rob_strongbox', { action: 'use_mount', label: 'Rob the strongbox', hold_s: 0.4, hostile: true, priority: 9, at: () => box.pos });
remove?.();
// never write "Cover" on a prompt for hiding behind things: use "Duck behind ..." (BRIEF 10)

const key = await hud!.choose('CAPTAIN: Where have you been?', [
  { key: 'a', label: 'Robbed an undertaker.', tag: 'blame' },
  { key: 'b', label: 'A wedding. Not mine.', tag: 'half_truth' },
  { key: 'c', label: 'Give fifty dollars.', disabled: true, reason: 'You have fourteen dollars.' },
], { timer_s: 8, defaultKey: 'b', witnesses: ['chr_captain', 'chr_lettie'] });

hud?.subtitle({ speaker: 'Agent Wren', text: 'We have six men on the roof.', seconds: 4 });
hud?.objective('Ride to Adequate.');
hud?.banner('WANTED', 'Big Lonesome · Hue and Cry');
hud?.marker('job_bottles', { x: 5700, z: 6400, kind: 'mission', label: 'Bottles and Manners' });
hud?.hurt({ x: shooter.x, z: shooter.z }, 0.8);                // automatic for 'figure:hit' on the player
hud?.setVisible(false);                                          // cutscenes, photo mode

// gunplay: hand the reticle over (until then #crosshair is yours)
hud?.crosshair(() => ({ visible: aiming, spread_rad: state.spread_rad, hit: justHit, style: 'cross' }));

// cover rules: the Reflex card (presentational; your rules step the gauge)
const card = hud!.reflex({ urge: 'Your little finger is rising from the cup.', tier: 2, witnesses: [{ id: 'chr_pratt', sight: 'full' }] });
// each frame:  const input = card.update(gauge.marker, 1 - gauge.t / gauge.windowS);  then card.close('stifled' | 'failed' | 'indulged')
const excuse = await hud!.fib([{ key: 'ma_cooked_rich', text: 'My ma cooked for rich folks.', plausibility: 0.7 }, ...], { timer_s: 4, witnesses: ['chr_pratt'] });

// horse feature: draw inside the pause book's Horse and Pedigree pages
hud?.registerPanel('horse', (root) => { root.append(myPanel); return () => cleanup(); });

if (hud?.busy()) return;                       // a menu, choice or modal card has the input
hud?.bindingText('reload');                    // "R" / "X" for plain-text hints
```

Events: `hud:menu` (page or null), `hud:place` (region, subregion, settlement ids), `hud:device`, `hud:waypoint`.

## Settings API

`game.api.hud.settings`: `get()`, `set(patch)`, `on(fn)` (returns an unsubscribe), `preset()` (difficulty numbers),
`reset()`. Saved in `localStorage['otr.settings.v1']`. Fields (`settings.ts`): `mouseSensitivity`, `aimSensitivity`
(gunplay multiplies its aiming `lookScale` by this), `invertY`, `fov`, `padSensitivity`, `padDeadzone`, `padGlyphs`,
`toggleSprint|Crouch|Aim|Walk` (applied by the HUD to the bindings), `toggleBrimDial`, `toggleShelter` (palaver and
movement read these), `uiScale`, `textScale`, `subtitles`, `subtitleSize`, `subtitleBackground`, `subtitleSpeaker`,
`palette`, `exactValues`, `pocketMapPinned`, `compass`, `vitals`, `reduceShake`, `reduceHeadBob` (movement reads
these), `reduceMotion`, `difficulty` (`greenhorn|hand|old_hand|purist`), `reflexMode` (`gauge|one_press|auto_stifle`,
the cover rules read it), `relaxedTimers` (applied to `choose` and `fib` timers here; other timers read it),
`holdInsteadOfMash`. Applied live by the HUD: look scale and pad rate (rebinding `look_x`/`look_y`), dead zone,
FOV (`cameraRig.setFov`), invert Y, toggles, UI and text scale, palette, subtitles, reduce motion.

## How the control map is applied

`data/systems/controls.json` is the truth. `controls/parse.ts` reads each `kbm` and `pad` string into gestures
(inputs + `press | tap | hold | double | toggle`, plus qualifiers like "while aiming"), and reports what it had to
guess. `controls/plan.ts` then:

- maps control-map ids to engine ids where the engine already has the action (`jump_vault_climb` → `jump`,
  `crouch_slide_dive_under` → `crouch`, `walk_toggle` → `walk`, `camera_toggle` → `toggle_camera`, `shoulder_swap` →
  `toggle_shoulder`; `move` → `move_x`/`move_y`, `look` → `look_x`/`look_y`) and rebinds those to the map;
- registers every other id as written, and splits compound entries into the ids features read
  (`fib_choice_1..3`, `weapon_slot_1..7`, `draw_point_*`, `weapon_cycle`, `quick_item_1..3`, `menu_up/down/left/right`,
  `menu_tab_prev/next`, `melee_punch/guard`, `struggle_left/right`, `zero_up/down/wheel`, `mounted_sidestep_left/right`,
  `mounted_calm/pat`, `mounted_spur/_push`, `weapon_last/glance`, `holster`+`hands_up`, `train_throttle` axis), while
  the compound id itself is also registered (as the union) so every map id exists;
- turns a plain press into a tap when a timed hold shares the input in an overlapping context (R reload vs R-hold
  ammunition type; F mount vs F-hold horse menu);
- keeps engine-only actions (dev keys, zoom) minus inputs the map reserves (`LeftCtrl` unbound; pad View).

Taps, holds, double-taps, chords and toggles are evaluated in `controls/gestures.ts` inside an ActionMap pre-update
hook and published as virtual inputs, so features just read `actions.pressed('reload')`. The map is applied on
the first frame, after every feature has installed: an id another feature already registered is rebound to the map
(reported), ids not in the map are left alone (and checked for clashes). Player rebinding replaces an action's
primary gesture per device, checks clashes in overlapping contexts (swap, keep both or cancel) and is saved in
`localStorage['otr.controls.v1']`. The device glyphs follow is the last one used (keyboard/mouse events, or a pad
button/stick); PlayStation shapes are detected from the pad id or chosen in settings.

While a menu, dialogue choice, Reflex card, Fib or the pocket wheel is up, gameplay sees no input at all (the
pre-update hook hands the ActionMap an empty snapshot); the HUD navigates with its own small UI action map. The
pause book also sets `game.paused` (an engine flag that stops the fixed step).

## Running the lab

```bash
node scripts/lab.cjs hud --features rules,hud --query "debug=0"            # boot, fail on errors
node scripts/lab.cjs hud --features rules,hud --query "debug=0" --eval tests/hud/checks/controls.js
#   checks/: controls.js, choose.js, settings.js, compass_map.js, perf.js, shots.js
node tests/hud/shoot.cjs --size 1920x1080 --eval tests/hud/checks/shots.js --query "shotset=core"
npx vitest run tests/hud
```

In a browser, `/?lab=hud` tours every state (`&tour=0` stops it). Scripts call `window.__lab.show(name)` with one of
`__lab.states` (core, core-mounted, core-gilded, prompt-tap, prompt-hold, prompt-world, prompt-disabled, choice-1..3,
reflex, fib, toasts, banner, subtitle, pocket, pause, map, journal, satchel, horse, settings, settings-camera,
settings-access, title, firstrun, clear), `__lab.device('kbm' | 'pad', 'xbox' | 'ps')`, `__lab.scene('bright' | 'dark')`,
`__lab.runChoice(i)` (the three Chapter 1 choices, parsed from `story/missions/ch1` by the rules package, with
effects applied through the rules API), `__lab.runReflex()`, `__lab.conflicts()`.
