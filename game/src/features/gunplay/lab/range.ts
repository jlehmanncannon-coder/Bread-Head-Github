/**
 * The shooting range scene (`/?lab=gunplay`): a firing line on the Big Lonesome prairie near the default
 * spawn, looking north, with targets at 10, 25, 50, 100 and 200 m, distance markers, sandbag rests,
 * a firing bench, and two tall measuring boards (100 m and 200 m) for reading bullet drop.
 */
import * as THREE from 'three';
import type { Game } from '../../../game/game';
import { entries as propEntries } from '@kit/areas/props';
import { placeModel, type PlaceableModel } from '../../../game/place';
import type { Effects } from '../fx/effects';
import { RangeTargets, type KitPropEntry } from '../world/targets';

export interface RangeLayout {
  /** Shooter's stand (feet), world. */
  stand: { x: number; z: number };
  targets: RangeTargets;
  /** Measuring boards: key -> distance. */
  boards: Map<string, { x: number; z: number; y0: number; distance: number }>;
  /** Named aim points for scripts. */
  lanes: { key: string; distance: number; kind: string }[];
}

const prop = (id: string): KitPropEntry => {
  const e = propEntries.find((x) => x.id === id);
  if (!e) throw new Error(`kit prop ${id} missing`);
  return e as unknown as KitPropEntry;
};

/** A plain board of world-metre height with painted 0.25 m bands (lab measuring device, not a kit prop). */
function measuringBoard(height: number, width: number): PlaceableModel {
  const root = new THREE.Group();
  root.name = 'lab_measuring_board';
  const bands = Math.round(height / 0.25);
  const geo = new THREE.BoxGeometry(width, 0.25, 0.08);
  const mats = [new THREE.MeshLambertMaterial({ color: 0xe8dfc8 }), new THREE.MeshLambertMaterial({ color: 0xc8b898 }), new THREE.MeshLambertMaterial({ color: 0xb8402c })];
  for (let i = 0; i < bands; i++) {
    const m = new THREE.Mesh(geo, i % 4 === 0 ? mats[2]! : mats[i % 2]!);
    m.position.set(0, 0.125 + i * 0.25, 0);
    root.add(m);
  }
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, height + 0.2, 0.12), new THREE.MeshLambertMaterial({ color: 0x6b4a2b }));
  post.position.set(-width / 2 - 0.06, (height + 0.2) / 2, 0.08);
  const post2 = post.clone();
  post2.position.x = width / 2 + 0.06;
  root.add(post, post2);
  return {
    root, anchors: {}, parts: {}, meta: { material: 'wood' },
    colliders: [{ shape: 'box', center: [0, height / 2, 0], size: [width, height, 0.08], tag: 'prop' }],
  };
}

export function buildRange(game: Game, fx: Effects): RangeLayout {
  const stand = { x: game.player.transform.pos.x, z: game.player.transform.pos.z };
  const targets = new RangeTargets(game, fx);
  const boards = new Map<string, { x: number; z: number; y0: number; distance: number }>();
  const lanes: RangeLayout['lanes'] = [];
  const FACE = Math.PI; // kit targets face -Z; turn them toward the shooter in the south
  const at = (dx: number, d: number) => ({ x: stand.x + dx, z: stand.z - d });
  const T = (id: string, opts: Record<string, unknown>, dx: number, d: number, key: string, seed = 1) => {
    targets.add(prop(id), opts, at(dx, d), FACE, key, seed);
    lanes.push({ key, distance: d, kind: id.replace('prop_range_', '') });
  };

  // firing line: bench to the right, sandbag rests either side
  placeModel(game, prop('prop_range_firing_bench').build({}, 3), at(1.6, 1.0), 0);
  placeModel(game, prop('prop_range_sandbag_wall').build({ length: 1.2, rows: 6 }, 4), at(-1.6, 1.2), 0);

  // 10 m: bottles, cans, a dummy, knock-down plates
  T('prop_range_bottle_rail', { count: 9, length: 2.6 }, -4.2, 10, 'bottles_10');
  T('prop_range_can_fence', {}, -0.6, 10, 'cans_10');
  T('prop_range_dummy', {}, 2.6, 10, 'dummy_10');
  T('prop_range_knockdown_plates', {}, 5.6, 10, 'plates_10');
  // 25 m: the bullseye for grouping, a dummy, a gong and a paper man
  T('prop_range_bullseye', { radius: 0.6 }, 0, 25, 'bull_25');
  T('prop_range_dummy', {}, -4.5, 25, 'dummy_25', 7);
  T('prop_range_gong', {}, 4.2, 25, 'gong_25');
  T('prop_range_paper_silhouette', {}, 7.6, 25, 'paper_25');
  // 50 m
  T('prop_range_bullseye', { radius: 1 }, 0, 50, 'bull_50');
  T('prop_range_knockdown_plates', { count: 5 }, -5.5, 50, 'plates_50');
  T('prop_range_gong', {}, 5.5, 50, 'gong_50');
  // 100 m
  T('prop_range_bullseye', { radius: 1 }, 0, 100, 'bull_100');
  T('prop_range_gong', {}, 6, 100, 'gong_100');
  T('prop_range_paper_silhouette', {}, -6, 100, 'paper_100');
  // 200 m
  T('prop_range_bullseye', { radius: 1.2 }, 0, 200, 'bull_200');
  T('prop_range_gong', {}, 7, 200, 'gong_200');

  // measuring boards (left of the lanes) for the drop check
  for (const d of [100, 200]) {
    const p = at(-12, d);
    const placed = placeModel(game, measuringBoard(d === 200 ? 7 : 4, 2), p, FACE);
    for (const c of placed.colliders) game.physics.setMeta(c, { tag: 'prop', material: 'wood', data: { board: `board_${d}` } });
    boards.set(`board_${d}`, { x: p.x, z: p.z, y0: placed.pos.y, distance: d });
  }

  // distance markers beside the lane
  for (const d of [10, 25, 50, 100, 200]) placeModel(game, prop('prop_range_distance_marker').build({ distance: d }, d), at(-8.5, d), FACE);

  return { stand, targets, boards, lanes };
}
