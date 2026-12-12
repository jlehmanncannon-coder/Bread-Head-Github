/**
 * Kit surface materials in the game: every kit model (buildings, props, vehicles, trains, weapons,
 * wardrobe) is drawn with the kit surface material, which paints plank lines, brick courses,
 * shingles, weave, rivets and wear over the flat vertex colours. It is the standard Lambert
 * material extended through onBeforeCompile, so the scene's lights, shadows, fog and the
 * atmosphere's patched chunks all still apply. See kit/src/core/material.ts.
 *
 * URL: `materials=0` the old flat look; `quality=low|medium|high` (low = flat; default medium as
 * in design/art.md); `materials_quality=` overrides just this feature.
 * Try it: /?lab=materials
 */
import * as THREE from 'three';
import type { GameFeature } from '../../game/features';
import type { Game } from '../../game/game';
import type { System } from '../../sim/entities';
import { daylight } from '../../sim/dayNight';
import { placeModel } from '../../game/place';
import { atmosphere } from '../../render/atmosphere/shared';
import {
  createSurfaceMaterial, kitMaterial, patchSurfaceMaterial, setKitMaterial, surfaceQualityFromQuery, surfaceUniforms,
  wearableSurfaceOf, type SurfaceQuality,
} from '@kit/core';

export interface MaterialsApi {
  readonly quality: SurfaceQuality;
  /** The shared kit material now in use. */
  readonly material: THREE.Material;
  /**
   * Give a hand-built rig (meshes with vertex colours, Lambert or Phong) the same surfaces: adds the
   * surface attributes (skin, hair, cloth, leather... from the colours) and patches its materials.
   */
  applyToRig(root: THREE.Object3D): void;
  /** Swap the old flat kit material for the surface material on models built before install. */
  adopt(root: THREE.Object3D): void;
}
declare module '../../game/features' { interface FeatureApis { materials?: MaterialsApi } }

/** Keeps lit windows and glass in step with the time of day and the sky. */
class MaterialsSystem implements System<Game> {
  readonly name = 'materials';
  private readonly u = surfaceUniforms();
  frameUpdate(g: Game): void {
    if (atmosphere.enabled) {
      this.u.kitNight.value = atmosphere.night;
      this.u.kitSky.value.copy(atmosphere.hazeColor);
    } else {
      this.u.kitNight.value = 1 - daylight(g.clock.hours);
      this.u.kitSky.value.copy(g.sky.fog.color);
    }
  }
}

const _c = new THREE.Color();

function applyToRig(root: THREE.Object3D, quality: SurfaceQuality): void {
  if (quality === 'low') return;
  const patched = new Set<THREE.Material>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const g = mesh.geometry as THREE.BufferGeometry;
    const col = g.getAttribute('color') as THREE.BufferAttribute | undefined;
    if (!col) return;
    if (!g.getAttribute('kitSurf')) {
      const n = col.count;
      const surf = new Uint8Array(n * 4);
      const frame = new Int8Array(n * 4);
      for (let i = 0; i < n; i++) {
        _c.setRGB(col.getX(i), col.getY(i), col.getZ(i), THREE.LinearSRGBColorSpace);
        surf[i * 4] = wearableSurfaceOf(_c.getHex());
        surf[i * 4 + 2] = (i * 37) & 255;
        surf[i * 4 + 3] = 38; // wear 0.3, not on the ground
        frame[i * 4 + 1] = 127; // long axis: up the limb
        frame[i * 4 + 3] = -42; // detail scale 0.4 (fine)
      }
      g.setAttribute('kitSurf', new THREE.BufferAttribute(surf, 4, true));
      g.setAttribute('kitFrame', new THREE.BufferAttribute(frame, 4, true));
      g.setAttribute('kitEdge', new THREE.BufferAttribute(new Uint16Array(n * 4), 4, true));
    }
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (patched.has(m) || m.userData.kitSurface) continue;
      if (m instanceof THREE.MeshLambertMaterial || m instanceof THREE.MeshPhongMaterial) {
        patchSurfaceMaterial(m, quality);
        patched.add(m);
      }
    }
  });
}

export const feature: GameFeature = {
  name: 'materials',
  // Before anything builds kit models (settlements, dressing, gunplay...), so they pick it up.
  order: 5,
  install(game) {
    const query = new URLSearchParams(location.search);
    const quality = surfaceQualityFromQuery(query, 'medium');
    const old = kitMaterial();
    const material = createSurfaceMaterial({ quality });
    setKitMaterial(material);
    const adopt = (root: THREE.Object3D) =>
      root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh && mesh.material === old) mesh.material = material;
      });
    adopt(game.scene);
    const api: MaterialsApi = { quality, material, applyToRig: (r) => applyToRig(r, quality), adopt };
    game.api.materials = api;
    const avatar = (game.player?.components as { avatar?: { root: THREE.Object3D } } | undefined)?.avatar;
    if (avatar) api.applyToRig(avatar.root);
    game.world.addSystem(new MaterialsSystem());
  },
  /** A row of kit set pieces in front of the player: the material test sheet, in game light. */
  async lab(game, query) {
    const { entries } = await import('@kit/areas/materials');
    const p = game.player.transform.pos;
    const ids = (query.get('ids') ?? 'materials_sample_saloon_front,materials_sample_plank_wall,materials_sample_brick_wall,materials_sample_roofs,materials_sample_barrel_crates').split(',');
    let x = p.x - 14;
    const placed: string[] = [];
    for (const id of ids) {
      const e = entries.find((en) => en.id === id);
      if (!e) continue;
      const model = e.build({}, 1);
      const box = new THREE.Box3().setFromObject(model.root);
      const w = box.max.x - box.min.x;
      placeModel(game, model, { x: x + w / 2, z: p.z - 12 }, Math.PI); // fronts (-Z) face the player
      x += w + 1.5;
      placed.push(id);
    }
    game.cameraRig.yaw = 0;
    game.cameraRig.pitch = -0.05;
    window.__lab!.placed = placed;
    window.__lab!.quality = game.api.materials?.quality ?? 'none';
  },
};
