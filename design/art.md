# Off the Rails: Art Direction (living document, owned by the art director)

Re-read this before every visual change. Numbers here are the contract; if you need to break
one, say so in your report and ask.

## 1. The look

**A storybook toy diorama of the Territory, lit like a model railway at golden hour.** Chunky,
crisp-faceted forms painted in clean, saturated, slightly chalky colour; every surface carries a
hand-painted pattern you notice at 3 m and forget at 30 m. Light is warm and directional, shadows
are cool and coloured (never grey, never black), distance dissolves into a pale region-tinted haze,
and the sky is a big, busy, blocky stage of clouds that changes all day. Each region has one
signature colour chord you can name from a thumbnail.

**What was dull in the baseline (`game/screenshots/look/baseline/`):** an empty flat-gradient sky
with no clouds and no sun; a foreground that slides to dark olive-brown mud; one flat green for
every tree; no aerial perspective (far ridges are the same saturation as the near ground); shadows
only 18 m around the player; water that ignores the sky; dusk that reads as "dim" rather than
"warm". Every rule below answers one of those.

**Five rules**
1. **Warm light, cool shade, and shade keeps its colour.** Lit faces lean warm, shade leans to
   the region's shadow tint (blue/teal, not violet). See the shadow readability rule below.
2. **Three values per object.** Top, sun side and shade side must read as three distinct values
   (facets). Never smooth-shade a blocky form; never let a pattern flatten the facet read.
3. **Quiet fields, loud accents.** Ground and foliage stay at saturation 25-55% (HSV); accents
   (doors, flowers, flags, interactive things) go to 65-90%. Never two loud colours side by side
   at the same size.
4. **Distance goes pale and region-blue.** Anything past 400 m is lifted toward the haze colour;
   at 3 km it is at least 50% haze. Silhouettes stack in visible layers of value.
5. **Painted, never photographic, never muddy.** No photo textures, no normal-mapped grime, no
   specular on matte things, no brown-on-brown. If a colour mixes toward grey-brown, push it
   toward its hue instead (olive -> yellow-green, mud -> warm ochre or plum).

**Shadow readability rule (minimum value and saturation in shade; everyone tunes to this).**
Measured on the final image (after grade), same surface, lit face vs shaded face:
| time | shade luminance / lit luminance | shade saturation / lit saturation | hue shift in shade |
|---|---|---|---|
| noon, morning | >= 0.50 | >= 0.75 | <= 15 deg toward blue |
| golden hour | >= 0.40 | >= 0.70 | <= 20 deg toward blue |
| dusk, blue hour | >= 0.60 (little direct light) | >= 0.60 | <= 25 deg |
| night | figures and props >= 8% absolute luminance (sRGB value >= 0.28) | >= 0.35 | any, toward blue |
A red wall in shade must still read as red; the hero is never the darkest thing in frame (his
darkest cloth stays >= sRGB value 0.22 in shade); a cloud shadow darkens ground by at most 35%.
If your surface fails, raise its albedo value or lower its contrast; never fix it with emissive.
The lighting provides: hemisphere ambient x 2.6 (`AMBIENT_SCALE`), fill light 22% of key, and a
shadow grade of at most 3% tint at golden hour.

**Never:** pure black (min #141a2a at night), pure white surfaces (max #f4f1ea), saturated green
over large areas (#3a7a1a-style), grey shadows, outlines thicker than one pixel, lens flares,
chromatic aberration, film grain, motion blur.

## 2. Palettes

Regions (hex, sRGB). `ground` is bare soil/sand, `grass` the dominant ground cover, `foliage` the
dominant tree canopy (vary each tree +-8% value and +-6 deg hue around it), `accent` the region's
signature pop, `shadow` the tint the shade side leans to, `haze` the aerial-perspective colour at
noon (the lighting table tints it through the day).

| region | ground | grass | rock | foliage | water | accent | shadow | haze |
|---|---|---|---|---|---|---|---|---|
| big_lonesome | #b8955a | #c9b45a | #b39d7a | #6f8c3a | #4f93ad | #d9573a (paintbrush red) | #5b6aa0 | #cfdaea |
| the_scorch | #e2b47e | #b0a258 | #c2603a | #5e8c52 | #3aa3a6 | #f2cf48 (brittlebush) / #3cb8b2 | #7a4c78 | #ecd6bc |
| hollerhorn_mountains | #7d7a5c | #6f9650 | #8e8fa0 | #2f5c44 | #4a8cc0 | #f2f6fa snow / #b06ad6 | #4a5c96 | #b9cdee |
| the_whisperpines | #5c4630 | #4f7f3c | #707468 | #24503c | #2f6e74 | #e8a83c (sun shafts) | #2c4c62 | #a9c3bc |
| buttermilk_valley | #9c7a48 | #8fc05a | #a99c8a | #5c9e3c | #5aa6c6 | #e65a50 (apples, barns) / #e6ca62 wheat | #6a72a6 | #ece4c6 |
| hickory_hollows | #6c4a30 | #5f8c3a | #7c7268 | #3e6c2c + #d4762c autumn | #3a7c6c | #d4762c | #3a4c70 | #b2bec6 |
| the_gilded_delta | #8c7a58 | #80ae5a | #8e8a80 | #4c8c4c | #2f8ca6 | #e8b840 (brass) | #5a6c90 | #e2d6ba |
| mudcat_bayou | #5a4c34 | #5c7c3a | #6c6c58 | #3a5c30 + #8e9c6a moss | #3c5444 | #dcd24c (duckweed, fireflies) | #2e4c4e | #a9bb9c |

Region borders blend over the world.json `border_blend_m`; the atmosphere blends haze and grade
over 600 m around the camera, so nothing pops when you cross a line.

**Master accents (interactive and readable things, any region):**
| use | hex | rule |
|---|---|---|
| pickup / loot / money | #ffc53a | warm gold; the only thing allowed to glow by day |
| interact / door / usable | #3cc8d8 | cyan trim, small areas only |
| mission / objective | #ff5a3a | |
| danger / hostile / dynamite | #e8323a | |
| law, Plunkett agents | #3a62e0 | navy-blue coats, brass buttons #e8b840 |
| the Grim Particulars | #8a2a3a | oxblood scarves |
| H.T. railroad livery | #1e3a2e + #e8b840 | bottle green with brass |
| player bandana | #d8303a | always visible in third person |

Figures: clothes at saturation >= 45% or value contrast >= 25% against the ground they stand on.

## 3. Lighting recipe (the code interpolates this table by sun elevation)

`elev` = sin(sun altitude) from `sunDirection(hours).y`. Morning and evening share a row; dawn
leans pink-violet, dusk leans orange-red (the `dawn` column gives the morning variant where it
differs). Intensities are three.js units with `NeutralToneMapping`-class curves and exposure 1.

| key | hour (approx) | elev | sun colour (dawn) | sun I | sky ambient | ground ambient (bounce) | amb I | haze colour (dawn) | haze /km | height fog | zenith | exposure | grade sat / shadow tint, amt |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| night | 21:00-04:30 | -0.35 | moon #9ab0ff | 0.62 | #3a5490 | #1a2234 | 1.00 | #1c2a4c | 0.18 | 0.25 | #08122e | 1.35 | 0.78 / #4a5aa8 0.22 |
| blue hour | 19:15 / 04:45 | -0.12 | moon #8ea0e8 | 0.30 | #6474b8 | #3a3448 | 1.15 | #4a5c94 (#52609a) | 0.20 | 0.40 | #1a2662 | 1.25 | 0.95 / #4a4ab0 0.10 |
| dusk | 18:30 / 05:30 | -0.03 | #ff6a3c (#ff8a8a) | 0.70 | #9a8cbc | #8c5a48 | 1.30 | #ec9878 (#dca0b4) | 0.24 | 0.60 | #34468e | 1.22 | 1.10 / #5a4a88 0.06 |
| golden hour | 17:30 / 06:30 | 0.10 | #ffa858 (#ffc0a0) | 2.60 | #b4b4d0 | #c08a58 | 1.22 | #f2c49c (#e8c8c8) | 0.22 | 0.35 | #4a78c8 | 1.10 | 1.14 / #6070a8 0.05 |
| morning | 15:30 / 08:30 | 0.42 | #ffe8c8 | 2.85 | #b4ccf0 | #a88c68 | 1.18 | #d2dcec | 0.20 | 0.08 | #3c7ed8 | 1.00 | 1.10 / #5868a8 0.06 |
| noon | 12:00 | 0.82 | #fff6e8 | 3.00 | #c4d8f4 | #b49c78 | 1.25 | #cad8ec | 0.20 | 0.00 | #3878d8 | 0.98 | 1.08 / #6070b0 0.05 |

The code is `game/src/render/atmosphere/recipe.ts` (`LIGHT_KEYS`, `REGION_MOODS`); if you change a
number there, change it here. Haze /km is the extinction per kilometre before the region humidity
multiplier (3 km of prairie at noon = 40% haze; 9 km = 80%). Height fog is a 0..1 strength of a
valley fog that sits on the lowest ground within 1.8 km of the camera (24 m falloff), strongest
from 04:00 to 09:30.

- **Fill**: a second shadowless directional from the anti-sun side at sky-ambient colour, 16% of key I.
- **Rim**: near-vertical faces (figures, trunks, walls) get `pow(1-N.V, 3)` x key colour x 0.9,
  strongest when the sun is behind them; never on ground-facing surfaces. Automatic for built-in materials.
- **Ambient**: hemisphere light, sky colour leaning 15% to the region shadow colour, ground colour
  the warm bounce. Shade = albedo x ambient, so shadows are coloured, never grey.
- **Haze**: the table colour leans 60% toward the region `haze` by day (none at dusk and night),
  then toward the weather's fog colour. Humidity multiplies density: scorch 0.6, big_lonesome 0.85,
  hollerhorn 0.7, buttermilk 1.0, delta 1.3, hickory 1.25, whisperpines 1.2, bayou 1.6.
- **Sun-side haze glows** toward the sun colour by `pow(max(dot(view, sun),0), 6)`, much more when the
  sun is low. The sky dome horizon uses the same colour, so far ridges melt into the sky.
- **Cloud shadows**: the key light is multiplied by the cloud field projected along the sun (62% at
  most), so the blocks in the sky and the shadows on the plain agree.
- **Weather** (ids from `data/nature/weather.json`) scales sun, ambient, haze, cover and fog colour;
  table in `game/src/render/atmosphere/weather.ts`.

**Grade (post)** is the last two columns of the table, plus per region: scorch warm +4.5%,
buttermilk +3%, delta +2.5%, hollerhorn cool -3.5%; teal-green shadows in whisperpines and bayou
(7-8%), violet shadows in the scorch (8%). Tone mapping is Khronos Neutral (keeps hues),
vignette 20% (28% at night), bloom threshold 1.0 at 22% (38% at sunset, 32% at night).

## 4. Surface rules for terrain, vegetation, water, dressing, settlements, materials

**Combination order (every lit surface):** `albedo = vertexColour x (1 + detail)`, where `detail`
is a painted pattern in [-0.22, +0.18] (luminance only, hue untouched). Facets come from flat
normals; do not add normal maps. Light, fog and the cloud shadow come from three.js chunks that
the atmosphere patches globally; do not replace `lights_*` or `fog_*` chunks in your own shaders.

| surface | detail amplitude (lum. +-) | pattern scale | notes |
|---|---|---|---|
| ground / grass | 0.12 (near) -> 0 at 120 m | strokes 0.3-0.6 m, patches 4-12 m | brush-stroke grass, wagon ruts 1.4 m apart, dirt mottles. Never tile visibly: 2 scales, rotate one. |
| rock / cliff | 0.20 | strata bands 0.6-2.5 m tall, horizontal +-8 deg | strata alternate +-1 value step and +-4 deg hue; tops of ledges lighter. |
| wood / planks | 0.15 | planks 0.15-0.25 m wide, grain 2-4 cm | dark 1 px gap lines between boards (-0.20). |
| brick / stone | 0.15 | course 0.075 m (brick), 0.3 m (stone) | mortar lighter than brick (+0.12), never grey. |
| shingle / roof | 0.18 | rows 0.12-0.20 m | darker row shadows; roofs are the loudest colour of a building. |
| cloth / canvas | 0.08 | weave 1-2 cm, stripes 5-15 cm | stripes allowed at accent saturation on awnings only. |
| metal | 0.10 | rivets 4-6 cm, panel seams 0.5-1 m | specular <= 0.25 shininess-equivalent, never mirror. |
| foliage | 0.10 | leaf clumps 0.3-0.6 m | top faces +12% value (sky light), bottom -15%. |
| water | n/a | ripples 0.5-3 m | reflect the sky horizon colour (fresnel), shallow edges ochre-tinted. |

**"Painted, not photographic" in numbers:** at most 4 distinct values per pattern; pattern
contrast at most 0.22 luminance; no pattern feature smaller than 2 cm or than 2 screen pixels at
10 m (fade detail out with `fwidth`/distance, never alias); saturation of a pattern never moves
more than 6%; per-object colour variation +-8% value, +-6 deg hue, from a seed (no two trees alike).

## 5. Performance budgets (mid-range laptop, integrated-class GPU, 1080p, 60 fps target)

| item | budget |
|---|---|
| draw calls per frame (all) | <= 450: terrain 200, scatter/vegetation 40, water 20, dressing 60, settlements 80, characters 40, sky+atmosphere+post 12 |
| triangles per frame (visible) | <= 2.5 M: terrain 1.1 M, vegetation 700 k, settlements/dressing 450 k, characters 60 k, sky/clouds 80 k |
| texture lookups per fragment | terrain <= 6, rock/cliff <= 4, buildings <= 4, props <= 3, vegetation <= 2, water <= 4, sky dome <= 2 (procedural), post final pass <= 9 |
| full-screen passes | <= 2 at full resolution (scene resolve + final composite), <= 7 at quarter resolution or below (bloom) |
| texture memory | <= 256 MB total: terrain 48, materials 64, vegetation 24, water 16, render targets <= 100 at 1080p (HDR scene x4 MSAA 83 MB, bloom 2 MB; medium/low less), shadow map 16 MB (2048) / 64 MB (4096) |
| shadow map | one map, 1024 / 2048 / 4096 (low/medium/high) covering 90 / 200 / 300 m across, fitted ahead of the camera, texel-snapped, PCF soft |
| CPU (headless numbers from view.cjs) | atmosphere update <= 0.3 ms, cloud rebuild <= 2 ms and at most once per 2 s |

**Every effect has a quality level and an off switch.** `quality=low|medium|high` (default
medium on laptops, high on desktop); per-effect switches as URL parameters. Mine: `sky=0`
(old sky), `post=0` (no post chain), `clouds=0`, `bloom=0`, `aa=0`, `particles=0`, `weather=<state>`,
`outline=1`. Name yours `<thing>=0` and read them through `URLSearchParams`.

## 6. The beauty shots (the standard every visual change is judged against)

Run from `game/`: `node scripts/view.cjs --out screenshots/look/<set> <name>.png "<query>" ...`.
Sun sets in the west (-X); `yaw=0` looks north, `yaw=90` west, `yaw=-90` east, `yaw=180` south.

| # | name | region | what it tests | query |
|---|---|---|---|---|
| 1 | 01_prairie_golden | big_lonesome | hero shot: figure against a golden sky, long shadows | `x=7150&z=6050&time=17.4&cam=tp&yaw=100&pitch=-3` |
| 2 | 02_prairie_dusk | big_lonesome | dusk showpiece, cloud undersides, Lonesome Thumb | `x=7450&z=6250&time=18.35&cam=fly&h=30&yaw=95&pitch=2` |
| 3 | 03_scorch_noon | the_scorch | noon in the desert: heat, mesas, haze | `x=3700&z=7300&time=12.5&cam=tp&yaw=135&pitch=-2` |
| 4 | 04_scorch_canyon_evening | the_scorch | red-gold evening on strata, Mild Peril | `x=2700&z=8000&time=17.6&cam=fly&h=70&yaw=100&pitch=-8` |
| 5 | 05_hollerhorn_vista | hollerhorn_mountains | mountain vista, snow line, aerial perspective | `x=8560&z=2700&time=10&cam=fly&h=120&yaw=10&pitch=6` |
| 6 | 06_whisperpines_lake_dawn | the_whisperpines | dawn, valley fog over water | `x=2150&z=2900&time=6.3&cam=fly&h=45&yaw=0&pitch=-6` |
| 7 | 07_buttermilk_morning | buttermilk_valley | pastoral morning, Churn Lake, farm palette | `x=7300&z=5300&time=9&cam=fly&h=35&yaw=30&pitch=-6` |
| 8 | 08_hickory_hollow_fog | hickory_hollows | hollow fog, wooded hills, Second Thoughts | `x=11000&z=4700&time=7.2&cam=fly&h=60&yaw=-50&pitch=-6` |
| 9 | 09_delta_coast | the_gilded_delta | the coast, sea, Pinkie Point, afternoon | `x=12300&z=7900&time=15.5&cam=fly&h=40&yaw=-110&pitch=-5` |
| 10 | 10_bayou_afternoon | mudcat_bayou | humid haze, Lake Murk, swamp greens | `x=7200&z=10300&time=14&cam=fly&h=20&yaw=80&pitch=-4` |
| 11 | 11_dawdle_river | big_lonesome | a river through the plain, water and banks | `x=8250&z=6450&time=15&cam=fly&h=25&yaw=-20&pitch=-10` |
| 12 | 12_adequate_night | big_lonesome | town site at night: blue, readable, lamps | `x=5600&z=6550&time=22&cam=tp&yaw=0&pitch=-2` |

The art director's sets live in `screenshots/look/art/<set>/` (`before` = bare engine at the
start of the art pass, `after`, `review1`, ...). Put yours in `screenshots/look/<your-area>/`
and use the same file names so sets compare side by side.

## 7. Shared hooks (for terrain, vegetation, water, dressing, settlements, materials)

`game/src/render/atmosphere/shared.ts` (import it; it has no side effects beyond installing chunks):
- **Built-in three.js materials** (Lambert, Phong, Standard, Physical, Toon) with `fog: true` get
  aerial perspective, valley fog, moving cloud shadows on the sun and the rim light automatically,
  through patched `fog_*` and `lights_*` chunks. Do not replace those chunks; do not add your own fog.
- **Your own ShaderMaterial**: `uniforms: { ...atmosphereUniforms(), ...yours }`, `fog: true`, and
  include `<fog_pars_vertex>`, `<fog_vertex>` (needs `mvPosition`), `<fog_pars_fragment>`,
  `<fog_fragment>`. Then in the fragment: `atmoCloudShadow(atmoWorldPos())`, `atmoSunDir()`,
  `atmoApply(colour, vAtmoRel)`; raw slots `atmo[i]` (layout in shared.ts, stable: slots are only
  ever added). Useful: `atmo[3].w` time (s), `atmo[8].w` wetness 0..1, `atmo[8].z` night 0..1,
  `atmo[1].rgb` haze colour, `atmo[7].rgb` rim/key colour, `atmo[6].xy` wind drift (m).
- **JS**: `atmosphere` object (sun direction and colour, ambient, haze colour, wind m/s, night,
  hours, cloud cover, precipitation, wetness, weather id, region id and blend weights, quality).
  Use `atmosphere.windX/windZ` for grass sway, smoke and flags so everything blows the same way.
- **Weather**: `game.sky.setWeather(id, transition_s)` with ids from `data/nature/weather.json`;
  `game.sky.setMoonPhase(0..1)`. URL: `weather=storm`, `cover=0.6`, `moon=0.5`.
- Emissive things that should bloom (lamps, windows at night, fire, the sun on brass) need
  linear colour above 1.0 (e.g. `emissive` x `emissiveIntensity` 2-4); nothing else will bloom.
- Water: reflect `atmosphere.zenithColor` / `hazeColor` with a fresnel, not a fixed blue.
