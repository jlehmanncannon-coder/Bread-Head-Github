import type { KitArea } from '../../core';
import { coachEntries } from './coaches';
import { wagonEntries } from './wagons';

export const entries: KitArea['entries'] = [...wagonEntries, ...coachEntries];
