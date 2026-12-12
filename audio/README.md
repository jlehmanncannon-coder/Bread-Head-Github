# OFF THE RAILS: synthesised sound library

Every sound in the game, generated in code with the Web Audio API. No sample files. A
standalone package (TypeScript strict, Vite, Vitest, no runtime dependencies) with its own
demo page; the game client imports it.

- **140 event ids** in the table (`src/events.ts`, generated `events.json`), rendered as
  **292 WAV variants** plus 31 verification and showcase scenes.
- **Every one of the 45 weapons** in `data/weapons/weapons.json` fires a distinct shot built
  from its data (calibre, muzzle energy, barrel, propellant, action), not hand-made per gun.
- Ambience plays the nature team's region palettes from `data/nature/ambient.json` (all 60
  recipes implemented) by region, time band, weather and season.
- A small sequencer plays original pieces in a JSON note format (`music/FORMAT.md`) on
  synthesised period instruments, with four crossfading intensity layers.

## Quick start

```sh
cd audio
npm install
npm run dev          # demo soundboard: open the printed URL, click "Start audio"
npm test             # unit tests (rhythm, tick, sequencer, mapping, mixer maths, data sync)
npm run render       # build, render every sound offline, measure, check, draw spectrograms
npm run verify       # typecheck + tests + render
npm run data         # re-copy weapon and ambience data after the design data changes
npm run events       # rewrite events.json after editing src/events.ts
node scripts/demo-smoke.cjs   # headless check that the demo boots and plays without errors
```

Dev and smoke-test servers pick their port as `5900 + pid % 600` when started from scripts.

### Where the deliverables are

| What | Where |
|---|---|
| WAV files (48 kHz, 16-bit stereo), named by id and variant | `renders/wav/<family>/<id>__<variant>.wav` |
| Spectrogram + waveform per sound (log frequency, 90 dB range) | `renders/spectrograms/<family>/<name>.png` |
| Contact sheets per family, with key metrics under each | `renders/sheets/<family>.png` |
| Measurements per sound | `renders/metrics.json` |
| Every check and its result, plus render-time summary | `renders/checks.json` |

`metrics.json` holds per sound: peak and RMS (dBFS), short-term loudness (loudest 50 ms),
duration (to -60 dB), onset, attack time, spectral centroid, low/mid/high band energy
(<250 Hz, 250 Hz-4 kHz, >4 kHz), DC offset, clipped samples, level and largest step in the
last 10-20 ms (cut-off clicks), detected onsets, render time and real-time factor.

## How the game wires it in

```ts
import { createAudio, MusicPlayer, HoofTracker, TickClock } from 'off-the-rails-audio';

const ctx = new AudioContext();                 // resume() on the first user gesture
const audio = createAudio(ctx, { maxVoices: 32 });

// Every frame:
audio.setListener(cameraPos, cameraForward);    // metres, Y up (BRIEF conventions)
audio.setEnvironment('canyon');                 // when the listener's zone changes (crossfades)
audio.setTimeScale(gildedHour ? worldScale : 1);// 0.3-0.7 in the Gilded Hour, 1 otherwise
audio.update();                                 // schedules loops ahead, frees finished voices

// One-shots:
audio.play('weapon_fire', { weapon_id: 'bellweather_arbiter' }, { position: muzzlePos });
audio.play('bullet_impact', { material: 'wood' }, { position: hitPos });
audio.play('hit_confirm', { zone: 'head' });    // interface bus, not positioned

// Loops: keep the Voice, update it, stop it.
const hooves = audio.play('horse_gait', { gait: 'trot', surface: 'dirt' }, { position: horsePos });
hooves?.setPosition(horsePos);                  // when it moves
hooves?.update({ gait: 'canter', speed: 6.8 }); // live
hooves?.stop();

// Occlusion (0 clear .. 1 behind a wall) from a cheap raycast:
voice?.setOcclusion(0.8);
```

`play(id, params, options)` returns a `Voice` or `null` (culled: out of range, or it lost
voice stealing). Options: `position`, `occlusion`, `priority` (override), `when` (context
time, sample-accurate), `seed` (fixed variation), `bus` (override).

**Hooves locked to the animation.** `horse_gait` is fine for NPC horses and previews. For the
player's horse, feed the animation's stride phase to a `HoofTracker` each frame and play one
`horse_hoof` per footfall it returns (`when = now + frameFrac * dt` for sub-frame accuracy):

```ts
const tracker = new HoofTracker('canter');
for (const f of tracker.update(anim.stridePhase)) audio.play('horse_hoof', { gait, surface, leg: f.leg }, { position: hoofPos(f.leg) });
```

**The Tick.** The game owns a `TickClock` (the same clock judges the ±110 ms on-tick window),
and schedules each tick ahead with its exact time; it lands on the sample:

```ts
const clock = new TickClock(ctx.currentTime + 0.45, chain);
// every frame: for (const t of clock.ticksUntil(ctx.currentTime + 0.25)) audio.play('gilded_tick', {}, { when: t });
// on an on-tick hit: clock.setChain(++chain); audio.play('gilded_chain', { chain });
```

**Gunshots at a distance.** Pass the muzzle position; the engine computes distance, delays
the sound by distance / 343 m/s and the shot itself crossfades its close layers into a distant
report (25-250 m) and lowpasses for air (20 kHz near, about 1.2 kHz at 800 m). Do not add your
own delay.

**Music.** `const music = new MusicPlayer(audio); music.play('prairie_ride', 'explore');`
then `music.setIntensity('combat', 2)` (or any number 0-3) and `music.stop(2)`.

**Ambience.** One `ambience_region` voice around the listener
(`{ region, time_of_day, weather, season }`; replace it with a short overlap when any of those
change). Positioned emitters (a creek, a church bell, a stamp mill) are `ambience_layer` with
a `recipe`. The brief's named beds (`amb_city`, `amb_campfire`, `amb_rain`, ...) are also ids.

## The engine (`src/engine/`)

```
voice -> distance gain -> lowpass (air + occlusion + behind) -> pan -> bus --+--> world lowpass --> master
                                                               \-> reverb send -> environment reverb --^
master -> DC blocker (22 Hz) -> limiter (compressor, -6 dB, 20:1) -> soft ceiling (max 0.94) -> out
```

- **A sound is a function** `(ctx, destination, params, rng) => SoundHandle`. It builds nodes
  on a `Synth` (noise, oscillators, modal resonators, FM, buffers, Karplus-Strong) whose local
  time maps to context time through a playback rate. Every envelope ends at zero.
- **Buses:** weapons, foley, creatures, ambience, voice (world, slowed and darkened in the
  Gilded Hour), music, interface (unscaled). `setBusGain(bus, gain)`.
- **Voices:** default cap 32. Each event has a priority (0-100) and optional `maxInstances`.
  When full, the lowest score (priority minus 6 per doubling of distance beyond the reference)
  is faded out in 40 ms, or the new request is dropped if it is the least important.
  `stats` counts played, stolen and dropped voices.
- **3D:** listener position and forward; inverse-distance gain (never above 1), equal-power
  pan, a lowpass for air absorption, occlusion and sounds behind the listener.
- **Environments:** procedural impulse responses (open_plain, canyon, forest, street,
  interior, cave) from early reflections, discrete echoes (prairie terrain slaps at
  0.27-1.18 s, four canyon echoes each -6 dB, facade slapback 65-330 ms) and a damped diffuse
  tail. One convolver is live; switching crossfades. Far sounds are sent wetter.
- **Variation:** each trigger gets a seeded generator (engine seed + counter, or a fixed
  `seed`). Pitch, timbre, timing and noise offsets vary per trigger; per-weapon identity comes
  from a stable hash of the weapon id. Same seed, same output (checked).
- **Slow motion:** `setTimeScale(s)` plays world sounds at rate `sqrt(s)` (pitch and time
  together, like a slowed tape, gunplay doc F.5) and glides the world buses to a 900 Hz
  lowpass. Live voices change rate too. Interface cues, the Tick and music stay in real time.
- **Same code path offline:** `renderEvent` and `renderScene` build a real `AudioEngine` on an
  `OfflineAudioContext` and schedule loops progressively (suspend every 0.5 s, schedule 1 s
  ahead), exactly as `update()` does live.

## The event table

`events.json` lists every id with family, bus, priority, trigger, description, loop, spatial,
distance-aware flag, reference and max distance, instance cap, slow-motion behaviour, and each
parameter (type, range or options, default, unit, description). Families:

| Family | Ids | Examples |
|---|---|---|
| firearms | 3 (+45 weapon variants) | `weapon_fire`, `crank_gun_burst`, `revolver_fanning` |
| weapon_foley | 27 | `hammer_cock`, `cylinder_spin`, `loading_gate`, `round_insert`, `shell_insert`, `lever_throw`, `pump_cycle`, `bolt_open`, `break_open`, `snap_shut`, `case_eject_land`, `bow_draw`, `arrow_hit`, `thrown_whoosh`, `dynamite_fuse`, `explosion`, `holster`, `draw`, `muzzle_load` |
| impacts | 10 | `bullet_whizz`, `bullet_crack`, `ricochet`, `bullet_impact` (12 materials), `bottle_shatter`, `tin_can_ping`, `target_gong`, `hat_fly_off`, `hit_confirm`, `kill_confirm` |
| movement | 10 | `footstep` (9 surfaces x 4 paces), `jump`, `land`, `slide`, `mantle`, `cloth_rustle`, `spur_jingle`, `punch`, `grapple`, `body_fall` |
| foley | 9 | `door`, `saloon_doors`, `chair_scrape`, `table_flip`, `crate_break`, `coins`, `banknotes`, `shop_bell`, `cash_register` |
| horses | 16 | `horse_hoof`, `horse_gait`, `horse_whinny`, `horse_snort`, `horse_blow`, `horse_nicker`, `horse_scream`, `horse_breathing`, `tack_creak`, `saddle_mount`, `saddle_dismount`, `horse_skid`, `horse_jump`, `horse_land`, `horse_splash`, `player_whistle` |
| vehicles | 10 | `steam_chuff`, `train_whistle` (6 codes), `train_bell`, `brake_squeal`, `rail_clatter`, `coupling_clank`, `wagon_wheels`, `harness_jingle`, `stagecoach`, `paddle_wheel` |
| creatures | 14 | `coyote`, `wolf_howl`, `crow`, `hawk`, `owl`, `rattlesnake`, `cattle`, `sheep`, `chicken`, `dog`, `cat`, `frog`, `goose`, `songbird` |
| ambience | 15 | `ambience_region`, `ambience_layer`, `thunder`, `amb_wind_grass`, `amb_wind_pines`, `amb_desert`, `amb_swamp`, `amb_mountain_wind`, `amb_city`, `amb_night_crickets`, `amb_rain`, `amb_snow`, `amb_dust_storm`, `amb_river`, `amb_campfire` |
| interface | 25 | `ui_tick`, `ui_select`, `ui_back`, `map_open`, `map_close`, `journal_write`, `purchase`, `objective_updated`, `mission_passed`, `mission_failed`, `wanted`, `all_clear`, `slip_warning`, `reflex_stifle`, `reflex_indulge`, `reflex_fail`, `decency_up`, `decency_down`, `gilded_hour_enter`, `gilded_hour_exit`, `gilded_tick`, `gilded_chain`, `gilded_tick_track`, `agency_bell`, `capture_whistle` |
| music | 1 | `music` (3 pieces x 4 layers) |

## How the weapon data becomes a gunshot

`src/sounds/weaponProfile.ts` (pure, unit-tested) maps each weapon to a recipe for the
gunplay doc's J.2 layers:

| Layer | Driven by |
|---|---|
| 1 mechanism pre-click | action type: hammer fall, striker, rimfire, percussion cap ("pap" and a 14 ms ignition delay for the muzzleloader) |
| 2 crack | loudness `(E/600 J)^0.28` x short-barrel blast factor; smokeless +3 dB and a higher highpass; supersonic rounds add a sharper edge |
| 3 body | sine sweep 140 -> 45 Hz scaled by calibre, 120 ms smokeless / 200 ms black powder, gain from `sqrt(E)`, saturated |
| 4 bark | pink noise at 1.4 kHz (pistols, brighter with short barrels), 900 Hz (long guns), 650 Hz (shotguns) |
| 5 whoomph | black powder only, from charge mass |
| 6 tail | local roll from energy, environment reverb send, per-weapon frame ring from a hash of the id |
| 7, 8 | semi-auto slide cycle and ejected case are part of its shot; other cycles are their own events |
| 10 distant | crossfade 25-250 m to a soft-attack low report with terrain rolls, air lowpass |

## Verification (no ears)

`npm run render` fails (exit 1) if any check fails. Checks, all in `renders/checks.json`:

- every render is non-silent (peak above -45 dBFS), unclipped (peak below -0.1 dBFS, no
  samples at 0.99), sane duration, no DC (|mean| < 0.002), and ends cleanly (last 10 ms
  at least 45 dB below peak);
- louder weapons measure louder (Spearman rank correlation of muzzle energy against measured
  short-term loudness over all firearms > 0.8); three rifles each measure louder, lower
  (centroid) and longer than the pocket pistol; the .577 express is 4 dB+ above the .22;
  every weapon's render is distinct;
- forty simultaneous gunshots never exceed full scale;
- slow motion at 0.3x stretches by about 1/sqrt(0.3) and darkens;
- distance: 60 m, 250 m, 800 m get quieter and darker;
- hoofbeats: beats per stride and intervals match walk 4, trot 2, canter 3, gallop 4 at the
  doc's stride frequencies (onsets detected in the render, ±18 ms);
- the Tick: every tick within one sample of its grid at 0.60 s and at an arbitrary tempo
  (137 bpm, not a whole number of samples);
- determinism: the same seed renders the same audio; another seed differs.

Unit tests (`npm test`): gait phases, beat counts and intervals, HoofTracker, stride formula;
tick interval, sample quantisation and a drift-free clock; seeded generator; weapon data sync,
coverage and recipe ordering; spatial maths, impulse responses; chuff and clatter rhythm;
ambience palettes against the nature data; note parsing, swing, layer weights, the three
pieces; event table integrity and `events.json` freshness.

PERF_AND_HONESTY_PLACEHOLDER
