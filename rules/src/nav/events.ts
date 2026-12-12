/** Nav events on the core EventBus. Only what other areas need: tiles built and removed, paths that failed. */
import type { PathReason } from './api';

declare module '../core/events' {
  interface RuleEvents {
    /** A tile was accepted (added or replaced). `version` changes on every update; stale paths compare against it. */
    'nav:tile_built': { tx: number; tz: number; version: number; spans: number; links: number; bytes: number };
    /** A tile left memory (streamed out or evicted by the memory budget). */
    'nav:tile_removed': { tx: number; tz: number; reason: 'unloaded' | 'evicted' };
    /** A path request ended without reaching its goal (failed, or partial because the goal is unreachable). */
    'nav:path_failed': { id: number; slot: number; reason: PathReason; partial: boolean };
  }
}

export {};
