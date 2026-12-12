/** Test bench: a Cover context with simple mutable fake ports. */
import { EventBus, Rng, type GameTime } from '../../src/core';
import { createDeedLog } from '../../src/deeds';
import {
  buildCoverConfig,
  createCoverState,
  type CoverCtx,
  type CoverData,
  type Difficulty,
  type GangView,
  type MemberTraits,
  type OutfitClass,
  type ReflexMode,
  type SlipSituation,
} from '../../src/coverstory';
import { loadData } from '../helpers/data';

export const coverData = loadData<CoverData>('systems/cover.json');
export const honorData = loadData('systems/honor.json');
export const cfg = buildCoverConfig(coverData, { honor: honorData });

export interface Env {
  t: GameTime;
  chapter: number;
  roster: MemberTraits[];
  inCamp: Set<string>;
  view: GangView[];
  cashC: number;
  nerve: number;
  grime: number;
  outfit: OutfitClass;
  playerInCamp: boolean;
  decency: number;
  heirlooms: string[];
  freshNotesC: number;
  spirits: number;
  party: boolean;
  situation: SlipSituation;
  difficulty: Difficulty;
  reflexMode: ReflexMode;
  positions: Record<string, number>;
  storyHandles: boolean;
}

export const DEFAULT_ROSTER: MemberTraits[] = [
  { id: 'chr_captain', perceptiveness: 1.2, gossip: 0.3, class_resentment: 1.3, worldliness: 0.8, can_confide: false, vice: 'none', fondness: 40, courage: 0.9 },
  { id: 'chr_pratt', perceptiveness: 1.4, gossip: 0.7, class_resentment: 0.8, worldliness: 1.0, can_confide: true, vice: 'cards', fondness: 30, courage: 0.4, closest: 'chr_dee' },
  { id: 'chr_hob', perceptiveness: 0.7, gossip: 0.4, class_resentment: 1.2, worldliness: 0.2, can_confide: true, vice: 'drink', fondness: 50, courage: 0.8 },
  { id: 'chr_dee', perceptiveness: 1.0, gossip: 0.9, class_resentment: 1.0, worldliness: 0.5, can_confide: true, vice: 'none', fondness: 60, courage: 0.6 },
  { id: 'chr_pip', perceptiveness: 0.9, gossip: 1.0, class_resentment: 0.6, worldliness: 0.1, can_confide: true, vice: 'none', fondness: 80, courage: 0.3 },
];

export function makeWorld(opts: { seed?: number; roster?: MemberTraits[]; t?: GameTime; startingHunch?: number } = {}) {
  const roster = (opts.roster ?? DEFAULT_ROSTER).map((r) => ({ ...r }));
  const env: Env = {
    t: opts.t ?? 10 * 3600,
    chapter: 1,
    roster,
    inCamp: new Set(roster.map((r) => r.id)),
    view: [],
    cashC: 0,
    nerve: 100,
    grime: 0,
    outfit: 'middle',
    playerInCamp: true,
    decency: 5,
    heirlooms: [],
    freshNotesC: 0,
    spirits: 55,
    party: false,
    situation: { sceneTags: ['camp'], inCombat: false, inChase: false, gallop: false, sinceObjectiveChangeS: Infinity },
    difficulty: 'hand',
    reflexMode: 'gauge',
    positions: {},
    storyHandles: false,
  };
  const bus = new EventBus();
  const events: { type: string; payload: any }[] = [];
  for (const type of [
    'deed_recorded', 'slip_triggered', 'slip_resolved', 'slip_indulged', 'hunch_threshold_crossed', 'cover_threshold_crossed',
    'squint_ready', 'squint_started', 'squint_resolved', 'confidant_added', 'cover_unmasked', 'trial_started', 'trial_resolved',
    'legend_advanced', 'cover_retired',
  ]) bus.on(type, (payload: unknown) => events.push({ type, payload }));
  const ctx: CoverCtx = {
    state: createCoverState(cfg, roster.map((r) => r.id), { t: env.t, startingHunch: opts.startingHunch ?? 0 }),
    cfg,
    log: createDeedLog(),
    bus,
    rng: new Rng(opts.seed ?? 1234),
    ports: {
      clock: { now: () => env.t, chapter: () => env.chapter },
      roster: {
        roster: () => env.roster,
        inCamp: (id) => env.inCamp.has(id),
        awake: () => true,
        distanceM: (a, b) => Math.abs((env.positions[a] ?? 0) - (env.positions[b] ?? 100)),
        spirits: () => env.spirits,
        partyNight: () => env.party,
      },
      sight: { gangInView: () => env.view },
      player: {
        cashC: () => env.cashC,
        nerve: () => env.nerve,
        grime: () => env.grime,
        outfitClass: () => env.outfit,
        inCamp: () => env.playerInCamp,
        decency: () => env.decency,
        carriedHeirlooms: () => env.heirlooms,
        freshNotesCarriedC: () => env.freshNotesC,
      },
      situation: { slipSituation: () => env.situation, calm: () => true },
      settings: { gossipDifficulty: () => env.difficulty, reflexMode: () => env.reflexMode, relaxedReflex: () => false },
      story: { handlesUnmasking: () => env.storyHandles },
      regions: () => ['the_whisperpines', 'the_gilded_delta', 'big_lonesome'],
    },
  };
  return { ctx, env, events, bus };
}

export const clear = (...ids: string[]): GangView[] => ids.map((id) => ({ id, view: 'clear' as const }));
export const roundTrip = <T>(x: T): T => JSON.parse(JSON.stringify(x));
