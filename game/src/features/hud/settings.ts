/**
 * Player settings: one store, saved in localStorage, applied live, readable by every feature through
 * game.api.hud.settings. Pure data and persistence here; applying to the engine lives in feature.ts.
 */

export type DifficultyId = 'greenhorn' | 'hand' | 'old_hand' | 'purist';
export type SubtitleSize = 'S' | 'M' | 'L' | 'XL';
export type Palette = 'standard' | 'orange_blue' | 'high_contrast';
export type ReflexMode = 'gauge' | 'one_press' | 'auto_stifle';
export type HudElementMode = 'on' | 'auto' | 'off';

export interface Settings {
  // controls and camera
  mouseSensitivity: number;
  /** Multiplier gunplay applies to look while aiming (it owns cameraRig.lookScale). */
  aimSensitivity: number;
  invertY: boolean;
  fov: number;
  padSensitivity: number;
  padDeadzone: number;
  padGlyphs: 'auto' | 'xbox' | 'ps';
  toggleSprint: boolean;
  toggleCrouch: boolean;
  toggleAim: boolean;
  toggleWalk: boolean;
  /** Brim Dial opens on tap and closes on choose (palaver feature reads this). */
  toggleBrimDial: boolean;
  /** Take shelter on tap versus while held (movement feature reads this). */
  toggleShelter: boolean;
  // interface
  uiScale: number;
  textScale: number;
  subtitles: boolean;
  subtitleSize: SubtitleSize;
  subtitleBackground: number;
  subtitleSpeaker: boolean;
  palette: Palette;
  exactValues: boolean;
  pocketMapPinned: boolean;
  compass: HudElementMode;
  vitals: HudElementMode;
  // comfort
  reduceShake: boolean;
  reduceHeadBob: boolean;
  reduceMotion: boolean;
  // gameplay and accessibility
  difficulty: DifficultyId;
  reflexMode: ReflexMode;
  relaxedTimers: boolean;
  holdInsteadOfMash: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  mouseSensitivity: 1, aimSensitivity: 0.75, invertY: false, fov: 70, padSensitivity: 1, padDeadzone: 0.15, padGlyphs: 'auto',
  toggleSprint: false, toggleCrouch: true, toggleAim: false, toggleWalk: true, toggleBrimDial: false, toggleShelter: true,
  uiScale: 1, textScale: 1, subtitles: true, subtitleSize: 'M', subtitleBackground: 0.6, subtitleSpeaker: true,
  palette: 'standard', exactValues: false, pocketMapPinned: false, compass: 'on', vitals: 'auto',
  reduceShake: false, reduceHeadBob: false, reduceMotion: false,
  difficulty: 'hand', reflexMode: 'gauge', relaxedTimers: false, holdInsteadOfMash: false,
};

/** Spec 21.2. Presets only set defaults; gunplay owns the combat column. */
export interface DifficultyPreset {
  id: DifficultyId;
  name: string;
  blurb: string;
  healthRegen: { hp_per_s: number; delay_s: number } | null;
  gossip: number;
  hunchGain: number;
  pursuit: number;
  snareGain: number;
  law: number;
  economy: number;
  survival: 'off' | 'on' | 'on_fast';
}

export const DIFFICULTY_PRESETS: DifficultyPreset[] = [
  { id: 'greenhorn', name: 'Greenhorn', blurb: 'The Territory is patient with you. Mostly.', healthRegen: { hp_per_s: 20, delay_s: 4 }, gossip: 0.5, hunchGain: 0.6, pursuit: 0.6, snareGain: 0.8, law: 0.7, economy: 1.25, survival: 'off' },
  { id: 'hand', name: 'Hand', blurb: 'As intended. Bring a hat.', healthRegen: { hp_per_s: 15, delay_s: 5 }, gossip: 1.0, hunchGain: 1.0, pursuit: 1.0, snareGain: 1.0, law: 1.0, economy: 1.0, survival: 'on' },
  { id: 'old_hand', name: 'Old Hand', blurb: 'The gang notices the napkin.', healthRegen: { hp_per_s: 10, delay_s: 6 }, gossip: 1.4, hunchGain: 1.25, pursuit: 1.4, snareGain: 1.15, law: 1.3, economy: 0.85, survival: 'on_fast' },
  { id: 'purist', name: 'Purist', blurb: 'No regeneration. Tonics, food and sleep, like a Christian.', healthRegen: null, gossip: 1.4, hunchGain: 1.25, pursuit: 1.4, snareGain: 1.15, law: 1.3, economy: 0.85, survival: 'on_fast' },
];

export const SUBTITLE_SCALE: Record<SubtitleSize, number> = { S: 0.85, M: 1, L: 1.3, XL: 1.65 };

const STORAGE_KEY = 'otr.settings.v1';

/** Clamp and fill a stored object into valid settings (unknown keys dropped, bad values defaulted). */
export function sanitize(raw: unknown): Settings {
  const out: Settings = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Record<string, unknown>;
  for (const k of Object.keys(DEFAULT_SETTINGS) as (keyof Settings)[]) {
    const v = r[k];
    const d = DEFAULT_SETTINGS[k];
    if (typeof v !== typeof d) continue;
    if (typeof d === 'number') {
      const n = v as number;
      if (!Number.isFinite(n)) continue;
      const [lo, hi] = RANGES[k as keyof typeof RANGES] ?? [-Infinity, Infinity];
      (out as unknown as Record<string, unknown>)[k] = Math.min(hi, Math.max(lo, n));
    } else if (typeof d === 'string') {
      const allowed = CHOICES[k as keyof typeof CHOICES];
      if (!allowed || allowed.includes(v as string)) (out as unknown as Record<string, unknown>)[k] = v;
    } else (out as unknown as Record<string, unknown>)[k] = v;
  }
  return out;
}

export const RANGES: Partial<Record<keyof Settings, [number, number, number]>> = {
  mouseSensitivity: [0.2, 3, 0.05], aimSensitivity: [0.3, 1.5, 0.05], fov: [60, 100, 1], padSensitivity: [0.3, 2.5, 0.05],
  padDeadzone: [0.05, 0.4, 0.01], uiScale: [0.75, 1.5, 0.05], textScale: [1, 2, 0.1], subtitleBackground: [0, 1, 0.05],
};
export const CHOICES: Partial<Record<keyof Settings, string[]>> = {
  padGlyphs: ['auto', 'xbox', 'ps'], subtitleSize: ['S', 'M', 'L', 'XL'], palette: ['standard', 'orange_blue', 'high_contrast'],
  compass: ['on', 'auto', 'off'], vitals: ['on', 'auto', 'off'], difficulty: ['greenhorn', 'hand', 'old_hand', 'purist'],
  reflexMode: ['gauge', 'one_press', 'auto_stifle'],
};

export type SettingsListener = (s: Readonly<Settings>, changed: (keyof Settings)[]) => void;

export class SettingsStore {
  private s: Settings;
  private listeners = new Set<SettingsListener>();
  constructor(private readonly storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null) {
    let raw: unknown = null;
    try { raw = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null'); } catch { raw = null; }
    this.s = sanitize(raw);
  }
  get(): Readonly<Settings> { return this.s; }
  set(patch: Partial<Settings>): void {
    const next = sanitize({ ...this.s, ...patch });
    const changed = (Object.keys(next) as (keyof Settings)[]).filter((k) => next[k] !== this.s[k]);
    if (!changed.length) return;
    this.s = next;
    try { this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.s)); } catch { /* private mode */ }
    for (const fn of this.listeners) fn(this.s, changed);
  }
  reset(): void { this.set({ ...DEFAULT_SETTINGS }); }
  on(fn: SettingsListener): () => void { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  preset(): DifficultyPreset { return DIFFICULTY_PRESETS.find((p) => p.id === this.s.difficulty) ?? DIFFICULTY_PRESETS[1]!; }
  static readonly KEY = STORAGE_KEY;
}
