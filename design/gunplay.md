# Gunplay and Arsenal Design (OFF THE RAILS)

Owner: gunplay agent. Data: `data/weapons/weapons.json`, `data/weapons/ammo.json`, `data/weapons/upgrades.json`.
Units are SI. Angles are in degrees unless a field name says `_rad` or `_mrad`. Times are in seconds. Prices are 1893 USD, given as hooks for the economy owner.

**The one-line goal:** shooting that responds like a modern competitive shooter and handles like 1893 hardware. Every hammer, lever and loading gate is a *timed state with defined exits*, never an animation the player has to wait out.

---

## Contents

- A. Feel targets and failure modes
- B. Ballistics model
- C. Damage model
- D. Weapon handling state machines
- E. Recoil, spread, sway, movement, mounted, dual wield
- F. The Gilded Hour (slow-motion focus)
- G. Aim assist and mouse rules
- H. Upgrades, condition, ammo crafting
- I. Loadout, carry, quick-select (Draw Points), ammo economy
- J. Feedback: hits, audio, smoke, VFX, camera, rumble
- K. Enemy gunfight behaviour requirements
- L. Master tunables and JSON schemas
- M. Implementation order for the first shooting range
- Appendix: controls, open questions, sources

---

## A. Feel targets

### A.1 Measurable targets

| Metric | Target | How measured |
|---|---|---|
| Fire input to shot spawned (game logic) | Same frame as the input is read (0 frames) | Debug counter: `shot.frame == input.frame` |
| Fire input to muzzle flash on screen | Flash in the **next presented frame**. Internal budget is 1 frame (16.7 ms at 60 Hz); end-to-end goal is 50 ms or less in Chrome at 60 Hz, including the compositor | `event.timeStamp` versus the rAF timestamp of the frame that drew the flash; logged in the range debug overlay |
| Input sampling | Mouse and keyboard via DOM events, drained at the start of each rAF. Gamepad polled at the start of each rAF. Never sample input inside the fixed-step loop only | Code review rule |
| ADS in (hip to fully aimed) | Pistol 0.14 s, carbine 0.17–0.18 s, rifle 0.20–0.22 s, long rifle 0.26–0.28 s, 4x scope 0.31–0.34 s, 8x scope 0.40–0.50 s | Weapon data `ads_in_s` × upgrades |
| Firing during the ADS transition | Allowed at every point. Spread is lerped by ADS progress | No lock |
| Sidearm draw (holstered to first possible shot) | 0.30 s (0.24 s short barrel) | `draw_s` |
| Long gun draw from the back | 0.50–0.60 s | `draw_s` |
| Weapon swap | `0.5 × holster_s + draw_s` (holster and draw overlap by half): sidearm to sidearm about 0.43 s, sidearm to long gun about 0.63 s | State machine |
| Sprint to fire | 0.12 s (sidearm) to 0.22 s (long rifle) | `sprint_to_fire_s` |
| Camera kick recovery | At least 85% of the transient kick removed within `recovery_time_s` (0.16–0.34 s); critically damped, no overshoot | Spring test |
| Reload interrupt to shot | 0.20–0.45 s at a round boundary (the `end_s` of that weapon) | State machine |
| Hit confirm | Reticle pulse and confirm sound in the same frame the projectile resolves the hit. The target's flinch starts within 1 frame (procedural, additive) | Debug |
| Projectile cost | 0.6 ms per frame or less with 200 live projectiles on a mid-range laptop (JS + Rapier ray queries) | Range stress test |
| Frame rate | 60 fps sustained in the range; logic is frame-rate independent up to 144 Hz displays | |

### A.2 Failure modes we are avoiding

| # | Failure mode (common in cinematic open-world westerns) | Design rule that prevents it |
|---|---|---|
| 1 | Animation-locked actions: aim is blocked while a canned lever, reload or holster animation plays | **The logic state machine is authoritative and animations follow it.** Viewmodel and third-person arm poses are procedural or additive and are driven by state progress (0..1). Every state lists its exits (section D). ADS is orthogonal to the weapon state and is never blocked except while holstered. |
| 2 | Heavy aim inertia: camera acceleration, smoothing and wide deadzones | Mouse: raw deltas, no smoothing, no acceleration. Gamepad: a response curve only, plus an optional turn boost (section G). No "weight" lerp on the camera. |
| 3 | Character root-motion inertia bleeding into aim (slow starts and stops, pivot turns while aiming) | While aiming the character strafes with high acceleration (20 m/s²) and the body turns to face the camera instantly. Locomotion never rotates the camera. |
| 4 | A context button that is shared with fire (pick up, talk or loot instead of shoot) | Fire, ADS and reload are **never** context-sensitive. Interaction is on its own button. |
| 5 | Lock-on snap that plays the game for you and makes fights rote | No snap on the Standard preset. Assist is friction and adhesion only, and it needs player input. A partial ADS settle exists only in the Relaxed accessibility preset. No bullet bending (section G). |
| 6 | In third person the crosshair comes from the camera, bullets come from the muzzle, and shots get blocked unpredictably | The aim point is computed from the camera ray, the bullet leaves an eye-line origin, and a **blocked-shot reticle** shows when the first 2 m are obstructed (E.6). |
| 7 | Bullet-sponge enemies and unclear hits | Damage is based on energy. Most guns kill in 1–3 torso shots, and a head shot kills with any firearm within its effective range. Every hit flinches the target. A pulse and a sound confirm the hit. |
| 8 | Random, unlearnable recoil | Pitch kick is deterministic. Yaw is bounded random. The recovery fraction is fixed per weapon. |
| 9 | First-person and third-person stats differ, so one view is "the real one" | Identical spread, sway, recoil (aim offset), ballistics and timings in both views. Only cosmetic camera shake differs. |
| 10 | A weapon wheel that freezes the game and is slow to parse | Draw Points: one tap per body location, no pause (section I). |
| 11 | Slow motion as an auto-win button | Nerve drains faster the longer you stay in, costs Nerve per shot, does not refill from plain kills, and never aims for you (section F). |
| 12 | Long reload or loot animations during combat | Ammo is collected by walking over it. Reloads are round-by-round and cancellable. Looting bodies is a separate, deliberate action. |
| 13 | Black-powder smoke that tanks frame rate or hides the screen forever | Smoke is capped at 400 particles and recycled oldest-first. It drifts with the wind and clears in 4–7 s outdoors (8 s indoors). **Readability rule:** flash and shake never hide a target for more than 0.5 s. Smoke may, but only smoke the player (or a visible enemy shooter) made, so it is always a choice or a clue. |
| 14 | Surprise damage from off-screen | Every enemy telegraphs before a hit-intent shot (K.4). The first shot from an enemy the player has not seen always misses visibly. An unexplained hit is logged as a bug in playtests (M.2). |

---

## B. Ballistics model

All shots are real projectiles. There is no hitscan, including enemies' shots. Melee uses its own short sweep tests.

### B.1 State and integration

- Projectile state: position `p` (m), velocity `v` (m/s), plus constants per projectile (`k_drag`, mass, damage parameters, owner, ammo index).
- **Projectile tick: fixed 120 Hz** (two substeps per 60 Hz game tick), driven by an accumulator using world time (time-scaled in the Gilded Hour).
- Integrator (semi-implicit with trapezoid position, exact under constant acceleration):

```
a      = g_vec - k(M) * |v_rel| * v_rel          // v_rel = v - wind(p)
v_new  = v + a * dt
p_new  = p + (v + v_new) * 0.5 * dt              // == p + v dt + 0.5 a dt^2
```

- Accuracy check (from the prototype in the appendix): against a 1 kHz reference, error at 400 m is under 2.5 cm at 120 Hz and under 9 cm at 60 Hz. **Use 120 Hz.**

### B.2 Drag model

A single reference drag curve scaled by a G1-style ballistic coefficient. This is cheap enough for hundreds of live bullets.

```
k(M)   = 0.5 * rho(y) * Cd_ref(M) * (pi/4) / BC_si      [1/m]
BC_si  = BC_g1[lb/in^2] * 703.07                        [kg/m^2]
rho(y) = 1.225 * exp(-y / 8500)                          [kg/m^3]   (y = altitude in metres; peaks at 1400 m give about 0.83x drag)
M      = |v_rel| / 340
```

`Cd_ref(M)` is a piecewise-linear table (a simplified G1-like reference; precompute as a 64-entry lookup over M in [0, 3]):

| M | 0.0 | 0.8 | 0.95 | 1.05 | 1.2 | 1.5 | 2.0 | 3.0 |
|---|---|---|---|---|---|---|---|---|
| Cd_ref | 0.20 | 0.20 | 0.30 | 0.46 | 0.55 | 0.52 | 0.46 | 0.40 |

How the BC maps: a projectile's BC (`projectile_bc_g1` in ammo.json, which already includes the variant's `bc_mult`) is converted once at spawn to `kd = 0.5 * (pi/4) / BC_si`. Per substep the cost is then one `exp` (or a cached `rho` per 50 m altitude band), one table lookup and one `sqrt`. BC values are estimates (`verified: false` on calibres where noted). Arrows and thrown objects use game-effective BCs tuned to the observed deceleration, not real G1 values.

### B.3 Sight zeroing

- Each weapon has `sight_height_m` (bore axis to line of sight) and `zero_range_m`. Scoped weapons use 0.045 m regardless of base.
- At load, for each (weapon, ammo, zero) solve the launch elevation `theta0` (bore pitch relative to line of sight) by bisection, using the same integrator, so the trajectory crosses the sight line at `zero_range_m`. Cache by key. About 40 iterations of a short simulation, run once per combination, lazily.
- On fire: direction = aim direction rotated up by `theta0`, and the origin is offset down by `sight_height_m` along the camera's up vector (first person) or as in E.6 (third person).
- Adjustable sights (`zero_adjustable`: ladder or tang): while aiming, *zero up* and *zero down* step `step_m` with a 0.12 s click and an audible ratchet. The current zero is shown as a small number on the sight leaf in the viewmodel (diegetic), and the HUD agent may mirror it.
- Default zeros: one-handed 25 m, long guns 100 m, long rifles 100–200 m, bows 20–30 m, thrown 10 m.

### B.4 Wind: yes, modest

Wind is on, because:

1. Black-powder smoke must drift anyway. Using the same wind field for bullets costs nothing (it is in `v_rel`).
2. It gives long rifles a skill ceiling at 300 m and beyond without adding UI.
3. For pistols and shotguns at combat ranges the effect is negligible (1.7 cm at 50 m), so it never feels unfair in close fights.

Rules:
- Wind vector `w(p, t) = W_base(t) * gust(t) * local(p)`. `W_base` (0–8 m/s, horizontal) comes from the weather system (world or systems agent). `gust(t) = 1 + 0.3 sin(2π t/11) + 0.2 sin(2π t/4.3 + φ)`. `local` = 0 indoors, 0.5 in forest or canyon floors, 1.0 open, 1.3 ridgelines and mesas (from world-agent tags; default 1.0).
- Wind is read from the world: smoke, grass sway, dust, flags, and hats blowing off at 7 m/s and above. There is no wind number on the HUD. The globe-sight upgrade adds a tiny wind flag on the front sight.
- Wind is sampled per projectile per 60 Hz tick (not per substep).

### B.5 Worked examples

The prototype integrator (120 Hz, sea level, no wind unless noted). "Bore drop" is the drop below the bore line when launched level. "POI" is the point of impact relative to the line of sight with the given zero. "Drift" is for a 4 m/s full-value crosswind using the same zero.

**Round 1: .45 Colt (calibre `c45_colt`) from the Bellweather Arbiter. 16.52 g at 270 m/s, BC 0.15, sight height 0.016 m, zero 25 m.**

| Range | Time of flight | Speed | Energy | Bore drop | POI vs sight line | Drift (4 m/s) | Torso damage |
|---|---|---|---|---|---|---|---|
| 50 m | 0.189 s | 258 m/s | 548 J | 0.17 m | −0.07 m | 0.02 m | 52.7 |
| 100 m | 0.388 s | 246 m/s | 500 J | 0.72 m | −0.50 m | 0.07 m | 50.3 |
| 200 m | 0.813 s | 225 m/s | 417 J | 3.06 m | −2.60 m | 0.29 m | 45.9 |
| 400 m | 1.789 s | 188 m/s | 291 J | 13.96 m | −13.04 m | 1.23 m | 38.4 |

**Round 2: .44-40 (`c44_40`) from the Thackeray '73 Homesteader. 12.96 g at 380 m/s, BC 0.14, sight height 0.020 m, zero 100 m.**

| Range | Time of flight | Speed | Energy | Bore drop | POI | Drift | Torso damage |
|---|---|---|---|---|---|---|---|
| 50 m | 0.140 s | 339 m/s | 746 J | 0.09 m | +0.10 m | 0.03 m | 61.5 |
| 100 m | 0.293 s | 313 m/s | 635 J | 0.40 m | 0.00 m | 0.12 m | 56.7 |
| 200 m | 0.632 s | 278 m/s | 502 J | 1.79 m | −0.97 m | 0.42 m | 50.4 |
| 400 m | 1.427 s | 229 m/s | 339 J | 8.65 m | −7.01 m | 1.50 m | 41.4 |

**Round 3: .45-70 (`c45_70`) from the Gristmill Trapdoor. 26.24 g at 410 m/s, BC 0.23, sight height 0.022 m, zero 100 m.**

| Range | Time of flight | Speed | Energy | Bore drop | POI | Drift | Torso damage |
|---|---|---|---|---|---|---|---|
| 50 m | 0.127 s | 378 m/s | 1871 J | 0.08 m | +0.08 m | 0.02 m | 97.3 |
| 100 m | 0.264 s | 352 m/s | 1630 J | 0.33 m | 0.00 m | 0.08 m | 90.8 |
| 200 m | 0.564 s | 317 m/s | 1322 J | 1.44 m | −0.77 m | 0.30 m | 81.8 |
| 400 m | 1.245 s | 274 m/s | 988 J | 6.75 m | −5.38 m | 1.08 m | 70.7 |

Reference (smokeless, for contrast): .30-40 (`c30_40`), 610 m/s. Time of flight to 400 m is 0.837 s and POI is −2.32 m with a 100 m zero. That makes the Nordvik's flat trajectory a visible upgrade.

Arrows (55 m/s, game BC 0.08): drop 0.16 m at 10 m, 0.66 m at 20 m, 2.72 m at 40 m. A bow is lobbed beyond 30 m. Buckshot pellets (365 m/s) still carry 308 m/s at 40 m, but a 2° pattern half-angle spreads them to about a 1.4 m radius, so range is limited by the pattern, not by the pellet.

**Unit test requirement:** the `ballistics` module must reproduce the "Bore drop" and "Time of flight" columns above to within 1 cm and 2 ms at 50, 100 and 200 m.

### B.6 Penetration

Penetration budget (mm of pine equivalent):

```
P_mm = 2.0 * E_impact[J] / d_mm * ammo.penetration_mult
```

For example, .45 Colt at the muzzle gives 105 mm pine, the '73 gives 172 mm, .45-70 gives 379 mm, and .30-40 gives 678 mm.

Material resistance `R` (pine-equivalent mm per mm of real thickness). Every collider carries `material` and, for thin colliders, `thickness_m`; volumes find the exit with a reverse ray cast of up to 1.0 m.

| Material | R | Critical ricochet angle α_c | Notes |
|---|---|---|---|
| cloth / canvas / tent | 0.05 | 0 | Pass-through, no deflection |
| glass | 0.5 | 0 | Shatters the pane (physics shards) |
| hay / straw bale | 0.8 | 0 | |
| pine plank, fence, crate | 1.0 | 8° | Typical wall 25 mm, crate 15 mm |
| hardwood, bar counter, wagon | 1.6 | 8° | |
| packed earth / sandbag | 4 | 6° | |
| adobe | 6 | 10° | |
| brick | 10 | 12° | |
| stone / rock | 30 | 18° | |
| sheet iron (stove, tank, coach panel) | 40 | 22° | |
| steel plate (safe, armoured rail car, range gong) | 80 | 25° | Range gongs are steel: always stop and ring |
| water | 2 | 7° | Lead stops in about 0.5 m |
| snow | 0.4 | 5° | |

Through-penetration: cost `C = R × T_mm`. If `C < P`, the projectile exits with `E_out = E × (1 − C/P)` (speed scaled by `sqrt(E_out/E)`) and is deflected randomly within `1° + 3° × C/P`. Otherwise it stops, leaving a decal. A projectile may penetrate up to 3 surfaces.

Flesh (characters and animals): each body hit consumes a fixed energy (head 400 J, torso 600 J, limb 250 J; horse body 1500 J). If at least 150 J remain, the projectile over-penetrates and continues (the .45-70 and .30-40 can hit a second enemy). Damage to each target uses the energy at impact on that target.

**Destructible blocky cover.** Props used as cover are built from 0.25 m blocks with hit points, so no cover except stone and iron is safe forever. This fits the toy look and is cheap: a block is a collider plus an HP value. Each hit deals `K × sqrt(E_impact)` (C.1 formula, zone 1.0, no difficulty scale) to the block it strikes, *in addition to* the penetration rule above. A block at 0 HP is removed and spawns 4–6 chip cubes.

| Cover piece (material) | Block HP | Notes |
|---|---|---|
| fence plank (pine) | 60 | Rifles also pass through (B.6) |
| crate (pine) | 120 | Spills contents; may hide loot |
| water barrel (hardwood) | 200 | Leaks; a stream marks the hole |
| hay bale | 300 | Absorbs; ignites from fire arrows, firebombs, phosphorus shells |
| adobe wall section | 600 | Slow chip, dusty |
| stone, brick, iron stove, safe | indestructible | Ricochet surfaces |
| oil lamp / powder keg | 20 | Keg explodes: 150 damage at the centre, falling to 0 at 4 m |

### B.7 Ricochet

- Grazing angle `α` = angle between the velocity and the surface plane.
- Ricochet if `α < α_c × ammo.ricochet_mult` and with probability `p = 0.9 × (1 − α/α_c')`.
- Outgoing velocity: reflect about the normal, then flatten toward the plane by `0.4 α`, add a random yaw of ±5°, and set speed `v × (0.5 + 0.3 × (1 − α/α_c'))`.
- At most 1 ricochet per projectile (2 for `hardened`). Ricochet damage multiplier 0.5 (the deformed slug).
- A ricochet plays a whine (J.2) and spawns a spark on stone or metal.
- A "ricochet kill" is a comedy and style event (Nerve +15, section F).

### B.8 Pooling and performance

- Pool: struct-of-arrays in `Float32Array`/`Int32Array`, capacity **1024**, with a free-list stack. No per-shot allocation.
- Fields: `px, py, pz, vx, vy, vz, kd, mass, diam, dmgScale, pen, age, ttl, ammoIdx, ownerId, flags (ricochets, tracer, nonlethal), bounces`.
- Despawn when any of these is true: `age > ttl` (pistol 4 s, rifle 8 s, arrow or thrown 10 s); speed < 40 m/s for bullets or < 4 m/s for arrows; y below terrain − 2 m; more than 1.6 km from the player; pellet `E < 20 J`.
- Shotgun pellets are individual pool entries (6–18 per shot).
- Rendering: one instanced streak mesh reads the pool each frame. Most bullets are invisible (J.4).
- Expected live counts: duel 2–10, gang fight 30–80, crank-gun set piece 150–250. The pool cap of 1024 is a safety limit: when full, recycle the oldest non-player projectile.

### B.9 Anti-tunnelling at 60 Hz

1. **Swept segments, not overlap tests.** Each 60 Hz tick, after the two 120 Hz substeps, cast the chord from `p(t)` to `p(t + 1/60)` against the world with Rapier's `castRayAndGetNormal`, with max time of impact = chord length. The deviation of the curved path from the chord over 1/60 s is `g dt²/8` ≈ 0.34 mm, which is negligible. Collider thickness is therefore irrelevant.
2. **Characters are tested separately** with our own segment-versus-OBB slab test against each body-part box. Candidates come from a uniform grid (8 m cells) of characters. Test the part box at **both** the previous and current frame pose. A hit on either counts, using the earlier time of impact. This catches a sprinting target crossing the path.
3. **Same-frame first segment.** The shot spawns at the input's sub-frame time `t_in`. The first segment covers `[t_in, frame_end]` and is cast immediately, so point-blank hits resolve in the firing frame.
4. Authoring rules for the world agent: thin geometry (planks, panes, signs, ropes) must be two-sided colliders, or rays cast with `solid = false`. Ropes are capsules of radius 0.015 m with `material: rope`; the bullet test against ropes is inflated to 0.05 m radius (C.6).
5. Single-player: no lag compensation. Enemies' shots use the same pool and rules.

---

## C. Damage model

### C.1 Formula

```
damage = K * sqrt(E_impact_J) * wound_factor * ammo.damage_mult * zone_mult * armour_mult * difficulty_mult
K = 2.25        (pellets additionally x 0.4 each)
```

- The square root compresses the 70 J to 3000 J range so pistols stay useful and rifles still dominate.
- `wound_factor`: 1.0 for bullets; arrows 4.0–4.2; throwing knife 4.5; hatchet 3.5 (cutting weapons hurt more than their energy suggests).
- Falloff with range is automatic through energy (worked tables in B.5).
- `muzzle_torso_damage_ref` in weapons.json is this formula at the muzzle with zone 1.0 (a reference only; it is regenerated).

Health (NPC values are proposals for the AI owner, `design/ai.md`; the player value is settled):

| Archetype | HP | Arbiter torso shots | Notes |
|---|---|---|---|
| thug / greenhorn | 90 | 2 | Fast, fragile |
| common outlaw | 100 | 2 | Baseline |
| Plunkett agent | 120 | 3 | Fights nonlethally (K.9) |
| lawman | 130 | 3 | |
| bounty hunter (tracker / heavy) | 160 / 175 | 3–4 | Leather coat: torso `armour_mult` 0.9; hunter leader 400 |
| outlaw brute / crank gunner | 140 / 120 | 3 / 3 | AI archetypes |
| Plunkett Chaperone | 220 | 5 | Not downable; immune to Daze below 50 HP (systems 9.4) |
| named boss | 400–600 | 8–12 | Armour plates are visible blocks that break off (each 80 HP, absorbs torso hits until gone) |
| **player** | **150** | – | Settled (BRIEF 10; `data/systems/player.json` `pools.health`, Hide habit raises the cap to 180). NPC damage to the player × difficulty scale (K.3). No single NPC body hit may deal more than 149 to the player, so there are no body one-shots |

Shots to kill (torso, 100 HP outlaw, near range): .38 Long ×3, .45 Colt ×2, .44-40 rifle ×2, .45-70 ×1, buckshot within 10 m ×1, head shot ×1 for any firearm.

### C.1a Time-to-kill targets

TTK is from the first hit to the kill with every shot landing, torso hits, inside effective range, using `min_shot_interval_s` (fanning excluded). A weapon or build that falls outside its band by more than 20% is flagged in tuning (H.8).

| Matchup | Target band | Current data |
|---|---|---|
| Player vs outlaw (100 HP) | 0.2–0.7 s | Arbiter 2 shots = 0.22 s; '73 2 shots = 0.32 s; Trapdoor 1 shot = 0 s |
| Player vs Plunkett agent (120 HP) | 0.4–1.2 s | Arbiter 3 shots = 0.44 s; Swingside 4 shots = 0.54 s |
| Player vs bounty hunter (160 HP, coat) | 0.6–1.6 s | '73 3 shots = 0.64 s; Quickstep 5 shots = 0.72 s |
| NPC group vs player in the open, Hand | 6–9 s | 3 token shooters at 20 m (K.3 model) |
| NPC group vs player peeking from shelter, Hand | 15 s or more | Peeking cuts hit chance to ×0.35 |

Player TTK is deliberately fast: aim, recoil recovery and real projectiles are the limiters, and a revolver must feel strong against grunts. The fairness budget lives on the NPC side (K.3).

### C.2 Hit zones for blocky rigs

Rig boxes for a 1.8 m figure (the engine agent builds them; these sizes are what gunplay assumes):

| Zone | Box (w × h × d, m) | Multiplier | Effect |
|---|---|---|---|
| hat | 0.32 × 0.12 × 0.32, child of head, separate collider | 0 damage | Hat flies off (C.6). The bullet continues with energy −5% |
| head | 0.24 × 0.26 × 0.24 | 3.0 | Instant death if damage ≥ current HP. Never produces a downed state |
| torso | 0.42 × 0.58 × 0.24 | 1.0 | Stagger (C.3). Contains the belt-buckle sub-zone |
| belt buckle (sub-zone) | 0.07 × 0.06 at the front of the torso base | 0.5 | Trousers drop: 2.5 s stun (C.6) |
| arm (each, single block) | 0.12 × 0.60 × 0.12 | 0.55 | Arm wing (C.3) |
| hand (each) | 0.10 × 0.10 × 0.10 | 0.3 | Disarm 100% if holding |
| held weapon | the weapon's box | 0 | Disarm 100%; the weapon is knocked away with an impulse |
| leg (each) | 0.16 × 0.86 × 0.16 | 0.6 | Limp (C.3) |

### C.3 Limb effects and states

| Effect | Trigger | Result |
|---|---|---|
| Flinch | Any hit | NPC aim error +3° decaying over 0.5 s; next shot delayed 0.3 s. Procedural additive recoil of the hit part, within 1 frame |
| Stagger | Single hit with damage ≥ 25 | Cannot fire for `0.15 + 0.01 × damage` s (cap 0.8 s). Knocked back `0.002 × impulse_Ns` m |
| Arm wing | Arm hit with damage ≥ 20 | Weapon-arm spread ×2 for 4 s. If damage ≥ 30: 35% chance to drop the weapon |
| Disarm | Hand or held-weapon hit | Weapon flies (impulse along the bullet, plus spin). Morale −25 (see Morale below). If the NPC stays above the surrender threshold: draw a backup, pick the gun up (2 s), or fight with fists |
| Limp | Leg hit with damage ≥ 15 | Move speed ×0.6 for 8 s. A second leg hit within 8 s causes a kneel for 3 s, then crawl only |
| Bleed | Hit with a bleed chance (express, broadhead, knives) | 2 HP/s for 10 s; stacks up to 3. Each new stack costs morale −10 |
| Downed | HP reaches 0 from a non-head hit with overflow < 25, and the archetype allows it (bandits yes, bosses no) | Crawl toward cover for up to 8 s. May fire a sidearm every 2 s at spread ×3. 40% chance to toss the gun and surrender instead. Then dies, unless hogtied (bounty: alive) |
| Nonlethal knockdown | Nonlethal damage (rock salt, blunt arrows, cane, skillet, fists) | HP floors at 1. Below 25 HP the NPC is knocked down for 6 s or surrenders |

**Morale** (per NPC, 0–100, starts at 100; the AI uses it in K.6):

| Event | Morale |
|---|---|
| Hit | −10 |
| Hat shot off | −15 |
| Disarmed | −25 |
| Trousers dropped (buckle) | −20 |
| Ally downed in view | −20 |
| Leader downed | −40 |
| Gilded Hour "Grand Finale" stun (F.3) | −30 |
| Rock salt / wax hit | −20 |
| Recovery | +2/s out of combat |

Below 40: fall back to farther cover. Below 15: surrender (hands up, drops the gun, often the hat) or flee. A surrendered NPC can be hogtied or arrested for the bounty-alive bonus (systems hook). The C.3 "Disarm" and "Bleed" surrender rolls are replaced by this morale rule: their morale costs push the NPC under the thresholds.

The player does not stagger from ordinary hits (pillar 1: no lost control). The player only loses control from explosions, being lassoed or netted, and falling from a horse.

### C.4 Horse hit zones

The horse agent owns horse health and behaviour; gunplay supplies the zones. Horse HP is the horse doc's formula (`design/horses.md` d.6: about 280 for a reference horse), not a fixed 250.

| Zone | Multiplier | Effect |
|---|---|---|
| head | 2.5 | |
| neck | 1.5 | |
| body | 1.0 | Over 60 damage in one hit: bucks, rider has a 50% chance to be thrown |
| legs (each) | 0.7 | Leg damage ≥ 40: horse falls, rider thrown (horse agent animates) |
| saddlebag | 0 | Bag is cut; loot spills (comedy). For the player's horse, ammo spills |
| tack/rein | 0 | Reins cut: horse panics for 3 s |

Shooting horses has honour consequences (systems agent). Aim assist ignores horses when a rider is present.

### C.5 Animals

| Size class | Examples | HP | Zones (multiplier) | Ideal impact energy band for a clean pelt |
|---|---|---|---|---|
| small | rabbit, bird, snake | 5–15 | any hit 1.0 | 40–300 J (arrows, birdshot, .38 or less) |
| medium | coyote, deer, wolf, gator (small) | 60–120 | head 3.0, vitals (heart/lung box in the chest) 2.0, body 1.0, legs 0.6 | 300–1500 J |
| large | elk, bison, bear, big gator | 300–900 | head 1.2 (thick skull), vitals 2.0, body 1.0, legs 0.6 | 1500–3500 J |

Pelt quality hook (for the systems agent): quality = 1.0 inside the band. Above the band, −0.15 per 50% over. Each extra hit costs −0.2. Shotgun pellets on medium or large game cost −0.3.

### C.6 Comedy hooks (all deterministic, so they are readable and repeatable)

- **Hats.** The hat is a separate collider. On a hit: the hat flies off with an impulse along the bullet plus 4 m/s up, spinning, and gets a bullet-hole decal. The NPC stops for 1.2 s ("My hat!"). Out of combat, or below 30% morale, the NPC has a 30% chance to chase the hat. In a standoff or duel, shooting the hat off counts as a humiliation win (nonlethal resolution hook for the story and systems agents). Nerve +10.
- **Weapons out of hands.** As in C.3. Fanning at a hand at 5 m is a viable but risky tactic. Nerve +10.
- **Ropes.** Hanging nooses, hitching ropes, chandelier ropes, bridge ropes, hoists, the Plunkett agents' lassos and the player's own lasso. Bullet test radius inflated to 0.05 m. One bullet hit or three pellet hits cuts a rope. A falling chandelier deals 80 damage and a 2 s stun in 1.5 m. A cut noose drops the victim (rescue). Nerve +15.
- **Belt buckle.** Trousers fall: 2.5 s stun with a shuffling waddle. Works on lawmen, bandits and agents. Nerve +12.
- **Bottles, lanterns, cigars.** A held bottle shatters (the NPC stares at the neck). A held lantern catches fire (fire spread is systems-owned). A cigar shot from the mouth gives a 1 s stun and Nerve +8.
- **Self-inflicted.** Cooking a blasting stick too long blackens the hero's face (cosmetic for 60 s) and does 60% of blast damage.

---

## D. Weapon handling state machines

### D.1 Framework (applies to every weapon)

Three orthogonal machines per actor:

1. **WeaponSM**: holstered, drawing, ready, cycling, reloading, and so on (per family, below).
2. **AimSM**: `hip` ↔ `ads` with a progress value `a ∈ [0,1]`. `a` moves at `1/ads_in_s` in and `1/ads_out_s` out. It works in every WeaponSM state except `Holstered`. During `Drawing`, ADS input is queued and starts 0.05 s before the draw ends. In `Reloading`, ADS zooms the view, but fire input goes to the reload interrupt logic.
3. **LocomotionSM** (engine agent): sprint ends ADS. A fire or ADS press during sprint cancels the sprint, then fire becomes possible after `sprint_to_fire_s`.

Input buffer: a fire press is buffered for **0.20 s**. A reload press is buffered for 0.30 s. ADS is a held (or toggled) state, not buffered. Buffered fire executes on the first frame the state machine allows it.

Common states and rules:

| State | Duration | Exits |
|---|---|---|
| Holstered | – | Draw (any select input, or fire for a quick-draw: see D.2 *draw-fire*) |
| Drawing | `draw_s` | → Ready. Swap input cancels instantly to Holstering the new choice |
| Ready | – | fire, alt-fire, reload, swap, holster, melee |
| Holstering | `holster_s` | Overlaps 50% with the next Drawing |
| Empty-click | 0.15 s | When fire is pressed in Ready with no round: dry click, then auto-reload if the `auto_reload_on_empty` setting is on (default on) |
| Misfire / Jam | misfire: 0.25 s hang-fire (50% of misfires: fires late), else click and recock (`cycle_s`); jam: clear on reload tap, 0.7–0.8 s | |

Global interrupt rules:
- **Swap, sprint, quick-melee and mount/dismount cancel any reload immediately.** Rounds inserted so far stay in. Breech and gate states persist (an open trapdoor stays open; the next reload resumes).
- **Fire during a reload** applies the commit rule. If the current insert's progress is below `insert_commit_frac` (default 0.7), the insert is aborted (the round goes back to the reserve). Otherwise the insert finishes (at most about 0.13 s). Then `end_s` plays, and then the buffered shot fires.
- Being hit never interrupts the player's weapon state.

### D.2 Single-action revolver (Arbiter, Shopkeeper, Break-Top, Frontier '75, Navy Conversion, Grapeshot, Presentation)

States: `Uncocked`, `Cocking`, `Cocked(Ready)`, `Fanning`, `ReloadStart`, `Eject`, `Insert`, `ReloadEnd`.

| From | Input / condition | To | Time |
|---|---|---|---|
| Cocked | fire | shot, then Uncocked | 0 |
| Uncocked | `auto_cock` on (default) or fire held, or the manual cock key | Cocking | `cycle_s` 0.22 |
| Cocking | done | Cocked; a buffered fire shoots now | |
| Uncocked/Cocked | alt-fire press or hold (hip only) | Fanning: one shot per `fan_interval_s` 0.13 (0.104 with the fanning spur) | |
| Fanning | ADS pressed, or alt-fire released | Uncocked | 0 |
| Ready | reload, with spent or empty chambers | ReloadStart (half-cock, open gate) | `start_s` 0.35 |
| ReloadStart | – | loop over chambers in firing order: if spent → Eject (`per_spent_extra_s` 0.15); then Insert (`per_round_s` 0.30) | |
| Insert | fire | commit rule → ReloadEnd | |
| last chamber | – | ReloadEnd (close gate, cock) | `end_s` 0.20 |

- Manual cocking (the "Thumb the hammer" setting) is available for purists. The default auto-cocks so the gun is always ready 0.22 s after a shot, which is the practical single-action rate of about 4.5 shots/s.
- **Fanning:** spread = `fan_spread_deg` 3.0° + bloom; kick ×1.3; condition wear ×1.5; not allowed when dual wielding. This is the close-range room-clearer.
- **Draw-fire (quick draw):** pressing fire with the sidearm holstered draws it and fires at the end of the draw if fire is still held, using hip spread +0.5°. With a sidearm, total time is 0.30 s.
- Timing examples (Arbiter): full reload of 6 spent = 0.35 + 6 × (0.15 + 0.30) + 0.20 = **3.25 s**. Topping off 2 spent = **1.45 s**. Shopkeeper (no ejector rod, `per_spent_extra_s` 0.35): 6 spent = 4.45 s. Spare cylinder (Frontier '75, Arbiter, Grapeshot, Navy): one action of 2.2 s, then the spent cylinder refills from the reserve when the weapon is holstered for 6 s out of combat.
- Grapeshot secondary: alt-reload toggles to the shot barrel (0.15 s). While toggled, fire shoots the 20-gauge barrel and reload reloads it (1.4 s).

### D.3 Double-action revolver (Quickstep, Swingside)

| From | Input | To | Time |
|---|---|---|---|
| Ready (hammer down) | fire | double-action pull: shot after 0 s; next shot allowed after `da_interval_s` 0.18; spread +`da_spread_add_deg` 0.5° | |
| Ready | cock key (optional) | Cocked (single-action shot, no DA penalty) | 0.22 |
| holding fire | – | repeats at `da_interval_s` | |
| Ready | reload: gate-loaded (Quickstep) | as in D.2 | |
| Ready | reload: eject-all (Swingside, Break-Top) | Open + eject all (`start_s` 0.35–0.40). Live rounds return to the reserve, with no loss | |
| Open | – | Insert × capacity (`per_round_s` 0.26) → Close (`end_s` 0.22–0.25) | |
| Insert | fire | commit rule → Close → fire with a partial cylinder | |

- Swingside full reload: 0.35 + 6 × 0.26 + 0.22 = **2.13 s**. With the loading block: 0.35 + 0.6 + 0.22 = 1.17 s (the block must be refilled out of combat; this is automatic when holstered for 6 s).

### D.4 Semi-auto pistol (Ostrander M93, a rare 1893 import)

- Ready → fire → next shot after `min_shot_interval_s` 0.12 (trigger reset). Holding fire does **not** repeat (semi-auto).
- Reload: magazine swap. Tactical (round chambered) 1.45 s and capacity +1. Empty 1.70 s (includes cycling the toggle). Commit point at 60%: cancelling before it keeps the old magazine.
- Jam: 0.4% per shot at condition 100, linear to 4% at condition 30. Clear with a reload tap (0.7 s). It is the only gun that can jam above condition 30. That is the price of the future.

### D.5 Lever action (Brassback '66, '73 rifle and carbine, Front-Loader, '86, '92, Buttstock Repeater, '87 Scattergun)

| From | Input | To | Time |
|---|---|---|---|
| Ready (chambered) | fire | shot → NeedsCycle | 0 |
| NeedsCycle | auto (default) | Cycling (lever throw) | `cycle_s` ('92 0.27, '73 0.32, '86 0.38, '87 0.42) |
| NeedsCycle | `auto_cycle` off: next fire press | Cycling | |
| Cycling | fire pressed | buffered, fires on completion | |
| Ready | reload, tube not full | ReloadStart (roll the gun to the gate) | `start_s` 0.25–0.32 |
| ReloadStart | – | Insert loop (`per_round_s` 0.34–0.48) | |
| Insert | fire / ADS-fire | commit rule → ReloadEnd (`end_s` 0.20–0.28), then Cycling if the chamber is empty | |
| Insert | tube full or reserve empty | ReloadEnd (+ cycle if needed) | |

- **The lever throw does not drop the sights.** In first person the viewmodel dips by at most 1.5° and returns. The camera and aim are untouched. You stay on target between shots. This is the single most important handling rule for repeaters.
- Front-Loader (Henry, `tube_front`): `start_s` 0.55 (rotate the sleeve), `per_round_s` 0.24, `end_s` 0.45, **always paid** on interrupt. Hot barrel: 10 shots within 8 s gives sway ×1.3 until 3 s of rest.
- Buttstock Repeater (Spencer): cycle = lever 0.30 s + hammer 0.18 s, as two sub-states. Holding fire auto-cocks. Reload with a preloaded tube swaps the whole tube (`full_s` 1.4 s). Otherwise rounds go into the tube one by one. Spare tubes (2, or 5 with the tube box) refill automatically after 6 s holstered out of combat.
- Examples: '73 tube from empty, 15 rounds = 0.30 + 15 × 0.38 + 0.25 + 0.32 = 6.57 s. In play you top up 3–5 rounds: about 1.5–2.5 s, and you can shoot at any round boundary.

### D.6 Pump (Thackeray '93 Slide Scattergun)

As in D.5, with "pump" in place of "lever". `cycle_s` 0.36. **Slam-fire:** if fire is held through the pump, the gun fires on slide close (spread +0.5°). Reload per shell 0.45 s.

### D.7 Bolt action (Thackeray Bolt Repeater, Nordvik Side-Gate)

| From | Input | To | Time |
|---|---|---|---|
| Ready | fire | shot → NeedsCycle | |
| NeedsCycle | **fire released** (default `bolt_cycle = on_release`), or immediately if set to `auto` | Cycling | `cycle_s` 0.50 (Nordvik), 0.60 (Hotchkiss) |
| Cycling | – | Ready; a buffered fire shoots | |
| Ready | reload | ReloadStart 0.30 → Insert (Nordvik side gate 0.34, Hotchkiss through the action 0.45) → End 0.25 + cycle if needed | |
| Ready | alt-reload (Nordvik) | toggle the magazine cut-off (0.2 s). When on, the magazine is held in reserve and each shot is single-loaded (0.45 s) | |

- "Cycle on release" lets the player hold the trigger to watch the hit through the sights, then cycle. ADS and the scope are kept during the bolt throw.

### D.8 Break action (Coach Gun, Best Grade, Goose Gun, Express Double Rifle, Pocket Persuader, Parcel Gun, Signal Pistol)

| From | Input | To | Time |
|---|---|---|---|
| Ready | fire | fire barrel 1; the next fire press fires barrel 2 (`min_shot_interval_s` 0.12) | |
| Ready (Coach Gun) | alt-fire | both barrels at once (kick ×1.8, pellets ×2) | |
| any, external hammers | – | each barrel needs cocking (0.12 s). Auto when fire is held. Done during the close | |
| Ready | reload | Open (`start_s` 0.28–0.40; ejectors throw the empties) → for each spent barrel: pluck (`per_spent_extra_s` 0.18 without ejectors) → Insert (0.30–0.35) → Close (`end_s` 0.18–0.25) | |
| Open | fire | Close immediately with whatever is loaded (pays `end_s`), then fire | |

- Coach Gun, both spent: 0.30 + 2 × (0.18 + 0.32) + 0.22 = **1.52 s**. Best Grade with ejectors: 0.28 + 2 × 0.30 + 0.18 = **1.06 s**. Express Double Rifle: 0.30 + 2 × 0.40 + 0.22 = **1.32 s**; its barrels converge at 75 m. Sawn-off barrels move a break-action shotgun into the sidearm slot (one-handed).

### D.9 Single-shot block actions: rolling, falling, trapdoor (Trapdoor, Rolling Block, Sparrow .22, Hide Rifle, Creedmoor)

The shot leaves the weapon `Spent`. The reload is the cycle.

| Step | Trapdoor | Rolling Block | Hide Rifle (falling block) | Creedmoor |
|---|---|---|---|---|
| Open (`start_s`) | 0.32 (includes extraction) | 0.28 (thumb back and roll) | 0.35 (lever down) | 0.32 |
| Insert (`per_round_s`) | 0.40 | 0.36 | 0.45 | 0.45 |
| Close (`end_s`) | 0.22 | 0.20 | 0.25 | 0.22 |
| Cock (`cock_s`) | 0.20 | 0 (in the open) | 0.25 | 0 |
| **Total** | **1.14 s** | **0.84 s** | **1.30 s** | **0.99 s** |

- Fire pressed while `Spent` with `auto_reload_on_empty` on starts the sequence; holding fire fires as soon as it is ready.
- Every step persists. If you swap away mid-sequence, the breech stays open and the next reload resumes at the next step.
- Set trigger (upgrade): after the hammer is cocked, an extra 0.15 s "set" step runs automatically if ADS is held, giving the precision bonus.

### D.10 Muzzleloader (Pomfrey Hexbore)

Phases (each persists across swaps): `powder` 2.5 s → `bullet` 2.0 s → `ram` 2.8 s → `cap` 1.2 s; plus `start_s` 0.3 and `end_s` 0.3. Total **9.1 s**. It cannot be reloaded mounted or while moving faster than a walk. Releasing reload pauses at the current phase boundary. The design intent is one perfect shot, then the sidearm.

### D.11 Bows (Self Bow, Archery Society Longbow)

| State | Input | Next | Notes |
|---|---|---|---|
| Nocked | hold fire | Drawing | Move speed ×0.6 (×0.5 longbow) |
| Drawing | progress `f` rises over `draw_full_s` (0.55 / 0.75) | Full at f = 1 | |
| Full | held up to `hold_stable_s` (2.5 / 3.5) | then shake: sway × (1 + 2 × ramp) over `hold_shake_ramp_s` 1.5 | |
| Drawing/Full | release fire | arrow at `v = v_max × (0.35 + 0.65 f)` → Nocking `per_round_s` (0.45 / 0.50) | Release before `quick_release_threshold_s` gives f ≤ 0.45 |
| Drawing/Full | alt-fire | let down (0.2 s) → Nocked | |

- Longbow "club form": releasing within 0.15 s after reaching full draw gives spread ×0.5 and Nerve +5 on a hit.
- Arrows are retrievable (`retrievable_chance` per arrow type) by walking over them.

### D.12 Thrown weapons (knife, hatchet, blasting stick, firebomb)

| State | Input | Next | Time |
|---|---|---|---|
| Ready | hold fire | Windup: `f` 0 → 1 over `windup_full_s` (0.45–0.6). Arc preview drawn (dotted, ballistic, includes drag) | min `windup_min_s` |
| Windup | release | throw at `v × (v_min_frac + (1 − v_min_frac) f)` → Recover 0.35 s → Next item 0.40 s; auto-switch to the previous weapon if none remain | |
| Windup | alt-fire | cancel (pinch out the fuse: comic yelp) | 0.2 |

- Blasting stick: the fuse lights at the start of the windup (3.5 s). It sputters loudly at 1.0 s left. If it explodes in hand, see C.6. The fuse keeps burning after the throw (cooking is a skill). Blast: 220 damage at the centre, linear falloff to 0 at 4.5 m, pellet-like debris is not simulated.
- Hatchet doubles as a melee weapon when held (`melee_capable`).

### D.13 Melee (Skinning Knife, Silver-Topped Cane, Camp Skillet)

Gunplay owns every melee number, fists included (BRIEF 10). Until a `fists` entry exists in `weapons.json`, the fist values in `data/systems/player.json` `melee` are gunplay-owned provisional values (guard blocks 70%, the same as the block below); systems keeps only the crime, Cover and Decency hooks (`design/systems.md` 2.4).

Light and heavy attacks with windup, active and recover times from the data. Hit test: a swept box along the weapon arc during the active frames. Light attacks chain (3 maximum). Block: hold ADS (reduces melee damage taken ×0.3; no effect on bullets, except the skillet's `deflects_bullet_front`: a frontal bullet hit on the raised skillet is stopped, with a CLANG, which is the comedy). Cane heavy: 60% disarm chance, flicks hats. A quick-melee key works with any weapon: weapon-butt strike, 25 damage, 0.45 s total, cancels reloads.

### D.14 Lasso (Big Lonesome Lariat)

| State | Input | Next |
|---|---|---|
| Ready | hold fire | Twirl (windup 0.25 s, can be held). The target nearest the reticle within the 8° cone and 14 m is highlighted |
| Twirl | release | Throw: a loop projectile at 18 m/s. Catch if it passes within 0.6 m of the target's torso, hat or held weapon |
| Throw | miss | Recover 0.7 s |
| Roped | hold fire | Tension: a human is pulled off their feet after 0.6 s; a rider is dismounted |
| Roped | interact near the target | Hogtie (2.2 s) |
| Roped | alt-fire | Release |
| Roped | anyone shoots the rope | Rope cut → Ready |

Special catches: a hat (it snatches the hat back to the player) or a held weapon (yanked away: disarm). Target break-free time is 4.0 s base (systems or AI may scale it).

### D.15 Crank gun (Crankworth Battery Gun, emplaced)

| State | Input | Next | Time |
|---|---|---|---|
| Unmanned | interact | Mounting | 0.8 s |
| Idle | hold fire | Spinning: rate ramps 0 → 7 rounds/s over `spinup_s` 0.8 | |
| Spinning | fire tapped at ≥ 4 Hz (within a 0.6 s window) | Drumming: 10 rounds/s, heat ×1 per shot as normal | |
| Spinning | release | Spindown: rate decays to 0 over 0.5 s (shots continue) | |
| any | heat ≥ 100 (+1.6 per shot, −8/s) | Jammed 3.0 s | |
| any | hopper empty (40) | Reloading 3.5 s (fresh strip) | |
| any | dismount | 0.3 s, instant control | |

Traverse is limited to 90°/s yaw, with pitch from −15° to +25°. Spread is 0.35° plus bloom (to 0.6°). Each shot spawns smoke at ×0.6 of a rifle shot, so a long burst blinds the gunner (intended). Rates of 420 and 600 rpm are within reported hand-cranked figures.

---

## E. Recoil, spread, sway, movement

### E.1 Recoil

Derived kick (regenerate the data if inputs change):

```
impulse_Ns = m_proj * v0 + m_charge * v0 * gas_factor        (gas_factor: black powder 1.5, smokeless 1.75)
kick_pitch_deg = K_hold * impulse_Ns / weight_kg              (K_hold: one-handed 1.15, shouldered 1.7)
kick_yaw_deg   = 0.25 * kick_pitch_deg                        (random uniform in [-1, 1] times this)
```

Examples: Arbiter 6.0°, '73 rifle 2.5°, Trapdoor 5.9°, Coach Gun 7.2°, Goose Gun 9.1°.

Per shot:

```
dPitch = kick_pitch * M_ads * M_stance * M_mount * M_dual * M_ammo * M_upgrades
dYaw   = kick_yaw * U(-1, 1)
residual += (1 - recovery_frac) * (dPitch, dYaw)   -> added permanently to the player's aim (the player pulls down to compensate)
transient += recovery_frac * (dPitch, dYaw)        -> critically damped spring back to 0, omega = 3 / recovery_time_s
```

- `M_ads`: long guns 0.8 (shouldered), one-handed guns 0.85 (two-hand hold); hip 1.0. `M_stance`: crouch 0.85. `M_mount`: 1.1. `M_dual`: 1.2.
- **The player's input is never fought.** Downward mouse or stick input while the transient decays is applied normally. The spring acts only on the transient offset.
- The viewmodel's visual kick (`weapon_visual_kick_m` back plus a rotation of 1.5 × kick) is separate and faster (0.08 s). It is purely visual.

### E.2 Spread (cone half-angle)

```
sigma = lerp(hip_deg, ads_deg, ease(a)) * M_move * M_stance * M_condition * M_ammo * M_upgrades * M_mounted
        + bloom + adds (da_spread_add, fan_spread_deg while fanning, slam-fire 0.5, wet grips)
bloom += bloom_per_shot_deg  (cap bloom_max_deg);  after 0.08 s, bloom -= bloom_decay_dps * dt
```

Direction sampling: angle `phi = 2π u1`, radius `r = |u2 + u3 − 1|` (centre-weighted) for bullets, `r = sqrt(u2)` (uniform disk) for pellets. Rotate the aim by `sigma × r` around the axis at `phi`. Pellet patterns use `pellet_spread_deg` as the cone, multiplied by choke and barrel upgrades; the bullet-style `sigma` offsets the whole pattern's centre.

Movement multipliers:

| State | Hip | ADS |
|---|---|---|
| standing | 1.0 | 1.0 |
| crouched | 0.85 | 0.8 |
| walking (≤ 1.5 m/s) | 1.3 | 1.15 |
| running (≤ 5 m/s) | 1.9 | 1.45 |
| sprinting | cannot fire (sprint_to_fire) | |
| airborne | 3.0 | 2.5 |
| landing (0.3 s) | 1.5 | 1.3 |

### E.3 Sway (ADS only)

```
offset(t) = A * ( sin(2π t / T), 0.5 * sin(4π t / T + 0.7) )     // figure-eight, in degrees
A = ads_amp_deg * M_stance(crouch 0.7) * M_fatigue * M_stamina * M_suppressed * M_upgrades * M_mounted
M_stamina    = 1 + 1.5 * (1 - stamina)        // stamina 0..1 from the movement/systems owner; 1.0 if absent
M_suppressed = 1.15 while the player is fully suppressed (below)
```

- **Player suppression:** each enemy projectile passing within 1.5 m adds 0.25 (decay 0.5/s, cap 1). At 1.0 the player gets a light edge vignette and sway ×1.15 for 1.5 s. Suppression never blocks input, moves the aim or forces an animation.

- Sway moves the actual aim point (bullets follow the reticle). It is honest and visible.
- Fatigue (long guns only): after 4 s continuous ADS, A grows to ×1.5 over 3 s. It resets after 1 s out of ADS.
- **Steady breath:** press sprint (or L3) while ADS for A ×0.2 for up to 4 s. The breath meter is gunplay-local (4 s, refills at 1 s per 1 s out of steady). After exhaustion, A ×1.3 for 2 s.

### E.4 First person versus third person

- **Identical:** spread, sway, bloom, recoil aim offset, ballistics, timings and assist.
- Only cosmetic camera shake (FOV punch and trauma shake) is scaled by `tp_camera_kick_mult` 0.6 in third person.
- FOV (vertical): first-person hip 60° default (range 50–75); ADS irons 48° (pistols 52°); scopes `hip_vfov / magnification`. Third-person hip 60°, ADS 48°.

### E.5 Hip fire versus aimed

Hip fire is a real tool at under 10 m: pistol hip spread 0.9° means a 16 cm radius at 10 m. Rifles are punished at the hip (1.6–1.8°). Shotguns barely care (1.2–1.3° plus the pattern). Fanning is hip-only.

### E.6 Third-person aim rules

- Camera: over the shoulder, offset (right 0.45, up 0.25, back 1.6) m; ADS (right 0.55, up 0.2, back 0.9). Shoulder swap with its own key (0.15 s lerp).
- Aim point `P` = first hit of the camera ray (ignoring the player and anything closer than the player's head plane), or 1500 m along the ray.
- Shot origin = the **eye-line origin**: the character's eye position + 0.15 m toward the weapon side. Direction = `normalize(P − origin)`. This removes most muzzle-versus-camera parallax.
- Each frame, cast origin → P for the first 2 m. If it is obstructed, the reticle switches to the **blocked** glyph. Shots hit the obstruction honestly.
- Tracers and VFX start at the visual muzzle and converge on the true path within 5 m.

### E.7 From horseback (the horse agent owns riding; gunplay only specifies these)

| Gait | Spread hip / ADS | Bob amplitude (deg, vertical) |
|---|---|---|
| standing | 1.0 / 1.0 | 0 |
| walk | 1.2 / 1.15 | 0.3 |
| trot | 1.8 / 1.6 | 0.8 |
| canter | 2.2 / 1.9 | 0.6 |
| gallop | 2.8 / 2.3 | 1.0 |

- **Input contract (settled, DECISIONS D27):** the horse module emits every tick `gait`, `mount_sway` (0..1, already including yaw rate, Steady Deck and airborne), `stride_phase` (0..1), `stride_hz` and `suspension` (`design/horses.md` b.9). Gunplay derives its multipliers from `mount_sway`, not from the gait name: hip spread × (1 + 4.0 × mount_sway), ADS spread × (1 + 2.9 × mount_sway), bob amplitude 2.2 × mount_sway degrees. These reproduce the table above at canter and gallop; walk becomes 1.4 / 1.3 and trot, the bounciest gait, 3.2 / 2.6. The table is kept as the reference at those sway values.
- Bob is applied at `stride_hz`; the stride apex is where `stride_phase` is 0.25 or 0.75 (vertical velocity near zero).
- **Top of the stride:** a shot fired while the bob's vertical velocity is within 20% of zero gets spread ×0.6. The reticle gives a subtle pulse at each stride apex. This is a learnable rhythm skill, original to us.
- Fire arcs relative to the horse's heading: one-handed ±170°, two-handed ±135°. Outside the arc the reticle shows the blocked glyph and the character twists to the limit.
- Reloads allowed mounted unless `mounted.reload_allowed` is false (Hexbore). Weapons with `mounted.allowed: false` (Longbow, Battery Gun) cannot be drawn while mounted.
- Kick ×1.1. Upgrade `mounted_spread_mult` applies on top.
- Event out: `gunplay.shot_fired { pos, noise_radius_m, weapon_category, impulse_Ns }` so the horse agent can apply bravery or spook.

### E.8 Dual wielding

- Only weapons with `dual_wield: true` (one-handed sidearms, no shoulder stock). Draw both: 0.45 s.
- Fire = right hand, alt-fire = left hand (KB+M: LMB / RMB; pad: RT / LT). ADS is replaced by **focus**: FOV −10% and spread ×0.8; no sights.
- Spread: hip ×1.5. Kick ×1.2 per gun, alternating. No fanning.
- Reload: both guns in sequence (left first). Interruptible between guns and at round boundaries.

---

## F. The Gilded Hour (slow-motion focus)

**Fiction.** Cornelius was raised never to hurry: "A Harrowgate is never late; the world is early." Under pressure, the trust-fund boy's breeding kicks in, the world slows and the colours go warm and golden. He keeps a heirloom pocket watch, and its tick replaces the heartbeat.

**The twists:**
1. **Nerve refills from style and luxury, not killing.** (Nerve is the systems pool the Hour spends: `design/systems.md` 2.1.)
2. **The Tick:** the watch ticks in real time. A shot fired on the tick has zero bloom and zero kick, and consecutive on-tick hits build a **chain** with escalating trick rewards. The Hour helps you aim; it never aims for you.
3. **"On the Account":** when Nerve runs out, he can keep going by charging the family account (the same On the Account as `design/systems.md` 7.2).

Each tier is a little piece of privilege leaking out, which feeds the Cover system.

### F.1 Core rules (tier 1, available from chapter 1)

| Rule | Value |
|---|---|
| Activate / exit | Toggle key. Minimum 35 Nerve to enter. Re-entry cooldown 1.5 s after exit |
| World time scale | By difficulty preset: Greenhorn 0.30, Hand 0.40, Old Hand 0.55, Purist 0.70 (player may override 0.30–0.70). Applies to all NPCs, projectiles, physics, smoke and animals |
| Player weapon state machine and ADS | Real dt × `min(1, 1.8 × world_scale)` (0.72 on Hand). Relative to the world the player is about 1.8× faster, without being superhuman |
| Player locomotion | Real dt × `min(1, 1.25 × world_scale)` |
| Camera and aim input | Unscaled real time. Gamepad max turn rate ×0.8 |
| Drain | `12 × (1 + 0.15 × t_active)` Nerve per real second, plus 4 Nerve per shot fired |
| Nerve cap | Systems owns the pool: base 100, raised to 150 only by the Cool Head habit (`design/systems.md` 2.1, 15.1). Tiers do not raise it |
| Duration at full meter (no shots) | about 5.7 s real time |
| Projectiles | Integrate in world time (B.1), so the player's bullets fly slowly and drop as usual. **All live projectiles, the player's and enemies', are drawn as golden streaks.** You can watch your round fall and correct the next shot: the ballistics are the feature |
| No target marking | Every shot is aimed and fired by the player. No queues, no auto-fire, no bullet bending |
| Enemy AI | Continues at world speed. Accuracy is not reduced. They still take cover |

### F.1a The Tick (rhythm and chain)

| Value | Number |
|---|---|
| Tick interval (real time) | 0.60 s at chain 0, tightening 0.04 s per chain step to 0.40 s at chain 5+ |
| On-tick window | ±110 ms (±150 ms on Greenhorn) around each tick |
| On-tick shot | zero bloom and zero kick for that shot |
| Chain | +1 per on-tick **hit**. A miss or an off-tick shot resets the chain to 0 but does not end the Hour |
| Chain cap | 6 |

| Chain | Reward |
|---|---|
| 1–2 | Zero bloom and kick on the tick (above) |
| 3 | Comedy weak-point hits (hat, hand or weapon, belt buckle, rope) always trigger their full trick effect (C.6) and cost morale ×1.5 |
| 4 | Nerve rewards from F.2 are doubled for the rest of the activation |
| 6 | **Grand Finale:** the next comedy weak-point hit stuns every enemy within 6 m for 1.2 s (cowed by the trick; morale −30). The chain then resets |

The skill ceiling is matching the tick while tracking a moving target. The floor is simple: the tick is audible (the watch), visible as a thin ring pulse on the reticle, and felt as a 15 ms weak rumble. Each cue can be toggled separately (J.8).

### F.2 Refilling Nerve

Gunplay owns the amounts for combat-style events below; systems owns the pool, the passive trickle,
the consumable and luxury refills, and a cap of +30 per 10 s on the sum of these events
(`data/systems/player.json` `nerve`). Upgrade keys `poise_gain_mult` and `trick_shot_poise_mult` in
`upgrades.json` are legacy names for Nerve multipliers (ids are never renamed).

| Source | Nerve |
|---|---|
| Head shot | +6 |
| Hat shot off | +10 |
| Disarm (hand or weapon) | +10 |
| Belt buckle | +12 |
| Rope cut | +15 |
| Ricochet kill | +15 |
| Nonlethal takedown (salt, wax, blunt, cane, skillet, lasso-hogtie) | +8 |
| Plain kill | 0 |
| Passive, coffee, cigars, fine meal, brandy, hot bath, clean outfit | systems' table (`design/systems.md` 2.1): passive 0.4/s up to 40, which always covers the 35 needed to enter |

### F.3 Tiers (unlocked by story flags, proposals for the story agent)

| Tier | Name | Effect | Proposed unlock |
|---|---|---|---|
| 1 | Composure | Core rules and the Tick | Chapter 1 |
| 2 | Good Posture | During the Hour: sway ×0.3, transient recoil recovery ×2 speed, kick ×0.8 on off-tick shots | First hot bath (Last Resort) |
| 3 | The Valet | The first reload in each activation is done instantly by a remembered Mr. Pomfrey (story `chr_pomfrey`, Cash's valet when he was twelve): a translucent white glove loads the gun in 0.2 s, then fades | A Cover beat in which a servant recognises him |
| 4 | Discerning Eye | Each enemy shows one gilded **tell** (gun hand, hat brim, belt buckle or spur) that moves to another tell every 1.5 s. Hitting the current tell on the tick counts as chain +2. Nerve rewards from tells ×1.5 | Visit to Harrowgate Hall |
| 5 | On the Account | At 0 Nerve you may keep the Hour running by charging the family account (not the wallet): $2/s, doubling every 2 s (cap $64/s). Coins visibly spill from his pocket. It is an On the Account charge (`design/systems.md` 7.2): the total adds to `fortune_drawn`, 1 ledger mark per activation, Trail +20 + 1 per $10, and a Major `money` Cover deed on any gang member within 30 m with line of sight | Story flag `global.on_the_account` (story picks the beat; default: start of Chapter 6) |

### F.4 Keeping it fun, not an auto-win

1. Drain accelerates with time and with each shot, so short bursts are the efficient use.
2. Kills do not pay. Only trick shots and nonlethal style do, which pushes players toward the comedy.
3. Ballistics stay real: long shots in the Hour still need lead and holdover. The Tick rewards timing, not lock-on.
4. Enemies keep their accuracy. On Old Hand and Purist, the slowdown is mild (0.55 and 0.70), so the Hour becomes mostly a rhythm-and-precision tool.
5. Disabled in duels, which have their own short slow phase (K.11).

### F.5 Presentation

- Visual: warm golden grade (multiply by #FFE2A8 at 35%), vignette 0.25, floating dust motes. Golden projectile streaks, 0.6 m long, additive. Gilded tells (tier 4) are a 2-pixel gold outline on the block.
- Audio: world sounds through lowpass 900 Hz and pitch × world_scale^0.5 (playbackRate). The pocket-watch tick (the rhythm cue) is a 3 ms noise click bandpassed at 4 kHz plus a 2.2 kHz sine ping decaying over 60 ms. A chain step adds a rising chime (sine at 880 Hz × 1.122^chain, 80 ms). On entry, a reverse cymbal swell (filtered noise, 0.4 s rise). On exit, a coin "ting" (two sine partials at 2.9 and 4.3 kHz, decaying over 0.5 s).

### F.6 Why this design (merged with the project doc's slow-motion proposal)

The project doc proposed a mild slowdown with a heartbeat rhythm, on-beat shots with no bloom or kick, moving "tell" blocks and chain rewards. We kept **one** ability under our name, the Gilded Hour.
- From it we adopted the **rhythm, chain and moving-tell mechanics** (as the Tick and the tier-4 tells) and the **difficulty-scaled time scale**. Together they turn slow motion into a skill and remove the "slow-mo crutch" problem better than drain rules alone.
- We kept from our design the **premise-specific twists**: style and luxury refill, the Valet and On the Account. That doc's heartbeat and kill-based refill had no connection to the rich-kid premise. Its rhythm now runs on his heirloom watch (the christening pocket watch of `ch1_overdressed`; if he sells it he still hears it, out of habit).
- Naming (BRIEF 10): the pool is **Nerve** (systems owns it); the ability is **The Gilded Hour**. This doc formerly called the pool "Nerve".
- We rejected its chain-4 reward (a shot that ricochets toward the nearest enemy) because it bends projectiles and breaks the honest-ballistics rule.

---

## G. Aim assist (gamepad) and mouse rules

### G.1 Stick processing

- Radial deadzone inner 0.10 (user range 0.03–0.25), outer 0.97. Rescale to [0, 1].
- Response curve `out = in^γ`, γ = 2.0 (user 1.0–3.0).
- Max yaw rate: hip 300°/s, ADS 300 × (ADS-to-hip focal ratio, G.3); pitch = 0.65 × yaw.
- Turn boost (hip only): after 0.20 s above 0.95 deflection, the yaw rate ramps to ×1.6 over 0.25 s.

### G.2 Assist components (gamepad only, automatic by last-used device)

Valid targets are hostile, alive, not surrendered or downed, within `max_assist_range_m` of the current weapon, and visible (LOS ray every 3rd frame, cached). Riders are targeted; their horses are not. The assist bubble is centred on the torso, plus a second bubble on the head with 0.6× radius.

| Component | Rule | Values |
|---|---|---|
| Bubble | Angular radius `β = clamp(atan(0.5 m / d), 0.6°, 4.0°)` | |
| Friction (slowdown) | While the reticle is inside the bubble, stick rate × f, lerped from `f_centre` at the centre to 1.0 at the edge | `f_centre` hip 0.60, ADS 0.45 |
| Adhesion (rotational follow) | Only while the stick deflection is > 0.1 or the player is moving: add α × the target's angular velocity relative to the camera; capped | α hip 0.35, ADS 0.50; cap 30°/s |
| ADS settle (Relaxed preset only) | On ADS entry, if a target is within the cone (pistol 6°, rifle 5°, long or scoped 3°; none beyond 150 m for scopes of 4x or more), rotate toward the torso over `ads_in_s` by at most 65% of the gap | Cooldown 1.0 s; ignored if ADS was released less than 0.3 s ago (no ADS-spam) |
| Bullet magnetism | **None.** Projectiles are honest | |

Presets (separate from difficulty; difficulty only sets the default preset):

| Preset | Friction `f_centre` hip / ADS | Adhesion α hip / ADS | ADS settle |
|---|---|---|---|
| Off | 1.0 / 1.0 | 0 / 0 | no |
| Precision | 0.80 / 0.72 | 0 / 0 | no |
| **Standard** (default) | 0.60 / 0.45 | 0.35 / 0.50 | **no** |
| Relaxed (accessibility) | 0.45 / 0.35 | 0.45 / 0.60 | yes, cone 8° |

The Standard preset has **no snap of any kind**. The genre's most criticised assist behaviour is snap-to-target, and friction plus adhesion is enough with honest projectiles. Assist turns off within 0.5 s of continuous mouse input.

### G.3 Mouse

- Pointer Lock with `{ unadjustedMovement: true }` where supported (raw input, no OS acceleration). Otherwise fall back to a standard lock and show a note to disable OS acceleration.
- No smoothing and no acceleration. Sum all `pointermove` deltas received before the frame and apply them at frame start (the same frame as the fire input).
- Sensitivity: `deg_per_count = sens × 0.01` (default sens 2.5). The options screen shows cm/360 for a user-entered DPI.
- ADS and scope scaling uses focal-length matching by default:

```
m = tan(vfov_ads / 2) / tan(vfov_hip / 2)  * user_ads_multiplier(default 1.0)
```

  Alternative option, matching 75% of the screen height: `m = atan(0.75 tan(vfov_ads/2)) / atan(0.75 tan(vfov_hip/2))`.
- Invert Y per device. Gamepad and mouse settings are independent.

---

## H. Upgrades and customisation

### H.1 Slots and what they change

One component per slot. The slots offered per weapon are in `upgrade_slots`; compatibility is by weapon `tags` (L.4).

| Slot | Main stats touched | Examples (upgrades.json) |
|---|---|---|
| barrel | muzzle velocity, ADS spread, draw/ADS time, weight, mounted spread; for shotguns, the choke pattern | Cut-down, Extended, Heavy Octagon, Sawn-Off (moves to the sidearm slot), Full Choke, Cylinder Bore |
| rifling | ADS spread, condition wear | Lapped Bore, Gain-Twist, Segmental |
| sights | ADS spread, ADS time, zero adjustability, magnification, glint | Fine Gold Bead, Express Leaves, Vernier Tang, Globe + Level, Tube Scope 4x (slides forward each shot: +0.25 s pull-back), Fixed 8x; Bow Sight Pin |
| stock | kick, recovery, ADS spread, draw time, handedness, reload start | Shoulder Stock (pistols with `stock_lug`), Cheekpiece, Rubber Butt Pad, Saddle-Cut (lever to sidearm slot), Cartridge Cuff |
| grip | kick, recovery, wet penalty, draw, intimidation, cover risk | Hard Rubber, Bird's-Head, Stag, Ivory, Mother-of-Pearl, Checkered Wrist, Suede Bow Grip |
| action | cycle, reload, hip spread, DA interval, fan interval, wear | Action Job, Light Trigger, Short-Stroke Lever, Fanning Spur, Ejectors, Set Trigger, Polished Bolt, Waxed String (bows) |
| magazine | capacity, reload method | Full-Length Tube (+3), Loading Block, Spare Cylinder, Tube Box, Magazine Pouch |
| finish | condition wear, glint (how far AI spot you in sun), intimidation, cover risk | Blued, Nickel, Case-Hardened, Browned, Gold Wash |
| engraving | intimidation, resale, cover risk, Nerve gain | Scroll, Frontier Scene, Gold Inlay, A Certain Family Crest, Nickname |
| wrap | wet penalty, draw, Nerve | Rawhide, Laced Leather, Silk Ribbon, Lucky Bandana |

`intimidation_add` feeds the systems agent's surrender and standoff chances. `cover_risk_add` feeds Cover: fancy guns are a tell. This is how cosmetics become decisions.

### H.2 Stacking and clamps

Multipliers multiply across slots, `_add` values add, and other keys set or enable.

**Tune budget.** Every weapon has **10 Tune points** (`tune_budget_per_weapon`). Each part costs `tune_cost` 0–4: finishes and engravings 0 (their trade-off is Cover risk and glint, not stats); tier-1 parts 1; tier-2 parts 2; tier-3 parts and big reworks (scopes, ejectors, short-stroke lever, loading block, spare cylinder) 3; legendary parts and the 8x scope 4. A part with no stat downside still costs Tune, and Tune is its downside: you cannot fit every good thing.

**Clamps** (applied to the product of all part multipliers; ammo and situational multipliers apply afterward):

| Stat | Clamp |
|---|---|
| any `*_mult` by default | [0.6, 1.4] (±40%) |
| `ads_time_mult` | up to 2.5 (scopes) |
| `draw_time_mult` | up to 1.6 (shoulder stocks) |
| `cycle_time_mult` | floor 0.8 (rate of fire at most +25%) |
| `kick_mult` | floor 0.5 |
| reload per round (absolute) | floor 0.30 s |
| ADS time (absolute) | floor 0.08 s |
| legendary parts | at most 1 per weapon |

### H.3 Depth without spreadsheet busywork

1. **Every part is a named trade-off** (`tradeoff` tag such as "handling_over_range" or "precision_over_speed"), shown as a plain sentence ("Quicker to draw, less accurate"). At most 3 numbers are shown, with the full sheet on a toggle.
2. **Test-fire before buying.** Every gunsmith has a back range. Fit any part and fire 6 free shots at a target that overlays your previous group as a ghost. Depth is felt, not read.
3. **Buy once per model.** A purchased part unlocks for every copy of that weapon model you own.
4. **Three saved builds per weapon** (e.g. "Saddle", "Long", "Party"), swapped free at any gunsmith or camp.
5. **No random rolls, rarities or +1% ladders.** Tiers within a slot are mostly sidegrades. Parts without stat downsides are small (5–10%) and pay in Tune.
6. **Free refits.** Removing and refitting owned parts is free at any gunsmith or camp workbench, so experimenting is cheap.
7. **Mastery unlocks, never raw stats.** Per weapon model, levels 1–10. XP: 1 per hit, 5 per kill, 10 per head shot or comedy weak point; XP to reach level n = `100 × n^1.5` (level 3 ≈ 520 XP, level 5 ≈ 1,120, level 10 ≈ 3,160). Mastery unlocks part blueprints for that gun (tier-3 parts need mastery 3), engravings (Nickname at 5) and cosmetic finishes, but never adds stats.
8. **Visible on the blocky model.** Every part changes the model (a longer barrel is a longer block, a scope is a brass tube, a saddle-cut stock is shorter), so a gun's build is readable on NPCs and in the hero's hands.
9. **Condition is a light touch** (H.5): it matters only when neglected, and one action fixes it.

### H.4 Cost curve

```
cost_usd = cost_usd_base * class_cost_factor[weapon.category]
class_cost_factor: sidearm 0.8, repeater 1.0, rifle 1.0, long_rifle 1.4, shotgun 0.9, bow 0.6, special 1.5, melee 0.5
```

Within a slot, base costs step roughly 1 : 2.4 : 5.5 by tier, for example sights from $3 to $15 to $65. A fully kitted mid-game rifle costs about 1.5–2.5× the rifle's price, which is a meaningful but not punishing sink. The economy agent may apply a global multiplier.

### H.5 Condition and cleaning

- Condition 0–100 per weapon instance.
- Wear per shot: black powder 0.12, smokeless 0.03; × `ammo.wear_mult` × upgrade `condition_wear_mult`; fanning ×1.5.
- Environment: drawn in rain −0.4 per real minute; submersion −10 at once; sandstorm −1 per real minute.
- Effects:
  - ≥ 70: none.
  - 70 → 30: ADS spread ×1.0 → 1.25 and cycle ×1.0 → 1.1 (linear), plus visible grime on the model.
  - < 30: 3% misfire chance per shot (half are hang-fires that go off 0.25 s late).
  - Never a misfire at 30 or above (except the Ostrander's jams, D.4).
- Cleaning: Gun Oil (consumable, $0.25, 5 uses). A 3 s action while holstered and out of combat restores the weapon to 100. A gunsmith cleans everything for $0.50. The camp option auto-cleans all weapons when oil is in stock.
- Cadence: a black-powder repeater reaches 70 after about 250 shots, roughly every 3–5 gunfights.

### H.6 Where upgrades are bought (proposals for the world and systems agents)

| Gunsmith tier | Settlements |
|---|---|
| 1 | Adequate, Humble Pie, Splinter, Crawdad Landing |
| 2 | Pickaxe, Second Thoughts, Last Resort |
| 3 | Grand Terminus (Pomfrey & Dunmore showroom and the Gristmill depot) |
| Black market | Mild Peril: tier-2 stock plus the 7.65 and .30 calibres at 1.5× price, no questions |
| Family armoury | Harrowgate Hall: tier-3 items free, at a large Cover cost |

**Every part has at least two sources** (`sources` in upgrades.json), so no play style is locked out:

| Source | What it gives |
|---|---|
| Gunsmith shop | Tier-1 and tier-2 parts, cleaning oil, standard ammo |
| Gunsmith commission | Tier-2 and tier-3 parts made to order from your materials, ready in 1 in-game day |
| Bounty rewards | One guaranteed part per bounty of 3 stars or more (systems hook); wanted-alive bounties give better parts |
| Loot | Tier-1 parts on defeated elites (10% drop) |
| Legendary finds | Six unique parts (H.6a), from story, treasure and bosses |

**Gunsmith reputation** (settled, DECISIONS D19: **one Territory-wide value**, not per gunsmith, so a player who travels is not penalised; gunplay owns the levels and what they gate; systems owns the money and records the spend). It is earned at 1 rep per $1 spent at any gunsmith, 50–150 per commission, and 25 per faction trophy turned in. In data, `unlock.min_gunsmith_rep` is the **level** (1–5), not the points. Weapon **mastery** (H.3) stays per weapon model and gates blueprints only; systems progression (Habits, Feats) never gates weapon parts.

| Level | Rep (total) | Unlocks |
|---|---|---|
| 1 Customer | 0 | Tier-1 parts, cleaning |
| 2 Regular | 200 | Tier-2 parts, commissions, part trade-in at 50% |
| 3 Friend | 600 | Tier-3 parts (with mastery 3 on that gun) |
| 4 Partner | 1,400 | Special ammo recipes: smokeless, phosphorus |
| 5 Family | 3,000 | One free commission per game week (7 game days) |

Gating fields: `unlock.min_gunsmith_tier` (which towns stock it), `unlock.min_gunsmith_rep`, `unlock.min_mastery`, `unlock.story_flag`.

### H.6a Legendary parts

Each bends one rule, costs 4 Tune, is limited to one per weapon, and has a real downside.

| Part | Fits | Upside | Downside | Source |
|---|---|---|---|---|
| The Seventh Chamber | single-action revolvers with removable cylinders | 7 rounds | Gleams: glint ×1.5, cover_risk +0.3 | Harrowgate Hall armoury |
| Tambourine Hammer | single-action revolvers | Fan interval ×0.7, fan spread ×0.75 | Jingles: enemies hear you within 25 m | Show-off gunslinger boss |
| Star-Iron Toggle | Ostrander M93 | Never jams; wear ×0.5 | Kick ×1.2 | Meteorite in the Hollerhorn Mountains |
| The Convention Gavel Butt-Plate | shotguns with stocks | Quick-melee staggers 1.5 s | Kick ×1.15; move speed ×0.95 while aiming | Pried off the Grand Continental Railway Convention podium |
| Plunkett Regulation Sight, Form 7-B | rifles and carbines | Shows the target's remaining health in quarters | ADS time ×1.15; must be "re-certified" at a gunsmith every 7 in-game days or it stops working | A Plunkett supervisor |
| Thirty-Six Inch Hide-Hunter Barrel | falling-block long rifles | Velocity ×1.08, ADS spread ×0.8 | ADS time ×1.4; cannot be fired mounted | A retired hide hunter's cabin, Big Lonesome |

### H.6b Build archetypes and counters

Example builds that show the system's range. Every one fits the 10-point budget and has a clear counter. NPC elites carry the same builds (K.5).

| Build | Weapon | Parts (Tune) | Total | Plays like | Countered by |
|---|---|---|---|---|---|
| Saloon Sweeper | Bellweather Arbiter | Cut-Down Barrel (2), Fanning Spur (2), Bird's-Head (1), Fine Gold Bead (1), Rawhide Wrap (1) | 7 | Fanning at 0–10 m | Range past 25 m; its own smoke cloud |
| Picket | Vandermeer Hide Rifle | Heavy Octagon (3), Vernier Tang (2), Rubber Butt Pad (1), Set Trigger (2), Lapped Bore (1) | 9 | Overwatch at 150–600 m, no glint (iron sights) | Flankers; smoke; slow reload |
| Doorkicker | Thackeray '93 Slide Scattergun | Cylinder Bore (1), Cartridge Cuff (1), Full-Length Tube (2), Checkered Walnut Wrist (1), Action Job (1) | 6 | Room clearing, slam-fire | Anything past 15 m; fire in the doorway |
| Line Rider | Thackeray '73 Saddle Carbine | Saddle-Cut Stock (2), Short-Stroke Lever (3), Express Leaves (1), Full-Length Tube (2), Laced Leather (1) | 9 | Mounted, mid-range | Condition drain in long fights; hardened rounds through its cover |
| Ghost | Thackeray '66 Brassback | Extended Barrel (2), Fine Bead (1), Browned finish (0), Checkered Wrist (1) + smokeless ammo | 4 | Shoots without a smoke trail | Sound still carries; weak burst damage up close |
| Lawbringer | Gristmill Break-Top No. 3 | Loading Block (3), Hard Rubber (1), Light Trigger (1) + wax ammo | 5 | Nonlethal bounty captures | High-HP bounty hunters; anything past 20 m |

### H.7 Ammo types and crafting

Variants (ammo.json `variants`):

| Variant | Applies to | Effect summary |
|---|---|---|
| standard | bullets | baseline |
| hot_load | pistol calibres, .44-40 | velocity ×1.10, kick ×1.2, wear ×2 |
| express | rifle calibres | velocity ×1.12, mass ×0.82, damage ×1.15, penetration ×0.6, +25% bleed |
| hardened | bullets | penetration ×1.6, damage ×0.9, ricochet ×1.5 |
| match | long-rifle calibres | spread ×0.6, BC ×1.15 |
| buckshot / birdshot / slug | shotguns | 9 (12 for 10-gauge) pellets / 16 small pellets, nonlethal to humans beyond 25 m / single ball, spread ×0.15 |
| rock_salt | shotguns | Nonlethal, big stagger, hat-knock ×2, 35% flee chance |
| smokeless | black-powder revolver and repeater calibres | Guncotton load: smoke ×0.2, no smoke trail, damage ×0.95, velocity ×1.05, wear ×0.6; gunsmith rep 4 |
| wax | revolver calibres (and .44-40) | Wax-and-chalk: nonlethal, velocity ×0.7, damage ×0.5, morale −10 extra |
| phosphorus | shotguns | Ignites hay, wood, cloth; bright trail reveals the shooter; crafting only (rep 4) |
| broadhead / blunt / fire / whistler | arrows | bleed / nonlethal hats / ignite / lure within 30 m |

Ammo is **not** an upgrade slot: it is switched in the field (I.2) and costs no Tune, because swapping rounds mid-fight is part of the moment-to-moment game.

Crafting: a **reloading press** (tool, proposed $12, used at camp) and a **fletching kit** (proposed $4). A batch of 10 cartridges (4 arrows) takes 6 s. Inputs are in `craft_inputs`, materials in `crafting_materials` (the systems agent may merge these into a global item list). Brass is recovered by walking over your own shell piles after a fight: 60% of black-powder brass. Thrown items are crafted at the campfire. Material sources are hooks for the systems and world agents: lead (mines, rail-yard scrap), black powder (store; saltpetre from caves), guncotton (Grand Terminus chemist only), wax and chalk (general store), phosphorus and lamp oil (chemist, mining camps).

### H.8 Balance guardrails and upgrade testing

1. **Simulator.** A `tools/gunplay_buildsim` script (to be written) enumerates every legal build per weapon (Tune ≤ 10, clamps applied). Its simulated shooter fires 10,000 strings per build at 5, 15, 25, 50, 100 and 200 m with aim error matched to playtest accuracy. It computes

   ```
   Power(b) = Σ_r w_r × TTK_stock(r) / TTK_b(r)
   ```

   where `w_r` weights each range by how often fights happen there (telemetry; default 0.25 / 0.25 / 0.2 / 0.15 / 0.1 / 0.05). Flag a build if Power > 1.25, or if it beats a different role's **stock** benchmark inside that benchmark's home range. For example, no revolver build may out-TTK a stock '73 at 60 m, and no repeater build may out-TTK a stock Hide Rifle at 200 m.
2. **Pick-rate review** from playtest telemetry: review a part if its share within its slot is over 50% (act at 65%) or under 8% (rework at 5%). Review a weapon if its share of kills in its role is over 1.5 ÷ n (act at 2 ÷ n, n = weapons in the role).
3. **Five-shot feel test.** A part that cannot be felt within five shots is cut or made louder. Ten testers fire five shots with the stock gun and five with the part, in random order; at least 8 of 10 must name the changed gun. Every part needs a supporting audiovisual cue (for example, Cut-Down Barrel: sharper, higher crack; Short-Stroke Lever: lighter, clickier lever layer; Rubber Butt Pad: softer shoulder thump).
4. **Upgrade playtest metrics:**

| Metric | Target |
|---|---|
| Time to first fitted part | under 45 min of play |
| Players who visit a gunsmith by hour 2 | 80% or more |
| Distinct saved builds per player by hour 10 | 3 or more |
| Players who refit after a lost fight | 25–40% |
| Five-shot feel test pass rate | 100% of shipped parts |
| "I understood what this part does" (survey) | 85% or more agree |
| Most common exact build per weapon | under 15% of players |

---

## I. Loadout, carry, quick-select, ammo economy

### I.1 Carry

| Location | Holds |
|---|---|
| Right hip holster | 1 sidearm (primary) |
| Left hip (cross-draw) | 1 sidearm |
| Sleeve / boot | Pocket Persuader only (concealed) |
| Back sling A, B | 2 long guns, or 1 long gun + 1 bow |
| Belt | 1 melee weapon, the lasso |
| Throwables pouch | up to 3 types: knives ×6, hatchets ×2, blasting sticks ×3, firebombs ×2 (systems may expand) |
| Horse: 2 saddle scabbards | 2 long guns |
| Horse: saddlebags | reserve ammo (3× belt caps), spare parts, oil |

Swap with the horse: within 3 m, hold the long-gun select key for 0.5 s to exchange the selected slung gun with a scabbard gun (1.0 s action). Mounted, long guns draw from the scabbard in 0.6 s.

### I.2 Draw Points (quick-select, original design)

The weapons are where the body carries them. There is no radial wheel and no pause.

| Draw Point | KB+M | Gamepad |
|---|---|---|
| Right hip / left hip sidearm | 1 / 2 | D-pad Right (tap toggles between the two). **Hold Right 0.3 s = draw both (dual wield)** |
| Back long A / B | 3 / 4 | D-pad Up (tap toggles A/B) |
| Throwables | 5 (tap again cycles the type) | D-pad Left (tap again cycles the type) |
| Melee | 6 | D-pad Up hold 0.3 s |
| Lasso | 7 | D-pad Left hold 0.3 s |
| Last weapon | Tab tap (Tab hold = glance) | unbound by default |
| Holster | X (systems: hold 1 s = hands up) | tap the drawn weapon's Draw Point again |
| Ammo type cycle | hold R 0.4 s, then fire or alt-fire to step | hold X 0.4 s, then fire or alt-fire to step |

Bindings are mirrored from the master map, `data/systems/controls.json` (DECISIONS D16); D-pad Down belongs to the horse whistle (tap) and "follow me" (hold); the pocket wheel is LB hold with no weapon drawn.

**Glance:** holding any Draw Point for 0.25 s or more shows a small silhouette of the hero with each item drawn at its body location and the ammo count underneath. The game is not paused; selection is still by tap. The HUD agent owns the visuals; this sets the behaviour.

### I.3 Ammo economy

- Reserve caps on the person (proposed; systems may add bandolier upgrades): pistol cartridges 72, rifle cartridges 60, shotgun shells 30, arrows 24, long-rifle cartridges 30, specials as their box size.
- **Shared calibres are a real strategic choice:** the .44-40 feeds the Frontier '75, the '73 rifle and carbine, and the '92. Players who standardise carry more effective ammo.
- Pickups: defeated enemies drop 30–60% of their loaded rounds and their weapon. Walk over cartridges to collect them automatically; no button.
- Buying: boxes per `price_usd_per_box` and `rounds_per_box`. Saddlebags top up the belt automatically when you mount or touch the horse (1 s).

---

## J. Feedback

### J.1 Hit marker policy: honest hits

- Default: a **reticle pulse** (60 ms dot grow, white for a hit and gold for a kill, nothing on a miss) plus a non-spatial **confirm sound** layered on the world impact sound. Classic markers are an option (off by default) and use shape as well as colour: cross for a body hit, diamond for a head hit, circle for a kill.
- **Target-pose freeze:** the hit NPC's pose holds for 33 ms on a body hit, 50 ms on a head hit, and 60 ms on a kill (90 ms for the .45-110 and .577). Only the target freezes. There is no global hit-stop, because freezing the world would delay the player's next input and fight time-of-flight feedback.
- Every shot gives four kinds of feedback within 50 ms: a sound, a flash, a camera response and (if it hit something within 15 m) an impact.
- Head shot: a woody "tok" (toy-figure identity) instead of the flesh thwack.
- Long-range hits confirm at the moment of impact (time of flight), not at the trigger. The pause before the "tok" at 400 m is the payoff.
- Toy-style impacts: a hit on a figure releases a puff of paint-chip cubes in the clothing colour and a small dark-red dust puff (tone: slapstick, not gore). The engine or art direction may swap the palette.

### J.2 Gunshot audio layers (WebAudio synthesis recipes)

Each shot is assembled from these layers, with parameters scaled by `muzzle_energy_j`, `charge_mass_kg` and propellant:

| # | Layer | Synthesis recipe | Time |
|---|---|---|---|
| 1 | Mechanism pre-click (hammer fall / sear) | 2 ms white-noise burst, bandpass 3.5 kHz Q 4, plus a modal "tink" (sines at 2.1, 3.7, 5.3 kHz, decay 30 ms) | −5 → 0 ms |
| 2 | Crack (transient) | 3 ms white-noise burst, highpass 2 kHz, hard attack, gain 1.0 | 0–4 ms |
| 3 | Body / boom | Sine sweep 140 → 45 Hz exponential over 120 ms (black powder 200 ms), gain ∝ sqrt(E), with soft-clip saturation | 0–200 ms |
| 4 | Bark (mid) | Pink noise bandpass 900 Hz Q 0.8, envelope attack 1 ms, decay 80 ms (pistols brighter at 1.4 kHz) | 0–80 ms |
| 5 | Black-powder "whoomph" | Brown noise lowpass 400 Hz, decay 300 ms (absent for smokeless; smokeless gets a sharper crack +3 dB instead) | 0–300 ms |
| 6 | Tail / environment | Send to a reverb per zone: open prairie = sparse delay taps at 0.25–1.2 s through lowpass 2 kHz (terrain slap); canyon = 3–5 distinct echoes, 0.3–0.9 s apart, each −6 dB; forest = short diffuse (impulse 0.8 s); interior = small room (0.35 s) plus early reflections | 0–2 s |
| 7 | Mechanical post (lever, pump, bolt, cock) | Two noise clicks (bandpass 2.5 kHz and 1.2 kHz) 0.05–0.15 s apart, plus a resonant metal tone (sines at 1.8 and 2.6 kHz, decay 40 ms). The lever gets a third "clack" on closing | per state timing |
| 8 | Shell / casing drop | FM bell (carrier 4.2 kHz, modulator 6.1 kHz, index 2, decay 120 ms) ×2–3 bounces 60–120 ms apart; on dirt, a lowpassed thud instead | +300–600 ms |
| 9 | Supersonic crack (heard downrange; .30-40 and other bullets above 340 m/s near the listener) | N-wave: a 1 ms positive ramp then a negative ramp, highpass 1 kHz, at the closest approach point | at fly-by |
| 10 | Distance version | Beyond 60 m: drop layers 1, 7 and 8; lowpass ∝ 1/distance (20 kHz at 0 m to 1.2 kHz at 800 m); delay = distance / 343 s | |
| 11 | Ricochet whine | Sine 2.5 → 0.9 kHz glide over 0.35 s with a ±40 Hz vibrato at 25 Hz, plus a noise hiss | |
| 12 | Fly-by (subsonic bullets near the player) | Bandpassed noise whoosh with a Doppler pitch glide, 120 ms | |

Impact sounds: flesh = low thwack (sine 180 Hz, 40 ms, plus noise lowpass 1 kHz); head = "tok" (sine 900 Hz plus 1.6 kHz, 25 ms); wood = noise bandpass 600 Hz plus a crackle; metal and steel gong = modal sines (420, 1130, 2210 Hz, decay 1.2 s); stone = spark crack and gravel (highpassed noise grains); water = noise lowpass 700 Hz with a "plop" sine dropping 400 → 150 Hz; glass = granular high noise grains with random pitch 4–9 kHz.

### J.3 Muzzle smoke

- Black powder per shot: `N = 6 + 4 × charge_g` billboard particles (Arbiter about 16, .45-70 about 24, .45-110 about 34). Size 0.4 → 1.2 m. Initial velocity along the bore 6 m/s, decaying to the wind velocity over 1 s. Lifetime 4–7 s. Toon-shaded off-white grey (#D8D4CC). Smokeless ×0.15.
- **Smoke matters:** accumulated density along a line of sight above 0.6 blocks AI vision (one cheap test per sight check against a coarse 1 m smoke grid). It also gives away shooters' positions.
- Lifetime doubles indoors (8–14 s). Six shots in a saloon create real cover.
- Global cap 400 particles; the oldest recycle first.
- Muzzle flash: 2 frames, plus a 0.5 s ember glow at night. Flash and shake never hide a target for more than 0.5 s (A.2 #13).

### J.4 Tracers and streaks

No real tracer ammunition in 1893. The player's own shots draw a faint streak (8 m long, 30% opacity, 1 frame) from the muzzle to show direction, in both views. In the Gilded Hour every projectile is a golden streak. Arrows and thrown objects are always visible as models.

### J.5 Impact effects by material

| Material | Visual | Decal |
|---|---|---|
| dirt / earth | brown dust puff + 2 clods | dark spot, fades in 30 s |
| sand | tan spray, slow-settling | none |
| rock / stone | sparks (3) + grey chips + ricochet chance | chip mark |
| wood | splinters (4 small cubes) + dust | hole |
| metal / steel | bright sparks + ring | dent / bright mark |
| glass | pane shatters into physics shards | – |
| water | splash column 0.5–1.2 m by energy + ring | – |
| snow | white puff | – |
| hay | straw burst | – |
| cloth / canvas | flap + thread puff | hole |
| bottles / lanterns | shatter / ignite | – |
| figure (flesh) | paint-chip cubes + small dark-red puff | – |

### J.6 Camera effects

- FOV punch: −1.5° (ADS −0.5°) on the shot, recovering over 0.12 s.
- Trauma shake: per shot `trauma += 0.06 × kick_pitch_deg / 6` (cap 1). Shake angle = `trauma² × 2.5°` sampled from smooth noise at 18 Hz. Decay 1.6/s. Third person ×0.6. User slider 0–100%.
- Incoming near-miss (an enemy projectile passes within 1.5 m): an edge vignette pulse of 0.15 opacity for 0.2 s, plus the fly-by or crack sound. No blur and no aim disturbance.
- Player hit: a directional edge flash and a 0.8° flinch on the camera only (aim is not displaced).

### J.7 Controller rumble

Uses Gamepad API `vibrationActuator.playEffect('dual-rumble', …)` where available; trigger rumble only where the browser exposes it (optional).

| Event | strong | weak | duration |
|---|---|---|---|
| Shot | clamp(impulse_Ns / 15, 0.2, 1.0) | 0.6 | 60 ms (pistol) to 140 ms (.45-110, 10-gauge) |
| Lever / pump / bolt cycle | 0 | 0.2 | 30 ms |
| Cocking | 0 | 0.15 | 20 ms |
| Reload insert | 0 | 0.1 | 20 ms tick per round |
| Hit confirm | 0 | 0.25 | 25 ms |
| Kill confirm | 0.2 | 0.3 | 40 ms |
| Crank gun | 0.35 constant + per-shot pulses of 0.1 | | while firing |
| Gilded Hour tick (optional cue) | 0 | 0.15 | 15 ms |

### J.8 Accessibility

- Hold or toggle for aim, crouch, steady breath and the Gilded Hour.
- Hit markers by shape as well as colour (J.1).
- Sound visualiser: gunfire, spur jingles, fuses and barks shown as direction arcs.
- Subtitles name the speaker and show the direction of off-screen barks.
- Separate sliders for camera shake (0–100%), muzzle flash brightness (25–100%) and smoke density (opacity floor 40%, because smoke is a mechanic).
- Gilded Hour tick cues as audio, visual, haptic or any combination; Greenhorn widens the window to ±150 ms.
- One-handed gamepad preset: aim and fire on one trigger (half pull aims, full pull fires).
- Remappable everything; separate invert-Y per device (G.3).

---

## K. Enemy gunfight behaviour requirements

The AI agent or engine agent builds the AI. Gunplay depends on these behaviours. The guiding idea: enemies are readable caricatures who take turns and announce what they are about to do. A surprise hit from off-screen is a bug.

### K.1 Same rules as the player

NPCs use the same projectiles, weapon data, state machines and timings. An outlaw with an Arbiter really does take 3.25 s to reload, and you can hear the gate clicks. That window is a readable opportunity. NPC elites may carry the H.6b builds.

### K.2 Roles

| Role | Behaviour | Typical weapons | Preferred range (m) |
|---|---|---|---|
| Rusher | Closes fast, cover to cover; barks before charging | Coach Gun, '93 Slide Scattergun | 0–10 |
| Flanker | Moves to 60–120° off the player's facing while others hold the player | Arbiter, Break-Top | 10–25 |
| Suppressor | Fires steadily at the player's cover; chips blocks | '66, '73 | 25–60 |
| Marksman | Holds high ground; telegraphs with a glint | Trapdoor, Hide Rifle | 60–200 |
| Leader | Calls orders; when downed, every ally takes morale −40 | '73, Arbiter | 20–40 |

### K.3 Attack tokens, hit chance and damage

**Tokens:** only token holders fire "intent to hit" shots at the player. Others reposition, reload, bark or fire suppression shots at cover (which may still hit if the player stands up into them). Tokens rotate every 3–5 s. A token holder fires a hit-intent shot about every 1.5 s (telegraph + weapon cycle + 0.3–0.9 s re-aim).

Difficulty presets are systems' (`design/systems.md` 21.2; ids `greenhorn`, `hand`, `old_hand`, `purist`). Aim-assist presets (G.2) are a separate setting with their own names.

| Difficulty | Tokens | NPC damage to player × | Default assist preset | Gilded Hour world scale |
|---|---|---|---|---|
| Greenhorn | 2 | 0.35 | Relaxed | 0.30 |
| Hand (default) | 3 | 0.50 | Standard | 0.40 |
| Old Hand | 4 | 0.75 | Precision | 0.55 |
| Purist | 5 | 1.00 | Off | 0.70 |

**Hit chance** (rolled per hit-intent shot, so the player can see why they were hit):

```
P_hit = P_base(d) × m_move × m_cover × m_visibility × m_flinch × m_diff
P_base(d) = 0.55 × exp(-d / R0),   R0 = 40 m × (weapon.effective_range_m / 45)   // 40 m for a revolver, ~107 m for a '73, ~530 m for a Hide Rifle
m_move:       player standing 1.0, walking 0.75, running/sprinting/sliding 0.5, mounted at gallop 0.5
m_cover:      player in full cover 0 (cannot be targeted), peeking or leaning 0.35, blind-firing 0.15
m_visibility: clear 1.0, in smoke 0.4, night unlit 0.5
m_flinch:     0.5 for 0.5 s after the NPC is hit, 0.8 for 0.3 s after a near miss
m_diff:       Greenhorn 0.7, Hand 1.0, Old Hand 1.2, Purist 1.4
first shot:   the first shot from any enemy the player has not seen is always a miss
```

**Contract with the AI (settled, DECISIONS D42):** this roll stays authoritative. The AI multiplies in its extra terms (`data/ai/accuracy.json` `ai_multipliers`) and enforces a minimum spacing between hits on the player (`data/ai/difficulty.json` `min_gap_between_player_hits_s`): a hit roll that lands inside the gap becomes a visible miss at roll time.

**Shot placement:** the projectile is real either way. On a hit roll, aim at a random point on the player's exposed hit volumes with error 0.2°. On a miss roll, aim at a visible near miss: an impact point 0.5–2.0 m from the player on the ground or cover in view, so the player sees dirt kick up. Plunkett agents bias hit points to the legs (K.9).

Check against C.1a: 3 token holders at 20 m with '73s against a standing player on Hand give 0.33 × 3 / 1.5 s ≈ 0.67 hits/s × 34 damage ≈ 23 damage/s, so 150 HP lasts about 6.5 s in the open and about 19 s peeking.

### K.4 Telegraphs

- Every hit-intent shot is preceded by a raise-and-hold of 0.6 s (Old Hand 0.4 s, Purist 0.35 s): the gun comes up, the muzzle points at the player and holds.
- Marksmen beyond 60 m show a sight or scope glint for 1.0 s before firing. The rule is symmetric: the player's scopes and bright finishes glint to NPCs by the same `glint` values (AI perception reads them). Scoped marksmen glint whenever they aim toward the player within 150 m.
- Muzzle flash and black-powder smoke always mark shooters.
- Rushers bark before charging; flankers' spurs jingle within 15 m.

### K.5 Cover

Naming (BRIEF 10): in AI and model metadata this stays `cover_low` / `cover_high` and "cover point"; rules code says `shelter`; the player's on-screen prompt is "Duck behind", never "Cover" (the Cover meter).

Use world-tagged cover points (low or high, peek directions) and know the cover **material**. Prefer stone, brick or iron over wood (B.6). After 2 penetrating hits through their cover, or when their cover block is destroyed, relocate. Never reload in the open if cover is within 6 m. Peeking exposes the head and gun arm (about 30% of the hit volume); blind fire exposes the gun arm only (about 15%) with spread +8°. The player's cover rules are the same (owned by the movement agent; gunplay supplies the blind-fire spread +8° and the exposure fractions).

### K.6 Suppression and morale

- **NPC suppression** 0–1: +0.15 per near miss within 1.5 m, +0.3 per hit on their cover, decay 0.3/s. Above 0.6: stays down and blind-fires (spread +8°). Above 0.9 with morale below 40: falls back.
- **Morale** uses the C.3 table. Below 40: fall back. Below 15: surrender or flee.

### K.7 Flinch and hit reactions

On being hit, an NPC's next shot is delayed 0.3 s and its hit chance takes `m_flinch` 0.5 for 0.5 s. Stagger, limp and the other effects follow C.3.

### K.8 Comedy hooks and barks

- Hat, disarm, buckle and rope responses follow C.6. The hat chase is a morale-dependent choice.
- Barks fire on AI state changes (charging, reloading, flanking, hat lost, surrendering), at most one bark every 2.5 s per group, so lines stay audible. Faction quirks and lines are owned by the story agent. Gunplay asks for one readable combat quirk per faction, for example a faction that poses after a kill (a 1 s opening) or one that calls for surrender every 3 s.

### K.9 Plunkett agents

They fight nonlethally: nets (Parcel Gun), lassos, rock salt, wax rounds and leg shots. They never shoot to kill the heir. How they fight is the AI owner's (`design/ai.md`, BRIEF 10); the capture meter they fill is systems' Snare. Story confirms they never hurt gang members either (`story/bible.md` 5.4).

### K.10 Horses

Enemies shoot riders, not horses, unless the archetype is "horse thief" (wants the horse) or desperate.

### K.11 Quick-draw duels (gunplay ruleset)

Duels are short, fair tests of reaction and aim that can be lost honestly. The story and systems agents decide when duels happen and what they mean for honour; gunplay owns the rules.

1. **Stare-down** (2–6 s, random). Keep a needle inside a band by countering a gentle drift with the right stick or mouse. Drifting out makes the hand twitch, which the opponent reads as a draw: the fight starts early with no slow phase.
2. **Signal.** A church bell, a crow, or a tumbleweed hitting a post. It is both a sound and a screen cue.
3. **Draw and fire.** Press aim to draw. The player's draw time = reaction time + the weapon's `draw_s` (Arbiter 0.30, Shopkeeper 0.24). An aim phase of 0.8 s real time runs at world scale 0.4. The first landed hit wins.

| Duel value | Number |
|---|---|
| Lightning draw | Draw input within 150 ms of the signal: +25 Nerve and a one-time Tick chain of 3 (F.1a) |
| Early draw (before the signal) | You can still win, but it is dishonourable (honour hook for the systems agent) and gives no Lightning bonus |
| NPC draw time, signal to shot | Greenhorn 750 ms, Regular 600 ms, Gunslinger 480 ms, Legend 400 ms |
| NPC first-shot hit chance | 60% / 70% / 80% / 90% |
| Outcomes | Gun hand or weapon: disarm, honourable win. Head or torso: down. Hat: the opponent flees in shame (humiliation win) |
| Greenhorn difficulty | +60 ms to the Lightning window; Purist −30 ms |

A typical player reacts in 220–280 ms. With the Arbiter that gives 520–580 ms, which beats a Regular and loses to a Gunslinger unless the player uses a Lightning draw or goes for a fast hand shot. Playtest target: 65–75% first-try win rate against a Regular (M.2).

### K.12 Events gunplay emits (contract, INTERFACES.md 2)

| Event | Payload | Listeners |
|---|---|---|
| `gunplay.shot_fired` | `{pos, weapon_id, weapon_category, noise_radius_m, impulse_Ns, shooter}` | AI hearing, horses (fear), systems (Deed pipeline) |
| `gunplay.near_miss` | `{projectile_id, shooter, target, pos, closest_m}` (closest approach < 1.5 m to any character) | AI suppression, player suppression (E.3) |
| `gunplay.hit` | `{target, zone, damage, nonlethal, shooter, weapon_id}` | AI, systems (Deeds, crimes), story triggers |
| `gunplay.block_destroyed` | `{block_id, pos, by}` | AI cover invalidation |
| `gunplay.lasso_attach` / `gunplay.lasso_release` | `{target, by}` | systems (cattle, hogtie, crimes), horses (dismount, taming) |
| `gunplay.gilded_hour_start` / `_end` | `{tier, world_scale}` / `{duration_s, nerve_spent}` | AI time scale, systems Habits (Cool Head), audio |
| `gunplay.trick` | `{kind, target}` (kind: hat, disarm, buckle, rope, ricochet, cigar) | systems Nerve, Feats; AI morale |

---

## L. Master tunables and JSON schemas

### L.1 Master tunables (constants module `gunplay/tuning.ts`)

| Key | Value | Section |
|---|---|---|
| `PROJECTILE_HZ` | 120 | B.1 |
| `POOL_CAPACITY` | 1024 | B.8 |
| `GRAVITY_MPS2` | 9.81 | B.1 |
| `RHO0_KGM3`, `RHO_SCALE_H_M` | 1.225, 8500 | B.2 |
| `SPEED_OF_SOUND_MPS` | 340 | B.2 |
| `CD_REF_TABLE` | (see B.2) | B.2 |
| `BC_G1_TO_SI` | 703.07 | B.2 |
| `WIND_BASE_MAX_MPS` | 8 (from weather) | B.4 |
| `TTL_S` | pistol 4, rifle 8, arrow/thrown 10 | B.8 |
| `DESPAWN_SPEED_BULLET_MPS` / `_ARROW_` | 40 / 4 | B.8 |
| `PEN_K` | 2.0 mm pine per (J/mm) | B.6 |
| `FLESH_COST_J` | head 400, torso 600, limb 250, horse 1500 | B.6 |
| `OVERPEN_MIN_J` | 150 | B.6 |
| `RICOCHET_DAMAGE_MULT` | 0.5 | B.7 |
| `DAMAGE_K` | 2.25 | C.1 |
| `PELLET_DAMAGE_FACTOR` | 0.4 | C.1 |
| `ZONE_MULT` | head 3.0, torso 1.0, arm 0.55, hand 0.3, leg 0.6, buckle 0.5, hat 0, weapon 0 | C.2 |
| `STAGGER_MIN_DAMAGE` | 25 | C.3 |
| `BLEED_HP_PER_S`, `BLEED_S`, `BLEED_MAX_STACKS` | 2, 10, 3 | C.3 |
| `DOWNED_OVERFLOW_MAX`, `DOWNED_S` | 25, 8 | C.3 |
| `INPUT_BUFFER_FIRE_S` / `_RELOAD_S` | 0.20 / 0.30 | D.1 |
| `INSERT_COMMIT_FRAC_DEFAULT` | 0.7 | D.1 |
| `K_HOLD_ONE_HANDED` / `K_HOLD_SHOULDERED` | 1.15 / 1.70 | E.1 |
| `GAS_FACTOR` | black powder 1.5, smokeless 1.75 | E.1 |
| `M_ADS_KICK` | long 0.8, one-handed 0.85 | E.1 |
| `BLOOM_DECAY_DELAY_S` | 0.08 | E.2 |
| `MOVE_SPREAD` | table E.2 | E.2 |
| `SWAY_FATIGUE_START_S`, `_RAMP_S`, `_MAX` | 4, 3, 1.5 | E.3 |
| `STEADY_BREATH_S`, `STEADY_MULT` | 4, 0.2 | E.3 |
| `FOV_HIP_V`, `FOV_ADS_V`, `FOV_ADS_PISTOL_V` | 60, 48, 52 | E.4 |
| `TP_SHAKE_MULT` | 0.6 | E.4 |
| `MOUNT_SPREAD`, `MOUNT_BOB_DEG` | table E.7 | E.7 |
| `STRIDE_APEX_SPREAD_MULT` | 0.6 | E.7 |
| `DUAL_HIP_SPREAD_MULT`, `DUAL_KICK_MULT` | 1.5, 1.2 | E.8 |
| `GH_WORLD_SCALE` by difficulty (Greenhorn / Hand / Old Hand / Purist) | 0.30 / 0.40 / 0.55 / 0.70 | F.1 |
| `GH_PLAYER_ACTION_K`, `GH_PLAYER_MOVE_K` | 1.8, 1.25 (× world scale, capped at 1) | F.1 |
| `GH_TICK_S`, `GH_TICK_STEP_S`, `GH_TICK_MIN_S` | 0.60, 0.04, 0.40 | F.1a |
| `GH_TICK_WINDOW_MS` | ±110 (Greenhorn ±150) | F.1a |
| `GH_CHAIN_CAP`, `GH_FINALE_RADIUS_M`, `GH_FINALE_STUN_S` | 6, 6, 1.2 | F.1a |
| `GH_TELL_SHIFT_S` | 1.5 | F.3 |
| `GH_DRAIN_BASE`, `GH_DRAIN_RAMP`, `GH_SHOT_COST`, `GH_MIN_ENTER`, `GH_COOLDOWN_S` | 12, 0.15, 4, 35, 1.5 | F.1 |
| `GH_PASSIVE_CAP` | 35 (50 when clean) | F.2 |
| `GH_ACCOUNT_START_USD_S`, `_DOUBLING_S`, `_CAP` | 2, 2, 64 | F.3 |
| `STICK_DEADZONE_IN`/`_OUT`, `STICK_GAMMA` | 0.10, 0.97, 2.0 | G.1 |
| `STICK_YAW_MAX_DPS`, `TURN_BOOST_MULT` | 300, 1.6 | G.1 |
| `ASSIST_FRICTION_HIP`/`_ADS` | 0.60 / 0.45 | G.2 |
| `ASSIST_ADHESION_HIP`/`_ADS`, `_CAP_DPS` | 0.35 / 0.50, 30 | G.2 |
| `ASSIST_PRESETS` | table G.2 (Standard: no snap) | G.2 |
| `ASSIST_SETTLE_CONE_DEG` (Relaxed only) | 8 | G.2 |
| `ASSIST_SETTLE_FRAC`, `_COOLDOWN_S` | 0.65, 1.0 | G.2 |
| `MOUSE_DEG_PER_COUNT_PER_SENS` | 0.01 | G.3 |
| `TUNE_BUDGET` | 10 | H.2 |
| `UPGRADE_CLAMPS` | default [0.6, 1.4]; exceptions H.2 | H.2 |
| `LEGENDARY_MAX_PER_WEAPON` | 1 | H.2 |
| `WEAR_PER_SHOT` | black powder 0.12, smokeless 0.03 | H.5 |
| `CONDITION_THRESHOLDS` | 70 / 30, misfire 3% | H.5 |
| `MASTERY_XP` hit / kill / head-or-trick | 1 / 5 / 10 | H.3 |
| `MASTERY_XP_TO_LEVEL(n)` | 100 × n^1.5, max level 10 | H.3 |
| `GUNSMITH_REP_LEVELS` | 0 / 200 / 600 / 1400 / 3000 | H.6 |
| `BUILD_POWER_FLAG`, `ROLE_TTK_FLAG` | 1.25, 0.8 | H.8 |
| `PICKRATE_REVIEW` / `_ACT` | 50% / 65% (low 8% / 5%) | H.8 |
| `SMOKE_CAP`, `SMOKE_PER_GRAM`, `SMOKE_LOS_BLOCK` | 400, 4, 0.6 | J.3 |
| `PLAYER_HP` (proposal) | 150 | C.1 |
| `NPC_BODY_HIT_CAP_VS_PLAYER` | 149 | C.1 |
| `NPC_HP` | 90 / 100 / 120 / 130 / 160 / 400–600 | C.1 |
| `MORALE_*` | table C.3; thresholds 40 / 15 | C.3 |
| `BLOCK_HP` | table B.6 | B.6 |
| `PLAYER_SUPPRESSION_PER_NEAR_MISS`, `_DECAY`, `_SWAY_MULT` | 0.25, 0.5/s, 1.15 | E.3 |
| `AI_TOKENS` | 2 / 3 / 4 / 5 by difficulty | K.3 |
| `NPC_DAMAGE_SCALE` | 0.35 / 0.5 / 0.75 / 1.0 | K.3 |
| `AI_P_BASE`, `AI_R0_M` | 0.55, 40 × eff_range / 45 | K.3 |
| `AI_M_MOVE`, `AI_M_COVER`, `AI_M_VIS`, `AI_M_DIFF` | K.3 | K.3 |
| `AI_TELEGRAPH_S` | 0.6 / 0.6 / 0.4 / 0.35; marksman glint 1.0 | K.4 |
| `AI_TOKEN_SHOT_INTERVAL_S` | about 1.5 | K.3 |
| `BARK_MIN_INTERVAL_S` | 2.5 per group | K.8 |
| `TARGET_FREEZE_MS` | body 33, head 50, kill 60 (90 heavy) | J.1 |
| `DUEL_NPC_DRAW_MS` | 750 / 600 / 480 / 400 | K.11 |
| `DUEL_LIGHTNING_MS` | 150 | K.11 |

### L.2 `weapons.json` schema

Top level: `{ schema_version: 1, notes, constants: {tune_budget_per_weapon, damage_k, pellet_damage_factor, gas_factor}, manufacturers: Manufacturer[], weapons: Weapon[] }`

`Manufacturer`: `{ id, name, blurb }`

`Weapon`:

| Field | Type | Meaning |
|---|---|---|
| `id` | string | snake_case, stable |
| `name` | string | Original in-game name |
| `manufacturer_id` | string → manufacturers | Fictional maker |
| `category` | enum `sidearm, repeater, rifle, long_rifle, shotgun, bow, thrown, melee, special` | |
| `action_type` | enum `single_action_revolver, double_action_revolver, semi_auto_pistol, break_action_pistol, lever, pump, bolt, single_shot_block, muzzleloader, break_action, bow, thrown, melee, lasso, crank_gun` | Picks the state machine (D) |
| `slot` | enum `sidearm, long, thrown, melee, tool, emplaced` | Carry slot (I.1) |
| `handedness` | `one_handed / two_handed` | |
| `tags` | string[] | Compatibility tags for upgrades (L.4) |
| `historical_basis` | string | The real firearm |
| `verified` | bool | True only where the key figures were checked against sources |
| `verification_notes` | string | |
| `blurb` | string | Comedic catalogue line |
| `caliber_id` | string → ammo.calibers, or null | |
| `default_ammo_id` | string → ammo.ammo, or null | |
| `compatible_ammo_ids` | string[] → ammo.ammo | |
| `weight_kg`, `barrel_length_m` | number | |
| `ballistics` | `{ muzzle_velocity_mps, sight_height_m, zero_range_m, zero_adjustable: {min_m,max_m,step_m} or null, scope_magnification, muzzle_energy_j*, recoil_impulse_ns* }` or null | `*` derived |
| `capacity` | int | Rounds in the weapon (excluding the chamber unless stated) |
| `reload_type` | enum `gate_single, eject_all_single_insert, break_single_insert, magazine_swap, tube_gate, tube_front, tube_butt_swap, side_gate_single, single_shot, muzzle_load, break_open, nock, consumable, hopper, none` | |
| `reload` | `{ start_s, per_round_s, per_spent_extra_s, insert_commit_frac, end_s, full_s, full_tactical_s?, cock_s?, chamber_cycle_on_end, phases?[{id,s}], progress_persists? }` | D |
| `timings` | `{ draw_s, holster_s, ads_in_s, ads_out_s, sprint_to_fire_s, cycle_s, min_shot_interval_s, fan_interval_s|null, da_interval_s|null }` | |
| `recoil` | `{ kick_pitch_deg*, kick_yaw_deg*, recovery_time_s, recovery_frac, tp_camera_kick_mult, weapon_visual_kick_m }` or null | E.1 |
| `spread` | `{ ads_deg, hip_deg, bloom_per_shot_deg, bloom_max_deg, bloom_decay_dps, pellet_spread_deg|null, fan_spread_deg|null, da_spread_add_deg|null }` or null | E.2 |
| `sway` | `{ ads_amp_deg, period_s }` or null | E.3 |
| `damage` | `{ wound_factor, muzzle_torso_damage_ref*, melee: {light_damage, light_windup_s, light_active_s, light_recover_s, heavy_*, reach_m, stagger, bleed_chance, …} | null }` | C |
| `effective_range_m`, `max_assist_range_m` | number | AI and assist |
| `noise_radius_m`, `smoke_mult` | number | AI hearing, J.3 |
| `dual_wield` | bool | E.8 |
| `mounted` | `{ allowed, fire_arc_deg, reload_allowed }` | E.7 |
| `price_usd` | number | Hook for economy |
| `unlock` | `{ type: shop|story|starter|loot|world, min_gunsmith_tier?, shops?[], story_flag?, note? }` | |
| `upgrade_slots` | string[] ⊂ upgrades.slots | |
| optional | `secondary` (Grapeshot shot barrel), `special_rules[]`, `preloaded_tubes_max`, `bow{}`, `thrown{}`, `lasso{}`, `crank{}` | Family-specific parameters, named as in D |

### L.3 `ammo.json` schema

Top level: `{ schema_version, notes, variants: {variant_id: Variant}, crafting_materials: string[], calibers: Caliber[], ammo: Ammo[] }`

`Caliber`: `{ id, name, historical_basis, bullet_mass_kg, bullet_diameter_m, bc_g1, charge_mass_kg, propellant: black_powder|smokeless|none, ref_muzzle_velocity_mps, ref_barrel_length_m, verified, verification_notes }`. Shotgun `bullet_mass_kg` is the total payload.

`Variant`: `{ desc, velocity_mult, mass_mult, bc_mult, damage_mult, penetration_mult, spread_mult, smoke_mult, wear_mult, ricochet_mult, price_mult, effects[] }`

`Ammo`: `{ id, caliber_id, variant, name, description, projectiles_per_shot, projectile_mass_kg, projectile_diameter_m, projectile_bc_g1, velocity_mult, damage_mult, penetration_mult, spread_mult, smoke_mult, wear_mult, ricochet_mult, effects[], price_usd_per_box, rounds_per_box, craftable, craft_yield_rounds?, craft_inputs?{material: qty}, craft_requires?, unlock{type: shop|craft_only, min_gunsmith_tier?, min_gunsmith_rep?, shops?, story_flag?} }`

The weapon's `muzzle_velocity_mps` × the ammo's `velocity_mult` gives the launch speed. `effects` are strings `key` or `key:value`, for example `nonlethal`, `bleed_chance_add:0.25`, `entangle_s:6.0`, `ignite:1.0`, `fuse_s:3.5`, `blast_radius_m:4.5`.

### L.4 `upgrades.json` schema

Top level: `{ schema_version, notes, slots[], class_cost_factor{category: number}, tier_cost_note, stat_keys[], upgrades: Upgrade[] }`

`Upgrade`: `{ id, slot, name, tier (1–3), cost_usd_base, effects{stat_key: number|bool|object|string}, compat{requires_any_tag[], requires_all_tags[], excludes_tags[], categories[], action_types[]}, unlock{type: gunsmith|story|mastery|legendary, min_gunsmith_tier?, min_gunsmith_rep?, min_mastery?, shops?, story_flag?, mastery_level?, note?}, tune_cost (0–4), sources[] (shop|loot|commission|bounty|story|legendary|mastery), legendary (bool), tradeoff, blurb }`

Top level also carries `tune_budget_per_weapon` (10), `legendary_max_per_weapon` (1) and `stat_clamp` (H.2).

Compatibility test: `(requires_any_tag empty OR weapon.tags ∩ any ≠ ∅) AND requires_all_tags ⊆ weapon.tags AND weapon.tags ∩ excludes_tags = ∅ AND (categories empty OR category ∈ categories) AND slot ∈ weapon.upgrade_slots`.

Effect key semantics: `*_mult` multiplies, `*_add` adds, `slot_override` / `handedness_override` replace, booleans enable, and `zero_adjustable` / `zero_presets_m` replace the sight data. The full list is in `stat_keys`.

Weapon tags in use: `revolver, single_action, double_action, semi_auto, derringer, rifled, smoothbore, black_powder, smokeless, stock_lug, gate_loaded, eject_all, cylinder_removable, detachable_magazine, lever, pump, bolt, break_action, single_shot, manual_hammer, has_ejectors, tube_magazine, butt_tube, has_stock, rifle_length, carbine_length, long_rifle, falling_block, rolling_block, trapdoor, muzzle_loader, no_action, no_barrel_mods, no_tube_extension, bow, thrown, blade, blunt, nonlethal, explosive, incendiary, emplaced, tool, signal`.

### L.5 Data counts and validation

- weapons.json: 45 weapons (10 sidearms, 7 repeaters, 6 rifles, 3 long rifles, 5 shotguns, 2 bows, 4 thrown, 3 melee, 5 specials) and 18 manufacturers.
- ammo.json: 26 calibres, 18 variants, 90 ammo entries.
- upgrades.json: 61 components across 10 slots, 6 of them legendary.
- Validated with Python's `json` parser. A cross-reference check confirmed that every `caliber_id`, `default_ammo_id`, `compatible_ammo_ids`, `secondary` ammo, `manufacturer_id`, shop ID and crafting material exists. It also confirmed that every slot listed on a weapon has at least one compatible component, and every component fits at least one weapon.

---

## M. Implementation order: the first shooting range

The goal is to prove the feel with one revolver before anything else exists.

| Step | Build | Done when |
|---|---|---|
| 1 | **Input layer:** Pointer Lock (raw), DOM event queue drained at rAF start, gamepad poll, fire and reload buffers, sub-frame timestamps. Debug overlay showing input-to-flash latency | The overlay reports a 0-frame logic delay |
| 2 | First-person camera, sensitivity and FOV model (G.3). Range scene: flat ground; paper targets at 10, 25, 50, 100, 200 and 400 m; steel gongs; bottles on posts; hats on posts; a hanging rope; a pine wall (25 mm), a hardwood wall (50 mm) and a brick wall | Hip and ADS FOV correct; cm/360 readout matches a measured value |
| 3 | `ballistics` module (pure TypeScript, no rendering imports): pool, integrator, drag, zero solver, chord casts. Vitest against the B.5 tables | Tests pass (1 cm / 2 ms) |
| 4 | **Arbiter** single-action revolver: WeaponSM, AimSM, procedural blocky viewmodel, recoil spring, spread, sway, muzzle flash, smoke, synthesised shot (J.2 layers 1–6). **Feel checkpoint 1:** owner plays | Fire-to-flash in the next frame; cock-and-fire cadence feels immediate |
| 5 | Hits: target dummies with C.2 hit zones, hat, held weapon, buckle; flinch; reticle pulse; confirm sounds; impact VFX by material | All comedy hooks work on dummies |
| 6 | '73 lever (tube reload, commit rule), Trapdoor (single-shot block), Coach Gun (pellets, break action). **Feel checkpoint 2** | Three families feel distinct; reload interrupt in 0.25 s or less |
| 7 | Sight zeroing plus the Hide Rifle ladder sight; wind and visible smoke drift; 400 m shooting | Long-range hits land where the B.5 table predicts |
| 8 | Third-person camera, eye-line origin, blocked reticle. **Parity test:** the same shooting drill in both views, with matching hit rates within 10% | |
| 9 | Gamepad: stick curve, friction, adhesion, presets; rail-driven moving dummies at 3–7 m/s | Tuning session logged |
| 10 | Penetration and ricochet; condition and cleaning | |
| 11 | Gilded Hour tiers 1–2; golden projectile streaks | |
| 12 | Draw Points, dual wield, throwables, bow | |
| 13 | Telemetry to JSON (shots, hits by zone, time to kill, latency, reload interrupts) for tuning passes | |
| 14 | AI bots for each K.2 role with tokens, telegraphs, P_hit, morale; destructible cover blocks. **Feel checkpoint 3:** first real gunfight | M.2 metrics measurable |

### M.2 Gunfeel playtest plan and exit criteria

Gunfeel is tuned in the range every week, and metrics decide changes, not opinion alone.

**Test builds:** (1) the Range (week 1): static and moving targets at 5, 15, 25, 50, 100 and 200 m for every weapon, plus a bot of each AI role. (2) Main Street (week 3): a town block with destructible cover and 3–12 enemies. (3) Canyon Run (week 5): mounted fights and marksmen. (4) Duel Yard (week 5): 20 duels against all four NPC tiers.

| Metric | Target |
|---|---|
| Fire input to flash (logic) | 0 frames, every shot (A.1) |
| Time to first hit after an enemy becomes visible | 0.8–1.5 s |
| Hit rate by range, Arbiter, ADS, standing human target, 10 / 25 / 50 m | 60% / 40% / 20% |
| First-person versus third-person hit rate on the same drill | within 10% |
| Deaths per Main Street encounter, Hand | 0.3–0.6 |
| Duel win rate against a Regular, first try | 65–75% |
| On-tick shots in the Gilded Hour, new players, session 1 | 40% or more |
| Quit or retry within 10 s of a death | under 15% per encounter |
| "Unfair death" survey flag | under 10% of deaths |
| Gunfeel rating (1–7) per weapon | 5.5 or more |
| Top weapon choice within its role | no weapon chosen by more than 30% of testers |

Heatmaps record death spots, shooting positions, cover used and blocks destroyed. A cover piece that is never used, or used in more than 60% of fights, is redesigned.

**A/B knobs** (one at a time, two groups of at least 12 players): ADS time ±0.03 s per class; kick ±15%; target-pose freeze on head shots 30 / 50 / 70 ms; NPC telegraph 0.4 / 0.6 / 0.8 s; tick window ±90 / 110 / 130 ms; smoke volume ±30%; NPC damage scale ±0.1.

**Exit criteria:** gunfeel is done when every metric target is met two weeks in a row. **Cadence:** Monday build; Tuesday and Wednesday sessions with 8–12 players; Thursday data review and one change per knob; Friday internal blind check.

---

## Appendix 1: Controls (settled)

The master control map is `data/systems/controls.json` (systems owns it; BRIEF 10). Gunplay's actions as settled there (DECISIONS D16):

| Action | Keyboard + mouse | Gamepad |
|---|---|---|
| Fire (right gun when dual) | LMB | RT |
| Aim (ADS) / focus | RMB (hold; toggle option) | LT |
| Alt-fire (fan, both barrels, cancel bow or throw) | Mouse3 (middle) | LB (weapon drawn) |
| Reload / alt-reload (hold 0.4 s: ammo type, cut-off, Grapeshot toggle) | R | X |
| Manual cock (optional mode) | Mouse4 | LB (alt-fire then moves to RB while aiming) |
| The Gilded Hour (toggle) | Z | L3 + R3 |
| Steady breath (while aiming) | Left Shift | L3 |
| Zero up / down (while aiming) | Mouse wheel | D-pad Up / Down |
| Quick melee | G tap (weapon drawn) | RB tap (weapon drawn, enemy within 2 m) |
| Draw Points (I.2) | 1–7; Tab tap = last weapon; Tab hold = glance; mouse wheel cycles when not aiming | D-pad Right / Up / Left (holds: dual, melee, lasso); tap the drawn point again to holster |
| Holster (hold 1 s = hands up, systems) | X | tap the drawn Draw Point; hands up = hold B 1 s while holstered |
| Shoulder swap (third person) | Y | R3 tap |
| Interact (never fire) | F | Y |

## Appendix 2: Ballistics prototype (reference)

The worked examples in B.5 were computed with a Python prototype of exactly the B.1 and B.2 formulas (120 Hz, trapezoid position, `Cd_ref` table, BC × 703.07), cross-checked at 1 kHz. The engine agent should port the formulas, not the script.

## Appendix 3: Unverified figures

Marked `verified: false` in data: muzzle velocities for .577 BPE, .22 rimfire (black powder), .45 S&W, .44 Henry, .41 Long Colt, .38 Long Colt, .38 rimfire, .41 Short rimfire, the LeMat chamberings, 7.65 Borchardt, .56-50 Spencer, .50-70, .45-110, .44-90 and the Whitworth .451; **all ballistic coefficients**; all weapon weights except where noted; all capacities other than the '73 and Single Action Army; and all game timings (they are design values, not history). Verified against published references: .45 Colt original load (about 850–1000 fps; we use 885 fps), .44-40 (1,245 fps from 24 in), .45-70 (1,300–1,350 fps for the 405 gr rifle load), .30-40 Krag (about 2,000 fps), and hand-cranked Gatling rates (400–800 rpm reported; the 1893 model was .30 Army, so our crank gun is based on the 1883 .45-70 model).

## Appendix 4: Open questions for the owner or coordinator

1. **Resolved (D7, D8):** health and regeneration are systems'; player HP 150 and regeneration per preset are in `data/systems/player.json`. Original question: Gunplay assumes player HP 150 and NPC damage scales by difficulty (C.1, K.3). The project doc proposed regeneration of 20 / 15 / 10 HP/s after 4 / 5 / 6 s (Relaxed / Standard / Hard) and tonics only on Legend; systems should confirm.
2. Duels: gunplay now supplies the quick-draw ruleset (K.11). Story and systems own when duels happen and the honour consequences.
3. **Resolved (D19):** one Territory-wide gunsmith reputation; mastery per weapon model. Original question: Gunsmith reputation and mastery (H.3, H.6) add progression gating that overlaps with the economy owner. Systems should confirm or simplify.
4. **Resolved (D8):** four difficulty presets named Greenhorn, Hand (default), Old Hand, Purist (systems' names). Original names Relaxed, Standard, Hard, Legend map 1:1 in that order.
5. **Resolved (D14):** the Valet is a remembered Mr. Pomfrey (`chr_pomfrey`), who was Cash's valet at twelve.
6. **Resolved (D13):** On the Account is one mechanic, the Family Purse charge in `design/systems.md` 7.2; tier 5 uses it.
7. **Resolved (D16):** alt-fire on Mouse3, interact on F.
8. **Resolved (BRIEF 10):** bloodless toy violence: paint chips and a small puff, never gore.
9. **Resolved (BRIEF 10):** settlement ids are `data/world/world.json`'s; every shop id used in `data/weapons/` resolves (`tools/check_consistency.py`).

## Appendix 5: Merged from the project doc ("Gunplay and horse mechanics design spec")

Adopted (rewritten in our canon and units): NPC attack tokens by difficulty, the `P_hit` model, telegraph times, AI roles, morale numbers, player suppression, bark rate limit (K); NPC health tiers, player HP 150, the 149 body-hit cap, TTK targets (C.1, C.1a); destructible cover blocks (B.6); the Nerve rhythm, chain and moving tells, merged into the Gilded Hour as the Tick (F.6); quick-draw duels (K.11); target-pose freeze, flash duration, indoor smoke, readability rule, accessibility list (J); the Tune budget, ±40% clamp and hard caps, mastery that unlocks but adds no stats, gunsmith reputation, two-sources rule, commissions, legendary parts (re-authored), build archetypes, power-budget simulator, pick-rate thresholds, the five-shot feel test, upgrade and gunfeel playtest metrics with exit criteria (H, M.2); smokeless, wax and phosphorus ammo (H.7); the Express Double Rifle and a .22 small-game rifle (roster).

Rejected: anything for PvP, netcode, server rewind, cloud streaming and the Unity engine; comparisons with a specific existing game's roster; that doc's maker and character names; its constant-k drag and linear damage falloff (ours are physical); lever throws taking the gun off target (ours keep the sights on); muzzle-origin third-person shots (our eye-line origin plus blocked reticle covers the same case with less parallax); a 70% fixed recoil return (ours is per weapon); a Nerve reward that ricochets bullets toward enemies (bends projectiles); explosive-tip bullets (too gamey; dynamite covers explosions); ammo as a Tune-costing slot (we switch ammo in the field); global hit-stop; a post-1893 pistol (Mauser C96, 1896).

## Sources consulted

- .45 Colt original load figures: [Wikipedia .45 Colt](https://wikipedia.com/wiki/.45LC); [American Hunter, Behind the Bullet: .45 Colt](https://www.americanhunter.org/content/behind-the-bullet-45-colt); [The Firing Line thread on original velocity](https://purple.thefiringline.com/threads/what-was-the-original-45lc-velocity.174028)
- .44-40: [Wikipedia .44-40 Winchester](https://www.Wikipedia.org/wiki/.44-40); [American Rifleman, The .44-40 WCF](https://www.americanrifleman.org/content/history-and-performance-of-the-44-40-wcf/)
- .45-70: [Wikipedia .45-70](https://www.wikipedia.org/wiki/4570s); [Chuck Hawks, .45-70](https://chuckhawks.com/45-70Govt.htm); [Steinel trapdoor load data](https://steinelammo.com/all-available-calibers/rifle-ammo/45-70-govt/45-70-government-405gr-rnfp-trapdoor/)
- Gatling rates: [Wikipedia Gatling gun](https://en.wikipedia.org/wiki/Gatling_gun)
- Aim assist terminology and the Insomniac talk: [GDC Vault, Techniques for Building Aim Assist in Console Shooters (2013)](https://gdcvault.com/play/1017942/Techniques-for-Building-Aim-Assist); [Halopedia, Aim assist](https://www.halopedia.org/Aim_assist)
- Latency and aiming: [NVIDIA Research, latency in FPS aiming tasks (2019)](https://research.nvidia.com/sites/default/files/pubs/2019-11_Latency-of-30/FPS_Tasks_sa2019_AuthorVersion.pdf); [NVIDIA, case study on first-person aiming at low latency (2021)](https://research.nvidia.com/publication/2021-05_case-study-first-person-aiming-low-latency-esports.md); [Schmid and Halbhuber, small latency variations in FPS (CHI PLAY 2023)](https://epub.uni-regensburg.de/55003/1/schmid_halbhuber_latency_variation_2023.pdf)
- The trauma-squared camera shake approach is a widely shared technique from GDC "juicing your cameras" talks (unverified attribution; not quoted).
