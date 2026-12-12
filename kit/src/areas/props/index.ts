import type { KitArea } from '../../core';
import { campEntries } from './camp';
import { camp2Entries } from './camp2';
import { demoEntries } from './demo';
import { fenceEntries } from './fence';
import { lootEntries } from './loot';
import { yardEntries } from './yard';
import { yard2Entries } from './yard2';
import { rangeEntries } from './range';
import { streetEntries } from './street';
import { street2Entries } from './street2';

export const entries: KitArea['entries'] = [
  ...rangeEntries,
  ...streetEntries,
  ...street2Entries,
  ...fenceEntries,
  ...campEntries,
  ...camp2Entries,
  ...lootEntries,
  ...yardEntries,
  ...yard2Entries,
  ...demoEntries,
];
