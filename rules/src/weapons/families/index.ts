/** Registry: one state machine per action_type in weapons.json. */
import type { Family } from '../kit';
import { revolver } from './revolver';
import { repeater } from './repeater';
import { semiauto } from './semiauto';
import { breakaction } from './breakaction';
import { block } from './block';
import { muzzle } from './muzzle';
import { bow } from './bow';
import { thrown } from './thrown';
import { melee } from './melee';
import { lasso } from './lasso';
import { crank } from './crank';

export const FAMILIES: Record<string, Family> = {
  single_action_revolver: revolver,
  double_action_revolver: revolver,
  semi_auto_pistol: semiauto,
  break_action_pistol: breakaction,
  break_action: breakaction,
  lever: repeater,
  pump: repeater,
  bolt: repeater,
  single_shot_block: block,
  muzzleloader: muzzle,
  bow,
  thrown,
  melee,
  lasso,
  crank_gun: crank,
};
