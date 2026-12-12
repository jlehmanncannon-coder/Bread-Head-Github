/**
 * Cover state: plain JSON-safe data (save domain "Cover", doc 18.1). Every field survives JSON round-trip.
 */
import type { Effect, GameTime } from '../core';
import type { GangView } from './ports';

/** `active`: normal suspicion; `confidant`: In the Know, keeps the secret (Hunch locked 0); `bought`: locked 50; `hostile_knower`: knows and spreads it. */
export type MemberStatus = 'active' | 'confidant' | 'bought' | 'hostile_knower';

export type MemberBand = 'oblivious' | 'curious' | 'suspicious' | 'onto_something' | 'nearly_there' | 'squint';
export type CoverBand = 'airtight' | 'snug' | 'frayed' | 'threadbare' | 'hanging_by_a_thread' | 'unmasked';

export interface MemberState {
  id: string;
  hunch: number;
  /** Residue floor (doc 6.2). */
  floor: number;
  /** Residue thresholds already crossed (25/50/75). */
  crossed: number[];
  /** Squints survived (Deny won or Bluster). Raises the floor cap. */
  squintsSurvived: number;
  status: MemberStatus;
  /** "In the Know" (story bible): knows and keeps the secret. True for confidants. */
  inTheKnow: boolean;
  /** Made In the Know by the story (Dee, Corny): does not count toward the cap of 3 (DECISIONS D15). */
  scriptedKnow: boolean;
  /** Fondness 0..100 (Effect kind `loyalty`; on screen "Loyalty"). null = use the roster / default value. */
  fondness: number | null;
  band: MemberBand;
  /** Last time a Cover deed involved this member (daily decay skips them that day). */
  lastInvolvedT: GameTime | null;
  /** Rough-act Hunch reduction applied today (negative), and its day. */
  roughDay: number;
  roughToday: number;
  /** Fine clothing + ostentation Hunch applied today, and its day. */
  showyDay: number;
  showyToday: number;
  /** Fractional ostentation accumulator. */
  showyCarry: number;
  /** Excuse id -> uses on this member (fatigue, doc 6.5.3). */
  excuseUses: Record<string, number>;
  /** Days accumulated toward the next one-use fatigue decay. */
  fatigueClock: number;
  /** First-hand gains in the last 24 game h (drink under the table forgets them). */
  firstHand: { t: GameTime; amount: number }[];
  /** Squint fires when Hunch reaches 100 while armed; re-arms when Hunch drops below 100. */
  squintArmed: boolean;
  squintPending: boolean;
  /** After a missed Bought payment: the next Squint offers only Deny and Confide. */
  squintRestricted: boolean;
  /** Suspicious band quiz (doc 6.9). */
  nextQuizDay: number;
  quizDue: boolean;
  /** Onto Something: bait test due (a slip at tier+1). */
  baitDue: boolean;
  /** Nearly There confide happened on this day. */
  confidedDay: number;
  /** Drink under the table available from this day. */
  drinkReadyDay: number;
  /** Bought: next demand day, and the day a pending demand must be paid by (null = none pending). */
  boughtNextDemandDay: number;
  boughtDueByDay: number | null;
  /** Confidant loose lips: next weekly roll day. */
  looseLipsDay: number;
  /** Day this member last noticed the horse's shine (D31: once per day). */
  shineDay: number;
}

export interface LegendState {
  id: string;
  /** `established` once the side mission is done; `proved` after a proof event. */
  stage: 'established' | 'proved';
  /** Proof bonus already used (once per Legend; restored by surviving a contradiction). */
  proofUsed: boolean;
  contradictionsSurvived: number;
}

/** One entry of the slip history (doc 18.1: last 12), with how it went: what the trial quotes. */
export interface SlipRecord {
  slipId: string;
  deedSeq: number | null;
  t: GameTime;
  outcome: 'stifled' | 'failed' | 'indulged';
  witnesses: string[];
  excuse: string | null;
  category: string;
}

/** The stifle gauge (doc 6.5.2), stepped by `stepGauge`. Percent units 0..100. */
export interface GaugeState {
  tier: number;
  t: number;
  windowS: number;
  /** Underlying position without wobble. */
  base: number;
  /** Displayed marker = base + wobble. */
  marker: number;
  /** Seconds below the breeding line (the original one-sided rule). */
  timeBelowS: number;
  /** Seconds inside the composure band (stiff line <= marker < breeding line); optional in saves made before D54. */
  timeInBandS: number;
  touchedTop: boolean;
  /** Touched the over-stifle floor (two-sided rule). */
  touchedBottom: boolean;
  phase: number;
  done: boolean;
  success: boolean;
}

/** An open Reflex card. */
export interface ReflexCard {
  slipId: string;
  category: string;
  tier: number;
  witnesses: GangView[];
  startedT: GameTime;
  gauge: GaugeState;
  /** Fired by the Slip Director (it must never push a member from below 90 to 100). */
  director: boolean;
  /** The next Fib must include a strong excuse (director bias low). */
  strongExcuse: boolean;
  /** This is a Legend contradiction event (only that Legend's Fib is offered). */
  contradiction: string | null;
  /** Deed type to record if the slip happens (slip_<id> or a cover_<category> habit check). */
  deedType: string;
}

/** An open Fib window (doc 6.5.3): gains held until an excuse is chosen or the timer runs out. */
export interface PendingFib {
  deedSeq: number;
  slipId: string | null;
  category: string;
  openedT: GameTime;
  remainingS: number;
  /** member -> pending Hunch gain. */
  gains: Record<string, number>;
  director: boolean;
  offered: string[];
  contradiction: string | null;
}

export interface SquintState {
  member: string;
  startedT: GameTime;
  /** Claims the member makes (from his recorded slips they witnessed). */
  claims: { category: string; deedSeq: number | null; slipId: string | null }[];
  rounds: { excuse: string; value: number; ok: boolean }[];
  restricted: boolean;
}

/** One trial witness's evidence: real recorded deeds, for the writers' templates. */
export interface TrialEvidence {
  deedSeq: number | null;
  type: string;
  slipId: string | null;
  category: string;
  t: GameTime;
  day: number;
  region: string | null;
  settlement: string | null;
  urgeText: string | null;
  outcome: 'stifled' | 'failed' | 'indulged' | 'deed';
  excuseUsed: string | null;
  /** Everyone in the gang who saw it (co-witnesses can chime in). */
  seenBy: string[];
}

export interface TrialWitness {
  member: string;
  hunch: number;
  evidence: TrialEvidence[];
  /** The category of the headline charge (first evidence item, or `hearsay`). */
  charge: string;
  rebuttal: { excuse: string; value: number; ok: boolean } | null;
}

/** Structured content for `mission_kangaroo_court` (doc 6.10). */
export interface TrialContent {
  missionId: string;
  chapter: number;
  startedT: GameTime;
  witnesses: TrialWitness[];
  /** Other members present (the jury), highest Hunch first. */
  jury: string[];
  confidants: string[];
  slipsCommitted: number;
  slipsIndulged: number;
}

export interface PurseState {
  wireReadyT: GameTime;
  fortuneDrawnC: number;
  pendingWires: { tier: string; arriveT: GameTime; amountC: number; office: string; region: string }[];
  ledgerMarks: GameTime[];
  signetFrozenUntil: GameTime;
  lawyerUsesByChapter: Record<string, number>;
}

/** A society-page story on its way to camp (doc 7.1, 10.7, 16.2 Buy Up the Edition). */
export interface PendingStory {
  id: string;
  dueT: GameTime;
  gossip: number;
  /** Fraction of the G gain that will still land (1 = untouched, 0 = bought up). */
  remainingFrac: number;
}

export interface CoverState {
  version: 1;
  order: string[];
  members: Record<string, MemberState>;
  /** Camp Gossip G, 0..100. */
  gossip: number;
  /** Polish 0..100 (hidden). */
  polish: number;
  /** Last computed displayed Cover and its band. */
  cover: number;
  band: CoverBand;
  activeLegends: string[];
  legends: Record<string, LegendState>;
  /** Known Take entries (rolling window). */
  knownTake: { t: GameTime; c: number }[];
  /** Known Take since the last Kitty contribution. */
  knownTakeSinceKittyC: number;
  slips: {
    lastT: GameTime | null;
    cooldownUntil: GameTime;
    day: number;
    today: number;
    recent: string[];
    history: SlipRecord[];
    lastObjectiveChangeT: GameTime | null;
  };
  reflex: ReflexCard | null;
  fib: PendingFib | null;
  squint: SquintState | null;
  trial: TrialContent | null;
  trialPending: boolean;
  unmasked: boolean;
  exileUntil: GameTime | null;
  /** End of the post-trial grace (D55); absent in saves made before it. */
  trialGraceUntil?: GameTime | null;
  probationJob: string | null;
  status: { scrubbedUntil: GameTime | null; eveningDress: boolean };
  watchReadyT: GameTime;
  yarnReadyT: GameTime;
  shareDangerByJob: Record<string, number>;
  letThemWinBySession: Record<string, number>;
  grimyInCampDay: number;
  stories: PendingStory[];
  purse: PurseState;
  /** Hard Questions also fires when Cover drops below 20 (D15); re-armed when Cover is back at 20+. */
  lowCoverSquintArmed: boolean;
  /** Story flags Cover listens to: `global.cover_retired`, `global.on_the_account`. */
  flags: Record<string, boolean>;
  /** An open Gilded Hour "On the Account" billing (D13), or null. */
  onTheAccount: { elapsedS: number; billedC: number; seenBy: string[]; region: string } | null;
  revealed: boolean;
  trust: number | null;
  coverSamples: { sum: number; n: number };
  clock: { lastHourT: GameTime; lastDailyT: GameTime };
}

/** Result of an action: what happened plus the Effects other modules must apply (money, nerve, trail, ...). */
export interface ActionResult {
  ok: boolean;
  reason?: string;
  effects: Effect[];
}

declare module '../core/events' {
  interface RuleEvents {
    /** Story hook name for a member band change (same moment as `hunch_threshold_crossed`). */
    cover_band_changed: { member: string; band: MemberBand };
    /** Story hook name for a Legend's proof (same moment as `legend_advanced` stage `proved`). */
    legend_proved: { legend: string };
    /** A slip fired; the Reflex card is up. */
    slip_triggered: { slipId: string; tier: number; witnesses: GangView[]; urgeText: string; director: boolean };
    /** A slip finished (after the Fib, if any). gains = final Hunch change per member. */
    slip_resolved: { slipId: string; outcome: 'stifled' | 'failed' | 'indulged'; excuse: string | null; gains: Record<string, number> };
    /** Story hook `slip_indulged(slip_id, witnesses)`. */
    slip_indulged: { slipId: string; witnesses: string[] };
    /** A member's Hunch band changed (story hook `cover_band_changed(member, band)`). */
    hunch_threshold_crossed: { member: string; from: MemberBand; to: MemberBand; hunch: number };
    /** The displayed Cover band changed. */
    cover_threshold_crossed: { from: CoverBand; to: CoverBand; cover: number };
    /** Story hook `squint_ready(member)`: Hunch hit 100; the Squint fires at the next calm moment. */
    squint_ready: { member: string };
    squint_started: { member: string; claims: SquintState['claims'] };
    squint_resolved: { member: string; outcome: 'denied' | 'deny_failed' | 'deny_failed_in_the_know' | 'confided' | 'bought' | 'blustered' };
    /** Story hook `confidant_added(member)`; the member is now In the Know. */
    confidant_added: { member: string; scripted: boolean };
    /** Story hook `cover_unmasked(chapter)`. `deferred` when the story handles it. */
    cover_unmasked: { chapter: number; deferred: boolean };
    trial_started: { content: TrialContent };
    trial_resolved: { verdict: 'acquitted' | 'probation'; rebutted: number };
    /** Legend established, proved (story hook `legend_proved`), contradicted, dropped. */
    legend_advanced: { legend: string; stage: 'established' | 'proved' | 'contradicted' | 'survived' | 'dropped' };
    /** Cover retired at the reveal; Trust begins. */
    cover_retired: { trust: number; inTheKnow: string[]; averageCover: number | null };
  }
}
