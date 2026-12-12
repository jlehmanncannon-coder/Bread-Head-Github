/**
 * Furniture from the interior kit for enterable buildings. The town kit's interior option already
 * lays a counter, shelves, stairs and a few tables; this adds the trade's own pieces from
 * @kit/areas/interior (poker table and chandelier in a saloon, gun racks and a workbench at the
 * gunsmith's, a desk and gun cabinet at the sheriff's, tack and feed bins in the livery...) wherever
 * they fit: inside the body, clear of the kit's own colliders and of the walk in from the door.
 * Deterministic per building seed.
 */
import * as THREE from 'three';
import type { KitModel } from '@kit/core';
import { Prng } from './geom';
import type { Catalog } from './catalog';

interface Piece { id: string; wall?: boolean; ceiling?: boolean; options?: Record<string, unknown> }

export const FURNITURE: Record<string, Piece[]> = {
  saloon: [{ id: 'furn_chandelier', ceiling: true }, { id: 'furn_table_poker' }, { id: 'furn_table_faro' }, { id: 'furn_spittoon' }, { id: 'furn_spittoon' }, { id: 'furn_painting_reclining_cowboy', wall: true }, { id: 'furn_coat_rack' }, { id: 'furn_chair_spindle' }, { id: 'furn_chair_spindle' }, { id: 'furn_keg_stand' }],
  general_store: [{ id: 'furn_display_case' }, { id: 'furn_catalogue_stand' }, { id: 'furn_scales' }, { id: 'furn_shelf_unit', wall: true }, { id: 'furn_stove_potbelly' }, { id: 'furn_chair_ladderback' }, { id: 'furn_cash_register' }],
  gunsmith: [{ id: 'furn_gun_rack_wall', wall: true }, { id: 'furn_gun_rack_wall', wall: true }, { id: 'furn_workbench' }, { id: 'furn_ammo_shelf', wall: true }, { id: 'furn_display_case' }, { id: 'furn_gun_rack_floor' }],
  sheriff: [{ id: 'furn_sheriff_desk' }, { id: 'furn_swivel_chair' }, { id: 'furn_gun_cabinet', wall: true }, { id: 'furn_key_ring_hook', wall: true }, { id: 'furn_stove_potbelly' }, { id: 'furn_chair_ladderback' }, { id: 'furn_coat_rack' }],
  livery: [{ id: 'furn_tack_wall', wall: true }, { id: 'furn_saddle_stand' }, { id: 'furn_saddle_stand' }, { id: 'furn_feed_bins' }, { id: 'furn_horseshoe_rack', wall: true }, { id: 'furn_workbench' }],
  stable: [{ id: 'furn_tack_wall', wall: true }, { id: 'furn_saddle_stand' }, { id: 'furn_feed_bins' }],
  hotel: [{ id: 'furn_hotel_desk' }, { id: 'furn_wingback_chair' }, { id: 'furn_grandfather_clock', wall: true }, { id: 'furn_rug' }],
  barber: [{ id: 'furn_barber_chair' }, { id: 'furn_barber_chair' }, { id: 'furn_mirror_wall', wall: true }, { id: 'furn_coat_hooks', wall: true }],
  doctor: [{ id: 'furn_exam_table' }, { id: 'furn_medicine_cabinet', wall: true }, { id: 'furn_dentist_chair' }],
  undertaker: [{ id: 'furn_coffin_display' }, { id: 'furn_coffin_display' }],
  bank: [{ id: 'furn_teller_cage' }, { id: 'furn_robbery_board', wall: true }, { id: 'furn_ledger_desk' }, { id: 'furn_vault_door', wall: true }],
};

export interface FurnishResult { models: KitModel[]; placed: number }

/** Furnish a built town-kit model in place (model-local; the caller places the root). */
export function furnish(model: KitModel, kind: string, seed: number, cat: Catalog): FurnishResult {
  const list = FURNITURE[kind];
  const out: FurnishResult = { models: [], placed: 0 };
  if (!list) return out;
  const meta = model.meta as { body_m?: [number, number]; front_wall_z?: number; floor_y?: number; storey_h?: number; storey_height_m?: number };
  if (!meta.body_m || meta.front_wall_z === undefined) return out;
  const [W, D] = meta.body_m;
  const zF = meta.front_wall_z, fy = meta.floor_y ?? 0.3, sh = meta.storey_h ?? meta.storey_height_m ?? 3.2;
  const x0 = -W / 2 + 0.45, x1 = W / 2 - 0.45, z0 = zF + 0.5, z1 = zF + D - 0.5;
  // obstacles: the kit's own colliders on the ground floor, and the walk from the door
  const boxes: { x0: number; x1: number; z0: number; z1: number }[] = [];
  for (const c of model.colliders) {
    if (c.tag === 'wall' || c.tag === 'floor' || c.tag === 'roof' || c.tag === 'window') continue;
    if (c.center[1] - c.size[1] / 2 > fy + 1.8) continue;
    const r = Math.abs(Math.sin(c.rotY ?? 0)) > 0.5;
    const sx = (r ? c.size[2] : c.size[0]) / 2, sz = (r ? c.size[0] : c.size[2]) / 2;
    boxes.push({ x0: c.center[0] - sx - 0.35, x1: c.center[0] + sx + 0.35, z0: c.center[2] - sz - 0.35, z1: c.center[2] + sz + 0.35 });
  }
  boxes.push({ x0: -1.3, x1: 1.3, z0: zF - 1, z1: zF + 3.2 });
  const rng = new Prng(seed);
  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  for (const piece of list) {
    if (!cat.has(piece.id)) continue;
    const m = cat.build(piece.id, piece.options ?? {}, Math.floor(rng.next() * 1e6), () => model);
    if (m === model) continue;
    box.setFromObject(m.root);
    box.getSize(size);
    const hw = size.x / 2 + 0.1, hd = size.z / 2 + 0.1;
    if (piece.ceiling) {
      m.root.position.set(0, fy + sh - size.y - 0.05, (z0 + z1) / 2 - D * 0.1);
      out.models.push(m); out.placed++;
      continue;
    }
    let done = false;
    for (let t = 0; t < 40 && !done; t++) {
      let x: number, z: number, yaw: number;
      if (piece.wall) {
        // against a side wall, facing into the room
        const side = rng.next() < 0.5 ? -1 : 1;
        z = rng.range(z0 + hw + 1.5, z1 - hw);
        x = side * (W / 2 - 0.2 - hd);
        yaw = side < 0 ? -Math.PI / 2 : Math.PI / 2;
        const r = { x0: x - hd, x1: x + hd, z0: z - hw, z1: z + hw };
        if (r.z0 < z0 || r.z1 > z1) continue;
        if (boxes.some((b) => r.x0 < b.x1 && r.x1 > b.x0 && r.z0 < b.z1 && r.z1 > b.z0)) continue;
        boxes.push(r);
      } else {
        x = rng.range(x0 + hw, x1 - hw); z = rng.range(z0 + hd, z1 - hd);
        yaw = rng.pick([0, Math.PI / 2, Math.PI, -Math.PI / 2]);
        const rot = Math.abs(Math.sin(yaw)) > 0.5;
        const ex = rot ? hd : hw, ez = rot ? hw : hd;
        const r = { x0: x - ex, x1: x + ex, z0: z - ez, z1: z + ez };
        if (r.x0 < x0 || r.x1 > x1 || r.z0 < z0 || r.z1 > z1) continue;
        if (boxes.some((b) => r.x0 < b.x1 && r.x1 > b.x0 && r.z0 < b.z1 && r.z1 > b.z0)) continue;
        boxes.push(r);
      }
      m.root.position.set(x, fy, z);
      m.root.rotation.y = yaw;
      out.models.push(m); out.placed++;
      done = true;
    }
  }
  return out;
}
