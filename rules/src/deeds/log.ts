/**
 * The deed log: a bounded, queryable, JSON-safe ring of recorded deeds (doc 18.1: last 200 for Yarns and the trial),
 * plus per-day counters for diminishing returns that survive the ring dropping old entries.
 */
import { gameDay, type GameTime } from '../core';
import type { DeedCatalog } from './catalog';
import type { Deed, DeedDraft, DeedLogState, Witness } from './types';

export const DEFAULT_LOG_CAPACITY = 200;

export function createDeedLog(capacity = DEFAULT_LOG_CAPACITY): DeedLogState {
  return { nextSeq: 1, capacity, entries: [], countsDay: 0, counts: {} };
}

/** Normalise a draft into a deed record (does not store it). */
export function normaliseDeed(seq: number, draft: DeedDraft, witnesses: Witness[], catalog?: DeedCatalog): Deed {
  const info = catalog?.[draft.type];
  const tags = draft.tags && draft.tags.length ? [...draft.tags] : [...(info?.defaultTags ?? [])];
  if (draft.owner === 'ht' && !tags.includes('ht_property')) tags.push('ht_property');
  const d: Deed = {
    seq,
    type: draft.type,
    actor: draft.actor ?? 'player',
    target: draft.target ?? null,
    pos: draft.pos ? { x: draft.pos.x, y: draft.pos.y, z: draft.pos.z } : { x: 0, y: 0, z: 0 },
    t: draft.t,
    magnitude: draft.magnitude ?? 1,
    masked: draft.masked ?? false,
    tags,
    witnesses: witnesses.map((w) => ({ ...w })),
  };
  if (draft.owner !== undefined) d.owner = draft.owner;
  const sev = draft.severity ?? info?.severity;
  if (sev) d.severity = sev;
  if (draft.region !== undefined) d.region = draft.region;
  if (draft.settlement !== undefined) d.settlement = draft.settlement;
  if (draft.data) d.data = { ...draft.data };
  return d;
}

/** Append a deed. Mutates `log`; returns the stored record. */
export function appendDeed(log: DeedLogState, draft: DeedDraft, witnesses: Witness[], catalog?: DeedCatalog): Deed {
  const deed = normaliseDeed(log.nextSeq++, draft, witnesses, catalog);
  const day = gameDay(deed.t);
  if (day !== log.countsDay) {
    log.countsDay = day;
    log.counts = {};
  }
  log.counts[deed.type] = (log.counts[deed.type] ?? 0) + 1;
  log.entries.push(deed);
  while (log.entries.length > log.capacity) log.entries.shift();
  return deed;
}

/** How many deeds of `type` were recorded on the game day of `t` (including one just appended). */
export function countOnDay(log: DeedLogState, type: string, t: GameTime): number {
  return gameDay(t) === log.countsDay ? (log.counts[type] ?? 0) : 0;
}

/**
 * Diminishing returns (doc 5.3): the n-th occurrence today of a deed type gets full value while n <= fullPerDay,
 * then `afterMult`. `occurrence` is 1-based (use `countOnDay` right after appending).
 */
export function diminishingMult(occurrence: number, fullPerDay: number, afterMult: number): number {
  return occurrence <= fullPerDay ? 1 : afterMult;
}

/** Exponential decay of a deed's weight with age (e.g. Town Talk half-life 3 game days). */
export function deedWeightAt(deed: Deed, now: GameTime, halfLifeGameDays: number): number {
  const ageDays = Math.max(0, (now - deed.t) / 86400);
  return halfLifeGameDays <= 0 ? 0 : Math.pow(0.5, ageDays / halfLifeGameDays);
}

/** Sum of witness weights, optionally filtered (e.g. only gang, or only non-gang). */
export function witnessSum(deed: Deed, filter?: (w: Witness) => boolean): number {
  let s = 0;
  for (const w of deed.witnesses) if (!filter || filter(w)) s += w.weight;
  return s;
}

export interface DeedQuery {
  type?: string;
  types?: string[];
  /** Type prefix, e.g. `slip_`. */
  typePrefix?: string;
  tag?: string;
  /** Requires a catalog. */
  coverCategory?: string;
  since?: GameTime;
  until?: GameTime;
  /** Only deeds this entity perceived with weight > 0. */
  witnessedBy?: string;
  /** Only deeds at least one gang member perceived. */
  seenByGang?: boolean;
  region?: string;
  owner?: string;
  /** Custom predicate. */
  where?: (d: Deed) => boolean;
  newestFirst?: boolean;
  limit?: number;
}

/** Query the log. Pure; returns copies of references (do not mutate). */
export function queryDeeds(log: DeedLogState, q: DeedQuery = {}, catalog?: DeedCatalog): Deed[] {
  const out: Deed[] = [];
  const list = q.newestFirst ? [...log.entries].reverse() : log.entries;
  for (const d of list) {
    if (q.type && d.type !== q.type) continue;
    if (q.types && !q.types.includes(d.type)) continue;
    if (q.typePrefix && !d.type.startsWith(q.typePrefix)) continue;
    if (q.tag && !d.tags.includes(q.tag)) continue;
    if (q.coverCategory && catalog?.[d.type]?.coverCategory !== q.coverCategory) continue;
    if (q.since !== undefined && d.t < q.since) continue;
    if (q.until !== undefined && d.t > q.until) continue;
    if (q.witnessedBy && !d.witnesses.some((w) => w.id === q.witnessedBy && w.weight > 0)) continue;
    if (q.seenByGang && !d.witnesses.some((w) => w.gang && w.weight > 0)) continue;
    if (q.region && d.region !== q.region) continue;
    if (q.owner && d.owner !== q.owner) continue;
    if (q.where && !q.where(d)) continue;
    out.push(d);
    if (q.limit && out.length >= q.limit) break;
  }
  return out;
}

/** Find a deed by sequence number (if still in the ring). */
export function deedBySeq(log: DeedLogState, seq: number): Deed | undefined {
  for (let i = log.entries.length - 1; i >= 0; i--) if (log.entries[i]!.seq === seq) return log.entries[i];
  return undefined;
}
