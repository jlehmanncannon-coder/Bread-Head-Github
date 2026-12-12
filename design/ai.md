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
| F2 | Laser-accurate hip-fire | NPC hits are rolled per hit-intent shot with distance, tracking, first-shot, movement, suppression and wound terms, capped per difficulty (0.75 on Hand). A moving NPC fires at ×0.7 (walk) or ×0.4 (run) and never while sprinting | h |
| F3 | Bullet sponges | NPC HP is gunplay's (90 to 175 for grunts; 2 to 3 torso hits). Every hit flinches. No AI rule may raise HP. Bosses use visible armour blocks instead of HP inflation | i, gunplay C.1 |
| F4 | Everyone shooting at once | Attack tokens: only token holders fire hit-intent shots (2/3/4/5 by difficulty). At most 1 off-screen token holder on Hand. Minimum gap between two hits on the player: 0.35 s on Hand | g.2 |
| F5 | Enemies who never react to near misses | Every projectile passing within 1.5 m of an NPC adds suppression (+0.15), costs 2 morale, alerts the NPC with the shooter's direction, plays a flinch within 1 frame and may fire a `near_miss_reaction` bark. Suppression > 0.6 forces blind fire | c.6, h.4, i |
| F6 | Unreadable deaths | Every killing hit: hit-stop (gunplay `TARGET_FREEZE_MS`), a topple along the bullet direction, the hat pops off, the weapon drops with an impulse, the body settles within 1.5 s and then never moves. A nearby ally barks `man_down` within 1.0 s. Downed (not dead) NPCs are visually distinct: crawling, one arm up | i.6 |
| F7 | Surprise damage from off-screen | First shot from an enemy the player has not seen always misses (gunplay A.2 #14). Off-screen token holders are capped. Every hit-intent shot has a telegraph (raise-and-hold 0.6 s on Hand, scope glint 1.0 s beyond 60 m) | g.2, h |
| F8 | Psychic enemies | Perception only from sight rays, hearing radii and barked communication. Memory stores a last-known position with growing uncertainty. No enemy knows the player's position unless a sense or an ally's bark gave it | c |
| F9 | Dithering (NPCs flipping between two choices) | Utility momentum +15% for the current intent, minimum commitment time per intent, cover hysteresis term | b.2 |
| F10 | Enemies stuck on geometry | Stuck detector (progress < 0.3 m in 2 s), repath, bad-link marking, off-screen snap | d.9 |
| F11 | Flanks that feel like cheating | Flanks are squad plans, announced by bark 1.0 s before the flanker moves, limited by a flank token and a cooldown, and abort if the flanker is hit | g.4 |
| F12 | Dynamite as an instant kill | Throw token, `fire_in_the_hole` bark, visible lit fuse, a thrower who can be shot, and a guaranteed 1.6 s between landing and blast on Hand (4.5 m radius; 5 m/s × 1.6 s = 8 m of escape) | f.11 |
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

The Hour slows world time (gunplay F.1). The AI lives entirely in world time: perception fill, reaction delays, telegraphs, think schedules, behaviour timers and morale recovery all use world `dt`. At Hand (scale 0.4) a 0.6 s telegraph lasts 1.5 real seconds, and a 0.35 s reaction lasts 0.875 real seconds. Accuracy is not reduced (gunplay F.1). The AI does not "know" the Hour exists: it does not change tactics, so the Hour is a skill tool, not a mode the enemies counter. (Proposal, owner's choice: Legend-only, the boss archetype barks `taunt` when the Hour starts.)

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
| Telegraph (token holders) | 0.6 s Hand (gunplay K.4) | 30% |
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
| Stays pinned ≥ `pin_time_before_flank_s` (6 s Hand) | Squad plans a flank (g.4): the flank term (e.3) makes points where `prot_player` is low attractive |
| Stays pinned ≥ `pin_time_before_dynamite_s` (10 s Hand) | Throw token offered to a grenadier |
| Peeks twice from the same spot within 6 s | Token holders pre-aim that spot: tracking time is not reset there, and hit chance gets +0.10 (Hand; `peek_spot_punish_add`). Bark `peek_spot_callout` first, so the player learns to vary |
| Blind fires | Enemies duck (suppression from the player's near misses applies as normal) |
| Reloads (heard: reload clicks 6 m; seen) | `enemy_reloading_seen` bark; rush and advance considerations rise |
| Leaves cover and runs | Tokens re-evaluate within 0.5 s; first shot after re-acquire has `m_first` |

---

## f. Combat behaviours

Each intent runs a small state machine. Times are world seconds; `diff.*` values come from `difficulty.json` (Hand shown). "Token" means the squad has granted it (g.2). Every behaviour can be interrupted by the brain at its listed exits; states marked **(no-cancel)** finish first, because they are a promise to the player (a telegraph or a lit fuse).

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

Rush tokens: 1 (Hand). A rusher never charges a player who is aiming at him within 5° and not reloading, unless he is a brute (who does it anyway, comedically).

### f.10 Reload in cover

Uses the weapon's real reload state machine (gunplay D; an NPC Arbiter takes 3.25 s and the gate clicks are audible at 6 m). Bark `reloading` if allies are within 20 m and the reload is longer than 1.0 s. That bark is always true. Cancels into firing only if the player appears within 6 m.

### f.11 Throw dynamite (readable telegraph)

| State | Duration | Exit |
|---|---|---|
| Granted | throw token (1 per squad, squad cooldown 10 s Hand) | target point = player's cover point, else LKP |
| Light | 0.4 s: match strike, fuse sparks (bright, sound 15 m hiss), bark `fire_in_the_hole` (**no-cancel** from here) | |
| Windup | 0.8 s exposed (arm up, stands from cover): **shooting the stick or the thrower's hand detonates it on him** | thrower killed → stick drops at his feet with its remaining fuse |
| Throw | arc solved with gunplay's ballistics for thrown objects; landing error 1.5–3.0 m; never lands within 1.5 m of an ally's position | |
| Fuse | the thrower cooks so that landing-to-blast = `diff.dynamite_min_land_to_blast_s` (1.6 s Hand), never less | |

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

Hands up, drops the weapon (gunplay C.3), often the hat. Sticks in place. A surrendered NPC can be hogtied or arrested (bounty alive, systems). Nobody shoots a surrendered NPC except the player; lawmen and companions stop. **Fake surrender** (only `fake_surrender: true` archetypes, e.g. trick shooter): readable tell (one hand stays at the hip), and he only re-arms if the player turns away (aim more than 60° off him) for 3 s within 15 m. Never on Greenhorn.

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

---

## g. Squad logic

### g.1 Roles

Roles come from the squad template (`squads.json`); an archetype lists the roles it can take. Core roles follow gunplay K.2 (rusher, flanker, suppressor, marksman, leader) plus grenadier, rider, anchor and the Plunkett capture roles (talker, netter, roper, corraller, minder, overwatch, shield_bearer) and tracker. When a role holder dies, the coordinator reassigns from members whose archetype allows that role (grenadier only if someone has explosives).

### g.2 Attack tokens

Token pools per squad *engaged with the player* (NPC-vs-NPC fights do not use the player pools; they use 2 fire tokens per side per 10 combatants, so background fights stay cheap and readable):

| Token | Greenhorn | Hand | Old Hand | Purist | What it allows |
|---|---|---|---|---|---|
| fire | 2 | 3 | 4 | 5 | hit-intent shots at the player (gunplay K.3) |
| off-screen fire (subset of fire) | 0 | 1 | 1 | 2 | a token holder outside the player's frustum (+15°) who has not been seen for 3 s |
| advance | 1 | 1 | 2 | 2 | a bound toward the player |
| flank | 1 | 1 | 1 | 2 | executing a flank plan |
| throw | 1 (14 s cooldown) | 1 (10 s) | 1 (8 s) | 2 (7 s) | explosive throw |
| melee / rush | 1 | 1 | 2 | 2 | rush to contact |
| capture throw (Plunkett) | 1 | 2 | 3 | 3 | net, lasso, bolas, catch-pole, phial |

Pools are **global across squads** for fire, off-screen fire and capture throw (the player faces at most N hit-intent shooters, however many squads attack), and per squad for the others.

**Allocation** every 0.5 s and on events:

```
score = role.token_priority × (0.4 + 0.6 × los_quality) × range_fit × (1 + 0.5 × seen_by_player_recent) × fairness × (holding ? 1.2 : 1)
fairness = min(2, 1 + seconds_since_last_token / 6)
```

Top N get tokens; a challenger steals a held token only if its score exceeds the holder's by ×1.5 and the holder is not mid-telegraph (a telegraph in progress always completes: it is a promise). Tokens rotate every 3–5 s (Hand) so different enemies take turns: the player sees the threat move around the room.

**Hit spacing:** at roll time, if the shot's predicted impact time falls within `min_gap_between_player_hits_s` (0.35 s Hand) of another NPC hit already in flight or just landed, the roll is forced to a miss and the shot uses miss placement (h.4). The bullet is still real; it just never lands two hits on the player inside the gap, so every hit is readable on its own.

**Last-stand mercy:** when the player drops below 25% HP (Hand), all hit-intent rolls get ×0.6 for 2 s, cooldown 25 s. Off on Purist.

**Near-miss director:** if the player is engaged and visible and has had no near miss in 4 s (Hand), the next miss roll uses the drama distance (0.6–1.0 m) so the danger stays felt.

### g.3 Bark-driven coordination the player can overhear and exploit

Rules (`barks_hooks.json` `global_rules`):

1. **Truthful.** An `exploitable` bark is always followed by the action it announces, after `action_delay_after_bark_s` (flank 1.0 s, rush 0.8 s, dynamite immediately but the windup is 1.2 s, fall back 0.6 s). Barks never bluff (except the fake-surrender archetype's *visible* tell, which is not a bark).
2. **Specific.** Barks carry a landmark: the nearest named cover object or building within 6 m of the referenced position ("round the livery", "behind the water trough") via `{landmark}`, a side via `{side}` (relative to the squad's view, but the landmark disambiguates).
3. **Audible.** At most one combat bark per squad per 2.5 s (gunplay K.8), one audible at a time, queue of 3, low-priority barks dropped after 1.5 s, exploitable barks never dropped. Every bark is subtitled with a direction arrow (systems 21.1).
4. **Killable.** A bark that shares information only takes effect if the speaker survives 0.5–0.9 s after starting it.

Exploits we want players to discover: shoot the leader mid-order and the flank never happens; hear `reloading` and push; hear `fire_in_the_hole` and shoot the thrower's hand; hear `order_fall_back` and chase; hear `peek_spot_callout` and switch sides.

### g.4 Flanking plans

```
trigger: plan cooldown elapsed (18 s Hand) AND members ≥ 3 AND
         (player pinned ≥ pin_time_before_flank_s OR prot_player(squad centroid) ≥ 0.7)
choose side: sample flank points on two arcs (left and right of the player's cover normal or facing),
             60..120° off, 10..30 m; score with the flanker cover profile; pick the better side
choose flanker: best (flanker role, path exposure low, not holding fire token, hp ≥ 50%)
assign: flanker gets flank token; ≥ 2 others ordered to suppress; leader barks order_flank (1.0 s lead)
abort: flanker hit, killed, 20 s elapsed, or the player turns to face the flank side (aim within 15° of the flanker)
```

### g.5 Morale and rout

- Individual morale: gunplay C.3 table, plus AI additions (`squads.json morale.ai_additions`): ally dragged to safety +10, saw the player reload +3, squad hit the player +4, player fled out of sight +10, explosion within 6 m −10, outnumbered −5 per extra hostile, near miss −2, leader rallies +20, an explosion killed an ally −25. Deltas are scaled by `1.5 − courage`.
- **Squad morale** = weighted mean of living members (leader ×1.5); a member who just died counts as 0 for 10 s (sudden losses bite, then fade).
- Thresholds: squad morale < 40 → plan `fall_back`; < 20, or leader dead and losses ≥ 50% → `rout` (each member flees or surrenders by its own morale and archetype). Individual < 15 → surrender or flee (gunplay K.6).
- Bounty hunter two-bit squads rout at 50% losses (systems 8.6).

### g.6 Leaders

- The leader holds back (`leader` cover profile: protection weight 3.5), barks every plan, and is the one who throws the boss's dynamite.
- **Leader death:** squad morale −40 (gunplay), plans disabled for 6 s (members fall back to individual utility: no flanks, no coordinated bounds), fire tokens −1 for the squad until succession. After 4 s, 40% chance a successor (highest `discipline`) barks `taking_charge` and restores plans with tokens at full and morale +20; otherwise the squad stays headless (more likely to rout).
- Visual: leaders wear a distinctive hat colour or a sash (render agent), so the player can find and target them.

---

## h. Accuracy and reaction model

Gunplay K.3 decided the core: a **hit-intent roll per shot**, then a real projectile aimed either at the target's exposed volume (hit roll) or at a visible near-miss point (miss roll). That keeps hits explainable ("he had a token, he telegraphed, I was standing still") and keeps every bullet physical. We extend the roll with the terms gunplay asked for and specify the aiming.

### h.1 The roll

```
P_hit = min( diff.p_hit_cap,
             P_base(d, weapon)                      // gunplay: 0.55 × exp(-d / R0), R0 = 40 m × effective_range_m / 45
           × m_skill                                // archetype accuracy_skill (0.55 .. 1.05)
           × m_track                                // 1 - 0.5 × exp(-t_track / (aim_settle_s × diff.aim_settle_mult))
           × m_first                                // 0.6 on the first hit-intent shot after (re)acquiring the target or after it leaves full cover
           × m_move × m_cover × m_visibility × m_flinch × m_diff     // gunplay K.3, unchanged
           × m_occlusion                            // clamp(0.25 + 0.75 × vis_frac, 0.25, 1) when the target is partly hidden but not in a cover state
           × m_suppressed                           // 1 - 0.5 × suppression (shooter's own)
           × m_wound                                // arm wing 0.5, limp 0.85, downed 0.3, ×0.95 per bleed stack, backup weapon after disarm 0.85
           × m_self_move                            // shooter still 1.0, walking 0.7, running 0.4, sprinting cannot fire
           × m_mount                                // shooter mounted: walk 0.85, trot 0.55, canter 0.45, gallop 0.35; ×1.3 on the stride apex
           × (1 + m_peek_spot)                      // +0.10 Hand if the target peeks from a remembered spot (e.7)
           × m_mercy )                              // last-stand mercy (g.2)
```

Hard rules applied before the roll: no token → no roll (suppression shot); target unseen by the player-as-defined-in f.1 → forced miss; hit-spacing gap not elapsed → forced miss; Plunkett and `capture` stance → the zone weights are nonlethal (legs) and damage obeys the Snare overflow.

**NPC vs NPC** (companions, posses vs gangs): same formula, `m_diff` 1.0, cap 0.8, no tokens beyond the background pool (g.2), no telegraph requirement (the player is not the target), companion damage to enemies ×0.75 (k).

### h.2 Tracking, first shot and pre-aim

- `t_track` counts continuous visibility of the target (`vis_frac` ≥ 0.15) from this shooter. Lost for > 0.5 s → reset, except that re-acquiring within 3 s keeps 50% of the old value (they remember where you were).
- The telegraph is part of tracking: the 0.6 s raise-and-hold always counts toward `t_track`, so even the first shot has `m_track` ≈ 0.70 to 0.79.
- Pre-aim: if the target peeks within 0.8 m of a remembered peek spot (6 s memory), `t_track` is not reset by the target's time in full cover, and `m_peek_spot` applies.

### h.3 Aiming the real projectile (lead with travel time)

Each weapon-ammo pair has a precomputed **ballistic table** (built once at load with gunplay's integrator, every 5 m to 800 m): time of flight `tof(d)` and point of impact relative to the sight line `poi(d)` for the weapon's zero.

```
v_est   = EMA of the target's velocity, tau 0.25 s          // perception memory
aimPt0  = chosen point (hit: random point on an exposed hit box chosen by zone weights; miss: h.4)
repeat 2 times:
    d      = |aimPt - muzzle|
    aimPt  = aimPt0 + v_est × tof(d) × lead_skill           // lead_skill 1.0 on foot, 0.9 mounted
aim     = aimPt - up × poi(d)                               // holdover for drop (poi negative below the line)
direction = rotate(aim - muzzle) by the shooter's spread cone sample (gunplay E.2, using NPC stance and movement multipliers)
          + 0.2° error on hit rolls (gunplay K.3)
```

The lead assumes constant velocity. **A player who reverses direction during the flight makes a hit-rolled shot miss**: the dodge is real, physical and learnable. At 20 m with a revolver (tof ≈ 0.08 s) dodging is impossible; at 100 m with a '73 (tof ≈ 0.3 s) a sprinting player who cuts back has displaced up to 2 m and will usually be missed. That is the right feel: close fights are about cover, long fights are also about movement.

Spread: NPC shots use the weapon's real spread cone (gunplay E.2), NPC stance and movement, but on a hit roll the cone sample is clamped to keep the projectile within the chosen hit box at that range (the roll is the authority; the cone only makes the tracer look honest). On a miss roll, the full cone applies around the miss point.

### h.4 Deliberate misses that create near-miss drama

On a miss roll the shooter picks a **visible near-miss point**:

| Candidate | Weight | Placement |
|---|---|---|
| Ground in front of the player | 0.40 | 0.8–2.0 m in front, toward the shooter, ±0.5–1.5 m lateral: the dirt kick is in view |
| The player's cover face | 0.35 | within 1 m of his head height on the face toward the shooter: chips, splinters, block damage (gunplay B.6) |
| Surface behind the player, in view | 0.20 | wall, post or sign within 4 m behind him, inside the camera frustum |
| Air (whizz past) | 0.05 | passes 0.6–1.5 m from the head: the whizz-crack is the feedback |

Constraints: the straight chord's closest approach to any of the player's hit boxes must be ≥ 0.5 m (shift outward if not); prefer points inside the player's frustum; the path should pass within 1.5 m of the player so his suppression rises (gunplay E.3). Drama distance (0.6–1.0 m) is used for the near-miss director (g.2), the ambush volley (f.21) and the first shot of an unseen shooter.

### h.5 Reaction delays

```
t_react = archetype.reaction_s × diff.reaction_mult
        + 0.15 if the target is in the peripheral cone
        + 0.30 if the NPC was unaware or suspicious (surprise)
        + 0.20 × suppression
        (minimum 0.18 s)
```

Reaction time is the delay from the perception event (target becomes visible, shot heard, hit taken) to the first motor response (head turn, weapon raise, move). A hit-intent shot then needs the telegraph (0.6 s Hand). So a gunhand who sees the player step out from cover, already alerted, fires his first hit-intent shot after 0.35 + 0.6 = 0.95 s; the player who peeks for under ~0.9 s against one gunhand is safe from aimed fire (but not from suppression shots already in flight). Archetype reaction: greenhorn 0.55, gunhand 0.35, sharpshooter 0.45, boss 0.30, marshal 0.30, legend hunter 0.28 s.

### h.6 Resulting hit probabilities

Hand, clear day, player standing in the open, shooter still and settled (2 s tracking), no flinch. "Running" = player running (m_move 0.5). "Peeking" = player peeking from cover (m_cover 0.35). "First" = the first hit-intent shot right after the 0.6 s telegraph (t_track 0.6 s, m_first 0.6). Values are in `accuracy.json reference_table` and the validator recomputes them.

| Archetype (weapon, effective range) | Situation | 10 m | 25 m | 50 m | 100 m |
|---|---|---|---|---|---|
| **Greenhorn** (Navy Conversion, 45 m; skill 0.65, settle 1.2 s) | standing | 0.25 | 0.17 | 0.09 | 0.03 |
| | running | 0.13 | 0.09 | 0.05 | 0.01 |
| | peeking | 0.09 | 0.06 | 0.03 | 0.01 |
| | first shot | 0.12 | 0.08 | 0.04 | 0.01 |
| **Gunhand** ('73 Homesteader, 120 m; skill 0.85, settle 0.7 s) | standing | 0.41 | 0.36 | 0.28 | 0.18 |
| | running | 0.21 | 0.18 | 0.14 | 0.09 |
| | peeking | 0.14 | 0.13 | 0.10 | 0.06 |
| | first shot | 0.20 | 0.17 | 0.14 | 0.09 |
| **Sharpshooter** (Hide Rifle, 600 m; skill 1.0, settle 1.0 s) | standing | 0.50 | 0.49 | 0.47 | 0.43 |
| | running | 0.25 | 0.24 | 0.23 | 0.21 |
| | peeking | 0.18 | 0.17 | 0.16 | 0.15 |
| | first shot | 0.23 | 0.23 | 0.22 | 0.20 |

**Check against gunplay's TTK target** (C.1a: NPC group vs player in the open, Hand, 6–9 s): 3 gunhand token holders at 20 m, P = 0.38, one hit-intent shot each per 1.5 s, '73 torso damage ≈ 63 at 20 m × 0.5 Hand scale → ≈ 24 HP/s → 150 HP in ≈ 6.3 s; hit spacing and the mercy rule push it toward 7–8 s. Peeking: ≈ 18 s. Both inside gunplay's bands.

### h.7 Difficulty

Everything difficulty-dependent is in `difficulty.json`: token counts (gunplay's 2/3/4/5), `p_hit_cap` 0.60/0.75/0.85/0.90, reaction ×1.3/1.0/0.85/0.75, aim settle ×1.3/1.0/0.85/0.75, token rotation, hit-intent interval 1.9/1.5/1.3/1.2 s, minimum gap between hits 0.60/0.35/0.20/0.10 s, last-stand mercy, peek-spot punishment 0/0.10/0.15/0.20, dynamite landing-to-blast 2.0/1.6/1.3/1.2 s, pin times before flank (9/6/4.5/3.5 s) and dynamite (14/10/8/7 s), aggression ×0.8/1.0/1.15/1.25, flank cooldown, morale damage ×1.25/1.0/0.9/0.85, near-miss director gap, and the capture-combat values. **Invariants on every preset:** the unseen-first-shot miss, telegraphs before hit-intent shots, no cheating perception. Gunplay's `m_diff` (0.7/1.0/1.2/1.4) and damage scale stay theirs.

---

## i. Health, wounds and reactions on blocky figures

Gunplay owns damage, zones and the effects table (C.2, C.3). We own how the AI *decides* with them. Every reaction starts within 1 frame of the hit (procedural, additive on the blocky rig) and every reaction feeds the brain through flags and considerations.

### i.1 Reaction table

| Event (gunplay) | Animation and timing | AI consequence |
|---|---|---|
| Any hit: flinch | part kicks back along the bullet, 0.15 s | next shot delayed 0.3 s, `m_flinch` 0.5 for 0.5 s, think interrupt, morale −10 |
| Stagger (≥ 25 damage) | knocked back `0.002 × impulse` m, cannot fire 0.15 + 0.01 × damage s | if in the open: next intent biased to `take_cover` (+0.3) |
| Arm wing | arm swings limp, weapon arm spread ×2 for 4 s | `m_wound` 0.5; 35% drop weapon at ≥ 30 damage; prefers suppress over hit-intent |
| Leg hit: limp | ×0.6 speed 8 s, visible hop | advance and flank disabled while limping; cover travel term ×2 |
| Second leg hit within 8 s | kneel 3 s, then crawl only | intent set limited to crawl-to-cover, fire sidearm, surrender |
| Hand or weapon hit: disarm | weapon flies with an impulse | i.3 |
| Bleed (stacks) | dark drip particles (toy style: little red cubes) | morale −10 per stack; `m_wound` ×0.95 per stack; drag_wounded more likely from allies |
| Downed (gunplay: HP 0 from a body hit, overflow < 25) | falls, crawls toward cover up to 8 s, one arm raised | i.4 |
| Head hit | instant death if lethal (gunplay); else a large flinch and morale −20 | |
| Hat shot off | hat spins away; NPC stops 1.2 s ("my hat!") | i.5 |
| Belt buckle | trousers drop: 2.5 s waddle stun | morale −20; cannot fire; bark `trousers_down`; companions laugh (bark) |
| Cigar or bottle shot from hand | 1 s stun, stares | morale −10 |
| Explosion nearby (not lethal) | ragdoll-lite tumble, 1.0–1.5 s get-up | suppression to 1.0 |
| Rock salt or wax hit | big flinch, 0.5 s yelp | morale −20 (gunplay), flee chance +0.35 (rock salt ammo effect) |

### i.2 Wounds feed decisions

Health fraction, limb flags and bleed stacks are utility inputs: below 50% HP the `take_cover` and `retreat` weights rise (×1.3), `advance` and `rush` fall (×0.5); limping disables bounds; arm wing makes `suppress` preferred to hit-intent firing. A wounded leader hands plan execution to the successor while it heals in cover.

### i.3 Disarm decision

After a disarm (gunplay C.3), in priority order: draw the secondary if carried (0.3 s + `draw_s`); else pick up the weapon (`pick_up_weapon`) if it lies within 6 m, morale ≥ 40 and the player is not aiming within 10° of the NPC (2 s); else rush with fists if the archetype is a rusher; else surrender if morale < 40; else retreat to cover and bark `disarmed`. A disarmed NPC sprinting for his gun is a classic exploitable moment.

### i.4 Downed, crawl, bleed-out, last stand

Downed NPCs (archetypes with `downed_allowed`) crawl at 0.6 m/s toward the nearest cover within 8 s (gunplay `DOWNED_S`), may fire a sidearm every 2 s at spread ×3 (gunplay) using a miss-only placement on Hand and below (hit-intent allowed on Old Hand and Purist with `m_wound` 0.3), 40% toss the gun and surrender (gunplay). Then they die unless hogtied, dragged (f.16, stabilised) or the fight ends (then they lie wounded and can be looted or arrested; systems). Bosses never go downed (they get f.22 last stand).

### i.5 Comic reactions (hat and friends)

- **Hat retrieval:** out of combat, or below 30 morale, `hat_chase_chance` (gunplay C.6: 30% default; greenhorn 50%, townsfolk 60%, bosses 0) to run to the hat: walk to it (max 8 m), bend 0.8 s, dust it, put it on (0.4 s). The NPC is fully exposed and knows it, so it is funny and fair. During a duel, a hat shot is a humiliation win (gunplay K.11).
- **Trousers:** after the waddle, the NPC holds his belt with one hand for 6 s: one-handed weapons only, spread ×1.5.
- **Poses:** the trick shooter poses 1.0 s after hitting the player (an opening).

### i.6 Deaths that read

Hit-stop on the killing hit (gunplay `TARGET_FREEZE_MS` 60, 90 heavy), topple along the bullet direction (the figure tips stiffly like a toy, rotating about the feet, 0.4–0.6 s), hat pops up 1–2 m with spin, weapon drops with an impulse, a small dust puff on landing, settle within 1.5 s, then no further motion (no ragdoll jitter). An ally barks `man_down` within 1.0 s if one is in view. A death from an off-screen companion shot shows a 1 s screen-edge "felled" tick toward the body (HUD agent).

---

## j. Archetypes

35 archetypes in `archetypes.json` (7 outlaw, 5 rival-gang specialists, 4 lawmen, 3 bounty hunters, 3 guards, 3 civilians, 9 Plunkett agents, 1 companion template). HP follows gunplay C.1 (proposals where gunplay gives none, flagged in the notes). Weapon ids are from `weapons.json`; ammo overrides are from `ammo.json` and checked for compatibility. Non-weapon tools (nets, bolas, catch-pole, trunk shield, phials, camera) are listed in `tool_requests` with the owner who must define them.

### j.1 Stat table

| id | Faction | HP | Skill / settle / react | Courage / aggr. / discip. | Range pref (min–max) m | Perception | Loadout | Barks | Personality |
|---|---|---|---|---|---|---|---|---|---|
| `outlaw_greenhorn` | outlaw_rival | 90 | 0.65 / 1.2 / 0.55 | 0.35 / 0.55 / 0.35 | 12 (4–35) | standard | ironbark_navy_conversion | outlaw_rough | Joined last Tuesday, still thinks this is about the hat. |
| `outlaw_gunhand` | outlaw_rival | 100 | 0.85 / 0.7 / 0.35 | 0.55 / 0.5 / 0.7 | 25 (8–110) | standard | thackeray_m73_homesteader; bellweather_arbiter | outlaw_rough | A professional. Bored, competent, owes money. |
| `outlaw_brute` | outlaw_rival | 140 | 0.6 / 0.9 / 0.45 | 0.85 / 0.9 / 0.3 | 4 (0–15) | standard | kettleby_coach_gun; homemade_camp_skillet | outlaw_rough | Communicates exclusively by furniture. |
| `outlaw_sharpshooter` | outlaw_rival | 90 | 1.0 / 1.0 / 0.45 | 0.45 / 0.25 / 0.8 | 90 (40–400) | keen | vandermeer_hide_rifle; gristmill_breaktop_no3 | outlaw_rough | Lives on rooftops. Has opinions about wind. |
| `outlaw_dynamiter` | outlaw_rival | 100 | 0.7 / 0.9 / 0.45 | 0.6 / 0.7 / 0.6 | 18 (8–30) | standard | bellweather_arbiter_shopkeeper; territory_blasting_stick ×4 | outlaw_rough | Missing two fingers and none of the enthusiasm. |
| `outlaw_rider` | outlaw_rival | 100 | 0.8 / 0.8 / 0.4 | 0.55 / 0.65 / 0.55 | 15 (6–40) | standard | sawtell_frontier_1875; thackeray_m73_saddle_carbine | outlaw_rough | Better with horses than people. Worse with both than he thinks. |
| `outlaw_boss` | outlaw_rival | 500 | 1.0 / 0.6 / 0.3 | 0.95 / 0.6 / 0.9 | 20 (5–80) | standard | thackeray_m92_quickhand; duquesne_grapeshot; territory_blasting_stick ×2 | outlaw_rough | Wears his armour like a waistcoat and his ego like armour. |
| `rival_trick_shooter` | rival_gang | 100 | 0.9 / 0.5 / 0.3 | 0.6 / 0.75 / 0.4 | 12 (4–30) | standard | bellweather_quickstep; bellweather_quickstep | outlaw_rough | Performs for an audience that is not there. |
| `rival_bowman` | rival_gang | 90 | 0.85 / 0.8 / 0.4 | 0.5 / 0.4 / 0.8 | 35 (10–60) | keen | whisperpine_self_bow; muleskinner_hollows_knife | outlaw_rough | Says nothing. Means it. |
| `rival_firebomber` | rival_gang | 100 | 0.6 / 1.0 / 0.5 | 0.55 / 0.7 / 0.4 | 15 (6–22) | standard | kettleby_pocket_persuader; hollows_moonshine_firebomb ×5 | outlaw_rough | Brews it, drinks some of it, throws the rest. |
| `rival_crank_gunner` | rival_gang | 120 | 0.7 / 1.0 / 0.45 | 0.7 / 0.5 / 0.8 | 60 (15–250) | standard | crankworth_battery_gun; bellweather_arbiter | outlaw_rough | Has never been happier than the moment the handle turns. |
| `rival_knife_thrower` | rival_gang | 90 | 0.8 / 0.6 / 0.35 | 0.6 / 0.8 / 0.4 | 10 (3–18) | standard | muleskinner_throwing_knife; muleskinner_trade_hatchet; muleskinner_throwing_knife ×6 | outlaw_rough | Juggles when nervous. Always nervous. |
| `law_town_deputy` | lawmen | 130 | 0.7 / 0.9 / 0.45 | 0.45 / 0.4 / 0.6 | 20 (5–60) | standard | bellweather_arbiter; thackeray_m87_lever_scattergun | lawman | Deputised on Monday, regrets it by Wednesday. |
| `law_sheriff` | lawmen | 160 | 0.9 / 0.6 / 0.35 | 0.8 / 0.5 / 0.85 | 25 (5–100) | standard | thackeray_m73_homesteader; sawtell_frontier_1875 | lawman | Tired of this town, fond of it anyway. |
| `law_territorial_marshal` | lawmen | 170 (torso ×0.9) | 1.0 / 0.55 / 0.3 | 0.9 / 0.55 / 0.95 | 45 (8–200) | keen | thackeray_m86_buffalo; bellweather_arbiter | lawman | Has read the rulebook and the man who wrote it. |
| `law_posse_rider` | lawmen | 130 | 0.75 / 0.8 / 0.4 | 0.5 / 0.55 / 0.6 | 20 (6–60) | standard | thackeray_m73_saddle_carbine; bellweather_arbiter | lawman | Volunteered for the free horse. |
| `bounty_hunter_tracker` | bounty_hunters | 160 (torso ×0.9) | 0.9 / 0.6 / 0.35 | 0.7 / 0.6 / 0.8 | 18 (5–80) | keen | thackeray_m92_quickhand; bellweather_arbiter; tools: big_lonesome_lariat | bounty_hunter | Reads boot prints like the morning paper. |
| `bounty_hunter_heavy` | bounty_hunters | 175 (torso ×0.9) | 0.75 / 0.8 / 0.4 | 0.85 / 0.8 / 0.7 | 8 (0–25) | standard | thackeray_m93_slide_scattergun; sawtell_frontier_1875 | bounty_hunter | Charges by the pound and is worth it. |
| `bounty_hunter_leader` | bounty_hunters | 400 (torso ×0.9) | 1.05 / 0.5 / 0.28 | 1.0 / 0.6 / 0.95 | 40 (6–250) | keen | nordvik_side_gate; ostrander_m93; tools: big_lonesome_lariat | bounty_hunter | Introduces himself with his own wanted poster, autographed. |
| `guard_train` | railroad_guards | 130 | 0.8 / 0.7 / 0.4 | 0.6 / 0.4 / 0.8 | 25 (4–100) | standard | thackeray_m73_homesteader; bellweather_swingside | guard | Paid by the mile, fights by the inch. |
| `guard_bank` | town_security | 130 | 0.75 / 0.8 / 0.4 | 0.5 / 0.3 / 0.85 | 12 (3–40) | standard | kettleby_coach_gun; bellweather_quickstep | guard | Has stood next to more money than anyone alive and touched none of it. |
| `guard_mine` | company_police | 130 | 0.75 / 0.8 / 0.4 | 0.55 / 0.5 / 0.7 | 25 (5–90) | standard | thackeray_m66_brassback; gristmill_breaktop_no3; territory_blasting_stick ×1 | guard | Enforces company law, which is like law but with a store. |
| `civilian_armed_shopkeeper` | civilians | 100 | 0.55 / 1.1 / 0.6 | 0.75 / 0.2 / 0.3 | 8 (0–20) | civilian | kettleby_coach_gun (g12_rock_salt) | civilian | Will defend the shop to the last can of peaches. |
| `civilian_rancher` | civilians | 100 | 0.75 / 0.9 / 0.5 | 0.7 / 0.35 / 0.3 | 40 (8–120) | civilian | thackeray_m66_brassback | civilian | Shoots coyotes and opinions on sight. |
| `civilian_townsfolk` | civilians | 90 | 0.4 / 1.5 / 0.7 | 0.3 / 0.0 / 0.0 | 0 (0–0) | civilian | none | civilian | Came to town for flour. Leaving with a story. |
| `plunkett_courier` | plunkett_agency | 120 | 0.0 / 1.0 / 0.5 | 0.6 / 0.0 / 0.9 | 3 (1–10) | standard | tools: engraved_invitation | plunkett_polite | Delivers invitations through gunfire without creasing them. |
| `plunkett_netman` | plunkett_agency | 120 | 0.8 / 0.7 / 0.4 | 0.65 / 0.6 / 0.85 | 7 (3–20) | standard | plunkett_parcel_gun; bellweather_arbiter (c45_colt_wax); tools: throw_net, catch_pole | plunkett_polite | Has netted a bear, a bishop and a prize hog. Considers the heir a step up. |
| `plunkett_roper` | plunkett_agency | 120 | 0.85 / 0.6 / 0.35 | 0.65 / 0.6 / 0.85 | 11 (5–14) | standard | bellweather_arbiter (c45_colt_wax); tools: big_lonesome_lariat | plunkett_polite | Ropes a moving target at a gallop and apologises to the horse. |
| `plunkett_bolas_man` | plunkett_agency | 120 | 0.85 / 0.8 / 0.4 | 0.55 / 0.4 / 0.85 | 18 (8–25) | standard | kettleby_coach_gun (g12_rock_salt); tools: bolas | plunkett_polite | Learned the bolas at a Buenos Aires finishing school. Mentions it. |
| `plunkett_chaperone` | plunkett_agency | 220 | 0.0 / 1.0 / 0.45 | 1.0 / 0.8 / 0.9 | 1 (0–6) | standard | tools: steamer_trunk_shield | plunkett_polite | Raised four governors and a senator. You will be no trouble at all. |
| `plunkett_valet` | plunkett_agency | 100 | 0.0 / 1.0 / 0.35 | 0.5 / 0.7 / 0.8 | 1 (0–4) | standard | tools: tape_measure, chloroform_kerchief | plunkett_polite | Sir's inseam has not been measured since 1889. This is an emergency. |
| `plunkett_photographer` | plunkett_agency | 100 | 0.0 / 1.0 / 0.5 | 0.4 / 0.2 / 0.8 | 20 (10–35) | keen | tools: field_camera | plunkett_polite | Needs you to hold still for three seconds. Just three. Thank you. |
| `plunkett_bloodhound_handler` | plunkett_agency | 120 | 0.7 / 0.8 / 0.4 | 0.6 / 0.5 / 0.8 | 15 (5–40) | standard | bellweather_arbiter (c45_colt_wax); tools: bloodhound_pair, monogrammed_handkerchief | plunkett_polite | The dogs do the work. He does the apologising. |
| `plunkett_apothecary` | plunkett_agency | 100 | 0.7 / 0.9 / 0.45 | 0.45 / 0.4 / 0.85 | 12 (6–18) | standard | tools: sleeping_draught_phial | plunkett_polite | Measures the dose by eye. The eye is excellent. |
| `companion_gang_member` | player_gang | 150 | 0.85 / 0.6 / 0.35 | 0.75 / 0.55 / 0.9 | 20 (4–100) | standard | thackeray_m73_homesteader; bellweather_arbiter | companion | Family, in the way that matters and the way that is loud. |

| id | Behaviours enabled | Quirk / readable tell |
|---|---|---|
| `outlaw_greenhorn` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, advance, rush_melee | Peeks from the same side every time; hat rises 0.5 s before he does. |
| `outlaw_gunhand` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, advance, flank | - |
| `outlaw_brute` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, advance, rush_melee, flip_table, retreat, surrender, retrieve_hat | Barks before every charge; flips tables for cover instead of finding it. |
| `outlaw_sharpshooter` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, sniper_overwatch, relocate, retreat, flee, surrender | Scope glints 1.0 s before every hit-intent shot and whenever scanning toward the player inside 150 m. |
| `outlaw_dynamiter` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, throw_explosive, advance | Lit fuse is always visible and audible; shooting the stick in his hand detonates it on him. |
| `outlaw_rider` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, mounted_chase, mounted_ride_by, mounted_charge, dismount_fight, flank | - |
| `outlaw_boss` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, advance, flank, throw_explosive, rush_melee, last_stand, retrieve_hat | Armour plates are visible blocks (gunplay C.1: 80 HP each). Calls every order out loud. |
| `rival_trick_shooter` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, flank, advance, taunt_pose | Dual-wields; poses for 1.0 s after a hit on the player (a free opening). Fake surrender tell: one hand stays at the hip. |
| `rival_bowman` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, flank, relocate | Silent shots (noise 15 m) but the bowstring creak telegraph is audible at 20 m. |
| `rival_firebomber` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, throw_explosive | Lit rag glows; hiccups before throwing (0.4 s extra telegraph). |
| `rival_crank_gunner` | engage, suppress, man_emplacement, reload_in_cover, retreat, surrender | Spin-up whine is the telegraph; jams after long bursts (gunplay D.15) and swears about it. |
| `rival_knife_thrower` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, flank, rush_melee, advance | - |
| `law_town_deputy` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, advance, warn_and_arrest, accept_surrender, defend_building | Shouts a warning before the first shot unless already fired upon. |
| `law_sheriff` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, advance, flank, warn_and_arrest, accept_surrender, defend_building | Gives the squad's orders in plain words the player can overhear. |
| `law_territorial_marshal` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, advance, flank, sniper_overwatch, warn_and_arrest, accept_surrender, mounted_chase | - |
| `law_posse_rider` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, mounted_chase, mounted_ride_by, dismount_fight, flank, accept_surrender, track_hoofprints | - |
| `bounty_hunter_tracker` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, flank, advance, lasso_capture, hogtie_player, mounted_chase | Aims low: 50% of hit-intent shots target the legs (wants him alive). |
| `bounty_hunter_heavy` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, advance, rush_melee, retreat, hogtie_player | - |
| `bounty_hunter_leader` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, advance, flank, sniper_overwatch, lasso_capture, hogtie_player, last_stand | - |
| `guard_train` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, defend_train, defend_building, accept_surrender | - |
| `guard_bank` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, defend_building, accept_surrender | - |
| `guard_mine` | engage, take_cover, peek_fire, suppress, reload_in_cover, search, investigate, regroup, retreat, flee, surrender, drag_wounded, retrieve_hat, pick_up_weapon, ambush, defend_building, throw_explosive, advance | - |
| `civilian_armed_shopkeeper` | defend_building, take_cover, peek_fire, reload_in_cover, cower, flee, surrender, fetch_law | Rock salt only; never leaves the shop; ducks behind the counter between shots. |
| `civilian_rancher` | engage, take_cover, peek_fire, reload_in_cover, flee, surrender, fetch_law, intervene | - |
| `civilian_townsfolk` | flee, cower, gawk, fetch_law, loot, surrender | - |
| `plunkett_courier` | deliver_invitation, follow_politely, take_cover, flee, plunkett_regroup | - |
| `plunkett_netman` | capture_approach, capture_net, capture_corral, capture_pincer, capture_catch_pole, take_cover, peek_fire, reload_in_cover, drag_wounded, plunkett_regroup, plunkett_lethal_response, retrieve_hat, hogtie_player | Always works in pairs: one talks, one nets. Windup glows bright brass. |
| `plunkett_roper` | capture_approach, capture_lasso, mounted_chase, capture_corral, take_cover, plunkett_regroup, plunkett_lethal_response, grab_reins | - |
| `plunkett_bolas_man` | capture_bolas, capture_corral, take_cover, relocate, plunkett_regroup, plunkett_lethal_response | - |
| `plunkett_chaperone` | capture_grapple, capture_corral, carry_trunk_shield, plunkett_lethal_response, drag_wounded | Walks at 4 m/s, never runs, never stops. Carries a boiler-plated steamer trunk as a mobile shield for the team. |
| `plunkett_valet` | capture_fitting, capture_corral, take_cover, plunkett_regroup, flee | Darts in for 'a quick fitting' (Snare +15 per touch); easy to shove. |
| `plunkett_photographer` | capture_photograph, relocate, take_cover, flee, plunkett_regroup | Flash-powder tray is raised for the full 3 s exposure; the flash reveals her position. |
| `plunkett_bloodhound_handler` | track_scent, release_dogs, capture_corral, take_cover, plunkett_regroup, plunkett_lethal_response | - |
| `plunkett_apothecary` | dose_drink, throw_draught_phial, take_cover, relocate, plunkett_regroup, flee | Normally unseen (systems 9.4); in a live fight lobs corked phials that burst into a 2 m drowsy cloud. |
| `companion_gang_member` | companion_follow, take_cover, peek_fire, suppress, reload_in_cover, companion_call_target, companion_revive, companion_cut_free, flank, advance, regroup, drag_wounded, retrieve_hat | - |

### j.2 Notes per group

- **Outlaws.** The greenhorn is the tutorial enemy: long exposure, same-side peeks, hat rises first, 90 HP. The gunhand is the backbone. The brute flips tables and charges, stagger threshold 40. The sharpshooter always glints. The dynamiter's fuse is always visible and his stick can be shot in his hand. The rider does ride-bys. The boss has visible armour blocks (gunplay C.1), a last stand and calls every order aloud.
- **Rival gang specialists** (the story agent names the gang): trick shooter (dual-wield, poses, fake surrender with a visible tell), bowman (silent but the bowstring creaks at 20 m), firebomber (hiccup tell, fire pools), crank gunner (spin-up whine is the telegraph; jams; gunplay D.15), knife thrower (fast flanker; thrown knives are real projectiles with the same telegraph).
- **Lawmen.** Warn first (f.23), accept surrender, defend buildings. Marshals are the elite (keen perception, Buffalo Lever at range, mounted). Posse riders track hoofprints (horse agent supplies the trail).
- **Bounty hunters** use `hostile_alive`: 50% of hit-intent shots aim at the legs (60% leg weighting), they lasso and hogtie a downed player (systems 8.6 handles the cart ride). Two-bit squads rout at 50% losses.
- **Guards** anchor objectives (train, bank, mine). Bank guards use the Coach Gun indoors; company constables carry one stick of dynamite each.
- **Civilians who fight back:** the armed shopkeeper (rock salt only, never leaves the shop) and the rancher (lethal rifle, joins against an aggressor if courage > 0.7, systems 3.5). Plain townsfolk never fight.

### j.3 Personality and comedy hooks the story agent can build on

Every archetype has a one-line personality (table above) and a **combat quirk** the player can learn and exploit. Gunplay K.8 asked for one readable combat quirk per faction: outlaws pose and taunt after hitting the player (1 s opening, rival trick shooter strongest), lawmen warn and offer surrender every ~10 s during a fight at Tier 2 (bark `warn_law`), bounty hunters remind each other he is worth more alive (bark, and they aim low), guards shout company policy, Plunkett agents apologise after every hit and stop for bureaucracy.

### j.4 The Plunkett agents: non-lethal capture combat

**The design problem:** a faction that never kills must still be a real threat and must be funny, not toothless. The answer: their weapon is the **Snare** meter (systems 9.5), their tactics are herding rather than shooting, and their real danger is *being surrounded by polite people who will not leave*.

**Rules they never break** (validator-enforced where data can express it):

1. Only nonlethal weapons and ammo: Parcel Gun nets, lassos, bolas, catch-poles, rock salt (`g12_rock_salt`), wax rounds (`c45_colt_wax`), phials, grapples. No lethal thrown weapons.
2. Their damage never takes the player below 1 HP; overflow converts to Snare (systems 9.4, `agency.json nonlethal_rules`). Hit zones default to legs (70%) and never the head (zone weights `nonlethal`).
3. They never shoot or harm horses; they may grab reins (`horse.reins_grabbed(agent)`) and bolas may tangle a horse's legs (stops it, no injury).
4. They never name him ("Mr. Harrowgate", "Cornelius") while a gang member is within 40 m: the bark hook switches to `plunkett_request_discreet` (systems 9.7). The Old Friend archetype (systems) is the single exception, and is not a combatant.
5. They never become lethal, whatever he does.

#### j.4.1 Encounter phases (systems 9.7 flow; AI behaviour inside each phase)

| Systems phase | AI behaviour | Timings |
|---|---|---|
| SHADOWING | Squad keeps 40–80 m, uses A1 movement, stays out of his frustum when possible; a monocle glint at 1 Hz if he looks their way inside 80 m | until spotted or a trap springs |
| APPROACH | Talker (`capture_approach`) walks up in the open, hat in hand, greets (`plunkett_greeting`), offers the invitation (Courier) or "a word". Others drift into corral positions (j.4.2) **while he talks** | talker stops at 4 m; Palaver (systems) decides the outcome |
| AMBUSH | From a trap (systems 9.6) or when he is unaware: overwatch throws first (bolas), netters close from two sides | |
| SNATCH | Corral formation, capture tokens, stinger fire, minders (j.4.2–j.4.4) | until BAGGED or ESCAPED |
| BAGGED | Snare ≥ 100: the foreman barks `plunkett_success`, the nearest two agents hogtie (1.5 s comic struggle, systems) | |
| ESCAPED | Foreman barks `plunkett_lost_him`; agents regroup out of sight and leave | |

#### j.4.2 Formation tactics: corral, don't kill

The foreman (the squad's first member, usually the talker Netman) runs the **corral plan** every 0.5 s:

1. **Escape lanes.** Cast 12 directions from the player over the nav grid (no rays: region and cost lookups along a line, 40 m). Lane value = free distance / 40 m + 1.0 if his horse lies within 20° of the lane and 60 m + 0.5 if a road or building door lies on it + 0.3 if it leads to cover; −1.0 if a wall or water blocks it within 8 m.
2. **Blockers.** Corrallers and minders take the **two best lanes**, standing on the lane at the current ring radius R (start 12 m).
3. **The funnel.** The **third-best lane is deliberately left open**. The netters take pincer positions at ±60° around it, and the overwatch (bolas, photographer) takes a raised spot looking down it. The open lane is the trap. Players learn to break out through a *blocked* lane instead (shove past the Valet, outrun the Chaperone) or to deal with the overwatch first.
4. **Pincer.** Two netters keep ~120° apart around the player so he cannot face both: one is always behind his shoulder. They never throw within 0.8 s of each other.
5. **Tighten the ribbon.** R shrinks 1 m every 2.5 s while the player moves slower than 2 m/s, to a minimum of 5 m (inside net range: 8 m). If he sprints toward a blocker, that blocker side-steps into his lane (`capture_corral`), and the R timer pauses.
6. **Mounted sweep** (Ropers): ride parallel 10–14 m out on his flanks at his speed and throw on the inside of a turn; if he is mounted, one roper paces his horse while the other comes from the opposite quarter.
7. The foreman barks `plunkett_formation` with the lane landmark 1.0 s before the formation changes ("close the gate by the feed store, Mr. Pettibone"), which tells the player which lane is about to shut.

#### j.4.3 Capture tools (capture tokens: 1/2/3/3 by difficulty)

| Tool (archetype) | Range | Telegraph | Effect (systems or new) | Counter |
|---|---|---|---|---|
| Thrown net (Netman) | 8 m | 0.6 s brass glow windup + `plunkett_pardon` | Snare +60, restrained 2.5 s (systems) | dodge roll sideways, shoot the net in the air (rope rule, gunplay C.6), shoot or shove the netman |
| Parcel Gun (Netman, Tier ≥ 2) | 20 m | 0.6 s raise-and-hold, gunplay K.4 | net projectile (gunplay: entangle 6 s, 1.6 m radius); we propose Snare +60 like the thrown net | cover, movement (28 m/s, very slow projectile: dodgeable beyond 10 m) |
| Lasso (Roper) | 14 m | twirl 0.25 s minimum, whoosh audible 15 m | Snare +40; drags at 2 m/s mounted; 60% unhorse chance unless horse bond resists (systems) | shoot the rope (gunplay C.6), knife cut (systems), cover taller than 1.4 m |
| Bolas (Bolas Man) | 25 m | 0.8 s whirl, whistling | Snare +35, prone 1.5 s; on a horse: legs tangled, horse stops, no injury | shoot the bolas mid-air (proposal: 0.05 m inflated test like ropes), break LOS |
| Catch-pole (Netman, Tier ≥ 3; new) | 2.4 m | 0.5 s lunge | Snare +30 on hit, +10/s while held; struggle breaks it | shove, step back out of reach |
| Grapple (Chaperone) | contact | relentless 4 m/s walk | Snare +20/s while grappling (systems); daze-immune above 50 HP | outrun, pay her (systems), horse |
| Fitting (Valet) | contact | darting approach | Snare +15 per touch, Polish +5 (systems) | shove (one shove sends him tumbling 2 m) |
| Chloroform kerchief (Valet; new) | contact, from behind only | 0.4 s reach | Drowsy 4 s | do not let him behind you |
| Draught phial (Apothecary; new) | 18 m, arc | 0.6 s cork-pop, fizz audible 10 m | 2 m cloud for 4 s: Drowsy, Snare +8/s inside | step out of the cloud, shoot the phial in hand (cloud at her feet) |
| Camera (Photographer) | 35 m | 3 s exposure, tray raised (systems) | Trail +25 (systems), no Snare | break LOS or hide face; the flash reveals her |
| Stinger fire (rock salt, wax) | weapon | normal telegraph (h) | HP to 1, then Snare by overflow (systems); big flinch, morale-like "stung" vignette on the player | cover |

**No chain-stun lock:** after any restraint ends, the player has **1.0 s of restraint immunity** (no new restraint can start) and capture throws by other agents need the previous one to have resolved + 0.8 s. The player always gets a struggle window. Snare decay needs no agent within 4 m (systems), which is why minders exist.

#### j.4.4 Minders: the real threat

The Chaperone (220 HP, 4 m/s, never stops) and the Valet stay within 4 m of the heir. While any agent is within 4 m, Snare does not decay (systems 9.5). So the fight is about **space**: create 4 m, or stop the minder. The Chaperone carries a **steamer-trunk shield** (boiler-plate front, `steel_plate` material: gunplay B.6) that the team walks behind ("the luggage advance"): up to 3 agents in a column behind the trunk at 4 m/s. Counters: flank the column, shoot their feet under the trunk (legs exposed below 0.3 m), dynamite (they scatter, comically, with apologies), or simply ride away.

#### j.4.5 How they handle lethal resistance

| Protocol | Trigger | Behaviour |
|---|---|---|
| **A: Polite** (default) | encounter start | Agents approach in the open, use cover only when the player aims at them (they "duck politely" behind the nearest prop for 1.5 s), barks every 6–10 s (`plunkett_request`) |
| **B: Prudent** | first lethal shot that hits an agent or passes within 1.5 m of one | Bark `plunkett_language` ("Language, sir!"). All agents take real cover (capture cover profile), ring R widens to 14 m, ranged tools only (Parcel Gun, bolas, stinger fire, phials); the Chaperone forms the luggage advance; reinforcements of the next Tier are called (systems `lethal_response.reinforce_next_tier`) |
| **C: Withdraw and return** | 2 agents downed or killed, or squad morale < 30 | Fall back 10 m (systems), drag the downed (f.16), regroup out of LOS for 15 s, then return with reinforcements if any arrived; otherwise withdraw ("we shall write") and the encounter ends as ESCAPED |

Killing an agent triggers the systems invoice (Dossier +15, Decency −12) and the bark `plunkett_invoice`. Agents' morale uses `courage` 0.55–1.0 and they do not surrender (they "retreat to reconsider"). Downed agents hand the player a business card while lying down (comic, a pickup with no stats).

#### j.4.6 How the fight ends

- **Capture:** Snare reaches 100 → BAGGED (systems 10, the capture loop). HP reaching 0 from any source during an agency encounter also becomes capture (systems 2.5).
- **Escape:** systems rules (break LOS 30 s, outrun, ride); or all agents are downed, hogtied or withdrawn (Protocol C with no reinforcement); or he accepts the invitation (voluntary capture).
- **Stalemate timer:** if 180 s pass with no Snare gained and no agent within 8 m, the foreman calls it off ("We Never Nap, sir. We merely rest our eyes.").
- **Bureaucracy:** every 45 s, 30% chance two agents stop 4 s to argue (systems 9.4); they leave their lane open while they do. Barked `plunkett_bureaucracy`.

#### j.4.7 Agents vs the gang

Agents avoid engaging while 2 or more gang members are within 40 m (systems 9.7). If gang members join a fight, agents use capture stance on them too (nets and lassos only, never lethal) and ignore them once netted. Assumption A9: the story agent may want agents to treat gang members differently.

---

## k. Companions

Gang members fighting beside the player use the `companion_gang_member` template (story supplies each member as an override: loadout, voice, personality, a personal quirk). They are NPCs with the same perception, cover and accuracy rules, plus these:

### k.1 Following

- Formation slots relative to the player's heading: 3 slots at (−3, −2), (3, −3), (0, −5) m on foot; (−4, −6), (4, −8), (0, −12) m mounted. Slots are snapped to walkable cells; outside combat companions walk within 2–6 m and match his gait (catch up at run, sprint over 15 m).
- In combat, a companion chooses cover with the `companion` profile: within 2.5–12 m of the player, `objective` term = the player's position, and a heavy `aimed_at` penalty (−4.0) for **the player's own aim ray**: companions never stand in a 10° cone around where the player is aiming.

### k.2 Fire discipline and kills

- Companions never fire at a target within 6° of the player's aim ray, or whose line passes within 0.8 m of the player.
- Target choice: enemies the player is **not** engaging (not aimed at in the last 2 s), preferring enemies that threaten the player's flank, enemies holding fire tokens against the player that the player cannot see, and enemies in the open.
- Damage to enemies ×0.75; their role is pressure: suppression shots at the cover of enemies the player is fighting raise those enemies' suppression (making them easier for the player) without killing them.
- **Kill share target:** companions should land 25–35% of kills in a mixed fight. If their share over the last 60 s exceeds 40%, they switch to suppression-only for 10 s. They never shoot an enemy that is already downed or surrendering, never finish an enemy the player has damaged in the last 1.5 s, and never take a kill on a boss or a duel opponent.
- Companion hits on enemies fire a small distinct hit sound (so the player knows who did it); kills by the player draw `companion_kill_praise` sometimes.

### k.3 Calling targets, covering fire, reviving

- **Calling targets:** when a companion sees a hostile that the player has not seen (not in frustum in the last 3 s) and that is engaged, it barks `companion_call_target` with the landmark and the HUD draws a 2 s outline (HUD agent). Max one call per 5 s.
- **Covering fire:** when the player sprints between covers in combat (sprint + no cover state), companions with LOS suppress the two most threatening enemies for 2 s (`companion_covering`).
- **Reviving companions:** a downed companion (`downed_allowed`) bleeds out over 30 s (not 8 s); another companion or the player can revive in 2 s; if nobody does, the companion is "knocked out" (returns after the fight with no permanent loss: story agent decides if companions can die in scripted beats).
- **The player downed:** systems rules apply (2.5). Proposal for systems: in gang missions, HP 0 first becomes a 10 s "winded" state in which a companion within 20 m runs to revive (2 s). Flagged, not designed here.
- **Cutting free:** a companion in view cuts the player out of a net or lasso (systems 9.5), and sees the agents (systems `agency` deed).

### k.4 Commands (proposal; controls are the systems agent's)

Four context commands on one key with a short hold-direction (no pause): **Follow** (default), **Hold here** (take the best cover within 6 m of the crosshair point), **Cover me / suppress that** (suppress the enemy or cover nearest the crosshair for 6 s), **Go quiet / go loud** (quiet: never fire first, crouch, cover only). Each command is acknowledged by a bark (`companion_command_ack`).

---

## l. Civilians and crowd reactions

Systems owns the civilian reaction FSM (3.5) and the reporting race (8.2). We specify the combat-time behaviours each state performs.

| Systems state | Combat behaviour | Details |
|---|---|---|
| ALARMED | look toward the noise, freeze 0.5–1.5 s | courage decides the next state (systems) |
| FLEEING | flee by flow field (d.8) to doors, alleys or away; avoid fire lanes; drop carried items | never runs through a live fire lane: stops and cowers instead |
| COWERING | crouch, hands over head where they stand, or behind the nearest cover point if within 3 m | robbable (systems); stays until 10 s of quiet |
| (new) GAWK | civilians with courage 0.4–0.7 and ≥ 25 m from the fight stop at a safe spot (cover point with protection ≥ 0.6 from all combatants) and watch, comment (`civilian_gawk`), cheer a good shot | leave if a projectile passes within 5 m |
| REPORTING | `fetch_law` run to the report point (systems), bark `civilian_fetch_law`; shown on the compass (systems) | can be stopped by the systems methods |
| HOSTILE | armed archetypes (`civilian_rancher`, `civilian_armed_shopkeeper`) use normal combat with their own loadouts | `intervene`: join against the aggressor if courage > 0.7 and armed (systems) |
| (new) LOOT | after 20 s of quiet, civilians with greed ≥ 0.6 and civic ≤ 0.3 sneak to bodies (looting hostiles is not a crime, systems 8.1) | comic: they flee if the player looks at them |

**Witness hand-off (interface only).** The AI emits perception facts; systems decides crimes:

```
ai.witness(npcId, deedId, channel: 'sight'|'sound'|'told', clarity: 0..1, identified: bool, t)
```

called whenever an NPC's awareness of a deed's actor crosses the systems thresholds. The AI never edits Law, Decency, Cover or Trail.

Children are untargetable and always flee (systems `children_untargetable`): NPC shooters' hit-intent and miss placement exclude them, and fire lanes avoid them.

---

## m. Duels and showdowns

Gunplay K.11 owns the duel rules (stare-down, signal, draw, NPC draw times 750/600/480/400 ms, first-shot hit chance 60/70/80/90%). The AI side:

1. **Arrival.** Both walk to marks 12–20 m apart (story or systems set the distance); the crowd clears a 6 m-wide lane with flow-field goals at the lane's sides and gawks (l).
2. **Stare-down tells.** The opponent's nervousness is visible: at a deterministic time (rng `duel`) the opponent's fingers twitch (`duel_nervous` bark). A Greenhorn twitches 2–3 times and has a 15% chance to **draw early** (honourable win for the player if he survives the first shot: the early draw gets m_first 0.6 and no settle). Gunslingers and Legends twitch once, late.
3. **Draw.** NPC draw time = gunplay table ± 40 ms (rng). Target choice by archetype personality: honourable archetypes (lawmen, legends) aim at the **gun hand** (disarm) 50% of the time; outlaws aim at the torso; bounty hunters at the legs.
4. **Showdowns (1 vs 2–4).** Each opponent has a deterministic draw order shown by their tells (the first to draw twitches first). Opponents draw in order with 120–200 ms between them. Only the duel slow phase (gunplay) applies; the Gilded Hour is disabled in duels (gunplay F.4).
5. **After.** A hat shot causes a humiliation flee (gunplay K.11); a disarm leads to surrender; spectators bark.

---

## n. Animals as combatants (interface)

The nature agent designs wildlife. Our combat system needs these from any animal that can fight or endanger people:

```
interface CombatAnimal {
  id; species; faction: 'wildlife_predator' | 'wildlife_prey' | 'livestock';
  pos; vel; hitBoxes;                    // gunplay C.5 zones
  threatRadius_m;                        // inside this, humans treat it as a threat (default 30)
  state: 'calm'|'alert'|'stalking'|'charging'|'fleeing'|'dead';
  targetId | null;                       // who it is charging
  emitsNoise(kind, radius)               // roars, howls (horses d.4 uses the same events)
}
interface Stampede {                     // a moving hazard, not individuals
  id; volume: polygon (2D) + height; vel; damagePerContact; until_t
}
```

What the AI does with them:

- Predators within `threatRadius_m` that are stalking or charging a human are valid targets for armed NPCs in `predator_threat` stance (factions.json); unarmed NPCs flee by flow field.
- A predator charging is a danger zone (radius 4 m along its path, 1 s ahead) in cover scoring; NPCs never pick cover in a stampede volume's path 3 s ahead.
- Barks `animal_alarm`. NPC horses spook by the horse agent's rules.
- Dogs (Plunkett bloodhounds) are animals with a scent sense: the nature agent provides the scent trail query `scent(pos, age_max) -> trail points`; we use it in `track_scent`.

---

## o. Debug and tuning tools, and the metrics of a good gunfight

### o.1 Tools the programmers must build (all toggled from the dev console; zero cost when off)

| Tool | Shows |
|---|---|
| Perception overlay | sight cones per NPC (focus, main, peripheral), rays cast this tick (green visible, red blocked), `vis_frac` per body part, awareness bars, hearing circles of recent noise events, LKP ghosts with uncertainty circles |
| Cover overlay | all cover points in nearby tiles (colour by height class, arrows for normal and peek options), material letters, the selected NPC's candidate scores as floating numbers with per-term breakdown on hover, reserved points |
| Token overlay | token holders highlighted (icon per token type), off-screen holders on the screen edge, token rotation timeline |
| Intent overlay | current intent and sub-state above each NPC, last 16 utility scores as a bar chart for the selected NPC, consideration values |
| Path overlay | paths, corridors, partial paths in orange, stuck markers, nav tile grids (walkable, cost, clearance heatmap), off-mesh links |
| Squad overlay | plan, roles, rally and fallback points, flank arcs, squad morale bar, bark queue |
| Shot log | every NPC shot: hit roll value vs P_hit with each multiplier, hit or miss placement, actual result (hit, miss, dodged) |
| Budget HUD | ms per AI stage (moving average and worst of the last 300 ticks), work units used, quality level, A0/A1/A2 counts |
| Capture overlay | Plunkett escape lanes with values, ring radius, funnel lane, Snare contributions |
| **Arena** | `?arena=<id>&seed=<n>`: a deterministic test town (the first-playable set), squad template, player bot or recorded input. **Replay**: records inputs (player input, frustum, quality level) per tick; replays bit-identically; scrub, pause, step one tick, swap the AI data file live and re-run from a snapshot |
| Headless batch | runs N arena fights with a scripted player bot (peeker, rusher, camper, sniper policies) in Node, outputs the metrics below as JSON for CI |

### o.2 Metrics that tell us a gunfight is good

Logged per encounter (dev builds and playtests), with targets for the first playable set (5 outlaws, small town, Hand):

| Metric | Definition | Target |
|---|---|---|
| Time to first cover (enemies) | median time from engage to the first settled cover | 1.0–2.5 s |
| Open-stand violations | NPC in the open with a known threat > 1.5 s while cover existed within 12 m | 0 per encounter |
| Shots per kill (player) | player shots fired / kills | 2.5–5 |
| Enemy shots per player hit | all enemy shots / hits on player | 6–12 |
| Player damage taken while in cover | share of damage taken while the player was in a cover state | 20–40% (cover works, but peeking is not free) |
| Unexplained hits | hits on the player from an NPC not in frustum and not seen in the last 3 s | 0 |
| Flank frequency | flank plans executed per minute of combat | 0.5–1.5 |
| Dynamite throws per encounter | | 0–2 |
| Barks per minute (audible) | | 8–16 |
| Near misses on the player per minute | | 15–40 |
| Average encounter length | first shot to last enemy down, fled or surrendered | 60–150 s |
| Player deaths per encounter (playtest, Hand) | | 0.2–0.5 |
| Enemy outcomes | killed / surrendered / fled / downed-alive | ≥ 20% non-killed outcomes |
| Plunkett encounters | time to capture when the player does nothing; escape rate when the player engages | 25–40 s; 50–70% |
| Budget | AI ms per tick p50 / p99 | ≤ 2.3 / ≤ 3.5 |

---

## p. Tunables, schemas, modules and tests, implementation order

### p.1 Master tunables

| Key | Value | Unit | File / section |
|---|---|---|---|
| `AI_FULL_CAP` | 40 (24 / 40 / 56 setting) | NPCs | b.4 |
| `AI_FULL_RADIUS_M`, hysteresis | 90, 40 | m | b.4 |
| `AI_DEMOTE_DELAY_S` | 5 | s | b.4 |
| `AI_SIMPLIFIED_MAX_M`, `AI_STATISTICAL_MAX_M` | 400, 2000 | m | b.4 (systems 3.1) |
| `THINK_INTERVAL_S` | 0.10 / 0.20 / 0.33 / 0.50 / 1.0 | s | b.3 |
| `INTERRUPT_MIN_GAP_S` | 0.2 | s | b.3 |
| `BUDGET_RAYS`, `BUDGET_THINKS`, `BUDGET_QUERIES`, `BUDGET_EXPANSIONS` | 64, 8, 2, 1500 | per tick | b.3 |
| `AI_MS_TARGET`, `AI_MS_CAP` | 2.3, 3.0 | ms per tick | b.3 |
| `GOVERNOR_PERIOD_TICKS` | 300 | ticks | b.5 |
| `UTILITY_MOMENTUM`, `UTILITY_TIE_BAND` | 1.15, 0.05 | | b.1.1 |
| `NAV_TILE_M`, `NAV_CELL_BUILT_M`, `NAV_CELL_WILD_M` | 64, 0.5, 1.0 | m | d.2 |
| `NAV_STEP_M`, `NAV_MAX_SLOPE_DEG`, `AGENT_RADIUS_M`, `HORSE_CLEAR_M` | 0.45, 35, 0.35, 0.8 | | d.3 |
| `NAV_TILE_COMMIT_TICKS` | 30 | ticks | b.5 |
| `PATH_REQUEST_CAP` | 4000 | expansions | d.4 |
| `STUCK_PROGRESS_M`, `STUCK_WINDOW_S`, `STUCK_SNAP_S` | 0.3, 2, 8 | | d.9 |
| `FLOW_FIELD_RADIUS_M`, `FLOW_FIELDS_MAX` | 120, 3 | | d.8 |
| Perception values | all | | `perception.json` |
| Cover generation and scoring | all | | `cover.json` |
| Accuracy model | all | | `accuracy.json` |
| Difficulty | all | | `difficulty.json` |
| `BOUND_MAX_M`, `BOUND_WAIT_AIM_DEG`, `BOUND_WAIT_MAX_S` | 12, 8, 1.5 | | e.6 |
| `FLANK_ARC_DEG`, `FLANK_RADIUS_M`, `FLANK_TIMEOUT_S` | 60–120, 10–30, 20 | | g.4 |
| `RUSH_MAX_START_M`, `RUSH_ABORT_STAGGER_P` | 15, 0.5 | | f.9 |
| `DYNAMITE_LIGHT_S`, `DYNAMITE_WINDUP_S`, `DYNAMITE_LAND_ERR_M` | 0.4, 0.8, 1.5–3.0 | | f.11 |
| `DYNAMITE_NO_ALLY_M`, `DYNAMITE_NO_SELF_M` | 6, 8 | m | f.11 |
| `DRAG_SPEED_MPS`, `DRAG_MAX_M` | 1.2, 8 | | f.16 |
| `RIDEBY_OFFSET_M`, `RIDEBY_FIRE_LATERAL_M`, `RIDEBY_PASSES` | 8–12, 15, 3 | | f.17 |
| `SNIPER_RELOCATE_SHOTS`, `SNIPER_RELOCATE_NEAR_MISSES` | 2, 2 | | f.18 |
| `AMBUSH_VOLLEY_S` | 1.2 | s | f.21 |
| `LAST_STAND_HP_FRAC`, `LAST_STAND_MAX_S` | 0.25, 8 | | f.22 |
| `LAW_WARN_WAIT_S` | 1.5 | s | f.23 |
| `CAPTURE_RING_START_M`, `_MIN_M`, `_SHRINK_S`, `_PROTOCOL_B_M` | 12, 5, 2.5, 14 | | j.4.2 |
| `RESTRAINT_IMMUNITY_S`, `CAPTURE_THROW_GAP_S` | 1.0, 0.8 | s | j.4.3 |
| `CAPTURE_STALEMATE_S` | 180 | s | j.4.6 |
| `COMPANION_FIRE_CONE_DEG`, `COMPANION_STAND_CONE_DEG` | 6, 10 | ° | k.2 |
| `COMPANION_DAMAGE_MULT`, `COMPANION_KILL_SHARE_MAX` | 0.75, 0.40 | | k.2 |
| `COMPANION_BLEEDOUT_S`, `REVIVE_S` | 30, 2 | s | k.3 |
| `BARK_MIN_INTERVAL_S` | 2.5 per squad (gunplay K.8) | s | g.3 |

### p.2 JSON schemas (every file starts with `schema_version`, `file`, `owner: "ai"`, `doc`)

**`archetypes.json`**
```
{ tool_requests: { <tool_id>: {owner, status} },
  archetypes: [ {
    id, name, faction (factions.json id), class: combatant|civilian|agent|companion, personality: string,
    health: { hp, torso_armour_mult, downed_allowed },
    lethality: lethal|nonlethal|alive_preferred,
    roles: [squads.json role ids],
    combat: { accuracy_skill, aim_settle_s, reaction_s, courage 0..1, morale_start, aggression 0..1, discipline 0..1,
              move_speed_mult, aim_bias: torso|legs, targets_horses, peek_exposure_s [min,max], hide_s [min,max],
              can_surrender, can_flee, fake_surrender, hat_chase_chance },
    perception: { profile (perception.json profiles), sight_mult, hearing_mult },
    ranges_m: { preferred, min, max },
    behaviours: [behaviour_catalog ids],
    loadout: { primary: weapon id|null, secondary: weapon id|null, thrown: {id, count}|null,
               ammo_overrides: {weapon id: ammo id}, tools: [weapon id or tool_requests id] },
    mounted: bool, cover_profile (cover.json profiles), bark_set (barks_hooks.json bark_sets), quirk, notes } ],
  behaviour_catalog: [ {id, design_section, desc} ] }
```
**`factions.json`**: `stances {id: {fire, friendly_fire_check, shares_memory, helps, ...}}`, `factions [{id, name, lethal_default}]`, `columns [faction ids]`, `relations {row: [stance or "dyn:<rule>" per column]}`, `dynamic_rules {id: {desc, ...}}`, `friendly_fire {...}`.

**`squads.json`**: `roles {id: {desc, token_priority, max_per_squad?}}`, `token_scoring {...}`, `plans {id: {desc, min_members, trigger?, ...}}`, `morale {...}`, `leaders {...}`, `templates [{id, faction, members [{archetype, role, count?}], token_caps {token: n}, plans [plan ids], opening?, behaviour_context?, vehicle?}]`.

**`difficulty.json`**: `presets [{id, systems_preset_id, gunplay_mirror {...}, tokens {fire, advance, flank, throw, melee_rush, capture_throw, offscreen_fire_max}, throw_squad_cooldown_s, p_hit_cap, reaction_mult, aim_settle_mult, token_rotation_s [a,b], hit_intent_interval_s, min_gap_between_player_hits_s, last_stand_mercy {...}, peek_spot_punish_add, dynamite_min_land_to_blast_s, pin_time_before_flank_s, pin_time_before_dynamite_s, aggression_mult, flank_plan_cooldown_s, morale_damage_mult, near_miss_director_gap_s, capture {...}}]`, `default_preset`, `invariants [string]`.

**`perception.json`**: `awareness`, `sight` (ranges by light, cones, multipliers, body parts with weights and offsets, rays and update intervals), `hearing` (radii, surfaces, masking, occlusion), `memory`, `communication`, `profiles {id: {sight_mult, hearing_mult, fill_mult, binoculars?, scent?}}`, `gilded_hour`.

**`cover.json`**: `generation`, `materials {quality, from_tag_default}`, `protection`, `scoring`, `profiles {id: {term: weight}}` (penalty terms ≤ 0), `companion_extra`, `peek`, `leave_rules`, `table_flip`, `player_cover_read`.

**`accuracy.json`**: `p_base`, `gunplay_multipliers` (read-only mirror), `ai_multipliers`, `cap`, `hit_shot`, `miss_shot`, `lead`, `reaction`, `fire_cadence`, `reference_table {conditions, ranges_m, rows [{archetype, weapon, standing[], running[], peeking[], first[]}], tolerance}`.

**`barks_hooks.json`**: `global_rules`, `bark_sets {id: desc}`, `categories [{id, desc, information_leaked}]`, `hooks [{event, category, speaker, priority 1..5, cooldown_s, conditions [string], overhear_radius_m, exploitable, action_delay_after_bark_s, bark_sets: "all" | [ids]}]`.

Validation: `python3 tools/ai_validate_data.py` (current result: 8 files, 35 archetypes, 14 factions, 20 squad templates, 64 bark categories, 64 hooks, 65 behaviours; all weapon and ammo ids resolve).

### p.3 Pure-logic modules and their unit tests

All under `game/src/sim/ai/` (no three.js, no DOM; Rapier only behind a `RayCaster` interface so tests use a box-world fake).

| Module | Responsibility | Unit tests (Vitest) |
|---|---|---|
| `aiRng.ts` | named counter streams | same (seed, stream, uid, counter) → same value; streams independent; counters survive save/load |
| `detMath.ts` | table `exp`, `sin`, `cos`, `atan2` | max error < 1e-4; bit-identical outputs for 10k fixed inputs (golden file) |
| `utility.ts` | curves, compensation, scoring, momentum, tie band | curve shapes at 0, 0.5, 1; compensation for n=1..6; momentum prevents a flip when scores differ < 15%; tie band picks deterministically |
| `perception.ts` | fill formula, cones, body-part rotation, hearing radii, occlusion, memory decay | fill at 5 m = 60/s × terms; peripheral range cutoff; 3 updates converge `vis_frac` to the box-world truth; LKP uncertainty growth and cap; gunshot half-radius → alerted |
| `memory.ts` | slots, eviction, peek spots, velocity EMA | eviction order; EMA step response (tau 0.25 s); peek-spot match radius |
| `scheduler.ts` | think queue, interrupts, budgets, quality levels | 40 NPCs at the given rates never exceed 8 thinks/tick; interrupt gap; max slip 6 ticks; Gilded Hour scale 0.4 → 0.4 thinks per tick-equivalent; identical order across runs |
| `lod.ts` | promotion, demotion, caps, relevance | hysteresis; cap demotes lowest relevance; token holders never demoted |
| `statBattle.ts` | A2 exchange model | deterministic outcome for a seed; rout threshold; promotion spawns survivors on cover points |
| `navTile.ts` | tile build from heights and colliders | a box on flat ground blocks the right cells; step and slope limits; clearance transform; vault link for a 1.0 m fence; region labels split by a wall |
| `pathfinder.ts` | sliced A*, partial paths, string pulling, cache | known shortest paths on fixtures; budget slicing gives the same path as unsliced; partial path when unreachable; corridor reuse |
| `links.ts` | door, stairs, ladder, jump-down, train-car local graphs | jump-down is one-way; car-local path stays valid as the train transform moves |
| `flowField.ts` | panic fields | gradient leads every cell to a goal; fire-lane cost respected |
| `steering.ts` | path follow, 8-sample avoidance | two agents crossing do not collide; follows a corner within 0.5 m |
| `coverGen.ts` | points from boxes and terrain | a 2 × 1 × 1 m crate yields the expected points and peek masks; corner detection; merge radius; terrain ridge points |
| `coverScore.ts` | protection test, scoring terms, lazy ray validation | protection 0 when the threat is behind; roof threat breaks low cover (vertical test); profile weights change the winner as designed (fixtures) |
| `tokens.ts` | allocation, rotation, stealing, off-screen cap, hit spacing | never more than N holders; telegraphing holder is never robbed; fairness rotates holders within 6 s; off-screen cap |
| `accuracy.ts` | P_hit, lead solver, miss placement, reaction time | reproduces `accuracy.json reference_table` within 0.01; lead solution hits a constant-velocity target in a ballistic fixture; miss points keep ≥ 0.5 m clearance; first unseen shot is a miss |
| `squad.ts` | plans, roles, morale, leaders | flank triggers after the pin time; leader death disables plans 6 s; succession probability over 1,000 seeds ≈ 0.4; rout thresholds |
| `behaviours/*.ts` | each intent's FSM | timings match the tables (telegraph not cancellable; dynamite landing-to-blast ≥ min; drag speed; ride-by fires only inside 15 m) |
| `capture.ts` | Plunkett lanes, ring, funnel, restraint immunity, protocols | lane ranking fixture; funnel is the 3rd lane; no two restraints within 1.0 s; Protocol B on first lethal shot; nonlethal zone weights never pick the head |
| `companion.ts` | slots, fire discipline, kill share | never fires within 6° of the player aim; kill share limiter engages above 40% |
| `barks.ts` | hooks, queue, cooldowns, discreet variant | per-squad interval; exploitable barks never dropped; discreet category chosen when a gang member is within 40 m |
| `arenaReplay.ts` | input recording and replay | two runs of a recorded 60 s fight produce identical event logs (hash) |

### p.4 Implementation order: the first playable gunfight

Goal: five outlaws (`first_playable_town_five`: gunhand leader, gunhand flanker, two greenhorns, one dynamiter) in a small town set (a street, 6 kit buildings, crates, barrels, a water trough, fences, one flippable table in the saloon), the player on foot, Hand difficulty.

| Step | Deliverable | Exit check |
|---|---|---|
| 1 | `aiRng`, `detMath`, `hot.ts` SoA, NPC entity with the engine motor and a blocky rig; `arena` URL loader | NPCs spawn deterministically |
| 2 | Nav tile build for the arena (main thread is fine for one tile), A*, steering | NPCs walk between doors without collisions |
| 3 | Cover generation + scoring overlay | points look right on every prop; scores make sense in the overlay |
| 4 | Perception (sight rays, body parts, hearing) + overlay | detection tells visible; gunshots alert the street |
| 5 | Weapon controller using gunplay's state machines and projectiles; accuracy roll, lead, miss placement; shot log | shots land as the table predicts (batch test) |
| 6 | Brain + behaviours: engage, take cover, peek and fire, suppress, reload in cover | metric: time to first cover 1.0–2.5 s; no open-stand violations |
| 7 | Squad coordinator: tokens, hold and suppress, barks (placeholder text-to-subtitle) | max 3 hit-intent shooters; hit spacing; bark interval |
| 8 | Advance, flank, rush, dynamite, retreat, morale, surrender, hat chase | flank frequency 0.5–1.5/min; dynamite is survivable when reacting to the bark |
| 9 | Wound reactions, downed, drag, death presentation | every death reads (playtest checklist) |
| 10 | Replay, headless batch with 4 player-bot policies, metrics dashboard in CI | the metrics table in o.2 within targets |
| 11 | Playtest with the owner; tune `difficulty.json`, `cover.json`, `accuracy.json` only (no code) | owner signs off on feel |

Then: lawmen and warnings, civilians and flow fields, riders, LOD levels A1/A2, the Plunkett capture squad, companions, trains.

---

## Assumptions to verify (coordinator)

| # | Assumption | Owner |
|---|---|---|
| A1 | **Settled (DECISIONS D40):** the sim runs at 60 Hz fixed; systems.md 1.2 now says 60 Hz. | systems, engine |
| A2 | **Settled (D41):** kit colliders carry `material` (coordinator added it to the model kit). | coordinator (kit core) |
| A3 | **Settled (D41):** kit tags `ladder`, `window`, `flippable` exist; `meta.barrable`, `meta.interior` and storey info remain a kit-core request. | coordinator (kit core) |
| A4 | **Settled (D42):** gunplay emits `gunplay.near_miss` (closest approach < 1.5 m to any character) and `gunplay.block_destroyed` with block ids (gunplay.md K.12). | gunplay |
| A5 | **Settled (D43):** systems exposes `player.shelter` state (`none, in_cover, peeking, leaning, blind_firing`), shelter normal, peek position and aim ray each tick (systems.md 2.3.5). | systems (movement) |
| A6 | **Settled (D42):** gunplay K.3 stays authoritative and multiplies in `accuracy.json ai_multipliers`; the hit-spacing gap turns a too-early hit roll into a miss at roll time (gunplay.md K.3). | gunplay |
| A7 | Engine: deterministic Rapier configuration (recorded as a gap for the engine owner, DECISIONS Gaps). | engine |
| A8 | **Settled (D8):** presets are Greenhorn, Hand (default), Old Hand, Purist everywhere. `difficulty.json` keeps its legacy ids (`relaxed`, `standard`, `hard`, `legend`, which `tools/ai_validate_data.py` checks); code keys presets by `systems_preset_id`, and each preset now has `display_name`. | systems, gunplay |
| A9 | **Settled (D44):** yes, capture stance (nets and lassos only) on gang members who fight them; agents never carry a gang member off and never say Cash's name in their hearing (bible 5.4 rule 2). | story |
| A10 | **Settled (D45):** each tool is listed once in `data/systems/agency.json` `tools` (Snare and restraint values, systems); physical handling for thrown or carried tools is a gunplay data gap. Parcel Gun net Snare +60, same as the thrown net. | gunplay, systems |
| A11 | **Settled (D46):** AI owns NPC health; adopted as stated (Chaperone 220, Brute 140, Crank Gunner 120, bounty hunters 160 / 175, leader 400); gunplay C.1 and systems 8.6 now match. | gunplay, systems |
| A12 | **Settled (D42):** the player's scopes and bright finishes glint to NPCs exactly as NPC marksmen glint to the player (gunplay.md K.4). | gunplay |
| A13 | **Settled (D47):** once alerted, combat sight reaches 350 m by day; crime witnessing keeps systems' 45 m / 15 m (systems.md 1.5). | systems |
| A14 | **Settled (D48):** H.T. railroad guards and Ironside shoot to kill; only Plunkett is nonlethal (bible 5.5). | story, systems |
| A15 | **Settled (D49):** adopted for gang missions only, as "Winded" (systems.md 2.5). | systems |

## Open questions for the owner

Status (docs/DECISIONS.md): 1 and 2 are with the owner; 3, 4 and 5 are decided as proposed here (D50).

1. Should enemies ever acknowledge the Gilded Hour (e.g. a Purist-only boss taunt), or should it stay invisible to them?
2. Fake surrender: keep it (trick shooters only, with a visible tell, never on Greenhorn) or cut it as unfair?
3. Companion kill share target 25–35%: right for the fantasy, or should companions be more heroic in story missions?
4. Should Plunkett agents ever be allowed to win by attrition (the 180 s stalemate rule currently makes them give up)?
5. Should NPCs dodge the player's projectiles at long range (they can see slow bullets during the Hour)? We propose no: only players dodge.

---

## Sources consulted

Web research was available. Shipped-game AI work that informed (not copied into) this design:

- Killzone, "Dynamic Procedural Tactics" (Guerrilla, GDC Europe 2005): position evaluation from cover against multiple threats, lines of fire and preferred range. https://www.guerrilla-games.com/read/killzones-ai-dynamic-procedural-tactics and slides https://www.guerrilla-games.com/media/News/Files/gdce05_killzone_ai.pdf
- CryENGINE Tactical Point System documentation (query-and-score positions, solid cover preferred over soft cover, minimise ray casts). https://www.cryengine.com/docs/static/engines/cryengine-3/categories/1638401/pages/1605720
- Game AI Pro 3, ch. 26, "Guide to Effective Auto-Generated Spatial Queries". https://www.oreilly.com/library/view/game-ai-pro/9781351647748/xhtml/40_Chapter26.xhtml
- Doom (2016) attack-token system as described in coverage of id Software's talks (shared token pool, larger pools on harder difficulty, token stealing). https://www.gamedeveloper.com/design/cyber-demons-the-ai-of-doom-2016- and https://gdconf.com/news/speaker-qa-kurt-loudy-jake-campbell-break-combat-philosophy-doom
- Jeff Orkin, "Three States and a Plan: The AI of F.E.A.R." (GDC 2006), for the GOAP comparison. https://gdcvault.com/play/1013394/Three-States-and-a-Plan and https://pages.cs.wisc.edu/~dyer/cs540/handouts/gdc2006_orkin_jeff_fear.pdf
- Damian Isla, "Handling Complexity in the Halo 2 AI" (GDC 2005), behaviour trees, and the Halo 3 objectives follow-up. https://gamedeveloper.com/programming/gdc-2005-proceeding-handling-complexity-in-the-i-halo-2-i-ai and https://web.cs.wpi.edu/~rich/courses/imgd4000-d09/lectures/halo3.pdf
- Dave Mark, utility theory and the Infinite Axis Utility System (GDC AI Summit 2010, 2013, 2015), including the consideration compensation factor. https://gameai.com/iaus.php and https://www.gdcvault.com/play/1012410
- Martin Walsh, "Modeling AI Perception and Awareness" (Splinter Cell: Blacklist, GDC 2014): multiple view cones, fill-rate detection, readable awareness. https://www.gdcvault.com/play/1020195/Modeling-AI-Perception-and-Awareness and https://gamedeveloper.com/design/bringing-balance-to-stealth-ai-in-splinter-cell-blacklist
- School of Stealth (secondary): body-part ray sampling for visibility, Thief's second-hand information between guards. https://amara.org/videos/4SwBdOk0E4LH/en/3100597
- Max Dyckhoff, "Ellie: Buddy AI in The Last of Us" (GDC 2014): companions that stay out of the way and never break the player's fantasy. https://www.gamedeveloper.com/design/video-ellie-s-buddy-ai-in-i-the-last-of-us-i- ; and the TLOU NPC AI case study https://arxiv.org/abs/2207.00682v2
- First-shot-miss and near-miss fairness practice (BioShock and others), as reported in: https://www.pcgamer.com/enemies-in-spec-ops-the-line-never-actually-throw-grenades-and-other-game-design-secrets and https://www.gamedeveloper.com/programming/intelligent-mistakes-how-to-incorporate-stupidity-into-your-ai-code
- AI LOD and time-slicing practice (general): https://gamedeveloper.com/programming/more-ai-in-less-processor-time-egocentric-ai

Some figures above come from secondary coverage rather than the original talks (noted where the search results said so). None of these games' named systems, terms or layouts are used; the designs here are our own.
