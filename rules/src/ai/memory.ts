/**
 * Memory slots (c.4): last-known position with growing uncertainty, EMA velocity, peek spots, eviction.
 */
import type { Vec3 } from '../core';
import type { PerceptionFile } from './data';
import { dexp, vcopy, vdist } from './detMath';
import type { EntityId, MemorySlot, MemorySource, NpcState } from './types';

export function newSlot(entityId: EntityId, faction: string, isPlayer: boolean, pos: Vec3, t: number, source: MemorySource, unc0: number, partCount: number): MemorySlot {
  return {
    entityId,
    faction,
    isPlayer,
    lkp: vcopy(pos),
    lkpTime: t,
    lkpUnc0: unc0,
    vel: { x: 0, y: 0, z: 0 },
    lastSeenTime: -1,
    visFrac: 0,
    parts: new Array(partCount).fill(0),
    partCursor: 0,
    awareness: 0,
    lastStimulusTime: t,
    threat: 0,
    inCover: false,
    coverNormal: { x: 0, z: 0 },
    peekSpots: [],
    source,
    nextVisTick: 0,
    lastVisT: t,
    visibleSince: -1,
    lostAt: -1,
    trackBeforeLoss: 0,
    engagedUntil: -1,
  };
}

/** Uncertainty radius at time t: r = start + growth × (t − lkpTime), capped (c.4). */
export function lkpUncertainty(slot: MemorySlot, t: number, mem: PerceptionFile['memory']): number {
  const r = slot.lkpUnc0 + mem.lkp_uncertainty_m.growth_mps * Math.max(0, t - slot.lkpTime);
  return r > mem.lkp_uncertainty_m.cap ? mem.lkp_uncertainty_m.cap : r;
}

/** Confidence exp(−Δt / 8 s). */
export function lkpConfidence(slot: MemorySlot, t: number, mem: PerceptionFile['memory']): number {
  return dexp(-Math.max(0, t - slot.lkpTime) / mem.confidence_tau_s);
}

/** EMA velocity step with time constant tau: alpha = 1 − exp(−dt / tau). */
export function emaVelocity(prev: Vec3, sample: Vec3, dt: number, tau: number): Vec3 {
  const a = 1 - dexp(-dt / tau);
  return { x: prev.x + (sample.x - prev.x) * a, y: prev.y + (sample.y - prev.y) * a, z: prev.z + (sample.z - prev.z) * a };
}

/** Record a sighting: LKP becomes exact, velocity EMA updates. */
export function observe(slot: MemorySlot, pos: Vec3, vel: Vec3, t: number, dt: number, mem: PerceptionFile['memory']): void {
  slot.vel = slot.lastSeenTime >= 0 ? emaVelocity(slot.vel, vel, dt, mem.velocity_ema_tau_s) : vcopy(vel);
  slot.lkp = vcopy(pos);
  slot.lkpTime = t;
  slot.lkpUnc0 = mem.lkp_uncertainty_m.start;
  slot.lastSeenTime = t;
  slot.source = 'sight';
}

/** Find the slot for an entity. */
export function findSlot(npc: NpcState, entityId: EntityId): MemorySlot | null {
  for (const s of npc.memory) if (s.entityId === entityId) return s;
  return null;
}

/**
 * Get or create a slot. With all slots full, evict the oldest lowest-threat one (c.4): lowest threat first,
 * then oldest stimulus, then entity id for a stable order.
 */
export function ensureSlot(
  npc: NpcState,
  entityId: EntityId,
  faction: string,
  isPlayer: boolean,
  pos: Vec3,
  t: number,
  source: MemorySource,
  unc0: number,
  mem: PerceptionFile['memory'],
  partCount: number,
): MemorySlot {
  const found = findSlot(npc, entityId);
  if (found) return found;
  const slot = newSlot(entityId, faction, isPlayer, pos, t, source, unc0, partCount);
  if (npc.memory.length < mem.target_slots) {
    npc.memory.push(slot);
    return slot;
  }
  let victim = 0;
  for (let i = 1; i < npc.memory.length; i++) {
    const a = npc.memory[i]!;
    const b = npc.memory[victim]!;
    if (a.threat < b.threat || (a.threat === b.threat && (a.lastStimulusTime < b.lastStimulusTime || (a.lastStimulusTime === b.lastStimulusTime && a.entityId < b.entityId)))) victim = i;
  }
  npc.memory[victim] = slot;
  return slot;
}

/** Remember a peek spot (player peeking or leaning) for peek_spot_memory_s; returns true if it repeats one. */
export function notePeekSpot(spots: { pos: Vec3; t: number }[], pos: Vec3, t: number, mem: PerceptionFile['memory']): boolean {
  for (let i = spots.length - 1; i >= 0; i--) if (t - spots[i]!.t > mem.peek_spot_memory_s) spots.splice(i, 1);
  let repeat = false;
  for (const s of spots) if (vdist(s.pos, pos) <= mem.peek_spot_radius_m) repeat = true;
  // Merge with an existing spot within the radius (refresh it), else add; keep the last 3.
  let merged = false;
  for (const s of spots) {
    if (vdist(s.pos, pos) <= mem.peek_spot_radius_m) {
      s.t = t;
      merged = true;
      break;
    }
  }
  if (!merged) {
    spots.push({ pos: vcopy(pos), t });
    while (spots.length > 3) spots.shift();
  }
  return repeat;
}

/** Is `pos` within the radius of a remembered (unexpired) peek spot? */
export function matchesPeekSpot(spots: readonly { pos: Vec3; t: number }[], pos: Vec3, t: number, mem: PerceptionFile['memory']): boolean {
  for (const s of spots) if (t - s.t <= mem.peek_spot_memory_s && vdist(s.pos, pos) <= mem.peek_spot_radius_m) return true;
  return false;
}
