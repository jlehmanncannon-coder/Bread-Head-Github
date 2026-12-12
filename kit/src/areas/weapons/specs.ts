import type { BlockSpec, BoltSpec, MuzzleSpec, PumpSpec } from './actions';
import type { BreakSpec } from './breakgun';
import type { LeverSpec } from './lever';
import type { BowSpec, HandSpec } from './others';
import type { PistolSpec } from './pistols';
import type { RevolverSpec } from './revolver';
import type { WeaponOptions } from './look';

/**
 * Per-weapon silhouette and finish choices, guided by each weapon's historical_basis and blurb.
 * Anything in the data without an entry here falls back to an archetype chosen by action_type.
 */
type R = Omit<RevolverSpec, 'kind' | 'defaults'> & { defaults?: Partial<WeaponOptions> };
const rev = (r: R): RevolverSpec => ({ kind: 'revolver', defaults: {}, ...r });

const ARMY: R = {
  frame: 'army', grip: 'plow', ejector: 'housing', barrelShape: 'round', topStrap: true, web: false, gate: true,
  doubleAction: false, chambers: 6, lanyard: false, scale: 1, furniture: 'match',
};

export const REVOLVERS: Record<string, RevolverSpec> = {
  bellweather_arbiter: rev({ ...ARMY, defaults: { finish: 'case_hardened', grip: 'wood', wood: 'walnut' } }),
  bellweather_arbiter_shopkeeper: rev({ ...ARMY, ejector: 'none', defaults: { finish: 'nickel', grip: 'rubber' } }),
  bellweather_quickstep: rev({ ...ARMY, frame: 'thunderer', grip: 'birdshead', doubleAction: true, scale: 0.86, defaults: { finish: 'blued', grip: 'rosewood' } }),
  bellweather_swingside: rev({ ...ARMY, frame: 'swingout', grip: 'round', ejector: 'swing', gate: false, doubleAction: true, lanyard: true, scale: 0.92, defaults: { finish: 'blued', grip: 'rubber' } }),
  gristmill_breaktop_no3: rev({ ...ARMY, frame: 'breaktop', ejector: 'none', gate: false, lanyard: true, scale: 1.02, defaults: { finish: 'blued', grip: 'wood', wood: 'dark_walnut' } }),
  sawtell_frontier_1875: rev({ ...ARMY, frame: 'remington', web: true, lanyard: true, defaults: { finish: 'nickel', grip: 'wood', wood: 'walnut' } }),
  ironbark_navy_conversion: rev({ ...ARMY, frame: 'navy', topStrap: false, barrelShape: 'octagon', furniture: 'brass', scale: 0.94, defaults: { finish: 'blued', grip: 'wood', wood: 'oak' } }),
  duquesne_grapeshot: rev({ ...ARMY, frame: 'grapeshot', barrelShape: 'octagon', chambers: 9, lanyard: true, scale: 1.04, defaults: { finish: 'blued', grip: 'wood', wood: 'dark_walnut' } }),
  ht_presentation_arbiter: rev({ ...ARMY, frame: 'presentation', lanyard: true, defaults: { finish: 'gold', grip: 'ivory', engraving: 'presentation' } }),
};

// ---------------------------------------------------------------- lever actions
type L = Omit<LeverSpec, 'kind' | 'defaults'> & { defaults?: Partial<WeaponOptions> };
const lev = (l: L): LeverSpec => ({ kind: 'lever', defaults: {}, ...l });
const TOGGLE: L = {
  model: 'toggle', carbine: false, recLen: 0.17, recH: 0.058, barrelShape: 'octagon', rb: 0.0125, tube: 'full', forend: 'rifle',
  butt: 'crescent', stockStyle: 'straight', dustCover: false, gate: true, saddleRing: false, furniture: 'match',
};

export const LEVERS: Record<string, LeverSpec> = {
  thackeray_m66_brassback: lev({ ...TOGGLE, furniture: 'brass', defaults: { finish: 'blued', wood: 'walnut' } }),
  thackeray_m73_homesteader: lev({ ...TOGGLE, dustCover: true, defaults: { finish: 'case_hardened', wood: 'walnut' } }),
  thackeray_m73_saddle_carbine: lev({ ...TOGGLE, carbine: true, barrelShape: 'round', rb: 0.012, forend: 'carbine', butt: 'carbine', dustCover: true, saddleRing: true, defaults: { finish: 'blued', wood: 'army' } }),
  lockley_front_loader: lev({ ...TOGGLE, model: 'henry', rb: 0.0145, tube: 'integral', forend: 'none', gate: false, furniture: 'brass', defaults: { finish: 'blued', wood: 'walnut', sling: true } }),
  gristmill_buttstock_repeater: lev({ ...TOGGLE, model: 'spencer', carbine: true, recLen: 0.15, recH: 0.062, barrelShape: 'round', rb: 0.0125, tube: 'butt', forend: 'carbine', butt: 'carbine', gate: false, saddleRing: true, defaults: { finish: 'blued', wood: 'oak' } }),
  thackeray_m86_buffalo: lev({ ...TOGGLE, model: 'm86', recLen: 0.205, recH: 0.068, barrelShape: 'half_octagon', rb: 0.0145, butt: 'shotgun', defaults: { finish: 'blued', wood: 'dark_walnut' } }),
  thackeray_m92_quickhand: lev({ ...TOGGLE, model: 'm92', recLen: 0.15, recH: 0.052, barrelShape: 'round', rb: 0.0115, butt: 'shotgun', defaults: { finish: 'case_hardened', wood: 'maple', lever: 'big_loop' } }),
  thackeray_m87_lever_scattergun: lev({ ...TOGGLE, model: 'm87', recLen: 0.2, recH: 0.07, barrelShape: 'round', rb: 0.0138, tube: 'half', forend: 'shotgun', butt: 'shotgun', stockStyle: 'pistol', gate: false, defaults: { finish: 'case_hardened', wood: 'walnut' } }),
};

// ---------------------------------------------------------------- break actions
export const BREAKS: Record<string, BreakSpec> = {
  kettleby_coach_gun: { kind: 'break', model: 'sxs', hammers: true, rifle: false, rb: 0.0118, stockStyle: 'straight', forend: 'splinter', furniture: 'match', defaults: { finish: 'blued', wood: 'walnut' } },
  pomfrey_best_grade: { kind: 'break', model: 'sxs', hammers: false, rifle: false, rb: 0.0112, stockStyle: 'english', forend: 'splinter', furniture: 'match', defaults: { finish: 'case_hardened', wood: 'figured', engraving: 'scroll' } },
  kettleby_farmhand_goose_gun: { kind: 'break', model: 'single', hammers: true, rifle: false, rb: 0.0128, stockStyle: 'straight', forend: 'beavertail', furniture: 'iron', defaults: { finish: 'blackened', wood: 'oak' } },
  pomfrey_express_double: { kind: 'break', model: 'sxs', hammers: false, rifle: true, rb: 0.0132, stockStyle: 'pistol', forend: 'beavertail', furniture: 'match', defaults: { finish: 'case_hardened', wood: 'figured', sights: 'express', sling: true } },
  plunkett_parcel_gun: { kind: 'break', model: 'parcel', hammers: true, rifle: false, rb: 0.024, stockStyle: 'straight', forend: 'splinter', furniture: 'brass', defaults: { finish: 'parkerized_navy', wood: 'navy_paint' } },
};

// ---------------------------------------------------------------- block, bolt, pump, muzzle-loader
export const BLOCKS: Record<string, BlockSpec> = {
  gristmill_trapdoor: { kind: 'block', model: 'trapdoor', recLen: 0.11, recH: 0.05, rb: 0.0118, barrelShape: 'round', furniture: 'match',
    stock: { style: 'straight', butt: 'flat', forend: 'full', forendLen: 0.1, cap: 'band', bands: 2, ramrod: true }, defaults: { finish: 'blued', wood: 'army', sling: true } },
  sawtell_rolling_block: { kind: 'block', model: 'rolling', recLen: 0.1, recH: 0.05, rb: 0.0132, barrelShape: 'round', furniture: 'match',
    stock: { style: 'straight', butt: 'crescent', forend: 'half', forendLen: 0.27, cap: 'schnabel' }, defaults: { finish: 'case_hardened', wood: 'walnut' } },
  vandermeer_hide_rifle: { kind: 'block', model: 'sharps', recLen: 0.13, recH: 0.062, rb: 0.0172, barrelShape: 'octagon', furniture: 'match',
    stock: { style: 'straight', butt: 'shotgun', forend: 'short', forendLen: 0.22, cap: 'schnabel' }, defaults: { finish: 'case_hardened', wood: 'walnut' } },
  gristmill_creedmoor_match: { kind: 'block', model: 'hepburn', recLen: 0.12, recH: 0.058, rb: 0.0135, barrelShape: 'half_octagon', furniture: 'match',
    stock: { style: 'pistol', butt: 'shotgun', forend: 'half', forendLen: 0.3, cap: 'schnabel' }, defaults: { finish: 'blued', wood: 'figured', sights: 'globe' } },
  kettleby_sparrow_22: { kind: 'block', model: 'favorite', recLen: 0.075, recH: 0.044, rb: 0.0095, barrelShape: 'half_octagon', furniture: 'match',
    stock: { style: 'straight', butt: 'crescent', forend: 'short', forendLen: 0.16, cap: 'schnabel', small: true }, defaults: { finish: 'case_hardened', wood: 'maple' } },
};

export const BOLTS: Record<string, BoltSpec> = {
  thackeray_bolt_repeater: { kind: 'bolt', model: 'hotchkiss', rb: 0.0125, stock: { style: 'straight', butt: 'crescent', forend: 'half', forendLen: 0.34, cap: 'metal', bands: 1 }, defaults: { finish: 'blued', wood: 'walnut' } },
  nordvik_side_gate: { kind: 'bolt', model: 'side_gate', rb: 0.0118, stock: { style: 'straight', butt: 'flat', forend: 'full', forendLen: 0.1, cap: 'band', bands: 2, ramrod: false }, defaults: { finish: 'blued', wood: 'army', sling: true } },
};

export const PUMPS: Record<string, PumpSpec> = {
  thackeray_m93_slide_scattergun: { kind: 'pump', rb: 0.0138, defaults: { finish: 'blued', wood: 'walnut' } },
};

export const MUZZLES: Record<string, MuzzleSpec> = {
  pomfrey_hexbore: { kind: 'muzzle', rb: 0.0145, defaults: { finish: 'browned', wood: 'walnut', sights: 'tang' } },
};

// ---------------------------------------------------------------- pistols, bows, hand weapons
export const PISTOLS: Record<string, PistolSpec> = {
  ostrander_m93: { kind: 'pistol', model: 'toggle_auto', defaults: { finish: 'blued', grip: 'checkered', wood: 'walnut' } },
  kettleby_pocket_persuader: { kind: 'pistol', model: 'derringer', defaults: { finish: 'nickel', grip: 'rubber' } },
  kettleby_signal_pistol: { kind: 'pistol', model: 'signal', defaults: { finish: 'brass', grip: 'wood', wood: 'walnut' } },
};

export const BOWS: Record<string, BowSpec> = {
  whisperpine_self_bow: { kind: 'bow', length: 1.58, braceZ: 0.16, drawM: 0.6, twoTone: false, defaults: { wood: 'maple' } },
  pomfrey_archery_longbow: { kind: 'bow', length: 1.83, braceZ: 0.17, drawM: 0.7, twoTone: true, defaults: { wood: 'cherry', wrap: 'silk' } },
};

export const HANDS: Record<string, HandSpec> = {
  muleskinner_throwing_knife: { kind: 'hand', model: 'throwing_knife', defaults: {} },
  muleskinner_trade_hatchet: { kind: 'hand', model: 'hatchet', defaults: { wood: 'oak' } },
  territory_blasting_stick: { kind: 'hand', model: 'dynamite', defaults: {} },
  hollows_moonshine_firebomb: { kind: 'hand', model: 'firebomb', defaults: {} },
  muleskinner_hollows_knife: { kind: 'hand', model: 'bowie', defaults: { grip: 'stag' } },
  pomfrey_silver_cane: { kind: 'hand', model: 'cane', defaults: {} },
  homemade_camp_skillet: { kind: 'hand', model: 'skillet', defaults: {} },
};
