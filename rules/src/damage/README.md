# damage

Energy-based damage and figure state (design/gunplay.md C.1–C.6, D.12, D.13, K.3). Pure and deterministic; state is
plain JSON. This area imports nothing outside `core`; `ballistics` imports its zone table and formula.

## Public API (`index.ts`)

| Item | What it does |
|---|---|
| `ZONES`, `zoneInfo`, zone ids | Human (`hat`, `head`, `torso`, `buckle`, `arm_l/r`, `hand_l/r`, `leg_l/r`, `held_weapon`), horse (`horse_head`, `horse_neck`, `horse_body`, `horse_leg_*`, `saddlebag`, `tack`) and animal (`animal_head`, `animal_vitals`, `animal_body`, `animal_leg_*`) zones, with B.6 flesh costs. |
| `baseImpactDamage`, `impactDamage`, `zoneMultiplier`, `blastDamageAt` | C.1: `K sqrt(E) x wound x ammo x zone x armour x difficulty`, pellets x0.4, ricochet x0.5. |
| `PROFILES`, `createDamageState(id, profile, hp?)` | Defaults per archetype (player 150, outlaw 100, ... horse 250, game by size). NPC HP is the AI's (data/ai/archetypes.json): pass `{...PROFILES.outlaw, maxHp}`; player cap 180 from `player.json`. |
| `applyProjectileHit(state, hit, ctx)` | One impact. Zone multiplier, coat armour, boss plates, 149 body cap for NPC hits on the player, flinch, stagger, arm wing and weapon drop, disarm, limp, kneel and crawl, hat off, trousers, bleed roll, downed, death, nonlethal floor and knockdown, horse buck/fall/saddlebag/reins, animal hit log. |
| `applyMeleeHit`, `applyBlast`, `applyCrush` | D.13 melee (fixed damage, block x0.3, disarm, hat flick, skillet knockout), explosions (linear falloff, 60 % self-inflicted, may stagger the player), falling chandelier. |
| `stepDamageState(state, dt, {inCombat})` | Bleed (exact per stack), timers, downed countdown to death, morale recovery out of combat. |
| `canFire`, `moveSpeedMult`, `spreadMult`, `flinchAimErrorDeg`, `wantsFallBack`, `wantsSurrender`, `hogtie`, `applyMoraleEvent` | Queries and hooks for AI, movement and weapons. |
| `cleanKillInputs`, `peltQuality` | C.5 hunting inputs: zones, energies, ammo ids, pellets, energy band. |
| `npcHitChance`, `rollNpcHit`, `npcDamageScale`, `hitRollDifficultyMult`, `minGapBetweenPlayerHitsS` | K.3 roll with the AI's extra multipliers and the minimum spacing between player hits (D42). Difficulty values are read from `data/ai/difficulty.json` presets by id; no preset name is hard-coded. |

`DamageContext`: `rng` (required), `bus`, `difficultyMult` (`npcDamageScale(presets, id)` for NPC shots at the
player, 1 otherwise), `npcVsPlayer`, `effects` (an `EffectSink`: player HP loss is also sent as a `health` Effect,
because systems owns the player's pool).

## Events

| Event | Payload |
|---|---|
| `damage_dealt` | target, source, zone and class, damage, HP before/after, killed, downed, headshot, nonlethal, absorbed, hit-marker hint (`body`/`head`/`kill`/`none`). |
| `zone_effect` | `flinch`, `stagger` (value = knockback m), `arm_wing`, `weapon_dropped`, `disarm`, `limp`, `kneel`, `bleed`, `downed`, `killed`, `knockdown`, `knockout`, `hat_off`, `trousers_down`, `plate_broken`, `surrender`, `buck`, `rider_thrown`, `horse_fall`, `saddlebag_cut`, `reins_cut`; duration and morale change. |
| `gunplay.hit` | Contract `{target, zone, damage, nonlethal, shooter, weapon_id}` for projectile and melee hits. |
| `gunplay.trick` | `{kind: hat | disarm | buckle | ricochet, target, by}` (ricochet = a ricochet kill). |

## Per-frame call sequence

```ts
bus.on('projectile_hit', (e) => {
  if (e.targetId < 0 || !e.zone) return;
  const s = figures.get(e.targetId);
  const npcVsPlayer = s.isPlayer && e.ownerId !== s.id;
  applyProjectileHit(s, { ...e, zone: e.zone }, { rng, bus, effects: systemsSink,
    difficultyMult: npcVsPlayer ? npcDamageScale(presets, presetId) : 1 });
});
bus.on('projectile_exploded', (e) => { for (const s of figuresWithin(e.pos, e.radiusM)) applyBlast(s, {...}, ctx); });
for (const s of figures.values()) stepDamageState(s, SIM_DT * worldScale, { inCombat, bus, rng });
```
