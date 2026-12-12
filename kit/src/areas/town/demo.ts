import * as THREE from 'three';
import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { KitEntry, KitModel, Vec3 } from '../../core';
import type { TownOptions } from './building';
import { scaleFigure } from './features';
import { decalUp } from './prim';
import { bank, generalStore, hotel, livery, saloon, sheriff } from './types_main';
import { barber, gunsmith, postOffice, undertaker } from './types_shops';
import { chopHouse, church } from './types_civic';

/**
 * Demo scenes that prove the set reads as one town. Each building is placed as a child group;
 * colliders are carried over into scene space. Not budgeted (they are many buildings).
 */

interface Placement {
  entry: KitEntry<TownOptions>;
  seed: number;
  opts?: Partial<TownOptions>;
}

function place(m: ModelBuilder, model: KitModel, x: number, z: number, faceNorth: boolean, prefix: string): void {
  const g = model.root;
  g.position.set(x, 0, z);
  g.rotation.y = faceNorth ? Math.PI : 0;
  m.add(g);
  const s = faceNorth ? -1 : 1;
  for (const c of model.colliders) {
    const center: Vec3 = [x + s * c.center[0], c.center[1], z + s * c.center[2]];
    m.collider(center, c.size, c.tag, c.rotY, c.material);
  }
  const door = model.anchors.door;
  if (door) m.anchor(`${prefix}_door`, [x + s * door.position.x, door.position.y, z + s * door.position.z]);
}

/** Lay a row of buildings along X, fronts on the street edge at |z| = street/2. */
function row(m: ModelBuilder, list: Placement[], side: 'south' | 'north', street: number, gap: number): { length: number; names: string[] } {
  const models = list.map((p) => ({ p, model: p.entry.build(p.opts ?? {}, p.seed) }));
  const widths = models.map(({ model }) => (model.meta.footprint_m as [number, number])[0]);
  const total = widths.reduce((a, w) => a + w, 0) + gap * (models.length - 1);
  let x = -total / 2;
  const names: string[] = [];
  models.forEach(({ p, model }, i) => {
    const [w, d] = model.meta.footprint_m as [number, number];
    // north-side buildings are turned to face south (+Z); walk them in the other X order so both rows read left to right
    const cx = side === 'south' ? x + w / 2 : -(x + w / 2);
    const cz = side === 'south' ? street / 2 + d / 2 : -(street / 2 + d / 2);
    place(m, model, cx, cz, side === 'north', `${side}_${i}`);
    names.push(p.entry.id);
    x += widths[i]! + gap;
  });
  return { length: total, names };
}

function streetSurface(m: ModelBuilder, length: number, street: number): void {
  const pb = new PartBuilder();
  const L = length + 8;
  decalUp(pb, -L / 2, L / 2, -street / 2, street / 2, 0.004, shade(PAL.adobe, -0.08));
  for (const z of [-1.6, -0.9, 0.9, 1.6]) decalUp(pb, -L / 2, L / 2, z - 0.12, z + 0.12, 0.006, shade(PAL.adobe, -0.2));
  m.add(pb.build('street'));
  m.collider([0, -0.02, 0], [L, 0.04, street], 'floor', undefined, 'dirt');
}

export const demoMainStreet: KitEntry<{ street: number }> = {
  id: 'demo_town_main_street',
  name: 'Demo: Adequate main street',
  category: 'demo/town',
  tags: ['town', 'demo'],
  build(options = {}, seed = 1) {
    const street = options.street ?? 12;
    const m = new ModelBuilder('demo_town_main_street');
    const south = row(
      m,
      [
        { entry: livery, seed: seed + 1 },
        { entry: generalStore, seed: seed + 2 },
        { entry: saloon, seed: seed + 3 },
        { entry: barber, seed: seed + 4 },
        { entry: bank, seed: seed + 5 },
        { entry: hotel, seed: seed + 6 },
      ],
      'south',
      street,
      0.4,
    );
    const north = row(
      m,
      [
        { entry: church, seed: seed + 7 },
        { entry: sheriff, seed: seed + 8 },
        { entry: postOffice, seed: seed + 9 },
        { entry: gunsmith, seed: seed + 10 },
        { entry: undertaker, seed: seed + 11 },
        { entry: chopHouse, seed: seed + 12 },
      ],
      'north',
      street,
      0.4,
    );
    const length = Math.max(south.length, north.length);
    streetSurface(m, length, street);
    m.anchor('street_center', [0, 0, 0]);
    return m.finish({ footprint_m: [length, street], street_width_m: street, buildings: [...south.names, ...north.names], material: 'dirt' });
  },
};

export const demoCloseup: KitEntry<Record<string, never>> = {
  id: 'demo_town_closeup',
  name: 'Demo: two buildings with a 1.8 m figure',
  category: 'demo/town',
  tags: ['town', 'demo', 'scale'],
  build(_options = {}, seed = 1) {
    const m = new ModelBuilder('demo_town_closeup');
    const a = generalStore.build({}, seed);
    const b = saloon.build({}, seed + 1);
    const wa = (a.meta.footprint_m as number[])[0]!, wb = (b.meta.footprint_m as number[])[0]!;
    const ax = -(wb + 0.4) / 2, bx = (wa + 0.4) / 2;
    place(m, a, ax, 0, false, 'store');
    place(m, b, bx, 0, false, 'saloon');
    const figs = new PartBuilder();
    // one on the boardwalk at the store door, one in the street, one under the saloon balcony
    const da = a.anchors.door!.position, db = b.anchors.door!.position;
    const fa = new THREE.Vector3(ax + da.x, 0, da.z);
    figs.push([0, da.y, 0]);
    scaleFigure(figs, fa.x, fa.z, 0.4);
    figs.pop();
    scaleFigure(figs, bx + db.x - 1.0, (b.meta.street_edge_z as number) - 1.2, -0.3);
    figs.push([0, db.y, 0]);
    scaleFigure(figs, bx + db.x + 1.4, db.z + 0.2, Math.PI);
    figs.pop();
    m.add(figs.build('figures'));
    return m.finish({ footprint_m: [wa + wb + 0.4, a.meta.footprint_m && (a.meta.footprint_m as number[])[1]], figure_height_m: 1.8, material: 'wood' });
  },
};

export const demoEntries = [demoMainStreet, demoCloseup];
