# Interfaces between systems

Owner: continuity editor. What each system may read, change and expect from the others. Code against
this; the owning spec has the full rules. Rulings referenced as D*n* are in [`DECISIONS.md`](DECISIONS.md).
Rules code speaks in `Effect`s (`rules/src/core/effects.ts`) and `EventBus` events (`rules/src/core/events.ts`).
Money is integer cents in code (`_c`); data written by gunplay and horses uses `price_usd` and is converted ×100 at load.

## 1. Meters and pools

| Meter | Range | Owner (rules) | Data | Who may change it, and how |
|---|---|---|---|---|
| Health (player) | 0..150, cap to 180 via Hide habit | systems | `player.json pools.health` | gunplay damage (`health` Effect from hits); systems falls, drowning, tonics, regen per difficulty |
| Stamina | 0..100, cap 150 | systems | `player.json stamina` | systems only |
| **Nerve** | 0..100, cap 150 (Cool Head) | systems | `player.json nerve` | gunplay spends it (The Gilded Hour) and grants style gains (sum ≤ +30 per 10 s); systems refills (passive 0.4/s to 40, coffee, cigars, meals, sleep); Habit Check stifle −10 (D12) |
| **Cover** | 0..100, higher safer; derived | systems | `cover.json cover_display` | nobody writes it: `100 − (0.6 × max Hunch + 0.4 × mean Hunch)` over active members; story starts at 70 (D22); retired at `global.cover_retired` |
| **Hunch** (per member) | 0..100, floors 0..35 | systems | `cover.json hunch` | Cover deeds (witnessed), gossip diffusion, `hunch` Effects; story `cover: N` → Hunch −N per witness (D21) |
| Camp Gossip G | 0..100 | systems | `cover.json gossip` | witnessed deeds, newspapers, Yarns |
| Polish (hidden) | 0..100 | systems | `cover.json polish` | luxuries, capture (→100), rough living |
| Grime | 0..100 | systems | `player.json grime` | weather, brawls, baths |
| Fondness (per member; Effect `loyalty`, display "Loyalty") | 0..100 | systems | `cover.json member_defaults.fondness` | `loyalty` Effects (story), chores, companion activities |
| **Trust** | 0..100 | systems | `cover.json trust` | live after `global.cover_retired`; `trust` Effects (D26) |
| **Decency** (story key `honor`) | −100..100, start +5 | systems | `honor.json` | Deeds via the pipeline; `decency` Effects (story `honor: N` → `decency` N) |
| Regional Standing | −100..100 per region | systems | `progression.json regional_standing` | Deeds in region |
| Bounty / Masked bounty | cents per region, ≤ $2,000 | systems (law) | `law.json` | witnessed crime reports; `bounty` Effect |
| Response Tier | 0..4 per region | systems (law) | `law.json tiers` | law only |
| **Trail** | 0..100 per region | systems (agency) | `agency.json trail` | heat sources, `trail` Effect |
| **Dossier** | ratchet; Tier 1..5 clamped by chapter | systems (agency) | `agency.json dossier` | heat sources, `dossier` Effect |
| **Snare** (player) | 0..100; 100 = Plunketted | systems (agency) | `agency.json snare`, `tools` | agency tools (values in `agency.json tools`), struggle; `snare` Effect |
| Spirits (camp) | 0..100 | systems | `economy.json camp.spirits` | camp events, jobs |
| Fed / Rested | 0..100 / buff | systems | `player.json` | meals, sleep |
| Weapon condition, mastery, gunsmith rep | 0..100 / level 1..10 per model / level 1..5 Territory-wide | gunplay | `weapons.json`, gunplay H | gunplay; systems reports money spent at gunsmiths (D19) |
| Horse HP, stamina, fear, bond, hunger, cleanliness, `shine` | per horse | horses | horses.md d–f | horses only; others send events (shots, care) |
| NPC HP, morale, suppression, Daze | per NPC | AI (HP, behaviour); gunplay (damage, morale costs) | `data/ai/archetypes.json` | gunplay hits; AI |

## 2. Events (`rules/src/core/events.ts`; each area declares its own)

| Event | Emitter | Payload | Listeners |
|---|---|---|---|
| `deed` | any (via systems Deed pipeline) | `{deed_type, actor, target, pos, t, magnitude, masked, tags}` | law, decency, cover, town talk, agency, progression |
| `ai.witness` | AI | `{npc_id, deed_id, channel, clarity, identified, t}` | systems perception consumers |
| `gunplay.shot_fired` | gunplay | `{pos, weapon_id, weapon_category, noise_radius_m, impulse_Ns, shooter}` | AI hearing, horses fear, systems Deeds |
| `gunplay.near_miss` | gunplay | `{projectile_id, shooter, target, pos, closest_m}` (< 1.5 m) | AI, player suppression |
| `gunplay.hit` | gunplay | `{target, zone, damage, nonlethal, shooter, weapon_id}` | AI, systems, missions |
| `gunplay.block_destroyed` | gunplay | `{block_id, pos, by}` | AI cover |
| `gunplay.lasso_attach` / `_release` | gunplay | `{target, by}` | systems (cattle, hogtie, crimes), horses (dismount, taming) |
| `gunplay.gilded_hour_start` / `_end` | gunplay | `{tier, world_scale}` / `{duration_s, nerve_spent}` | AI world-time, systems Cool Head, audio |
| `gunplay.trick` | gunplay | `{kind, target}` | systems Nerve/Feats, AI morale |
| `horse.tick_state` (per sim tick) | horses | `{gait, mount_sway, stride_phase, stride_hz, suspension, airborne, yaw_rate_dps}` | gunplay mounted aim (D27), camera |
| `horse.trampled` | horses | `{victim, v_n, damage}` | systems (crime?), AI |
| `horse.state` | horses | `{uid, hp, stamina, winded, shine, coat_id, distinctiveness, value_c, flags}` | systems (Cover shine, law description, Trail fine horse), HUD |
| `horse.care` | horses | `{uid, action}` | systems Decency (`tend_horse`), Habits |
| `cover_band_changed`, `squint_ready` (Hard Questions), `confidant_added` (In the Know), `cover_unmasked`, `legend_proved`, `slip_indulged` | systems | see systems 6.10 | story, missions, HUD |
| `agency.captured` / `agency.escaped` | systems | `{region, capture_count, witnesses}` | story, missions, horses (`board_at`) |
| `law.tier_changed`, `law.report_arrived` | systems | `{region, tier, bounty_c}` | AI (responders), HUD |
| `mission.stage`, `mission.complete`, `choice.made` | systems missions | `{mission_id, stage_id}`, `{choice_id, option_key}` | story, save |

## 3. `Effect` kinds and their owners

| Kind | Applied by | Notes |
|---|---|---|
| `cover` | systems (cover) | Hunch −delta on every active member; choice blocks with witnesses become per-member `hunch` (D21) |
| `hunch` | systems (cover) | member = `chr_*` id |
| `decency` | systems (honor) | story `honor` |
| `money` | systems (economy) | cents; story `money_usd` × 100 |
| `nerve` | systems (player) | |
| `health` | systems (player) | |
| `loyalty` | systems (cover, `fondness`) | |
| `trust` | systems (cover) | only while `global.cover_retired` |
| `trail`, `dossier`, `snare` | systems (agency) | |
| `bounty` | systems (law) | |
| `item` | systems (inventory) | item registry is a gap |
| `flag` | systems (missions) | `global.` prefix = story-wide; story owns global names |
| `custom` | owner named in `type` (e.g. `horses.grant_horse`, `gunplay.grant_part`) | |

## 4. Id namespaces

| Namespace | Defined in | Pattern / notes |
|---|---|---|
| region | `data/world/world.json regions` | 8 top + 25 sub; pseudo values `any`, `any_large_town` (encounters), `ht_trains` (law) |
| settlement, poi, rail line, region gate | `data/world/world.json` | 29 settlements |
| weapon, manufacturer | `data/weapons/weapons.json` | |
| calibre, ammo, ammo variant, crafting material | `data/weapons/ammo.json` | |
| upgrade, upgrade slot, stat key | `data/weapons/upgrades.json` | `poise_*` keys mean Nerve |
| breed (incl. mule, hinny, donkey) | `data/horses/breeds.json` | |
| coat colour, pattern, finish | `data/horses/coats.json` | phenotype key `colour|pattern|face|legs|primitive|grey|finish` |
| locus | `data/horses/genetics.json` | append-only allele order |
| tack | `data/horses/tack.json` | six slot lists |
| herd | `design/horses.md` d.9 | `herd_*`, `legend_*`; anchored on world `wild_horse_range` POIs |
| story horse template | `story/characters.md` 11 | `horse_*` |
| activity | `data/systems/activities.json` | |
| encounter template | `data/systems/encounters.json` | 40 |
| agency archetype, trap, tool | `data/systems/agency.json` | `tools` list (D45) |
| crime | `data/systems/law.json` | |
| deed | `honor.json deeds`, `law.json crimes`, `cover.json slips` | |
| slip, excuse, legend, Cover category | `data/systems/cover.json` | |
| shop type, price index row | `data/systems/economy.json` | |
| habit, feat | `data/systems/progression.json` | |
| control action | `data/systems/controls.json` | |
| difficulty preset | `player.json health_regen_by_difficulty` keys | `greenhorn`, `hand`, `old_hand`, `purist` (AI file maps by `systems_preset_id`) |
| AI archetype, faction, squad template, bark hook | `data/ai/*.json` | |
| character | `story/characters.md` | `chr_*` |
| mission | `story/plot.md` | `ch1_*` … `ch7_*`, `ep_*` (67); systemic `mission_*` in `data/systems/missions/` |
| choice | mission scripts | `<mission_id>.<slug>` |
| bark context | `story/barks.json contexts` | 22 |
| global story flag | story | `global.*`; reserved so far: `cover_retired`, `on_the_account`, `crest_recut` |

## 5. Statuses (player)

| Id | Applied by | Cleared by | Effect |
|---|---|---|---|
| `evening_dress` | capture loop; story | changing outfit | outfit tag `formal_wear`: Cover `formal_wear` deed +12 per member who sees him in camp; never matches law descriptions; Trail |
| `scrubbed` | capture loop; story | 1 game day, or a river/trough wash | Minor `formal_wear` deed on entering camp (story −2); barks |
| `drowsy` | agency (draught, chloroform) | coffee, water, time | Snare does not decay; blur |
| `restrained` | agency tools | struggle, knife | Snare per tool |
| `winded` | gang missions, HP 0 with companion near | companion revive (2 s) | D49 |
| `wanted` (Tier 1..4) | law | escape, pay, jail | |
| `rested`, `fed`, `glossy` (horse) | systems / horses | time | buffs |

## 6. What each system asks of the others (merged)

| From → to | Ask | Status |
|---|---|---|
| gunplay → systems | own health, regen, difficulty, pools; accept trick-shot Nerve gains; `intimidation_add` and `cover_risk_add` from parts feed surrender and Cover; signet/On the Account works on showroom guns; pelt quality hook | done (D7, D8, D12, D13) |
| gunplay → horses | horse HP and hit zones (gunplay zones, horse formula); `mount_sway` etc. | done (D27) |
| gunplay → AI | tokens, telegraphs, first-shot miss, Plunkett nonlethal | in `ai.md` |
| systems → gunplay | `nerve.spend/gain`; `precise_hit` style events; dodge combat properties; `no_target` tag on coach horses; NPC loadouts; weapon prices with `item_interface_fields`; C.O.D. value | done; `item_interface_fields` mapping is a gap |
| systems → horses | `coat_id`, `distinctiveness`, `value_c`, `bond_resist`, `reins_grabbed(agent)`, `board_at(stable_id, paid_by)`, `on_rider_respawn(pos)`, `stow_body` slot, `cargo_slots`, trail for posses, stable prices exposed to On the Account | to implement; prices D33 |
| horses → systems | HUD hooks (stamina, winded, drain state), horse thieves, stolen flag, Decency for care/abuse, fair and race purses, ranch, insurance, roster slots, `trampled` crime ruling | ranch D32; slot and ranch prices are gaps |
| horses → world | surface tags, herd range nodes, stable/ranch POIs | ranges mapped (D34) |
| AI → systems | `player.shelter` state (D43), 60 Hz (D40), witness hand-off `ai.witness`, combat sight 350 m (D47), Winded (D49) | done |
| AI → gunplay | `near_miss`, `block_destroyed`, roll accepts AI multipliers and hit spacing, symmetric glint | done (D42) |
| AI → kit | `material`, `ladder`, `window`, `flippable` | done (D41); `meta.barrable` etc. gap |
| story → systems | Cover start 70, Hard Questions at Cover < 20, In the Know, Trust, Habit Checks, Plunketted with Evening Dress and Scrubbed, minigames | done except minigames (Gaps) |
| systems → story | gang roster traits; `bind` ids for mission roles; global flag names; Hard Questions scenes per member | traits are a gap |
| story → gunplay | Cash's crest-filed revolver, free spring part, scripted jam, wax "rock salt", saddle shooting, Gilded Hour framing | done (D29, D30, D35, D36) |
| story → horses | Biscuit (Akhal-Teke, metallic Palomino), Shine | done (D31) |
| all → world | canonical ids; story places (DECISIONS world list); H.T. ownership tags; region gates | gates D51; rest pending |
| all → nature | 48-minute day, region ids, surface ids, price index | noted in DECISIONS |

## 7. Controls

`data/systems/controls.json` is the only control map (systems owns it). `design/systems.md` 20.1 mirrors it;
gunplay App. 1 and horses b.9 quote it. Change a binding there first, then the mirrors.

## 8. Clock, ticks and money

One game day = 48 real min (0.5 game min per real s); game week = 7 game days. Sim 60 Hz fixed; slow tick 1 Hz;
hourly = every 2 real min; daily at 04:00. RNG: named counter streams (`rng(stream, seed, key…)`); horses use
mulberry32/FNV-1a keys (horses h.10). Integer cents in rules code.
