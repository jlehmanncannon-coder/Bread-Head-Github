# gunplay (client feature)

Weapons for every figure in the browser client: input, the first-person viewmodel and third-person aim,
projectiles in the world, effects, feedback, sound, and the shooting range lab. **Every gameplay number comes
from the rules package** (`@rules/weapons`, `@rules/ballistics`, `@rules/damage` via the characters feature,
`@rules/gildedhour`); this folder only feeds them input and the world, and draws what they say.

## Structure

| File | What |
|---|---|
| `api.ts` | The contract other features use (`game.api.gunplay`) and the `GameEvents` gunplay emits |
| `feature.ts` | Installs `Gunplay` (order 300, requires `rules`); the lab hook |
| `gunplay.ts` | The runtime: per fixed step input -> `stepGildedHour` -> `stepArms` (player and NPC shooters) -> `fireShot` in the same step -> `stepBallistics` (world time); hit events -> characters damage / range targets / effects / events. Per frame: camera offsets, viewmodel, third-person pose, effects, streaks, HUD, sound listener |
| `input.ts` | Weapon actions from `data/systems/controls.json` (keyboard, mouse, pad), latched; DOM-level taps so a sub-frame click is never lost |
| `catalog.ts` | Parses `data/weapons/*.json` once for the weapons and ballistics rules; load cache |
| `ports/world.ts` | The ballistics `WorldQuery`: every Rapier collider on the segment (sorted, materials mapped to the rules' table, thin thickness, `volumeExit`), figures through `game.api.characters.sweep`, `figuresNear`, `terrainHeight` |
| `ports/models.ts` | Kit weapon models (`@kit/areas/weapons`) with part motion; grey box placeholder only if the kit cannot build one |
| `ports/audio.ts`, `ports/sound.ts` | The audio package's engine mapped from gunplay's cue names; a crude beep placeholder if Web Audio is missing |
| `view/viewmodel.ts` | First-person arms + gun in a separate pass over cleared depth (`game.afterRender`): never clips walls. Idle sway, walk bob, look-lag (visual only), ADS puts the `aim` anchor on the view axis, part poses, lever dip, visual kick, reload hand, muzzle flash |
| `view/thirdperson.ts` | Gun in `hand_r`, holstered on `hip_r` / slung on `back`, raised-aim arm layer over the Animator's pose |
| `fx/effects.ts` | Pooled, instanced effects: smoke (400 cap, wind drift), flash + light, cases, impact debris by material, sparks, splashes, decals, streaks. Fixed capacity, ring recycling, no allocation per shot |
| `feedback/hud.ts`, `feedback/rumble.ts` | Spread crosshair, honest-hit pulse (gold on kill), optional classic markers, blocked glyph (TP), Gilded Hour grade and Tick ring, minimal ammo readout (only when the HUD feature does not provide one); J.7 rumble |
| `world/targets.ts` | Reactive kit range props: per-part oriented colliders; shatter, knock off, swing/ring, fall, flutter; marks for grouping |
| `lab/` | `/?lab=gunplay`: range, rack, tuning panel, last-shot readout, `window.__lab` helpers |
| `tuning.ts` | Presentation-only tunables (viewmodel placement, effect budgets, crosshair). No gameplay numbers |

## Running the lab

```
node scripts/lab.cjs gunplay --features rules,gunplay --query debug=0 --shot range.png
node scripts/lab.cjs gunplay --features rules,gunplay --eval tests/gunplay/checks/latency.js
```
In a browser: `/?lab=gunplay&features=rules,gunplay` (add `characters` for figures, `&cam=tp`, `&time=18.5`,
`&weapon=<id>`). Firing line near the default spawn, looking north: bottles, cans, dummy and plates at 10 m;
bullseye, dummy, gong, paper man at 25 m; bullseye, plates and gongs at 50, 100 and 200 m; tall banded boards
at 100 m and 200 m (left) for reading drop; distance markers.

Keys: LMB fire, RMB aim, MMB alt-fire (fan, both barrels), R reload (hold 0.4 s: alternate reload), X holster,
1-7 Draw Points, Tab last weapon, G quick melee, Z the Gilded Hour, Shift (aimed) steady breath, wheel (aimed)
zero up/down on ladder sights, V first/third person. Lab only: `,` `.` previous/next weapon in the arsenal,
P refill ammunition and reset targets, O hide the panel. Pad: RT/LT/LB/X, D-pad Draw Points (Right hold = dual), L3+R3 the Hour.

Tuning panel: recoil, sway and aim-time multipliers go into the weapon instances' `mods` (the same path as
upgrades, so the rules apply them); hip FOV, look and ADS sensitivity, shake and smoke are presentation.

`window.__lab`: `select(id)`, `aim(targetKey | point, anchor?)`, `pull(holdSteps, steps)`, `press(action)`,
`hold('fire'|'aim'|'alt'|'reload'|'steady', on)`, `steps(n)` (runs fixed steps synchronously), `report()`,
`reports(n)`, `hud()`, `stats()`, `latency()`, `target(key)`, `board(key)`, `setBoreLevel(on)`, `reset()`,
`camera('fp'|'tp')`, `tuning` + `applyTuning()`. Checks live in `tests/gunplay/checks/*.js`.

## Using the API from other features

```ts
const gp = game.api.gunplay;
gp?.equip(npcId, 'thackeray_m73_homesteader');          // drawn for the NPC
gp?.setIntent(npcId, { aimDir, trigger: true, aim: true, reload: false }); // every step; same rules as the player
gp?.muzzle(npcId);                                        // for AI line-of-fire checks
gp?.setMountSway(playerId, sway);                         // horse feature
game.events.on('weapon:fired', ({ pos, loudness_m }) => ...);   // AI hearing, horses, law
game.events.on('projectile:near_miss', ...); game.events.on('projectile:impact', ...);
```
The rules bus also carries `gunplay.shot_fired`, `gunplay.hit`, `gunplay.near_miss`, `gunplay.tick_hit`, ...
Figure hits go to `game.api.characters.damage` with the impact energy; the characters feature runs the damage rules.

## Engine changes (additive)
`Game.afterRender: ((renderer, camera) => void)[]` — extra render passes after the main scene (the viewmodel).

## Still placeholder or missing
- The Nerve pool is a local `simpleNervePool` until systems publishes the player's pool to the client
  (note: `player/nerve.ts` `createNervePool` exposes `value`/`cap` as getters, the gildedhour port expects methods).
- Gamepad aim assist (`assist.ts` in rules) is not wired yet; mouse look is the engine's raw look.
- Melee hit tests (quick melee, knives) and the lasso catch test are not wired to the world.
- Dual wield, mounted fire and NPC aiming work through the rules but are untested here without the characters/horse features.
- Third-person arm pose is a hand-tuned layer, not IK: the support hand does not lock to `support_hand`.
