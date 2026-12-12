/**
 * Settlements in the world: plans arrive (from the planning worker), the far silhouettes go up at
 * once, and kit models stream in by distance, cell by cell, inside a per-frame time budget.
 *
 * Levels per 80 m cell (distance from the camera to the cell centre):
 *   far   (beyond MID)  the global silhouette mesh and lit windows (one draw call each, whole map)
 *   mid   (MID)         the cell's buildings as kit models merged into one mesh per material
 *   near  (NEAR)        plus street furniture (merged), colliders with tags and materials
 * Enterable buildings are built with their furnished interior in both mid and near (doors open,
 * door colliders left out), so the door is always walkable.
 */
import * as THREE from 'three';
import type RAPIER from '@dimforge/rapier3d-compat';
import { ModelBuilder, PartBuilder, PAL, kitMaterial, type KitCollider, type KitModel } from '@kit/core';
import type { Game } from '../../game/game';
import { daylight } from '../../sim/dayNight';
import { Catalog } from './catalog';
import { FarLod } from './far';
import { collectMeshes, disposeTree, mergeItems, type MergeItem } from './merge';
import { buildStreetMesh, railStrips } from './streets';
import { toWorld } from './geom';
import { furnish } from './furnish';
import type { BuildingPlan, PropPlan, SettlementPlan } from './types';

export interface StreamConfig { cell: number; near: number; mid: number; cityNear: number; cityMid: number; budgetMs: number; streets: number }
export const DEFAULT_CONFIG: StreamConfig = { cell: 80, near: 170, mid: 650, cityNear: 130, cityMid: 340, budgetMs: 7, streets: 1400 };

interface PlacedCollider { center: { x: number; y: number; z: number }; size: { x: number; y: number; z: number }; yaw: number; tag: string; material?: string; building: string }

interface Cell {
  index: number;
  key: string;
  plan: SettlementPlan;
  ox: number; oz: number;
  buildings: BuildingPlan[];
  props: PropPlan[];
  level: 0 | 1 | 2;
  shell: THREE.Group | null;
  detail: THREE.Group | null;
  colliders: RAPIER.Collider[];
  bColliders: PlacedCollider[];
  pColliders: PlacedCollider[];
  job: Job | null;
  shellLit: boolean;
  tris: number;
  chimneys: { x: number; y: number; z: number }[];
}

interface Job { cell: Cell; kind: 'shell' | 'detail'; steps: (() => void)[]; i: number; items: MergeItem[]; colliders: PlacedCollider[]; lit: boolean; started: number }

export class SettlementsRuntime {
  readonly group = new THREE.Group();
  readonly far = new FarLod();
  readonly plans = new Map<string, SettlementPlan>();
  readonly cells = new Map<string, Cell>();
  readonly byPlan = new Map<string, Cell[]>();
  readonly streets = new Map<string, THREE.Mesh>();
  readonly catalog = new Catalog();
  readonly cfg: StreamConfig;
  private jobs: Job[] = [];
  private nextIndex = 0;
  private night = 0;
  stats = { furniture: 0, buildMsLastFrame: 0, jobsDone: 0, kitBuilds: 0, shellTris: 0, detailTris: 0, cellsMid: 0, cellsNear: 0, colliders: 0, maxFrameMs: 0 };

  constructor(readonly game: Game, cfg: Partial<StreamConfig> = {}) {
    this.cfg = { ...DEFAULT_CONFIG, ...cfg };
    this.group.name = 'settlements';
    this.group.add(this.far.group);
  }

  /** A plan arrived: register its cells and silhouettes. */
  addPlan(plan: SettlementPlan): void {
    if (this.plans.has(plan.id)) return;
    this.plans.set(plan.id, plan);
    const list: Cell[] = [];
    const C = this.cfg.cell;
    const cellFor = (x: number, z: number): Cell => {
      const ix = Math.floor(x / C), iz = Math.floor(z / C);
      const key = `${plan.id}:${ix}:${iz}`;
      let c = this.cells.get(key);
      if (!c) {
        c = { index: this.nextIndex++, key, plan, ox: (ix + 0.5) * C, oz: (iz + 0.5) * C, buildings: [], props: [], level: 0, shell: null, detail: null, colliders: [], bColliders: [], pColliders: [], job: null, shellLit: false, tris: 0, chimneys: [] };
        this.cells.set(key, c);
        list.push(c);
      }
      return c;
    };
    const cellOf = new Map<BuildingPlan, Cell>();
    for (const b of plan.buildings) { const c = cellFor(b.x, b.z); c.buildings.push(b); cellOf.set(b, c); }
    for (const p of plan.props) cellFor(p.x, p.z).props.push(p);
    this.byPlan.set(plan.id, list);
    this.far.setSettlement(plan, (b) => cellOf.get(b)!.index);
  }

  get pending(): number { return this.jobs.length; }

  private isCity(plan: SettlementPlan): boolean { return plan.shape === 'city'; }

  /** Per frame: choose levels, queue jobs, run jobs inside the budget. */
  update(camX: number, camZ: number, camY: number): void {
    const t0 = performance.now();
    this.far.flush();
    const night = this.computeNight();
    this.night = night;
    this.far.setNight(night);
    const surfaceActive = !!(kitMaterial() as THREE.Material & { userData: { kitSurface?: string } }).userData?.kitSurface;
    const wantLit = !surfaceActive && night > 0.5;
    const agl = Math.max(0, camY - this.game.terrain.height(camX, camZ));

    for (const plan of this.plans.values()) {
      const city = this.isCity(plan);
      const near = city ? this.cfg.cityNear : this.cfg.near;
      // from high up, the mid ring widens a little (rooftop and aerial views)
      const mid = (city ? this.cfg.cityMid : this.cfg.mid) + Math.min(250, agl * 1.5);
      const dPlan = Math.hypot(plan.centre[0] - camX, plan.centre[1] - camZ) - plan.radius;
      // streets
      const st = this.streets.get(plan.id);
      if (dPlan < this.cfg.streets && !st) this.buildStreets(plan);
      else if (dPlan > this.cfg.streets + 400 && st) { this.group.remove(st); st.geometry.dispose(); this.streets.delete(plan.id); }
      if (dPlan > mid + 200 && !this.byPlan.get(plan.id)!.some((c) => c.level > 0 || c.job)) continue;
      for (const c of this.byPlan.get(plan.id)!) {
        const d = Math.hypot(c.ox - camX, c.oz - camZ);
        const want: 0 | 1 | 2 = d < near ? 2 : d < mid ? 1 : 0;
        const keep: 0 | 1 | 2 = d < near + 40 ? 2 : d < mid + 80 ? 1 : 0;
        // upgrade
        if (want >= 1 && !c.shell && !c.job) this.queue(c, 'shell', wantLit);
        else if (want >= 1 && c.shell && c.shellLit !== wantLit && !c.job && !surfaceActive) this.queue(c, 'shell', wantLit);
        if (want === 2 && c.shell && !c.detail && !c.job) this.queue(c, 'detail', wantLit);
        // downgrade
        if (keep < 2 && c.detail) this.dropDetail(c);
        if (keep < 1 && c.shell) this.dropShell(c);
        if (keep < 1 && c.job) { this.cancel(c); }
        c.level = c.detail ? 2 : c.shell ? 1 : 0;
      }
    }
    // run jobs nearest first
    if (this.jobs.length) {
      this.jobs.sort((a, b) => Math.hypot(a.cell.ox - camX, a.cell.oz - camZ) - (a.kind === 'detail' ? 30 : 0) - (Math.hypot(b.cell.ox - camX, b.cell.oz - camZ) - (b.kind === 'detail' ? 30 : 0)));
      const budget = this.cfg.budgetMs;
      while (this.jobs.length && performance.now() - t0 < budget) {
        const job = this.jobs[0]!;
        if (job.i < job.steps.length) job.steps[job.i++]!();
        else { this.jobs.shift(); this.finishJob(job); }
      }
    }
    this.stats.buildMsLastFrame = performance.now() - t0;
    this.stats.maxFrameMs = Math.max(this.stats.maxFrameMs * 0.98, this.stats.buildMsLastFrame);
  }

  computeNight(): number {
    return 1 - daylight(this.game.clock.hours);
  }

  // ------------------------------------------------------------------ jobs

  private queue(c: Cell, kind: 'shell' | 'detail', lit: boolean): void {
    const job: Job = { cell: c, kind, steps: [], i: 0, items: [], colliders: [], lit, started: performance.now() };
    if (kind === 'shell') {
      for (const b of c.buildings) job.steps.push(() => this.buildBuilding(job, b));
      job.steps.push(() => this.buildFoundations(job));
    } else {
      // props in small batches
      const props = c.props.slice();
      for (let i = 0; i < props.length; i += 6) { const batch = props.slice(i, i + 6); job.steps.push(() => { for (const p of batch) this.buildProp(job, p); }); }
    }
    c.job = job;
    this.jobs.push(job);
  }

  private cancel(c: Cell): void {
    if (!c.job) return;
    this.jobs = this.jobs.filter((j) => j !== c.job);
    c.job = null;
  }

  private place(model: KitModel, x: number, y: number, z: number, yaw: number, c: Cell): void {
    model.root.position.set(x - c.ox, y, z - c.oz);
    model.root.rotation.set(0, yaw, 0);
  }

  private buildBuilding(job: Job, b: BuildingPlan): void {
    const c = job.cell;
    const model = this.catalog.building(b, { interior: b.interior, lit: job.lit });
    if (b.interior) {
      openDoors(model);
      // the trade's furniture from the interior kit
      const f = furnish(model, b.kind, b.seed, this.catalog);
      this.stats.furniture += f.placed;
      for (const fm of f.models) {
        model.root.add(fm.root);
        const fy = fm.root.rotation.y, c = Math.cos(fy), s = Math.sin(fy);
        for (const col of fm.colliders) {
          const [cx, cy, cz] = col.center;
          const local: KitCollider = { ...col, center: [fm.root.position.x + cx * c + cz * s, fm.root.position.y + cy, fm.root.position.z - cx * s + cz * c], rotY: fy + (col.rotY ?? 0) };
          job.colliders.push(placeCollider(local, b.x, b.y, b.z, b.yaw, fm, b.id));
        }
      }
    }
    const yawFix = typeof b.options._yaw === 'number' ? b.options._yaw : 0;
    this.place(model, b.x, b.y, b.z, b.yaw + yawFix, c);
    const sc = typeof b.options._scale === 'number' ? b.options._scale : 1;
    if (sc !== 1) model.root.scale.setScalar(sc);
    collectMeshes(model.root, job.items);
    for (const col of model.colliders) {
      if (b.interior && col.tag === 'door') continue;
      const scaled: KitCollider = sc === 1 ? col : { ...col, center: [col.center[0] * sc, col.center[1] * sc, col.center[2] * sc], size: [col.size[0] * sc, col.size[1] * sc, col.size[2] * sc] };
      job.colliders.push(placeCollider(scaled, b.x, b.y, b.z, b.yaw + yawFix, model, b.id));
    }
    // real chimney anchors for the ambient programmer
    for (const [name, a] of Object.entries(model.anchors)) {
      if (!/smoke/.test(name)) continue;
      a.updateMatrixWorld(true);
      const p = new THREE.Vector3().setFromMatrixPosition(a.matrixWorld);
      c.chimneys.push({ x: p.x + c.ox, y: p.y, z: p.z + c.oz });
    }
  }

  /** Foundations, stilts and steps so no corner floats. */
  private buildFoundations(job: Job): void {
    const c = job.cell;
    const pb = new PartBuilder();
    let any = false;
    for (const b of c.buildings) {
      const lx = b.x - c.ox, lz = b.z - c.oz;
      if (b.stilts > 0.2) {
        any = true;
        pb.push([lx, 0, lz], [0, b.yaw, 0]);
        const hw = b.w / 2 - 0.4, hd = b.d / 2 - 0.4;
        for (let ix = 0; ix <= Math.ceil((hw * 2) / 3); ix++) for (let iz = 0; iz <= Math.ceil((hd * 2) / 3); iz++) {
          if (ix > 0 && ix < Math.ceil((hw * 2) / 3) && iz > 0 && iz < Math.ceil((hd * 2) / 3)) continue;
          const px = -hw + (hw * 2 * ix) / Math.ceil((hw * 2) / 3), pz = -hd + (hd * 2 * iz) / Math.ceil((hd * 2) / 3);
          const [wx, wz] = toWorld(b.x, b.z, b.yaw, px, pz);
          const g = this.game.terrain.height(wx, wz) - 0.6;
          const h = b.y - g;
          pb.box([0.3, h, 0.3], [px, g + h / 2, pz], PAL.woodDark);
        }
        // steps down at the door
        this.steps(pb, b, b.y, Math.min(b.y, this.game.terrain.height(b.door.x, b.door.z)));
        pb.pop();
        job.colliders.push({ center: { x: b.x, y: b.y - 0.15, z: b.z }, size: { x: b.w - 0.4, y: 0.3, z: b.d - 0.4 }, yaw: b.yaw, tag: 'floor', material: 'wood', building: b.id });
      } else if (b.foundation > 0.12 && b.storeys > 0) {
        any = true;
        pb.push([lx, 0, lz], [0, b.yaw, 0]);
        const lo = b.y - b.foundation - 0.4;
        pb.box([b.w - 0.2, b.y - lo, b.d - 0.2], [0, (b.y + lo) / 2 - 0.02, 0], b.style === 'adobe' ? PAL.adobe : PAL.stoneGrey);
        if (b.foundation > 0.45) this.steps(pb, b, b.y, this.game.terrain.height(b.door.x, b.door.z));
        pb.pop();
        job.colliders.push({ center: { x: b.x, y: (b.y + lo) / 2, z: b.z }, size: { x: b.w - 0.2, y: b.y - lo, z: b.d - 0.2 }, yaw: b.yaw, tag: 'floor', material: 'stone', building: b.id });
      }
    }
    if (!any) return;
    const m = new ModelBuilder('foundations');
    m.add(pb.build('foundations'));
    collectMeshes(m.root, job.items);
  }

  /** A flight of steps from the ground up to the door (model-local, inside a pushed building frame). */
  private steps(pb: PartBuilder, b: BuildingPlan, top: number, ground: number): void {
    const rise = top - ground;
    if (rise < 0.3) return;
    const n = Math.min(14, Math.ceil(rise / 0.22));
    const tread = 0.3;
    for (let i = 0; i < n; i++) {
      const h = rise * (1 - i / n);
      pb.box([1.6, h, tread], [0, ground + h / 2, -b.d / 2 - tread * (i + 0.5)], PAL.woodHoney);
    }
  }

  private buildProp(job: Job, p: PropPlan): void {
    const c = job.cell;
    if (!p.entry.startsWith('standin:') && !this.catalog.has(p.entry)) { this.catalog.missing.add(p.entry); return; }
    const model = this.catalog.prop(p);
    const y = p.absY ?? this.game.terrain.height(p.x, p.z) + (p.y ?? 0);
    this.place(model, p.x, y, p.z, p.yaw, c);
    collectMeshes(model.root, job.items);
    if (p.collide) for (const col of model.colliders) job.colliders.push(placeCollider(col, p.x, y, p.z, p.yaw, model, `${p.kind}`));
  }

  private finishJob(job: Job): void {
    const c = job.cell;
    c.job = null;
    const merged = mergeItems(job.items);
    const g = new THREE.Group();
    g.name = `${job.kind}_${c.key}`;
    g.position.set(c.ox, 0, c.oz);
    let tris = 0;
    for (const m of merged) {
      const mesh = new THREE.Mesh(m.geometry, m.material);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      g.add(mesh);
      tris += m.triangles;
    }
    g.updateMatrixWorld(true);
    this.stats.jobsDone++;
    if (job.kind === 'shell') {
      if (c.shell) { this.group.remove(c.shell); disposeTree(c.shell); this.stats.shellTris -= c.tris; }
      c.shell = g; c.shellLit = job.lit; c.tris = tris; c.bColliders = job.colliders;
      this.stats.shellTris += tris;
      this.group.add(g);
      this.far.setHidden(c.index, true);
      c.level = Math.max(c.level, 1) as 1 | 2;
    } else {
      c.detail = g; c.pColliders = job.colliders;
      this.stats.detailTris += tris;
      this.group.add(g);
      this.addColliders(c);
      c.level = 2;
    }
  }

  private addColliders(c: Cell): void {
    const ph = this.game.physics;
    for (const pc of [...c.bColliders, ...c.pColliders]) {
      c.colliders.push(ph.addStaticBox(pc.center, pc.size, pc.yaw, { tag: pc.tag, material: pc.material, data: { settlement: c.plan.id, building: pc.building } }));
    }
    this.stats.colliders += c.colliders.length;
  }

  private dropDetail(c: Cell): void {
    if (c.detail) { this.group.remove(c.detail); this.stats.detailTris -= countTris(c.detail); disposeTree(c.detail); c.detail = null; }
    for (const col of c.colliders) this.game.physics.removeCollider(col);
    this.stats.colliders -= c.colliders.length;
    c.colliders = [];
    c.level = c.shell ? 1 : 0;
  }

  private dropShell(c: Cell): void {
    this.dropDetail(c);
    if (c.shell) { this.group.remove(c.shell); disposeTree(c.shell); this.stats.shellTris -= c.tris; c.shell = null; c.tris = 0; }
    c.chimneys = [];
    this.far.setHidden(c.index, false);
    c.level = 0;
  }

  private buildStreets(plan: SettlementPlan): void {
    const extra = plan.shape === 'city' ? plan.reserved.filter((r) => r.kind === 'rail').flatMap((r) => railStrips(r.pts)) : [];
    const mesh = buildStreetMesh(plan, (x, z) => this.game.terrain.height(x, z), plan.centre, extra);
    if (!mesh) return;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    this.streets.set(plan.id, mesh);
    this.group.add(mesh);
  }

  /** Everything within range is built (for `settled` and tests). */
  settled(camX: number, camZ: number): boolean {
    if (this.jobs.length === 0) return true;
    // only jobs near enough to matter hold up "settled"
    return !this.jobs.some((j) => Math.hypot(j.cell.ox - camX, j.cell.oz - camZ) < (this.isCity(j.cell.plan) ? this.cfg.cityMid : this.cfg.mid));
  }

  chimneys(id?: string): { x: number; y: number; z: number }[] {
    const out: { x: number; y: number; z: number }[] = [];
    for (const c of this.cells.values()) {
      if (id && c.plan.id !== id) continue;
      if (c.chimneys.length) out.push(...c.chimneys);
    }
    if (!out.length) for (const p of this.plans.values()) if (!id || p.id === id) out.push(...p.chimneys);
    return out;
  }

  report(): Record<string, unknown> {
    let mid = 0, near = 0, shellMeshes = 0, detailMeshes = 0;
    for (const c of this.cells.values()) {
      if (c.shell) { mid++; shellMeshes += c.shell.children.length; }
      if (c.detail) { near++; detailMeshes += c.detail.children.length; }
    }
    let buildings = 0, props = 0;
    for (const p of this.plans.values()) { buildings += p.buildings.length; props += p.props.length; }
    return {
      plans: this.plans.size, buildings, props, cells: this.cells.size, cellsMid: mid, cellsNear: near, shellMeshes, detailMeshes,
      streetMeshes: this.streets.size, shellTris: this.stats.shellTris, detailTris: this.stats.detailTris, farTris: this.far.triangles,
      farWindowQuads: this.far.windowQuads, lamps: this.far.lampCount, colliders: this.stats.colliders, pendingJobs: this.jobs.length,
      kitBuilds: this.catalog.builds, kitBuildMs: Math.round(this.catalog.buildMs), avgKitBuildMs: +(this.catalog.buildMs / Math.max(1, this.catalog.builds)).toFixed(2),
      maxFrameMs: +this.stats.maxFrameMs.toFixed(1), night: +this.night.toFixed(2), furniture: this.stats.furniture,
      missing: [...this.catalog.missing], broken: [...this.catalog.broken.entries()], failedAreas: this.catalog.failedAreas,
    };
  }
}

function countTris(g: THREE.Object3D): number {
  let n = 0;
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) n += m.geometry.getAttribute('position').count / 3; });
  return n;
}

/** Kit collider (model-local) to a world box. */
function placeCollider(col: KitCollider, x: number, y: number, z: number, yaw: number, model: KitModel, id: string): PlacedCollider {
  const [cx, cy, cz] = col.center;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const material = col.material ?? (typeof model.meta.material === 'string' ? model.meta.material : undefined);
  return { center: { x: x + cx * c + cz * s, y: y + cy, z: z - cx * s + cz * c }, size: { x: col.size[0], y: col.size[1], z: col.size[2] }, yaw: yaw + (col.rotY ?? 0), tag: col.tag ?? 'prop', material, building: id };
}

/** Pose door parts open (enterable buildings). */
function openDoors(model: KitModel): void {
  const motion = (model.meta.part_motion ?? {}) as Record<string, { axis?: string; open_rad?: number }>;
  const movers = (model.meta.movers ?? {}) as Record<string, { axis?: string; open_rad?: number }>;
  for (const [name, part] of Object.entries(model.parts)) {
    if (!/door/.test(name) || /vault|cell|trap|stall|engine|bay|cupboard|safe/.test(name)) continue;
    const m = motion[name] ?? movers[name];
    const a = m?.open_rad ?? (name.endsWith('_r') ? 1.4 : -1.4);
    const axis = m?.axis ?? 'y';
    if (axis === 'y') part.rotation.y = a; else if (axis === 'x') part.rotation.x = a; else part.rotation.z = a;
  }
}
