/**
 * A tiny typed event bus. Rule modules announce what happened; other modules and the client subscribe.
 * Each area declares its own events by augmenting RuleEvents in its own files:
 *
 *   declare module '../core/events' { interface RuleEvents { shot_fired: { weaponId: string; shooter: number } } }
 *
 * Delivery is synchronous and in subscription order, so results are deterministic.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface RuleEvents {}

type Handler<T> = (payload: T) => void;

export class EventBus {
  private handlers = new Map<string, Handler<any>[]>();

  on<K extends keyof RuleEvents & string>(type: K, handler: Handler<RuleEvents[K]>): () => void;
  on(type: string, handler: Handler<any>): () => void;
  on(type: string, handler: Handler<any>): () => void {
    const list = this.handlers.get(type) ?? [];
    list.push(handler);
    this.handlers.set(type, list);
    return () => {
      const i = list.indexOf(handler);
      if (i >= 0) list.splice(i, 1);
    };
  }

  emit<K extends keyof RuleEvents & string>(type: K, payload: RuleEvents[K]): void;
  emit(type: string, payload: unknown): void;
  emit(type: string, payload: unknown): void {
    const list = this.handlers.get(type);
    if (!list) return;
    for (const h of [...list]) h(payload);
  }
}
