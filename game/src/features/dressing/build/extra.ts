/** Registers the recipes for working land and points of interest (kept apart from the railway's). */
import { registerRecipes } from './recipes';
import { LAND_RECIPES } from './land_recipes';
import { POI_RECIPES } from './poi_recipes';

export function registerExtraRecipes(): void {
  registerRecipes(LAND_RECIPES);
  registerRecipes(POI_RECIPES);
}
