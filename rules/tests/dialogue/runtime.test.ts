import { describe, expect, it } from 'vitest';
import { EventBus, Rng } from '../../src/core';
import {
  advanceDialogue,
  blockToGraph,
  chooseOption,
  computeDisposition,
  deliverLine,
  dispositionBand,
  estimateDuration,
  layoutDial,
  nextBlock,
  parseScriptLine,
  resolveGangTone,
  resolvePalaver,
  resolveReflex,
  runDialogue,
  startDialogue,
  tickDialogue,
  treeToGraph,
  type DialogueEnv,
  type DialogueTree,
  type PalaverData,
  type PalaverMemory,
  type PalaverRequest,
} from '../../src/dialogue';
import { makeConditionTester } from '../../src/missions';
import { loadData } from '../helpers/data';
import { MockWorld, RecordingSink } from '../missions/mockWorld';

const example = loadData('systems/missions/example_mission.json');
const trees = example.dialogues as DialogueTree[];
const tree = (id: string) => treeToGraph(trees.find((t) => t.id === id)!, { region: 'buttermilk_valley' });

function env(w: MockWorld, sink: RecordingSink, extra: Partial<DialogueEnv> = {}): DialogueEnv {
  return { test: makeConditionTester(w, { mode: 'strict' }), isPresent: (r) => w.isPresent(r), cash_c: () => Number(w.player('cash_c')), sink, ...extra };
}

describe('line delivery model', () => {
  it('parses speaker, direction and text', () => {
    expect(parseScriptLine('CAPTAIN: (a twitch of a smile) Fair.')).toEqual({ speaker: 'CAPTAIN', direction: 'a twitch of a smile', text: 'Fair.' });
    expect(parseScriptLine('(Silence at the creek.)')).toEqual({ direction: 'Silence at the creek.' });
    expect(parseScriptLine('CASH: —(cough) —ugh. Dust.')).toEqual({ speaker: 'CASH', text: '—(cough) —ugh. Dust.' });
    expect(parseScriptLine('GUARD CAPTAIN: That\'s H.T. property!')).toEqual({ speaker: 'GUARD CAPTAIN', text: "That's H.T. property!" });
    expect(parseScriptLine('GOLDIE: (O.S.) FIRE IN THE HOLE!')).toEqual({ speaker: 'GOLDIE', direction: 'O.S.', text: 'FIRE IN THE HOLE!' });
  });

  it('estimates duration from length, with beats, clamped', () => {
    expect(estimateDuration('Fair.')).toBe(1.2);
    expect(estimateDuration('It means we should both hope I find you first, sir. Which I have. Which is nice.')).toBeCloseTo(0.6 + 17 / 2.6, 2);
    expect(estimateDuration('...Sam.')).toBeCloseTo(0.6 + 1 / 2.6 + 0.35, 2);
    expect(estimateDuration('word '.repeat(200))).toBe(12);
    expect(estimateDuration(null)).toBe(2.5);
  });

  it('barks never block and are not skippable; cutscene lines are', () => {
    const bark = deliverLine({ speaker: 'CORNY', text: 'Nothing to report. Some birds.' }, { kind: 'bark' });
    expect(bark).toMatchObject({ kind: 'bark', skippable: false, interruptsGameplay: false, speaker: 'CORNY' });
    const cut = deliverLine({ speaker: 'WREN', text: 'Good morning.' }, { kind: 'cutscene' });
    expect(cut).toMatchObject({ kind: 'cutscene', skippable: true, interruptsGameplay: true });
    const byId = deliverLine({ speakerRole: 'matron', lineId: 'x.y' }, { lineText: () => ({ text: 'Cornelius, is that you?' }) });
    expect(byId).toMatchObject({ speaker: 'matron', speakerRole: 'matron', lineId: 'x.y', text: 'Cornelius, is that you?', kind: 'dialogue' });
  });
});

describe('Brim Dial layout', () => {
  it('puts tones in their slots, POSH glows gold in COOL, duplicates take the centre', () => {
    const p = layoutDial([
      { key: 'a', tone: 'wry' },
      { key: 'b', tone: 'warm' },
      { key: 'c', tone: 'posh' },
      { key: 'd', tone: 'hard' },
    ]);
    expect(p.map((x) => [x.key, x.slot, x.glow, x.dwell_s])).toEqual([
      ['a', 'left', null, 0],
      ['b', 'top', null, 0],
      ['c', 'bottom', 'gold', 0],
      ['d', 'right', null, 0.4],
    ]);
    const dup = layoutDial([{ key: 'a', tone: 'warm' }, { key: 'b', tone: 'warm' }, { key: 'c', tone: 'warm' }]);
    expect(dup.map((x) => x.slot)).toEqual(['top', 'centre', 'right']);
    expect(dup[2]!.displaced).toBe(true);
  });
});

describe('dialogue trees from the mission schema', () => {
  it('d_ride_plan: lines, prompt, choice, reply, flags, hunch gating by presence', () => {
    const g = tree('d_ride_plan');
    const w = new MockWorld();
    const sink = new RecordingSink(w);
    const flags: unknown[] = [];
    const e = env(w, sink, { setFlag: (f) => flags.push(f), memberFor: (r) => (r === 'gang_planner' ? 'gang_planner_member' : r) });
    const s = startDialogue(g, e);
    expect(s.current).toMatchObject({ speakerRole: 'gang_planner', lineId: 'msn.soup_to_nuts.plan_1' });
    advanceDialogue(s, g, e);
    advanceDialogue(s, g, e);
    expect(s.current).toMatchObject({ lineId: 'msn.soup_to_nuts.planner_ever_been_to_one' });
    advanceDialogue(s, g, e);
    expect(s.phase).toBe('choice');
    expect(s.choice!.prompt).toMatchObject({ lineId: 'msn.soup_to_nuts.planner_ever_been_to_one' });
    expect(s.choice!.options.map((o) => [o.key, o.tone, o.placement.slot])).toEqual([
      ['opt_rob_em', 'wry', 'left'],
      ['opt_snails', 'warm', 'top'],
      ['opt_one_attends', 'posh', 'bottom'],
      ['opt_less_talk', 'hard', 'right'],
    ]);
    chooseOption(s, g, e, 'opt_rob_em');
    expect(sink.effects).toEqual([
      { kind: 'hunch', member: 'gang_planner_member', delta: -2, reason: 'choice:c_ever_been/opt_rob_em' },
      { kind: 'loyalty', member: 'gang_planner_member', delta: 2 },
    ]);
    expect(flags).toEqual([{ name: 'claims_party_experience', value: true, scope: 'mission' }]);
    expect(s.current).toMatchObject({ lineId: 'msn.soup_to_nuts.reply_thats_my_boy' });
    advanceDialogue(s, g, e);
    expect(s.current).toMatchObject({ lineId: 'msn.soup_to_nuts.planner_waiter_jokes' });
    advanceDialogue(s, g, e);
    expect(s.phase).toBe('ended');
  });

  it('POSH with a reflex waits for the Reflex, then applies its deltas', () => {
    const g = tree('d_ride_plan');
    const w = new MockWorld();
    const sink = new RecordingSink(w);
    const e = env(w, sink);
    const s = startDialogue(g, e);
    while (s.phase === 'line') advanceDialogue(s, g, e);
    chooseOption(s, g, e, 'opt_one_attends');
    expect(s.phase).toBe('reflex');
    expect(sink.effects).toEqual([]);
    expect(() => chooseOption(s, g, e, 'opt_snails')).toThrow(/no choice is open/);
    resolveReflex(s, g, e, 'stifled');
    expect(sink.effects).toEqual([
      { kind: 'hunch', member: 'gang_planner', delta: 6, reason: 'choice:c_ever_been/opt_one_attends' },
      { kind: 'custom', type: 'polish', data: { delta: 2 } },
    ]);
    expect(s.transcript.find((t) => t.kind === 'reflex')).toMatchObject({ slipId: 'i_say', outcome: 'stifled' });
  });

  it('d_matron: the 4 s fuse takes opt_wrong_fella; requires hides the bribe without cash', () => {
    const g = tree('d_matron');
    const w = new MockWorld();
    w.playerState.cash_c = 150;
    const sink = new RecordingSink(w);
    const bus = new EventBus();
    const seen: string[] = [];
    bus.on('choice.presented', (c) => seen.push(...c.choice.options.map((o) => o.key)));
    const e = env(w, sink, { bus });
    const s = startDialogue(g, e);
    tickDialogue(s, g, e, s.current!.duration_s);
    expect(s.phase).toBe('choice');
    expect(seen).toEqual(['opt_wrong_fella', 'opt_spit', 'opt_cousin']);
    expect(s.choice!.hidden).toEqual(['opt_bribe']);
    tickDialogue(s, g, e, 4);
    expect(s.choices).toEqual({ c_hush_matron: 'opt_wrong_fella' });
    expect(s.localFlags).toEqual({ matron_doubts: true });
  });

  it('d_matron bribe: deltas become money and decency; trail goes to the mission region; standing is custom', () => {
    const w = new MockWorld();
    const sink = new RecordingSink(w);
    runDialogue(tree('d_matron'), env(w, sink), () => 'opt_bribe');
    expect(sink.effects).toEqual([
      { kind: 'decency', delta: -1, reason: 'choice:c_hush_matron/opt_bribe' },
      { kind: 'money', cents: -200, reason: 'choice:c_hush_matron/opt_bribe' },
    ]);
    const sink2 = new RecordingSink(w);
    runDialogue(tree('d_matron'), env(w, sink2), () => 'opt_cousin', () => 'indulged');
    expect(sink2.effects).toEqual([
      { kind: 'hunch', member: 'gang_planner', delta: 8, reason: 'choice:c_hush_matron/opt_cousin' },
      { kind: 'trail', region: 'buttermilk_valley', delta: 15 },
    ]);
    const sink3 = new RecordingSink(w);
    runDialogue(tree('d_matron'), env(w, sink3), () => 'opt_spit');
    expect(sink3.effects).toContainEqual({ kind: 'custom', type: 'standing', data: { region: 'buttermilk_valley', delta: -2 } });
    expect(sink3.effects).toContainEqual({ kind: 'custom', type: 'grime', data: { delta: 5 } });
  });

  it('is deterministic: same inputs, same transcript', () => {
    const run = () => {
      const w = new MockWorld();
      const s = runDialogue(tree('d_debrief'), env(w, new RecordingSink(w)), (c) => c.options[0]!.key);
      return JSON.stringify(s);
    };
    expect(run()).toBe(run());
  });

  it('sessions are plain JSON and survive a save round-trip mid-choice', () => {
    const g = tree('d_matron');
    const w = new MockWorld();
    const sink = new RecordingSink(w);
    const e = env(w, sink);
    const s = startDialogue(g, e);
    advanceDialogue(s, g, e);
    tickDialogue(s, g, e, 1.5);
    const copy = JSON.parse(JSON.stringify(s));
    tickDialogue(copy, g, e, 2.5);
    expect(copy.choices).toEqual({ c_hush_matron: 'opt_wrong_fella' });
  });
});

describe('Cover retirement (global.cover_retired, D26)', () => {
  it('drops Cover/Hunch and applies Trust after the reveal; the reverse before it', () => {
    const block = { id: 'ch6_x.c', prompt: 'P: ?', witnesses: ['chr_pip'], options: [
      { key: 'a', label: 'a', line: 'CASH: a', reply: ['PIP: b'], effects: { cover: 5, trust: 3, honor: 1 } },
      { key: 'b', label: 'b', line: 'CASH: b', reply: ['PIP: c'], effects: {} },
    ], source: { file: 'f', line: 1, index: 0 }, raw: '' };
    const g = blockToGraph(block);
    const w = new MockWorld();
    for (const retired of [false, true]) {
      const sink = new RecordingSink(w);
      runDialogue(g, env(w, sink, { coverRetired: () => retired }), () => 'a');
      expect(sink.effects.map((e) => e.kind)).toEqual(retired ? ['decency', 'trust'] : ['hunch', 'decency']);
    }
  });
});

describe('script flow', () => {
  it('goto jumps to the first block after the label; conditions skip blocks', () => {
    const mk = (id: string, condition?: string) => ({ id, prompt: 'x', witnesses: [], options: [], source: { file: 'f', line: 1, index: 0 }, raw: '', ...(condition ? { condition } : {}) });
    const flow = { missionId: 'm', blocks: [mk('m.a'), mk('m.b', 'flag(nope)'), mk('m.c'), mk('m.d')], labels: { later: 3, nowhere: 4 } };
    const t = (expr: string) => expr !== 'flag(nope)';
    expect(nextBlock(flow, -1, t).block!.id).toBe('m.a');
    expect(nextBlock(flow, 0, () => false).index).toBe(2); // conditionless blocks always show
    expect(nextBlock(flow, 0, (x) => t(x) && x !== 'flag(nope)').block!.id).toBe('m.c');
    expect(nextBlock(flow, 0, t, 'later').block!.id).toBe('m.d');
    expect(nextBlock(flow, 0, t, 'nowhere')).toEqual({ index: 4, block: null });
    expect(nextBlock(flow, 0, t, 'missing')).toMatchObject({ unresolved: 'missing', block: { id: 'm.c' } });
  });
});

describe('Palaver tone dial (section 4)', () => {
  const honor = loadData('systems/honor.json');
  const data = honor.interaction as PalaverData;
  const req = (over: Partial<PalaverRequest> = {}): PalaverRequest => ({ npcId: 'npc1', tone: 'warm', disposition: 10, npcClass: 'middle', courage: 0.3, playerArmed: false, weaponDrawn: false, polish: 20, nearestGang_m: null, t_s: 0, ...over });

  it('disposition formula and bands', () => {
    const d = computeDisposition({ archetype_base: 10, decency: 40, town_talk_mod: 30, outfit_class_steps: 0, npc_class: 'upper', grime: 20, regional_rep: -5, weapon_drawn: false, bounty_known: true }, data);
    expect(d).toBeCloseTo(10 + 10 + 15 + 10 - 6 - 5 - 20, 9);
    expect(computeDisposition({ archetype_base: 0, decency: 40, outlaw_archetype: true, town_talk_mod: 0, outfit_class_steps: 2, npc_class: 'low', grime: 50, regional_rep: 0, weapon_drawn: true, bounty_known: false }, data)).toBeCloseTo(-10 - 10 + 5 - 30, 9);
    expect([-100, -41, -40, -1, 0, 39, 40, 79, 80, -40.5, 39.5].map((v) => dispositionBand(v, data))).toEqual(['hostile', 'hostile', 'wary', 'wary', 'neutral', 'neutral', 'friendly', 'friendly', 'fond', 'hostile', 'neutral']);
  });

  it('table outcomes, riders and verbs', () => {
    const rng = new Rng(1);
    const r = resolvePalaver(req({ tone: 'hard', disposition: 90 }), data, {}, rng);
    expect(r).toMatchObject({ band: 'fond', outcome: 'comply_disp_-50_decency_-2', dispositionDelta: -50, verb: 'threaten' });
    expect(r.effects).toEqual([{ kind: 'decency', delta: -2, reason: 'palaver:comply_disp_-50_decency_-2' }]);
    expect(resolvePalaver(req({ tone: 'wry', disposition: 50 }), data, {}, rng).effects).toEqual([{ kind: 'nerve', delta: 5 }]);
    expect(resolvePalaver(req({ tone: 'hard', disposition: 10, courage: 0.7 }), data, {}, rng).outcome).toBe('fight');
    expect(resolvePalaver(req({ tone: 'wry', disposition: -60, courage: 0.7 }), data, {}, rng).outcome).toBe('fight');
    expect(resolvePalaver(req({ tone: 'wry', disposition: -60, courage: 0.2 }), data, {}, rng).outcome).toBe('flee');
    expect(resolvePalaver(req({ tone: 'warm', needsHelp: true }), data, {}, rng)).toMatchObject({ verb: 'help', deeds: ['help_stranger'] });
  });

  it('POSH needs Polish, depends on class, and is a slip near the gang', () => {
    const rng = new Rng(2);
    expect(resolvePalaver(req({ tone: 'posh', polish: 20 }), data, {}, rng)).toMatchObject({ allowed: false });
    const p = resolvePalaver(req({ tone: 'posh', polish: 70, npcClass: 'upper', nearestGang_m: 12 }), data, {}, rng);
    expect(p).toMatchObject({ allowed: true, outcome: 'disp_+25', dispositionDelta: 25, deeds: ['slip_posh_palaver'] });
    expect(resolvePalaver(req({ tone: 'posh', polish: 70, npcClass: 'low' }), data, {}, rng).dispositionDelta).toBe(-10);
  });

  it('the same tone twice within 60 s escalates; weapon drawn changes HARD and WARM', () => {
    const rng = new Rng(3);
    let mem: PalaverMemory = {};
    const a = resolvePalaver(req({ tone: 'hard', t_s: 0 }), data, mem, rng);
    mem = a.memory;
    const b = resolvePalaver(req({ tone: 'hard', t_s: 30 }), data, mem, rng);
    expect(b).toMatchObject({ escalated: true, verb: 'rob', deeds: ['robbery_person'] });
    const c = resolvePalaver(req({ tone: 'hard', t_s: 200 }), data, b.memory, rng);
    expect(c.escalated).toBe(false);
    expect(resolvePalaver(req({ tone: 'hard', weaponDrawn: true }), data, {}, rng)).toMatchObject({ outcome: 'stick_em_up', verb: 'rob' });
    expect(resolvePalaver(req({ tone: 'warm', weaponDrawn: true }), data, {}, rng)).toMatchObject({ outcome: 'easy_now' });
    expect(resolvePalaver(req({ tone: 'cool', recentHurtDecency: -8 }), data, {}, rng).effects).toEqual([{ kind: 'decency', delta: 2, reason: 'palaver:apology' }]);
  });

  it('gang members answer from the story tables', () => {
    const r = resolveGangTone('chr_lettie', 'wry', 'camp', { on_tone: () => ({ line_id: 'l1', hunch_delta: -2, bond_delta: 1 }) });
    expect(r).toEqual({ line_id: 'l1', effects: [{ kind: 'hunch', member: 'chr_lettie', delta: -2, reason: 'palaver:wry' }, { kind: 'loyalty', member: 'chr_lettie', delta: 1 }] });
  });
});
