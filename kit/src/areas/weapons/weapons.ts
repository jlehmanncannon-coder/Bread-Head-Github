import type { KitModel } from '../../core';
import { buildBlock, buildBolt, buildMuzzleloader, buildPump } from './actions';
import type { BlockSpec, BoltSpec } from './actions';
import { buildBreak } from './breakgun';
import { buildCrank } from './crank';
import { weaponById } from './data';
import type { WeaponData } from './data';
import { buildLever } from './lever';
import type { LeverSpec } from './lever';
import type { WeaponOptions } from './look';
import { buildBow, buildHand, buildLasso } from './others';
import { buildPistol } from './pistols';
import { buildRevolver } from './revolver';
import type { RevolverSpec } from './revolver';
import { BLOCKS, BOLTS, BOWS, BREAKS, HANDS, LEVERS, MUZZLES, PISTOLS, PUMPS, REVOLVERS } from './specs';

/** Which builder family handles a weapon: its own spec first, else a fallback by action_type. */
export function familyOf(w: WeaponData): string {
  for (const [name, table] of Object.entries({ REVOLVERS, LEVERS, BREAKS, BLOCKS, BOLTS, PUMPS, MUZZLES, PISTOLS, BOWS, HANDS })) {
    if ((table as Record<string, unknown>)[w.id]) return name;
  }
  return `fallback:${w.action_type}`;
}

/**
 * Build any weapon in data/weapons/weapons.json. Weapons added to the data later without a spec
 * still build, from the archetype for their action_type.
 */
export function buildWeaponModel(weaponId: string, options: Partial<WeaponOptions> = {}, seed = 1): KitModel {
  const w = weaponById(weaponId);
  if (!w) throw new Error(`Unknown weapon id "${weaponId}"`);
  const id = w.id;
  if (REVOLVERS[id]) return buildRevolver(w, REVOLVERS[id]!, options, seed);
  if (LEVERS[id]) return buildLever(w, LEVERS[id]!, options, seed);
  if (BREAKS[id]) return buildBreak(w, BREAKS[id]!, options, seed);
  if (BLOCKS[id]) return buildBlock(w, BLOCKS[id]!, options, seed);
  if (BOLTS[id]) return buildBolt(w, BOLTS[id]!, options, seed);
  if (PUMPS[id]) return buildPump(w, PUMPS[id]!, options, seed);
  if (MUZZLES[id]) return buildMuzzleloader(w, MUZZLES[id]!, options, seed);
  if (PISTOLS[id]) return buildPistol(w, PISTOLS[id]!, options, seed);
  if (BOWS[id]) return buildBow(w, BOWS[id]!, options, seed);
  if (HANDS[id]) return buildHand(w, HANDS[id]!, options, seed);
  return buildFallback(w, options, seed);
}

function buildFallback(w: WeaponData, options: Partial<WeaponOptions>, seed: number): KitModel {
  const tags = new Set(w.tags);
  switch (w.action_type) {
    case 'single_action_revolver':
    case 'double_action_revolver': {
      const base: RevolverSpec = { ...REVOLVERS.bellweather_arbiter! };
      if (w.action_type === 'double_action_revolver') Object.assign(base, { doubleAction: true, grip: 'birdshead', scale: 0.88 });
      if (tags.has('eject_all') && w.action_type === 'single_action_revolver') Object.assign(base, { frame: 'breaktop', ejector: 'none', gate: false });
      if (tags.has('eject_all') && w.action_type === 'double_action_revolver') Object.assign(base, { frame: 'swingout', ejector: 'swing', gate: false });
      if (tags.has('no_barrel_mods')) base.ejector = 'none';
      return buildRevolver(w, base, options, seed);
    }
    case 'lever': {
      const base: LeverSpec = { ...LEVERS.thackeray_m73_homesteader! };
      if (tags.has('smoothbore')) return buildLever(w, LEVERS.thackeray_m87_lever_scattergun!, options, seed);
      if (tags.has('carbine_length')) Object.assign(base, LEVERS.thackeray_m73_saddle_carbine!);
      return buildLever(w, base, options, seed);
    }
    case 'pump':
      return buildPump(w, PUMPS.thackeray_m93_slide_scattergun!, options, seed);
    case 'bolt':
      return buildBolt(w, (tags.has('tube_magazine') ? BOLTS.thackeray_bolt_repeater : BOLTS.nordvik_side_gate) as BoltSpec, options, seed);
    case 'single_shot_block': {
      const pick = tags.has('trapdoor') ? 'gristmill_trapdoor' : tags.has('rolling_block') ? 'sawtell_rolling_block' : tags.has('long_rifle') ? 'vandermeer_hide_rifle' : 'kettleby_sparrow_22';
      return buildBlock(w, BLOCKS[pick] as BlockSpec, options, seed);
    }
    case 'muzzleloader':
      return buildMuzzleloader(w, MUZZLES.pomfrey_hexbore!, options, seed);
    case 'break_action':
      if (tags.has('nonlethal')) return buildBreak(w, BREAKS.plunkett_parcel_gun!, options, seed);
      if (tags.has('single_shot')) return buildBreak(w, BREAKS.kettleby_farmhand_goose_gun!, options, seed);
      return buildBreak(w, tags.has('smoothbore') ? BREAKS.kettleby_coach_gun! : BREAKS.pomfrey_express_double!, options, seed);
    case 'break_action_pistol':
      return buildPistol(w, tags.has('signal') ? PISTOLS.kettleby_signal_pistol! : PISTOLS.kettleby_pocket_persuader!, options, seed);
    case 'semi_auto_pistol':
      return buildPistol(w, PISTOLS.ostrander_m93!, options, seed);
    case 'bow':
      return buildBow(w, BOWS.whisperpine_self_bow!, options, seed);
    case 'crank_gun':
      return buildCrank(w, options, seed);
    case 'lasso':
      return buildLasso(w, options, seed);
    case 'thrown':
      return buildHand(w, tags.has('explosive') ? HANDS.territory_blasting_stick! : tags.has('incendiary') ? HANDS.hollows_moonshine_firebomb! : HANDS.muleskinner_throwing_knife!, options, seed);
    case 'melee':
    default:
      return buildHand(w, tags.has('blunt') ? HANDS.pomfrey_silver_cane! : HANDS.muleskinner_hollows_knife!, options, seed);
  }
}
