import type { KitEntry } from '../../core';
import { accents } from './accents';
import { faceExtras } from './face';
import { faceHairs } from './facehair';
import { formalSet } from './formal';
import { garments } from './garments';
import { gearPieces } from './gear';
import { hairs } from './hair';
import { hats } from './hats';
import { neckwear } from './neck';
import type { WearOptions } from './wear';

/** Every attachable piece, in catalogue order. */
export const PIECES: KitEntry<WearOptions>[] = [
  ...hats, ...hairs, ...faceHairs, ...faceExtras, ...neckwear, ...garments, ...accents, ...gearPieces, ...formalSet,
];

export const PIECE_BY_ID: ReadonlyMap<string, KitEntry<WearOptions>> = new Map(PIECES.map((p) => [p.id, p]));
