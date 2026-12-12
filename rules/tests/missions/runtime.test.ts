import { describe, expect, it } from 'vitest';
import { EventBus, Rng } from '../../src/core';
import {
  inverseEffect,
  jobsView,
  MissionError,
  MissionManager,
  recordingDirector,
  regionOpenChapters,
  validateMission,
  type DirectorCall,
  type EncounterTemplate,
  type MissionConfig,
  type MissionData,
} from '../../src/missions';
import { loadData } from '../helpers/data';
import { MockWorld, RecordingSink } from './mockWorld';

const schema = loadData('systems/mission_schema.json');
const example = loadData<MissionData>('systems/missions/example_mission.json');
const templates = loadData('systems/encounters.json').templates as EncounterTemplate[];

function setup(config: Partial<MissionConfig> = {}, missions: MissionData[] = [example]) {
  const w = new MockWorld();
  w.chapterN = 2;
  w.flags['global.camp_buttermilk'] = true;
  w.areas.add('camp');
  w.areas.add('poi_placeholder_orchard_estate');
  const log: DirectorCall[] = [];
  const director = recordingDirector(log);
  const sink = new RecordingSink(w);
  const bus = new EventBus();
  const events: string[] = [];
  for (const name of ['mission.available', 'mission.started', 'mission.stage', 'mission.checkpoint', 'mission.failed', 'mission.complete', 'mission.objective', 'choice.made', 'choice.presented', 'dialogue.line'] as const) {
    bus.on(name, (p: unknown) => events.push(`${name} ${JSON.stringify(p).slice(0, 160)}`));
  }
  const mm = new MissionManager(missions, { world: w, director, sink, bus, worldSeed: 42 }, config, templates);
  return { w, log, sink, bus, events, mm };
}

type Env = ReturnType<typeof setup>;
const ID = 'mission_soup_to_nuts';

/** Play lines until the foreground dialogue asks for a choice or ends. */
function playUntilChoice(e: Env) {
  for (let i = 0; i < 100; i++) {
    const v = e.mm.dialogueView(ID);
    if (!v || v.phase !== 'line') return v;
    e.mm.tick(v.line!.duration_s);
  }
  throw new Error('no choice');
}

function choose(e: Env, key: string) {
  const v = playUntilChoice(e);
  expect(v?.phase).toBe('choice');
  e.mm.choose(ID, key);
  // Let the reply lines play out.
  for (let i = 0; i < 50 && e.mm.dialogueView(ID)?.phase === 'line'; i++) e.mm.tick(e.mm.dialogueView(ID)!.line!.duration_s);
}

const core = (e: Env) => {
  const r = e.mm.run(ID)!;
  const { stageId, vars, flags, objectives, doneObjectives, fired, timers, dialogues, dialoguesDone, pending, choices, earned, rng, reports, spawned } = r;
  return JSON.parse(JSON.stringify({ stageId, vars, flags, objectives, doneObjectives, fired, timers, dialogues, dialoguesDone, pending, choices, earned, rng, reports, spawned }));
};

/** Drive the example mission start to finish. Returns snapshots taken along the way. */
function playExample(e: Env, opts: { failAtSoup?: boolean } = {}) {
  const { w, mm } = e;
  mm.tick(1);
  expect(mm.status(ID)).toBe('active');
  // Stage 1: ride and talk (async dialogue).
  expect(mm.run(ID)!.stageId).toBe('s1_ride');
  choose(e, 'opt_snails');
  expect(mm.run(ID)!.doneObjectives).toContain('o_ride_talk');
  w.objectiveResults.o_ride = 'done';
  mm.tick(1);
  // Stage 2: sequence goto -> disguise.
  expect(mm.run(ID)!.stageId).toBe('s2_disguise');
  expect(mm.run(ID)!.objectives.map((o) => o.status)).toEqual(['active', 'inactive']);
  w.setDistance('player', 'poi_placeholder_orchard_estate_servants_tent', 2);
  mm.tick(1);
  expect(mm.run(ID)!.objectives.map((o) => o.status)).toEqual(['done', 'active']);
  w.playerState.outfit = 'waiter_uniform';
  mm.tick(1);
  // Stage 3: soup.
  expect(mm.run(ID)!.stageId).toBe('s3_soup');
  const atSoup = core(e);
  for (let i = 0; i < 3; i++) mm.notifyEvent('use:soup_tureen_serve');
  expect(mm.run(ID)!.vars.guests_served).toBe(3);
  mm.notifyEvent('reflex_stifled');
  expect(mm.run(ID)!.objectives.find((o) => o.id === 'o_fork')!.status).toBe('done');
  // The matron spots him.
  w.setDistance('player', 'matron', 6);
  mm.tick(1);
  expect(mm.dialogueView(ID)!.dialogueId).toBe('d_matron');
  choose(e, 'opt_wrong_fella');
  expect(mm.run(ID)!.flags).toEqual({ matron_doubts: true });
  let restarted: unknown = null;
  if (opts.failAtSoup) {
    w.dead.add('hostess');
    mm.tick(1);
    expect(mm.run(ID)!.status).toBe('failed_card');
    w.dead.delete('hostess');
    w.setDistance('player', 'matron', 1000);
    mm.tick(2);
    expect(mm.run(ID)!.status).toBe('active');
    restarted = core(e);
    w.setDistance('player', 'matron', 6);
    mm.tick(1);
    choose(e, 'opt_wrong_fella');
  }
  for (let i = 0; i < 6; i++) mm.notifyEvent('use:soup_tureen_serve');
  mm.tick(1);
  // Stage 4: jewels, quietly.
  expect(mm.run(ID)!.stageId).toBe('s4_jewels');
  for (let i = 0; i < 5; i++) mm.notifyEvent('collect:guest_jewellery');
  mm.tick(1);
  // Stage 5: escape, then the debrief dialogue blocks completion.
  expect(mm.run(ID)!.stageId).toBe('s5_escape');
  w.setDistance('player', 'poi_placeholder_orchard_estate_lawn', 400);
  mm.tick(1);
  expect(mm.dialogueView(ID)!.dialogueId).toBe('d_debrief');
  expect(mm.status(ID)).toBe('active');
  const v = playUntilChoice(e)!;
  expect(v.choice!.options.map((o) => o.key)).toEqual(['opt_rich_face', 'opt_change_subject']);
  choose(e, 'opt_rich_face');
  return { atSoup, restarted };
}

describe('mission runtime: the example mission start to finish', () => {
  it('plays all five stages and three dialogue trees, pays out, and earns all three embellishments', () => {
    const e = setup();
    playExample(e);
    const { mm, sink, log, w } = e;
    expect(mm.status(ID)).toBe('completed');
    expect(mm.run(ID)).toBeUndefined();
    const rec = mm.state.records[ID]!;
    expect(rec).toMatchObject({ status: 'completed', completions: 1, dimeNovel: true });
    expect(rec.best.sort()).toEqual(['e_butler_did_it', 'e_charmed', 'e_not_a_drop']);
    // Choice deltas, rewards and mission deltas, all as Effects.
    expect(sink.effects).toEqual([
      { kind: 'hunch', member: 'gang_planner', delta: -3, reason: 'choice:c_ever_been/opt_snails' },
      { kind: 'loyalty', member: 'gang_planner', delta: 3 },
      { kind: 'hunch', member: 'gang_planner', delta: 1, reason: 'choice:c_hush_matron/opt_wrong_fella' },
      { kind: 'hunch', member: 'gang_planner', delta: -4, reason: 'choice:c_explain_matron/opt_rich_face' },
      { kind: 'money', cents: 4000, reason: 'mission:mission_soup_to_nuts' },
      { kind: 'custom', type: 'kitty', data: { cents: 6000 } },
      { kind: 'custom', type: 'known_take', data: { cents: 4000 } },
      { kind: 'decency', delta: -3, reason: 'mission:mission_soup_to_nuts' },
      { kind: 'custom', type: 'standing', data: { region: 'buttermilk_valley', delta: -5 } },
      { kind: 'custom', type: 'reward', data: { id: 'outfit_piece_waiters_bow_tie', embellishment: 'e_not_a_drop' } },
      { kind: 'custom', type: 'reward', data: { id: 'excuse_wrong_fella_upgrade', embellishment: 'e_charmed' } },
      { kind: 'custom', type: 'unlock', data: { id: 'dime_novel.mission_soup_to_nuts' } },
    ]);
    expect(w.flags['global.camp_buttermilk']).toBe(true);
    const cmds = log.map((c) => `${c.cmd}(${c.args.map((a) => (typeof a === 'object' ? JSON.stringify(a)?.slice(0, 40) : a)).join(',')})`);
    for (const want of [
      'spawn(mission_soup_to_nuts,gang_planner,poi_placeholder_orchard_estate_road,{"bind":"story:gang_planner","essential":tr)',
      'music(cue_garden_party_heist)',
      'slip(correct_fork,moderate,["gang_planner"],mission_soup_to_nuts)',
      'slip(vintage_named,moderate,["gang_planner","head_butler"],mission_soup_to_nuts)',
      'startCutscene(sc_matron_squints,mission_soup_to_nuts)',
      'setMarker(mission_soup_to_nuts,o_tent,poi_placeholder_orchard_estate_servants_tent)',
      'giveItem(trinket_garden_party_napkin_ring,1)',
      'despawn(mission_soup_to_nuts,head_butler)',
    ]) expect(cmds).toContain(want);
    expect(cmds.filter((c) => c.startsWith('playLine')).length).toBeGreaterThan(8);
    const j = mm.journal();
    expect(j.filter((x) => x.kind === 'choice').map((x) => `${x.choiceId}=${x.optionKey}`)).toEqual(['c_ever_been=opt_snails', 'c_hush_matron=opt_wrong_fella', 'c_explain_matron=opt_rich_face']);
    expect(j.filter((x) => x.kind === 'embellishment')).toHaveLength(3);
    expect(jobsView(j)[ID]!.status).toBe('completed');
    expect(e.events.filter((x) => x.startsWith('mission.stage')).map((x) => JSON.parse(x.slice(14)).stage_id)).toEqual(['s1_ride', 's2_disguise', 's3_soup', 's4_jewels', 's5_escape']);
    expect(e.events.some((x) => x.startsWith('mission.complete {"mission_id":"mission_soup_to_nuts","replay":false,"embellishments"'))).toBe(true);
  });

  it('checkpoint restart restores the exact state and reverts standing changes made since', () => {
    const e = setup();
    const { atSoup, restarted } = playExample(e, { failAtSoup: true });
    expect(restarted).toEqual(atSoup);
    expect(e.events.filter((x) => x.startsWith('mission.failed'))).toEqual([
      'mission.failed {"mission_id":"mission_soup_to_nuts","fail_id":"f_hostess_down","fail_text_id":"msn.soup_to_nuts.fail_hostess","stage_id":"s3_soup"}',
    ]);
    // The matron's Hunch +1 was undone on restart, then applied again on the second attempt.
    const matron = e.sink.effects.filter((x) => x.kind === 'hunch' && x.reason !== undefined && x.reason.includes('hush_matron') || (x.kind === 'hunch' && x.reason === 'checkpoint_restart'));
    expect(matron.map((x) => (x.kind === 'hunch' ? x.delta : 0))).toEqual([1, -1, 1]);
    expect(e.log.filter((c) => c.cmd === 'failCard')).toHaveLength(1);
    expect(e.mm.status(ID)).toBe('completed');
  });

  it('is deterministic: same world script, same commands, effects and journal', () => {
    const a = setup();
    playExample(a, { failAtSoup: true });
    const b = setup();
    playExample(b, { failAtSoup: true });
    expect(JSON.stringify(b.log)).toBe(JSON.stringify(a.log));
    expect(b.sink.effects).toEqual(a.sink.effects);
    expect(b.mm.serialize()).toEqual(a.mm.serialize());
  });

  it('the save blob round-trips mid-mission and play continues identically', () => {
    const a = setup();
    a.mm.tick(1);
    choose(a, 'opt_rob_em');
    const saved = JSON.parse(JSON.stringify(a.mm.serialize()));
    const b = setup();
    b.mm.deserialize(saved, 1);
    for (const env of [a, b]) {
      env.w.objectiveResults.o_ride = 'done';
      env.mm.tick(1);
    }
    expect(b.mm.serialize()).toEqual(a.mm.serialize());
    expect(b.mm.run(ID)!.choices).toEqual({ c_ever_been: 'opt_rob_em' });
  });

  it('replays are sandboxed: no standing changes, embellishments still recorded', () => {
    const e = setup();
    playExample(e);
    e.sink.clear();
    expect(() => e.mm.start(ID)).toThrow(MissionError);
    e.mm.start(ID, { replay: true });
    expect(e.mm.status(ID)).toBe('completed');
    playExampleReplay(e);
    expect(e.sink.effects).toEqual([]);
    expect(e.mm.state.records[ID]!.completions).toBe(2);
  });
});

function playExampleReplay(e: Env) {
  const { w, mm } = e;
  w.objectiveResults = {};
  w.setDistance('player', 'poi_placeholder_orchard_estate_servants_tent', 1000);
  w.setDistance('player', 'poi_placeholder_orchard_estate_lawn', 1000);
  w.setDistance('player', 'matron', 1000);
  w.playerState.outfit = 'work_clothes';
  const s = playExample;
  void s;
  choose(e, 'opt_snails');
  w.objectiveResults.o_ride = 'done';
  mm.tick(1);
  w.setDistance('player', 'poi_placeholder_orchard_estate_servants_tent', 2);
  mm.tick(1);
  w.playerState.outfit = 'waiter_uniform';
  mm.tick(1);
  for (let i = 0; i < 6; i++) mm.notifyEvent('use:soup_tureen_serve');
  mm.tick(1);
  for (let i = 0; i < 5; i++) mm.notifyEvent('collect:guest_jewellery');
  mm.tick(1);
  w.setDistance('player', 'poi_placeholder_orchard_estate_lawn', 400);
  mm.tick(1);
  choose(e, 'opt_change_subject');
  expect(mm.run(ID)).toBeUndefined();
}

describe('mission runtime: availability, gates and concurrency', () => {
  it('locked by chapter, by requirements and by region gate', () => {
    const e = setup({ auto_start: false });
    e.w.chapterN = 1;
    e.mm.tick(1);
    expect(e.mm.status(ID)).toBe('locked');
    e.w.chapterN = 2;
    delete e.w.flags['global.camp_buttermilk'];
    e.mm.tick(1);
    expect(e.mm.status(ID)).toBe('locked');
    e.w.flags['global.camp_buttermilk'] = true;
    e.mm.tick(1);
    expect(e.mm.status(ID)).toBe('available');
    expect(e.events[0]).toBe('mission.available {"mission_id":"mission_soup_to_nuts","at":"camp"}');
    const g = setup({ region_open: { buttermilk_valley: 3 } });
    g.mm.tick(1);
    expect(g.mm.status(ID)).toBe('locked');
    g.w.chapterN = 3;
    g.mm.tick(1);
    expect(g.mm.status(ID)).toBe('active');
  });

  it('builds the region gate table from progression.json and world.json (D51)', () => {
    const gates = loadData('systems/progression.json').chapter_unlocks.region_gates;
    const table = regionOpenChapters(gates, loadData('world/world.json').region_gates_proposal);
    expect(table).toEqual({ hollerhorn_mountains: 4, the_whisperpines: 3, hickory_hollows: 8, mudcat_bayou: 6, the_scorch: 5, the_gilded_delta: 7 });
  });

  it('one scripted mission at a time; start.when waits for its time window', () => {
    const second: MissionData = JSON.parse(JSON.stringify(example));
    second.id = 'mission_soup_again';
    const e = setup({}, [example, second]);
    e.w.clock.hour = 20;
    e.mm.tick(1);
    expect(e.mm.status(ID)).toBe('available');
    e.w.clock.hour = 10;
    e.mm.tick(1);
    expect(e.mm.activeRuns().map((r) => r.id)).toEqual([ID]);
    expect(e.mm.canStart('mission_soup_again')).toBe('too many scripted missions active (1)');
    expect(e.mm.suppressions()).toEqual({ agency: false, slips: true, bountyHunters: true, ambient: false });
  });

  it('abandon returns to AVAILABLE and undoes the attempt', () => {
    const e = setup({ auto_start: false });
    e.mm.tick(1);
    e.mm.start(ID);
    choose(e, 'opt_snails');
    e.mm.abandon(ID);
    expect(e.mm.status(ID)).toBe('available');
    const h = e.sink.effects.filter((x) => x.kind === 'hunch').map((x) => (x.kind === 'hunch' ? x.delta : 0));
    expect(h).toEqual([-3, 3]);
  });
});

function tinyMission(over: Partial<MissionData> = {}): MissionData {
  const m: MissionData = {
    schema_version: 1,
    id: 'mission_tiny',
    meta: { title_id: 'msn.tiny.title', chapter: 1, type: 'systemic' },
    cast: [{ role: 'player', bind: 'player' }, { role: 'pip', bind: 'story:chr_pip' }],
    start: { when: 'event("go")' },
    vars: { n: 0 },
    stages: [
      {
        id: 's1',
        objectives: [{ id: 'o_wait', type: 'wait', params: { duration_s: 5 } }, { id: 'o_hurry', type: 'custom', params: { event: 'hurry' }, timer_s: 3, optional: true }],
        on_enter: [{ do: 'timer_start', id: 't_bomb', duration_s: 4 }],
        triggers: [{ id: 't1', when: 'timer_expired("t_bomb")', once: true, do: [{ do: 'inc_var', var: 'n', by: 10 }, { do: 'delta', decency: 2, hunch: { pip: 1 } }] }],
        next: 's2',
      },
      {
        id: 's2',
        objectives: [{ id: 'o_game', type: 'minigame', params: { activity_id: 'keep_it_down' } }],
        next: null,
      },
    ],
    dialogues: [{ id: 'd', participants: ['player', 'pip'], entry: 'n', nodes: [{ id: 'n', choice: { choice_id: 'c', options: [{ option_id: 'a', text_id: 't.a', tone: 'warm', next: 'end' }, { option_id: 'b', text_id: 't.b', tone: 'wry', next: 'end' }] } }] }],
    rewards: {},
    embellishments: [
      { id: 'e1', name_id: 'x.e1', when: 'var.n >= 10', evaluate: 'continuous' },
      { id: 'e2', name_id: 'x.e2', when: 'objective_done("o_hurry")' },
      { id: 'e3', name_id: 'x.e3', when: 'false' },
    ],
    ...over,
  };
  return m;
}

describe('mission runtime: timers, activities, objective timers', () => {
  it('the tiny mission is valid', () => {
    expect(validateMission(tinyMission(), schema).errors).toEqual([]);
  });

  it('timer_start / timer_expired, objective timers, wait objectives, minigame via startActivity', () => {
    const e = setup({}, [tinyMission()]);
    e.w.chapterN = 1;
    e.mm.tick(1);
    expect(e.mm.status('mission_tiny')).toBe('available');
    e.mm.notifyEvent('go');
    const run = () => e.mm.run('mission_tiny')!;
    expect(run().stageId).toBe('s1');
    e.mm.tick(2.9);
    expect(run().objectives.find((o) => o.id === 'o_hurry')!.status).toBe('active');
    e.mm.tick(0.2);
    expect(run().objectives.find((o) => o.id === 'o_hurry')!.status).toBe('failed'); // optional: no mission fail
    expect(run().vars.n).toBe(0);
    e.mm.tick(1);
    expect(run().vars.n).toBe(10);
    expect(run().earned).toEqual(['e1']);
    expect(e.sink.effects).toEqual([{ kind: 'decency', delta: 2, reason: 'mission:mission_tiny/delta' }, { kind: 'hunch', member: 'chr_pip', delta: 1, reason: 'mission:mission_tiny/delta' }].reverse());
    e.mm.tick(1);
    expect(run().stageId).toBe('s2');
    expect(e.log.filter((c) => c.cmd === 'startActivity')).toEqual([{ cmd: 'startActivity', args: [{ activity_id: 'keep_it_down' } && 'keep_it_down', { activity_id: 'keep_it_down' }, 'mission_tiny'] }]);
    e.mm.reportActivity('mission_tiny', 'keep_it_down', 'won');
    expect(e.mm.status('mission_tiny')).toBe('completed');
  });

  it('a required objective whose timer runs out fails the mission and restarts it', () => {
    const m = tinyMission();
    m.stages[0]!.objectives[1]!.optional = false;
    const e = setup({}, [m]);
    e.w.chapterN = 1;
    e.mm.tick(1);
    e.mm.notifyEvent('go');
    e.mm.tick(3.5);
    expect(e.mm.run('mission_tiny')!.status).toBe('failed_card');
    e.mm.tick(2);
    expect(e.mm.run('mission_tiny')!.status).toBe('active');
    expect(e.mm.run('mission_tiny')!.attempts).toBe(2);
    e.mm.notifyEvent('hurry');
    expect(e.mm.run('mission_tiny')!.objectives.find((o) => o.id === 'o_hurry')!.status).toBe('done');
  });

  it('a lost minigame fails a required objective', () => {
    const e = setup({}, [tinyMission()]);
    e.w.chapterN = 1;
    e.mm.tick(1);
    e.mm.notifyEvent('go');
    e.mm.tick(6);
    e.mm.reportActivity('mission_tiny', 'keep_it_down', 'lost');
    expect(e.mm.run('mission_tiny')!.status).toBe('failed_card');
  });
});

describe('story flags and Cover retirement', () => {
  it('global flags keep their prefix; cover/hunch stop and trust starts after global.cover_retired', () => {
    const m = tinyMission();
    m.dialogues[0]!.nodes[0]!.choice!.options[0]!.deltas = { hunch: { pip: 3 } };
    m.dialogues[0]!.nodes[0]!.choice!.options[0]!.set_flags = ['global.on_the_account', 'local_one'];
    m.stages[0]!.on_enter = [{ do: 'dialogue', dialogue_id: 'd' }];
    const e = setup({}, [m]);
    e.w.chapterN = 1;
    e.w.flags['global.cover_retired'] = true;
    e.mm.tick(1);
    e.mm.notifyEvent('go');
    e.mm.choose('mission_tiny', 'a');
    expect(e.sink.effects).toEqual([{ kind: 'flag', key: 'global.on_the_account', value: true }]);
    expect(e.mm.run('mission_tiny')!.flags).toEqual({ local_one: true });
  });
});

describe('encounters reuse the machinery', () => {
  it('gated agency templates respect no_agency; outcomes become Effects', () => {
    const e = setup();
    const inst = e.mm.startEncounter('broken_wheel')!;
    const fx = e.mm.resolveEncounter(inst.instanceId, 'help', new Rng(7), 'big_lonesome');
    expect(fx[0]).toEqual({ kind: 'decency', delta: 3, reason: 'encounter:broken_wheel/help' });
    expect(fx[1]!.kind === 'money' && fx[1]!.cents >= 100 && fx[1]!.cents <= 300).toBe(true);
    const noAgency = JSON.parse(JSON.stringify(example)) as MissionData;
    noAgency.meta.no_agency = true;
    const g = setup({}, [noAgency]);
    g.mm.tick(1);
    expect(g.mm.startEncounter('agency_old_friend')).toBeNull();
    expect(g.mm.startEncounter('lost_child')).not.toBeNull();
  });

  it('inverse effects undo additive kinds', () => {
    expect(inverseEffect({ kind: 'money', cents: 200 })).toEqual({ kind: 'money', cents: -200, reason: 'checkpoint_restart' });
    expect(inverseEffect({ kind: 'flag', key: 'global.x', value: true }, null)).toEqual({ kind: 'flag', key: 'global.x', value: false });
    expect(inverseEffect({ kind: 'custom', type: 'kitty', data: { cents: 5 } })).toEqual({ kind: 'custom', type: 'kitty', data: { cents: -5, revert: true } });
  });
});
