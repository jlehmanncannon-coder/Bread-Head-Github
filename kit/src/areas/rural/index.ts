import type { KitArea } from '../../core';
import { bayouEntries } from './bayou';
import { farmEntries } from './farm';
import { loggingEntries } from './logging';
import { mineEntries } from './mine';
import { ranchEntries } from './ranch';
import { wildEntries } from './wild';

export const entries: KitArea['entries'] = [...ranchEntries, ...farmEntries, ...wildEntries, ...mineEntries, ...loggingEntries, ...bayouEntries];
