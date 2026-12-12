/**
 * SETTLEMENTS: the 29 towns, camps, the fort, the estate and the city of Grand Terminus, standing on
 * their pads. Plans are made off the main thread (planWorker.ts, nearest settlement first); the far
 * silhouettes of every town go up as soon as its plan arrives, kit models stream in by distance.
 *
 *   /?lab=settlements                      Adequate's Main Street, outside the Reasonable Saloon
 *   /?lab=settlements&at=grand_terminus    any settlement by id
 *   URL: settlements=0 off; settlements_budget=<ms per frame>; settlements_mid=<m>; settlements_near=<m>
 *
 * See README.md in this folder for the plan format, the API, styles and costs.
 */
import * as THREE from 'three';
import type { GameFeature } from '../../game/features';
import type { Game } from '../../game/game';
import type { System } from '../../sim/entities';
import type { BuildingInfo, SettlementsApi, SettlementSummary } from './api';
import { closestOnPolyline, pointObbDist } from './geom';
import { planOne } from './plans';
import { SettlementsRuntime } from './runtime';
import { streetGraph, type StreetGraph } from './streets';
import type { BuildingPlan, SettlementPlan } from './types';
import { buildContext, type RawWorld } from './worldData';

const rawWorld = import.meta.glob('../../../../data/world/world.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

class SettlementsSystem implements System<Game> {
  readonly name = 'settlements';
  constructor(private readonly rt: SettlementsRuntime) {}
  frameUpdate(g: Game): void {
    const p = g.cameraRig.pos;
    this.rt.update(p.x, p.z, p.y);
  }
}

const info = (b: BuildingPlan): BuildingInfo => ({
  id: b.id, settlement: b.settlement, kind: b.kind, services: b.services, name: b.name, signText: b.signText,
  x: b.x, y: b.y, z: b.z, yaw: b.yaw, w: b.w, d: b.d, height: b.height, door: b.door, interior: b.interior, landmark: b.landmark, district: b.district,
});

interface State { rt: SettlementsRuntime; raw: RawWorld; waiters: Map<string, ((p: SettlementPlan | null) => void)[]>; graphs: Map<string, StreetGraph>; workerOk: boolean }
let state: State | null = null;

function planOrder(raw: RawWorld, x: number, z: number, first?: string): string[] {
  const ids = raw.settlements.slice().sort((a, b) => Math.hypot(a.centre[0] - x, a.centre[1] - z) - Math.hypot(b.centre[0] - x, b.centre[1] - z)).map((s) => s.id);
  if (first && ids.includes(first)) { ids.splice(ids.indexOf(first), 1); ids.unshift(first); }
  return ids;
}

function startPlanning(game: Game, st: State, worldText: string, first?: string): void {
  const p = game.cameraRig.pos.x || game.cameraRig.pos.z ? game.cameraRig.pos : game.player.transform.pos;
  const order = planOrder(st.raw, p.x, p.z, first);
  const accept = (plan: SettlementPlan) => {
    st.rt.addPlan(plan);
    for (const w of st.waiters.get(plan.id) ?? []) w(plan);
    st.waiters.delete(plan.id);
    game.events.emit('settlements:planned', { id: plan.id, buildings: plan.buildings.length });
  };
  const fallback = (ids: string[]) => {
    // plan on the main thread, one settlement per frame
    const ctx = buildContext(st.raw, (x, z) => game.terrain.height(x, z));
    const next = () => {
      const id = ids.shift();
      if (!id) return;
      if (!st.rt.plans.has(id)) { const plan = planOne(st.raw, ctx, id); if (plan) accept(plan); }
      requestAnimationFrame(next);
    };
    next();
  };
  try {
    const worker = new Worker(new URL('./planWorker.ts', import.meta.url), { type: 'module', name: 'settlements-plan' });
    const left = new Set(order);
    worker.onmessage = (e: MessageEvent<{ id?: string; plan?: SettlementPlan; error?: string; done?: boolean }>) => {
      const d = e.data;
      if (d.done) { worker.terminate(); if (left.size) fallback([...left]); return; }
      if (d.id) left.delete(d.id);
      if (d.error) { console.warn(`[settlements] planning ${d.id} failed: ${d.error}`); return; }
      if (d.plan) accept(d.plan);
    };
    worker.onerror = (e) => { console.warn('[settlements] plan worker failed; planning on the main thread', e.message); st.workerOk = false; worker.terminate(); fallback([...left]); };
    worker.postMessage({ def: game.worldDef, worldText, order });
  } catch (err) {
    console.warn('[settlements] no worker; planning on the main thread', err);
    st.workerOk = false;
    fallback(order);
  }
}

declare module '../../sim/events' { interface GameEvents { 'settlements:planned': { id: string; buildings: number } } }

function makeApi(st: State): SettlementsApi {
  const { rt, raw } = st;
  const summary = (id: string): SettlementSummary | null => {
    const s = raw.settlements.find((x) => x.id === id);
    if (!s) return null;
    const p = rt.plans.get(id);
    return { id, name: s.name, region: s.region, centre: s.centre, radius: s.radius_m, population: s.population, motto: s.motto, shape: p?.shape ?? '', planned: !!p };
  };
  const allBuildings = function* () { for (const p of rt.plans.values()) yield* p.buildings; };
  return {
    list: () => raw.settlements.map((s) => summary(s.id)!),
    planned: (id) => rt.plans.has(id),
    whenPlanned: (id) => {
      const p = rt.plans.get(id);
      if (p) return Promise.resolve(p);
      if (!raw.settlements.some((s) => s.id === id)) return Promise.resolve(null);
      return new Promise((res) => { const l = st.waiters.get(id) ?? []; l.push(res); st.waiters.set(id, l); });
    },
    plan: (id) => rt.plans.get(id) ?? null,
    at: (x, z) => {
      let best: SettlementSummary | null = null, bd = Infinity;
      for (const s of raw.settlements) {
        const d = Math.hypot(s.centre[0] - x, s.centre[1] - z);
        if (d <= s.radius_m && d < bd) { bd = d; best = summary(s.id); }
      }
      return best;
    },
    buildings: (id) => (rt.plans.get(id)?.buildings ?? []).map(info),
    building: (bid) => { for (const b of allBuildings()) if (b.id === bid) return info(b); return null; },
    nearest: (kind, x, z, sid) => {
      let best: BuildingPlan | null = null, bd = Infinity;
      for (const p of rt.plans.values()) {
        if (sid && p.id !== sid) continue;
        for (const b of p.buildings) {
          if (b.kind !== kind && !b.services.includes(kind)) continue;
          const d = Math.hypot(b.door.x - x, b.door.z - z);
          if (d < bd) { bd = d; best = b; }
        }
      }
      return best ? info(best) : null;
    },
    streets: (id) => {
      const p = rt.plans.get(id);
      if (!p) return null;
      let g = st.graphs.get(id);
      if (!g) { g = streetGraph(p); st.graphs.set(id, g); }
      return g;
    },
    chimneys: (id) => rt.chimneys(id),
    lamps: (id) => [...rt.plans.values()].filter((p) => !id || p.id === id).flatMap((p) => p.lamps),
    blocked: (x, z, margin = 0.3) => {
      for (const p of rt.plans.values()) {
        if (Math.hypot(p.centre[0] - x, p.centre[1] - z) > p.radius + 200) continue;
        for (const b of p.buildings) if (pointObbDist(x, z, { x: b.x, z: b.z, hw: b.w / 2, hd: b.d / 2, yaw: b.yaw }) <= margin) return info(b);
      }
      return null;
    },
    report: () => rt.report(),
  };
}

export const feature: GameFeature = {
  name: 'settlements',
  order: 320,
  async install(game) {
    const q = new URLSearchParams(location.search);
    if (q.get('settlements') === '0') return;
    const key = Object.keys(rawWorld)[0];
    if (!key || game.worldSource === 'placeholder') { console.warn('[settlements] no world.json: nothing to build'); return; }
    const worldText = await rawWorld[key]!();
    const raw = JSON.parse(worldText) as RawWorld;
    const num = (k: string) => (q.get(k) !== null && Number.isFinite(Number(q.get(k))) ? Number(q.get(k)) : undefined);
    // headless captures (labs, view.cjs) build faster than a player's frame budget allows
    const headless = typeof navigator !== 'undefined' && navigator.webdriver;
    const rt = new SettlementsRuntime(game, {
      ...(headless ? { budgetMs: 60 } : {}),
      ...(num('settlements_budget') !== undefined ? { budgetMs: num('settlements_budget') } : {}),
      ...(num('settlements_mid') !== undefined ? { mid: num('settlements_mid'), cityMid: num('settlements_mid')! * 0.55 } : {}),
      ...(num('settlements_near') !== undefined ? { near: num('settlements_near'), cityNear: num('settlements_near')! * 0.75 } : {}),
    });
    await rt.catalog.load();
    game.worldRoot.add(rt.group);
    state = { rt, raw, waiters: new Map(), graphs: new Map(), workerOk: true };
    game.api.settlements = makeApi(state);
    game.world.addSystem(new SettlementsSystem(rt));
    game.settleChecks.push(() => {
      const p = game.cameraRig.pos;
      // the settlement under the camera must be planned, and its near cells built
      const here = raw.settlements.find((s) => Math.hypot(s.centre[0] - p.x, s.centre[1] - p.z) < s.radius_m + 600);
      if (here && !rt.plans.has(here.id)) return false;
      return rt.settled(p.x, p.z);
    });
    const at = q.get('lab') === 'settlements' ? (q.get('at') ?? 'adequate') : undefined;
    startPlanning(game, state, worldText, at);
  },

  async lab(game, query) {
    if (!state) throw new Error('settlements not installed (no world.json?)');
    const { rt } = state;
    const api = game.api.settlements!;
    const at = query.get('at') ?? 'adequate';
    const ready = async (timeout = Number(query.get('settle_ms') ?? 150000)) => {
      const t0 = performance.now();
      while (!game.settled && performance.now() - t0 < timeout) await new Promise((r) => setTimeout(r, 100));
    };
    /** Stand in the street in front of a building, looking at it. */
    const front = (b: BuildingInfo, back = 9, height?: number) => {
      const fx = -Math.sin(b.yaw), fz = -Math.cos(b.yaw);
      const x = b.door.x + fx * back, z = b.door.z + fz * back;
      game.cameraRig.yaw = b.yaw + Math.PI;
      game.cameraRig.pitch = height ? -0.35 : -0.05;
      game.teleport(x, z, height !== undefined ? game.terrain.height(x, z) + height : undefined);
    };
    const goto = async (id: string, opts: { view?: 'street' | 'above' | 'far' | 'rooftop'; kind?: string } = {}) => {
      const plan = await api.whenPlanned(id);
      if (!plan) throw new Error(`no settlement ${id}`);
      const view = opts.view ?? 'street';
      if (view === 'street') {
        const b = (opts.kind ? null : api.building(`${id}_saloon`)) ?? api.nearest(opts.kind ?? 'saloon', plan.centre[0], plan.centre[1], id) ?? api.buildings(id).find((x) => x.kind !== 'house') ?? api.buildings(id)[0];
        if (game.cameraRig.mode === 'fly') game.setCameraMode('tp');
        if (b) front(b); else game.teleport(plan.centre[0], plan.centre[1]);
      } else if (view === 'rooftop') {
        const b = api.buildings(id).slice().sort((a, c) => c.height - a.height)[0]!;
        game.setCameraMode('fly');
        game.cameraRig.yaw = b.yaw; game.cameraRig.pitch = -0.32;
        game.teleport(b.x, b.z, b.y + b.height + 3);
      } else {
        game.setCameraMode('fly');
        const h = view === 'above' ? Math.max(90, plan.radius * 0.55) : 220;
        const back = view === 'above' ? plan.radius * 0.35 : 2000;
        game.cameraRig.yaw = 0; game.cameraRig.pitch = view === 'above' ? -0.85 : -0.06;
        const x = plan.centre[0], z = plan.centre[1] + back;
        game.teleport(x, z, game.terrain.height(x, z) + h);
      }
      await ready();
      return { id, buildings: plan.buildings.length, props: plan.props.length };
    };
    const planStats = () => [...rt.plans.values()].map((p) => ({ id: p.id, shape: p.shape, buildings: p.buildings.length, interiors: p.buildings.filter((b) => b.interior).length, props: p.props.length, streets: p.streets.length, lamps: p.lamps.length, ms: Math.round(p.stats.planMs), warnings: p.warnings.length }));
    const lab = window.__lab!;
    Object.assign(lab, {
      goto,
      rooftop: (id = at) => goto(id, { view: 'rooftop' }),
      report: () => ({ ...rt.report(), drawCalls: game.renderer.info.render.calls, triangles: game.renderer.info.render.triangles, stats: game.stats() }),
      planStats,
      warnings: (id: string) => rt.plans.get(id)?.warnings ?? [],
      buildings: (id: string) => api.buildings(id).map((b) => ({ id: b.id, kind: b.kind, name: b.name, interior: b.interior, door: [Math.round(b.door.x), Math.round(b.door.z)] })),
      front: async (buildingId: string, back = 9) => { const b = api.building(buildingId); if (!b) throw new Error(`no building ${buildingId}`); if (game.cameraRig.mode === 'fly') game.setCameraMode('tp'); front(b, back); await ready(); return b.name; },
      ready,
      api,
      time: (h: number) => { game.clock.hours = h; },
      fly: async (x: number, z: number, h: number, yawDeg: number, pitchDeg: number) => {
        game.setCameraMode('fly'); game.cameraRig.yaw = (yawDeg * Math.PI) / 180; game.cameraRig.pitch = (pitchDeg * Math.PI) / 180;
        game.teleport(x, z, game.terrain.height(x, z) + h); await ready();
      },
      allPlanned: async () => { for (const s of state!.raw.settlements) await api.whenPlanned(s.id); return rt.plans.size; },
    });
    // spawn on Adequate's main street, outside the Reasonable Saloon
    await goto(at, { view: query.get('view') as 'street' | null ?? 'street' });
    void THREE; void closestOnPolyline;
  },
};
