/**
 * Surface materials (B.6 table, J.5 impact effects). Every world collider carries a material id and, if thin, a thickness.
 */

export type MaterialId =
  | 'cloth'
  | 'glass'
  | 'hay'
  | 'pine'
  | 'hardwood'
  | 'earth'
  | 'sand'
  | 'adobe'
  | 'brick'
  | 'stone'
  | 'sheet_iron'
  | 'steel'
  | 'water'
  | 'snow'
  | 'rope'
  | 'bottle'
  | 'lantern'
  | 'oil_lamp'
  | 'powder_keg'
  | 'flesh'
  | 'leather'
  | 'weapon';

/** Coarse impact-effect family for the client (J.5) and the impact sound (J.2). */
export type ImpactFx = 'dirt' | 'sand' | 'stone' | 'wood' | 'metal' | 'glass' | 'water' | 'snow' | 'hay' | 'cloth' | 'shatter' | 'figure' | 'rope';

export interface MaterialDef {
  id: MaterialId;
  /** Pine-equivalent mm per mm of real thickness (B.6 R). */
  resistance: number;
  /** Critical ricochet grazing angle, degrees (B.6 alpha_c). 0 = never ricochets. */
  ricochetDeg: number;
  /** Never penetrated whatever the energy (steel plate: "always stop and ring"). */
  neverPenetrate?: boolean;
  /** Set alight by incendiary projectiles (H.7 phosphorus: hay, wood, cloth). */
  flammable?: boolean;
  /** Thickness assumed when the collider gives none and has no volume exit (thin props), m. */
  defaultThicknessM?: number;
  fx: ImpactFx;
}

const m = (id: MaterialId, resistance: number, ricochetDeg: number, fx: ImpactFx, extra: Partial<MaterialDef> = {}): MaterialDef => ({ id, resistance, ricochetDeg, fx, ...extra });

/** B.6 table. Materials not in the doc table are marked; see README for the choices. */
export const MATERIALS: Readonly<Record<MaterialId, MaterialDef>> = {
  cloth: m('cloth', 0.05, 0, 'cloth', { flammable: true, defaultThicknessM: 0.002 }),
  glass: m('glass', 0.5, 0, 'glass', { defaultThicknessM: 0.004 }),
  hay: m('hay', 0.8, 0, 'hay', { flammable: true }),
  pine: m('pine', 1.0, 8, 'wood', { flammable: true, defaultThicknessM: 0.025 }),
  hardwood: m('hardwood', 1.6, 8, 'wood', { flammable: true, defaultThicknessM: 0.05 }),
  earth: m('earth', 4, 6, 'dirt'),
  sand: m('sand', 4, 6, 'sand'), // not in B.6: treated as packed earth
  adobe: m('adobe', 6, 10, 'dirt'),
  brick: m('brick', 10, 12, 'stone'),
  stone: m('stone', 30, 18, 'stone'),
  sheet_iron: m('sheet_iron', 40, 22, 'metal', { defaultThicknessM: 0.002 }),
  steel: m('steel', 80, 25, 'metal', { neverPenetrate: true }),
  water: m('water', 2, 7, 'water'),
  snow: m('snow', 0.4, 5, 'snow'),
  // Thin props (C.6, J.5). Not in the B.6 table: glass-like for bottles and lamps, hardwood for kegs.
  rope: m('rope', 0, 0, 'rope', { defaultThicknessM: 0 }),
  bottle: m('bottle', 0.5, 0, 'shatter', { defaultThicknessM: 0.003 }),
  lantern: m('lantern', 0.5, 0, 'shatter', { defaultThicknessM: 0.002 }),
  oil_lamp: m('oil_lamp', 0.5, 0, 'shatter', { defaultThicknessM: 0.002 }),
  powder_keg: m('powder_keg', 1.6, 8, 'wood', { flammable: true, defaultThicknessM: 0.02 }),
  // Figure zones are resolved by the zone table, not by these numbers; listed for effects only.
  flesh: m('flesh', 1, 0, 'figure'),
  leather: m('leather', 0.1, 0, 'cloth', { defaultThicknessM: 0.004 }),
  weapon: m('weapon', 40, 22, 'metal', { defaultThicknessM: 0.004 }),
};

/** Unknown material ids fall back to packed earth (stops most rounds, dust puff). */
export function material(id: string): MaterialDef {
  return (MATERIALS as Record<string, MaterialDef>)[id] ?? MATERIALS.earth;
}
