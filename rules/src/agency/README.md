# agency

The Plunkett National Detective Agency ("We Never Nap"), design/systems.md 9, 10 and 14.5: Trail and Dossier,
the Pursuit Director (encounters, formations, traps, invitations), the Snare meter, capture ("Plunketted"),
the Courtesy escape generator and the way back. Pure and deterministic; state is plain JSON (`AgencyState`).
Agents are never lethal: every spawn request has `lethal: false`.

## Setting up

```ts
import { normaliseAgencyData, createAgencyState, setChapter, agencyTick, agencyOnDeed, agencyApplyEffect } from 'rules/src/agency';
const { data, fixes } = normaliseAgencyData(agencyJson, economyJson.trains);
const s = createAgencyState(seed); setChapter(s, ctx, chapter /* , [floor, cap] story override */);
const ctx = { data, ports, bus, world_seed, difficulty: DIFFICULTY_PRESETS.hand };
```

## Ports (`ports.ts`)

| Port | What the agency asks |
|---|---|
| `clock` | `now()` game s, `realS()` real s |
| `money` | `cashC()`, `freshNotesC()` |
| `perception` | `inPlayerView(pos)` |
| `world` | `regionAt`, `settlementAt`, `contextAt(pos)` (`town`/`road`/`rail`/`wilderness`), `regions()`, `spawnOrigins(region)`, `predictedRoute()` (mission waypoint, else road between his last two settlements, else trail to camp), `campPos()` (only for the 400 m exclusion), `nearestPostOffice/Stable/Telegraph`, `railToTerminus(pos)` (`route_km`, `line_id`, `in_delta`), `railDistanceToNearestStationM` |
| `player` | `pos`, `chapter`, `polish`, `grime`, `disguise`, `upperOutfit`, `inGrandTerminus`, `inNoAgencyMission`, `gangNearby()`, `gangWatching()` |
| `spawn` | `request`, `dismiss` (same shape as the law's) |

## Calls

| Who | Call |
|---|---|
| sim loop | `agencyTick(s, ctx, dt, { snare: { agent_within_4m, held_by?, grappled?, inside? }, encounter: { agents_have_los, progress? } })` → `{effects, deeds, capture_due}` |
| deed pipeline | `agencyOnDeed(s, ctx, deed)` (consumer 5: recognition, photographs, H.T. robbery and rides, purchases >= $200, kill_agent, silencing murders, newspapers, fine horses) |
| effect bus | `agencyApplyEffect(s, ctx, e)`: `trail`, `dossier` (ratchet: negatives ignored), `snare` (the AI's tool hits may arrive this way), `custom agency.capture`, `custom agency.family_lawyers_wired` |
| Family Purse | `heat(s, ctx, 'wire_home' {draft 0/1/2, telegraph} | 'signet_credit' {amount_c} | 'fresh_notes_spent' {amount_c} | 'family_lawyers' ...)` |
| AI (tools) | `snareHit(s, ctx, toolId)` with any id in agency.json `tools` (old names `net`, `dogs` ... accepted), `snareRelease`, `agencyDamage(s, ctx, dmg, hp)` (floors at 1 HP, overflow to Snare) |
| AI (fight) | `encounterSpotted`, `encounterAmbush` (trap sprung / not spotted), `agentDowned(s, ctx, lethal)`, `agentHogtied`, `encounterEscaped`, `endEncounter` |
| input | `struggleAlternation`, `holdStruggle`, `knifeCut`, `allyCutFree`, `drowsyCounter('coffee'|'splash_water'|'vomit')` |
| Palaver | `encounterPalaver(s, ctx, tone, { accept, pay_with_notes })`, `impostorChoice` |
| capture | `beginCapture(s, ctx, CaptureArgs)` when `capture_due` or an `agency.capture` effect arrives; `resolveEscape(s, ctx, { route, exit_region, trunk_recovered, rescuers })` |
| post office | `collectParcel(s, ctx, id)`, `parcelsWaiting` |
| trains | `onHtTrainBoarded(s, ctx, trainId, pos)`, `conductorKnowsHarrowgate`, `plunkettSpecialEtaS` |
| reducers | `decoyWire`, `hireInformant`, `returnToSender` |
| Cover | `formalWearCampArrival(ctx, witnesses, travellingActor)` → `hunch` Effects |
| HUD | `agencyView`, `agencySafeToSave`, `likenessKnowsHarrowgate`, `signetFrozen` |

## Spawn requests (AI vocabulary: design/ai.md j.4, data/ai/squads.json)

```ts
{ id, faction: 'agency', region, origin /* >= 120 m, out of view */, lethal: false,
  squad_template: 'plunkett_netman_pair' | 'plunkett_roper_patrol' | 'plunkett_tier3_mixed' | 'plunkett_retrieval_team' | 'plunkett_hounds',
  members: [{ role, archetype: 'plunkett_netman' ..., squad_role: 'talker'|'netter'|'roper'|'minder'|'overwatch'|'shield_bearer'|'tracker', count, mounted, tool }],
  orders: { kind: 'capture_approach'|'capture_mounted_sweep'|'deliver_invitation'|'stall'|'dose_drink'|'follow_politely'|'capture_photograph'|'track_scent'|'board_train'|'set_trap'|'collect_at_telegraph'|'bundle_impostor',
            target, nonlethal: true, hints: ['corral_dont_shoot','capture_stance_on_gang_members_who_fight','never_name_him_near_gang','withdraw_after_two_down_then_return','give_up_after_180s_stalemate','opening:shadowing'|'opening:ambush', ...] },
  meta: { encounter_type, tier, delay_s? (Old Friend's Netmen at 30 s), eta_s? (Plunkett Special, Field Office) } }
```

Formations escalate: Tier 1-2 Netman pair (Parcel Gun at 2+), Tier 3 mixed (Chaperone and Valet minders,
sometimes a Photographer), Tier 4+ the Retrieval Team behind the steamer-trunk shield, Tier 5 the Plunkett
Special (ETA = rail distance / 70 km/h). Killing an agent brings next-Tier reinforcements with `prudent` hints.

## The Courtesy scenario (`courtesy.ts`)

`generateCourtesy(data, input)` is deterministic from `seedFrom('capture_car', world_seed, capture_count)`.

```ts
{ seed, capture_number, agency_tier, timer_s /* clamp(route_km at 60 km/h, 9, 15) min */, route_km, scenic_route,
  consist: ['locomotive','tender', ...modules], parlour_index, agent_car_index,
  cars: [{ index, module, windows: 'open'|'latched'|'barred'|'unlocked'|'none', reachable, features, extras, anchors }],
  staff: { valet, chef, porter, maid }, sympathiser: { who, sympathy, item: 'hairpin'|'unlocked_window'|null, free_bribe },
  agents: [{ agent_id, role: 'agent'|'chaperone', car_index, post }], complications: [2 ids],
  routes: [{ id, viable, counts, requirements, blocked_by, car_indices, anchors, windows_s, cost, notes }], viable_count /* >= 3 */,
  trunk: { car_index, on_escape_path, locked, key_at }, timeline: [{ at_s, kind, duration_s, speed_kmh }],
  start_anchor: 'captive_seat', wake_up, floor: { id: 'terminus_gauntlet', duration_s: 180, always_succeeds: true }, repairs }
```

`cars[0]` is behind the tender. The agent car is impassable, so `reachable` cars are those on the parlour's side.
The parlour (the Courtesy model) carries anchors `captive_seat`, `wardrobe`, `desk`, `window_escape_1..4`;
window routes from the parlour name `window_escape_1/2`; uncoupling names `coupler_rear`/`coupler_front`.
`validateCourtesy` lists every invariant (tests run it over 5,000 seeds).

## Events (`events.ts`)

**`agency.captured`** / **`agency.escaped`** `{region, capture_count, witnesses, ...}` (docs/INTERFACES.md),
`agency.tier_changed`, `agency.trail_changed`, `agency.encounter_started`, `agency.encounter_phase`,
`agency.encounter_ended`, `agency.invitation`, `agency.bureaucracy`, `agency.invoice`, `agency.trap_armed`,
`agency.trap_sprung`, `agency.snare_changed`, `agency.plunketted` (Snare 100), `agency.escape_scenario`,
`agency.accountant_due`, `agency.field_office_dispatched`, `agency.snatch_team_aboard`, `agency.plunkett_special`.

## Effects out

`bounty` (-50% of the capture region's bounty), `hunch` (+25 per witness of the snatch; +20 for gang rescuers),
`item` (weapons to the Trunk and back, white tie, receipts, the ticket punch), `money`, and `custom`:
`law.clear_tier`, `player.status {id: 'evening_dress'|'scrubbed', on}`, `player.polish_set`, `player.grime_set`,
`clock.time_skip {game_days 1-2}`, `horses.board_at {stable_id, paid_by: 'agency'}`, `horses.recall`,
`cover.camp_gossip {delta}`, `cover.society_story {gossip, can_buy_up}`, `player.teleport`, `progression.feat`,
`economy.spend_fresh_notes`. Deed requests: `agency_talking` / `agency_fleeing` with gang `witnesses` (Cover's
`agency` category), `help_stranger` (rescuing the impostor).
