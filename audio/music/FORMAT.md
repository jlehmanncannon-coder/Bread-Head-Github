# Music note format (`otr-music/1`)

One JSON file per piece in `audio/music/`. The library's sequencer (`src/music/sequencer.ts`)
parses it and the player (`src/music/player.ts`) performs it on synthesised period instruments.
To add a piece: write the JSON, register it in `src/music/pieces.ts`, run `npm test` (the parser
reports bars of the wrong length, unknown instruments, drums and layers), then `npm run render`
and listen to `renders/wav/music/`.

All music must be original. No existing tunes, not even folk standards or hymns.

## Piece

| Field | Type | Meaning |
|---|---|---|
| `format` | `"otr-music/1"` | Format version. |
| `id` | snake_case string | Stable id (`engine.play('music', { piece: id })`). |
| `title` | string | Display title. |
| `composer` | string | Optional credit. |
| `tempo_bpm` | number | Quarter notes per minute. |
| `time_signature` | `[n, d]` | e.g. `[4, 4]`, `[3, 4]`, `[6, 8]`. A "beat" in this format is always a quarter note, so a 6/8 bar holds 3 beats. |
| `key` | string | Informational (`"D major"`). |
| `swing` | number 0..0.5 | Delays every off-beat eighth to `0.5 + swing/2` of the beat (`0.33` is a triplet shuffle, `0` straight). |
| `loop_bars` | integer | Loop length. The piece loops seamlessly; notes may not run past it. |
| `tracks` | array | See below. |

## Track

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Unique within the piece. |
| `instrument` | string | `guitar`, `banjo`, `fiddle`, `harmonica`, `piano` (upright), `jaw_harp`, `double_bass`, `drums`, `accordion`, `cornet`. |
| `layers` | array | Which intensity layers the track belongs to: any of `explore`, `tension`, `combat`, `triumph`. |
| `volume` | number 0..1 | Track level (default 0.8). |
| `pan` | number -1..1 | Stereo position (default 0). |
| `transpose` | integer | Semitones added to every note (handy for doubling a line an octave up: `12`). |
| `dynamic` | string or number | Default dynamic for notes that do not give one (default `mf`). |
| `notes` | string or array | The notes, in sequential notation (below) or as explicit events. |

### Intensity layers

The game sets a continuous intensity from 0 to 3: explore 0, tension 1, combat 2, triumph 3.
Each layer's weight is 1 at its own value and falls linearly to 0 one step away, so 1.5 is half
tension and half combat. A track plays at the sum of its layers' weights (capped at 1), times its volume, so a track in two neighbouring layers stays at full level all the way between them.
Every track is always in time with every other track, so layers can come and go at any moment.
Write each layer so it works alone and in combination with its neighbours. A track that
belongs to `["explore", "tension", "combat"]` keeps playing through all three and fades out
toward triumph.

## Sequential notation

Tokens separated by spaces. Bar lines `|` are optional but checked: the parser warns when a bar
does not add up to the time signature.

```
PITCH:DURATION[:DYNAMIC[:ARTICULATION]]
```

| Part | Values |
|---|---|
| `PITCH` | Note name with octave, `C4` = middle C = MIDI 60: `A4`, `F#3`, `Bb2`. A chord in brackets with no spaces: `[D3,A3,D4,F#4]`. A rest: `r`. A drum (instrument `drums` only): `kick`, `stomp` (boot on a wooden stage), `snare`, `brush`, `rim`, `shaker`, `tambourine`, `clap`, `spoons`. |
| `DURATION` | Beats (quarter notes) as a decimal or fraction: `1`, `0.5`, `1.5`, `1/3`, `2`. |
| `DYNAMIC` | `ppp pp p mp mf f ff fff` or a number 0..1. Empty uses the track default. |
| `ARTICULATION` | `stac` (half length), `ten` (full length). Default is 92 % of the written length. |

Examples:

```
| D4:1:mf F#4:0.5 A4:0.5 D5:2 |               a bar of 4/4
| [G2,D3,G3,B3]:1::stac r:1 [G2,D3,G3,B3]:1::stac r:1 |   chords on 1 and 3, short, default dynamic
| kick:0.5 shaker:0.5 snare:0.5 shaker:0.5 kick:1 snare:1 |  drums
| A4:1/3 B4:1/3 C#5:1/3 D5:3 |                  a triplet pickup
```

### Explicit events (alternative)

```json
"notes": [ { "beat": 0, "pitch": "D4", "dur": 1, "vel": "mf" }, { "beat": 1.5, "pitch": 62, "dur": 0.5, "vel": 0.7 } ]
```

`beat` counts from the start of the loop, `pitch` is a name, a MIDI number or a drum name.

## Instruments (what they are good at)

| Instrument | Range that sounds best | Notes |
|---|---|---|
| `guitar` | E2 to E5 | Karplus-Strong pluck; strums are chords with a few ms between notes written as separate events, or a chord token (all at once). |
| `banjo` | D3 to D6 | Bright, short decay. Rolls of eighths or sixteenths. |
| `fiddle` | G3 to E6 | Bowed: notes over 0.35 s get vibrato. Long notes for tension pads. |
| `harmonica` | C4 to C6 | Reedy, breathy. Sustained lines and answers. |
| `piano` | A1 to C7 | Upright, a little out of tune (three detuned strings). Stride left hand works well staccato. |
| `jaw_harp` | G4, B4, D5, F5, G5 | A fixed G2 drone; the note picks the resonance. Write it around G. |
| `double_bass` | E1 to G3 | Plucked. Use staccato eighths for drive. |
| `drums` | names above | One-shot drums; duration only advances time. |
| `accordion` | C3 to C6 | Two detuned reeds. |
| `cornet` | E3 to C6 | Simple brass for the distant town band. |

## Checking a piece

`npm test` parses every registered piece and fails on any warning. `npm run render` writes one
WAV per piece per layer (`renders/wav/music/<piece>__<layer>.wav`) and a crossfade demo.
