# Texture and asset packs: what we could use (materials programmer, 2026-12-12)

**Recommendation: adopt nothing for now and ship the code-generated surfaces** (`kit/src/core/material.ts`).
They need 0 texture lookups per fragment, follow `design/art.md` section 4 exactly (luminance-only
detail in [-0.22, +0.18], pattern scales in metres, fwidth fade), work on every code-built model
without UVs, and cost nothing in download or texture memory. No reachable pack beats them for our
look. `kit/public/textures/` stays empty until a pack earns its place.

## Licence rules we applied

Only CC0, public domain, or equally unrestricted licences (MIT-style with a notice is acceptable
for code, awkward for art). No "free for personal use", no "free with attribution required" unless
the owner agrees to a credits screen, no ripped game assets, nothing from any engine or platform's
own asset store. Check the licence file in the download, not the shop page. Downloads under
evaluation went to a scratch folder outside the repo and nothing in them was run.

## What is reachable from this machine

Reachable: github.com (git clone, raw files, releases), package registries. Refused by the network
proxy (HTTP 403): kenney.nl, polyhaven.com, ambientcg.com, quaternius.com, opengameart.org,
kaylousberg.com, itch.io, textures.com.

## Candidates

| pack | what it is | licence (where the text is) | fits the painted toy look? | size | reachable now |
|---|---|---|---|---|---|
| KayKit City Builder Bits 1.0 (Kay Lousberg), `github.com/KayKit-Game-Assets/KayKit-City-Builder-Bits-1.0` | low-poly city models (Godot addon, FBX/GLTF) textured by one 1024 px gradient colour atlas | CC0 1.0 (`LICENSE.txt` at repo root and in `Assets/`); credit optional | Models: a different, rounder style, and our brief wants our own designs built in code. Texture: a palette of vertical gradients, no surface patterns, so nothing to gain over vertex colours | 16 MB clone | yes (cloned and inspected) |
| Other KayKit packs on the same GitHub org (Character Pack Adventurers, Dungeon Remastered...) | same family; fantasy and dungeon themes | CC0 1.0 per pack | Same verdict; not western | 10-60 MB each | yes (`git ls-remote` answers) |
| Kenney Starter Kit City Builder, `github.com/KenneyNL/Starter-Kit-City-Builder` | Godot starter project with Kenney models | **MIT** for the project (`LICENSE.md`); the models inside come from Kenney's CC0 packs | `models/Textures/colormap.png` is a 512 px flat colour map, no patterns | 4 MB | yes (cloned and inspected) |
| Kenney asset packs (kenney.nl): Prototype Textures, Pattern Pack, Western/Pirate/Castle kits | CC0 2D tileable patterns and low-poly kits | CC0 1.0 (`License.txt` in every zip) | Pattern Pack and Prototype Textures are clean and flat: could serve as stencils (stripes, checks) for awnings or wallpaper. Kits: another studio's style | 1-50 MB per pack | **no** (kenney.nl blocked) |
| OpenGameArt "CC0 art" / "Stylized hand-painted" collections, e.g. *handpainted brick texture pack*, *handpainted stone tile textures*, *tileable grass textures set 2*, *8 handpainted style textures* | community hand-painted tileables | per asset: many CC0, some CC-BY 3.0/4.0 or GPL. Read each page's licence field | The closest to "painted" of anything found. Quality uneven; most are colour textures with baked lighting, which fights our flat facets | 0.1-20 MB each | **no** (opengameart.org blocked) |
| itch.io CC0 tag (e.g. *16 hand-painted watercolor terrain textures*, voxelcorelab) | hand-painted terrain tileables | CC0 stated on the page; verify the file | Good candidate for **terrain** (the terrain owner's call), not for kit models | ~10-50 MB | **no** (itch.io blocked) |
| Poly Haven, ambientCG | photo-scanned PBR textures and HDRIs | CC0 1.0 (site licence pages) | **Avoid** for surfaces: photographic, against art.md rule 5. A Poly Haven sky HDRI could still serve as reference for lighting checks | 5-200 MB each | **no** (blocked) |
| Quaternius packs (incl. Ultimate Western-style sets) | low-poly model packs | CC0 (site and in zips) | Models in another studio's style; we build our own | 10-100 MB | **no** (blocked) |

## Avoid

- Anything "free for personal use", "non-commercial", or CC-BY-NC/ND.
- Ripped or "recreated" assets from existing games or films; anything from an engine's or platform's
  asset store (licences tie them to that engine).
- Photo-based PBR sets for kit surfaces (contradicts art.md: painted, never photographic). Normal
  maps of any source (art.md: facets come from flat normals).
- Whole model packs as a shortcut: the brief requires our own designs, built in code.

## If the owner wants packs anyway: hosts to allow, best first

1. **kenney.nl** (CC0 throughout; Pattern Pack / Prototype Textures as optional stencils).
2. **opengameart.org** (hand-painted CC0 tileables, filter by licence per asset) and its file host
   **opengameart.org/sites/default/files** (same host).
3. **itch.io** plus its CDN **img.itch.zone** for CC0 hand-painted terrain sets (terrain team).
4. polyhaven.com / ambientcg.com only for reference HDRIs, not surfaces.

Adoption rule if any is used: copy only the image files plus the licence text into
`kit/public/textures/<pack>/`, record pack, author, licence and URL in this file, keep each
texture <= 1024 px and the set inside the 64 MB "materials" budget of art.md section 5, and sample
it at most 2-3 times per fragment (buildings <= 4, props <= 3).

## Credits

None yet: no third-party texture or model is used in the kit or the game.
