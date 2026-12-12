# horse

The horse's body and brain as pure, deterministic TypeScript: locomotion, gait animation data, fear, bond and
care, mounting, the unridden brain, herds, wagon teams, and a course harness. Spec: `design/horses.md`.
Data: `data/horses/tack.json` (tack effects) and `breeds.json` (species modifiers). Everything else the doc
fixes lives in `tunables.ts` (`HORSE_TUNABLES`), because the doc has no tunables JSON; override it per call
through `HorseContext.tunables` (the §l.1b A/B knobs are all there).

## Per-frame call sequence (client)

```ts
import { createHorse, stepHorseInPlace, poseHorse, cameraRig, resolveTack, derive } from 'rules/src/horse';

// once, and whenever tack or the horse's stats change
const tack = resolveTack(tackJson, horse.tack, { shoeWornOut });   // capped TackEffects
// every frame (fixed 1/60 s; larger dt is sub-stepped, edge inputs fire once)
const input = mapKeyboard(keys, steerRamp, dt) /* or mapGamepad */ .input;
const out = stepHorseInPlace(horse, input, dt, {
  stats, tack, terrain, roads, nav, bus, gameTime, isNight, hot, inTown, combatActive, region, waypoint,
  player, threats, stimuli, hits, riderShots, lassoed, loaded,
});
// draw
const d = derive(stats, tack, horse.care, horse.bond.level);
const pose = poseHorse(horse, d, terrain, undefined, d.sMax, lookAtTarget);  // pose the 39-box rig
const cam = cameraRig(horse, d);                                           // chase camera values
for (const cue of out.cues) /* hoofbeats → audio + dust + camera shake, skid → dust plume, etc. */;
```

`stepHorse(state, input, dt, ctx)` is the pure variant (returns `{ state, out }` and leaves the input state
untouched); `stepHorseInPlace` mutates for speed. `HorseState` is plain JSON (save it as is).
Commands between frames (all pure, return a new state): `whistleHorse`, `followPlayer`, `leadHorse`,
`hitchHorse` / `unhitchHorse`, `mountHorse`, `dismountHorse`, `transferLeap`, `riderRecovered`, `feedHorse`,
`brushHorse`, `pickHorseHooves`, `patHorse`, `awardBondXp`, `abuseHorse`, `stableHand`, `vetHealHorse`,
`reviveWithTonic`, `fetchHorse`, `restHorse`, `storeWeapon` / `takeWeapon`, `stowBody` / `unstowBody`,
`setInventoryMass`, `reinsGrabbed`, `legsTangled`, `boardAt`, `onRiderRespawn`, `emitHorseState`.
Queries: `horseDerived`, `loadInfo`, `isReachable`, `weaponSlotsLong`, `cargoSlots`, `distinctiveness`,
`shine`, `valueC`, `bondResist`, `horseStatePayload`, `cartedVetBill`, `mountSway`, `cameraRig`, `poseHorse`.

## Ports the client implements (`ports.ts`)

| Port | Needed | What |
|---|---|---|
| `TerrainProbe.sample(x, z)` | yes | ground height (bed under water), normal, `SurfaceId` (doc §b.4 ids), water depth, current, wetness, snow depth, authored `hazard` (prairie-dog hole, rail frog, broken board), `thorns` |
| `TerrainProbe.obstacles(x, z, r)` | yes | obstacles near a point: circle or oriented box footprint, `baseY`/`topY`, kind `solid`/`soft`/`person`/`horse`, optional velocity and `jumpable: false`. Stable order. The horse does its own capsule sweeps (auto-avoid, jump probe, collisions) against these |
| `RoadProbe.nearest` | for road follow and cinematic travel | nearest spline point, tangent, curvature, optional lane offset; picks the branch toward the waypoint at forks |
| `Navigator` | optional | `nextWaypoint` (no path → `no_path`), `pathLength`, `findShelter`, `snapToRoad` |
| `HorseStats` | yes | final effective scores from the genetics area (without the bond bonus, which this module adds), H, mass, MSTN multipliers, amble quality, expressed special traits, night fear/speed conditions, species modifiers (breeds.json `other_mounts`), market value, `coat_id`, `coat_finish`, `coat_rarity_bits`, favourite treat |

Ledges and drops come from `sample` heights (a rise steeper than 45° above 0.45 m is a wall; a fall steeper than
45° is an edge). Vertical extents decide what is stepped over (< 0.45 m), hopped, jumped or refused.

## Input (`HorseInput`)

Abstract §b.9 controls: `steerMode` (`camera` default, `rein`), `desiredHeading` (camera), `steer` (rein, and
camera while aiming), `moveHeld`, `gait` (absolute selection), `gaitUp`/`gaitDown` taps, `push` (hold 0.3 s at
gallop), `brake` (hold; at halt it reverses), `sidestep`, `jump` (also Hold On during a tell), `holdOn`, `calm`,
`cruiseToggle`, `cinematic`, `aiming`, `ambleEnabled`. `controls.ts` maps the bindings of
`data/systems/controls.json` (stick curve |x|^1.6, keyboard ramp 0.25 s, stick-magnitude gait tiers, A tap to
gallop) onto it; the client classifies taps vs holds.

## Output (`HorseOutput`, every step)

Position, velocity, heading, yaw rate, speed, smoothed lean/pitch and rider lean, gait (animated, from actual
speed with ±0.4 m/s hysteresis) and selected gait, action (`jump`, `refuse`, `rear`, `bolt`, `whip_around`,
`cliff_refuse`, ...), airborne, stamina (0..1), `staminaMaxFrac`, `winded`, `drainState`, grip usage, skid and
slip angle, HP fraction and band, fear, cruise/road-follow/cinematic flags, water state, brain mode,
`mountSway` (gunplay D27), `strideHz`, `stridePhase`, `suspension`, lead, and `cues` (one-shot events for audio,
VFX, HUD: hoofbeat with leg/surface/intensity/position/loud, gait_changed, skid, jump, landed, refuse,
collision, trample, stumble, spooked, tell (Hold On window), rider_thrown with launch velocity, snort, kick,
winded, second_wind, injury, downed/revived/carted, mounted/dismounted, cruise, swim, arrived, bags_wet, ...).

## Animation (`poseHorse` → `HorseAnimFrame`)

Per leg (`LH, LF, RH, RF`): own phase (0 = plant), stance flag, swing progress, hoof lift (apex per gait ×
H/1.6), offset along travel, world foot-placement target (ground-snapped if a terrain is passed; the client locks
the hoof during stance and runs IK), hip anchor in body frame, cocked-hind idle. Body: bob, support-spring
offset (3 Hz, ζ 0.7), pitch (ground line + gait rocking), roll. Head pitch (nod per §c.3), neck stretch, look-at
yaw (±50°), tired head drop. Tail lift and swish. Ears: yaw left/right (threat, last sound, rider, forward; 400°/s),
pinned pitch −80°. Blink, breathing Hz and amplitude, nostril flare, lather, grazing and jaw chew, shiver. Rider:
torso pitch by gait, roll, trot posting (synced to LF). Footfall table and stride frequency are in `GAIT_ANIM`
and `strideHz` (stride length = v / f; reference gallop 6.5 m). Gait swaps wait for the leading fore plant
(≤ 0.3 s) and blend offsets over 0.25 s; leads change during suspension after a 0.6 s sustained turn.

Camera (`cameraRig`): distance, height, FOV, look-ahead, recenter delay blended by speed between the §c.1 rows;
yaw lag 0.25 s (`cameraYawFollow`, zero while the player moves the camera); hoofbeat shake per gait (0 with
reduce motion); first-person residual bob after 85% stabilisation.

## Events (core EventBus; names per docs/INTERFACES.md)

`horse.tick_state` (every step: gait, mount_sway, stride_phase, stride_hz, suspension, airborne, yaw_rate_dps),
`horse.trampled` {victim, v_n, damage}, `horse.state` (via `emitHorseState`: hp, stamina, winded, shine,
coat_id, distinctiveness, value_c, flags), `horse.care` {action}, `horse.gait_changed`, `horse.skid`,
`horse.jump`, `horse.landed`, `horse.spooked`, `horse.rider_thrown`, `horse.whistle_answered`,
`horse.bond_level_up`, `horse.downed`, `horse.revived`, `horse.carted`, `horse.refused`, `horse.abused`.
All payloads carry `uid` (the horse id).

## Course harness

`runCourse(spec)` simulates a terrain (`makeTerrain`: rectangles of surface/height/water/hazards plus
obstacles) with a scripted input timeline and reports the §l.1b metrics. `courseA..D` build the four playtest
courses; `tests/horse/courses.snapshot.md` holds their results.

## Interpretations where the doc left room

- Speed changes respond on the next step; only the animated gait waits for the stride boundary.
- Skid: one skid (0.6 s, 10 stamina) per over-ask; it re-arms when the request comes back inside the grip cap,
  so holding full lock on mud costs one skid, not one every 0.6 s. During a skid the speed is scrubbed at 2 G m/s².
- Camera-relative heading control uses gain 25/s with half the yaw-lag compensation (90° at canter in 1.28 s,
  < 0.3° overshoot).
- Auto-avoid: the three probes detect; the correction is the smallest heading offset (≤ 25°, 12° at push) whose
  1.6 m corridor is clear, judged from where the horse will be after its yaw lag (0.2 s), committed to one side.
  If none is clear it brakes to canter, and to a stop if the free distance is shorter than its stopping distance.
  Override: rein steer ≥ 0.2 into the obstacle, or (camera) moving the stick toward the obstacle side, for 0.3 s.
- Refusals never throw; R and Hold On apply to the fear throw at 100. A refused fence or wall: the horse stands
  at the base until turned away. Cliff refusals at gallop show as a rear (`action.hop`).
- Owned horses are always downed, never killed (v1 ruling); `hardcore` is ignored.
- Rider throw-to-control is the client's ragdoll; `throwToControlS` gives the timing, `riderRecovered` ends it.
