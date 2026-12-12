# deeds: the Deed pipeline

design/systems.md 1.5. Every notable act is a **Deed**. Gameplay code emits deeds and never edits Cover, Decency,
Law or Trail directly. Perception says who saw it; the log stores it; consumers read it in a fixed order:
**law, decency, cover, town_talk, agency, progression** (`DEED_CONSUMER_ORDER`).

## Plain data other modules read (`types.ts`)

```ts
interface Deed {
  seq: number;              // unique, monotonic within a save
  type: string;             // catalog id: honor.json deeds, law.json crimes, slip_<id>, rough_<act>, Cover deed types
  actor: string;            // 'player'
  target: string | null;
  pos: Vec3;                // metres
  t: GameTime;              // game SECONDS (the doc's world_time_gm x 60)
  magnitude: number;        // default 1
  masked: boolean;
  tags: string[];           // posh, rough, violent, lawful, agency, gang_business, crime, robbery, ht_property, slip ...
  owner?: 'ht' | ...;       // 'ht' = Harrowgate Transcontinental property (Decency-neutral to rob)
  severity?: 'minor' | 'moderate' | 'major';   // Cover tiers x1 / x2 / x3.5
  region?: string; settlement?: string;        // canonical world.json ids
  data?: Record<string, number | string | boolean>;  // amount_c, slip, outcome, target_class, template_delta, job ...
  witnesses: Witness[];
}
interface Witness { id; channel: 'sight'|'peripheral'|'sound'|'told'; state: 'unaware'|'suspicious'|'witness'|'recognised';
                    clarity: 0..1; identified: boolean; weight: 0..1; gang?: true; npcClass? }
```

`DeedLogState` (save domain "Deed log", last 200) is plain JSON.

## API

| Function | Use |
|---|---|
| `buildDeedCatalog({ honor, law, cover })` | id -> `{ declaredIn, defaultTags, coverCategory, severity, crime }` |
| `createDeedLog(capacity = 200)`, `appendDeed(log, draft, witnesses, catalog?)` | store a deed |
| `createDeedPipeline({ log, catalog, perception, bus })`, `addDeedConsumer(p, 'law', fn)`, `emitDeed(p, draft, witnesses?)` | the pipeline |
| `queryDeeds(log, { type, types, typePrefix, tag, coverCategory, since, until, witnessedBy, seenByGang, region, owner, where, newestFirst, limit }, catalog?)` | read the log (Yarns, the trial, missions) |
| `countOnDay`, `diminishingMult(n, 3, 0.25)`, `deedWeightAt(deed, now, halfLifeDays)`, `witnessSum` | diminishing returns and decay helpers |
| `awarenessState`, `awarenessFillPerS`, `stepAwareness`, `sightRangeM`, `witnessWeight`, `makeWitness`, `toldWitness`, `gangWitness` | the shared awareness model (law.json `perception`) |
| `slipDeedType(id)`, `roughDeedType(act)`, `COVER_DEED_TYPES` | ids for Cover deeds |

## Ports

`PerceptionPort.witnessesOf(draft): Witness[]` (NPC sim / law). Mark gang members `gang: true`.
Pass witnesses explicitly to `emitDeed` when the emitter already knows them (Cover does).

## Events

`deed_recorded { deed }` and `deed` (the Deed itself; INTERFACES.md name). Both fire before consumers run.

## Wiring

```ts
const pipeline = createDeedPipeline({ log, catalog, perception, bus });
addDeedConsumer(pipeline, 'law', (d) => lawOnDeed(...));
addDeedConsumer(pipeline, 'decency', (d) => decencyOnDeed(decencyCtx, d));
addDeedConsumer(pipeline, 'cover', (d) => coverOnDeed(coverCtx, d));
coverCtx.emitDeed = (draft, ws) => emitDeed(pipeline, draft, ws);   // Cover's own deeds go through everyone
```
