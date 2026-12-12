/**
 * Contract for the on-screen interface. Owner: the HUD lead (extend additively; do not remove or rename).
 * Features never touch each other's DOM; they call game.api.hud.
 */
export interface PromptOptions {
  /** Action id from the control map; the HUD shows the right key or button glyph for the active device. */
  action: string;
  label: string;
  /** Seconds the input must be held (0 for a tap). */
  hold_s?: number;
  /** Higher wins when several prompts compete. */
  priority?: number;
}

export interface ChoiceOption { key: string; label: string; tag?: string; disabled?: boolean }

export interface HudApi {
  /** A short message at the edge of the screen: "+$4.20", "Cover -3 (Wendell saw that)". */
  toast(text: string, options?: { kind?: 'info' | 'good' | 'bad' | 'money' | 'cover' | 'decency'; seconds?: number; icon?: string }): void;
  /** Show or update an interaction prompt; returns a function that removes it. */
  prompt(id: string, options: PromptOptions): () => void;
  /** A spoken line with its speaker; replaces the previous one. Pass null to clear. */
  subtitle(line: { speaker?: string; text: string; seconds?: number } | null): void;
  /** Present a dialogue choice and resolve with the chosen option key (or the default on time-out). */
  choose(prompt: string, options: ChoiceOption[], settings?: { timer_s?: number; defaultKey?: string }): Promise<string>;
  /** Objective text for the current mission; null clears it. */
  objective(text: string | null): void;
  /** Banner for region and settlement names, mission titles, "WANTED". */
  banner(title: string, subtitle?: string): void;
  /** Hide or show the whole HUD (cutscenes, photo mode). */
  setVisible(visible: boolean): void;
  /** Register a provider the HUD polls each frame for a core display. */
  provide(slot: 'health' | 'stamina' | 'nerve' | 'weapon' | 'horse' | 'cover' | 'decency' | 'wanted' | 'compass' | 'money', read: () => unknown): void;
}

declare module '../../game/features' {
  interface FeatureApis { hud?: HudApi }
}
