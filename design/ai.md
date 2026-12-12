# Combat AI and NPC Simulation (OFF THE RAILS)

Owner: AI agent. Data: `data/ai/archetypes.json`, `factions.json`, `squads.json`, `difficulty.json`, `perception.json`, `cover.json`, `accuracy.json`, `barks_hooks.json`. Validator: `tools/ai_validate_data.py` (parses every file, cross-checks weapon and ammo ids against `data/weapons/`, checks internal references and recomputes the accuracy reference table).

Units are SI. Angles in degrees unless the name says `_rad`. Times are **world seconds** (scaled by the Gilded Hour) unless the name says `_real`. JSON wins over this doc if they disagree; fix the doc.

**The one-line goal:** enemies are readable caricatures who take turns, use cover like they mean it, announce what they are about to do, react to every near miss, and can be out-thought. A surprise hit from off-screen is a bug.

Interfaces this doc builds on, and never redefines:

| Owner | What we consume | Where |
|---|---|---|
| Gunplay | Projectiles, damage, hit zones, limb effects, morale table, hit-chance roll (K.3), telegraphs (K.4), suppression (K.6), duels (K.11), Gilded Hour time scale (F.1) | `design/gunplay.md`, `data/weapons/` |
| Systems | Awareness meter and witness states (1.5), NPC LOD rings (3.1), reaction FSM for civilians (3.5), law tiers (8), agency tools and Snare (9), death rules (2.5), melee and Daze (2.4) | `design/systems.md`, `data/systems/` |
| Horses | Horse locomotion, fear and spooking (d.4), sheltering (d.5), throw rules (b.7) | `design/horses.md` |
| Kit | Box colliders tagged `cover_low`, `cover_high`, `wall`, `door`, `roof`, `stairs`, `floor`, `prop` | `kit/src/core/types.ts` |
| Engine | 60 Hz `FixedStepper`, `EntityWorld` with systems, `Terrain.height(x,z)`, `mulberry32`, `hash2i`, `hashString` | `game/src/sim/` |

---

## Contents

- a. Goals and failure modes
- b. Architecture: decision model, blackboards, scheduler, LOD, determinism
- c. Perception
- d. Navigation without a baked navmesh
- e. Cover
- f. Combat behaviours (state machines)
- g. Squad logic
- h. Accuracy and reaction model
- i. Health, wounds and reactions
- j. Archetypes (including Plunkett capture combat)
- k. Companions
- l. Civilians and crowds
- m. Duels and showdowns
- n. Animals as combatants (interface)
- o. Debug tools and gunfight metrics
- p. Tunables, schemas, modules and tests, implementation order
- Assumptions to verify, open questions, sources

---

## a. Goals and the failure modes we avoid

### a.1 Goals

1. **Fights are conversations.** The player acts, the enemy visibly reacts within 0.2 to 0.6 s, the player reads the reaction and acts again. Every enemy decision has a visible or audible cause and a visible or audible effect.
2. **Enemies are good at cover and bad at teamwork in funny, exploitable ways.** They flank, suppress and throw dynamite, but they announce it, and their plans fail in readable ways (the flanker trips over a crate, the leader dies and nobody knows what to do).
3. **Fairness is designed, not hoped for.** Attack tokens, telegraphs, hit spacing and near-miss placement are explicit, data-driven and testable.
4. **Cheap.** 40 fully simulated NPCs in 2.3 ms per 60 Hz tick on a mid-range laptop, several hundred more in cheaper modes.
5. **Deterministic.** Same seed and same inputs give the same fight, so fights can be replayed, tested in CI and later run on a server.

### a.2 Failure modes and the rule that prevents each

| # | Failure mode | Rule that prevents it | Where |
|---|---|---|---|
| F1 | Enemies stand in the open | Every combat intent that is not `rush_melee`, `advance` (during a bound) or `mounted_*` must end on a cover point with primary protection ≥ 0.3. Standing in the open with a known threat for more than 1.5 s while cover exists within 12 m raises a debug flag (`open_stand_violation`). Reloads never happen in the open if cover is within 6 m (gunplay K.5) | e.5, f |
| F2 | Laser-accurate hip-fire | NPC hits are rolled per hit-intent shot with distance, tracking, first-shot, movement, suppression and wound terms, capped per difficulty (0.75 on Standard). A moving NPC fires at ×0.7 (walk) or ×0.4 (run) and never while sprinting | h |
| F3 | Bullet sponges | NPC HP is gunplay's (90 to 175 for grunts; 2 to 3 torso hits). Every hit flinches. No AI rule may raise HP. Bosses use visible armour blocks instead of HP inflation | i, gunplay C.1 |
| F4 | Everyone shooting at once | Attack tokens: only token holders fire hit-intent shots (2/3/4/5 by difficulty). At most 1 off-screen token holder on Standard. Minimum gap between two hits on the player: 0.35 s on Standard | g.2 |
| F5 | Enemies who never react to near misses | Every projectile passing within 1.5 m of an NPC adds suppression (+0.15), costs 2 morale, alerts the NPC with the shooter's direction, plays a flinch within 1 frame and may fire a `near_miss_reaction` bark. Suppression > 0.6 forces blind fire | c.6, h.4, i |
| F6 | Unreadable deaths | Every killing hit: hit-stop (gunplay `TARGET_FREEZE_MS`), a topple along the bullet direction, the hat pops off, the weapon drops with an impulse, the body settles within 1.5 s and then never moves. A nearby ally barks `man_down` within 1.0 s. Downed (not dead) NPCs are visually distinct: crawling, one arm up | i.6 |
| F7 | Surprise damage from off-screen | First shot from an enemy the player has not seen always misses (gunplay A.2 #14). Off-screen token holders are capped. Every hit-intent shot has a telegraph (raise-and-hold 0.6 s on Standard, scope glint 1.0 s beyond 60 m) | g.2, h |
| F8 | Psychic enemies | Perception only from sight rays, hearing radii and barked communication. Memory stores a last-known position with growing uncertainty. No enemy knows the player's position unless a sense or an ally's bark gave it | c |
| F9 | Dithering (NPCs flipping between two choices) | Utility momentum +15% for the current intent, minimum commitment time per intent, cover hysteresis term | b.2 |
| F10 | Enemies stuck on geometry | Stuck detector (progress < 0.3 m in 2 s), repath, bad-link marking, off-screen snap | d.9 |
| F11 | Flanks that feel like cheating | Flanks are squad plans, announced by bark 1.0 s before the flanker moves, limited by a flank token and a cooldown, and abort if the flanker is hit | g.4 |
| F12 | Dynamite as an instant kill | Throw token, `fire_in_the_hole` bark, visible lit fuse, a thrower who can be shot, and a guaranteed 1.6 s between landing and blast on Standard (4.5 m radius; 5 m/s × 1.6 s = 8 m of escape) | f.11 |
| F13 | Plunkett agents killing the heir | Agents carry only nonlethal weapons and ammo (validator enforces it). Their damage floors the player at 1 HP and overflows into Snare (systems 9.4) | j.4 |
| F14 | Companions stealing kills or blocking shots | Companions never fire on a target within 6° of the player's aim, never stand in a 10° cone around the player's aim ray, and deal ×0.75 damage | k |

---

## b. Architecture

### b.1 The decision model: layered utility + small state machines + a squad coordinator

```
 Squad coordinator (per squad, 2 Hz)        plans, roles, tokens, shared memory
        │ orders (blackboard)
 Brain (per NPC, 1-10 Hz, time-sliced)      utility over ~25 intents -> one intent
        │ intent
 Behaviour (per NPC, every tick)            small hierarchical FSM per intent, owns timings
        │ requests
 Services (shared, budgeted)                perception, tactical queries (cover), pathfinding
        │ motor commands
 Body (per NPC, every tick)                 steering, locomotion (characterMotor), weapon state machine (gunplay D)
```

**Why this and not the alternatives:**

| Model | CPU | Authoring cost | Debuggability | Verdict |
|---|---|---|---|---|
| Pure FSM / HFSM | Cheapest | Explodes with 35 archetypes × 25 behaviours (transition spaghetti) | Excellent | Used **inside** each intent, where the logic is sequential and timed (peek, telegraph, fire, duck) |
| Behaviour tree | Cheap if event-driven; ticking a deep tree per NPC per tick is wasteful in JS | Medium; priorities are positional, so archetype variants need tree copies | Good with a visualiser | Rejected as the top layer: priority by position is the wrong tool when archetype personality must shift priorities by data |
| GOAP / planner | Expensive (A* over world states per replan; 0.1 to 1 ms each) | Low per action, but emergent bugs are hard to tune for *readability* | Poor: "why did it plan that?" | Rejected: our design wants predictable, announced, caricatured plans, not surprising ones. Squad plans are a fixed menu |
| Utility (considerations × curves) | One pass over ~25 intents × ~4 considerations ≈ 100 curve evaluations ≈ 15 to 40 µs per think | Low: archetypes differ by weights and enabled lists in JSON | Good: every score and every consideration is a number we can draw | **Chosen as the top layer**. Personality is data (`aggression`, `courage`, `discipline`, enabled behaviours) |

The squad coordinator is a separate small utility layer over a fixed menu of plans (g). It never moves NPCs directly; it writes orders and tokens into the squad blackboard, which the members' utility reads as considerations (`ordered_to(intent)` = 1.0 or 0.0).

#### b.1.1 Utility evaluation

```
score(intent) = W_intent × A(archetype, intent) × Π_i C'_i × momentum
C_i      = curve_i(normalised input x_i in [0,1])            // linear, quadratic, logistic, step; table-driven
C'_i     = C_i + (1 - C_i) × C_i × (1 - 1/n)                 // compensation for n considerations (so 4 terms are not unfairly punished vs 2)
A        = 0 if the intent is not in archetype.behaviours, else personality factor (below)
momentum = 1.15 if intent == current intent and within its commitment window, else 1.0
choice   = argmax; ties broken by intent order. Among intents within 5% of the best, pick by the NPC's rng stream (variety, still deterministic)
```

Personality factors `A` (all from `archetype.combat`):

| Intent family | A |
|---|---|
| advance, rush_melee, flank, mounted_charge | `0.5 + aggression × diff.aggression_mult` |
| take_cover, retreat, reload_in_cover | `1.5 - 0.5 × aggression` |
| flee, surrender | `1.5 - courage` |
| plan-ordered intents | `0.5 + discipline` |
| retrieve_hat | `hat_chase_chance × 2` (gunplay C.6 rule: only out of combat or below 30 morale) |

#### b.1.2 Intent table (core combat set; behaviours in f define what each intent does)

| Intent | Considerations (input → curve) | W | Commit (s) |
|---|---|---|---|
| `take_cover` | threat known (step); in cover? (inverse step); best cover score (linear); being aimed at (logistic, centre 0.5) | 1.0 | 1.0 |
| `peek_fire` | in cover (step); target LOS from peek (step); has ammo (step); has or can get fire token, else suppress (0.6 / 1.0) | 1.0 | 2.0 |
| `suppress` | target in cover (step); has ammo (linear on magazine fraction); ordered (step 0.5/1) | 0.8 | 2.0 |
| `reload_in_cover` | magazine fraction (inverse quadratic); in cover (step 0.2/1) | 1.1 | until done |
| `advance` | distance over preferred range (logistic); advance token (step); player suppressed or reloading (linear) | 0.9 | one bound |
| `flank` | ordered (step); flank path exists (step); own health (linear) | 1.2 | until plan ends |
| `rush_melee` | distance < 15 m (inverse linear); rush token (step); player reloading or in melee range (linear) | 1.0 | until contact or 4 s |
| `throw_explosive` | throw token (step); player pinned time (logistic at the difficulty threshold); has explosive (step); allies not within 6 m of target point (step) | 1.3 | until thrown |
| `retreat` | morale below 40 (inverse linear); squad plan `fall_back` (step); health fraction (inverse) | 1.0 | one bound |
| `regroup` | squad plan `regroup` (step); distance to rally (linear) | 1.0 | until there |
| `flee` | morale below 15 (step); escape route exists (step); not cornered | 1.4 | permanent unless rallied |
| `surrender` | morale below 15 (step); disarmed or cornered or player within 6 m and aiming (linear) | 1.5 | permanent |
| `drag_wounded` | ally downed within 10 m (step); covered path (linear); no token (step) | 1.1 | until done or hit |
| `search` | target lost > `forget_to_search_s` (step); squad search plan | 0.7 | until timeout |
| `investigate` | suspicious stimulus (linear on awareness 30..70) | 0.6 | until reached |
| `retrieve_hat` | hat lost (step); morale < 30 or out of combat (step); hat within 8 m (inverse linear) | 0.8 | until picked up (1.2 s stop) |
| `pick_up_weapon` | disarmed (step); weapon within 6 m (inverse linear); player not aiming at me (step) | 1.0 | 2.0 |
| `sniper_overwatch` | marksman role (step); high post available (linear) | 1.0 | until relocate |
| `mounted_*` | mounted (step); range band (curve per behaviour) | 1.0 | per pass |
| `capture_*` (Plunkett) | capture token (step); range in tool band (bell); player restrained (step, for follow-ups) | 1.2 | per throw |

### b.2 Blackboards and memory layout

**Hot data, struct-of-arrays** (`ai/hot.ts`), indexed by a dense *slot* (0..63 for full NPCs, 64..575 for simplified). Typed arrays, no per-tick allocation:

| Array | Type | Meaning |
|---|---|---|
| `uid` | Int32 | stable NPC id (spawn order × 65536 + spawner hash) |
| `px, py, pz, vx, vz, yaw` | Float64 (pos), Float32 | mirror of the entity transform for cache-friendly loops |
| `lod` | Uint8 | 0 full, 1 simplified, 2 statistical, 3 dormant |
| `intent, bstate` | Uint8 | current intent id and behaviour sub-state |
| `tState` | Float32 | time in behaviour sub-state |
| `nextThinkTick` | Int32 | scheduler key |
| `targetSlot` | Int16 | index into the NPC's memory slots |
| `awareness` | Float32 | for the primary target (0..100) |
| `suppression, morale` | Float32 | gunplay K.6, C.3 |
| `hp` | Float32 | mirror of the damage model |
| `tokens` | Uint8 bitfield | fire, advance, flank, throw, melee, capture |
| `coverPoint` | Int32 | tile-local cover id (−1 none) |
| `pathId` | Int32 | handle into the path service |
| `tTrack` | Float32 | continuous tracking time on target (accuracy) |
| `flags` | Uint32 | in_cover, peeking, reloading, mounted, downed, surrendered, restrained, hat_lost, disarmed, limp, arm_wing, telegraphing, visible_to_player... |

**Cold per-NPC object** (`NpcMind`): archetype ref, squad ref, `MemorySlot[4]`, behaviour scratch (peek side, bound target), last 16 utility scores (debug), `rngCounter`.

```
MemorySlot { entityId, faction, lkp: Vec3, lkpTime, lkpUncertainty_m, vel: Vec3 (EMA), lastSeenTime,
             visFrac, threat (0..1), inCover: bool, coverNormal: Vec2, peekSpots: ring[3] {pos, t}, source: sight|sound|told }
```

**Squad blackboard** (`SquadMind`): members (slots), leader slot, plan id and plan state, token holders per token type, shared target memory (merged, newest wins), `playerPinnedSince`, rally point, fallback anchor, squad morale, bark queue, `lastBarkTime`, flank side, danger list.

**World tactical blackboard** (`TacticalWorld`, one instance):

| Field | Meaning |
|---|---|
| `player` | position, velocity, stance, cover state (`none / in_cover / peeking / leaning / blind_firing`), cover normal, aim ray (origin, dir), ADS flag, weapon state (reloading, empty), Gilded Hour flag, last 3 peek spots, `seenBy[]` |
| `noise` | ring buffer of 128 noise events `{pos, radius, kind, sourceId, t}` |
| `nearMisses` | from gunplay's projectile system: `{projectileOwner, closestPoint, victimId, dist}` |
| `dangers` | dynamite landings, firebomb pools, lit kegs, recent-hit spots: `{pos, radius, until}` |
| `frustum` | the player camera frustum (6 planes) for on-screen tests, set by the render side once per frame and copied into the sim at the start of the tick (it is an *input*, recorded in replays) |

### b.3 The update scheduler

Everything runs inside the engine's 60 Hz fixed step as one `EntityWorld` system per stage, in this order each tick:

| # | Stage | Runs | Work-unit budget per tick | Target ms (ref laptop) |
|---|---|---|---|---|
| 1 | Event intake (damage, near misses, noise, deaths) | every tick | all (cheap) | 0.03 |
| 2 | Perception service | every tick, sliced | 64 rays | 0.45 |
| 3 | Squad coordinators | each squad every 30 ticks, staggered by squad id | 2 squads | 0.05 |
| 4 | Brains (utility) | time-sliced by think rate | 8 thinks | 0.35 |
| 5 | Tactical queries (cover, flank points, firing posts) | queued | 2 queries, 12 rays | 0.30 |
| 6 | Path service | queued by priority | 1,500 node expansions | 0.40 |
| 7 | Behaviours and weapon controllers (full NPCs) | every tick | all | 0.25 |
| 8 | Steering, avoidance, motor glue | every tick (full), every 4th tick (simplified) | all | 0.35 |
| 9 | Simplified and statistical sim | sliced | 32 simplified NPCs, 1 statistical battle | 0.15 |
| | **Total** | | | **2.33 ms average, 3.0 ms hard cap** |

Projectiles are gunplay's budget (0.6 ms), not ours. Nav tile building runs in a worker (d.3).

**Think rates** (world time; the brain runs on the first tick at or after `nextThinkTick`):

| NPC situation | Think interval |
|---|---|
| Full, engaged, visible to the player or holding a token | 0.10 s |
| Full, engaged, not visible | 0.20 s |
| Full, alerted or searching | 0.33 s |
| Full, calm | 0.50 s |
| Simplified | 1.0 s |
| Statistical | squad-level only, 5 s |

**Interrupts:** damage taken, near miss, a bark addressed to the NPC, losing the target, a cover point invalidated, a token granted or revoked, and a plan change each set `nextThinkTick = now + 1 tick`, at most one interrupt per NPC per 0.2 s. If more thinks are due than the budget allows, the oldest-due run first (ties by slot) and the rest slip one tick. A think never slips more than 6 ticks; if it would, the *lowest-relevance* thinks for this tick are skipped instead (their NPC keeps the current intent).

**Relevance** (used for LOD caps and for what gets dropped):

```
relevance = 1 / (1 + d_player / 30 m) + 0.5 × engaged + 0.3 × on_screen + 0.4 × holds_token + 0.2 × is_leader + 0.3 × is_companion
```

**Over budget, what gets dropped first** (by the quality governor, b.5):

| Level | Effect |
|---|---|
| Q0 | Normal |
| Q1 | Simplified NPC think 1.0 → 2.0 s; civilians' perception updates halved |
| Q2 | Path budget 1,500 → 1,000 expansions; cover rescoring intervals ×2; unaware perception updates ×2 |
| Q3 | Full-NPC cap 40 → 28 (lowest relevance demoted first); non-token full NPCs think at half rate |

**Never dropped:** weapon state machines, telegraph timers, the token holders' perception (0.1 s), hit and near-miss placement, the projectile spawn of a shot already committed, barks marked `exploitable` (they must stay truthful).

### b.4 Simulation levels of detail

Our AI levels map onto the systems NPC LOD rings (systems 3.1) but are promoted by *combat relevance*, not only distance, because a rifleman at 300 m shooting at the player must be fully simulated.

| Level | Systems ring | Who | What runs | Cost per NPC |
|---|---|---|---|---|
| **A0 Full** | L0, extended | Within 90 m, or engaged with LOS to the player inside 1.2 × weapon effective range, or holding any token, or within the player's scope view (magnified) inside 400 m. Cap 40 (setting 24 / 40 / 56) | Everything: per-part perception, utility brain, behaviours, steering, real projectiles | ≈ 45 µs average |
| **A1 Simplified** | L1 | 90 to 400 m, not engaged with the player | Perception: one torso ray per 0.5 s, sight range ×0.5 (systems). Brain 1 Hz with the non-combat intent subset. Movement along road graph or coarse path at fixed speed, no avoidance, motor every 4 ticks. NPC-vs-NPC fights at this level use real projectiles but 1 ray per perception update and no cover peeking (they stand behind the cover point and fire) | ≈ 6 µs |
| **A2 Statistical** | L2 | 400 m to 2 km | No individual simulation. Groups are records `{squadId, pos, members[{archetype, hp_frac}], morale, activity}`. Clashes between hostile groups resolve by the exchange model below | ≈ 0.5 µs per group per second |
| **A3 Dormant** | L3 | beyond 2 km | Nothing; reconstructed on approach (systems rule) | 0 |

**Promotion and demotion.** Promote A1 → A0 when any A0 condition holds. Demote A0 → A1 only when **all** hold for 5 s: beyond 130 m (40 m hysteresis), not engaged with the player or a companion, not on screen, no token. If the A0 cap is full, a promotion demotes the lowest-relevance A0 NPC that is not within 30 m of the player and holds no token; if none qualifies, the promotion waits (the NPC stays A1 and is not allowed hit-intent shots at the player). Promotion to A0 places the NPC on the nearest cover point within 6 m if it is in combat (no "popping out of thin air in the open").

**Statistical exchange model (A2 clashes, e.g. a posse catching a gang out of sight).** Each second:

```
power(G) = Σ members (0.5 + accuracy_skill) × hp_frac × weapon_class_k     // k: pistol 1.0, repeater 1.4, rifle 1.6, shotgun 0.8
P(G1 loses a member this second) = clamp(0.04 × power(G2) / max(1, |G1|), 0, 0.5) × cover_k(G1)   // cover_k 0.6 if G1 is in a settlement or camp
morale(G) -= 12 per member lost; a group at morale < 20 routs (moves away 300 m) and the clash ends
```

Rolls come from `rng("ai_stat", seed, clashId, second)`. When the player comes within 400 m of an ongoing clash, the groups promote: survivors spawn on cover points around the clash centre (deterministic order), wounded members (hp_frac < 0.5) spawn downed or limping, and the fight continues at A1 or A0.

### b.5 Determinism rules

1. **Randomness.** All AI randomness uses counter-based named streams, following systems 1.3: `rng("ai", worldSeed, npcUid, counter)` per NPC, `rng("ai_squad", worldSeed, squadId, counter)`, `rng("ai_stat", ...)`, `rng("barks", ...)`. Implement as `hash2i`-style mixing of (seed, stream hash, uid, counter) to a float. Counters are saved. No `Math.random`.
2. **Order.** Every loop over NPCs runs in ascending slot order; slots are assigned in uid order at promotion. Never iterate a `Set` or `Map` whose insertion order depends on timing.
3. **Budgets are work units, not milliseconds.** Rays, thinks, node expansions and queries are counted. A wall-clock *quality governor* samples the measured AI cost every 300 ticks and may change the quality level Q0..Q3; the change is applied on a tick boundary and **recorded as an input event** in the replay. A server or a CI replay pins the level. Same inputs, same fight.
4. **World time.** AI uses world `dt` (scaled by the Gilded Hour). Schedules (`nextThinkTick`) are in world ticks: a world-time accumulator advances by `dt × world_scale` and AI stages run when it crosses a 1/60 s boundary. In the Hour at scale 0.4, AI therefore runs 0.4 times per real tick on average: cheaper, and exactly the same decisions per world second.
5. **Math.** Use only `+ − × ÷ sqrt` and our own table or polynomial versions of `exp`, `sin`, `cos`, `atan2` in AI decision code (a 1024-entry table is enough for response curves), because `Math.exp` and friends are not guaranteed bit-identical across JavaScript engines. Rendering may use `Math`.
6. **Physics queries.** Ray casts go through one wrapper that sorts hits by (time of impact, collider id) so ties are stable. Rapier must be built or configured for cross-platform determinism (assumption A7).
7. **Worker results.** Nav tiles are pure functions of (worldSeed, tile coordinates, collider list). The sim requests a tile at tick T and may use it from tick T + 30. If the worker is late, the sim builds that tile synchronously on the main thread (same code, same result) rather than waiting.
8. **Frustum and player inputs** are sim inputs: copied in at tick start and recorded.

---

## c. Perception

The awareness meter, its 0..100 scale, its fill rates and the witness ranges are systems-owned (systems 1.5, `law.json perception`). We use the same meter for combat and extend it: an NPC notices with the systems ranges, and once alerted or engaged it *tracks* at much longer combat ranges. All values in `perception.json`.

### c.1 States

| Awareness | State | Combat meaning | Over-head icon (systems) |
|---|---|---|---|
| 0–29 | unaware | patrol or schedule | none |
| 30–69 | suspicious | `investigate`; weapon not raised | grey "?" |
| 70–99 | alerted | weapon raised, moves to cover, `search` if target unknown | white eye |
| 100 | engaged | full combat; hit-intent shots allowed | red eye |

Instant engagement (`engaged_on`): hit by a projectile, a near miss within 1.5 m, an ally killed in view, seeing a weapon fired at an ally, or being told a position by an ally's bark. Engaged holds for 8 s after contact is lost, then decays at the systems drain rate.

### c.2 Vision

```
fill_per_s = F(d) × vis_frac × light × stance × motion × size × cone × profile.fill_mult
F(d)       = lerp(60, 10, clamp((d - 5) / (range - 5), 0, 1))     // systems 1.5: 60/s at 5 m, 10/s at the range edge, 0 beyond
range      = notice_range[light] × profile.sight_mult × weather × (alerted ? 2.0 : 1.0)     // engaged: engaged_track_range
```

| Term | Values |
|---|---|
| notice range (unaware or suspicious) | day 45, dusk 32, moonlit night 20, dark night 15, lit target at night 30 m (systems values extended to dusk and moon) |
| engaged track range | day 350, dusk 220, moon 90, dark 60, lit target at night 150 m. `keen` profile ×1.25; binoculars (`keen`, `sentry`) ×2 inside an 8° cone |
| light | day 1.0, dusk 0.7, moon 0.45, dark 0.3, lantern-lit 1.0, interior lit 0.9, interior dark 0.35. A muzzle flash makes the shooter "lit" for 1.5 s |
| weather (range) | clear 1.0, rain 0.75, heavy rain 0.55, fog 0.4, snow 0.7, dust storm 0.45 |
| stance | standing 1.0, crouched 0.6 (systems), cover hidden 0, cover peeking 0.5, swimming 0.3, underwater 0 |
| motion | still 0.6, walk 1.0, run 1.4, sprint 1.8, mounted walk 1.2, trot 1.5, gallop 2.0 |
| size | on foot 1.0, mounted 1.5, wagon 2.0 |
| cone (half-angles) | focus ≤ 30°: 1.0; main ≤ 55° (110° cone, systems): 0.7; peripheral ≤ 110° and inside 10 m by day, 5 m by night: 0.35 |

**Partial visibility of blocky body parts.** The target has six sample points (head 0.15, torso 0.35, each arm 0.10, each leg 0.15 by weight). `vis_frac` = sum of the weights of the visible points. To stay cheap, each update casts only 3 rays (inside 30 m) or 2 (beyond), rotating through the points: head and torso every update, plus one of the four limbs in rotation. The estimate converges over 2 to 3 updates. A ray through a smoke puff multiplies that point's visibility by 0.4 (gunplay `SMOKE_LOS_BLOCK` 0.6). A crouched target in grass or scrub (scatter density from `scatter.ts`) gets ×0.5. The target counts as **visible** when `vis_frac ≥ 0.15`.

**Update intervals per (observer, target) pair:** engaged 0.1 s, alerted 0.25 s, unaware near (inside notice range) 0.5 s, unaware far 1.0 s. Pairs beyond the current range cost nothing (distance check first, cone check second, rays last).

**Readable stealth.** The fill rate is shown through the systems icons, and we add a **tell** the player can read without UI: at awareness 30 the NPC stops and turns its head toward the stimulus; at 50 it takes a step toward it and its hand goes to its holster; at 70 the weapon comes up. Detection never jumps from 0 to 100 by sight alone faster than 0.6 s (cap the fill at 160/s), so a player who walks into view at 5 m still sees the head turn.

### c.3 Hearing

A noise event `{pos, radius, kind}` is heard by an NPC at distance `d` if `d ≤ radius × hearing_mult × masking × occlusion`.

| Source | Radius (m) |
|---|---|
| Gunshot | the weapon's `noise_radius_m` (180 for most firearms, 150 smokeless, 30 Sparrow .22, 15 bows, 10 thrown) |
| Footsteps | crouch-walk 1.5, walk 4, run 10, sprint 16, landing 12, slide 8 |
| Surface multiplier | grass 0.7, dirt 1.0, gravel 1.25, boardwalk 1.5, interior wood 1.4, stone 1.2, snow 0.6, mud 0.8, sand 0.7, shallow water 1.6, rail ballast 1.3 |
| Horse | walk 12, trot 25, canter 35, gallop 50 |
| Other | reload clicks 6, lever 8, hammer cock 5, fuse hiss 15, door 10, glass 25, body fall 12, bark 35, whistle 120, town bell 400, scream 40, spurs 15, bowstring 20, crank gun spin-up 60, flash powder 60 |

**Occlusion, kept cheap.** No ray casts for sound. Each position knows its *room id* (building id + storey, or 0 for outdoors) from the nav layer it stands on. Same room ×1.0; different rooms of the same building ×0.5; inside vs outside ×0.35; through walls capped at 40 m for gunshots (systems). Terrain: one heightfield sample at the midpoint; if the terrain there is more than 2 m above the straight line, ×0.6. Masking: thunder ×0.5, a train within 60 m ×0.4, heavy rain ×0.7, a crowded saloon ×0.6, rapids ×0.6.

**What hearing gives.** A gunshot inside half its radius: awareness to at least 70 (alerted) and a memory entry at the shooter's position with error 5% of the distance. Beyond half: awareness to at least 30 (suspicious) and a direction only. Footsteps and other sounds add awareness `25 × (1 − d / r)` once. Hearing never identifies who (systems rule).

### c.4 Memory and last-known position

- 4 memory slots per NPC (oldest, lowest-threat evicted).
- Each slot keeps the last-known position (LKP) and an uncertainty radius that grows: `r = 1.0 + 3.0 m/s × (t − lkpTime)`, capped at 30 m. Confidence `exp(−Δt / 8 s)`.
- Velocity is an exponential moving average with time constant 0.25 s (it drives the shooter's lead; see h.3: a sudden reversal makes the lead wrong, which is the player's dodge).
- After 12 s without contact the NPC searches (f.13). After the search (30 to 60 s) it returns to alerted patrol; after 120 s with nothing, calm.
- The NPC remembers the player's last 3 **peek spots** (positions where the player was peeking or leaning) for 6 s. A peek within 0.8 m of a remembered spot is pre-aimed (h.2).

### c.5 Communication between allies

Allies share information only by **barking it**, so the player hears every handoff.

- A bark carrying information (`spot_enemy`, `lost_target`, `player_in_cover_callout`, `peek_spot_callout`) shares the speaker's best memory slot with allies inside the shout radius (35 m outdoors, 20 m same room, 12 m other rooms) after a delay of 0.5 to 0.9 s. Receivers get the LKP with the speaker's uncertainty + 2 m, source `told`.
- Out of shout range, a leader's whistle (120 m) or a bell (400 m) spreads **alarm only** (state alerted, no position).
- **Alarm propagation** through a settlement: each alerted NPC relays to others within 40 m after 0.8 s (one hop per 0.8 s). A town bell or a guard's alarm reaches everyone within 400 m. The telegraph to other towns is systems' (60 s).
- A dead or gagged NPC cannot bark. Killing the spotter before his bark finishes (a 0.5 to 0.9 s window) stops the handoff. That is a deliberate, learnable skill.

### c.6 Near misses and being shot at

Gunplay's projectile system emits a near-miss event for every projectile whose closest approach to an NPC's capsule is under 1.5 m. The NPC: suppression +0.15 (gunplay K.6), morale −2, awareness to 100 with the shooter's position (error 3% of the distance), a flinch (procedural head duck, within 1 frame), `m_flinch` 0.8 for 0.3 s, a think interrupt, and a `near_miss_reaction` bark at most every 5 s. Cover hits: +0.3 suppression (gunplay). This is the rule that makes every shot the player fires matter, even the misses.

### c.7 The Gilded Hour and NPC time

The Hour slows world time (gunplay F.1). The AI lives entirely in world time: perception fill, reaction delays, telegraphs, think schedules, behaviour timers and morale recovery all use world `dt`. At Standard (scale 0.4) a 0.6 s telegraph lasts 1.5 real seconds, and a 0.35 s reaction lasts 0.875 real seconds. Accuracy is not reduced (gunplay F.1). The AI does not "know" the Hour exists: it does not change tactics, so the Hour is a skill tool, not a mode the enemies counter. (Proposal, owner's choice: Legend-only, the boss archetype barks `taunt` when the Hour starts.)

---

## d. Navigation without a baked navmesh

### d.1 The hybrid

| Layer | What | Built | Used for |
|---|---|---|---|
| **Road graph** | Nodes at road and rail intersections, bridges, fords and every 100 m along roads, trails and rails, from `world.json` `roads`, `rails`, `road_crossings` | Once at world load (a few thousand nodes, < 50 ms) | Travel over 150 m, riders, posses, reporters, the horse recall path |
| **Nav tiles** | 64 × 64 m grid tiles: 0.5 m cells in *built* tiles (any building collider or a settlement radius), 1.0 m cells elsewhere. Height, walkability, cost, clearance, room id, cover points, entrances | In a worker as terrain chunks stream, within 200 m of the player | All combat and town movement |
| **Building layers** | One small 0.5 m grid per storey and roof of each building with `meta.interior` or a walkable roof | With the tile that holds the building | Interiors, upper floors, rooftops |
| **Off-mesh links** | Doors, stairs, ladders, vaults, jump-downs, windows, fords, bridge ends, train-car joints, boarding points | With tiles and layers | Connecting layers |
| **Steering** | Path following + local avoidance | Every tick | Smooth motion, no collisions with allies |

Long paths run hierarchically: road graph or tile-level abstract graph (HPA*-style entrances between tiles) first, then cell-level A* only for the next two tiles (lazy refinement).

### d.2 Tile contents

| Field | Type | Notes |
|---|---|---|
| `h` | Int16 per cell | height in cm relative to the tile's base height |
| `flags` | Uint8 per cell | walkable, road, interior-footprint, water-wade, water-swim, vaultable-edge, cover-adjacent |
| `cost` | Uint8 per cell | base 10; road 8; scrub 12; mud 15; wade 30; swim 100 (flee only); slope penalty `+ 20 × max(0, slope − 15°)/20°` |
| `clear` | Uint8 per cell | clearance in cells (distance transform). Agent radius 0.35 m; horses need ≥ 0.8 m |
| `region` | Uint16 per cell | connected-component label (fast "is it reachable?" test) |
| `entrances` | ≤ 8 per side | border spans with their intra-tile distance table |
| `cover` | ≤ 1024 points | see e.1 |
| `links` | list | off-mesh links touching the tile |

Memory: a built tile is 128 × 128 cells × 6 bytes ≈ 96 KB; about 50 tiles live within 200 m, so ≈ 5 MB worst case.

### d.3 Building a tile (pure, in a worker)

1. Sample `Terrain.height` at each cell centre (the engine's pure function). Water depth from the terrain sample's river and lake fields.
2. Rasterise every kit collider in the tile (yawed boxes) into cells: a cell is blocked if the box's bottom is below `h + 1.7 m` and its top above `h + 0.45 m` (step height). Colliders tagged `cover_low` of height ≤ 1.2 m and depth ≤ 0.8 m mark a **vault link** instead of a plain block.
3. Walkable if the slope to every 4-neighbour is ≤ 35° and the step ≤ 0.45 m. Wade if depth 0.6 to 1.2 m, swim above 1.2 m (systems 2.3.5).
4. Distance transform for clearance; connected components for regions.
5. Entrances per border and intra-tile Dijkstra between them.
6. Cover points (e.1).
7. Links: door, stairs, ladder, vault, jump-down, window, ford, bridge (d.5).

**Cost:** about 16k height samples at ~1.5 µs plus rasterisation and the transforms: 30 to 40 ms per built tile in a worker; 8 to 12 ms for a 1 m wilderness tile. At a full gallop (15 m/s) the player crosses a 64 m tile every 4.3 s, so the worker needs about 2 tiles per second. Main-thread cost to accept a tile and link it: under 0.2 ms. If a tile is needed and not ready at its deterministic commit tick, the main thread builds it synchronously (b.5 rule 7); this should only happen after teleports, which already show a fade.

### d.4 Path service and budget

- A* on cells (octile heuristic, costs above), Uint32 open list as a binary heap in a preallocated typed array, closed set as a tile-local generation-stamped Uint16 array (no clearing cost).
- **Budget: 1,500 node expansions per tick across all requests** (≈ 0.4 ms). Requests are sliced across ticks; each request has a cap of 4,000 expansions, after which it returns a **partial path** to the explored node closest to the goal.
- Priority queue of requests: 0 cover moves under fire, 1 flank and rush, 2 search and regroup, 3 civilians, 4 travel. Within a priority, oldest first, ties by slot.
- A typical 25 m cover move in a 0.5 m town tile expands 300 to 800 nodes: 2 or 3 such requests resolve every tick.
- Paths are string-pulled (funnel over the cell corridor) and cached per (start cell, goal cell) for 2 s.
- Squad-mates moving to nearby goals share the first request's corridor (the second request starts from the corridor).

### d.5 Doors, stairs, interiors, rooftops, ladders, fords, bridges

| Link | Source | Cost | Behaviour |
|---|---|---|---|
| Door | collider tagged `door` | 0.6 s if closed, 0 if open | NPC opens (sound 10 m). Defenders may close doors (defend_building) |
| Stairs | collider tagged `stairs` | ×1.6 time | Links two storey layers |
| Ladder | **needs a kit tag or anchor `ladder`** (assumption A3) | 1.2 m/s climb | No firing while climbing; NPCs on ladders are free targets (intended) |
| Vault | `cover_low` ≤ 1.2 m high, ≤ 0.8 m deep | 0.5 s | Same heights as the player's vault (systems 2.3.4) |
| Jump-down | Roof, balcony or ledge edge with drop ≤ 3.5 m | 0.4 s | One-way. NPCs take no fall damage below 4 m (systems 2.6) |
| Window | **needs a kit tag `window`** (assumption A3) | 0.8 s (climb through) | Also a firing post for defenders |
| Ford | River cells with depth < 1.2 m along a crossing in `world.json road_crossings` or any wadeable cell run | wade cost | Horses cross at trot |
| Bridge | Bridge deck colliders (`floor`) plus `road_crossings` kind bridge | road cost | Bridges are chokepoints: tactical queries tag them |

**Interiors.** A building layer's cells come from its `floor` colliders per storey; walls block; door links connect the ground storey to the street tile. Each storey is one *room id* unless interior walls split it (flood fill), which also feeds sound occlusion.

**Rooftops.** Roof colliders with slope ≤ 20° (flat roofs, false-front walkways) become roof layers. Parapets ≥ 0.6 m are cover. Roof access is via stairs, ladders or exterior stairs; jump-downs connect roofs to the street. Marksmen love roofs (`height` term in cover scoring).

### d.6 Trains and wagons

- Each car type has a **car-local nav layer** built once from its kit colliders: aisle, platforms, roof walkway, with links between cars (coupler step 0.4 s), roof ladders and doors.
- An NPC on a train stores its position in car-local coordinates; the world transform is applied every tick. Paths across cars are planned on the train's local graph (cars in order), which never needs rebuilding while the train moves.
- **Boarding links** are dynamic: from the ground when the train is below 3 m/s; from a horse alongside within 1.5 m when the speed difference is below 2 m/s (outlaws boarding at a gallop; the horse agent provides the "match speed alongside" steering target).
- Guards defending a train use firing posts generated from car windows, platforms and roof parapets (f.17).
- Wagons and stagecoaches are tiny moving layers with seats as firing posts and the wagon body as `cover_low` (hardwood).

### d.7 Mounted movement

- NPC riders do not drive horse physics directly. They output the same control intent the player's controls produce (target gait, steering yaw rate, cruise) into the horse locomotion of the horse agent, so NPC horses obey the same gaits, turn limits, spooking and throw rules (horses b, d.4).
- Paths for riders use the 1 m layer with clearance ≥ 0.8 m, ignore solids under 0.45 m (horses hop them, horses b.7), prefer roads for anything over 150 m, and are smoothed to a minimum turn radius `r = v² / 6 m/s²`.
- Look-ahead point for steering: `3 m + 0.6 s × v`.
- NPC horses spook like any horse; a spooked NPC horse can throw its rider (horses d.4). Riders try to dismount behind their horse or cover when their mount panics.

### d.8 Crowds in towns and the city

- Calm crowds: schedules on paths (systems), local avoidance only.
- **Panic uses flow fields**, not paths: a panic source (gunfight, explosion, stampede) creates one Dijkstra field over the tiles within 120 m whose goals are safe cells (building doors away from the source, alleys, the field's edge), with a cost bonus for being far from the source and from known fire lanes. All fleeing civilians descend it: zero per-NPC path cost. Built in 2 to 3 ticks of path budget. At most 3 live fields; a new source within 30 m of an existing one updates it instead.
- **Fire lanes:** each tick the line from every token holder to its target is registered as a capsule (radius 1 m). Civilians and companions avoid crossing live lanes (steering cost), and a civilian inside one cowers instead of running across.
- Grand Terminus density (Phase 6 "Big City" too) relies on the same fields plus A1 simplification for everyone beyond 40 m.

### d.9 Steering, avoidance and stuck handling

- Path follow with look-ahead 1.2 m on foot.
- Local avoidance: sample 8 candidate velocities around the desired one; score by deviation and time-to-collision with up to 6 neighbours within 4 m (from gunplay's 8 m character grid). About 5 µs per NPC.
- **Stuck:** progress under 0.3 m over 2 s while moving → repath. Three repaths in 10 s → mark the current link or corridor bad for 30 s. Stuck 8 s and not on screen → snap to the nearest walkable cell within 3 m. Never teleport on screen.

### d.10 When no path exists

1. Target in another region (region labels differ): path to the closest cell of the NPC's own region to the target.
2. If the target is within weapon range from there, fight from the best cover in the NPC's region.
3. If it is not (player on an inaccessible roof): hold, bark a `taunt` ("come down here"), throw explosives if the archetype has them, and the squad plans `hold_and_suppress` on the access points (ladders, stairs) instead of the player.
4. Search with no reachable sectors: give up after 10 s and return to patrol.

---

## e. Cover

### e.1 Generating cover points

From kit colliders (model-local boxes, transformed into the world) and from terrain, inside the tile build (d.3).

For each collider tagged `cover_low`, `cover_high`, `wall`, `door`, `roof` (parapets), or `prop` with height ≥ 0.6 m:

1. **Height class** from the top above local ground: < 0.6 m none; 0.6 to 1.3 m `low`; 1.3 to 1.5 m `low_tall` (stand to fire, crouch to hide); ≥ 1.5 m `high`.
2. For each vertical face at least 0.5 m wide: points every 1.0 m along the face, inset 0.35 m from the face's ends (at least one at the centre), stood off 0.45 m outward.
3. **Peek options:** `low` points get `over` (and `lean` at the two ends). `high` points within 0.6 m of a face end whose corner is exposed (no other collider within 0.5 m) get `lean_left` or `lean_right`; other `high` points are `hide` only (reload and retreat spots).
4. `wall` colliders only produce corner points and door-frame points (not every metre of every wall). `door` colliders produce door-frame points on both sides with `lean`.
5. Reject points on unwalkable cells, inside other colliders or on slopes over 30°. Merge points within 0.5 m.
6. Each point stores `{pos, normal (unit, pointing from the point INTO the cover), heightClass, peekMask, material, colliderId, blockIds[], roomId}`.

**Terrain cover:** cells where the terrain rises at least 0.6 m (low) or 1.0 m (high) within 2 m in some direction (ridge crests, ditches, banks), one point every 3 m along the run, material `packed_earth`. **Trees and rocks** from the scatter system: trunks of radius ≥ 0.2 m give 4 lean points; rocks ≥ 0.6 m high give low or high points, material `stone`.

**Material** is needed for scoring and comes from the collider. Kit colliders have no material field today (assumption A2); until they do, use `cover.json materials.from_tag_default`.

Typical counts: a town tile 200 to 600 points, wilderness 20 to 150. Cap 1,024 per tile.

### e.2 Protection test (no ray casts)

For a cover point P (normal **n** into the cover, top height `top_y`) and a threat T (eye position):

```
dir      = normalize((T - P).xz)
cosA     = dot(n, dir)
horiz    = smoothstep(cos(θmax), cos(θmax) + 0.25, cosA)        // θmax: low 55°, low_tall 60°, high 65°, lean 50°
H        = P.y + hide_head_h                                   // hide head height: low 1.0, low_tall 1.15, high 1.65 m
d        = |T - P|.xz
y_face   = T.y + (H - T.y) × (d - 0.45) / d                    // height of the threat→head line where it crosses the cover face
vert     = (y_face < top_y - 0.05) ? 1 : 0                      // a threat on a roof above low cover breaks it
prot(P,T)= horiz × vert
```

The same function measures the **player's** cover from an NPC's point of view (e.7) and gives the flank term.

### e.3 Scoring

Candidates: up to 48 points within 25 m (rusher: around the target; others: around the NPC), excluding points reserved by another NPC, points inside a danger zone, and points with `prot_primary < 0.3` (except for flank and advance transit points).

```
S(P) = Σ_k w_k × term_k(P)        (weights per cover profile: cover.json profiles)
```

| Term | Formula (0..1) | Notes |
|---|---|---|
| `prot_primary` | `prot(P, primary threat)` | e.2 |
| `prot_others` | mean `prot(P, T_i)` over other known threats (threat-weighted) | |
| `material` | quality: stone, brick, iron, steel 1.0; earth, sandbag 0.85; adobe 0.8; hardwood 0.55; hay 0.4; pine 0.35; glass, cloth 0 | gunplay B.6 materials |
| `integrity` | remaining HP fraction of the point's blocks (1 if indestructible) | gunplay B.6 block HP |
| `range_fit` | `exp(-((d_T - r_pref) / (0.5 × r_pref))²)` | archetype preferred range |
| `fire_lane` | 1 if the peek position (point + 0.45 m toward the threat, at peek height) has LOS to the target | ray, only for the top 6 (lazy) |
| `height` | `clamp((P.y - T.y) / 4, -1, 1)` | marksmen like roofs |
| `flank` | `1 - prot_player(T_cover, P)`: how badly the player's own cover protects him from P | 0 when the player is not in cover |
| `objective` | 1 at a defended objective's firing posts, falling to 0 at 15 m | defend, anchor |
| `travel` (−) | `path_len_est / 20 m`, clamped 0..1 | Euclid × 1.3 before a path exists |
| `exposure` (−) | fraction of 3 m samples along the straight route with `prot` < 0.3 against the primary threat, × (threat aiming at me ? 1 : 0.5) | cheap, no rays |
| `danger` (−) | max over danger zones of `1 - d/r` | dynamite 5.5 m, firebomb pool 3.5 m, recent ally hit 3 m (10 s memory), the player's aim line 3 m |
| `crowd` (−) | 0.5 per ally point within 2.5 m, cap 1 | spreads the squad out |
| `aimed_at` (−) | 1 if the player's aim ray passed within 3 m of P in the last 0.5 s | don't walk into the crosshair |
| `current` | 1 for the NPC's current point | hysteresis |

**Procedure:** score all candidates without rays, sort, validate the top 6 with the `fire_lane` ray (and one LOS ray from the threat to the hide position to confirm protection), pick the best, reserve it. Cost: about 48 × 1.5 µs + 12 rays ≈ 0.12 ms. Rescore every 1.0 s while in cover, 0.5 s while moving, and on any invalidation event.

Example weights (rifleman): `prot_primary 3.0, prot_others 1.0, material 1.0, integrity 0.8, range_fit 1.5, fire_lane 2.0, height 0.3, flank 0.3, objective 0.5, travel −1.5, exposure −1.5, danger −3.0, crowd −1.0, aimed_at −1.5, current 0.8`. All ten profiles are in `cover.json`.

### e.4 Peeking, leaning, blind fire

| Step | Time | Exposure (gunplay K.5) |
|---|---|---|
| Hide | `hide_s` from the archetype (greenhorn 0.8–1.6, gunhand 1.0–2.5) | 0 |
| **Hat tell** | the hat rises above the cover 0.3 s before the peek (low cover) or the brim leads the lean (high cover) | hat only (shooting it off: gunplay C.6) |
| Peek up / lean out | 0.25 s / 0.22 s | 30% (head and gun arm) |
| Acquire | tracking resumes (`tTrack` kept at 50% if the target was seen within 3 s) | 30% |
| Telegraph (token holders) | 0.6 s Standard (gunplay K.4) | 30% |
| Fire | 1 to 3 shots (`max_burst_shots`) at the weapon's real cycle | 30% |
| Duck | 0.2 s | |

`peek_exposure_s` per archetype bounds the total exposure window (greenhorn 2.5–3.5 s: easy to punish; gunhand 1.2–2.2 s). Side choice: repeat the previous side with 70% probability (learnable), always switch after being hit or near-missed while peeking from that side. `low_tall` cover: stand to fire (55% exposed). **Blind fire:** when suppression > 0.6, the NPC fires over or around cover without exposing its head: 15% exposure, spread +8°, and never a hit-intent shot (it uses the miss placement, h.4).

### e.5 Tables, destruction, leaving cover

**Flipping tables.** Props with a `flippable` tag (assumption A3) within 3 m, when no cover point exists within 6 m: flip in 0.7 s (loud, bark), the table becomes a `cover_low` hardwood collider and spawns its cover points. Brutes prefer flipping to finding (archetype `flip_table`).

**Destruction.** On a gunplay block-destroyed event, recompute the affected points (a destroyed upper block may turn `high` into `low`, or remove the point). The occupant gets an interrupt. Gunplay K.5: after 2 penetrating hits through their cover, relocate.

**When to leave cover** (any one triggers a think with `take_cover` re-scored against current cover):

| Trigger | Value |
|---|---|
| Flanked: `prot_primary` of the current point | < 0.3 |
| Penetrations through the current cover | ≥ 2 |
| Dynamite or firebomb landed within | 6 m (always move radially away; never into the player's open lane if another route exists) |
| Target out of weapon range for | > 6 s |
| Stale cover (squad wants pressure) | > 20 s at one point and `aggression` ≥ 0.5 |
| Player within | 4 m (rusher: melee; others: retreat a bound) |
| Squad order | advance, flank, fall back, regroup |
| Ally downed nearby | drag_wounded check |

### e.6 Cover on the move: bounds

Advancing NPCs move cover to cover in bounds of at most 12 m, sprinting, and only when the advance token is held. **Never move while aimed at:** if the player's aim ray is within 8° of the NPC when the bound would start, wait up to 1.5 s (the player can "hold" an enemy in place by aiming at him, which reads as intimidation and is a real tactic).

### e.7 How enemies read the player's cover

The movement owner exposes the player's cover state (`none, in_cover, peeking, leaning, blind_firing`) and cover normal (assumption A5). Enemies respond:

| Player does | Enemies do |
|---|---|
| Enters cover | Token holders switch to `suppress` (shots at the cover face: chips blocks, creates near-miss drama), `pinned` timer starts. Barks `player_in_cover_callout` naming the cover object |
| Stays pinned ≥ `pin_time_before_flank_s` (6 s Standard) | Squad plans a flank (g.4): the flank term (e.3) makes points where `prot_player` is low attractive |
| Stays pinned ≥ `pin_time_before_dynamite_s` (10 s Standard) | Throw token offered to a grenadier |
| Peeks twice from the same spot within 6 s | Token holders pre-aim that spot: tracking time is not reset there, and hit chance gets +0.10 (Standard; `peek_spot_punish_add`). Bark `peek_spot_callout` first, so the player learns to vary |
| Blind fires | Enemies duck (suppression from the player's near misses applies as normal) |
| Reloads (heard: reload clicks 6 m; seen) | `enemy_reloading_seen` bark; rush and advance considerations rise |
| Leaves cover and runs | Tokens re-evaluate within 0.5 s; first shot after re-acquire has `m_first` |

---

## f. Combat behaviours

Each intent runs a small state machine. Times are world seconds; `diff.*` values come from `difficulty.json` (Standard shown). "Token" means the squad has granted it (g.2). Every behaviour can be interrupted by the brain at its listed exits; states marked **(no-cancel)** finish first, because they are a promise to the player (a telegraph or a lit fuse).

### f.1 Engage (entry into combat)

| State | Duration | Exit |
|---|---|---|
| React | `t_react` (h.5): 0.35 s gunhand | → Choose |
| Choose | one think | cover point found within 12 m → `take_cover`; none and target ≤ 15 m and rusher → `rush_melee`; none → fire from where it stands, crouched, while a wider query (25 m) runs |
| Bark | `spot_enemy` from the first squad member to see the player (shares LKP after 0.5–0.9 s) | |

The first hit-intent shot at a player who has not seen this NPC is a miss (gunplay A.2 #14). "Seen" = the NPC was inside the player's frustum with `vis_frac` ≥ 0.15 for at least 0.25 s, or it fired a shot the player heard within 40 m.

### f.2 Take cover

| State | Duration | Exit |
|---|---|---|
| Query | 1–2 ticks (e.3) | point reserved → Move |
| Move | path at run (sprint if exposure term > 0.5) | arrived → Settle; point invalidated → Query; hit → continue (no stop) |
| Settle | 0.3 s (crouch or press to the wall) | → `peek_fire`, `suppress` or `reload_in_cover` |

### f.3 Peek and fire

See e.4 for the cycle. With a fire token, shots are hit-intent (rolled, h.2) after the telegraph. Without one, the NPC peeks and fires suppression shots (miss placement) at `suppression_shot_interval_s` 0.8–1.6 s. Exits: token lost (finish the current shot), magazine below 25% → `reload_in_cover`, cover invalid, plan change.

### f.4 Suppress

Target the player's cover face (or last-known position) at 0.8 shots/s with miss placement on the cover face. Each hit on the player's cover adds to the player's suppression (gunplay E.3) and chips blocks. If the player stands up or leans into the line of fire, the NPC's shot may hit him honestly: it is a real projectile. Ordered by the squad during flanks and bounds. Lasts while ordered or 6 s.

### f.5 Advance (bounding)

| State | Duration | Exit |
|---|---|---|
| Request | bark `covering_fire_request` (0.6 s before moving) | advance token granted |
| Wait for opening | until the player's aim is not within 8° of me, max 1.5 s | |
| Bound | sprint to a cover point ≤ 12 m closer, `range_fit` target `max(r_min, d − 12)` | arrived → Settle; hit → finish the bound at run, morale check |
| Settle | 0.3 s | releases advance token |

### f.6 Flank

| State | Duration | Exit |
|---|---|---|
| Plan bark | leader barks `order_flank` with `{side}` and `{landmark}`; 1.0 s before the flanker moves (**no-cancel**) | |
| Route | path to a flank point (60–120° off the player's facing or off his cover normal, 10–30 m from him) with an `exposure` penalty ×2: flankers go round buildings, not across the street | |
| Move | run; spurs jingle within 15 m (gunplay K.4) | hit → abort plan, take nearest cover; 20 s timeout → abort |
| Attack | at the flank point: immediate token priority ×1.5 for 4 s | |

While the flanker moves, at least two others `suppress`. The plan aborts if the flanker is hit, killed or the player turns to face the flank side and aims within 15° of the flanker.

### f.7 Retreat (fall back)

Bound backward to cover 8–20 m farther from the threat, with an `exposure` penalty ×1.5 and `range_fit` ignored. One bound per order; the squad alternates (one moves, others suppress). Bark `order_fall_back`. Lasts until squad morale > 50 or the fallback anchor is reached.

### f.8 Regroup

Move to the squad's rally cluster (a set of cover points 10–25 m behind the squad's centroid, away from the player) by the safest path. At the rally: 3 s settle, squad morale +10, leader (or successor) re-plans. Triggered by dispersion > 30 m or leader death.

### f.9 Rush with melee

| State | Duration | Exit |
|---|---|---|
| Bark | `charge` 0.5 s before running (gunplay K.4) (**no-cancel**) | |
| Charge | sprint (rusher 7 m/s × `move_speed_mult`), slight zigzag ±1 m at 1 Hz, from ≤ 15 m | hit with damage ≥ 25 → stagger (gunplay C.3) and 50% chance to abort |
| Contact | at 2 m: shotgun hip-fire (hit-intent roll at ×1.0 range term) or melee (systems melee: haymaker windup 0.35 s, telegraphed) | |
| Recover | 1.0 s; then `take_cover` or keep brawling (brute) | |

Rush tokens: 1 (Standard). A rusher never charges a player who is aiming at him within 5° and not reloading, unless he is a brute (who does it anyway, comedically).

### f.10 Reload in cover

Uses the weapon's real reload state machine (gunplay D; an NPC Arbiter takes 3.25 s and the gate clicks are audible at 6 m). Bark `reloading` if allies are within 20 m and the reload is longer than 1.0 s. That bark is always true. Cancels into firing only if the player appears within 6 m.

### f.11 Throw dynamite (readable telegraph)

| State | Duration | Exit |
|---|---|---|
| Granted | throw token (1 per squad, squad cooldown 10 s Standard) | target point = player's cover point, else LKP |
| Light | 0.4 s: match strike, fuse sparks (bright, sound 15 m hiss), bark `fire_in_the_hole` (**no-cancel** from here) | |
| Windup | 0.8 s exposed (arm up, stands from cover): **shooting the stick or the thrower's hand detonates it on him** | thrower killed → stick drops at his feet with its remaining fuse |
| Throw | arc solved with gunplay's ballistics for thrown objects; landing error 1.5–3.0 m; never lands within 1.5 m of an ally's position | |
| Fuse | the thrower cooks so that landing-to-blast = `diff.dynamite_min_land_to_blast_s` (1.6 s Standard), never less | |

Rules: no throw if an ally is within 6 m of the target point; no throw while the player is within 8 m of the thrower (self-damage); firebombs use the same machine with a 0.4 s hiccup tell and leave a fire pool (systems owns fire spread). Blast: gunplay D.12 (220 at the centre, 0 at 4.5 m).

### f.12 Investigate

Walk (weapon lowered for suspicious, raised for alerted) to the stimulus position; look around for 3 s; if nothing, return. Barks a suspicious line. A second stimulus while investigating raises awareness by its normal amount + 10.

### f.13 Search

| State | Duration | Exit |
|---|---|---|
| Plan | squad leader splits the area around the LKP into sectors (one per searcher, 90° each), bark `search_start` | |
| Sweep | each searcher visits hide points (cover points, doorways, behind wagons) in its sector, ordered by distance from the LKP, radius growing 5 → 25 m | sight of target → engage (awareness 100 instantly if within 15 m) |
| Peek corners | at doorways and corners: 1.0 s pause, weapon raised | |
| Give up | after 30–60 s, bark `search_give_up`, return to alerted patrol | |

Searchers stay at least 6 m apart. A searcher who finds a body barks `man_down` and the search radius resets on that spot.

### f.14 Flee

Pick the flow-field or path away from the threat to a retreat point (their horse within 60 m, a building door, the edge of the fight). Drop the long gun (50%). Never fire while fleeing. Bark `fleeing`. A fleeing NPC who reaches 60 m from the player and has not been fired at for 10 s may rally if its squad still fights and morale has recovered above 30.

### f.15 Surrender

Hands up, drops the weapon (gunplay C.3), often the hat. Sticks in place. A surrendered NPC can be hogtied or arrested (bounty alive, systems). Nobody shoots a surrendered NPC except the player; lawmen and companions stop. **Fake surrender** (only `fake_surrender: true` archetypes, e.g. trick shooter): readable tell (one hand stays at the hip), and he only re-arms if the player turns away (aim more than 60° off him) for 3 s within 15 m. Never on Relaxed.

### f.16 Drag a wounded friend

| State | Duration | Exit |
|---|---|---|
| Decide | ally downed within 10 m, route `exposure` < 0.5, no token, courage ≥ 0.5 | |
| Bark | `medic_drag` 0.4 s before moving | |
| Go | run | hit → abort |
| Drag | grab (0.6 s), walk backward 1.2 m/s to the nearest cover ≤ 8 m, both exposed | arrived → the downed ally's bleed-out is paused (stabilised, out of the fight, still hogtie-able) and squad morale +10 |

The classic dilemma: the rescuer is exposed. Shooting the rescuer is legal and works; letting them drag is a moment of mercy (Decency is systems' business).

### f.17 Mounted ride-by and charge

**Ride-by (riders, posses):**

| State | Duration | Exit |
|---|---|---|
| Line up | choose a pass line parallel to the player, offset 8–12 m, starting 40–60 m away | |
| Approach | gallop along the line | |
| Fire window | while the lateral range is under 15 m: shots only at the **stride apex** (gunplay E.7: ×0.6 spread; our accuracy `m_mount` 0.35 × 1.3 apex bonus), sidearm fire arc ±170° | |
| Pass and loop | continue 30–50 m beyond, turn (canter radius), next pass from the other side | rider dismounts after 3 passes or if the horse is wounded |

**Charge (brute riders, bosses):** straight at the player at gallop from ≤ 50 m, bark `charge` 1.0 s before, firing at the apex; the trample rules are the horse agent's (horses b.7.7). Charges break off at 6 m if the player is behind cover taller than 1.2 m (the horse refuses).

Mounted NPCs shoot riders, not horses (gunplay K.10), except archetypes with `targets_horses` (none by default).

### f.18 Sniper duel

| State | Duration | Exit |
|---|---|---|
| Overwatch | at a high firing post (roof, ridge, water tower; `height` term high); scope glint whenever it faces within 15° of the player inside 150 m (gunplay K.4) | |
| Aim | 1.0 s glint telegraph before each hit-intent shot beyond 60 m | |
| Fire | one shot; reload in the post (single-shot rifles 1.1–1.3 s) | |
| Relocate | after 2 shots, or after 2 player near misses within 2 m, move to another post 20–60 m away (the move is visible: crouched run along the roof) | |

**The duel:** if the player aims a scoped weapon at the sniper, the player's own scope glints (proposal for gunplay: a symmetric 0.5 s glint on the player when ADS with a scope facing an NPC within 150 m in daylight). The sniper sees it (if inside its cone) and either ducks (50%) or fires first after a shortened 0.6 s glint (50%). Whoever is patient wins. Bark `sniper_glint_callout`.

### f.19 Defending a building

1. On alarm, defenders claim **firing posts**: door frames (both sides), windows (window tag), roof parapets, counters (`cover_low` inside). Posts are cover points with `objective` = 1.
2. One defender (lowest `courage`) is the **runner**: fetches law (systems report race) out of the back door.
3. Doors are closed (and barred if the building has `meta.barrable`, assumption A3) by the anchor nearest each door.
4. Fall-back room: the innermost room with one door. When two defenders are down, the rest fall back there and hold the door frame.
5. Defenders never leave the building except to flee (morale < 15) or when the player leaves the 40 m radius for 20 s (they come out cautiously to search).

### f.20 Defending a train

1. Guards hold posts: platforms between cars (coupling cover), car roofs (parapet-less: low cover from ventilator housings, `cover_low` on kit car roofs), windows.
2. Boarding outlaws (from horses at speed) are priority targets: guards get fire-token priority ×1.5 on any NPC or player within 2 m of a boarding link.
3. A guard inside the express car never leaves it (anchor); the others move car to car on the train's local graph, one car per bound.
4. When the train stops, guards dismount and use trackside cover (rails, ballast banks as terrain cover).
5. Guards wire ahead (systems 8.5) if one reaches the telegraph car or the next station.

### f.21 Ambush

| State | Duration | Exit |
|---|---|---|
| Set | members at hidden posts with LOS to a kill zone (road segment), stance crouched (sight stance ×0.6 for the player's detection of them: they are hidden, not invisible) | |
| Tell | systems rule: a 3 s tell before the trigger (glint, spurs, whinny, campfire smoke) | |
| Trigger | player inside the kill zone, or any ambusher detected (awareness of the player at the ambusher's position is not ours: the player's "spotting" is visual) | |
| Opening volley | all ambushers fire **near-miss shots** (drama distance 0.6–1.0 m: dirt kicks, whizzes, a hat shot off the player is NOT allowed) during the first 1.2 s, bark `spot_enemy` | |
| Fight | normal tokens | |

The opening volley never deals damage on any difficulty. It is the cinematic beat and the player's cue to find cover.

### f.22 Last stand (bosses and some downed NPCs)

Boss at 25% HP (or when its last armour block breaks): bark, stands up from cover, walks toward the player firing (telegraph ×1.5, hit-intent interval −30%), for at most 8 s, then back to cover. Gives the fight a readable climax and a punishable window.

### f.23 Warn and arrest (lawmen)

At Response Tier 1 the deputy *talks* (systems 8.3: fine or warning) and uses no combat. At Tier ≥ 2, the first lawman to see the player barks `warn_law` and waits 1.5 s before any hit-intent shot unless the player has fired at the law in the last 60 s. If the player holds the holster button for 1 s (systems surrender), all lawmen stop firing within 1.5 s, bark `accept_surrender` and one walks up for the arrest. Lawmen never shoot a surrendered player.

