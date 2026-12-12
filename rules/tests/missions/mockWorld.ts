/** A scripted mock world for mission and dialogue tests. Plain fields; tests poke them directly. */
import type { Effect, EffectSink } from '../../src/core';
import type { ObjectiveSpec, PlayerField, Value, WorldFacts } from '../../src/missions';

export class MockWorld implements WorldFacts {
  chapterN = 1;
  playerState: Record<string, Value> = {
    hp: 150, stamina: 100, nerve: 50, cash_c: 1000, polish: 30, grime: 10, decency: 0,
    masked: false, mounted: false, outfit_class: 'low', in_combat: false, outfit: 'work_clothes',
  };
  coverState = { display: 70, gossip: 0 };
  hunches: Record<string, number> = {};
  agencyState = { tier: 0, trail: 0 };
  lawState = { tier: 0, bounty_c: 0 };
  clock = { hour: 10, day: 1 };
  areas = new Set<string>();
  distances: Record<string, number> = {};
  dead = new Set<string>();
  detectedBy = new Set<string>();
  gangSaw = false;
  flags: Record<string, boolean | number | string> = {};
  items: Record<string, number> = {};
  stashedItems = new Set<string>();
  absent = new Set<string>();
  objectiveResults: Record<string, 'done' | 'failed'> = {};
  stats: Record<string, number> = {};

  chapter() { return this.chapterN; }
  player(f: PlayerField) { return this.playerState[f]!; }
  cover(f: 'display' | 'gossip') { return this.coverState[f]; }
  hunch(r: string) { return this.hunches[r] ?? 0; }
  agency(f: 'tier' | 'trail') { return this.agencyState[f]; }
  law(f: 'tier' | 'bounty_c') { return this.lawState[f]; }
  time() { return { ...this.clock }; }
  inArea(a: string) { return this.areas.has(a); }
  distance(a: string, b: string) { return this.distances[`${a}|${b}`] ?? this.distances[`${b}|${a}`] ?? 1000; }
  isAlive(r: string) { return !this.dead.has(r); }
  isDetectedBy(r: string) { return this.detectedBy.has(r); }
  seenByGang() { return this.gangSaw; }
  flag(n: string) { return this.flags[n]; }
  itemCount(i: string) { return this.items[i] ?? 0; }
  isStashed(i: string) { return this.stashedItems.has(i); }
  isPresent(who: string) { return !this.absent.has(who); }
  objectiveStatus(_m: string, o: ObjectiveSpec) { return this.objectiveResults[o.id]; }
  stat(k: string) { return this.stats[k]; }
  setDistance(a: string, b: string, m: number) { this.distances[`${a}|${b}`] = m; }
}

/** A sink that records every Effect and applies the ones the mock world tracks (flags, money). */
export class RecordingSink implements EffectSink {
  effects: Effect[] = [];
  constructor(private world?: MockWorld) {}
  apply(e: Effect): void {
    this.effects.push(e);
    if (!this.world) return;
    if (e.kind === 'flag') this.world.flags[e.key] = e.value;
    if (e.kind === 'money') this.world.playerState.cash_c = Number(this.world.playerState.cash_c) + e.cents;
    if (e.kind === 'cover') this.world.coverState.display += e.delta;
    if (e.kind === 'decency') this.world.playerState.decency = Number(this.world.playerState.decency) + e.delta;
  }
  clear() { this.effects = []; }
}
