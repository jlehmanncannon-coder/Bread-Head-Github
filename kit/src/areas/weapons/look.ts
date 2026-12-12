import { PAL, Rng, shade } from '../../core';
import { mix } from './geom';

/** Metal finishes. Matches finish_* in upgrades.json plus the extra looks the brief asks for. */
export type FinishId = 'blued' | 'case_hardened' | 'nickel' | 'brass' | 'gold' | 'blackened' | 'browned' | 'rusty' | 'parkerized_navy';
export type WoodId = 'walnut' | 'dark_walnut' | 'cherry' | 'maple' | 'oak' | 'army' | 'figured' | 'ebony' | 'navy_paint';
export type GripId = 'wood' | 'rosewood' | 'ivory' | 'pearl' | 'rubber' | 'stag' | 'wrapped' | 'checkered';
export type EngraveId = 'none' | 'scroll' | 'frontier' | 'gold_inlay' | 'crest' | 'nickname' | 'presentation';
export type BarrelId = 'standard' | 'short' | 'long' | 'octagon' | 'sawn' | 'hide36';
export type SightId = 'iron' | 'bead' | 'express' | 'tang' | 'globe' | 'scope_short' | 'scope_long' | 'bow_pin' | 'plunkett';
export type StockId = 'standard' | 'cheekpiece' | 'pad' | 'saddle' | 'cuff' | 'shoulder' | 'gavel';
export type WrapId = 'none' | 'rawhide' | 'leather' | 'silk' | 'bandana' | 'suede';

/** Everything a weapon build can be asked for. Every field is optional; the weapon's own spec fills the rest. */
export interface WeaponOptions {
  finish: FinishId;
  wood: WoodId;
  grip: GripId;
  gripShape: 'standard' | 'birdshead';
  engraving: EngraveId;
  /** Text for the nickname engraving. */
  nickname: string;
  barrel: BarrelId;
  choke: 'none' | 'full' | 'cylinder';
  sights: SightId;
  stock: StockId;
  wrap: WrapId;
  sling: boolean;
  magazine: 'standard' | 'extended';
  trigger: 'standard' | 'light' | 'set';
  hammer: 'standard' | 'fan' | 'tambourine';
  /** Revolver chambers override (the Seventh Chamber legendary makes it 7). */
  chambers: number;
  toggle: 'standard' | 'star';
  bolt: 'standard' | 'polished';
  lever: 'standard' | 'short' | 'big_loop';
  string: 'standard' | 'waxed';
  /** 1 = factory fresh, 0 = left in a creek since the war. Dulls, rusts and weathers everything. */
  condition: number;
  /** upgrades.json ids. Mapped onto the fields above; explicit fields win. */
  upgrades: string[];
  /** A named pose from meta.poses ('rest', 'cocked', 'open', 'loading') or per-part travel 0..1. */
  pose: string | Record<string, number>;
}

/** How each upgrades.json id shows on the model. Ids not listed are internal (rifling, action job) and invisible. */
export const UPGRADE_VISUALS: Record<string, Partial<WeaponOptions>> = {
  barrel_cut_down: { barrel: 'short' },
  barrel_long: { barrel: 'long' },
  barrel_octagon_heavy: { barrel: 'octagon' },
  barrel_sawn_shotgun: { barrel: 'sawn' },
  choke_full: { choke: 'full' },
  choke_cylinder: { choke: 'cylinder' },
  sight_fine_bead: { sights: 'bead' },
  sight_express_leaf: { sights: 'express' },
  sight_vernier_tang: { sights: 'tang' },
  sight_globe_target: { sights: 'globe' },
  scope_tube_4x: { sights: 'scope_short' },
  scope_tube_8x_fixed: { sights: 'scope_long' },
  sight_bow_pin: { sights: 'bow_pin' },
  stock_shoulder_pistol: { stock: 'shoulder' },
  stock_cheekpiece: { stock: 'cheekpiece' },
  stock_recoil_pad: { stock: 'pad' },
  stock_saddle_cut: { stock: 'saddle' },
  stock_shell_cuff: { stock: 'cuff' },
  grip_hard_rubber: { grip: 'rubber' },
  grip_birdshead: { gripShape: 'birdshead' },
  grip_stag: { grip: 'stag' },
  grip_ivory: { grip: 'ivory' },
  grip_mother_of_pearl: { grip: 'pearl' },
  grip_checkered_walnut: { grip: 'checkered' },
  grip_bow_leather: { wrap: 'suede' },
  action_light_trigger: { trigger: 'light' },
  action_short_stroke: { lever: 'short' },
  action_fan_hammer: { hammer: 'fan' },
  action_set_trigger: { trigger: 'set' },
  action_quick_bolt: { bolt: 'polished' },
  bow_waxed_string: { string: 'waxed' },
  mag_extended_tube: { magazine: 'extended' },
  finish_blued: { finish: 'blued' },
  finish_nickel: { finish: 'nickel' },
  finish_case_hardened: { finish: 'case_hardened' },
  finish_browned: { finish: 'browned' },
  finish_gold_wash: { finish: 'gold' },
  engrave_scroll: { engraving: 'scroll' },
  engrave_frontier_scene: { engraving: 'frontier' },
  engrave_gold_inlay: { engraving: 'gold_inlay' },
  engrave_family_crest: { engraving: 'crest' },
  engrave_nickname: { engraving: 'nickname' },
  wrap_rawhide: { wrap: 'rawhide' },
  wrap_leather_lace: { wrap: 'leather' },
  wrap_silk_ribbon: { wrap: 'silk' },
  wrap_lucky_bandana: { wrap: 'bandana' },
  legend_seventh_chamber: { chambers: 7 },
  legend_tambourine_hammer: { hammer: 'tambourine' },
  legend_star_iron_toggle: { toggle: 'star' },
  legend_convention_gavel: { stock: 'gavel' },
  legend_plunkett_form_7b: { sights: 'plunkett' },
  legend_hide_hunter_barrel: { barrel: 'hide36' },
};

export function resolveOptions(defaults: Partial<WeaponOptions>, options: Partial<WeaponOptions>): WeaponOptions {
  const fromUpgrades: Partial<WeaponOptions> = {};
  for (const id of options.upgrades ?? []) Object.assign(fromUpgrades, UPGRADE_VISUALS[id] ?? {});
  const base: WeaponOptions = {
    finish: 'blued', wood: 'walnut', grip: 'wood', gripShape: 'standard', engraving: 'none', nickname: 'CASH',
    barrel: 'standard', choke: 'none', sights: 'iron', stock: 'standard', wrap: 'none', sling: false,
    magazine: 'standard', trigger: 'standard', hammer: 'standard', chambers: 0, toggle: 'standard', bolt: 'standard',
    lever: 'standard', string: 'standard', condition: 1, upgrades: [], pose: 'rest',
  };
  const out = { ...base, ...defaults, ...fromUpgrades, ...stripUndefined(options) } as WeaponOptions;
  if (options.condition === undefined && out.finish === 'rusty' && defaults.condition === undefined) out.condition = 0.25;
  out.condition = Math.max(0, Math.min(1, out.condition));
  return out;
}

function stripUndefined<T extends object>(o: T): Partial<T> {
  const r: Partial<T> = {};
  for (const [k, v] of Object.entries(o)) if (v !== undefined) (r as Record<string, unknown>)[k] = v;
  return r;
}

// ---------------------------------------------------------------- colours

export const WOOD: Record<WoodId, number> = {
  walnut: 0x7a4a2a,
  dark_walnut: PAL.woodDark,
  cherry: PAL.woodRed,
  maple: PAL.woodHoney,
  oak: 0x9c7448,
  army: 0x6a4630,
  figured: 0x83462a,
  ebony: 0x3a2b24,
  navy_paint: PAL.paintNavy,
};

export const IVORY = 0xeee2c4;
export const PEARL = 0xe6e4ee;
export const RUBBER = 0x2e2b2a;
export const STAG = 0xcdb894;
export const RUBY = 0xa3122a;
export const BORE = 0x15161a;

interface FinishColors {
  barrel: number;
  frame: number;
  trim: number;
  mottle?: number[];
  /** Plating covers the brass furniture too. */
  plated?: boolean;
  line: number;
}

const CASE = [0x7e7f8a, 0x5b6d8f, 0xa0814f, 0x6d5f7a, 0x8d8f96, 0x9a7a5a];

export const FINISHES: Record<FinishId, FinishColors> = {
  blued: { barrel: PAL.gunBlue, frame: PAL.gunBlue, trim: shade(PAL.gunBlue, -0.25), line: 0xb9bec4 },
  case_hardened: { barrel: PAL.gunBlue, frame: 0x7e7f8a, trim: shade(PAL.gunBlue, -0.2), mottle: CASE, line: 0xd9dde0 },
  nickel: { barrel: PAL.nickel, frame: PAL.nickel, trim: shade(PAL.nickel, -0.15), plated: true, line: 0x5d6168 },
  brass: { barrel: PAL.gunBlue, frame: PAL.brass, trim: shade(PAL.gunBlue, -0.2), line: 0x6a5420 },
  gold: { barrel: PAL.gold, frame: PAL.gold, trim: shade(PAL.gold, -0.12), plated: true, line: 0x7a5418 },
  blackened: { barrel: PAL.ironDark, frame: 0x34363b, trim: 0x232428, line: 0x8a9099 },
  browned: { barrel: 0x5f4632, frame: 0x5a4434, trim: 0x3d2e22, line: 0xb08a5a },
  rusty: { barrel: 0x7a5a44, frame: 0x6e5444, trim: 0x4f3d30, line: 0xa0a4a8 },
  parkerized_navy: { barrel: 0x39424f, frame: PAL.paintNavy, trim: 0x2a3340, line: 0xd9a93a },
};

/**
 * Hands out colours for named roles, applying the finish, the woods and the condition. Every call
 * may return a slightly different colour (case-hardening mottle, rust spots, grain), deterministically.
 */
export class Paint {
  readonly f: FinishColors;
  readonly wear: number;
  private rng: Rng;
  readonly roles: Record<string, number>;

  constructor(finish: FinishId, wood: number, grip: number, furniture: 'match' | 'brass' | 'steel' | 'iron', condition: number, rng: Rng) {
    this.f = FINISHES[finish] ?? FINISHES.blued;
    this.wear = 1 - condition;
    this.rng = rng;
    const furn = this.f.plated ? this.f.frame : furniture === 'brass' ? PAL.brass : furniture === 'steel' ? PAL.steel : furniture === 'iron' ? PAL.iron : this.f.frame;
    this.roles = {
      barrel: this.f.barrel,
      frame: this.f.frame,
      trim: this.f.trim,
      furn,
      wood,
      woodDark: shade(wood, -0.3),
      grip,
      bore: BORE,
      steel: PAL.steel,
      brass: PAL.brass,
      gold: PAL.gold,
      leather: PAL.leather,
      leatherDark: PAL.leatherDark,
      rubber: RUBBER,
      line: this.f.line,
      bright: shade(this.f.barrel, 0.25),
      cloth: PAL.cloth,
      rope: PAL.rope,
    };
  }

  isMetal(role: string): boolean {
    return ['barrel', 'frame', 'trim', 'furn', 'steel', 'brass', 'gold', 'bright'].includes(role);
  }

  /** One colour for a role (or a raw hex), weathered. */
  c(role: string | number): number {
    if (typeof role === 'number') return role;
    let col = this.roles[role] ?? 0xff00ff;
    if (role === 'frame' && this.f.mottle) col = this.f.mottle[Math.floor(this.rng.next() * this.f.mottle.length)]!;
    const w = this.wear;
    if (this.isMetal(role)) {
      if (w > 0) {
        const isGold = col === PAL.gold || col === PAL.brass;
        col = mix(col, isGold ? 0x7d6a3a : 0x77716a, w * 0.45);
        if (this.rng.next() < w * 0.55) col = mix(col, PAL.rust, 0.45 + 0.45 * this.rng.next());
      }
    } else if (role === 'wood' || role === 'woodDark' || role === 'grip') {
      if (w > 0) {
        col = mix(col, PAL.woodWeathered, w * 0.4);
        if (this.rng.next() < w * 0.3) col = shade(col, -0.18);
      }
    } else if (role === 'leather' || role === 'leatherDark' || role === 'cloth' || role === 'rope') {
      if (w > 0) col = mix(col, 0x8a7a66, w * 0.4);
    }
    return col;
  }

  /** Six face colours for PartBuilder.box (mottle and rust vary per face). */
  faces(role: string | number): number[] {
    return [0, 1, 2, 3, 4, 5].map(() => this.c(role));
  }
}

export function gripColor(g: GripId, wood: number): number {
  switch (g) {
    case 'ivory': return IVORY;
    case 'pearl': return PEARL;
    case 'rubber': return RUBBER;
    case 'stag': return STAG;
    case 'rosewood': return 0x5a2a20;
    case 'wrapped': return PAL.leather;
    case 'checkered': return shade(wood, -0.15);
    default: return wood;
  }
}
