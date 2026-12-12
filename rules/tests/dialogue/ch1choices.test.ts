import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EventBus } from '../../src/core';
import {
  blockToGraph,
  chooseOption,
  convertWriterEffects,
  parseScriptChoices,
  runDialogue,
  startDialogue,
  tickDialogue,
  writerEffectsToCore,
  type DialogueEnv,
  type WriterChoiceBlock,
} from '../../src/dialogue';
import { checkExpression, makeConditionTester } from '../../src/missions';
import { REPO, readRepoFile } from '../helpers/data';
import { MockWorld, RecordingSink } from '../missions/mockWorld';

const DIR = 'story/missions/ch1';
const files = readdirSync(resolve(REPO, DIR)).filter((f) => f.endsWith('.md')).sort();
const writerCheck = (expr: string) => checkExpression(expr, { mode: 'writer' });

const parsed = files.map((f) => parseScriptChoices(readRepoFile(`${DIR}/${f}`), { file: `${DIR}/${f}`, checkCondition: writerCheck }));
const allBlocks: WriterChoiceBlock[] = parsed.flatMap((p) => p.blocks);

/** A world in which the block (and as many options as possible) is visible. */
function worldFor(block: WriterChoiceBlock): MockWorld {
  const w = new MockWorld();
  w.flags = { told_undertaker_story: true, kept_card_case: true };
  w.playerState.outfit = block.condition?.includes('== evening_dress') ? 'evening_dress' : 'work_clothes';
  return w;
}

function envFor(w: MockWorld, sink: RecordingSink, extra: Partial<DialogueEnv> = {}): DialogueEnv {
  return { test: makeConditionTester(w, { mode: 'writer' }), isPresent: (who) => w.isPresent(who), cash_c: () => Number(w.player('cash_c')), sink, ...extra };
}

describe('Chapter 1 choice blocks', () => {
  it('finds all 28 blocks across the 10 missions, and every one validates', () => {
    expect(files).toHaveLength(10);
    const perFile = Object.fromEntries(parsed.map((p) => [p.missionId, p.found]));
    expect(perFile).toEqual({
      ch1_bottles_and_manners: 1,
      ch1_cordially_invited: 5,
      ch1_fine_craftsmanship: 3,
      ch1_horse_sense: 3,
      ch1_overdressed: 2,
      ch1_penny_ante: 3,
      ch1_rude_awakening: 2,
      ch1_the_mail_must_go: 3,
      ch1_wages_of_sin: 3,
      ch1_where_have_you_been: 3,
    });
    expect(parsed.flatMap((p) => p.errors)).toEqual([]);
    expect(allBlocks).toHaveLength(28);
    expect(new Set(allBlocks.map((b) => b.id)).size).toBe(28);
    // No block needed leniency.
    expect(parsed.flatMap((p) => p.leniencies)).toEqual([]);
  });

  it('reports the validator warnings (documented, not failures)', () => {
    const warnings = parsed.flatMap((p) => p.warnings);
    // Printed so the report can quote them.
    console.log(`choice warnings (${warnings.length}):\n${warnings.join('\n')}`);
    expect(Array.isArray(warnings)).toBe(true);
  });

  it('every option of every block converts to core Effects', () => {
    let options = 0;
    for (const b of allBlocks) {
      expect(b.options.length).toBeGreaterThanOrEqual(2);
      expect(b.options.length).toBeLessThanOrEqual(4);
      for (const o of b.options) {
        options++;
        const fx = writerEffectsToCore(o.effects, b.witnesses, { reason: `choice:${b.id}/${o.key}` });
        const kinds = fx.map((e) => e.kind);
        const e = o.effects;
        expect(fx.filter((x) => x.kind === 'hunch').length).toBe(e.cover ? b.witnesses.length : 0);
        expect(kinds.includes('decency')).toBe(!!e.honor);
        expect(kinds.includes('money')).toBe(!!e.money_usd);
        expect(fx.filter((x) => x.kind === 'flag').length).toBe(e.flags_set?.length ?? 0);
        expect(fx.filter((x) => x.kind === 'loyalty').length).toBe(Object.values(e.loyalty ?? {}).filter(Boolean).length);
        for (const x of fx) {
          if (x.kind === 'money') expect(Number.isInteger(x.cents)).toBe(true);
          if (x.kind === 'decency') expect(x.delta).toBe(e.honor);
        }
      }
    }
    expect(options).toBeGreaterThanOrEqual(80);
  });

  it('converts writers\' effects exactly (honor -> decency, dollars -> cents, per-member loyalty, global flags)', () => {
    const slingshot = allBlocks.find((b) => b.id === 'ch1_fine_craftsmanship.pip_gun')!.options[0]!;
    expect(writerEffectsToCore(slingshot.effects, ['chr_pip'])).toEqual([
      { kind: 'decency', delta: 2 },
      { kind: 'money', cents: -20 },
      { kind: 'loyalty', member: 'chr_pip', delta: 2 },
      { kind: 'flag', key: 'global.pip_slingshot', value: true },
    ]);
    const keep = allBlocks.find((b) => b.id === 'ch1_wages_of_sin.wages')!.options[2]!;
    const c = convertWriterEffects(keep.effects);
    expect(c.effects).toContainEqual({ kind: 'money', cents: 6000 });
    expect(c.effects.filter((e) => e.kind === 'loyalty')).toEqual([
      { kind: 'loyalty', member: 'chr_deacon', delta: -2 },
      { kind: 'loyalty', member: 'chr_captain', delta: -1 },
      { kind: 'loyalty', member: 'chr_virgil', delta: 1 },
    ]);
    expect(writerEffectsToCore({ cover: -5 }, ['chr_captain', 'chr_lettie'], { coverMode: 'hunch' })).toEqual([
      { kind: 'hunch', member: 'chr_captain', delta: 5 },
      { kind: 'hunch', member: 'chr_lettie', delta: 5 },
    ]);
  });

  it('walks every option of every block through the runtime', () => {
    let walked = 0;
    for (const b of allBlocks) {
      const g = blockToGraph(b);
      for (const o of b.options) {
        const w = worldFor(b);
        const sink = new RecordingSink(w);
        const bus = new EventBus();
        const made: unknown[] = [];
        bus.on('choice.made', (p) => made.push(p));
        const env = envFor(w, sink, { bus });
        const s = startDialogue(g, env);
        expect(s.phase).toBe('choice');
        expect(s.choice!.options.map((x) => x.key)).toContain(o.key);
        chooseOption(s, g, env, o.key);
        // Cash's line, then each reply line, then the end.
        let lines = 0;
        while (s.phase === 'line') {
          lines++;
          tickDialogue(s, g, env, s.current!.duration_s);
        }
        expect(s.phase).toBe('ended');
        expect(lines).toBe(1 + o.reply.length);
        expect(s.choices[b.id]).toBe(o.key);
        expect(s.goto).toBe(o.goto ?? null);
        const expected = writerEffectsToCore(o.effects, b.witnesses, { reason: `choice:${b.id}/${o.key}` });
        // Spending is capped by cash; the mock world has $10.
        expect(sink.effects).toEqual(expected.map((e) => (e.kind === 'money' && e.cents < -1000 ? { ...e, cents: -1000 } : e)));
        expect(made).toHaveLength(1);
        expect(s.transcript.filter((t) => t.kind === 'line')).toHaveLength(lines);
        walked++;
      }
    }
    expect(walked).toBe(allBlocks.reduce((n, b) => n + b.options.length, 0));
  });

  it('witnesses gate Cover: nobody present, no Cover change', () => {
    const b = allBlocks.find((x) => x.id === 'ch1_wages_of_sin.uncle')!;
    const g = blockToGraph(b);
    const w = worldFor(b);
    w.absent.add('chr_captain');
    const sink = new RecordingSink(w);
    const s = runDialogue(g, envFor(w, sink), () => 'b');
    expect(sink.effects).toEqual([]);
    const ch = s.transcript.find((t) => t.kind === 'choice');
    expect(ch && ch.kind === 'choice' && ch.witnessesPresent).toEqual([]);
    w.absent.clear();
    const sink2 = new RecordingSink(w);
    runDialogue(g, envFor(w, sink2), () => 'b');
    expect(sink2.effects).toEqual([{ kind: 'hunch', member: 'chr_captain', delta: 5, reason: 'choice:ch1_wages_of_sin.uncle/b' }]);
    // The bare-meter mode is still available.
    const sink3 = new RecordingSink(w);
    runDialogue(g, envFor(w, sink3, { coverMode: 'meter' }), () => 'b');
    expect(sink3.effects).toEqual([{ kind: 'cover', delta: -5, reason: 'choice:ch1_wages_of_sin.uncle/b' }]);
  });

  it('block and option conditions hide what they should', () => {
    const tails = allBlocks.find((x) => x.id === 'ch1_where_have_you_been.excuse_tails')!;
    const w = new MockWorld();
    const sink = new RecordingSink(w);
    const s = startDialogue(blockToGraph(tails), envFor(w, sink));
    expect(s.phase).toBe('ended');
    expect(s.transcript[0]).toMatchObject({ kind: 'skipped', choiceId: tails.id });
    const bowler = allBlocks.find((x) => x.id === 'ch1_fine_craftsmanship.bowler')!;
    const s2 = startDialogue(blockToGraph(bowler), envFor(w, sink));
    expect(s2.choice!.options.map((o) => o.key)).toEqual(['a', 'c', 'd']);
    expect(s2.choice!.hidden).toEqual(['b']);
    w.flags.told_undertaker_story = true;
    const s3 = startDialogue(blockToGraph(bowler), envFor(w, sink));
    expect(s3.choice!.options.map((o) => o.key)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('the fuse takes the default option', () => {
    const b = allBlocks.find((x) => x.id === 'ch1_wages_of_sin.stop_the_coach')!;
    const g = blockToGraph(b);
    const w = worldFor(b);
    const sink = new RecordingSink(w);
    const bus = new EventBus();
    const made: unknown[] = [];
    bus.on('choice.made', (p) => made.push(p));
    const env = envFor(w, sink, { bus });
    const s = startDialogue(g, env);
    expect(s.choice!.timer_s).toBe(4);
    expect(s.choice!.defaultKey).toBe('c');
    tickDialogue(s, g, env, 3.99);
    expect(s.phase).toBe('choice');
    tickDialogue(s, g, env, 0.02);
    const wit = ['chr_captain', 'chr_lettie', 'chr_deacon', 'chr_hen'];
    expect(made).toEqual([{ choice_id: b.id, option_key: 'c', dialogue_id: b.id, timed_out: true, effects: wit.map((member) => ({ kind: 'hunch', member, delta: 5, reason: 'choice:ch1_wages_of_sin.stop_the_coach/c' })), flags: [], witnesses_present: wit }]);
  });

  it('caps spending at the cash on hand (ledger note in ch1_where_have_you_been)', () => {
    const b = allBlocks.find((x) => x.id === 'ch1_where_have_you_been.ledger')!;
    const w = new MockWorld();
    w.playerState.cash_c = 320;
    const sink = new RecordingSink(w);
    runDialogue(blockToGraph(b), envFor(w, sink), () => 'a');
    expect(sink.effects.find((e) => e.kind === 'money')).toEqual({ kind: 'money', cents: -320, reason: 'choice:ch1_where_have_you_been.ledger/a' });
  });

  it('presents options on the Brim Dial by tag', () => {
    const b = allBlocks.find((x) => x.id === 'ch1_where_have_you_been.excuse_tails')!;
    const w = worldFor(b);
    const s = startDialogue(blockToGraph(b), envFor(w, new RecordingSink(w)));
    const slots = Object.fromEntries(s.choice!.options.map((o) => [o.key, [o.tag ?? '-', o.placement.slot]]));
    expect(slots).toEqual({ a: ['blame', 'left'], b: ['half_truth', 'centre'], c: ['-', 'top'], d: ['deflect', 'bottom'] });
  });
});
