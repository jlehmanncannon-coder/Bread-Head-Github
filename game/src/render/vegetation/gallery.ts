/**
 * Gallery: every species' variants lined up for inspection, with a 1.8 m figure for scale.
 * `?veggallery=<group>` (prairie, whisperpines, hollerhorns, buttermilk, hickory, bayou, scorch,
 * delta, rocks, all) and optionally `&veglod=0|1|2` (default 0, near models; `veglod=all` shows the
 * three levels front to back). The line starts at (gx, gz) (default 12 m north of the spawn) and runs
 * east (+X); LOD copies step north.
 *   node scripts/view.cjs --out screenshots/look/vegetation g_prairie.png "veg=1&veggallery=prairie&gx=1800&gz=10400&x=1860&z=10470&cam=fly&h=10&yaw=0&pitch=-6&time=11"
 */
import * as THREE from 'three';
import type { Game } from '../../game/game';
import { buildModel } from './models';
import type { Lod } from './models/types';
import { SPECIES, SPECIES_INDEX } from './species';

export const GALLERY_GROUPS: Record<string, string[]> = {
  prairie: ['hero_oak', 'cottonwood', 'bur_oak', 'sagebrush', 'wildflowers', 'sunflower', 'tumbleweed'],
  rocks: ['boulder', 'rocks_small', 'outcrop', 'scree', 'mossy_boulder', 'hoodoo'],
  whisperpines: ['whisperpine', 'douglas_fir', 'redcedar', 'young_fir', 'sword_fern', 'huckleberry', 'fallen_log', 'stump', 'mossy_boulder', 'slash_pile'],
  hollerhorns: ['lodgepole_pine', 'subalpine_fir', 'aspen', 'krummholz', 'snow_fir', 'alpine_flowers'],
  buttermilk: ['orchard_tree', 'white_oak', 'hedgerow', 'topiary', 'corn', 'poppies', 'sunflower'],
  hickory: ['hickory', 'maple', 'laurel', 'dogwood', 'pawpaw', 'bramble', 'dead_tree'],
  bayou: ['bald_cypress', 'tupelo', 'cattail', 'reeds', 'lily_pads', 'snag'],
  scorch: ['saguaro', 'barrel_cactus', 'prickly_pear', 'yucca', 'creosote', 'ocotillo', 'hoodoo', 'bleached_log', 'tumbleweed', 'dead_tree'],
  delta: ['live_oak', 'palmetto', 'magnolia', 'willow', 'driftwood', 'coastal_scrub', 'reeds'],
};

/** A plain blocky 1.8 m figure for scale. */
function figure(): THREE.Group {
  const g = new THREE.Group();
  const mat = (c: number) => new THREE.MeshLambertMaterial({ color: c });
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, c: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
  };
  box(0.18, 0.85, 0.2, -0.11, 0.425, 0, 0x2a3a6a); box(0.18, 0.85, 0.2, 0.11, 0.425, 0, 0x2a3a6a);
  box(0.46, 0.62, 0.26, 0, 1.16, 0, 0xd8303a);
  box(0.12, 0.6, 0.14, -0.3, 1.15, 0, 0xd8303a); box(0.12, 0.6, 0.14, 0.3, 1.15, 0, 0xd8303a);
  box(0.26, 0.26, 0.24, 0, 1.6, 0, 0xe0b090);
  box(0.5, 0.05, 0.5, 0, 1.75, 0, 0x5a3a20); box(0.28, 0.12, 0.28, 0, 1.82, 0, 0x5a3a20);
  return g;
}

export function buildGallery(game: Game, which: string, material: THREE.Material): THREE.Group {
  const q = new URLSearchParams(location.search);
  const lodParam = q.get('veglod') ?? '0';
  const lods: Lod[] = lodParam === 'all' ? [0, 1, 2] : [Math.max(0, Math.min(2, Number(lodParam) || 0)) as Lod];
  const ids = which === 'all' ? SPECIES.map((s) => s.id) : (GALLERY_GROUPS[which] ?? GALLERY_GROUPS.prairie);
  const root = new THREE.Group();
  root.name = 'vegetation_gallery';
  // line start: gx/gz if given, else 12 m north of the spawn
  const sx = Number(q.get('gx') ?? game.params.x ?? 0), sz = q.get('gz') !== null ? Number(q.get('gz')) + 12 : (game.params.z ?? 0);
  const plain = new THREE.MeshLambertMaterial({ vertexColors: true });
  void material;
  let x = sx;
  const place = (obj: THREE.Object3D, px: number, pz: number) => {
    obj.position.set(px, game.terrain.height(px, pz), pz);
    root.add(obj);
  };
  place(figure(), x, sz - 12);
  x += 2.5;
  for (const id of ids) {
    const si = SPECIES_INDEX[id];
    if (si === undefined) continue;
    const sp = SPECIES[si];
    const w = Math.max(1.2, sp.radius * 2.1);
    for (let v = 0; v < sp.variants; v++) {
      x += w / 2;
      lods.forEach((lod, li) => {
        const b = buildModel(si, v, lod);
        const mesh = b.build(`${id}_${v}_${lod}`);
        mesh.material = plain;
        mesh.castShadow = true; mesh.receiveShadow = true;
        const tint = sp.stone ? new THREE.Color('#a89a86') : null;
        if (tint) {
          const c = mesh.geometry.getAttribute('color') as THREE.BufferAttribute;
          const base = new THREE.Color('#b4b4b4');
          for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * tint.r / base.r, c.getY(i) * tint.g / base.g, c.getZ(i) * tint.b / base.b);
        }
        place(mesh, x, sz - 12 - li * Math.max(6, w * 1.2));
      });
      x += w / 2 + 0.6;
    }
    x += 2;
  }
  // rebase: the vegetation group sits at -origin, so the gallery uses absolute coordinates
  return root;
}
