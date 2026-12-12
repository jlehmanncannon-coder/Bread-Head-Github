/**
 * Gunplay: weapons for every figure, the first-person viewmodel and third-person aim, projectiles in the
 * world, feedback, and the shooting range lab (`/?lab=gunplay`). See README.md in this folder.
 */
import type { GameFeature } from '../../game/features';
import { Gunplay } from './gunplay';
import { installLab } from './lab/lab';

let instance: Gunplay | null = null;

export const feature: GameFeature = {
  name: 'gunplay',
  order: 300,
  requires: ['rules'],
  install(game) {
    instance = new Gunplay(game);
    instance.install();
  },
  async lab(game, query) {
    if (!instance) throw new Error('gunplay is not installed');
    await installLab(game, instance, query);
  },
};
