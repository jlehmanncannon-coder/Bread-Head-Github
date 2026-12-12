# Horses: riding, brains, bonding and breeding

Owner: horse agent. Data: `data/horses/{breeds,genetics,tack,coats}.json`. Checker: `tools/horse_genetics_check.py`.
Units are SI (m, s, kg, m/s). Y is up. All angles are in degrees unless the name ends in `_rad`. "Score" means a 0 to 100 stat (up to 110 after training).
Game time: **this doc assumes 1 game day = 48 real minutes** (1 game hour = 2 real minutes). The systems agent owns the clock. Every breeding duration is stated in game days, so if the clock changes only the real-time column moves.

Sources I checked (web, Dec 2026): UC Davis Veterinary Genetics Laboratory coat colour pages (vgl.ucdavis.edu); Wikipedia "Equine coat color genetics", "Dominant white", "Horse gait", "Canter and gallop"; horses.extension.org gestation pages; Oklahoma State extension fact sheet ANSI-3985. Anything marked **(unverified)** comes from memory or is a game estimate.

---

## a. Riding feel targets and the failure modes we avoid

**Feel target, in one line:** the horse is a heavy, willing animal that answers within a tenth of a second. Its speed changes take time because it has mass. Its heading changes do not lag, because the horse is the one doing the steering.

| # | Failure mode seen in the genre | Design rule that prevents it |
|---|---|---|
| F1 | Mashing a button to keep speed | Speed is a **gait you select**, not a rate of tapping. One press or stick position selects a gait and the horse holds it. No input ever has to be repeated to keep a gait (§b.9). |
| F2 | Steers like a boat | Yaw rate reaches its target with time constant τ = 0.10 s. Speed carries momentum and heading does not. Turn rate falls with gait, but even the gallop turns at 55°/s (14.8 m radius at 14.25 m/s). Gallop turns that are too tight bleed speed instead of being refused. |
| F3 | Instant death or a fall from small rocks | Anything under 0.45 m is stepped over. Soft props break. Trips only come from **visible, authored hazards**, never from a random roll. Nothing throws the rider by chance. Throws come only from: a frontal hit on a solid above 10 m/s, a drop the player forced, a hit that takes half the horse's HP, or a low-bond horse panicking. Each of these is telegraphed (§b.7). |
| F4 | Stamina you cannot read | One pool, three channels that agree: a HUD arc, breathing audio, and the horse's body (lather, lowered head). When the pool runs out the horse drops one gait for 5 s. It never bucks you off or takes damage (§b.5). |
| F5 | Horse runs off a cliff, or refuses a 30 cm ledge | Drops under 1.2 m are ridden down and 1.2 to 3 m are jumped down. Drops of 3 to 6 m are refused unless you hold forward for 1.0 s. Drops over 6 m are always refused (§b.7). |
| F6 | Clipping into trees at speed | Three capsule sweeps 0.8 s ahead steer around solids under 1.5 m wide, with up to 25° of heading correction. The horse threads any gap of 1.6 m or more; with no gap it brakes to canter instead of hitting. Pushing into the obstacle for 0.3 s overrides the avoidance (§b.7). |
| F13 | Mud and ice feel the same as dirt | A grip value per surface scales a friction circle. Turning and braking share it, so mud widens turns and lengthens stops in a way the player can learn. Asking for more than the grip allows starts a readable skid, not a wipe-out (§b.3). |
| F7 | Long animation locks on mount, dismount or stop | Mount takes 0.35 to 0.6 s and dismount 0.5 s. A running mount keeps the horse's speed. Every lock can be interrupted by damage. Combat hop-off works at trot. |
| F8 | Whistle does nothing | The whistle always gives feedback: the horse comes, nickers from out of view, or Cash says "too far". Arrival out of view is guaranteed when the horse is in range but not loaded (§d.1). |
| F9 | The horse is a car with a horse skin | Ears, breath, weight shifts, spooks with readable tells, gaits with correct footfalls, and leads that change on turns. Every horse has its own temperament number. |
| F10 | Care is a chore | Neglect penalties are capped at −10%. Every care action has a delight beat. A stable hand can automate care for horses you are not riding (§e). |
| F11 | Breeding is dice | Real Mendelian loci whose odds the player can learn. Discovery tools exist for hidden carriers. The outcome of each pairing is seeded, so save-scumming changes nothing (§h.10). |
| F12 | Losing a bred champion forever | Owned horses are downed, not killed. Recovery costs money and a game day. Permadeath is an opt-in setting (§d.8). |

---

## b. Locomotion model

### b.1 Gaits and speeds

Real reference speeds (Wikipedia, "Horse gait" and "Canter and gallop"): walk about 6 to 7 km/h (1.7 to 1.9 m/s), trot about 13 km/h (3.6 m/s), canter 16 to 27 km/h (4.4 to 7.5 m/s), gallop 40 to 48 km/h (11 to 13.3 m/s). Racing peaks are about 19 m/s (unverified). The brief fixes the gallop at about 13 to 15 m/s. We follow the brief: the average saddle horse gallops a little faster than a real ridden horse. That is a deliberate game choice.

`s` = effective speed score (0 to 110). `H` = withers height in m. `m` = mass in kg.

| Gait | Speed formula (m/s) | Reference horse (s = 50) | Range (s = 0 to 100) | Notes |
|---|---|---|---|---|
| reverse | 1.0 | 1.0 | 1.0 | only from halt |
| sidestep | 1.2 lateral | 1.2 | 1.2 | halt and walk only (trot needs bond 2) |
| walk | 1.6 + 0.004 s | 1.8 | 1.6 to 2.0 | |
| trot | 3.4 + 0.008 s | 3.8 | 3.4 to 4.2 | |
| amble (gaited only) | (4.0 + 0.012 s) × (0.85 + 0.15 q) | 4.6 | 3.4 to 5.2 | q = amble quality from DMRT1 (0, 0.45, 1). Replaces trot in the ladder when q > 0 and the player enables it |
| canter | 6.0 + 0.016 s | 6.8 | 6.0 to 7.6 | sustainable gait |
| gallop | (11.5 + 0.055 s) × k_size × k_mass × k_mstn × k_tack × k_cond | 14.25 | 11.5 to 17.0 before multipliers | drains stamina slowly |
| push | gallop × 1.10 | 15.7 | | drains stamina fast; hold input |

- `k_size = clamp(0.55 + 0.30 H, 0.80, 1.00)`. A Shetland at 1.0 m gets 0.85.
- `k_mass = clamp(1.0 − 0.00025 (m − 550), 0.85, 1.03)`. A 900 kg Shire gets 0.91.
- `k_mstn`: C/C 1.02, C/T 1.01, T/T 1.00 (genetics.json).
- `k_tack` is the product of every `gallop_speed_mult` in tack.json.
- `k_cond = 0.925 + 0.075 × condition` (condition 0 to 1, §f).

Example gallop speeds: Thoroughbred s 80 → 15.9 m/s. Mustang s 60 → 14.8 m/s. Shire s 25 → 11.7 m/s. Shetland s 15 → 10.5 m/s.

### b.2 Acceleration and deceleration

```
A0      = (2.6 + 0.028 * accel_score) * k_mstn_accel * k_tack_accel * surface.accel   // m/s^2, 2.6 to 5.4
a_up(v) = A0 * (1 - 0.55 * v / v_gallop)            // eases off as it nears top speed
if v < v_target: v += min(v_target - v, a_up(v) * dt)
else:            v -= min(v - v_target, D * dt)
D = 3.0 (ease down to a lower gait), 9.0 * G (brake held), 11.0 * G (Hard Plant sliding stop, bond 3, from canter or faster)
G = surface grip (§b.4) * shoe grip multiplier (tack.json)
```
Reference horse: 0 to 13.5 m/s in 4.8 s. A Quarter horse at accel 86 does it in 3.8 s. A gait step from walk to trot takes about 0.5 s. That is enough time to read and short enough not to feel like lag.

Stop distance from the reference gallop (14.25 m/s) with brake held is v²/(2 × 9 G): 11.3 m on dirt, 14.1 m on sand and 18.8 m on mud. From a 12.5 m/s gallop the figures are 8.7 m and 14.5 m.

### b.3 Turning, lean and leads

| Gait | ω_max (deg/s) | Min radius at reference speed (m) |
|---|---|---|
| halt (pivot on hindquarters) | 100 | 0 |
| reverse | 60 | |
| walk | 110 | 0.9 |
| trot / amble | 95 | 2.3 / 2.8 |
| canter | 75 | 5.2 |
| gallop | 55 | 14.8 |
| push | 45 | 20.0 |
| swim | 45 | |

```
handling  = (0.85 + 0.003 * agility) * (1 - 0.15 * clamp((m - 550) / 400, 0, 1)) * wobble_mult * tack_turn * surface.turn
ω_target  = steer * ω_max(gait) * handling
  steer from gamepad stick x: sign(x) * |x|^1.6       (fine control near centre)
  steer from keyboard: ramps 0 → ±1 over 0.25 s while held (taps give small corrections)
ω += (ω_target - ω) * (1 - exp(-dt / τ)),  τ = 0.10 s * tack.turn_response_tau_mult
yaw += ω * dt
lean_rad  = atan(v * ω_rad / 9.81)         // visual: body roll = clamp(lean, ±12°), rider roll = 1.2 × body roll, both smoothed τ = 0.12 s
```

**Grip and skids (friction circle).** Turning and braking share one grip budget:
```
a_max   = 15.0 * G                                   // m/s^2, total horizontal grip
a_long  = current braking or acceleration demand
a_lat_avail = sqrt(max(0, a_max^2 - a_long^2))
ω_grip  = a_lat_avail / max(v, 1)                    // rad/s
ω_cap   = min(ω_max(gait) * handling, ω_grip)
if |ω_requested| > ω_cap and v > 6.0: enter Skid
```
**Skid** lasts 0.6 s and costs 10 stamina. During a skid, heading still turns at ω_cap. The velocity vector lags the heading with slip angle up to 20°, then realigns at 60°/s. The player keeps steering throughout. A dust plume and a hoof-scrape sound sell it. A curb bit lowers the skid cost to 6 stamina (tack.json).

Minimum gallop turn radius on dirt is set by the gait cap: 14.25 / (55°/s) = 14.8 m. On mud (G 0.6, a_max 9 m/s²) it is set by grip: 14.25² / 9 = 22.6 m. Braking while turning widens the turn further, so players learn to brake before the bend.
**Leads:** canter and gallop have a left or right lead. The lead follows the sign of the sustained turn (held for at least 0.6 s). It changes during the next suspension phase, so the horse does a flying change. Leads only affect animation; there is no speed penalty, so players never have to manage them.

### b.4 Slopes, surfaces and water

`g` is the grade along the direction of travel (rise over run; positive means uphill).

| Grade | Effect |
|---|---|
| uphill g > 0.05 | speed × max(0.25, 1 − 0.9 (g − 0.05)); stamina drain × (1 + 2.5 g) |
| g > 0.45 (24°) | gallop not allowed: auto cap at canter |
| g > 0.84 (40°) | refuses. Slides back at 1.5 m/s if already on it (mule and donkey limit is 48 to 50°) |
| downhill g < −0.35 (19°) | cap canter |
| g < −0.60 (31°) | cap walk; hind-end-down "sit and slide" animation |
| g < −0.84 | refuses. If forced by momentum: controlled slide; the rider stays on |
| cross-slope > 30° | speed × 0.7, a little lateral slip (0.3 m/s downhill) |

Surface table. The world agent tags surfaces on terrain and splines. **Grip G** feeds the friction circle (§b.3) and braking (§b.2). Shoes multiply G per surface (tack.json `surface_grip_mult`).

| Surface | speed | accel | grip G | stamina drain | notes |
|---|---|---|---|---|---|
| road / packed dirt | 1.00 | 1.00 | 1.00 | 0.90 | road follow assist available |
| grass / prairie | 1.00 | 1.00 | 0.95 | 1.00 | |
| tall grass / brush | 0.95 | 0.95 | 0.95 | 1.05 | brush slows; tapaderos reduce brush damage |
| forest floor | 0.95 | 0.95 | 0.90 | 1.05 | |
| stone / scree | 0.95 | 0.95 | 0.85 | 1.10 | unshod × 0.85 speed extra |
| town boardwalk / cobbles | 1.00 | 1.00 | 0.90 | 1.00 | loud hooves |
| sand | 0.82 | 0.75 | 0.80 | 1.30 | |
| mud (shallow) | 0.85 | 0.80 | 0.60 | 1.25 | |
| mud (deep) | 0.60 | 0.60 | 0.50 | 1.60 | cap canter |
| snow under 0.2 m | 0.90 | 0.90 | 0.70 | 1.15 | |
| snow 0.2 to 0.5 m | 0.60 | 0.60 | 0.65 | 1.60 | cap canter; deeper than 0.5 m: cap walk |
| ice | 0.90 | 0.60 | 0.40 | 1.00 | ice shoes raise G to 0.80 |
| rail ballast | 0.92 | 0.90 | 0.85 | 1.10 | unshod × 0.85 speed extra |
| along track between rails | 0.85 | 0.85 | 0.85 | 1.10 | the sleepers make a choppy stride; comedic rattle cam |
| bridge planks | 1.00 | 1.00 | 0.90 | 1.00 | loud hoofbeats |
| shallow water (r < 0.40) | see water table | | 0.50 | | |

**Weather hooks** (the world agent owns weather):
- Ground wetness `w` (0 to 1) blends any dirt or grass surface toward shallow mud: `speed × (1 − 0.15 w)` and `G × (1 − 0.4 w)`.
- Desert heat (The Scorch, midday, no shade): stamina drain × 1.3, cancelled by the linen cooler blanket.
- Dust devils are a spook stimulus (§d.4).

**Water.** `r = depth / H`, where H is withers height (1.6 m for the reference horse).

| r | State | Max gait | Speed × | Rider |
|---|---|---|---|---|
| < 0.15 | splash | gallop | 0.90 | spray VFX |
| 0.15 to 0.40 | wade | canter | 0.65 | boots wet |
| 0.40 to 0.75 | deep wade | trot | 0.40 | legs wet; long guns stay dry |
| 0.75 to 0.90 | transition | walk | 0.30 | horse lifts its head |
| > 0.90 | swim | swim 1.4 m/s (+0.1 per bond level) | | rider stays seated, waist-deep. Gunplay decides which weapons can fire; we suggest pistols only |

- **Current**: the horse refuses to enter water deeper than r 0.40 where current exceeds 2 m/s. Bond 4 and up will cross. A swimming horse drifts with the current at 60% of its speed.
- **Wet cargo**: saddlebag contents get wet above r 0.75 unless the bags are sealed (tack.json `sealed`). The inventory owner decides what "wet" does.
- **Swimming at S = 0**: the horse struggles at speed × 0.7 and loses 2 HP/s. It never drowns instantly. After 20 s at zero the rider slides off and swims beside it.
- Exiting needs a bank slope under 35°.

### b.5 Stamina

```
S_max = (100 + stamina_score) * mstn.stamina_pool_mult * special.stamina_pool_mult * (0.70 + 0.35 * energy)   // 70..~220
rates (units/s, + is regen):
  idle +8, walk +6, trot +4, amble +4, canter +1.5, swim −3, gallop −1.2 * drain, push −8 * drain, jump −4 per jump
  drain = surface.stamina * slope_mult * load_mult * weather_mult * tack.stamina_drain_mult * special.gallop_drain_mult
  load_mult = 1 + 0.6 * max(0, load_kg / carry_kg - 0.5)
  regen is multiplied by bellows (1.3) and tack.stamina_regen_mult, and starts after a 1.0 s delay following any drain
at S = 0: "winded" for 5 s: capped at canter; gallop re-allowed at S >= 25; push re-allowed at S >= 40. No damage, no buck.
```
The reference horse (S_max 150) gallops for about 125 s, roughly 1.8 km, then canters for about 60 s to recover 90 units. That gallop and canter rhythm is the travel loop. Cinematic travel runs it automatically.

**Energy** (long-term condition, 0 to 1): −0.01 per km ridden at canter or faster. Restored by rest (+0.25 per game hour hitched or stabled) and feed. It scales S_max, so a tired horse shows a shorter arc, which is easy to read.

**Readability hooks for the systems agent's HUD:** `stamina` (0..1), `stamina_max_frac` (S_max relative to a 150 reference), `winded` (bool), `drain_state` (regen | flat | drain | heavy). Diegetic channels the horse team owns: breathing loop rate scales with exertion (0.25 Hz at rest, 1.6 Hz at push). Snort one-shots below 35%. Neck lather particles below 25%. Head carriage drops 8° below 25%.

### b.6 Jumping

- **Auto jump**: at canter or faster, a jumpable obstacle in the path (0.45 m up to max height), at least 4 m of clear run-up, and approach within 35° of the obstacle normal. The horse jumps by itself. The player never needs good timing to clear a fence.
- **Manual jump** (Space / gamepad X): at trot or faster, a full jump. At walk, a 0.4 m hop. Use it for logs at an angle and for showing off.
- `max_height_m = (1.0 + 0.006 * agility) * wobble_mult(0.6) + tack.jump_height_add_m`. That is 1.3 m for the reference horse and 1.6 m for elite (flat saddle +0.15).
- `max_gap_m = min(v * 0.55, 4.0 + 0.04 * agility)`, about 6 m for the reference horse at a gallop. Airtime is 0.55 s at canter or faster and 0.45 s at trot.
- **Refusal**: obstacle above max height, or approach speed under 3 m/s for obstacles over 0.8 m. The horse plants and stops at the base (1.0 s), with no throw. Exception: bond 0 and courage under 30 gives a 0.6 s rider jolt (no fall).
- Landing uses the fall rules in §b.7 with `h = takeoff_y − landing_y`.

### b.7 Collisions, falls, trips and throws (the fairness rules)

1. **Small things never stop you.** Solids under 0.45 m are stepped over at walk and trot and hopped at canter or faster, with no speed loss and no input. Props tagged `soft` (bushes, crates, fence rails under 1 m, laundry) break or push aside, cost 15% speed, and never cause a stumble.
2. **Auto-avoid.** At trot or faster, three capsule sweeps (radius 0.5 m, spanning 0.3 to 1.8 m above ground; centre plus ±20°) look 0.8 s ahead. Solids under 1.5 m wide get up to **25° of heading correction** (applied within the turn and grip caps of §b.3). The horse threads any gap of 1.6 m or more. If no gap exists inside the probe, it brakes to canter instead of hitting.
   - **Override**: push the steer input into the obstacle for 0.3 s to force a line.
   - Push (sprint) halves the correction to 12° but never turns it off.
   - In town limits, pedestrians count as obstacles with 1.5× probe length. The horse slows to canter when someone stands within 6 m of its path.
3. **Hard collision** with a static solid, using the speed component along the contact normal `v_n`:

| v_n (m/s) | Result |
|---|---|
| < 5 | bump; velocity projected off the surface |
| 5 to 10 | stagger 0.8 s; horse HP −6 (v_n − 5); rider stays |
| > 10 and frontal (angle to normal < 30°) | crash: rider thrown; horse HP −(20 + 15 (v_n − 10)); horse stumbles 1.5 s |
| > 10 and glancing | stagger 0.8 s; lose 40% speed |

4. **No random trips.** Stumbles come only from authored, visible hazards: prairie-dog holes (decal readable at 25 m), rail frogs, broken bridge boards. Galloping over one gives a stumble: −50% speed, rider stays unless bond is 0, in which case rider stays only if throw resist ≥ 20.
5. **Cliff and drop handling.** A downward probe sits at `d_stop + 2 m` ahead of the horse, where `d_stop = v² / (2 × 9 G)`. The drop height `h` it measures decides the response. Water deep enough to swim at the bottom (r > 0.9) counts as h < 1.2.

| Drop ahead h | Horse response | Cost |
|---|---|---|
| < 1.2 m | rides down it | none |
| 1.2 to 3.0 m | jumps down at canter or faster; picks its way down at walk/trot | −10 stamina |
| 3.0 to 6.0 m | refuses with a sliding stop (rears if at gallop). Holding forward for 1.0 s forces the drop | horse HP −15% per metre over 3 m; lameness injury (§e.3); rider thrown if h > 4.5 m |
| > 6.0 m | always refuses | none |

   If the player arrives so fast that the probe cannot prevent the drop (they steered off the edge mid-stop), the same table applies to the landing. A height over 6 m then means a fall: horse HP −(45% + 10% per metre over 6 m), and the rider is thrown.

6. **Other horses**: shoulder bump, both lose 20% speed, no throw.
7. **Trample.** The result depends on horse speed along the contact normal (`v_n`), so glancing contact is a shove, not a launch. Damage is on a 100-HP adult-human scale; gunplay converts it to their own health model.

| v_n (m/s) | Result | Damage |
|---|---|---|
| < 3 | shove; NPC stumbles 0.5 s | 0 |
| 3 to 7 | knockdown 1.5 s | 6 × (v_n − 3), up to 24 |
| 7 to 11 | ragdoll | 24 + 6 × (v_n − 7), up to 48 |
| > 11 | ragdoll launch | 48 + 8 × (v_n − 11), up to 80 |

   Each NPC hit costs the horse 15% of its speed. Courage ≥ 70 adds +10% damage. Ragdolls are box limbs with 0.3 restitution (one bounce), and hats pop off with their own physics. The systems agent gets a `trampled {victim, v_n, damage}` event and decides whether it is a crime.
8. **Rider physics.**
   - **When the rider is thrown**: the horse falls (crash, forced drop over 4.5 m, fall); a single hit takes ≥ 50% of horse HP while at canter or faster; the rider is lassoed off; fear reaches 100 with a bond 0 to 1 rider who misses Hold On (§d.4).
   - **Launch velocity** = 0.8 × horse velocity + (0, 1.5, 0) m/s.
   - **Landing damage** uses the on-foot fall formula (gunplay/systems) with equivalent height `h_eq = v² / (2 × 9.81)`, where v is the launch speed. Under 10 m/s a rolling dismount takes no damage.
   - **Recovery**: the ragdoll lasts at least 0.8 s and until body speed is under 1 m/s. Get-up takes 0.7 s, or 0.5 s if the player presses any input. Throw-to-control time is capped at 2.5 s.
   - **The horse** recovers in 2.0 s and returns to the rider by itself (any bond level). At bond 0 it stops 10 m away, grumbling, and you walk the last bit.
9. **Throw resist**: `R = tack.rider_throw_resist_add + 5 * bond_level`. Rears have severity 30. The rider stays if R ≥ severity, or if the player presses the "Hold On" input during the horse's 0.8 s tell (ears pinned plus a head toss). Crashes, falls and forced drops ignore R.

### b.8 State machine

```
            +---------+  mount   +-----------------------------------------------+
  (AI) ---->|  Idle   |--------->|  Ridden                                       |
            | graze,  |<---------|   Locomotion: Reverse|Halt|Walk|Trot|Amble|    |
            | wander  | dismount |               Canter|Gallop|Push  (+Sidestep) |
            +---------+          |   Jump: Takeoff -> Air -> Land                |
               ^  |              |   Slide (Hard Plant), Pivot, Swim             |
               |  v              |   Stagger, Balk, Rear, Bolt, Fall             |
      Waiting/Hitched/Following/ +-----------------------------------------------+
      Called/Fleeing/Sheltering        |  HP <= 0                 ^ revive
               |                       v                          |
               +--------------------> Downed ---(timeout or leave)--> Carted (off-screen) --> Stabled
                                        |
                                        +--(unowned, or hardcore owned)--> Dead
```

| From | To | Condition |
|---|---|---|
| any Locomotion | next gait up/down | gait request differs; transitions happen at the next stride boundary (≤ 0.3 s) |
| Walk/Trot/Canter/Gallop | Push | push held, S ≥ 40, gait = gallop |
| Push | Gallop | released or S = 0 |
| Gallop/Push | Canter (winded) | S = 0 |
| Canter+ | Slide | brake held and bond ≥ 3 (Hard Plant); otherwise decel at 9 G |
| Canter+ | Skid | requested yaw rate above the grip cap (§b.3); 0.6 s, then back to the previous gait |
| any moving | Refuse | cliff probe finds a drop of 3 m or more (§b.7.5), or a jump above max height |
| Trot+ | Jump.Takeoff | auto or manual jump valid (§b.6) |
| Jump.Air | Jump.Land | ground contact; apply fall rules |
| any | Swim | water ratio > 0.90 |
| Swim | Walk | ratio < 0.75 and ground slope < 35° |
| any ridden | Stagger | rule 3 (5 to 10 m/s), stumble hazard |
| any ridden | Startle | fear ≥ 50 (§d.4): 0.3 s hop |
| any ridden | Rear → Bolt | fear ≥ 80: rear 1.2 s, then bolt 3 s away from the source, steering at 30%, until fear < 60 |
| any | Fall | crash or drop rules; rider thrown |
| any | Downed | HP ≤ 0 |

**Per-tick update** (fixed dt = 1/60 s; runs in a pure `HorseLocomotion.step(state, input, env, dt)`):
```
gait        = resolveGait(input.gaitRequest, caps from slope/surface/water/winded/HP band)
v_target    = gaitSpeed(gait) * surface.speed * slope_mult * water_mult * hp_band_mult
v           = approach(v, v_target, a_up(v) or D, dt)
ω_cap       = min(ω_max(gait) * handling, gripCap(G, v, a_long));  ω = yawFilter(ω, clamp(steerTarget(input) + avoidance, ±ω_cap), τ, dt)
if requested > ω_cap and v > 6: enter Skid (slip angle lags heading)
heading    += ω * dt
vel_planar  = heading_dir * v + side_dir * sidestep_input * 1.2
S           = clamp(S + staminaRate(gait, env) * dt, 0, S_max)
controller.move(vel_planar * dt + gravity) // Rapier kinematic character controller
pitch, roll = from 4 hoof ground probes (front pair vs hind pair, left vs right), smoothed 0.15 s
```
**Physics body**: a Rapier kinematic character controller.
- Shape: a horizontal capsule (radius 0.45 H/1.6, length 2.2 H/1.6) centred at barrel height 0.95 H/1.6, plus a 0.3 m head sphere for collision probes.
- Step height 0.45 m, max climb 40°. Pitch and roll of the physics body are frozen, so the horse can never flip outside a scripted fall. Visual pitch and roll come from the hoof rays.
- **Support spring**: body height is held on a spring driven by the four hoof rays, not by leg colliders. With body mass m:
```
ω_n = 2π · 3 Hz;  ζ = 0.7
k   = m · ω_n²          (≈ 1.95e5 N/m for 550 kg)
c   = 2 ζ m ω_n         (≈ 1.45e4 N·s/m)
y_accel = (k (y_target − y) − c ẏ) / m        // integrated for the visual body offset; settles in one bounce
```
- Set pieces (rear, refusal, jump takeoff and landing) may drive the root from animation for up to 1 s, then hand control back.
- The rider is attached at the saddle socket with no physics of its own while seated. A box-limb ragdoll is swapped in only on a throw.

**Gait selection with hysteresis.** Animation gait is chosen from the actual speed, not just the requested gait, so slopes and mud that slow the horse also change its legs. Band edges sit halfway between adjacent gait speeds, with ±0.4 m/s hysteresis so the gait never flickers between trot and canter.

### b.9 Control scheme

**Decision: the gait ladder, plus hold-to-push and cruise.** You choose a gait, not a throttle. This kills button-mashing (F1) and still gives analogue control on gamepad. The default steering is **camera-relative heading**: point the stick or keys where you want to go and the horse turns toward it at its gait's turn rate. **Rein mode** (A/D yaw the horse directly, like classic tank steering) is a settings option for players who want it. Camera-relative wins as the default because it lets the player look and steer with one stick and frees the mouse for aiming. Under camera-relative mode, pushing the stick more than 135° away from the horse's heading at walk or faster means "slow down". At halt it means "turn around on the spot".

Bindings are settled in the master map, `data/systems/controls.json` (systems owns it; DECISIONS D17). The horse actions as settled:

| Action | Keyboard + mouse | Gamepad |
|---|---|---|
| Steer | WASD direction (camera-relative) or A/D (rein mode) | Left stick direction |
| Ride / hold the selected gait | hold W (or any move key) | Stick magnitude picks the gait: under 0.25 halt, 0.25 to 0.55 walk, 0.55 to 0.85 trot (amble if enabled), over 0.85 canter |
| Gait up / down | tap Shift (up) / tap S (down); mouse wheel when not aiming | Tap A: canter → gallop; stays in gallop while stick > 0.85 |
| Push (extended gallop) | hold Shift ≥ 0.3 s while galloping | hold A ≥ 0.3 s while galloping |
| Cruise (hold gait hands-free) | C toggles; double-tap W also engages | L3 click toggles (when not aiming; L3 while aiming is steady breath) |
| Brake / stop / reverse | S: tap = gait down, hold = brake, hold at halt = reverse | B: hold = brake, hold at halt = reverse |
| Sidestep | Left Alt + A / D at halt or walk | D-pad Left / Right at halt or walk, no weapon drawn |
| Jump | Space | RB tap |
| Hold On (stay seated on rear) | Space in the tell window | RB in the tell window |
| Calm (pat the neck; stronger "Easy Now" at bond 2) | hold F | D-pad Down hold |
| Pat (bond +1) | tap G while riding at walk or halt | D-pad Down tap |
| Cinematic travel | hold V 1 s (needs a waypoint) | hold Y 1 s |
| Whistle / call | H (hold 0.5 s: "follow me" when on foot) | D-pad Down tap (hold 0.5 s: follow me), on foot |
| Horse menu (lead, hitch, saddlebags, brush, feed) | hold F 0.4 s at your own horse (on foot) | hold Y 0.4 s at your own horse |
| Mount / dismount | F (tap) | Y (tap) |

Why the changes from this doc's first proposal: E is Palaver and Q is Duck behind on foot; Ctrl is unsafe in a browser (Ctrl+W closes the tab); X is reload and LB is alt-fire for gunplay; R3 is shoulder swap.

**Cruise** keeps the selected gait with no input held. Steering stays live. Any brake input, a spook, a stamina cap or a collision cancels cruise. Cruise turns into **road follow** when its conditions hold.

**Road follow assist**: active while cruising, within 8 m laterally of a road or trail spline, and heading within 35° of the spline tangent.
```
ω_assist = (1.8 * lateral_error_m + 2.5 * heading_error_rad) rad/s, clamped to ω_max
ω_target = lerp(ω_assist, ω_player, clamp(|steer|, 0, 1))          // player input always wins smoothly
bend slowdown: v_target <= sqrt(6.0 m/s^2 / curvature)
forks: take the branch nearest the map waypoint; else the straighter branch
traffic: offset 2.5 m to pass wagons on the left; slow to match if the oncoming lane is blocked
```
**Cinematic travel** needs a waypoint and needs the horse within 30 m of the road network. The horse path-finds along the road graph at the selected gait. It manages stamina itself: gallop down to 30%, canter back to 80%. The camera switches to a slow drifting wide shot. It cancels instantly on any movement input, fear above 30, or entering wanted or combat state. It does not skip time. Fast travel is the systems agent's call.

**Gait inputs for the gunplay accuracy model** (gunplay owns the model and has accepted `mount_sway` as its input, `design/gunplay.md` E.7; these are the numbers we emit every tick as `mount_sway` 0..1 plus `airborne`):

| Gait | sway | Notes |
|---|---|---|
| halt | 0.00 | |
| walk | 0.10 | |
| amble | 0.12 | the reason to breed gaited horses: almost walk-steady at 4.6 m/s |
| trot | 0.55 | the bounciest gait |
| canter | 0.30 | rocking but rhythmic |
| gallop | 0.45 | |
| push | 0.70 | |
| swim | 0.60 | |
| airborne (jump) | 1.00 | |
| add | +0.004 per °/s of current yaw rate; × 0.8 with bond-4 Steady Deck | |

We also emit `gait` (id), `stride_phase` (0..1), `stride_hz` (from the gait footfall cycle, §c.3) and `suspension` (bool). Gunplay maps sway to spread as hip × (1 + 4.0 × sway), ADS × (1 + 2.9 × sway) and times its stride-apex bonus from `stride_phase` (DECISIONS D27).

**Aiming while riding**: while the player aims, the camera no longer steers the horse. In camera-relative mode the horse holds its current heading, and in road follow it keeps following the road. Only the move keys or stick steer it. This makes riding and shooting at the same time comfortable.

---

## c. Camera and animation

### c.1 Camera

| Param | Halt/walk | Trot | Canter | Gallop | Push |
|---|---|---|---|---|---|
| third-person distance (m) | 5.0 | 5.5 | 6.2 | 7.2 | 7.8 |
| height over saddle (m) | 1.1 | 1.1 | 1.0 | 0.9 | 0.85 |
| FOV (deg, base 70) | 70 | 71 | 73 | 76 | 79 |
| look-ahead offset (m) | 0 | 0.5 | 1.0 | 2.0 | 2.5 |
| auto-recenter delay (s) | off | 2.5 | 2.0 | 1.5 | 1.5 |

- The camera yaw follows the horse with a 0.25 s lag during turns and 0 lag while the player moves the mouse or right stick. It never fights the player's input.
- Camera shake is driven by the hoof-impact events (§c.2): 0.002 m walk, 0.01 m trot, 0.006 m canter, 0.008 m gallop. A "reduce motion" option sets it to 0.
- **First person** puts the camera at the rider's eye socket. Head stabilisation absorbs 85% of body bob, because a good rider's head is steady. Residual bob is 1 cm walk, 3 cm trot, 2 cm canter and 3 cm gallop. The horse's neck, mane and **both ears** are visible at the bottom of the view. The ears are the single most important first-person tell: they swivel toward sounds and pin back before a spook.

### c.2 Blocky rig

Boxes: barrel (1), chest (1), hindquarters (1), neck (2 segments), head (1), muzzle (1), jaw (1, opens to eat and nicker), ears (2), eyelids (2 thin boxes), forelock (1), mane (5 stepped blocks along the neck), tail (4-segment chain), legs: 4 × (upper, lower, cannon, hoof) = 16. That is **39 boxes** and about 470 triangles. The scale reference is H = 1.6 m and every box scales by H/1.6. Foals use the growth `body_scale` from genetics.json with legs scaled ×1.15 relative to the body, so they get the long-legged foal look.

### c.3 Procedural gait

Footfall phases within one stride cycle (0 to 1). Legs are LH, LF, RH, RF (left/right, hind/fore). Values are for the right lead; mirror them for the left lead.

| Gait | LH | LF | RH | RF | Duty factor (stance fraction) | Suspension | Body bob per stride | Body pitch |
|---|---|---|---|---|---|---|---|---|
| walk (4-beat lateral) | 0.00 | 0.25 | 0.50 | 0.75 | 0.65 | none | 2 × 0.020 m | 1° |
| trot (2-beat diagonal) | 0.00 | 0.50 | 0.50 | 0.00 | 0.45 | 2 short | 2 × 0.050 m | 1° |
| amble (even 4-beat) | 0.00 | 0.25 | 0.50 | 0.75 | 0.55 | none | 2 × 0.008 m | 0.5° |
| canter (3-beat, right lead) | 0.00 | 0.30 | 0.30 | 0.55 | 0.40 | 0.75 to 1.0 | 1 × 0.080 m | 4° rocking |
| gallop (4-beat transverse) | 0.00 | 0.42 | 0.12 | 0.54 | 0.30 | 0.72 to 1.0 | 1 × 0.060 m | 6° |
| reverse (diagonal) | 0.00 | 0.50 | 0.50 | 0.00 | 0.60 | none | 0.01 m | 0 |

Stride frequency and length (unverified real anchors: about 0.95 Hz walk, 1.4 Hz trot, 1.7 Hz canter, 2.2 Hz gallop):
```
f = f_ref(gait) * sqrt(1.6 / H) * (v / v_ref(gait))^0.35     f_ref: walk 0.95, trot 1.40, amble 1.55, canter 1.70, gallop 2.20 Hz
stride_length = v / f        // reference gallop: 14.25 / 2.2 = 6.5 m
hoof swing apex (m) = {walk 0.12, trot 0.22, amble 0.15, canter 0.30, gallop 0.35} * H / 1.6
```
**Gait transitions**: a gait swap waits for the next plant of the leading fore hoof (left fore if no lead), then blends phase offsets over 0.25 s, so the legs never scissor. A trot-to-canter strike-off always starts at the next suspension phase. Stride length may warp ±15% and playback rate ±10% before the stride frequency formula is re-evaluated.

**Foot IK**:
- Each hoof casts a ray from 0.5 m above, 1.2 m down. During stance the hoof locks to its hit point.
- IK may lower a hoof 0.25 m or raise it 0.35 m (× H/1.6). Past that, the pelvis (or chest) box drops, up to 0.30 m.
- **Blocky terrain edge rule**: if a hoof ray lands within 0.15 m of a ledge edge, the plant slides onto the nearest flat top. Hooves never balance on corners.
- At walk and trot, the next plant point is chosen from flat tops within 0.2 m of the stride target.

A foot plant event fires only when the hoof's IK target is on the ground. These events drive the hoof audio, dust puffs and camera shake.

**Body pitch and lean**: pitch follows the ground line between fore and hind hoof contacts, plus the gait pitch from the table above. Lean follows §b.3, max 12° for the body. Both are smoothed with τ = 0.12 s.

**Head and neck**: walk nods twice per stride, 6°. Trot holds the head nearly still (±1°). Canter nods once per stride, 8°, in counter-phase to body pitch. Gallop nods once per stride, 10°, with the neck stretched 12° forward.
**Tail** is a spring chain (k = 40, damping 6). It lifts 15° at gallop and swishes on a 4 to 9 s random interval at idle (seeded), plus whenever flies are present.
**Ears**: each ear has a target yaw. The sources, by priority: threat source, loudest sound in the last 2 s, rider (one ear rotates back 60° while ridden), forward. The ears slew at 400°/s. Pinned (−80° pitch) means fear ≥ 50, or annoyance (a new rider, an unfamiliar person nearby).

### c.4 What makes it read as alive at low polygon counts

1. Breathing: barrel scale ±1.5% at 0.25 Hz idle, scaling with exertion up to ±4% at 1.6 Hz. Nostril boxes flare after a gallop.
2. Independent ears (above). This is the strongest single cue and costs almost nothing.
3. Idle weight shifts: cock one hind hoof every 6 to 15 s. Head-low grazing, with jaw chewing at 1.2 Hz.
4. Blinks every 3 to 7 s (eyelid box scales over 0.12 s).
5. Look-at: the head and neck turn up to 50° toward the player when the player is within 6 m on foot, and toward threats.
6. Skin twitch: a 2 cm shoulder box jitter (0.15 s) when a fly or rain lands, every 5 to 20 s.
7. Shake-off after swimming or rolling: a full-body shiver from head to tail over 1.2 s.
8. Reactions to the rider: a nudge on idle (pushes Cash with its muzzle if bond ≥ 2) and a nicker when he comes back after 2 game hours away.

### c.5 Rider posture

| Gait | Torso pitch | Notes |
|---|---|---|
| halt/walk | 0° | hips sway with the barrel; reins slack |
| trot | 5° | posting: rise on every other beat (synced to the LF footfall) |
| amble | 0° | glued to the saddle (it looks smooth because it is) |
| canter | 10° | hips follow the rocking motion, shoulders stable |
| gallop | 25° | two-point seat, heels down, hands forward |
| push | 35° | hat-loss gag: 1 in 20 pushes if hat not tied (coordinate with the character agent) |

The upper body is overridden by gunplay's aim poses. We only guarantee the hip and leg layer.

### c.6 Mount and dismount variants

| Variant | Condition | Time (s) |
|---|---|---|
| standard mount | within 2.0 m, either side; nearest side chosen automatically | 0.60 |
| rear vault (comic leapfrog) | from behind, bond ≥ 3 | 0.50 |
| running mount | player jogging or faster, horse at canter or slower, within 2.5 m, headings within 45°; keeps horse speed | 0.35 |
| drop-in from above | player up to 3 m above the saddle (balcony, roof, rock) | 0.40 |
| dismount (tap) | horse at trot or slower | 0.50 |
| bail out (hold 0.4 s) | canter or faster; roll on landing, no damage under 10 m/s | 0.80 |
| transfer leap | onto a train car or wagon: speed match within 3 m/s, gap ≤ 2.5 m | 0.80 |
| combat hop-off | dismount (tap) while `combat_active`: rider lands facing the camera direction, weapon ready | 0.50 |

Every variant can be interrupted by damage (rider falls into the nearest ground pose).

---

## d. Horse brain

### d.1 Whistle and recall

| Bond level | Recall range (m) |
|---|---|
| 0 | 100 |
| 1 | 150 |
| 2 | 250 |
| 3 | 400 |
| 4 | 600 |
| 5 | 2000 (Come Get Me) |

- **In range and loaded**: the horse paths to the player (navmesh plus road preference), at gallop when over 60 m away, otherwise canter. It stops 2.5 m away at the player's front-left and turns to present its left side.
- **In range but not loaded** (streamed out): it spawns out of view on the nearest road or navmesh point 120 to 180 m from the player on the side the horse was on. Then it arrives normally. Its arrival time equals what the real path would take, capped at 20 s.
- **Out of range**: no movement. Cash says a short line ("Too far. She's got her own life."). The HUD gets `recall_failed: out_of_range`. Out-of-range is always explained, never silent.
- No path, or the horse is hitched: it nickers if loaded; the HUD hint reads `hitched` or `no_path`.
- Whistle cooldown is 3 s. Spamming adds nothing.
- **Follow** (hold whistle, on foot): the horse follows 4 m behind on the player's left and matches walk or run speed. It stops when the player stops and goes to Waiting after 10 s.
- **Lead by the rein** (hold interact 0.4 s on the reins): the horse follows on a spring 1.8 m behind and matches the player up to run speed (5 m/s). Used in towns, interiors' doorways and narrow ledges.
- **Fetch any owned horse** (horse menu, on any road or at a hitching post): a stable hand brings the chosen horse from the shared roster (§h.11). It arrives from outside the player's view and outside any pursuers' sight lines in 30 s. Cooldown 60 s. Design target: from "I want that horse" to riding it in a median of 35 s or less, anywhere on the map. Swapping horses at a post or stable takes 2 s, and the active **saddle kit** (saddle, bags and their contents) moves with the rider, so nothing is ever stranded on another horse.

### d.2 Waiting, hitching and leaving the horse behind

- **Waiting (ground-tied)**, the default after dismount. Bond 0: grazes and drifts up to 40 m after 60 s. Bond 1: drifts up to 15 m. Bond 2 and up: stays within 6 m indefinitely.
- **Hitched** (posts, rails, camp picket line): never drifts. NPC horse thieves (systems) can only target unhitched horses or hitched horses outside towns. The horse regains +0.25 energy per game hour.
- **Abandoned**: player over 1.5 km away from an unhitched horse for 10 game minutes, or the save is reloaded elsewhere. The horse returns to the stable roster. It is never lost.

### d.3 Temperament

Every horse has scores, not a class. The label is shown in the pedigree book:

| Label | Rule (first match) |
|---|---|
| bold | courage ≥ 70 and calmness ≥ 50 |
| calm | calmness ≥ 75 |
| hot | calmness < 35 |
| wary | courage < 45 and calmness < 55 |
| gentle | calmness ≥ 60 and willingness ≥ 65 |
| cheeky | willingness < 40 |
| willing | willingness ≥ 70 |
| spirited | courage ≥ 55 and calmness < 50 |
| steady | otherwise |

### d.4 Fear and spooking

Each horse has a **fear meter** from 0 to 100. Stimuli add fear, and fear decays over time. A single meter makes fear accumulate in a readable way: three shots stack, and one shot fades.

```
fear += base * falloff(d) * k_temp * k_bond * k_tack * k_night * k_species * habituation      (per event or per second for sustained sources)
falloff(d)  = 1 inside radius R, linear to 0 at 2R
k_temp      = clamp(1.5 - 0.01 * (0.5 * courage + 0.5 * calmness), 0.5, 1.5)    // score 50 -> 1.0, score 90 -> 0.6
k_bond      = 1 - 0.08 * bond_level                                             // bond 5 -> 0.6
k_tack      = blinkers 0.85 (tack.json spook_fear_mult); otherwise 1
k_night     = 1.25 at night (0 with owl_eye -> 1.0); mcoa x1.05/x1.15 (het/hom), csnb x1.4 at night
k_species   = mule 0.7, donkey 0.6
habituation = 0.8^n where n = same stimulus type in the last 60 s (max n 5)
gunfire from others x special.gunfire_spook_mult (stoneheart 0.4)
decay       = -10 per s, starting 0.5 s after the last fear event
calm        = hold Calm (F / LB, rider pats the neck): -30 per s at any bond; bond 2 "Easy Now": -60 per s and works mid-bolt
```

| Stimulus | Base fear | Radius R (m) | Notes |
|---|---|---|---|
| pistol shot (not the rider's) | +15 | 20 | |
| rifle shot (not the rider's) | +18 | 30 | |
| shotgun (not the rider's) | +20 | 20 | |
| rider's own shot | +6 × (1 − gun_broke) | n/a | gun_broke rises 0.004 per own shot fired while mounted, cap 0.8 |
| bullet impact within 2 m of the horse | +25 | 2 | |
| explosion | +60 | 15 | |
| predator first seen within 30 m | +20 once (cougar ×1.5, bear ×2) | 30 | |
| predator charging the horse | +40 | 30 | |
| bear roar | +30 | 20 | |
| rattlesnake rattle | +75 | 3 | at halt or walk only: the classic rear |
| alligator lunge | +45 | 5 | |
| horse bitten or swiped | +50 | contact | |
| bison or cattle stampede | +35 | 25 | |
| train passing | +10 per s | 25 | horn: +25, R 60 |
| open fire, burning building | +15 per s | 8 | |
| flushed bird, surprise | +30 | 4 | |
| dust devil | +20 | 15 | |
| wolf howl at night | +5 | 100 | |

| Fear | Response (ridden) | Control |
|---|---|---|
| < 50 | ears flick toward the source; snorts above 30 | full |
| ≥ 50 | **startle**: 0.3 s hop sideways, ears pinned | full after 0.3 s; cruise cancels |
| ≥ 80 | **rear** 1.2 s, then **bolt** 3 s directly away from the source at canter or gallop unless calmed below 60 | lost during the rear; steering at 30% during the bolt |
| 100 | **throw**: a rider at bond 0 or 1 is thrown unless they press Hold On in the 0.8 s tell window (§b.7.9). Bond 2 and up are never thrown by fear | |

- **Unridden horses** flee 60 to 120 m when fear passes 40, then graze (§d.7).
- **Fighting back**: with fear under 80, a horse kicks a predator within 2 m (back kick, 40 damage, 2 s cooldown).

**Worked examples** (bond 0, no tack, by day; at bond 3 multiply by 0.76):

| Horse (courage / calm) | k_temp | 3 pistol shots in 1.5 s (≤ 20 m) | explosion at 10 m | rattle at 2 m | bear seen + charging |
|---|---|---|---|---|---|
| hot Thoroughbred (45 / 30) | 1.125 | 40.6, none (would flee riderless) | 67.5, startle | 84.4, rear and bolt | 90.0, rear and bolt |
| steady Quarter (60 / 65) | 0.875 | 29.4, none | 52.5, startle | 65.6, startle | 70.0, startle |
| calm Percheron (70 / 86) | 0.72 | 22.4, none | 43.2, none | 54.0, startle | 57.6, startle |
| wary Mustang (50 / 40) | 1.05 | 37.3, none | 63.0, startle | 78.8, startle | 84.0, rear and bolt |

Three shots stack as 15k + (15k − 5) + (15k − 5): each 0.5 s gap costs 5 points of decay.

Design targets: a fresh hot horse panics in a real gunfight, a steady one only flinches, and a bond-3, half gun-broke horse never rears at its own rider's shots.

### d.5 Rider in combat

- Mounted: the horse keeps the current gait (cruise is useful here). Gunfire adds fear per §d.4.
- Dismounted during combat (systems or gunplay set `combat_active`): the horse goes to **Sheltering**. It chooses a navmesh point 18 to 30 m from the player, on the far side of the player from the centroid of known threats, preferring cover points (rocks, buildings), and waits there. If a threat comes within 15 m of it, it moves to another such point. It returns at the player's whistle using a weaving path (±3 m lateral sine, 0.5 Hz).
- Enemy AI does not deliberately target owned horses, except archetypes tagged `horse_thief` (systems/gunplay). Stray rounds do hit horses: rifle-class body hit = 35 HP, pistol = 20.

### d.6 Hurt

`HP_max = 150 + 1.5 * constitution + 0.1 * mass_kg` (reference 600 kg horse: 285).

| HP band | Effect |
|---|---|
| 100 to 60% | normal |
| 60 to 30% "sore" | gallop × 0.9; limp at walk; ears back |
| 30 to 1% "lame" | capped at canter × 0.85; refuses jumps; will not accept push |
| 0 | Downed |

Regeneration: +0.5 HP/s out of combat up to 60%. Above 60% needs feed, rest (+5%/game hour stabled), bar shoes (×1.2), or tonics.

### d.7 Fleeing (unridden)

An unridden horse whose fear passes 40 runs 60 to 120 m away from the source, then grazes. A spooked horse never runs off forever, because the whistle still works.

### d.8 Death and revival policy

**Decision: owned horses are downed, not killed.** When HP hits 0 the horse lies down and breathes heavily, with a single spotlight beat. The player has **120 s** to use a **Get-Up Tonic** (restores 40% HP; the price hook goes to systems). If time runs out or the player goes more than 200 m away, the horse is **carted**: a stable wagon collects it off-screen to the nearest vet. It can be fetched again after **3 real minutes**, or immediately if the player pays the **vet bill** (5% of market value, minimum $5, maximum $60; price index row `vet_bill_carted`). It returns at 50% HP and 0.3 energy. No bond is lost; being shot is not the horse's fault.

- Unowned horses (NPC mounts, wild horses) die normally. They topple stiff-legged like a toy, with no gore, in keeping with the tone.
- **Hardcore Horses** (opt-in setting, off by default): owned horses that are not revived die. The pedigree book keeps them with a memorial line, and their foals with you start with +100 bond XP. Optional equine insurance (systems prices it: premium 3% of value per game week of 7 game days, payout 75% of value) is available only in this mode, and never pays out for a horse its owner shot.
- **Why**: the owner wants players to sink weekends into bloodlines. A genome that took 12 hours to breed must not vanish to a stray bullet. The penalty still bites: the horse is gone mid-mission, the player is on foot, and getting it back costs either money or a few minutes. The comedy tone also favours "dramatically faints, sulks at the stable" over tragedy. And it is what lets us make combat dangerous for horses without players avoiding combat on horseback.
- Old age: horses never die of age. At day 100 they retire to the ranch pasture. Retired horses can still be visited and brushed, and stallions still breed at ×0.6 fertility.

### d.9 Wild herds

- Composition: family bands (1 stallion, 3 to 8 mares, foals, yearlings; 5 to 14 animals) and bachelor bands (2 to 5 young stallions).
- Movement: the lead mare picks the next node from the herd's range graph (graze, water and shelter nodes come from the world agent). The herd spends 70% of its time grazing at a walk. Boids: separation 2.5 m, alignment weight 0.6, cohesion radius 20 m. The stallion holds 10 to 15 m at the rear.
- Flight distance (from the nearest member): 60 m vs a walking player, 30 m crouched, 150 m vs a galloping rider. Legendary horses use ×1.5.
- Alarm: any member past its threshold alerts others within 40 m after 0.3 s. The herd flees at gallop 300 to 500 m, lead mare in front, stallion last, then regroups.
- The stallion charges lone wolves within 30 m (bluff, 70%) instead of fleeing.
- Herd genomes are drawn from the regional pool (§h.9). Members of one herd are related (kinship 0.0625, genetics.json).
- **Far simulation**: a herd outside the loaded area is a single point with a target. It moves along baked migration splines (water, graze, bed-down) by time of day and weather. Individuals are generated from their seeds only when the herd streams in. This costs almost nothing, and the herd is where the player expects it to be.
- **Respawn**: a herd that has lost members to taming or death regains one member per respawn period (below), drawn with `respawn_generation` + 1.

**Wild herd placement.** The world agent owns exact geography: each herd anchors on a `wild_horse_range` POI in `world.json` (10 ranges; DECISIONS D34). The coordinates below were suggestions; the POI wins.

| herd_id | Region | Suggested roam centre (X, Z) | Breed pool | Size | Respawn (game days) |
|---|---|---|---|---|---|
| herd_lonesome_main | big_lonesome | (7000, 6000) | mustang 70%, paint_horse 20%, quarter_horse 10% | 10 to 14 | 2 |
| herd_lonesome_bachelors | big_lonesome | (8200, 5200) | mustang | 3 to 5 | 2 |
| herd_scorch_duns | the_scorch | (2500, 9500) | mustang (dun-rich) | 5 to 8 | 3 |
| herd_scorch_painted | the_scorch | (3800, 10800) | paint_horse 60%, mustang 40% | 5 to 7 | 3 |
| herd_hollerhorn_spotted | hollerhorn_mountains | (6500, 1500) | appaloosa 60%, canadian_horse 40% | 4 to 6 | 3 |
| herd_whisperpines_north | the_whisperpines | (2200, 2500) | canadian_horse 50%, mustang 50% | 4 to 7 | 3 |
| herd_bayou_crackers | mudcat_bayou | (7200, 10900) | florida_cracker | 4 to 6 | 3 |
| herd_hollows_strays | hickory_hollows | (11800, 5200) | morgan 50%, mustang 50% (escaped farm stock) | 3 to 5 | 4 |
| herd_scorch_burros | the_scorch | (1500, 8000) | donkey | 3 to 5 | 2 |
| legendary herds | see §h.11 | | | 1 to 3 | 7 (each legend respawns only after it is tamed elsewhere or dies) |
| herd_buttermilk_carriage | buttermilk_valley | POI `runaway_carriage_horse_range` | standardbred 50%, american_saddlebred 30%, morgan 20% (escaped carriage stock) | 4 to 7 | 3 |
| herd_delta_isle_ponies | the_gilded_delta | POI `barrier_isle_ponies` | florida_cracker 70%, shetland_pony 30% | 5 to 8 | 3 |

**Herd → world POI (DECISIONS D34):** herd_lonesome_main → `lonesome_mustang_range`; herd_lonesome_bachelors → `thumb_meadows_range` (world tags quarter horses there: the bachelors' pool becomes mustang 60%, quarter_horse 40%); herd_scorch_duns → `sulky_flats_mustang_range`; herd_scorch_painted → `bluster_bench_range`; herd_hollerhorn_spotted → `high_meadow_range`; herd_whisperpines_north → `pine_shadow_range`; herd_bayou_crackers → `marsh_pony_range`; herd_hollows_strays → `ridge_runner_range`; herd_scorch_burros has no range POI (it roams the Scorch road verges; world to add one if wanted). The world's range tags `breed:draft`, `breed:mountain_pony`, `breed:hackney`, `breed:hill_pony`, `breed:marsh_pony`, `breed:marsh_tacky` are not breed ids; this table's pools win (noted for the world designer).

---

## e. Bond

### e.1 Levels

| Level | Name | XP total | Unlocks (trick names are ours) |
|---|---|---|---|
| 0 | Strangers | 0 | basic riding, recall 100 m |
| 1 | Nodding Terms | 100 | **Stand Fast** (waits reliably), recall 150 m |
| 2 | Trail Mates | 300 | **Crabwalk** (sidestep at trot), **Easy Now** (Calm works twice as fast, −60 fear/s, and ends bolts), recall 250 m |
| 3 | Saddle Pals | 700 | **Hard Plant** (sliding stop), **Whip-Around** (180° rollback from canter in 0.8 s), back vault mount, recall 400 m |
| 4 | Thick as Thieves | 1400 | **Steady Deck** (sway × 0.8, never balks at own gunfire), **Take a Bow** (bows; in towns NPCs may tip coins, systems hook), recall 600 m |
| 5 | Kindred | 2500 | **Second Wind** (once per game hour, hitting S = 0 refills 60% instead of winded), **Come Get Me** (recall 2 km), **Dead to the World** (plays dead on command; used in a story gag, owned by the story agent), **Stand Over** (if the rider is downed within 30 m, the horse comes and stands over him as moving cover until he gets up) |

Passive bonus per level: +5 throw resist, −8% fear gain (already in §d.4 as k_bond), +1 courage and calmness effective (max +5).

### e.2 Growth and decay

XP multiplier = `(0.7 + 0.006 * willingness) * tack.bond_gain_mult * (1.05 if groomed glossy)`.

| Source | XP | Cap |
|---|---|---|
| riding under player control | 1 per 200 m (cruise and road-follow count half; cinematic travel counts 0) | 40 per game hour |
| new region visited together | 25 | once per region (8 total) |
| pat (G) | 1 | cooldown 60 s, 10 per game day |
| feed when hungry (hunger < 60) | 4; favourite treat 10 | first of each per game day; overfeeding wastes food, no penalty |
| brush when dirty (cleanliness < 70) | 8 | once per half game day |
| hoof pick when needed (hooves < 70) | 5 | once per game day |
| calm the horse from fear ≥ 50 back below 30 | 5 | 25 per game day |
| survive a dangerous event together (gunfight, predator, bolt recovered) | 15 | 3 per game day |
| win a race or show | 40 | |
| mare foals | 25 | |

**Daily cap: 250 XP per game day across all sources**, so level 5 takes at least 10 game days (about 8 hours) of varied play and cannot be farmed by one activity. Care XP only counts when the care is needed.

Every horse has a seeded **favourite treat** (apple, carrot, sugar cube, peppermint, oat cake or molasses lick). It is discovered by feeding (a big ear-forward reaction) or listed after a horse doctor visit. A foal inherits its dam's favourite treat with 50% probability (one extra uniform draw after step 4 of the cross draw order), otherwise a seeded random one.

**No decay for absence.** A player should never come back to a punished horse. **Abuse** (shooting your own horse; deliberately forcing drops of 3 m or more three times in one game day; 2 game days at hunger 0) costs −30 to −100 XP and **can** drop one level. This is the only way to lose a level.

### e.3 Care loop (pleasant, not a chore)

| Need | Decay | Care action (time) | Neglect effect (cap) | Delight beat |
|---|---|---|---|---|
| hunger 0 to 100 | −20 per game day (−35 if ridden over 10 km) | feed from hand or bucket (1.5 s) | below 25: energy regen ×0.5 | lip wobble, ears forward, chewing; favourite treat: happy head toss |
| cleanliness 0 to 100 | mud, swim, rain, −10 per 5 km | **Brush**: 6 to 12 s optional mini-interaction; strokes follow the coat lay and clear a visible dirt mask; horse leans into it | below 30: −5% bond gain, dull coat | horse leans, upper lip twitches, groans happily |
| hooves 0 to 100 | −10 per 5 km on stone/ballast unshod, −3 shod | **Hoof pick** (4 × 1.5 s): a stone pops out with a "ping" | below 30: "stone bruise" −5% speed, visible limp hint first | horse sets the hoof down and stamps |
| energy 0 to 1 | §b.5 | rest: hitch, picket or stable | shorter stamina arc | rolls in the dust when unsaddled at camp (cleanliness −20, joy) |

Rules: (1) no care is ever mandatory and total neglect penalty is capped at −10%. (2) Fully cared-for horses get **Glossy** for 1 game day: a coat specular boost, +5% bond gain and +3 show presentation. (3) A **stable hand** ($0.25 per game day per horse, price index `stable_boarding_day`) does all care for horses you are not riding. (4) Care is reachable from one radial menu at the horse's side. No item fetch quests.

**Feed and remedies** (prices rescaled to the systems price index, DECISIONS D33: a horse's feed costs about what a man's does, and a horse remedy about a player tonic):

| Item | $ | Hunger | Stamina | HP | Other |
|---|---|---|---|---|---|
| hay | 0.10 | +40 | +10 | 0 | bulk feed at stables and camp |
| oats | 0.15 | +30 | +30 | 0 | standard ride snack |
| apple / carrot (forage) | 0 | +15 | +15 | +10 | picked in Buttermilk Valley orchards and gardens |
| sugar cube / peppermint | 0.05 | +5 | +50 | 0 | treat; can be the favourite |
| Get-Up Tonic | 3.00 | 0 | +20 | revive to 40% | only during the downed window |
| horse tonic | 1.00 | 0 | full | 0 | no stamina drain for 30 s |
| liniment | 1.50 | 0 | 0 | +100 | cures lameness after 1 game hour of rest |
| bandage | 0.25 | 0 | 0 | 0 | stops bleeding |
| snakebite poultice | 0.75 | 0 | 0 | 0 | cures snakebite |

**Injuries** are short, readable status effects, shown as a hoof icon (HUD hook). None is permanent, and all can be fixed in the field.

| Injury | Cause | Effect | Field fix | Vet / farrier |
|---|---|---|---|---|
| bleeding wound | one hit over 30% of HP | −1 HP/s | bandage, 3 s | included in heal |
| lameness | forced drop over 3 m, or a fall | max gait canter | liniment + 1 game hour rest | instant |
| snakebite | rattlesnake strike | stamina regen −50% for 10 game min | poultice | instant |
| bramble cuts | riding through thorn scrub | regen −5% for 5 game min, visible scratches | brush | instant |
| thrown shoe | shoe wear reaches 0 (tack.json `wear_life_km`) | barefoot grip row and speed | spare shoe + farrier kit ($2) | farrier: shoe price + $0.50, 10 s |

Vet heal: full HP and all injuries cleared for $5 + 1% of the horse's value.

---

## f. Stats and their derivation

```
score_genetic(trait)  = clamp(5 * (G + z_env * sd_env), 0, 100)                  // genetics.json polygenic model
score_eff(trait)      = clamp(score_genetic * age_mult - inbreeding_pen(trait) + training(trait) + bond_bonus(trait), 0, 110)
age_mult              = 0.80 at day 5 → 1.00 at day 8 (green stage); veteran: speed/accel/stamina × max(0.85, 1 - 0.0025*(day-60))
inbreeding_pen        = depression_points_at_F_0.25 * F / 0.25                     // genetics.json
training(trait)       = 0..12, XP-driven, NOT inherited (the pedigree book says so)
bond_bonus            = min(bond_level, 5) for courage and calmness only
```

**Training** (XP to +1 point = 40 × (1 + current_training_points)). The willingness multiplier is the same as for bond.

| Trait | Trained by |
|---|---|
| speed | km at gallop or push |
| acceleration | standing starts to gallop (≥ 2 s from halt) |
| stamina | km at canter or faster |
| agility | jumps cleared, Whip-Arounds, slalom courses at the ranch |
| strength | km hauling over 60% load or pulling wagons |
| courage | spooks survived without bolting |
| calmness | game hours ridden in towns and near trains |

Foal groundwork (§h.11) gives the first +3 in calmness and courage.

**Derived gameplay values**:

| Value | Formula | Reference horse |
|---|---|---|
| height_m | 0.9 + 1.05 × height_score / 100 | 1.6 m (score 67) |
| mass_kg | 550 × (H / 1.6)^2.5 × (0.9 + 0.002 × strength) | 550 at strength 50 |
| gallop_mps | §b.1 | 14.25 |
| A0 (m/s²) | §b.2 | 4.0 |
| S_max | §b.5 | 150 |
| handling mult | §b.3 | 1.0 |
| max jump m | §b.6 | 1.3 |
| HP_max | 150 + 1.5 × constitution + 0.1 × mass | 280 |
| carry_kg | 0.2 × mass × (0.8 + 0.004 × strength) + tack adds | 110 (rider and kit: about 100) |
| pull_N | mass × 9.81 × 0.1 × (0.6 + 0.008 × strength) | 539 |
| fear multiplier k_temp | §d.4 | 1.0 |
| fertility | clamp(0.7 + 0.004 × constitution − age_penalty, 0.3, 1.1) | 0.9 |
| temperament label | §d.3 | |
| condition (0..1) | mean(hunger, cleanliness, hooves) / 100 × 0.5 + energy × 0.5 | |
| `shine` (0..1) | (0.35 + 0.65 × [finish == metallic]) × cleanliness / 100, ×1.1 while Glossy (cap 1) | 0.24 for a clean matte horse; Biscuit clean = 1.0 |

**Shine (Cover hook, DECISIONS D31).** The story's "a clean Biscuit is a tiny Cover slip" reads `shine`: arriving in camp on a horse with `shine` ≥ 0.6 in view of a gang member is a Minor `taste`-category Cover deed (story size −2). Mud, dust and rolling lower cleanliness and so shine; brushing raises it. Emitted with the horse state for systems.

Condition effect: gallop × (0.925 + 0.075 c), S_max via energy, bond gain × (0.9 + 0.1 c).

**Market value hook** (systems owns the final economy):
```
value_usd = breed_price_mid * (0.5 + mean(speed, accel, stamina, agility, conformation)/100)^2
            * (1 + 0.15 * min(rarity_bits, 10) / 10 * 3) * age_mult_value * (1 + 0.03 * wins) * (1.2 if papered)
rarity_bits = -log2(P(phenotype colour+pattern | Territory allele frequencies)), from the predictor (§h.10)
age_mult_value: foal 0.5, weanling 0.6, yearling 0.75, green 0.9, prime 1.0, veteran 0.6, retired 0.2 (stallions with get-of-sire wins × 1.5)
```
Mixed-breed horses use the mean price_mid of their recorded ancestors' breeds (§h.11).

---

## g. Breeds

There are 22 horse breeds plus mule, hinny and donkey in `breeds.json`. Stat ranges below are the 5th to 95th percentile genetic score for a purebred (before training, condition and tack), computed from each breed's polygenic plus-allele frequencies. Ranges are wide on purpose: the best individual of a "slow" breed can beat a poor individual of a "fast" one, and finding those individuals is the breeder's job. Coat allele frequencies are designer estimates informed by known breed colour profiles **(unverified as exact frequencies)**. The Regions column is shorthand; `breeds.json` uses the canonical ids of `data/world/world.json` (`the_whisperpines`, `the_gilded_delta`, `the_scorch`, ...). Prices were capped at $2,500 to fit the systems price index (DECISIONS D33).

| id | Name | Height m (typ, range) | Speed | Accel | Stamina | Agility | Strength | Courage | Calm | Temperament | Signature coat genetics (allele freq) | Regions | Rarity | Price $ |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| thoroughbred | Thoroughbred | 1.63 (1.52-1.73) | 56-100 | 44-96 | 35-89 | 26-84 | 10-60 | 16-74 | 4-56 | hot | bay/brown/chestnut, G 0.04, rare W | gilded delta, buttermilk valley | rare | 550-2500 |
| arabian | Arabian | 1.47 (1.42-1.55) | 39-89 | 31-85 | 62-100 | 42-98 | 10-60 | 26-84 | 8-62 | spirited | G 0.28, SB1 0.03 | gilded delta, buttermilk valley | very rare | 1000-2500 |
| quarter_horse | Quarter Running Horse | 1.52 (1.42-1.63) | 45-95 | 62-100 | 18-72 | 51-100 | 29-81 | 31-89 | 38-92 | steady | Cr 0.08, D 0.05, G 0.06, MSTN C 0.8 | big lonesome, scorch | common | 120-400 |
| appaloosa | Appaloosa | 1.50 (1.42-1.60) | 30-82 | 33-87 | 39-93 | 31-89 | 24-76 | 31-89 | 33-87 | steady | LP 0.45, PATN1 0.35, Rn 0.05 | whisperpines, hollerhorn | uncommon | 110-320 |
| paint_horse | Paint Horse | 1.52 (1.42-1.63) | 41-91 | 53-100 | 23-77 | 44-100 | 29-81 | 31-89 | 35-89 | steady | TO 0.35, O 0.08, SW1 0.05 | big lonesome, scorch | common | 110-380 |
| morgan | Morgan | 1.47 (1.40-1.57) | 29-81 | 33-87 | 44-96 | 42-98 | 36-88 | 36-94 | 44-96 | willing | Z 0.02, Cr 0.04, SW1 0.02 | buttermilk valley, hickory hollows | common | 120-300 |
| mustang | Mustang | 1.45 (1.32-1.55) | 34-86 | 38-92 | 50-100 | 38-94 | 24-76 | 38-94 | 18-72 | wary | D 0.20, every locus present; ironfoot 0.10 | big lonesome, scorch, hollerhorn | common | 35-90 |
| tennessee_walking_horse | Tennessee Walking Horse | 1.55 (1.47-1.63) | 24-76 | 23-77 | 39-93 | 26-84 | 24-76 | 21-79 | 50-100 | gentle | DMRT1 A 1.0, Ch 0.05, Z 0.05, SB1 0.06 | hickory hollows, buttermilk valley | uncommon | 200-500 |
| missouri_fox_trotter | Missouri Fox Trotter | 1.52 (1.42-1.63) | 26-78 | 28-82 | 44-96 | 31-89 | 29-81 | 31-89 | 46-98 | gentle | DMRT1 A 0.95, Ch 0.06 | hickory hollows, big lonesome | uncommon | 180-450 |
| standardbred | Standardbred | 1.55 (1.47-1.63) | 36-88 | 28-82 | 55-100 | 21-79 | 26-78 | 26-84 | 39-93 | steady | DMRT1 A 0.6, mostly bay/brown | gilded delta, buttermilk valley | uncommon | 200-800 |
| american_saddlebred | American Saddlebred | 1.60 (1.52-1.70) | 32-84 | 28-82 | 33-87 | 33-91 | 19-71 | 21-79 | 18-72 | spirited | SB1 0.08, SW1 0.04, DMRT1 A 0.6 | buttermilk valley, gilded delta | uncommon | 250-800 |
| percheron | Percheron | 1.70 (1.60-1.80) | 5-55 | 4-56 | 39-93 | 2-58 | 69-100 | 42-98 | 62-100 | calm | G 0.55, mostly black | buttermilk valley, big lonesome | common | 180-350 |
| belgian_draft | Belgian | 1.73 (1.63-1.83) | 1-49 | 2-54 | 35-89 | 0-56 | 75-100 | 38-94 | 62-100 | calm | e 0.90, Rn 0.15 | buttermilk valley, hickory hollows | uncommon | 180-350 |
| clydesdale | Clydesdale | 1.75 (1.63-1.85) | 7-57 | 5-59 | 35-89 | 4-60 | 69-100 | 33-91 | 55-100 | calm | bay, Rn 0.12, high polygenic white | whisperpines, gilded delta | uncommon | 250-500 |
| shire | Shire | 1.80 (1.68-1.90) | 1-49 | 0-51 | 33-87 | 0-53 | 76-100 | 38-94 | 62-100 | calm | black/bay, G 0.15 | whisperpines, hollerhorn | uncommon | 250-500 |
| suffolk_punch | Suffolk Punch | 1.68 (1.60-1.75) | 5-55 | 5-59 | 50-100 | 2-58 | 69-100 | 38-94 | 57-100 | calm | e fixed 1.0 (always chestnut) | buttermilk valley | rare | 250-450 |
| andalusian | Andalusian | 1.57 (1.50-1.65) | 29-81 | 35-89 | 33-87 | 59-100 | 34-86 | 44-100 | 33-87 | bold | G 0.50, prl 0.025 | gilded delta, scorch | rare | 900-2500 |
| friesian | Friesian | 1.60 (1.52-1.70) | 24-76 | 23-77 | 23-77 | 31-89 | 45-95 | 27-85 | 46-98 | gentle | black (a 0.95), hidden e 0.08 | gilded delta | rare | 1000-2200 |
| akhal_teke | Akhal-Teke | 1.53 (1.47-1.60) | 47-97 | 33-87 | 67-100 | 38-94 | 10-60 | 21-79 | 4-56 | hot | Cr 0.18, sheen 0.75 | scorch | very rare | 1200-2500 |
| florida_cracker | Florida Cracker | 1.40 (1.32-1.47) | 29-81 | 44-96 | 44-96 | 49-100 | 19-71 | 33-91 | 39-93 | willing | G 0.20, D 0.08, DMRT1 A 0.8 | mudcat bayou, gilded delta | uncommon | 90-200 |
| shetland_pony | Shetland Pony | 1.00 (0.86-1.07) | 0-38 | 18-72 | 39-93 | 31-89 | 29-81 | 26-84 | 13-67 | cheeky | Z 0.25, TO 0.20, W 0.01 | buttermilk valley, hollerhorn | common | 40-120 |
| canadian_horse | Canadian Horse | 1.52 (1.42-1.62) | 24-76 | 28-82 | 50-100 | 31-89 | 45-95 | 42-98 | 50-100 | willing | black/brown, ironfoot 0.06 | hollerhorn, whisperpines | uncommon | 130-300 |

Period notes: several modern breed *registries* (Quarter Horse, Paint, Appaloosa, Tennessee Walker) were founded after 1893, but the horse types existed. In-world names can use period terms (for example "Tennessee pacer"); `display_name` is the only field the story agent needs to change.

---

## h. Breeding (the centrepiece)

### h.1 Genome layout

The genome has four parts. The order is fixed in genetics.json and is the save format; it must never be reordered.

1. **14 coat loci** (2 alleles each): extension, agouti, cream (incl. pearl), dun, champagne, silver, grey, roan, tobiano, frame, kit (SB1 / W / W20), splash, leopard, patn1.
2. **2 performance loci**: `mstn` (C/T sprint vs stay) and `dmrt1` (C/A, enables ambling gaits).
3. **7 special recessive loci**: ironfoot, owl_eye, bellows, stoneheart, sheen (beneficial or cosmetic); wobble, glass_wind (deleterious). Each is expressed only when homozygous recessive.
4. **13 polygenic traits** × 10 bi-allelic loci (0 or 1), plus one stored environmental deviate `z_env` per trait, drawn at conception.

Save size per horse: 23 loci × 2 alleles × 1 byte + 13 × 20 bits + 13 floats ≈ 130 bytes.

### h.2 Coat colour loci (real genetics)

| Locus | Gene | Alleles (dominance →) | Effect | Notes |
|---|---|---|---|---|
| extension | MC1R | E > e | e/e = no black pigment → chestnut | epistatic to agouti |
| agouti | ASIP | A > At > a | A = bay (black on points), At = seal brown, a/a = black | invisible on e/e |
| cream | SLC45A2 | Cr (incomplete), prl (recessive), n | 1 Cr: red → gold, black barely changes. 2 Cr: everything cream, blue eyes. prl/prl: pearl. Cr/prl: pseudo-double ("cream pearl") | cream and pearl are alleles of one gene (UC Davis VGL) |
| dun | TBX3 | D > nd1 > nd2 | D: dilute body, dark points, dorsal stripe, leg barring. nd1: faint stripe only | |
| champagne | SLC36A1 | Ch dominant | dilutes red and black, pink freckled skin, amber eyes | |
| silver | PMEL17 | Z dominant | black pigment → chocolate body, flaxen mane; no effect on chestnut | linked eye anomaly (MCOA) |
| grey | STX17 | G dominant | progressive greying with age | melanoma risk in old greys |
| roan | KIT-linked | Rn dominant | white hairs through the body; head and legs solid | Rn/Rn viable |
| tobiano | KIT inversion | TO dominant | vertical white crossing the back | |
| frame | EDNRB | O dominant | horizontal flank and neck white | **O/O non-viable** |
| kit | KIT | W > SB1 > W20 > n (codominant series) | W: dominant white; SB1: sabino (SB1/SB1 near-white); W20: extra markings | **W/W non-viable** |
| splash | MITF/PAX3 (modelled as one locus) | SW1 incomplete | white from below, bald face, blue eyes | |
| leopard | TRPM1 | LP incomplete | leopard complex | **LP/LP night blind (CSNB)** |
| patn1 | RFWD3 | PATN1 dominant modifier | big white when LP present | invisible without LP |

Simplifications, stated so nobody mistakes them for fact: (1) Roan, tobiano and KIT are physically linked in real horses; we assort them independently in v1 (linkage is a future option). (2) The real KIT locus has 30+ W alleles; we use one generic lethal-when-homozygous `kit_w` and one viable `kit_w20`. (3) Splash has several real alleles across MITF and PAX3; we use one. (4) Mushroom, brindle and rabicano are not modelled.

### h.3 Genotype to phenotype (deterministic)

This mirrors `genetics.json/phenotype_rules`. The reference implementation is in `tools/horse_genetics_check.py` (functions `colour_parts`, `pattern_parts`, `markings`, `grey_stage`).
```
base  = e/e → chestnut | has A → bay | has At → seal_brown | else black
cream = table(count Cr, count prl): (0,0|1)→none (0,2)→pearl (1,0)→cream (1,1)→cream_pearl (2,0)→double_cream
dun   = has D;  primitive = (not dun and has nd1) ? faint : none
champ = has Ch;  silver = has Z and base != chestnut
colour_id = join("_", [silver?, dun?, champagne?, cream if != none, base])        // 140 possible
spotting:
  has W                    → dominant_white (hides roan, leopard)
  SB1/SB1                  → sabino_white   (hides roan, leopard)
  no TO/O/SB1/SW1          → none
  one type                 → tobiano | frame | sabino | splash
  ≥2 types, whiteness≥0.95 → medicine_hat      whiteness = 0.45·TO + 0.35·O + 0.30·SB1 + 0.30·SW1 + 0.10·W20 (per copy)
  ≥2 types with TO         → tovero
  ≥2 types otherwise       → overo_mix
roan = has Rn (unless hidden)
leopard = LP count, PATN1, pattern_mod score: 1 LP + PATN1 → leopard; 1 LP → blanket (pm ≥ 50) | varnish
                                              2 LP + PATN1 → fewspot; 2 LP → snowcap (pm ≥ 50) | varnish
pattern_id = dominant_white | sabino_white | join("_", [spotting or "solid", roan?, leopard?])  // 98 possible
markings m = white_marking/100 + 0.25·SB1 + 0.12·W20 + 0.08·SW1 + 0.10·[chestnut]
  face: <0.25 none, <0.40 star, <0.55 strip, <0.80 blaze, else bald; legs: <0.30 none, <0.50 coronet, <0.75 sock, else stocking
  raised to each pattern's minimum (e.g. splash → bald face, socks)
grey stage from age (§h.4); finish = metallic if sheen/sheen
phenotype_key = colour|pattern|face|legs|primitive|grey|finish
```
`coats.json` holds every component: 140 colours, 98 patterns, 5 face, 4 leg, 2 primitive, 7 grey stages, 2 finishes. The renderer composes the layers in `render_order`. The checker proves both directions: every producible id exists, and every listed id is producible.

### h.4 Grey progression with age

Horse age: `years = 0.6 × day` up to day 5 (3 years), then `3 + 0.3 × (day − 5)`.

| Stage | G/n from (years) | G/G from (years) | Look |
|---|---|---|---|
| none | birth | birth | born in its base colour |
| greying | 1.0 | 0.7 | white hairs on head and around eyes |
| steel | 2.5 | 1.75 | dark iron grey |
| dapple | 4.0 | 2.8 | dappled |
| light | 7.0 | 4.9 | |
| white | 10.0 | 7.0 | G/G stops here **(unverified: homozygous greys flea-bite less)** |
| fleabitten | 15.0 | n/a | white with flecks of the original colour |

The pedigree book always records the birth colour. "Grey" is a selling point at shows because the rare base colour stays hidden underneath. That is a classic surprise for players.

### h.5 Lethal combinations, handled responsibly

- **O/O** (lethal white overo) and **W/W** are marked non-viable. In real horses, O/O foals are born white and die within days from intestinal aganglionosis. Several W alleles are presumed embryonic-lethal.
- **In game, no dying foal is ever shown.** The conception draw happens, the genotype is drawn, and if it is non-viable the outcome is **"didn't take"**: the mare comes back open. The stud **live-foal guarantee** refunds the fee or gives a free rebooking. If both parents have been tested, the horse doctor says plainly: "Two frame carriers. One in four of those pairings won't take. That's the frame gene; it's not the mare."
- Before breeding, the predictor shows "Chance this pairing doesn't take: 25%" whenever both parents are *known* carriers. It shows "unknown risk" when one parent is a minimal-white horse that has not been tested. This teaches the real-world practice (test before you breed) without punishing players with a death.
- Non-lethal health traits stay in, mildly: silver gives MCOA (night fear × 1.05 het, × 1.15 hom); LP/LP gives CSNB (night blind: capped at 6.5 m/s at night, night fear × 1.4); grey gives melanoma (×0.92 max HP from 15 years). Each is listed on the horse's card once known.

### h.6 Polygenic performance traits

Each trait has 10 loci with 2 slots each. G is the count of plus alleles (0 to 20).

`score = clamp(5 × (G + z_env × sd_env), 0, 100)`. Here `sd_env = sqrt(5 × (1 − h²) / h²)`, and 5 is the genetic variance at plus-allele frequency 0.5.

| Trait | h² (game) | sd_env (allele units) | Inbreeding depression at F = 0.25 (points) | Drives |
|---|---|---|---|---|
| speed | 0.50 | 2.24 | 6 | gallop speed |
| acceleration | 0.45 | 2.47 | 5 | A0 |
| stamina | 0.45 | 2.47 | 8 | S_max |
| agility | 0.40 | 2.74 | 5 | turning, jump height |
| strength | 0.50 | 2.24 | 5 | carry, pull, mass |
| constitution | 0.35 | 3.02 | 12 | HP, fertility |
| courage | 0.40 | 2.74 | 6 | fear multiplier |
| calmness | 0.45 | 2.47 | 6 | fear multiplier |
| willingness | 0.40 | 2.74 | 4 | bond and training rate |
| conformation | 0.50 | 2.24 | 8 | show score, durability |
| height | 0.70 | 1.46 | 3 | withers height |
| white_marking | 0.70 | 1.46 | 0 | face and leg white |
| pattern_mod | 0.60 | 1.83 | 0 | leopard blanket vs varnish |

**Heritability note:** real estimates for equine performance traits mostly fall around 0.1 to 0.4, and height higher **(unverified ranges)**. We chose higher values so that selection is felt within 2 to 4 generations. The `z_env` value is drawn once at conception and stored; nothing re-rolls.

**Breeder's equation (what players learn intuitively):** with only phenotypes visible, the expected foal score is `pop_mean + h² × (midparent − pop_mean)`. With appraised breeding values (§h.9), the expected genetic score is exactly the midparent G × 5.

**Mutation**: each polygenic slot flips with probability 0.002 per meiosis. Coat loci mutate toward a defined target at 5e-5 per gamete (for example kit → kit_w), which produces a "sport" foal flagged in the book. Special loci turn N → recessive at 5e-4.

**Special traits** (expressed only when homozygous): Ironfoot (hoof wear × 0.25, no unshod penalties), Owl-Eyed (no night speed cap, no extra night fear), Bellows (regen × 1.3), Stoneheart (gunfire fear × 0.4), Sheen (metallic finish), Wobbly Hind End (handling × 0.85, jump × 0.6), Glass Wind (S_max × 0.8, gallop drain × 1.25). Carriers look normal. Breeding two carriers gives 25% expression. This is the hidden-carrier game for performance as well as colour.

### h.7 Temperament and conformation

Temperament is polygenic: courage, calmness and willingness (§d.3 label), shaped further by foal groundwork and training. Conformation is a polygenic score that drives show results, `hoof_wear × (1.2 − 0.004 × conformation)` and joint durability: the fall damage multiplier is `1.1 − 0.002 × conformation`. MSTN sets the sprint/stay type and DMRT1 sets gait ability. These are the two "named genes" players hear about at the racetrack.

### h.8 Inbreeding

- F is Wright's coefficient, computed from the stored pedigree with the tabular kinship method (depth limit 8 generations). `F_foal = kinship(sire, dam)`.
- Founders: an unpapered bought horse is unrelated (0). Two members of the same wild herd have kinship 0.0625. Two horses from the same legendary bloodline have 0.125.
- **Consequences**: trait penalty `depression_points × F / 0.25`. Conception chance × max(0.2, 1 − 1.2 F). The real consequence also emerges by itself: recessive defects (wobble, glass_wind) surface because homozygosity rises.
- UI warnings at F ≥ 0.0625 (caution), 0.125 (warning) and 0.25 (strong). Reference values: half-siblings 0.125, full siblings or parent × offspring 0.25.
- Linebreeding is still a valid strategy for fixing a rare recessive (sheen, ironfoot). The player pays in constitution and fertility. This trade-off is a real decision.

### h.9 Discovering genotypes

Players see only phenotypes. Genotype knowledge comes from four sources and is stored per locus as `unknown | inferred_carrier | inferred_exact | tested`:

1. **Pedigree inference (free, automatic)**: a constraint solver over the book. For example, a chestnut foal from two bays marks both parents `carries e`. A cream-pearl foal proves the non-cream parent carries prl. A grey foal of a non-grey parent proves the other parent is grey. Runs whenever a foal is born or papers are added.
2. **Test breeding**: the classic method. Breed to a known homozygous recessive (a Suffolk mare is always e/e; a known non-grey) and count. The book shows "Evidence: 7 foals, 0 chestnut → 99% not a red carrier" using `P = (1/2)^n`.
3. **The travelling horse doctor** (character owned by the story agent) visits each anchor town on a 6 game-day circuit. Price hooks:

| Service | $ | Reveals |
|---|---|---|
| single locus hair test | 5 | exact genotype at one coat or special locus |
| full colour panel | 40 | all 14 coat loci |
| health panel | 25 | frame, kit (W), leopard, and the 2 deleterious specials |
| performance appraisal | 30 | estimated breeding value (EBV) per polygenic trait as a letter grade. The error SD in allele units is `2.0 / sqrt(1 + n_offspring / 4)`, so it sharpens as foals arrive. Also MSTN and DMRT1 exactly |
| favourite treat and temperament reading | 3 | |

4. **Papers**: registered horses bought from breeders or stud farms come with a 3-generation pedigree of phenotypes and sometimes test results. Wild horses have none.

**The predictor** (pedigree book, "plan a pairing") enumerates offspring outcomes using known genotypes exactly. For unknown loci it uses posterior allele probabilities from the horse's phenotype, pedigree and regional allele frequencies as a prior. It shows a probability table of colour and pattern names, the risk of not taking, and EBV-based stat expectations with a ±1 SD band. Uncertainty is shown honestly as "?" weight. Rendering it is the systems agent's HUD; the solver is a pure module (§l).

### h.10 Determinism and seeding

- PRNG: **mulberry32**, seeded by **FNV-1a 32** of a key string. Gaussians use Box–Muller with two draws (cosine branch). The exact draw order is specified in `genetics.json/prng.draw_order` and implemented in the checker.
- Cross key: `cross|{save_seed}|{sire_uid}|{dam_uid}|{n}`, where `n` counts how many times *this pair* has bred. **Consequence:** reloading a save and re-breeding the same pair gives the identical foal. The dice are cast when you choose the pairing. That kills save-scumming without any "lock". A different pairing, or the next foal of the same pair, gives a new roll.
- Wild horse: `wild|{world_seed}|{herd_id}|{slot}|{respawn_generation}`. Shop stock: `shop|{world_seed}|{vendor_id}|{stock_day}|{slot}`. NPC-bred foals of the player's hired-out stallion: `npcfoal|{save_seed}|{stallion_uid}|{booking_index}`.
- The horse record stores the genome explicitly (it is not re-derived from the seed), so data patches to allele frequencies never change existing horses.
- `cross(sire, dam, key) → foal | did_not_take` is a pure function with no clock or global state. A future server can run it authoritatively and clients can verify it.

**Save record (per horse)**
```json
{ "uid": "h_000123", "name": "Lady Fortitude", "species": "horse", "sex": "female", "breed_tag": "mixed",
  "birth_day": 41.25, "sire_uid": "h_000077", "dam_uid": "h_000012", "cross_key": "cross|...|...|...|0",
  "genome": { "coat": [[0,1],[2,2],...], "perf": [[0,1],[0,0]], "special": [[0,0],...], "poly": ["base64 20-bit x13"], "z_env": [0.12, -1.3, ...] },
  "knowledge": { "extension": "tested", "cream": "inferred_carrier", ... },
  "training": { "speed": 3, ... }, "bond_xp": 812, "hp": 280, "energy": 0.8, "hunger": 70, "clean": 55, "hooves": 90,
  "tack": { "saddle": "saddle_ranch_double_rig", ... }, "favourite_treat": "peppermint", "location": "roster",
  "records": { "races": [], "shows": [], "foals": ["h_000140"] }, "gun_broke": 0.31, "flags": ["sport"] }
```

### h.11 The breeding loop

**Ranch and stables (ownership hooks to systems):**

| Facility | Capacity | Can breed | Notes |
|---|---|---|---|
| stable roster (shared by every stable in the Territory) | 5 slots, buyable up to 15 (slot prices: systems, still owed: DECISIONS Gaps); roster stabling itself is free | yes, at any anchor-town stable, "breeding stall" $3/game day | a horse is never "at the wrong stable": every stable can hand over any roster horse in 2 s |
| camp picket line | 2 of the roster horses on display | no | |
| owned ranch paddock | 6 → 12 → 24 (two upgrades), separate from roster slots | yes | **Ownership settled (DECISIONS D32):** the player may buy one of the world's seven `ownable_ranch` POIs (`world.json`); systems owns the deed price, upgrade prices and upkeep; this doc owns capacity and what happens there. Capacity is 6/12/24 whichever ranch is bought (the POI `paddocks:N` tag is layout only) |
| global owned cap | 15 roster + 24 paddock = 39 (retired horses count 0.5) | | save size and UI sanity |

**Choosing sire and dam**: open the pedigree book at a stable that holds the mare. Pick a stallion from your own, from the stud listings (2 to 4 NPC stallions per anchor-town stable, refreshed every 4 game days, with papers and partial tests), or from another player's listing in a future online mode. The predictor table appears and you confirm. Covering takes one night. Conception draw: `p = 0.85 × fert_mare × fert_stallion × max(0.2, 1 − 1.2 F)`. Hinny crosses use × 0.5.

**Stud fees**: `fee_usd = round(15 + 0.25 × stallion_value + 20 × major_wins + 10 × offspring_major_wins)`. The live-foal guarantee covers "didn't take" (one free rebooking).

**Hiring out your stallion**: post a stud card at any stable you rent and set the fee. Each game day, `P(booking) = clamp(0.5 × reputation / (fee / fair_fee), 0, 0.9)`, where `fair_fee` is the formula above and `reputation = 1 + 0.2 × wins + 0.1 × offspring wins`. Max one cover per game day. You earn the fee. NPC mares' foals by your stallion (seeded) later appear in shops and in the stud listings of that region. Your bloodline spreads through the world, and you can buy back your stallion's grandchildren. The book lists "get of sire" and "seen in the wild".

**Gestation and growth** (1 game day = 48 real min):

| Phase | Game days | Real time | Why this number |
|---|---|---|---|
| covering | overnight (sleep) | 0 to 16 min | a ritual: pick the pair, sleep, check in the morning |
| gestation | 2.0 | 1 h 36 min | one evening session: breed at the start, foal before you log off |
| foal (follows dam) | 0 to 1.5 | 72 min | cute phase, with phenotype revealed at birth (grey is a later surprise) |
| weanling | 1.5 to 3 | 72 min | groundwork training starts |
| yearling | 3 to 5 | 96 min | groundwork; the doctor can appraise |
| green (rideable, stats 80% → 100%) | 5 to 8 | 2 h 24 min | first rides, first training |
| breeding age | from day 6 | | **a generation every ~8 game days, about 6.4 h of play**. A weekend gives 2 to 3 generations across several pairs in parallel |
| prime | 8 to 60 | ~42 h | |
| veteran | 60 to 100 | | slight decline |
| retired | 100+ | | pasture |

Mares rest 1 game day after foaling. Stallions cover once per game day. Real gestation is 320 to 370 days with an average of about 340 (horses.extension.org). We compress it. The ratio of gestation to time-to-maturity is kept roughly real (about 1:3 real, 1:3 here), so foal-raising feels proportionate.

**Raising and training foals**: groundwork mini-activities in the ranch ring, about 30 to 60 s each, once per game day per foal. **Lead** (walk the foal on a rope; +willingness training), **Sack-out** (wave a slicker; +calmness), **Pick up feet** (+hoof care tolerance, the farrier is cheaper), **Pole walk** (+agility training). Each gives +1 training point (cap +3 per trait from groundwork) and +15 bond. A foal raised by the player starts at bond level 2 when green. That is the emotional payoff of breeding over buying.

**Naming and the pedigree book**: name at birth, with a name suggester that mixes parents' names ("Fortitude" × "Biscuit" → "Biscuit's Fortune"). The book shows a 4-generation tree with phenotype swatches drawn from coats.json, F, known genotypes (badges: tested, inferred, unknown), EBV grades, race and show record, get-of-sire, health flags and "sport" flags. The book is an in-world leather ledger; Cash's handwriting is suspiciously excellent (Cover hook).

**Selling**: sell at any stable or horse fair for `value_usd` (§f) × the vendor's buy ratio (systems). Papered horses (bred by you, with tests) get +20%. Bond never transfers: a buyer's horse starts at bond 2 if the seller had bond 4 or more ("well-mannered"), else bond 1. A weekly **horse fair** rotates between Adequate, Humble Pie and Grand Terminus: 4 NPC buyers each pay 60 to 110% of value for up to 2 horses (systems hook). The player's ranch brand can be registered (systems hook) and builds a breeder reputation that raises buy offers by up to 25%.

**Shows and races (where breeding pays off)**:

| Event | Where | Cadence | Scoring | Bred-horse payoff |
|---|---|---|---|---|
| Adequate Prairie Dash (400 m sprint) | Adequate, Big Lonesome | every 3 game days | live race, player rides | acceleration, MSTN C/C |
| Terminus Cup (2,400 m turf) | Grand Terminus | every 6 game days, $250 purse (hook) | live or entered with a hired jockey (sim) | speed and stamina, Thoroughbred lines |
| Scorch Endurance (40 km) | Last Resort | every 8 game days | sim with checkpoints; vet checks (HP and energy) | stamina, bellows, Arabian and Akhal-Teke |
| Humble Pie County Fair: halter and colour classes | Humble Pie | every 4 game days | conformation + presentation (Glossy, tack) + colour class by rarity_bits | conformation, rare colours |
| Cattle Cutting Trials | Adequate | every 4 game days | live: agility, accel, courage | Quarter and Paint lines |
| Splinter Log-Pull | Splinter | every 4 game days | pull_N vs sled mass ladder | strength, drafts |
| Pickaxe Hill Climb | Pickaxe | every 6 game days | live trail time; slopes and snow | agility, stamina, ironfoot |

**Race sim** (when entered, not ridden):
```
v_cruise = 0.92 * gallop_mps; each segment: drain stamina; if S = 0, v = canter
noise    = gaussian(event seed) * 0.015 * distance_time
```

**Legendary wild bloodlines**: unique individuals that lead herds. Each has a fixed partial genome (the rest comes from the regional pool), tracked by the systems clue hooks. Taming one is a capstone. Their genes are the rarest sources in the game.

| id | Name | Region | Look | Fixed genes |
|---|---|---|---|---|
| legend_thunderbelly | Old Thunderbelly | big_lonesome | black tobiano stallion | E/E a/a TO/TO, stoneheart/stoneheart, MSTN C/C, speed G ≥ 18 |
| legend_lantern_mares | The Lantern Mares (herd of 3) | hollerhorn_mountains | silver dapple roans | Z/Z Rn/n, owl_eye/owl_eye |
| legend_dust_devil | The Dust Devil | the_scorch | dunskin, metallic | D/D Cr/n sheen/sheen bellows/bellows, stamina G ≥ 18 |
| legend_widow_fog | Widow Fog | mudcat_bayou | grey few-spot mare | G/n LP/LP PATN1/PATN1 ironfoot/ironfoot (CSNB: never seen by day, a lore hook) |
| legend_bankers_folly | The Banker's Folly | the_gilded_delta | escaped racehorse, chestnut sabino | SB1/n, speed G 20, glass_wind/n: speed with a hidden cost |
| legend_sawdust | Sawdust | the_whisperpines | huge bay roan mustang-draft | Rn/n, strength G 19, height G 18, ironfoot/n |

### h.12 Worked examples

All examples are verified by simulation in `tools/horse_genetics_check.py` (40,000 crosses each; run `python3 tools/horse_genetics_check.py`).

**Example A, cream colours: Buckskin (E/e A/a Cr/n) × Palomino (e/e A/a Cr/n)**
E: 1/2 E/e, 1/2 e/e. A: 3/4 A_, 1/4 a/a. Cr: 1/4 n/n, 1/2 Cr/n, 1/4 Cr/Cr.

| Foal | Probability |
|---|---|
| Palomino | 1/4 (0.250) |
| Buckskin | 3/16 (0.188) |
| Chestnut | 1/8 (0.125) |
| Cremello | 1/8 (0.125) |
| Bay | 3/32 (0.094) |
| Perlino | 3/32 (0.094) |
| Smoky Black | 1/16 (0.063) |
| Black | 1/32 (0.031) |
| Smoky Cream | 1/32 (0.031) |

Lesson: perlino, smoky cream and cremello look nearly the same. Only test breeding or the doctor tells them apart, and a cremello bred to a black always gives smoky blacks or buckskins.

**Example B, the frame risk: Bay Tovero stallion (E/E A/A TO/n O/n) × Chestnut Frame mare (e/e a/a O/n)**
All foals are bay (E/e A/a). TO: 1/2. O: 1/4 O/O, 1/2 O/n, 1/4 n/n.

| Outcome | Of all coverings | Of live foals |
|---|---|---|
| didn't take (O/O) | 1/4 | n/a |
| Bay Frame Overo | 1/4 | 1/3 |
| Bay Tovero | 1/4 | 1/3 |
| Bay Tobiano | 1/8 | 1/6 |
| Bay (solid) | 1/8 | 1/6 |

The predictor shows the 25% warning only if both frames are known. A minimal frame (a bald face and nothing else) looks solid, which is why the health panel exists.

**Example C, the hidden pearl: Palomino (e/e Cr/n) × Chestnut that secretly carries pearl (e/e n/prl)**

| Foal | Probability | What the player learns |
|---|---|---|
| Chestnut (n/n or n/prl) | 1/2 | nothing; half are hidden carriers |
| Palomino (Cr/n) | 1/4 | |
| Palomino Pearl (Cr/prl) | 1/4 | **proof**: the chestnut parent carries pearl. The book auto-infers it |

**Example D, leopard complex: Appaloosa leopard (LP/n PATN1/n) × Appaloosa varnish (LP/n n/n), both with low pattern_mod**

| Foal | Probability | Note |
|---|---|---|
| solid (n/n) | 1/4 | can still carry PATN1 invisibly |
| Leopard (LP/n PATN1/n) | 1/4 | |
| Varnish Roan (LP/n or LP/LP, no PATN1, low modifier) | 3/8 | about 1/8 of these would be Blanket or Snowcap if the modifier ≥ 50 |
| Few-Spot (LP/LP PATN1/n) | 1/8 | flagged night-blind (CSNB) |

**Example E, polygenic speed with appraised parents**: sire speed G = 16 with 4 heterozygous loci; dam G = 12 with 6 heterozygous loci. Expected foal G = 14 → mean genetic score 70. Variance in allele units: segregation 10 × 0.25 = 2.5, plus environment 2.24² = 5.0, total 7.5. Score SD = 5 × √7.5 = 13.7.

| Foal speed score | Probability |
|---|---|
| ≥ 90 | 0.07 |
| 80 to 89 | 0.16 |
| 60 to 79 | 0.54 |
| < 60 | 0.23 |

If only phenotypes are known (two mustangs scoring 84 and 72 in a population averaging 60), the expected foal score is 60 + 0.5 × (78 − 60) = 69. Same idea, wider uncertainty. That is the reason to pay the doctor.

---

## i. Acquisition besides breeding

### i.1 Wild taming: "Sweet-Talk" (our interaction)

Three phases, each a test of reading the horse. Mashing fails on purpose. Every window is given in milliseconds so it can be tuned.

**Phase 1, Approach** (on foot). Wariness runs from 0 to 100 and the horse bolts at 100. The ears and head show it; there is no meter on the HUD.

| Action | Wariness change |
|---|---|
| walking toward it inside its eyeline (within 30° of where it looks) | +4 per s |
| walking toward it outside its eyeline | +8 per s (surprise is worse than being seen) |
| crouch-walking | half of the above |
| running, or riding within 30 m | +25 per s |
| standing still | −3 per s |
| **Murmur** (hold F / LB): a pulsing ring; release on the beat, every 0.8 s | −12 per beat on time, +6 per beat off time |
| lasso on the horse (from up to 15 m) | wariness frozen; skip phase 2; phase 3 starts with Will +20; −20 starting bond |

**Phase 2, Offer** (within 2 m, wariness under 60). Hold out a hand or a treat. The horse sniffs for 1 to 3 s and moving resets the sniff. Its favourite treat halves the time and gives −20 wariness.

**Phase 3, Sit It Out** (mount). The horse has **Will** (100 at start). The rider has **Balance** (starts at 50, range 0 to 100). The horse bucks every 0.7 to 1.2 s (seeded sequence). Each buck is telegraphed for a set window: the ears flick and the head turns toward one side, then the body lurches the other way. The tell shapes are a head drop before a back-kick, a shoulder dip before a spin, and pinned ears before a rear.

| Player response | Balance | Will |
|---|---|---|
| lean opposite the lurch in the first 40% of the window ("Clean") | +12 | −14 |
| lean opposite in the rest of the window ("Ok") | +6 | −8 |
| lean the wrong way | −20 | +5 |
| no lean | −10 | 0 |
| any input outside a window (mashing) | −5 per input | 0 |

The horse is tamed at Will 0. At Balance 0, Cash is thrown comically, the horse runs 80 m, and phase 1 restarts at wariness 50. A clean taming takes 8 to 14 bucks, roughly 45 to 90 s in total.

| Tier | Share of wild horses | Tell window | Feints | Starting Will |
|---|---|---|---|---|
| common | 70% | 450 ms | none | 100 |
| fine (any stat score ≥ 80 or a rare colour) | 25% | 350 ms | 10% of bucks | 120 |
| legendary (§h.11) | 5% | 280 ms | 20% of bucks | 160 |

- **Feints** show the tell, then lurch the other way 150 ms later. A correct re-lean still counts as Ok.
- **Temperament**: hot and wary horses buck 15% faster. Calm and gentle ones buck 15% slower. Bold horses need +20 Will.
- **Tack**: the hackamore's `taming_settle_mult` 1.15 multiplies Will loss per correct lean.
- **Accessibility**: "Assisted taming" doubles every window and removes feints.
- **Result**: a tamed horse starts at bond 1 with 50 XP (bond 0 with 30 XP if lassoed). It can be kept, sold or released. Releasing gives +10 bond XP to your current horse, because it watched.

### i.2 Buying, stealing, rewards

- **Stables**: every anchor town stocks 4 to 8 horses from the regional breed mix, seeded per vendor per 2 game days. Papered breeders (Grand Terminus, Humble Pie) stock rare breeds with papers.
- **Stealing** NPC horses: a hook to systems for law and honor. A stolen horse has `flags: ["stolen"]` until the papers are forged or it is sold to a fence (systems).
- **Rewards**: story missions (story agent) can grant horses via `grant_horse(template_id)`. Templates are seeded genomes defined in the story data.
- **Starter horse: Biscuit** (story `horse_biscuit`; DECISIONS D31). Not a Morgan: the story makes her an Akhal-Teke mare Cash rode away from Harrowgate Hall in 1887 (two years old then, so about 8 in 1893: day 21 on the §h.4 age scale). Template `horse_biscuit` for `grant_horse` (fixed genes; the rest drawn from the `akhal_teke` founder frequencies with key `template|horse_biscuit`):

| Field | Value |
|---|---|
| breed / sex / papered | `akhal_teke` / mare / yes (registered name *Harrowgate's Imperial Consequence*; the papers are a Cover item in his saddlebag) |
| fixed coat genes | **e/e** (chestnut base; agouti drawn but invisible), **Cr/n** → colour `cream_chestnut` (Palomino); **sheen/sheen** → finish `metallic`; G n/n; no spotting; face `star`, legs `none` |
| display | "Palomino, metallic" (coats.json display rules) |
| fixed polygenic floor | speed G ≥ 15, stamina G ≥ 16 (she is the fastest horse in the gang, ch1_the_mail_must_go) |
| temperament | courage 55, calmness 35 (hot, bites strangers, adores Cash) |
| starting bond | level 3 (Saddle Pals) with Cash; she ignores the first whistle in ch1_overdressed by script |
| favourite treat | sugar cube |

`shine` makes her the game's most visible Cover hazard on four legs.

### i.3 Ownership limits

See §h.11: an active horse plus up to 39 owned. One active horse follows the player. A second "lead horse" can be led on a rope at ≤ canter (for horse deliveries).

### i.4 Tack

`tack.json` has 36 items across 6 slots. Stacking: `*_mult` multiply and `*_add*` add.

Rules:
- **No strict upgrades**: every item except the free starter in each slot (and plain keg shoes, the farrier baseline) has at least one downside on the same card.
- **Loadout caps** after stacking: gallop speed ×1.06, stamina drain ×0.80, turn rate ×1.10, acceleration ×1.06, throw resist +30.
- **Fitting screen**: the stable fitting screen shows before and after values in real units (m/s, m, s). Layout is the systems agent's.
- **Saddle kit**: saddle, stirrups, blanket and saddlebags (with their contents) are the rider's kit and move with him when he switches horses. Bridle and shoes belong to the horse.

| Slot | Items | Main levers |
|---|---|---|
| saddle | 8 (ranch, cutting, vaquero, army slick-seat, flat, race, side-saddle, sawbuck pack) | throw resist, long-gun slots (0 to 2), saddlebag mounts, stamina drain, speed. Flat, side-saddle and silk sheet carry `cover_leak_tag` (systems' Cover system) |
| stirrups | 4 | throw resist, mount time; tapaderos prevent dragging on a throw and stop brush damage |
| bridle | 5 | turn rate, turn response τ, skid cost, bond gain, calm rate, fear (blinkers × 0.85 but a shorter auto-avoid probe) |
| blanket | 6 | stamina in heat or cold, bond gain, show presentation |
| saddlebags | 5 | inventory slots and volume, extra rifle boot, sealed (dry) bags |
| shoes | 8 | per-surface grip rows (`surface_grip_mult`), wear life in km, race plates, ice and mud shoes, quiet pads |

### i.5 Saddlebag and weapon storage hooks

API exposed by the horse module (gunplay and inventory consume it):
```
horse.weaponSlotsLong(): number               // saddle.weapon_slots_long + bags.weapon_slots_long_add
horse.storeWeapon(slot, weaponId) / takeWeapon(slot)   // only within 2.0 m of the horse's flank; 0.6 s
horse.inventory: { slots, volume_l, mass_kg }  // counted in load_mult (§b.5)
horse.isReachable(): boolean                   // false when the horse is > 2 m away or downed
```
If the horse is carted or stabled, its stored items travel with it. Nothing is ever deleted.

---

## j. Other mounts and draught animals

- **Mule** (jack × mare, sterile): slower (gallop × 0.82), carries × 1.3, climbs to 48°, fear × 0.7, and **refuses obviously stupid orders** (drops over 3 m, even when pushed). Stats are the mean of the parents + 8 (hybrid vigour). Coat is the horse parent's colour, tinted. The best pack animal.
- **Hinny** (stallion × jenny): conception × 0.5, slightly smaller.
- **Donkey**: gallop × 0.65, carries × 1.4, climbs to 50°, fear × 0.6, brays at predators within 60 m (early warning). Colour genetics are not modelled in v1.
- Breeding mules from your own mares is allowed and recorded in the book. Mules cannot be bred (fertility 0; the doctor makes a joke about it).

**Wagons and stagecoaches (requirements only)**

| Vehicle | Animals | Top speed | Notes |
|---|---|---|---|
| buckboard | 1 to 2 horses | 9 m/s | |
| chuckwagon | 2 to 4 horses or mules | 6 m/s | camp |
| stagecoach | 4 to 6 horses | 10 m/s | heists, Plunkett pursuits |
| ore wagon | 4 to 8 mules | 4 m/s | Pickaxe |
| hearse | 2 Friesians or blinkered blacks | 6 m/s | comedy |

- Team speed = min over members of their gallop_mps × 0.6, capped by the vehicle. Pull = Σ pull_N. If load force exceeds pull, speed × (pull / load).
- Kinematic trailer model: a pole hinge to the lead pair, an articulated front axle, and turning radius from wheelbase. The horses animate their gaits against the wagon's speed.
- Each animal is a full horse record: killing one drops the team's speed; a spooked one adds lateral jerk. Players can cut a horse loose (1.5 s) and ride it (classic escape).
- The vehicle physics owner (engine or world agent) must emit speed and turn rate; we provide team composition and spooks.

---

## k. Master tunables and data schemas

### k.1 Master tunables

| Tunable | Value | Section |
|---|---|---|
| walk / trot / canter base speeds (m/s) | 1.6+0.004s / 3.4+0.008s / 6.0+0.016s | b.1 |
| gallop speed | 11.5 + 0.055 s (× size, mass, mstn, tack, condition) | b.1 |
| push multiplier | 1.10 | b.1 |
| A0 | 2.6 + 0.028 × accel_score | b.2 |
| top-speed accel falloff | 0.55 | b.2 |
| decel coast / brake / sliding stop (m/s²) | 3.0 / 9.0 G / 11.0 G | b.2 |
| grip budget a_max | 15.0 G m/s² | b.3 |
| skid duration / stamina cost / max slip angle | 0.6 s / 10 / 20° | b.3 |
| yaw response τ | 0.10 s | b.3 |
| ω_max halt / walk / trot / canter / gallop / push (°/s) | 100 / 110 / 95 / 75 / 55 / 45 | b.3 |
| keyboard steer ramp | 0.25 s | b.3 |
| stick steer curve exponent | 1.6 | b.3 |
| max body lean / pitch-lean smoothing | 12° / 0.12 s | b.3, c.3 |
| support spring frequency / damping ratio | 3 Hz / 0.7 | b.8 |
| gait band hysteresis | ±0.4 m/s | b.8 |
| step height / max climb | 0.45 m / 40° | b.4 |
| swim threshold (depth / withers) | 0.90 | b.4 |
| S_max base | 100 + stamina_score | b.5 |
| gallop drain / push drain / canter regen (per s) | 1.2 / 8 / 1.5 | b.5 |
| winded duration / gallop re-allow / push re-allow | 5 s / 25 / 40 | b.5 |
| auto-jump min run-up / max angle | 4 m / 35° | b.6 |
| max jump height | 1.0 + 0.006 agility | b.6 |
| crash speed threshold | 10 m/s frontal < 30° | b.7 |
| cliff probe distance / bands | d_stop + 2 m / 1.2, 3.0, 6.0 m | b.7 |
| forced-drop hold / damage | 1.0 s / 15% HP per m over 3 m | b.7 |
| auto-avoid look-ahead / correction / probe radius / min gap / override hold | 0.8 s / 25° (12° at push) / 0.5 m / 1.6 m / 0.3 s | b.7 |
| trample bands (m/s) | 3 / 7 / 11, max 80 damage | b.7 |
| rider launch / throw-to-control cap | 0.8 v + 1.5 m/s up / 2.5 s | b.7 |
| road assist capture distance / angle | 8 m / 35° | b.9 |
| road assist gains (lateral, heading) | 1.8, 2.5 | b.9 |
| bend lateral accel limit | 6.0 m/s² | b.9 |
| recall ranges by bond (m) | 100/150/250/400/600/2000 | d.1 |
| whistle cooldown | 3 s | d.1 |
| fear gain multipliers | k_temp = 1.5 − 0.01 × (courage + calm)/2; k_bond = 1 − 0.08 bond | d.4 |
| fear thresholds startle / rear-bolt / throw / riderless flee | 50 / 80 / 100 / 40 | d.4 |
| fear decay / calm / Easy Now (per s) | −10 / −30 / −60 | d.4 |
| gun-broke gain / cap | 0.004 per shot / 0.8 | d.4 |
| downed revive window / vet fee | 120 s / 5% value, $5 to $60 | d.8 |
| bond XP thresholds | 0/100/300/700/1400/2500 | e.1 |
| bond daily XP cap / absence decay | 250 per game day / none | e.2 |
| neglect penalty cap | 10% | e.3 |
| training cap per trait | +12 | f |
| gestation / breeding age / generation interval | 2 / 6 / ~8 game days | h.11 |
| polygenic loci per trait / points per plus allele | 10 / 5 | h.6 |
| coat mutation / special mutation / polygenic flip | 5e-5 / 5e-4 / 2e-3 | h.6 |
| base conception | 0.85 | h.11 |
| owned horse cap | 15 roster + 24 paddock | h.11 |
| taming Will / Balance / tell windows | 100-120-160 / 50 / 450-350-280 ms | i.1 |

### k.2 Schema: `breeds.json`
```
{ schema_version: int, stat_score_note: string, height_score_formula: string,
  breeds: [ {
    id: snake_case, display_name: string, species: "horse",
    height_m: { typical: number, min: number, max: number },
    temperament_tendency: "hot"|"spirited"|"steady"|"willing"|"wary"|"gentle"|"calm"|"bold"|"cheeky",
    uses: [string], regions: [region_id], rarity: "common"|"uncommon"|"rare"|"very_rare",
    price_usd: { min: number, max: number },
    polygenic_plus_allele_freq: { <trait_id>: 0..1 },      // all 13 traits of genetics.json
    base_stat_ranges_score_p5_p95: { <trait_id>: [int, int] },
    coat_allele_freq: { <locus_id>: { <allele_id>: 0..1 } }, // all coat + performance loci; each sums to 1
    special_trait_recessive_freq: { <special_locus_id>: 0..1 },
    notes: string } ],
  other_mounts: [ { id, display_name, species: "mule"|"hinny"|"donkey", sterile: bool, height_m, temperament_tendency,
                    regions, rarity, price_usd, stat_rule: string, modifiers: { gallop_speed_mult, max_slope_deg, carry_mult,
                    fear_mult, refuses_unsafe_terrain }, notes } ] }
```
A founder genome for breed B draws each allele independently from `coat_allele_freq`, each special allele with `special_trait_recessive_freq`, each polygenic slot as 1 with `polygenic_plus_allele_freq`, and `z_env ~ N(0,1)`.

### k.3 Schema: `genetics.json`
```
{ schema_version, notes,
  prng: { algorithm, seed_hash, gaussian, cross_key_format, wild_key_format, shop_key_format, draw_order: [string] },
  coat_loci | performance_loci: [ { id, symbol, gene, inheritance, alleles: [ { id, symbol, name, notes? } ],
                                    dominance_order: [allele_id], effect: string, wild_default_freq: { allele_id: p },
                                    genotype_effects?: { "C/C": {label, ...mults} } } ],
  special_trait_loci: [ { id, kind: "beneficial"|"cosmetic"|"deleterious", alleles: [N, r], expressed_when, effect: {..}, display,
                          wild_default_freq_recessive } ],
  polygenic_traits: [ { id, loci_count, alleles_per_locus, score_points_per_plus_allele, heritability_h2, heritability_note,
                        environment_sd_allele_units, score_formula, inbreeding_depression_points_at_f_0_25, drives, wild_default_plus_freq } ],
  phenotype_rules: { order, base, cream_states, dun, champagne, silver, colour_id, spotting{weights, rules_in_order}, roan,
                     leopard{hidden_when_spotting, table}, pattern_id, markings{score, face_thresholds, leg_thresholds, face_order,
                     leg_order, pattern_minimums, rule}, grey{age_unit, stage_ids, thresholds_years_heterozygous,
                     homozygous_threshold_mult, homozygous_max_stage, rule}, finish, phenotype_key },
  non_viable: [ { id, genotype: { locus_id: [allele_id, allele_id] }, real_basis, game_handling } ],
  health_conditions: [ { id, trigger, effect_het?, effect_hom?, display, real_basis } ],
  mutation: { coat_locus_rate_per_gamete, coat_mutation_targets: { locus_id: allele_id }, coat_mutation_rule,
              performance_locus_rate_per_gamete, special_trait_rate_per_gamete, special_trait_rule, polygenic_flip_rate_per_locus_slot },
  inbreeding: { method, founder_assumptions, consequences, ui_warning_thresholds, examples },
  reproduction: { base_conception_chance, conception_formula, age_penalty, non_viable_check, sex_ratio_female, species_crosses },
  growth: { game_day_note, gestation_game_days, stages: [ { id, from_day, to_day|null, rideable, follows_dam, body_scale } ],
            breeding_min_age_days, mare_rest_after_foaling_days, stallion_covers_per_game_day, stat_maturity, age_years_formula } }
```
Allele array order is the save-file index. It is append-only.

### k.4 Schema: `tack.json`
```
{ schema_version, design_rule, loadout_caps: { gallop_speed_mult_max, stamina_drain_mult_min, turn_rate_mult_max, accel_mult_max, rider_throw_resist_add_max },
  saddle_kit_rule, stacking, slots: [slot], grip_note, durability_note, price_note,
  saddles|stirrups|bridles|blankets|saddlebags|horseshoes: [ {
    id, display_name, price_usd, mass_kg, historical_basis,
    effects: { gallop_speed_mult?, accel_mult?, turn_rate_mult?, turn_response_tau_mult?, stamina_drain_mult?,
               stamina_drain_mult_hot?, stamina_drain_mult_cold?, stamina_regen_mult?, rider_throw_resist_add?, spook_fear_mult?,
               peripheral_spook_mult?, bond_gain_mult?, carry_capacity_add_kg?, jump_height_add_m?, hoof_wear_mult?,
               surface_speed_mult?: { surface_id: mult }, surface_grip_mult?: { surface_id: mult }, spook_fear_mult?, calm_rate_mult?,
               brake_decel_mult?, skid_stamina_cost_add?, open_time_add_s?, noise_mult?, inventory_slots?, volume_l?, weapon_slots_long_add?, ammo_capacity_mult?,
               cold_resist_c?, heat_resist_c?, show_presentation_add?, taming_settle_mult?, mount_time_mult?, ... },
    weapon_slots_long?, saddlebag_mounts?, lasso_horn?, durability?, starter?, race_legal?, requires?, sealed?, wear_life_km? (shoes; null = barefoot),
    cover_leak_tag?, notes? } ] }
```
An unknown effect key is ignored by the client with a dev warning. Effects are always numeric (or a map of numbers).

### k.5 Schema: `coats.json`
```
{ schema_version, notes, phenotype_key_format, render_order: [layer], render_notes, display_rules,
  colours:      [ { id, display_name, genetic_basis: { base, cream_state, dun, champagne, silver_visible },
                    recipe: { body_hex, mane_hex, tail_hex, legs_hex, muzzle_hex, skin_hex, eye_hex, hoof_hex,
                              dorsal_stripe_hex|null, leg_barring, dapples, points_from } } ],
  patterns:     [ { id, display_name, layers: [ { kind: "spotting"|"roan"|"leopard", mask, white_coverage?, params } ] } ],
  face_markings:[ { id, display_name, recipe: { white_boxes: [ { on, u, v, w_m, h_m } ] } } ],
  leg_markings: [ { id, display_name, recipe: { white_height_frac_of_leg, legs_affected } } ], leg_markings_note,
  primitive_marks: [ { id, display_name, recipe } ], grey_stages: [ { id, display_name, recipe } ],
  finishes: [ { id, display_name, recipe: { specular, metallic_tint } } ] }
```
The phenotype is the **factorised key** `colour|pattern|face|legs|primitive|grey|finish`. There are 140 × 98 × 5 × 4 × 2 × 7 × 2 ≈ 1.5 million composed looks. Every component exists in the file, and the renderer composes the layers. We did not list composed combinations one by one, because that would be a 1.5M-row file with no new information.

---

## l. Implementation order and pure-logic modules

### l.1 First playable paddock (Phase 1, prove the feel)

1. **Box horse rig + procedural walk/trot/canter/gallop** on flat ground with the footfall table, a debug slider for speed, and ears and breathing. Stop if it does not look alive.
2. **Locomotion step** (§b.8) with gait ladder input, KB+M and gamepad, camera-relative steering, chase camera per gait. **Tune here until it feels right.** Metrics: time-to-gallop, turn radius, how many inputs are needed to cross the paddock.
3. Stamina + diegetic cues + debug HUD arc.
4. Terrain: slopes, a mud patch, a sand patch, a shallow pond (to swim depth), a 0.4 m log (step), 1.0 m fence (auto-jump), 1.6 m wall (refusal), a 3 m and a 6 m drop, a tree line (nudge), and a prairie-dog-hole strip (stumble).
5. Mount/dismount (left, running, quick hop), throw and ragdoll.
6. Whistle, follow, wait, hitch post.
7. Spook test lane: a gunfire button, a fake rattlesnake, a train horn sound.
8. Then (Phase 3) genetics: pure modules first, then the pedigree book UI, then the ranch.

Acceptance for the paddock: a tester can gallop a figure-eight around two posts 30 m apart without touching anything, and never needs to press a key more than once to hold a gait.

### l.1b Feel playtest: courses, metrics, knobs, cadence

Feel is proven on four fixed courses, measured the same way every week, until every exit target holds for two weekly runs in a row. Courses are built in the paddock scene first, then rebuilt in the real world (Big Lonesome and the Whisperpines edge).

| Course | Length | What it tests |
|---|---|---|
| A. Hoof Gauntlet | 400 m | logs of 0.4, 0.9 and 1.3 m, a 1.6 m wall (refusal), a 3 m drop, a 7 m cliff (refusal), 90° and 180° turn gates, a 1.2 m ford |
| B. Mixed-terrain route | 2 km | road 600 m, prairie 400 m, forest 400 m, ford, rocky slope 300 m, mud 300 m |
| C. Town street | 300 m | 40 pedestrians, 6 wagons, boardwalks: ride in, dismount, run inside and out, running mount |
| D. Forest slalom | 800 m | one tree per 25 m², gaps of 2 m or more, stumps and rocks 0.2 to 0.6 m |

| Metric | How measured | Exit target |
|---|---|---|
| unintended solid collisions at canter or faster | telemetry per km, courses B and D | ≤ 0.2 on B, ≤ 0.5 on D |
| tree-clip rider falls | telemetry, course B | 0 |
| rider falls not caused by the player | telemetry, all courses, per hour | ≤ 0.2 |
| time to turn 90° at canter | course A gate | ≤ 1.3 s |
| time to turn 180° at gallop (with Whip-Around or skid) | course A gate | ≤ 1.8 s |
| inputs needed to hold a gait for 60 s | input log | 1 |
| input to first visible horse response | high-speed camera on the browser | ≤ 1 frame after the input is read |
| failed running mounts | course C, 20 tries | ≤ 1 |
| player-rated riding feel (1 to 5) | survey after each course | ≥ 4.2 on KB+M and gamepad |
| blind preference vs the strongest genre benchmark | same course types, order randomised | ≥ 70% prefer ours on responsiveness, ≥ 60% on weight |

Tuning knobs for A/B tests (default in the middle):

| Knob | Arms |
|---|---|
| auto-avoid correction (°) | 15 / 25 / 35 |
| probe look-ahead (s) | 0.6 / 0.8 / 1.0 |
| gallop ω_max (°/s) | 50 / 55 / 60 |
| grip budget a_max on dirt (m/s²) | 13 / 15 / 17 |
| max body lean (°) | 8 / 12 / 16 |
| yaw response τ (s) | 0.08 / 0.10 / 0.14 |
| mounted camera lag (s) | 0.15 / 0.25 / 0.35 |
| fear decay (per s) | 8 / 10 / 12 |

**Cadence**:
- **Nightly**: a ride bot runs courses B and D 200 times on each build. A rise of more than 20% in collisions per km fails the build. Locomotion is deterministic for a fixed input recording, so any run can be replayed exactly.
- **Monday**: tuning build with telemetry and input recording.
- **Tuesday**: 6 to 8 internal testers, 90 minutes each, half on KB+M and half on gamepad.
- **Wednesday**: review data and pick at most two knobs to A/B.
- **Thursday**: A/B session. **Friday**: lock the winning values in the data and tunables files.
- **Every second week**: 10 fresh external players, so the team's own habits do not hide problems.

### l.2 Pure modules (no rendering imports; Vitest)

| Module | Responsibility | Unit tests |
|---|---|---|
| `rng.ts` | fnv1a32, mulberry32, gauss | known-answer vectors match `tools/horse_genetics_check.py` (fnv1a32("abc") = 0x1A47E90B; first 5 mulberry32 outputs for seed 1); same key gives same sequence |
| `genome.ts` | types, encode/decode save format, founder from breed | round-trip encode/decode; founder allele frequencies over 10k draws within ±0.01 of the breed table; append-only allele index guard |
| `phenotype.ts` | genotype → phenotype key | table tests: e/e any A → chestnut; Cr/prl → cream_pearl; silver on chestnut invisible; W hides roan; SB1/SB1 → sabino_white; TO+O+SB1 whiteness ≥ 0.95 → medicine_hat; grey stage thresholds G/n vs G/G at day 0/2/10/45; markings minimums; exhaustive colour and pattern sets equal coats.json ids |
| `cross.ts` | the cross, mutation, non-viability, conception | worked examples A to D within ±0.015 over 40k seeds; determinism (same key, same foal); O/O and W/W → did_not_take; mutation rates within 3 SD over 1M gametes; draw-order parity with the Python checker for 100 fixed keys |
| `polygenic.ts` | G, score, env, EBV | score clamp; h² realised in a p = 0.5 population ≈ table value (regress offspring on midparent over 20k crosses; slope within ±0.05 of h²); Example E distribution |
| `kinship.ts` | tabular kinship, F | full sibs 0.25, half sibs 0.125, parent × offspring 0.25, first cousins 0.0625, unrelated 0; depth limit; founders by herd |
| `inference.ts` | pedigree constraint solver + test-breed evidence | two bays → chestnut foal marks both carriers; cream-pearl foal proves prl; grey foal proves grey parent; P(no red carrier) after n non-chestnut foals |
| `predictor.ts` | probability table for a pairing with unknowns | known-genotype results equal exact Punnett enumeration; unknown loci use priors; probabilities sum to 1 including did_not_take |
| `stats.ts` | genes + training + tack + condition → derived values | every formula in §f at reference inputs; tack stacking (mults multiply, adds add); breed extremes stay in sane ranges (gallop 9 to 18 m/s) |
| `locomotion.ts` | §b.8 step, grip circle, skid, auto-avoid, cliff probe | 0 → gallop time 4.8 ± 0.1 s for the reference horse; turn radius at gallop 14.8 ± 0.5 m on dirt and 22.6 ± 0.5 m on mud; stop distances §b.2; skid triggers only above grip; cliff bands §b.7.5; stamina gallop duration 125 ± 2 s; slope caps; water states; never moves faster than v_target + epsilon |
| `fear.ts` | fear meter, multipliers, thresholds | §d.4 worked-example table reproduced exactly; decay starts after 0.5 s; calm rates; habituation; gun_broke effect; riderless flee at 40 |
| `bond.ts` | XP, levels, decay, floors | level floors never drop without abuse; daily caps |
| `growth.ts` | age, stages, years mapping | stage boundaries; years at day 5 = 3.0, day 45 = 15.0 |
| `value.ts` | market value hook | monotonic in stats and rarity; papered × 1.2 |

`tools/horse_genetics_check.py` is the executable reference for `rng`, `phenotype` and `cross`. The TS port must reproduce its draw order exactly. Test: for 100 fixed keys, the TS foal genome equals the Python foal genome.
