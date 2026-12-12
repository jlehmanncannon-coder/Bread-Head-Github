/**
 * Gunplay: weapons for every figure, the first-person viewmodel and third-person aim, projectiles in the
 * world, feedback, and the shooting range lab (`/?lab=gunplay`). See README.md in this folder.
 */
import type { GameFeature } from '../../game/features';
import { Gunplay } from './gunplay';
import { installLab } from './lab/lab';

export const feature: GameFeature = {
  name: 'gunplay',
  order: 300,
  requires: ['rules'],
  install(game) {
    const gp = new Gunplay(game);
    gp.install();
  },
  async lab(game, query) {
    await installLab(game, query);
  },
};
