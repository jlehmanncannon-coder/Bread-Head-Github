import { ModelBuilder, PAL, PartBuilder, SURF, SURFACE_LIST, drawText, shade } from '../../core';
import type { KitArea, KitEntry, SurfaceName } from '../../core';

/**
 * Material test sheet for the kit surface material (core/material.ts).
 *   materials/classes: one entry per surface class, three 2 m cubes in three colours.
 *   materials/samples: small set pieces (plank wall with door, brick wall with window, shingled
 *   roof, barrel, revolver-sized block, strip of cloth, a saloon front).
 * Run: node scripts/shots.cjs --area materials [--each]
 */

/** Three representative colours per class; classes with no palette family use an explicit override. */
const SWATCHES: Record<SurfaceName, { colors: number[]; explicit?: boolean }> = {
  none: { colors: [PAL.paintCream, PAL.paintRed, PAL.paintBlue] },
  timber: { colors: [PAL.woodPale, PAL.woodWarm, PAL.woodWeathered] },
  paint: { colors: [PAL.paintCream, PAL.paintBarn, PAL.paintTeal] },
  wood: { colors: [PAL.woodHoney, PAL.woodRed, PAL.woodDark], explicit: true },
  brick: { colors: [PAL.brickRed, PAL.brickBrown, PAL.brickYellow] },
  stone: { colors: [PAL.stoneLight, PAL.stoneGrey, shade(PAL.stoneLight, -0.1)] },
  rubble: { colors: [PAL.stoneDark, shade(PAL.stoneDark, 0.2), 0x7a7266] },
  adobe: { colors: [PAL.adobe, shade(PAL.adobe, -0.12), shade(PAL.adobe, 0.12)] },
  plaster: { colors: [PAL.plaster, shade(PAL.plaster, -0.1), 0xd9c8a6] },
  shingle: { colors: [PAL.shingle, PAL.shingleRed, shade(PAL.shingle, 0.2)] },
  slate: { colors: [PAL.slate, shade(PAL.slate, 0.15), 0x4f4b47] },
  tin: { colors: [PAL.tinRoof, shade(PAL.tinRoof, -0.15), shade(PAL.tinRoof, 0.1)] },
  thatch: { colors: [PAL.thatch, shade(PAL.thatch, -0.15), shade(PAL.thatch, 0.1)] },
  glass: { colors: [PAL.glass, PAL.glassDark, shade(PAL.glass, 0.1)] },
  glow: { colors: [PAL.glassLit, PAL.lampGlow, shade(PAL.glassLit, -0.1)] },
  iron: { colors: [PAL.iron, PAL.steel, PAL.ironDark] },
  metalPaint: { colors: [PAL.paintGreen, PAL.paintBarn, 0x3e5a48], explicit: true },
  brass: { colors: [PAL.brass, PAL.copper, PAL.nickel] },
  gunmetal: { colors: [PAL.gunBlue, shade(PAL.gunBlue, 0.15), shade(PAL.gunBlue, -0.2)] },
  cloth: { colors: [PAL.cloth, PAL.velvet, 0x46658f], explicit: true },
  canvas: { colors: [PAL.canvas, shade(PAL.canvas, -0.12), 0xb5412f], explicit: true },
  felt: { colors: [0xb98a52, 0x4e3426, 0x86827a], explicit: true },
  leather: { colors: [PAL.leather, PAL.leatherDark, 0xc49a66], explicit: true },
  rope: { colors: [PAL.rope, shade(PAL.rope, -0.15), shade(PAL.rope, 0.1)] },
  paper: { colors: [0xeee4cc, 0xc9b48a, 0xd9cdb0], explicit: true },
  hay: { colors: [PAL.hay, shade(PAL.hay, -0.12), shade(PAL.hay, 0.1)] },
  coal: { colors: [PAL.coal, shade(PAL.coal, 0.15), 0x3a3a3e] },
  skin: { colors: [0xeab48c, 0xbb8a5c, 0x845436], explicit: true },
  hair: { colors: [0x5e3a22, 0xb99560, 0x26201e], explicit: true },
  sign: { colors: [PAL.signRed, PAL.signGold, PAL.ink] },
};

function classEntry(name: SurfaceName): KitEntry<{ wear: number }> {
  return {
    id: `materials_${name.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase())}`,
    name: `Surface: ${name}`,
    category: 'materials/classes',
    build(options = {}) {
      const sw = SWATCHES[name];
      const m = new ModelBuilder(`materials_${name}`);
      const b = new PartBuilder();
      const draw = () =>
        sw.colors.forEach((c, i) => {
          b.box([2, 2, 2], [(i - 1) * 2.3, 1, 0], c);
        });
      if (sw.explicit) b.withMaterial(SURF[name], draw);
      else draw();
      m.add(b.build('body'));
      m.collider([0, 1, 0], [6.6, 2, 2], 'prop');
      return m.finish({ material: 'wood', surface: name, wear: options.wear ?? 0.3 });
    },
  };
}

const plankWall: KitEntry<{ wear: number }> = {
  id: 'materials_sample_plank_wall',
  name: 'Sample: plank wall with door',
  category: 'materials/samples',
  build(o = {}) {
    const m = new ModelBuilder('plank_wall');
    const b = new PartBuilder();
    // wall in three pieces around a door opening, painted clapboard front with a raw-timber frame
    b.box([1.6, 3, 0.15], [-1.7, 1.5, 0], PAL.paintCream);
    b.box([1.6, 3, 0.15], [1.7, 1.5, 0], PAL.paintCream);
    b.box([1.8, 0.8, 0.15], [0, 2.6, 0], PAL.paintCream);
    for (const x of [-0.95, 0.95]) b.box([0.12, 2.3, 0.22], [x, 1.15, 0], PAL.paintGreen);
    b.box([2.02, 0.14, 0.22], [0, 2.27, 0], PAL.paintGreen);
    b.box([5.2, 0.16, 0.24], [0, 3.06, 0], PAL.woodDark);
    b.box([5.4, 0.12, 1.2], [0, 0.06, -0.55], PAL.woodWeathered); // boardwalk
    b.box([1.6, 0.4, 0.02], [-1.7, 2.3, -0.085], PAL.paintRed);
    drawText(b, 'FEED', { height: 0.24, center: [-1.7, 2.3, -0.1], color: PAL.paintCream });
    m.add(b.build('body'));
    const door = new PartBuilder();
    door.box([0.84, 2.16, 0.06], [0.42, 1.08, 0], PAL.woodWarm);
    door.box([0.08, 0.08, 0.04], [0.74, 1.05, -0.05], PAL.brass);
    m.part('door', door.build('door'), [-0.42, 0.12, 0]);
    m.collider([0, 1.5, 0], [5.2, 3, 0.15], 'wall');
    return m.finish({ material: 'wood', wear: o.wear ?? 0.4 });
  },
};

const brickWall: KitEntry<{ wear: number }> = {
  id: 'materials_sample_brick_wall',
  name: 'Sample: brick wall with window',
  category: 'materials/samples',
  build(o = {}) {
    const m = new ModelBuilder('brick_wall');
    const b = new PartBuilder();
    b.box([4.4, 1.0, 0.3], [0, 0.5, 0], PAL.brickRed);
    b.box([4.4, 1.0, 0.3], [0, 2.9, 0], PAL.brickRed);
    b.box([1.6, 1.4, 0.3], [-1.4, 1.7, 0], PAL.brickRed);
    b.box([1.6, 1.4, 0.3], [1.4, 1.7, 0], PAL.brickRed);
    b.box([1.4, 1.4, 0.04], [0, 1.7, 0.02], PAL.glass);
    b.box([0.06, 1.4, 0.08], [0, 1.7, -0.02], PAL.paintWhite);
    b.box([1.4, 0.06, 0.08], [0, 1.7, -0.02], PAL.paintWhite);
    b.box([1.6, 0.12, 0.42], [0, 0.98, -0.06], PAL.stoneLight); // sill
    b.box([1.6, 0.2, 0.34], [0, 2.5, -0.02], PAL.stoneLight); // lintel
    b.box([4.6, 0.3, 0.4], [0, 0.15, -0.03], PAL.stoneGrey); // plinth
    m.add(b.build('body'));
    m.collider([0, 1.7, 0], [4.4, 3.4, 0.3], 'wall');
    return m.finish({ material: 'brick', wear: o.wear ?? 0.4 });
  },
};

const roof: KitEntry<{ wear: number }> = {
  id: 'materials_sample_roofs',
  name: 'Sample: shingle, slate, tin roofs',
  category: 'materials/samples',
  build(o = {}) {
    const m = new ModelBuilder('roofs');
    const b = new PartBuilder();
    const cols = [PAL.shingle, PAL.slate, PAL.tinRoof];
    cols.forEach((c, i) => {
      const x = (i - 1) * 3.4;
      b.box([3, 1.6, 3], [x, 0.8, 0], i === 2 ? PAL.woodWeathered : PAL.paintWhite);
      b.gable([3.3, 1.4, 3.4], [x, 2.3, 0], c, { rot: [0, Math.PI / 2, 0], endColor: PAL.woodWarm });
    });
    m.add(b.build('body'));
    m.collider([0, 1.3, 0], [10, 2.6, 3], 'prop');
    return m.finish({ material: 'wood', wear: o.wear ?? 0.4 });
  },
};

const barrel: KitEntry<{ wear: number }> = {
  id: 'materials_sample_barrel_crates',
  name: 'Sample: barrel, crate, sacks, rope',
  category: 'materials/samples',
  build(o = {}) {
    const m = new ModelBuilder('barrel');
    const b = new PartBuilder();
    b.prism(0.32, 0.9, 10, [0, 0.45, 0], PAL.woodHoney, { capColor: PAL.woodWarm });
    for (const y of [0.15, 0.75]) b.prism(0.335, 0.06, 10, [0, y, 0], PAL.iron);
    b.box([0.8, 0.7, 0.8], [1.0, 0.35, 0], PAL.woodPale);
    b.box([0.6, 0.22, 0.01], [1.0, 0.45, -0.405], PAL.ink);
    b.box([0.6, 0.5, 0.42], [-0.9, 0.25, 0], PAL.canvas, { rot: [0, 0.3, 0] });
    b.prism(0.04, 1.6, 6, [0, 0.04, -0.7], PAL.rope, { rot: [0, 0, Math.PI / 2] });
    b.box([0.7, 0.35, 0.5], [-0.9, 0.17, -0.8], PAL.hay);
    b.box([0.5, 0.25, 0.4], [1.0, 0.12, -0.8], PAL.coal);
    m.add(b.build('body'));
    m.collider([0, 0.45, 0], [2.6, 0.9, 1.2], 'cover_low');
    return m.finish({ material: 'wood', wear: o.wear ?? 0.5 });
  },
};

const revolverBlock: KitEntry<{ wear: number }> = {
  id: 'materials_sample_revolver_block',
  name: 'Sample: revolver-sized block',
  category: 'materials/samples',
  build(o = {}) {
    // A hand-held item: origin at the grip, muzzle toward -Z. Not a real gun; a materials probe.
    const m = new ModelBuilder('revolver_block');
    const b = new PartBuilder();
    b.box([0.035, 0.05, 0.16], [0, 0.07, -0.13], PAL.gunBlue); // barrel and frame
    b.box([0.04, 0.045, 0.06], [0, 0.07, -0.02], PAL.gunBlue);
    b.box([0.032, 0.11, 0.04], [0, 0.0, 0.03], PAL.woodRed, { rot: [-0.3, 0, 0] }); // grip
    b.box([0.034, 0.012, 0.03], [0, 0.04, 0.0], PAL.brass); // trigger guard strap
    b.box([0.006, 0.012, 0.004], [0, 0.1, -0.205], PAL.nickel); // front sight
    m.add(b.build('body'));
    const cyl = new PartBuilder();
    cyl.prism(0.024, 0.04, 6, [0, 0, 0], PAL.steel, { rot: [Math.PI / 2, 0, 0] });
    m.part('cylinder', cyl.build('cylinder'), [0, 0.07, -0.03]);
    return m.finish({ wear: o.wear ?? 0.35 });
  },
};

const cloth: KitEntry<{ wear: number }> = {
  id: 'materials_sample_cloth',
  name: 'Sample: cloth strip, awning, saddle leather',
  category: 'materials/samples',
  build(o = {}) {
    const m = new ModelBuilder('cloth');
    const b = new PartBuilder();
    b.box([0.12, 2.0, 0.12], [-1.2, 1.0, 0], PAL.woodDark);
    b.box([0.12, 2.0, 0.12], [1.2, 1.0, 0], PAL.woodDark);
    b.box([2.4, 0.08, 0.08], [0, 2.0, 0], PAL.rope);
    b.withMaterial(SURF.cloth, () => b.box([2.2, 1.2, 0.02], [0, 1.35, 0], 0xa8423a));
    b.wedge([2.6, 0.35, 1.0], [0, 2.3, -0.5], PAL.canvas, { rot: [0, Math.PI, 0] });
    b.withMaterial(SURF.leather, () => b.box([0.6, 0.3, 0.5], [0, 0.3, -0.6], PAL.leather));
    m.add(b.build('body'));
    m.collider([0, 1, 0], [2.6, 2, 0.2], 'prop');
    return m.finish({ material: 'cloth', wear: o.wear ?? 0.3 });
  },
};

const saloonFront: KitEntry<{ wear: number }> = {
  id: 'materials_sample_saloon_front',
  name: 'Sample: saloon front (picture-book test)',
  category: 'materials/samples',
  build(o = {}) {
    const m = new ModelBuilder('saloon_front');
    const b = new PartBuilder();
    const W = 8;
    // false front, clapboard
    b.box([W, 6, 0.2], [0, 3, 0], PAL.paintMustard);
    b.box([W + 0.3, 0.25, 0.35], [0, 6.1, -0.05], PAL.woodDark);
    // windows and doors
    for (const x of [-2.6, 2.6]) {
      b.box([1.4, 1.6, 0.05], [x, 1.7, -0.08], PAL.glassDark);
      b.box([1.6, 0.12, 0.14], [x, 2.55, -0.1], PAL.paintRed);
      b.box([1.6, 0.12, 0.2], [x, 0.85, -0.12], PAL.paintRed);
      b.box([1.4, 1.2, 0.05], [x, 4.4, -0.08], PAL.glassLit);
      b.box([1.6, 0.1, 0.14], [x, 5.05, -0.1], PAL.paintRed);
    }
    b.box([1.8, 2.6, 0.05], [0, 1.3, -0.08], PAL.ink);
    b.box([1.6, 1.1, 0.06], [0, 1.4, -0.12], PAL.woodWarm); // batwing doors
    // sign
    b.box([5.4, 0.9, 0.08], [0, 5.3, -0.15], PAL.paintNavy);
    drawText(b, 'THE TIN CUP', { height: 0.5, center: [0, 5.3, -0.2], color: PAL.signGold, maxWidth: 5 });
    // porch: boardwalk, posts, tin awning roof
    b.box([W + 0.4, 0.2, 2.2], [0, 0.1, -1.2], PAL.woodWeathered);
    for (const x of [-3.8, -1.2, 1.2, 3.8]) b.box([0.16, 2.9, 0.16], [x, 1.65, -2.15], PAL.woodWarm);
    b.wedge([W + 0.6, 0.35, 2.4], [0, 3.25, -1.3], PAL.tinRoof, { rot: [0, Math.PI, 0] });
    // stone footing, a barrel, a hitching rail
    b.box([W, 0.35, 0.4], [0, 0.17, 0.15], PAL.stoneGrey);
    b.prism(0.3, 0.85, 10, [-3.3, 0.62, -1.6], PAL.woodHoney);
    b.box([3, 0.1, 0.1], [0, 0.95, -3.0], PAL.woodWeathered);
    for (const x of [-1.4, 1.4]) b.box([0.12, 1.0, 0.12], [x, 0.5, -3.0], PAL.woodWeathered);
    m.add(b.build('body'));
    m.collider([0, 3, 0], [W, 6, 0.2], 'wall');
    return m.finish({ material: 'wood', wear: o.wear ?? 0.45 });
  },
};

export const entries: KitArea['entries'] = [
  ...SURFACE_LIST.map(classEntry),
  plankWall,
  brickWall,
  roof,
  barrel,
  revolverBlock,
  cloth,
  saloonFront,
];
