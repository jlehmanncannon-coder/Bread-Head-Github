# Decisions that settle differences between specs

Owner: continuity editor. BRIEF section 10 is D1–D7 and D10 and is final. Everything else was ruled while
reconciling gunplay, horses, systems, story, AI and world on 2026-12-12. Each entry: **ruling**, *reason*,
files changed. Contracts that follow from these are in [`INTERFACES.md`](INTERFACES.md). Run
`python3 tools/check_consistency.py` after any data change.

## From the brief (section 10)

1. **Names:** Cover (0–100, higher safer), Hunch (per member), Decency (key `decency`; story key `honor`), Nerve (pool), The Gilded Hour (ability, spends Nerve), the Courtesy, the Grim Particulars.
   *Brief.* Applied in gunplay.md (Poise → Nerve), bible.md, plot.md, characters.md, jokes.md, ch1 scripts.
2. **Ids:** region and settlement ids are `data/world/world.json`'s.
   *Brief.* Applied in D11.
3. **Physical cover:** `cover_low`/`cover_high`/"cover point" in AI and kit; `shelter` in rules code; on screen "Duck behind", never "Cover".
   *Brief.* systems.md 2.3.5, gunplay.md K.5, controls.json `take_cover` note, ch1_bottles_and_manners, ch1_wages_of_sin, plot.md.
4. **Clock:** 1 game day = 48 real minutes.
   *Brief.* Units checked in D38.
5. **Story shape:** seven chapters + epilogue, 67 missions; every mission has a `choice` block.
   *Brief.* Checked by tools/check_consistency.py; all chapter tables remapped (D22–D24, D51).
6. **Ownership:** gunplay owns ballistics, damage, handling, melee, thrown, lasso, the Gilded Hour; systems owns meters, law, agency rules, economy, controls.json; AI owns how NPCs fight; horses owns the inside of the horse.
   *Brief.* Applied in D9, D12, D18, D46.
7. **Player:** Health 150; walk 1.5, jog 3.5, run 5, sprint 7 m/s.
   *Brief.* data/systems/player.json `pools.health.base` 100 → 150; systems.md 2.1; gunplay.md C.1.

## Rulings made in reconciliation

8. **Difficulty presets are Greenhorn, Hand (default), Old Hand, Purist everywhere** (ids `greenhorn`, `hand`, `old_hand`, `purist`); gunplay's Relaxed/Standard/Hard/Legend map 1:1 in that order. Aim-assist presets (Off/Precision/Standard/Relaxed) are a separate setting and keep their names.
   *Systems owns presets; AI already mapped this way.* gunplay.md (F, K.3, K.4, K.11, L.1, App. 4), ai.md (all tables, A8), systems.md 21.2, data/ai/difficulty.json (`display_name` added; legacy ids kept because tools/ai_validate_data.py checks them; code keys by `systems_preset_id`).
9. **Melee numbers are gunplay's, fists included;** systems keeps crime/Cover/Decency hooks and the grapple/hogtie inputs. Guard blocks 70% (gunplay's block ×0.3), not 80%.
   *Brief 10.* systems.md 2.4, gunplay.md D.13, player.json `melee.guard_block` 0.8 → 0.7 and `owner_note`.
10. **Tone of violence:** bloodless toy violence (paint chips, small puff).
    *Brief.* gunplay.md App. 4 #8 closed.
11. **Region ids fixed** to `the_whisperpines`, `the_gilded_delta` in all systems data.
    *Canon is world.json.* agency.json `home_turf_regions`; economy.json `region_mult` keys; encounters.json templates; law.json `regions[].id`.
12. **Nerve pool and refills:** systems owns pool, cap (100 → 150 only via the Cool Head habit), passive (0.4/s to 40) and consumables; gunplay owns amounts for style events (hat +10, rope +15 ...), summed under systems' +30 per 10 s cap. Gilded Hour tiers no longer raise the cap. Upgrade keys `poise_gain_mult`, `trick_shot_poise_mult` are legacy names for Nerve.
    *Two refill tables and two cap mechanisms existed.* gunplay.md F.1–F.3, F.6; systems.md 2.1; player.json `nerve` (+fine_meal, brandy, hot_bath, clean_outfit).
13. **"On the Account" is one mechanic:** the Family Purse signet charge (systems 7.2) has that name; Gilded Hour tier 5 is the same charge billed per second ($2/s doubling every 2 s, cap $64/s) to the family, not the wallet: `fortune_drawn`, 1 ledger mark, Trail +20 + 1/$10, Major `money` deed on gang within 30 m with LOS. Unlock flag `global.on_the_account` (default Chapter 6 start).
    *Gunplay and systems had two family-money mechanics with different costs.* systems.md 7.2, gunplay.md F intro/F.3, cover.json `family_purse.signet_credit` (`display_name`, `gilded_hour`), bible.md 6.5.
14. **The Valet (Gilded Hour tier 3) is a remembered Mr. Pomfrey** (`chr_pomfrey`, Cash's valet at twelve; persona "the Valet" in characters.md).
    *The bible already had him.* gunplay.md F.3, characters.md (Pomfrey entry), bible.md 6.5.
15. **Hard Questions = systems' Squint; In the Know = systems' Confidant.** Player-facing names are the story's; data keys `squint`, `confidant` stay. Triggers: a member at Hunch 100 or displayed Cover < 20 (highest-Hunch eligible member). Captain, Lettie, Virgil `hard_questions_eligible: false`. Losing the Deny duel makes a `can_confide` member In the Know (story rule), else Hostile Knower. Story-scripted In the Know (Dee, Corny) do not count toward the cap of 3.
    *Two designs of the same confrontation.* systems.md 6.2, 6.9; cover.json `squint`, `confidant_display_name`, `member_defaults.hard_questions_eligible`; bible.md 6.1.
16. **Gunplay controls settled in controls.json:** Gilded Hour Z / L3+R3; alt-fire Mouse3 / LB; interact F / Y; Draw Points 1–7 and the D-pad; last weapon Tab tap (pad unbound); holster X / re-tap Draw Point; ammo type hold R / hold X; quick melee G tap / RB tap; shoulder swap Y / R3; quick items moved to 8 9 0 and a pad pocket wheel (LB hold, unarmed).
    *Gunplay's proposal collided with E, Q, H, T, V, Z, F and the systems D-pad.* controls.json (bindings, conflicts C2–C11), gunplay.md I.2 and App. 1, systems.md 20.
17. **Horse controls settled:** mount F/Y (hold 0.4 s own horse = horse menu); gait down tap S (no Ctrl: Ctrl+W closes the tab); cruise C, brake hold S; sidestep Alt+A/D, pad D-pad L/R unarmed; pad jump RB; pad calm/pat D-pad Down; whistle H / D-pad Down tap.
    *Horse doc used E, Q, Ctrl, C, X, LB, R3, D-pad Up.* controls.json, horses.md b.9.
18. **Lasso is gunplay's;** systems listens to `gunplay.lasso_attach`. The story's "Tangle" pips are Snare (systems 9.5).
    *Brief 10; one capture meter.* controls.json C4, ch1_cordially_invited.md.
19. **Gunsmith reputation is one Territory-wide value** (levels 0/200/600/1,400/3,000, gunplay owns levels and gating, systems records spend); `unlock.min_gunsmith_rep` is a level. Weapon mastery stays per model and gates blueprints only; Habits and Feats never gate parts.
    *Per-gunsmith rep was unreachable with a $2,500 lifetime upgrade budget spread over 10 towns.* gunplay.md H.6.
20. **The player-facing name of the slip prompt is "Habit Check"** (story's); data key `reflex` stays; window 3.0 s; hold = stifle (rough), tap = indulge (refined). `[HABIT CHECK: ...]` tags compile to a forced Habit Check.
    *Story and systems named one prompt twice.* systems.md (all "Reflex" → "Habit Check", 6.5.2 note), bible.md 6.3.
21. **Story `cover: N` deltas** become Hunch −N on each listed witness; no witnesses, no effect. A bare `cover` Effect shifts every active member's Hunch by −delta. Story `loyalty` is systems' `fondness`.
    *Cover is derived from Hunch in systems, a direct meter in the bible.* systems.md 6.10, bible.md 6.1, INTERFACES.md 1.
22. **Cover across seven chapters:** start Hunch 30 (story's Cover 70); target mean Hunch 30, 36, 42, 48, 55, then held; chapter_mult 0.7–1.2 ×7; slip director suspended while `global.cover_retired` (end of Chapter 5).
    *Systems assumed six chapters and a Cover that runs to the end.* cover.json `slip_director`, `member_defaults.start_hunch`; systems.md 6.5.1, 23.
23. **Money curve remapped to seven chapters** with the same totals ($12,520 earned, $10,800 spent, $1,720 final); Ch6 (exile) dips. Income brackets gain `ch7`.
    *Six-row table.* economy.json `money_curve`, `income_targets_per_real_h_c`, `mission_income_share`; systems.md 11.3, 11.5, 23.
24. **Dossier tier floor/cap by chapter:** [1,1] [1,2] [2,3] [2,4] [3,4] [3,5] [4,5].
    *Ch7 is Grand Terminus, agency home turf.* agency.json `dossier.chapter_floor_cap`; systems.md 9.1.
25. **The systemic Kangaroo Court stays recoverable;** the story's Chapter 5 reveal is scripted and sets `global.cover_retired`.
    *Systems open question 3.* systems.md 26.
26. **Trust (0–100) is a systems meter** live after `global.cover_retired`, start 20 + 5 per In the Know ± 10 by average Cover over Ch1–5; Effect kind `trust`.
    *Bible defines it; no spec owned it.* cover.json `trust`, systems.md 6.10.
27. **Mounted shooting reads the horse's `mount_sway`:** hip × (1 + 4.0 sway), ADS × (1 + 2.9 sway), bob 2.2 sway degrees, apex from `stride_phase`; horse also emits `gait`, `stride_hz`, `suspension`, `airborne`.
    *Gunplay's gait table and the horse's sway disagreed on trot; this keeps gunplay's canter/gallop tuning and the horse's gait knowledge.* gunplay.md E.7, horses.md b.9.
28. **Statuses `evening_dress` (outfit tag `formal_wear`) and `scrubbed`** (1 game day or a river/trough wash; Minor `formal_wear` deed on arrival in camp, story's −2) are systems statuses applied by the capture loop.
    *Story statuses had no systems home.* systems.md 10.1, 10.6; INTERFACES.md 5.
29. **Chapter 1 teaches the Gilded Hour as designed:** on-tick shots, no target marking, Fontcourt's voice kept, christening watch ticks; jokes untouched.
    *Script taught "FOCUS" with six marks.* ch1_bottles_and_manners, ch1_horse_sense, ch1_wages_of_sin, plot.md, jokes.md, characters.md, bible.md 6.5.
30. **Cash's starting revolver is `ht_presentation_arbiter`, crest filed off** (no Cover risk until a crest is restored; no finish slot). `ironbark_navy_conversion` becomes a tier-1 shop gun. Ottilie's free "Light Spring" is `action_light_trigger`; "Re-cut Crest" is a UI-only locked tile.
    *Story's presentation-grade revolver existed in data but was gated to Chapter 2.* weapons.json (two `unlock`s, one special rule), ch1_fine_craftsmanship.md.
31. **Biscuit is the starter horse:** Akhal-Teke mare, `cream_chestnut` (Palomino) + `metallic`, template `horse_biscuit`; horses add a derived `shine` (0..1) that feeds a Minor Cover deed at ≥ 0.6 in camp.
    *Horse doc's starter was a Morgan; Shine had no definition.* horses.md f, i.2; characters.md 11; ch1_overdressed, ch1_horse_sense.
32. **Ranch:** one of the world's 7 `ownable_ranch` POIs may be bought; systems owns deed, upgrade and upkeep prices; horses owns capacity 6/12/24.
    *Ownership was "systems/story" in the horse doc and absent from systems.* horses.md h.11.
33. **Prices aligned with the price index:** rifle box $1.00 (band $0.50–1.50, specials ×4); fine firearm $60–$400; upgrade parts $1–$100; new rows for rare horses ($900–2,500), horse feed, remedies, vet, breeding stall; Arabian $1,000–2,500 and Akhal-Teke $1,200–2,500 (were to $5,000); horse feed and remedies cut ~10× (hay $1 → $0.10, Get-Up Tonic $15 → $3); stable hand $1 → $0.25/day.
    *Outliers below.* economy.json `price_index`; breeds.json; horses.md e.3, g; systems.md 11.1.
34. **Wild herds anchor on the world's 10 `wild_horse_range` POIs;** two herds added (Buttermilk carriage stock, Delta isle ponies); burros roam without a POI.
    *World placed 10 ranges; horse doc had 9 herds at guessed coordinates.* horses.md d.9.
35. **Lettie's "rock salt" rifle beat uses `c44_40_wax`** (rock salt exists only for shotguns); the joke "Mostly." stays.
    *Story need vs data.* ch1_bottles_and_manners.md.
36. **The ch1 jammed cylinder is condition, not a new mechanic:** the mission sets the revolver's condition below 30 (misfires) and Ottilie restores it.
    *Only the Ostrander jams above 30.* ch1_fine_craftsmanship.md note (builder).
37. **Health cap 180:** base 150, Hide habit +10 per rank (was +20 on base 100).
    *Keeps the brief's 150 and gunplay's TTK tuning.* player.json `pools.health.max`, progression.json `hide`, `pool_caps_at_full_ranks`; systems.md 2.1, 15.1, 23.
38. **Time units:** "week" means a game week of 7 game days (5.6 real hours); per-minute environmental rates are real minutes; all horse breeding times stay in game days (gestation 2 = 96 real min).
    *Mixed units in gunplay H.5/H.6 and horses.* gunplay.md H.5, H.6; horses.md d.8.
39. **Camp moves use the world's 13 `gang_camp_candidate` POIs** in the current story region; no gang camp in Chapter 6 (exile).
    *Systems assumed 2–3 authored sites per region.* systems.md 12.7.
40. **Simulation runs at 60 Hz fixed** (engine `FixedStepper`).
    *AI A1.* systems.md 1.2, 23; ai.md A1.
41. **Kit colliders carry `material` and tags `ladder`, `window`, `flippable`** (coordinator already added them).
    *AI A2, A3.* ai.md A2, A3.
42. **Gunplay–AI contract:** gunplay emits `gunplay.near_miss` and `gunplay.block_destroyed`; K.3 hit roll stays authoritative and accepts AI multipliers and the hit-spacing rule (early hit → miss); player scopes glint to NPCs symmetrically.
    *AI A4, A6, A12.* gunplay.md K.3, K.4, K.12.
43. **Systems publishes `player.shelter`** (`none|in_cover|peeking|leaning|blind_firing`), normal, peek position, aim ray each tick.
    *AI A5.* systems.md 2.3.5.
44. **Agents use capture stance (nets, lassos) on gang members who fight them;** never lethal, never carry them off, never say Cash's name in their hearing.
    *AI A9 vs bible 5.4.* systems.md 9.7, gunplay.md K.9.
45. **Each agency tool exists once in `agency.json` `tools`** (Snare/restraint values); Parcel Gun net +60 like the thrown net; catch-pole, bolas, thrown net, phial need gunplay physical entries (Gaps).
    *AI A10.* agency.json `tools`, systems.md 9.4.
46. **NPC health is AI's:** Chaperone 220, Brute 140, Crank Gunner 120, bounty hunters 160/175, leader 400.
    *AI A11.* gunplay.md C.1, systems.md 8.6.
47. **Alerted combat sight 350 m by day;** crime witnessing and recognition keep 45/15 m.
    *AI A13.* systems.md 1.5.
48. **H.T. railroad guards and Ironside shoot to kill;** only Plunkett is nonlethal.
    *AI A14, bible 5.5.*
49. **"Winded" in gang missions:** HP 0 with a companion within 20 m → 10 s down, companion revives in 2 s to 30% HP, once per checkpoint.
    *AI A15; fits "setbacks, not fail screens".* systems.md 2.5.
50. **AI owner questions 3–5 decided as AI proposed:** companion kill share 25–35%; agents give up after a 180 s stalemate; NPCs never dodge projectiles. Questions 1–2 are with the owner.
    *Tuning, not taste.* ai.md open questions.
51. **Region gates open by chapter:** Whisperpines Ch3, Hollerhorn Ch4, Scorch Ch5, Mudcat Ch6, Gilded Delta Ch7, Hickory Hollows epilogue; Big Lonesome and Buttermilk open. Consequence: gunsmith tier 2 (Pickaxe, Last Resort, Second Thoughts) first reachable in Ch4, tier 3 (Grand Terminus) in Ch7.
    *World proposed six gates; plot order fixes them.* progression.json `chapter_unlocks.region_gates`; systems.md 15.3.
52. **Decency starts at +5** (systems), not the bible's 0.
    *Systems owns meters; same band.* bible.md 6.2.
53. **Cover band 40–59 is "Frayed"** (systems data id `frayed`).
    *Bible said "Fraying".* bible.md 6.1.

### Price outliers found (item 15)

| Item | Was | Index | Fix |
|---|---|---|---|
| .45-70 / .50-70 box of 20 | $1.40–$1.50 | $0.75 | index raised to $1.00, band ±50% |
| .45-110, .44-90, .451, .577, .30-40 boxes | $2.20–$6.00 | — | premium calibres allowed ×4 (unchanged) |
| Express Double Rifle / Best Grade | $400 / $350 | $60–$250 | band widened to $400 (the joke is the price) |
| Gold Wash, Gold Inlay, 8x scope | $45–$65 (×1.4 class) | $3–$40 | band $1–$100 |
| Akhal-Teke, Arabian | to $5,000 / $3,500 | prize $900 | capped $2,500; new row |
| Horse hay, treats, tonics | $1–$15 | man's food $0.10, tonic $0.50 | cut ~10× |
| Stable hand | $1/day | $0.25/day | $0.25 |
| Vet fee | 5% vs 15% in one doc | — | 5%, $5–$60 |
| Navy Conversion $8, Trapdoor $12 | below band | — | kept: worn/surplus guns |

## Gaps (a spec assumes it, no spec provides it)

| Gap | Suggested owner |
|---|---|
| Gang roster traits (perceptiveness, gossip, class_resentment, worldliness, can_confide, vice, fondness, hard_questions_eligible) for the 16 members | story |
| Minigames the plot assumes and systems lacks: Keep It Down (ch1), baking (ch2), dance (ch2, ch4), axe throw, log roll, two-man saw (ch3), social con (ch4), trapping (ch6) | systems (`activities.json`); P5 for card games |
| A global item registry (heirlooms: christening watch, card case, cufflinks; tonics; outfits) with `item_interface_fields` | systems |
| Physical entries for thrown net, bolas, catch-pole, sleeping-draught phial; a `fists` melee entry | gunplay (`weapons.json`) |
| Ranch deed/upgrade/upkeep prices; roster slot prices (slots 6–15); equine insurance row | systems (`economy.json`) |
| Story horse templates (`horse_biscuit`, `horse_turnip`, `horse_mrs_doyle`, `horse_sir_reginald`) as data for `grant_horse` | horses (format), story (choices) |
| Which mission sets `global.cover_retired`, `global.on_the_account`, Gilded Hour tier flags 2–4 | story |
| Deterministic Rapier configuration | engine |
| `meta.barrable`, `meta.interior`, storey info on kit buildings | kit core |
| Gunsmith tier 2 unreachable until Ch4 under D51 (Ch1–3 have tier-1 shops only) | gunplay (consider tier 2 at Humble Pie or Splinter) |
| Hard Questions and Kangaroo Court scenes per member | story |

## Needs the owner

1. **Should any enemy react to the Gilded Hour?** Recommend: no, except one Purist-only boss taunt.
2. **Fake surrender (trick shooters, visible tell, never on Greenhorn): keep or cut?** Recommend: keep.
3. **Can the player own more than one ranch?** Recommend: one.
4. **Hardcore Horses (permadeath with insurance) in v1, or later?** Recommend: later; ship downed-not-dead only.
5. **The gunmaker "Pomfrey & Dunmore" shares a surname with Mr. Pomfrey: keep as a joke or rename the maker's display name?** Recommend: rename the maker (ids unchanged).

## For the world designer (do not edit world files; please pick these up)

- Plot places with no world id yet (the follow-up in progress should cover them): Coyote Elbow camp, Coyote Creek and Coyote Bridge, Dry Wash, Halfway Tank, Coffin Bend, Thorne's Crossing (Ch1); Applejack Orchard camp, Sweetbriar Stud (Ch2); Sawdust Hollow camp, Widowmaker Trestle (Ch3); Frostbite Ridge camp, Glory Hole Mine, Red Shelf Quarry (Ch4); Fort Contrition, Last Resort Grand Thermal Spa (Ch5; world has `the_grand_bath_pavilion`); Stiltwater (Ch6); Union Terminal, Territory Courthouse, Palace of Progress, Imperial Opera House (Ch7). Every hub settlement and region in plot.md exists.
- Wild-horse range tags use non-breed ids (`draft`, `mountain_pony`, `hackney`, `hill_pony`, `marsh_pony`, `marsh_tacky`); horses.md d.9 pools win; please tag with `breeds.json` ids.
- POI `pemberton_folly` reuses a retired canon name (the Pemberton agency); consider renaming the display name.
- Tag H.T.-owned trains, depots and land offices (`owner: ht`), used by Decency, Law and Agency.
- Region gates confirmed in D51; add `opens_chapter` to `region_gates_proposal` if you want it in world data.
- Numbers confirmed against other specs: 29 settlements, Grand Terminus 48,000, 10 ranges (horses d.9), 7 ownable ranches (D32), 13 camp sites (D39).

## For the AI designer

- Applied in ai.md and difficulty.json (D8, D40–D50). If you rename `difficulty.json` preset ids to the systems ids, update `tools/ai_validate_data.py` in the same change.

## For the nature designer (spec in progress)

- Use the 48-minute day; express durations in game hours/days or real seconds with the unit in the key.
- Use `world.json` region ids (`the_whisperpines`, `the_scorch`, `the_gilded_delta`, ...).
- Ground surfaces: use the horse doc's surface ids (`design/horses.md` b.4) so grip, footprints and tracks agree.
- Pelt, meat and fish prices against the systems price index (`economy.json`: rabbit $0.15 ... legendary $40; ×0.5/×1.0/×1.6 by quality); hunting yields are systems' (11.9), pelt quality inputs are gunplay's (C.5).
- Bloodhounds are yours (agency tool `bloodhound_pair`, Snare +25 on tackle); weather drives gunplay wind (`WIND_BASE_MAX_MPS` 8) and horse surfaces.
