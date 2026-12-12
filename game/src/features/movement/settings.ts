/**
 * Player-facing options that touch movement and the camera (systems.md 19.8 Camera tab, 21.1 Accessibility).
 * Defaults follow the spec: head bob off, landing dip on, shake at 100%, crouch toggles, sprint is held.
 */
export interface MovementSettings {
  /** First-person head bob (off by default, systems.md 2.3.6). */
  headBob: boolean;
  /** First- and third-person landing dip. */
  landingDip: boolean;
  /** Camera shake strength 0..1 (the "effects slider"). */
  shakeScale: number;
  /** Reduce motion: no shake, no bob, no dip, no sprint FOV change (21.1). */
  reduceMotion: boolean;
  /** Sprint FOV boost in degrees (spec +5; 0 disables). */
  sprintFovBoost: number;
  /** Vaults (never climbs) happen automatically when sprinting into a low obstacle (21.1 "Auto-vault"). */
  autoVault: boolean;
  /** Toggle instead of hold (21.1): crouch (default true), sprint (default false). */
  crouchToggle: boolean;
  sprintToggle: boolean;
}

export const DEFAULT_SETTINGS: MovementSettings = {
  headBob: false, landingDip: true, shakeScale: 1, reduceMotion: false, sprintFovBoost: 5,
  autoVault: false, crouchToggle: true, sprintToggle: false,
};

/** URL overrides for labs and screenshots: ?bob=1&reducemotion=1&shake=0.5&autovault=1 */
export function settingsFromQuery(q: URLSearchParams, base: MovementSettings): MovementSettings {
  const s = { ...base };
  const b = (k: string) => q.get(k) === '1' || q.get(k) === 'true';
  if (q.has('bob')) s.headBob = b('bob');
  if (q.has('reducemotion')) s.reduceMotion = b('reducemotion');
  if (q.has('autovault')) s.autoVault = b('autovault');
  if (q.has('shake')) s.shakeScale = Math.max(0, Math.min(1, Number(q.get('shake')) || 0));
  return s;
}
