/**
 * Normalise both authoring formats into one DialogueGraph, and convert systems-doc deltas to core Effects.
 */
import type { Effect } from '../core';
import { convertWriterEffects, globalFlagName } from './choiceParser';
import { parseScriptLine } from './lines';
import type {
  ChoiceSpec,
  Deltas,
  DialogueGraph,
  DialogueTree,
  FlagChange,
  GraphNode,
  LineSpec,
  OptionConsequences,
  OptionSpec,
  Tone,
  TreeLine,
  WriterChoiceBlock,
  WriterTag,
} from './types';

/**
 * Where a writers' tag sits on the Brim Dial. The bible tags rhetoric, the doc tags tone; this is the bridge.
 * Integration may pass its own table.
 */
export const DEFAULT_TAG_TONES: Record<WriterTag, Tone> = {
  kind: 'warm',
  confess: 'warm',
  blame: 'wry',
  rough: 'hard',
  cruel: 'hard',
  deflect: 'cool',
  half_truth: 'ask',
  refined: 'posh',
};

export interface DeltaContext {
  /** Region for Trail deltas (mission meta.region); "current" if unknown. */
  region?: string;
  reason?: string;
}

/**
 * Systems-doc deltas (mission and option) to consequences.
 * Hunch stays witness-gated; fondness becomes `loyalty` (the same per-member bond the writers call loyalty).
 * Kinds without a core Effect (gossip, kitty, polish, grime, standing) leave as `custom` effects.
 */
export function deltasToConsequences(d: Deltas | undefined, ctx: DeltaContext = {}): OptionConsequences {
  const effects: Effect[] = [];
  const out: OptionConsequences = { effects, flags: [] };
  if (!d) return out;
  const r = ctx.reason;
  if (d.hunch && Object.keys(d.hunch).length) out.hunch = { ...d.hunch };
  if (d.decency) effects.push(r ? { kind: 'decency', delta: d.decency, reason: r } : { kind: 'decency', delta: d.decency });
  if (d.cash_c) effects.push(r ? { kind: 'money', cents: d.cash_c, reason: r } : { kind: 'money', cents: d.cash_c });
  if (d.trail) effects.push({ kind: 'trail', region: ctx.region ?? 'current', delta: d.trail });
  if (d.dossier) effects.push({ kind: 'dossier', delta: d.dossier });
  for (const [role, delta] of Object.entries(d.fondness ?? {})) if (delta) effects.push({ kind: 'loyalty', member: role, delta });
  if (d.gossip) effects.push({ kind: 'custom', type: 'gossip', data: { delta: d.gossip } });
  if (d.kitty_c) effects.push({ kind: 'custom', type: 'kitty', data: { cents: d.kitty_c } });
  if (d.polish) effects.push({ kind: 'custom', type: 'polish', data: { delta: d.polish } });
  if (d.grime) effects.push({ kind: 'custom', type: 'grime', data: { delta: d.grime } });
  for (const [region, delta] of Object.entries(d.standing ?? {})) if (delta) effects.push({ kind: 'custom', type: 'standing', data: { region, delta } });
  return out;
}

/** Same, flattened: every Effect assuming everyone named is present. Hunch members are roles. */
export function deltasToEffects(d: Deltas | undefined, ctx: DeltaContext = {}): Effect[] {
  const c = deltasToConsequences(d, ctx);
  const out: Effect[] = [];
  for (const [member, delta] of Object.entries(c.hunch ?? {})) if (delta) out.push(ctx.reason ? { kind: 'hunch', member, delta, reason: ctx.reason } : { kind: 'hunch', member, delta });
  out.push(...c.effects);
  return out;
}

/** Mission flags: unprefixed names are mission-scoped, `global.` names are story-wide (17.6). */
export function treeFlag(name: string, value: boolean): FlagChange {
  return name.startsWith('global.') ? { name: globalFlagName(name), value, scope: 'global' } : { name, value, scope: 'mission' };
}

function treeLine(l: TreeLine): LineSpec {
  return { speakerRole: l.speaker_role, lineId: l.line_id };
}

/** A writers' choice block becomes a one-node graph. `goto` labels are reported when it ends. */
export function blockToGraph(block: WriterChoiceBlock, tagTones: Record<WriterTag, Tone> = DEFAULT_TAG_TONES): DialogueGraph {
  const options: OptionSpec[] = block.options.map((o) => {
    const reason = `choice:${block.id}/${o.key}`;
    const spec: OptionSpec = {
      key: o.key,
      label: o.label,
      line: parseScriptLine(o.line),
      reply: o.reply.map(parseScriptLine),
      consequences: convertWriterEffects(o.effects, reason),
      next: 'end',
    };
    if (o.tag) {
      spec.tag = o.tag;
      spec.tone = tagTones[o.tag];
    }
    if (o.condition) spec.condition = o.condition;
    if (o.goto) spec.goto = o.goto;
    return spec;
  });
  const choice: ChoiceSpec = {
    id: block.id,
    prompt: parseScriptLine(block.prompt),
    promptIsDisplayOnly: true,
    timer_s: block.timer_s ?? 0,
    witnesses: [...block.witnesses],
    options,
  };
  if (block.default) choice.defaultKey = block.default;
  if (block.condition) choice.condition = block.condition;
  const node: GraphNode = { id: 'choice', lines: [], choice, next: 'end' };
  return { id: block.id, source: 'script', participants: [...block.witnesses], entry: 'choice', nodes: { choice: node } };
}

/** A systems-doc dialogue tree becomes a graph. */
export function treeToGraph(tree: DialogueTree, ctx: DeltaContext = {}): DialogueGraph {
  const nodes: Record<string, GraphNode> = {};
  for (const n of tree.nodes) {
    const node: GraphNode = { id: n.id, lines: (n.lines ?? []).map(treeLine), next: n.next ?? 'end' };
    if (n.choice) {
      const c = n.choice;
      const choice: ChoiceSpec = {
        id: c.choice_id,
        promptIsDisplayOnly: false,
        timer_s: c.timer_s ?? 0,
        options: c.options.map((o) => {
          const reason = `choice:${c.choice_id}/${o.option_id}`;
          const cons = deltasToConsequences(o.deltas, { ...ctx, reason });
          cons.flags.push(...(o.set_flags ?? []).map((f) => treeFlag(f, true)), ...(o.clear_flags ?? []).map((f) => treeFlag(f, false)));
          const spec: OptionSpec = { key: o.option_id, textId: o.text_id, tone: o.tone, reply: (o.reply ?? []).map(treeLine), consequences: cons, next: o.next };
          if (o.requires) spec.condition = o.requires;
          if (o.reflex) spec.reflex = o.reflex;
          return spec;
        }),
      };
      if (c.prompt_line_id) {
        // The prompt is spoken by whoever the previous line came from; the first non-player participant otherwise.
        const speaker = n.lines?.length ? n.lines[n.lines.length - 1]!.speaker_role : tree.participants.find((p) => p !== 'player');
        choice.prompt = speaker ? { speakerRole: speaker, lineId: c.prompt_line_id } : { lineId: c.prompt_line_id };
      }
      if (c.default_option) choice.defaultKey = c.default_option;
      node.choice = choice;
    }
    nodes[n.id] = node;
  }
  return { id: tree.id, source: 'tree', participants: [...tree.participants], entry: tree.entry, nodes };
}
