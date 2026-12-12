/**
 * Hit-zone catalogue for blocky rigs (design/gunplay.md C.2, C.4, C.5) and the flesh energy costs of B.6.
 * Zone ids are globally unique strings so a hit names its rig without extra context.
 * The ballistics area reads `fleshCostJ` / `passEnergyFrac` from here; the damage area reads the classes.
 */

export type RigKind = 'human' | 'horse' | 'animal';

export type HumanZone =
  | 'hat'
  | 'head'
  | 'torso'
  | 'buckle'
  | 'arm_l'
  | 'arm_r'
  | 'hand_l'
  | 'hand_r'
  | 'leg_l'
  | 'leg_r'
  | 'held_weapon';

export type HorseZone =
  | 'horse_head'
  | 'horse_neck'
  | 'horse_body'
  | 'horse_leg_fl'
  | 'horse_leg_fr'
  | 'horse_leg_hl'
  | 'horse_leg_hr'
  | 'saddlebag'
  | 'tack';

export type AnimalZone =
  | 'animal_head'
  | 'animal_vitals'
  | 'animal_body'
  | 'animal_leg_fl'
  | 'animal_leg_fr'
  | 'animal_leg_hl'
  | 'animal_leg_hr';

export type ZoneId = HumanZone | HorseZone | AnimalZone;

/** Zones that share rules collapse to a class (both arms are `arm`, and so on). */
export type ZoneClass =
  | 'hat'
  | 'head'
  | 'torso'
  | 'buckle'
  | 'arm'
  | 'hand'
  | 'leg'
  | 'held_weapon'
  | 'horse_head'
  | 'horse_neck'
  | 'horse_body'
  | 'horse_leg'
  | 'saddlebag'
  | 'tack'
  | 'animal_head'
  | 'animal_vitals'
  | 'animal_body'
  | 'animal_leg';

export interface ZoneInfo {
  id: ZoneId;
  rig: RigKind;
  cls: ZoneClass;
  /**
   * Energy a projectile loses passing through this zone (B.6: head 400, torso 600, limb 250, horse body 1500 J).
   * Ignored when `passEnergyFrac` is set.
   */
  fleshCostJ: number;
  /** Pass-through zones (hat, saddlebag, tack) keep this fraction of the energy and never stop the projectile. */
  passEnergyFrac?: number;
  /** A sub-zone inside or on its parent (belt buckle on torso, vitals in the chest). */
  parent?: ZoneId;
  /** Impact material for effects and sound (J.5). */
  material: 'flesh' | 'cloth' | 'weapon' | 'leather';
  side?: 'l' | 'r';
}

const z = (id: ZoneId, rig: RigKind, cls: ZoneClass, fleshCostJ: number, material: ZoneInfo['material'], extra: Partial<ZoneInfo> = {}): ZoneInfo => ({
  id,
  rig,
  cls,
  fleshCostJ,
  material,
  ...extra,
});

/** B.6 flesh costs. Hat −5 % energy (C.2). Held weapon, hands: limb cost (the doc gives none; see README). */
export const ZONES: Readonly<Record<ZoneId, ZoneInfo>> = {
  hat: z('hat', 'human', 'hat', 0, 'cloth', { passEnergyFrac: 0.95 }),
  head: z('head', 'human', 'head', 400, 'flesh'),
  torso: z('torso', 'human', 'torso', 600, 'flesh'),
  buckle: z('buckle', 'human', 'buckle', 600, 'flesh', { parent: 'torso' }),
  arm_l: z('arm_l', 'human', 'arm', 250, 'flesh', { side: 'l' }),
  arm_r: z('arm_r', 'human', 'arm', 250, 'flesh', { side: 'r' }),
  hand_l: z('hand_l', 'human', 'hand', 250, 'flesh', { side: 'l' }),
  hand_r: z('hand_r', 'human', 'hand', 250, 'flesh', { side: 'r' }),
  leg_l: z('leg_l', 'human', 'leg', 250, 'flesh', { side: 'l' }),
  leg_r: z('leg_r', 'human', 'leg', 250, 'flesh', { side: 'r' }),
  held_weapon: z('held_weapon', 'human', 'held_weapon', 250, 'weapon'),

  horse_head: z('horse_head', 'horse', 'horse_head', 400, 'flesh'),
  horse_neck: z('horse_neck', 'horse', 'horse_neck', 600, 'flesh'),
  horse_body: z('horse_body', 'horse', 'horse_body', 1500, 'flesh'),
  horse_leg_fl: z('horse_leg_fl', 'horse', 'horse_leg', 250, 'flesh'),
  horse_leg_fr: z('horse_leg_fr', 'horse', 'horse_leg', 250, 'flesh'),
  horse_leg_hl: z('horse_leg_hl', 'horse', 'horse_leg', 250, 'flesh'),
  horse_leg_hr: z('horse_leg_hr', 'horse', 'horse_leg', 250, 'flesh'),
  saddlebag: z('saddlebag', 'horse', 'saddlebag', 0, 'leather', { passEnergyFrac: 0.95 }),
  tack: z('tack', 'horse', 'tack', 0, 'leather', { passEnergyFrac: 0.98 }),

  animal_head: z('animal_head', 'animal', 'animal_head', 400, 'flesh'),
  animal_vitals: z('animal_vitals', 'animal', 'animal_vitals', 600, 'flesh', { parent: 'animal_body' }),
  animal_body: z('animal_body', 'animal', 'animal_body', 600, 'flesh'),
  animal_leg_fl: z('animal_leg_fl', 'animal', 'animal_leg', 250, 'flesh'),
  animal_leg_fr: z('animal_leg_fr', 'animal', 'animal_leg', 250, 'flesh'),
  animal_leg_hl: z('animal_leg_hl', 'animal', 'animal_leg', 250, 'flesh'),
  animal_leg_hr: z('animal_leg_hr', 'animal', 'animal_leg', 250, 'flesh'),
};

export const ZONE_IDS = Object.keys(ZONES) as ZoneId[];

export function isZoneId(id: string): id is ZoneId {
  return Object.prototype.hasOwnProperty.call(ZONES, id);
}

export function zoneInfo(id: string): ZoneInfo | undefined {
  return isZoneId(id) ? ZONES[id] : undefined;
}

/** Index of each zone id, so per-zone data can live in typed arrays (ballistics uses it for the rig collider ids). */
export const ZONE_INDEX: Readonly<Record<ZoneId, number>> = Object.fromEntries(ZONE_IDS.map((id, i) => [id, i])) as Record<ZoneId, number>;
