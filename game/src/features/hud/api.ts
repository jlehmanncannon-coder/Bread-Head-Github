/**
 * Contract for the on-screen interface. Owner: the HUD lead (extend additively; do not remove or rename).
 * Features never touch each other's DOM; they call game.api.hud.
 * Usage examples for every call: src/features/hud/README.md.
 */
export interface PromptOptions {
  /** Action id from the control map; the HUD shows the right key or button glyph for the active device. */
  action: string;
  label: string;
  /** Seconds the input must be held (0 for a tap). */
  hold_s?: number;
  /** Higher wins when several prompts compete. */
  priority?: number;
  /** Added: world position (metres) to hang the tag beside; without it the tag sits under the reticle. A function is read each frame. */
  at?: { x: number; y: number; z: number } | (() => { x: number; y: number; z: number } | null);
  /** Added: 0..1 hold progress when the feature measures the hold itself; otherwise the HUD times how long the action is held. */
  progress?: () => number;
  /** Added: a consequential or hostile act (rob, hogtie): drawn in red (spec 20.4). */
  hostile?: boolean;
  /** Added: show the prompt greyed with this reason ("Not your horse"). */
  disabledReason?: string;
}

export interface ChoiceOption {
  key: string;
  label: string;
  tag?: string;
  disabled?: boolean;
  /** Added: why a disabled option cannot be picked ("Needs a card case"). */
  reason?: string;
}

/** Added: who hears a dialogue choice (witnesses matter to Cover). A plain string is a gang id like "chr_lettie". */
export interface Witness { id: string; name?: string; hunch?: number }

/** Added: the full settings for choose(); the original two fields keep their meaning. */
export interface ChoiceSettings {
  timer_s?: number;
  defaultKey?: string;
  /** Speaker name; when omitted, a prompt like "CAPTAIN: Where have you been?" is split into speaker and line. */
  speaker?: string;
  witnesses?: (string | Witness)[];
  /** Block gameplay input while the choice is up (default true). */
  blocking?: boolean;
}

// ---- what `provide` expects per slot (numbers are accepted where noted) ----
/** health, stamina, nerve: a reading or a bare number (out of 100). `ceiling` 0..1 is the regen ceiling notch (Fed). */
export interface PoolReading { value: number; max: number; ceiling?: number }
/** cover: the Cover meter 0..100 (or a bare number), optional per-member Hunch for the tintype row and Polish for the collar. */
export interface CoverReading { value: number; members?: HunchReading[]; polish?: number; inCamp?: boolean }
export interface HunchReading { id: string; name?: string; hunch: number; status?: 'active' | 'confidant' | 'bought' | 'hostile_knower'; near?: boolean }
/** decency: a bare number −100..100. money: a bare number of cents. */
/** wanted: region bounty, Response Tier 0..4 and the agency's Trail 0..100 and Dossier tier 1..5. */
export interface WantedReading { bounty_c: number; tier: number; region?: string; trail?: number; agencyTier?: number }
/** compass: extra markers each frame (prefer `marker()` for long-lived ones). */
export interface CompassReading { markers: CompassMarker[] }
/** weapon: gunplay's WeaponHudState (read from game.api.gunplay.hud() when nobody provides). horse: HorseHudState | null. */

export interface CompassMarker {
  x: number;
  z: number;
  /** mission ◆, waypoint ✚, gang member, witness (reporting), agent (monocle glint), camp, settlement, poi, search (law search arc centre). */
  kind: 'mission' | 'waypoint' | 'gang' | 'witness' | 'agent' | 'camp' | 'settlement' | 'poi' | 'search';
  label?: string;
  /** Also draw on the pause map (default true for mission, waypoint, camp). */
  onMap?: boolean;
}

/** Added: the reticle once gunplay hands it to the HUD. */
export interface CrosshairState {
  visible: boolean;
  /** Spread cone half-angle, radians; the ticks sit at that angle on screen. */
  spread_rad: number;
  /** Just hit a figure (the ticks flash). */
  hit?: boolean;
  /** 'cross' (default), 'dot' (scoped or precise), 'none'. */
  style?: 'cross' | 'dot' | 'none';
}

/** Added: the Reflex card (spec 6.5.2). The card is presentational: the rules step the gauge; the HUD draws it and reports input. */
export interface ReflexCardView {
  /** "Your little finger is rising from the cup." */
  urge: string;
  /** Witness dots: 'full' clear sight, 'half' peripheral. */
  witnesses?: { id: string; name?: string; sight: 'full' | 'half' }[];
  /** 'gauge' (default), 'one_press' (accessibility: a single timed press). */
  mode?: 'gauge' | 'one_press';
  tier?: number;
  /** Stifling costs Nerve; when false the Stifle hint is greyed ("Not enough Nerve"). */
  canStifle?: boolean;
}
export interface ReflexInput { stifleHeld: boolean; indulge: boolean; pressed: boolean }
export interface ReflexHandle {
  /** Call every frame with the marker 0..100 and the window fraction remaining 0..1; returns this frame's input. */
  update(marker: number, remaining: number): ReflexInput;
  /** Close the card, showing the outcome briefly. */
  close(outcome: 'stifled' | 'failed' | 'indulged' | null): void;
}
export interface FibExcuse { key: string; text: string; plausibility?: number }

/** Added: player settings, live (see settings.ts for every field). */
export interface HudSettingsApi {
  get(): Readonly<import('./settings').Settings>;
  set(patch: Partial<import('./settings').Settings>): void;
  /** Subscribe to changes; returns an unsubscribe function. */
  on(fn: (s: Readonly<import('./settings').Settings>, changed: (keyof import('./settings').Settings)[]) => void): () => void;
  /** The current difficulty preset's numbers (spec 21.2). */
  preset(): import('./settings').DifficultyPreset;
  /** Restore every setting to its default. */
  reset(): void;
}

export interface HudApi {
  /** A short message at the edge of the screen: "+$4.20", "Cover -3 (Wendell saw that)". */
  toast(text: string, options?: { kind?: 'info' | 'good' | 'bad' | 'money' | 'cover' | 'decency'; seconds?: number; icon?: string }): void;
  /** Show or update an interaction prompt; returns a function that removes it. */
  prompt(id: string, options: PromptOptions): () => void;
  /** A spoken line with its speaker; replaces the previous one. Pass null to clear. */
  subtitle(line: { speaker?: string; text: string; seconds?: number } | null): void;
  /** Present a dialogue choice and resolve with the chosen option key (or the default on time-out). */
  choose(prompt: string, options: ChoiceOption[], settings?: ChoiceSettings): Promise<string>;
  /** Objective text for the current mission; null clears it. */
  objective(text: string | null): void;
  /** Banner for region and settlement names, mission titles, "WANTED". */
  banner(title: string, subtitle?: string): void;
  /** Hide or show the whole HUD (cutscenes, photo mode). */
  setVisible(visible: boolean): void;
  /** Register a provider the HUD polls each frame for a core display. */
  provide(slot: 'health' | 'stamina' | 'nerve' | 'weapon' | 'horse' | 'cover' | 'decency' | 'wanted' | 'compass' | 'money', read: () => unknown): void;

  // ---------------- added by the HUD lead ----------------
  /** Long-lived compass (and map) marker; null removes it. */
  marker(id: string, marker: CompassMarker | null): void;
  /** The player's custom waypoint (set on the pause map), or null. */
  waypoint(): { x: number; z: number } | null;
  setWaypoint(at: { x: number; z: number } | null): void;
  /** Gunplay hands the reticle over by passing a reader; null hands it back (then #crosshair is theirs again). */
  crosshair(read: (() => CrosshairState) | null): void;
  /** Flash the damage-direction indicator toward a world point (also automatic on 'figure:hit' for the player). */
  hurt(from: { x: number; z: number }, strength?: number): void;
  /** Open the Reflex card. */
  reflex(card: ReflexCardView): ReflexHandle;
  /** The Fib window: three excuses on paper slips, 1/2/3 or D-pad left/up/right; resolves null for "say nothing". */
  fib(excuses: FibExcuse[], options?: { timer_s?: number; witnesses?: (string | Witness)[] }): Promise<string | null>;
  /** Player settings, applied live. */
  readonly settings: HudSettingsApi;
  /** Draw inside a pause-book page ('horse', 'pedigree', or a new tab name). Return a cleanup function if needed. */
  registerPanel(name: string, render: (root: HTMLElement) => void | (() => void), title?: string): void;
  /** True while a menu, dialogue choice or modal card has the input. Gameplay should not start new interactions. */
  busy(): boolean;
  /** The device glyphs currently follow. */
  device(): 'kbm' | 'pad';
  /** Plain-text name of an action's current binding on the active device ("F", "Y", "hold R"). */
  bindingText(action: string): string;
  /** Mark a point of interest as discovered (drawn on the map). Passing within 150 m does this automatically. */
  discover(poiId: string): void;
}

declare module '../../game/features' {
  interface FeatureApis { hud?: HudApi }
}

declare module '../../sim/events' {
  interface GameEvents {
    /** A pause-book page opened or closed (null when the book closes). */
    'hud:menu': { page: string | null };
    /** The player crossed into a region, subregion or settlement. */
    'hud:place': { region: string | null; subregion: string | null; settlement: string | null };
    'hud:device': { device: 'kbm' | 'pad'; style: 'xbox' | 'ps' };
    'hud:waypoint': { x: number; z: number } | { x: null; z: null };
  }
}
