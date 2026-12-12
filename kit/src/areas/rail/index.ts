import type { KitArea } from '../../core';
import { americanLoco, consolidationLoco, switcherLoco } from './locos';
import { baggageMailCar, dayCoach, diningCar, expressCar, observationCar, parlourCar, sleepingCar } from './passenger';
import { boxcar, caboose, flatCar, gondolaCar, hopperCar, payrollCar, reeferCar, stockCar, tankCar } from './freight';
import { privatePlunkettCar } from './privatecar';
import { electricStreetcar, handcar, horseStreetcar, velocipede } from './small';
import { tenderCoal, tenderWood } from './tenders';
import { trestle, trussBridge, tunnelPortal, viaduct } from './bridges';
import { coalingStage, depot, engineShed, mailCrane, platform, roundhouse, sandHouse, sectionHouse, semaphore, telegraphPole, turntable, waterColumn, waterTower } from './buildings';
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
  trestle,
  trussBridge,
  viaduct,
  tunnelPortal,
  waterTower,
  coalingStage,
  sandHouse,
  depot,
  platform,
  sectionHouse,
  semaphore,
  telegraphPole,
  mailCrane,
  turntable,
  roundhouse,
  engineShed,
  waterColumn,
  demoPassengerTrain,
  demoFreightTrain,
  demoDepotScene,
  demoTrestleTrain,
];
import { demoDepotScene, demoFreightTrain, demoPassengerTrain, demoTrestleTrain } from './demos';
import { debugEntry } from './zz_debug';
entries.push(debugEntry(entries));
