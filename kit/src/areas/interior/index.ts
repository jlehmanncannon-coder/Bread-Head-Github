import type { KitArea } from '../../core';
import { saloonEntries } from './saloon';
import { shopEntries } from './shop';

export const entries: KitArea['entries'] = [...saloonEntries, ...shopEntries];
