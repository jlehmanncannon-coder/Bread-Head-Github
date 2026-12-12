import type { KitArea } from '../../core';
import { americanLoco, consolidationLoco, switcherLoco } from './locos';
import { baggageMailCar, dayCoach, diningCar, expressCar, observationCar, parlourCar, sleepingCar } from './passenger';
import { tenderCoal, tenderWood } from './tenders';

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
];
