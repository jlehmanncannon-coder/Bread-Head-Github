/**
 * Range targets that react: bottles shatter, cans jump off the fence, the gong rings and swings,
 * plates fall, the dummy's hat flies off and its limbs swing, paper flutters.
 *
 * Models come from the kit's range props (@kit/areas/props). Each shootable part gets its own oriented
 * box collider (tag 'target', the part's material, data { target, part }), so projectiles report
 * exactly which part they struck. Reactions are cosmetic springs and simple ballistic tumbles; what
 * the bullet does (stop, pass through, ricochet) is decided by the ballistics rules.
 */
import * as THREE from 'three';
import type RAPIER from '@dimforge/rapier3d-compat';
import type { Game } from '../../../game/game';
import { placeModel, type Placed, type PlaceableModel } from '../../../game/place';
import type { Vec3 } from '../../../sim/math';
import type { Effects } from '../fx/effects';

export interface PartMeta { material?: string; breakable?: boolean; mass_kg?: number; on_hit?: string }

interface PartState {
  name: string;
  obj: THREE.Object3D;
  meta: PartMeta;
  collider: RAPIER.Collider | null;
  rest: { pos: THREE.Vector3; rot: THREE.Euler };
  parent: THREE.Object3D;
  /** Reaction state. */
  mode: 'idle' | 'gone' | 'tumble' | 'fallen' | 'swing';
  vel: THREE.Vector3;
  spin: THREE.Vector3;
  /** Angular spring (swing/spin/flutter): angle, velocity per axis. */
  ang: THREE.Vector3;
  angVel: THREE.Vector3;
  t: number;
  /** For colliders: centre and size in part-local space. */
  box: THREE.Box3;
}

export interface Target {
  key: string;
  entryId: string;
  placed: Placed;
  parts: Map<string, PartState>;
  /** Hit points on the face (bullseye, silhouette) in target-local coordinates, for grouping. */
  marks: { x: number; y: number; t: number }[];
  hits: number;
  /** Dummy hit zones: part -> zone. */
  zones: Record<string, string>;
}

export interface TargetHitInfo {
  target: string;
  part: string | null;
  zone: string | null;
  reaction: string;
}

const _v = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();
const _box = new THREE.Box3();

export interface KitPropEntry { id: string; build(options?: Record<string, unknown>, seed?: number): PlaceableModel }

export class RangeTargets {
  readonly targets = new Map<string, Target>();
  /** handle -> [target key, part name] */
  private byCollider = new Map<number, [string, string | null]>();
  /** Sound hook (gong ring, glass, can ping), set by the feature. */
  onReact: ((kind: string, point: Vec3, energy: number) => void) | null = null;

  constructor(private readonly game: Game, private readonly fx: Effects) {}

  add(entry: KitPropEntry, options: Record<string, unknown>, at: { x: number; z: number; y?: number }, yaw: number, key: string, seed = 1): Target {
    const model = entry.build(options, seed);
    const placed = placeModel(this.game, model, at, yaw, { meta: { data: { target: key } } });
    const t: Target = { key, entryId: entry.id, placed, parts: new Map(), marks: [], hits: 0, zones: (model.meta.hit_zones as Record<string, string>) ?? {} };
    for (const c of placed.colliders) this.byCollider.set(c.handle, [key, null]);
    const names = (model.meta.shootable_parts as string[] | undefined) ?? [];
    const pm = (model.meta.part_meta as Record<string, PartMeta> | undefined) ?? {};
    this.game.worldRoot.updateMatrixWorld(true);
    for (const name of names) {
      const obj = model.parts[name];
      if (!obj) continue;
      const ps: PartState = {
        name, obj, meta: pm[name] ?? {}, collider: null,
        rest: { pos: obj.position.clone(), rot: obj.rotation.clone() }, parent: obj.parent!,
        mode: 'idle', vel: new THREE.Vector3(), spin: new THREE.Vector3(), ang: new THREE.Vector3(), angVel: new THREE.Vector3(), t: 0,
        box: partLocalBox(obj, model.parts),
      };
      t.parts.set(name, ps);
      this.makeCollider(t, ps);
    }
    this.targets.set(key, t);
    return t;
  }

  /** Oriented box collider matching the part's own meshes (child parts excluded). */
  private makeCollider(t: Target, ps: PartState): void {
    if (ps.collider) this.removeCollider(ps);
    if (ps.box.isEmpty()) return;
    const ph = this.game.physics;
    this.game.worldRoot.updateMatrixWorld(true);
    ps.obj.updateWorldMatrix(true, false);
    const c = ps.box.getCenter(new THREE.Vector3());
    const s = ps.box.getSize(new THREE.Vector3());
    // world position (scene space -> world metres: add the origin back)
    _v.copy(c).applyMatrix4(ps.obj.matrixWorld);
    ps.obj.getWorldQuaternion(_q);
    const scl = ps.obj.getWorldScale(new THREE.Vector3());
    const R = ph.R;
    const desc = R.ColliderDesc.cuboid(Math.max(0.01, (s.x * scl.x) / 2), Math.max(0.01, (s.y * scl.y) / 2), Math.max(0.01, (s.z * scl.z) / 2))
      .setTranslation(_v.x, _v.y, _v.z)
      .setRotation({ x: _q.x, y: _q.y, z: _q.z, w: _q.w });
    const col = ph.world.createCollider(desc);
    ph.setMeta(col, { tag: 'target', material: ps.meta.material ?? 'wood', data: { target: t.key, part: ps.name, thickness_m: Math.min(s.x, s.y, s.z) } });
    ps.collider = col;
    this.byCollider.set(col.handle, [t.key, ps.name]);
  }

  private removeCollider(ps: PartState): void {
    if (!ps.collider) return;
    this.byCollider.delete(ps.collider.handle);
    this.game.physics.removeCollider(ps.collider);
    ps.collider = null;
  }

  /** Which target and part a collider belongs to, or null. */
  lookup(handle: number): [string, string | null] | null { return this.byCollider.get(handle) ?? null; }

  /**
   * A projectile struck a target collider. `point` world, `dir` unit travel, energy J.
   * Plays the reaction and returns what was struck.
   */
  hit(handle: number, point: Vec3, dir: Vec3, _normal: Vec3, energyJ: number): TargetHitInfo | null {
    const look = this.byCollider.get(handle);
    if (!look) return null;
    const t = this.targets.get(look[0])!;
    t.hits++;
    // face marks (bullseye and paper): in the target's local frame (x right, y up from its origin)
    if (!look[1] || look[1] === 'sheet') {
      const o = t.placed.model.root;
      o.updateWorldMatrix(true, false);
      _v.set(point.x - this.game.origin.x, point.y, point.z - this.game.origin.z);
      _m.copy(o.matrixWorld).invert();
      _v.applyMatrix4(_m);
      t.marks.push({ x: _v.x, y: _v.y, t: performance.now() });
      if (t.marks.length > 200) t.marks.shift();
    }
    const ps = look[1] ? t.parts.get(look[1]) : null;
    const zone = ps ? t.zones[ps.name] ?? null : null;
    if (!ps) return { target: t.key, part: null, zone: null, reaction: 'mark' };
    const reaction = ps.meta.on_hit ?? 'none';
    const imp = Math.min(3, Math.sqrt(energyJ) / 25);
    switch (reaction) {
      case 'shatter':
        ps.obj.visible = false;
        ps.mode = 'gone';
        this.removeCollider(ps);
        this.fx.shatter(point, dir);
        this.onReact?.('glass', point, energyJ);
        break;
      case 'knock_off': {
        ps.mode = 'tumble';
        ps.t = 0;
        t.placed.model.root.attach(ps.obj); // tumble in the model's frame, whatever it hung from
        this.toWorldDir(t, dir, _v);
        ps.vel.set(_v.x * 2.5 * imp, 2.5 + 2 * imp, _v.z * 2.5 * imp);
        ps.spin.set((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 20);
        this.removeCollider(ps);
        this.onReact?.(ps.meta.material === 'metal' ? 'can' : 'hat', point, energyJ);
        break;
      }
      case 'swing':
      case 'spin':
      case 'flutter': {
        ps.mode = 'swing';
        // push about the part's local X (forward/back) and a little about Z, by side of the hit
        this.toWorldDir(t, dir, _v);
        const k = reaction === 'swing' ? 1 : reaction === 'flutter' ? 1.6 : 0.5;
        ps.angVel.x += -_v.z * 2.4 * imp * k * Math.sign(ps.obj.position.y || 1);
        ps.angVel.z += _v.x * 1.2 * imp * k;
        ps.angVel.y += (Math.random() - 0.5) * imp * (reaction === 'spin' ? 2 : 0.3);
        if (ps.name === 'gong') this.onReact?.('gong', point, energyJ);
        else this.onReact?.(ps.meta.material ?? 'straw', point, energyJ);
        break;
      }
      case 'fall':
        if (ps.mode !== 'fallen') {
          ps.mode = 'fallen';
          ps.t = 0;
          this.removeCollider(ps);
          this.onReact?.('plate', point, energyJ);
        }
        break;
      default:
        this.onReact?.(ps.meta.material ?? 'wood', point, energyJ);
    }
    return { target: t.key, part: ps.name, zone, reaction };
  }

  /** Direction from world into the target model's local frame (yaw only). */
  private toWorldDir(t: Target, dir: Vec3, out: THREE.Vector3): THREE.Vector3 {
    const c = Math.cos(-t.placed.yaw), s = Math.sin(-t.placed.yaw);
    return out.set(dir.x * c + dir.z * s, dir.y, -dir.x * s + dir.z * c);
  }

  /** Animate reactions (world time). */
  update(dt: number): void {
    for (const t of this.targets.values()) {
      for (const ps of t.parts.values()) {
        if (ps.mode === 'tumble') {
          ps.t += dt;
          ps.vel.y -= 9.81 * dt;
          ps.obj.position.addScaledVector(ps.vel, dt);
          ps.obj.rotation.x += ps.spin.x * dt; ps.obj.rotation.y += ps.spin.y * dt; ps.obj.rotation.z += ps.spin.z * dt;
          // ground is about the model origin's height (y = 0) in model space for top-level parts
          const floor = 0.04;
          if (ps.obj.position.y < floor) {
            ps.obj.position.y = floor;
            if (ps.vel.y < -1) { ps.vel.y *= -0.3; ps.vel.x *= 0.5; ps.vel.z *= 0.5; ps.spin.multiplyScalar(0.5); } else { ps.vel.set(0, 0, 0); ps.spin.set(0, 0, 0); }
          }
          if (ps.t > 20) ps.mode = 'gone';
        } else if (ps.mode === 'fallen') {
          ps.t += dt;
          const k = Math.min(1, ps.t / 0.22);
          ps.obj.rotation.x = ps.rest.rot.x + 1.45 * k * k;
        } else if (ps.mode === 'swing') {
          // damped pendulum per axis (gong rings long, straw limbs settle fast)
          const w = ps.name === 'gong' ? 4.2 : 7.5, damp = ps.name === 'gong' ? 0.35 : 3.2;
          for (const ax of ['x', 'y', 'z'] as const) {
            ps.angVel[ax] += (-w * w * ps.ang[ax] - damp * ps.angVel[ax]) * dt;
            ps.ang[ax] += ps.angVel[ax] * dt;
          }
          ps.obj.rotation.set(ps.rest.rot.x + ps.ang.x, ps.rest.rot.y + ps.ang.y, ps.rest.rot.z + ps.ang.z);
          if (ps.ang.lengthSq() + ps.angVel.lengthSq() * 0.01 < 1e-7) { ps.mode = 'idle'; ps.obj.rotation.copy(ps.rest.rot); }
        }
      }
    }
  }

  /** Put every target back (bottles, cans, plates, hats) and clear marks. */
  reset(): void {
    for (const t of this.targets.values()) {
      t.marks.length = 0;
      t.hits = 0;
      for (const ps of t.parts.values()) {
        ps.obj.visible = true;
        if (ps.obj.parent !== ps.parent) ps.parent.add(ps.obj);
        ps.obj.position.copy(ps.rest.pos);
        ps.obj.rotation.copy(ps.rest.rot);
        ps.mode = 'idle';
        ps.vel.set(0, 0, 0); ps.spin.set(0, 0, 0); ps.ang.set(0, 0, 0); ps.angVel.set(0, 0, 0);
        if (!ps.collider) this.makeCollider(t, ps);
      }
    }
  }

  /** World position of a target's named anchor (or its origin + height). */
  aimPoint(key: string, anchor = 'centre'): Vec3 | null {
    const t = this.targets.get(key);
    if (!t) return null;
    const a = t.placed.anchorWorld(anchor);
    if (a) return a;
    const ps = t.parts.get(anchor);
    if (ps) {
      this.game.worldRoot.updateMatrixWorld(true);
      ps.obj.updateWorldMatrix(true, false);
      ps.box.getCenter(_v).applyMatrix4(ps.obj.matrixWorld);
      return { x: _v.x + this.game.origin.x, y: _v.y, z: _v.z + this.game.origin.z };
    }
    return { x: t.placed.pos.x, y: t.placed.pos.y + 1.2, z: t.placed.pos.z };
  }
}

/** Bounding box of a part's own meshes in the part's local space, skipping nested parts. */
function partLocalBox(part: THREE.Object3D, parts: Record<string, THREE.Object3D>): THREE.Box3 {
  const nested = new Set(Object.values(parts).filter((p) => p !== part));
  const box = new THREE.Box3();
  part.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(part.matrixWorld).invert();
  const visit = (o: THREE.Object3D) => {
    if (o !== part && nested.has(o)) return;
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry) {
      mesh.geometry.computeBoundingBox();
      _box.copy(mesh.geometry.boundingBox!).applyMatrix4(_m.multiplyMatrices(inv, mesh.matrixWorld));
      box.union(_box);
    }
    for (const c of o.children) visit(c);
  };
  visit(part);
  return box;
}

