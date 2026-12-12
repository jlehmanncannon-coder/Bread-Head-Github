import type { KitArea } from '../../core';
import { commercialEntries } from './commercial';
import { residentialEntries } from './residential';
import { institutionEntries } from './institutions';
import { industrialEntries } from './industrial';
import { mansionEntries } from './mansions';
import { expoEntries } from './expo';

export { addBlock, BLOCK_DEFAULTS } from './block';
export type { BlockInfo, BlockOptions, GroundFloor } from './block';
export { Ctx } from './ctx';

export const entries: KitArea['entries'] = [...commercialEntries, ...residentialEntries, ...institutionEntries, ...industrialEntries, ...mansionEntries, ...expoEntries];
