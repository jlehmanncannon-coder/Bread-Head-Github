/**
 * Flow between the choice blocks of one mission script: in order, skipping blocks whose condition is false,
 * and jumping on a writers' `goto` label to the first block after that label.
 */
import type { WriterChoiceBlock } from './types';

export interface ScriptFlow {
  missionId: string;
  blocks: WriterChoiceBlock[];
  /** label -> index of the first block at or after the label's heading; blocks.length if none follow. */
  labels: Record<string, number>;
}

export interface FlowStep {
  index: number;
  block: WriterChoiceBlock | null;
  /** Labels jumped to that have no block (the scene continues outside choices). */
  unresolved?: string;
}

/** The next block to present after `from` (use -1 to start). */
export function nextBlock(flow: ScriptFlow, from: number, test: (expr: string) => boolean, goto?: string | null): FlowStep {
  let i = from + 1;
  let unresolved: string | undefined;
  if (goto) {
    const target = flow.labels[goto];
    if (target === undefined) unresolved = goto;
    else i = Math.max(target, from + 1);
  }
  for (; i < flow.blocks.length; i++) {
    const b = flow.blocks[i]!;
    if (!b.condition || test(b.condition)) return unresolved ? { index: i, block: b, unresolved } : { index: i, block: b };
  }
  return unresolved ? { index: flow.blocks.length, block: null, unresolved } : { index: flow.blocks.length, block: null };
}
