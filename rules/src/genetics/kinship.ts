/**
 * Inbreeding (design/horses.md §h.8): Wright's F by the tabular (recursive) kinship method over the stored
 * pedigree, depth-limited to 8 generations. F_foal = kinship(sire, dam).
 * Founder assumptions (genetics.json inbreeding.founder_assumptions): unrelated unless both are from the same
 * wild herd (0.0625) or the same legendary bloodline (0.125).
 */
import type { GeneticsData } from './data';

export interface PedigreeEntry {
  uid: string;
  sire_uid: string | null;
  dam_uid: string | null;
  origin?: { herd_id?: string; bloodline_id?: string };
}
export type PedigreeLookup = (uid: string) => PedigreeEntry | undefined;

/** Build a lookup from any list of records (HorseRecord fits). */
export function pedigreeLookup(entries: Iterable<PedigreeEntry>): PedigreeLookup {
  const m = new Map<string, PedigreeEntry>();
  for (const e of entries) m.set(e.uid, e);
  return (uid) => m.get(uid);
}

export interface KinshipOptions {
  depthLimit?: number;
  sameHerd?: number;
  sameBloodline?: number;
}

export function kinshipOptions(gen: GeneticsData): KinshipOptions {
  const f = gen.inbreeding.founder_assumptions;
  return { depthLimit: f.pedigree_depth_limit_generations, sameHerd: f.same_wild_herd_kinship, sameBloodline: f.same_legendary_bloodline_kinship };
}

/** Kinship coefficient phi(a, b): the probability that random alleles from a and b are identical by descent. */
export function kinship(lookup: PedigreeLookup, a: string, b: string, o: KinshipOptions = {}): number {
  const depth = o.depthLimit ?? 8;
  const sameHerd = o.sameHerd ?? 0.0625;
  const sameLine = o.sameBloodline ?? 0.125;
  // 1. truncate: ancestors within `depth` generations of a or b; parents of the last generation are dropped
  const dist = new Map<string, number>();
  const queue: [string, number][] = [
    [a, 0],
    [b, 0],
  ];
  while (queue.length) {
    const [u, d] = queue.shift()!;
    if ((dist.get(u) ?? Infinity) <= d) continue;
    dist.set(u, d);
    const e = lookup(u);
    if (!e || d >= depth) continue;
    if (e.sire_uid) queue.push([e.sire_uid, d + 1]);
    if (e.dam_uid) queue.push([e.dam_uid, d + 1]);
  }
  const parents = (u: string): [string | null, string | null] => {
    const e = lookup(u);
    if (!e || (dist.get(u) ?? Infinity) >= depth) return [null, null];
    return [e.sire_uid && dist.has(e.sire_uid) ? e.sire_uid : null, e.dam_uid && dist.has(e.dam_uid) ? e.dam_uid : null];
  };
  // 2. generation number: founders 0, else 1 + max(parents). A descendant always ranks above its ancestors.
  const genMemo = new Map<string, number>();
  const generation = (u: string): number => {
    const c = genMemo.get(u);
    if (c !== undefined) return c;
    genMemo.set(u, 0); // cycle guard for corrupt data
    const [s, d] = parents(u);
    const g = s || d ? 1 + Math.max(s ? generation(s) : 0, d ? generation(d) : 0) : 0;
    genMemo.set(u, g);
    return g;
  };
  const founderKinship = (x: string, y: string): number => {
    const ox = lookup(x)?.origin;
    const oy = lookup(y)?.origin;
    if (ox?.bloodline_id && ox.bloodline_id === oy?.bloodline_id) return sameLine;
    if (ox?.herd_id && ox.herd_id === oy?.herd_id) return sameHerd;
    return 0;
  };
  const memo = new Map<string, number>();
  const phi = (x: string | null, y: string | null): number => {
    if (!x || !y) return 0;
    const k = x < y ? `${x}|${y}` : `${y}|${x}`;
    const c = memo.get(k);
    if (c !== undefined) return c;
    let v: number;
    if (x === y) {
      const [s, d] = parents(x);
      v = 0.5 * (1 + phi(s, d));
    } else {
      let [p, q] = generation(x) >= generation(y) ? [x, y] : [y, x];
      let [s, d] = parents(p);
      if (!s && !d) {
        // p has the higher generation number but no parents: both are founders
        [s, d] = parents(q);
        if (!s && !d) v = founderKinship(p, q);
        else {
          [p, q] = [q, p];
          v = 0.5 * (phi(s, q) + phi(d, q));
        }
      } else v = 0.5 * (phi(s, q) + phi(d, q));
    }
    memo.set(k, v);
    return v;
  };
  return phi(a, b);
}

/** F of an individual: kinship of its parents (0 for founders). */
export function inbreedingCoefficient(lookup: PedigreeLookup, uid: string, o: KinshipOptions = {}): number {
  const e = lookup(uid);
  if (!e?.sire_uid || !e.dam_uid) return 0;
  return kinship(lookup, e.sire_uid, e.dam_uid, o);
}

export type InbreedingWarning = 'none' | 'caution' | 'warning' | 'strong';

export function inbreedingWarning(gen: GeneticsData, F: number): InbreedingWarning {
  const w = gen.inbreeding.ui_warning_thresholds;
  return F >= w.strong_warning - 1e-12 ? 'strong' : F >= w.warning - 1e-12 ? 'warning' : F >= w.caution - 1e-12 ? 'caution' : 'none';
}

/** Conception multiplier from inbreeding: max(0.2, 1 - 1.2 F). */
export const inbreedingConceptionMult = (F: number): number => Math.max(0.2, 1 - 1.2 * F);

/** All ancestors (within the depth limit) with their generation distance. */
export function ancestors(lookup: PedigreeLookup, uid: string, depth = 8): Map<string, number> {
  const out = new Map<string, number>();
  const walk = (u: string | null, d: number) => {
    if (!u || d > depth) return;
    if ((out.get(u) ?? Infinity) <= d) return;
    if (d > 0) out.set(u, d);
    const e = lookup(u);
    if (e) {
      walk(e.sire_uid, d + 1);
      walk(e.dam_uid, d + 1);
    }
  };
  walk(uid, 0);
  return out;
}

export interface PairingRelatedness {
  /** F of a foal from this pairing. */
  F: number;
  warning: InbreedingWarning;
  conception_mult: number;
  /** Expected inbreeding depression per trait in score points. */
  depression_points: Record<string, number>;
  /** Shared ancestors (and either parent if it is an ancestor of the other), nearest first. */
  common_ancestors: string[];
}

/** The relatedness check the pedigree book runs before a pairing. */
export function pairingRelatedness(gen: GeneticsData, lookup: PedigreeLookup, sireUid: string, damUid: string): PairingRelatedness {
  const opts = kinshipOptions(gen);
  const F = kinship(lookup, sireUid, damUid, opts);
  const as = ancestors(lookup, sireUid, opts.depthLimit);
  const ad = ancestors(lookup, damUid, opts.depthLimit);
  as.set(sireUid, 0);
  ad.set(damUid, 0);
  const common = [...as.keys()].filter((u) => ad.has(u)).sort((x, y) => as.get(x)! + ad.get(x)! - (as.get(y)! + ad.get(y)!));
  const depression_points: Record<string, number> = {};
  for (const tr of gen.polygenic_traits) depression_points[tr.id] = (tr.inbreeding_depression_points_at_f_0_25 * F) / 0.25;
  return { F, warning: inbreedingWarning(gen, F), conception_mult: inbreedingConceptionMult(F), depression_points, common_ancestors: common };
}
