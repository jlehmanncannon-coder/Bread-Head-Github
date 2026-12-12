/**
 * Navigation for every NPC (ai.md section d). Public API; see README.md in this folder.
 *
 *   build a tile (worker or main thread)  buildNavTile(input, sampler) -> NavTileData (+ tileTransferables)
 *   tile lifecycle                         Navigator.addTile / updateTile / removeTile / setDoorState / tilesWanted
 *   paths                                  Navigator.requestPath -> id; update() each tick; status / corridor / nextTarget / release
 *   queries                                nearestNavigable, isReachable, pathDistanceEstimate, lineOfWalk, pointsWithLineOfWalk,
 *                                          fleeDirection, randomReachablePoint, escapeRoutes, linksNear
 *   crowds                                 requestFlowField / flowDirection / setFireLanes
 *   steering                               steer(agent, target, neighbours, probe) -> desired velocity and facing
 *   long trips                             RoadGraph.build(world.json) -> route / nodePath
 *   trains                                 buildTrainNav / trainBoardingLinks
 *   debug                                  dumpTileAscii / dumpTileSvg
 */
import './events';

export * from './config';
export type * from './ports';
export type * from './types';
export * from './api';
export { buildNavTile, type TileBuildInput } from './tileBuild';
export { tileTransferables, tileBytes, tileKey, spanY, cellAt } from './tile';
export { Navigator, type NavigatorOptions } from './navigator';
export { RoadGraph, type RoadRoute, type RoadNode, type RoadEdge, type RouteOptions } from './roadGraph';
export type { FlowFieldRequest, FlowField } from './flowField';
export type { EscapeOptions } from './queries';
export * from './steering';
export * from './doorQueue';
export * from './train';
export * from './debug';
export { datan2, dsin, dcos } from './detmath';
