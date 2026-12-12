/**
 * Arrest, jail and death while wanted (8.8, 2.5). Nothing here takes weapons, horses or story progress.
 */
import { canonicalRegion } from './data';
import { changeBounty, emit, emptyResult, region, setTier, withRng, type LawContext, type LawResult, type LawState } from './state';

export interface GangSnapshot {
  spirits: number;
  members: { id: string; fondness: number }[];
}

export type ArrestOutcome =
  | { kind: 'agency_interception'; result: LawResult }
  | { kind: 'jail'; options: ('serve' | 'jailbreak' | 'gang_breakout')[]; cash_cost_c: number; result: LawResult };

/** Cash cost of a night in jail: 10% of carried cash, max $100. */
export function jailCashCostC(ctx: LawContext): number {
  const j = ctx.data.jail;
  return Math.min(j.cash_cost_cap_c, Math.floor(ctx.ports.money.cashC() * j.cash_cost_frac));
}

/**
 * He is arrested in `rid` (surrendered and chose jail, hogtied by hunters, or caught). At Dossier Tier >= 3 in a
 * telegraph town there is a 50% chance the sheriff hands him to waiting agents: an agency capture instead.
 */
export function arrest(s: LawState, ctx: LawContext, rid: string, settlement: string | null, gang?: GangSnapshot): ArrestOutcome {
  const r = region(s, rid);
  const j = ctx.data.jail;
  const ai = j.agency_interception;
  const telegraph = settlement ? ctx.ports.world.settlement(settlement)?.has_telegraph ?? false : false;
  if ((ctx.agency_tier ?? 0) >= ai.dossier_tier_min && (!ai.requires_telegraph || telegraph)) {
    const intercepted = withRng(s, (rng) => rng.next() < ai.chance);
    if (intercepted) {
      // The agents pay the bounty; he wakes in the private car.
      if (r.bounty_c) changeBounty(s, ctx, r.region, -r.bounty_c, 'agency');
      setTier(s, ctx, r.region, 0, 'capture');
      emit(ctx, 'law.agency_interception', { region: r.region, settlement });
      const result = emptyResult();
      result.effects.push({ kind: 'custom', type: 'agency.capture', data: { reason: 'jail_interception', region: r.region, settlement } });
      return { kind: 'agency_interception', result };
    }
  }
  const options: ('serve' | 'jailbreak' | 'gang_breakout')[] = ['serve', 'jailbreak'];
  if (gang && gang.spirits >= j.gang_breakout.spirits_min && gang.members.some((m) => m.fondness >= j.gang_breakout.fondness_min)) options.push('gang_breakout');
  const cost = jailCashCostC(ctx);
  setTier(s, ctx, r.region, 0, 'jailed');
  s.surrender = { hold_s: 0, region: null, offered: false, fine_c: 0 };
  emit(ctx, 'law.jailed', { region: r.region, settlement, cash_cost_c: cost, game_days: j.time_game_days, options });
  return { kind: 'jail', options, cash_cost_c: cost, result: emptyResult() };
}

/** Serve the time: 20 s montage, 1 game day skipped, that region's bounty clears, 10% of cash (max $100). */
export function serveTime(s: LawState, ctx: LawContext, rid: string): LawResult {
  const r = region(s, rid);
  const res = emptyResult();
  const cost = jailCashCostC(ctx);
  if (cost > 0) res.effects.push({ kind: 'money', cents: -cost, reason: 'jail' });
  res.effects.push({ kind: 'custom', type: 'clock.time_skip', data: { game_days: ctx.data.jail.time_game_days, montage_s: ctx.data.jail.montage_s, reason: 'jail' } });
  if (r.bounty_c) changeBounty(s, ctx, r.region, -r.bounty_c, 'jail');
  for (const c of r.crimes) if (c.identified || c.linked) c.cleared = true;
  r.poster = null;
  r.poster_due_t = null;
  return res;
}

/** The jailbreak minigame ended. Success commits `jailbreak` (+$150, Tier 4) through the deed pipeline. */
export function jailbreak(s: LawState, ctx: LawContext, rid: string, success: boolean): LawResult {
  if (!success) return serveTime(s, ctx, rid);
  const res = emptyResult();
  const pos = ctx.ports.player.pos();
  res.deeds.push({ deed_type: 'jailbreak', target: null, pos, tags: ['violent'] });
  return res;
}

/** The gang breaks him out: a Cover gift (Hunch -5 for everyone who came). The bounty stays. */
export function gangBreakout(_s: LawState, ctx: LawContext, membersWhoCame: string[]): LawResult {
  const res = emptyResult();
  for (const m of membersWhoCame) res.effects.push({ kind: 'hunch', member: m, delta: ctx.data.jail.gang_breakout.hunch_all, reason: 'gang_breakout' });
  return res;
}

export type DeathOutcome = { kind: 'agency_saves_him'; result: LawResult } | { kind: 'respawn'; outside_region: string | null; fee_c: number; result: LawResult };

/**
 * HP 0 while wanted (2.5): respawn outside the wanted region if possible, Tier resets, pay 25% of that region's
 * bounty as fees (the rest stays). Bounty never grows on death. During an agency encounter the agency saves him.
 */
export function onDeathWhileWanted(s: LawState, ctx: LawContext, rid: string, inAgencyEncounter: boolean): DeathOutcome {
  const res = emptyResult();
  if (inAgencyEncounter) {
    res.effects.push({ kind: 'custom', type: 'agency.capture', data: { reason: 'knocked_flat', region: canonicalRegion(rid) } });
    return { kind: 'agency_saves_him', result: res };
  }
  const r = region(s, rid);
  const d = ctx.data.death_while_wanted;
  const fee = Math.min(ctx.ports.money.cashC(), Math.round(r.bounty_c * d.fee_frac_of_region_bounty));
  if (fee > 0) {
    res.effects.push({ kind: 'money', cents: -fee, reason: 'legal_and_medical_fees' });
    changeBounty(s, ctx, r.region, -fee, 'death_fees');
  }
  const wanted = r.tier > 0;
  if (d.tier_reset) setTier(s, ctx, r.region, 0, 'death');
  return { kind: 'respawn', outside_region: wanted || r.bounty_c > 0 ? r.region : null, fee_c: fee, result: res };
}
