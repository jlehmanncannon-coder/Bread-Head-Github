/**
 * Pooled struct-of-arrays projectile store (B.8). Fixed capacity, a free-list stack and a dense live list,
 * so spawning and stepping allocate nothing.
 *
 * Positions and velocities are Float64 (the doc suggests Float32): at 14 km from the origin Float32 resolves only
 * about 1 mm, which would break determinism across save/load and the 1 cm golden tolerance at long range.
 */
import { POOL_CAPACITY } from './tuning';

/** Per-slot flag bits. */
export const PF_PLAYER = 1;
export const PF_TRACER = 2;
export const PF_NONLETHAL = 4;
export const PF_PELLET = 8;
export const PF_RICOCHETED = 16;
export const PF_RESTING = 32;

/** Float fields, in snapshot order. */
export const FLOAT_FIELDS = [
  'id',
  'shotId',
  'px',
  'py',
  'pz',
  'vx',
  'vy',
  'vz',
  'qx',
  'qy',
  'qz',
  'kd',
  'mass',
  'diam',
  'pen',
  'age',
  'ttl',
  'fuse',
  'dist',
  'wx',
  'wy',
  'wz',
  'ownerId',
  'lastTarget',
  'ignoreCollider',
  'spawnStep',
] as const;
/** Integer fields, in snapshot order. */
export const INT_FIELDS = ['load', 'flags', 'bounces', 'surfaces', 'ignoreTtl', 'pellet', 'rng'] as const;

export type FloatField = (typeof FLOAT_FIELDS)[number];
export type IntField = (typeof INT_FIELDS)[number];

export type ProjectileStore = {
  readonly capacity: number;
  /** Number of live projectiles. */
  count: number;
  /** Live slot indices, dense, in iteration order. */
  readonly live: Int32Array;
  /** Slot -> index in `live`, or -1 if free. */
  readonly livePos: Int32Array;
  /** Free-list stack of slot indices. */
  readonly free: Int32Array;
  freeTop: number;
} & { readonly [K in FloatField]: Float64Array } & { readonly [K in IntField]: K extends 'rng' ? Uint32Array : Int32Array };

export function createStore(capacity = POOL_CAPACITY): ProjectileStore {
  // Built as one literal so V8 gives it a fixed shape (fast property access in the hot loop).
  const F = () => new Float64Array(capacity);
  const I = () => new Int32Array(capacity);
  const store: ProjectileStore = {
    capacity,
    count: 0,
    live: new Int32Array(capacity),
    livePos: new Int32Array(capacity).fill(-1),
    free: new Int32Array(capacity),
    freeTop: capacity,
    id: F(),
    shotId: F(),
    px: F(),
    py: F(),
    pz: F(),
    vx: F(),
    vy: F(),
    vz: F(),
    qx: F(),
    qy: F(),
    qz: F(),
    kd: F(),
    mass: F(),
    diam: F(),
    pen: F(),
    age: F(),
    ttl: F(),
    fuse: F(),
    dist: F(),
    wx: F(),
    wy: F(),
    wz: F(),
    ownerId: F(),
    lastTarget: F(),
    ignoreCollider: F(),
    spawnStep: F(),
    load: I(),
    flags: I(),
    bounces: I(),
    surfaces: I(),
    ignoreTtl: I(),
    pellet: I(),
    rng: new Uint32Array(capacity),
  };
  // Free stack: pop gives slot 0 first.
  for (let i = 0; i < capacity; i++) store.free[i] = capacity - 1 - i;
  return store;
}

/** Take a free slot and append it to the live list; -1 if full. */
export function allocSlot(s: ProjectileStore): number {
  if (s.freeTop === 0) return -1;
  const slot = s.free[--s.freeTop]!;
  s.livePos[slot] = s.count;
  s.live[s.count++] = slot;
  return slot;
}

/** Release a live slot (swap-remove from the live list: the last live slot takes its place in iteration order). */
export function freeSlot(s: ProjectileStore, slot: number): void {
  const li = s.livePos[slot]!;
  if (li < 0) return;
  const last = s.live[--s.count]!;
  s.live[li] = last;
  s.livePos[last] = li;
  s.livePos[slot] = -1;
  s.free[s.freeTop++] = slot;
}

/** Find the live slot holding projectile `id`, or -1. O(live count). */
export function findSlot(s: ProjectileStore, id: number): number {
  for (let i = 0; i < s.count; i++) {
    const slot = s.live[i]!;
    if (s.id[slot] === id) return slot;
  }
  return -1;
}

/** Plain-data snapshot of the live projectiles, in iteration order. */
export interface StoreSnapshot {
  capacity: number;
  floats: Record<FloatField, number[]>;
  ints: Record<IntField, number[]>;
}

export function snapshotStore(s: ProjectileStore): StoreSnapshot {
  const floats = {} as Record<FloatField, number[]>;
  const ints = {} as Record<IntField, number[]>;
  for (const f of FLOAT_FIELDS) {
    const a: number[] = [];
    for (let i = 0; i < s.count; i++) a.push(s[f][s.live[i]!]!);
    floats[f] = a;
  }
  for (const f of INT_FIELDS) {
    const a: number[] = [];
    for (let i = 0; i < s.count; i++) a.push(s[f][s.live[i]!]!);
    ints[f] = a;
  }
  return { capacity: s.capacity, floats, ints };
}

/** Rebuild a store from a snapshot. Live projectiles keep their iteration order, so stepping continues identically. */
export function restoreStore(snap: StoreSnapshot): ProjectileStore {
  const s = createStore(snap.capacity);
  const n = snap.floats.id.length;
  for (let i = 0; i < n; i++) {
    const slot = allocSlot(s);
    for (const f of FLOAT_FIELDS) s[f][slot] = snap.floats[f][i]!;
    for (const f of INT_FIELDS) s[f][slot] = snap.ints[f][i]!;
  }
  return s;
}
