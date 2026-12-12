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
