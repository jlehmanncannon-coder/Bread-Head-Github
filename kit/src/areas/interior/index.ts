import type { KitArea } from '../../core';
import { demoEntries } from './demos';
import { fancyEntries } from './fancy';
import { homeEntries } from './home';
import { itemsA } from './items_a';
import { itemsB } from './items_b';
import { home2Entries } from './home2';
import { lawEntries } from './law';
import { saloonEntries } from './saloon';
import { shopEntries } from './shop';

export const entries: KitArea['entries'] = [...saloonEntries, ...shopEntries, ...lawEntries, ...homeEntries, ...home2Entries, ...fancyEntries, ...itemsA, ...itemsB, ...demoEntries];
