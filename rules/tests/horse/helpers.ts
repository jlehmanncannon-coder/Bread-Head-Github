import { SIM_DT } from '../../src/core';
import {
  createHorse,
  derive,
  emptyInput,
  makeTerrain,
  neutralTack,
  referenceStats,
  resolveTack,
  stepHorseInPlace,
  type FeatureTerrainSpec,
  type HorseContext,
  type HorseInput,
  type HorseOutput,
  type HorseState,
  type HorseStats,
  type TackData,
  type TerrainProbe,
} from '../../src/horse';
import { loadData } from '../helpers/data';

export const tackData = (): TackData => loadData<TackData>('horses/tack.json');
export const breedsData = (): any => loadData('horses/breeds.json');

export function flat(surface: FeatureTerrainSpec['baseSurface'] = 'road', extra: Partial<FeatureTerrainSpec> = {}): TerrainProbe {
  return makeTerrain({ baseSurface: surface, regions: [], obstacles: [], ...extra });
}

export interface Rig {
  h: HorseState;
  ctx: HorseContext;
  outs: HorseOutput[];
  t: number;
}

export function rig(opts: { stats?: HorseStats; terrain?: TerrainProbe; mounted?: boolean; bondXp?: number; heading?: number; energy?: number; ctx?: Partial<HorseContext>; x?: number; z?: number } = {}): Rig {
  const stats = opts.stats ?? referenceStats();
  const tack = opts.ctx?.tack ?? neutralTack();
  const d = derive(stats, tack, { hunger: 100, cleanliness: 100, hooves: 100, energy: opts.energy ?? 1 });
  const h = createHorse({ id: 'h1', pos: { x: opts.x ?? 0, y: 0, z: opts.z ?? 0 }, heading: opts.heading ?? Math.PI / 2, bondXp: opts.bondXp ?? 0, derived: d });
  if (opts.energy !== undefined) h.care.energy = opts.energy;
  if (opts.mounted !== false) {
    h.rider.phase = 'mounted';
    h.brain.mode = 'ridden';
  }
  const terrain = opts.terrain ?? flat();
  h.pos.y = terrain.sample(h.pos.x, h.pos.z).height;
  const ctx: HorseContext = { stats, tack, terrain, gameTime: 8 * 3600, ...opts.ctx };
  return { h, ctx, outs: [], t: 0 };
}

export function input(p: Partial<HorseInput> = {}): HorseInput {
  return { ...emptyInput(), ...p };
}

/** Ride for `seconds` with the given input (edges only on the first frame). Returns the last output. */
export function ride(r: Rig, p: Partial<HorseInput> | ((r: Rig) => Partial<HorseInput>), seconds: number, until?: (r: Rig, o: HorseOutput) => boolean): HorseOutput {
  const n = Math.round(seconds / SIM_DT);
  let out!: HorseOutput;
  for (let i = 0; i < n; i++) {
    const part = typeof p === 'function' ? p(r) : p;
    const inp = input(part);
    if (i > 0 && typeof p !== 'function') {
      inp.gaitUp = false;
      inp.gaitDown = false;
      inp.jump = false;
      inp.cruiseToggle = false;
      inp.holdOn = false;
    }
    r.ctx.gameTime += SIM_DT * 30;
    out = stepHorseInPlace(r.h, inp, SIM_DT, r.ctx);
    r.t += SIM_DT;
    r.outs.push(out);
    if (until && until(r, out)) break;
  }
  return out;
}

export const EAST = Math.PI / 2;
export const gallopEast: Partial<HorseInput> = { moveHeld: true, gait: 'gallop', desiredHeading: EAST };

export { resolveTack };
