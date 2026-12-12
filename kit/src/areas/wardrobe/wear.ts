import { ModelBuilder, PartBuilder, Rng, hashString } from '../../core';
import type { KitEntry, KitModel, KitVariant } from '../../core';
import { meshCentroid } from './geom';
import { attachTo, buildFigure, figureModel, NEUTRAL_BODY, type Body } from './mannequin';
import type { Col } from './palette';
import { ATTACH, type AttachName, type SidedBase } from './rig';

export const SLOTS = ['hat', 'hair', 'face_hair', 'face', 'neck', 'torso', 'hips', 'legs', 'feet', 'back', 'hands'] as const;
export type Slot = (typeof SLOTS)[number];
export type Side = 'l' | 'r';
/** Torso layering, innermost first: what a badge or chain sits on. */
export type Layer = 'skin' | 'shirt' | 'vest' | 'coat';

/** Options every wardrobe piece understands, plus piece-specific ones. */
export interface WearOptions {
  /** For pieces that come in pairs: which side (default 'r'; 'l' is the mirror image). */
  side?: Side;
  /** Gallery preview: return the neutral mannequin wearing this piece instead of the bare piece. */
  onFigure?: boolean;
  /** Main colour (hair and facial hair: a HAIR key). */
  color?: Col;
  /** Second colour (band, trim, lining). */
  accent?: Col;
  /** Third colour (details). */
  trim?: Col;
  /** Hats: crown, brim and band colours. */
  crown?: Col;
  brim?: Col;
  band?: Col;
  /** Hats: dented, tilted, faded. Hair: messier. */
  battered?: boolean;
  /** Hats: a bullet hole through the crown. */
  bulletHole?: boolean;
  /** Hats: playing cards tucked in the band. */
  cardBand?: boolean;
  /** Hair: flatten everything that would poke through a hat. */
  underHat?: boolean;
  /** Bandana mask: pulled down around the neck. Goggles: pushed up on the forehead. */
  down?: boolean;
  up?: boolean;
  /** Accents on the torso: which layer they sit on (z offset). */
  layer?: Layer;
  /** Free-form variant switch for pieces with several shapes. */
  kind?: string;
  [key: string]: unknown;
}

export interface WearSpec {
  id: string;
  name: string;
  category: string;
  tags?: string[];
  /** Attach point; for sided pieces give the base ('foot') and set sided. */
  attach: AttachName | SidedBase;
  sided?: boolean;
  slot: Slot;
  stackable?: boolean;
  /** Torso layer a garment occupies (coats are 'coat' and stack over one 'vest'). */
  layer?: Layer;
  hides?: Slot[] | ((o: WearOptions) => Slot[]);
  defaults?: WearOptions;
  variants?: KitVariant<WearOptions>[];
  /** Hats: mass for when it gets shot off. */
  massKg?: number;
  /** Draw the piece, authored for the RIGHT side if sided, origin at the attach point. Return extra meta. */
  draw(pb: PartBuilder, o: WearOptions, rng: Rng): Record<string, unknown> | void;
}

/** Every piece goes through here, so meta is uniform and onFigure previews work for all. */
export function wear(spec: WearSpec): KitEntry<WearOptions> {
  const variants: KitVariant<WearOptions>[] = [...(spec.variants ?? []), { id: 'on_figure', name: 'On the mannequin', options: { onFigure: true } }];
  if (spec.sided) variants.push({ id: 'left', name: 'Left side', options: { side: 'l' } });
  return {
    id: spec.id,
    name: spec.name,
    category: spec.category,
    tags: ['wardrobe', spec.slot, ...(spec.tags ?? [])],
    variants,
    build(options: Partial<WearOptions> = {}, seed = 1): KitModel {
      const o: WearOptions = { ...(spec.defaults ?? {}), ...options };
      const side: Side | undefined = spec.sided ? (o.side === 'l' ? 'l' : 'r') : undefined;
      const attach = (side ? `${spec.attach}_${side}` : spec.attach) as AttachName;
      const rng = new Rng((seed >>> 0) ^ hashString(spec.id));
      const pb = new PartBuilder();
      if (side === 'l') pb.push([0, 0, 0], [0, 0, 0], [-1, 1, 1]);
      const extra = spec.draw(pb, o, rng) ?? {};
      pb.pop();
      const mesh = pb.build(spec.id);
      const hides = typeof spec.hides === 'function' ? spec.hides(o) : spec.hides ?? [];
      const meta: Record<string, unknown> = {
        attach,
        rig_basis: ATTACH[attach].basis,
        rig_bone: ATTACH[attach].bone,
        rig_offset_m: ATTACH[attach].offset,
        ...(ATTACH[attach].socket ? { rig_socket: ATTACH[attach].socket } : {}),
        slot: spec.slot,
        stackable: spec.stackable ?? false,
        hides,
        ...(spec.layer ? { layer: spec.layer } : {}),
        ...(side ? { side } : {}),
        ...(spec.massKg !== undefined ? { mass_kg: spec.massKg, com_m: meshCentroid(mesh) } : {}),
        ...extra,
      };
      const m = new ModelBuilder(spec.id);
      m.add(mesh);
      const piece = m.finish(meta);
      if (!o.onFigure) return piece;
      const fig = buildFigure(previewBody(spec.slot));
      attachTo(fig, piece);
      return figureModel(fig, `${spec.id}_on_figure`, { ...meta, on_figure: true });
    },
  };
}

function previewBody(slot: Slot): Body {
  return slot === 'face' || slot === 'face_hair' ? { ...NEUTRAL_BODY, brows: NEUTRAL_BODY.brows } : NEUTRAL_BODY;
}

/** Small helper for battered / jittered pieces: returns 0 unless enabled. */
export function jitter(rng: Rng, on: boolean | undefined): (amount: number) => number {
  return (a: number) => (on ? rng.range(-a, a) : 0);
}
