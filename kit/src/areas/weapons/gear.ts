import { ModelBuilder, PAL, PartBuilder, Rng, drawText, hashString, shade } from '../../core';
import type { KitEntry, KitModel, KitVariant, Vec3 } from '../../core';
import { AMMO, CALIBERS } from './data';
import type { CaliberData } from './data';
import { chain, curve, ring, seg, seg3, slab, tubeX, tubeY, tubeZ, washerZ } from './geom';
import type { YZ } from './geom';

/**
 * Ammunition and gun gear: category weapon/gear, ids gear_*. Small hand-held items follow the
 * weapon convention (origin where the hand holds it, business end toward -Z, +Y up).
 * Cartridges and shells: origin at the case head, bullet toward -Z.
 */
export interface GearOptions {
  caliberId: string;
  family: string;
  head: string;
  open: number;
  condition: number;
}

type GearBuild = (o: Partial<GearOptions>, rng: Rng, m: ModelBuilder, b: PartBuilder) => Record<string, unknown> | void;

function gear(id: string, name: string, build: GearBuild, variants?: KitVariant<GearOptions>[], tags?: string[]): KitEntry<GearOptions> {
  return {
    id: `gear_${id}`,
    name,
    category: 'weapon/gear',
    tags,
    variants,
    build(options = {}, seed = 1) {
      const rng = new Rng((seed * 2654435761) ^ hashString(id));
      const m = new ModelBuilder(`gear_${id}`);
      const b = new PartBuilder();
      const meta = build(options, rng, m, b) ?? {};
      m.add(b.build('body'));
      const motion: Record<string, unknown> = (meta as { part_motion?: Record<string, unknown> }).part_motion ?? {};
      return m.finish({ gear_id: id, hand_held: true, ...meta, part_motion: motion }) as KitModel;
    },
  };
}

// ---------------------------------------------------------------- calibre families (from ammo.json)

export type Family = 'pistol' | 'rimfire' | 'rimfire_small' | 'rifle' | 'smokeless' | 'express' | 'paper' | 'shotgun' | 'flare' | 'net';

/** Which cartridge family a calibre belongs to. New calibres in the data fall into one by their numbers. */
export function familyOfCaliber(c: CaliberData): Family | null {
  const id = c.id;
  if (id === 'arrow' || id === 'thrown') return null;
  if (id.startsWith('flare')) return 'flare';
  if (id.startsWith('net')) return 'net';
  if (/^g\d/.test(id) || c.name.toLowerCase().includes('gauge')) return 'shotgun';
  if (id.includes('hex')) return 'paper';
  if (c.propellant === 'smokeless') return 'smokeless';
  if (c.bullet_diameter_m < 0.007) return 'rimfire_small';
  if (c.name.toLowerCase().includes('rimfire') || id.includes('rimfire') || id.includes('henry')) return 'rimfire';
  if (c.bullet_diameter_m > 0.014) return 'express';
  if (/_(40|70|110|90)$/.test(id)) return 'rifle';
  return 'pistol';
}

const SHORT: Record<string, string> = {
  c45_colt: '.45 C', c45_sw: '.45 S', c44_40: '44-40', c44_henry: '.44 R', c41_long_colt: '.41 L', c38_long_colt: '.38 L',
  c38_rimfire: '.38 R', c41_rimfire: '.41 R', c44_duquesne: '.44 D', c7_65_ostrander: '7.65', c56_50: '56-50', c45_70: '45-70',
  c50_70: '50-70', c45_110: '45110', c44_90: '44-90', c451_hex: '.451', c30_40: '30-40', c577_bpe: '.577', c22_rimfire: '.22',
  g12: '12 GA', g10: '10 GA', g20_duquesne: '20 GA', flare_1in: 'FLARE', net_charge: 'NETS',
};
export const shortLabel = (c: CaliberData) => SHORT[c.id] ?? c.name.split(' ')[0]!.toUpperCase().slice(0, 5);

const CARTRIDGE_CALS = CALIBERS.filter((c) => familyOfCaliber(c) !== null);
const familyCals = (f: Family) => CARTRIDGE_CALS.filter((c) => familyOfCaliber(c) === f);
const calById = (id?: string) => CALIBERS.find((c) => c.id === id);

/** A loose round. The 15% toy thickening applies to diameter only. */
function round(b: PartBuilder, f: Family, d: number, spent: boolean): number {
  const T = 1.15;
  const r = (d / 2) * T;
  const caseCol = f === 'rimfire' || f === 'rimfire_small' ? PAL.copper : PAL.brass;
  let len = 0;
  if (f === 'shotgun' || f === 'flare' || f === 'net') {
    const rr = r * 1.06;
    const L = f === 'net' ? 0.09 : f === 'flare' ? 0.07 : 0.064;
    const paper = f === 'flare' ? PAL.signRed : f === 'net' ? PAL.paintNavy : shade(PAL.paintRed, -0.05);
    tubeZ(b, rr * 1.08, 0, -0.004, 0, 0, 8, PAL.brass, { cap0: shade(PAL.brass, -0.2) });
    tubeZ(b, rr, -0.004, -0.017, 0, 0, 8, PAL.brass, { cap0: null, cap1: null });
    tubeZ(b, rr, -0.017, -L, 0, 0, 8, paper, { cap0: null, cap1: spent ? PAL.ink : f === 'flare' ? 0xf2d27a : PAL.paintCream });
    len = L;
  } else if (f === 'paper') {
    tubeZ(b, r * 1.25, 0, -0.05, 0, 0, 6, PAL.paintCream, { cap0: PAL.paintCream });
    tubeZ(b, r, -0.05, -0.075, 0, 0, 6, PAL.stoneGrey, { r1: r * 0.5, cap0: null, cap1: PAL.stoneGrey });
    len = 0.075;
  } else {
    const caseL = f === 'rifle' ? 0.055 : f === 'express' ? 0.07 : f === 'smokeless' ? 0.055 : f === 'rimfire_small' ? 0.015 : f === 'rimfire' ? 0.026 : 0.031;
    const neck = f === 'smokeless' || f === 'express' ? 0.8 : 1;
    const body = f === 'smokeless' ? r * 1.35 : r;
    tubeZ(b, body * 1.08, 0, -0.0015, 0, 0, 8, caseCol, { cap0: shade(caseCol, -0.2) });
    tubeZ(b, body, -0.0015, -caseL * (neck < 1 ? 0.75 : 1), 0, 0, 8, caseCol, { cap0: null, cap1: neck < 1 ? null : spent ? PAL.ink : undefined, r1: body });
    if (neck < 1) tubeZ(b, body, -caseL * 0.75, -caseL, 0, 0, 8, caseCol, { r1: r, cap0: null, cap1: spent ? PAL.ink : undefined });
    if (spent) {
      len = caseL;
    } else {
      const bulletL = f === 'rimfire_small' ? 0.008 : f === 'rifle' ? 0.025 : 0.016;
      const lead = f === 'smokeless' ? PAL.copper : PAL.stoneGrey;
      tubeZ(b, r, -caseL, -caseL - bulletL * 0.6, 0, 0, 8, lead, { cap0: null });
      tubeZ(b, r, -caseL - bulletL * 0.6, -caseL - bulletL, 0, 0, 8, lead, { r1: f === 'express' ? r * 0.7 : r * 0.35, cap0: null, cap1: f === 'express' ? PAL.ink : undefined });
      len = caseL + bulletL;
    }
  }
  return len;
}

const famVariants = (f: Family): KitVariant<GearOptions>[] => familyCals(f).slice(1).map((c) => ({ id: c.id, name: c.name, options: { caliberId: c.id } }));

function cartridgeEntry(f: Family, name: string): KitEntry<GearOptions> {
  const id = f === 'shotgun' || f === 'flare' || f === 'net' ? `shell_${f}` : `cartridge_${f}`;
  return gear(id, name, (o, _r, m, b) => {
    const cal = calById(o.caliberId) ?? familyCals(f)[0];
    const d = cal?.bullet_diameter_m ?? 0.011;
    const len = round(b, f, d, false);
    m.anchor('tip', [0, 0, -len]);
    m.anchor('head', [0, 0, 0]);
    return { caliber_id: cal?.id ?? null, family: f, length_m: len };
  }, famVariants(f));
}

// ---------------------------------------------------------------- the entries

const FAMILY_NAMES: [Family, string][] = [
  ['pistol', 'Cartridge, revolver (lead, black powder)'],
  ['rimfire', 'Cartridge, rimfire (copper case)'],
  ['rimfire_small', 'Cartridge, .22 rimfire'],
  ['rifle', 'Cartridge, long rifle (straight brass)'],
  ['smokeless', 'Cartridge, smokeless (jacketed, bottleneck)'],
  ['express', 'Cartridge, express (hollow point)'],
  ['paper', 'Paper cartridge and hexagonal bolt'],
  ['shotgun', 'Shotgun shell (paper and brass)'],
  ['flare', 'Signal flare shell'],
  ['net', 'Parcel charge (net canister)'],
];

const FAMILIES_PRESENT = FAMILY_NAMES.filter(([f]) => familyCals(f).length > 0);

const BOX_COLOURS: Record<Family, number> = {
  pistol: PAL.paintRed, rimfire: PAL.paintMustard, rimfire_small: PAL.paintTeal, rifle: PAL.paintGreen, smokeless: PAL.paintBlue,
  express: PAL.paintPlum, paper: PAL.canvas, shotgun: PAL.paintNavy, flare: PAL.signRed, net: PAL.paintNavy,
};

const ARROW_HEADS = AMMO.filter((a) => a.caliber_id === 'arrow').map((a) => a.variant ?? a.id.replace('arrow_', ''));

export const gearEntries: KitEntry<GearOptions>[] = [
  ...FAMILIES_PRESENT.map(([f, n]) => cartridgeEntry(f, n)),

  gear('spent_case', 'Spent case', (o, _r, m, b) => {
    const f = (o.family as Family) ?? 'pistol';
    const cal = familyCals(f)[0];
    const len = round(b, f, cal?.bullet_diameter_m ?? 0.011, true);
    m.anchor('mouth', [0, 0, -len]);
    return { family: f };
  }, FAMILIES_PRESENT.filter(([f]) => f !== 'pistol' && f !== 'net' && f !== 'paper').map(([f, n]) => ({ id: f, name: n, options: { family: f } }))),

  gear('ammo_box', 'Ammunition box (lettered per calibre)', (o, _r, m, b) => {
    const cal = calById(o.caliberId) ?? CARTRIDGE_CALS[0]!;
    const f = familyOfCaliber(cal) ?? 'pistol';
    const big = f === 'shotgun' || f === 'rifle' || f === 'express';
    const [w, h, d] = big ? [0.13, 0.065, 0.09] : [0.1, 0.045, 0.07];
    const col = BOX_COLOURS[f];
    b.box([w, h, d], [0, h / 2, 0], col);
    b.box([w + 0.004, h * 0.32, d + 0.004], [0, h - h * 0.16, 0], shade(col, -0.18));
    b.box([w * 0.8, h * 0.42, 0.002], [0, h * 0.36, -d / 2 - 0.001], PAL.paintCream);
    drawText(b, shortLabel(cal), { height: h * 0.26, center: [0, h * 0.36, -d / 2 - 0.0025], color: PAL.ink, maxWidth: w * 0.74 });
    m.anchor('lid', [0, h, 0]);
    return { caliber_id: cal.id, rounds: big ? 20 : 50 };
  }, CARTRIDGE_CALS.slice(1).map((c) => ({ id: c.id, name: `${c.name} box`, options: { caliberId: c.id } }))),

  gear('cartridge_belt_strip', 'Cartridge loop strip', (_o, _r, m, b) => {
    const n = 8, pitch = 0.024;
    b.box([n * pitch + 0.02, 0.045, 0.005], [0, 0, 0], PAL.leather);
    b.box([n * pitch + 0.02, 0.03, 0.004], [0, -0.002, -0.0045], PAL.leatherDark);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * pitch;
      b.box([0.013, 0.052, 0.012], [x, 0.008, -0.007], PAL.brass, { faceColors: [undefined, undefined, PAL.stoneGrey] });
    }
    m.anchor('loop_0', [-(n - 1) / 2 * pitch, 0.05, -0.007]);
    return { loops: n };
  }),

  gear('cleaning_kit', 'Cleaning kit', (o, _r, m, b) => {
    const W = 0.32, D = 0.12, H = 0.05;
    b.box([W, 0.01, D], [0, 0.005, 0], PAL.woodHoney);
    for (const s of [1, -1]) b.box([W, H, 0.01], [0, H / 2, s * (D / 2 - 0.005)], PAL.woodWarm);
    for (const s of [1, -1]) b.box([0.01, H, D], [s * (W / 2 - 0.005), H / 2, 0], PAL.woodWarm);
    b.box([W - 0.04, 0.008, 0.012], [0, 0.016, -0.03], PAL.steel);
    b.box([0.03, 0.016, 0.016], [W / 2 - 0.05, 0.02, -0.03], PAL.leatherDark);
    b.box([0.07, 0.02, 0.05], [-0.08, 0.02, 0.02], PAL.paintWhite);
    tubeY(b, 0.014, 0.01, 0.06, 0.08, 0.025, 6, PAL.tin);
    const lp: Vec3 = [0, H, D / 2];
    const lid = new PartBuilder();
    lid.box([W, 0.012, D], [0, 0.006, -D / 2], PAL.woodWarm);
    const part = m.part('lid', lid.build('lid'), lp);
    part.rotation.x = (o.open ?? 1) * 1.9;
    m.anchor('rod', [0, 0.02, -0.03]);
    return { part_motion: { lid: { type: 'rotate', axis: 'x', rest: 0, limit: 1.9, at_limit: 'open', pivot: lp } } };
  }),

  gear('oil_bottle', 'Gun oil', (_o, _r, m, b) => {
    tubeY(b, 0.024, 0, 0.07, 0, 0, 8, PAL.tin, { r1: 0.024 });
    tubeY(b, 0.024, 0.07, 0.085, 0, 0, 8, PAL.tin, { r1: 0.009 });
    seg3(b, [0, 0.085, 0], [0, 0.13, -0.03], 0.005, 0.005, PAL.brass);
    b.box([0.035, 0.03, 0.002], [0, 0.038, -0.0245], PAL.paintRed);
    drawText(b, 'OIL', { height: 0.012, center: [0, 0.038, -0.0262], color: PAL.paintCream, maxWidth: 0.03 });
    m.anchor('spout', [0, 0.13, -0.03]);
    return { uses: 5 };
  }),

  gear('powder_flask', 'Powder flask', (_o, _r, m, b) => {
    slab(b, [[0, 0.0], [0.03, 0.045], [0.09, 0.05], [0.13, 0.03], [0.15, 0.0], [0.13, -0.03], [0.09, -0.05], [0.03, -0.045]].map(([y, z]) => [y! - 0.08, z!] as YZ), 0.02, PAL.copper, { rim: shade(PAL.copper, -0.15) });
    tubeY(b, 0.009, 0.07, 0.11, 0, 0, 6, PAL.brass);
    b.box([0.012, 0.01, 0.02], [0, 0.09, 0.012], PAL.brass);
    chain(b, curve([0.06, 0.04], [0.14, 0.0], [0.06, -0.04], 3), 0.004, 0.004, PAL.rope);
    m.anchor('spout', [0, 0.11, 0]);
  }),

  gear('scope_case', 'Scope in its case', (o, _r, m, b) => {
    const L = 0.62;
    b.box([0.07, 0.04, L], [0, 0.02, 0], PAL.woodRed);
    b.box([0.05, 0.004, L - 0.02], [0, 0.041, 0], PAL.velvet);
    tubeZ(b, 0.011, -L / 2 + 0.07, L / 2 - 0.07, 0, 0.055, 8, PAL.brass);
    tubeZ(b, 0.015, L / 2 - 0.02, L / 2 - 0.07, 0, 0.055, 8, shade(PAL.brass, -0.15), { cap0: PAL.glassDark });
    tubeZ(b, 0.014, -L / 2 + 0.07, -L / 2 + 0.02, 0, 0.055, 8, shade(PAL.brass, -0.15), { cap1: PAL.glass });
    const lp: Vec3 = [0.036, 0.04, 0];
    const lid = new PartBuilder();
    lid.box([0.072, 0.03, L], [-0.036, 0.015, 0], PAL.woodRed);
    lid.box([0.05, 0.002, L - 0.04], [-0.036, -0.0005, 0], PAL.velvet);
    const part = m.part('lid', lid.build('lid'), lp);
    part.rotation.z = -(o.open ?? 1) * 1.8;
    m.anchor('scope', [0, 0.055, 0]);
    return { part_motion: { lid: { type: 'rotate', axis: 'z', rest: 0, limit: -1.8, at_limit: 'open', pivot: [0.036, 0.04, 0] } } };
  }),

  gear('saddle_scabbard', 'Saddle scabbard', (_o, _r, m, b) => {
    // tapered leather sleeve, open end up and back, toe forward-down; straps to hang it from the saddle
    slab(b, [[0.06, 0.38], [0.06, 0.3], [0.03, -0.5], [-0.0, -0.56], [-0.03, -0.5], [-0.06, 0.3], [-0.065, 0.38]], 0.028, PAL.leather, { rim: PAL.leatherDark });
    b.box([0.062, 0.03, 0.08], [0, 0.07, 0.4], PAL.leatherDark);
    for (const z of [0.15, -0.2]) b.box([0.064, 0.14, 0.02], [0, 0.0, z], PAL.leatherDark);
    tubeZ(b, 0.03, 0.42, 0.4, 0, 0.0, 6, PAL.ink, { cap0: null });
    m.anchor('mouth', [0, 0.0, 0.42]);
    m.anchor('strap_front', [0, 0.07, -0.2]);
    m.anchor('strap_rear', [0, 0.07, 0.15]);
    return { holds: 'long gun up to 1.3 m' };
  }),

  gear('bow_quiver', 'Bow quiver with arrows', (_o, rng, m, b) => {
    tubeY(b, 0.045, -0.3, 0.25, 0, 0, 8, PAL.leather, { r1: 0.05, cap1: PAL.ink });
    tubeY(b, 0.052, 0.2, 0.22, 0, 0, 8, PAL.leatherDark, { cap0: null, cap1: null });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const x = Math.cos(a) * 0.022, z = Math.sin(a) * 0.022;
      const top = 0.36 + rng.range(-0.01, 0.01);
      b.box([0.006, top - 0.25, 0.006], [x, (top + 0.25) / 2, z], PAL.woodPale);
      b.box([0.002, 0.07, 0.024], [x, top - 0.035, z], i % 2 ? PAL.paintWhite : PAL.signRed);
    }
    m.anchor('strap_top', [0, 0.22, 0.05]);
    m.anchor('arrow_draw', [0, 0.36, 0]);
    return { arrows: 4 };
  }),

  gear('arrow', 'Arrow', (o, _r, m, b) => {
    const head = o.head ?? ARROW_HEADS[0] ?? 'broadhead';
    const L = 0.72;
    tubeZ(b, 0.0042, 0.04, -L + 0.06, 0, 0, 5, PAL.woodPale, { cap0: null, cap1: null });
    b.box([0.003, 0.016, 0.09], [0, 0.009, 0.0], PAL.signRed);
    b.box([0.016, 0.003, 0.09], [0, -0.004, 0.0], PAL.paintWhite);
    b.box([0.006, 0.006, 0.012], [0, 0, 0.045], PAL.ink);
    const tip = -L + 0.06;
    if (head === 'blunt') tubeZ(b, 0.012, tip, tip - 0.03, 0, 0, 6, 0x5a4a3a);
    else if (head === 'fire') { tubeZ(b, 0.013, tip + 0.02, tip - 0.04, 0, 0, 6, PAL.cloth); b.box([0.016, 0.02, 0.02], [0, 0.012, tip - 0.02], 0xe8892f); }
    else if (head === 'whistler') tubeZ(b, 0.009, tip, tip - 0.04, 0, 0, 6, 0xe6d9b8, { r1: 0.004 });
    else slab(b, [[0, tip], [0.016, tip - 0.012], [0, tip - 0.05], [-0.016, tip - 0.012]], 0.0015, PAL.steel);
    m.anchor('nock', [0, 0, 0.05]);
    m.anchor('tip', [0, 0, tip - 0.04]);
    return { head, length_m: L };
  }, ARROW_HEADS.slice(1).map((h) => ({ id: h, name: `${h} head`, options: { head: h } }))),

  gear('dynamite_stick', 'Dynamite stick', (_o, _r, m, b) => {
    tubeZ(b, 0.0145, 0.1, -0.1, 0, 0, 8, PAL.signRed, { cap0: 0xd9c9a0, cap1: 0xd9c9a0 });
    b.box([0.0296, 0.0296, 0.05], [0, 0, 0], PAL.paintCream, { faceColors: [undefined, undefined, undefined, undefined, PAL.signRed, PAL.signRed] });
    seg(b, [0, -0.1], [0.012, -0.13], 0.004, 0.004, 0x3a3328);
    seg(b, [0.012, -0.13], [0.008, -0.155], 0.004, 0.004, 0x3a3328);
    m.anchor('fuse', [0, 0.008, -0.157]);
    return { fuse_s: 3.5 };
  }),

  gear('dynamite_bundle', 'Dynamite bundle', (_o, _r, m, b) => {
    const r = 0.0145;
    const pos: [number, number][] = [[-r, -r * 0.9], [r, -r * 0.9], [0, r * 0.85]];
    for (const [x, y] of pos) tubeZ(b, r, 0.1, -0.1, x, y, 6, PAL.signRed, { cap0: 0xd9c9a0, cap1: 0xd9c9a0 });
    for (const z of [0.05, -0.05]) b.box([0.064, 0.06, 0.012], [0, -0.002, z], PAL.rope);
    seg(b, [r * 0.85, -0.1], [0.03, -0.13], 0.004, 0.004, 0x3a3328);
    seg(b, [0.03, -0.13], [0.025, -0.16], 0.004, 0.004, 0x3a3328);
    m.anchor('fuse', [0, 0.025, -0.162]);
    return { sticks: 3, fuse_s: 4.5 };
  }),

  gear('fire_bottle', 'Fire bottle', (_o, _r, m, b) => {
    tubeY(b, 0.034, -0.1, 0.06, 0, 0, 8, 0x5f7a4a, { cap0: 0x4a6038 });
    tubeY(b, 0.034, 0.06, 0.09, 0, 0, 8, 0x5f7a4a, { r1: 0.012, cap0: null });
    tubeY(b, 0.012, 0.09, 0.12, 0, 0, 6, 0x5f7a4a, { cap0: null });
    b.box([0.024, 0.06, 0.016], [0.004, 0.14, 0], PAL.cloth, { rot: [0.2, 0.4, 0.25] });
    b.box([0.04, 0.05, 0.002], [0, -0.02, -0.0345], PAL.paintCream);
    m.anchor('wick', [0.008, 0.17, 0]);
  }),

  gear('throwing_knife', 'Throwing knives on a strap', (_o, _r, m, b) => {
    b.box([0.11, 0.004, 0.26], [0, -0.003, 0.0], PAL.leather);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.034;
      // lying flat on the strap: profile drawn upright, then rolled onto its side
      b.push([x, 0.003, 0], [0, 0, Math.PI / 2]);
      slab(b, [[0, -0.02], [0.01, -0.04], [0.009, -0.12], [0, -0.15], [-0.009, -0.12], [-0.01, -0.04]], 0.0016, shade(PAL.steel, 0.15));
      b.pop();
      b.box([0.012, 0.006, 0.1], [x, 0.004, 0.03], PAL.rope);
    }
    m.anchor('knife_0', [-0.034, 0.003, 0.0]);
    return { knives: 3 };
  }),

  gear('hatchet', 'Camp hatchet', (_o, _r, m, b) => {
    tubeZ(b, 0.011, 0.07, -0.26, 0, 0, 6, PAL.woodHoney, { sy: 1.3 });
    b.box([0.024, 0.07, 0.04], [0, 0.012, -0.24], PAL.iron);
    slab(b, [[-0.02, -0.22], [-0.02, -0.26], [-0.08, -0.29], [-0.085, -0.2], [-0.06, -0.21]], 0.005, PAL.steel, { rim: shade(PAL.steel, 0.25) });
    m.anchor('edge', [0, -0.085, -0.245]);
  }),

  gear('bolas', 'Bolas', (_o, _r, m, b) => {
    const pts: Vec3[] = [[0, 0, -0.35], [0.28, -0.05, 0.18], [-0.28, -0.08, 0.16]];
    for (const p of pts) {
      seg3(b, [0, 0.02, 0], p, 0.006, 0.006, PAL.rope);
      tubeY(b, 0.03, p[1] - 0.03, p[1] + 0.03, p[0], p[2], 6, PAL.leather, { r1: 0.03 });
    }
    b.box([0.02, 0.02, 0.02], [0, 0.02, 0], PAL.leatherDark);
    m.anchor('knot', [0, 0.02, 0]);
  }),

  gear('lasso_coiled', 'Lasso, coiled', (_o, rng, m, b) => {
    for (let i = 0; i < 2; i++) washerZ(b, 0, 0, i * 0.02 - 0.01, 0.16 + i * 0.01, 0.02, 8, shade(PAL.rope, rng.range(-0.06, 0.04)));
    b.box([0.03, 0.03, 0.06], [0, 0.17, 0], shade(PAL.rope, -0.25));
    m.anchor('hand', [0, 0.16, 0]);
    m.anchor('honda', [0, 0.17, 0]);
    return { rope_length_m: 12 };
  }),

  gear('lasso_loop', 'Lasso, thrown loop', (_o, _r, m, b) => {
    ring(b, [0, 0, -1.5], [1, 0, 0], [0, 0.25, 0.97], 0.45, 10, 0.014, PAL.rope);
    seg3(b, [0, 0, 0], [0, 0.11, -1.06], 0.014, 0.014, PAL.rope);
    b.box([0.03, 0.03, 0.04], [0, 0.11, -1.06], shade(PAL.rope, -0.25));
    m.anchor('honda', [0, 0.11, -1.06]);
    m.anchor('loop_center', [0, 0, -1.5]);
    m.anchor('rope_end', [0, 0, 0]);
    return { loop_diameter_m: 0.9 };
  }),

  gear('spyglass', 'Spyglass', (o, _r, m, b) => {
    tubeZ(b, 0.022, 0.0, -0.2, 0, 0, 8, PAL.leather, { cap1: PAL.glass });
    for (const z of [-0.002, -0.198]) tubeZ(b, 0.024, z + 0.01, z - 0.01, 0, 0, 8, PAL.brass, { cap0: null, cap1: null });
    const dp: Vec3 = [0, 0, 0];
    const dt = new PartBuilder();
    tubeZ(dt, 0.018, -0.03, 0.12, 0, 0, 8, PAL.brass, { cap1: PAL.glassDark });
    tubeZ(dt, 0.014, 0.12, 0.2, 0, 0, 8, shade(PAL.brass, 0.1), { cap1: PAL.glassDark });
    const part = m.part('draw_tube', dt.build('draw_tube'), dp);
    const ext = o.open ?? 1;
    part.position.z = 0.0 - 0.1 * (1 - ext);
    m.anchor('eyepiece', [0, 0, 0.2]);
    m.anchor('objective', [0, 0, -0.2]);
    return { magnification: 6, part_motion: { draw_tube: { type: 'slide', axis: 'z', rest: -0.1, limit: 0, at_limit: 'extended', pivot: dp } } };
  }),

  gear('field_glasses', 'Field glasses', (_o, _r, m, b) => {
    for (const s of [1, -1]) {
      tubeZ(b, 0.024, 0.03, -0.07, s * 0.036, 0, 8, PAL.leatherDark, { cap1: PAL.glass });
      tubeZ(b, 0.017, 0.06, 0.03, s * 0.032, 0.004, 8, PAL.brass, { cap1: PAL.glassDark, cap0: null });
    }
    b.box([0.05, 0.014, 0.03], [0, 0.012, 0.01], PAL.brass);
    tubeX(b, 0.008, -0.008, 0.008, 0.024, 0.03, 6, PAL.brass);
    m.anchor('eyepiece', [0, 0, 0.06]);
    m.anchor('strap', [0, 0.02, 0]);
  }),

  gear('net_launcher', 'Plunkett field net launcher', (_o, _r, m, b) => {
    // a pistol-gripped blunderbuss for nets: bell muzzle stuffed with folded net
    tubeZ(b, 0.024, 0.0, -0.22, 0, 0.06, 8, PAL.paintNavy, { cap0: PAL.brass, cap1: null });
    tubeZ(b, 0.026, -0.22, -0.3, 0, 0.06, 8, PAL.brass, { r1: 0.05, cap0: null, cap1: null });
    tubeZ(b, 0.044, -0.29, -0.31, 0, 0.06, 6, 0xb8a27a, { r1: 0.02, cap0: null });
    slab(b, [[0.045, 0.0], [0.045, 0.03], [-0.06, 0.07], [-0.075, 0.05], [0.02, -0.01]], 0.016, PAL.woodDark);
    b.box([0.008, 0.03, 0.006], [0, 0.03, -0.02], PAL.brass);
    m.anchor('muzzle', [0, 0.06, -0.31]);
    m.anchor('aim', [0, 0.09, 0.01]);
    return { fires: 'net_charge', nonlethal: true };
  }),

  gear('folded_net', 'Folded net', (_o, _r, m, b) => {
    b.box([0.3, 0.12, 0.22], [0, 0.06, 0], 0xb8a27a);
    for (let i = -1; i <= 1; i++) {
      b.box([0.004, 0.122, 0.222], [i * 0.09, 0.06, 0], shade(0xb8a27a, -0.3));
      b.box([0.302, 0.122, 0.004], [0, 0.06, i * 0.065], shade(0xb8a27a, -0.3));
    }
    for (const x of [-0.14, 0.14]) b.box([0.02, 0.02, 0.02], [x, 0.0, 0.1], PAL.iron);
    m.anchor('grab', [0, 0.12, 0]);
  }),

  gear('catch_pole', 'Catch-pole', (_o, _r, m, b) => {
    tubeZ(b, 0.016, 0.2, -1.6, 0, 0, 6, PAL.woodHoney, { r1: 0.013 });
    b.box([0.04, 0.04, 0.06], [0, 0, -1.62], PAL.brass);
    ring(b, [0, -0.13, -1.66], [1, 0, 0], [0, 1, 0], 0.13, 8, 0.012, PAL.rope);
    seg3(b, [0, 0, -1.6], [0, 0, 0.1], 0.008, 0.008, PAL.rope);
    m.anchor('noose', [0, -0.13, -1.66]);
    m.anchor('support_hand', [0, 0, -0.5]);
    return { reach_m: 1.8 };
  }),

  gear('sleeping_draught', 'Sleeping draught and cloth', (_o, _r, m, b) => {
    tubeY(b, 0.025, 0, 0.08, 0, 0, 8, 0x5a3a20, { cap0: 0x4a2e18 });
    tubeY(b, 0.025, 0.08, 0.1, 0, 0, 8, 0x5a3a20, { r1: 0.009, cap0: null });
    tubeY(b, 0.01, 0.1, 0.125, 0, 0, 6, PAL.woodPale);
    b.box([0.036, 0.04, 0.002], [0, 0.045, -0.026], PAL.paintCream);
    drawText(b, 'ZZZ', { height: 0.014, center: [0, 0.045, -0.0275], color: PAL.ink, maxWidth: 0.03 });
    b.box([0.12, 0.01, 0.09], [0.1, 0.005, 0.02], PAL.paintWhite, { rot: [0, 0.3, 0] });
    b.box([0.06, 0.006, 0.05], [0.09, 0.013, 0.01], PAL.paintWhite, { rot: [0, 0.6, 0] });
    m.anchor('cork', [0, 0.125, 0]);
    m.anchor('cloth', [0.1, 0.012, 0.02]);
  }),

  gear('butterfly_net', 'Butterfly net (dignified size)', (_o, _r, m, b) => {
    tubeZ(b, 0.014, 0.25, -1.4, 0, 0, 6, PAL.woodPale);
    tubeY(b, 0.355, -0.012, 0.012, 0, -1.75, 10, PAL.brass, { cap0: null, cap1: null });
    tubeY(b, 0.34, -0.55, -0.02, 0, -1.75, 8, PAL.paintWhite, { r1: 0.33, cap0: null, cap1: null });
    tubeY(b, 0.02, -0.75, -0.55, 0, -1.75, 8, PAL.paintWhite, { r1: 0.34, cap1: null });
    b.box([0.03, 0.03, 0.04], [0, 0, -1.4], PAL.brass);
    m.anchor('hoop', [0, 0, -1.75]);
    m.anchor('support_hand', [0, 0, -0.6]);
    return { hoop_diameter_m: 0.7, dignity: 'considerable' };
  }),

  gear('speaking_trumpet', 'Speaking trumpet', (_o, _r, m, b) => {
    tubeZ(b, 0.012, 0.06, 0.0, 0, 0, 8, PAL.brass, { cap0: PAL.ink });
    tubeZ(b, 0.014, 0.0, -0.42, 0, 0, 8, PAL.brass, { r1: 0.11, cap0: null, cap1: null });
    tubeZ(b, 0.112, -0.42, -0.44, 0, 0, 8, shade(PAL.brass, -0.15), { cap0: null, cap1: null });
    seg3(b, [0, -0.02, -0.06], [0, -0.07, -0.12], 0.012, 0.012, PAL.brass);
    seg3(b, [0, -0.07, -0.12], [0, -0.07, -0.2], 0.012, 0.012, PAL.woodDark);
    seg3(b, [0, -0.07, -0.2], [0, -0.05, -0.24], 0.012, 0.012, PAL.brass);
    m.anchor('mouthpiece', [0, 0, 0.06]);
    m.anchor('bell', [0, 0, -0.44]);
    m.anchor('grip', [0, -0.07, -0.16]);
    return { loudness: 'municipal' };
  }),
];

