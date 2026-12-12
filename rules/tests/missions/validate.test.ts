import { describe, expect, it } from 'vitest';
import { formatValidation, JsonSchemaValidator, loadMission, MissionValidationError, SchemaError, validateMission, type MissionData } from '../../src/missions';
import { loadData } from '../helpers/data';

const schema = loadData('systems/mission_schema.json');
const example = loadData<MissionData>('systems/missions/example_mission.json');
const lint = {
  slipIds: (loadData('systems/cover.json').slips as { id: string }[]).map((s) => s.id),
  encounterIds: (loadData('systems/encounters.json').templates as { id: string }[]).map((t) => t.id),
};
const clone = (): MissionData => JSON.parse(JSON.stringify(example));
const errorsOf = (m: unknown) => validateMission(m, schema, lint).errors.map((e) => `${e.path}: ${e.message}`);

describe('mission validator', () => {
  it('the example mission validates (schema and load-time lint)', () => {
    const r = validateMission(example, schema, lint);
    if (!r.ok) console.log(formatValidation(r));
    expect(r.errors).toEqual([]);
    console.log(formatValidation(r));
    expect(loadMission(example, schema, lint).mission.id).toBe('mission_soup_to_nuts');
  });

  it('rejects a mission with no choice (the systems designer\'s first invalid case)', () => {
    const m = clone();
    for (const d of m.dialogues) d.nodes = d.nodes.filter((n) => !n.choice).length ? d.nodes.filter((n) => !n.choice) : [{ id: 'x', lines: [{ speaker_role: 'player', line_id: 'a.b' }] }];
    for (const d of m.dialogues) if (!d.nodes.some((n) => n.id === d.entry)) d.entry = d.nodes[0]!.id;
    expect(errorsOf(m)).toEqual(['/dialogues: no item satisfies the requirement: Owner requirement: every mission has at least one dialogue with at least one player choice.']);
    expect(() => loadMission(m, schema, lint)).toThrow(MissionValidationError);
  });

  it('rejects a choice with one option (the second invalid case)', () => {
    const m = clone();
    m.dialogues[2]!.nodes[1]!.choice!.options.splice(1);
    expect(errorsOf(m)).toEqual(['/dialogues/2/nodes/1/choice/options: needs at least 2 item(s), has 1']);
  });

  it('schema errors read well', () => {
    const m = clone() as unknown as Record<string, unknown>;
    (m.meta as Record<string, unknown>).type = 'heist';
    (m.stages as Record<string, unknown>[])[0]!.objectives = [{ id: 'Bad Id', type: 'goto' }];
    m.embellishments = (m.embellishments as unknown[]).slice(0, 2);
    m.extra = 1;
    expect(errorsOf(m)).toEqual([
      '/meta/type: must be one of "story", "gang_job", "stranger", "systemic", "capture"; got "heist"',
      '/stages/0/objectives/0/id: "Bad Id" does not match ^[a-z0-9_.:]+$ (ids are lowercase snake_case; . and : allowed in line ids)',
      '/embellishments: needs at least 3 item(s), has 2',
      '/extra: unknown field "extra" (allowed: schema_version, id, meta, cast, requirements, start, vars, stages, dialogues, fail_states, rewards, deltas, embellishments, replay, capture_override)',
    ]);
  });

  it('load-time lint: every reference resolves', () => {
    const m = clone();
    m.stages[0]!.next = 's9';
    m.stages[0]!.objectives[1]!.params = { dialogue_id: 'd_nope' };
    m.dialogues[0]!.nodes[0]!.next = 'n9';
    m.dialogues[1]!.nodes[1]!.choice!.default_option = 'opt_x';
    m.dialogues[0]!.nodes[1]!.choice!.options[2]!.reflex = 'not_a_slip';
    m.stages[2]!.triggers![0]!.do.push({ do: 'say', role: 'ghost', line_id: 'x.y' });
    m.stages[3]!.triggers![0]!.do[0]!.template = 'agency_unicorn';
    m.fail_states![0]!.when = '!alive("gang_plannr")';
    m.embellishments[0]!.when = 'var.stifle_fail == 0';
    m.stages[2]!.triggers![1]!.do.push({ do: 'stage_goto', stage: 'nowhere' });
    expect(errorsOf(m)).toEqual([
      '/dialogues/0/nodes/0/next: next "n9" is not a node of "d_ride_plan" (or "end")',
      '/dialogues/0/nodes/1/choice/options/2/reflex: slip "not_a_slip" is not in cover.json slips',
      '/dialogues/1/nodes/1/choice/default_option: default_option "opt_x" is not one of the options (opt_wrong_fella, opt_spit, opt_cousin, opt_bribe)',
      '/stages/0/next: next stage "s9" does not exist',
      '/stages/0/objectives/1/params/dialogue_id: dialogue "d_nope" does not exist',
      '/stages/2/triggers/0/do/1/role: role "ghost" is not in the cast (player, gang_planner, hostess, matron, guests, head_butler)',
      '/stages/2/triggers/1/do/1/stage: stage "nowhere" does not exist',
      '/stages/3/triggers/0/do/0/template: encounter template "agency_unicorn" does not exist',
      '/fail_states/0/when: condition "!alive("gang_plannr")": alive("gang_plannr"): "gang_plannr" is not a cast role',
      '/embellishments/0/when: condition "var.stifle_fail == 0": unknown mission var "stifle_fail" (did you mean "stifle_fails"?) (declared: guests_served, jewels, detections, stifle_fails, alarm_raised) (column 1)',
    ]);
  });

  it('lint warnings catch writer mistakes without failing', () => {
    const m = clone();
    m.stages[2]!.triggers![1]!.do.push({ do: 'inc_var', var: 'stifle_fails', by: 1, typo: true });
    m.dialogues[0]!.nodes[1]!.choice!.options[2]!.deltas = {};
    const r = validateMission(m, schema, lint);
    expect(r.ok).toBe(true);
    const w = r.warnings.map((x) => `${x.path}: ${x.message}`);
    expect(w).toContain('/stages/2/triggers/1/do/1/typo: "inc_var" does not use "typo" (known: var, by)');
    expect(w).toContain('/dialogues/0/nodes/1/choice/options/2/deltas: POSH option with no Hunch gain: POSH is "always risky with gang members listening" (17.6)');
  });

  it('the validator refuses schema keywords it does not implement', () => {
    expect(() => new JsonSchemaValidator({ type: 'object', oneOf: [] })).toThrow(SchemaError);
  });
});
