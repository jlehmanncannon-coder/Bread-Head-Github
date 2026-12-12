/**
 * Who fights whom: the relations matrix from factions.json plus its dynamic rules (j, factions.json).
 * The stance decides whether an NPC may fire, how (lethal, limbs, capture) and whether memory is shared.
 */
import type { AiContext } from './context';
import type { FactionsFile, StanceDef } from './data';
import { hdist } from './detMath';
import type { Figure, PlayerInput } from './ports';
import type { NpcState } from './types';

export type StanceId = 'ally' | 'friendly' | 'neutral' | 'wary' | 'hostile' | 'hostile_alive' | 'capture' | 'prey' | 'predator_threat';

export interface RelationInputs {
  player: PlayerInput | null;
  /** Gang members within 40 m of the player (Plunkett rule). */
  gangNearPlayer: number;
  /** Faction id -> last world time the player hit or nearly hit a member with lethal intent. */
  playerFiredAt: Record<string, number>;
  /** Faction id -> last time any member of `col` fired at a member of the row faction (wary rule). */
  firedUpon: (rowFaction: string, colFaction: string) => boolean;
  t: number;
  /** Observer NPC (for civilian state and companion distance rules), may be null. */
  observer: NpcState | null;
  observerHostileMode: boolean;
}

/** Raw matrix cell (may be "dyn:<rule>"). */
export function rawRelation(f: FactionsFile, row: string, col: string): string {
  if (row === col) return 'ally';
  const idx = f.columns.indexOf(col);
  const r = f.relations[row];
  if (!r || idx < 0) return 'neutral';
  return r[idx] ?? 'neutral';
}

/** Resolve a dynamic rule to a static stance. */
export function resolveDynamic(f: FactionsFile, rule: string, row: string, col: string, ri: RelationInputs): StanceId {
  const p = ri.player;
  const firedOnRow = (ri.playerFiredAt[row] ?? -1e9) > ri.t - 120;
  switch (rule) {
    case 'encounter_hostile': {
      if (!p) return 'wary';
      if (p.hostileEncounter || firedOnRow) return 'hostile';
      const d = ri.observer ? hdist(ri.observer.pos, p.pos) : 1e9;
      const draw = (f.dynamic_rules[rule]?.['draw_trigger_m'] as number | undefined) ?? 10;
      return d <= draw && p.ads ? 'hostile' : 'wary';
    }
    case 'law_tier': {
      if (!p) return 'neutral';
      if (p.surrendering) return 'neutral';
      const by = (f.dynamic_rules[rule]?.['by_tier'] as Record<string, string> | undefined) ?? {};
      const s = (by[String(Math.max(0, Math.min(4, Math.floor(p.lawTier))))] ?? 'neutral') as StanceId;
      return s === 'wary' && firedOnRow ? 'hostile' : s;
    }
    case 'law_tier_gang': {
      if (!p) return 'neutral';
      const base = resolveDynamic(f, 'law_tier', row, col, ri);
      const radius = (f.dynamic_rules[rule]?.['inherit_radius_m'] as number | undefined) ?? 30;
      // We cannot see the gang member's distance here without the target; callers pass the target via observer swap.
      void radius;
      return base;
    }
    case 'ht_guard':
      return p && (p.robbingTrain || p.lawTier >= 1 || firedOnRow) ? 'hostile' : 'neutral';
    case 'gang_vs_law': {
      // Companions are hostile to a law faction only while that faction is hostile to the player.
      const cell = rawRelation(f, col, 'player');
      const s = cell.startsWith('dyn:') ? resolveDynamic(f, cell.slice(4), col, 'player', ri) : (cell as StanceId);
      return s === 'hostile' || s === 'hostile_alive' ? 'hostile' : 'neutral';
    }
    case 'gang_vs_hunters':
      return p?.hunterContract ? 'hostile' : 'neutral';
    case 'hunter_contract':
      return p?.hunterContract ? 'hostile_alive' : 'neutral';
    case 'agency_vs_gang':
      return ri.gangNearPlayer >= 2 ? 'neutral' : 'capture';
    case 'civilian_reaction':
      return ri.observerHostileMode ? 'hostile' : 'neutral';
    case 'player_choice':
      return firedOnRow ? 'hostile' : 'neutral';
    default:
      return 'neutral';
  }
}

export function relation(f: FactionsFile, row: string, col: string, ri: RelationInputs): StanceId {
  const raw = rawRelation(f, row, col);
  let s: StanceId = raw.startsWith('dyn:') ? resolveDynamic(f, raw.slice(4), row, col, ri) : (raw as StanceId);
  if (s === 'wary' && ri.firedUpon(row, col)) s = 'hostile';
  // The Plunkett agency never becomes lethal (j.4 rule 5), whatever the matrix says.
  if (row === 'plunkett_agency' && (s === 'hostile' || s === 'hostile_alive')) s = 'capture';
  return s;
}

export function stanceDef(f: FactionsFile, s: StanceId): StanceDef {
  return f.stances[s] ?? f.stances['neutral']!;
}

/** Stances that allow firing at the target right now. */
export function mayFire(s: StanceId): boolean {
  return s === 'hostile' || s === 'hostile_alive' || s === 'capture' || s === 'predator_threat';
}

export function isAllyStance(s: StanceId): boolean {
  return s === 'ally' || s === 'friendly';
}

/** Relation of an NPC toward a figure, with the live dynamic inputs from the context. */
export function npcRelation(ctx: AiContext, npc: NpcState, target: Figure): StanceId {
  if (target.id === npc.id) return 'ally';
  let gang = 0;
  if (ctx.player) for (const f of ctx.figs) if (f.isGangMember && f.alive && hdist(f.pos, ctx.player.pos) <= 40) gang++;
  const ri: RelationInputs = {
    player: ctx.player,
    gangNearPlayer: gang,
    playerFiredAt: ctx.st.player.hostileFactions,
    firedUpon: (row, col) => (ctx.st.player.factionFire[`${col}>${row}`] ?? -1e9) > ctx.t - 60,
    t: ctx.t,
    observer: npc,
    observerHostileMode: npc.mode === 'hostile',
  };
  const col = target.kind === 'player' ? 'player' : target.faction;
  let s = relation(ctx.data.factions, npc.faction, col, ri);
  // law_tier_gang: gang companions inherit the player's tier only within 30 m of him (or after firing at law).
  if (ctx.data.factions.relations[npc.faction] && rawRelation(ctx.data.factions, npc.faction, col) === 'dyn:law_tier_gang' && ctx.player) {
    const near = hdist(target.pos, ctx.player.pos) <= 30;
    const fired = (ctx.st.player.factionFire[`${col}>${npc.faction}`] ?? -1e9) > ctx.t - 60;
    if (!near && !fired) s = 'neutral';
  }
  // Predator threat only inside its radius.
  if (s === 'predator_threat') {
    const r = ctx.data.factions.stances['predator_threat']?.threat_radius_m ?? 30;
    if (hdist(npc.pos, target.pos) > r) s = 'neutral';
  }
  if (target.isChild) s = 'neutral';
  return s;
}
