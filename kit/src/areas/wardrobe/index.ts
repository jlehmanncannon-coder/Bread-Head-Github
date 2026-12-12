import type { KitArea } from '../../core';
import { fitSheets } from './demos';
import { faceHairs } from './facehair';
import { hairs } from './hair';
import { hats } from './hats';
import { mannequin } from './mannequin';

const byId = (list: typeof hats, id: string) => list.find((e) => e.id === id)!;

const fits = [
  ...fitSheets('demo_wardrobe_fit_hats', 'Fit check: hats', hats.map((entry) => ({ entry })), 'bust'),
  ...fitSheets('demo_wardrobe_fit_hair', 'Fit check: hair', hairs.map((entry) => ({ entry })), 'bust'),
  ...fitSheets('demo_wardrobe_fit_hair_hat', 'Fit check: hair under a hat', hairs.map((entry) => ({ entry, options: { underHat: true }, with: [{ entry: byId(hats, 'wear_hat_gambler') }] })), 'bust'),
  ...fitSheets('demo_wardrobe_fit_face_hair', 'Fit check: facial hair', faceHairs.map((entry) => ({ entry })), 'bust'),
];

export const entries: KitArea['entries'] = [mannequin, ...hats, ...hairs, ...faceHairs, ...fits];
