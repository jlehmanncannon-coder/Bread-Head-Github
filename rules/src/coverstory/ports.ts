/**
 * What Cover needs from outside (rules/README.md: ports, not imports). Integration wires these to the clock, camp,
 * economy, inventory, perception, progression and settings modules. Every method is a plain read.
 */
import type { GameTime } from '../core';

/** A gang member's Cover traits (doc 6.2; story roster supplies them; missing keys fall back to cover.json `member_defaults`). */
export interface MemberTraits {
  id: string;
  perceptiveness?: number;
  gossip?: number;
  class_resentment?: number;
  worldliness?: number;
  can_confide?: boolean;
  vice?: string;
  /** 0..100 bond with Cash (changes over time; read live). */
  fondness?: number;
  /** 0..1, used only by the rough excuse backfire (doc 6.5.3 "courage-high members"). Default 0.5. */
  courage?: number;
  /** The member they confide in at Nearly There (doc 6.9). */
  closest?: string;
  /** False for the Captain, Lettie and Virgil (story rule, D15): they never get Hard Questions. */
  hard_questions_eligible?: boolean;
  /** Starting Hunch (cover.json `member_defaults.start_hunch`, 30 = story Cover 70). */
  start_hunch?: number;
}

export interface ClockPort {
  now(): GameTime;
  /** Story chapter, 1-based (the epilogue may report 7). */
  chapter(): number;
}

/** The gang roster and where members are. */
export interface GangRosterPort {
  /** Active members (those who can suspect him right now), in a stable order. */
  roster(): MemberTraits[];
  inCamp(id: string): boolean;
  awake?(id: string): boolean;
  /** Metres between two members (for the confidant shield, 15 m). Missing = shield never applies. */
  distanceM?(a: string, b: string): number;
  /** Camp Spirits 0..100 (doc 12.1). Default 55. */
  spirits?(): number;
  /** True on a party / drinking night (gossip diffusion x1.6). */
  partyNight?(): boolean;
}

export type GangView = { id: string; view: 'clear' | 'peripheral' };

/** Who can see the player right now (perception / AI). */
export interface SightPort {
  /** Gang members within `radiusM` who can perceive the player, and how well. */
  gangInView(radiusM: number): GangView[];
}

export type OutfitClass = 'low' | 'middle' | 'upper' | 'formal';

/** Player-side reads owned by other modules (pools, inventory, economy, decency). */
export interface PlayerPort {
  cashC(): number;
  nerve(): number;
  grime(): number;
  outfitClass(): OutfitClass;
  inCamp(): boolean;
  /** Decency value (for the Squint's Bluster option). */
  decency(): number;
  /** Heirloom item ids carried in the satchel (not stashed). */
  carriedHeirlooms(): string[];
  /** Fresh H.T. Notes carried (not stashed), cents. */
  freshNotesCarriedC(): number;
  /** Satchel-search chance reduction from camp upgrades (doc 12.3: 0, 0.1, 0.2, 0.3). */
  satchelSearchReduction?(): number;
}

/** Live context for the Slip Director (doc 6.5.1). */
export interface SlipSituation {
  /** Scene context tags: `camp`, `saloon`, `dinner`, `mission_social`, `store`, `ride`, and `social` (eligible without gang). */
  sceneTags: string[];
  inCombat: boolean;
  inChase: boolean;
  gallop: boolean;
  /** Real seconds since the last mission objective change (Infinity if none). */
  sinceObjectiveChangeS: number;
  /** A mission flagged `no_slips`. */
  noSlips?: boolean;
}

export interface SituationPort {
  slipSituation(): SlipSituation;
  /** A calm moment (camp or ride, no combat) when a Squint or trial may start. */
  calm?(): boolean;
}

/** Progression (doc 15.1 Habits). All optional. */
export interface ProgressionPort {
  /** Silver Tongue: +0.05 / +0.10 / +0.15. */
  fibPlausibilityBonus?(): number;
  /** Common Touch: rough-act daily cap -10 / -14 / -18 (negative). */
  roughDailyCap?(): number;
  /** Common Touch rank 3: excuse fatigue decays 2x faster. */
  excuseFatigueDecayMult?(): number;
}

export type Difficulty = 'greenhorn' | 'hand' | 'old_hand' | 'purist';
export type ReflexMode = 'gauge' | 'one_press' | 'auto_stifle';

export interface SettingsPort {
  gossipDifficulty?(): Difficulty;
  reflexMode?(): ReflexMode;
  relaxedReflex?(): boolean;
}

export interface StoryPort {
  /** True if the story takes over this chapter's unmasking (doc 6.10 `cover_unmasked(chapter)`). */
  handlesUnmasking?(chapter: number): boolean;
}

/** All ports, bundled. Only clock and roster are required; others have neutral defaults. */
export interface CoverPorts {
  clock: ClockPort;
  roster: GangRosterPort;
  sight?: SightPort;
  player?: PlayerPort;
  situation?: SituationPort;
  progression?: ProgressionPort;
  settings?: SettingsPort;
  story?: StoryPort;
  /** Canonical region ids from world.json (for "Trail in every region"). */
  regions?(): string[];
}
