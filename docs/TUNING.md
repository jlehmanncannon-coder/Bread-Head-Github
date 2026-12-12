# Tuning and follow-up backlog

Things the builders found while implementing the specs: places where the design as written
does not produce the play it intends, and small mismatches between a design doc and its data.
Each has an owner area. Nothing here blocks the build; it is the list to work through once the
first playable pieces exist.

## Balance findings

| Area | Finding | Suggested fix |
|---|---|---|
| Cover (slips) | Holding Stifle for the whole window wins every difficulty tier, and a 0.68 s reaction wins even the hardest. Skilled players will almost never gain Hunch from slips. | Make the gauge punish over-holding (a second failure zone), or shorten the window by tier. |
| Cover (pacing) | A careful player's mean Hunch sits far below the design's target band of 30 to 55 (simulated Cover 70 to 97, mean 90.5 over 40 hours). The secret is never under real threat. | Raise slip frequency or Hunch per slip once the Stifle fix is in; re-run the 40-hour simulation. |
| Cover (trial loop) | A careless player is put on trial about every 2 hours, because acquittal resets Hunch to 55 and it climbs straight back. | Lower the post-trial reset or add a grace period. |
| Gunplay (head shots) | The spec says a head shot kills with any firearm. Against a 100 HP outlaw it does not for the Navy Conversion, Pocket Persuader, Sparrow .22 and the signal pistol. | Raise the head multiplier for sub-calibre rounds or soften the claim in the spec. |

## Doc and data mismatches to settle

| Area | Mismatch |
|---|---|
| Weapons data | Sight height: Arbiter 0.018 m in data, 0.016 m in the doc; the '73 0.022 m in data, 0.020 m in the doc. |
| Ammunition data | 19 variants in data; the doc says 18. |
| AI data | `data/ai/difficulty.json` has `default_preset: "standard"`, which is not one of the current preset ids. |
| Upgrades data | `scope_tube_4x` uses a compatibility tag no weapon has. |
| Systems data | `prison_library` learning is 0.4 in data, 0.8 in the doc. Ending input is `fortune_drawn_c` in data, `fortune_drawn_usd` in the doc. `honor.json` uses `loot_civilian_body` and `cheat_at_cards_caught` where the doc says `loot_body` and `cheat_at_cards`. Several Cover tunables exist only as code defaults (difficulty multipliers, Scrubbed size, ostentation rates, Bought grace period, glance and Yarn cooldowns, shine threshold) and should be in `cover.json`. |
| Nature vs world | The world's snow table has no snow in four regions with freezing winters. Wolves, and grizzlies in the Whisperpines, are in the nature spec but not the world's wildlife tables. Birch sap is harvestable but the world has no birch. Systems' counts of legendary animals and fish differ from the nature spec's. |
| Nature vs horses | Fear rows wanted for goose charges, thunder, hail and skunk spray; game-rack slots on the saddle. |

## Gaps (from `docs/DECISIONS.md`)

Minigames the plot uses that no spec defines (Keep It Down, baking, dance, axe throw, log
rolling, sawing, a social con, trapping); data entries for the agency's net, bolas,
catch-pole and sleeping-draught phial; prices for the ranch and stable; gang roster traits
as data; a global item registry; story horse templates.
