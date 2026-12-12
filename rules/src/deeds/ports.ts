/** What the deed pipeline needs from outside. Integration supplies implementations. */
import type { DeedDraft, Witness } from './types';

/**
 * Perception (NPC sim / law): who perceived this deed and how well (doc 1.5).
 * Return one entry per NPC whose awareness reached at least `suspicious`; mark gang members with `gang: true`.
 */
export interface PerceptionPort {
  witnessesOf(draft: DeedDraft): Witness[];
}
