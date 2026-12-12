/**
 * Recipe registry: piece kind -> builder. Add a new kind of dressing by writing a builder
 * (ctx, piece) => void that draws into ctx.sink for ctx.lod, registering it here, and emitting
 * pieces of that kind from a planner (plan/*.ts).
 */
import type { Piece } from '../plan/types';
import type { BuildCtx } from './ctx';
import { buildCrib, buildLid, buildPortal, buildSpan } from './structures';
import { buildCrossbuck, buildMilepost, buildPole, buildSectionHouse, buildSwitchStand, buildWaterTower, buildWhistle } from './lineside';
import { buildFootbridge, buildFordPost, buildKit, buildLitter, buildPlankSign, buildRoadBridge, buildSignpost } from './roadside';

export type Recipe = (ctx: BuildCtx, p: Piece) => void;

export const RECIPES: Record<string, Recipe> = {
  span: buildSpan,
  lid: buildLid,
  portal: buildPortal,
  crib: buildCrib,
  crib_wall: buildCrib,
  tpole: buildPole,
  milepost: buildMilepost,
  whistle: buildWhistle,
  crossbuck: buildCrossbuck,
  switch_stand: buildSwitchStand,
  water_tower: buildWaterTower,
  section_house: buildSectionHouse,
  signpost: buildSignpost,
  plank_sign: buildPlankSign,
  ford_post: buildFordPost,
  road_bridge: buildRoadBridge,
  footbridge: buildFootbridge,
  litter: buildLitter,
  kit: buildKit,
};

/** Other modules (land, POIs) register their recipes here. */
export function registerRecipes(more: Record<string, Recipe>): void {
  Object.assign(RECIPES, more);
}
