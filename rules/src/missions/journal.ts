/** Journal entries a mission produces (design/systems.md 19.5: Jobs and Dime Novels tabs). Plain data. */

export type JournalKind =
  | 'available'
  | 'started'
  | 'objective'
  | 'choice'
  | 'checkpoint'
  | 'failed'
  | 'completed'
  | 'embellishment'
  | 'dime_novel'
  | 'abandoned';

export interface JournalEntry {
  missionId: string;
  kind: JournalKind;
  /** Game day and hour when it happened. */
  day: number;
  hour: number;
  /** Line id to show (objective HUD text, fail text, mission title, embellishment name). */
  textId?: string;
  objectiveId?: string;
  status?: string;
  choiceId?: string;
  optionKey?: string;
  replay?: boolean;
}

/** Group entries for the Jobs tab: latest status and visible objectives per mission. */
export function jobsView(entries: readonly JournalEntry[]): Record<string, { status: string; objectives: Record<string, string>; choices: Record<string, string> }> {
  const out: Record<string, { status: string; objectives: Record<string, string>; choices: Record<string, string> }> = {};
  for (const e of entries) {
    const v = (out[e.missionId] ??= { status: 'available', objectives: {}, choices: {} });
    if (e.kind === 'objective' && e.objectiveId) v.objectives[e.objectiveId] = e.status ?? '';
    else if (e.kind === 'choice' && e.choiceId) v.choices[e.choiceId] = e.optionKey ?? '';
    else if (e.kind === 'started') {
      v.status = 'active';
      v.objectives = {};
    } else if (e.kind === 'completed' || e.kind === 'failed' || e.kind === 'abandoned' || e.kind === 'available') v.status = e.kind;
  }
  return out;
}
