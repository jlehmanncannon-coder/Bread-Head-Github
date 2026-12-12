/**
 * Mission loader and validator: the JSON Schema first (data/systems/mission_schema.json, passed in), then the
 * load-time lint of design/systems.md 24.1 (every reference resolves) plus checks that catch common writer mistakes.
 */
import { compile, DslError, type CompiledExpr, type Value } from './dsl';
import { JsonSchemaValidator, type SchemaIssue } from './jsonSchema';
import type { ActionSpec, MissionData, ObjectiveSpec } from './types';

export interface ValidationIssue extends SchemaIssue {
  severity: 'error' | 'warning';
}

export interface ValidationResult {
  ok: boolean;
  missionId: string;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}

export interface LintContext {
  /** Slip ids from cover.json `slips[].id`. When given, unknown slip ids are errors. */
  slipIds?: readonly string[];
  /** Encounter template ids from encounters.json `templates[].id`. */
  encounterIds?: readonly string[];
  /** Other mission ids, for `mission_done("...")`. */
  missionIds?: readonly string[];
}

/** Parameters each action verb understands (design/systems.md 17.4 plus the example mission). First group = required. */
export const ACTION_PARAMS: Record<string, { required: string[][]; optional: string[] }> = {
  set_var: { required: [['var'], ['value']], optional: [] },
  inc_var: { required: [['var']], optional: ['by'] },
  spawn: { required: [['role']], optional: ['at', 'count'] },
  despawn: { required: [['role']], optional: [] },
  say: { required: [['role'], ['line_id']], optional: ['kind'] },
  scene: { required: [['scene_id']], optional: [] },
  objective_add: { required: [['objective']], optional: [] },
  objective_complete: { required: [['id', 'objective_id']], optional: [] },
  objective_fail: { required: [['id', 'objective_id']], optional: [] },
  stage_goto: { required: [['stage']], optional: [] },
  checkpoint: { required: [], optional: [] },
  hud_text: { required: [['text_id']], optional: ['duration_s'] },
  music: { required: [['cue', 'cue_id']], optional: [] },
  delta: { required: [], optional: ['hunch', 'gossip', 'decency', 'trail', 'dossier', 'cash_c', 'kitty_c', 'fondness', 'polish', 'grime', 'standing'] },
  slip: { required: [['slip_id']], optional: ['severity', 'witness_roles'] },
  agency_encounter: { required: [['template']], optional: ['at'] },
  law_alert: { required: [['tier']], optional: [] },
  give_item: { required: [['item']], optional: ['count'] },
  take_item: { required: [['item']], optional: ['count'] },
  set_outfit: { required: [['outfit']], optional: [] },
  timer_start: { required: [['id'], ['duration_s']], optional: [] },
  timer_stop: { required: [['id']], optional: [] },
  camera: { required: [['shot', 'shot_id']], optional: [] },
  fade: { required: [], optional: ['to', 'direction', 'duration_s'] },
  fail: { required: [], optional: ['fail_id', 'fail_text_id'] },
  complete: { required: [], optional: [] },
  embellish: { required: [['id']], optional: [] },
  dialogue: { required: [['dialogue_id']], optional: ['async'] },
  set_flag: { required: [['name', 'flag']], optional: [] },
  clear_flag: { required: [['name', 'flag']], optional: [] },
};

/** Objective params that name a cast role. */
const ROLE_PARAMS = ['role', 'target_role', 'from_role', 'with_role', 'target'];
/** Objective types whose `target` is a cast role (for goto it is a place). */
const ROLE_TARGET_TYPES: string[] = ['follow', 'escort', 'defend', 'talk', 'palaver', 'kill', 'subdue', 'deliver'];

export function validateMission(data: unknown, schema: Record<string, unknown>, ctx: LintContext = {}): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const id = (data as { id?: unknown })?.id;
  const missionId = typeof id === 'string' ? id : '(no id)';
  for (const i of new JsonSchemaValidator(schema).validate(data)) errors.push({ ...i, severity: 'error' });
  // Lint only a structurally sound mission; otherwise the schema errors are the useful ones.
  if (!errors.length) lint(data as MissionData, ctx, errors, warnings);
  return { ok: errors.length === 0, missionId, errors, warnings };
}

function lint(m: MissionData, ctx: LintContext, errors: ValidationIssue[], warnings: ValidationIssue[]): void {
  const err = (path: string, message: string) => errors.push({ path, message, severity: 'error' });
  const warn = (path: string, message: string) => warnings.push({ path, message, severity: 'warning' });
  const vars: Record<string, Value> = { ...(m.vars ?? {}) };
  const roles = new Set<string>();
  m.cast.forEach((c, i) => {
    if (roles.has(c.role)) err(`/cast/${i}/role`, `role "${c.role}" is cast twice`);
    roles.add(c.role);
    if (c.bind && !/^(player|story:[a-z0-9_]+|archetype:[a-z0-9_]+|chr_[a-z0-9_]+)$/.test(c.bind)) warn(`/cast/${i}/bind`, `bind "${c.bind}" should be "player", "story:<id>", "archetype:<id>" or a chr_ id`);
  });
  const role = (r: unknown, path: string) => {
    if (typeof r === 'string' && !roles.has(r)) err(path, `role "${r}" is not in the cast (${[...roles].join(', ')})`);
  };
  if (m.meta.giver_role) role(m.meta.giver_role, '/meta/giver_role');
  if (m.meta.chapter === 0 && m.meta.type === 'story') warn('/meta/chapter', 'chapter 0 for a story mission');

  // Ids.
  const stageIds = new Set<string>();
  const objectiveIds = new Set<string>();
  const dialogueIds = new Set<string>();
  const choiceOptions = new Map<string, Set<string>>();
  const timerIds = new Set<string>();
  const embIds = new Set(m.embellishments.map((e) => e.id));
  const failIds = new Set((m.fail_states ?? []).map((f) => f.id));
  const uniq = (set: Set<string>, v: string, path: string, what: string) => {
    if (set.has(v)) err(path, `duplicate ${what} id "${v}"`);
    set.add(v);
  };
  m.stages.forEach((s, si) => {
    uniq(stageIds, s.id, `/stages/${si}/id`, 'stage');
    s.objectives.forEach((o, oi) => uniq(objectiveIds, o.id, `/stages/${si}/objectives/${oi}/id`, 'objective'));
    const tids = new Set<string>();
    (s.triggers ?? []).forEach((t, ti) => uniq(tids, t.id, `/stages/${si}/triggers/${ti}/id`, 'trigger'));
  });
  const allActions: { a: ActionSpec; path: string }[] = [];
  m.stages.forEach((s, si) => {
    (s.on_enter ?? []).forEach((a, i) => allActions.push({ a, path: `/stages/${si}/on_enter/${i}` }));
    (s.on_complete ?? []).forEach((a, i) => allActions.push({ a, path: `/stages/${si}/on_complete/${i}` }));
    (s.triggers ?? []).forEach((t, ti) => t.do.forEach((a, i) => allActions.push({ a, path: `/stages/${si}/triggers/${ti}/do/${i}` })));
  });
  for (const { a } of allActions) {
    if (a.do === 'objective_add' && a.objective && typeof a.objective === 'object') objectiveIds.add(String((a.objective as ObjectiveSpec).id));
    if (a.do === 'timer_start' && typeof a.id === 'string') timerIds.add(a.id);
  }
  m.stages.forEach((s) => s.objectives.forEach((o) => o.timer_s && timerIds.add(o.id)));

  // Dialogues.
  m.dialogues.forEach((d, di) => {
    const p = `/dialogues/${di}`;
    uniq(dialogueIds, d.id, `${p}/id`, 'dialogue');
    d.participants.forEach((r, i) => role(r, `${p}/participants/${i}`));
    const nodeIds = new Set<string>();
    d.nodes.forEach((n, ni) => uniq(nodeIds, n.id, `${p}/nodes/${ni}/id`, 'node'));
    if (!nodeIds.has(d.entry)) err(`${p}/entry`, `entry "${d.entry}" is not a node of "${d.id}"`);
    const reach = new Set<string>();
    const walk = (id: string) => {
      if (id === 'end' || reach.has(id) || !nodeIds.has(id)) return;
      reach.add(id);
      const n = d.nodes.find((x) => x.id === id)!;
      if (n.choice) n.choice.options.forEach((o) => walk(o.next));
      else walk(n.next ?? 'end');
    };
    walk(d.entry);
    d.nodes.forEach((n, ni) => {
      const np = `${p}/nodes/${ni}`;
      if (!reach.has(n.id)) warn(np, `node "${n.id}" can never be reached`);
      (n.lines ?? []).forEach((l, li) => {
        role(l.speaker_role, `${np}/lines/${li}/speaker_role`);
        if (!d.participants.includes(l.speaker_role)) warn(`${np}/lines/${li}/speaker_role`, `speaker "${l.speaker_role}" is not a participant of "${d.id}"`);
      });
      if (n.next !== undefined && n.next !== 'end' && !nodeIds.has(n.next)) err(`${np}/next`, `next "${n.next}" is not a node of "${d.id}" (or "end")`);
      if (!n.choice && !(n.lines ?? []).length) warn(np, `node "${n.id}" has no lines and no choice`);
      if (n.choice) {
        const c = n.choice;
        if (n.next !== undefined) warn(`${np}/next`, 'a node with a choice ignores "next" (each option has its own)');
        if (choiceOptions.has(c.choice_id)) err(`${np}/choice/choice_id`, `duplicate choice id "${c.choice_id}" in this mission`);
        const opts = new Set<string>();
        choiceOptions.set(c.choice_id, opts);
        c.options.forEach((o, oi) => {
          const op = `${np}/choice/options/${oi}`;
          uniq(opts, o.option_id, `${op}/option_id`, 'option');
          if (o.next !== 'end' && !nodeIds.has(o.next)) err(`${op}/next`, `next "${o.next}" is not a node of "${d.id}" (or "end")`);
          (o.reply ?? []).forEach((l, li) => role(l.speaker_role, `${op}/reply/${li}/speaker_role`));
          for (const r of Object.keys(o.deltas?.hunch ?? {})) role(r, `${op}/deltas/hunch/${r}`);
          for (const r of Object.keys(o.deltas?.fondness ?? {})) role(r, `${op}/deltas/fondness/${r}`);
          if (o.reflex && ctx.slipIds && !ctx.slipIds.includes(o.reflex)) err(`${op}/reflex`, `slip "${o.reflex}" is not in cover.json slips`);
          if (o.tone === 'posh' && !o.reflex) warn(`${op}/tone`, 'POSH option without a reflex slip id: the player cannot try to Stifle it');
          if (o.tone === 'posh' && !Object.values(o.deltas?.hunch ?? {}).some((v) => v > 0)) warn(`${op}/deltas`, 'POSH option with no Hunch gain: POSH is "always risky with gang members listening" (17.6)');
          if (!(o.reply ?? []).length) warn(`${op}/reply`, 'option has no reply line (bible rule 2: every option gets its own reply)');
        });
        if (c.default_option && !opts.has(c.default_option)) err(`${np}/choice/default_option`, `default_option "${c.default_option}" is not one of the options (${[...opts].join(', ')})`);
        if ((c.timer_s ?? 0) > 0 && !c.default_option) warn(`${np}/choice`, 'timed choice without default_option: the first visible option is taken on timeout');
        if ((c.timer_s ?? 0) > 0 && c.default_option) {
          const d0 = c.options.find((o) => o.option_id === c.default_option);
          if (d0?.requires) warn(`${np}/choice/default_option`, `the default option has "requires: ${d0.requires}"; if it is hidden at timeout the first visible option is taken`);
        }
        if (c.options.every((o) => o.requires)) warn(`${np}/choice`, 'every option has "requires": the choice can be empty');
      }
    });
  });
  if (!m.dialogues.some((d) => d.nodes.some((n) => n.choice))) err('/dialogues', 'no dialogue offers a player choice (owner requirement: every mission has a comedic dialogue tree with a choice)');

  // Stages and actions.
  const stageReach = new Set<string>();
  m.stages.forEach((s, si) => {
    const p = `/stages/${si}`;
    if (s.next !== undefined && s.next !== null && !stageIds.has(s.next)) err(`${p}/next`, `next stage "${s.next}" does not exist`);
    if (!s.objectives.length) warn(`${p}/objectives`, `stage "${s.id}" has no objectives: it completes on its first tick`);
    if ((s.objectives_mode ?? 'all') !== 'any' && s.objectives.length && s.objectives.every((o) => o.optional)) warn(`${p}/objectives`, 'every objective is optional: the stage completes at once');
    s.objectives.forEach((o, oi) => lintObjective(o, `${p}/objectives/${oi}`));
    (s.triggers ?? []).forEach((t, ti) => {
      expr(t.when, `${p}/triggers/${ti}/when`);
      if (t.once === undefined && !/event\(/.test(t.when)) warn(`${p}/triggers/${ti}`, `trigger "${t.id}" is not "once" and its condition is a state: it fires on every Slow tick while true`);
    });
  });
  const walkStages = (id: string) => {
    if (stageReach.has(id)) return;
    stageReach.add(id);
    const s = m.stages.find((x) => x.id === id);
    if (!s) return;
    if (s.next) walkStages(s.next);
    for (const { a, path } of allActions) if (a.do === 'stage_goto' && typeof a.stage === 'string' && path.startsWith(`/stages/${m.stages.indexOf(s)}/`)) walkStages(a.stage);
  };
  if (m.stages[0]) walkStages(m.stages[0].id);
  m.stages.forEach((s, si) => !stageReach.has(s.id) && warn(`/stages/${si}`, `stage "${s.id}" can never be reached`));
  if (!allActions.some(({ a }) => a.do === 'complete')) warn('/stages', 'no "complete" action: the mission completes when the last stage (next: null) is done');

  for (const { a, path } of allActions) lintAction(a, path);

  // Conditions.
  (m.requirements ?? []).forEach((r, i) => expr(r, `/requirements/${i}`));
  expr(m.start.when, '/start/when');
  (m.fail_states ?? []).forEach((f, i) => expr(f.when, `/fail_states/${i}/when`));
  m.embellishments.forEach((e, i) => expr(e.when, `/embellishments/${i}/when`));
  m.dialogues.forEach((d, di) => d.nodes.forEach((n, ni) => n.choice?.options.forEach((o, oi) => o.requires && expr(o.requires, `/dialogues/${di}/nodes/${ni}/choice/options/${oi}/requires`))));
  const ids = new Set<string>();
  m.embellishments.forEach((e, i) => {
    if (ids.has(e.id)) err(`/embellishments/${i}/id`, `duplicate embellishment id "${e.id}"`);
    ids.add(e.id);
  });
  for (const r of Object.keys(m.deltas?.hunch ?? {})) role(r, `/deltas/hunch/${r}`);

  function expr(src: string, path: string): CompiledExpr | null {
    let c: CompiledExpr;
    try {
      c = compile(src, { mode: 'strict', vars });
    } catch (e) {
      if (e instanceof DslError) {
        err(path, `condition "${src}": ${e.reason} (column ${e.pos + 1})`);
        return null;
      }
      throw e;
    }
    for (const { fn, values } of c.refs.args) {
      const a0 = values[0];
      if (typeof a0 !== 'string') continue;
      if ((fn === 'alive' || fn === 'detected' || fn === 'hunch') && !roles.has(a0)) err(path, `condition "${src}": ${fn}("${a0}"): "${a0}" is not a cast role`);
      if (fn === 'objective_done' && !objectiveIds.has(a0)) err(path, `condition "${src}": objective_done("${a0}"): no such objective`);
      if (fn === 'stage_is' && !stageIds.has(a0)) err(path, `condition "${src}": stage_is("${a0}"): no such stage`);
      if (fn === 'timer_expired' && !timerIds.has(a0)) err(path, `condition "${src}": timer_expired("${a0}"): no timer_start or timed objective with that id`);
      if (fn === 'chose') {
        const opts = choiceOptions.get(a0);
        if (!opts) err(path, `condition "${src}": chose("${a0}", ...): no such choice`);
        else if (typeof values[1] === 'string' && !opts.has(values[1])) err(path, `condition "${src}": chose("${a0}", "${values[1]}"): no such option`);
      }
      if (fn === 'mission_done' && ctx.missionIds && !ctx.missionIds.includes(a0)) warn(path, `condition "${src}": mission_done("${a0}"): unknown mission`);
    }
    return c;
  }

  function lintObjective(o: ObjectiveSpec, path: string) {
    const params = o.params ?? {};
    for (const k of ROLE_PARAMS) {
      if (typeof params[k] !== 'string') continue;
      if (k === 'target' && !ROLE_TARGET_TYPES.includes(o.type)) continue;
      role(params[k], `${path}/params/${k}`);
    }
    if (Array.isArray(params.targets)) params.targets.forEach((t, i) => role(t, `${path}/params/targets/${i}`));
    if (o.type === 'dialogue' || (o.type === 'talk' && params.dialogue_id !== undefined)) {
      if (typeof params.dialogue_id !== 'string') err(`${path}/params`, `a ${o.type} objective needs params.dialogue_id`);
      else if (!dialogueIds.has(params.dialogue_id)) err(`${path}/params/dialogue_id`, `dialogue "${params.dialogue_id}" does not exist`);
    }
    if (typeof params.count_var === 'string' && !(params.count_var in vars)) err(`${path}/params/count_var`, `count_var "${params.count_var}" is not a declared var`);
    if (o.type === 'reflex' && typeof params.slip_id === 'string' && ctx.slipIds && !ctx.slipIds.includes(params.slip_id)) err(`${path}/params/slip_id`, `slip "${params.slip_id}" is not in cover.json slips`);
    if ((o.type === 'wait' || o.type === 'survive' || o.type === 'defend') && typeof params.duration_s !== 'number' && params.until === undefined) err(`${path}/params`, `a ${o.type} objective needs params.duration_s`);
    if (o.type === 'custom' && typeof params.event !== 'string') err(`${path}/params`, 'a custom objective needs params.event');
    if (o.type === 'goto' && params.to === undefined && params.area === undefined && params.poi === undefined && params.pos === undefined) err(`${path}/params`, 'a goto objective needs params.to (or area/poi/pos)');
  }

  function lintAction(a: ActionSpec, path: string) {
    const spec = ACTION_PARAMS[a.do];
    if (!spec) return; // schema already rejected it
    for (const group of spec.required) if (!group.some((k) => a[k] !== undefined)) err(path, `"${a.do}" needs ${group.map((g) => `"${g}"`).join(' or ')}`);
    const known = new Set(['do', ...spec.required.flat(), ...spec.optional]);
    for (const k of Object.keys(a)) if (!known.has(k)) warn(`${path}/${k}`, `"${a.do}" does not use "${k}" (known: ${[...known].slice(1).join(', ') || 'nothing'})`);
    switch (a.do) {
      case 'say':
      case 'spawn':
      case 'despawn':
        role(a.role, `${path}/role`);
        break;
      case 'slip':
        if (typeof a.slip_id === 'string' && ctx.slipIds && !ctx.slipIds.includes(a.slip_id)) err(`${path}/slip_id`, `slip "${a.slip_id}" is not in cover.json slips`);
        if (Array.isArray(a.witness_roles)) a.witness_roles.forEach((r, i) => role(r, `${path}/witness_roles/${i}`));
        break;
      case 'agency_encounter':
        if (typeof a.template === 'string' && ctx.encounterIds && !ctx.encounterIds.includes(a.template)) err(`${path}/template`, `encounter template "${a.template}" does not exist`);
        break;
      case 'dialogue':
        if (typeof a.dialogue_id === 'string' && !dialogueIds.has(a.dialogue_id)) err(`${path}/dialogue_id`, `dialogue "${a.dialogue_id}" does not exist`);
        break;
      case 'stage_goto':
        if (typeof a.stage === 'string' && !stageIds.has(a.stage)) err(`${path}/stage`, `stage "${a.stage}" does not exist`);
        break;
      case 'objective_complete':
      case 'objective_fail': {
        const oid = (a.id ?? a.objective_id) as string;
        if (typeof oid === 'string' && !objectiveIds.has(oid)) err(path, `objective "${oid}" does not exist`);
        break;
      }
      case 'set_var':
      case 'inc_var':
        if (typeof a.var === 'string' && !(a.var in vars)) warn(`${path}/var`, `var "${a.var}" is not declared in "vars"`);
        if (a.do === 'inc_var' && typeof a.var === 'string' && a.var in vars && typeof vars[a.var] !== 'number') err(`${path}/var`, `inc_var on "${a.var}", which is not a number`);
        break;
      case 'embellish':
        if (typeof a.id === 'string' && !embIds.has(a.id)) err(`${path}/id`, `embellishment "${a.id}" does not exist`);
        break;
      case 'fail':
        if (typeof a.fail_id === 'string' && !failIds.has(a.fail_id)) warn(`${path}/fail_id`, `fail id "${a.fail_id}" is not in fail_states (the fail card will use it as a text id)`);
        break;
      case 'timer_stop':
        if (typeof a.id === 'string' && !timerIds.has(a.id)) warn(`${path}/id`, `timer "${a.id}" is never started`);
        break;
      case 'delta':
        for (const r of Object.keys((a.hunch as Record<string, number>) ?? {})) role(r, `${path}/hunch/${r}`);
        break;
      default:
        break;
    }
  }
}

export class MissionValidationError extends Error {
  override name = 'MissionValidationError';
  constructor(public readonly result: ValidationResult) {
    super(formatValidation(result));
  }
}

/** Human-readable report, one issue per line. */
export function formatValidation(r: ValidationResult, file?: string): string {
  const head = `${file ?? r.missionId}: ${r.errors.length} error(s), ${r.warnings.length} warning(s)`;
  const lines = [...r.errors.map((e) => `  error   ${e.path || '/'}: ${e.message}`), ...r.warnings.map((w) => `  warning ${w.path || '/'}: ${w.message}`)];
  return [head, ...lines].join('\n');
}

/** Validate and return typed data, or throw a MissionValidationError listing every problem. */
export function loadMission(data: unknown, schema: Record<string, unknown>, ctx: LintContext = {}): { mission: MissionData; warnings: ValidationIssue[] } {
  const r = validateMission(data, schema, ctx);
  if (!r.ok) throw new MissionValidationError(r);
  return { mission: data as MissionData, warnings: r.warnings };
}
