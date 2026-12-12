/**
 * Rail DSL environment over WorldFacts. The mission runtime adds its run-scoped reads (vars, objectives, events,
 * choices, timers, the rng stream); outside a mission (dialogue with an ordinary NPC, script conditions) those
 * reads come from the optional scope or fail with a clear message.
 */
import { compile, test, type CompiledExpr, type DslEnv, type Value } from './dsl';
import type { PlayerField, WorldFacts } from './ports';
import type { MissionStatus } from './types';

export interface ConditionScope {
  missionId?: string;
  var?(name: string): Value | undefined;
  objectiveDone?(id: string): boolean;
  stageIs?(id: string): boolean;
  event?(name: string): boolean;
  /** Mission-scoped flag value, or undefined to fall through to the world's global flag. */
  missionFlag?(name: string): boolean | undefined;
  chose?(choiceId: string, optionId: string): boolean;
  timerExpired?(id: string): boolean;
  chance?(p: number): boolean;
  missionStatus?(id: string): MissionStatus | undefined;
}

export class ConditionError extends Error {
  override name = 'ConditionError';
}

export function truthy(v: unknown): boolean {
  return v === true || (typeof v === 'number' && v !== 0) || (typeof v === 'string' && v !== '' && v !== 'false');
}

export function worldDslEnv(w: WorldFacts, scope: ConditionScope = {}): DslEnv {
  const mid = scope.missionId;
  const need = <T>(f: T | undefined, what: string): T => {
    if (f === undefined) throw new ConditionError(`${what} is only available inside a running mission`);
    return f;
  };
  return {
    path(root, field) {
      switch (root) {
        case 'story':
          return w.chapter();
        case 'player':
          return w.player(field as PlayerField);
        case 'cover':
          return w.cover(field as 'display' | 'gossip');
        case 'agency':
          return w.agency(field as 'tier' | 'trail');
        case 'law':
          return w.law(field as 'tier' | 'bounty_c');
        case 'time': {
          const t = w.time();
          return field === 'hour' ? t.hour : t.day;
        }
        case 'var': {
          const v = need(scope.var, `var.${field}`)(field);
          if (v === undefined) throw new ConditionError(`var.${field} is not set`);
          return v;
        }
      }
      throw new ConditionError(`unknown root "${root}"`);
    },
    call(name, args) {
      const a0 = String(args[0] ?? '');
      switch (name) {
        case 'in_area':
          return w.inArea(a0, mid);
        case 'dist':
          return w.distance(a0, String(args[1]), mid);
        case 'alive':
          return w.isAlive(a0, mid);
        case 'detected':
          return w.isDetectedBy(a0, mid);
        case 'objective_done':
          return need(scope.objectiveDone, 'objective_done()')(a0);
        case 'stage_is':
          return need(scope.stageIs, 'stage_is()')(a0);
        case 'seen_by_gang':
          return w.seenByGang();
        case 'event':
          return scope.event ? scope.event(a0) : false;
        case 'flag': {
          if (a0.startsWith('global.')) return truthy(w.flag(a0.slice(7)));
          const local = scope.missionFlag?.(a0);
          return local !== undefined ? local : truthy(w.flag(a0));
        }
        case 'chose':
          return need(scope.chose, 'chose()')(a0, String(args[1]));
        case 'timer_expired':
          return need(scope.timerExpired, 'timer_expired()')(a0);
        case 'chance':
          return need(scope.chance, 'chance() (it draws from the mission rng stream)')(Number(args[0]));
        case 'hunch':
          return w.hunch(a0, mid);
        case 'has_item':
          return w.itemCount(a0) > 0;
        case 'stashed':
          return w.isStashed(a0);
        case 'mission_done':
          return need(scope.missionStatus, 'mission_done()')(a0) === 'completed';
        case 'mission_state':
          return need(scope.missionStatus, 'mission_state()')(a0) ?? 'unknown';
      }
      throw new ConditionError(`unknown function "${name}"`);
    },
  };
}

/**
 * A condition tester for dialogue outside missions: `env.test` for the dialogue runtime.
 * mode "writer" accepts the scripts' bare words; compiled expressions are cached.
 */
export function makeConditionTester(w: WorldFacts, opts: { mode?: 'strict' | 'writer'; scope?: ConditionScope } = {}): (expr: string) => boolean {
  const cache = new Map<string, CompiledExpr>();
  const env = worldDslEnv(w, opts.scope);
  return (expr) => {
    let c = cache.get(expr);
    if (!c) {
      c = compile(expr, { mode: opts.mode ?? 'writer' });
      cache.set(expr, c);
    }
    return test(c, env);
  };
}
