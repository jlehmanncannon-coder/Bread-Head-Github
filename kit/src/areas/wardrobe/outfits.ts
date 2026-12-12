import { countTriangles, drawText, ModelBuilder, PartBuilder, Rng } from '../../core';
import type { KitEntry, KitModel } from '../../core';
import { attachTo, buildFigure, figureModel, type Body, type Figure } from './mannequin';
import { col, HAIR_COLORS, SKIN_TONES, type Col } from './palette';
import { PIECE_BY_ID } from './registry';
import type { WearOptions } from './wear';

/**
 * Complete looks. OUTFITS is plain data the game can use to dress its own rig:
 *   body   colours for the bare figure (palette keys or 0xRRGGBB): skin, shirt, sleeves, trousers, boots
 *   pieces piece ids with options; sided pieces appear once per side ({ side: 'l' } and { side: 'r' })
 * dress() passes the body skin to every piece as option `skin` (decals use it), and drops the default
 * brows when a piece says meta.replaces includes 'brows'.
 */

export interface PieceRef {
  id: string;
  options?: WearOptions;
}

export interface OutfitBody {
  skin: Col;
  shirt: Col;
  sleeves?: Col;
  cuffs?: Col;
  trousers: Col;
  boots: Col;
  eyes?: Col;
}

export interface OutfitDef {
  id: string;
  name: string;
  body: OutfitBody;
  pieces: PieceRef[];
  note?: string;
}

const p = (id: string, options?: WearOptions): PieceRef => (options ? { id, options } : { id });
/** Both sides of a pair. */
const both = (id: string, options: WearOptions = {}): PieceRef[] => [p(id, { ...options, side: 'l' }), p(id, { ...options, side: 'r' })];

export const OUTFITS: OutfitDef[] = [
  {
    id: 'outfit_cowhand', name: 'Cowhand',
    body: { skin: 'skinTan', shirt: 'chambray', trousers: 'denim', boots: 'leather' },
    pieces: [
      p('wear_hat_cattleman', { battered: true }), p('wear_hair_short', { color: 'hairBrown' }), p('wear_fh_stubble', { color: 'hairBrown' }),
      p('wear_neckerchief', { color: 'crimson' }), p('wear_gunbelt_single'),
      ...both('wear_chaps_thigh'), ...both('wear_chaps_shin'), ...both('wear_spurs'), ...both('wear_cuffs_leather'),
    ],
  },
  {
    id: 'outfit_gunslinger', name: 'Gunslinger',
    body: { skin: 'skinOlive', shirt: 'wine', sleeves: 'wine', trousers: 'blackWool', boots: 'leatherDark' },
    pieces: [
      p('wear_hat_gus', { crown: 'feltBlack' }), p('wear_hair_long', { color: 'hairJet', underHat: true }), p('wear_fh_horseshoe', { color: 'hairJet' }),
      p('wear_brows_angry', { color: 'hairJet' }), p('wear_string_tie'), p('wear_vest_double', { color: 'charcoal' }),
      p('wear_gunbelt_double', { color: 'leatherDark' }), ...both('wear_boot_tops_tall'), ...both('wear_spurs'), ...both('wear_gloves_gauntlet', { color: 'leatherDark' }),
    ],
  },
  {
    id: 'outfit_gambler', name: 'Gambler',
    body: { skin: 'skinPorcelain', shirt: 'linen', sleeves: 'blackWool', trousers: 'charcoal', boots: 'ironDark' },
    pieces: [
      p('wear_hat_gambler_cards'), p('wear_hair_center_part', { color: 'hairRaven', underHat: true }), p('wear_fh_pencil', { color: 'hairRaven' }),
      p('wear_brows_skeptical', { color: 'hairRaven' }), p('wear_string_tie'), p('wear_vest_brocade'), p('wear_coat_frock'), p('wear_skirt_frock'),
      p('wear_watch_chain', { layer: 'vest' }), ...both('wear_cuffs'), p('wear_belt_plain'),
    ],
  },
  {
    id: 'outfit_banker', name: 'Banker',
    body: { skin: 'skinRosy', shirt: 'linen', sleeves: 'charcoal', trousers: 'slateWool', boots: 'ink' },
    pieces: [
      p('wear_hat_top'), p('wear_hair_combover', { color: 'hairGrey', underHat: true }), p('wear_fh_mutton_chops', { color: 'hairGrey' }),
      p('wear_face_pince_nez'), p('wear_cravat', { color: 'navyWool' }), p('wear_vest_double', { color: 'dove' }),
      p('wear_coat_frock', { color: 'charcoal' }), p('wear_skirt_frock', { color: 'charcoal' }), p('wear_watch_chain'), ...both('wear_spats'),
    ],
  },
  {
    id: 'outfit_sheriff', name: 'Sheriff',
    body: { skin: 'skinBronze', shirt: 'shirtCream', trousers: 'butternut', boots: 'leatherDark' },
    pieces: [
      p('wear_hat_cattleman', { crown: 'feltBrown' }), p('wear_hair_short', { color: 'hairGrey', underHat: true }), p('wear_fh_walrus', { color: 'hairGrey' }),
      p('wear_bolo_tie'), p('wear_vest_plain', { color: 'brownWool' }), p('wear_badge_sheriff'), p('wear_gunbelt_single'),
      ...both('wear_boot_tops_tall'), ...both('wear_spurs'),
    ],
  },
  {
    id: 'outfit_deputy', name: 'Deputy',
    body: { skin: 'skinPeach', shirt: 'sky', trousers: 'khaki', boots: 'leather' },
    pieces: [
      p('wear_hat_slouch', { crown: 'feltSand' }), p('wear_hair_bowl', { color: 'hairSandy', underHat: true }), p('wear_face_freckles'),
      p('wear_brows_worried', { color: 'hairSandy' }), p('wear_neckerchief', { color: 'mustard' }), p('wear_suspenders', { color: 'leatherDark' }),
      p('wear_badge_deputy', { layer: 'shirt' }), p('wear_gunbelt_crossdraw'), ...both('wear_spurs'),
    ],
  },
  {
    id: 'outfit_plunkett_agent', name: 'Plunkett agent',
    body: { skin: 'skinTan', shirt: 'linen', sleeves: 'charcoal', trousers: 'charcoal', boots: 'ink' },
    note: 'Immaculate. Polite. Carrying an engraved invitation and a net.',
    pieces: [
      p('wear_hat_plunkett_bowler'), p('wear_hair_parted', { color: 'hairRaven', underHat: true }), p('wear_fh_chevron', { color: 'hairRaven' }),
      p('wear_brows_skeptical', { color: 'hairRaven' }), p('wear_bow_tie', { color: 'navyWool' }), p('wear_vest_double', { color: 'charcoal' }),
      p('wear_coat_sack', { color: 'charcoal' }), p('wear_badge_plunkett'), ...both('wear_cuffs'), ...both('wear_spats', { color: 'linen' }),
    ],
  },
  {
    id: 'outfit_miner', name: 'Miner',
    body: { skin: 'skinUmber', shirt: 'flannelRed', trousers: 'olive', boots: 'leatherDark' },
    pieces: [
      p('wear_hat_miner'), p('wear_hair_short', { color: 'hairJet', underHat: true }), p('wear_fh_full_beard', { color: 'hairJet' }),
      p('wear_neckerchief', { color: 'navyWool' }), p('wear_suspenders', { color: 'leatherDark' }), p('wear_belt_plain'),
      ...both('wear_boot_tops_laceup'), ...both('wear_cuffs_leather'),
    ],
  },
  {
    id: 'outfit_logger', name: 'Logger',
    body: { skin: 'skinRosy', shirt: 'stripeRed', trousers: 'brownWool', boots: 'leatherDark' },
    pieces: [
      p('wear_hat_watch_cap', { color: 'bottle' }), p('wear_hair_short', { color: 'hairGinger', underHat: true }), p('wear_fh_spade_beard', { color: 'hairGinger' }),
      p('wear_brows_bushy', { color: 'hairGinger' }), p('wear_suspenders', { color: 'charcoal' }), p('wear_belt_plain'),
      ...both('wear_boot_tops_laceup'), ...both('wear_gloves_gauntlet'),
    ],
  },
  {
    id: 'outfit_bayou_trapper', name: 'Bayou trapper',
    body: { skin: 'skinDeep', shirt: 'buckskin', trousers: 'olive', boots: 'buckskin' },
    pieces: [
      p('wear_hat_coonskin'), p('wear_hair_long', { color: 'hairRaven', underHat: true }), p('wear_fh_goatee', { color: 'hairRaven' }),
      p('wear_vest_leather', { color: 'hide' }), p('wear_bandolier', { layer: 'vest' }), p('wear_belt_plain'), p('wear_knife_sheath'), p('wear_canteen'),
      ...both('wear_moccasin_tops'),
    ],
  },
  {
    id: 'outfit_saloon_keeper', name: 'Saloon keeper',
    body: { skin: 'skinOlive', shirt: 'linen', trousers: 'charcoal', boots: 'ink' },
    pieces: [
      p('wear_hair_slicked', { color: 'hairJet' }), p('wear_fh_handlebar', { color: 'hairJet' }), p('wear_bow_tie', { color: 'crimson' }),
      p('wear_vest_plain', { color: 'wine' }), p('wear_apron_bartender'), ...both('wear_sleeve_garter'), p('wear_watch_chain', { layer: 'vest' }),
    ],
  },
  {
    id: 'outfit_saloon_singer', name: 'Saloon singer',
    body: { skin: 'skinPeach', shirt: 'blush', trousers: 'crimson', boots: 'ink' },
    pieces: [
      p('wear_hat_feathered', { crown: 'crimson' }), p('wear_hair_ringlets', { color: 'hairGinger', underHat: true }), p('wear_face_rouge'),
      p('wear_bodice', { color: 'crimson' }), p('wear_skirt_bustle', { color: 'crimson', accent: 'rose' }),
    ],
  },
  {
    id: 'outfit_preacher', name: 'Preacher',
    body: { skin: 'skinPorcelain', shirt: 'blackWool', sleeves: 'blackWool', trousers: 'blackWool', boots: 'ink' },
    pieces: [
      p('wear_hat_preacher'), p('wear_hair_bald_fringe', { color: 'hairWhite' }), p('wear_fh_sideburns', { color: 'hairWhite' }),
      p('wear_brows_bushy', { color: 'hairWhite' }), p('wear_clerical_collar'), p('wear_coat_frock'), p('wear_skirt_frock'),
    ],
  },
  {
    id: 'outfit_doctor', name: 'Doctor',
    body: { skin: 'skinTan', shirt: 'linen', sleeves: 'brownWool', trousers: 'tweed', boots: 'leatherDark' },
    pieces: [
      p('wear_hat_plug'), p('wear_hair_parted', { color: 'hairAsh', underHat: true }), p('wear_fh_van_dyke', { color: 'hairAsh' }),
      p('wear_face_spectacles', { color: 'gold' }), p('wear_cravat', { color: 'bottle' }), p('wear_vest_double', { color: 'tweed' }),
      p('wear_coat_frock', { color: 'brownWool' }), p('wear_skirt_frock', { color: 'brownWool' }), p('wear_watch_chain'),
    ],
  },
  {
    id: 'outfit_farmer', name: 'Farmer',
    body: { skin: 'skinBronze', shirt: 'calico', trousers: 'denimFaded', boots: 'leather' },
    pieces: [
      p('wear_hat_planter'), p('wear_hair_short', { color: 'hairSandy', underHat: true }), p('wear_fh_chinstrap', { color: 'hairSandy' }),
      p('wear_suspenders', { color: 'denim' }), p('wear_belt_plain'), ...both('wear_boot_tops_laceup', { color: 'leather' }),
    ],
  },
  {
    id: 'outfit_ranchers_wife', name: "Rancher's wife",
    body: { skin: 'skinRosy', shirt: 'ivory', trousers: 'calico', boots: 'leatherDark' },
    pieces: [
      p('wear_hat_sunbonnet'), p('wear_hair_bun', { color: 'hairBrown', underHat: true }), p('wear_apron_shopkeeper', { color: 'linen', accent: 'stripeRed' }),
      p('wear_shawl', { color: 'sage' }), p('wear_skirt_long', { color: 'calico', accent: 'brownWool' }),
    ],
  },
  {
    id: 'outfit_schoolteacher', name: 'Schoolteacher',
    body: { skin: 'skinUmber', shirt: 'linen', trousers: 'navyWool', boots: 'ink' },
    pieces: [
      p('wear_hair_gibson', { color: 'hairJet' }), p('wear_face_pince_nez'), p('wear_brows_skeptical', { color: 'hairJet' }),
      p('wear_cravat', { color: 'navyWool' }), p('wear_watch_chain', { layer: 'shirt' }), p('wear_skirt_long', { color: 'navyWool', accent: 'ink' }),
    ],
  },
  {
    id: 'outfit_conductor', name: 'Railroad conductor',
    body: { skin: 'skinPeach', shirt: 'linen', sleeves: 'navyWool', trousers: 'navyWool', boots: 'ink' },
    pieces: [
      p('wear_hat_conductor'), p('wear_hair_short', { color: 'hairGrey', underHat: true }), p('wear_fh_walrus', { color: 'hairSilver' }),
      p('wear_bow_tie', { color: 'navyWool' }), p('wear_vest_double', { color: 'navyWool', accent: 'gold' }),
      p('wear_coat_sack', { color: 'navyWool', trim: 'gold' }), p('wear_watch_chain', { layer: 'vest' }),
    ],
  },
  {
    id: 'outfit_city_swell', name: 'City swell',
    body: { skin: 'skinPorcelain', shirt: 'linen', sleeves: 'tweed', trousers: 'dove', boots: 'leatherDark' },
    pieces: [
      p('wear_hat_boater'), p('wear_hair_pompadour', { color: 'hairChestnut', underHat: true }), p('wear_fh_pencil', { color: 'hairChestnut' }),
      p('wear_cravat', { color: 'rose' }), p('wear_vest_brocade', { color: 'mustard', trim: 'crimson' }), p('wear_coat_sack', { color: 'tweed' }),
      p('wear_boutonniere'), ...both('wear_spats'), ...both('wear_cuffs'),
    ],
  },
  {
    id: 'outfit_hero_outlaw', name: 'Cash Calloway, outlaw',
    body: { skin: 'skinPeach', shirt: 'shirtCream', trousers: 'denim', boots: 'leatherDark' },
    note: 'Everything right except the hair, which is far too well parted, and the gold watch chain.',
    pieces: [
      p('wear_hat_cattleman', { crown: 'feltTan', battered: true }), p('wear_hair_parted', { color: 'hairBrown', underHat: true }), p('wear_fh_stubble', { color: 'hairBrown' }),
      p('wear_neckerchief', { color: 'crimson' }), p('wear_vest_plain', { color: 'brownWool' }), p('wear_watch_chain', { layer: 'vest' }),
      p('wear_gunbelt_single'), ...both('wear_boot_tops_tall'), ...both('wear_spurs'), ...both('wear_cuffs_leather'),
    ],
  },
  {
    id: 'outfit_hero_formal', name: 'Cash in the Convention formal set',
    body: { skin: 'skinPeach', shirt: 'linen', sleeves: 0x232026, cuffs: 'linen', trousers: 0x232026, boots: 'ink' },
    note: 'The agency dressed him. He is stuck in it until he finds other clothes.',
    pieces: [
      p('wear_formal_top_hat'), p('wear_hair_parted', { color: 'hairBrown', underHat: true }), p('wear_face_monocle'),
      p('wear_formal_bow_tie'), p('wear_formal_waistcoat'), p('wear_formal_tailcoat'), p('wear_formal_tails'), p('wear_formal_boutonniere'),
      p('wear_formal_handkerchief'), p('wear_formal_cummerbund'), ...both('wear_formal_spats'), ...both('wear_formal_gloves'),
    ],
  },
  {
    id: 'outfit_masked_bandit', name: 'Masked bandit',
    body: { skin: 'skinTan', shirt: 'charcoal', trousers: 'brownWool', boots: 'leatherDark' },
    pieces: [
      p('wear_hat_slouch', { crown: 'feltBlack' }), p('wear_hair_short', { color: 'hairJet', underHat: true }), p('wear_face_bandana_up', { color: 'crimson' }),
      p('wear_brows_angry', { color: 'hairJet' }), p('wear_vest_leather', { color: 'leatherDark' }), p('wear_bandoliers_crossed', { layer: 'vest' }),
      p('wear_gunbelt_double'), ...both('wear_boot_tops_stovepipe'), ...both('wear_spurs'),
    ],
  },
  {
    id: 'outfit_prospector', name: 'Prospector',
    body: { skin: 'skinRosy', shirt: 'flannelRed', trousers: 'khaki', boots: 'leather' },
    pieces: [
      p('wear_hat_sugarloaf'), p('wear_hair_wild', { color: 'hairSilver', underHat: true }), p('wear_fh_prospector', { color: 'hairSilver' }),
      p('wear_brows_bushy', { color: 'hairSilver' }), p('wear_suspenders', { color: 'leather' }), p('wear_belt_plain'), p('wear_canteen'), p('wear_bedroll'),
      ...both('wear_boot_tops_laceup'),
    ],
  },
  {
    id: 'outfit_undertaker', name: 'Undertaker',
    body: { skin: 'skinPorcelain', shirt: 'linen', sleeves: 'blackWool', trousers: 'blackWool', boots: 'ink' },
    pieces: [
      p('wear_hat_stovepipe', { kind: 'mourning' }), p('wear_hair_slicked', { color: 'hairRaven' }), p('wear_fh_sideburns', { color: 'hairRaven' }),
      p('wear_brows_worried', { color: 'hairRaven' }), p('wear_string_tie'), p('wear_vest_plain', { color: 'blackWool', accent: 'nickel' }),
      p('wear_coat_frock'), p('wear_skirt_frock'), ...both('wear_formal_gloves', { color: 'charcoal' }),
    ],
  },
  {
    id: 'outfit_captain', name: 'The Captain (gang leader)',
    body: { skin: 'skinBronze', shirt: 'ivory', sleeves: 'khaki', trousers: 'brownWool', boots: 'leatherDark' },
    note: 'Long duster, an officer\'s hat from no army, medals from no war.',
    pieces: [
      p('wear_hat_officer'), p('wear_hair_braids', { color: 'hairRaven', underHat: true }), p('wear_brows_villain', { color: 'hairRaven' }),
      p('wear_vest_double', { color: 'navyWool', accent: 'gold' }), p('wear_coat_duster'), p('wear_skirt_duster'), p('wear_medals'), p('wear_sash', { color: 'crimson' }),
      p('wear_gunbelt_single', { color: 'leatherDark' }), ...both('wear_boot_tops_tall'),
    ],
  },
  {
    id: 'outfit_engineer', name: 'Locomotive engineer',
    body: { skin: 'skinDeep', shirt: 'chambray', trousers: 'denim', boots: 'leatherDark' },
    pieces: [
      p('wear_hat_engineer'), p('wear_hair_short', { color: 'hairJet', underHat: true }), p('wear_fh_chevron', { color: 'hairGrey' }),
      p('wear_face_goggles', { up: true }), p('wear_neckerchief', { color: 'navyWool' }), p('wear_suspenders', { color: 'denim' }),
      p('wear_belt_plain'), ...both('wear_gloves_gauntlet', { color: 'leather' }),
    ],
  },
];

const HAIR_SLOTS = new Set(['hair', 'face_hair']);

/** Dress the mannequin in an outfit. Seed 1 is the canonical look; other seeds vary skin and hair colour. */
export function dress(def: OutfitDef, seed = 1): { fig: Figure; triangles: number; pieces: { id: string; slot: unknown; attach: unknown; triangles: number }[] } {
  const rng = new Rng(seed * 7919 + 13);
  const vary = seed !== 1;
  const skin = vary ? rng.pick(SKIN_TONES) : col(def.body.skin, SKIN_TONES[1]!);
  const hairCol = vary ? rng.pick(HAIR_COLORS) : undefined;
  const built = def.pieces.map((ref) => {
    const entry = PIECE_BY_ID.get(ref.id);
    if (!entry) throw new Error(`outfit ${def.id}: unknown piece ${ref.id}`);
    const isHair = entry.tags?.some((t) => HAIR_SLOTS.has(t) || t === 'brows');
    const opts: WearOptions = { ...(ref.options ?? {}), skin, onFigure: false };
    if (hairCol !== undefined && isHair) opts.color = hairCol;
    return { ref, model: entry.build(opts, seed) };
  });
  const hairPiece = built.find((b) => HAIR_SLOTS.has(String(b.model.meta.slot)) && b.ref.options?.color !== undefined);
  const browCol = hairCol ?? (hairPiece ? col(hairPiece.ref.options!.color, 0x5a4636) : 0x5a4636);
  const replacesBrows = built.some((b) => Array.isArray(b.model.meta.replaces) && (b.model.meta.replaces as string[]).includes('brows'));
  const body: Body = { ...def.body, skin, brows: replacesBrows ? false : browCol };
  const fig = buildFigure(body);
  const pieces = built.map(({ ref, model }) => {
    attachTo(fig, model);
    return { id: ref.id, slot: model.meta.slot, attach: model.meta.attach, triangles: countTriangles(model.root) };
  });
  return { fig, triangles: countTriangles(fig.root), pieces };
}

export const outfitEntries: KitEntry<Record<string, never>>[] = OUTFITS.map((def) => ({
  id: def.id,
  name: `Outfit: ${def.name}`,
  category: 'demo/outfit',
  tags: ['wardrobe', 'outfit'],
  build(_options = {}, seed = 1): KitModel {
    const d = dress(def, seed);
    return figureModel(d.fig, def.id, {
      kind: 'outfit',
      body: def.body,
      pieces: def.pieces,
      piece_triangles: d.pieces,
      triangles: d.triangles,
      ...(def.note ? { note: def.note } : {}),
    });
  },
}));

export const lineup: KitEntry<{ spacing: number }> = {
  id: 'demo_wardrobe_lineup',
  name: 'Wardrobe lineup: every outfit',
  category: 'demo/wardrobe_lineup',
  tags: ['wardrobe', 'demo'],
  build(options = {}, seed = 1): KitModel {
    const gap = options.spacing ?? 0.95;
    const m = new ModelBuilder('demo_wardrobe_lineup');
    const labels = new PartBuilder();
    OUTFITS.forEach((def, i) => {
      const x = (i - (OUTFITS.length - 1) / 2) * -gap; // first outfit on the viewer's left in a front view
      const d = dress(def, seed);
      d.fig.root.position.set(x, 0, 0);
      m.add(d.fig.root);
      drawText(labels, def.name.replace(/[^A-Za-z .'-]/g, '').toUpperCase(), { height: 0.06, center: [x, 0.04, -0.45], color: 0x2a2420, maxWidth: gap * 0.95 });
    });
    m.add(labels.build('labels'));
    return m.finish({ kind: 'demo', outfits: OUTFITS.map((o) => o.id) });
  },
};
