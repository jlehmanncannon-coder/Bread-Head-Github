import * as THREE from 'three';
import { PAL, shade } from '../../core';
import type { KitEntry, KitModel, ModelBuilder, Vec3 } from '../../core';
import { campEntries } from './camp';
import { camp2Entries } from './camp2';
import { fenceEntries } from './fence';
import { lootEntries } from './loot';
import { rangeEntries } from './range';
import { streetEntries } from './street';
import { street2Entries } from './street2';
import { yardEntries } from './yard';
import { yard2Entries } from './yard2';
import { PP, addBody, block, colMinMax, cube, floorPanel, prop, vary } from './util';

/**
 * Demo layouts built only from this area's entries. Each placed entry is one direct child of the root
 * (a "set piece"); its colliders are transformed into demo space and its parts and anchors are
 * re-registered with a prefix, e.g. `t50_centre`, `bench_2_seat`.
 */
const CAT = 'demo/props';

const ALL: KitEntry<any>[] = [
  ...rangeEntries,
  ...streetEntries,
  ...street2Entries,
  ...fenceEntries,
  ...campEntries,
  ...camp2Entries,
  ...lootEntries,
  ...yardEntries,
  ...yard2Entries,
];

function entry(id: string): KitEntry<any> {
  const e = ALL.find((x) => x.id === id);
  if (!e) throw new Error(`demo: no entry ${id}`);
  return e;
}

/** Place a built entry at `pos` with yaw `yaw`, carrying its colliders, parts and anchors over. */
function place(m: ModelBuilder, id: string, prefix: string, pos: Vec3, yaw = 0, options: Record<string, unknown> = {}, seed = 1): KitModel {
  const model = entry(id).build(options, seed);
  const root = model.root;
  root.name = prefix;
  root.position.set(...pos);
  root.rotation.y = yaw;
  m.add(root);
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  for (const col of model.colliders) {
    const [x, y, z] = col.center;
    // rotation about Y by yaw: x' = x cos + z sin, z' = -x sin + z cos
    m.collider([pos[0] + x * c + z * s, pos[1] + y, pos[2] - x * s + z * c], col.size, col.tag, (col.rotY ?? 0) + yaw, col.material ?? (model.meta.material as string));
  }
  for (const [name, part] of Object.entries(model.parts)) m.parts[`${prefix}_${name}`] = part;
  for (const [name, a] of Object.entries(model.anchors)) m.anchors[`${prefix}_${name}`] = a;
  return model;
}

/** The 1.8 m grey block figure for scale: legs, torso, arms, head. One set piece. */
function figure(m: ModelBuilder, pos: Vec3, yaw: number): void {
  const g = new THREE.Group();
  g.name = 'scale_figure';
  g.position.set(...pos);
  g.rotation.y = yaw;
  m.add(g);
  addBody(
    m,
    (pb) => {
      const grey = 0x9a9a9a;
      for (const s of [-1, 1]) {
        block(pb, [0.18, 0.85, 0.22], [s * 0.11, 0.425, 0], shade(grey, -0.1));
        cube(pb, [0.14, 0.68, 0.16], [s * 0.31, 1.18, 0], shade(grey, -0.05));
      }
      cube(pb, [0.46, 0.65, 0.26], [0, 1.175, 0], grey);
      cube(pb, [0.26, 0.28, 0.26], [0, 1.66, 0], shade(grey, 0.1));
      // a nose, so you can tell which way it faces (-Z)
      cube(pb, [0.06, 0.06, 0.05], [0, 1.64, -0.155], shade(grey, -0.2));
    },
    'figure_1_8m',
  );
  const mesh = m.root.children[m.root.children.length - 1]!;
  m.root.remove(mesh);
  g.add(mesh);
  m.collider([pos[0], 0.9, pos[2]], [0.5, 1.8, 0.3], 'prop', yaw);
}

// ---------------------------------------------------------------------------------------------

const range = prop<Record<string, never>>({
  id: 'demo_props_shooting_range',
  name: 'Demo: shooting range laid out to 100 m',
  category: CAT,
  tags: ['demo'],
  make(_o, rng, m) {
    const back = Math.PI; // targets face +Z, toward the firing line at z = 0; downrange is -Z
    // firing line: benches facing downrange, a sandbag rest wall at each end, the scale figure
    for (let i = 0; i < 4; i++) place(m, 'prop_range_firing_bench', `bench_${i + 1}`, [-9 + i * 6, 0, 0.4], 0, {}, i + 1);
    place(m, 'prop_range_sandbag_wall', 'line_left', [-13, 0, 0.4], Math.PI / 2, { length: 2.4, rows: 5 });
    place(m, 'prop_range_sandbag_wall', 'line_right', [13, 0, 0.4], Math.PI / 2, { length: 2.4, rows: 5 });
    place(m, 'prop_camp_ammo_station', 'ammo', [12, 0, 4], -Math.PI / 2, { level: 2 });
    place(m, 'prop_range_clay_launcher', 'trap', [16, 0, -6], 0);
    figure(m, [-7.6, 0, 1.6], 0);
    // lane markers and targets at 25, 50 and 100 m
    for (const d of [25, 50, 100]) {
      place(m, 'prop_range_distance_marker', `marker_${d}`, [-14, 0, -d], back, { distance: d });
      place(m, 'prop_range_distance_marker', `marker_${d}_r`, [14, 0, -d], back, { distance: d });
      place(m, 'prop_range_bullseye', `t${d}`, [-9, 0, -d], back, { radius: d >= 100 ? 1 : 0.6 }, d);
      place(m, 'prop_range_paper_silhouette', `s${d}`, [-3, 0, -d], back, {}, d);
    }
    place(m, 'prop_range_bottle_rail', 'bottles', [3, 0, -25], back);
    place(m, 'prop_range_can_fence', 'cans', [9, 0, -25], back);
    place(m, 'prop_range_knockdown_plates', 'plates', [3, 0, -50], back);
    place(m, 'prop_range_dummy', 'dummy', [9, 0, -50], back);
    place(m, 'prop_range_gong', 'gong', [3, 0, -100], back);
    place(m, 'prop_range_popup_target', 'popup', [9, 0, -100], back);
    place(m, 'prop_range_haybale_wall', 'bales_25', [6, 0, -27], 0, { length: 8 });
    // earth backstop
    const dirt = vary(rng, PP.dirt, 0.04);
    addBody(
      m,
      (pb) => {
        block(pb, [34, 3.5, 4], [0, 1.75, -106], dirt, { top: shade(dirt, 0.08), front: shade(dirt, -0.05) });
        block(pb, [34, 1.2, 2], [0, 0.6, -103.4], shade(dirt, 0.05), { top: shade(dirt, 0.1) });
      },
      'backstop',
    );
    colMinMax(m, [-17, 0, -108], [17, 3.5, -104], 'wall', 'dirt');
    // a plank floor along the firing line
    addBody(m, (pb) => floorPanel(pb, 28, 3, [0, 0.003, 0.9], vary(rng, PAL.woodWeathered, 0.05)), 'firing_line');
    return {
      material: 'wood',
      breakable: false,
      downrange: '-Z',
      firing_line_z_m: 0,
      target_distances_m: [25, 50, 100],
      lanes_x_m: { bullseye: -9, silhouette: -3, reactive_a: 3, reactive_b: 9 },
      footprint_m: [34, 110],
    };
  },
});

const camp = prop<Record<string, never>>({
  id: 'demo_props_gang_camp',
  name: 'Demo: gang camp',
  category: CAT,
  tags: ['demo'],
  make(_o, _rng, m) {
    place(m, 'prop_camp_campfire', 'fire', [0, 0, 0]);
    place(m, 'prop_camp_log_seats', 'logs_n', [0, 0, -1.6], 0, { count: 3 });
    place(m, 'prop_camp_log_seats', 'logs_s', [0, 0, 1.6], Math.PI, { count: 2 }, 2);
    place(m, 'prop_camp_banjo_log', 'banjo', [2.4, 0, 0.6], -Math.PI / 2 - 0.3);
    place(m, 'prop_camp_cooking_tripod', 'tripod', [-3, 0, 1.5]);
    place(m, 'prop_camp_leader_tent', 'leader', [0, 0, 9], Math.PI);
    place(m, 'prop_camp_wall_tent', 'tent_w', [-8, 0, 3], Math.PI / 2, { open: true });
    place(m, 'prop_camp_wall_tent', 'tent_e', [8, 0, 3], -Math.PI / 2, {}, 2);
    place(m, 'prop_camp_tent_aframe', 'aframe', [-7, 0, -5], Math.PI / 3);
    place(m, 'prop_camp_lean_to', 'lean_to', [7, 0, -5.5], -Math.PI / 4);
    place(m, 'prop_camp_ammo_station', 'ammo', [-4, 0, 6.5], Math.PI);
    place(m, 'prop_camp_medicine_station', 'medicine', [-2.6, 0, 6.5], Math.PI);
    place(m, 'prop_camp_provisions_station', 'provisions', [4, 0, 6.5], Math.PI);
    place(m, 'prop_camp_contribution_box', 'fund', [2.4, 0, 6.2], Math.PI);
    place(m, 'prop_camp_crate_cards', 'cards', [4.2, 0, -1.8], 0.4);
    place(m, 'prop_camp_table_stools', 'table', [-4.5, 0, -1.5], 0.2);
    place(m, 'prop_camp_wash_stand', 'wash', [10, 0, 6.5], -Math.PI / 2);
    place(m, 'prop_camp_laundry_line', 'laundry', [-2, 0, -8], 0);
    place(m, 'prop_camp_hitching_line', 'horses', [12, 0, -3], Math.PI / 2);
    place(m, 'prop_camp_chicken_crate', 'chickens', [-10.5, 0, -1], 0.5);
    place(m, 'prop_camp_provisions_shelf', 'shelf', [5.6, 0, 6.6], Math.PI);
    place(m, 'prop_camp_bedroll', 'bedroll_1', [-4.2, 0, 3.4], 0.3);
    place(m, 'prop_camp_bedroll', 'bedroll_2', [3.3, 0, 3.3], -0.2, {}, 2);
    place(m, 'prop_loot_luggage_trunk', 'trunk', [-9.6, 0, 6.2], 0.5, {}, 1);
    place(m, 'prop_yard_chopping_block', 'chop', [-11, 0, -5], 0.7);
    place(m, 'prop_yard_woodpile', 'wood', [-12, 0, -8], 0.4);
    figure(m, [1.2, 0, -3], Math.PI);
    return {
      material: 'cloth',
      breakable: false,
      upgrade_points: ['ammo_station', 'medicine_station', 'provisions_station', 'fund'],
      note: "The hero's trunk sits half-hidden behind a wall tent: a Cover hazard if anyone looks.",
      footprint_m: [26, 22],
    };
  },
});

const street = prop<Record<string, never>>({
  id: 'demo_props_street_dressing',
  name: 'Demo: a stretch of street dressing',
  category: CAT,
  tags: ['demo'],
  make(_o, _rng, m) {
    // boardwalk along the north side of the street (street centre line is z = 0, boardwalk front edge at z = 4)
    for (let i = 0; i < 4; i++) place(m, 'prop_street_boardwalk', `walk_${i + 1}`, [-12 + i * 6, 0, 5.1], 0, { length: 6, steps: i === 3 }, i + 1);
    place(m, 'prop_street_hitching_rail', 'rail_1', [-9, 0, 3.4], 0, { length: 4 });
    place(m, 'prop_street_water_trough', 'trough', [-5, 0, 3.4]);
    place(m, 'prop_street_oil_lamp', 'lamp_1', [-14, 0, 4.2]);
    place(m, 'prop_street_oil_lamp', 'lamp_2', [2, 0, 4.2]);
    place(m, 'prop_street_bench', 'bench', [-1, 0.35, 5.8]);
    place(m, 'prop_street_wanted_board', 'wanted', [5, 0.35, 6.0], 0, { posters: 4 });
    place(m, 'prop_street_barrel', 'barrel_w', [-12.5, 0.35, 5.6], 0, { contents: 'water' });
    place(m, 'prop_street_barrel', 'barrel_p', [-11.8, 0.35, 6.0], 0, { contents: 'pickles' }, 2);
    place(m, 'prop_street_barrel', 'barrel_x', [-11.6, 0.35, 5.2], 0, { contents: 'whiskey' }, 3);
    place(m, 'prop_street_crate_stack', 'crates', [-7.5, 0.35, 5.6], 0.1, { count: 5 });
    place(m, 'prop_street_sack_pile', 'sacks', [9, 0.35, 5.6], 0);
    place(m, 'prop_street_rain_barrel', 'rain', [11.2, 0.35, 5.9]);
    // across the street
    place(m, 'prop_street_market_stall', 'stall', [-4, 0, -4.2], Math.PI);
    place(m, 'prop_street_well', 'well', [4, 0, -4]);
    place(m, 'prop_street_signpost', 'signpost', [10, 0, -3.5], 0);
    place(m, 'prop_street_hitching_post', 'post_1', [-9, 0, -3.2]);
    place(m, 'prop_street_wheel_leaning', 'wheel', [-11, 0, -5.4], Math.PI);
    place(m, 'prop_street_stocks', 'stocks', [-14, 0, -4.2], Math.PI);
    place(m, 'prop_street_town_limit_sign', 'limit', [16, 0, -3], -Math.PI / 2);
    place(m, 'prop_street_flagpole', 'flag', [0.5, 0, -5.5]);
    figure(m, [-2.5, 0, 2.2], Math.PI);
    return { material: 'wood', breakable: false, street_axis: 'X', footprint_m: [34, 14] };
  },
});

export const demoEntries: KitEntry<any>[] = [range, camp, street];
