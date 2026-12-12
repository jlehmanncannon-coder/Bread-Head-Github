/**
 * The movement course (/?lab=movement): a flat plinth on the prairie at the default spawn with
 *   a 100 m sprint lane with timing gates, a turn-response pad, walls 0.5-3 m (0.25 steps), deep blocks,
 *   kerbs, gaps 1-5 m, ramps 15-60 deg, a staircase, a balance beam, a stepped pool (wade / deep wade / swim),
 *   low and high shelter facing a target wall, and drop towers at the fall-damage thresholds plus a
 *   dive tower over the pool. Every station is labelled with its size.
 *
 * Scripts drive it through window.__lab (see README.md): place(), run(), state(), events, course.
 * Course coordinates: local x east, z south (metres) from the plinth centre, y up from the plinth top.
 */
import * as THREE from 'three';
import { PartBuilder, drawText } from '@kit/core';
import type { Game } from '../../game/game';
import { DEFAULT_SPAWN } from '../../game/game';
import { placeModel } from '../../game/place';
import type { ColliderMeta } from '../../physics/physicsWorld';
import { newMotorState, type MotorInput } from '../../sim/characterMotor';
import { PlayerInputSystem } from '../../game/player';
import type { MovementRuntime } from './runtime';
import type { MovementInputSystem } from './feature';

const C = {
  plinth: '#c9b48a', plinthSide: '#9c8560', line: '#7a6648', paint: '#f3ecd8', red: '#b8432f', blue: '#3c6e9e', wood: '#8a5a32',
  woodDark: '#5e3c22', stone: '#9a968c', rope: '#c9a86a', sign: '#e8dcc0', ink: '#2a1d12', gate: '#b8432f', target: '#e9e2cf', water: '#2f6f8f',
};

export interface CourseInfo {
  origin: { x: number; y: number; z: number };
  sprint: { x: number; z0: number; z100: number; gates: number[] };
  turnPad: { x: number; z: number };
  walls: { h: number; x: number; z: number; depth: number }[];
  deep: { h: number; x: number; z: number; depth: number }[];
  kerbs: { h: number; x: number; z: number }[];
  gaps: { width: number; zFrom: number; zTo: number; x: number; height: number }[];
  ramps: { deg: number; x: number; zFoot: number; zTop: number; height: number }[];
  stairs: { x: number; zFoot: number; zTop: number; height: number; steps: number };
  beam: { x: number; z0: number; z1: number; height: number; width: number };
  pool: { x0: number; x1: number; z0: number; z1: number; surface: number; terraces: { depth: number; x0: number; x1: number }[]; stairsX: number; stairsZ: number };
  shelter: { kind: 'low' | 'high'; x: number; z: number; width: number; height: number }[];
  targetWall: { z: number };
  towers: { h: number; x: number; z: number; ladderZ: number }[];
  diveTower: { h: number; x: number; z: number; deckEndZ: number };
}

class Course {
  readonly pb = new PartBuilder();
  readonly colliders: unknown[] = [];
  constructor(private g: Game, readonly ox: number, readonly oy: number, readonly oz: number) {}

  /** Box with its BOTTOM at y (course coords), a collider unless meta is null. */
  box(x: number, y: number, z: number, sx: number, sy: number, sz: number, color: string, meta: ColliderMeta | null = { tag: 'prop', material: 'wood' }): void {
    this.pb.box([sx, sy, sz], [x, y + sy / 2, z], color);
    if (meta) this.colliders.push(this.g.physics.addStaticBox({ x: this.ox + x, y: this.oy + y + sy / 2, z: this.oz + z }, { x: sx, y: sy, z: sz }, 0, meta));
  }

  /** Decoration only. */
  paint(x: number, z: number, sx: number, sz: number, color: string, y = 0.004): void {
    this.pb.box([sx, 0.006, sz], [x, y, z], color);
  }

  /**
   * Ramp rising toward -z (north): foot at (x, zFoot) on the plinth, rising `height` at `deg`.
   * The collider is a rotated slab; returns the z of the top edge.
   */
  ramp(x: number, zFoot: number, deg: number, height: number, width: number, color: string): number {
    const a = (deg * Math.PI) / 180;
    const run = height / Math.tan(a);
    const len = height / Math.sin(a);
    const th = 0.5;
    const cy = height / 2 - Math.cos(a) * th / 2, cz = zFoot - run / 2 - Math.sin(a) * th / 2;
    this.pb.box([width, th, len + 0.02], [x, cy, cz], color, { rot: [a, 0, 0] });
    const pw = this.g.physics, R = pw.R;
    const desc = R.ColliderDesc.cuboid(width / 2, th / 2, len / 2 + 0.01)
      .setTranslation(this.ox + x - pw.origin.x, this.oy + cy, this.oz + cz - pw.origin.z)
      .setRotation({ x: Math.sin(a / 2), y: 0, z: 0, w: Math.cos(a / 2) })
      .setFriction(0.8);
    const col = pw.world.createCollider(desc);
    pw.setMeta(col, { tag: 'floor', material: 'wood' });
    this.colliders.push(col);
    // fill under the slab so it reads as solid
    return zFoot - run;
  }

  /** A small sign board on a post. facing 'back' reads from the south (+z), 'front' from the north. */
  sign(text: string, x: number, z: number, opts: { y?: number; w?: number; h?: number; facing?: 'front' | 'back'; post?: boolean; rotY?: number } = {}): void {
    const w = opts.w ?? Math.max(0.9, text.length * 0.17 + 0.25), h = opts.h ?? 0.42, y = opts.y ?? 1.15;
    const facing = opts.facing ?? 'back';
    this.pb.push([x, 0, z], [0, opts.rotY ?? 0, 0]);
    if (opts.post !== false) this.pb.box([0.08, y, 0.08], [0, y / 2, 0], C.woodDark);
    this.pb.box([w, h, 0.05], [0, y + h / 2 - 0.05, 0], C.sign);
    const zf = facing === 'back' ? 0.03 : -0.03;
    drawText(this.pb, text, { height: h * 0.5, center: [0, y + h / 2 - 0.05, zf], color: C.ink, facing, maxWidth: w - 0.1 });
    this.pb.pop();
  }

  /** Lettering painted on a vertical face (no board). */
  letter(text: string, x: number, y: number, z: number, height: number, facing: 'front' | 'back', color = C.ink, maxWidth?: number): void {
    drawText(this.pb, text, { height, center: [x, y, z], color, facing, maxWidth });
  }
}

const f2 = (v: number) => v.toFixed(2);

export async function buildLab(game: Game, query: URLSearchParams): Promise<void> {
  const rt = game.api.movementRuntime as MovementRuntime;
  const O = { x: DEFAULT_SPAWN.x, z: DEFAULT_SPAWN.z };
  const X0 = -50, X1 = 50, Z0 = -82, Z1 = 60;
  // flat top just above the highest terrain under the course
  let hi = -Infinity, lo = Infinity;
  for (let z = Z0; z <= Z1; z += 2) for (let x = X0; x <= X1; x += 2) {
    const h = game.terrain.height(O.x + x, O.z + z);
    hi = Math.max(hi, h); lo = Math.min(lo, h);
  }
  // well clear of the heightfield: a floor a few centimetres above terrain triangles can snag the controller
  const Y0 = Math.ceil((hi + 0.6) * 10) / 10;
  game.physics.updateTiles(O.x, O.z, Infinity);
  const k = new Course(game, O.x, Y0, O.z);

  // ---- plinth and its access ramps
  const depth = Y0 - lo + 1;
  k.box(0, -depth, (Z0 + Z1) / 2, X1 - X0, depth, Z1 - Z0, C.plinth, { tag: 'floor', material: 'dirt' });
  for (let x = X0 + 10; x < X1; x += 10) k.paint(x, (Z0 + Z1) / 2, 0.06, Z1 - Z0, C.line);
  for (let z = Z0 + 10; z < Z1; z += 10) k.paint(0, z, X1 - X0, 0.06, C.line);
  // a gentle way down to the prairie on the south side
  const southDrop = Y0 - game.terrain.height(O.x, O.z + Z1 + 4);
  if (southDrop > 0.3) k.ramp(0, Z1 + Math.max(2, southDrop / Math.tan(0.25)), 14, Math.max(0.3, southDrop), 6, C.plinthSide);

  const info: CourseInfo = {
    origin: { x: O.x, y: Y0, z: O.z },
    sprint: { x: -44, z0: 50, z100: -50, gates: [] },
    turnPad: { x: 0, z: 42 },
    walls: [], deep: [], kerbs: [], gaps: [], ramps: [],
    stairs: { x: 7.2, zFoot: 0, zTop: 0, height: 2, steps: 10 },
    beam: { x: 28, z0: 2, z1: -12, height: 0.5, width: 0.3 },
    pool: { x0: -34, x1: -22, z0: -62, z1: -52, surface: 2.5, terraces: [], stairsX: -19.5, stairsZ: -57 },
    shelter: [], targetWall: { z: -46 }, towers: [], diveTower: { h: 12, x: -32, z: -66, deckEndZ: -58.5 },
  };

  // ---- A. sprint lane, gates every 10 m
  const sx = info.sprint.x;
  k.paint(sx, 0, 4, 112, C.paint, 0.006);
  k.paint(sx - 2, 0, 0.12, 112, C.red, 0.01); k.paint(sx + 2, 0, 0.12, 112, C.red, 0.01);
  for (let i = 0; i <= 10; i++) {
    const z = info.sprint.z0 - i * 10;
    info.sprint.gates.push(z);
    k.paint(sx, z, 4, 0.12, C.ink, 0.012);
    k.box(sx - 2.35, 0, z, 0.14, 2.6, 0.14, C.gate, { tag: 'prop', material: 'wood' });
    k.box(sx + 2.35, 0, z, 0.14, 2.6, 0.14, C.gate, { tag: 'prop', material: 'wood' });
    k.box(sx, 2.6, z, 4.84, 0.12, 0.12, C.gate, null);
    k.sign(`${i * 10} M`, sx, z + 0.12, { y: 2.0, w: 1.4, post: false });
  }
  k.sign('SPRINT 100 M', sx, info.sprint.z0 + 4, { y: 1.3, w: 3.2 });

  // ---- B. turn-response pad
  const tp = info.turnPad;
  k.paint(tp.x, tp.z, 8, 8, C.paint, 0.006);
  k.paint(tp.x, tp.z, 8, 0.1, C.blue, 0.01); k.paint(tp.x, tp.z, 0.1, 8, C.blue, 0.01);
  k.paint(tp.x, tp.z - 4, 8, 0.1, C.ink, 0.01); k.paint(tp.x, tp.z + 4, 8, 0.1, C.ink, 0.01);
  k.paint(tp.x - 4, tp.z, 0.1, 8, C.ink, 0.01); k.paint(tp.x + 4, tp.z, 0.1, 8, C.ink, 0.01);
  k.sign('TURN PAD 8 X 8 M', tp.x + 5.5, tp.z + 3.5, { w: 3.2 });

  // ---- C. walls 0.5 to 3.0 m (0.3 m deep): vault / climb / refuse
  const wallZ = 22;
  for (let i = 0; i <= 10; i++) {
    const h = 0.5 + i * 0.25, x = -17 + i * 3.4;
    k.box(x, 0, wallZ, 2.2, h, 0.3, i % 2 ? C.stone : '#a8a294', { tag: 'wall', material: 'stone' });
    info.walls.push({ h, x, z: wallZ, depth: 0.3 });
    k.sign(`${f2(h)} M`, x, wallZ + 2.2, { y: 0.7, w: 1.25 });
  }
  k.sign('WALLS 0.3 M DEEP', -21.5, wallZ + 2.2, { w: 3.0 });

  // ---- D. deep blocks (hop up) and kerbs (auto step)
  const deepZ = 11;
  [0.6, 0.9, 1.2, 1.6, 2.0].forEach((h, i) => {
    const x = -16 + i * 4;
    k.box(x, 0, deepZ, 2.4, h, 1.6, C.wood, { tag: 'prop', material: 'wood' });
    info.deep.push({ h, x, z: deepZ, depth: 1.6 });
    k.sign(`${f2(h)} M`, x, deepZ + 2.4, { y: 0.7, w: 1.25 });
  });
  k.sign('DEEP BLOCKS 1.6 M', -20.5, deepZ + 2.4, { w: 3.2 });
  [0.2, 0.35, 0.45, 0.5, 0.55].forEach((h, i) => {
    const x = 6 + i * 3;
    k.box(x, 0, deepZ, 2.2, h, 1.6, '#b0a58f', { tag: 'floor', material: 'stone' });
    info.kerbs.push({ h, x, z: deepZ });
    k.sign(`${f2(h)} M`, x, deepZ + 2.4, { y: 0.7, w: 1.25 });
  });
  k.sign('KERBS', 21.5, deepZ + 2.4, { w: 1.4 });

  // ---- E. ramps 15 to 60 deg, 2 m rise, rising north from z = 0
  const rampFoot = 0;
  [15, 20, 25, 30, 35, 40, 45, 50, 55, 60].forEach((deg, i) => {
    const x = -30 + i * 3.1;
    const zTop = k.ramp(x, rampFoot, deg, 2, 2.4, i % 2 ? '#b59366' : '#a7865b');
    k.box(x, 0, zTop - 1.5, 2.4, 2, 3, C.wood, { tag: 'floor', material: 'wood' });
    info.ramps.push({ deg, x, zFoot: rampFoot, zTop, height: 2 });
    k.sign(`${deg} DEG`, x, rampFoot + 1.6, { y: 0.7, w: 1.2 });
  });

  // ---- F. staircase: 10 steps of 0.2 x 0.3 m, then a landing
  const st = info.stairs;
  for (let i = 0; i < st.steps; i++) k.box(st.x, 0, st.zFoot - 0.15 - i * 0.3, 2.4, 0.2 * (i + 1), 0.3, i % 2 ? C.wood : '#946640', { tag: 'stairs', material: 'wood' });
  st.zTop = st.zFoot - st.steps * 0.3;
  k.box(st.x, 0, st.zTop - 1.5, 2.4, 2, 3, C.wood, { tag: 'floor', material: 'wood' });
  k.sign('STAIRS 0.2 X 0.3', st.x, st.zFoot + 1.6, { y: 0.7, w: 2.6 });

  // ---- G. balance beam (0.3 m wide, 0.5 m up)
  const bm = info.beam;
  k.box(bm.x, 0, bm.z0 + 0.5, 1.2, bm.height, 1.0, C.wood, { tag: 'floor', material: 'wood' });
  k.box(bm.x, 0, (bm.z0 + bm.z1) / 2, bm.width, bm.height, bm.z0 - bm.z1, C.woodDark, { tag: 'floor', material: 'wood' });
  k.box(bm.x, 0, bm.z1 - 0.5, 1.2, bm.height, 1.0, C.wood, { tag: 'floor', material: 'wood' });
  k.sign('BEAM 0.3 M', bm.x + 1.6, bm.z0 + 1.5, { w: 2.0 });

  // ---- H. gaps 1.0 to 5.0 m between platforms 1.2 m up
  const gx = 40, gh = 1.2;
  let z = 54;
  for (let i = 0; i < 6; i++) k.box(gx, 0, z + 0.15 + i * 0.3, 4, gh - i * 0.2, 0.3, '#946640', { tag: 'stairs', material: 'wood' });
  const plat = (zFrom: number, len: number) => k.box(gx, 0, zFrom - len / 2, 4, gh, len, C.wood, { tag: 'floor', material: 'wood' });
  plat(z, 8); z -= 8;
  for (let i = 0; i < 9; i++) {
    const w = 1 + i * 0.5;
    info.gaps.push({ width: w, zFrom: z, zTo: z - w, x: gx, height: gh });
    k.paint(gx, z - w / 2, 4, w, i % 2 ? C.red : C.blue, 0.006);
    k.sign(`GAP ${w.toFixed(1)} M`, gx - 3.2, z - w / 2, { w: 2.1, rotY: Math.PI / 2, facing: 'back' });
    z -= w;
    plat(z, 5); z -= 5;
  }

  // ---- I. shelter: low and high blocks facing a target wall
  const shZ = -26;
  const shelters: CourseInfo['shelter'] = [
    { kind: 'low', x: -12, z: shZ, width: 4, height: 1.0 },
    { kind: 'high', x: -3, z: shZ, width: 2, height: 2.2 },
    { kind: 'low', x: 5, z: shZ, width: 2.4, height: 1.1 },
    { kind: 'high', x: 12, z: shZ, width: 1.2, height: 2.4 },
  ];
  for (const s of shelters) {
    k.box(s.x, 0, s.z, s.width, s.height, 0.6, s.kind === 'low' ? '#8b7a5a' : '#7d6e52', { tag: s.kind === 'low' ? 'cover_low' : 'cover_high', material: 'wood' });
    k.sign(`${s.kind.toUpperCase()} ${f2(s.height)} M`, s.x, s.z + 2.2, { y: 0.6, w: 1.9 });
  }
  info.shelter = shelters;
  // a real kit sandbag wall and barricade when the props area is available
  try {
    const props = (await import('@kit/areas/props')).entries;
    const byId = (id: string) => props.find((e) => e.id === id);
    const sand = byId('prop_range_sandbag_wall'), bar = byId('prop_range_barricade');
    if (sand) placeModel(game, sand.build({ length: 2.8, rows: 5 }, 7) as never, { x: O.x + 20, y: Y0, z: O.z + shZ }, 0, { snapToGround: false });
    if (bar) placeModel(game, bar.build({ length: 2.2, height: 1.8 }, 9) as never, { x: O.x + 26, y: Y0, z: O.z + shZ }, 0, { snapToGround: false });
    k.sign('KIT PROPS', 23, shZ + 2.2, { y: 0.6, w: 1.9 });
  } catch (e) { console.warn('[movement lab] kit props unavailable', e); }
  // target wall with rings
  const tw = info.targetWall.z;
  k.box(-1, 0, tw, 30, 3.2, 0.4, C.target, { tag: 'wall', material: 'wood' });
  for (let i = -2; i <= 2; i++) {
    const cx = -1 + i * 6;
    k.pb.box([1.6, 1.6, 0.02], [cx, 1.6, tw + 0.21], C.red);
    k.pb.box([1.0, 1.0, 0.02], [cx, 1.6, tw + 0.225], C.target);
    k.pb.box([0.45, 0.45, 0.02], [cx, 1.6, tw + 0.24], C.red);
  }
  k.letter('TARGETS', -1, 2.85, tw + 0.22, 0.3, 'back');

  // ---- J. stepped pool: surface 2.5 m above the plinth, terraces 0.3 / 0.8 / 1.3 / 1.8 m deep, deep end 2.5 m
  const pl = info.pool;
  const rim = 2.6, wt = 0.35;
  const px = (pl.x0 + pl.x1) / 2, pzc = (pl.z0 + pl.z1) / 2, pw = pl.x1 - pl.x0, pd = pl.z1 - pl.z0;
  k.box(px, 0, pl.z0 - wt / 2, pw + 2 * wt, rim, wt, C.stone, { tag: 'wall', material: 'stone' });
  k.box(px, 0, pl.z1 + wt / 2, pw + 2 * wt, rim, wt, C.stone, { tag: 'wall', material: 'stone' });
  k.box(pl.x0 - wt / 2, 0, pzc, wt, rim, pd, C.stone, { tag: 'wall', material: 'stone' });
  k.box(pl.x1 + wt / 2, 0, pzc, wt, rim, pd, C.stone, { tag: 'wall', material: 'stone' });
  const terr = [{ depth: 0.3, x0: -24, x1: -22 }, { depth: 0.8, x0: -26, x1: -24 }, { depth: 1.3, x0: -28, x1: -26 }, { depth: 1.8, x0: -30, x1: -28 }];
  for (const t of terr) {
    const top = pl.surface - t.depth;
    k.box((t.x0 + t.x1) / 2, 0, pzc, t.x1 - t.x0, top, pd, '#8f9a8f', { tag: 'floor', material: 'stone' });
    k.letter(`${t.depth.toFixed(1)} M`, (t.x0 + t.x1) / 2, pl.surface + 0.2, pl.z0 + 0.01, 0.22, 'back', C.ink, 1.8);
  }
  pl.terraces = terr;
  k.letter('2.5 M', -32, pl.surface + 0.2, pl.z0 + 0.01, 0.22, 'back', C.ink, 1.8);
  // stairs up the east side to the rim
  for (let i = 0; i < 13; i++) k.box(pl.x1 + wt + 0.15 + (12 - i) * 0.3, 0, pl.stairsZ, 0.3, 0.2 * (i + 1), 2.0, i % 2 ? C.stone : '#a8a294', { tag: 'stairs', material: 'stone' });
  k.sign('POOL: WADE 0.6 / DEEP 1.2 / SWIM 1.6 M', pl.x1 + 3, pl.z1 + 2, { w: 5.6, h: 0.5 });
  const water = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.04, pd), new THREE.MeshLambertMaterial({ color: C.water, transparent: true, opacity: 0.55, depthWrite: false }));
  water.position.set(O.x + px, Y0 + pl.surface - 0.02, O.z + pzc);
  water.renderOrder = 2;
  game.worldRoot.add(water);
  rt.addWater({ minX: O.x + pl.x0, maxX: O.x + pl.x1, minZ: O.z + pl.z0, maxZ: O.z + pl.z1, surfaceY: Y0 + pl.surface, bottomY: Y0, id: 'lab_pool' });

  // ---- K. drop towers at the fall thresholds (ladder on the south face, walk off the north edge)
  [2, 4, 6, 8, 10, 12].forEach((h, i) => {
    const x = -8 + i * 5, tz = -72;
    k.box(x, 0, tz, 1.8, h, 1.8, i % 2 ? '#8a5a32' : '#7a4e2b', { tag: 'wall', material: 'wood' });
    k.box(x, 0, tz + 0.9 + 0.06, 0.7, h, 0.12, C.rope, { tag: 'climbable', material: 'wood' });
    for (let r = 0.3; r < h; r += 0.35) k.pb.box([0.75, 0.05, 0.05], [x, r, tz + 1.04], C.woodDark);
    info.towers.push({ h, x, z: tz, ladderZ: tz + 1.15 });
    k.sign(`DROP ${h} M`, x + 1.4, tz + 2.2, { y: 0.8, w: 1.6 });
  });
  // dive tower: deck reaches over the pool's deep end
  const dv = info.diveTower;
  k.box(dv.x, 0, dv.z, 2, dv.h, 2, '#6f4a2a', { tag: 'wall', material: 'wood' });
  k.box(dv.x, dv.h - 0.2, (dv.z + 1 + dv.deckEndZ) / 2 - 0.5, 1.6, 0.2, dv.deckEndZ - dv.z - 1 + 1, C.wood, { tag: 'floor', material: 'wood' });
  k.box(dv.x, 0, dv.z - 1 - 0.06, 0.7, dv.h, 0.12, C.rope, { tag: 'climbable', material: 'wood' });
  for (let r = 0.3; r < dv.h; r += 0.35) k.pb.box([0.75, 0.05, 0.05], [dv.x, r, dv.z - 1.19], C.woodDark);
  k.sign('DIVE 12 M INTO 2.5 M', dv.x - 2.6, dv.z - 1.5, { w: 3.6, facing: 'front' });

  const mesh = k.pb.build('movement_course');
  mesh.position.set(O.x, Y0, O.z);
  mesh.receiveShadow = true; mesh.castShadow = true;
  game.worldRoot.add(mesh);
  game.physics.refresh();

  installHelpers(game, rt, info);
  // start on the turn pad looking north at the walls
  const lab = window.__lab as unknown as LabHelpers;
  lab.place(info.turnPad.x, info.turnPad.z, 0);
  game.cameraRig.pitch = -0.12;
  if (query.get('station')) {
    const s = query.get('station')!;
    const at = (lab.stations as Record<string, [number, number, number]>)[s];
    if (at) lab.place(at[0], at[1], at[2]);
  }
}

// ------------------------------------------------------------------------------------- helpers

interface Sample { t: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; speed: number; mode: string; stance: string; grounded: boolean; action: string | null }

export interface LabHelpers {
  course: CourseInfo;
  stations: Record<string, [number, number, number]>;
  place(x: number, z: number, yawDeg?: number, y?: number): void;
  run(steps: number, input?: Partial<MotorInput>, every?: number): Sample[];
  step(steps: number, input?: Partial<MotorInput>): Sample;
  setInput(input: Partial<MotorInput> | null): void;
  state(): Sample & { local: { x: number; y: number; z: number } };
  local(): { x: number; y: number; z: number };
  events: { type: string; t: number; data: unknown }[];
  clearEvents(): void;
  frames(n: number, dtMs?: number): void;
  cam(mode: 'tp' | 'fp', yawDeg: number, pitchDeg: number): void;
  cost(steps: number): { msPerStep: number; motorHooksMs: number; rays: number };
  settings: MovementRuntime['settings'];
  [k: string]: unknown;
}

function installHelpers(game: Game, rt: MovementRuntime, info: CourseInfo): void {
  const lab = window.__lab as unknown as LabHelpers;
  const input = (rt as unknown as { input: MovementInputSystem }).input;
  const pis = game.world.systems.find((s) => s.name === 'player_input');
  const O = info.origin;
  const dt = 1 / 60;
  let tick = 0;
  const e = game.player;
  const events: LabHelpers['events'] = [];
  const rec = (type: string) => (data: unknown) => { events.push({ type, t: tick, data }); if (events.length > 4000) events.shift(); };
  for (const ev of ['move:footstep', 'move:jump', 'move:land', 'move:stance'] as const) game.events.on(ev, rec(ev));

  const sample = (): Sample => {
    const m = e.components.motor!, p = e.transform.pos;
    return {
      t: tick, x: p.x - O.x, y: p.y - O.y, z: p.z - O.z, vx: m.vel.x, vy: m.vel.y, vz: m.vel.z, speed: Math.hypot(m.vel.x, m.vel.z),
      mode: m.mode, stance: rt.stance(e.id), grounded: m.grounded, action: m.traverse?.kind ?? null,
    };
  };

  lab.course = info;
  lab.settings = rt.settings;
  lab.events = events;
  lab.clearEvents = () => { events.length = 0; };
  lab.stations = {
    turn: [info.turnPad.x, info.turnPad.z, 0], sprint: [info.sprint.x, info.sprint.z0 + 4, 0], walls: [0, 28, 0], ramps: [-16, 5, 0],
    stairs: [info.stairs.x, 4, 0], beam: [info.beam.x, info.beam.z0 + 2.5, 0], gaps: [40, 52, 0], shelter: [-3, -21, 0],
    pool: [info.pool.stairsX + 3, info.pool.stairsZ, 90], towers: [-8, -69, 0], dive: [info.diveTower.x, info.diveTower.z - 3, 180],
  };
  lab.place = (x, z, yawDeg = 0, y?) => {
    const m = e.components.motor!, body = e.components.body!;
    const wx = O.x + x, wz = O.z + z;
    let fy = y !== undefined ? O.y + y : O.y;
    if (y === undefined) {
      const hit = game.physics.raycastDetailed(wx, O.y + 30, wz, 0, -1, 0, 60, body.collider);
      if (hit) fy = hit.point.y;
    }
    const params = m.params;
    Object.assign(m, newMotorState());
    m.params = params;
    m.grounded = true;
    const yaw = (yawDeg * Math.PI) / 180;
    m.facing = yaw;
    body.setHeight(params?.standHeight ?? 1.8);
    body.teleport({ x: wx, y: fy + 0.02, z: wz });
    game.physics.refresh();
    e.transform.pos = { x: wx, y: fy, z: wz };
    e.transform.prevPos = { x: wx, y: fy, z: wz };
    e.transform.yaw = e.transform.prevYaw = yaw;
    game.cameraRig.yaw = yaw;
    game.cameraRig.snapFollow();
    if (pis instanceof PlayerInputSystem) { pis.crouchOn = false; pis.walkOn = false; pis.sprintOn = false; }
    input.override = null;
  };
  const full = (inp?: Partial<MotorInput>): Partial<MotorInput> => ({
    moveX: 0, moveY: 0, sprint: false, walk: false, crouch: false, jump: false, jumpHeld: false, aim: false, roll: false, shelter: false,
    faceView: game.cameraRig.mode === 'fp', viewYaw: game.cameraRig.yaw, ...inp,
  });
  lab.run = (steps, inp, every = 1) => {
    const out: Sample[] = [];
    const base = full(inp);
    for (let i = 0; i < steps; i++) {
      input.override = { ...base };
      if (i > 0) { input.override.jump = false; input.override.roll = false; input.override.shelter = false; }
      game.world.fixedUpdate(game, dt);
      tick++;
      if ((i + 1) % every === 0 || i === steps - 1) out.push(sample());
    }
    input.override = null;
    return out;
  };
  lab.step = (steps, inp) => { const r = lab.run(steps, inp, steps); return r[r.length - 1]; };
  lab.setInput = (inp) => { input.override = inp ? full(inp) : null; };
  lab.state = () => ({ ...sample(), local: lab.local() });
  lab.local = () => { const p = e.transform.pos; return { x: p.x - O.x, y: p.y - O.y, z: p.z - O.z }; };
  lab.frames = (n, dtMs = 16.7) => {
    let now = performance.now();
    for (let i = 0; i < n; i++) { now += dtMs; game.frame(now); }
  };
  lab.cam = (mode, yawDeg, pitchDeg) => {
    game.setCameraMode(mode);
    game.cameraRig.yaw = (yawDeg * Math.PI) / 180;
    game.cameraRig.pitch = (pitchDeg * Math.PI) / 180;
  };
  lab.cost = (steps) => {
    const rays0 = rt.prober.rays;
    const t0 = performance.now();
    lab.run(steps, { moveY: 1, sprint: true });
    const ms = performance.now() - t0;
    return { msPerStep: ms / steps, motorHooksMs: rt.costMs, rays: (rt.prober.rays - rays0) / steps };
  };
  lab.world = (x: number, z: number) => ({ x: O.x + x, z: O.z + z });
  lab.rt = rt;
  /** Fill the stamina bar (rules PlayerState) so long scripted runs are not limited by it. */
  lab.refill = () => { const st = rt.stamina as unknown as { state?: { stamina: number } }; if (st.state) st.state.stamina = rt.stamina.cap; };
}
