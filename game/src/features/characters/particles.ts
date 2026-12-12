/**
 * Toy-violence particles, one draw call: paint chips (little cubes in the colour of what was hit) that
 * bounce on the ground, and puffs (a small dusty-red puff on a hit, a tan dust puff where a body lands).
 * Never blood: chips are paint, puffs are dust.
 */
import * as THREE from 'three';
import { Rng } from '@rules/core';

const CAP = 640;

interface Part {
  alive: boolean;
  kind: 0 | 1; // 0 chip, 1 puff
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  rx: number; ry: number; rz: number; wr: number;
  size: number; grow: number;
  life: number; age: number;
  resting: boolean;
  col: THREE.Color;
}

export class Particles {
  readonly mesh: THREE.InstancedMesh;
  private parts: Part[] = [];
  private next = 0;
  private rng = new Rng(0xc41b5);
  private m = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  private p = new THREE.Vector3();
  private s = new THREE.Vector3();
  private c = new THREE.Color();
  live = 0;

  constructor() {
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    this.mesh = new THREE.InstancedMesh(geo, mat, CAP);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.name = 'figure_particles';
    this.mesh.setColorAt(0, this.c.set(1, 1, 1));
    for (let i = 0; i < CAP; i++) this.parts.push({ alive: false, kind: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wr: 0, size: 0, grow: 0, life: 0, age: 0, resting: false, col: new THREE.Color() });
  }

  private take(): number {
    for (let k = 0; k < CAP; k++) {
      const i = (this.next + k) % CAP;
      if (!this.parts[i]!.alive) { this.next = (i + 1) % CAP; return i; }
    }
    const i = this.next; this.next = (i + 1) % CAP; return i;
  }

  /** Paint chips flying back toward the shooter, plus a small dusty-red puff. World coordinates. */
  hit(x: number, y: number, z: number, dir: THREE.Vector3, color: THREE.Color, strength: number): void {
    const r = this.rng;
    const n = Math.round(5 + 7 * strength);
    for (let k = 0; k < n; k++) {
      const i = this.take(), p = this.parts[i]!;
      const sp = r.range(1.2, 3.2) * (0.7 + strength * 0.6);
      p.alive = true; p.kind = 0; p.x = x; p.y = y; p.z = z;
      p.vx = -dir.x * sp + r.range(-1.3, 1.3); p.vy = r.range(0.8, 2.8); p.vz = -dir.z * sp + r.range(-1.3, 1.3);
      p.rx = r.range(0, 6); p.ry = r.range(0, 6); p.rz = r.range(0, 6); p.wr = r.range(6, 18);
      p.size = r.range(0.018, 0.04); p.grow = 0; p.life = r.range(1.6, 2.6); p.age = 0; p.resting = false;
      // chips are the clothing colour, a few a shade lighter (the paint under the paint)
      p.col.copy(color).multiplyScalar(r.chance(0.3) ? 1.25 : r.range(0.85, 1.0));
    }
    this.puff(x, y, z, new THREE.Color('#7a3b30'), 2 + Math.round(strength * 2), 0.07, 0.35, -dir.x * 0.6, -dir.z * 0.6);
  }

  /** Dust puff where something lands. */
  dust(x: number, y: number, z: number, strength: number): void {
    this.puff(x, y + 0.05, z, new THREE.Color('#b49a74'), 4 + Math.round(strength * 5), 0.12 + strength * 0.06, 0.7, 0, 0);
  }

  private puff(x: number, y: number, z: number, color: THREE.Color, n: number, size: number, life: number, vx: number, vz: number): void {
    const r = this.rng;
    for (let k = 0; k < n; k++) {
      const i = this.take(), p = this.parts[i]!;
      p.alive = true; p.kind = 1; p.x = x + r.range(-0.08, 0.08); p.y = y + r.range(-0.05, 0.08); p.z = z + r.range(-0.08, 0.08);
      p.vx = vx + r.range(-0.5, 0.5); p.vy = r.range(0.2, 0.7); p.vz = vz + r.range(-0.5, 0.5);
      p.rx = r.range(0, 6); p.ry = r.range(0, 6); p.rz = r.range(0, 6); p.wr = r.range(1, 3);
      p.size = size * r.range(0.6, 1.1); p.grow = 1.8; p.life = life * r.range(0.7, 1.2); p.age = 0; p.resting = false;
      p.col.copy(color).multiplyScalar(r.range(0.9, 1.1));
    }
  }

  /** Advance and write instance matrices (origin-relative). */
  update(dt: number, origin: { x: number; z: number }, ground: (x: number, z: number) => number): void {
    let n = 0;
    for (let i = 0; i < CAP; i++) {
      const p = this.parts[i]!;
      if (!p.alive) continue;
      p.age += dt;
      if (p.age >= p.life) { p.alive = false; continue; }
      if (p.kind === 0) {
        if (!p.resting) {
          p.vy -= 9.81 * dt;
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
          p.rx += p.wr * dt; p.ry += p.wr * 0.7 * dt;
          const g = ground(p.x, p.z) + p.size * 0.5;
          if (p.y < g) {
            p.y = g;
            if (Math.abs(p.vy) < 0.8) { p.resting = true; p.rx = Math.round(p.rx / (Math.PI / 2)) * Math.PI / 2; p.ry = 0; p.rz = Math.round(p.rz / (Math.PI / 2)) * Math.PI / 2; }
            else { p.vy = -p.vy * 0.35; p.vx *= 0.5; p.vz *= 0.5; p.wr *= 0.5; }
          }
        }
      } else {
        p.vy *= Math.exp(-2.5 * dt); p.vx *= Math.exp(-3 * dt); p.vz *= Math.exp(-3 * dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        p.rx += p.wr * dt;
      }
      const k = p.age / p.life;
      // chips shrink away at the end of their life; puffs swell then shrink to nothing
      const scale = p.kind === 0 ? p.size * (k > 0.8 ? (1 - k) / 0.2 : 1) : p.size * (1 + p.grow * Math.sqrt(k)) * (1 - k * k);
      this.p.set(p.x - origin.x, p.y, p.z - origin.z);
      this.q.setFromEuler(this.e.set(p.rx, p.ry, p.rz));
      this.s.setScalar(Math.max(1e-4, scale));
      this.m.compose(this.p, this.q, this.s);
      this.mesh.setColorAt(n, p.col);
      this.mesh.setMatrixAt(n, this.m);
      n++;
    }
    this.mesh.count = n;
    this.live = n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.mesh.visible = n > 0;
  }
}
