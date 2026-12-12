import type { KitArea } from '../../core';
import { farmEntries } from './farm';
import { ranchEntries } from './ranch';

export const entries: KitArea['entries'] = [...ranchEntries, ...farmEntries];
