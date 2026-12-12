import type { KitArea } from '../../core';
import { fenceEntries } from './fence';
import { rangeEntries } from './range';
import { streetEntries } from './street';
import { street2Entries } from './street2';

export const entries: KitArea['entries'] = [...rangeEntries, ...streetEntries, ...street2Entries, ...fenceEntries];
