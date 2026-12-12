# weapons

Weapon handling for every `action_type` in `data/weapons/weapons.json` (design/gunplay.md A, D, E, G, I).
Pure, deterministic, fixed-step. The logic is authoritative: a shot leaves **in the same step** the trigger
input arrives when the gun is ready (`Shot.tOffset_s` is 0), timed acts finish at sub-step precision (leftover
time carries into the next act, so a 0.22 s cock is 0.22 s, not 14 frames), and aiming is never blocked except
while holstered. Animations follow the `pose`; nothing here waits for an animation.

## Files

| File | What |
|---|---|
| `types.ts` | Data shapes, `buildCatalog(weaponsJson, ammoJson)`, `WeaponMods` (what upgrades change) |
| `state.ts` | `WeaponState` (plain JSON), `createWeapon`, `roundsInGun`, `cloneWeapon` |
| `engine.ts` | `stepWeapon(state, input, dt, ctx)` |
| `kit.ts` | `WeaponInput`, `WeaponContext`, `HandlingSettings`, buffers, discharge, the insert-loop reload driver |
| `families/*.ts` | One state machine per family: revolver (SA + DA), repeater (lever, pump, bolt), semiauto, breakaction (incl. pistols), block, muzzle, bow, thrown, melee, lasso, crank |
| `aim.ts` | Spread, bloom, kick, recoil spring, sway, ADS, FOV and sensitivity (pure functions) |
| `assist.ts` | Gamepad stick curve, turn boost, aim assist (friction, adhesion, Relaxed-only settle) |
| `arms.ts` | `createArms`, `stepArms`: one actor's hands (swap overlap, dual wield, AimSM, sway, recoil, quick melee) |
| `loadout.ts` | Holster slots, Draw Points, reserve ammo per calibre with caps, saddlebags, scabbards, the Glance |
| `events.ts` | `RuleEvents` augmentation and `emitWeaponEvents` |
| `harness.ts` | `runScript` (scripted inputs → shots/cues/poses), `rhythmTable`, `fullReload`, `readyToFire` |
| `tuning.ts` | Framework constants (L.1) |

## Ports (`ports.ts`)

| Port | Used for |
|---|---|
| `AmmoSupply { count, take, give }` | Reserve rounds for reloads. `loadoutSupply(loadout)` implements it; `infiniteSupply` for NPCs |
| `ProjectileSpawner { spawn(shot) }` | Hand shots to ballistics (`dispatchShots`). `toShotRequestFields(shot)` gives the fields of ballistics' `ShotRequest` by name (`origin, aim, spreadDeg, patternMult, velocityMult, launchSpeedMult, pelletCountMult, seed, fuseS, scoped, isPlayer, tracer`); integration adds `load = resolveLoad(weapon, ammo)` and `ownerId` and calls `fireShot`. Ballistics samples the cone from `spreadDeg` + `seed`: then **ignore** `shot.projectiles` (they are our own pre-perturbed sample, for tools and tests), or spread is applied twice |

The Gilded Hour reaches weapons as data: `ctx.gilded = weaponModifiers(gildedModifiers(...))` (action time
scale, tick timing for on-tick shots, tier-2 kick, tier-3 valet). Arms also reads `swayMult` and `recoveryMult`.

## Per-frame call sequence (client, 60 Hz)

1. Drain DOM/gamepad input at the start of the rAF (A.1); build edges (`firePressed` etc.). Mouse: raw deltas ×
   `mouseDegrees(counts, sens, out.sensMult)`; gamepad: `processStick` → `stickRates` → `applyAssist`.
2. `stepGildedHour(gh, {togglePressed, shots: lastFrameShots, gangInView}, dt, cfg, nervePort)` → modifiers.
3. `stepArms(arms, input, dt, { ..., gilded: weaponModifiers(mods), lookYaw, lookPitch, eye })`.
   Resolve Draw Points first with `resolveDrawPoint(...)` and pass the slot as `input.select`.
4. For each `out.shots`: ballistics `fireShot` (advance it by `tOffset_s` for sub-frame accuracy).
5. Camera: add `out.lookDelta` to the player's look once (residual recoil); render with `out.aimOffset`
   (sway + transient) added, `out.fovV`, `out.fovPunchDeg`, `out.shakeDeg` (already ×0.6 in third person).
6. Models: drive kit part names from `out.main.pose.parts` (and `out.off` when dual); sound and rumble from cues.
7. When a projectile resolves: `resolveShot(gh, {shotId, hit, trick, onTell})` for chain and Nerve.

`stepWeapon` alone is enough for NPCs: give it `origin`, `dir` (their aim) and an `env`.

## Inputs

`WeaponInput`: held `fire`, `alt`, `reload`, `ads`, plus optional explicit edges `firePressed`, `altPressed`,
`reloadPressed`, `altReloadPressed` (hold-R: Nordvik cut-off, Grapeshot barrel), `cockPressed`, `interactPressed`;
carry `draw`, `holster`, `drawFire`; `interrupt` ('swap' | 'sprint' | 'melee' | 'mount') cancels reloads;
`lasso` results from the world. Buffers: fire 0.20 s, reload 0.30 s (action time). A fire press during a sprint
asks the locomotion owner to end it (`out.cancelSprint`) and is held until `sprint_to_fire_s` has passed.

## Pose format (`WeaponPose`)

`parts` holds 0..1 travel for the kit's part names: `hammer` (0 down, 0.5 half-cock, 1 cocked), `trigger`,
`loading_gate` (also swing-out crane and Front-Loader sleeve), `ejector_rod`, `lever`, `bolt` (rotate+slide 0..1),
`pump`, `barrel_group` (break-open; Break-Top top-break), `breech_block`, `slide` (Ostrander toggle), `string`
(bow draw), plus `cylinder` and `crank` which are unbounded (chamber steps and turns, for the kit's `index`/`spin`
motions). Extras where useful: `hammer_left`, `magazine`, `ramrod`, `windup`, `fuse` (seconds left), `item`,
`swing`, `block`, `loop`, `tension`, `hogtie`, `heat`, `hopper`, `cutoff`, `secondary`, `set_trigger`.
Also: `state` and `progress` (family act and 0..1), `carry` and `carryProgress`, `cylinderIndex` and
`cylinderRotation`, `chambers` (live/spent/empty per chamber or barrel), `tubeCount`, `viewmodelDip_deg`
(lever throw ≤ 1.5°, the aim never moves), `visualKick_m`, `reloading`, `valetHand` (tier-3 glove opacity).

## Outputs (`WeaponStepOutput`)

`shots[]` (one per trigger event; `projectiles[]` per pellet; ammo, velocity, effects, flags such as
`drawFire`, `fanned`, `doubleAction`, `slamFire`, `bothBarrels`, `hangFire`, `onTick`, `clubForm`, `setTrigger`,
`power`), `recoil[]` (kick in degrees, recovery, trauma, FOV punch), `cues[]` (typed, with sub-step offsets, for
audio layers, rumble and particles), `events[]`, `melee[]` (active-window swings), `pose`, `cancelSprint`,
`moveSpeedMult` (bow draw), `swayMult` (bow hold shake), `blocking`, `requestSwitchBack` (thrown out of items),
`valetConsumed`.

## Events (core EventBus)

Declared here: `gunplay.shot_fired` (INTERFACES.md payload `{pos, weapon_id, weapon_category, noise_radius_m,
impulse_Ns, shooter}` plus `ammoId, shotId, dir, loudness, onTick, tOffset_s`), `gunplay.dry_fire`,
`gunplay.reload_started`, `gunplay.round_loaded`, `gunplay.reload_finished`, `gunplay.weapon_swapped`,
`gunplay.jam` (`jam | misfire | overheat`), `gunplay.thrown_cooked_off`, `gunplay.lasso_attach`,
`gunplay.lasso_release` (`{target, by}`). Not declared here (ballistics/damage own them): `gunplay.hit`,
`gunplay.near_miss`, `gunplay.block_destroyed`, `gunplay.trick`. Pass `ctx.bus` to emit.

## Rhythm table

`tests/weapons/arsenal-rhythm.md` is regenerated by the arsenal test (`toMatchFileSnapshot`): time to first shot
from holster, time between shots, full reload from a gun fired dry, shots per ten seconds.
