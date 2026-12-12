# Wardrobe

Hats, hair, facial hair, face extras, neckwear, garments, gear, the formal set, and complete outfits
for the game's blocky figure (`game/src/render/characterRig.ts`). Each piece is ONE mesh authored
with its origin at one named attachment point, so the game parents it to a bone and it fits.

## Attaching a piece

```ts
const piece = PIECE_BY_ID.get('wear_hat_gambler')!.build({ crown: 'feltBlack' }, seed);
const { bone, offset_m } = { bone: piece.meta.rig_bone, offset_m: piece.meta.rig_offset_m };
piece.root.position.set(...offset_m);   // offset from the bone origin, bone space, no rotation
rig.bones[bone].add(piece.root);
```

Every piece's `meta` carries `attach`, `rig_bone`, `rig_offset_m`, `rig_basis` (prose), `slot`,
`stackable`, `hides`, and, where relevant, `side`, `layer`, `rig_socket`, `mass_kg` and `com_m` (hats).

## Attachment points (rest pose, metres, figure faces -Z, +X is its right)

| attach | parent bone | offset in bone space | what is there |
|---|---|---|---|
| `head_top` | `neck` | (0, 0.404, 0) | **= `rig.sockets.head_top`**. 4 mm above the head box top (head box 0.36 cube-ish, centre at neck y 0.22). Hats. |
| `head` | `neck` | (0, 0.22, 0) | head box centre. Hair, masks, goggles, eyepatch. Face plane at z -0.1656. |
| `face` | `neck` | (0, 0.22, -0.1656) | centre of the face plane. Facial hair, brows, glasses, pipes, decals. |
| `neck` | **`torso`** | (0, 0.43, 0) | base of the neck = the neck bone's rest origin, but parented to the TORSO so neckwear does not turn with the head. |
| `chest` | `torso` | (0, 0.21, -0.125) | torso (shirt box) front centre. Badges, flowers, chains. |
| `back` | `torso` | (0, 0.21, 0.125) | torso back centre. `rig.sockets.back` is (0, 0.25, 0.16). |
| `torso` | `torso` | (0, 0.21, 0) | shirt box centre. Vests, coats, bandoliers, ponchos. |
| `hips` | `hips` | (0, 0, 0) | hips bone origin (0.90 m). Belts, holsters, skirts. `rig.sockets.hip_r` is (0.25, -0.04, 0.02); the gun belts build the right holster around it. |
| `shoulder_l/r` | `armL/armR` | (0, 0, 0) | shoulder joint; upper arm hangs along -Y. Sleeve garters. |
| `forearm_l/r` | `elbowL/elbowR` | (0, 0, 0) | elbow joint; forearm hangs along -Y. Cuffs. |
| `hand_l/r` | `wristL/wristR` | (0, 0, 0) | wrist joint (NOT `sockets.hand_*`, which is 7 cm lower and pitched -90 deg). Gloves. |
| `thigh_l/r` | `legL/legR` | (0, 0, 0) | hip joint. Chaps (thigh). |
| `shin_l/r` | `kneeL/kneeR` | (0, 0, 0) | knee joint. Boot tops, chaps (shin). |
| `foot_l/r` | `ankleL/ankleR` | (0, 0, 0) | ankle joint; sole is 9 cm below. Spurs, spats, snowshoes. |

Sided pieces are authored for the right; `{ side: 'l' }` mirrors them (meta.attach becomes `*_l`).

## Slots and layers

Slots: `hat hair face_hair face neck torso hips legs feet back hands`. One non-stackable piece per
slot (per side for sided pieces). Torso layering (z of each surface, `rig.ts` `LAYER_Z`): shirt -0.136,
vest -0.148, coat -0.163. Coats are `stackable` with `layer: 'coat'` (they open over a vest) and
report `sleeve_color`: set the body sleeve colour to it. Accents take `{ layer: 'shirt'|'vest'|'coat' }`.
Brow pieces have `meta.replaces = ['brows']`: drop the rig's default brows. Decals use option `skin`.
Hair has `{ underHat: true }`: use it whenever a hat is worn. Pieces with `meta.drapes` hang
below head_top on purpose (bonnets, ear flaps, coonskin tail, slouch brim).

## Outfits

`OUTFITS` (index.ts) is plain data: body colours (palette keys, resolved with `col()`) plus piece ids
and options. `dress(def, seed)` shows how to apply it: pass `skin` to every piece, drop default brows
when a piece replaces them. Seed 1 is canonical; other seeds vary skin and hair colour.

## What the game rig needs to wear these

The rig bakes a hat, hair, moustache, brows, vest, bandana, belt and empty holster into its meshes.
It needs a bare mode (our `wear_mannequin` is exactly that), a separate sleeve colour, and ideally a
mouth. See the area report for the rest.
