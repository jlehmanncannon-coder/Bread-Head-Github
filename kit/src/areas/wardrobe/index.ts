import type { KitArea, KitEntry } from '../../core';
import { accents } from './accents';
import { fitSheets, type FitItem } from './demos';
import { faceExtras } from './face';
import { faceHairs } from './facehair';
import { formalSet } from './formal';
import { garments } from './garments';
import { gearPieces } from './gear';
import { hairs } from './hair';
import { hats } from './hats';
import { mannequin } from './mannequin';
import { neckwear } from './neck';
import { lineup, outfitEntries } from './outfits';
import { PIECE_BY_ID } from './registry';
import type { WearOptions } from './wear';

export { OUTFITS, dress } from './outfits';
export { PIECES, PIECE_BY_ID } from './registry';
export { ATTACH, ATTACH_NAMES, RIG, HEAD } from './rig';
export { SKIN, HAIR, CLOTH, FELT, TRIM, col } from './palette';

/** One fit-sheet item; sided pieces are shown on both sides. */
const item = (entry: KitEntry<WearOptions>): FitItem =>
  entry.variants?.some((v) => v.id === 'left') ? { entry, with: [{ entry, options: { side: 'l' } }] } : { entry };

const gambler = PIECE_BY_ID.get('wear_hat_gambler')!;

const fits = [
  ...fitSheets('demo_wardrobe_fit_hats', 'Fit check: hats', hats.map(item), 'bust'),
  ...fitSheets('demo_wardrobe_fit_hair', 'Fit check: hair', hairs.map(item), 'bust'),
  ...fitSheets('demo_wardrobe_fit_hair_hat', 'Fit check: hair under a hat', hairs.map((entry) => ({ entry, options: { underHat: true }, with: [{ entry: gambler }] })), 'bust'),
  ...fitSheets('demo_wardrobe_fit_face_hair', 'Fit check: facial hair', faceHairs.map(item), 'bust'),
  ...fitSheets('demo_wardrobe_fit_face', 'Fit check: face extras', faceExtras.map(item), 'bust'),
  ...fitSheets('demo_wardrobe_fit_torso', 'Fit check: neck and torso', [...neckwear, ...garments, ...accents].map(item), 'upper', 8),
  ...fitSheets('demo_wardrobe_fit_gear', 'Fit check: gear', gearPieces.map(item), 'full', 8),
  ...fitSheets('demo_wardrobe_fit_formal', 'Fit check: formal set', formalSet.map(item), 'upper', 12),
];

export const entries: KitArea['entries'] = [
  mannequin,
  ...hats, ...hairs, ...faceHairs, ...faceExtras, ...neckwear, ...garments, ...accents, ...gearPieces, ...formalSet,
  ...outfitEntries, lineup, ...fits,
];
