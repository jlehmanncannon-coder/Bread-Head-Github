import { ModelBuilder, PAL, shade } from '../../core';
import type { KitEntry, KitModel, PartBuilder } from '../../core';
import { fancyEntries } from './fancy';
import { homeEntries } from './home';
import { home2Entries } from './home2';
import { itemsA } from './items_a';
import { itemsB } from './items_b';
import { lawEntries } from './law';
import { barrel, bx, def, figure, place } from './lib';
import { saloonEntries } from './saloon';
import { shopEntries } from './shop';

const CAT = 'demo/interior';
const ALL: KitEntry<any>[] = [...saloonEntries, ...shopEntries, ...lawEntries, ...homeEntries, ...home2Entries, ...fancyEntries, ...itemsA, ...itemsB];
const BY_ID = new Map(ALL.map((e) => [e.id, e]));

const FY = 0.02; // floor top

/** Small room-dressing kit bound to one demo build. */
class Room {
  constructor(readonly m: ModelBuilder, readonly b: PartBuilder, readonly seed: number, readonly W: number, readonly D: number) {}
  private n = 0;

  /** Build entry `id` and place it with its origin at (x, z) on the floor (or at y), yawed by rotY. */
  put(id: string, x: number, z: number, rotY = 0, options: object = {}, y = FY): KitModel {
    const e = BY_ID.get(id);
    if (!e) throw new Error(`demo: unknown entry ${id}`);
    const model = e.build(options, this.seed * 31 + this.n++);
    place(this.m, model, [x, y, z], rotY);
    return model;
  }

  /** Put chairs (or stools) at every seat anchor of a model already placed at (x, z, rotY). */
  chairs(table: KitModel, x: number, z: number, rotY: number, chairId: string, skip: number[] = []): void {
    const cs = Math.cos(rotY), sn = Math.sin(rotY);
    Object.entries(table.anchors).forEach(([name, a]) => {
      if (!/^seat_\d+$/.test(name)) return;
      if (skip.includes(Number(name.slice(5)))) return;
      const p = a.position;
      this.put(chairId, x + p.x * cs + p.z * sn, z - p.x * sn + p.z * cs, a.rotation.y + rotY);
    });
  }

  /** Item on top of a surface at height y. */
  item(id: string, x: number, y: number, z: number, rotY = 0, options: object = {}): void {
    this.put(id, x, z, rotY, options, y);
  }

  /** Floor slab, plus cut-away walls on the back (+Z) and right (+X) so the iso camera sees in. */
  shell(floor: number, wall: number, walls: { back?: boolean; right?: boolean; left?: number } = { back: true, right: true }, H = 3.2): void {
    const { b, W, D } = this;
    bx(b, [W, FY, D], [0, FY / 2, 0], floor);
    // plank lines
    for (let x = -W / 2 + 0.3; x < W / 2; x += 0.3) bx(b, [0.01, 0.002, D], [x, FY + 0.001, 0], shade(floor, -0.12), { skip: 'b' });
    this.m.collider([0, FY / 2, 0], [W, FY, D], 'floor');
    const t = 0.12;
    if (walls.back) {
      bx(this.b, [W, H, t], [0, H / 2, D / 2 + t / 2], wall);
      bx(this.b, [W, 0.15, 0.03], [0, 0.075, D / 2 - 0.015], shade(wall, -0.3));
      this.m.collider([0, H / 2, D / 2 + t / 2], [W, H, t], 'wall');
    }
    if (walls.right) {
      bx(this.b, [t, H, D], [W / 2 + t / 2, H / 2, 0], shade(wall, -0.06));
      bx(this.b, [0.03, 0.15, D], [W / 2 - 0.015, 0.075, 0], shade(wall, -0.3));
      this.m.collider([W / 2 + t / 2, H / 2, 0], [t, H, D], 'wall');
    }
    if (walls.left) {
      bx(this.b, [t, walls.left, D], [-W / 2 - t / 2, walls.left / 2, 0], shade(wall, -0.1));
      this.m.collider([-W / 2 - t / 2, walls.left / 2, 0], [t, walls.left, D], 'wall');
    }
  }

  figure(x: number, z: number, rotY = 0): void {
    figure(this.b, x, z, rotY);
  }
}

/** Wall-mount helpers: models whose back is flush with z = 0. */
const BACK = 0; // rotY for the back wall (+Z): front faces -Z
const RIGHT = Math.PI / 2; // right wall (+X): front faces -X
const LEFT = -Math.PI / 2;

function demo(id: string, name: string, W: number, D: number, fill: (r: Room) => Record<string, unknown>) {
  return def({
    id,
    name,
    category: CAT,
    defaults: {},
    build({ m, b, seed }) {
      const r = new Room(m, b, seed, W, D);
      const extra = fill(r);
      return { material: 'wood', breakable: false, footprint_m: [W, D], demo: true, ...extra };
    },
  });
}

const saloon = demo('demo_interior_saloon', 'Demo: saloon room', 12, 9, (r) => {
  const { W, D } = r;
  r.shell(PAL.woodWarm, PAL.paintGreen);
  const bz = D / 2 - 0.3;
  r.put('furn_back_bar', -1.5, bz, BACK, { width: 3.4 });
  r.put('furn_keg_stand', 1.0, bz - 0.2, BACK);
  r.put('furn_bar_counter', -1.0, bz - 1.7, BACK, { length: 6 });
  for (let i = 0; i < 5; i++) r.put('furn_bar_stool', -3.4 + i * 1.1, bz - 2.45);
  for (const [id, x] of [['item_bottle_whiskey', -2.2], ['item_glass_shot', -2.0], ['item_glass_beer', 0.2], ['item_bottle_beer', 0.5]] as const) r.item(id, x, FY + 1.1, bz - 1.75);
  // tables
  const t1 = r.put('furn_table_round', -2.5, -0.6);
  r.chairs(t1, -2.5, -0.6, 0, 'furn_chair_spindle', [3]);
  r.item('item_cards_hand', -2.5, FY + 0.755, -0.6);
  const t2 = r.put('furn_table_poker', 1.0, -1.0, 0.3);
  r.chairs(t2, 1.0, -1.0, 0.3, 'furn_chair_captain', [2, 5]);
  r.item('item_poker_chips', 1.1, FY + 0.77, -0.9);
  const t3 = r.put('furn_table_square', -4.2, -2.8, 0.2);
  r.chairs(t3, -4.2, -2.8, 0.2, 'furn_chair_ladderback', [1]);
  r.put('furn_table_faro', 3.8, 1.2, Math.PI);
  r.put('furn_piano_upright', W / 2 - 0.4, -1.8, RIGHT);
  r.put('furn_painting_reclining_cowboy', W / 2, 1.0, RIGHT);
  r.put('furn_wheel_of_fortune', 4.6, 3.2, -0.4);
  r.put('furn_spittoon', -0.2, bz - 2.5);
  r.put('furn_spittoon', 2.6, -2.4);
  r.put('furn_saloon_doors', 0, -D / 2, Math.PI);
  r.put('furn_hat_stand', -1.2, -D / 2 + 0.5);
  r.put('furn_chandelier', -1.5, -0.5);
  r.put('furn_chandelier', 2.5, -0.5);
  r.figure(-1.2, bz - 2.3, Math.PI);
  r.figure(-1.0, bz - 1.0, 0);
  return { room: 'saloon' };
});

const store = demo('demo_interior_general_store', 'Demo: general store', 10, 8, (r) => {
  const { W, D } = r;
  r.shell(PAL.woodHoney, PAL.paintCream);
  const bz = D / 2;
  r.put('furn_shelf_unit', -3.0, bz - 0.2, BACK, { stock: 'grocery' });
  r.put('furn_shelf_unit', -1.1, bz - 0.2, BACK, { stock: 'general' });
  r.put('furn_shelf_unit', 0.8, bz - 0.2, BACK, { stock: 'hardware' });
  r.put('furn_shelf_unit', 2.7, bz - 0.2, BACK, { stock: 'tailor', width: 1.6 });
  r.put('furn_shop_counter', -1.0, bz - 1.9, BACK, { length: 4 });
  r.put('furn_cash_register', -2.2, bz - 1.9, BACK, {}, FY + 0.95);
  r.put('furn_scales', 0.2, bz - 2.0, BACK, {}, FY + 0.95);
  r.item('item_canned_food', -0.6, FY + 0.95, bz - 2.05);
  r.item('item_canned_food', -0.5, FY + 0.95, bz - 1.95, 0, { label: 'PEACHES' });
  r.put('furn_display_case', 2.6, bz - 2.0, BACK);
  r.put('furn_gun_rack_wall', W / 2, 0.8, RIGHT);
  r.put('furn_ammo_shelf', W / 2 - 0.16, -1.2, RIGHT);
  r.put('furn_feed_bins', -W / 2 + 0.35, 0.3, LEFT);
  r.put('furn_catalogue_stand', 1.6, -1.2, 0.4);
  r.put('furn_stove_potbelly', -1.8, -1.2, 0, { flue: 3.2 });
  r.put('furn_chair_spindle', -2.7, -1.5, -1.2);
  r.put('furn_chair_kitchen', -1.0, -2.0, 0.9);
  // the cracker barrel, of course
  barrel(r.b, 0.28, 0.75, [-1.8, FY, -2.4], PAL.woodHoney);
  r.m.collider([-1.8, FY + 0.375, -2.4], [0.56, 0.75, 0.56], 'cover_low');
  r.item('item_dominoes', -1.8, FY + 0.75, -2.4);
  r.figure(-1.0, bz - 1.0, 0);
  r.figure(1.5, -1.9, 0.4);
  return { room: 'general store' };
});

const sheriff = demo('demo_interior_sheriff_office', "Demo: sheriff's office with cell", 9, 7, (r) => {
  const { W, D } = r;
  r.shell(PAL.woodWeathered, PAL.adobe);
  // cell across the right third
  r.put('furn_cell_bars', W / 2 - 2.0, 0.2, LEFT, { width: D - 0.4, doorAt: 0.65 });
  r.put('furn_cell_bunk', W / 2, 0.8, RIGHT);
  r.figure(W / 2 - 1.2, -0.6, LEFT);
  // office
  r.put('furn_sheriff_desk', -1.5, 0.6, Math.PI);
  r.put('furn_swivel_chair', -1.5, 1.25, Math.PI);
  r.item('item_ledger', -1.9, FY + 0.76, 0.5, 0.2);
  r.item('item_key', -1.0, FY + 0.76, 0.4);
  r.put('furn_chair_ladderback', -1.5, -0.3, Math.PI);
  r.put('furn_gun_cabinet', -3.3, D / 2 - 0.25, BACK);
  r.put('furn_robbery_board', -0.9, D / 2, BACK);
  r.put('furn_key_ring_hook', 0.2, D / 2, BACK);
  r.put('furn_coat_hooks', -W / 2 + 0.5, D / 2, BACK);
  r.put('furn_stove_potbelly', -3.4, -1.6, 0, { flue: 3.2 });
  r.put('furn_gun_rack_floor', 0.6, D / 2 - 0.25, BACK, { slots: 4 });
  r.figure(-1.5, 1.25, Math.PI);
  return { room: "sheriff's office" };
});

const bank = demo('demo_interior_bank_lobby', 'Demo: bank lobby with vault', 12, 9, (r) => {
  const { W, D } = r;
  const H = 3.2, t = 0.12;
  r.shell(PAL.stoneLight, PAL.plaster, { back: false, right: true });
  // back wall with a 2.4 m vault opening
  const ox = 2.5, ow = 2.4;
  const segL = ox - ow / 2 + W / 2, segR = W / 2 - (ox + ow / 2);
  bx(r.b, [segL, H, t], [-W / 2 + segL / 2, H / 2, D / 2 + t / 2], PAL.plaster);
  bx(r.b, [segR, H, t], [W / 2 - segR / 2, H / 2, D / 2 + t / 2], PAL.plaster);
  bx(r.b, [ow, H - 2.45, t], [ox, 2.45 + (H - 2.45) / 2, D / 2 + t / 2], PAL.plaster);
  r.m.collider([-W / 2 + segL / 2, H / 2, D / 2 + t / 2], [segL, H, t], 'wall');
  r.m.collider([W / 2 - segR / 2, H / 2, D / 2 + t / 2], [segR, H, t], 'wall');
  r.put('furn_vault_door', ox, D / 2 + 0.18, BACK, { open: 1.2 });
  // teller line across the room
  r.put('furn_teller_cage', -2.0, 1.4, BACK, { windows: 3 });
  r.put('furn_ledger_desk', -2.8, 3.2, Math.PI);
  r.put('furn_deposit_box_wall', W / 2, -0.5, RIGHT, { cols: 7, rows: 8 });
  r.put('furn_rug', -2.0, -1.6, 0, { width: 3.6, depth: 2.2, pattern: 'border' });
  r.put('furn_velvet_rope', -2.0, -0.2, 0, { posts: 4, spacing: 1.2 });
  r.put('furn_bench', -4.8, -3.2, Math.PI / 2);
  r.put('furn_chandelier', -2.0, -1.0);
  r.put('furn_grandfather_clock', -W / 2 + 0.4, 3.9, BACK);
  r.figure(-2.4, 2.1, Math.PI);
  r.figure(-2.4, 0.6, 0);
  r.figure(ox + 0.3, 2.9, 0.4);
  return { room: 'bank lobby' };
});

/** The Plunkett agency's private rail car: furnishings inside a 3 m x 14 m footprint (long axis Z). */
const railCar = demo('demo_interior_private_rail_car', 'Demo: private rail car furnishings (3 x 14 m)', 3, 14, (r) => {
  const { W } = r;
  r.shell(PAL.velvet, PAL.woodRed, { back: true, right: true, left: 0.9 });
  // observation lounge at the -Z end
  r.put('furn_rug', 0, -4.8, 0, { width: 2.2, depth: 3.6, pattern: 'diamond' });
  r.put('furn_wingback_chair', -0.7, -5.8, Math.PI * 0.85);
  r.put('furn_wingback_chair', 0.7, -5.8, -Math.PI * 0.85);
  r.put('furn_globe_stand', 0, -6.4);
  r.put('furn_drinks_cabinet', W / 2, -4.6, RIGHT);
  r.put('furn_champagne_bucket', -0.9, -4.4);
  r.put('furn_chaise_longue', -0.95, -3.4, Math.PI / 2 + Math.PI);
  // dining
  const t = r.put('furn_table_dining', 0, -0.6, Math.PI / 2, { length: 1.6, width: 0.9 });
  r.chairs(t, 0, -0.6, Math.PI / 2, 'furn_chair_dining', [5, 6]);
  r.item('item_plate_food', 0.2, FY + 0.76, -1.0);
  r.item('item_glass_wine', 0.35, FY + 0.76, -1.15);
  // office: the invitations
  r.put('furn_invitation_desk', W / 2 - 0.45, 2.0, RIGHT);
  r.put('furn_swivel_chair', W / 2 - 1.2, 2.0, LEFT);
  r.put('furn_portrait_ancestor', W / 2, 0.6, RIGHT, { name: 'A. PLUNKETT' });
  // berth at the +Z end
  r.put('furn_bed_double', 0.0, 5.6, BACK);
  r.put('furn_wardrobe', W / 2 - 0.3, 3.7, RIGHT);
  r.put('furn_valet_stand', -1.1, 3.6, Math.PI / 2);
  r.put('furn_wash_stand', -1.15, 4.4, Math.PI / 2);
  r.figure(-0.3, 1.2, Math.PI * 0.8);
  return { room: 'private rail car', note: 'Furnishings only; the rail agent owns the car body. Long axis is Z.' };
});

const drawingRoom = demo('demo_interior_drawing_room', 'Demo: Harrowgate Hall drawing room', 10, 8, (r) => {
  const { W, D } = r;
  r.shell(PAL.woodRed, PAL.paintSage);
  r.put('furn_rug', -0.5, -0.4, 0, { width: 4.4, depth: 3.2, pattern: 'diamond' });
  r.put('furn_fireplace_stone', -0.5, D / 2, BACK, { height: 3.2 });
  r.put('furn_portrait_ancestor', -2.6, D / 2, BACK, { name: 'CORNELIUS H. I', hang: 1.4 });
  r.put('furn_portrait_ancestor', 1.6, D / 2, BACK, { name: 'CORNELIUS H. II', hang: 1.4 });
  r.put('furn_wingback_chair', -1.7, 1.6, Math.PI * 0.8);
  r.put('furn_wingback_chair', 0.7, 1.6, -Math.PI * 0.8);
  r.put('furn_chaise_longue', -0.5, -1.4, 0);
  r.put('furn_piano_grand', 3.0, -1.0, -0.5);
  r.put('furn_harp', 3.5, 2.6, -0.8);
  r.put('furn_globe_stand', -3.8, 1.8);
  r.put('furn_suit_of_armour', -4.4, 3.4, 0.5);
  r.put('furn_trophy_head', W / 2, 1.5, RIGHT, { animal: 'elk' });
  r.put('furn_trophy_head', W / 2, -0.5, RIGHT, { animal: 'jackalope' });
  r.put('furn_sideboard_silver', W / 2 - 0.3, -2.8, RIGHT);
  r.put('furn_champagne_bucket', 1.4, -2.6);
  r.put('furn_cloche_trolley', -3.4, -1.8, 0.4);
  r.put('furn_velvet_rope', -3.0, 3.0, Math.PI / 2, { posts: 2, spacing: 1.4 });
  r.figure(-3.0, -2.6, 0.3); // the butler, who recognises everyone
  r.figure(-0.5, 0.6, Math.PI);
  return { room: 'Harrowgate Hall drawing room' };
});

export const demoEntries: KitEntry<any>[] = [saloon, store, sheriff, bank, railCar, drawingRoom];
