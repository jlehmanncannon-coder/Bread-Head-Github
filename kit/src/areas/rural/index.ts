import type { KitArea } from '../../core';
import { bayouEntries } from './bayou';
import { demoEntries } from './demo';
import { desertEntries } from './desert';
import { farmEntries } from './farm';
import { fortEntries } from './fort';
import { hillsEntries } from './hills';
import { loggingEntries } from './logging';
import { mineEntries } from './mine';
import { ranchEntries } from './ranch';
import { wildEntries } from './wild';

export const entries: KitArea['entries'] = [...ranchEntries, ...farmEntries, ...wildEntries, ...mineEntries, ...loggingEntries, ...bayouEntries, ...desertEntries, ...hillsEntries, ...fortEntries, ...demoEntries];
