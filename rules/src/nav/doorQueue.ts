/**
 * Queueing through doors (ai.md d.9 / d.5): one agent passes a door at a time (two for openings 1.8 m or wider);
 * the others wait in a short line on their own side, first come first served (ties by id). Plain data plus pure
 * functions, so it can be saved with the scene.
 */

export interface DoorQueueState {
  doorId: string;
  x: number;
  z: number;
  /** Unit normal of the door plane (either side). */
  nx: number;
  nz: number;
  width_m: number;
  /** Agents currently passing: id and the side they started on (+1 or -1). */
  passing: { id: number; side: number }[];
  /** Waiting agents in order: id, side, arrival tick. */
  waiting: { id: number; side: number; tick: number }[];
}

export function newDoorQueue(doorId: string, x: number, z: number, nx: number, nz: number, width_m: number): DoorQueueState {
  const l = Math.sqrt(nx * nx + nz * nz) || 1;
  return { doorId, x, z, nx: nx / l, nz: nz / l, width_m, passing: [], waiting: [] };
}

export interface DoorAdvice {
  /** May walk through now. */
  go: boolean;
  /** Where to stand while waiting (on the agent's side). */
  waitX: number;
  waitZ: number;
  /** Place in the line (0 = next). */
  rank: number;
}

const sideOf = (q: DoorQueueState, x: number, z: number) => ((x - q.x) * q.nx + (z - q.z) * q.nz >= 0 ? 1 : -1);

/**
 * Ask to pass. Call every think while approaching (within ~4 m). Returns whether to go or where to wait.
 */
export function doorRequest(q: DoorQueueState, id: number, x: number, z: number, tick: number): DoorAdvice {
  const cap = q.width_m >= 1.8 ? 2 : 1;
  const side = sideOf(q, x, z);
  if (q.passing.some((p) => p.id === id)) return { go: true, waitX: q.x, waitZ: q.z, rank: 0 };
  let w = q.waiting.find((e) => e.id === id);
  if (!w) {
    w = { id, side, tick };
    q.waiting.push(w);
    q.waiting.sort((a, b) => a.tick - b.tick || a.id - b.id);
  }
  // promote from the head of the line while there is room; traffic in one direction at a time
  while (q.passing.length < cap && q.waiting.length) {
    const head = q.waiting[0]!;
    if (q.passing.length && q.passing[0]!.side !== head.side) break;
    q.waiting.shift();
    q.passing.push({ id: head.id, side: head.side });
  }
  if (q.passing.some((p) => p.id === id)) return { go: true, waitX: q.x, waitZ: q.z, rank: 0 };
  const sameSide = q.waiting.filter((e) => e.side === w!.side);
  const rank = sameSide.findIndex((e) => e.id === id);
  // wait 1.4 m back from the door plus 0.9 m per agent ahead, alternating 0.35 m left and right
  const back = 1.4 + 0.9 * rank;
  const lx = -q.nz;
  const lz = q.nx;
  const lat = rank % 2 === 0 ? 0.35 : -0.35;
  return { go: false, waitX: q.x + q.nx * w.side * back + lx * lat, waitZ: q.z + q.nz * w.side * back + lz * lat, rank };
}

/**
 * Update with an agent's position: a passing agent that is 0.8 m beyond the door plane (or more than 4 m away)
 * frees its place. Call for every agent that holds or waits for the door.
 */
export function doorUpdate(q: DoorQueueState, id: number, x: number, z: number): void {
  const i = q.passing.findIndex((p) => p.id === id);
  if (i < 0) return;
  const d = (x - q.x) * q.nx + (z - q.z) * q.nz;
  const p = q.passing[i]!;
  const far = Math.sqrt((x - q.x) ** 2 + (z - q.z) ** 2) > 4;
  if (d * p.side < -0.8 || far) q.passing.splice(i, 1);
}

/** Drop an agent from the queue (died, gave up, replanned elsewhere). */
export function doorLeave(q: DoorQueueState, id: number): void {
  q.passing = q.passing.filter((p) => p.id !== id);
  q.waiting = q.waiting.filter((p) => p.id !== id);
}
