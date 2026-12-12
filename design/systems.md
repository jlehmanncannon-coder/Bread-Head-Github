# OFF THE RAILS — Systems Design

Owner: systems agent. Status: Phase 0 design, ready to implement.
Data: `data/systems/*.json` (every table here marked **[data]** lives in JSON; JSON wins if they disagree, and this doc must then be fixed).

Scope: the connective tissue. Everything except the inside of a gun (gunplay agent), the inside of a horse (horse agent), the map (world agent) and the script (story agent). Where I touch those, I define an **interface** and refer to the other system by role.

How to read: sections are in **build dependency order**. Each system only depends on systems above it. Section 25 is the build order with milestones; section 23 the master tunables table; section 24 the data schemas; section 26 open questions.

---

## 0. Design stance in five lines

1. **Two signature systems:** **Cover** (how close the gang is to working out he is Cornelius Phineas Harrowgate IV) and the **Plunkett Pursuit** (a non-lethal detective agency that wants to *deliver* him, not kill him). Everything else is built to feed or contrast them.
2. **One deed pipeline.** Every notable act is a *Deed*; perception decides who saw it; Law, Decency, Cover, Town Talk and the Agency all read the same witnessed-deed stream. One source of truth, four consumers. This keeps the systems consistent and makes them server-authoritative later.
3. **Fun over chores.** No starvation damage, no carry-weight, no horse feeding as a survival tax (horse care belongs to the horse agent), no skinning cutscenes longer than 2 s. Food and baths exist because they are *tools for Cover*, not because survival is a chore.
4. **Setbacks, not fail screens.** Death is a short comic interruption. Capture by the agency is a level, not a loss. Blown Cover is a trial at camp, not a game over.
5. **Readable and fair.** Every penalty the player takes has a visible cause on screen within 2 s (a witness icon, a tintype squint, a monocle tick).

---

## 1. Foundations

### 1.1 Clock

| Tunable | Value | Notes |
|---|---|---|
| `game_minutes_per_real_second` | 0.5 | 1 real minute = 30 game minutes. |
| Game day length | 48 real min | Dawn 05:30, dusk 19:30 game time. |
| `days_per_week` | 7 | Weekdays matter for NPC schedules (Sunday church, Saturday payday). |
| Calendar start | 1893-04-03 (Monday) | Story may override per chapter. |

The world clock is a single integer `world_time_gm` (game minutes since start, int64) advanced by the authoritative simulation tick. Never derive anything from wall clock.

Time skip (sleep, ride as train passenger, jail, the capture loop) advances `world_time_gm` in one step and runs **catch-up** on every system that has a per-game-hour update (decay functions are closed-form so catch-up is O(1)).

### 1.2 Ticks

| Tick | Rate | Who runs on it |
|---|---|---|
| Frame | display rate | rendering, input sampling, camera |
| Sim | 60 Hz fixed (engine `FixedStepper`; DECISIONS D40) | player movement, combat, perception, Snare, pursuit AI |
| Slow | 1 Hz | NPC needs, law search timers, Trail decay accumulators |
| Hourly | each game hour (every 2 real min) | Hunch gossip diffusion, Fed decay, town talk decay, schedules |
| Daily | each game day at 04:00 | Hunch decay, bounty interest, camp upkeep, shop restock |

### 1.3 Randomness

All gameplay randomness draws from **named deterministic streams**: `rng(stream_id, world_seed, key...)` using a counter-based generator (e.g. SplitMix64 or PCG hashing). Stream ids: `encounters`, `slips`, `agency`, `law`, `loot`, `npc_sched`, `minigame:<id>`, `capture_car`. Each stream's counter is saved. No `Math.random()` in game logic. (Multiplayer-readiness, section 22.)

### 1.4 Money

Money is integer **cents** everywhere (`cash_c`). Displayed as `$12.35`. No floats for currency. All prices in data are in cents unless the field name says `_usd` (documentation tables only).

### 1.5 The Deed pipeline (core)

A **Deed** is any player act that a system might care about. Gameplay code emits Deeds; it never directly edits Cover, Decency, Law or Trail.

```
 emitter (gunplay, horse, melee, shop, palaver, slip, mission script)
      │  Deed{ id, type, actor, target, pos, t, magnitude, tags[] }
      ▼
 Perception ── who perceived it? ──► Witness[] { npc_id, channel: sight|sound|told, clarity 0..1, identified: bool }
      ▼
 Consumers (in this order, same tick):
   1. Law        (crime? → witness reports)
   2. Decency    (moral weight × witness factor)
   3. Cover      (posh/rough weight × gang witnesses → Hunch)
   4. Town Talk  (crowd memory entry per settlement)
   5. Agency     (Trail sources)
   6. Progression(Habit counters, Feats)
```

**Deed record** (runtime + save, see section 18):

| Field | Type | Meaning |
|---|---|---|
| `deed_type` | id from `deeds` table in `law.json`/`honor.json`/`cover.json` | e.g. `murder`, `help_stranger`, `slip_latin` |
| `actor` | entity id | normally `player` |
| `target` | entity id or null | victim / beneficiary |
| `pos` | vec3 m | |
| `t` | `world_time_gm` | |
| `magnitude` | float, default 1 | scales deltas (e.g. dollars stolen / 100) |
| `masked` | bool | player bandana/disguise state at the moment |
| `tags` | string[] | `posh`, `rough`, `violent`, `lawful`, `agency`, `gang_business` |

**Perception: the awareness meter** (shared by all consumers). A witness never knows anything it could not have seen or heard. Each NPC runs an awareness meter 0–100 per stimulus source.

| Sense | Day (m) | Night (m) | Notes |
|---|---|---|---|
| Sight cone | 45 | 15 (30 if the player carries a lit lantern or stands in a lit area) | 110° cone; needs clear LOS to the player's head or torso box |
| Peripheral | 10 | 5 | 220° cone; fills awareness at half speed |
| Gunshot hearing | 120 outdoors, 40 through walls | same | masked by thunder and passing trains; hearing alone never identifies |
| Fist fight / scream / breaking glass | 25 | 25 | draws attention only |
| Told (gossip) | n/a | n/a | a witness tells another NPC: receiver gets the same state one step lower |

Awareness fills at 60/s at 5 m, falling linearly to 10/s at the edge of range; it drains at 15/s without stimulus. States show over the NPC's head:

| Awareness | State | Icon | Result |
|---|---|---|---|
| 0–29 | Unaware | none | nothing |
| 30–69 | Suspicious | grey "?" | walks toward the stimulus; the player can still leave |
| 70–99 | Witness | white eye | saw the deed, not the face: reports "a stranger" with a description (8.4) |
| 100 | Recognised | red eye | saw the face: the report names Cash |

**Recognition** additionally needs the face visible inside 12 m (day) / 6 m (night) for 1.0 s, multiplied by face cover: none ×1.0, hat pulled low ×1.5, bandana ×3.0, full mask or sack hood ×6.0, theatrical disguise ×4.0 (section 8.4). In a crowd of 6+ NPCs, recognition time ×2.

**Combat sight (AI, DECISIONS D47).** Once an NPC is alerted to a fight, its combat tracking reaches 350 m by day (`data/ai/perception.json`); the ranges above stay the limits for witnessing a crime or recognising a face.

Witness weight used by consumers: `w = 1.0` (Recognised), `0.7` (Witness), `0.3` (sound-only Suspicious), `0.5 × source w` (told). Consumers that care about *who* (Law bounty, Cover) require Recognised; consumers that care about *what* (Decency, Town Talk) accept Witness.

### 1.6 Common stat block pattern

Every meter in this doc is a `Meter{ value, min, max, floor }` with pure functions `apply(delta, source)` and `decay(dt_gm)`. All deltas are logged into a ring buffer (last 50) so the HUD can show "why" and QA can audit.

---

## 2. Player character

### 2.1 Pools

Three pools. Health starts at 150 (BRIEF 10); Stamina and Nerve at 100. Caps grow only through **Habits** (section 15.1), never by consumables (a fine tonic's +10% is a temporary overcharge, not a cap change).

| Pool | Base cap | Max cap | What empties it | What refills it |
|---|---|---|---|---|
| **Health** (HP) | 150 | 180 | damage (gunplay owns damage values), falls, drowning | out-of-combat regen up to the **Fed ceiling**, tonics, sleep |
| **Stamina** (ST) | 100 | 150 | sprinting, swimming, climbing, melee, holding breath | fast regen when not spending; Rested buff |
| **Nerve** (NV) | 100 | 150 | **The Gilded Hour** (gunplay owns its drain, `design/gunplay.md` F); stifling a slip (10) | stylish play and vices (below); slow passive trickle |

**Nerve** is the resource pool the slow-motion ability, **The Gilded Hour**, draws on (BRIEF 10: the pool is Nerve, the ability is The Gilded Hour; they never share a name). The gunplay agent owns the ability and its drain rate; systems owns the pool, cap, passive trickle and consumable refills; gunplay owns the amounts of combat-style gains (gunplay F.2). Interface: `nerve.spend(amount, reason)`, `nerve.gain(amount, source)`, `nerve.value`, `nerve.cap`.

#### Health rules

| Rule | Value |
|---|---|
| Regen | after a delay since the last damage taken, at a rate set by the difficulty preset (section 21.2). Default (Hand): 15 HP/s after 5 s (one set of numbers for all specs; gunplay's proposal was the same). Regen runs in combat too: the delay is the gate, so breaking line of sight is the healing skill. |
| Regen ceiling | `Fed ceiling` (2.2) × cap |
| Fall damage | section 2.6 |
| Drowning | after breath runs out (20 s), 10 HP/s |
| Tonic (common) | +50 HP instant |
| Tonic (fine) | +100 HP instant, +10% cap for 1 game hour (Polish +4, see Cover) |

#### Stamina rules

Stamina is a sprint-and-scrap budget, never a tax on ordinary movement. Walking, jogging, running, jumping, vaulting, climbing and sliding cost nothing.

| Action | Cost |
|---|---|
| Sprint | 10 ST/s |
| Fast swim | 8 ST/s (normal swim regenerates at 5 ST/s) |
| Dive roll (dodge) | 15 |
| Melee light / heavy / grapple start | 6 / 14 / 10 |
| Struggle (Snare, 9.5) | 0 (struggling must never be blocked by an empty bar) |
| Regen | 20 ST/s after 1.0 s of not spending (×1.25 while Rested) |
| At 0 | sprint drops to run; never a stagger, never a walk |

Breath is a separate hidden 20 s timer while submerged (refills in 3 s at the surface).

#### Nerve rules (refills; The Gilded Hour is the main spender)

| Source | Gain | Cooldown / cap |
|---|---|---|
| Passive | 0.4 NV/s | only up to 40% of cap |
| Coffee (cup, camp or saloon) | +35 | instant |
| Cigar / cigarette | +20 instant, +0.6 NV/s for 60 s | |
| Chewing tobacco | +25 | Grime +3 (rough) |
| Heirloom watch "glance" (see Cover) | +15 | 120 s cooldown, Cover risk |
| Combat style events (gunplay F.2: head shot +6, hat +10, disarm +10, buckle +12, rope +15, ricochet kill +15, nonlethal takedown +8) | per gunplay | sum capped at +30 per 10 s |
| Fine meal / brandy / clean pressed outfit | +40 / +25 / +15 | from gunplay F.2 luxuries |
| Hot bath (hotel, Last Resort spa) | to full | |
| Bravado (taunt from Palaver "Wry" tone at a hostile) | +12 | 25 s cooldown |
| Win a card hand / domino round | +10 | |
| Stifle a slip successfully | −10 | (cost, not gain: suppressing breeding is tiring) |
| Sleep ≥ 6 game hours | to full | |

### 2.2 Food, rest, grime, weather: what survives and why

| Element | Kept? | Why |
|---|---|---|
| **Fed** (0–100) | Kept, light | Sets the Health regen ceiling. Never damages. Meals are also Cover tools (rough meals lower Polish; fine dining raises it). |
| **Rested** buff | Kept, light | Sleeping is how you skip time; giving a buff rewards it. No sleep debt. |
| **Grime** (0–100) | Kept, comic | Dirt is camouflage for a rich boy. Grime lowers Polish, so it fights slips; upper-class NPCs dislike it; baths fix it. |
| Temperature | Cut as damage | Weather is cosmetic + small stamina effect only. A wrong-coat player gets shivers/sweat and NPC barbs, −25% stamina regen, never damage. Freezing to death is a chore, not a joke. |
| Weight / encumbrance | Cut | Satchel slot caps instead (section 11.7). |
| Thirst | Cut | Duplicate of Fed. |
| Sickness | Cut | Not funny enough to justify. |

**Fed**: decays 8 per game hour (≈ 12.5 game hours from full ≈ 25 real min). Ceiling: Fed ≥ 60 → 100%; 30–59 → 75%; 1–29 → 55%; 0 → 40%. Meals: snack +25, camp stew +60 (Polish −3), saloon meal +70, fine dining +100 (Polish +8).

**Rested**: sleeping ≥ 4 game hours grants Rested for 12 game hours (stamina regen ×1.25, Nerve to full if ≥ 6 h).

**Grime**: +1 per game hour outdoors, +5 per brawl, +10 per swamp swim, +15 per roll in mud (yes, there is an emote). Bath (hotel $0.25, river wash free and gives Grime −50) → 0. Grime ≥ 50: upper-class Palaver −15, lower-class Palaver +5, Polish decay ×2.

### 2.3 Movement

**The input-first rule.** Every press changes velocity on the same sim tick; animation reads velocity and catches up, it never drives it. Weight lives in the camera, sound and body lean, never in a delay between press and response. The character is a kinematic capsule (radius 0.35 m, height 1.8 m standing, 1.1 m crouched) with our own velocity code on Rapier's character controller.

#### 2.3.1 On-foot locomotion

Speeds are the brief's scale references; acceleration, stop and turn values are the tuning that makes them feel immediate.

| Mode | Top speed (m/s) | 0 → top (s) | Top → 0 (s) | Turn rate (°/s) | Stamina |
|---|---|---|---|---|---|
| Walk (stick < 40%, or Caps Lock toggle) | 1.5 | 0.10 | 0.08 | 720 | regen |
| Jog (default stick / WASD) | 3.5 | 0.12 | 0.10 | 720 | regen |
| Run (stick full; KB: default when not walking) | 5.0 | 0.15 | 0.12 | 540 | regen |
| Sprint (hold Shift / L3 toggle) | 7.0 | 0.25 from run | 0.22 | 360 | −10/s |
| Crouch walk | 2.2 | 0.10 | 0.08 | 540 | regen |
| Aim walk (any weapon) | 2.8 | 0.10 | 0.10 | camera-locked | regen |
| Wade (0.6–1.2 m deep) | 3.3 | 0.20 | 0.15 | 540 | regen ×0.5 |
| Deep wade (1.2–1.6 m) | 2.0 | 0.20 | 0.15 | 540 | regen ×0.5 |
| Swim / fast swim (> 1.6 m) | 1.8 / 2.8 | 0.40 | 0.50 | 270 | +5 / −8 |

Rules:
- **No forced slow walk.** Camps, towns and interiors never cap the player below jog. Walk-and-talk scenes match the NPC's pace to the player.
- **Reversal:** a stick flip ≥ 150° at run or sprint plays a 0.12 s pivot keeping 60% speed in the new direction. Never a long plant-and-turn.
- **Slopes:** full speed to 30°; 30–45° scales down to 60%; 45–55° walk only; > 55° the player slides down at up to 6 m/s and can jump off.
- Aiming cancels sprint on the same tick.

#### 2.3.2 Cancel windows (input first)

Every action has a short commit window; after it, any listed input cancels the action on the next tick. A press during the commit window is buffered 0.2 s and fires the moment the window ends. Any animation clip longer than its commit window must carry a blend-out event at the commit frame; clips without one fail the build check.

| Action | Commit (s) | Full length (s) | Cancels into |
|---|---|---|---|
| Jump takeoff | 0.05 | 0.60 airtime | mantle, air turn (50% control), shoot |
| Soft landing (fall < 2 m) | 0 | 0.10 | anything |
| Hard landing (2–4 m) | 0.10 | 0.25 | move, roll, shoot |
| Landing roll | 0.15 | 0.45 | move, sprint, shoot |
| Vault / hop-up | 0.20 | 0.35 | move, sprint, shoot after landing |
| Climb (1.2–2.2 m) | 0.30 | 0.60 | drop back down before 0.30 s |
| Slide | 0.10 | 0.60 | jump, crouch, cover, shoot |
| Pick up / loot item | 0 | 0.40 (item taken at 0.20) | move at any time |
| Loot body (full search) | 0 | 1.0 | move; unclaimed items stay |
| Open door / gate | 0 | 0.25 | move; door keeps swinging on physics |
| Mount horse | 0.20 | 0.60 | move or aim before 0.20 s |
| Melee swing (fists) | 0.12 | 0.45 | dodge, block |
| Dive roll | 0.15 | 0.55 | shoot, move |

#### 2.3.3 Jumping and air control

| Knob | Value | Note |
|---|---|---|
| Max jump height | 1.25 m | releasing before apex cuts to 0.6 m minimum |
| Rise gravity | 25 m/s² | snappier than 9.81 |
| Fall gravity | 32 m/s² | faster fall reads as weight, not float |
| Terminal speed | 45 m/s | |
| Air control | 50% of ground accel | correct, not fly |
| Gap cleared at run / sprint | 3.3 / 4.5 m | four-block gaps need a sprint |
| Coyote time | 0.12 s | jump still valid after leaving a ledge |
| Jump buffer | 0.15 s | early press fires on landing |
| Automatic step-up | 0.5 m | half slab: no jump, no hitch |

Takeoff velocity `v0 = sqrt(2 × g_rise × h)` (h = 1.25 m → 7.9 m/s).

#### 2.3.4 Mantle, vault and climb

Climbing only happens with jump pressed while moving toward the ledge; sprinting into a wall never climbs it by accident (option `auto_vault` makes vaults, not climbs, automatic at sprint).

| Obstacle | Height (m) | Depth (m) | Result | Time (s) |
|---|---|---|---|---|
| Kerb, step, half slab | ≤ 0.5 | any | automatic step-up | 0 |
| Fence, crate, low wall | 0.5–1.2 | ≤ 0.8 | vault over, keeps 80% speed | 0.35 |
| Table, roof edge (deep) | 0.5–1.2 | > 0.8 | hop up onto it | 0.30 |
| Wall, wagon bed, balcony | 1.2–2.2 | any | climb up | 0.60 |
| Ladder, vine, timber frame (world tag `climbable`) | any | — | climb 2.0 m/s; slide down 6 m/s | — |
| Plain wall | > 2.2 | — | no climb; no prompt | — |

Ledge detection: three forward sphere casts at 0.6, 1.2 and 2.2 m; the ledge must be within 0.7 m ahead and 30° of facing.

#### 2.3.5 Crouch, slide, cover, dive roll, water

| Ability | Input (KB / pad) | Rules |
|---|---|---|
| Crouch | C toggle (hold option) / B | capsule 1.1 m; noise radius −60%; NPC awareness fill ×0.6 |
| Slide | C / B while sprinting | starts 8.5 m/s, decays to 3.5 m/s over 0.6 s; capsule 0.8 m (fits under 1.0 m gaps); on slopes > 20° continues until the slope ends |
| Duck behind (physical shelter) | Q / RB tap | snaps only on the button, from up to 2.5 m away; low (< 1.2 m) and high shelter. Leaving: any move input away, no cost. Peek, blind-fire and shelter-to-shelter belong to gunplay. **Naming (BRIEF 10):** the on-screen prompt says "Duck behind", never "Cover"; rules code says `shelter`; AI and model metadata keep `cover_low` / `cover_high`. Data ids `take_cover` and `player.cover` are kept. |
| Dive roll | Left Alt + dir / B double-tap | 3 m, 0.55 s, reduced hit capsule for 0.25 s (no invulnerability). Gunplay may own its combat properties (conflict C1). |
| Water | automatic by depth | < 0.6 m normal ×0.9, all weapons; 0.6–1.2 wade, all weapons; 1.2–1.6 deep wade, pistols only; > 1.6 swim, no weapons. Dive under (C / B) for up to 20 s of breath: no LOS, so awareness cannot fill. |
| Mount / dismount | F / Y | horse agent owns; priority rule 20.4 |

**Shelter state for the AI (DECISIONS D43).** Each tick the movement module publishes `player.shelter` = `none | in_cover | peeking | leaning | blind_firing` (ids kept from the AI spec), the shelter surface normal, the peek position and the aim ray (`design/ai.md` e.7).

#### 2.3.6 Exploration camera (on foot)

The gunplay agent owns aim cameras; the horse agent owns the mounted camera. Systems owns the on-foot exploration camera and the FP/TP toggle (V / hold R3).

| Setting | On foot |
|---|---|
| Distance behind | 3.2 m (run), 3.6 m (sprint) |
| Height above pivot | 0.4 m |
| Base FOV | 70° (TP), FP FOV is a setting 60–100° |
| Speed FOV boost | +5° at sprint |
| Position lag (spring) | 0.08 s |
| Auto-recentre | never |
| Collision | 0.25 m sphere cast; pull in at once, ease out over 0.4 s |

Look input is never smoothed or lagged; only position follows on a spring. Head bob off by default.

### 2.4 Melee and grappling (requirement level)

Fisticuffs must be fast, readable, comic and **non-lethal by default**. **Ownership (BRIEF 10):** gunplay owns every melee number (damage, timings, block, Daze); the values here and in `player.json` `melee` are gunplay-owned provisional values until gunplay adds a fists entry. Systems keeps the crime, Cover and Decency hooks (R-M5, R-M6, R-M9) and the grapple and hogtie inputs. The lasso is gunplay's (`design/gunplay.md` D.14).

| Requirement | Spec |
|---|---|
| R-M1 | Unarmed and melee weapons (bottle, chair leg, rifle butt) share one system. Rifle butt strike is available with any long gun (gunplay supplies damage). |
| R-M2 | Moves: light jab, heavy haymaker (0.35 s windup, telegraphed), guard (blocks 70%, same as gunplay D.13), duck (counter window 0.25 s), shove, grapple, tackle (sprint + grapple), hogtie (grapple on downed). |
| R-M3 | Fist damage hits a separate **Daze** meter on NPCs (0–100). At 100 Daze: knocked out 30–90 s. Fists never kill unless the target is already ≤ 10% HP or the hit sends them off a ledge > 12 m. |
| R-M4 | Grapple: from front: headlock (hold to choke-out 4 s, or throw 2 m), use as shield (moves at 1.5 m/s, gunplay handles shooting from it); from behind: silent takedown in 1.2 s (knockout, not kill, unless a knife is equipped and the player holds the input 1 s, which is a `murder` deed). |
| R-M5 | Hogtie: 1.6 s on a downed/dazed NPC; carry over shoulder (walk 1.3 m/s, no sprint) or put on horse (horse agent provides `stow_body` slot). Hogtied NPCs struggle free after 3 game hours. Hogtying agents is how "Return to Sender" works (section 16). |
| R-M6 | Brawls are their own crime class (`brawl`, bounty $0, fine $2) and do not alert lawmen beyond Tier 1 unless weapons are drawn. |
| R-M7 | Saloon brawl crowd: bystanders cheer, bet (Town Talk +rough), throw objects; furniture breaks into rigid-body chunks (cheap in a blocky world). |
| R-M8 | Arm wrestling, barroom challenges and the camp's "friendly brawl" reuse the melee input set. |
| R-M9 | Brawling in view of gang members is a **rough** deed (lowers Hunch, section 6.4). |

### 2.5 Death and respawn: "Knocked Flat"

| Situation | Result |
|---|---|
| HP 0 in the open world | 1.5 s slump, screen washes to a sepia card with a randomized deadpan line ("He has been more embarrassed. Not often."), respawn at **nearest safe point**: town doctor (if a town within 2 km), else camp (if within 4 km), else last road waypoint. Doctor's bill: 5% of cash, min $1, max $40. Nothing else lost. Time advances 4 game hours. |
| HP 0 while wanted | Same, but respawn at the nearest doctor or camp **outside** the wanted region if possible. Response Tier resets to 0. Pay 25% of that region's bounty as "legal and medical fees"; the rest stays. Bounty never grows on death. Death never costs weapons, horses or story progress. |
| HP 0 during an Agency encounter, from any source | **The agency saves him.** No death: he wakes aboard **the Courtesy** (capture loop, section 10). "We Never Nap" applies to medical care too. |
| HP 0 in a mission | Restart from last mission checkpoint, no fees, no time skip. |
| HP 0 in a gang mission with a companion within 20 m | **Winded** first (DECISIONS D49, from `design/ai.md` k.3): 10 s on the ground; a companion runs over and revives him in 2 s to 30% HP. Once per checkpoint; otherwise the row above applies. |
| Drowning/falls with no witnesses | Same as open world. |
| Horse | If alive, the horse waits where it was or at the nearest stable (horse agent decides; systems calls `horse.on_rider_respawn(pos)`). |

Rationale: the comedy is undercut by a punishing death loop. The real "penalty" systems in this game are Cover and Capture, which are richer than death.

### 2.6 Fall damage

Falls under 4 m never hurt. Above that, damage rises smoothly to death at 12 m. A roll pressed within 0.2 s before landing adds 2 m to every threshold.

| Fall height (m) | Damage (% of max health) | Ragdoll |
|---|---|---|
| ≤ 4 | 0 | no |
| 6 | 13 | yes, 1.0 s comic block tumble |
| 8 | 35 | yes |
| 10 | 65 | yes |
| ≥ 12 | fatal | yes |

Implement as piecewise-linear interpolation through these points (`fall.points` in `player.json`). Water at least 2 m deep cancels fall damage from up to 25 m.

---

## 3. NPC simulation (requirement level)

The world agent places settlements and POIs; the story agent names characters. Systems defines how any NPC lives, reacts and remembers.

### 3.1 Simulation LOD

| LOD | Distance from player | Simulated |
|---|---|---|
| L0 Full | ≤ 60 m | physics, perception, animation, needs, Palaver |
| L1 Coarse | 60–400 m | schedule position on navmesh path, perception (sight only, ×0.5 range), no animation detail |
| L2 Abstract | 400 m – 2 km | schedule slot only (which building/activity), counters (e.g. shop stock) |
| L3 Dormant | > 2 km | nothing; on approach, state is **reconstructed** from schedule + world time + persistent flags |

Promotion/demotion is hysteretic (+15 m). Max L0 NPCs: 48 (setting: 24/48/72). A town at L3 must reconstruct deterministically: `npc_state = f(schedule, world_time_gm, persistent_flags, rng("npc_sched", npc_id, day))`.

### 3.2 Archetype record

Every ambient NPC is an instance of an archetype **[data: world/story supply rosters; systems supplies the field set]**:

| Field | Type | Meaning |
|---|---|---|
| `archetype_id` | id | `shopkeeper`, `drunk`, `rancher`, `lady_of_means`, `deputy`, `miner`, `preacher`, `agent_courier`... |
| `class` | `low`/`middle`/`upper` | drives Palaver, Polish reactions, Cover recognition odds |
| `job` | id | maps to schedule template |
| `courage` | 0–1 | flee vs fight vs report |
| `civic` | 0–1 | likelihood to report crimes |
| `greed` | 0–1 | bribe acceptance, robbery compliance |
| `gossip` | 0–1 | how fast they spread Town Talk |
| `perceptiveness` | 0.5–1.5 | multiplier on recognition checks |
| `knows_harrowgate` | 0–1 | chance to recognise Cash from society pages/H.T. life; high for butlers, bankers, conductors, gentry |

### 3.3 Daily schedules

A schedule is a list of `{from_h, to_h, activity, place_tag, weekday_mask}` blocks. Place tags (`home`, `work`, `saloon`, `church`, `market`, `field`, `mine`) are resolved by the world agent's settlement data to concrete positions.

Required templates: `shopkeeper`, `bartender`, `ranch_hand`, `miner`, `logger`, `farmer`, `drunk`, `lady_of_means`, `child` (no harm possible: children cannot be targeted by weapons; they flee), `preacher`, `sheriff`, `deputy`, `doctor`, `undertaker`, `telegraph_clerk`, `station_master`, `conductor`, `prospector`, `hobo`, `gambler`, `musician`, `gentry_visitor`, `butler`, `agent_*` (agents use pursuit AI, not schedules).

Example `shopkeeper`: 06:00 home → 07:30 open shop → 12:00 lunch at saloon (Sun closed) → 13:00 shop → 18:30 saloon → 21:00 home sleep.

### 3.4 Needs

Five needs, 0–100, rising per game hour; the most urgent above 60 can interrupt a schedule block (one interruption per 4 game hours per NPC).

| Need | Rate/h | Satisfied by |
|---|---|---|
| hunger | 6 | meal places |
| rest | 4 (6 at night) | home/bed |
| social | 3 | saloon, porch, church |
| vice | 0–5 (archetype) | saloon, gambling, opium den |
| duty | job-specific | work blocks |

Needs exist to make towns feel alive and to create robbery windows (the shopkeeper leaves for lunch; the deputy is at the saloon on payday).

### 3.5 Reaction state machine

```
          sees weapon drawn / crime         hears shot
 CALM ────────────────────────► ALARMED ◄──────────── CURIOUS ◄── odd sound/sight
  ▲  ▲                            │  │                    │
  │  └─ 30 s no stimulus ─────────┘  │ courage<0.4        │ 20 s
  │                                  ▼                    ▼
  │                               FLEEING ──► (if civic>0.5 & reached help) REPORTING
  │                                  │
  │      courage>0.7 & armed         ▼
  └──── (resolved) ────────────── HOSTILE ──► (combat AI, gunplay agent)
                    COWERING (gun pointed at, low courage): hands up; robbable
```

Additional states: `WITNESS_DECIDING` (2–5 s after a crime: chooses REPORT vs FLEE vs CONFRONT vs IGNORE using `civic`, `courage`, Decency of the player, town size), `BRIBED`, `INTIMIDATED`, `HOGTIED`, `KNOCKED_OUT`, `DEAD`.

### 3.6 Crowd memory: Town Talk

Each settlement keeps a **Talk ledger**: list of `{deed_type, magnitude, day, identified, masked_profile_id}`.

| Rule | Value |
|---|---|
| Entry created | when ≥ 1 resident witnessed a deed with `town_talk_weight > 0` |
| Weight decay | half-life 3 game days (big deeds: `bank_robbery`, `massacre`, `saved_town` have half-life 21 days) |
| Spread to neighbours | each day, entries with weight ≥ 5 copy to settlements within 6 km at 40% weight (railroad-linked towns: 60%) |
| Effects | Greeting bark selection; shop price modifier ±10% (sum of positive/negative weights clamp); lawman wariness (Tier 1 pre-alert if negative weight ≥ 20 and player identified); Palaver base disposition ±15 |
| Cover link | entries tagged `posh` with weight ≥ 10 ("the fancy-talking fella") feed **Camp Gossip** when a gang member visits that town (section 6.3) |

### 3.7 Ambient encounters and random events

Covered in section 13 (40 templates). The NPC sim provides spawn slots: road slots every 400–800 m of road, wilderness slots on POI rings, town slots (alleys, porches, station platforms).

---

## 4. Palaver: contextual interaction with any NPC

Original design. No button-per-verb prompt list. You **set a tone**, not a verb, and the outcome emerges from tone × who you are × who they are.

### 4.1 Input: the Brim Dial

- Hold **E** (KB) / hold **RB** ≥ 0.25 s (pad) with an NPC within 8 m in the focus cone. Time slows to 0.6× for 3 s (not during combat; not in multiplayer later, see 22).
- A small dial appears around the reticle, shaped like the brim of a hat seen from above, with four tones and a centre:

```
                 WARM
           (howdy, help, flirt)
   WRY  ◄─────────( ASK )─────────►  HARD
 (needle,           centre:          (threaten,
  joke, taunt)   directions, rumour,   rob, shove)
                 trade, hire, ride)
                 COOL
        (decline, dismiss, brush off,
         end conversation, apologise)
```

- Flick mouse / right stick toward a tone and release to commit; tap E / RB to pick ASK.
- **Nothing with consequences fires on a tap.** A tap is always ASK (harmless: talk, directions, trade). WARM, WRY and COOL commit on release. HARD (threaten, rob, shove) and any follow-up that is a crime need the stick/mouse to **dwell 0.4 s** in the HARD slot while a ring fills; releasing early cancels at no cost. Greeting and threatening therefore never share a quick input.
- A **5th tone, POSH**, replaces COOL when Polish ≥ 60 (section 6.6) or always when talking to an `upper` class NPC if the player opts in through a Legend. POSH is powerful with gentry and a Cover risk with any gang member within 20 m (deed `slip_posh_palaver`, Minor). It glows faint gold; the player is never forced to use it.
- With a weapon drawn, HARD becomes "Stick 'em up" (robbery) and WARM becomes "Easy now" (de-escalate).

### 4.2 Outcome model

Each NPC has `disposition` ∈ [−100, 100], computed at focus start:

```
disposition = archetype_base
            + 0.25 × Decency                (section 5; sign flipped for outlaw archetypes)
            + town_talk_mod                 (−15..+15)
            + outfit_match                  (+10 if outfit class == NPC class, −10 if 2 steps apart)
            + grime_mod                     (upper: −0.3×Grime, low: +0.1×Grime)
            + regional_rep                  (−20..+20, section 15.4)
            + weapon_drawn ? −30 : 0
            + bounty_known ? −20 : 0
```

Tone response = lookup in **[data: `interaction` block in `honor.json`]** keyed by (tone, disposition band, archetype tag). Bands: Hostile < −40, Wary −40..−1, Neutral 0..39, Friendly 40..79, Fond ≥ 80.

| Tone \ band | Hostile | Wary | Neutral | Friendly | Fond |
|---|---|---|---|---|---|
| WARM | rebuffed; may escalate | grudging reply | greeting, small talk; unlocks ASK topics | rumour, tip, 5% discount, may offer a ride/job | gift, secret, follower for a short job |
| WRY | fight starts (if courage>0.5) or flees | insulted, −10 disp | laughs or bristles (50/50 by `courage`) | banter, +5 disp, Nerve +5 | running joke flag stored (barks remember) |
| HARD | fight / draws gun | backs down & complies (cowers) if player armed | complies (cowers) if `courage<0.5`, else fights | shocked, −30 disp, complies | heartbroken, −50 disp, Decency −2 |
| COOL | they leave | they leave | ends | ends, −2 disp | ends |
| ASK | refuse | 1 topic | all topics | all + discount | all + free |
| POSH | gentry: +25 disp; low class: mocked, −10 | same | same | same | same |

Repeated same tone to same NPC within 60 s escalates one step (two WARMs → flirt/ask a favour; two HARDs → rob; two WRYs → brawl invitation).

### 4.3 Verbs that emerge

| Verb | How | Deed |
|---|---|---|
| Greet | WARM once | `greet` (Decency 0) |
| Help | WARM on an NPC with `needs_help` flag | `help_stranger` |
| Antagonize | WRY ×2 | `antagonize` |
| Rob | HARD ×2 (or HARD with weapon drawn), each a 0.4 s dwell | `robbery_person` (crime) |
| Intimidate witness | HARD (0.4 s dwell) on a REPORTING / WITNESS_DECIDING NPC | success and side effects: 8.2 |
| Bribe | ASK → "make it worth your while" | success and cost: 8.2 (witnesses), 8.7 (lawmen) |
| Hire / recruit | ASK when NPC `hireable` | guide, lookout, informant against the agency (section 9.3) |
| Fib | ASK with Legend topics (section 6.8) | used against agents: "Never heard of him" |
| Apologise | COOL after hurting someone (within 5 min) | partial Decency refund 25% |

### 4.4 Gang members

Palaver with gang members uses the same dial but the outcome tables come from the story agent's per-character data. Systems requires every gang member to expose: `on_tone(tone, context) → line_id, hunch_delta, bond_delta`. WRY and rough banter are the cheapest Hunch reducers in camp (section 6.4).

---

## 5. Decency (the honor meter)

Name: **Decency**. The UI shows it as a hat that shades from black to white (seven steps). It is how *the world* judges how he treats people. It is not about class, identity or secrets. That is Cover's job.

### 5.1 Why both Decency and Cover

| | Decency | Cover |
|---|---|---|
| Question | Is he a good man? | Is he who he says he is? |
| Axis | kind ↔ cruel | rough ↔ refined |
| Audience | strangers, towns, lawmen, shopkeepers | the gang (eight-ish specific people) |
| Scale | −100 .. +100, global | per gang member Hunch 0..100 + Camp Gossip |
| Moved by | helping, sparing, robbing the poor, murder | slips, spending, being recognised, rough acts |
| Pays off in | prices, dialogue, encounters, endings | trust, camp life, story branches, the Unmasking |

They cross in exactly four places, all deliberate:
1. **Posh kindness** (tipping $5, chivalry, "allow me, madam") raises Decency *and* Hunch. Good deeds still cost Cover if done in a gentleman's way. Rough kindness (stopping a beating with a chair) raises Decency and lowers Hunch.
2. **Baron behaviour** (cruelty toward workers, cheating labourers out of wages, evicting farmers on jobs) lowers Decency and raises Hunch with gang members whose `class_resentment ≥ 1.0`: "you talk to him like my old foreman did".
3. **Wealth to charity**: giving washed money to the poor gives Decency; giving Fresh H.T. Notes gives Decency and Trail.
4. The gang's attitude to his Decency: at Decency ≥ +60, gang members tease him as "the Parson" (WRY lines), which is fine; at Decency ≤ −60 they get nervous; neither changes Hunch.

### 5.2 Scale and bands

| Band | Range | Name on hat tooltip |
|---|---|---|
| 1 | −100..−71 | Rattlesnake |
| 2 | −70..−36 | Bad Penny |
| 3 | −35..−11 | Rough Customer |
| 4 | −10..+10 | Fair-to-Middling |
| 5 | +11..+35 | Decent Sort |
| 6 | +36..+70 | Good Egg |
| 7 | +71..+100 | Living Saint (said sarcastically by the gang) |

Start: +5. Hysteresis: crossing a band edge needs 3 points past it to change band (prevents flicker).

### 5.3 Sources **[data: honor.json `deeds`]** (abridged; full list in JSON)

| Deed | Δ Decency | Notes |
|---|---|---|
| `help_stranger` (encounter resolved kindly) | +3..+8 | by template |
| `spare_enemy` (let a surrendering enemy go) | +2 | |
| `return_lost_item` | +3 | |
| `donate` | +1 per $5 (cap +10/day) | church box, beggars |
| `pay_bounty_voluntarily` | +2 | |
| `return_lost_pet` | +3 | encounter-driven |
| `keep_promise_gang` | +3 | story/camp flag: did what he told a gang member he would do. Decency's thesis: honor is keeping faith with people who trust you, which is exactly what his secret strains |
| `break_promise_gang` | −5 | |
| `rob_ht_property` | 0 | any Harrowgate Transcontinental property (trains, depots, land agents). Neutral, and the game notices: a bark ("Is it stealing if it's technically my inheritance?" — internal monologue only, never voiced near the gang) |
| `sorry_accident` | 0 | using the 3 s "Sorry!" prompt after an accidental hit (8.1) |
| `feed_animal` / `tend_horse` | +0.5 | cap +3/day; horse agent emits |
| `greet` | 0 | (greeting is not virtue; avoids spam-farming) |
| `murder` (unprovoked, civilian) | −15 | ×2 if witnessed |
| `murder_lawman` | −10 | |
| `kill_agent` | −12 | the agency is non-lethal; killing them is bullying |
| `rob_person` | −4 (−8 if `class=low`) | |
| `rob_store` | −5 | |
| `rob_stagecoach_passengers` | −4 | strongbox only: −1 |
| `rob_train_passengers` | −3 | express car only: 0 (it is H.T. money; the gang cheers) |
| `loot_body` | −0.5 (civilian), 0 (combatant) | |
| `hogtie_civilian` | −1 | |
| `antagonize` | −0.5 | cap −3/day |
| `horse_abuse` | −2 | horse agent emits |
| `cheat_at_cards` | −2 (only if caught) | |
| `mission_choice` | story-defined | via mission delta |

Witness multiplier: deeds with `witness_scaled: true` apply `Δ × (0.5 + 0.5 × min(1, Σw))`, i.e. half-value when unseen. Good deeds are never zero when unseen: virtue in the dark still counts (half).

Diminishing returns: the same `deed_type` gives full value the first 3 times per game day, then ×0.25.

### 5.4 Effects

| Effect | Formula / rule |
|---|---|
| Shop prices (legal shops) | `price × (1 − 0.0010 × Decency)` → ±10%. Fences invert it: `price × (1 + 0.0005 × Decency)` (crooks give saints worse deals, ±5%). |
| Palaver disposition | +0.25 × Decency (section 4.2) |
| Law | per-band multipliers on witness report speed, new bounties and bribe success: table 5.5 |
| Lawman Tier-1 response | Decency ≥ +36: first warning instead of arrest for crimes ≤ $10 |
| Encounter pool | Some templates gated by band (section 13 `decency_min/max`) |
| Bounty hunter aggression | Decency ≤ −36: hunters shoot on sight; otherwise they try to take him alive first |
| Gang dialogue | story agent hook `decency_band` |
| Endings | story agent hook: Decency band at the final mission + Cover state yields an ending matrix (section 6.10) |
| Outfits / perks | 2 outfits and 2 perks unlock at Band 7, 2 at Band 1 (both are fun; neither is "better") |

### 5.5 Decency and the law

One multiplier table, indexed by band, applied on top of section 8's base rules **[data: law.json `decency_band_mults`]**.

| Band | Witness report speed | New bounty | Bribe / talk-down success bonus | Bounty hunters | Wanted poster doodle |
|---|---|---|---|---|---|
| 1 Rattlesnake | ×1.3 | ×1.5 | −30 pts | +1 hunter tier; shoot on sight | horns and a forked tail |
| 2 Bad Penny | ×1.2 | ×1.3 | −15 | +1 tier above $400 | horns |
| 3 Rough Customer | ×1.1 | ×1.15 | −5 | normal | a scowl |
| 4 Fair-to-Middling | ×1.0 | ×1.0 | 0 | normal | — |
| 5 Decent Sort | ×0.9 | ×0.9 | +5 | normal | a tidy moustache |
| 6 Good Egg | ×0.8 | ×0.8 | +10 | open with "Come quietly, sir?" and a 5 s surrender prompt | a halo |
| 7 Living Saint | ×0.7 | ×0.7 | +15 | same | halo; poster reads "Polite Notice: Please Come In" |

A good man's crimes are reported more slowly and priced lower because people want to believe him; posters make the player's reputation visible on every sheriff's wall.

---

## 6. Cover

> The gang's dawning suspicion that their best gunhand is Cornelius Phineas Harrowgate IV. The decline meter of a tragic western, replaced by a *discovery* meter.

**[data: `cover.json`]**

### 6.1 Model overview

```
   Deeds (slips, spending, recognition, agency sightings, rough acts)
        │ witnessed by gang member m (clarity w)
        ▼
   HUNCH_m (0..100, per gang member) ◄──── gossip diffusion (camp, hourly) ◄──── CAMP GOSSIP G (0..100)
        │                                                                        ▲
        │ band changes → behaviours (tests, tailing, satchel search)             │ witnessed posh deeds,
        ▼                                                                        │ newspapers, town talk
   HUNCH_m = 100 → THE SQUINT (confrontation with m)                             │
        │                                                                        │
   COVER (displayed) = 100 − (0.6 × max_m HUNCH + 0.4 × mean_m HUNCH)  ───────────┘
        │
   COVER = 0 or ≥ 50% of active members at 100 → THE KANGAROO COURT (Unmasking)
```

Supporting meters:
- **Polish** (0–100, hidden number, shown as a collar icon): how refined he currently is. Drives slip frequency and severity. Raised by luxury, lowered by rough living.
- **Legends** (up to 2 active): established cover stories that mitigate whole categories of slips.
- **Confidants**: gang members who know and keep the secret (with a price).

### 6.2 Per-member suspicion (Hunch)

Each gang member `m` (roster supplied by the story agent) carries these traits **[data: story roster must provide; defaults in cover.json `member_defaults`]**. Two more defaults: `start_hunch` 30 (story starts Chapter 1 at Cover 70, `story/bible.md` 6.1) and `hard_questions_eligible` true (false for the Captain, Lettie and Virgil, by story rule).

| Trait | Range | Effect |
|---|---|---|
| `perceptiveness` | 0.5–1.5 | multiplies all Hunch gains from witnessed deeds |
| `gossip` | 0–1 | how much they add to and draw from Camp Gossip |
| `class_resentment` | 0.5–1.5 | multiplies gains from `money` and `baron` categories |
| `worldliness` | 0–1 | chance they *recognise* what a slip means. Low worldliness members may just think he is odd: gain × (0.4 + 0.6 × worldliness) for `learning` and `taste` categories |
| `can_confide` | bool | story permission to become a Confidant (on screen: **In the Know**, the story's name; data keys keep `confidant`) |
| `vice` | `drink`/`cards`/`none`/... | enables the "drink them under the table" and "let them win" reducers |
| `fondness` | 0–100 | bond with Cash (story/companion activities raise it). Hunch gains × (1.2 − 0.004 × fondness): friends give the benefit of the doubt (×1.2 at 0, ×0.8 at 100) |

**Gain on a witnessed deed:**

```
ΔHunch_m = base(deed) × severity_mult × perceptiveness_m × category_mult_m × fondness_mult_m
           × w_m (witness weight, 0..1) × (1 − legend_mitigation(category)) × confidant_shield
```
- `confidant_shield` = 0.5 if any Confidant is within 15 m of `m` and awake (they cover for him: "Oh, he's always talking like that, he read a book once").
- Cap per single deed: +35.
- Members who are **not present** get nothing directly; Camp Gossip carries it later.

**Camp Gossip G (0..100):** every witnessed Cover deed adds `ΔG = 0.25 × base(deed) × max(gossip of witnesses)`; external sources add directly (newspaper +10, posh Town Talk entry carried home by a gang member +3..+8).

**Diffusion (hourly, members present in camp):**
```
if G > Hunch_m:  Hunch_m += 0.03 × G × (0.5 + gossip_m) × spirits_mult
spirits_mult = 1.0, or 1.6 during camp parties/drinking nights
G decays −5 per game day; −10 more per Campfire Yarn told (section 16.2)
```
Gossip can only lift a member *up to* G, never past it. Only first-hand witnessing pushes Hunch high.

**Natural decay (daily at 04:00):** if no Cover deed involved `m` that day, `Hunch_m −= 1`, not below `floor_m` (was 2; D56: at 2 a careful player's suspicion drained to zero between chapters).

**Residue floor:** each time `m` crosses 25, 50, 75 for the first time, `floor_m += 5` (max 20 before any Hard Questions; +10 after Hard Questions is survived; hard max 35). Once someone has wondered, they never fully forget. This is the key to 40-hour tension: early carelessness echoes.

### 6.3 Raise sources (categories and base values)

Severity tiers: Minor ×1, Moderate ×2, Major ×3.5.

| Category | Example deeds (`deed_type`) | Base | Typical tier |
|---|---|---|---|
| `table` | correct fork, napkin on lap, refusing to eat with hands, wine swirling | 3 | Minor |
| `speech` | "I say", "rather", perfect grammar under stress, addressing a gang member as "my good man" | 3 | Minor–Moderate |
| `learning` | correcting Latin, quoting poetry, naming a painter, reading a French label aloud, doing sums too fast | 4 | Moderate |
| `taste` | identifying a vintage, wincing at camp coffee, playing parlour piano too well, recognising an opera aria | 4 | Moderate |
| `etiquette` | standing when a lady enters, bowing, tipping hat at the wrong moment, holding doors for gang members | 2 | Minor |
| `squeamish` | refusing to gut a fish, horror at outhouse, flinching at spittoon | 3 | Minor |
| `money` | conspicuous spending, unexplained Kitty contributions, spending Fresh Notes in view | formula 6.3.1 | — |
| `baron` | cruelty to workers, "these people", knowing H.T. rail timetables by heart | 5 | Moderate–Major |
| `recognition` | an NPC recognises him in front of the gang (section 6.7) | 10 | Moderate–Major |
| `agency` | seen talking to/fleeing/captured by Plunkett agents | 8 (talking), 12 (fleeing), 25 flat (witnessed capture) | — |
| `heirloom` | the Harrowgate repeater watch seen (glance: 4; found in satchel search: 30 flat) | — | — |
| `formal_wear` | arriving in camp or seen in formal wear (e.g. after capture) | 12 flat per witness | — |
| `posh_palaver` | using POSH tone within 20 m of a gang member | 3 | Minor |

#### 6.3.1 Money as a Cover source

The gang thinks they know what he earns. The system tracks **Known Take** `K`: money the gang has seen him get (his share of gang jobs, bounties turned in while a member was present, poker winnings at camp, pelts sold in a town a member visited that day). Rolling 7-day window.

| Act in view of a member | Rule |
|---|---|
| Single purchase of `amount` | `ratio = amount / max($10, K_7d)`. ratio > 0.5 → base 3; > 1 → 8; > 3 → 15. Tier Minor. |
| Kitty contribution | `excess = contribution − 1.2 × (K since last contribution)`. If excess > 0: every member present gains `min(15, excess / $10)`; G += same. |
| Fresh H.T. Notes spent | base 10 (members know crisp H.T. notes when they see them; they rob them for a living) |
| Fine clothing worn (outfit class `upper`) | 1 per game hour in camp, Minor, max 6/day |

Washing money (section 7.3) converts unknown money into Known Take, so the arithmetic of lying is: earn plausibly, spend plausibly.

### 6.4 Lower sources

| Source | Effect | Limits |
|---|---|---|
| **Fib** (cover a slip, 6.5) | cancels `plausibility × (1 − fatigue)` of that slip's gain per witness | excuse fatigue (6.5.3) |
| **Rough acts** in view: spit, belch, eat with hands, win a brawl, chew tobacco, drink rotgut neat, Spittoon Shot win | −2..−5 per witness | per member max −4 per game day from rough acts (D56; you cannot belch your way out) |
| **Grime** ≥ 50 while in camp | −1 per member per game day | |
| **Campfire Yarn** (section 16.2) | G −10..−25; each listening member −3..−8 | once per game night |
| **Drink them under the table** (members with `vice: drink`) | that member −15, and they forget the last 24 h of first-hand gains | once per member per 7 days; you must win the drinking game |
| **Let them win** (members with `vice: cards`) | −8 per hand deliberately lost (costs money) | max 3 per session |
| **Shared danger**: fighting beside a member on a job | −1 per hostile downed in their view | max −10 per job |
| **Buy up the edition** (section 16.2) | cancels a newspaper G gain | per newspaper story |
| **Quash a rumour**: Palaver HARD/ASK bribe on the townsperson who started a posh Town Talk entry | removes that entry's gossip feed | no murder: killing the source *raises* G +5 ("folks are saying the fancy fella shot a man who knew him") |
| **Legend** proof events (6.8) | −10 to everyone present | once per Legend |
| **Time** | daily decay −1 | never below floor |

**Silencing without murder is the only kind that works.** Any `murder` deed whose victim recognised him in the last 10 game minutes adds G +5 and Trail +20. It is mechanically worse than a bribe, by design.

### 6.5 Slips and the Habit Check prompt

A **slip** is a moment where his upbringing tries to surface. The player decides what happens.

#### 6.5.1 When slips happen (anti-nag scheduling)

The **Slip Director** runs on the Slow tick.

```
eligible = gang_member_within(25 m) OR in_scene_with_tag("social")
           AND not in_combat AND not in_chase AND not mounted_at_gallop
           AND time_since_last_slip ≥ cooldown
           AND slips_today < max_per_day
           AND not within 60 s of a mission objective change
rate_per_real_min = base_rate × (0.5 + Polish / 50) × chapter_mult × difficulty_mult × director_bias
P(slip this second) = rate_per_real_min / 60
```

| Tunable | Value |
|---|---|
| `base_rate` | 1 / 25 real min |
| `cooldown` | 8 real min (after Hard Questions: 1 game day) |
| `max_per_day` | 4 per game day |
| `chapter_mult` | 0.8, 1.0, 1.15, 1.3, 1.5, 1.5, 1.5 (seven chapters; D56; the director is suspended from the end of Chapter 5 while `global.cover_retired` is set, and for 7 game days after a trial, D55) |
| `difficulty_mult` | Gossip slider (21.2): Greenhorn 0.5, Hand 1.0, Old Hand and Purist 1.4 |

Expected: ~1.5 to 2.5 slips per real hour of gang-adjacent play at average Polish. Rough-living players see fewer; dandies see more. That is a player-owned dial, not a nag.

**Director bias (gentle rubber band).** Target mean Hunch per chapter: 28, 30, 33, 37, 42, then 42, 42 held for Chapters 6 and 7 (unused: Cover is retired after the Chapter 5 reveal). D56 lowered these from 30..55: suspicion is never spread evenly, the sharpest member runs about 25 above the mean, and Cover weights the maximum, so a mean of 55 meant Cover in the 30s for a player doing everything right. Chapter 1 starts near 30 because the story starts Cover at 70. If actual mean is 15+ below target, bias 2.0 and severity up one tier; if 15+ above, bias 0.6 and the next slip always offers a strong excuse. Never pushes anyone into Hard Questions: no director-driven slip can take a member from below 90 to 100.

**Content**: slips are drawn from the `slips` table (cover.json, 31 entries) filtered by context tags (`camp`, `saloon`, `dinner`, `mission_social`, `store`, `ride`) with a no-repeat window of the last 12 slips. Story missions may inject authored slips.

#### 6.5.2 The Habit Check prompt

Naming (DECISIONS D20): this prompt is the **Habit Check**, the story's name (`story/bible.md` 6.3); the data key stays `reflex`. Scripted `[HABIT CHECK: refined / rough | delta]` tags compile to the `slip` action with a forced Habit Check; hold to stifle = rough, tap to indulge = refined.

When a slip fires, the camera does not cut. A **Habit Check card** slides down from the top centre: a hand-drawn panel with the urge ("Your little finger is rising from the cup.") and a **Composure gauge**.

```
 ┌────────────────────── THE HABIT CHECK ──────────────────────┐
 │  "Someone just said 'irregardless'."                   │
 │                                                        │
 │   COMPOSURE ▕████████████░░░░▏ ▲ urge  ─── breeding line│
 │                                                        │
 │  [hold SPACE] Stifle     [F] Indulge     witnesses: ◉◉○ │
 └────────────────────────────────────────────────────────┘
```

| Phase | Rule |
|---|---|
| Window | 3.0 s total (×1.5 with "Relaxed Habit Check" accessibility) |
| Urge marker | starts at 50% height, rises at `v = 36 + 12 × tier` %/s, plus a slow sinusoidal wobble of amplitude `5 × tier` % at 0.6 Hz with a random phase per card |
| Stifle | holding pushes the marker down at `72 + 24 × tier` %/s, so a held marker falls as fast as a released one rises. Releasing lets it rise. |
| Composure band | between the **stiff line** (42%) and the **breeding line** (75%). Below the stiff line he is visibly rigid; at 0% he has **over-stifled** (chokes it down so hard it comes out anyway). |
| Success | marker spends ≥ 2.0 s of the 3.0 s window inside the band and never touches 100% or 0%. Holding for the whole window over-stifles; doing nothing lets the urge win; the skill is a rhythm of short holds, and higher tiers swing faster and wider. Cost: Nerve −10. No deed, no Fib, but every witness still gains half of what the slip would have cost (the strangled pause is seen; `stifled_hunch_frac` 0.5). |
| Fail | marker hits 100%, hits 0%, or not enough time in the band → slip happens automatically (animation + bark: urge, over-stifled or unsteady), then the **Fib** window opens. |
| Weight | slip deeds (director, bait, Habit Checks) count `slip_gain_mult` × 2.5 their category base (D54), so a slip is the main way suspicion grows. |

Rule history (D54): the original gauge (rise 18 + 10 × tier, push 45, success = 1.8 s below the line) was won by holding Stifle from the start at every tier, so a careful player never gained Hunch from slips. Simulated win rates of the new gauge for a quick player (reaction delay 0.12 to 0.25 s), an average one (0.18 to 0.35 s) and a slow one (0.25 to 0.5 s) by tier 1/2/3: about 100/96/60%, 100/57/17% and 87/29/3%.
| Indulge | tap F: do it on purpose. The slip happens with its **reward** (each slip has one: a discount, a tip, a laugh, information, a won bet, Nerve +20). Then the Fib window opens. |
| Witness dots | one dot per gang member who will perceive it (filled = clear sight, half = peripheral). Zero dots: indulging is free. Players learn to look. |

Accessibility: "One-press Habit Check" replaces the gauge with a single timed press (any time in the window = success); "Auto-Stifle" makes every slip auto-stifled at Nerve −10 (Cover becomes a story-only system).

#### 6.5.3 The Fib window

After a slip happens with witnesses, 4.0 s to pick a cover story. Three excuses appear on D-pad left/up/right (KB 1/2/3), drawn from: one **generic** (always available), up to two **Legend** excuses (if an active Legend covers this category), else category-generic excuses. "Say nothing" is the default if the timer runs out.

Each excuse has `plausibility` per category (0–1). Per witness:

```
cancelled = plausibility × worldliness_mod × 0.6^(uses of this excuse on this member)
ΔHunch_final = ΔHunch × (1 − cancelled)
worldliness_mod = 1.1 − 0.3 × worldliness   (sharper members believe less)
```

Excuse examples: "Read it on a cigar box." (learning 0.5), "Prison library. Long sentence." (learning 0.8, requires Legend `jailhouse_scholar` for full value, else 0.4), "My ma cooked for rich folks." (table 0.7, etiquette 0.6), "Saw it in a travellin' show." (any 0.35), "You want to make somethin' of it?" (any 0.3, but rough: also −1 Hunch extra; fails badly with `courage`-high members: +2 instead). Full list in cover.json `excuses`.

Excuse fatigue is per member and decays one use every 3 game days, so the player is pushed to vary stories, which is where the comedy lives.

### 6.6 Polish

| Raises Polish | Δ | Lowers Polish | Δ |
|---|---|---|---|
| Hotel bath | +5 | Night in camp / bedroll | −6 |
| Fine dining | +8 | Camp stew / rough meal | −3 |
| Signet credit purchase (7.2) | +10 | Brawl | −4 |
| Wearing `upper` outfit | +1 / game h | Grime ≥ 50 | decay ×2 |
| Reading in a library / opera / art gallery | +6 | Chewing tobacco | −2 |
| Fine tonic, cigars from a tobacconist | +2..+4 | Natural decay | −1 / game h |
| Stifling a slip | +1 (it is still there, bottled) | Indulging a slip | −8 (release) |

Polish 0–100. **Benefits** (so Polish is a trade-off, not a penalty): Polish ≥ 40: upper-class Palaver +10, fancy shops −5%; ≥ 60: POSH tone unlocked, +10% on parlour games against gentry, agents' "Old Friend" recognitions are *easier to bluff* (impersonate a different gentleman); ≥ 80: impersonation jobs in missions possible (story hook `polish_band`). **Costs**: slip rate, and recognition chance ×(0.5 + Polish/100).

UI: a collar icon (limp and grubby → starched and gleaming), with a number in the journal only.

### 6.7 Recognition events

NPCs with `knows_harrowgate > 0` (butlers, bankers, gentry, H.T. conductors, society reporters, the agency's "Old Friends") roll recognition when the player is within 10 m, face visible, for 3 s continuous:

```
P = knows_harrowgate × perceptiveness × face_exposure × (0.5 + Polish/100) × (1 − Grime/200) × (1 − disguise_rating)
face_exposure: 1.0 hatless, 0.8 hat, 0.4 hat pulled low or collar up, 0.0 bandana/mask
disguise_rating: 0 (none), 0.3 (false moustache), 0.5 (full costume kit), 0.7 (theatrical disguise from a costumer)
```
Rolled once per NPC per 10 game minutes.

On recognition the NPC exclaims ("Master Cornelius? Is that you under all that... dirt?") and a **Hush** prompt opens for 2.5 s using the Brim Dial: WARM = "Wrong fella, friend" (fib; success = 1 − knows_harrowgate × 0.6), HARD = intimidate into silence, ASK = bribe ($5 × chapter), COOL = turn away and walk (no cost, but they keep talking: Town Talk `posh` entry). If any gang member is within 20 m: `recognition` deed fires on them unless Hush succeeds before the second line of the bark (1.2 s). Every recognition also adds Agency Trail +15 (section 9.2) unless silenced.

### 6.8 Legends (long-term cover stories)

A **Legend** is a backstory Cash establishes with the gang through short side missions (story agent writes them; systems defines the mechanic). Up to **2 active**; switching costs 10 G (contradiction).

| Legend id | Mitigates (category: mitigation) | Proof event | Risk (contradiction event) |
|---|---|---|---|
| `ex_butler` | table 0.5, etiquette 0.5, taste 0.3 | serve the gang dinner perfectly | a real butler NPC quizzes him on silver polish |
| `jailhouse_scholar` | learning 0.6, speech 0.3 | recite a prison-lit poem at the fire | a member checks: there is no library at that prison |
| `card_sharp` | money 0.4 | win big in front of the gang | lose big in front of them |
| `remittance_man_cousin` (claims his *cousin* was a rich man's valet) | recognition 0.3, speech 0.2 | a "cousin" letter arrives | the cousin shows up |
| `travelling_actor` | speech 0.4, learning 0.3, formal_wear 0.5 | perform a scene at a saloon | asked to perform on demand |
| `swindled_heir_impersonator` (a con man who *pretends* to be rich for jobs) | recognition 0.5, heirloom 0.5, agency 0.3 | pull a "fake gentleman" con | a member asks him to impersonate *Cornelius Harrowgate* for a job |

Contradiction events are slips with severity Major and only the Legend's specific Fib available; surviving one gives the Proof bonus again. Legends are the long-game layer: by hour 20 the player has built a believable lie and is defending it, rather than reacting to random slips.

### 6.9 Thresholds, behaviours and the Squint

Per member band:

| Band | Hunch | Member behaviour (systemic; story adds lines) |
|---|---|---|
| Oblivious | 0–24 | normal |
| Curious | 25–49 | occasional teasing barks ("Your Lordship"), notices purchases (money gains ×1.2) |
| Suspicious | 50–69 | **Quizzes**: once per 2 game days, asks a trap question in camp (Palaver with 3 answers, one rough/right: −5, one posh/wrong: +8) |
| Onto Something | 70–89 | **Tests**: leaves a bait (fine cigar, French novel, a lady's glove dropped) near his cot, watches (a slip with tier+1). **Satchel search**: each game night 25% chance; if the heirloom watch or Fresh Notes are carried (not stashed), +30 / +15. **Tailing**: 15% chance per ride to town that they follow (visible on compass as a hat icon if spotted with binoculars) |
| Nearly There | 90–99 | confides in their closest member: that member +10 (once per day); refuses to ride alone with him |
| — | 100 | **Hard Questions** fires at the next calm moment (camp or ride) |

**Hard Questions (confrontation with one member; data key `squint`, formerly called Hard Questions).** It fires when a member's Hunch reaches 100, **or** when displayed Cover falls below 20 (story rule: the eligible member with the highest Hunch). Members with `hard_questions_eligible: false` (the Captain, Lettie, Virgil) are skipped. A staged scene (story supplies the lines per member, `story/characters.md` "If they learned the truth"; systems supplies the structure):

| Option | Requirement | Result |
|---|---|---|
| **Deny** | always | a 3-round Fib duel: each round the member makes a claim, player picks one of 3 excuses with plausibility vs that member. Need 2 of 3 rounds with plausibility ≥ 0.5 after fatigue. Win: Hunch 60, floor +10. Lose: if `can_confide`, the member becomes **In the Know** (the story's rule: they keep the secret); otherwise Hunch stays 100 and the member becomes a **Hostile Knower** (below). |
| **Confide** | `can_confide` | member becomes **In the Know** (data: confidant): Hunch locked at 0 for them, they shield (6.2), they occasionally demand favours (story) and have `loose_lips` risk: each game week, with probability `0.15 × gossip_m`, they let something slip: G +15. Max 3, not counting members the story makes In the Know by script (Dee, Corny). |
| **Buy silence** | cash ≥ $150 × chapter | member becomes **Bought**: Hunch locked at 50, recurring demand of $50 × chapter every 7 game days. Missing a payment → Hunch 100 and Squint again with only Deny/Confide. |
| **Bluster away** | Decency ≤ −36 or Polish ≤ 20 | "Do I look like a rich man?" Instant, Hunch 75, floor +10. Rough men are hard to suspect. |

**Hostile Knower:** member's G contribution ×3, they spread to one member per day (+10). Can be resolved later by Confide/Buy (if still possible) or by a story mission.

### 6.10 Global Cover, the Unmasking, and story hooks

Displayed **Cover** = `100 − (0.6 × max Hunch + 0.4 × mean Hunch)` over active members (Confidants count as 0; Bought as 50).

| Cover | Band name (UI) |
|---|---|
| 80–100 | Airtight |
| 60–79 | Snug |
| 40–59 | Frayed (story uses the same word) |
| 20–39 | Threadbare |
| 1–19 | Hanging by a Thread |
| 0, or ≥ 50% of active members at 100 | **Unmasked** |

**The Kangaroo Court** (Unmasking). A systemic mission (`mission_kangaroo_court`; story may override with authored content per chapter): the gang holds a trial at the campfire. Structure: 3 "witnesses" (the members with highest Hunch) present evidence drawn from the Deed log (the actual slips he committed, quoted back: a strong comedy payoff), player answers with Fibs and Legends. Verdict:
- **Acquitted** (≥ 2 of 3 rebutted): every member above 40 comes down to 40 (never raised; not below their floor), floors +10.
- **Probation** (else): exiled from camp 3 game days; Kitty fine $100 × chapter; return via a "prove yourself" job (rob an H.T. train solo: the ultimate rough deed); then every member above 45 comes down to 45.
- **Grace** (D55): for 7 game days after a verdict (and after the probation job) the Slip Director is suspended and no new trial convenes; after it, the court sits again only if he is still Unmasked. (Before D55 the verdict *set* everyone to 55 or 65, raising the unsuspicious, so a careless player was back in the dock about every 2 real hours.)
- The story agent may declare a chapter-specific **true unmasking** ending branch: hook `cover_unmasked(chapter)` fires; if the story handles it, systems defers.

**After the reveal: Trust.** At the end of Chapter 5 the story sets `global.cover_retired`. From then Cover, Hunch, slips' Hunch effects and Hard Questions are off, and **Trust** (0–100, data `cover.json` `trust`) is live. Start value: 20 + 5 per member In the Know + 10 if average displayed Cover over Chapters 1–5 was above 60, − 10 if below 40 (`story/bible.md` 6.1). Effect kind `trust` changes it. Trust gates the Chapter 6 reconciliation and the endings (story).

**Story `cover` deltas.** Writers label events with Cover sizes (bible 6.1: −2, −5, −10, −20, +5). A choice block's `cover: N` with `witnesses` becomes Hunch −N on each witness (as `hunch` Effects); with no witnesses it does nothing. A bare `{kind: 'cover', delta}` Effect applies Hunch −delta to every active member. Writers' `loyalty` is this doc's `fondness` (Effect kind `loyalty`).

Story hooks (systems → story): `cover_band_changed(member, band)`, `squint_ready(member)`, `confidant_added(member)`, `cover_unmasked(chapter)`, `legend_proved(legend)`, `slip_indulged(slip_id, witnesses)`. Ending matrix input: `{ decency_band, cover_band, confidants[], captures_count, fortune_drawn_c }` (integer cents, as in `cover.json` `ending_inputs`).

### 6.11 Why it stays fun for 40 hours

1. Player-owned frequency: Polish and Grime make slip rate a lifestyle choice, not a timer.
2. Indulge always pays something, so slips are temptations, not tax.
3. Witness dots make every slip a split-second risk calculation, and zero-witness slips are free fun.
4. Excuse fatigue forces variety; Legends turn reactive fibbing into a long-con.
5. Residue floors mean history matters; the Director keeps everyone in a tense corridor without forcing outcomes.
6. The worst outcome (Kangaroo Court) is a comic set piece quoting your own mistakes back to you.

---

## 7. The Family Purse (the temptation of the fortune)

He is the richest man in the Territory and has $3.40 in his pocket. The fortune is *always* available. It always costs.

**[data: `cover.json` → `family_purse`]**

### 7.1 Wire Home

At any telegraph office (towns with a station), ASK the clerk → "Wire Harrowgate Transcontinental". Three amounts, unlocked by chapter:

| Draft | Unlock | Arrives | Trail (region) | Dossier | Polish | Other |
|---|---|---|---|---|---|---|
| Pocket money $100 | Ch1 | 1 game h, as Fresh Notes | +30 | +4 | +5 | — |
| Allowance $500 | Ch2 | 2 game h | +50 | +8 | +8 | a society-page story is guaranteed within 2 days (G +10 unless bought up) |
| Letter of credit $2,000 | Ch4 | 4 game h | +80 | +15 | +10 | an agent team is **dispatched to that telegraph office** and arrives with the money (pick-up becomes an Agency encounter) |

Cooldown: 3 game days. Lifetime tracked as `fortune_drawn_usd` (ending input, journal shows it: "Withdrawn from the family: $2,600. Remaining: $41,377,204.15 and rising.").

### 7.2 On the Account (signet credit: "Put it on Father's account")

At `upper`-tier establishments only (grand hotels, tailors, gunsmith showrooms, fine dining, the opera, high-stakes tables), any purchase up to $500 can be signed for with the Harrowgate signet. Money not spent at all. **One mechanic, one name (DECISIONS D13):** "On the Account" is this charge; The Gilded Hour's tier 5 (gunplay F.3) is the same charge billed per second when Nerve is empty ($2/s doubling every 2 s, cap $64/s, data `cover.json` `family_purse.signet_credit.gilded_hour`): it adds to `fortune_drawn`, takes 1 ledger mark per activation, Trail +20 + 1 per $10, and a Major `money` deed on any gang member within 30 m with line of sight. Unlocked by story flag `global.on_the_account`.

| Cost | Value |
|---|---|
| Trail (region) | +20 + 1 per $10 |
| Polish | +10 |
| Ledger marks | +1. Three marks within 7 game days → an **Accountant** agent encounter (9.4) |
| If any gang member within 30 m | `money` deed Major + `recognition` deed |

The gunplay agent's showroom weapons and the horse agent's premium stud fees are the most tempting targets. Both systems must expose prices to the shop system so signet credit works on them (interface 11.2).

### 7.3 Fresh H.T. Notes and washing

Wired money arrives as **Fresh H.T. Notes** (`fresh_notes_c`, separate from cash). They can be spent at any shop (Trail +5 per $100 spent; Cover `money` deed if seen), but **not** put in the Kitty, used to buy into camp games, or given to gang members without a Major money deed.

Washing converts notes to cash (and plausibly into Known Take):

| Method | Rate | Time | Side effect |
|---|---|---|---|
| Fence | 75% | instant | Trail +5 |
| Saloon poker | 1:1 buy-in; winnings are clean cash; leftover chips cash out clean | as played | the table notices crisp bills: 10% chance per buy-in of a gambler NPC remark (Town Talk `posh` +3) |
| Faro bank | 1:1 | as played | no remark (faro dealers ask no questions) |
| "Found it on the job" | stash ≤ $200 inside a robbery haul during a gang job | per job | counts fully as Known Take; if > $200, a member checks the haul (Minor money deed) |
| Buy-and-resell gold/jewellery at a jeweller then a fence | 80% | 1 game day | none |

### 7.4 Wire the family lawyers

At any telegraph office: "Have Father's lawyers settle my... affairs." Every bounty in every region (including Masked Stranger bounties) is paid instantly from the family trust. No cash spent.

| Cost | Value |
|---|---|
| Trail | +60 in every region |
| Dossier | +12 |
| Agents | a Field Office pair is dispatched to that telegraph office and arrives in 5 real minutes |
| Mail | Father telegraphs: "BOUNTIES SETTLED STOP CONVENTION STILL ON STOP" (collectible) |
| Cooldown | once per chapter; a second use in the same chapter also triggers a society-page story (G +10 unless bought up) |

---

## 8. Law

The law only knows what a real witness saw and managed to report, and every pursuer rides in from a place the player could have seen. Crime is a fair chase, not a tax. Three numbers per region: **Response Tier** (the live chase, 0–4), **Bounty** (cash on his head, persistent) and **Masked Stranger bounty** (crimes nobody tied to his face).

**[data: `law.json`]**

### 8.1 Crimes and base bounty

| Crime | Base bounty | Tier added | Needs a witness | Decency |
|---|---|---|---|---|
| `loitering_rail_property` (comic; H.T. land agents are touchy) | $1 | 0 | yes | 0 |
| `trespass` | $0, warning first | 1 after a 10 s warning | yes | 0 |
| `brandish` (gun pointed at a civilian) | $0 | 1 | yes | 0 |
| `brawl` (started by the player) | $0, fine $2 | 1 | yes | −0.5 |
| `assault` (weapon hit, non-lethal) | $5 | 1 | yes | −1 |
| `theft` (owned item) | $3 | 1 | yes | −1 |
| `menacing_witness` | $5 | 1 | yes | −1 |
| `horse_theft` | $15 | 2 | yes | −2 |
| `loot_civilian_body` | $10 | 1 | yes | −1 |
| `kidnapping` (carry a hogtied civilian > 50 m) | $25 | 2 | yes | −3 |
| `robbery_person` | $10 | 2 | yes | −4 |
| `robbery_store` | $40 | 3 | no (owner reports) | −5 |
| `robbery_stagecoach` | $40 | 3 | no (driver reports at next town) | −4 |
| `arson` | $40 | 2 | yes | −3 |
| `murder` (civilian) | $50 | 3 | yes | −15 |
| `murder_lawman` | $100 | 4 | no (missed check-in after 1 game h) | −10 |
| `robbery_train` (non-H.T. line) | $75 | 3 | no (guards wire ahead) | −3 |
| `robbery_bank` | $200 | 4 | no | −5 |
| `jailbreak` | $150 | 4 | no | −2 |
| `livestock_kill` | $5 | 1 | yes | −1 |
| Any robbery of **H.T. property** | $0 bounty | 2 (railroad guards respond) | no | 0 (the agency's Trail rises instead, 9.2) |
| `return_to_sender` (hogtied agent) | fine $1 if a lawman sees it | 0 | yes | 0 |

**Accidental crimes do not exist.** Bumping, jostling and horse collisions under 9 m/s are never crimes; if an NPC rides into him, the fault is theirs. The first accidental hit on any NPC opens a 3 s "Sorry!" prompt (Palaver tap) that clears the incident. Stray shots in a fight that hostiles started are not crimes. Shooting animals or looting hostiles is never a crime.

**Growth.** Repeat crimes of the same type in one region within 1 game day add +10% each, capped ×2.0. Unpaid bounty grows 3% per game day, capped at ×1.5 of its original value. Decency band multiplies new bounties (5.5). Each region's ledger caps at $2,000.

### 8.2 The reporting race

```
 crime deed ─► awareness (1.5) reaches Witness (70) or Recognised (100)
      ─► WITNESS_DECIDING 1–3 s: flee-and-report / confront (courage > 0.7, armed) / ignore (outlaw towns)
      ─► REPORTING: runs (4 m/s) or rides (9 m/s) to the nearest report point:
           a lawman, sheriff office, telegraph office, or a rail station
      ─► arrival: Response Tier rises in that town; telegraph spreads the news to the region after 60 s;
           wanted posters print after 1 game day
```

The bounty only applies when a report arrives. A compass marker shows each active reporter (red running figure) and its destination. Four ways to stop a report:

| Method | Input | Success | Side effect |
|---|---|---|---|
| Intimidate | Palaver HARD (0.4 s dwell) at the witness, weapon drawn | 70%, −20 if Decency band ≥ 6 (nobody believes a nice man's threats) | `menacing_witness`; Decency −1 |
| Bribe | Palaver ASK → pay | 90% + band bonus (5.5); cost $5–$25 by crime size; not for murder | — |
| Talk them down | Palaver WARM | 40% + band bonus ×2; on failure they run 20% faster | free |
| Tackle and hogtie | catch them | 100% | `assault` if anyone else sees it |

Rural crimes: the witness rides to the nearest town; travel time is real distance at NPC speed. Unreported crimes leave evidence: a body found later starts an **Investigation** (3 game days); a later recognised crime in the same region has a 25% chance to link and add the old bounty, and the link is shown on screen when it happens ("The sheriff connects you to the Splinter road killing"), so it never feels psychic.

### 8.3 Response Tiers

Response Tier is the live chase, shown as up to 4 tin stars on the wanted poster icon. It decays when he escapes; bounty stays until cleared. Escaping means staying out of every responder's sight cone for the search time; **the timer resets only when someone actually sees him**.

| Tier | Name (HUD) | Responders | Search radius | Search time to escape | Alive cap |
|---|---|---|---|---|---|
| 0 | Quiet | normal patrols | — | — | — |
| 1 | **Looking Into It** | 1 deputy walks over to *talk*: offers a fine or a warning. A talk, not a fight. | 60 m | 20 s | 2 |
| 2 | **Hue and Cry** | 3–4 town lawmen; armed citizens with courage > 0.7 | 150 m | 45 s | 6 |
| 3 | **Posse** | 6–8 riders from the county seat, tracking hoofprints (horse agent supplies the trail) | 300 m | 90 s | 10 |
| 4 | **Manhunt** | regional marshals, tracking dogs, roadblocks on bridges and rail stations | 500 m | 150 s, or leave the region and hide 240 s | 14 |

**Spawn rules.** Responders start at a law station, a patrol route or a rail station, never closer than 120 m, never inside the camera frustum or with LOS to the player. They ride to the **last known position**, shown on the compass and map as a ghost silhouette; their lantern or dust cloud is visible before they arrive. Search circles are fixed per tier and drawn on the map.

**Surrender.** At Tier 1–3, hold the holster button 1 s to raise hands. Lawmen stop firing within 1.5 s and offer fine (bounty ≤ $50 and cash ≥ bounty) or jail.

### 8.4 Description, bandanas and disguises

Recognition rules are in 1.5. Masked or unrecognised crimes go on the region's **Masked Stranger** bounty, not tied to Cash unless something links it later (unmasking in view of a lawman during Tier ≥ 1, or a recognised crime matching the description within 3 game days); links are shown on screen.

| Rule | Value |
|---|---|
| Bandana | recognition time ×3. Pulling it up in view of a witness makes them Suspicious. Toggle: T / D-pad Up hold, 0.4 s |
| Full mask / sack hood | ×6; wearing one in town at Tier 0 makes lawmen Suspicious |
| Disguise kit / theatrical disguise | ×2 / ×4; also lowers agency recognition (6.7) |
| Description record | per reported crime: `outfit_hash` (top 3 garment+colour ids) + `horse_coat_id` (horse agent supplies `coat_id` and `distinctiveness` 0..1) |
| Changed outfit after the crime | resets the "wanted look": lawmen hunt the outfit they saw. Each lawman in sight while Tier ≥ 1 rolls every 5 s: `P = 0.15 × outfit_match + 0.25 × horse_match × distinctiveness` |
| Formal wear (white tie) | never matches Cash's description (nobody pictures the outlaw in tails), but adds agency Trail (9.2) |
| Tear down posters | each removed poster in a town cuts recognition range there by 10% (max 50%); a lawman seeing it: Tier 1 |

### 8.5 Regional law

| Region | Law force | Response time (s) | Tier cap | Quirk |
|---|---|---|---|---|
| Hollerhorn Mountains | mine-company constables + a circuit marshal | 50 | 3 | company police ignore crimes against rival claims; snow shows tracks for a full game day |
| The Whisperpines | logging-camp foremen, one sheriff in Splinter | 45 | 3 | dense trees: sight cones ×0.7; gunshots echo (hearing 150 m) |
| Big Lonesome | roving marshals out of Adequate | 60–90 | 4 | few witnesses; long sightlines let rifle marksmen engage at 150 m |
| Buttermilk Valley | county sheriff + estate gamekeepers | 30 | 4 | gentry report fast (×1.2); butlers and gentry have `knows_harrowgate`: Cover risk |
| Hickory Hollows | a sheriff who is somebody's cousin | 40 | 3 | bribes cost 50% less; moonshiners never report; witnesses report 30% slower |
| The Gilded Delta | Grand Terminus city police: whistles and call boxes | 15 | 4 | dense witnesses, but crowds of 6+ double recognition time; call boxes are report points every 200 m |
| Mudcat Bayou | one constable with a boat | 70 | 2 | best hideout: Tier decays 2× in the swamp; dogs lose scent in water |
| The Scorch | desert rangers | 50 | 4 | rifle teams hold mesas; Mild Peril is lawless (Tier cap 0 inside the hideout) |
| H.T. trains (any region) | railroad guards | on board: instant | 3 on train | guards wire the next station; the Tier waits there |

### 8.6 Bounty hunters

A scheduled ambush with tells, not a spawn loop. They arrive only when every rule passes:
1. Region bounty ≥ $100.
2. Not in a mission, camp, shop, menu, duel or active fight.
3. ≥ 12 real minutes since the last hunter encounter ended (20 if he won it); at most 3 per real hour; one hunter group alive.
4. They set up ahead on his route, ≥ 150 m out, with a 3 s tell: scope glint, jingling spurs, a campfire, a whinny.

| Tier | Bounty | Group | Health each | Behaviour |
|---|---|---|---|---|
| Two-Bit Hunters | $100+ | 2–3 | 160 | shout a warning first; flee at 50% losses |
| Professionals | $250+ | 3–4 | 175 | flank in pairs; lasso and hogtie |
| Legends (story names them) | $600+ | 4–6 | 175, leader 400 | named boss with an intro line; dogs |

Weapons come from the gunplay agent's NPC loadouts. **Hunters want him alive**: downing him means a hogtie and a ride to the nearest jail on a cart, with a struggle chance every 20 s and a gang-rescue window; his horse (horse agent: high bond) can follow and be whistled to break the cart. When hunters lose:

| Choice | Result |
|---|---|
| Hogtie and deliver them to a sheriff | $10–$40 bounty on them, Decency +3 |
| Let them go | Decency +2; that hunter group skips his next encounter |
| Kill them | not a crime if they drew first; no Decency change |

Bounty hunters are not the agency. Plunkett agents never take him to jail, and hunters never take him to Grand Terminus (except agency-hired ones at Dossier Tier ≥ 3, encounter `bounty_hunters` variant "WANTED ALIVE, UNHARMED, WELL-RESTED").

### 8.7 Clearing your name

| Method | Effect | Cost | Limits |
|---|---|---|---|
| Pay at a post office or sheriff office | clears that region's bounty | bounty + $5 fee (×1.25 if paid in another region) | not while Tier > 0 |
| Bribe a lawman | clears Tier and bounty up to $50 | $10 × Tier (halved in Hickory Hollows) | Tier 1–2 only; lawman `greed` ≥ 0.4 |
| Lie low | Tier to 0 by escaping; bounty −10% per game day after 2 clean days | time | not below 50% of the original |
| Alibi token | clears one crime ≤ $50 from the last game day | earned from stranger encounters | hold at most 2 |
| Decency discount | payoff −10/20/30% at bands 5/6/7 | — | |
| **Wire the family lawyers** (7.4) | clears every bounty in every region instantly | $0 cash | Trail +60 everywhere, Dossier +12, an agent team dispatched; see 7.4 |
| Agency side-effect | on capture, the agency quietly pays 50% of the capture region's bounty | — | they want him presentable |

### 8.8 Arrest, jail and death

Nothing in the law system takes away weapons, horses or story progress.

- **Jail**: a 20 s montage; time skips 1 game day; that region's bounty clears; costs 10% of carried cash (max $100). Always offered: a **jailbreak** minigame (+$150 `jailbreak` bounty) or, if Spirits ≥ 60 and any member's fondness ≥ 50, a **gang breakout** (comic scene; the gang having to rescue him is a Cover gift: Hunch −5 for all who came).
- **Agency interception**: at Dossier Tier ≥ 3, arrests in towns with a telegraph have a 50% chance of becoming a capture: the sheriff hands him to waiting agents, who pay the bounty, and he wakes in the private car (section 10).
- **Death while wanted**: 2.5.
- **Self-defence**: killing an NPC who drew first, a bounty target, a hunter who drew first, or anyone in an active Tier ≥ 2 posse of that region is `kill_combatant`, not murder. Lawmen are always `murder_lawman` unless they are corrupt bounty-poster targets.

---

## 9. The Plunkett Pursuit

The Plunkett National Detective Agency ("We Never Nap") wants Cornelius **delivered** to the Grand Continental Railway Convention & Exposition at Grand Terminus. They do not kill, they do not hurt horses, and they are tirelessly, absurdly polite. A separate system from Law with separate meters.

**[data: `agency.json`]**

### 9.1 Two meters

| Meter | Scope | Range | Behaviour |
|---|---|---|---|
| **Trail** `T_r` | per region, short-term | 0–100 | rises from sources (9.2); decays 12 per game day (×2 while the player is in another region; ×0.5 in Gilded Delta and Buttermilk Valley, their home turf). Drives encounter chance and trap placement. |
| **Dossier** `D` | global, campaign-long | points, ratchet (never decays) | sets **Tier**. Each chapter defines a floor tier and a cap tier (the story agent may override). |

Tier from Dossier: T1 0–19, T2 20–49, T3 50–99, T4 100–169, T5 ≥ 170; clamped to `[chapter_floor, chapter_cap]`. Default floors/caps by chapter (seven chapters, story `plot.md`): Ch1 [1,1], Ch2 [1,2], Ch3 [2,3], Ch4 [2,4], Ch5 [3,4], Ch6 [3,5], Ch7 [4,5]. Ch7 is Grand Terminus, agency home turf and the Convention, so it floors at 4.

### 9.2 Heat sources

| Source | Trail Δ | Dossier Δ |
|---|---|---|
| Wire Home | +30 / +50 / +80 | +4 / +8 / +15 |
| Signet credit | +20 + 1/$10 | +2 |
| Fresh Notes spent | +5 / $100 | 0 |
| Recognised by NPC (not silenced) | +15 | +2 |
| Photographed (photographer studio, society photographer encounter) | +25 | +3 |
| Night at a `upper` hotel | +6 | 0 |
| Passenger on an H.T. train | +10 | +1 |
| Robbing an H.T. train (they sure noticed) | +20 | +3 |
| Newspaper story mentioning "the well-spoken bandit" | +10 in all regions | +2 |
| Escaping capture | +15 (escape region) | +8 |
| Killing an agent | +30 | +15 |
| Hurting agents non-lethally | 0 | +1 per encounter |
| Being in Grand Terminus | +2 / game h | 0 |
| Single purchase ≥ $200 (any money) | +8 | +1 |
| Riding a fine horse (horse agent `value_c` ≥ $500) into a town | +1 per visit | 0 |
| Wearing an `upper` outfit in public | +1 / game h | 0 |
| Wire the family lawyers (7.4) | +60 all regions | +12 |

### 9.3 Lowering Trail

| Method | Effect |
|---|---|
| Time / lying low in camp | decay doubles while in camp |
| **Decoy Wire** ($5 at a telegraph): send a fake sighting from another region | moves 30 Trail from current region to a chosen other region; 1 per game day |
| Disguise kit worn | Trail gain ×0.7 |
| **Return to Sender** (mail a hogtied agent from a post office, section 16.2) | −15 Trail, but Dossier +1 (they take it personally) |
| Hire an informant to misdirect (Palaver ASK on `hireable` low-class NPC, $10) | −20 Trail over 1 game day |
| Grime ≥ 60 | photographs and recognition ×0.5 |
| Story missions | scripted |

### 9.4 Agent archetypes and the non-lethal toolkit

All agents: health per `data/ai/archetypes.json` (AI owns NPC health: 120 most agents, 100 valet, photographer and apothecary, Chaperone 220); they never deal lethal damage. Every tool is listed once, with its Snare value, in `agency.json` `tools` (DECISIONS D45). Agency damage cannot reduce player HP below 1; at 1 HP further agency hits convert to Snare. They never shoot horses; they may grab reins (`horse.reins_grabbed(agent)` interface).

| Archetype | Tier min | Tool | Tool spec | Behaviour |
|---|---|---|---|---|
| **Courier** | 1 | Engraved invitation | Hands over a card. ACCEPT (Palaver WARM) = voluntary capture: no fight, you wake in the car with a *bonus*: a comfortable escape route is always present (cabin window unlocked). REFUSE politely: leaves, Trail +5. | Always polite, never armed. Running him off is fine. |
| **Netman** | 1 | Weighted throw-net | range 8 m, 0.6 s windup (bright telegraph), Snare +60, restrains 2.5 s | Approaches in pairs; one talks, one nets. |
| **Roper** | 2 | Lasso | range 14 m, catches on hit, Snare +40, drags at 2 m/s if mounted | Mounted; pulls him off a horse with 60% chance unless horse bond high (horse agent `bond_resist`). |
| **Bolas Man** | 2 | Bolas | range 25 m, arc projectile (gunplay ballistic system with `nonlethal` flag), Snare +35, trips (prone 1.5 s); on a horse: tangles legs, horse stops (no injury) | Flanks from ridges. |
| **Apothecary** | 2 | Sleeping draught | doses food/drink in saloons and camps' outskirts; drinking it applies **Drowsy**: Snare +8/s for 10 s; screen vignette, input lag simulated at ≤ 60 ms (option to disable lag). Counters: coffee (−50% remaining), splash water, vomit emote (pressing Stifle...: comedy). | Never seen; you notice a too-fine drink (tells). |
| **Old Friend** | 2 | Recognition | a hired person from his past: nanny, fencing master, academy roommate, family dentist. Walks up and loudly greets "Cornelius!". Triggers Hush prompt (6.7) with knows_harrowgate 1.0; their goal is to keep him chatting 30 s while a Netman pair approaches. | Cover damage is their real weapon. Harmless; HARD tone makes them cry (Decency −2). |
| **Accountant** | 2 | Ledger | appears after 3 signet marks; freezes signet credit in the region for 7 days; follows at 30 m writing notes; if he gets within 3 m with a whistle, calls a Netman pair (Tier ≥ 3: a Roper). | Can be bribed with Fresh Notes (ironic) or lost in crowds. |
| **Bloodhound Handler** | 3 | Dogs with his monogrammed handkerchief | dogs track his true path (ignores disguise); dogs tackle: Snare +25, they lick | Water and rail lines break the scent. |
| **Chaperone** | 3 | Grapple | huge, slow (4 m/s), Snare +20/s while grappling, immune to Daze below 50 HP | Unstoppable by fists; pay her, or outrun. |
| **Photographer** | 3 | Camera | 3 s exposure; if completed with face visible: Trail +25, and that region's lawmen/conductors get his likeness (recognition `knows_harrowgate` 0.4 for 7 days) | Flash powder reveals her position. |
| **Valet** | 3 | Tape measure & scissors | "Just a moment, sir": attempts a fitting; each touch Snare +15 and Polish +5. | Comic; easy to shove. |
| **Retrieval Team** | 4 | combined Netman ×2, Roper, Bolas, carriage | coordinated: corner and bag | Sets traps on predicted routes. |
| **The Special Delivery** | 5 | Story-supplied named specialist(s) + armoured rail car "Plunkett Special" | uses rail to intercept anywhere along lines; on trains, a snatch team boards | Story agent owns the names and personalities. |

**Bureaucracy.** Every 45 s of an agency encounter there is a 30% chance two agents stop for 4 s to argue about overtime, expense forms or whose turn it is to carry the net. A free window; a running joke.

Lethal-weapon response: if the player shoots to kill, agents fall back, call for the next Tier's archetype as reinforcement, and the agency sends an invoice letter (Dossier +15, Decency −12; mail item "Condolences and Invoice: one (1) agent").

### 9.5 Snare and Drowsy (the capture meter)

Player-side meter **Snare** 0–100 (shown as a rope coiling around the vitals widget).

| Rule | Value |
|---|---|
| Sources | per tool above |
| Decay | 15/s when no restraint is active and no agent within 4 m |
| **Struggle** | while restrained: alternate two inputs (A/D or LS left/right) in rhythm; each correct alternation −7 Snare; 4/s max useful rate. Accessibility: "Hold to Struggle" −16/s held. |
| Cut free | a knife equipped: −35 per 0.8 s action while netted or lassoed |
| Allies | a gang member in view cuts you free (but sees agents: `agency` deed) |
| Bagged | Snare ≥ 100: 1.5 s comic struggle animation, fade to the capture loop (section 10) |
| Drowsy | Snare does not decay while Drowsy; vision blur; coffee/water counters |

### 9.6 How encounters are generated

The **Pursuit Director** (Slow tick) maintains, per player region, a pressure clock:

```
if not in mission(no_agency) and not in camp radius (400 m) and T_r ≥ 25:
    P(encounter per 90 s check) = tier_base[Tier] × (T_r / 100)^1.3 × difficulty_mult
    respect min_gap[Tier] since last agency encounter
tier_base = [0.10, 0.14, 0.18, 0.22, 0.26]  (T1..T5)
min_gap_real_min = [14, 11, 9, 7, 6]
```
Chosen encounter type weighted by Tier and context (town → Old Friend, Apothecary, Accountant, Photographer; road → Netman pair, Roper, Courier, Trap; rail → train boarding; wilderness → Bolas, Bloodhounds, Trap).

**Traps** (Tier ≥ 2). The Director predicts the player's next route by: the active mission waypoint, else the road between his last 2 visited settlements, else the trail to camp (but never inside the 400 m camp radius; the agency does not know where camp is until Tier 5 story beats). It places a **Snare Site** 300–800 m ahead on that route. 18 trap templates **[data: agency.json `traps`]**, e.g.:

| Trap | Lure | Tell (always visible to an attentive player) | Springs |
|---|---|---|---|
| `picnic_of_temptation` | linen-covered picnic, a vintage bottle, cold pheasant | the bottle's label is in French; nobody eats | Polish ≥ 40: a Habit Check prompt fires to sample it; sampling = Drowsy |
| `damsel_on_the_road` | a lady with a broken carriage wheel | her shoes are spotless; the wheel is fine | WARM tone → net from the carriage |
| `school_song_band` | a brass band playing his old academy song at a crossroads | they keep looking at the road | Habit Check (Major): fail = he hums along, Netmen close |
| `portrait_on_a_tree` | a portrait of his mother nailed to a tree | "a portrait. in the woods." | interact → leaves-covered pit net |
| `free_whiskey_crate` | a crate stencilled FREE WHISKEY | crate is very clean | approach → Bolas from ridge |
| `lost_wallet` | a wallet with the Harrowgate crest | crest | pick up → Accountant + Netmen; also a `heirloom` Cover risk if seen by gang |
| `polo_match` | a polo match in a field | polo, in the Territory | Habit Check to join |
| `fake_stagecoach` | an easy-looking stagecoach to rob | the strongbox is labelled "TOTALLY GOLD" | rob it → it is full of agents |

Tells are diegetic and fixed per template so players learn them (readability). Binoculars show tells more clearly at range.

### 9.7 Encounter flow

```
SHADOWING (agents keep 40–80 m; compass shows a monocle glint if spotted)
   │ player spots (binoculars / within 25 m LOS)    │ not spotted
   ▼                                                ▼
APPROACH: a talker greets politely  ──────────►  AMBUSH: tools at range
   │ Palaver:
   │  WARM  → accept invitation (voluntary capture with soft car) or friendly chat buys 10 s
   │  ASK   → bribe ($20 × Tier, Fresh Notes accepted at 2×) → they "lose" him, Trail −20
   │  WRY   → impersonation: Polish ≥ 60 → "I am Lord Pemblewick; your quarry went north" (success 0.3 + Polish/200)
   │  HARD  → they retreat 10 m and switch to tools
   │  COOL  → walk away; they follow
   ▼
SNATCH: tool use, Snare builds ─► player escapes (outrun, break LOS 30 s, ride, fight non-lethal, cut free)
   │                                   │
   ▼                                   ▼
BAGGED → capture loop (10)        ESCAPED: Trail −10 (they lost him), Dossier +2, agents may be hogtied → Return to Sender
```

Gang interplay: agents avoid engaging when ≥ 2 gang members are with him (they wait). Gang members who fight them get the same capture stance (nets and lassos, never lethal); agents never carry a gang member off (DECISIONS D44). If a gang member is present anyway, they see it: `agency` deeds. Agents never reveal his name in front of gang members unless the archetype is Old Friend, who cannot help himself.

---

## 10. The capture loop: "The Long Way Round"

Getting caught is a level, not a loss.

### 10.1 Wake-up

He wakes aboard **the Courtesy** (BRIEF 10), the agency's private car, coupled to an H.T. train, bathed, shaved, barbered, dressed in white tie and tails, with a carnation. Polish set to 100, Grime 0. **Mr. Pomfrey** (story `chr_pomfrey`; he is the capture `valet` staff role) is laying out breakfast. The story calls this being **Plunketted**. The train is moving toward Grand Terminus.

### 10.2 Scenario generation (deterministic from `rng("capture_car", capture_count)`)

| Variable | Range |
|---|---|
| Route | from nearest rail line in the capture region toward Grand Terminus (world agent rail graph). If already in the Gilded Delta: a loop line "the scenic route" (the family insists). |
| Time to arrival | `clamp(route_km / 60 km/h, 9, 15)` **real minutes** (train runs on a compressed private schedule) |
| Consist | locomotive + tender + 3–6 cars drawn from modules below; the private car is always present |
| Staff | valet (always), 1 chef, 0–1 maid, 1 porter |
| Agents | `2 + floor(Tier/2) + floor(capture_count/2)`, max 7; at least one is a Chaperone at Tier ≥ 3 |
| Complications | 2 from the complication table, chosen with no repeat of the last capture |
| Sympathiser | a staff member (porter or maid) with `sympathy` that rises by 1 each capture; at 2+ they leave a helpful item (hairpin, unlocked window) |

Car modules: `private_parlour` (start), `sleeper`, `dining_saloon`, `galley`, `observation` (open rear platform), `baggage` (holds the **Valet's Trunk** with his confiscated gear), `agent_car` (bunks, the Chaperone), `mail_car`, `flatcar_with_a_carriage` (a gift: a gleaming carriage being delivered to the Convention).

### 10.3 Escape routes (at least 3 are viable in any generated scenario)

| Route | How | Notes |
|---|---|---|
| Window leap | break/open a window in a car whose window isn't barred; jump at any speed | landing damage: 15 HP at ≥ 50 km/h; formal wear torn (comic) |
| Roof run | climb from a vestibule ladder to roofs; jump off on a bridge over water (no damage) or at a slow curve | agents follow on roofs; low bridges duck prompt |
| Uncouple | reach the coupling between two cars behind the agent car, pull the pin (4 s hold); the rear cars coast to a stop | the most satisfying route; needs the rear half free of agents |
| Emergency brake | pull the cord in the dining saloon; train halts 60 s; run for it | agents alert |
| Pose as staff | swap into the porter's or chef's spare uniform (found in sleeper/galley) and walk off at a water stop | Polish 100 makes this a Habit Check-heavy route: staff must not be too posh |
| Bribe the porter | Palaver ASK, $20 × Tier (Fresh Notes ok) | Sympathiser does it free at 3+ |
| Mail yourself | climb into a mail sack in the mail car; sorted off at the next town | 1/3 of scenarios |
| Feign illness | Palaver with the valet → the train stops at a doctor's town | doctor is an agent at Tier ≥ 4 |
| Outdrink the escort | dinner complication only; a drinking game against the senior agent | |
| The gift carriage | hitch onto the carriage on the flatcar, release the ramp at a slow section, drive off in style | rare (15%), maximal comedy |
| Gang rescue | if the gang saw the capture and Spirits ≥ 50, they may hold up the train (story-flavoured scene) | **costs Cover** (they see the private car, the tails, the valet calling him "Master Cornelius"); Hunch +20 for those present unless a Legend Fib ("They took me for ransom, boys. Mistook me for some rich fella.") |

### 10.4 Complications (pick 2)

`fitting` (the valet chases him with a tape measure: Snare +15 per touch), `dinner_service` (5-course dinner: Habit Check slips galore; a sleeping-draught course; choose the right spoon to avoid it, the one place *good breeding saves him*), `portrait_sitting` (agents insist on a portrait; sit still or the train stops at the next station to "find a better light"), `mothers_letter` (reading it costs Nerve; skipping it means Decency −1; reading it gives a story beat line from the story agent), `locked_trunk` (the Trunk needs a key from the agent car), `second_heir_impersonator` (a con man claiming to be Cornelius is also aboard: agents argue which one is real; free 60 s of chaos), `water_stop` (the train stops 90 s midway: easy exit, heavier guard), `bridge` (a long trestle over a river at minute 4–6: roof-jump route guaranteed), `brass_band` (a station band plays the academy song: Habit Check Major).

### 10.5 Arrival fallback: "The Terminus Gauntlet"

If the timer expires, he arrives in Grand Terminus Station still captured: a 3-minute sequence in the crowded station (agents escort him to a carriage). He **always** gets away (crowd surge, a mix-up with a wedding party, a runaway luggage cart). Extra cost: Dossier +10, he is now in Grand Terminus (far from camp), and the gang notices his absence (G +15, "missing two days"). Still not a fail screen.

### 10.6 What he loses and keeps

| Item | Rule |
|---|---|
| Cash | kept. The agency does not steal. They leave a receipt for the barber ($0, "compliments of the family"). |
| Fresh Notes | kept |
| Weapons (equipped and holstered) | taken to the **Valet's Trunk** in the baggage car. Recover by reaching it (30% of scenarios put it on the escape path). If not recovered: the agency **mails them back** C.O.D. to the post office nearest the capture point: pay 10% of their shop value to collect, available after 1 game day. Weapons stored on the horse are untouched. |
| Outfit | wearing white tie and tails. Original outfit in the Trunk or mailed back with the weapons (free). Changing out of formal wear at any outfitter/camp. |
| Horse | left at capture point; if the horse agent's whistle range allows recall, it comes; otherwise the horse is boarded free at the nearest stable to the capture point (`horse.board_at(stable_id, paid_by="agency")`). The agency always takes good care of horses. |
| Satchel | kept; but the valet "tidies": consumables of class `rough` (chewing tobacco, rotgut) are confiscated (comic, minor) |
| Bounty | 50% of the capture region's bounty is paid by the agency |
| Grime/Polish | Grime 0, Polish 100 (slip-prone until he roughs up again; that is the real penalty) |
| Statuses | **Evening Dress** (the equipped formal-wear outfit, tag `formal_wear`) and **Scrubbed** (status: lasts 1 game day or until a wash in a river or trough; returning to camp Scrubbed is a Minor `formal_wear`-category deed, the story's −2). Status ids `evening_dress`, `scrubbed` (INTERFACES.md 5) |
| Wanted Tier | cleared in the capture region |
| Time | 1–2 game days pass (capture + travel) |

### 10.7 Cover cost of a capture

| Event | Cover |
|---|---|
| Gang member witnessed the snatch | `agency` deed flat +25 on each |
| Returning to camp in formal wear | `formal_wear` +12 per member who sees him; change first! |
| Absence ≥ 1 game day | G +5 (+15 if Terminus Gauntlet) |
| Society page "Mystery Gentleman Abducted From Train" | 40% chance; G +10 when the paper reaches camp (2 game days later) unless bought up |
| Legend `travelling_actor` active | formal wear mitigation 0.5 ("costume fitting") |

### 10.8 Escalation and variety across captures

Each capture: `capture_count += 1`; agent count rises every 2 captures; complications avoid repeats; the sympathiser's help rises; the car interiors get more absurd (capture 3: a car with a string quartet; 5: an aquarium car). After capture 4, an achievement-like Feat "Frequent Traveller" and a cosmetic H.T. ticket punch for the satchel. Designers can author bespoke capture scenarios per chapter via mission data (`capture_override`).

---

## 11. Economy

**[data: `economy.json`]**. All other agents scale prices against the **price index** (11.1). Money is integer cents.

### 11.1 Price index: what a dollar buys (1893, lightly gamified)

Anchored on real 1890s prices with consumables rounded for readability. Other agents' items must land inside these bands; e.g. the gunplay agent's common revolver should cost about 12–18 days of a cowhand's wage, i.e. $12–$18.

| Item | Price | Notes |
|---|---|---|
| Glass of beer | $0.05 | |
| Shot of whiskey / bottle | $0.15 / $1.00 | |
| Cup of coffee | $0.05 | |
| Newspaper | $0.05 | buying up an edition: ~60 copies = $3.00 |
| Saloon meal | $0.35 | Fed +70 |
| Fine dining (hotel restaurant) | $3.00 | Fed +100, Polish +8 |
| Tin of beans / jerky | $0.10 / $0.15 | snack |
| Bath (hotel) | $0.25 | |
| Hotel room / grand hotel suite | $1.00 / $15.00 | |
| Shave & haircut | $0.25 | Polish +3 |
| Telegram | $0.50 | |
| Train ticket | $0.02 per km (min $0.25) | first class ×3 |
| Box of 50 pistol cartridges | $1.00 | gunplay agent sets per-calibre ±50% |
| Box of 20 rifle cartridges | $1.00 | band $0.50–$1.50 for common calibres; long-range, match and special calibres up to ×4 |
| Common revolver | $15 | band $10–$25 |
| Common rifle / shotgun | $25 / $20 | band $15–$45 |
| Fine/engraved firearm | $60–$400 | On the Account bait (top: the $400 Express Double Rifle) |
| Gun upgrade (gunsmith part) | $1–$100 | `cost_usd_base` × class factor; tier-3 cosmetics and the 8x scope at the top; total upgrade spend over the game ≈ $2,500 |
| Common horse / good horse / prize horse | $60 / $250 / $900 | horse agent |
| Rare breed (Arabian, Akhal-Teke, Andalusian, Friesian, top Thoroughbreds) | $900–$2,500 | On the Account bait |
| Horse feed / treat / remedy | $0.05–$0.20 / $0.05 / $0.25–$3.00 | horses.md e.3 (rescaled to this index) |
| Vet: heal / carted-horse bill | $5 + 1% of value / 5% of value ($5–$60) | horses.md d.8, e.3 |
| Breeding stall per game day / stud fee | $3 / $25–$400 | horses.md h.11 |
| Saddle | $35 | band $20–$150 |
| Stable hand care per horse per game day | $0.25 | roster stabling itself is free (horses.md h.11) |
| Stud fee (breeding) | $25–$400 | horse agent |
| Work shirt / hat / boots | $1.00 / $3.00 / $4.00 | |
| Everyday suit | $15 | outfit class middle |
| White tie & tails | $60 | outfit class upper |
| Disguise kit (false moustache, spectacles) | $2.00 | disguise 0.3 |
| Theatrical disguise (costumer) | $25 | disguise 0.7, 3 uses |
| Tonic (common / fine) | $0.50 / $2.50 | |
| Cigar (cheap / Havana) | $0.05 / $0.50 | |
| Dynamite stick | $1.50 | restricted: fences only |
| Lockpick set | $1.00 | 5 uses |
| Cowhand day wage | $1.00 | the comparison everyone understands |
| Typical bounty | $25–$150 | |
| Pelt: rabbit / deer / wolf / bear / legendary | $0.15 / $1.50 / $4.00 / $10.00 / $40.00 | ×quality |

### 11.2 Shops

| Shop | Where | Sells | Buys | Notes |
|---|---|---|---|---|
| General store | every town | food, ammo (common), tonics, lockpicks, tools | pelts at 70% of butcher, trinkets | robbable |
| Gunsmith | mid/large towns | weapons, ammo, upgrades (gunplay data) | weapons at 40% | showroom tier in large towns (signet-eligible) |
| Outfitter / Tailor | mid/large | outfits by class | — | tailor = signet-eligible |
| Butcher / Trapper | most towns / wilderness | meat, trapper outfits from pelts | pelts 100% | |
| Doctor | mid/large | tonics, healing | — | respawn point |
| Saloon | every town | drink, meals, rooms (some), games | — | poker, faro, dominoes; brawls |
| Hotel | mid/large; grand hotels in Grand Terminus, Last Resort, Humble Pie | rooms, baths, fine dining | — | Polish sources; Trail at grand hotels |
| Barber | mid/large | shave, cut, bath | — | Polish +3 |
| Post office & telegraph | rail towns | telegrams, Wire Home, Decoy Wire, Return to Sender, C.O.D. pickup, bounty payment | — | |
| Station | rail towns | tickets | — | |
| Fence | 1 per region (hidden: back of a barber, rail yard, Mild Peril) | dynamite, stolen-goods market | stolen goods 55–70%, Fresh Notes 75% | Decency inverse pricing |
| Jeweller | Grand Terminus, Humble Pie, Pickaxe | trinkets, gold | gold/jewellery 85% (legal goods only) | |
| Costumer / theatre | Grand Terminus, Last Resort | disguises, actor outfits | — | |
| Bookseller | Grand Terminus, Humble Pie | books (Polish +, a few Legend props) | — | comic: the most dangerous shop in the game |
| Photographer studio | 3 large towns | portraits | — | Trail +25 if he sits for one |
| Stable | horse agent | horse agent | horse agent | must expose prices to signet credit |

**Price formula** (legal shops): `base × region_mult × (1 − 0.001 × Decency) × town_talk_mult × polish_mult(fancy shops: 0.95 at Polish ≥ 40) × difficulty_mult`. Region multipliers: Scorch 1.15, Hollerhorn 1.10, Mudcat 0.90, Gilded Delta 1.20, others 1.00.

Shop interface for other agents: an item record must provide `{item_id, base_price_c, shop_tags[], class: low|middle|upper, legal: bool, signet_eligible: bool}`.

### 11.3 Income sources and target rates (per real hour of focused play)

| Source | Ch1–2 | Ch3–4 | Ch5–7 | Notes |
|---|---|---|---|---|
| Story missions (player share) | ~45% of income | ~40% | ~35% | story agent sets payouts using 11.5 |
| Gang jobs (systemic, 12.6) | $40/job | $120/job | $250/job | player share 30% |
| Bounties | $60–$120/h | $120–$200/h | $150–$250/h | |
| Hunting & pelts | $20–$40/h | $40–$70/h | $60–$90/h | intentionally modest |
| Fishing | $10–$25/h | same | same | relaxation, not income |
| Store robbery | $15–$60 per | | | heat-capped |
| Stagecoach | $40–$200 per | | | |
| Train robbery (systemic) | — | $300–$900 per | $600–$2,000 per | 30% share if gang job; 100% solo |
| Bank (systemic small banks) | — | $800–$1,500 | $1,500–$3,000 | 30-day cooldown |
| Treasure maps (12 total, finite) | $50–$500 each | | | |
| Poker/faro/dominoes | ±$ (house-neutral) | | | laundering and fun |
| Horse racing purses | $20–$200 | | | horse agent provides horse performance |
| Cattle drive / ranch work | $8–$60 per job | | | lawful income |
| Ghost-writing letters (16.2) | $0.50–$3 each | | | lawful, posh-risky |
| **Wire Home** | $100 / $500 / $2,000 | | | always available, always costs (7.1) |

### 11.4 Sinks

| Sink | Lifetime target |
|---|---|
| Weapons + upgrades (gunplay) | $3,500 |
| Horses, tack, breeding (horse agent) | $2,000 |
| Camp upgrades (12.3) | $2,800 |
| Kitty dues (12.2) | ~10% of earnings ≈ $1,200 |
| Outfits & disguises | $600 |
| Consumables & ammo | $1,000 |
| Bounties, fines, bribes, C.O.D. | $500 |
| Bought gang members (if any) | $0–$1,500 |
| Luxuries (Polish sources) | player choice |

### 11.5 Target money curve (seven chapters and an epilogue, `story/plot.md`)

Remapped from the six-chapter draft with the same totals (earned $12,520, spent $10,800, final wallet $1,720); hours follow each chapter's mission count; Chapter 6 (exile in the bayou, no gang jobs or Kitty) dips by design.

| Chapter | Cumulative play (h) | Earned in chapter | Spent in chapter | Wallet at end (target) | Max affordable purchase feel |
|---|---|---|---|---|---|
| 1 | 0–5 | $220 | $150 | $70 | a second revolver |
| 2 | 5–11 | $900 | $680 | $290 | a good horse |
| 3 | 11–18 | $1,800 | $1,540 | $550 | first camp tier 2 upgrades |
| 4 | 18–24 | $2,200 | $1,950 | $800 | fine weapons |
| 5 | 24–30 | $2,700 | $2,400 | $1,100 | prize horse, breeding |
| 6 | 30–36 | $2,000 | $1,800 | $1,300 | the ranch |
| 7 | 36–44 | $2,700 | $2,280 | $1,720 | anything legal |
| Epilogue | 44+ | open | open | — | |

Tuning rule: if telemetry shows wallet > 2× target at a chapter end, the next chapter's shop stock adds an expensive desirable (a showroom weapon, a stud) rather than cutting income. The family fortune exists to tempt players who are *below* target.

### 11.6 Robbery rules

**Store hold-up**: HARD tone with weapon drawn on the clerk → clerk COWERS (courage < 0.6) and empties the till ($8–$40) in 6 s; HARD again → safe ($20–$80, 12 s) with 25% (courage-scaled) chance the clerk reaches for a shotgun. Each store 7-game-day cooldown. Witness/report as normal; masks help.

**Stagecoach**: types `passenger` (3–6 passengers × $2–$30 + jewellery), `mail` (mail sacks: random letters, 20% chance of a bank draft $20–$100, one in ten is a letter about him: Cover flavour), `strongbox` ($80–$400, 1–3 guards). Stop by: blocking road, holding up the driver (Palaver HARD at ≤ 15 m), killing/disabling horses is **not allowed** by design (horse pillar; shots at coach horses are deflected by the aiming system: the gunplay agent must expose `no_target` tagging). Strongbox: lockpick 6 s, shoot lock (gunplay), dynamite. The coach reports at the next town (delayed report, 8.2). 

**Train**: section 14.3.

**Bank (systemic small banks: 3, world agent places in mid towns)**: entry methods: (a) bribe/charm the clerk for the combination (Palaver chain), (b) drill (60 s, loud: Tier 2 at start), (c) dynamite (Tier 3). Vault $800–$3,000 by chapter. Town goes Tier 3 the moment the vault opens. 30-game-day cooldown. The big story bank jobs are separate.

**Mansion burglary (Buttermilk Valley, Gilded Delta)**: night only, servants on schedules, valuables $100–$600. **Old Money Instinct**: he instinctively knows where the silver and the safe are kept in rich houses (highlight on approach), the one place his upbringing is a pure advantage. Butlers have `knows_harrowgate` 0.6.

**Gang split**: on gang jobs, haul is split 40% Kitty, 30% Cash, 30% other participants. Cash may voluntarily raise his Kitty share (watch the money Cover rule).

### 11.7 Inventory: the Satchel

Slot-based, no weight. Base slots: consumables 6 stacks (stack 10), valuables 20, pelts: small 20, medium 6, large 2 (horse agent provides additional `cargo_slots` on the horse), documents unlimited, keepsakes 12. Satchel upgrades come from trapper crafting (3 tiers, +2 stacks each). Stashing: camp chest, hotel room, any post office (paid, $0.25/day): use it for the heirloom watch and Fresh Notes.

### 11.8 Bounty hunting

Posters at sheriff offices: 3 concurrent targets per region, rerolled weekly. Target tiers: Petty ($15–$30, unarmed or lone), Armed ($40–$80, 2–4 associates), Notorious ($100–$150, a hideout POI, unique gimmick). Pay: alive 100%, dead 50% (poster "Dead or Alive": 75%). Delivery to any sheriff in the issuing region. Targets flee, fight, surrender or bribe ($ = 50% of their bounty). Comedy gimmicks list in `economy.json` (e.g. a target who is a mime; a target who only travels by rowboat).

### 11.9 Hunting (satisfying, not a job)

| Rule | Value |
|---|---|
| Species | 24 common, 12 legendary (world agent places spawns; systems defines yields) |
| Pelt quality | ★ / ★★ / ★★★ → price ×0.5 / ×1.0 / ×1.6 |
| Quality rule | start at ★★; +1 if the weapon's `damage_class` (gunplay) matches species size; +1 if killing hit was to vitals; −1 if more than 2 hits; clamp 1..3. ★★★ is achievable on the first try with the right gun. |
| Skinning | 1.5 s, no cutscene; carcass optional (meat only if you want it) |
| Spoilage | none |
| Trapper crafting | pelts → satchel upgrades, outfit pieces (Grime-proof, rough class) |
| Legendary | each gives a unique trophy and an outfit piece; no more than 2 visits to a hunt POI |

---

## 12. The gang camp

The gang's home, the social theatre of Cover, and the money sink of the middle game.

**[data: `economy.json` → `camp`]**

### 12.1 Spirits

Camp morale **Spirits** 0–100 (start 55). Decays −4 per game day. Raised by chores (+2, max +10/day), Kitty dues met (+5/week), upgrades (+3 each), good jobs (+5..+15), parties (+8). Lowered by deaths/injuries (story), missed dues (−8), agency close calls (−10), bad news.

| Spirits | Effects |
|---|---|
| ≥ 70 | members offer more companion activities; gang breakout chance (8.8); gossip diffusion ×1.6 on party nights |
| 40–69 | normal |
| < 40 | fewer offers, members bicker; Hunch gains ×1.1 (people are looking for someone to blame) |

### 12.2 The Kitty (contributions)

Camp funds. **Dues expectation**: 10% of Cash's Known Take per game week. Meeting it: Spirits +5, all members fondness +1. Missing it: Spirits −8. Exceeding it by > 20% with money that isn't Known Take: money Cover deed (6.3.1). The Goldilocks zone is the point: give generously but plausibly.

Kitty is spent by the **player** on upgrades (the gang trusts the enforcer with the ledger, which is how a rich boy accidentally reveals that he is good at bookkeeping: the ledger screen has an optional "balance the books properly" button that saves 5% on upgrades and costs a Minor `learning` deed if a member is looking).

### 12.3 Upgrades

| Upgrade | Tier costs | Effect |
|---|---|---|
| Provisions | $150 / $350 | free camp stew (Fed +60), coffee (+35 Nerve), tier 2 adds bacon & beans |
| Medicine chest | $120 / $300 | free common tonics: 2 / 4 per day |
| Ammo crate | $150 / $400 | free common ammo refill daily |
| Your cot → tent → wagon | $80 / $250 / $500 | private stash slots 10 / 20 / 40 (hide the watch), satchel search chance −10% / −20% / −30% |
| Hitching & feed | $100 / $250 | horse agent: free feed & grooming stand at camp |
| Lookout post | $200 / $450 | agency and law alerts at 400 m / 800 m; Trail decay in camp region ×1.5 |
| Map table | $150 | fast travel from camp to visited towns (≤ 1 per game day) |
| Bathtub (a dented one) | $60 | Grime reset at camp without the Polish gain of a hotel bath |
| Music & games box | $120 | dominoes and cards at camp; party nights +1/week |
| Dog house | $40 | a camp dog (barks at agents within 200 m) |
| Total | ≈ $2,800 | |

### 12.4 Chores (optional, quick)

Chop wood (15 s), haul water (20 s), feed the chickens (10 s), stir the stew (10 s), mend a saddle (20 s), patrol the perimeter (60 s, may spot agents), clean guns (20 s, gunplay: weapon condition +), wash dishes (15 s; **squeamish slip** possible, a joke the player sees once). Each +2 Spirits, +1 fondness with the member who asked. No penalty for skipping.

### 12.5 Camp events (systemic; story adds bespoke)

| Event | Trigger | Content |
|---|---|---|
| Sing-along | Spirits ≥ 60, evening | Join (Nerve +20) or hum the wrong song (Habit Check: he knows only operettas) |
| Poker night | weekly | camp poker, laundering not possible (only cash) |
| Campfire Yarns | evening, ≥ 3 members | the storytelling activity (16.2) |
| Newspaper day | when a paper reaches camp | members read aloud; any society-page story about him resolves G +10 unless bought up |
| Visiting tinker | 1/week | sells oddities; may be an agent at Tier ≥ 4 (tells: soft hands) |
| Drunk shooting contest | Spirits ≥ 70 | shooting minigame, Nerve rewards |
| Stray animal | random | adopt (Spirits +5) |
| Lawmen nearby | region Tier ≥ 2 | hide or lead them away |
| Close call (agency) | region Trail ≥ 80 for 3 days | agents spotted near camp; must lead them away or camp must move |
| Argument | Spirits < 40 | two members fight; mediate with Palaver (WARM / WRY) |
| Birthday | story calendar | gift purchase (expensive gift = money Cover risk!) |
| Letter for Cash | random 1/2 weeks | a "letter from an aunt" (actually Mother): open in private |

### 12.6 Companion activities and gang jobs

Members offer (via camp Palaver ASK) short activities: fishing, hunting, drinking in town, a poker night in a saloon, a stagecoach or store job, a bounty. Each raises the member's fondness (+5) and creates natural slip moments. **Systemic gang jobs** (store, stagecoach, train, bank) can be planned at the map table: choose target, crew (1–3 members), approach; outcomes feed Kitty and Known Take.

### 12.7 Moving camp

Story moves camp at chapter boundaries. From Ch3 the player may also relocate within the current story region to any world POI tagged `gang_camp_candidate` (`data/world/world.json`: 13 sites, 1 to 3 per region). In Chapter 6 there is no gang camp (Cash is exiled, `story/plot.md`); camp systems are suspended until the gang returns. In Chapter 7 the camp is the story's Grand Terminus hideout. Cost: $150 from the Kitty and a short "wagon train" ride (playable or skippable). Upgrades carry over. Moving resets the camp region's Trail to 0 and moves the Lookout radius. A **Close call** forces a move within 2 game days or the agency raids camp (story-flavoured encounter, never fatal; a raid is how the gang may see agents, a Cover risk).

---

## 13. Ambient encounters and random events

**[data: `encounters.json` — 40 templates]**

### 13.1 Rules

| Rule | Value |
|---|---|
| Spawn checks | every 60 real s while moving on roads/trails outside towns; every 120 s in towns (town slots) |
| Base chance | 0.22 per check on roads, 0.12 wilderness, 0.15 town |
| Cooldown | ≥ 3 real min between ambient encounters; same template not within 45 real min or 3 occurrences per game day globally |
| Filters | region, time of day, weather, Decency band, Tier, chapter, Trail, bounty |
| Agency templates | are *not* rolled by this director; the Pursuit Director (9.6) owns them, but they share the table and the cooldown |
| Persistence | an encounter left unresolved despawns when > 300 m away |

### 13.2 The 40 templates

| # | id | Name | Region / place | Gate | Setup | Outcomes (Decency / Cover / other) |
|---|---|---|---|---|---|---|
| 1 | `broken_wheel` | Broken Wheel | any road | — | family wagon with a broken wheel | help: +3, gift $1–$3 / rob: −6 |
| 2 | `snakebite` | Snakebit | Scorch, Big Lonesome | day | stranger bitten | give tonic/suck venom: +5 / ignore |
| 3 | `faker_in_the_road` | Faker in the Road | any road | Decency ≥ −35 | "injured" man is bait for bandits | fight: loot / Wry spots the tell (blood is jam) |
| 4 | `prisoner_transport` | Prisoner Transport | road | — | deputy escorting a shackled man who claims innocence | free him (crime sev 4) or help deputy (+2) |
| 5 | `runaway_cart` | Runaway Cart | town edge | day | horse bolting with a cart, kid aboard | stop it: +6, Town Talk + |
| 6 | `tonic_salesman` | The Miracle Man | towns | — | snake-oil wagon pitch | buy a random tonic (Nerve, laxative, actual cure); heckle with learning (Minor slip) |
| 7 | `drunk_challenge` | Drunken Challenge | saloon | — | a drunk demands a duel | duel (16.1), or Palaver Wry/Cool to defuse |
| 8 | `lost_child` | Lost Child | wilderness near towns | day | child lost | escort home: +6 |
| 9 | `grave_robbers` | Night Shift | cemeteries | night | grave robbers digging | stop: +3, loot / join: −4 |
| 10 | `coach_under_attack` | Coach Under Attack | road | — | bandits robbing a stagecoach | intervene: +4, reward $10 / rob it yourself after |
| 11 | `bounty_hunters` | Paper on You | any | region bounty ≥ $100 (scheduling rules 8.6) | 2–6 hunters by tier, with a 3 s tell | fight / surrender / deliver them / let them go |
| 12 | `rustlers` | Rustlers | Big Lonesome | — | cattle being driven off | return them: $20, +3 |
| 13 | `porch_card_sharp` | Porch Sharp | towns | — | a man running three-card monte | play / expose (Wry) / rob |
| 14 | `inventor_flight` | The Aeronaut | Big Lonesome, Scorch | day | inventor needs a test pilot for a "flying machine" | it flies 40 m; crash = no damage, +Nerve 30, comic |
| 15 | `claim_jumpers` | Claim Jumpers | Hollerhorn | — | prospector besieged | defend: +4, a gold nugget |
| 16 | `rival_toll` | Toll Road | road | — | a rival gang charges $1 toll | pay / fight / Wry negotiate |
| 17 | `wolves_at_the_flock` | Wolves at the Flock | Big Lonesome, Hollerhorn | night | wolves on sheep | defend: +3, pelts |
| 18 | `chained_convicts` | Two Men, One Chain | any road | — | escaped convicts chained together | free them (crime sev 2) / turn in ($30 bounty) |
| 19 | `wedding_witness` | Need a Witness | towns, chapels | day | couple needs a witness | sign the register: +2; **the register needs a signature**: Habit Check (Minor, he writes in copperplate) |
| 20 | `runaway_heiress` | The Other Runaway | any road | Ch ≥ 2 | a rich girl fleeing her family's agents (not Plunkett) | help her escape: +5; kinship lines; she may recognise his manners (Hunch if gang present) |
| 21 | `revival_wagon` | Revival | towns | Sunday | travelling preacher | donate: +; heckle: −0.5 |
| 22 | `moonshine_still` | The Still | Hickory Hollows | — | moonshiners | buy rotgut (rough +), report to sheriff (+2, $10), get chased |
| 23 | `gator_outhouse` | Occupied | Mudcat Bayou | — | an alligator in an outhouse; owner outside | remove it: +2, comic |
| 24 | `lumberjack_contest` | Log Rolling | Whisperpines | day | loggers' contest | play (stamina minigame), prize $5 |
| 25 | `trapped_miners` | Cave-In | Hollerhorn | — | miners trapped | dig (30 s chore) / dynamite: +6 |
| 26 | `spa_tout` | Restorative Waters | Scorch (near Last Resort) | — | a tout for a failed spa | buy a bath: Grime 0, Polish +5, a dubious rash |
| 27 | `society_reporter` | The Society Column | large towns, trains | Polish ≥ 30 or Trail ≥ 40 | reporter asks the "well-spoken stranger" for a quote | refuse (Cool) / Wry quote (+laugh, Trail +10, newspaper G +10) |
| 28 | `butler_on_holiday` | Butler on Holiday | Buttermilk, Gilded Delta, Last Resort | — | a butler on his day off, `knows_harrowgate` 0.9 | recognition roll; Hush prompt |
| 29 | `wagon_race` | Race You to Town | road | — | a cocky rider challenges | horse race (16.1) |
| 30 | `stagecoach_scenic` | Lost Tourists | any | — | Eastern tourists lost | guide them (+3, $5); Posh tone wins a big tip but Minor slip if gang present |
| 31 | `widow_eviction` | Notice to Quit | Buttermilk, Big Lonesome | — | an H.T. land agent evicting a widow for the railroad | stop him (rough or bribe): +6; **if he recognises Cash**: Hush; robbing the land agent counts as an H.T. robbery (gang loves it) |
| 32 | `agency_courier` | An Engraved Invitation | any | Agency T1+ | a courier delivers an invitation on a silver tray | accept (voluntary capture) / decline / run |
| 33 | `agency_net_pair` | Two Gentlemen on a Road | road | T1+ | two agents "fixing a fence" | Netman pair ambush |
| 34 | `agency_old_friend` | An Old Friend | towns | T2+ | a figure from his past | Hush; Netmen approach in 30 s |
| 35 | `agency_apothecary` | On the House | saloon | T2+ | a free drink, too fine for this place | Habit Check to sample (Polish ≥ 40); Drowsy |
| 36 | `agency_photographer` | Hold Still | towns, roads | T3+ | a photographer sets up a camera | break LOS / smash camera (crime sev 1) |
| 37 | `agency_accountant` | The Auditor | towns | 3 Ledger marks | an accountant follows him | lose him in crowds / bribe |
| 38 | `agency_roper` | Riders | road, plains | T2+ | mounted Ropers | chase |
| 39 | `agency_bloodhounds` | The Dogs | wilderness | T3+ | baying in the distance | cross water / rail |
| 40 | `agency_impostor` | The Pretender | towns, stations | T2+ | agents are bundling up a con man who claims to *be* Cornelius Harrowgate | let them take him: Trail −30 in region; rescue him (+4) and he owes you; expose him (Wry): agents apologise and leave, Trail +10 |

---

## 14. Trains

The world agent owns the rail network geometry (splines, stations, junctions, tunnels). Systems owns everything that moves on it and how it interacts with the player.

**[data: `economy.json` → `trains`]**

### 14.1 Schedules

- Each line has a **timetable**: `{line_id, service_id, train_type, departures_gm[] (daily minutes), stops[{station_id, dwell_s}], speed_profile}`.
- Trains are deterministic: a train's position at any world time is `f(timetable, world_time_gm)`, so trains exist correctly even when unseen (L3 reconstruction). Physical simulation only within 1.5 km of the player. Delays: random per service per day (`rng("trains", service, day)`): 0–20 game min; a robbery or blockage adds real delay that propagates.
- Train types: `passenger` (H.T. and a rival line), `freight`, `mixed`, `express_mail` (safe car), `gilded_limited` (H.T. luxury, 1/day, Grand Terminus–Last Resort–Humble Pie), `plunkett_special` (agency, Tier 5, unscheduled), `capture_car_train` (instanced).
- Every train carries `owner: ht|rival|mining_co` (affects Cover & Agency: H.T. trains carry staff with `knows_harrowgate` 0.5 for conductors, 0.9 on the Gilded Limited).
- Target cadence: each main line ≥ 1 train per real 8–12 min in each direction; spurs 1 per 25 min.

### 14.2 Riding as a passenger

| Rule | Value |
|---|---|
| Ticket | buy at station ($0.02/km; first class ×3); boarding without one: conductor fines $1 or (Wry/Hard) throws him off at next stop |
| Seats | sit → **Doze**: time skip to chosen stop (the trip takes 10 real s, game time advances by the real travel time) |
| Ride live | walk the cars, play cards in the smoking car (poker), visit the dining car (fine dining, Polish) |
| Horse | horse agent: horse travels in the stock car if bought ($0.50) or follows by whistle at arrival |
| Recognition | H.T. conductors roll recognition (6.7); at Tier ≥ 3 conductors carry his photograph (`knows_harrowgate` +0.4) |
| Agency | Trail +10 per H.T. ride; at Tier ≥ 3, each H.T. ride has 20% chance that a snatch team is aboard |
| Hopping freight | free; jump on/off at ≤ 35 km/h; a guard may throw him off; no Trail |

### 14.3 Robbing trains

| Phase | Options |
|---|---|
| Stop | block the track (wagon/logs placed at a `blockable` spline segment, 60 s setup), hold up the engineer (board from horse at ≤ 50 km/h, climb over tender), pull the emergency brake from inside, signal with a lantern at night (stop chance 60%), dynamite the track (stops the train; Tier 4) |
| Loot | passengers (car by car, $2–$40 each + valuables), express/mail car safe (dynamite or the clerk's key via Palaver HARD), bullion on special services |
| Guards | 0 on freight, 2–4 on express, 6–10 on bullion specials; railroad detectives (not Plunkett) fight lethally |
| Report | the train reports at the next station (delay = time to station); robbery is Tier 3 instantly if a guard escapes |
| Cooldown | per line, 3 game days of heightened guards (+2) after a robbery |
| H.T. twist | robbing an H.T. train: gang members on the job −3 Hunch each (nothing says "not a Harrowgate" like robbing one), Agency Trail +20, Dossier +3, and a passenger might recognise him (Hush) |

### 14.4 Driving a train

Allowed when the player takes the cab (robbery, mission, or stealing an idle engine at a yard).

| Control | KB / pad | Rule |
|---|---|---|
| Throttle (regulator) notches 0–6 | W/S / RT/LT | each notch adds tractive force |
| Brake (air) | Space / B (hold) | |
| Reverser | R / Y (only at 0 speed) | |
| Whistle | H / D-pad up | NPCs scatter from tracks |
| Shovel coal | F (hold) / X (hold) | **boiler pressure** 0–100: drops 1/s per throttle notch, +8 per shovel; < 20 = no power |
| Switch junction | ahead-junction prompt Q / RB | |

Physics: 1-D along spline, `a = (F_tractive − F_drag − F_grade − F_brake)/m`. Top speed 80 km/h; curve speed limits from the world spline (`max_speed_kmh`). Exceeding a limit by > 30%: the train "toppling" sequence (scripted tilt, everyone survives in a heap; the cab is now a crime scene). Collisions with scheduled trains are prevented by the dispatcher: an opposing train stops and whistles; you lose.

### 14.5 How the agency uses trains

1. Snatch teams aboard H.T. passenger trains (Tier ≥ 3).
2. Conductors with his photograph.
3. The **Plunkett Special** (Tier 5): an unscheduled train with a capture car that dispatches to the nearest station to his last sighting and deploys a Retrieval Team (arrival time = rail distance / 70 km/h).
4. The capture car itself (section 10).
5. Railroad junctions as trap sites (`junction_waiting_room` trap).

---

## 15. Progression

No XP, no levels, no grind. Three layers.

**[data: `progression.json`]**

### 15.1 Habits (skills by doing)

11 Habits, 3 ranks each. Ranks come from doing the thing a modest number of times. Thresholds are deliberately low (most players hit rank 2 in all relevant Habits by mid-game without trying).

| Habit | Counter | Ranks at | Rank rewards |
|---|---|---|---|
| Hide (health) | damage survived (×100 HP), meals eaten | 5 / 15 / 35 | Health cap +10 / +10 / +10 |
| Lungs (stamina) | sprint km + swim km ×3 | 3 / 10 / 25 | Stamina cap +15 / +15 / +20 |
| Cool Head (Nerve) | focus ability uses (gunplay emits) | 10 / 40 / 100 | Nerve cap +15 / +15 / +20 |
| Brawler | brawls won | 3 / 10 / 25 | Daze dealt +10% / +20% / tackle knocks down 2 |
| Light Fingers | lockpicks, robberies | 5 / 15 / 40 | lockpick −25% time / −50% / till robbery 4 s |
| Trail Sense | animals skinned | 10 / 30 / 70 | pelt floor ★★ / show tracks at 30 m / legendary hint |
| Silver Tongue | Palaver successes, Fibs | 10 / 30 / 80 | Fib plausibility +0.05 / +0.10 / +0.15 |
| Common Touch | rough acts in camp | 10 / 30 / 70 | rough-act daily cap −10 → −14 / −18 / excuse fatigue decays 2× faster |
| Card Sense | parlour games played | 10 / 30 / 80 | one AI tell visible / two / read bluff % |
| Slippery | agency escapes (encounters escaped, captures escaped) | 3 / 8 / 20 | struggle −7 → −9 / −11 / net restraint 1.5 s |
| Old Money Instinct | mansions burgled, gentry Palaver | 3 / 10 / 25 | valuables highlighted in fine houses / safe combination hints / impersonation success +0.15. Note: each rank-up is itself a `taste` slip opportunity (he enjoys it a bit too much) |

Totals: Health 180, Stamina 150, Nerve 150 at all ranks (matches 2.1).

### 15.2 Feats (challenges)

12 activity categories, 38 Feats (3 per category, 5 for the agency). Each rewards something concrete: an outfit piece, a trinket, a Legend unlock, a camp decoration, an excuse. No percentage bars of 100 kills. Full list in `progression.json`.

### 15.3 Unlocks by chapter (story gates)

Shop tiers, Wire Home tiers, Legend availability (2 at Ch2, 4 at Ch3, all at Ch4), camp relocation (Ch3), banks (Ch3), gilded limited (Ch4), Tier caps (9.1), and **region gates** (`progression.json` `chapter_unlocks.region_gates`, gate ids from `world.json`): the Whisperpines open at Ch3, Hollerhorn Ch4, the Scorch Ch5, Mudcat Bayou Ch6, the Gilded Delta Ch7, Hickory Hollows in the epilogue; Big Lonesome and Buttermilk Valley are open from the start (DECISIONS D51).

### 15.4 Regional Standing

Per region −100..+100. +2 per lawful job/help encounter in region, +5 per bounty, −5 per crime sev ≥ 3. Effects: Palaver ±20 (4.2), stable/shop discounts ±5%, regional unique jobs at ≥ 50. Distinct from Decency (global morality) by being local fame/infamy that heals with time (decays toward 0 by 1/game day).

---

## 16. Activities and minigames

**[data: `activities.json`]**. Every activity: enter via a world prompt (table, sign, NPC), leave any time (Esc / B) except mid-hand where leaving forfeits the current stake.

### 16.1 Genre activities (real public-domain games and staples)

| Activity | Rules summary | Systems hooks |
|---|---|---|
| **Five-card draw poker** | Ante ($0.10–$2 by table tier), deal 5, betting round, draw up to 3 (4 if holding an ace), betting round, showdown. Fixed limit (bet = 2 × ante, raise cap 3). 2–5 NPCs. | AI personalities: `tight_passive`, `loose_aggressive`, `rock`, `maniac`, `gentleman` (plays by book; recognises a fellow gentleman: Polish ≥ 60 → recognition roll). Tells: each AI has 1–2 visible tells (Card Sense Habit reveals). Laundering Fresh Notes (7.3). Win hand: Nerve +10. |
| **Five-card stud** | One down, four up; betting after each up card from the second; high up-hand bets first. | same |
| **Faro** | Dealer's box, 52 cards; layout of 13 spade ranks. Players stake on ranks (a copper token = bet to lose). The top card ("soda") is dead. Each turn draws two: first is the banker's card (stakes on that rank lose), second is the player's card (stakes on that rank win 1:1). A pair in one turn: the bank takes half. The last card ("hock") is dead. **Calling the turn**: when 3 cards remain, bet their exact order: pays 4:1 (5:1 if two of them pair). The case-keeper abacus UI shows which ranks are spent. | House edge from splits only, so faro is the best laundering table. Faro dealers never comment on crisp bills. |
| **Dominoes (All Fives / Muggins)** | Double-six set, 2–4 players, draw from the boneyard when blocked. After each play, if the open ends sum to a multiple of 5, score that sum. Hand ends when a player goes out (scores the opponents' pips rounded to nearest 5). Game to 150 (short game 61). | Camp game (with Music & games box upgrade). Members' skill varies; for members with `vice: cards`, deliberately losing a domino hand counts as "let them win" (6.4). |
| **Checkers** | Standard 8×8 draughts: diagonal moves, forced capture, multi-jumps, kings on back rank. | Old-timers on porches; AI depth 1–6 by NPC. Winning too elegantly (a 4-jump) in view of a gang member: Minor `learning` slip opportunity. |
| **Horseshoes** | Two stakes 12 m apart; ringer 3, closest within one shoe-width 1; game to 21. Throw: aim + power arc. | Camp & ranch. Rough act (minor Hunch −1). |
| **Arm wrestling** | Tug gauge centred; player taps in rhythm with a pulse (the "heartbeat") to push; off-beat taps cost stamina; opponent surges every 2–4 s (telegraphed by a grimace). Win when gauge hits the opponent's side. | Wager $0.25–$5. Rough act if won in view of gang (−3). Accessibility: hold-to-push mode. |
| **Fishing** | Cast: hold to charge distance (up to 25 m), release. Bait/lure type × species × time. Bite: float dips, strike within 0.6 s. Fight: tension gauge with a safe band; reel raises tension, letting line out lowers it; fish surges move the band; rod angle (mouse/RS) matches fish direction to tire it faster. Line snaps if tension stays at max 1.2 s. 18 species, 6 legendary. | Sell to butcher; cook (Fed). Squeamish slip on first gutting. A companion activity. |
| **Hunting** | 11.9 | |
| **Bounty hunting** | 11.8 | |
| **Horse racing** | Point-to-point (roads, 2–5 km), circuit (racecourse in Grand Terminus, 1.6 km), steeplechase (Buttermilk Valley, jumps). Entry fee $1–$20, purse 6× entry to the winner, 2× second. Parimutuel betting on NPC races at the racecourse. | Horse agent provides horse performance and riding controls; systems provides race framework (checkpoints, AI racer spline following, results, purses). The racecourse members' paddock is a high-recognition zone. |
| **Cattle driving** | Move a herd (20–80 head, boids: cohesion/separation/flee) from ranch to railhead along a route; keep ≥ 85% of the herd; hazards: rustlers, a river crossing, a storm. Pay $0.50 per head delivered + bonus. | Uses horse controls + a herding action ("haw!" shout, whistle). Lasso: if the gunplay agent owns the lasso as a weapon, systems uses its `lasso_attach` event. |
| **Duels** | Two forms: *street duel* (challenge via Palaver Wry×2 or a drunk_challenge encounter) and *formal duel* (story/encounter: seconds, pistols, paces). Systems frames: 15 paces, a signal (dropped coin, church bell). The draw itself is the gunplay agent's mechanic. Drawing before the signal: `dishonorable_duel` (Decency −5, crowd jeers, opponent fires free). Outcomes: kill (not murder if the duel was public and accepted), disarm (Decency +2, "spare" Feat), humiliate (shoot the hat: +Town Talk). Formal duels have a Habit Check: he knows the code duello too well (Minor). | |
| **Train robbery** | 14.3 | |
| **Stagecoach jobs** | 11.6 | |
| **Treasure maps** | 12 hand-drawn maps (world agent places sites) forming 3 chains of 4. Each map is a sketch of landmarks with a cryptic line; no markers. Rewards $50–$500 and unique trinkets; the final chain prize is the deed to a gold claim (passive $10/game week). | Map item opens a full-screen sketch in the journal. |

### 16.2 Original comic activities (fit the premise)

| Activity | Rules | Why it exists |
|---|---|---|
| **Campfire Yarns** | At the evening fire with ≥ 3 members, tell a tall tale. Player is dealt 5 **yarn cards** from a deck built from his *actual Deed log* (e.g. "The time I robbed the Splinter stagecoach", "The bear", "That bounty who was a mime") plus generic cards. Play 4 in order: **Opening, Trouble, Brag, Punchline**. Each member has tastes (likes action, hates boasting, loves animals) and reacts per card (+/−). Score = Σ reactions × "tellingness" (cards from real deeds ×1.5). Posh cards (from posh deeds: "The opera") are a Minor slip risk. Rewards: G −10 (fair) to −25 (great), listeners Hunch −3..−8, Spirits +5. Once per game night. | Turns the Deed log into comedy; converts the player's adventures into Cover repair. |
| **Spittoon Shot** | Spit at a spittoon 1–4 m away. Aim with mouse/RS, hold to charge, release. No arc preview; wind indoors is zero, outdoors 0–3 m/s shown by a smoke curl. Trick shots: bank off a boot or a wall (×2 score). 5 shots, best total. Saloon bets $0.10–$2. | The roughest possible act: Hunch −3 to each watching member (daily cap applies). Squeamish Habit Check on first attempt. |
| **Return to Sender** | Hogtie an agent (melee R-M5), carry or horse him to any post office, ASK the clerk "parcel post". Postage $0.50 per agent. Agent struggles free after 3 game hours; struggling agents on a horse wriggle (horse agent: spook risk). Reward: Trail −15, Dossier +1, a letter of complaint from the agency in the mail (collectible, escalating outrage, 10 unique letters). Feat at 1/5/10 agents mailed. | Gives a non-lethal, funny, satisfying response to the pursuit system. |
| **Buy Up the Edition** | When a society-page story about him is scheduled (wire home, capture, recognition), the journal warns: "The *Territory Tattler* goes to press tomorrow." On release, 3–5 newsboys (one per nearby town) start routes with stacks (20–60 copies). Find and buy them (Palaver ASK, $0.05/copy; newsboys raise price when they realise: ×4), or bribe the editor before press time ($25, Polish ≥ 40 helps: "As one gentleman to another..."). Success if the camp's copy never arrives (G gain cancelled); partial: G gain scaled by copies remaining. Timer: 2 game days. | Silencing a rumour without murder, as a frantic errand. |
| **Pass for Common** | A gentry dinner where someone suspects he is Cornelius (agency test, Old Friend, story). Six courses; each course offers 3 actions: proper (raises suspicion), common-but-tolerable, outrageous. Two meters: **Suspicion** (host's belief he's Cornelius, starts 70) and **Tolerance** (host's patience, starts 100). Win: Suspicion ≤ 20 with Tolerance > 0. Thrown out early (Tolerance 0) = partial win (Suspicion −30). Each course has one hidden Habit Check. Reward: region Trail −40 and **Dossier doubt**: agency encounters in that region suppressed for 7 game days. | The inverse of the slip system: his breeding is the obstacle he must fake *out of*. |
| **Ghost-Writer** | Townsfolk (and gang members) who can't write ask for a letter. They dictate in fragments; for each line choose 1 of 3 phrasings (plain, flowery, posh). Clients have a taste (a love letter wants flowery; a debt letter wants plain). Pay $0.50–$3 by satisfaction. Writing posh for a gang member: Minor `learning` slip, but they love it (fondness +5). A letter can become a quest hook (story). | Lawful income that tempts posh behaviour; a gentle way to deepen gang bonds. |
| **The Fitting Room Dash** (optional, unlocked after 1st capture) | At any outfitter: "rough up" a fine suit into something wearable in camp: drag it behind the horse, roll in mud, have the camp dog chew it. Creates a `ruined_formal` outfit (class middle, Grime-proof) from formal wear. | Converts the capture penalty (formal wear) into a funny crafting moment. |

---

## 17. Mission framework

Data-driven missions. Story writes them; systems defines the format, the runtime and the medals. **[data: `mission_schema.json` (JSON Schema 2020-12), example: `missions/example_mission.json`]**

### 17.1 Concepts

| Concept | Definition |
|---|---|
| Mission | `{id, meta, cast, requirements, start, stages[], dialogues[], fail_states[], rewards, deltas, embellishments[], replay}` |
| Stage | ordered unit; holds `objectives[]` (all/any/sequence), `on_enter` actions, `on_complete` actions, `triggers[]` |
| Objective | typed goal with params, optional HUD text id, optional/required flag, optional timer |
| Trigger | `{when: <condition>, once: bool, do: [actions]}`; evaluated on the Slow tick and on matching events |
| Condition | string expression in the **Rail DSL** (17.3) |
| Action | `{do: <verb>, ...params}` (17.4) |
| Checkpoint | stage id + snapshot rules; restart restores mission vars, positions of cast, player loadout as at checkpoint |
| Fail state | condition + fail text id; on fail: restart from last checkpoint (no fail screen beyond a 2 s card) |
| Deltas | Cover (`hunch` per member role or `gossip`), Decency, Trail, Dossier, Kitty, cash, Standing; applied on completion, or inline via the `delta` action |
| Embellishments | 3 optional feats per mission ("dime-novel" medals); earning ≥ 2 unlocks the mission's **dime novel cover** in the journal; all 3 gives an outfit/trinket |
| Dialogue | a branching conversation tree (17.6); **every mission has at least one, with at least one player choice** (owner requirement: every mission gets a comedic dialogue tree) |
| Replay | from the journal; replays are sandboxed (no world/economy/Cover changes; only embellishments recorded) |

**Roles, not names.** Missions reference cast by `role` (e.g. `gang_planner`). The story agent binds roles to characters in its own roster file: `cast[].bind` = story character id. The example uses placeholder ids prefixed `story:` that the story agent will replace.

### 17.2 Objective types

`goto` (pos/area/poi, radius_m), `follow` (target, max_dist_m, min_dist_m), `escort`, `ride_with` (keep within n m of cast member while mounted), `talk` (target, tone optional, dialogue_id), `palaver` (target, required tone, outcome), `collect` (item, count), `deliver`, `kill` (targets), `subdue` (targets: knock out or hogtie), `defend` (target, duration_s), `survive` (duration_s), `stealth` (zone, max_detections), `use` (interactable id), `wait` (duration_s or until), `disguise` (outfit_tag), `reflex` (slip_id, must_stifle bool), `minigame` (activity_id, win condition), `dialogue` (dialogue_id, optional required `outcome_flag`), `escape_area` (radius_m), `lose_pursuit` (system: law|agency), `custom` (event name).

### 17.3 Rail DSL (conditions)

Tiny expression language, side-effect-free, compiled once at load.

```
expr      := or
or        := and ( "||" and )*
and       := not ( "&&" not )*
not       := "!" not | cmp
cmp       := sum ( ("=="|"!="|"<"|"<="|">"|">=") sum )?
sum       := prod ( ("+"|"-") prod )*
prod      := atom ( ("*"|"/") atom )*
atom      := number | string | "true" | "false" | path | call | "(" expr ")"
path      := ident ( "." ident )*            e.g. var.guests_robbed, player.hp, cover.gossip
call      := ident "(" args? ")"              e.g. objective_done("serve_soup"), hunch("gang_planner")
```

Built-in reads: `story.chapter`, `player.{hp,stamina,nerve,cash_c,polish,grime,decency,masked,mounted,outfit_class,in_combat}`, `cover.{display,gossip}`, `hunch(role)`, `agency.{tier,trail}`, `law.{tier,bounty_c}`, `var.<name>`, `time.{hour,day}`, `in_area(area_id)`, `dist(a,b)`, `alive(role)`, `detected(role)`, `objective_done(id)`, `stage_is(id)`, `seen_by_gang()`, `event(name)` (true on the tick an event fired), `flag(name)` (mission or global flag set by dialogue), `chose(choice_id, option_id)`, `timer_expired(id)`, `chance(p)` (uses the mission rng stream; deterministic).

### 17.4 Actions

`set_var`, `inc_var`, `spawn` (role, at), `despawn`, `say` (role, line_id: story dialogue hook), `scene` (scene_id: scripted sequence), `objective_add/complete/fail`, `stage_goto`, `checkpoint`, `hud_text`, `music` (cue id), `delta` (cover/decency/trail/...), `slip` (slip_id, severity: forced Habit Check), `agency_encounter` (template id), `law_alert` (tier), `give_item`, `take_item`, `set_outfit`, `timer_start/stop`, `camera` (shot id), `fade`, `fail` (fail id), `complete`, `set_flag` / `clear_flag` (name; `global.` prefix for story-wide flags), `embellish` (id: awards an embellishment), `dialogue` (dialogue_id: starts a dialogue tree; the stage waits until it ends unless `async: true`).

### 17.5 Runtime state machine

```
LOCKED ─requirements met─► AVAILABLE ─start trigger─► ACTIVE(stage i)
ACTIVE: each Slow tick: evaluate fail_states → triggers → objectives
  objective set satisfied → on_complete actions → next stage (auto-checkpoint if stage.checkpoint)
  fail_state true → FAILED_CARD (2 s) → restore checkpoint → ACTIVE
  `complete` action → apply deltas & rewards → COMPLETED (replayable)
Player may ABANDON (pause menu) outside scripted scenes → AVAILABLE (restart from start)
```

Missions flagged `no_agency: true` suppress Pursuit Director spawns; `no_slips: true` suppresses the Slip Director (authored slips still fire).

### 17.6 Dialogue trees

Every mission carries `dialogues[]`. A dialogue is a small graph of nodes; a node either plays lines or offers a **choice**.

| Field | Meaning |
|---|---|
| `id` | unique in the mission |
| `participants` | cast roles involved |
| `entry` | first node id |
| `nodes[]` | `{id, lines[{speaker_role, line_id}], choice?, next?}`; a node with a `choice` ignores `next` |
| `choice` | `{choice_id, prompt_line_id, timer_s (optional; 0 = no timer), default_option, options[2..4]}` |
| option | `{option_id, text_id, tone (warm|wry|hard|cool|ask|posh), requires (DSL, optional), reply[{speaker_role, line_id}], deltas, set_flags[], clear_flags[], next (node id or "end"), reflex (optional slip id: picking this option fires a Habit Check first)}` |
| `deltas` | same shape as mission deltas: `hunch` per role, `gossip`, `decency`, `trail`, `dossier`, `cash_c`, `kitty_c`, `fondness` per role, `polish` |

**Presentation.** Options appear on the **Brim Dial** (4.1): each option sits in the slot of its tone (WARM top, HARD right, COOL bottom, WRY left; ASK in the centre; a POSH option glows gold in the COOL slot). So a tree reads like the rest of Palaver: the player learns tones once. Two options with the same tone are offered as the dial's slot and its centre. HARD options need the 0.4 s dwell. Timed choices show a burning fuse around the dial; on timeout `default_option` is taken (usually the safe or the funniest one).

**Cover inside dialogue.** A POSH option is always the most eloquent line and always risky with gang members listening: it applies its `hunch` deltas, and if `reflex` is set the player gets to try to Stifle it into something rougher. Flags set by options are mission-scoped unless prefixed `global.`; story owns global flag names.

### 17.7 Example

`missions/example_mission.json`: **"Soup to Nuts"**, a Chapter 2-style gang job: Cash and the gang's planner infiltrate an orchard garden party in Buttermilk Valley as hired waiters to lift the guests' jewellery. Demonstrates a branching comedic dialogue tree with Cover and Decency deltas per option, disguise objectives, forced Habit Check slips, a recognition by a guest, an agency Old Friend reaction, branching via triggers, checkpoints, fail states, Cover/Decency deltas and three embellishments. All character and location ids are placeholders the story and world agents bind.

---

## 18. Save system

### 18.1 What is saved

| Domain | Content | Owner of format |
|---|---|---|
| Meta | schema version, build id, slot, timestamp, playtime, chapter, thumbnail (JPEG 320×180 base64) | systems |
| Clock & RNG | `world_time_gm`, world seed, all rng stream counters | systems |
| Player | position, pools, Fed/Rested/Grime/Polish, outfit, satchel, cash_c, fresh_notes_c, Habits counters, Feats | systems |
| Weapons | loadout, ammo, condition, upgrades | gunplay (opaque blob via interface) |
| Horses | owned horses, bonds, genetics, stable locations | horse (opaque blob) |
| Cover | Hunch, floors, G, confidants, bought, legends, excuse uses, slip history (last 12), Known Take ledger | systems |
| Decency / Standing | values, daily diminishing counters | systems |
| Law | per region bounty/masked bounty, tier, search state (only if saving during pursuit is allowed: it is not; see autosave rules), investigations | systems |
| Agency | Trail per region, Dossier, capture_count, ledger marks, sympathiser, letters | systems |
| World state | persistent flags, Town Talk ledgers, shop stock/cooldowns, robbed-target cooldowns, killed unique NPCs, encounter cooldowns, treasure maps found | systems (+ world agent flags) |
| Camp | location, Spirits, Kitty, upgrades, events queue | systems |
| Missions | per mission state, vars, current stage, embellishments | systems |
| Deed log | last 200 deeds (compressed) for Yarns and the Kangaroo Court | systems |
| Story | opaque blob | story |

Other agents provide `serialize(): object` and `deserialize(obj, version)` for their blobs; systems wraps them with `{owner, version, data}`.

### 18.2 Rules

| Rule | Value |
|---|---|
| Slots | 3 manual + 1 quicksave + 5 rolling autosaves + 1 "mission start" per active mission |
| Autosave triggers | mission complete, stage checkpoint, sleep, entering camp, fast travel, every 10 real min of free roam if **safe** |
| Safe = | not in combat, Law Tier 0 in current region, no active agency encounter, not in the capture car, not mid-minigame, on ground |
| Manual save | allowed when safe; saves place the player at the save point; no save during pursuits (prevents save-scumming the comedy out of capture) |
| Capture car | saving disabled; an autosave is taken immediately before capture fade-in so a crash never loses it |
| Versioning | `schema_version` integer; ordered migration functions `migrate_n_to_n1(save)`; never delete a field without a migration; unknown fields preserved |
| Storage | IndexedDB database `off_the_rails`, store `saves` (key `slot_id`), store `meta` (slot list); value = gzip (CompressionStream) of JSON; target < 1.5 MB per save |
| Integrity | SHA-256 of the uncompressed JSON stored in meta; mismatch → offer the previous autosave |
| Export/import | Settings → "Export save" downloads `.otrsave` (gzip JSON); import validates and migrates |
| Server later | same blob, uploaded via `PUT /saves/{slot}` with version + hash; server is authority for multiplayer-relevant fields (section 22) |

---

## 19. HUD and menus

### 19.1 Principles

1. **No minimap.** A top **compass ribbon** carries navigation, so eyes stay on the world (it is a big, pretty, blocky world). Hold **M** briefly (0.4 s) to peek a folded **pocket map** in the lower-left corner; accessibility can pin it permanently.
2. **Fade when irrelevant.** Vitals hide when full and out of combat; Cover tintypes appear only when relevant (6 s after a change, near gang members, in camp, or on a status glance: hold J / hold View).
3. **Every penalty has a visible cause** within 2 s: witness dots, a tintype eye opening, a monocle tick, a running-reporter icon.
4. **World-anchored prompts.** Interaction prompts float beside the object/NPC as a small paper tag, not in a screen corner. Glyphs swap to keyboard or gamepad icons with the last device used.
5. Palette: sepia paper, ink black, brass, one accent red for danger. Blocky, chunky widgets (match the toy look), large hit areas.
6. **Built in HTML and CSS over the 3D canvas**: text stays crisp, screen readers and browser zoom work, and screens are testable with Playwright screenshots. Only world-anchored markers (prompts tags, names, objective pins) are positioned from 3D. Every screen works with a gamepad alone and closes with B or Esc. Mouse look uses Pointer Lock; controllers the Gamepad API.

### 19.2 Third-person layout

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│  ┌──────────────────────── COMPASS RIBBON ────────────────────────┐  (◉) ▪▪▫▫▫  [$35]│
│  │ ·SW···|···W···|···NW··◆··|···N···|···NE··✚··|···E··· ┊┊search┊┊ │ monocle tier poster│
│  └─────────────────────────── 340 m ◆ Adequate ───────────────────┘                   │
│                                                                 ┌───────────────────┐ │
│                                                                 │ ▣ ▣ ▣ ▣ ▣  tintype│ │
│                                                                 │ ◡ ◡ ◠ ◉ ◡  eyes   │ │
│                                                                 │ collar: ▤ starchy │ │
│                                                                 └───────────────────┘ │
│                                                                                        │
│                                          +                                             │
│                               ┌──────────────────┐                                     │
│                               │ E  Palaver  (hold)│  ← world-anchored tag next to NPC  │
│                               └──────────────────┘                                     │
│                                                                                        │
│  ┌─ VITALS ────────────┐                                         ┌── WEAPON ─────────┐ │
│  │ ♥ ██████████░░  HP  │   hat: ◐ (Decency)                      │ ▬▬╦═  [gunplay    │ │
│  │ ≈ ████████████  ST  │   Fed ● Rested ●                        │  owns contents]   │ │
│  │ ✦ █████░░░░░░░  NV  │   Snare rope wraps this box when >0     │  6 / 42           │ │
│  └─────────────────────┘                                         └───────────────────┘ │
│  subtitles / barks band (bottom centre, 2 lines max)                                   │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

Elements:

| Element | Shows | Visible when |
|---|---|---|
| Compass ribbon | bearing, mission pin ◆, custom waypoint ✚, nearby POIs, gang members (small hats), reporting witnesses (red running figure), law search arc (dotted), shadowing agents if spotted (monocle glint) | always (option: fade on foot when idle) |
| Monocle (◉) + tier rivets | region Trail as lens fill; Tier 1–5 rivets | Trail > 0 or Tier change |
| Poster [$35] | region bounty, Response Tier as 0–4 tin stars, tier name ("Hue and Cry"), Decency doodle (5.5); ghost silhouette of the last known position on the compass | bounty > 0 or tier > 0 |
| Tintype row | gang members within 25 m (or all, in camp); eye: closed/half/open/squint/wide = 5 Hunch bands; confidant has a small ribbon; a "+" spark when Hunch rises | per principle 2 |
| Collar | Polish (limp → starched) | with tintypes |
| Vitals | three bars; tonics/foods show regen ceiling as a notch on HP | damage, spending, or status glance |
| Hat (Decency) | 7-step shading | on change, status glance |
| Fed / Rested pips | buff dots | status glance |
| Weapon panel | gunplay agent owns content; systems reserves the bottom-right 320×120 px region | weapon drawn |
| Habit Check card | top centre (6.5.2) | slip |
| Fib choices | three paper slips bottom centre with D-pad / 1-2-3 glyphs | Fib window |
| Brim Dial | around reticle | Palaver held |

### 19.3 First-person variant

```
┌──────────────────────────────────────────────────────────────────────────────┐
│        ···W···|···NW··◆··|···N···|···NE···   (thinner ribbon, 60% width)       │
│                                                                    ▣ ▣ ◉ ▣    │
│                                                                                │
│                                      ·          ← reticle dot (gunplay owns)   │
│                                   [E] Palaver   ← prompt anchored under reticle│
│                                                                                │
│                                                                                │
│      (hands / weapon viewmodel: gunplay)                                       │
│  ♥▮▮▮▮▯ ≈▮▮▮▮▮ ✦▮▮▯▯▯   ◐                                    6 / 42          │
└──────────────────────────────────────────────────────────────────────────────┘
```

Differences: compact single-line vitals, prompts anchored to reticle (not the NPC), compass 60% width, tintypes as a 4-up mini row. Pocket map and Habit Check card identical.

### 19.4 Pause map

```
┌────────────────────────────────────────────────────────────────────────────┐
│ MAP   Journal   Satchel   Horse   Pedigree   Settings          [Q] ◄ ► [E] │
├───────────────────────────────────────────────────────────┬────────────────┤
│                                                           │ LEGEND         │
│      (sepia paper map; regions shaded; roads, rails,      │ ◆ Job          │
│       towns; fog until visited; hand-lettered names)      │ ✚ Waypoint     │
│                                                           │ ⌂ Camp         │
│   Region tooltip on hover:                                │ ☗ Post office  │
│   ┌─────────────────────────────┐                         │ ━ Rail line    │
│   │ BIG LONESOME                │                         │ ◉ Trail level  │
│   │ Bounty $35  · Hue and Cry   │                         │ ┄ Search area  │
│   │ Trail ◉◉◉○○ (agency busy)   │                         ├────────────────┤
│   │ Standing +22                │                         │ FILTERS        │
│   └─────────────────────────────┘                         │ [x] shops      │
│                                                           │ [x] trains*    │
│                                                           │ [ ] activities │
├───────────────────────────────────────────────────────────┴────────────────┤
│ [LMB] waypoint   [RMB] info   [F] fast travel (camp map table)   [Tab] zoom│
└────────────────────────────────────────────────────────────────────────────┘
```
*Trains filter shows next departures at stations (timetable tooltip).

### 19.5 Journal

Tabs: **Jobs** (active/available/complete missions, objectives), **Ledger** (cash, Fresh Notes, Known Take, Kitty, dues due, fortune drawn "and rising"), **The Gang** (tintype per member with Hunch band in words only, never numbers by default; confidants; bought; legends active and proof status; excuses with a fatigue indicator "they've heard that one"), **Character** (Decency, Standing per region, Habits, Feats), **Dime Novels** (mission covers and embellishments), **Letters** (agency complaints, family letters), **Maps** (treasure maps). Numbers for Hunch/Polish are available under an accessibility toggle "Show exact values".

### 19.6 Satchel

```
┌────────────────────────────────────────────────────────────────┐
│ SATCHEL   Consumables | Valuables | Pelts | Documents | Keepsakes│
├────────────────────────────────────────────────────────────────┤
│ ▣ Coffee ×4   ▣ Tonic ×2   ▣ Jerky ×6   ▣ Cigar ×3   ▢ ▢        │
│                                                                │
│ Selected: Heirloom repeater watch (Keepsake)                   │
│  "Tells the time to the second. Engraved C.P.H. IV."           │
│  [F] glance (+15 Nerve, risky)   [G] stash at next stash point │
│  ⚠ Carried items can be found in a satchel search              │
├────────────────────────────────────────────────────────────────┤
│ Cash $42.17   Fresh H.T. Notes $500.00 ⚠   Quick slots: 7 8 9  │
└────────────────────────────────────────────────────────────────┘
```

### 19.7 Horse panel and Pedigree book hooks

Systems provides two empty framed pages in the pause menu tabs ("Horse", "Pedigree") with a standard header and tab navigation. The horse agent renders inside the frame via `ui.registerPanel("horse", component)` and `ui.registerPanel("pedigree", component)`. Hotkeys: K (Horse) and N (Pedigree) on keyboard; pad: via pause menu tabs (LB/RB).

### 19.8 Settings

Tabs: Controls (full rebinding, per device; hold/toggle choices), Camera (FOV 60–100 FP, TP distance, shoulder, head bob), Display (resolution scale, view distance, NPC density 24/48/72), Audio, HUD (each element on/auto/off; pocket map pinned; exact values), Gameplay (difficulty sliders 21.2), Accessibility (21.1), Saves (export/import).

---

## 20. Controls: the master map

**[data: `controls.json`]**. Owners: **S** = systems, **G** = reserved for gunplay agent, **H** = reserved for horse agent. Reserved bindings are proposals; the owning agent may change them only to keys that are free in this table, or must raise a conflict with the coordinator.

### 20.1 The map (mirrors `controls.json`; the JSON wins if they ever differ)

Settled 2026-12-12 across gunplay, horses and systems (DECISIONS D16, D17). Gunplay's Draw Points own the D-pad and keys 1–7; systems' pocket items moved to 8 9 0 and, on the pad, to a pocket wheel on LB hold with no weapon drawn. Tap/hold splits are deliberate: tap is harmless, hold 0.4 s is consequential (20.4).

| Action id | Keyboard + mouse | Gamepad | Owner | Context |
|---|---|---|---|---|
| `move` | W A S D | LS | S | on_foot |
| `look` | Mouse | RS | S | on_foot |
| `sprint` | LeftShift (hold; toggle option) | L3 tap (toggle; option: hold A) | S | on_foot |
| `walk_toggle` | CapsLock | L3 double-click | S | on_foot |
| `jump_vault_climb` | Space | A | S | on_foot |
| `crouch_slide_dive_under` | C | B | S | on_foot |
| `dive_roll` | LeftAlt + direction | B double-tap + direction | S | on_foot |
| `take_cover` | Q | RB tap | S | on_foot |
| `palaver` | E (hold = Brim Dial, tap = ASK) | RB hold 0.25 s | S | on_foot |
| `use_mount` | F | Y | S+H | on_foot |
| `grapple_hogtie` | G (hold 0.4 s on a downed NPC = hogtie) | RB (melee lock-on) | S | melee |
| `melee_punch_guard` | LMB / RMB (fists) | RT / LT (fists) | S | melee |
| `bandana` | T | pocket wheel (LB hold, no weapon drawn) | S | on_foot |
| `emote_wheel` | U hold | pocket wheel (LB hold, no weapon drawn) | S | on_foot |
| `lantern` | L | pocket wheel (LB hold, no weapon drawn) | S | on_foot |
| `binoculars` | B | pocket wheel (LB hold, no weapon drawn) | S | on_foot |
| `camera_toggle` | V | R3 hold 0.5 s | S | on_foot |
| `shoulder_swap` | Y | R3 tap | S | on_foot |
| `quick_items` | 8 9 0 | pocket wheel (LB hold, no weapon drawn) | S | on_foot |
| `fire` | LMB | RT | G | on_foot |
| `aim` | RMB | LT | G | on_foot |
| `reload` | R | X | G | on_foot |
| `holster` | X (hold 1 s = hands up) | tap the drawn weapon's Draw Point again; hands up = hold B 1 s while holstered | G | on_foot |
| `weapon_wheel` | Tab: tap = last weapon, hold = Draw Points glance | - | G | on_foot |
| `weapon_slots` | Draw Points: 1/2 sidearms, 3/4 long guns, 5 throwables, 6 melee, 7 lasso; MouseWheel cycles (not aiming, on foot) | Draw Points: D-pad Right sidearms (hold 0.3 s dual), Up long guns (hold 0.3 s melee), Left throwables (hold 0.3 s lasso) | G | on_foot |
| `focus_ability` | Z | L3+R3 | G | on_foot |
| `alt_fire` | Mouse3 (middle) | LB (weapon drawn) | G | on_foot |
| `alt_reload_ammo_type` | R hold 0.4 s | X hold 0.4 s | G | on_foot |
| `quick_melee` | G tap (weapon drawn) | RB tap (weapon drawn, enemy within 2 m) | G | on_foot |
| `steady_breath` | LeftShift (while aiming) | L3 (while aiming) | G | aiming |
| `zero_up_down` | MouseWheel (while aiming) | D-pad Up / Down (while aiming) | G | aiming |
| `manual_cock` | Mouse4 (optional mode) | LB (optional mode; alt-fire moves to RB while aiming) | G | on_foot |
| `pocket_wheel` | - | LB hold 0.3 s (no weapon drawn) | S | on_foot |
| `mounted_gait_wheel` | MouseWheel (not aiming) | LS magnitude | H | mounted |
| `mounted_cruise` | C toggle (double-tap W also) | L3 (not aiming) | H | mounted |
| `mounted_sidestep` | LeftAlt + A / D (halt or walk) | D-pad Left / Right (halt or walk, no weapon drawn) | H | mounted |
| `mounted_calm_pat` | F hold = calm; G tap = pat | D-pad Down: hold = calm, tap = pat | H | mounted |
| `mounted_cinematic_travel` | V hold 1 s (needs waypoint) | Y hold 1 s | H | mounted |
| `mounted_dismount` | F tap | Y tap | H | mounted |
| `horse_menu` | F hold 0.4 s on own horse | Y hold 0.4 s on own horse | H | on_foot |
| `horse_whistle` | H (hold 0.5 s = follow me) | D-pad Down tap (hold 0.5 s = follow me) | H | on_foot |
| `horse_panel` | K | pause menu tab | H | on_foot |
| `pedigree_book` | N | pause menu tab | H | on_foot |
| `map` | M (hold 0.4 s = pocket map) | View tap | S | any |
| `journal` | J (hold = status glance) | View hold | S | any |
| `satchel` | I | pause menu tab | S | any |
| `pause` | Esc | Menu | S | any |
| `reflex_stifle` | Space hold | A hold | S | modal_reflex |
| `reflex_indulge` | F tap | Y tap | S | modal_reflex |
| `fib_choice` | 1 / 2 / 3 | D-pad Left / Up / Right | S | modal_fib |
| `struggle` | A / D alternate (or hold option) | LS left/right alternate | S | restrained |
| `mounted_pace_steer` | W/S, A/D | LS | H | mounted |
| `mounted_spur` | LeftShift tap = gait up, hold 0.3 s while galloping = push | A tap = gait up, hold 0.3 s = push | H | mounted |
| `mounted_jump` | Space (also Hold On in the tell window) | RB tap (also Hold On in the tell window) | H | mounted |
| `mounted_brake` | S (tap = gait down, hold = brake, hold at halt = reverse) | B hold (at halt = reverse) | H | mounted |
| `train_throttle` | W / S | RT / LT | S | train_cab |
| `train_brake` | Space hold | B hold | S | train_cab |
| `train_reverser` | R | Y | S | train_cab |
| `train_whistle` | H | D-pad Up | S | train_cab |
| `train_shovel` | F hold | X hold | S | train_cab |
| `train_junction` | Q | RB | S | train_cab |

**Browser-reserved, never bound:** Ctrl+W / Ctrl+T / Ctrl+N / Ctrl+Tab (cannot be blocked outside fullscreen keyboard lock), F5, F11, F12, Alt+F4, Ctrl+L. **Left Ctrl is unbound by default** because Ctrl+W while moving forward closes the tab (the horse doc's Ctrl gait-down was removed for this reason). Quicksave lives in the pause menu, not on F-keys. Alt: call `preventDefault` on keydown/keyup to stop the Firefox menu bar.

### 20.2 Other docs

`design/gunplay.md` Appendix 1 and `design/horses.md` b.9 now quote this map; neither proposes bindings of its own.

### 20.3 Menus (both devices)

Navigate: WASD/arrows/LS/D-pad. Confirm: Enter/Space/LMB/A. Back: Esc/Backspace/B. Tabs: Q/E or LB/RB. Secondary action: F / X. Details: RMB / Y.

### 20.4 Context priority (one key, many meanings)

Prompt rules (all interactables):

1. **Tap is for harmless acts**: talk, pick up, open, mount.
2. **Hold 0.4 s is for consequential acts**: rob, hogtie, loot a body, steal a horse, pull a coupling pin. A ring fills during the hold; releasing early does nothing and costs nothing.
3. **Hostile acts never share a quick input with greeting** (Palaver HARD needs a 0.4 s dwell, 4.1).
4. **Targeting**: a prompt shows only for objects within 2.5 m and within 25° of the camera centre (NPCs for Palaver: 8 m, 25°). A target sticks for 0.3 s to stop flicker between two objects.
5. **Suppression**: while sprinting only the mount prompt shows; in combat only pick-up and revive.
6. **Limit**: never more than two prompts on screen.

Priority for F / Y: (1) active modal prompt, (2) mount if a rideable horse is within 2 m and in the 60° front cone, (3) the highest-priority interactable in the 25° cone within 2.5 m (mission interactables > NPC-specific actions > items > doors), (4) nothing. For RB on pad: brawl lock-on → grapple; tap → cover if cover within 2.5 m; hold → Brim Dial if an NPC is within 8 m in cone.

### 20.5 Flagged likely conflicts

All eight are settled; `controls.json` `conflicts[].resolution` records each, plus C9–C11 (the gunplay, horse and D-pad clashes found during reconciliation).

| # | Conflict | Proposal |
|---|---|---|
| C1 | Gunplay may want a combat dodge on Alt / B double-tap | gunplay owns the dodge's combat properties; systems keeps movement spec; one input |
| C2 | Focus ability binding | reserved Z + Mouse3 / L3+R3; gunplay confirms |
| C3 | "Steady aim / hold breath" wants Ctrl | use Shift while aiming (sprint is cancelled by aiming anyway); Ctrl is unsafe in browsers |
| C4 | Lasso owner unclear (weapon? horse tool?) | coordinator decides; systems needs a `lasso_attach(target)` event either way (cattle, hogtie delivery, agency Roper) |
| C5 | Mount vs Use on F/Y | priority rule 20.4; horse agent may add a hold-to-lead variant |
| C6 | Surrender shares the holster input (hold 1 s) | gunplay must not bind a different action to holding holster; tap stays holster |
| C7 | Weapon slots 1–3 vs Fib choices 1–3 | Fib is a modal layer; weapon switching is suspended for the 4 s window (no combat during slips) |
| C8 | Gunplay may want B for crouch-in-cover/peek | cover sub-controls belong to gunplay while in cover state; B exits cover on pad if gunplay agrees |

---

## 21. Accessibility and difficulty

### 21.1 Accessibility options

| Option | Effect |
|---|---|
| One-press Habit Check / Auto-Stifle | 6.5.2 |
| Relaxed timers | all prompt windows ×1.5 (Habit Check, Fib, Hush, surrender) |
| Hold instead of mash | Struggle, arm wrestling, shovel coal, uncouple |
| Toggle instead of hold | sprint, aim, crouch, Brim Dial (opens on tap, closes on choose) |
| Pocket map pinned | permanent minimap-style corner map |
| Exact values | numbers for Hunch, Polish, Trail, Decency |
| Subtitles | size S/M/L/XL, speaker names, background opacity, sound captions ("[gunshot, east]") |
| Colour-blind palettes | danger red → orange/blue; tintype eyes use shapes, not colour |
| Reduce motion | no camera shake, no Drowsy blur, no input-lag simulation |
| Auto-vault / auto-climb | |
| Aim assist | gunplay agent's options; systems exposes the slider location |
| Text-to-speech for menus and Habit Check cards | via Web Speech API |
| Game speed in minigames | 75% option for fishing, arm wrestling, Spittoon Shot |
| Screen reader friendly menus | DOM-based HUD and menus with ARIA labels |
| Text size | 100–200% for all HUD and menu text |
| Sound visualiser | gunfire, spur jingles, agency whistles and barks shown as direction arcs |
| Directional subtitles | speaker name plus an arrow for off-screen barks |
| Effects sliders | separate camera shake, flash, smoke density (smoke opacity floor 40%) |
| Prompt cues | Habit Check, Struggle and minigame beats as visual, haptic or both |
| One-handed preset | gamepad layout on one side; Habit Check and Struggle become holds |

### 21.2 Difficulty

Assists are individual toggles and sliders; presets only set defaults. No assist plays the game for you. Presets: **Greenhorn**, **Hand** (default), **Old Hand**, **Purist** (ids `greenhorn`, `hand`, `old_hand`, `purist`). These are the only difficulty names in the game (DECISIONS D8): gunplay's and AI's tables use them; `data/ai/difficulty.json` keeps legacy ids and maps by `systems_preset_id`.

| Slider | Greenhorn | Hand | Old Hand | Purist | Affects |
|---|---|---|---|---|---|
| Combat: NPC damage ×, Gilded Hour world scale, default aim-assist preset | 0.35, 0.30, Relaxed | 0.50, 0.40, Standard | 0.75, 0.55, Precision | 1.00, 0.70, Off | gunplay K.3; AI tokens and hit spacing in `data/ai/difficulty.json` |
| Health regeneration | 20 HP/s after 4 s | 15 HP/s after 5 s | 10 HP/s after 6 s | none; tonics, food and sleep only | 2.1 |
| Gossip (Cover) | 0.5 | 1.0 | 1.4 | 1.4 | slip rate; Hunch gains ×0.6 / 1.0 / 1.25 / 1.25 |
| Pursuit (Agency) | 0.6 | 1.0 | 1.4 | 1.4 | encounter chance; Snare gain ×0.8 / 1.0 / 1.15 / 1.15 |
| Law | 0.7 | 1.0 | 1.3 | 1.3 | report speed, responder count |
| Economy | 1.25 | 1.0 | 0.85 | 0.85 | income multiplier |
| Survival | off (Fed ceiling always 100%) | on | on, Fed decay ×1.3 | on, Fed decay ×1.3 | 2.2 |

No achievement/Feat is locked by difficulty.

---

## 22. Multiplayer-readiness (not designed; constraints only)

Keep the following deterministic or server-authoritative so multiplayer remains possible:

| Must be | What |
|---|---|
| Pure, deterministic functions (no rendering imports, seeded RNG streams, integer money) | Deed pipeline consumers, Decency, Cover math, Law tiers/bounties, Agency Trail/Dossier/encounter rolls, economy prices, loot rolls, encounter selection, train timetables (`f(time)`), NPC schedule reconstruction, minigame shuffles and AI (poker deck order from `rng("minigame:poker", table, hand)`), capture-car generation, mission DSL evaluation |
| Server-authoritative later | `world_time_gm`, cash/Fresh Notes/Kitty, bounties, inventory grants, shop stock and robbery cooldowns, train positions, persistent world flags, Town Talk ledgers, mission completion and rewards, save blobs |
| Per-player (never shared) | Cover/Hunch, Legends, Polish, Agency Dossier (each player is their own runaway heir; design decision for later), Decency |
| Client-only | camera, HUD, Habit Check gauge animation (the *result* of a Habit Check is sent as an input event), local time-slow in Brim Dial (must be disabled in multiplayer), Doze time skip (becomes a vote or is disabled) |
| Systems that would break and need redesign | time skip (sleep, jail, capture travel), slow-motion (gunplay), pause. Flag them now; do not build them in ways that assume a single clock owner beyond the `Clock` service interface |

All gameplay mutations go through command objects (`{cmd, args, tick}`) applied by a `SimHost`; in single-player the SimHost is local. This is the only architectural requirement imposed now.

---

## 23. Master tunables table

The most important knobs, where they live, and what they do. JSON path is `file → key path`.

| # | Tunable | Value | Unit | JSON | Section |
|---|---|---|---|---|---|
| 1 | Game minutes per real second | 0.5 | gm/s | (engine clock constant) | 1.1 |
| 2 | Sim tick | 60 | Hz | (engine) | 1.2 |
| 3 | Sight range day / night / lit | 45 / 15 / 30 | m | law → perception | 1.5 |
| 4 | Awareness fill at 5 m / edge | 60 / 10 | pts/s | law → perception | 1.5 |
| 5 | Recognition face time; distance day/night | 1.0; 12 / 6 | s; m | law → perception.recognition | 1.5 |
| 6 | Bandana / full mask recognition multiplier | 3 / 6 | × | law → perception.recognition.cover_mult | 1.5 |
| 7 | Health base / max; regen (Hand) | 150 / 180; 15 after 5 | HP; HP/s, s | player → pools, health_regen_by_difficulty | 2.1 |
| 8 | Sprint cost / stamina regen / delay | 10 / 20 / 1.0 | ST/s, ST/s, s | player → stamina | 2.1 |
| 9 | Walk / jog / run / sprint | 1.5 / 3.5 / 5.0 / 7.0 | m/s | player → locomotion.modes | 2.3.1 |
| 10 | Input buffer | 0.2 | s | player → cancel_windows.buffer_s | 2.3.2 |
| 11 | Jump height; rise / fall gravity | 1.25; 25 / 32 | m; m/s² | player → jump | 2.3.3 |
| 12 | Coyote / jump buffer | 0.12 / 0.15 | s | player → jump | 2.3.3 |
| 13 | Vault / climb heights | 0.5–1.2 / 1.2–2.2 | m | player → mantle | 2.3.4 |
| 14 | Fall damage points | 4→0, 6→13%, 8→35%, 10→65%, 12→100% | m → %HP | player → fall.points | 2.6 |
| 15 | Fed decay | 8 | /game h | player → fed | 2.2 |
| 16 | Palaver dial hold / HARD dwell | 0.25 / 0.4 | s | honor → interaction | 4.1 |
| 17 | Decency start / range | 5 / −100..100 | pts | honor | 5.2 |
| 18 | Decency → legal shop price | −0.1% per point | | honor → effects | 5.4 |
| 19 | Cover display weights | 0.6 max + 0.4 mean | | cover → cover_display | 6.10 |
| 20 | Hunch per-deed cap | 35 | pts | cover → hunch | 6.2 |
| 21 | Hunch daily decay | 2 | pts/day | cover → hunch | 6.2 |
| 22 | Residue floors | +5 at 25/50/75; cap 20 (35 hard) | pts | cover → hunch | 6.2 |
| 23 | Gossip diffusion | 0.03 × G × (0.5 + gossip) | /game h | cover → gossip | 6.2 |
| 24 | Slip base rate | 1 per 25 | real min | cover → slip_director | 6.5.1 |
| 25 | Slip cooldown / max per day | 8 / 4 | real min / per game day | cover → slip_director | 6.5.1 |
| 26 | Target mean Hunch by chapter | 30, 36, 42, 48, 55, 55, 55 | pts | cover → slip_director | 6.5.1 |
| 27 | Habit Check window / success time below line | 3.0 / 1.8 | s | cover → reflex | 6.5.2 |
| 28 | Fib window / fatigue base | 4.0 / 0.6^n | s | cover → fib | 6.5.3 |
| 29 | Polish slip multiplier | 0.5 + Polish/50 | × | cover → slip_director | 6.6 |
| 30 | Max confidants | 3 | | cover → squint | 6.9 |
| 31 | Wire Home amounts | $100 / $500 / $2,000 | | cover → family_purse.wire_home | 7.1 |
| 32 | Wire Home Trail | 30 / 50 / 80 | pts | cover → family_purse | 7.1 |
| 33 | Fence washing rate | 75% | | cover → family_purse.fresh_notes | 7.3 |
| 34 | Search radius by Tier | 60 / 150 / 300 / 500 | m | law → tiers | 8.3 |
| 35 | Escape time by Tier | 20 / 45 / 90 / 150 | s | law → tiers | 8.3 |
| 36 | Responder min spawn distance | 120 | m | law → spawn | 8.3 |
| 37 | Bounty daily growth / cap | 3% / ×1.5 | | law → growth | 8.1 |
| 38 | Bounty hunters min bounty / gap / per hour | $100 / 12 min / 3 | | law → bounty_hunters | 8.6 |
| 39 | Trail decay | 12 | pts/game day | agency → trail | 9.1 |
| 40 | Dossier tier thresholds | 0 / 20 / 50 / 100 / 170 | pts | agency → dossier | 9.1 |
| 41 | Agency encounter base chance by Tier | 0.10–0.26 per 90 s | | agency → director | 9.6 |
| 42 | Agency min gap by Tier | 14 / 11 / 9 / 7 / 6 | real min | agency → director | 9.6 |
| 43 | Net Snare / restrain | 60 / 2.5 | pts / s | agency → archetypes | 9.4 |
| 44 | Snare decay / struggle per alternation | 15/s / −7 | pts | agency → snare | 9.5 |
| 45 | Capture car time to arrival | 9–15 | real min | agency → capture | 10.2 |
| 46 | Capture agents | 2 + ⌊Tier/2⌋ + ⌊captures/2⌋, max 7 | | agency → capture | 10.2 |
| 47 | C.O.D. weapon fee | 10% of value | | agency → capture.losses | 10.6 |
| 48 | Witnessed capture Hunch | +25 flat | pts | agency → capture.cover_costs | 10.7 |
| 49 | Price region multipliers | 0.90–1.20 | × | economy → region_mult | 11.2 |
| 50 | Money curve wallet targets | $70 / $290 / $550 / $800 / $1,100 / $1,300 / $1,720 | | economy → money_curve | 11.5 |
| 51 | Gang split | 40 / 30 / 30 | % | economy → robbery.gang_split | 11.6 |
| 52 | Camp upgrade total | ≈ $2,800 | | economy → camp.upgrades | 12.3 |
| 53 | Dues | 10% of Known Take per week | | economy → camp.dues | 12.2 |
| 54 | Encounter base chance road / wild / town | 0.22 / 0.12 / 0.15 | per check | encounters → rules | 13.1 |
| 55 | Train cadence main line | 8–12 | real min | economy → trains | 14.1 |
| 56 | Train ticket | $0.02/km (min $0.25) | | economy → trains | 14.2 |
| 57 | Habit pool caps | HP 180 / ST 150 / NV 150 | | progression | 15.1 |
| 58 | Autosave interval | 10 | real min | save | 18.2 |
| 59 | Prompt range / cone / sticky | 2.5 / 25 / 0.3 | m / ° / s | controls → prompt_rules | 20.4 |
| 60 | Difficulty Gossip / Pursuit / Law / Economy | see 21.2 | × | (settings) | 21.2 |

---

## 24. Data schemas

Every file in `data/systems/` starts with `{schema_version: 1, file, owner: "systems", doc: "design/systems.md"}`. Money fields end in `_c` (integer cents). Durations end in `_s`, `_real_min`, `_game_h`, `_game_days`. Distances `_m`, speeds `_mps`/`_kmh`. IDs are `snake_case` and never renamed once shipped.

| File | Top-level keys | Notes |
|---|---|---|
| `player.json` | `pools{health,stamina,nerve}{base,max}`, `health_regen_by_difficulty{preset}{hp_per_s,delay_s}`, `stamina{…}`, `nerve{…}`, `fed{decay_per_game_h, ceiling[{min,frac}], meals{}}`, `rested`, `grime`, `weather`, `locomotion{modes[{id,speed_mps,accel_s,stop_s,turn_dps}], reversal, slopes}`, `cancel_windows{buffer_s, actions{id:[commit_s,full_s]}}`, `jump`, `mantle`, `slide`, `cover`, `dive_roll`, `water[{max_depth_m,state,weapons}]`, `camera_on_foot`, `fall{points[[h_m,frac]], roll_window_s, roll_bonus_m}`, `death`, `melee` | `turn_dps: -1` = camera-locked |
| `npc.json` | `lod[{id,max_m}]`, `needs{need: rate}`, `archetype_fields[]`, `schedule_templates[]`, `example_schedule{blocks[{from_h,to_h,activity,place_tag}]}`, `reaction`, `town_talk` | rosters come from world/story |
| `honor.json` | `bands[{id,name,min,max}]`, `deeds{id:{delta | delta_per_500c, daily_cap, witness_scaled, …}}`, `witness_scaling`, `diminishing`, `effects`, `interaction{tones, disposition.weights, disposition_bands, tone_table{tone:{band:outcome_id}}}` | Decency + Palaver |
| `cover.json` | `member_defaults`, `member_trait_ranges`, `hunch`, `gossip`, `cover_display{bands}`, `member_bands[]`, `severity_mult`, `categories{id:{base}}`, `money_rules`, `lower_sources`, `slip_director`, `reflex`, `fib`, `excuses[{id,text,plausibility{category:0..1},requires_legend}]`, `slips[{id,category,tier,contexts[],urge_text,indulge_reward}]`, `polish`, `recognition`, `legends{list[{id,mitigation{},proof_event,contradiction_event}]}`, `squint`, `unmasking`, `family_purse{wire_home,signet_credit,fresh_notes,family_lawyers}`, `story_hooks[]`, `ending_inputs[]` | story supplies per-member traits with the same keys as `member_defaults` |
| `law.json` | `perception{…, states[], recognition{cover_mult{}}, witness_weight}`, `crimes[{id,bounty_c,tier_added,needs_witness,decency}]`, `accidents`, `growth`, `reporting{stop_methods{}}`, `tiers[{tier,id,search_radius_m,escape_s,alive_cap}]`, `spawn`, `surrender`, `description`, `regions[{id,response_s,tier_cap,quirk}]`, `bounty_hunters{tiers[]}`, `clearing`, `jail`, `death_while_wanted`, `decency_band_mults[{band,report_speed,new_bounty,stop_bonus_pts,poster}]` | region ids must match the world agent's |
| `agency.json` | `trail`, `dossier{tiers[], chapter_floor_cap{ch:[floor,cap]}}`, `heat_sources{}`, `reducers{}`, `director{tier_base[5], min_gap_real_min[5], context_weights{}}`, `archetypes[{id,tier_min,tool,…}]`, `nonlethal_rules`, `snare`, `talk_options`, `traps[{id,tell,springs,gates}]`, `capture{routes[], complications[], car_modules[], losses{}, cover_costs{}, escalation{}}` | |
| `economy.json` | `price_index[{id,price_c | [min,max],note}]`, `price_formula`, `region_mult{}`, `shops[{id,where,sells,buys,robbable,signet_eligible}]`, `item_interface_fields[]`, `income_*`, `sinks_lifetime_c`, `money_curve[{chapter,hours,earned_c,spent_c,wallet_end_c}]`, `robbery{store,stagecoach,bank_small,mansion,gang_split}`, `satchel`, `bounty_hunting`, `hunting`, `camp{spirits,dues,upgrades[{id,tiers_c[]}],chores[],events[],move}`, `trains{…}` | other agents' item prices must sit inside `price_index` bands |
| `encounters.json` | `rules{}`, `templates[{n,id,name,regions[],place,time,gates{},setup,outcomes{choice:{effects}}}]` | 40 templates |
| `progression.json` | `habits[{id,counter,ranks_at[3],rewards[3]}]`, `pool_caps_at_full_ranks`, `feats[{category,id,reward}]`, `chapter_unlocks`, `regional_standing` | |
| `activities.json` | `activities[{id,kind,rules?, …params}]` | |
| `controls.json` | `owners`, `bindings[{action,kbm,pad,owner,context,note?}]`, `browser_reserved_never_bind[]`, `unbound_by_default[]`, `prompt_rules{}`, `context_priority_use[]`, `pad_rb_priority[]`, `conflicts[{id,what,proposal}]`, `options` | |
| `save.json` | `slots`, `autosave_triggers[]`, `safe_requires[]`, `storage`, `blob_wrapper`, `server_later` | |
| `mission_schema.json` | JSON Schema 2020-12 for missions (below) | validated with a real validator |
| `missions/*.json` | one mission per file, validated against `mission_schema.json` | |

### 24.1 Mission schema (summary of `mission_schema.json`)

```
Mission {
  schema_version: 1, id: "mission_<snake>",
  meta { title_id, chapter, type: story|gang_job|stranger|systemic|capture, giver_role?, region?, no_agency?, no_slips?, music?, summary?, placeholders[]? }
  cast [ { role, bind ("player" | "story:<id>" | "archetype:<id>"), spawn_at?, essential?, count?, knows_harrowgate?, tags[]? } ]
  requirements [DSL]?, start { when: DSL, at?, prompt_line_id? }, vars { name: number|bool|string }?
  stages [ { id, checkpoint?, objectives_mode: all|any|sequence, objectives [Objective], on_enter [Action]?, on_complete [Action]?, triggers [Trigger]?, next: stage_id|null } ]  (min 1)
  dialogues [ Dialogue ]  (min 1, and at least one Dialogue must contain a node with a choice)
  fail_states [ { id, when: DSL, fail_text_id } ]?
  rewards { cash_c?, kitty_c?, items[]?, unlocks[]?, known_take? }
  deltas Deltas?
  embellishments [ { id, name_id, when: DSL, evaluate: on_complete|continuous, reward? } ]  (exactly 3)
  replay { allowed, sandboxed }?, capture_override {}?
}
Objective { id, type (22 types, 17.2), params {}, hud_text_id?, optional?, timer_s? }
Trigger   { id, when: DSL, once?, do [Action] }
Action    { do: (30 verbs, 17.4), ...params }
Dialogue  { id, participants [role], entry: node_id, nodes [Node] }
Node      { id, lines [{speaker_role, line_id}]?, choice?, next? }
Choice    { choice_id, prompt_line_id?, timer_s?, default_option?, options [Option] (2..4) }
Option    { option_id, text_id, tone: warm|wry|hard|cool|ask|posh, requires: DSL?, reflex: slip_id?, reply [line]?, deltas?, set_flags[]?, clear_flags[]?, next: node_id|"end" }
Deltas    { hunch {role:n}?, gossip?, decency?, trail?, dossier?, cash_c?, kitty_c?, fondness {role:n}?, polish?, grime?, standing {region:n}? }
```

Load-time lint (in addition to the schema): every `next` resolves; every role referenced exists in `cast`; every `dialogue_id` exists; every `slip_id` exists in `cover.json`; every encounter/agency template id exists. The example mission passes both.

---

## 25. Recommended build order

Code layout: pure rules in `game/src/sim/` (no rendering imports), stepped by a fixed-step loop (`fixedStep.ts`) and talking through a typed event bus (`events.ts`); rendering, Rapier, input and the HTML HUD sit around them. Each system exposes `capture()` / `restore(obj, version)` for the save service.

| Step | System | Depends on | Phase | Done when |
|---|---|---|---|---|
| 1 | Clock, fixed-step loop, seeded RNG streams, integer money, typed event bus, command objects (`SimHost`) | — | 0 | unit tests: deterministic replay of 10 000 ticks |
| 2 | Save service (IndexedDB, gzip, versioned migrations, capture/restore registry) | 1 | 0–1 | round-trip test; migration test v1→v2 |
| 3 | Player controller: locomotion, cancel windows, jump, mantle, slide, water, falls, exploration camera, FP/TP | 1 | 1 (feel slice) | input-to-velocity on the same tick; Playwright boot test |
| 4 | Pools (HP/ST/Nerve) + Fed/Rested/Grime; death & respawn | 3 | 1 | gunplay can spend Nerve via interface |
| 5 | Controls map, prompt rules, HTML HUD shell (compass, vitals, prompts, glyph swap), pause menu, settings, accessibility toggles | 3 | 1 | every screen gamepad-only and closable with B/Esc |
| 6 | Deed pipeline + perception (awareness meter) | 1, 3 | 2 | deeds logged with witnesses in a test town |
| 7 | NPC sim: LOD, schedules, needs, reactions, Town Talk | 6 | 2 | a town reconstructs deterministically after leaving and returning |
| 8 | Palaver (Brim Dial) | 6, 7 | 2 | all tones produce table outcomes |
| 9 | Decency | 6 | 2 | |
| 10 | Law: crimes, reporting race, tiers, spawn rules, bounties, hunters, jail | 6, 7, 9 | 2 | integration test: crime → report → escape across chunks → save/reload → bounty intact |
| 11 | Economy: shops, price index, wallet, satchel, fences | 1, 9 | 2–3 | |
| 12 | Trains: timetables, passenger ride, Doze | 1, world rail splines | 2 | train positions are `f(time)` and match after a reload |
| 13 | **Cover**: Hunch, Gossip, Polish, Slip Director, Habit Check, Fib, recognition, Legends, Squint | 6, 8, 11, story roster | 2–3 | a scripted gang-member test bench produces the target Hunch curve |
| 14 | Family Purse (Wire Home, signet, Fresh Notes, washing, lawyers) | 11, 13 | 3 | |
| 15 | **Agency**: Trail/Dossier, director, archetypes, Snare, traps | 6, 10, 12, 13 | 3 | encounters respect gaps and camp exclusion |
| 16 | Capture loop (car generator, routes, complications, losses) | 12, 15 | 3 | 20 generated cars each have ≥ 3 viable routes (automated check) |
| 17 | Mission runtime + Rail DSL + dialogue trees + schema validation in CI | 5, 8, 13 | 3 | example mission plays start to finish |
| 18 | Camp: Spirits, Kitty, upgrades, chores, events, companion activities | 11, 13, 17 | 3 | |
| 19 | Progression: Habits, Feats, Standing | 6 | 3 | |
| 20 | Encounters director + 40 templates | 7, 15, 17 | 3–4 | |
| 21 | Activities and minigames (poker, faro, dominoes first: laundering depends on them; then fishing, Yarns, the rest) | 11, 13 | 3–4 | |
| 22 | Train robbery and driving | 12, 10 | 4 | |
| 23 | Difficulty presets, telemetry for money curve and Hunch curve | all | 4–5 | |

---

## 26. Open questions (resolved; see `docs/DECISIONS.md`)

1. **Chapter count:** seven chapters and an epilogue (BRIEF 10). All chapter tables remapped (D22–D24).
2. **Gang roster traits:** still owed by story (DECISIONS, Gaps). Captain, Lettie and Virgil have `hard_questions_eligible: false` by story rule.
3. **True unmasking:** the story's Chapter 5 reveal is scripted; the systemic Kangaroo Court stays recoverable (D25).
4. **Lasso ownership:** gunplay (BRIEF 10); systems listens to `gunplay.lasso_attach`.
5. **Pool and ability names:** pool Nerve, ability The Gilded Hour (BRIEF 10).
6. **Melee ownership:** gunplay owns the numbers; systems keeps the hooks (D9).
7. **Day length:** 48 real minutes (BRIEF 10).
8. **H.T. property list:** world tags (DECISIONS, world heading).

---

## Appendix A. Provenance of merged rules

After the first draft, rules from parallel project documents were folded in (their canon names discarded; brief canon kept): on-foot acceleration/turn/stop tuning, the input-first cancel-window table, jump and mantle numbers, slide, water depths, fall-damage curve, exploration camera, prompt rules (tap harmless, hold 0.4 s consequential), the awareness-meter perception model, the reporting race, accidental-crime forgiveness, fair-spawn rules, tier search radii and escape timers, bounty-hunter scheduling, bounty growth and clearing methods, regional law quirks (re-authored for our 8 regions), honor-band multipliers and poster doodles, per-preset health regeneration, several accessibility options, and the HTML/CSS HUD and pure-module architecture. On-foot top speeds were kept at the brief's 1.5 / 5 / 7 m/s rather than the source's slightly faster values.
