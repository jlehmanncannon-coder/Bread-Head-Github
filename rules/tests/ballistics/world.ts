/** A small WorldQuery for tests: oriented-box colliders, capsules (ropes), figure rigs, an optional ground plane. */
import type { Vec3 } from '../../src/core';
import {
  BoxRigHitTester,
  localBox,
  makeSegmentHitResult,
  segmentVsCapsule,
  segmentVsObb,
  sortHits,
  type FigureRig,
  type NearFigure,
  type OrientedBox,
  type SweepQuery,
  type WorldHit,
  type WorldQuery,
} from '../../src/ballistics';

export interface TestCollider {
  id: number;
  box?: OrientedBox;
  capsule?: { p0: Vec3; p1: Vec3; r: number };
  material: string;
  /** > 0 for thin colliders; 0 for volumes (exit is computed from the box). */
  thicknessM: number;
  blockHp?: number;
}

const tmp = makeSegmentHitResult();

export class TestWorld implements WorldQuery {
  colliders: TestCollider[] = [];
  rigs: FigureRig[] = [];
  ground: { y: number; material: string } | null = null;
  figurePoints: NearFigure[] = [];
  sweeps = 0;
  private tester = new BoxRigHitTester();

  /** An axis-aligned wall perpendicular to X at x = x0 (front face), thickness t, big in Y and Z. */
  wallX(id: number, x0: number, t: number, material: string, thin = true, size = 20, blockHp?: number): TestCollider {
    const c: TestCollider = {
      id,
      box: localBox({ x: x0 + t / 2, y: -size / 2, z: 0 }, 0, { x: 0, y: size / 2, z: 0 }, { x: t, y: size, z: size }),
      material,
      thicknessM: thin ? t : 0,
      blockHp,
    };
    this.colliders.push(c);
    return c;
  }

  sweep(q: SweepQuery, out: WorldHit[]): number {
    this.sweeps++;
    let n = 0;
    for (const c of this.colliders) {
      if (n >= out.length) break;
      const ok = c.box
        ? segmentVsObb(q.ax, q.ay, q.az, q.dx, q.dy, q.dz, q.length, c.box, tmp)
        : segmentVsCapsule(q.ax, q.ay, q.az, q.dx, q.dy, q.dz, q.length, c.capsule!.p0, c.capsule!.p1, c.capsule!.r, tmp);
      if (!ok) continue;
      const h = out[n++]!;
      h.distance = tmp.t;
      h.px = q.ax + q.dx * tmp.t;
      h.py = q.ay + q.dy * tmp.t;
      h.pz = q.az + q.dz * tmp.t;
      h.nx = tmp.nx;
      h.ny = tmp.ny;
      h.nz = tmp.nz;
      h.material = c.material;
      h.thicknessM = c.thicknessM;
      h.colliderId = c.id;
      h.targetId = -1;
      h.zone = null;
      h.blockHp = c.blockHp ?? -1;
    }
    for (const rig of this.rigs) {
      if (rig.targetId === q.ownerId || n >= out.length) continue;
      n += this.tester.sweepRig(rig, q.ax, q.ay, q.az, q.dx, q.dy, q.dz, q.length, out, n);
    }
    if (this.ground && n < out.length && q.ay > this.ground.y && q.by <= this.ground.y) {
      const t = ((q.ay - this.ground.y) / (q.ay - q.by)) * q.length;
      const h = out[n++]!;
      h.distance = t;
      h.px = q.ax + q.dx * t;
      h.py = this.ground.y;
      h.pz = q.az + q.dz * t;
      h.nx = 0;
      h.ny = 1;
      h.nz = 0;
      h.material = this.ground.material;
      h.thicknessM = 0;
      h.colliderId = 999999;
      h.targetId = -1;
      h.zone = null;
      h.blockHp = -1;
    }
    sortHits(out, n);
    return n;
  }

  volumeExit(px: number, py: number, pz: number, dx: number, dy: number, dz: number, maxM: number, colliderId: number): number {
    const c = this.colliders.find((k) => k.id === colliderId);
    if (!c?.box) return -1;
    // Cast backwards from maxM ahead to find the far face.
    const sx = px + dx * maxM;
    const sy = py + dy * maxM;
    const sz = pz + dz * maxM;
    if (!segmentVsObb(sx, sy, sz, -dx, -dy, -dz, maxM, c.box, tmp)) return -1;
    if (tmp.t <= 0) return -1; // still inside after maxM
    return maxM - tmp.t;
  }

  figuresNear(ax: number, ay: number, az: number, bx: number, by: number, bz: number, radius: number, out: NearFigure[]): number {
    let n = 0;
    for (const f of this.figurePoints) {
      if (n >= out.length) break;
      // Coarse: anything within radius + segment length of a.
      const reach = radius + Math.hypot(bx - ax, by - ay, bz - az);
      if (Math.hypot(f.x - ax, f.y - ay, f.z - az) <= reach) {
        const o = out[n++]!;
        o.id = f.id;
        o.x = f.x;
        o.y = f.y;
        o.z = f.z;
        o.isPlayer = f.isPlayer;
      }
    }
    return n;
  }
}
