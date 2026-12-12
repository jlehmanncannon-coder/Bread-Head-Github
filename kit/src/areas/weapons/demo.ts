import * as THREE from 'three';
import { ModelBuilder, PAL, PartBuilder, drawText, shade } from '../../core';
import type { KitEntry, Vec3 } from '../../core';
import { WEAPONS } from './data';
import { seg3 } from './geom';
import { buildWeaponModel } from './weapons';

/**
 * Demo entries (category demo/weapons): the arsenal on tables, three action studies proving the
 * moving parts, and a 1.8 m block figure for scale. These are for the gallery, not the game.
 */

const CATEGORY_ORDER = ['sidearm', 'repeater', 'rifle', 'long_rifle', 'shotgun', 'special', 'bow', 'thrown', 'melee'];
const LABELS: Record<string, string> = {
  sidearm: 'SIDEARMS', repeater: 'REPEATERS', rifle: 'RIFLES', long_rifle: 'LONG RIFLES', shotgun: 'SHOTGUNS',
  special: 'SPECIAL ISSUE', bow: 'BOWS', thrown: 'THROWN', melee: 'MELEE',
};

function table(b: PartBuilder, x0: number, x1: number, z: number, depth: number, top: number, label: string): void {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  b.box([w, 0.05, depth], [cx, top - 0.025, z], PAL.woodWarm);
  b.box([w - 0.06, 0.1, 0.03], [cx, top - 0.1, z - depth / 2 + 0.03], shade(PAL.woodWarm, -0.2));
  for (const sx of [x0 + 0.05, x1 - 0.05]) for (const sz of [z - depth / 2 + 0.05, z + depth / 2 - 0.05]) b.box([0.06, top - 0.05, 0.06], [sx, (top - 0.05) / 2, sz], shade(PAL.woodWarm, -0.3));
  b.box([Math.min(w * 0.6, label.length * 0.09 + 0.1), 0.09, 0.01], [cx, top - 0.1, z - depth / 2 + 0.01], PAL.paintCream);
  drawText(b, label, { height: 0.055, center: [cx, top - 0.1, z - depth / 2 + 0.004], color: PAL.ink, maxWidth: w * 0.58 });
}

/** Lay an object flat on its left side (right side up) with its lowest point at y and left edge at x. */
function layFlat(obj: THREE.Object3D, x: number, y: number, z: number): THREE.Box3 {
  const wrap = new THREE.Group();
  wrap.add(obj);
  obj.rotation.set(0, 0, Math.PI / 2);
  wrap.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(wrap);
  obj.position.set(x - box.min.x, y - box.min.y, z - (box.min.z + box.max.z) / 2);
  return box;
}

const arsenal: KitEntry<Record<string, never>> = {
  id: 'demo_weapons_arsenal',
  name: 'The arsenal, laid out by category',
  category: 'demo/weapons',
  build() {
    const m = new ModelBuilder('demo_weapons_arsenal');
    const b = new PartBuilder();
    const top = 0.8;
    const cats = [...new Set([...CATEGORY_ORDER.filter((c) => WEAPONS.some((w) => w.category === c)), ...WEAPONS.map((w) => w.category)])];
    let z = 0;
    for (const cat of cats) {
      const list = WEAPONS.filter((w) => w.category === cat && w.action_type !== 'crank_gun');
      if (!list.length) continue;
      const models = list.map((w) => buildWeaponModel(w.id, {}, 1));
      const depth = Math.max(0.5, ...models.map((mm) => (mm.meta.length_m as number) ?? 0.3)) + 0.2;
      let x = 0.1;
      for (const mm of models) {
        const box = layFlat(mm.root, x, top, z);
        const wrap = mm.root.parent!;
        m.add(wrap);
        x += box.max.x - box.min.x + 0.06;
      }
      table(b, 0, x + 0.04, z, depth, top, LABELS[cat] ?? cat.toUpperCase());
      z += depth + 0.5;
    }
    // the crank gun stands on the floor at the end of the room
    const crank = WEAPONS.find((w) => w.action_type === 'crank_gun');
    if (crank) {
      const cm = buildWeaponModel(crank.id, {}, 1);
      cm.root.position.set(-1.2, 0, z / 2);
      m.add(cm.root);
    }
    m.add(b.build('tables'));
    return m.finish({ demo: true, weapons: WEAPONS.length });
  },
};

/** Three copies of one weapon in different poses, right side to the front, on little stands. */
function actionStudy(id: string, weaponId: string, title: string, poses: [string, string | Record<string, number>][]): KitEntry<Record<string, never>> {
  return {
    id,
    name: title,
    category: 'demo/weapons',
    build() {
      const m = new ModelBuilder(id);
      const b = new PartBuilder();
      let x = 0;
      const placed: { obj: THREE.Object3D; box: THREE.Box3 }[] = [];
      for (const [, pose] of poses) {
        const mm = buildWeaponModel(weaponId, { pose }, 1);
        const wrap = new THREE.Group();
        wrap.add(mm.root);
        mm.root.rotation.y = Math.PI / 2;
        wrap.updateMatrixWorld(true);
        placed.push({ obj: wrap, box: new THREE.Box3().setFromObject(wrap) });
      }
      const standTop = 0.22;
      const gap = 0.12;
      poses.forEach(([label], i) => {
        const { obj, box } = placed[i]!;
        const len = box.max.x - box.min.x;
        // laid out toward -X so the poses read left to right from the front
        obj.position.set(-x - box.max.x, standTop + 0.02 - box.min.y, -box.min.z - (box.max.z - box.min.z) / 2);
        m.add(obj);
        const cx = -x - len / 2;
        b.box([len + 0.04, 0.02, 0.2], [cx, standTop + 0.01, 0], PAL.woodDark);
        b.box([0.08, standTop, 0.08], [cx, standTop / 2, 0], PAL.woodDark);
        b.box([Math.max(0.2, len * 0.6), 0.07, 0.01], [cx, standTop - 0.08, -0.11], PAL.paintCream);
        drawText(b, label, { height: 0.04, center: [cx, standTop - 0.08, -0.1155], color: PAL.ink, maxWidth: Math.max(0.18, len * 0.55) });
        x += len + gap;
      });
      m.add(b.build('stands'));
      return m.finish({ demo: true, weapon_id: weaponId, poses: poses.map((p) => p[0]) });
    },
  };
}

const scaleFigure: KitEntry<Record<string, never>> = {
  id: 'demo_weapons_scale_figure',
  name: '1.8 m figure, rifle at low ready',
  category: 'demo/weapons',
  build() {
    const m = new ModelBuilder('demo_weapons_scale_figure');
    const b = new PartBuilder();
    const grey = 0x9a9a9a, dark = shade(grey, -0.2);
    // legs, hips, torso, head (faces -Z)
    for (const s of [1, -1]) b.box([0.15, 0.84, 0.18], [s * 0.1, 0.42, 0], grey);
    b.box([0.38, 0.14, 0.22], [0, 0.88, 0], dark);
    b.box([0.42, 0.56, 0.24], [0, 1.23, 0], grey);
    b.box([0.12, 0.06, 0.12], [0, 1.54, 0], dark);
    b.box([0.24, 0.24, 0.24], [0, 1.68, 0], grey);
    b.box([0.16, 0.04, 0.01], [0, 1.69, -0.125], dark);
    // the rifle: butt in the right shoulder pocket, muzzle down about 26 degrees
    const rifle = buildWeaponModel('thackeray_m73_homesteader', {}, 1);
    const pocket = new THREE.Vector3(0.14, 1.41, -0.06);
    const pitch = -0.45;
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, 0.08, 0, 'XYZ'));
    const butt = new THREE.Vector3(0, -0.035, 0.29).applyQuaternion(q);
    const hand = pocket.clone().sub(butt);
    rifle.root.position.copy(hand);
    rifle.root.quaternion.copy(q);
    m.add(rifle.root);
    rifle.root.updateMatrixWorld(true);
    const support = rifle.anchors.support_hand!.getWorldPosition(new THREE.Vector3());
    // arms: shoulder -> elbow -> hand
    const arm = (sh: Vec3, h: THREE.Vector3, out: number) => {
      const el: Vec3 = [(sh[0] + h.x) / 2 + out, (sh[1] + h.y) / 2 - 0.12, (sh[2] + h.z) / 2 + 0.05];
      seg3(b, sh, el, 0.11, 0.11, grey);
      seg3(b, el, [h.x, h.y, h.z], 0.1, 0.1, grey);
      b.box([0.1, 0.1, 0.1], [h.x, h.y, h.z], dark);
    };
    arm([0.26, 1.44, 0.0], hand, 0.08);
    arm([-0.26, 1.44, 0.0], support, -0.08);
    m.add(b.build('figure'));
    m.anchor('eye', [0, 1.7, -0.12]);
    return m.finish({ demo: true, figure_height_m: 1.8, weapon_id: 'thackeray_m73_homesteader' });
  },
};

export const demoEntries: KitEntry<Record<string, never>>[] = [
  arsenal,
  actionStudy('demo_weapons_revolver_action', 'bellweather_arbiter', 'Revolver action: rest, cocked, loading', [
    ['REST', 'rest'], ['COCKED', 'cocked'], ['LOADING', 'loading'],
  ]),
  actionStudy('demo_weapons_lever_action', 'thackeray_m73_homesteader', 'Lever action: rest, lever open, loading gate', [
    ['REST', 'rest'], ['LEVER OPEN', 'open'], ['GATE', { loading_gate: 1, hammer: 0.3 }],
  ]),
  actionStudy('demo_weapons_break_action', 'kettleby_coach_gun', 'Break action: rest, hammers back, open', [
    ['REST', 'rest'], ['COCKED', 'cocked'], ['OPEN', 'open'],
  ]),
  scaleFigure,
];
