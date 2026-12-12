/**
 * The `figure` component: everything that makes an entity a person who can be shot. The player and every
 * NPC carry one. NPCs get the same motor, capsule, Animator and rig as the player; their rig is built
 * without meshes (bones and sockets only) and drawn by the crowd renderer.
 */
import * as THREE from 'three';
import type { FigureDamageState } from '@rules/damage';
import type { RigZoneBox } from '@rules/ballistics/geometry';
import type { ZoneId } from '@rules/damage';
import { Animator, restPose, type Pose } from '../../sim/animation';
import { emptyMotorInput, newMotorState } from '../../sim/characterMotor';
import type { Entity } from '../../sim/entities';
import { CharacterBody } from '../../physics/characterController';
import { CharacterRig, DEFAULT_PALETTE, type CowboyPalette } from '../../render/characterRig';
import type { Game } from '../../game/game';
import type { HitZone } from './api';
import { HAT_PIVOT, WEAPON_PIVOT } from './crowd/rigParts';
import type { Looks } from './dressing';
import { B, BONE_COUNT, BONES, BOX_STRIDE, computeZoneBoxes, rulesZone, ZONE_BOX_COUNT, ZONE_BOXES } from './zones';

/** A tumbling object that came off a figure (a hat, a dropped gun). World coordinates. */
export interface Loose {
  kind: 'hat' | 'weapon';
  ownerId: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  q: THREE.Quaternion;
  spin: THREE.Vector3;
  resting: boolean;
  restS: number;
  /** Contact radius against the ground. */
  r: number;
}

/** Reaction state: springs, layers and the death topple (reactions.ts owns the logic). */
export interface ReactState {
  freezeS: number;
  frozen: Pose;
  frozenRoot: THREE.Quaternion;
  /** Spring channels: value and velocity. */
  sv: Float32Array;
  sx: Float32Array;
  lastVariant: number;
  flash: number;
  clutchS: number;
  clutchZone: HitZone | null;
  /** Side of the last leg wound, for the limp. */
  limpSide: 'l' | 'r';
  armWingSide: 'l' | 'r';
  /** Blend weights of whole-body layers, eased toward their targets. */
  w: { downed: number; kneel: number; knock: number; surrender: number; hatStun: number; trousers: number; aim: number; cower: number; clutch: number; hands: number };
  /** Seconds since going down (for the fall to the ground). */
  downS: number;
  /** Getting up after a revive: seconds left. */
  upS: number;
  /** Visual shove offset (m, local x/z) and its velocity. */
  shove: Float32Array;
  /** Where the hat flew, for the "my hat!" look. */
  hatLook: THREE.Vector3 | null;
  death: DeathAnim | null;
}

export interface DeathAnim {
  variant: number;
  t: number;
  theta: number;
  omega: number;
  thetaLand: number;
  /** World horizontal fall direction and the rotation axis. */
  dir: THREE.Vector3;
  axis: THREE.Vector3;
  yaw0: number;
  twist: number;
  twistTarget: number;
  /** World feet position at death. */
  pivot: THREE.Vector3;
  slide: number;
  slideTarget: number;
  bounces: number;
  settled: boolean;
  settledS: number;
  base: Pose;
  arms: number;
  headKick: number;
  headKickV: number;
}

export interface FigureState {
  id: number;
  name: string;
  faction: string;
  role: string;
  profile: string;
  isPlayer: boolean;
  dmg: FigureDamageState;
  looks: Looks;
  rig: CharacterRig;
  /** Drawn by the crowd renderer (false for the player and detailed figures). */
  crowd: boolean;
  /** Placeholder prop in the right hand when no gunplay feature armed the figure. */
  holding: 'pistol' | 'long' | null;
  /** Length of the held weapon (0 when empty-handed). */
  weaponLength: number;
  /** Bone matrices (origin-relative, girth applied), BONE_COUNT * 16. */
  mats: Float32Array;
  matsFrame: number;
  /** World-space zone boxes (current and previous frame) and bounding sphere. */
  boxes: Float64Array;
  sphere: Float64Array;
  boxFrame: number;
  rigBoxes: RigZoneBox[];
  prevRigBoxes: RigZoneBox[];
  /** Boxes that exist right now (hat on, weapon held), current and previous pose: what the hit tester sees. */
  live: RigZoneBox[];
  prevLive: RigZoneBox[];
  hasPrev: boolean;
  react: ReactState;
  pose: { aim: number; aimPitch: number; handsUp: number; cower: number };
  hat: Loose | null;
  dropped: Loose | null;
  /** Simulation LOD: 'body' has a Rapier capsule; 'light' moves on the terrain only (far away). */
  sim: 'body' | 'light' | 'none';
  diedAtS: number;
  lastHitS: number;
  /** Seconds after death until the body may be tidied away. */
  bodyLifeS: number;
  tags: Set<string>;
  mask: number;
  /** In the scene graph (detailed rig, or something is attached to its sockets). */
  inScene: boolean;
  seed: number;
  /** Seconds left: "my hat!" stop, trousers waddle, trousers shown down, movement lock (stagger). */
  timers: { hatStun: number; trousers: number; trousersShow: number; lock: number };
  /** Per-frame palette (looks plus temporary changes such as long johns). */
  palette: Float32Array;
  /** Gunplay equipped this figure (its model rides the hand socket; no placeholder prop). */
  gunplayArmed: boolean;
  /** Settled body whose matrices are final. */
  still: boolean;
  /** Wardrobe hat zone box (hat space), when the hat is a kit piece. */
  hatBox: number[] | null;
}

declare module '../../sim/entities' {
  interface Components { figure: FigureState }
}

const v = () => new THREE.Vector3();

export function newReactState(): ReactState {
  return {
    freezeS: 0, frozen: restPose(), frozenRoot: new THREE.Quaternion(), sv: new Float32Array(17), sx: new Float32Array(17), lastVariant: -1, flash: 0,
    clutchS: 0, clutchZone: null, limpSide: 'r', armWingSide: 'r',
    w: { downed: 0, kneel: 0, knock: 0, surrender: 0, hatStun: 0, trousers: 0, aim: 0, cower: 0, clutch: 0, hands: 0 },
    downS: 0, upS: 0, shove: new Float32Array(4), hatLook: null, death: null,
  };
}

const makeRigBox = (zone: ZoneId): RigZoneBox => ({ zone, c: { x: 0, y: 0, z: 0 }, ax: { x: 1, y: 0, z: 0 }, ay: { x: 0, y: 1, z: 0 }, az: { x: 0, y: 0, z: 1 }, h: { x: 0, y: 0, z: 0 } });

export interface CreateFigureArgs {
  name: string; faction: string; role: string; profile: string; isPlayer: boolean; dmg: FigureDamageState; looks: Looks;
  rig: CharacterRig; crowd: boolean; holding: 'pistol' | 'long' | null; tags: string[]; seed: number;
}

export function createFigureState(id: number, a: CreateFigureArgs): FigureState {
  return {
    id, name: a.name, faction: a.faction, role: a.role, profile: a.profile, isPlayer: a.isPlayer, dmg: a.dmg, looks: a.looks, rig: a.rig,
    crowd: a.crowd, holding: a.holding, weaponLength: a.holding === 'long' ? 0.95 : a.holding === 'pistol' ? 0.3 : 0,
    mats: new Float32Array(BONE_COUNT * 16), matsFrame: -1,
    boxes: new Float64Array(ZONE_BOX_COUNT * BOX_STRIDE), sphere: new Float64Array(4), boxFrame: -1,
    rigBoxes: ZONE_BOXES.map((z) => makeRigBox(rulesZone(z.zone) as ZoneId)),
    prevRigBoxes: ZONE_BOXES.map((z) => makeRigBox(rulesZone(z.zone) as ZoneId)), live: [], prevLive: [], hasPrev: false,
    react: newReactState(), pose: { aim: 0, aimPitch: 0, handsUp: 0, cower: 0 },
    hat: null, dropped: null, sim: 'none', diedAtS: -1, lastHitS: -1e9, bodyLifeS: 75, tags: new Set(a.tags), mask: a.looks.mask,
    inScene: false, seed: a.seed,
    timers: { hatStun: 0, trousers: 0, trousersShow: 0, lock: 0 }, palette: new Float32Array(a.looks.linear), gunplayArmed: false, still: false, hatBox: null,
  };
}

/** Rig palette from looks, for figures that get a detailed (meshed) rig. */
export function rigPalette(l: Looks): CowboyPalette {
  const c = l.colors;
  return { ...DEFAULT_PALETTE, skin: c.skin, shirt: c.shirt, vest: c.vest, pants: c.pants, boots: c.boots, hat: c.hat, hatBand: c.hatBand, bandana: c.bandana, belt: c.belt, buckle: c.buckle, hair: c.hair, eyes: c.eyes };
}

/** Give an entity the locomotion components every figure shares. */
export function addLocomotion(game: Game, e: Entity, yaw: number, rig: CharacterRig): void {
  e.components.motor = newMotorState();
  e.components.motor.facing = yaw;
  e.components.motorInput = emptyMotorInput();
  e.components.motorInput.viewYaw = yaw;
  e.components.animator = new Animator();
  e.components.avatar = rig;
  e.transform.yaw = e.transform.prevYaw = yaw;
  void game;
}

/** Create the capsule (simulation LOD near the player). */
export function addBody(game: Game, e: Entity, f: FigureState): void {
  if (e.components.body) return;
  const p = e.transform.pos;
  const body = new CharacterBody(game.physics, p);
  e.components.body = body;
  tagBody(game, e, f);
  f.sim = 'body';
}

export function tagBody(game: Game, e: Entity, f: FigureState): void {
  const body = e.components.body;
  if (body) game.physics.setMeta(body.collider, { tag: 'character', material: 'flesh', entityId: f.id, data: { figure: true } });
}

/** Remove the capsule and its character controller from Rapier. */
export function removeBody(game: Game, e: Entity, f: FigureState): void {
  const body = e.components.body;
  if (!body) return;
  game.physics.removeCollider(body.collider);
  game.physics.world.removeRigidBody(body.body);
  game.physics.world.removeCharacterController(body.controller);
  delete e.components.body;
  f.sim = f.dmg.status === 'dead' ? 'none' : 'light';
}

const m4 = new THREE.Matrix4();
const m4b = new THREE.Matrix4();
const qTmp = new THREE.Quaternion();
const vTmp = v();
const sTmp = new THREE.Vector3(1, 1, 1);

/**
 * Refresh a figure's bone matrices from its rig (origin-relative). Torso and hips are widened by the
 * figure's girth; the hat and the held weapon follow their loose objects when they have come off.
 */
export function updateMats(f: FigureState, origin: { x: number; z: number }, frame: number): void {
  const rig = f.rig;
  rig.root.updateMatrixWorld(true);
  const out = f.mats;
  const bones = rig.bones as Record<string, THREE.Object3D>;
  for (let i = 0; i < 15; i++) {
    const e = bones[BONES[i]!]!.matrixWorld.elements;
    const o = i * 16;
    for (let k = 0; k < 16; k++) out[o + k] = e[k]!;
  }
  // girth: scale x and z columns of hips and torso
  const g = f.looks.girth, gz = f.looks.belly;
  for (const b of [B.hips, B.torso]) {
    const o = b * 16;
    for (let k = 0; k < 3; k++) { out[o + k] *= g; out[o + 8 + k] *= gz; }
  }
  // hat
  const hatO = B.hat * 16;
  if (f.hat) looseMatrix(f.hat, HAT_PIVOT, origin, rigScale(rig), out, hatO);
  else for (let k = 0; k < 16; k++) out[hatO + k] = out[B.neck * 16 + k]!;
  // weapon (hand socket)
  const wO = B.weapon * 16;
  if (f.dropped) looseMatrix(f.dropped, WEAPON_PIVOT, origin, rigScale(rig), out, wO);
  else {
    const e = rig.sockets.hand_r.matrixWorld.elements;
    for (let k = 0; k < 16; k++) out[wO + k] = e[k]!;
  }
  f.matsFrame = frame;
}

function rigScale(rig: CharacterRig): number { return rig.root.scale.x; }

/** Bone matrix that puts a part's pivot at the loose object's position, in its orientation. */
function looseMatrix(l: Loose, pivot: [number, number, number], origin: { x: number; z: number }, scale: number, out: Float32Array, o: number): void {
  vTmp.set(l.pos.x - origin.x, l.pos.y, l.pos.z - origin.z);
  sTmp.setScalar(scale);
  m4.compose(vTmp, l.q, sTmp);
  m4b.makeTranslation(-pivot[0], -pivot[1], -pivot[2]);
  m4.multiply(m4b);
  const e = m4.elements;
  for (let k = 0; k < 16; k++) out[o + k] = e[k]!;
}

/** World position (not origin-relative) of a bone's origin from the matrices. */
export function boneWorld(f: FigureState, bone: number, origin: { x: number; z: number }, out: THREE.Vector3): THREE.Vector3 {
  const m = f.mats, o = bone * 16;
  return out.set(m[o + 12]! + origin.x, m[o + 13]!, m[o + 14]! + origin.z);
}

/** Recompute world zone boxes (and the rules hit tester's box records) if this frame has not yet. */
export function ensureZones(f: FigureState, origin: { x: number; z: number }, frame: number): void {
  if (f.boxFrame === frame) return;
  // keep the previous pose for the anti-tunnelling test (B.9)
  // (only when the last boxes are from the frame just before; older ones would sweep a stale pose)
  const t = f.prevRigBoxes; f.prevRigBoxes = f.rigBoxes; f.rigBoxes = t;
  const tl = f.prevLive; f.prevLive = f.live; f.live = tl; f.live.length = 0;
  f.hasPrev = f.boxFrame === frame - 1 && f.matsFrame === frame;
  computeZoneBoxes(f.mats, { ox: origin.x, oz: origin.z, hatOn: f.dmg.hatOn && !f.hat, weaponLength: f.weaponLength, hatBox: f.hatBox }, f.boxes, f.sphere);
  const bx = f.boxes;
  for (let i = 0; i < ZONE_BOX_COUNT; i++) {
    const r = f.rigBoxes[i]!, k = i * BOX_STRIDE;
    r.c.x = bx[k]!; r.c.y = bx[k + 1]!; r.c.z = bx[k + 2]!;
    r.ax.x = bx[k + 3]!; r.ax.y = bx[k + 4]!; r.ax.z = bx[k + 5]!;
    r.ay.x = bx[k + 6]!; r.ay.y = bx[k + 7]!; r.ay.z = bx[k + 8]!;
    r.az.x = bx[k + 9]!; r.az.y = bx[k + 10]!; r.az.z = bx[k + 11]!;
    r.h.x = bx[k + 12]!; r.h.y = bx[k + 13]!; r.h.z = bx[k + 14]!;
    if (r.h.x > 0) f.live.push(r);
  }
  f.boxFrame = frame;
  void qTmp;
}

/** Contract zone name from a rules zone id. */
export function contractZone(z: string | null): HitZone {
  if (z === 'held_weapon') return 'weapon';
  return (z ?? 'torso') as HitZone;
}
