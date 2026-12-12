# upgrades

Weapon customisation (design/gunplay.md H, L.4) over `data/weapons/upgrades.json`. Pure. Imports the weapons
area's types and aim maths only (same owner); no other area.

## API

| Function | What |
|---|---|
| `buildUpgradeCatalog(json)` | Index the data |
| `isCompatible(weapon, part)`, `compatibleParts(uc, weapon, slot?)` | L.4 test (tags, categories, action types, slot offered) |
| `validateBuild(cat, uc, weaponId, parts, unlockCtx?)` | One part per offered slot, compatible, Tune ≤ 10, ≤ 1 legendary, optional gates (gunsmith tier, reputation level, mastery, story flags). Returns `{ok, errors[], tuneUsed}` |
| `deriveMods(uc, parts)` | The clamped `WeaponMods` the weapons area reads (×-multipliers multiply then clamp: default [0.6, 1.4]; ADS ≤ 2.5, draw ≤ 1.6, cycle ≥ 0.8, kick ≥ 0.5; `_add` adds; others set). Set trigger: its ADS bonus applies only while set. Legacy `poise_*` keys become Nerve multipliers |
| `deriveStats(cat, uc, weaponId, parts, ammo?)` | Full derived sheet (absolute floors: reload per round 0.30 s and ADS 0.08 s when upgrades reduce them) |
| `partCostC`, `buildCostC` | `cost_usd_base × class_cost_factor`, in cents; buy once per model |
| `previewChange(cat, uc, weaponId, current, {add?, remove?})` | The shop's "what would this change": before/after, every changed stat, top-3 headline, validity, cost, trade-off sentence |
| `testFireGroup(...)`, `groupRadius(...)` | Six deterministic test-fire shots (the ghost group overlay) |
| `fitBuild(cat, uc, weaponState, parts, supply?)` | Free refit: validates, sets `mods`/`parts`, resizes a cylinder (Seventh Chamber), sets up spare cylinders/tubes |
| `coverRiskProfile(cat, uc, weaponId, parts, flags)` | Cover data: summed `cover_risk_add`, glint, intimidation, sources. Presentation Arbiter: 0 until `crest_recut`, then 0.5 (D30); Express Double +0.25 while visible |
| `applyExposure`, `cleanWithOil`, `gunsmithClean`, `conditionEffects` | H.5 (per-shot wear lives in weapons) |
| `ammoModifiers`, `ammoChoices` | H.7 ammo variants as numbers |
| `xpToReachLevel`, `masteryLevel`, `gunsmithRepLevel`, `saveBuild` | H.3, H.6, three saved builds |

No ports and no events: everything is a function of data. Shops (economy) charge `costC`; Cover reads
`coverRiskProfile(...).cover_risk_add` for its ostentation tick.
