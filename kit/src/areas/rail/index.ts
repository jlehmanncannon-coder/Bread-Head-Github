import type { KitArea } from '../../core';
import { americanLoco, consolidationLoco, switcherLoco } from './locos';
import { baggageMailCar, dayCoach, diningCar, expressCar, observationCar, parlourCar, sleepingCar } from './passenger';
import { boxcar, caboose, flatCar, gondolaCar, hopperCar, payrollCar, reeferCar, stockCar, tankCar } from './freight';
import { privatePlunkettCar } from './privatecar';
import { electricStreetcar, handcar, horseStreetcar, velocipede } from './small';
import { tenderCoal, tenderWood } from './tenders';
import { bufferStop, levelCrossing, trackCurve, trackDiamond, trackStraight, trackTurnout } from './track';

export const entries: KitArea['entries'] = [
  americanLoco,
  consolidationLoco,
  switcherLoco,
  tenderCoal,
  tenderWood,
  dayCoach,
  parlourCar,
  diningCar,
  sleepingCar,
  baggageMailCar,
  expressCar,
  observationCar,
  privatePlunkettCar,
  boxcar,
  stockCar,
  flatCar,
  gondolaCar,
  hopperCar,
  tankCar,
  reeferCar,
  caboose,
  payrollCar,
  handcar,
  velocipede,
  horseStreetcar,
  electricStreetcar,
  trackStraight,
  trackCurve,
  trackTurnout,
  trackDiamond,
  bufferStop,
  levelCrossing,
];
import { debugEntry } from './zz_debug';
entries.push(debugEntry(entries));
