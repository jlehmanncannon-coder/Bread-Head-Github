/**
 * The deed pipeline (doc 1.5): emitter -> perception -> log -> consumers in a fixed order, same tick.
 * The pipeline object is runtime wiring (functions), never saved; the log it writes to is plain saved data.
 */
import type { EventBus } from '../core';
import type { DeedCatalog } from './catalog';
import { appendDeed } from './log';
import type { PerceptionPort } from './ports';
import type { Deed, DeedConsumer, DeedDraft, DeedLogState, Witness } from './types';

declare module '../core/events' {
  interface RuleEvents {
    /** A deed was recorded (after perception, before consumers run). */
    deed_recorded: { deed: Deed };
    /** INTERFACES.md name for the same moment: the recorded deed itself (fields `type`, `actor`, ... see deeds/types.ts). */
    deed: Deed;
  }
}

/** Consumer order from doc 1.5. */
export const DEED_CONSUMER_ORDER: readonly DeedConsumer[] = ['law', 'decency', 'cover', 'town_talk', 'agency', 'progression'];

export type DeedHandler = (deed: Deed) => void;

export interface DeedPipeline {
  log: DeedLogState;
  catalog?: DeedCatalog;
  perception?: PerceptionPort;
  bus?: EventBus;
  /** Registered handlers, kept sorted by consumer order then registration order. */
  consumers: { consumer: DeedConsumer; handler: DeedHandler; order: number }[];
}

export function createDeedPipeline(opts: { log: DeedLogState; catalog?: DeedCatalog; perception?: PerceptionPort; bus?: EventBus }): DeedPipeline {
  return { ...opts, consumers: [] };
}

/** Register a consumer. Returns an unsubscribe function. */
export function addDeedConsumer(p: DeedPipeline, consumer: DeedConsumer, handler: DeedHandler): () => void {
  const entry = { consumer, handler, order: p.consumers.length };
  p.consumers.push(entry);
  p.consumers.sort((a, b) => DEED_CONSUMER_ORDER.indexOf(a.consumer) - DEED_CONSUMER_ORDER.indexOf(b.consumer) || a.order - b.order);
  return () => {
    const i = p.consumers.indexOf(entry);
    if (i >= 0) p.consumers.splice(i, 1);
  };
}

/**
 * Emit a deed. Witnesses come from `witnesses` if given, else from the perception port, else none.
 * Records it, announces `deed_recorded`, then runs consumers in doc order. Returns the stored deed.
 */
export function emitDeed(p: DeedPipeline, draft: DeedDraft, witnesses?: Witness[]): Deed {
  const ws = witnesses ?? p.perception?.witnessesOf(draft) ?? [];
  const deed = appendDeed(p.log, draft, ws, p.catalog);
  p.bus?.emit('deed_recorded', { deed });
  p.bus?.emit('deed', deed);
  for (const c of [...p.consumers]) c.handler(deed);
  return deed;
}
