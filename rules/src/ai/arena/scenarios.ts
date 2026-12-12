/**
 * Arena scenario sets. `smallTown` is the first-playable set from p.4: a street, 6 buildings, crates, barrels, a water
 * trough, fences and a wagon. Scenarios are data plus a spawn function, so designers can add their own easily.
 */
import type { Vec3 } from '../../core';
import type { AiData } from '../data';
import { addNpc, addSquad, createArena, makeRuntime, type ArenaRuntime } from './arena';
import { boxFrom, type ABox } from './geometry';
import type { BotPolicy } from './playerBot';

export const TOWN_BOUNDS = { min: { x: 0, y: 0, z: 0 }, max: { x: 80, y: 10, z: 40 } };

export function smallTownBoxes(): ABox[] {
  const b: ABox[] = [];
  // Buildings (north side z 3..13, south side z 27..37), with alleys between them.
  b.push(boxFrom('bank', 'wall', 16, 8, 12, 4.5, 10, { landmark: 'the bank', material: 'brick' }));
  b.push(boxFrom('hotel', 'wall', 36, 8, 12, 5, 10, { landmark: 'the hotel' }));
  b.push(boxFrom('livery', 'wall', 58, 8, 14, 4, 10, { landmark: 'the livery' }));
  b.push(boxFrom('saloon', 'wall', 20, 32, 14, 5, 10, { landmark: 'the saloon' }));
  b.push(boxFrom('store', 'wall', 40, 32, 12, 4, 10, { landmark: 'the feed store' }));
  b.push(boxFrom('jail', 'wall', 62, 32, 12, 4, 10, { landmark: 'the jail', material: 'stone' }));
  // Street cover.
  const crates: [number, number][] = [
    [22, 16.5],
    [25, 23.5],
    [31, 17.5],
    [37, 22.5],
    [43, 16.5],
    [47, 23.5],
    [53, 18.5],
    [56, 23.5],
    [63, 17],
    [67, 22],
    [71, 18.5],
  ];
  crates.forEach(([x, z], i) => b.push(boxFrom(`crate_${i}`, 'cover_low', x, z, 1.4, 1.05, 1.0, { landmark: i % 2 ? 'the crates' : 'the stacked crates', material: 'pine' })));
  b.push(boxFrom('barrel_0', 'cover_low', 28, 20.5, 0.8, 1.1, 0.8, { landmark: 'the barrels', material: 'hardwood' }));
  b.push(boxFrom('barrel_1', 'cover_low', 46, 19.5, 0.8, 1.1, 0.8, { landmark: 'the barrels', material: 'hardwood' }));
  b.push(boxFrom('barrel_2', 'cover_low', 60, 20, 0.8, 1.1, 0.8, { landmark: 'the barrels', material: 'hardwood' }));
  b.push(boxFrom('trough', 'cover_low', 34, 15.2, 2.6, 1.0, 0.8, { landmark: 'the water trough', material: 'hardwood' }));
  b.push(boxFrom('wagon', 'cover_high', 50, 15.5, 4.2, 1.7, 2.0, { landmark: 'the wagon', material: 'hardwood' }));
  b.push(boxFrom('fence_w', 'cover_low', 10, 25, 5, 1.1, 0.25, { landmark: 'the fence' }));
  b.push(boxFrom('fence_e', 'cover_low', 74, 15, 5, 1.1, 0.25, { landmark: 'the fence' }));
  b.push(boxFrom('table', 'cover_low', 13, 15.5, 1.6, 1.0, 1.0, { landmark: 'the porch table', material: 'hardwood' }));
  return b;
}

export interface ScenarioOptions {
  seed: number;
  preset?: string;
  policy?: BotPolicy;
}

/** p.4 first scenario: five outlaws (first_playable_town_five) in the small town against the player. */
export function fiveOutlaws(data: AiData, o: ScenarioOptions): ArenaRuntime {
  const arena = createArena(data, { seed: o.seed, ...(o.preset ? { preset: o.preset } : {}), boxes: smallTownBoxes(), bounds: TOWN_BOUNDS, player: { pos: { x: 5, y: 0, z: 20 }, policy: o.policy ?? 'peeker' } });
  // Seed-dependent jitter on spawn positions (deterministic) so 200 seeds are 200 different fights.
  const base: Vec3[] = [
    { x: 69, y: 0, z: 19.5 },
    { x: 65, y: 0, z: 24.5 },
    { x: 61, y: 0, z: 16.5 },
    { x: 63, y: 0, z: 21 },
    { x: 70, y: 0, z: 23.5 },
  ];
  const jit = (i: number, k: number) => (((o.seed * 2654435761 + i * 97 + k * 13) >>> 0) % 1000) / 1000 - 0.5;
  const pos = base.map((p, i) => ({ x: p.x + jit(i, 0) * 3, y: 0, z: p.z + jit(i, 1) * 2 }));
  addSquad(arena, data, 'first_playable_town_five', pos, { idPrefix: 'outlaw' });
  return makeRuntime(arena, data);
}

/** Any squad template in the town (every archetype spawns through some template or solo in the arena tests). */
export function townWithSquad(data: AiData, template: string, o: ScenarioOptions & { agency?: boolean; opening?: string }): ArenaRuntime {
  const arena = createArena(data, { seed: o.seed, ...(o.preset ? { preset: o.preset } : {}), boxes: smallTownBoxes(), bounds: TOWN_BOUNDS, player: { pos: { x: 5, y: 0, z: 20 }, policy: o.policy ?? 'peeker' }, agency: !!o.agency });
  const t = data.templateById[template]!;
  let n = 0;
  for (const m of t.members) n += m.count ?? 1;
  const pos: Vec3[] = [];
  for (let i = 0; i < n; i++) pos.push({ x: 60 + (i % 4) * 3, y: 0, z: 16 + Math.floor(i / 4) * 4 + (i % 2) * 2 });
  addSquad(arena, data, template, pos, { idPrefix: template, ...(o.opening ? { opening: o.opening } : {}) });
  return makeRuntime(arena, data);
}

/** A single archetype (solo squad) in the town, for the every-archetype test. */
export function townWithArchetype(data: AiData, archetype: string, o: ScenarioOptions): ArenaRuntime {
  const a = data.archetypeById[archetype]!;
  const agency = a.class === 'agent';
  const arena = createArena(data, { seed: o.seed, ...(o.preset ? { preset: o.preset } : {}), boxes: smallTownBoxes(), bounds: TOWN_BOUNDS, player: { pos: { x: 5, y: 0, z: 20 }, policy: o.policy ?? 'peeker' }, agency });
  addNpc(arena, data, `${archetype}_0`, archetype, { x: 40, y: 0, z: 20 });
  return makeRuntime(arena, data);
}

/** Plunkett capture: an agency squad around an idle or running player in the open. */
export function captureScene(data: AiData, template: string, o: ScenarioOptions): ArenaRuntime {
  const arena = createArena(data, { seed: o.seed, ...(o.preset ? { preset: o.preset } : {}), boxes: smallTownBoxes(), bounds: TOWN_BOUNDS, player: { pos: { x: 30, y: 0, z: 20 }, policy: o.policy ?? 'idle' }, agency: true });
  const t = data.templateById[template]!;
  let n = 0;
  for (const m of t.members) n += m.count ?? 1;
  const pos: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + (o.seed % 7) * 0.3;
    pos.push({ x: 30 + Math.cos(ang) * 18, y: 0, z: 20 + Math.sin(ang) * 4 });
  }
  addSquad(arena, data, template, pos, { idPrefix: 'agent', opening: 'polite_approach' });
  return makeRuntime(arena, data);
}
