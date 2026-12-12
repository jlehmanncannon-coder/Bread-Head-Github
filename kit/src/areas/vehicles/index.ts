import type { KitArea, KitEntry } from '../../core';
import { smallBoatEntries } from './boats';
import { cartEntries } from './carts';
import { coachEntries } from './coaches';
import { makeDemos } from './demo';
import { noveltyEntries } from './novelty';
import { riverboatEntries } from './riverboat';
import { showEntries } from './show';
import { steamshipEntries } from './steamship';
import { wagonEntries } from './wagons';
import { workBoatEntries } from './workboats';

/**
 * Vehicles area: wagons, carriages and carts (vehicle/road/*), comedy oddities (vehicle/road/novelty),
 * boats (vehicle/water/*) and scale/rigging demos (demo/vehicles). Rail vehicles belong to the rail area.
 */
const road: KitEntry<any>[] = [...wagonEntries, ...coachEntries, ...showEntries, ...cartEntries, ...noveltyEntries];
const water: KitEntry<any>[] = [...smallBoatEntries, ...workBoatEntries, ...riverboatEntries, ...steamshipEntries];

export const entries: KitArea['entries'] = [...road, ...water, ...makeDemos(road, riverboatEntries[0]!)];
