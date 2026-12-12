# decency: the honour meter

design/systems.md section 5. Data: `honor.json` (bands, deeds, diminishing, effects) and `law.json`
(`decency_band_mults`, `crimes[].decency`). The story's `honor` key means Decency.

## State (plain JSON)

`DecencyState { value (-100..100, start +5), band (1..7, with 3-point hysteresis), day, counts, dailySums, harms, log (last 50), reachedBands }`

## API

| Function | Use |
|---|---|
| `buildDecencyConfig(honor, law)`, `createDecencyState(cfg, t)` | setup |
| `decencyOnDeed(ctx, deed)` | the pipeline consumer (register as `'decency'`). Returns the applied delta |
| `applyDecencyEffect(ctx, effect, t)` | `{ kind: 'decency' }` from missions, dialogue (`honor: N`), slip rewards |
| `addDecency(ctx, delta, t, source)` | direct change |
| `deedDecencyValue(cfg, deed)` | what a deed is worth before diminishing returns (pure) |
| `decencyEffects(cfg, state)` | everything other modules read (below) |
| `passesDecencyGate(value, { decency_min, decency_max })` | encounter templates |
| `decencyUnlocks(cfg, state)` | outfits / perks from reaching band 7 or 1 |
| `endingGates(decency, trust, flags)`, `chairmanVariant(decency)` | story bible 7 ending gates |

`decencyEffects` returns: `legalShopPriceMult` (1 - 0.001 D), `fencePriceMult` (1 + 0.0005 D),
`palaverDisposition` (+0.25 D), `lawWarningMaxC` (1000 at D >= 36, else 0), `huntersShootOnSight` (D <= -36),
`law { reportSpeed, newBounty, stopBonusPts, hunterTierShift, hunterTierShiftAboveC, surrenderOfferS, poster }`,
`gangAttitude` (`parson` >= 60, `nervous` <= -60; never changes Hunch), `greeting` (`band<n>`).

## Rules implemented

- Witness scaling for `witness_scaled` deeds: x (0.5 + 0.5 min(1, sum w)); `murder` x2 when anyone saw it.
- Ranges (`help_stranger` 3..8): `data.template_delta`, clamped; default the low end.
- `donate`: +1 per $5 of `data.amount_c`; `rob_person` -8 with `data.target_class: 'low'`.
- Diminishing returns: full value 3 times per game day per deed type, then x0.25. Daily caps (donate +10,
  feed/tend +3, antagonize -3).
- **Robbing Harrowgate property is neutral**: any robbery/theft deed with `owner: 'ht'` (or tag `ht_property`), and
  `rob_ht_property` / `robbery_ht_property`, give 0 and emit `ht_inheritance_quip { deedSeq, gangNearby }`
  (internal monologue; do not voice when `gangNearby`).
- Law crime ids map to honor ids (`robbery_person` -> `rob_person`, ...); crimes with no honor entry use
  law.json `decency`. Doc names `loot_body`, `cheat_at_cards` alias the data ids.
- `apologise` deed (COOL within 5 real min, same `target`): refunds 25% of that harm once.

## Events

`decency_band_changed { from, to, value, name }`, `ht_inheritance_quip { deedSeq, gangNearby }`.

## HUD

The hat shades by `state.band` (7 steps); tooltip `bandName(cfg, band)`. Show `state.log` for "why".
