/**
 * Water: the engine's water object (game.water). Same constructor/group/rebase/update as the original, plus:
 *   flowAt(x, z)               direction, speed, depth and surface of the water at a world point (pure model)
 *   splash(x, z, strength)     rings + blocky droplets; also fired by the 'water:splash' event
 *   setRain(v | null)          force rain rings, or follow atmosphere.precipitation
 *   bind(game)                 sky fallback, wading/entering splashes for every entity, the splash event
 * URL: water=0 (the original flat look), quality=low|medium|high (default: the atmosphere's quality, else medium).
 */
import * as THREE from 'three';
import type { Terrain } from '../../sim/terrain';
import type { FloatingOrigin } from '../../sim/origin';
import { emptyFlow, WaterModel, type FlowSample } from '../../sim/waterFlow';
import { atmosphere } from '../atmosphere/shared';
import { LegacyWater } from './legacy';
import { WaterSystem, type SkyLike, type WaterQuality } from './system';

declare module '../../sim/events' {
  interface GameEvents {
    /** Something hit the water at world (x, z). strength ~0.2 (pebble) .. 1 (person) .. 2+ (horse, barrel). */
    'water:splash': { x: number; z: number; strength: number; y?: number };
  }
}

/** The slice of Game that bind() needs (kept structural so this file does not import the game module). */
export interface WaterHost {
  sky: SkyLike;
  events: { on(type: 'water:splash', fn: (p: { x: number; z: number; strength: number; y?: number }) => void): () => void };
  world: {
    entities: Map<number, { id: number; transform: { pos: { x: number; y: number; z: number } } }>;
    addSystem(s: { name: string; frameUpdate?(ctx: unknown, dt: number, alpha: number): void }): void;
  };
}

function readParams(): { off: boolean; quality: WaterQuality } {
  const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
  const ql = q.get('quality');
  const quality: WaterQuality = ql === 'low' || ql === 'medium' || ql === 'high' ? ql : atmosphere.quality ?? 'medium';
  return { off: q.get('water') === '0', quality };
}

interface Wader { depth: number; x: number; y: number; z: number; next: number; ring: number }

export class Water {
  readonly group = new THREE.Group();
  /** The new renderer, or null with water=0. */
  readonly system: WaterSystem | null;
  private legacy: LegacyWater | null;
  private model: WaterModel | null = null;
  private waders = new Map<number, Wader>();
  private clock = 0;
  private scratch = emptyFlow();

  constructor(private terrain: Terrain, private origin: FloatingOrigin, size = 40000) {
    const p = readParams();
    if (p.off) {
      this.system = null;
      this.legacy = new LegacyWater(terrain, origin, size);
      this.group.add(this.legacy.group);
    } else {
      this.legacy = null;
      this.system = new WaterSystem(terrain, origin, p.quality);
      this.group.add(this.system.group);
    }
    this.group.name = 'water_root';
  }

  rebase(): void {
    this.legacy?.rebase();
    this.system?.rebase();
  }

  update(cameraLocal: THREE.Vector3): void {
    this.legacy?.update(cameraLocal);
    this.system?.update(cameraLocal);
  }

  /** The pure water model (rivers' effective surfaces, lakes, falls) behind flowAt. */
  get waterModel(): WaterModel {
    if (this.system) return this.system.model;
    return (this.model ??= new WaterModel(this.terrain));
  }

  /** Water at world (x, z): kind, id, surface, depth, flow direction and speed. Pure; ~3-6 us. */
  flowAt(x: number, z: number, out?: FlowSample): FlowSample { return this.waterModel.flowAt(x, z, out); }

  /** Splash at world (x, z). No-op with water=0. */
  splash(x: number, z: number, strength = 1, y?: number): void { this.system?.splash(x, z, strength, y); }

  /** Force rain rings 0..1, or null to follow the weather. */
  setRain(v: number | null): void { this.system?.setRain(v); }

  stats() { return this.system?.stats() ?? { quality: 'off' }; }

  /**
   * Wire to the game: the old sky as a fallback light source, the 'water:splash' event, and wading/entering
   * splashes for every entity (checked ~8 times a second each, ~5 us per check).
   */
  bind(game: WaterHost): void {
    this.system?.setSky(game.sky);
    if (!this.system) return;
    game.events.on('water:splash', (e) => this.splash(e.x, e.z, e.strength, e.y));
    game.world.addSystem({
      name: 'water_wading',
      frameUpdate: (_ctx, dt) => this.updateWaders(game, dt),
    });
  }

  private updateWaders(game: WaterHost, dt: number): void {
    this.clock += dt;
    const sys = this.system!;
    let checks = 0;
    for (const e of game.world.entities.values()) {
      const p = e.transform.pos;
      let w = this.waders.get(e.id);
      if (!w) { w = { depth: 0, x: p.x, y: p.y, z: p.z, next: this.clock + Math.random() * 0.12, ring: 0 }; this.waders.set(e.id, w); }
      if (this.clock < w.next || checks > 24) continue;
      checks++;
      const span = Math.max(1e-3, this.clock - (w.next - 0.12));
      w.next = this.clock + 0.12;
      const f = sys.model.flowAt(p.x, p.z, this.scratch);
      const wet = f.kind !== 'none' && p.y < f.surface + 0.05 && p.y > f.surface - 2.5;
      const hs = Math.hypot(p.x - w.x, p.z - w.z) / span, vs = (p.y - w.y) / span;
      if (wet) {
        if (w.depth <= 0 || vs < -4) sys.splash(p.x, p.z, Math.min(2, 0.35 + Math.max(hs * 0.06, -vs * 0.2)));
        else if (hs > 0.5 && this.clock > w.ring) {
          sys.addRing(p.x, p.z, Math.min(0.9, 0.2 + hs * 0.06));
          if (hs > 4) sys.splash(p.x, p.z, 0.25);
          w.ring = this.clock + Math.max(0.18, 0.6 - hs * 0.05);
        }
        w.depth = f.surface - p.y;
      } else w.depth = 0;
      w.x = p.x; w.y = p.y; w.z = p.z;
    }
    if (this.waders.size > game.world.entities.size + 32) {
      for (const id of this.waders.keys()) if (!game.world.entities.has(id)) this.waders.delete(id);
    }
  }
}
