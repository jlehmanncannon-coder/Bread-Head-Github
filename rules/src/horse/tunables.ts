/**
 * Every number from design/horses.md that drives the simulation, in one plain object.
 * The doc has no tunables JSON under /data (only breeds, genetics, tack and coats), so the defaults live here
 * and can be overridden per call through HorseContext.tunables (the A/B knobs of §l.1b are all in here).
 */
import type { SurfaceId } from './ports';

export type Gait = 'reverse' | 'halt' | 'walk' | 'trot' | 'amble' | 'canter' | 'gallop' | 'push' | 'swim';
/** The forward ladder the player selects from (amble replaces trot when enabled). */
export const GAIT_LADDER: readonly Gait[] = ['halt', 'walk', 'trot', 'canter', 'gallop'];
/** Order for "cap at" comparisons. */
export const GAIT_RANK: Record<Gait, number> = { reverse: 0, halt: 0, walk: 1, swim: 1, trot: 2, amble: 2, canter: 3, gallop: 4, push: 5 };

export interface SurfaceRow {
  speed: number;
  accel: number;
  grip: number;
  stamina: number;
  /** Gait cap from the surface itself (deep mud, deep snow). */
  cap?: Gait;
  /** Unshod horses on this surface get speed × 0.85 extra (tack shoes_barefoot carries it as surface_speed_mult). */
  loud?: boolean;
}

export const SURFACES: Record<SurfaceId, SurfaceRow> = {
  road: { speed: 1.0, accel: 1.0, grip: 1.0, stamina: 0.9 },
  grass: { speed: 1.0, accel: 1.0, grip: 0.95, stamina: 1.0 },
  tall_grass: { speed: 0.95, accel: 0.95, grip: 0.95, stamina: 1.05 },
  forest: { speed: 0.95, accel: 0.95, grip: 0.9, stamina: 1.05 },
  stone: { speed: 0.95, accel: 0.95, grip: 0.85, stamina: 1.1 },
  boardwalk: { speed: 1.0, accel: 1.0, grip: 0.9, stamina: 1.0, loud: true },
  sand: { speed: 0.82, accel: 0.75, grip: 0.8, stamina: 1.3 },
  mud: { speed: 0.85, accel: 0.8, grip: 0.6, stamina: 1.25 },
  mud_deep: { speed: 0.6, accel: 0.6, grip: 0.5, stamina: 1.6, cap: 'canter' },
  snow_shallow: { speed: 0.9, accel: 0.9, grip: 0.7, stamina: 1.15 },
  snow_deep: { speed: 0.6, accel: 0.6, grip: 0.65, stamina: 1.6, cap: 'canter' },
  ice: { speed: 0.9, accel: 0.6, grip: 0.4, stamina: 1.0 },
  rail_ballast: { speed: 0.92, accel: 0.9, grip: 0.85, stamina: 1.1 },
  track: { speed: 0.85, accel: 0.85, grip: 0.85, stamina: 1.1 },
  bridge: { speed: 1.0, accel: 1.0, grip: 0.9, stamina: 1.0, loud: true },
  // The doc gives only G for shallow water; speed comes from the water table.
  shallow_water: { speed: 1.0, accel: 1.0, grip: 0.5, stamina: 1.0 },
};

/** Tack shoe rows use a few coarser keys; a surface missing from a shoe row falls back to these, then to 1.0. */
export const SHOE_SURFACE_FALLBACK: Partial<Record<SurfaceId, SurfaceId>> = { mud_deep: 'mud' };

export interface WaterBand {
  maxRatio: number;
  state: 'dry' | 'splash' | 'wade' | 'deep_wade' | 'transition' | 'swim';
  cap: Gait;
  speedMult: number;
}

export const HORSE_TUNABLES = {
  // §b.1 gaits
  walk: { base: 1.6, perScore: 0.004 },
  trot: { base: 3.4, perScore: 0.008 },
  amble: { base: 4.0, perScore: 0.012, qBase: 0.85, qPer: 0.15 },
  canter: { base: 6.0, perScore: 0.016 },
  gallop: { base: 11.5, perScore: 0.055 },
  pushMult: 1.1,
  reverseSpeed: 1.0,
  sidestepSpeed: 1.2,
  kSize: { a: 0.55, b: 0.3, min: 0.8, max: 1.0 },
  kMass: { ref: 550, per: 0.00025, min: 0.85, max: 1.03 },
  kCond: { base: 0.925, per: 0.075 },
  // §b.2 acceleration
  a0: { base: 2.6, perScore: 0.028 },
  accelFalloff: 0.55,
  decelCoast: 3.0,
  decelBrake: 9.0,
  decelHardPlant: 11.0,
  // §b.3 turning
  omegaMaxDeg: { halt: 100, reverse: 60, walk: 110, trot: 95, amble: 95, canter: 75, gallop: 55, push: 45, swim: 45 } as Record<Gait, number>,
  handling: { base: 0.85, perAgility: 0.003, massPenalty: 0.15, massRef: 550, massSpan: 400 },
  yawTau: 0.1,
  keyboardSteerRamp: 0.25,
  stickSteerExponent: 1.6,
  maxLeanDeg: 12,
  riderLeanMult: 1.2,
  leanTau: 0.12,
  pitchTau: 0.12,
  gripBudget: 15.0,
  skid: { duration: 0.6, staminaCost: 10, maxSlipDeg: 20, realignDegPerS: 60, minSpeed: 6.0, lag: 0.35, scrubDecel: 2.0 },
  leadHoldS: 0.6,
  /** Camera-relative steering: "more than 135° from heading at walk or faster means slow down". */
  cameraReverseDeg: 135,
  /** Heading controller gain for camera-relative steering (1/s), with lag compensation by yawTau. */
  headingGain: 25.0,
  // §b.4 slopes
  slope: {
    uphillStart: 0.05,
    uphillSpeedPer: 0.9,
    uphillSpeedMin: 0.25,
    uphillDrainPer: 2.5,
    gallopCapUp: 0.45,
    refuseUp: 0.84,
    slideBack: 1.5,
    canterCapDown: -0.35,
    walkCapDown: -0.6,
    refuseDown: -0.84,
    crossSlopeDeg: 30,
    crossSlopeSpeed: 0.7,
    crossSlopeSlip: 0.3,
  },
  wetness: { speedPer: 0.15, gripPer: 0.4 },
  heatDrainMult: 1.3,
  water: [
    { maxRatio: 0.0001, state: 'dry', cap: 'push', speedMult: 1.0 },
    { maxRatio: 0.15, state: 'splash', cap: 'gallop', speedMult: 0.9 },
    { maxRatio: 0.4, state: 'wade', cap: 'canter', speedMult: 0.65 },
    { maxRatio: 0.75, state: 'deep_wade', cap: 'trot', speedMult: 0.4 },
    { maxRatio: 0.9, state: 'transition', cap: 'walk', speedMult: 0.3 },
  ] as WaterBand[],
  swim: {
    enterRatio: 0.9,
    exitRatio: 0.75,
    speed: 1.4,
    perBond: 0.1,
    exhaustedSpeedMult: 0.7,
    exhaustedHpPerS: 2,
    exhaustedSlideOffS: 20,
    currentRefuseMps: 2,
    currentRefuseRatio: 0.4,
    currentBondOk: 4,
    driftFrac: 0.6,
    exitBankDeg: 35,
  },
  // §b.5 stamina
  stamina: {
    base: 100,
    energyBase: 0.7,
    energyPer: 0.35,
    rates: { reverse: 8, halt: 8, walk: 6, trot: 4, amble: 4, canter: 1.5, swim: -3, gallop: -1.2, push: -8 } as Record<Gait, number>,
    jumpCost: 4,
    dropJumpCost: 10,
    regenDelay: 1.0,
    bellows: 1.3,
    loadPer: 0.6,
    loadFree: 0.5,
    windedS: 5,
    gallopReallow: 25,
    pushReallow: 40,
    pushHoldS: 0.3,
    energyPerKmFast: 0.01,
    refStaminaMax: 150,
    secondWindRefill: 0.6,
    secondWindCooldownGameS: 3600,
  },
  // §b.6 jumping
  jump: {
    minRunUp: 4,
    maxApproachDeg: 35,
    heightBase: 1.0,
    heightPerAgility: 0.006,
    wobbleMult: 0.6,
    gapBase: 4.0,
    gapPerAgility: 0.04,
    gapSpeedMult: 0.55,
    airFast: 0.55,
    airTrot: 0.45,
    hopHeight: 0.4,
    hopAir: 0.4,
    freeJumpHeight: 0.6,
    clearance: 0.15,
    refuseSlowSpeed: 3,
    refuseSlowHeight: 0.8,
    refuseS: 1.0,
    jolt: { maxBond: 0, maxCourage: 30, s: 0.6 },
    stepHeight: 0.45,
  },
  // §b.7 collisions and drops
  collision: {
    bumpBelow: 5,
    crashAbove: 10,
    crashFrontalDeg: 30,
    staggerS: 0.8,
    staggerHpPer: 6,
    crashHpBase: 20,
    crashHpPer: 15,
    crashStumbleS: 1.5,
    glancingSpeedLoss: 0.4,
    horseBumpLoss: 0.2,
    softSpeedLoss: 0.15,
    softMaxHeight: 1.0,
    stumbleSpeedLoss: 0.5,
    stumbleThrowResist: 20,
  },
  avoid: {
    lookAheadS: 0.8,
    correctionDeg: 25,
    pushCorrectionDeg: 12,
    probeRadius: 0.5,
    probeLow: 0.3,
    probeHigh: 1.8,
    probeSideDeg: 20,
    maxWidth: 1.5,
    minGap: 1.6,
    overrideS: 0.3,
    townPersonProbeMult: 1.5,
    townSlowRadius: 6,
    searchStepDeg: 1,
    /** Probe origin is moved ahead by speed × this (yaw response lag), so corrections are judged where they take effect. */
    leadS: 0.2,
  },
  cliff: { margin: 2, rideDown: 1.2, jumpDown: 3.0, refuse: 6.0, forceHoldS: 1.0, hpPerMetre: 0.15, throwAbove: 4.5, fallBase: 0.45, fallPer: 0.1, swimRatio: 0.9, edgeGrade: 1.0, scanStep: 0.5 },
  trample: { shove: 3, knock: 7, ragdoll: 11, maxDamage: 80, speedLoss: 0.15, braveCourage: 70, braveMult: 1.1 },
  rider: {
    launchMult: 0.8,
    launchUp: 1.5,
    safeRollSpeed: 10,
    ragdollMinS: 0.8,
    getUpS: 0.7,
    getUpFastS: 0.5,
    controlCapS: 2.5,
    horseRecoverS: 2.0,
    bond0StopM: 10,
    throwResistPerBond: 5,
    rearSeverity: 30,
    tellS: 0.8,
    massKg: 80,
    bigHitFrac: 0.5,
  },
  // §b.9 road follow, cruise and cinematic travel
  road: { captureM: 8, captureDeg: 35, latGain: 1.8, headGain: 2.5, bendAccel: 6.0, cinematicGallopTo: 0.3, cinematicCanterTo: 0.8, cinematicFearCancel: 30 },
  // §b.9 mount sway for gunplay
  sway: { reverse: 0.0, halt: 0.0, walk: 0.1, amble: 0.12, trot: 0.55, canter: 0.3, gallop: 0.45, push: 0.7, swim: 0.6 } as Record<Gait, number>,
  swayAirborne: 1.0,
  swayPerDegS: 0.004,
  swaySteadyDeck: 0.8,
  // §c.1 camera rows: halt/walk, trot, canter, gallop, push
  camera: {
    distance: [5.0, 5.5, 6.2, 7.2, 7.8],
    height: [1.1, 1.1, 1.0, 0.9, 0.85],
    fov: [70, 71, 73, 76, 79],
    lookAhead: [0, 0.5, 1.0, 2.0, 2.5],
    recenter: [null, 2.5, 2.0, 1.5, 1.5] as (number | null)[],
    yawLagS: 0.25,
    shake: { walk: 0.002, trot: 0.01, amble: 0.002, canter: 0.006, gallop: 0.008, push: 0.008 } as Partial<Record<Gait, number>>,
    fpResidualBob: { walk: 0.01, trot: 0.03, amble: 0.01, canter: 0.02, gallop: 0.03, push: 0.03 } as Partial<Record<Gait, number>>,
    fpStabilise: 0.85,
  },
  // §b.8 support spring and gait band hysteresis
  spring: { hz: 3, zeta: 0.7 },
  hysteresis: 0.4,
  body: { radius: 0.45, length: 2.2, barrelY: 0.95, headR: 0.3, maxClimbDeg: 40 },
  // §d.1 recall
  recallRange: [100, 150, 250, 400, 600, 2000],
  whistleCooldown: 3,
  recall: { gallopOver: 60, stopDist: 2.5, spawnMin: 120, spawnMax: 180, arrivalCapS: 20 },
  follow: { behind: 4, waitAfterS: 10, leadSpring: 1.8, leadMaxSpeed: 5 },
  waiting: { driftBond0: 40, driftBond1: 15, stayBond2: 6, driftAfterS: 60 },
  abandon: { distance: 1500, gameS: 600 },
  shelter: { min: 18, max: 30, threatRadius: 15, weaveAmp: 3, weaveHz: 0.5 },
  flee: { min: 60, max: 120 },
  hitchEnergyPerGameHour: 0.25,
  // §d.4 fear
  fear: {
    decay: 10,
    decayDelay: 0.5,
    calm: 30,
    easyNow: 60,
    startle: 50,
    rear: 80,
    bolt: 60,
    throwAt: 100,
    flee: 40,
    snort: 30,
    startleS: 0.3,
    startleHop: 1.0,
    rearS: 1.2,
    boltS: 3,
    boltSteer: 0.3,
    habituationBase: 0.8,
    habituationWindowS: 60,
    habituationMaxN: 5,
    kTemp: { base: 1.5, per: 0.01, min: 0.5, max: 1.5 },
    kBondPer: 0.08,
    night: 1.25,
    gunBrokePerShot: 0.004,
    gunBrokeCap: 0.8,
    kickRange: 2,
    kickDamage: 40,
    kickCooldown: 2,
    calmXpFrom: 50,
    calmXpTo: 30,
  },
  // §d.6 hurt
  hp: { base: 150, perCon: 1.5, perMass: 0.1, soreFrac: 0.6, lameFrac: 0.3, soreGallop: 0.9, lameCanter: 0.85, regen: 0.5, regenCap: 0.6, bleedFrac: 0.3, bleedPerS: 1 },
  // §d.8 downed
  downed: { windowS: 120, leaveM: 200, cartedFetchS: 180, vetFrac: 0.05, vetMin: 5, vetMax: 60, returnHpFrac: 0.5, returnEnergy: 0.3, tonicHpFrac: 0.4 },
  // §e bond
  bond: {
    thresholds: [0, 100, 300, 700, 1400, 2500],
    names: ['Strangers', 'Nodding Terms', 'Trail Mates', 'Saddle Pals', 'Thick as Thieves', 'Kindred'],
    dailyCap: 250,
    willBase: 0.7,
    willPer: 0.006,
    glossyMult: 1.05,
    rideMetresPerXp: 200,
    rideXpPerGameHour: 40,
    regionXp: 25,
    patXp: 1,
    patCooldownS: 60,
    patPerDay: 10,
    feedXp: 4,
    treatXp: 10,
    feedHungerBelow: 60,
    brushXp: 8,
    brushDirtyBelow: 70,
    hoofXp: 5,
    hoofBelow: 70,
    calmXp: 5,
    calmPerDay: 25,
    dangerXp: 15,
    dangerPerDay: 3,
    raceXp: 40,
    foalXp: 25,
    maxStatBonus: 5,
  },
  // §e.3 care
  care: {
    hungerPerDay: 20,
    hungerPerDayHard: 35,
    hardRideKm: 10,
    cleanPer5Km: 10,
    hoofPer5KmUnshod: 10,
    hoofPer5KmShod: 3,
    neglectCap: 0.1,
    lowHunger: 25,
    lowClean: 30,
    lowHooves: 30,
    stoneBruiseSpeed: 0.95,
    dirtyBondMult: 0.95,
    lowHungerEnergyRegen: 0.5,
    swimClean: -15,
    mudCleanPerKm: -6,
    rollClean: -20,
    glossyGameS: 86400,
    fullCare: { hunger: 80, cleanliness: 90, hooves: 90 },
  },
  // §c.6 mount and dismount
  mount: {
    standard: { range: 2.0, s: 0.6 },
    rearVault: { range: 2.0, s: 0.5, bond: 3 },
    running: { range: 2.5, s: 0.35, minPlayerSpeed: 3.5, maxHeadingDeg: 45 },
    dropIn: { maxAbove: 3.0, range: 2.0, s: 0.4 },
    dismount: { s: 0.5 },
    bailOut: { s: 0.8, holdS: 0.4 },
    transfer: { s: 0.8, speedMatch: 3, gap: 2.5 },
    combatHop: { s: 0.5 },
    saddleHeightFrac: 1.0,
  },
  // §j wagons
  team: { speedFrac: 0.6, cutLooseS: 1.5 },
  vehicles: {
    buckboard: { minAnimals: 1, maxAnimals: 2, topSpeed: 9 },
    chuckwagon: { minAnimals: 2, maxAnimals: 4, topSpeed: 6 },
    stagecoach: { minAnimals: 4, maxAnimals: 6, topSpeed: 10 },
    ore_wagon: { minAnimals: 4, maxAnimals: 8, topSpeed: 4 },
    hearse: { minAnimals: 2, maxAnimals: 2, topSpeed: 6 },
  } as Record<string, { minAnimals: number; maxAnimals: number; topSpeed: number }>,
  // §d.9 herds
  herd: {
    separation: 2.5,
    alignment: 0.6,
    cohesionRadius: 20,
    stallionRear: [10, 15],
    flightWalk: 60,
    flightCrouch: 30,
    flightGallop: 150,
    legendaryMult: 1.5,
    alarmRadius: 40,
    alarmDelay: 0.3,
    fleeMin: 300,
    fleeMax: 500,
    stallionChargeRadius: 30,
    stallionBluff: 0.7,
    grazeFrac: 0.7,
  },
};

export type HorseTunables = typeof HORSE_TUNABLES;

/** Feed and remedy items (§e.3). Prices (integer cents, DECISIONS D33) are hooks for systems. */
export interface CareItem {
  id: string;
  price_c: number;
  hunger: number;
  /** Stamina restored, or 'full'. */
  stamina: number | 'full';
  hp: number;
  treat?: boolean;
}
export const CARE_ITEMS: Record<string, CareItem> = {
  hay: { id: 'hay', price_c: 10, hunger: 40, stamina: 10, hp: 0 },
  oats: { id: 'oats', price_c: 15, hunger: 30, stamina: 30, hp: 0 },
  apple: { id: 'apple', price_c: 0, hunger: 15, stamina: 15, hp: 10, treat: true },
  carrot: { id: 'carrot', price_c: 0, hunger: 15, stamina: 15, hp: 10, treat: true },
  sugar_cube: { id: 'sugar_cube', price_c: 5, hunger: 5, stamina: 50, hp: 0, treat: true },
  peppermint: { id: 'peppermint', price_c: 5, hunger: 5, stamina: 50, hp: 0, treat: true },
  // oat cake and molasses lick are favourite-treat ids in §e.2 with no feed row; treated like oats (assumption).
  oat_cake: { id: 'oat_cake', price_c: 15, hunger: 30, stamina: 30, hp: 0, treat: true },
  molasses_lick: { id: 'molasses_lick', price_c: 5, hunger: 5, stamina: 50, hp: 0, treat: true },
  horse_tonic: { id: 'horse_tonic', price_c: 100, hunger: 0, stamina: 'full', hp: 0 },
  liniment: { id: 'liniment', price_c: 150, hunger: 0, stamina: 0, hp: 100 },
  bandage: { id: 'bandage', price_c: 25, hunger: 0, stamina: 0, hp: 0 },
  snakebite_poultice: { id: 'snakebite_poultice', price_c: 75, hunger: 0, stamina: 0, hp: 0 },
  get_up_tonic: { id: 'get_up_tonic', price_c: 300, hunger: 0, stamina: 20, hp: 0 },
};
