import type { KitArea } from '../../core';
import { smallBoatEntries } from './boats';
import { cartEntries } from './carts';
import { coachEntries } from './coaches';
import { noveltyEntries } from './novelty';
import { riverboatEntries } from './riverboat';
import { showEntries } from './show';
import { wagonEntries } from './wagons';
import { workBoatEntries } from './workboats';

export const entries: KitArea['entries'] = [...wagonEntries, ...coachEntries, ...showEntries, ...cartEntries, ...noveltyEntries, ...smallBoatEntries, ...workBoatEntries, ...riverboatEntries];
