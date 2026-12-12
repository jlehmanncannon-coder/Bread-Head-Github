# player

The player's pools and needs: Health (150, cap 180), Stamina, **Nerve**, Fed, Rested, Grime, breath, outfits,
falls, death and respawn. Spec: `design/systems.md` 2.1, 2.2, 2.5, 2.6; DECISIONS D7, D12, D37, D49.
Handles the `health` and `nerve` Effects.

## Plain data

`PlayerState`: `health, stamina, nerve, cap_bonus{health,stamina,nerve}, overcharge, since_damage_s,
since_stamina_spend_s, breath_s, cigar_s, cooldowns, precise_hits, clock_s, fed, rested_game_s, grime, outfit,
difficulty, deaths, dead`. `PlayerConfig = playerConfig(player.json)`.

## API

- `createPlayer(cfg, difficulty)`, `tickPlayer(s, cfg, dt, input)` each fixed step (`input`: sprinting, swimming,
  fast_swimming, submerged, spending_stamina, outdoors, climate). `skipTime(s, cfg, hours, {sleeping})` for sleep,
  trains, jail (closed form).
- Health: `damage`, `heal`, `healthCap`, `fedCeiling`, `regenCeilingHp`, `setCapBonus` (progression's
  `capBonuses`). Stamina: `spendStamina(action)`, `canSprint`. Needs: `eat(meal)`, `addFed`, `addGrime(source)`,
  `grimePalaverMod`, `statuses`.
- **Nerve** (systems owns the pool): `spend(s, cfg, amount, reason)` returns what was spent (drains to 0, never
  below), `gain(s, cfg, amount, source)` applies the source's rule, `gainFrom(source)` uses the data amount,
  `canSpend`, `stifleSlip`. Give other areas `createNervePool(s, cfg, bus)` = `{spend, gain, value, cap}`
  exactly as 2.1 names it. Style events (`precise_hit`, `hat`, `rope`, ..., or any `style:*` / `gunplay.*`
  source) share the +30 per 10 s cap; gunplay sends its own amounts.
- `consume(s, cfg, itemDef.use, itemId)` for food, tonics, cigars; Polish comes back as a `custom` `polish` Effect.
- `fallDamageFrac`, `applyFall`; `resolveDeath(cfg, DeathContext)` then pay `doctor_fee_c`/`legal_fee_c` with the
  wallet, apply its effects, skip `time_skip_game_h`, then `revive`. Outcomes: respawn (doctor/camp/road),
  mission_restart, agency_capture, winded (D49: 30% HP).
- Outfits: `DEFAULT_OUTFITS`, `outfitEffects(outfit, climate)` (class, recognition multiplier, formal wear,
  grime-proof, wrong-for-weather stamina x0.75).

## Ports and events

`PlayerTickInput`, `DeathContext`. Events: `pool_changed {pool, value, cap, delta, reason}` for discrete changes
(not every regen tick), `player_died {outcome, respawn_at, doctor_fee_c, legal_fee_c, time_skip_game_h}`.
