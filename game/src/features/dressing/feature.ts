/**
 * Dressing: everything that makes the land between towns look inhabited and alive. The railway (track,
 * bridges, tunnels, telegraph lines, lineside furniture), roads (signposts, bridges, fords, litter),
 * working land, the 315 points of interest dressed as places, and ambient life.
 *
 * URL switches: dressing=0 (off), ambient=0 (no birds, smoke...), trains=0 (no placeholder train plumes).
 * Lab: /?lab=dressing. See README.md in this folder.
 */
import type { GameFeature } from '../../game/features';
import type { Game } from '../../game/game';
import type { System } from '../../sim/entities';
import './api';
import type { DressingApi } from './api';
import { asTerritory, territoryFromWorldDef, type Territory } from './plan/data';
import { planWorld, type WorldPlan } from './plan/plan';
import { pointAt } from './plan/rail';
import { KitLib } from './build/kitlib';
import { setSurfaceResolver } from './build/sink';
import { TIE_TOP, RAIL_H } from './build/track';
import { DressingStreamer } from './stream/streamer';
import { registerExtraRecipes } from './build/extra';
import { Ambient } from './ambient/ambient';
import { runLab } from './lab';

const bundled = import.meta.glob('../../../../data/world/world.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

async function loadTerritory(game: Game): Promise<Territory> {
  if (game.worldSource === 'data/world/world.json') {
    const key = Object.keys(bundled)[0];
    if (key) {
      try {
        const t = asTerritory(JSON.parse(await bundled[key]()));
        if (t) return t;
      } catch (e) { console.warn('[dressing] world.json could not be read; dressing the rails only', e); }
    }
  }
  return territoryFromWorldDef(game.worldDef);
}

export interface DressingState {
  plan: WorldPlan;
  kit: KitLib;
  streamer: DressingStreamer;
  ambient: Ambient | null;
  installMs: number;
}

declare global { interface Window { __dressing?: DressingState } }

class DressingSystem implements System<Game> {
  readonly name = 'dressing';
  private kitMat: unknown = null;
  constructor(private readonly st: DressingState, private readonly getKitMaterial: () => import('three').Material) {}
  frameUpdate(g: Game, dt: number): void {
    const { streamer, ambient } = this.st;
    const rig = g.cameraRig;
    const p = g.player.transform.pos;
    streamer.budgetMs = streamer.settled ? 4 : 28;
    const m = this.getKitMaterial();
    if (m !== this.kitMat) { this.kitMat = m; streamer.setNearMaterial(m); }
    streamer.update(rig.pos.x, rig.pos.z, p.x, p.z, performance.now());
    ambient?.update(g, dt);
  }
}

export const feature: GameFeature = {
  name: 'dressing',
  order: 300,
  async install(game) {
    const q = new URLSearchParams(location.search);
    if (q.get('dressing') === '0') return;
    const t0 = performance.now();
    const world = await loadTerritory(game);
    const [kit, core] = await Promise.all([KitLib.load(), import('@kit/core')]);
    setSurfaceResolver((hex) => core.surfaceOf(hex));
    registerExtraRecipes();
    const plan = planWorld(game.terrain, world);
    const streamer = new DressingStreamer(game, plan, kit, () => core.kitMaterial());
    const ambient = q.get('ambient') === '0' ? null : new Ambient(game, plan, { trains: q.get('trains') !== '0' });
    const st: DressingState = { plan, kit, streamer, ambient, installMs: performance.now() - t0 };
    window.__dressing = st;
    game.world.addSystem(new DressingSystem(st, () => core.kitMaterial()));
    game.settleChecks.push(() => streamer.settled);
    game.events.on('player:teleported', () => { /* streaming replans on the next frame from the camera */ });

    // rail-top lookup: a coarse grid of path samples
    const grid = new Map<number, number[]>();
    const CELL = 16;
    const key = (cx: number, cz: number) => (cx + 10) * 4096 + (cz + 10);
    plan.rail.paths.forEach((p, pi) => {
      for (let i = 0; i < p.n; i++) {
        const k = key(Math.floor(p.xs[i] / CELL), Math.floor(p.zs[i] / CELL));
        let a = grid.get(k);
        if (!a) grid.set(k, (a = []));
        a.push(pi * 65536 + i);
      }
    });

    const api: DressingApi = {
      counts() {
        const out: Record<string, number> = {};
        for (const p of plan.pieces) out[p.kind] = (out[p.kind] ?? 0) + 1;
        return out;
      },
      problems: plan.problems,
      smoke: plan.smoke,
      perches: plan.perches,
      railTopAt(x, z) {
        const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL);
        let best = 1.0, y: number | null = null;
        for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
          for (const packed of grid.get(key(cx + dx, cz + dz)) ?? []) {
            const p = plan.rail.paths[Math.floor(packed / 65536)], i = packed % 65536;
            if (i >= p.n - 1) continue;
            const ax = p.xs[i], az = p.zs[i], bx = p.xs[i + 1] - ax, bz = p.zs[i + 1] - az;
            const l2 = bx * bx + bz * bz;
            const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / l2)) : 0;
            const d = Math.hypot(ax + bx * t - x, az + bz * t - z);
            if (d < best) { best = d; y = pointAt(p, p.s[i] + (p.s[i + 1] - p.s[i]) * t).y + TIE_TOP + RAIL_H; }
          }
        }
        return y;
      },
      setPlaceholderTrains(on) { ambient?.setTrains(on); },
      setVisible(on) { streamer.enabled = on; if (ambient) ambient.group.visible = on; },
      stats() {
        return {
          ...streamer.stats, drawCalls: streamer.drawCalls + (ambient?.drawCalls ?? 0), ambient: ambient?.stats() ?? null,
          kitUsed: [...kit.used].sort(), standins: [...kit.standins].sort(), kitErrors: Object.fromEntries(kit.errors), failedAreas: kit.failedAreas,
          planMs: plan.ms, installMs: st.installMs,
        };
      },
    };
    game.api.dressing = api;
  },
  async lab(game, query) {
    await runLab(game, query);
  },
};
