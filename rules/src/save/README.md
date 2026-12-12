# save

Versioned saves (design/systems.md 18, data/systems/save.json). Each rules area contributes a section; the
registry builds a canonical JSON body and a manifest; storage is a port.

## For other areas: implement `Saveable`

```ts
interface Saveable<T> {
  readonly id: string;        // "cover", "horses", ... never renamed
  readonly version: number;   // bump when the section format changes
  serialize(): T;             // plain JSON data only (classes, Maps, NaN are rejected)
  deserialize(data: T, version: number): void;
  migrate?(data: unknown, fromVersion: number): unknown; // returns data at fromVersion + 1
}
```

`MissionManager` already implements it (`id: 'missions'`).

## Public API

| | |
|---|---|
| `new SaveRegistry(schemaVersion = 1, bodyMigrations = {}, buildId)` | `.register(saveable)`, `.build(meta)` → `{manifest, body}`, `.load(stored)` → `LoadResult` |
| `SaveService(registry, storage, saveJsonData, bus?)` | `save(meta)` (slot `"auto"` picks the rolling autosave), `load(slot)`, `slots()`, `pruneMissionStarts(activeIds)` |
| `verifyIntegrity`, `sizeReport`, `sha256Hex`, `canonicalJson`, `byteLength` | integrity and budget |
| `isSafe`, `manualSaveDecision`, `autosaveDecision`, `freeRoamIntervalS` | the 18.2 rules as pure decisions |
| `fixedSlotIds`, `missionStartSlot`, `isValidSlot`, `slotKindOf`, `nextAutosaveSlot`, `staleMissionStartSlots`, `fallbackSlot`, `sortForMenu` | slot rules |
| `SaveStorage`, `MemoryStorage` | the storage port and the in-memory implementation |

## Format

Body (`SaveBody`): `{schema_version, build_id, sections: [{owner, version, data}], ...unknown fields kept}`,
written as canonical JSON (sorted keys), so the same state always gives the same bytes. Manifest (`SaveManifest`,
the slot list): `slot_id, kind, schema_version, build_id, saved_at` (caller's wall-clock string), `seq`
(monotonic; orders autosaves), `play_time_s, game_time, day, hour, chapter, location {region, label?,
settlement?}, thumbnail?, mission_id?, hash` (SHA-256 hex of the body, uncompressed), `bytes`, and per-section
`{owner, version, bytes}`.

Loading: integrity check first (mismatch → `SaveError('corrupt')` with `fallback` = newest valid other autosave
to offer); whole-save migrations `n → n+1` in order; per-section `migrate` step by step; a section newer than the
build is refused; every section is prepared before any is applied, so a failed load changes nothing. Sections no
registered area owns, and unknown top-level fields, are preserved and written back. Registered sections absent
from the file are reported in `missing` and keep their defaults.

Size: `sizeReport` compares the uncompressed body with `storage.target_max_bytes` (1.5 MB; the stored value is
gzip, so this is conservative) and ranks sections by size.

## Rules (pure)

Slots: `manual_1..3`, `quicksave`, `auto_1..5` (rolling: an empty slot, else the lowest `seq`),
`mission_start:<mission id>` per active mission (prune when the mission ends). Safe = every `safe_requires` id
holds (unknown ids fail closed). Manual and quick saves need safe. Autosave triggers: `before_capture_fade` always;
nothing else inside the capture car; `free_roam_tick` when outside missions, safe, and the interval from
`free_roam_every_10_real_min_if_safe` (600 s) has passed; the event triggers (mission_complete, stage_checkpoint,
sleep, enter_camp, fast_travel) save unless a pursuit is on (law tier > 0 or an agency encounter), in which case
the decision is `defer` and the client retries when safe.

## Port

`SaveStorage { write(save), read(slot), list(), remove(slot) }`, all Promises. The client implements it with
IndexedDB (`off_the_rails`, stores `saves` and `meta`, gzip via CompressionStream; `.otrsave` export is the same
body); a server can implement it with `PUT /saves/{slot}` carrying version + hash.

## Events

`save.written` `{slot_id, kind, bytes, hash, over_target}`, `save.loaded` `{slot_id, from_schema_version,
migrated, missing, preserved}`.
