# law

The law of the Territory (design/systems.md 1.5, 3.6, 5.5, 8): witnesses and the awareness meter, the
reporting race, investigations, bounties and Masked Stranger bounties, Response Tiers and who rides out,
search and escape, surrender, jail, bounty hunters, regional quirks, disguises, posters and Town Talk.
Pure and deterministic; all state is plain JSON (`LawState`).

The law decides **who** responds, **how many**, **from where** and **with what orders**. The AI creates and
drives them and reports back what happened. It never places anyone within 120 m of the player or anywhere the
player's camera or line of sight reaches.

## Setting up

```ts
import { normaliseLawData, createLawState, onWitnessedDeed, lawTick, lawApplyEffect } from 'rules/src/law';
const { data, fixes } = normaliseLawData(lawJson, npcJson.town_talk); // fixes: renames/doc overrides applied
const state = createLawState(seed, worldTimeGs);
const ctx = { data, ports, bus, difficulty: { law: 1.0 }, agency_tier: agency.tier };
```

`normaliseLawData` maps old region ids (`gilded_delta`, `whisperpines`) to the canonical ones and applies the
doc's numbers where law.json differs (listed in `fixes`).

## Ports (`ports.ts`)

| Port | What the law asks |
|---|---|
| `clock` | `now()` game seconds (core `GameTime`), `realS()` real play seconds (for real-minute gaps) |
| `money` | `cashC()`, `freshNotesC()`; spending leaves as `money` Effects |
| `npcs` | `get(id)`: position, `courage`, `civic`, `greed`, `armed`, `mounted`, `is_lawman`, home `settlement`, `tags` (`moonshiner`) |
| `perception` | `inPlayerView(pos)` (camera frustum or LOS: spawns must never be), `lawSightings()` (lawmen who have him in their cone now) |
| `world` | `regionAt`, `settlementAt`, `settlement(s)`, `reportPoints(region)` (sheriff/telegraph/rail station/call box), `spawnOrigins(region)` (law_station, patrol_route, rail_station, county_seat, bridge), `routeAhead(m)` (hunter set-ups), `isSwamp`, `isWater` |
| `player` | `pos`, `outfit()` (top 3 garment+colour ids), `formalWear`, `horse()` (`coat_id`, `distinctiveness`), `faceCover`, `decencyBand`, `chapter`, `activity()` (mission/camp/shop/menu/duel/combat), `onHtTrain` |
| `spawn` | `request(SpawnRequest)`, `dismiss(id, reason)` |

`Deed` and `Witness` are declared exactly as design 1.5 defines them, so the `deeds` module's records match.

## Calls

| Who | Call | When |
|---|---|---|
| deed pipeline | `onWitnessedDeed(s, ctx, deed, witnesses)` → `{effects, deeds}` | consumer 1 (and Town Talk) for every deed |
| sim loop | `lawTick(s, ctx, dt)` | every Sim or Slow tick (dt in real s) |
| effect bus | `lawApplyEffect(s, ctx, effect)` | `bounty`, `custom law.clear_tier {region}`, `custom law.alibi` |
| perception | `stepAwareness(P, meter, sample, dt)`, `witnessFromMeter` | per NPC per tick, to build `Witness[]` (1.5) |
| Palaver | `stopReporter(s, ctx, reporterId, 'intimidate'|'bribe'|'talk_down'|'tackle_hogtie', seenByOthers)` | stopping a red running figure |
| input | `saySorry` (3 s window), `surrenderInput(s, ctx, held, dt, relaxed)` (1.0 s hold, Tier 1-3) | |
| AI | `reportResponderOutcome(s, ctx, requestId, {killed, withdrawn})`, `confrontResolved`, `hunterOutcome`, `cartResolved` | outcomes of fights |
| UI | `payBounty`, `payFine`, `deputyOffer`/`resolveDeputyTalk`, `bribeLawman`, `useAlibi`, `wireFamilyLawyers`, `arrest`/`serveTime`/`jailbreak`/`gangBreakout`, `onDeathWhileWanted`, `tearPoster`, `onUnmaskedInView`, `discoverEvidence` | |
| HUD | `wanted(s, ctx, region)`, `activeReporters(s)`, `townTalkSummary(s, data, settlement, now)`, `lawSafeToSave` | |

Every function that changes the player's standing returns `{ effects: Effect[], deeds: DeedRequest[] }`:
apply the Effects, and feed `deeds` (e.g. `menacing_witness`, `assault`, `jailbreak`, `sorry_accident`,
`pay_bounty_voluntarily`, `deliver_hunter`) back into the deed pipeline so Decency and Cover see them. The
law never edits Decency itself.

Custom Effects the law emits: `agency.capture {reason, region}` (jail interception at Dossier Tier 3+, death
during an agency encounter, agency-hired hunters), `agency.family_lawyers_wired {telegraph_id}`,
`clock.time_skip {game_days}`, `cover.society_story`.

## Spawn requests

```ts
{ id, faction: 'law' | 'bounty_hunter', region,
  origin: { id, kind, pos },            // >= 120 m from the player, not in view (property-tested)
  members: [{ role, archetype, squad_role, count, mounted, hp? }],   // archetype: data/ai/archetypes.json
  squad_template,                       // data/ai/squads.json: law_hue_and_cry, law_posse, law_manhunt, train_guard_detail
  lethal,                               // law: true; railroad guards: true; hunters: only when shooting on sight
  orders: { kind, target /* last known position */, search_radius_m, engage_range_m, lantern, hints[] },
  tell, meta: { tier, scope, settlement } }
```

Orders: `talk` (Tier 1 deputy: fine or warning), `arrest`, `track` (hoofprints, dogs), `roadblock`, `ambush_alive`,
`shoot_on_sight`. Region flavour (mine-company constables, city police with whistles, desert rangers on the mesas,
Big Lonesome marksmen at 150 m, snow tracks) arrives in `role` and `hints`. Dispatch waits the region's response
time (Big Lonesome 60-90 s, Delta 15 s, H.T. trains instant); if no origin qualifies it retries every 2 s.

## Events (`events.ts`)

`law.crime_witnessed`, `law.sorry_window`, `law.forgiven`, `law.trespass_warning`, `law.reporter_started`,
`law.witness_confronts`, `law.reporter_stopped`, **`law.report_arrived`** `{region, tier, bounty_c, ...}`,
**`law.tier_changed`** `{region, tier, bounty_c, previous, reason, scope, settlement}` (the "wanted level changed"),
`law.bounty_changed`, `law.responders_dispatched`, `law.responders_dismissed`, `law.player_spotted`,
`law.surrender_progress`, `law.surrendered`, `law.jailed`, `law.agency_interception`, `law.link`,
`law.investigation_started`, `law.poster_printed`, `law.hunters_dispatched`, `law.hunters_resolved`, `law.prealert`.
Names and payloads of `law.tier_changed` / `law.report_arrived` follow docs/INTERFACES.md.

## Rules worth knowing

- A crime is reported only when a reporter arrives. Witnesses decide for 1-3 s: lawmen report at once; armed
  witnesses with courage > 0.7 confront; civic > 0.5 run (4 m/s) or ride (9 m/s) to the nearest report point;
  the rest flee. Report speed = Decency band x region (Buttermilk 1.2, Hickory 0.7) x Law difficulty.
- No-witness crimes: store owner runs; stagecoach driver rides to town; train guards wire ahead (60 km/h to the
  next station); bank and jailbreak alarm at once; a dead lawman misses his check-in after 1 game hour.
- Tier = max(current, crime's tier), +1 if the crime is at or above an active chase's tier; capped per region
  (bayou 2, Mild Peril 0, H.T. trains 3). It starts in the town and covers the region 60 s later.
- Escape: unseen for 20/45/90/150 s (x2 in the bayou swamp); a Manhunt also ends 240 s after he leaves the region.
  After an outfit change, lawmen in sight roll `0.15 x outfit + 0.25 x horse x distinctiveness` every 5 s; white tie never matches.
- Bounty growth 3%/game day at 04:00 (cap x1.5 of the original); after 2 clean days at Tier 0, -10%/day (floor 50%).
  Ledger cap $2,000 per region, identified and masked separately.
- Town Talk weights per deed are not in any data file yet: `DEFAULT_TALK_WEIGHTS` (crimes: -bounty$/2.5, clamped 2..40).
