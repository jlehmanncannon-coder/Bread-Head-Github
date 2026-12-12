/**
 * Public API of the `ai` area: enemy, companion, civilian and agency decision logic. Pure and deterministic.
 * See README.md for the ports, the command vocabulary, the events, the arena and the wiring order.
 */
export * from './types';
export * from './ports';
export * from './data';
export * from './config';
export * from './events';
export { createAiState, spawnNpc, spawnSquad, tickAi, npcById, setRestrained, STEP_S, type CreateOptions, type SpawnSpec, type SquadSpawnMember, type TickResult } from './world';
export { dispatchCommands, type CommandSinks } from './dispatch';
export { rngAt, draw, drawNamed, gaussianOf } from './aiRng';
export * as detMath from './detMath';
export { evalCurve, compensate, combine, chooseOption, momentum, type Curve } from './utility';
export { hitProbability, referenceHitTable, reactionTime, solveLead, simpleBallisticTable, placeMiss, pBase, mTrack, type HitRollInput, type ReferenceRow } from './accuracy';
export { protection, scoreCandidates, validateTop, playerShelterPoint, type CoverQuery } from './coverScore';
export { generateCoverPoints, heightClassOf, type ColliderBox } from './coverGen';
export { relation, rawRelation, resolveDynamic, mayFire, type StanceId } from './factions';
export { allocate, tokenScore, spacingAllows, type TokenCandidate } from './tokens';
export { selectThinks, governQuality, type ThinkCandidate } from './scheduler';
export { relevance } from './lod';
export { groupPower, lossProbability, stepClash, resolveClash, promoteSurvivors } from './statBattle';
export { laneValue, rankLanes, toolSpecs } from './capture';
export { formationSlot, killShare } from './companion';
export { planDuel, startDuel, DEFAULT_DUEL_TABLES, type DuelTables } from './duel';
export { BEHAVIOUR_TO_INTENTS, INTENT_TABLE, personality, enabledIntents } from './brain';
