import type { KitArea } from '../../core';
import { americanLoco, consolidationLoco, switcherLoco } from './locos';
import { tenderCoal, tenderWood } from './tenders';

export const entries: KitArea['entries'] = [americanLoco, consolidationLoco, switcherLoco, tenderCoal, tenderWood];
