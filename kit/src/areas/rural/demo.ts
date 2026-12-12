import { ModelBuilder, PAL, PartBuilder } from '../../core';
import type { KitEntry, KitModel, Vec3 } from '../../core';
import { ranchEntries } from './ranch';
import { farmEntries } from './farm';
import { mineEntries } from './mine';
import { bayouEntries } from './bayou';
import { desertEntries } from './desert';
import { Bld, fence, figure } from './lib';

const CAT = 'demo/rural';
const all = [...ranchEntries, ...farmEntries, ...mineEntries, ...bayouEntries, ...desertEntries];
const get = (id: string) => all.find((e) => e.id === id)!;

interface Placement {
  id: string;
  x: number;
  z: number;
  /** Quarter turns about Y (0..3). */
  turns?: number;
  options?: Record<string, unknown>;
}

/** Compose several kit models into one scene; colliders are carried over into scene space. */
function scene(name: string, seed: number, items: Placement[], extra?: (B: Bld) => void, figures: Vec3[] = []): KitModel {
  const m = new ModelBuilder(name);
  const placed: string[] = [];
  for (const [i, it] of items.entries()) {
    const sub = get(it.id).build(it.options ?? {}, seed + i);
    const q = ((it.turns ?? 0) % 4 + 4) % 4;
    const yaw = (q * Math.PI) / 2;
    sub.root.position.set(it.x, 0, it.z);
    sub.root.rotation.y = yaw;
    m.add(sub.root);
    const c = Math.round(Math.cos(yaw));
    const s = Math.round(Math.sin(yaw));
    for (const col of sub.colliders) {
      const [cx, cy, cz] = col.center;
      const center: Vec3 = [it.x + cx * c + cz * s, cy, it.z - cx * s + cz * c];
      const size: Vec3 = q % 2 ? [col.size[2], col.size[1], col.size[0]] : [...col.size];
      m.collider(center, size, col.tag, col.rotY, col.material ?? (sub.meta.material as string | undefined));
    }
    placed.push(it.id);
  }
  const B = new Bld(name + '_extra', seed);
  extra?.(B);
  for (const c of B.m.colliders) m.colliders.push(c);
  for (const [k, a] of Object.entries(B.m.anchors)) m.anchor(k, [a.position.x, a.position.y, a.position.z]);
  for (const f of figures) figure(B.b, f[0], f[2], 0, f[1]);
  m.add(B.b.build('extras'));
  for (const [i, f] of figures.entries()) m.anchor(`figure_${i + 1}`, [f[0], 0, f[2]]);
  return m.finish({ type: 'demo', contains: placed, figure_height_m: 1.8, footprint_m: undefined });
}

const ranchYard: KitEntry<Record<string, never>> = {
  id: 'demo_rural_ranch_yard',
  name: 'Demo: ranch yard',
  category: CAT,
  build(_o = {}, seed = 1) {
    const model = scene(
      'demo_rural_ranch_yard',
      seed,
      [
        { id: 'rural_ranch_house', x: -12, z: -6 },
        { id: 'rural_big_barn', x: 12, z: 6 },
        { id: 'rural_stable_block', x: -10, z: 16 },
        { id: 'rural_windmill_pump', x: 2, z: -12 },
        { id: 'rural_chicken_coop', x: -24, z: 4, turns: 1 },
        { id: 'rural_outhouse', x: -22, z: -12 },
      ],
      (B) => {
        fence(B, 20, -10, 20, 26, 1.3, PAL.woodWeathered);
        fence(B, 20, 26, -2, 26, 1.3, PAL.woodWeathered, 'cover_low', [[8, 11]]);
      },
      [
        [-4, 0, -12],
        [4, 1.2, -2],
      ],
    );
    model.meta.footprint_m = [52, 44];
    model.meta.region_style = 'big_lonesome';
    return model;
  },
};

const mineCamp: KitEntry<Record<string, never>> = {
  id: 'demo_rural_mine_camp',
  name: 'Demo: mine camp',
  category: CAT,
  build(_o = {}, seed = 1) {
    const model = scene(
      'demo_rural_mine_camp',
      seed,
      [
        { id: 'rural_mine_entrance', x: -10, z: 10 },
        { id: 'rural_headframe', x: 10, z: 4 },
        { id: 'rural_ore_bin', x: -2, z: 2, turns: 1 },
        { id: 'rural_assay_shack', x: -14, z: -8 },
        { id: 'rural_miners_barracks', x: 4, z: -12 },
        { id: 'rural_powder_magazine', x: 22, z: -10, turns: 3 },
      ],
      undefined,
      [
        [-10, 0, 2],
        [-6, 0.6, -10],
      ],
    );
    model.meta.footprint_m = [48, 48];
    model.meta.region_style = 'hollerhorn';
    return model;
  },
};

const bayouCluster: KitEntry<Record<string, never>> = {
  id: 'demo_rural_bayou_cluster',
  name: 'Demo: bayou cluster',
  category: CAT,
  build(_o = {}, seed = 1) {
    const model = scene(
      'demo_rural_bayou_cluster',
      seed,
      [
        { id: 'rural_trading_post', x: 0, z: 0 },
        { id: 'rural_stilt_shack', x: -15, z: 2 },
        { id: 'rural_fishing_shack', x: 15, z: 4 },
        { id: 'rural_bayou_walkway', x: -8, z: -6, turns: 1, options: { length: 8, height: 0.6 } },
        { id: 'rural_boathouse', x: 2, z: 18 },
      ],
      undefined,
      [
        [-4, 0, -8],
        [2, 0.5, -9],
      ],
    );
    model.meta.footprint_m = [44, 40];
    model.meta.region_style = 'mudcat_bayou';
    return model;
  },
};

const desertHideout: KitEntry<Record<string, never>> = {
  id: 'demo_rural_desert_hideout',
  name: 'Demo: desert hideout (Mild Peril)',
  category: CAT,
  build(_o = {}, seed = 1) {
    const model = scene(
      'demo_rural_desert_hideout',
      seed,
      [
        { id: 'rural_canyon_hideout', x: 0, z: 6 },
        { id: 'rural_adobe_ruin', x: -12, z: -8 },
        { id: 'rural_adobe_house', x: 12, z: -6 },
      ],
      (B) => {
        // a campfire and some cover for the shootout
        const pb: PartBuilder = B.b;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          pb.box([0.25, 0.2, 0.2], [Math.sin(a) * 0.5, 0.1, -6 + Math.cos(a) * 0.5], PAL.stoneGrey, { rot: [0, a, 0] });
        }
        B.anchor('campfire', [0, 0.1, -6]);
        B.box([1.2, 0.9, 1.2], [3, 0.45, -9], PAL.woodHoney, 'cover_low');
        B.box([1.0, 0.8, 1.0], [-3, 0.4, -10], PAL.woodWarm, 'cover_low');
      },
      [
        [-2, 0.8, -7],
        [2, -0.4, -4],
      ],
    );
    model.meta.footprint_m = [40, 30];
    model.meta.region_style = 'scorch';
    return model;
  },
};

export const demoEntries: KitEntry<any>[] = [ranchYard, mineCamp, bayouCluster, desertHideout];
