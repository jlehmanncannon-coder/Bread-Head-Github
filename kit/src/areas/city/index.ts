import type { KitArea } from '../../core';
import { commercialEntries } from './commercial';
import { residentialEntries } from './residential';

export { addBlock, BLOCK_DEFAULTS } from './block';
export type { BlockInfo, BlockOptions, GroundFloor } from './block';
export { Ctx } from './ctx';

export const entries: KitArea['entries'] = [...commercialEntries, ...residentialEntries];
