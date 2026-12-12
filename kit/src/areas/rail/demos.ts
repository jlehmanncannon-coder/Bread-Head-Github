import { ModelBuilder, PartBuilder, shade } from '../../core';
import type { KitEntry, KitModel, Vec3 } from '../../core';
import { TRACK_RAIL_Y } from './common';
import { americanLoco, consolidationLoco } from './locos';
import { tenderCoal, tenderWood } from './tenders';
import { baggageMailCar, dayCoach, expressCar, parlourCar } from './passenger';
import { privatePlunkettCar } from './privatecar';
import { boxcar, caboose, flatCar, gondolaCar, hopperCar, reeferCar, stockCar, tankCar } from './freight';
import { trackStraight } from './track';
import { trestle } from './bridges';
import { depot, platform, semaphore, telegraphPole, waterTower } from './buildings';


interface Placed {
  id: string;
  model: KitModel;
  at: Vec3;
}

/** Put a model's root into the demo at an offset, copying its colliders. */
function place(m: ModelBuilder, model: KitModel, at: Vec3, rotY = 0): void {
  model.root.position.set(...at);
  model.root.rotation.y = rotY;
  m.add(model.root);
  for (const c of model.colliders) {
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const x = c.center[0] * cos + c.center[2] * sin;
    const z = -c.center[0] * sin + c.center[2] * cos;
    m.colliders.push({ ...c, center: [x + at[0], c.center[1] + at[1], z + at[2]], rotY: (c.rotY ?? 0) + rotY });
  }
}

/**
 * Couple a consist front to back along -Z: each vehicle's coupler_front meets the previous
 * vehicle's coupler_rear. Returns placements; the first vehicle's middle is at z = z0.
 */
function couple(models: [string, KitModel][], y: number, z0: number): Placed[] {
  const out: Placed[] = [];
  let z = z0;
  let prevRear: number | null = null;
  for (const [id, model] of models) {
    const front = model.anchors['coupler_front']!.position.z;
    const rear = model.anchors['coupler_rear']!.position.z;
    if (prevRear !== null) z = prevRear - front;
    out.push({ id, model, at: [0, y, z] });
    prevRear = z + rear;
  }
  return out;
}

function consistMeta(placed: Placed[]): Record<string, unknown>[] {
  return placed.map((p) => ({ id: p.id, z_m: Math.round(p.at[2] * 1000) / 1000 }));
}

function trainOnTrack(m: ModelBuilder, cars: [string, KitModel][], trackLen: number, railY: number, trackAt: Vec3 | null): Placed[] {
  const placed = couple(cars, railY, 0);
  const first = placed[0]!;
  const last = placed[placed.length - 1]!;
  const zFront = first.at[2] + first.model.anchors['coupler_front']!.position.z;
  const zRear = last.at[2] + last.model.anchors['coupler_rear']!.position.z;
  const mid = (zFront + zRear) / 2;
  for (const p of placed) {
    p.at[2] -= mid;
    place(m, p.model, p.at);
  }
  if (trackAt) place(m, trackStraight.build({ length: trackLen }), [trackAt[0], trackAt[1], trackAt[2] + trackLen / 2]);
  return placed;
}

export const demoPassengerTrain: KitEntry<Record<string, never>> = {
  id: 'demo_rail_passenger_train',
  name: 'Demo: H.T. passenger train with the Plunkett car',
  category: 'demo/rail',
  build(_o = {}, seed = 1) {
    const m = new ModelBuilder('demo_rail_passenger_train');
    const cars: [string, KitModel][] = [
      ['rail_loco_american', americanLoco.build({}, seed)],
      ['rail_tender_wood', tenderWood.build({}, seed)],
      ['rail_car_baggage_mail', baggageMailCar.build({}, seed)],
      ['rail_car_coach', dayCoach.build({}, seed)],
      ['rail_car_coach', dayCoach.build({}, seed + 1)],
      ['rail_car_parlour', parlourCar.build({}, seed)],
      ['rail_car_private_plunkett', privatePlunkettCar.build({}, seed)],
    ];
    const placed = trainOnTrack(m, cars, 140, TRACK_RAIL_Y, [0, 0, 0]);
    return m.finish({ kind: 'demo', consist: consistMeta(placed), rail_head_y_m: TRACK_RAIL_Y });
  },
};

export const demoFreightTrain: KitEntry<Record<string, never>> = {
  id: 'demo_rail_freight_train',
  name: 'Demo: freight train behind the 2-8-0',
  category: 'demo/rail',
  build(_o = {}, seed = 1) {
    const m = new ModelBuilder('demo_rail_freight_train');
    const cars: [string, KitModel][] = [
      ['rail_loco_consolidation', consolidationLoco.build({}, seed)],
      ['rail_tender_coal', tenderCoal.build({ size: 'large' }, seed)],
      ['rail_car_box', boxcar.build({}, seed)],
      ['rail_car_stock', stockCar.build({}, seed)],
      ['rail_car_flat', flatCar.build({ cargo: 'lumber' }, seed)],
      ['rail_car_gondola', gondolaCar.build({}, seed)],
      ['rail_car_tank', tankCar.build({}, seed)],
      ['rail_car_hopper', hopperCar.build({}, seed)],
      ['rail_car_reefer', reeferCar.build({}, seed)],
      ['rail_car_flat', flatCar.build({ cargo: 'mystery' }, seed + 1)],
      ['rail_car_caboose', caboose.build({}, seed)],
    ];
    const placed = trainOnTrack(m, cars, 150, TRACK_RAIL_Y, [0, 0, 0]);
    return m.finish({ kind: 'demo', consist: consistMeta(placed), rail_head_y_m: TRACK_RAIL_Y });
  },
};

/** A 1.8 m grey block figure for scale. */
function figure(m: ModelBuilder, at: Vec3, rotY = 0): void {
  const b = new PartBuilder();
  const g = 0x9a9a9a;
  for (const s of [-1, 1]) b.box([0.16, 0.85, 0.2], [s * 0.11, 0.425, 0], g);
  b.box([0.46, 0.65, 0.26], [0, 1.18, 0], g);
  for (const s of [-1, 1]) b.box([0.12, 0.62, 0.14], [s * 0.3, 1.18, 0], shade9(g));
  b.box([0.24, 0.29, 0.26], [0, 1.655, 0], g);
  const mesh = b.build('figure_1_8m');
  mesh.position.set(...at);
  mesh.rotation.y = rotY;
  m.add(mesh);
}
function shade9(c: number): number {
  return c - 0x101010;
}

export const demoDepotScene: KitEntry<{ stationName: string }> = {
  id: 'demo_rail_depot_scene',
  name: 'Demo: depot, platform, water tower, train and a 1.8 m figure',
  category: 'demo/rail',
  build(o = {}, seed = 1) {
    const m = new ModelBuilder('demo_rail_depot_scene');
    const dep = depot.build({ stationName: o.stationName ?? 'ADEQUATE' }, seed);
    place(m, dep, [0, 0, 0]);
    const trackX = dep.meta['track_x_m'] as number;
    // the main line past the depot
    place(m, trackStraight.build({ length: 90 }), [trackX, 0, 45]);
    // a platform on the far side of the track (island style), canopy facing the depot
    const plat = platform.build({ length: 30 }, seed);
    const pOff = plat.meta['track_x_m'] as number;
    place(m, plat, [trackX + pOff, 0, -4], Math.PI);
    // water tower down the line, spout toward the track
    const wt = waterTower.build({ spoutLowered: 1 }, seed);
    place(m, wt, [trackX - (wt.meta['track_x_m'] as number), 0, -30]);
    // semaphore and telegraph poles
    const sem = semaphore.build({}, seed);
    place(m, sem, [trackX - 2.4, 0, 24]);
    for (const z of [-40, 0, 40]) place(m, telegraphPole.build({}, seed + Math.abs(z)), [trackX + 6.5, 0, z]);
    // a short train waiting at the platform, tender under the spout
    const cars: [string, KitModel][] = [
      ['rail_loco_american', americanLoco.build({}, seed)],
      ['rail_tender_wood', tenderWood.build({}, seed)],
      ['rail_car_coach', dayCoach.build({}, seed)],
    ];
    const placed = couple(cars, TRACK_RAIL_Y, 0);
    const tenderZ = placed[1]!.at[2];
    const hatchZ = (placed[1]!.model.anchors['water_hatch']!.position.z);
    const shift = -30 - (tenderZ + hatchZ);
    for (const p of placed) place(m, p.model, [trackX, TRACK_RAIL_Y, p.at[2] + shift]);
    // people for scale: on the platform and by the depot door
    figure(m, [dep.meta['track_x_m'] as number - 2.4, TRACK_RAIL_Y, -2], -Math.PI / 2);
    figure(m, [3.9, TRACK_RAIL_Y, -3.6], Math.PI / 2);
    return m.finish({ kind: 'demo', track_x_m: trackX, figure_height_m: 1.8 });
  },
};

export const demoTrestleTrain: KitEntry<Record<string, never>> = {
  id: 'demo_rail_trestle_train',
  name: 'Demo: a train crossing the gorge trestle',
  category: 'demo/rail',
  build(_o = {}, seed = 1) {
    const m = new ModelBuilder('demo_rail_trestle_train');
    const t = trestle.build({ length: 60, height: 20 }, seed);
    place(m, t, [0, 0, 0]);
    const railY = t.meta['rail_head_y_m'] as number;
    const cars: [string, KitModel][] = [
      ['rail_loco_american', americanLoco.build({ livery: 'cw' }, seed)],
      ['rail_tender_wood', tenderWood.build({ livery: 'cw' }, seed)],
      ['rail_car_express', expressLike(seed)],
      ['rail_car_coach', dayCoach.build({ livery: 'cw' }, seed)],
    ];
    const placed = trainOnTrack(m, cars, 0, railY, null);
    // track approaches at both ends, on embankments the height of the deck
    for (const e of [-1, 1]) {
      const len = 20;
      const z = e * (30.2 + len / 2);
      const pb = new PartBuilder();
      const hgt = railY - TRACK_RAIL_Y;
      const earth = 0xa8916c;
      pb.box([4.6, hgt, len], [0, hgt / 2, 0], earth);
      // side slopes at about 1:1.2
      for (const sx of [-1, 1]) pb.wedge([len, hgt, hgt * 1.2], [sx * (2.3 + hgt * 0.6), hgt / 2, 0], shade(earth, -0.1), { rot: [0, (sx * Math.PI) / 2, 0] });
      const mesh = pb.build('embankment');
      mesh.position.set(0, 0, z);
      m.add(mesh);
      place(m, trackStraight.build({ length: len }), [0, railY - TRACK_RAIL_Y, z + len / 2]);
    }
    figure(m, [1.75, (t.meta['deck_y_m'] as number) + 0.03, 4], Math.PI / 2);
    return m.finish({ kind: 'demo', consist: consistMeta(placed), rail_head_y_m: railY });
  },
};

function expressLike(seed: number): KitModel {
  return expressCar.build({ livery: 'cw' }, seed);
}

