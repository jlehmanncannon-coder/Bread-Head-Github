/**
 * The per-step context passed to every stage: state, data, ports, this step's inputs, the output command list,
 * the event bus and the work-unit budgets. Built once per AI step by world.ts.
 */
import type { Effect, EventBus, Vec3 } from '../core';
import { drawNamed } from './aiRng';
import type { AiConfig } from './config';
import type { AiData, ArchetypeDef, DifficultyPreset } from './data';
import type { AiPorts, Figure, PlayerInput, RayResult, TickInputs } from './ports';
import type { AiState, Command, EntityId, NpcState, SquadState } from './types';

export interface Budgets {
  rays: number;
  thinks: number;
  queries: number;
  queryRays: number;
  simplified: number;
}

export interface AiContext {
  st: AiState;
  data: AiData;
  cfg: AiConfig;
  ports: AiPorts;
  preset: DifficultyPreset;
  inputs: TickInputs;
  bus: EventBus | null;
  out: Command[];
  /** World time (s) of this step and the fixed step length. */
  t: number;
  dt: number;
  tick: number;
  figs: Figure[];
  figById: Record<string, Figure>;
  player: PlayerInput | null;
  playerFig: Figure | null;
  npcById: Record<string, NpcState>;
  squadById: Record<number, SquadState>;
  budget: Budgets;
  used: Budgets;
  /** Thinks that were due but skipped this step (debug). */
  skipped: number;
  /** Core Effects produced this step (Snare from capture tools, Trail from the agency camera). */
  effects: Effect[];
  /** Optional sink for events the client and tests read (collected per step). */
  events: { type: string; payload: unknown }[];
}

export function arch(ctx: AiContext, npc: NpcState): ArchetypeDef {
  return ctx.data.archetypeById[npc.archetype]!;
}

/** Ray through the world port, counted against a budget. Returns null when the budget is spent. */
export function castRay(ctx: AiContext, from: Vec3, to: Vec3, pool: 'rays' | 'queryRays', force = false): RayResult | null {
  if (!force && ctx.used[pool] >= ctx.budget[pool]) return null;
  ctx.used[pool]++;
  ctx.st.stats.raysUsed++;
  return ctx.ports.world.ray(from, to);
}

/** Emit an event on the bus (if any) and record it for tests and the arena log. */
export function emit(ctx: AiContext, type: string, payload: Record<string, unknown>): void {
  ctx.events.push({ type, payload });
  if (ctx.bus) ctx.bus.emit(type, payload);
}

/** World-level named random draw. */
export function rnd(ctx: AiContext, stream: string, key: number): number {
  return drawNamed(ctx.st.seed, ctx.st.rngCounters, stream, key);
}

export function isPlayerId(ctx: AiContext, id: EntityId | null): boolean {
  return !!id && !!ctx.player && ctx.player.id === id;
}

export function aliveNpc(n: NpcState): boolean {
  return !n.flags.dead && !n.flags.fled && !n.flags.withdrawn;
}

/** Combat-capable: alive, not downed, not surrendered or restrained. */
export function activeNpc(n: NpcState): boolean {
  return aliveNpc(n) && !n.flags.downed && !n.flags.surrendered && !n.flags.restrained;
}
