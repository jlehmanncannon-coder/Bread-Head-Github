import type { KitArea } from '../../core';
import { commercialEntries } from './commercial';
import { residentialEntries } from './residential';
import { institutionEntries } from './institutions';
import { industrialEntries } from './industrial';
import { mansionEntries } from './mansions';
import { expoEntries } from './expo';
import { dockEntries } from './docks';
import { civicEntries } from './civic';
import { demoEntries } from './demos';

export { addBlock, BLOCK_DEFAULTS } from './block';
export type { BlockInfo, BlockOptions, GroundFloor } from './block';
export { Ctx } from './ctx';

export const entries: KitArea['entries'] = [...commercialEntries, ...residentialEntries, ...institutionEntries, ...industrialEntries, ...mansionEntries, ...expoEntries, ...dockEntries, ...civicEntries, ...demoEntries];
