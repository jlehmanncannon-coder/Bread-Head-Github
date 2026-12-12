/** Events the save area announces. Names in the `area.thing` style of docs/INTERFACES.md section 2. */
import type { SlotKind } from './types';

declare module '../core/events' {
  interface RuleEvents {
    'save.written': { slot_id: string; kind: SlotKind; bytes: number; hash: string; over_target: boolean };
    'save.loaded': { slot_id: string; from_schema_version: number; migrated: { owner: string; from: number; to: number }[]; missing: string[]; preserved: string[] };
  }
}
