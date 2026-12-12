/**
 * Master tunables that design/ai.md p.1 lists but that have no JSON home yet (they live in the doc table).
 * Data-file tunables (perception, cover, accuracy, difficulty...) are always read from the data, never from here.
 * A caller may override any field (`createAiState(..., { config: { fullCap: 24 } })`).
 */
export interface AiConfig {
  /** b.4 */
  fullCap: number;
  fullRadius_m: number;
  fullHysteresis_m: number;
  demoteDelay_s: number;
  simplifiedMax_m: number;
  statisticalMax_m: number;
  /** b.3 think intervals: engaged & visible or token, engaged not visible, alerted/searching, calm, simplified. */
  think_s: { engagedVisible: number; engaged: number; alerted: number; calm: number; simplified: number; statistical: number };
  interruptMinGap_s: number;
  maxThinkSlipTicks: number;
  budgetRays: number;
  budgetThinks: number;
  budgetQueries: number;
  budgetQueryRays: number;
  budgetSimplified: number;
  squadPeriodTicks: number;
  squadsPerTick: number;
  msTarget: number;
  msCap: number;
  governorPeriodTicks: number;
  utilityMomentum: number;
  utilityTieBand: number;
  /** e.6 / f.5 */
  boundMax_m: number;
  boundWaitAimDeg: number;
  boundWaitMax_s: number;
  /** g.4 */
  flankArcDeg: [number, number];
  flankRadius_m: [number, number];
  flankTimeout_s: number;
  /** f.9 */
  rushMaxStart_m: number;
  rushAbortStaggerP: number;
  /** f.11 */
  dynamiteLight_s: number;
  dynamiteWindup_s: number;
  dynamiteLandErr_m: [number, number];
  dynamiteNoAlly_m: number;
  dynamiteNoSelf_m: number;
  /** f.16 */
  dragSpeed_mps: number;
  dragMax_m: number;
  /** f.17 */
  ridebyOffset_m: [number, number];
  ridebyFireLateral_m: number;
  ridebyPasses: number;
  /** f.18 */
  sniperRelocateShots: number;
  sniperRelocateNearMisses: number;
  /** f.21, f.22, f.23 */
  ambushVolley_s: number;
  lastStandHpFrac: number;
  lastStandMax_s: number;
  lawWarnWait_s: number;
  /** j.4 */
  captureRingStart_m: number;
  captureRingMin_m: number;
  captureShrink_s: number;
  captureProtocolB_m: number;
  restraintImmunity_s: number;
  captureThrowGap_s: number;
  captureStalemate_s: number;
  /** k */
  companionFireConeDeg: number;
  companionStandConeDeg: number;
  companionDamageMult: number;
  companionKillShareMax: number;
  companionBleedout_s: number;
  revive_s: number;
  /** g.3 */
  barkMinInterval_s: number;
  /** f.1 "seen" rule */
  seenMin_s: number;
  heardShotWithin_m: number;
  offscreenExpandDeg: number;
  /** f.9: no charge while the player aims within this many degrees and is not reloading. */
  rushAimBlockDeg: number;
}

export const DEFAULT_AI_CONFIG: AiConfig = {
  fullCap: 40,
  fullRadius_m: 90,
  fullHysteresis_m: 40,
  demoteDelay_s: 5,
  simplifiedMax_m: 400,
  statisticalMax_m: 2000,
  think_s: { engagedVisible: 0.1, engaged: 0.2, alerted: 0.33, calm: 0.5, simplified: 1.0, statistical: 5.0 },
  interruptMinGap_s: 0.2,
  maxThinkSlipTicks: 6,
  budgetRays: 64,
  budgetThinks: 8,
  budgetQueries: 2,
  budgetQueryRays: 12,
  budgetSimplified: 32,
  squadPeriodTicks: 30,
  squadsPerTick: 2,
  msTarget: 2.3,
  msCap: 3.0,
  governorPeriodTicks: 300,
  utilityMomentum: 1.15,
  utilityTieBand: 0.05,
  boundMax_m: 12,
  boundWaitAimDeg: 8,
  boundWaitMax_s: 1.5,
  flankArcDeg: [60, 120],
  flankRadius_m: [10, 30],
  flankTimeout_s: 20,
  rushMaxStart_m: 15,
  rushAbortStaggerP: 0.5,
  dynamiteLight_s: 0.4,
  dynamiteWindup_s: 0.8,
  dynamiteLandErr_m: [1.5, 3.0],
  dynamiteNoAlly_m: 6,
  dynamiteNoSelf_m: 8,
  dragSpeed_mps: 1.2,
  dragMax_m: 8,
  ridebyOffset_m: [8, 12],
  ridebyFireLateral_m: 15,
  ridebyPasses: 3,
  sniperRelocateShots: 2,
  sniperRelocateNearMisses: 2,
  ambushVolley_s: 1.2,
  lastStandHpFrac: 0.25,
  lastStandMax_s: 8,
  lawWarnWait_s: 1.5,
  captureRingStart_m: 12,
  captureRingMin_m: 5,
  captureShrink_s: 2.5,
  captureProtocolB_m: 14,
  restraintImmunity_s: 1.0,
  captureThrowGap_s: 0.8,
  captureStalemate_s: 180,
  companionFireConeDeg: 6,
  companionStandConeDeg: 10,
  companionDamageMult: 0.75,
  companionKillShareMax: 0.4,
  companionBleedout_s: 30,
  revive_s: 2,
  barkMinInterval_s: 2.5,
  seenMin_s: 0.25,
  heardShotWithin_m: 40,
  offscreenExpandDeg: 15,
  rushAimBlockDeg: 5,
};

export function makeConfig(over?: Partial<AiConfig>): AiConfig {
  return { ...DEFAULT_AI_CONFIG, ...(over ?? {}) };
}
