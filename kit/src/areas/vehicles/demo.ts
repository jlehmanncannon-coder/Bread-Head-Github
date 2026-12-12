import * as THREE from 'three';
import { ModelBuilder, PAL, PartBuilder, shade } from '../../core';
import type { KitEntry, KitModel, Vec3 } from '../../core';
import { VPAL, beam, boxCol, face } from './lib';
import { HITCH_Y } from './lib';

/**
 * Scale and rigging proofs: a 1.8 m grey block figure and a grey block horse (2.4 m long, 1.6 m at
 * the withers) placed with the vehicles' own anchors, so a wrong anchor shows up as a wrong picture.
 */

/** Standing figure, origin between the feet, facing -Z. 1.8 m tall. */
export function figureGeo(pb: PartBuilder, c: number = VPAL.greyFigure): void {
  for (const s of [-1, 1]) pb.box([0.16, 0.86, 0.2], [s * 0.1, 0.43, 0], shade(c, -0.15));
  pb.box([0.44, 0.62, 0.26], [0, 1.17, 0], c);
  for (const s of [-1, 1]) pb.box([0.11, 0.6, 0.14], [s * 0.29, 1.15, 0], shade(c, -0.08));
  pb.box([0.26, 0.3, 0.26], [0, 1.65, 0], shade(c, 0.15));
  pb.box([0.3, 0.05, 0.3], [0, 1.8, 0], shade(c, -0.35)); // hat brim, to make the top unmistakable
}

/** Seated figure, origin at the hips on the seat, facing -Z. */
export function seatedGeo(pb: PartBuilder, c: number = VPAL.greyFigure): void {
  pb.box([0.44, 0.6, 0.26], [0, 0.32, 0.02], c);
  pb.box([0.26, 0.3, 0.26], [0, 0.8, 0.02], shade(c, 0.15));
  pb.box([0.3, 0.05, 0.3], [0, 0.95, 0.02], shade(c, -0.35));
  for (const s of [-1, 1]) {
    pb.box([0.16, 0.16, 0.46], [s * 0.1, 0.06, -0.2], shade(c, -0.15));
    pb.box([0.15, 0.46, 0.16], [s * 0.1, -0.2, -0.42], shade(c, -0.15));
  }
}

/** Horse placeholder: origin on the ground under the barrel, facing -Z. Shoulder point at SHOULDER. */
export const SHOULDER: Vec3 = [0, HITCH_Y, -0.55];
export function horseGeo(pb: PartBuilder, c: number = VPAL.greyHorse): void {
  for (const sx of [-1, 1]) for (const z of [-0.5, 0.55]) pb.box([0.14, 0.98, 0.16], [sx * 0.17, 0.49, z], shade(c, -0.2));
  pb.box([0.56, 0.62, 1.5], [0, 1.28, 0.02], c);
  pb.box([0.4, 0.1, 0.4], [0, 1.6, -0.5], c); // withers, 1.6 m
  beam(pb, [0, 1.35, -0.62], [0, 1.95, -1.0], 0.3, c, 0.4);
  pb.box([0.24, 0.26, 0.62], [0, 1.88, -1.22], shade(c, 0.1), { rot: [0.45, 0, 0] });
  pb.box([0.1, 0.5, 0.1], [0, 1.2, 0.85], shade(c, -0.3), { rot: [-0.3, 0, 0] });
}

function place(m: ModelBuilder, model: KitModel, pos: Vec3, name: string): THREE.Object3D {
  model.root.position.set(...pos);
  model.root.name = name;
  m.root.add(model.root);
  model.root.updateWorldMatrix(true, true);
  return model.root;
}

function anchorWorld(model: KitModel, name: string): THREE.Vector3 | null {
  const a = model.anchors[name];
  if (!a) return null;
  model.root.updateWorldMatrix(true, true);
  return a.getWorldPosition(new THREE.Vector3());
}

/** Puts a team of horses at a vehicle's hitch anchors (positions given in the demo's space). */
function hitchTeam(pb: PartBuilder, model: KitModel): number {
  const list = (model.meta.hitch_anchors as string[]) ?? [];
  for (const h of list) {
    const p = anchorWorld(model, h)!;
    pb.push([p.x - SHOULDER[0], 0, p.z - SHOULDER[2]]);
    horseGeo(pb);
    pb.pop();
  }
  return list.length;
}

function seat(pb: PartBuilder, model: KitModel, name: string): void {
  const a = model.anchors[name];
  if (!a) return;
  model.root.updateWorldMatrix(true, true);
  const p = a.getWorldPosition(new THREE.Vector3());
  const q = a.getWorldQuaternion(new THREE.Quaternion());
  const e = new THREE.Euler().setFromQuaternion(q, 'XYZ');
  pb.push([p.x, p.y, p.z], [e.x, e.y, e.z]);
  seatedGeo(pb);
  pb.pop();
}

function stand(pb: PartBuilder, at: Vec3, yaw = 0): void {
  pb.push(at, [0, yaw, 0]);
  figureGeo(pb);
  pb.pop();
}

// ------------------------------------------------------------------ the lineup

export function makeDemos(roadEntries: KitEntry<any>[], riverboat: KitEntry<any>): KitEntry<any>[] {
  const lineup: KitEntry<Record<string, never>> = {
    id: 'demo_vehicles_road_lineup',
    name: 'Demo: every road vehicle, hitched, with a 1.8 m figure',
    category: 'demo/vehicles',
    build() {
      const m = new ModelBuilder('demo_vehicles_road_lineup');
      const pb = new PartBuilder();
      let x = 0, row = 0, inRow = 0, rowDepth = 0;
      const perRow = 9;
      let zRow = 0;
      for (const e of roadEntries) {
        const model = e.build({}, 1);
        model.root.updateWorldMatrix(true, true);
        const box = new THREE.Box3().setFromObject(model.root);
        const w = box.max.x - box.min.x;
        place(m, model, [x - box.min.x, 0, zRow], e.id);
        hitchTeam(pb, model);
        const step = anchorWorld(model, 'step_l') ?? new THREE.Vector3(x - 0.6, 0, zRow);
        stand(pb, [step.x - 0.3, 0, step.z], -Math.PI / 2);
        x += w + 2.2;
        rowDepth = Math.max(rowDepth, box.max.z - box.min.z + 3 * ((model.meta.team_size as number) / 2) + 3);
        if (++inRow === perRow) {
          inRow = 0;
          row++;
          x = 0;
          zRow += rowDepth + 4;
          rowDepth = 0;
        }
      }
      m.add(pb.build('figures'));
      return m.finish({ demo: true, rows: row + 1 });
    },
  };

  const coachTeam: KitEntry<Record<string, never>> = {
    id: 'demo_vehicles_stagecoach_team',
    name: 'Demo: stagecoach with six-horse hitch, driver, messenger and passengers',
    category: 'demo/vehicles',
    build() {
      const m = new ModelBuilder('demo_vehicles_stagecoach_team');
      const pb = new PartBuilder();
      const coachEntry = roadEntries.find((e) => e.id === 'vehicle_stagecoach')!;
      const coach = coachEntry.build({ doorOpenRad: 1.2 }, 1);
      place(m, coach, [0, 0, 0], 'stagecoach');
      hitchTeam(pb, coach);
      for (const s of ['seat_driver', 'seat_shotgun', 'seat_1', 'seat_4', 'seat_5', 'seat_roof_3']) seat(pb, coach, s);
      const st = anchorWorld(coach, 'step_l')!;
      stand(pb, [st.x, 0, st.z], Math.PI / 2);
      const buggy = roadEntries.find((e) => e.id === 'vehicle_doctor_buggy')!.build({}, 2);
      place(m, buggy, [4.0, 0, 1.0], 'buggy');
      hitchTeam(pb, buggy);
      seat(pb, buggy, 'seat_driver');
      const cart = roadEntries.find((e) => e.id === 'vehicle_penny_farthing')!.build({}, 1);
      place(m, cart, [-3.0, 0, 2.0], 'penny');
      seat(pb, cart, 'seat_driver');
      m.add(pb.build('figures'));
      return m.finish({ demo: true });
    },
  };

  const pier: KitEntry<Record<string, never>> = {
    id: 'demo_vehicles_riverboat_pier',
    name: 'Demo: the riverboat at a pier, stage down, with people',
    category: 'demo/vehicles',
    build() {
      const m = new ModelBuilder('demo_vehicles_riverboat_pier');
      const pb = new PartBuilder();
      const boat = riverboat.build({ stageDown: true }, 1);
      place(m, boat, [0, 0, 0], 'riverboat');
      // water
      face(pb, [[-13, 0.015, -42], [13, 0.015, -42], [13, 0.015, 27], [-13, 0.015, 27]], [0, 1, 0], VPAL.water);
      // the pier: deck level with the stage's end, on piles
      const tip = anchorWorld(boat, 'gangway_end')!;
      const y = tip.y, z0 = tip.z + 0.1, z1 = z0 - 16;
      pb.box([7, 0.25, z0 - z1], [0, y - 0.125, (z0 + z1) / 2], PAL.woodWeathered);
      for (const x of [-3.2, 0, 3.2]) for (let z = z0 - 0.3; z > z1; z -= 3) pb.box([0.3, y + 1.5, 0.3], [x, y / 2 - 0.75, z], PAL.woodDark);
      for (const s of [-1, 1]) pb.box([0.12, 1.0, z0 - z1], [s * 3.45, y + 0.5, (z0 + z1) / 2], PAL.woodWeathered);
      boxCol(m, [-3.5, y - 0.25, z1], [3.5, y, z0], 'floor');
      pb.prism(0.2, 0.6, 6, [-3.0, y + 0.3, z0 - 1.0], PAL.ironDark);
      const fore = anchorWorld(boat, 'mooring_fore')!;
      beam(pb, [fore.x, fore.y, fore.z], [-3.0, y + 0.5, z0 - 1.0], 0.05, PAL.rope);
      // people: on the pier, on the stage, in the saloon, at a card table, in the pilot house
      stand(pb, [1.2, y, z0 - 3.0]);
      stand(pb, [-1.0, y, z0 - 5.0], Math.PI);
      const g = anchorWorld(boat, 'gangway')!;
      stand(pb, [0.3, g.y, g.z - 2.5]);
      const sal = anchorWorld(boat, 'saloon')!;
      stand(pb, [0, sal.y, sal.z]);
      for (const s of ['seat_1', 'seat_2', 'seat_3', 'seat_4', 'seat_9', 'seat_10']) seat(pb, boat, s);
      const wh = anchorWorld(boat, 'wheelhouse')!;
      stand(pb, [wh.x, wh.y, wh.z]);
      const top = anchorWorld(boat, 'stairs_main_top')!;
      stand(pb, [top.x, top.y, top.z + 0.5], Math.PI);
      m.add(pb.build('pier'));
      return m.finish({ demo: true });
    },
  };
  return [lineup, coachTeam, pier];
}
