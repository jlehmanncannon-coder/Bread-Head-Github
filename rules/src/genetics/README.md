# genetics

Horse genomes, inheritance, coat phenotype, performance stats, pedigree and genotype knowledge
(design/horses.md §f, §g, §h, §i.2, §k). Pure and deterministic. Data comes in as parsed JSON from
`data/horses/{genetics,coats,breeds,tack}.json`; build the indexed tables once:

```ts
import { buildTables } from '../genetics';
const t = buildTables(geneticsJson);          // GeneticsTables, passed to everything
```

`tools/horse_genetics_check.py` is the reference: `tests/genetics/parity.test.ts` proves the TS port matches it
draw for draw (FNV-1a, mulberry32, Box-Muller, founder draw order, 100 golden cross keys, phenotypes).

## Data shapes (all plain JSON)

| Type | What |
|---|---|
| `Genome` | `{ coat: [a,b][14], perf: [a,b][2], special: [a,b][7], poly: number[13], z_env: number[13] }`. Allele pairs are allele **indices** into genetics.json (append-only: the save format). `poly[i]` is a 20-bit mask, bit 2k = slot 0 (sire side) of locus k, bit 2k+1 = slot 1. `encodeGenome`/`decodeGenome` give a 120-ish character string form. |
| `HorseRecord` | uid, name, species, sex, `breed` composition `{id: fraction}`, `birth_day` (game days), sire/dam uids, `cross_key`, `origin` (kind, herd_id, bloodline_id, papered), genome, `knowledge`, `training` (points, xp, groundwork, hoof_tolerance), `condition` (hunger, clean, hooves 0..100; energy 0..1), `bond_xp`, `shine` (cached, Cover hook), favourite_treat, flags (`sport`, `stolen`, `raised_by_player`, `unobserved`, `template:*`), records (races, shows, foals). |
| `HorseKnowledge` | per locus `{ status: unknown / inferred_carrier / inferred_exact / tested, posterior, carries, label }`, `tested` facts, `ebv` per trait (`G`, `sd`, letter grade), `birth_colour`. |
| `HorseStats` | what locomotion consumes (below). |
| `FoalForecast` | coat tables over live foals, `outcomes` summing to 1 with did_not_take, `p_did_not_take` + `did_not_take_known`, specials, health, MSTN/DMRT1, per-trait stat bands. |

## Public API (by file)

- `prng.ts`: `fnv1a32`, `rngForKey(key)`, key builders `crossKey`, `wildKey`, `shopKey`, `npcFoalKey`, `legendKey`.
- `founder.ts`: `founderGenome`, `createFounder({breedId | breedMix, key, ...})`, `createWildHorse({worldSeed, herdId, slot, respawnGeneration})`, `createLegendary({legendId, slot})`, **`fromTemplate(t, breeds, 'horse_biscuit', {uid, nowDay})`** for `grant_horse`.
- `cross.ts`: `cross(t, sire, dam, key, {pConception, damTreat})` -> `{outcome:'foal', genome, sex, favourite_treat, mutations, sport}` or `{outcome:'did_not_take', reason:'no_conception'|'non_viable', non_viable_id}`. Lethal O/O and W/W are never returned as a foal. `drawConception` (raw draws), `formGamete`, `gameteDistribution`.
- `phenotype.ts`: `coatPhenotype(t, genome, ageDays)` -> colour, pattern, face, legs, primitive, grey, finish, `key`; `coatDisplayName(coats, p, {book})`; `coatRecipe(coats, p)` (render_order and every component recipe passed through); `producibleIds`, `missingComponents`.
- `polygenic.ts`: `geneticScore`, `geneticScores`, `inbreedingPenalty`, `breedersEquation`, `foalGDistribution`.
- `stats.ts`: `deriveStats(t, {horse, nowDay, F, bondLevel?, tack?, tackCaps?, otherMounts?, glossy?})` -> `HorseStats`; `conceptionChance`, `fertility`, `temperamentLabel`, `ageMultiplier`, `updateShine`.
- `tack.ts`: `stackTack(items, caps)` (mults multiply, adds sum, caps, broken tack at half effect), `tackById`.
- `kinship.ts`: `kinship`, `inbreedingCoefficient`, `pairingRelatedness` (F, warning level, conception multiplier, depression points, common ancestors).
- `knowledge.ts`: `refreshKnowledge(t, breeds, horses, nowDay)` (whole-book inference, returns discoveries), `inferBook`, `carrierEvidence` (test breeding: "7 foals, 0 chestnut -> 99%"), `applyDoctorTest(t, horse, service, {nowDay, nOffspring, locus})`, `recordBirthCoat`.
- `forecast.ts`: `knowledgeForecast(t, breeds, coats, sire, dam, nowDay, {F, pConception})` (the forecast screen), `trueForecast(t, coats, sireGenome, damGenome)` (tests and servers only), `punnett`, `rarityBits`.
- `value.ts`: `marketValue(t, breeds, {horse, nowDay, F, papered, offspringWins})` (§f value hook).

## For the horse-locomotion module

Call `deriveStats` when a horse is mounted, tack changes, a game hour passes (condition, energy) or bond changes, and
read: `gallop_mps` (already x k_size x k_mass x k_mstn x k_tack x k_cond), `walk/trot/amble/canter/push_mps`,
`accel_a0_mps2` (apply surface accel yourself; falloff 0.55), `stamina_max` (uses current energy), `stamina_pool`,
`stamina_drain_mult` (tack x Glass Wind), `stamina_regen_mult` (Bellows x tack), `handling_mult` (multiply your
omega_max per gait and surface turn), `turn_response_tau_s`, `brake_decel_mult`, `skid_stamina_cost`,
`max_jump_height_m`, `max_gap_cap_m`, `surface_speed_mult`/`surface_grip_mult` (shoes), `hp_max`, `carry_kg`, `pull_n`,
`mass_kg`, `height_m`/`current_height_m`/`body_scale`, `k_temp`, `k_night` (MCOA, CSNB, Owl-Eyed applied),
`night_speed_cap_mps`, `gunfire_fear_mult` (Stoneheart), `spook_fear_mult` (blinkers x species), `hoof_wear_mult`,
`fall_damage_mult`, `max_slope_deg`, `refuses_unsafe_terrain`, `rideable`, `shine`, `temperament`.
Surface, slope, weather, gait state, HP bands and bond tricks stay yours.

## For the client

- Breed screen: run `refreshKnowledge` over the book after any birth, purchase or doctor visit, then show
  `knowledgeForecast`. Show "Chance this pairing doesn't take: X%" from `p_did_not_take` and "unknown risk" when
  `did_not_take_known` is false. Coat rows carry display names; swatches come from `coatRecipe`.
- Badges: `knowledge.loci[locus].status` and `label` ("E/e"); EBV grades from `knowledge.ebv`.
- Every pairing seed is `crossKey(save_seed, sire, dam, n)`; never re-roll.
