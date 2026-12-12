/**
 * LAB TEST AID: how lab shooters fire. With the gunplay feature installed they use it (setIntent, so the
 * real projectile and damage path runs). Without it, a scripted hitscan through `sweep` + `damage` so being
 * shot can still be tested in the characters lab alone. The energy is a fixed test value, not a weapon's.
 */
import * as THREE from 'three';
import type { Entity } from '../../sim/entities';
import type { Vec3 } from '../../sim/math';
import type { BrainCtx } from './brains';
import type { Characters } from './characters';
import type { FigureState } from './figure';
import { B } from './zones';

/** Test-only impact energy (J) for the scripted shot: roughly a .45 revolver at 15 m. */
export const LAB_SHOT_ENERGY_J = 520;

export function brainHelpers(c: Characters): Pick<BrainCtx, 'shoot' | 'setAim'> {
  const g = c.game;
  return {
    setAim: (f: FigureState, aim: number, pitch: number) => c.setPose(f.id, { aim, aimPitch: pitch }),
    shoot: (e: Entity, f: FigureState, at: Vec3) => {
      const m = new THREE.Matrix4().fromArray(f.mats, B.weapon * 16);
      const muzzle = new THREE.Vector3(0, 0.06, -0.3).applyMatrix4(m);
      muzzle.x += g.origin.x; muzzle.z += g.origin.z;
      const dir = new THREE.Vector3(at.x - muzzle.x, at.y - muzzle.y, at.z - muzzle.z).normalize();
      if (g.api.gunplay) {
        g.api.gunplay.setIntent(e.id, { aimDir: { x: dir.x, y: dir.y, z: dir.z }, trigger: true, aim: true, reload: false });
        return;
      }
      const end = { x: muzzle.x + dir.x * 300, y: muzzle.y + dir.y * 300, z: muzzle.z + dir.z * 300 };
      const hit = c.sweep({ x: muzzle.x, y: muzzle.y, z: muzzle.z }, end, e.id);
      g.events.emit('weapon:fired', { shooterId: e.id, weaponId: 'lab_test_shot', pos: { x: muzzle.x, y: muzzle.y, z: muzzle.z }, dir: { x: dir.x, y: dir.y, z: dir.z }, loudness_m: 300 });
      c.particles.dust(muzzle.x + dir.x * 0.2, muzzle.y - 0.05, muzzle.z + dir.z * 0.2, 0.15);
      if (hit) c.damage({ targetId: hit.entityId, sourceId: e.id, zone: hit.zone, energy_j: LAB_SHOT_ENERGY_J, kind: 'bullet', point: hit.point, direction: { x: dir.x, y: dir.y, z: dir.z }, weaponId: 'lab_test_shot' });
    },
  };
}
