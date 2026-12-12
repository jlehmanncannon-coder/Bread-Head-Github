# gildedhour

The Gilded Hour (design/gunplay.md F; DECISIONS D8, D12, D13, D14): the slow-motion focus ability. It slows the
world, keeps the player relatively quick, ticks the heirloom watch, and builds a chain from on-tick hits. It never
aims, marks, queues or bends anything. State is plain JSON; step it in **real** seconds.

## API

| Function | What |
|---|---|
| `createGildedHour()` | New state |
| `stepGildedHour(s, input, dt, cfg, nerve, bus?)` | Toggle, drain (`12 × (1 + 0.15 t)`/s), 4 Nerve per shot, the watch, tier-5 billing. Returns `{mods, ticks, effects, started, ended, endReason, chainBroken}` |
| `gildedModifiers(s, cfg)` / `weaponModifiers(mods)` | What the rest of the frame uses: `worldScale` (NPCs, projectiles, physics, smoke), `actionScale` (`min(1, 1.8 ws)`, weapons and ADS), `moveScale` (`min(1, 1.25 ws)`), `turnMult` 0.8, tick timing, tier-2 sway ×0.3 / recovery ×2 / off-tick kick ×0.8, tier-3 `valet`, `goldenStreaks`, `onTheAccount` |
| `resolveShot(s, {shotId, hit, trick, onTell, nerveGainMult, trickShotNerveMult, bonusNerve}, nerve, bus?)` | When ballistics resolves a shot: chain +1 (+2 on a tier-4 tell), reset on a miss, ×2 rewards from chain 4, trick always at chain 3, the Grand Finale at 6; style Nerve (F.2 amounts) through the port with source `gunplay.<kind>` |
| `isOnTick(mods, offset)`, `currentTell(enemyId, tActive)`, `consumeValet(s)`, `grantChain(s, n)` | Helpers (K.11 Lightning draw uses `grantChain(s, 3)`) |
| `drainRate`, `accountRateC`, `tickIntervalFor`, `worldScaleFor` | The formulas, for HUD and tests |

`GildedConfig`: `tier` (1..5 from story flags), `preset` (`greenhorn`, `hand`, `old_hand`, `purist`; world scale
0.30 / 0.40 / 0.55 / 0.70, tick window ±150 ms on Greenhorn else ±110), `worldScaleOverride` (0.30..0.70),
`onTheAccountUnlocked` (`global.on_the_account`), `region` (for Trail), `inDuel` (disables the Hour).

## Ports

`NervePool { value, cap, spend(amount, reason), gain(amount, source) }`: systems' pool (player area
`nerve.spend/gain`). The Hour only spends and reports style gains; systems applies the +30 per 10 s cap and owns
the cap, passive trickle and luxuries (D12). Tiers no longer raise the cap. `simpleNervePool` is for tests.

## Projectiles in flight

Ballistics integrates in world time: scale its dt by `mods.worldScale`. Bullets already in the air slow down when
the Hour starts and resume speed when it ends; nothing is re-aimed. Draw every live projectile as a golden streak
while `goldenStreaks`.

## Tier 5: On the Account (D13)

At 0 Nerve with tier 5, the flag and `payOnAccount !== false`, the Hour continues and bills the **family** ($2/s,
doubling every 2 s, cap $64/s), never the wallet. Effects emitted:

- `{kind:'custom', type:'on_the_account', data:{source:'gilded_hour', phase:'open', ledger_marks:1, region}}` once per activation
- `{kind:'custom', type:'on_the_account', data:{phase:'charge', cents, total_c, region}}` per step (adds to `fortune_drawn`)
- `{kind:'custom', type:'cover_money_deed', data:{what:'on_the_account', severity:'major', amount_c}}` the first time a gang member within 30 m sees it (`input.gangInView`)
- on close: `{kind:'trail', region, delta: 20 + 1 per $10}` and `{type:'on_the_account', phase:'close', total_c}`

`mods.onTheAccount` is true while billing (coverstory's ostentation tick reads it for Hunch).

## Events

`gunplay.gilded_hour_start {tier, world_scale}`, `gunplay.gilded_hour_end {duration_s, nerve_spent, reason, chain}`,
`gunplay.tick_hit {shotId, chain}`, `gunplay.tick_missed {shotId, chain_lost, reason}`. (`gunplay.trick` is the
damage area's.)

## Per frame

`stepGildedHour` before `stepArms` (pass last frame's `{id, onTick}` shots); feed `weaponModifiers(out.mods)` to
arms as `ctx.gilded`; scale world, projectiles and animation by `worldScale`, locomotion by `moveScale`; play
`out.ticks` (real offsets) as the watch click, reticle ring and 15 ms rumble; mark `valetConsumed`.
