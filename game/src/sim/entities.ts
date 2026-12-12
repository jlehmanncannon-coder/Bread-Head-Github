/**
 * Entities and systems: the deliberately small extension pattern.
 *
 * - An Entity is an id + a transform (current and previous fixed-step state, for render
 *   interpolation) + optional typed components.
 * - Components are declared by augmenting the `Components` interface from any module:
 *
 *     declare module '../sim/entities' { interface Components { horse: HorseState } }
 *
 * - A System is an object with optional `fixedUpdate` (60 Hz sim) and `frameUpdate`
 *   (once per rendered frame, with interpolation alpha). Systems run in registration order.
 *   Sim systems must stay free of three/DOM; render systems live outside src/sim.
 */
import type { Vec3 } from './math';

export interface Transform {
  pos: Vec3;
  prevPos: Vec3;
  /** Heading around +Y, radians. 0 faces -Z (north), PI/2 faces -X (west): forward = (-sin yaw, 0, -cos yaw), as three.js rotation.y. */
  yaw: number;
  prevYaw: number;
}

// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface Components {}

export interface Entity {
  readonly id: number;
  name: string;
  tags: Set<string>;
  transform: Transform;
  components: Partial<Components>;
}

export interface System<Ctx> {
  readonly name: string;
  fixedUpdate?(ctx: Ctx, dt: number): void;
  frameUpdate?(ctx: Ctx, dt: number, alpha: number): void;
}

export class EntityWorld<Ctx> {
  private nextId = 1;
  readonly entities = new Map<number, Entity>();
  readonly systems: System<Ctx>[] = [];
  /** Milliseconds spent in each system last frame/step (debug overlay). */
  readonly timings = new Map<string, number>();

  create(name: string, pos: Vec3 = { x: 0, y: 0, z: 0 }, tags: string[] = []): Entity {
    const e: Entity = {
      id: this.nextId++, name, tags: new Set(tags),
      transform: { pos: { ...pos }, prevPos: { ...pos }, yaw: 0, prevYaw: 0 },
      components: {},
    };
    this.entities.set(e.id, e);
    return e;
  }

  destroy(id: number): void { this.entities.delete(id); }

  /** Entities that have all the listed components. */
  *query<K extends keyof Components>(...keys: K[]): Generator<Entity & { components: Required<Pick<Components, K>> }> {
    for (const e of this.entities.values()) {
      if (keys.every((k) => e.components[k] !== undefined)) yield e as Entity & { components: Required<Pick<Components, K>> };
    }
  }

  addSystem(s: System<Ctx>, before?: string): void {
    const i = before ? this.systems.findIndex((x) => x.name === before) : -1;
    if (i >= 0) this.systems.splice(i, 0, s);
    else this.systems.push(s);
  }

  /** Snapshot transforms (prev = current) then run every system's fixedUpdate. */
  fixedUpdate(ctx: Ctx, dt: number): void {
    for (const e of this.entities.values()) {
      const t = e.transform;
      t.prevPos.x = t.pos.x; t.prevPos.y = t.pos.y; t.prevPos.z = t.pos.z;
      t.prevYaw = t.yaw;
    }
    for (const s of this.systems) {
      if (!s.fixedUpdate) continue;
      const t0 = performance.now();
      s.fixedUpdate(ctx, dt);
      this.timings.set(s.name + '.fixed', performance.now() - t0);
    }
  }

  frameUpdate(ctx: Ctx, dt: number, alpha: number): void {
    for (const s of this.systems) {
      if (!s.frameUpdate) continue;
      const t0 = performance.now();
      s.frameUpdate(ctx, dt, alpha);
      this.timings.set(s.name + '.frame', performance.now() - t0);
    }
  }

  /** Shift every entity (floating origin is applied outside the sim; use for teleports of groups). */
  translateAll(dx: number, dy: number, dz: number): void {
    for (const e of this.entities.values()) {
      e.transform.pos.x += dx; e.transform.pos.y += dy; e.transform.pos.z += dz;
      e.transform.prevPos.x += dx; e.transform.prevPos.y += dy; e.transform.prevPos.z += dz;
    }
  }
}
