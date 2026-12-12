import type { KitArea } from '../../core';
import { trestle, trussBridge, tunnelPortal, viaduct } from './bridges';
import {
  coalingStage,
  depot,
  engineShed,
  mailCrane,
  platform,
  roundhouse,
  sandHouse,
  sectionHouse,
  semaphore,
  telegraphPole,
  turntable,
  waterColumn,
  waterTower,
} from './buildings';
import { demoDepotScene, demoFreightTrain, demoPassengerTrain, demoTrestleTrain } from './demos';
import { boxcar, caboose, flatCar, gondolaCar, hopperCar, payrollCar, reeferCar, stockCar, tankCar } from './freight';
import { americanLoco, consolidationLoco, switcherLoco } from './locos';
import { baggageMailCar, dayCoach, diningCar, expressCar, observationCar, parlourCar, sleepingCar } from './passenger';
import { privatePlunkettCar } from './privatecar';
import { electricStreetcar, handcar, horseStreetcar, velocipede } from './small';
import { tenderCoal, tenderWood } from './tenders';
import { bufferStop, levelCrossing, trackCurve, trackDiamond, trackStraight, trackTurnout } from './track';

/**
 * The `rail` area: locomotives, cars, small rail vehicles, track generators, line-side
 * structures and demo scenes. See common.ts for the shared conventions (origins, rail head,
 * coupler height) and each entry's `meta` for the numbers the game needs.
 */
export const entries: KitArea['entries'] = [
  // vehicle/rail/loco
  americanLoco,
  consolidationLoco,
  switcherLoco,
  tenderCoal,
  tenderWood,
  // vehicle/rail/passenger
  dayCoach,
  parlourCar,
  diningCar,
  sleepingCar,
  baggageMailCar,
  expressCar,
  observationCar,
  privatePlunkettCar,
  // vehicle/rail/freight
  boxcar,
  stockCar,
  flatCar,
  gondolaCar,
  hopperCar,
  tankCar,
  reeferCar,
  caboose,
  payrollCar,
  // vehicle/rail/small
  handcar,
  velocipede,
  horseStreetcar,
  electricStreetcar,
  // rail/track
  trackStraight,
  trackCurve,
  trackTurnout,
  trackDiamond,
  bufferStop,
  levelCrossing,
  // rail/structure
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
  // demo/rail
  demoPassengerTrain,
  demoFreightTrain,
  demoDepotScene,
  demoTrestleTrain,
];
