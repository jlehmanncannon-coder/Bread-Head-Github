// TEMPORARY inspection helper (removed before hand-off): clips an entry to a z window for close-up shots.
import * as THREE from 'three';
import type { KitEntry, KitModel } from '../../core';

export function debugEntry(all: KitEntry<any>[]): KitEntry<any> {
  return {
    id: 'rail_zz_debug',
    name: 'debug clip',
    category: 'zz_debug',
    build() {


      const cfg = (globalThis as any).__RAIL_DBG ?? { id: 'rail_car_private_plunkett', opts: { cutaway: true }, z0: -5.6, z1: 2.7, x0: -9, x1: 9 };
      const e = all.find((x) => x.id === cfg.id)!;
      const model: KitModel = e.build(cfg.opts, 1);
      model.root.updateMatrixWorld(true);
      const out = new THREE.Group();
      model.root.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const g = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
        const p = g.getAttribute('position');
        const n = g.getAttribute('normal');
        const c = g.getAttribute('color');
        const P: number[] = [], N: number[] = [], C: number[] = [];
        for (let t = 0; t < p.count; t += 3) {
          const zs = [p.getZ(t), p.getZ(t + 1), p.getZ(t + 2)];
          if (Math.max(...zs) < cfg.z0 || Math.min(...zs) > cfg.z1) continue;
          for (let k = 0; k < 3; k++) {
            P.push(p.getX(t + k), p.getY(t + k), Math.max(cfg.z0, Math.min(cfg.z1, p.getZ(t + k))));
            N.push(n.getX(t + k), n.getY(t + k), n.getZ(t + k));
            C.push(c.getX(t + k), c.getY(t + k), c.getZ(t + k));
          }
        }
        const ng = new THREE.BufferGeometry();
        ng.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
        ng.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
        ng.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
        out.add(new THREE.Mesh(ng, mesh.material));
      });
      return { root: out, colliders: [], anchors: {}, parts: {}, meta: {} };
    },
  };
}
