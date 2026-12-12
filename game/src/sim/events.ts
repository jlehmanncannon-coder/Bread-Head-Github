/** Tiny typed event bus. Declare events by augmenting `GameEvents` (declaration merging). */

// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface GameEvents {
  'origin:rebased': { dx: number; dz: number; originX: number; originZ: number };
  'player:teleported': { x: number; y: number; z: number };
  'camera:mode': { mode: string };
  'world:loaded': { id: string; source: string };
}

type Handler<T> = (payload: T) => void;

export class EventBus<E extends object = GameEvents> {
  private handlers = new Map<keyof E, Set<Handler<never>>>();

  on<K extends keyof E>(type: K, fn: Handler<E[K]>): () => void {
    let set = this.handlers.get(type);
    if (!set) this.handlers.set(type, (set = new Set()));
    set.add(fn as Handler<never>);
    return () => set!.delete(fn as Handler<never>);
  }

  emit<K extends keyof E>(type: K, payload: E[K]): void {
    const set = this.handlers.get(type);
    if (!set) return;
    for (const fn of [...set]) (fn as Handler<E[K]>)(payload);
  }
}
