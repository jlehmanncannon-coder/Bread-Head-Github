/**
 * The box horse: built in code from boxes, ONE SkinnedMesh per horse (each box rigidly skinned to one
 * bone), so a horse costs one draw call (two with shadows) whatever its coat and tack. Coats are
 * vertex colours painted per cell by CoatPainter; tack pieces are merged into the same geometry and
 * swapped by rebuilding it (setTack, about a millisecond).
 *
 * Bones (root sits on the ground under the barrel, faces -Z like the character rig):
 *   root > body > { barrel, neck1 > neck2 > head > { jaw, earL, earR, lidL, lidR }, tail1..4,
 *                   leg_{LH,LF,RH,RF}_upper > _lower > _hoof }
 * Sockets: seat (rider's saddle contact point), bit (rein ends), head, withers.
 */
import * as THREE from 'three';
import { CoatPainter, type Part, type RGB } from './coat';
import { DEG, type HorseDims, type HorsePose } from './pose';
import { LEGS } from './gait';

export interface TackSpec {
  saddle: string | null;
  blanket: string | null;
  bridle: string | null;
  saddlebags: string | null;
  shoes: string | null;
  stirrups: string | null;
}
export const NO_TACK: TackSpec = { saddle: null, blanket: null, bridle: null, saddlebags: null, shoes: null, stirrups: null };
export const STARTER_TACK: TackSpec = {
  saddle: 'saddle_ranch_double_rig', blanket: 'blanket_wool_trade', bridle: 'bridle_snaffle',
  saddlebags: 'bags_small_pair', shoes: 'shoes_plain_steel', stirrups: 'stirrup_wood_open',
};

type BoneName =
  | 'root' | 'body' | 'barrel' | 'neck1' | 'neck2' | 'head' | 'jaw' | 'earL' | 'earR' | 'lidL' | 'lidR'
  | 'tail1' | 'tail2' | 'tail3' | 'tail4'
  | `leg${0 | 1 | 2 | 3}u` | `leg${0 | 1 | 2 | 3}l` | `leg${0 | 1 | 2 | 3}h`;

/** Rest angles (rad) of bones whose pose is an offset from rest. */
const REST = { neck1: -0.62, neck2: -0.38, head: 0, earX: 0, tail1: 0 };

const TACK_COL: Record<string, string> = {
  leather: '#6b3f22', leatherDark: '#3d2414', leatherLight: '#9a6a3c', brass: '#d6a840', steel: '#9aa0a6',
  wool_trade: '#b8322a', wool_stripe: '#e8d9a8', felt: '#7a6a55', sheep: '#efe6d2', linen: '#e6e0cc', quilt: '#3e5a7a', silk: '#7a2a6a',
  rope: '#c9a66b', canvas: '#8d8466',
};

interface BoxOpts {
  bone: BoneName;
  part: Part | 'tack';
  /** Size and centre in the bone's local frame. */
  w: number; h: number; d: number;
  x?: number; y?: number; z?: number;
  /** Rotation of the box about the bone's local X (rad). */
  rx?: number;
  leg?: number;
  /** Fixed colour (tack, details); otherwise the coat painter decides. */
  color?: string;
}

export class HorseRig {
  readonly root = new THREE.Group();
  readonly bones = {} as Record<BoneName, THREE.Bone>;
  readonly sockets: { seat: THREE.Object3D; bit: THREE.Object3D; head: THREE.Object3D; withers: THREE.Object3D; eyes: THREE.Object3D };
  mesh!: THREE.SkinnedMesh;
  private skeleton: THREE.Skeleton;
  private boneIndex = new Map<BoneName, number>();
  private restMatrix = new Map<BoneName, THREE.Matrix4>();
  private material: THREE.MeshPhongMaterial;
  tack: TackSpec;
  /** Saddle seat height above the body bone's seat point (0 when unsaddled: bareback). */
  seatLift = 0;
  /** Triangles in the current geometry. */
  triangles = 0;

  constructor(readonly dims: HorseDims, readonly coat: CoatPainter, tack: TackSpec = STARTER_TACK, readonly name = 'horse') {
    this.root.name = name;
    this.tack = { ...tack };
    this.material = materialFor(coat.specular);
    const d = dims, s = d.s;
    const bone = (n: BoneName, parent: THREE.Object3D, x: number, y: number, z: number, rx = 0): THREE.Bone => {
      const b = new THREE.Bone();
      b.name = n;
      b.position.set(x, y, z);
      b.rotation.x = rx;
      parent.add(b);
      this.bones[n] = b;
      return b;
    };
    const root = bone('root', this.root, 0, 0, 0);
    const body = bone('body', root, 0, d.bodyY, 0);
    bone('barrel', body, 0, 0, 0);
    const n1 = bone('neck1', body, d.neckBase[0], d.neckBase[1], d.neckBase[2], REST.neck1);
    const n2 = bone('neck2', n1, 0, d.neckLen, 0, REST.neck2);
    // head: its local -Z is the face's long axis, pointing forward-down ~50° below horizontal
    const headWorld = -0.9;
    const head = bone('head', n2, 0, d.neckLen * 0.95, 0, headWorld - REST.neck1 - REST.neck2);
    const hl = d.headLen;
    bone('jaw', head, 0, -0.1 * s, -0.12 * s);
    const earUp = -(headWorld); // ears stand up in the body frame
    bone('earL', head, -0.085 * s, 0.13 * s, 0.02 * s, earUp);
    bone('earR', head, 0.085 * s, 0.13 * s, 0.02 * s, earUp);
    bone('lidL', head, -0.14 * s, 0.085 * s, -0.17 * s);
    bone('lidR', head, 0.14 * s, 0.085 * s, -0.17 * s);
    const t1 = bone('tail1', body, d.tailBase[0], d.tailBase[1], d.tailBase[2]);
    const t2 = bone('tail2', t1, 0, -d.tailSeg, 0);
    const t3 = bone('tail3', t2, 0, -d.tailSeg, 0);
    bone('tail4', t3, 0, -d.tailSeg, 0);
    for (let i = 0; i < 4; i++) {
      const p = d.pivots[i];
      const u = bone(`leg${i as 0}u`, body, p[0], p[1], p[2]);
      const l = bone(`leg${i as 0}l`, u, 0, -d.upper[i], 0);
      bone(`leg${i as 0}h`, l, 0, -d.lower[i], 0);
    }
    void hl;
    const sock = (n: string, parent: THREE.Object3D, x: number, y: number, z: number) => {
      const o = new THREE.Object3D(); o.name = `socket_${n}`; o.position.set(x, y, z); parent.add(o); return o;
    };
    this.sockets = {
      seat: sock('seat', body, d.seat[0], d.seat[1], d.seat[2]),
      bit: sock('bit', head, 0, -0.1 * s, -d.headLen * 0.95),
      head: sock('head', head, 0, 0.05 * s, -d.headLen * 0.4),
      withers: sock('withers', body, 0, 0.42 * s, -0.45 * s),
      eyes: sock('eyes', head, 0, 0.09 * s, -0.17 * s),
    };
    const order = Object.keys(this.bones) as BoneName[];
    order.forEach((n, i) => this.boneIndex.set(n, i));
    this.root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.root.matrixWorld).invert();
    for (const n of order) this.restMatrix.set(n, new THREE.Matrix4().multiplyMatrices(inv, this.bones[n].matrixWorld));
    this.skeleton = new THREE.Skeleton(order.map((n) => this.bones[n]));
    this.build();
  }

  /** Swap tack (rebuilds the geometry, keeps the skeleton). */
  setTack(tack: TackSpec): void {
    this.tack = { ...tack };
    const old = this.mesh;
    this.build();
    old.geometry.dispose();
  }

  private build(): void {
    const boxes: BoxOpts[] = [];
    this.horseBoxes(boxes);
    this.tackBoxes(boxes);
    const geo = this.geometry(boxes);
    if (this.mesh) {
      this.mesh.geometry = geo;
    } else {
      const mesh = new THREE.SkinnedMesh(geo, this.material);
      mesh.name = `${this.name}_mesh`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.add(this.bones.root);
      this.root.add(mesh);
      mesh.bind(this.skeleton, new THREE.Matrix4());
      this.mesh = mesh;
    }
    // the pose can reach well outside the rest bounds (rears, gallop reach): generous culling sphere
    geo.computeBoundingSphere();
    if (geo.boundingSphere) geo.boundingSphere.radius *= 1.6;
    this.mesh.computeBoundingSphere?.();
    if (this.mesh.boundingSphere) this.mesh.boundingSphere.radius *= 1.6;
  }

  // -------------------------------------------------------------------------------------------
  // the horse itself (39 or so boxes), proportions in metres for the 1.6 m reference times s
  private horseBoxes(B: BoxOpts[]): void {
    const d = this.dims, s = d.s, g = d.girth;
    const draft = d.build === 'draft', donkey = d.build === 'donkey';
    const add = (o: BoxOpts) => B.push(o);
    // body: barrel (breathes), chest, quarters, withers
    add({ bone: 'barrel', part: 'barrel', w: 0.58 * s * g, h: 0.58 * s, d: 1.08 * s, y: 0.0, z: 0.0 });
    add({ bone: 'body', part: 'chest', w: 0.52 * s * g, h: 0.6 * s, d: 0.38 * s, y: 0.03 * s, z: -0.6 * s });
    add({ bone: 'body', part: 'chest', w: 0.44 * s * g, h: 0.2 * s, d: 0.12 * s, y: -0.2 * s, z: -0.78 * s }); // breast
    add({ bone: 'body', part: 'quarters', w: 0.6 * s * g, h: 0.64 * s, d: 0.5 * s, y: 0.04 * s, z: 0.55 * s });
    add({ bone: 'body', part: 'quarters', w: 0.5 * s * g, h: 0.14 * s, d: 0.36 * s, y: 0.4 * s, z: 0.5 * s }); // croup
    add({ bone: 'body', part: 'withers', w: 0.3 * s * g, h: 0.18 * s, d: 0.42 * s, y: 0.36 * s, z: -0.46 * s });
    // shoulders and thighs: the meaty tops of the legs
    for (const sx of [-1, 1]) {
      add({ bone: 'body', part: 'chest', w: 0.08 * s, h: 0.48 * s, d: 0.34 * s, x: sx * (0.27 * s * g), y: -0.02 * s, z: -0.56 * s, rx: -0.25 });
      add({ bone: 'body', part: 'quarters', w: 0.08 * s, h: 0.52 * s, d: 0.42 * s, x: sx * (0.3 * s * g), y: -0.02 * s, z: 0.56 * s, rx: 0.15 });
    }
    // neck: two segments with a crest, mane in stepped blocks
    const nl = d.neckLen;
    add({ bone: 'neck1', part: 'neck', w: 0.3 * s * g, h: nl * 1.25, d: 0.42 * s, y: nl * 0.45, z: 0.02 * s });
    add({ bone: 'neck2', part: 'neck', w: 0.27 * s * g, h: nl * 1.15, d: 0.34 * s, y: nl * 0.45, z: 0.01 * s });
    if (!donkey || true) {
      const maneH = draft ? 0.13 : 0.1;
      for (let k = 0; k < 3; k++) add({ bone: 'neck1', part: 'mane', w: 0.1 * s, h: nl * 0.42, d: maneH * s, y: nl * (0.12 + k * 0.38), z: 0.23 * s + (k % 2) * 0.012 * s, x: 0.03 * s });
      for (let k = 0; k < 3; k++) add({ bone: 'neck2', part: 'mane', w: 0.1 * s, h: nl * 0.4, d: maneH * s, y: nl * (0.1 + k * 0.36), z: 0.19 * s + (k % 2) * 0.012 * s, x: 0.03 * s });
      add({ bone: 'body', part: 'mane', w: 0.1 * s, h: 0.12 * s, d: 0.22 * s, y: 0.47 * s, z: -0.56 * s, x: 0.02 * s });
    }
    // head: skull, cheek (jaw), muzzle, nostrils, eyes and lids, forelock, ears
    const hl = d.headLen;
    add({ bone: 'head', part: 'head', w: 0.27 * s * g, h: 0.28 * s, d: hl * 0.72, y: 0, z: -hl * 0.36 });
    add({ bone: 'head', part: 'muzzle', w: 0.23 * s * g, h: 0.25 * s, d: hl * 0.3, y: -0.02 * s, z: -hl * 0.84 });
    add({ bone: 'jaw', part: 'jaw', w: 0.25 * s * g, h: 0.12 * s, d: 0.28 * s, y: -0.02 * s, z: 0.04 * s });
    for (const sx of [-1, 1]) {
      add({ bone: 'head', part: 'nostril', w: 0.05 * s, h: 0.05 * s, d: 0.02 * s, x: sx * 0.06 * s, y: 0.04 * s, z: -hl * 0.99 - 0.005 * s, color: '#1c1410' });
      // big friendly eyes: white, iris, glint
      add({ bone: 'head', part: 'eye_white', w: 0.02 * s, h: 0.09 * s, d: 0.1 * s, x: sx * (0.137 * s * g), y: 0.06 * s, z: -0.17 * s });
      add({ bone: 'head', part: 'eye', w: 0.022 * s, h: 0.075 * s, d: 0.07 * s, x: sx * (0.142 * s * g), y: 0.055 * s, z: -0.185 * s });
      add({ bone: 'head', part: 'eye', w: 0.024 * s, h: 0.022 * s, d: 0.022 * s, x: sx * (0.146 * s * g), y: 0.075 * s, z: -0.2 * s, color: '#ffffff' });
      add({ bone: sx < 0 ? 'lidL' : 'lidR', part: 'eyelid', w: 0.03 * s, h: 0.1 * s, d: 0.11 * s, x: sx * 0.004 * s * g, y: -0.05 * s, z: 0 });
    }
    add({ bone: 'head', part: 'forelock', w: 0.12 * s, h: 0.05 * s, d: 0.16 * s, y: 0.16 * s, z: -0.08 * s });
    add({ bone: 'head', part: 'forelock', w: 0.1 * s, h: 0.04 * s, d: 0.12 * s, y: 0.155 * s, z: -0.2 * s });
    for (const [n, sx] of [['earL', -1], ['earR', 1]] as const) {
      const el = d.earLen;
      add({ bone: n, part: 'ear', w: 0.075 * s, h: el, d: 0.05 * s, y: el / 2, z: 0 });
      add({ bone: n, part: 'ear_inner', w: 0.045 * s, h: el * 0.7, d: 0.012 * s, y: el * 0.45, z: -0.027 * s });
      add({ bone: n, part: 'ear', w: 0.04 * s, h: 0.04 * s, d: 0.04 * s, y: el + 0.01 * s, z: 0 }); // tip
      void sx;
    }
    // tail: a dock then widening hair, four segments
    const ts = d.tailSeg;
    const tw = donkey ? [0.06, 0.05, 0.05, 0.1] : [0.09, 0.12, 0.14, 0.13];
    for (let k = 0; k < 4; k++) {
      const n = `tail${k + 1}` as BoneName;
      add({ bone: n, part: donkey && k < 3 ? 'barrel' : 'tail', w: tw[k]! * s, h: ts * 1.12, d: (tw[k]! * 0.8) * s, y: -ts / 2, z: 0 });
    }
    // legs: upper (forearm / gaskin), knee or hock knob, cannon, fetlock, hoof; draft feathering
    for (let i = 0; i < 4; i++) {
      const fore = i === 1 || i === 3;
      const u = d.upper[i], l = d.lower[i], h = d.hoof[i];
      const bw = (fore ? 0.14 : 0.15) * s * (draft ? 1.25 : 1);
      add({ bone: `leg${i as 0}u`, part: 'upper_leg', leg: i, w: bw, h: u + 0.06 * s, d: (fore ? 0.17 : 0.2) * s * (draft ? 1.2 : 1), y: -u / 2 + 0.03 * s, z: 0 });
      add({ bone: `leg${i as 0}l`, part: 'lower_leg', leg: i, w: bw * 0.92, h: 0.09 * s, d: (fore ? 0.13 : 0.15) * s, y: -0.01 * s, z: fore ? 0 : 0.015 * s }); // knee / hock
      add({ bone: `leg${i as 0}l`, part: 'lower_leg', leg: i, w: bw * 0.66, h: l, d: 0.095 * s * (draft ? 1.2 : 1), y: -l / 2, z: 0 });
      add({ bone: `leg${i as 0}h`, part: 'fetlock', leg: i, w: bw * 0.72, h: h * 0.7, d: 0.11 * s * (draft ? 1.2 : 1), y: -h * 0.3, z: -0.005 * s });
      add({ bone: `leg${i as 0}h`, part: 'hoof', leg: i, w: bw * 0.88, h: h * 0.55, d: 0.15 * s * (draft ? 1.15 : 1), y: -h * 0.72, z: -0.015 * s });
      if (draft) add({ bone: `leg${i as 0}h`, part: 'feather', leg: i, w: bw * 1.15, h: h * 0.7, d: 0.16 * s * 1.2, y: -h * 0.42, z: 0.025 * s });
      if (this.tack.shoes && this.tack.shoes !== 'shoes_barefoot') {
        add({ bone: `leg${i as 0}h`, part: 'tack', w: bw * 0.9, h: 0.012 * s, d: 0.15 * s, y: -h + 0.006 * s, z: -0.015 * s, color: this.tack.shoes === 'shoes_racing_plates' ? '#c8ccd0' : TACK_COL.steel });
      }
    }
  }

  // -------------------------------------------------------------------------------------------
  private tackBoxes(B: BoxOpts[]): void {
    const t = this.tack, d = this.dims, s = d.s, g = d.girth;
    const add = (o: Omit<BoxOpts, 'part'>) => B.push({ ...o, part: 'tack' });
    const top = 0.29 * s; // barrel top in the body frame
    const sz = d.seat[2];
    this.seatLift = 0;
    if (t.blanket) {
      const col = t.blanket.includes('wool') ? TACK_COL.wool_trade : t.blanket.includes('felt') ? TACK_COL.felt : t.blanket.includes('sheep') ? TACK_COL.sheep
        : t.blanket.includes('linen') ? TACK_COL.linen : t.blanket.includes('quilt') ? TACK_COL.quilt : TACK_COL.silk;
      add({ bone: 'body', w: 0.66 * s * g, h: 0.03 * s, d: 0.56 * s, y: top + 0.015 * s, z: sz, color: col });
      for (const sx of [-1, 1]) {
        add({ bone: 'body', w: 0.02 * s, h: 0.24 * s, d: 0.56 * s, x: sx * 0.33 * s * g, y: top - 0.1 * s, z: sz, color: col });
        add({ bone: 'body', w: 0.022 * s, h: 0.04 * s, d: 0.57 * s, x: sx * 0.333 * s * g, y: top - 0.16 * s, z: sz, color: t.blanket.includes('wool') ? TACK_COL.wool_stripe : col });
      }
      this.seatLift = 0.03 * s;
    }
    if (t.saddle) {
      const pack = t.saddle.includes('sawbuck'), flat = t.saddle.includes('flat') || t.saddle.includes('race');
      const y0 = top + 0.03 * s;
      const leather = t.saddle.includes('vaquero') ? TACK_COL.leatherDark : t.saddle.includes('army') ? '#4a3626' : TACK_COL.leather;
      if (pack) {
        add({ bone: 'body', w: 0.06 * s, h: 0.16 * s, d: 0.06 * s, y: y0 + 0.08 * s, z: sz - 0.16 * s, color: TACK_COL.leatherLight });
        add({ bone: 'body', w: 0.06 * s, h: 0.16 * s, d: 0.06 * s, y: y0 + 0.08 * s, z: sz + 0.16 * s, color: TACK_COL.leatherLight });
        for (const sx of [-1, 1]) add({ bone: 'body', w: 0.18 * s, h: 0.3 * s, d: 0.4 * s, x: sx * 0.38 * s * g, y: top - 0.08 * s, z: sz, color: TACK_COL.canvas });
        this.seatLift += 0.14 * s;
      } else {
        // seat, skirts, cantle, pommel and horn, fenders and stirrups, cinch
        add({ bone: 'body', w: 0.4 * s, h: 0.06 * s, d: (flat ? 0.4 : 0.48) * s, y: y0 + 0.03 * s, z: sz, color: leather });
        add({ bone: 'body', w: 0.56 * s * g, h: 0.03 * s, d: 0.52 * s, y: y0 + 0.005 * s, z: sz + 0.02 * s, color: TACK_COL.leatherDark });
        if (!flat) {
          add({ bone: 'body', w: 0.34 * s, h: 0.11 * s, d: 0.06 * s, y: y0 + 0.1 * s, z: sz + 0.21 * s, color: leather }); // cantle
          add({ bone: 'body', w: 0.3 * s, h: 0.1 * s, d: 0.09 * s, y: y0 + 0.09 * s, z: sz - 0.22 * s, color: leather }); // pommel
          add({ bone: 'body', w: 0.05 * s, h: 0.08 * s, d: 0.05 * s, y: y0 + 0.17 * s, z: sz - 0.24 * s, color: TACK_COL.leatherDark }); // horn
          add({ bone: 'body', w: 0.08 * s, h: 0.025 * s, d: 0.08 * s, y: y0 + 0.215 * s, z: sz - 0.24 * s, color: t.saddle.includes('vaquero') ? '#d8d4cc' : TACK_COL.leatherDark }); // cap
        }
        const stirrup = t.stirrups ?? 'stirrup_wood_open';
        for (const sx of [-1, 1]) {
          add({ bone: 'body', w: 0.025 * s, h: 0.4 * s, d: 0.14 * s, x: sx * 0.31 * s * g, y: y0 - 0.17 * s, z: sz - 0.02 * s, color: leather }); // fender
          if (stirrup.includes('tapadero')) add({ bone: 'body', w: 0.1 * s, h: 0.16 * s, d: 0.2 * s, x: sx * 0.33 * s * g, y: y0 - 0.43 * s, z: sz - 0.06 * s, color: TACK_COL.leatherDark });
          else {
            const sc = stirrup.includes('iron') ? TACK_COL.steel : TACK_COL.leatherLight;
            add({ bone: 'body', w: 0.1 * s, h: 0.03 * s, d: 0.11 * s, x: sx * 0.33 * s * g, y: y0 - 0.43 * s, z: sz - 0.02 * s, color: sc });
            add({ bone: 'body', w: 0.1 * s, h: 0.08 * s, d: 0.02 * s, x: sx * 0.33 * s * g, y: y0 - 0.39 * s, z: sz - 0.07 * s, color: sc });
          }
          if (t.saddle.includes('vaquero') || t.saddle.includes('ranch') || t.saddle.includes('cutter')) {
            add({ bone: 'body', w: 0.04 * s, h: 0.04 * s, d: 0.04 * s, x: sx * 0.22 * s, y: y0 + 0.06 * s, z: sz - 0.15 * s, color: TACK_COL.brass }); // conchos
          }
        }
        // a coiled rope on the horn side of a working saddle
        if (t.saddle.includes('ranch') || t.saddle.includes('vaquero')) add({ bone: 'body', w: 0.05 * s, h: 0.16 * s, d: 0.16 * s, x: 0.3 * s * g, y: y0 + 0.02 * s, z: sz - 0.2 * s, color: TACK_COL.rope });
        // cinch round the belly
        add({ bone: 'barrel', w: 0.6 * s * g, h: 0.05 * s, d: 0.07 * s, y: -0.29 * s, z: sz - 0.18 * s, color: TACK_COL.canvas });
        for (const sx of [-1, 1]) add({ bone: 'barrel', w: 0.02 * s, h: 0.5 * s, d: 0.06 * s, x: sx * 0.3 * s * g, y: -0.04 * s, z: sz - 0.18 * s, color: TACK_COL.leatherDark });
        this.seatLift += (flat ? 0.08 : 0.09) * s;
      }
    }
    if (t.saddlebags && t.saddle && !t.saddle.includes('sawbuck')) {
      const big = t.saddlebags.includes('double') || t.saddlebags.includes('pannier');
      const col = t.saddlebags.includes('waxed') ? '#2f3a2c' : t.saddlebags.includes('tooled') ? TACK_COL.leatherLight : TACK_COL.leather;
      for (const sx of [-1, 1]) {
        add({ bone: 'body', w: 0.1 * s, h: (big ? 0.3 : 0.24) * s, d: (big ? 0.28 : 0.22) * s, x: sx * 0.33 * s * g, y: top - 0.1 * s, z: sz + 0.38 * s, color: col });
        add({ bone: 'body', w: 0.11 * s, h: 0.07 * s, d: (big ? 0.29 : 0.23) * s, x: sx * 0.334 * s * g, y: top - 0.01 * s, z: sz + 0.38 * s, color: TACK_COL.leatherDark }); // flap
        add({ bone: 'body', w: 0.115 * s, h: 0.03 * s, d: 0.04 * s, x: sx * 0.336 * s * g, y: top - 0.05 * s, z: sz + 0.38 * s, color: TACK_COL.brass }); // buckle
      }
      add({ bone: 'body', w: 0.5 * s, h: 0.1 * s, d: 0.12 * s, y: top + 0.05 * s, z: sz + 0.32 * s, color: '#7d6a4a' }); // bedroll
    }
    if (t.bridle) {
      const hl = d.headLen;
      const strap = t.bridle.includes('racing') ? '#2a2a2a' : TACK_COL.leatherDark;
      // crown piece behind the ears, cheek straps, noseband, browband, bit rings
      add({ bone: 'head', w: 0.29 * s * g, h: 0.03 * s, d: 0.04 * s, y: 0.13 * s, z: 0.05 * s, color: strap });
      add({ bone: 'head', w: 0.29 * s * g, h: 0.025 * s, d: 0.03 * s, y: 0.145 * s, z: -0.06 * s, color: t.bridle.includes('curb') ? TACK_COL.brass : strap });
      for (const sx of [-1, 1]) {
        add({ bone: 'head', w: 0.015 * s, h: 0.03 * s, d: hl * 0.75, x: sx * 0.142 * s * g, y: -0.06 * s, z: -hl * 0.45, color: strap });
        add({ bone: 'head', w: 0.025 * s, h: 0.05 * s, d: 0.05 * s, x: sx * 0.125 * s * g, y: -0.1 * s, z: -hl * 0.93, color: TACK_COL.steel });
        if (t.bridle.includes('blinkers')) add({ bone: 'head', w: 0.02 * s, h: 0.1 * s, d: 0.12 * s, x: sx * 0.16 * s * g, y: 0.06 * s, z: -0.17 * s, color: '#1a1a1a' });
      }
      add({ bone: 'head', w: 0.25 * s * g, h: 0.035 * s, d: 0.03 * s, y: 0.02 * s, z: -hl * 0.72, color: t.bridle.includes('bosal') ? TACK_COL.rope : strap });
      // reins: from the bit along the neck to the rider's hands at the withers
      for (const sx of [-1, 1]) {
        add({ bone: 'neck2', w: 0.012 * s, h: 0.02 * s, d: 0.02 * s, x: sx * 0.15 * s, y: d.neckLen * 0.9, z: -0.22 * s, color: strap });
        add({ bone: 'neck2', w: 0.012 * s, h: d.neckLen * 0.95, d: 0.02 * s, x: sx * 0.15 * s * g, y: d.neckLen * 0.45, z: -0.2 * s, rx: 0.12, color: strap });
        add({ bone: 'neck1', w: 0.012 * s, h: d.neckLen * 1.05, d: 0.02 * s, x: sx * 0.16 * s * g, y: d.neckLen * 0.5, z: -0.24 * s, rx: 0.15, color: strap });
      }
    }
  }

  // -------------------------------------------------------------------------------------------
  /** Non-indexed geometry: positions, normals, colours, skin index/weight (one bone per box). */
  private geometry(boxes: BoxOpts[]): THREE.BufferGeometry {
    const pos: number[] = [], nor: number[] = [], col: number[] = [], si: number[] = [];
    const tmpC = new THREE.Color();
    const s = this.dims.s;
    const v = new THREE.Vector3(), n = new THREE.Vector3();
    const local = new THREE.Matrix4(), full = new THREE.Matrix4(), nm = new THREE.Matrix3();
    const legPivotY = this.dims.pivots.map((p) => this.dims.bodyY + p[1]);
    for (const b of boxes) {
      const bi = this.boneIndex.get(b.bone)!;
      local.makeRotationX(b.rx ?? 0).setPosition(b.x ?? 0, b.y ?? 0, b.z ?? 0);
      full.multiplyMatrices(this.restMatrix.get(b.bone)!, local);
      nm.getNormalMatrix(full);
      const detail = b.part === 'tack' ? 0 : this.coat.detail(b.part);
      const fixed: RGB | null = b.color ? (tmpC.set(b.color), [tmpC.r, tmpC.g, tmpC.b]) : null;
      // six faces: normal axis, u axis, v axis (unit box corners in [-0.5, 0.5])
      const faces: [number[], number[], number[]][] = [
        [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
        [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
        [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
      ];
      const size = [b.w, b.h, b.d];
      for (const [fn, fu, fv] of faces) {
        const lu = Math.abs(fu[0]) * size[0] + Math.abs(fu[1]) * size[1] + Math.abs(fu[2]) * size[2];
        const lv = Math.abs(fv[0]) * size[0] + Math.abs(fv[1]) * size[1] + Math.abs(fv[2]) * size[2];
        const nu = detail ? Math.max(1, Math.min(10, Math.round((lu / s) * detail))) : 1;
        const nv = detail ? Math.max(1, Math.min(10, Math.round((lv / s) * detail))) : 1;
        n.set(fn[0], fn[1], fn[2]).applyMatrix3(nm).normalize();
        const faceKind = this.faceKind(b.part, fn);
        for (let iu = 0; iu < nu; iu++) for (let iv = 0; iv < nv; iv++) {
          const corner = (a: number, c: number) => {
            const uu = -0.5 + a / nu, vv = -0.5 + c / nv;
            v.set(
              (fn[0] * 0.5 + fu[0] * uu + fv[0] * vv) * size[0],
              (fn[1] * 0.5 + fu[1] * uu + fv[1] * vv) * size[1],
              (fn[2] * 0.5 + fu[2] * uu + fv[2] * vv) * size[2],
            ).applyMatrix4(full);
            return [v.x, v.y, v.z];
          };
          const c00 = corner(iu, iv), c10 = corner(iu + 1, iv), c11 = corner(iu + 1, iv + 1), c01 = corner(iu, iv + 1);
          let rgb: RGB;
          if (fixed) rgb = fixed;
          else {
            const cx = (c00[0] + c11[0]) / 2, cy = (c00[1] + c11[1]) / 2, cz = (c00[2] + c11[2]) / 2;
            // face-local u (across, 0 = horse's left) and v (along: 0 at the muzzle end, 1 at the poll) for the head
            const uu = (iu + 0.5) / nu, vv = (iv + 0.5) / nv;
            const isTop = fn[1] === 1;
            const leg = b.leg ?? -1;
            rgb = this.coat.color({
              part: b.part as Part, leg,
              x: cx / s, y: cy / s, z: cz / s, nx: n.x, ny: n.y, nz: n.z,
              u: isTop ? uu : fn[0] !== 0 ? (fn[0] > 0 ? 1 - uu * 0.3 : uu * 0.3) : uu,
              v: isTop ? 1 - vv : vv,
              face: faceKind,
              legFrac: leg >= 0 ? Math.max(0, cy / legPivotY[leg]!) : undefined,
            });
          }
          tmpC.setRGB(rgb[0], rgb[1], rgb[2], THREE.SRGBColorSpace);
          for (const c of [c00, c10, c11, c00, c11, c01]) {
            pos.push(c[0], c[1], c[2]); nor.push(n.x, n.y, n.z); col.push(tmpC.r, tmpC.g, tmpC.b); si.push(bi);
          }
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    const count = pos.length / 3;
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const idx = new Uint16Array(count * 4), w = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) { idx[i * 4] = si[i]!; w[i * 4] = 1; }
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(w, 4));
    this.triangles = count / 3;
    return geo;
  }

  private faceKind(part: Part | 'tack', fn: number[]): 'front' | 'side' | 'bottom' | 'back' | 'muzzle_front' | undefined {
    if (part === 'head') return fn[1] === 1 ? 'front' : fn[0] !== 0 ? 'side' : fn[1] === -1 ? 'bottom' : fn[2] === 1 ? 'back' : 'front';
    if (part === 'muzzle' || part === 'nostril') return fn[0] !== 0 ? 'side' : fn[1] === -1 ? 'bottom' : 'muzzle_front';
    return undefined;
  }

  // -------------------------------------------------------------------------------------------
  applyPose(p: HorsePose): void {
    const b = this.bones, d = this.dims;
    b.body.position.y = d.bodyY + p.bodyY;
    b.body.position.x = 0;
    b.body.rotation.set(p.bodyPitch, p.bodyYawTwist, p.bodyRoll);
    b.barrel.scale.set(p.breathe, p.breathe, 1);
    b.barrel.position.x = p.twitch;
    b.neck1.rotation.set(REST.neck1 + p.neck1Pitch, 0, p.neck1Yaw);
    b.neck2.rotation.set(REST.neck2 + p.neck2Pitch, 0, p.neck2Yaw);
    const h = b.head;
    h.rotation.order = 'YXZ';
    h.rotation.set(-0.9 - REST.neck1 - REST.neck2 + p.headPitch, p.headYaw, p.headRoll);
    b.jaw.rotation.x = -p.jaw;
    b.earL.rotation.order = 'YXZ'; b.earR.rotation.order = 'YXZ';
    b.earL.rotation.set(0.9 - p.earPitch[0], p.earYaw[0], -0.12);
    b.earR.rotation.set(0.9 - p.earPitch[1], p.earYaw[1], 0.12);
    const lid = 0.12 + 0.88 * p.blink;
    b.lidL.scale.y = lid; b.lidR.scale.y = lid;
    for (let k = 0; k < 4; k++) {
      const t = b[`tail${k + 1}` as BoneName];
      t.rotation.set(p.tailPitch[k]!, 0, p.tailYaw[k]!);
    }
    for (let i = 0; i < 4; i++) {
      const L = p.legs[i]!;
      b[`leg${i as 0}u`].rotation.set(L.upper, 0, L.spread);
      b[`leg${i as 0}l`].rotation.x = L.lower;
      b[`leg${i as 0}h`].rotation.x = L.hoof;
    }
  }

  /** Seat point in the root frame's parent (scene) coordinates, after updateMatrixWorld. */
  seatWorld(out: THREE.Vector3): THREE.Vector3 {
    this.sockets.seat.position.y = this.dims.seat[1] + this.seatLift;
    return this.sockets.seat.getWorldPosition(out);
  }

  dispose(): void {
    this.mesh.geometry.dispose();
  }
}

const materials = new Map<number, THREE.MeshPhongMaterial>();
function materialFor(specular: number): THREE.MeshPhongMaterial {
  const key = Math.round(specular * 100);
  let m = materials.get(key);
  if (!m) {
    const k = Math.min(1, specular);
    m = new THREE.MeshPhongMaterial({
      vertexColors: true, flatShading: true,
      shininess: 12 + 60 * k, specular: new THREE.Color(0.06 + 0.5 * k, 0.06 + 0.5 * k, 0.06 + 0.45 * k),
    });
    materials.set(key, m);
  }
  return m;
}

export const LEG_NAMES = LEGS;
export { DEG };
