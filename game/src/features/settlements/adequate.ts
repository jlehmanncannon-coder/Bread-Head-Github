/**
 * ADEQUATE, hand-tuned. The first town the player sees, so its plan is pinned here rather than
 * generated: Main Street is the Territorial Pike as it runs in from the west, the H.T. main line runs
 * parallel to the south with the depot, platform and water tower between them, and the Chapter 1
 * buildings sit where the scenes need them:
 *
 *  - The Reasonable Saloon: middle of Main Street, north side, facing the depot across the street, so
 *    the Lasso Brigade can form its semicircle "across main street" outside its window (ch1_cordially_invited).
 *  - Brandt's Gunsmithing: "a narrow shop on Adequate's main street" (ch1_fine_craftsmanship).
 *  - Fitch's sheriff's office and jail: on Main Street, next to the saloon, with the wanted board
 *    outside, so Cash "passes the jail" riding in from the town line (ch1_overdressed, ch1_the_mail_must_go).
 *  - Haverty's General Store and Crump's Livery (with its corral) on the same street (ch1_overdressed).
 *  - The siding beside the main line, opposite the depot, kept clear for the Courtesy (ch1_cordially_invited).
 *  - A white church and the water tower read from the rise as you ride in.
 *
 * Coordinates are metres relative to the centre (5600, 6400). Main Street runs west to east, from
 * s = 0 at its west end to s = 266 at the crossroads where the branch line, the Buttermilk road, the
 * Bayou road and the Middling trail meet. Side +1 is the north side, -1 the south side.
 */
import type { SettlementOverride } from './planner';

export const ADEQUATE: SettlementOverride = {
  shape: 'main_street',
  anchor: [-90, -6],
  popSign: '412',
  enterable: ['saloon', 'general_store', 'gunsmith', 'livery', 'sheriff'],
  streets: [
    { id: 'main', name: 'Main Street', kind: 'main', width: 18, pts: [[-262, -15.2], [-131, -7.6], [4, 0.2]] },
    { id: 'second', name: 'Second Street', kind: 'side', width: 12, pts: [[-258, -60], [-130, -51], [-24, -45]] },
    { id: 'also', name: 'Also Street', kind: 'cross', width: 10, pts: [[-209, -21], [-211, -88]] },
    { id: 'ordinance', name: 'Ordinance Street', kind: 'cross', width: 10, pts: [[-123, -16], [-125, -88]] },
    { id: 'pike_east', name: 'Pike Road', kind: 'lane', width: 10, road: 'territorial_pike', from: 26, to: 300 },
    { id: 'middling', name: 'Middling Trail', kind: 'lane', width: 8, road: 'middling_trail', from: 22, to: 300 },
    { id: 'bayou', name: 'Bayou Road', kind: 'lane', width: 8, road: 'bayou_road', from: 70, to: 330 },
  ],
  // the depot sits by the rails straight across Main Street from the saloon
  stationAt: 0,
  siding: { rail: 'ht_main_line', from: -150, to: 60, side: -1 },
  slots: [
    // north side, west to east
    { kind: 'livery', street: 'main', side: 1, s: 22, w: 15, d: 20, interior: true, paint: 'red' },
    { kind: 'blacksmith', street: 'main', side: 1, s: 38, w: 12, d: 12 },
    { kind: 'undertaker', street: 'main', side: 1, s: 66, w: 8, d: 16, paint: 'navy' },
    { kind: 'barber', street: 'main', side: 1, s: 75.5, w: 7, d: 13, paint: 'pink' },
    { kind: 'doctor', street: 'main', side: 1, s: 84.5, w: 9, d: 14, paint: 'sage' },
    { kind: 'tailor', street: 'main', side: 1, s: 94, w: 8, d: 14 },
    { kind: 'hotel', street: 'main', side: 1, s: 109, w: 15, d: 19, storeys: 3, paint: 'cream' },
    { kind: 'gunsmith', street: 'main', side: 1, s: 143, w: 8, d: 15, interior: true, paint: 'teal' },
    { kind: 'general_store', street: 'main', side: 1, s: 154.5, w: 13, d: 18, storeys: 2, interior: true, paint: 'mustard' },
    { kind: 'saloon', street: 'main', side: 1, s: 170, w: 15, d: 20, storeys: 2, interior: true, paint: 'red' },
    { kind: 'sheriff', street: 'main', side: 1, s: 186, w: 11, d: 16, interior: true, paint: 'white' },
    { kind: 'bank', street: 'main', side: 1, s: 199, w: 11, d: 16, storeys: 2 },
    { kind: 'post_office', street: 'main', side: 1, s: 211, w: 9, d: 14 },
    { kind: 'newspaper', street: 'main', side: 1, s: 222, w: 10, d: 15 },
    // south side: between the street and the rails
    { kind: 'saloon', street: 'main', side: -1, s: 230, w: 12, d: 17, storeys: 2, paint: 'plum' },
    // Second Street: the church at the west end where the road crests the rise, then the school and opera house
    { kind: 'church', street: 'second', side: 1, s: 24, w: 11, d: 20 },
    { kind: 'school', street: 'second', side: 1, s: 62, w: 9, d: 15 },
    { kind: 'opera_house', street: 'second', side: 1, s: 150, w: 16, d: 18, storeys: 2, paint: 'plum' },
    { kind: 'bathhouse', street: 'second', side: -1, s: 96, w: 10, d: 15 },
    { kind: 'stable', street: 'second', side: 1, s: 205, w: 14, d: 20 },
  ],
  fixed: [
    // the stockyards south of the main line by the wye (world data yard adequate_stockyards at 5700, 6520)
    { kind: 'stockyards', x: 105, z: 118, faceDeg: 12, w: 60, d: 40 },
  ],
  graveyard: [6050, 6050],
};
