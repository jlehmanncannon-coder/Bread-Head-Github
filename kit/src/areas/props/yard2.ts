import { PAL, shade } from '../../core';
import type { KitEntry, PartBuilder, Rng } from '../../core';
import { hayBale, post, tinCan } from './bits';
import {
  PP,
  addBody,
  addPart,
  bar,
  block,
  colMinMax,
  cube,
  disc,
  hdisc,
  letter,
  num,
  panel,
  prop,
  rope,
  tube,
  tubeX,

  vary,
  woodTone,
} from './util';

/** Graveyard and roadside, part 2: drying racks, farmyard and work props. */
const CAT = 'prop/yard';

/** A split log lying along X: a hexagonal end with a pale cut face. */
function splitLog(pb: PartBuilder, x: number, y: number, z: number, len: number, r: number, rng: Rng, yaw = 0): void {
  pb.push([x, y, z], [0, yaw, 0]);
  tubeX(pb, r, len, 5, [0, 0, 0], vary(rng, rng.pick([PAL.woodWarm, PAL.woodRed, PAL.woodDark]), 0.08), {
    capColor: vary(rng, PAL.woodPale, 0.06),
    phase: rng.range(0, 1),
  });
  pb.pop();
}

const fishRack = prop<Record<string, never>>({
  id: 'prop_yard_fishing_rack',
  name: 'Fish drying rack',
  category: CAT,
  tags: ['camp', 'food'],
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    const W = 2.0;
    const h = 1.6;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        bar(pb, [s * W / 2, 0, -0.35], [s * W / 2, h, 0], 0.06, 0.06, wood);
        bar(pb, [s * W / 2, 0, 0.35], [s * W / 2, h, 0], 0.06, 0.06, wood);
      }
      tubeX(pb, 0.035, W + 0.3, 5, [0, h - 0.02, 0], shade(wood, 0.05));
      tubeX(pb, 0.03, W, 5, [0, h - 0.5, -0.2], shade(wood, 0.05));
      const n = 7;
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + 0.2 + (i * (W - 0.4)) / (n - 1);
        const y = h - 0.06;
        const fish = vary(rng, rng.pick([PAL.steel, PAL.tin, PAL.copper]), 0.06);
        rope(pb, [x, y + 0.03, 0], [x, y - 0.06, 0], PAL.rope, 0.01);
        cube(pb, [0.05, 0.3, 0.09], [x, y - 0.21, 0], fish);
        pb.tri([x, y - 0.36, 0], [x, y - 0.46, -0.07], [x, y - 0.46, 0.07], shade(fish, -0.15));
        pb.tri([x, y - 0.36, 0], [x, y - 0.46, 0.07], [x, y - 0.46, -0.07], shade(fish, -0.15));
      }
    });
    colMinMax(m, [-W / 2 - 0.05, 0, -0.38], [W / 2 + 0.05, h, 0.38], 'prop');
    return { material: 'wood', breakable: true, interact: 'loot', footprint_m: [W + 0.3, 0.8] };
  },
});

const peltRack = prop<Record<string, never>>({
  id: 'prop_yard_pelt_rack',
  name: 'Pelt drying rack',
  category: CAT,
  tags: ['camp', 'hunting'],
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    addBody(m, (pb) => {
      for (let i = 0; i < 2; i++) {
        const x = -0.6 + i * 1.2;
        const hide = vary(rng, rng.pick([PAL.leather, PAL.woodWarm, PAL.leatherDark, PAL.woodPale]), 0.06);
        // square frame of lashed poles
        pb.push([x, 0, i ? 0.05 : -0.05], [0, rng.range(-0.1, 0.1), 0]);
        for (const s of [-1, 1]) bar(pb, [s * 0.5, 0, 0], [s * 0.45, 1.8, 0], 0.05, 0.05, wood);
        for (const y of [0.35, 1.6]) cube(pb, [1.15, 0.05, 0.05], [0, y, 0], shade(wood, 0.05));
        // the hide, stretched, with lacing to the frame
        const hw = 0.7;
        const hh = 1.0;
        cube(pb, [hw, hh, 0.02], [0, 0.98, 0], hide, { front: shade(hide, 0.05) });
        cube(pb, [hw * 0.6, 0.18, 0.02], [0, 0.98 + hh / 2 + 0.06, 0], hide);
        for (const s of [-1, 1]) cube(pb, [0.16, 0.16, 0.02], [s * (hw / 2 + 0.05), 0.98 + hh / 2 - 0.05, 0], hide);
        panel(pb, hw * 0.5, hh * 0.7, [0, 0.98, -0.012], shade(hide, 0.12));
        for (const s of [-1, 1]) for (const y of [0.7, 1.3]) bar(pb, [s * 0.36, y, 0], [s * 0.48, y + 0.02, 0], 0.012, 0.012, PAL.rope, ['px', 'nx']);
        pb.pop();
      }
    });
    colMinMax(m, [-1.15, 0, -0.1], [1.15, 1.8, 0.1], 'prop');
    return { material: 'cloth', breakable: false, interact: 'loot', footprint_m: [2.3, 0.3] };
  },
});

// ---------------------------------------------------------------------------------------------

const chopping = prop<{ axeOut: boolean }>({
  id: 'prop_yard_chopping_block',
  name: 'Chopping block with axe',
  category: CAT,
  tags: ['interactable', 'work'],
  variants: [{ id: 'no_axe', name: 'Axe taken', options: { axeOut: true } }],
  make(o, rng, m) {
    const stump = vary(rng, PAL.woodWarm, 0.05);
    const top = 0.5;
    addBody(m, (pb) => {
      tube(pb, 0.3, top, 7, [0, top / 2, 0], stump, { bottom: false, capColor: vary(rng, PAL.woodPale, 0.04) });
      hdisc(pb, 0.18, 7, [0, top + 0.002, 0], shade(PAL.woodPale, -0.08));
      // a split log waiting, halves and chips about
      tubeX(pb, 0.1, 0.4, 5, [0.05, top + 0.1, -0.05], PAL.woodRed, { capColor: PAL.woodPale, rot: [0, 0, Math.PI / 2] });
      for (let i = 0; i < 4; i++) splitLog(pb, rng.range(-0.8, 0.8), 0.07, rng.range(0.35, 0.8), 0.4, 0.08, rng, rng.range(0, Math.PI));
      for (let i = 0; i < 5; i++) cube(pb, [0.06, 0.01, 0.03], [rng.range(-0.6, 0.6), 0.005, rng.range(-0.6, 0.2)], PAL.woodPale, { rot: [0, rng.range(0, 3), 0] });
    });
    if (!o.axeOut) {
      const axe = addPart(m, 'axe', [-0.12, top, 0.05], (pb) => {
        cube(pb, [0.18, 0.12, 0.02], [0.04, 0.02, 0], PAL.steel, { front: PAL.nickel });
        cube(pb, [0.06, 0.1, 0.04], [-0.06, 0.03, 0], PAL.iron);
        bar(pb, [-0.06, 0.05, 0], [-0.4, 0.62, 0], 0.035, 0.035, PAL.woodHoney);
      });
      axe.rotation.y = 0.4;
    }
    m.anchor('use', [0, 0, -0.7]);
    colMinMax(m, [-0.3, 0, -0.3], [0.3, top, 0.3], 'prop');
    return {
      material: 'wood',
      breakable: false,
      interact: 'use',
      activity: 'chop_wood',
      part_meta: o.axeOut ? {} : { axe: { material: 'metal', mass_kg: 2.5, on_hit: 'knock_off' } },
      footprint_m: [1.6, 1.4],
    };
  },
});

const woodpile = prop<{ length: number }>({
  id: 'prop_yard_woodpile',
  name: 'Woodpile between stakes',
  category: CAT,
  tags: ['cover', 'generator'],
  budget: { tris: 800, reason: 'Generator: one prism per split log.' },
  make(o, rng, m) {
    const L = num(o.length, 2.2, 0.8, 3.5);
    const h = 1.05;
    const r = 0.08;
    const wood = woodTone(rng, true);
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        post(pb, (s * L) / 2, -0.18, h + 0.15, 0.07, wood);
        post(pb, (s * L) / 2, 0.18, h + 0.15, 0.07, wood);
      }
      block(pb, [L, 0.06, 0.5], [0, 0.03, 0], shade(wood, -0.2));
      // the front face is log ends; the pile behind is a block of the same colour
      block(pb, [L - 0.1, h - 0.1, 0.42], [0, 0.06 + (h - 0.1) / 2, 0], vary(rng, PAL.woodRed, 0.05), { top: vary(rng, PAL.woodWarm, 0.05) });
      const cols = Math.floor((L - 0.1) / (2 * r + 0.01));
      const rows = Math.floor((h - 0.1) / (2 * r));
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols - (j % 2); i++) {
          const x = -L / 2 + 0.05 + r + i * (2 * r + 0.01) + (j % 2) * r;
          const y = 0.06 + r + j * 2 * r * 0.95;
          const c = vary(rng, PAL.woodPale, 0.08);
          const ph = rng.range(0, 1);
          // a pentagonal end disc just proud of the pile front
          disc(pb, r * 0.95, 5, [x, y, -0.215], c, 'front', ph);
        }
      }
      // one log fallen off the end
      splitLog(pb, L / 2 + 0.25, 0.08, -0.3, 0.42, r, rng, 1.2);
    });
    colMinMax(m, [-L / 2, 0, -0.25], [L / 2, h, 0.25], 'cover_low');
    return { material: 'wood', breakable: false, bullet_stop: true, cover_height_m: h, interact: 'loot', footprint_m: [L + 0.5, 0.6] };
  },
});

const anvil = prop<Record<string, never>>({
  id: 'prop_yard_anvil_stump',
  name: 'Anvil on a stump',
  category: CAT,
  tags: ['work', 'shootable'],
  make(_o, rng, m) {
    const top = 0.5;
    const iron = vary(rng, PAL.ironDark, 0.05);
    addBody(m, (pb) => {
      tube(pb, 0.28, top, 7, [0, top / 2, 0], vary(rng, PAL.woodWarm, 0.05), { bottom: false, capColor: PAL.woodPale });
      block(pb, [0.26, 0.06, 0.2], [0, top + 0.03, 0], iron);
      block(pb, [0.14, 0.12, 0.1], [0, top + 0.12, 0], iron);
      cube(pb, [0.36, 0.1, 0.14], [0.02, top + 0.23, 0], iron, { top: shade(PAL.steel, -0.1) });
      // the horn
      pb.push([-0.22, top + 0.23, 0], [0, 0, Math.PI / 2]);
      tube(pb, 0.06, 0.16, 5, [0, 0.0, 0], iron, { radiusTop: 0.0, bottom: false });
      pb.pop();
      cube(pb, [0.06, 0.12, 0.12], [0.22, top + 0.21, 0], iron);
      // a hammer resting on it, tongs leaning on the stump
      cube(pb, [0.03, 0.03, 0.3], [0.05, top + 0.295, 0.05], PAL.woodHoney, { rot: [0, 0.5, 0] });
      cube(pb, [0.09, 0.04, 0.04], [0.12, top + 0.3, -0.06], PAL.steel, { rot: [0, 0.5, 0] });
      bar(pb, [0.3, 0, -0.1], [0.22, 0.55, -0.15], 0.02, 0.02, PAL.iron);
      bar(pb, [0.32, 0, -0.06], [0.23, 0.55, -0.13], 0.02, 0.02, PAL.iron);
    });
    m.anchor('use', [0, 0, -0.7]);
    colMinMax(m, [-0.28, 0, -0.28], [0.28, top + 0.28, 0.28], 'cover_low', 'metal');
    return { material: 'metal', breakable: false, interact: 'use', activity: 'smithing', ricochet: true, mass_kg: 90, footprint_m: [0.6, 0.6] };
  },
});

const grindstone = prop<Record<string, never>>({
  id: 'prop_yard_grindstone',
  name: 'Grindstone (wheel part)',
  category: CAT,
  tags: ['work', 'interactable'],
  make(_o, rng, m) {
    const wood = woodTone(rng);
    const axleY = 0.75;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        bar(pb, [s * 0.16, 0, -0.45], [s * 0.16, axleY + 0.05, 0], 0.07, 0.07, wood);
        bar(pb, [s * 0.16, 0, 0.45], [s * 0.16, axleY + 0.05, 0], 0.07, 0.07, wood);
      }
      cube(pb, [0.4, 0.06, 0.06], [0, 0.25, -0.31], shade(wood, -0.1));
      cube(pb, [0.4, 0.06, 0.06], [0, 0.25, 0.31], shade(wood, -0.1));
      // water trough under the wheel and a seat for the grinder
      block(pb, [0.24, 0.14, 0.5], [0, 0.32, 0], shade(wood, -0.2), { top: PP.water });
      block(pb, [0.3, 0.05, 0.6], [0.5, 0.45, 0.4], wood);
      for (const z of [0.15, 0.65]) block(pb, [0.06, 0.42, 0.06], [0.5, 0.21, z], shade(wood, -0.15));
    });
    const wheel = addPart(m, 'wheel', [0, axleY, 0], (pb) => {
      tubeX(pb, 0.32, 0.11, 10, [0, 0, 0], vary(rng, PAL.stoneLight, 0.04), { capColor: vary(rng, PAL.stoneGrey, 0.04) });
      tubeX(pb, 0.025, 0.6, 5, [0.06, 0, 0], PAL.iron);
      // crank on the +X end
      cube(pb, [0.03, 0.2, 0.03], [0.36, -0.09, 0], PAL.iron);
      cube(pb, [0.12, 0.03, 0.03], [0.41, -0.19, 0], PAL.woodDark);
    });
    wheel.rotation.x = rng.range(0, Math.PI);
    m.anchor('use', [0.6, 0, 0]);
    colMinMax(m, [-0.2, 0, -0.45], [0.2, axleY + 0.32, 0.45], 'prop');
    return {
      material: 'stone',
      breakable: false,
      interact: 'use',
      activity: 'sharpen',
      part_meta: { wheel: { material: 'stone', on_hit: 'spin' } },
      wheel_axis: 'x',
      footprint_m: [0.8, 0.9],
    };
  },
});

const plough = prop<Record<string, never>>({
  id: 'prop_yard_plough',
  name: 'Horse plough',
  category: CAT,
  tags: ['farm'],
  make(_o, rng, m) {
    const wood = woodTone(rng);
    const iron = vary(rng, PAL.iron, 0.05);
    addBody(m, (pb) => {
      // the beam runs toward -Z (where the horse goes)
      bar(pb, [0, 0.25, 0.3], [0, 0.55, -1.2], 0.08, 0.1, wood);
      cube(pb, [0.06, 0.12, 0.12], [0, 0.56, -1.25], iron);
      // the share and mouldboard
      pb.push([0.02, 0.12, 0.25], [0.2, 0.3, 0]);
      pb.wedge([0.08, 0.24, 0.45], [0, 0, 0], shade(PAL.steel, 0.05));
      pb.pop();
      cube(pb, [0.16, 0.2, 0.03], [0.08, 0.16, 0.38], PAL.steel, { rot: [0, -0.5, 0.2] });
      // handles back to the ploughman
      for (const s of [-1, 1]) {
        bar(pb, [s * 0.05, 0.2, 0.35], [s * 0.3, 0.95, 1.2], 0.05, 0.05, shade(wood, -0.05));
        cube(pb, [0.06, 0.06, 0.12], [s * 0.3, 0.96, 1.24], PAL.woodDark);
      }
      cube(pb, [0.6, 0.04, 0.04], [0, 0.6, 0.8], shade(wood, -0.15));
      // land wheel at the front
      tubeX(pb, 0.16, 0.05, 8, [0.12, 0.16, -0.95], iron, { capColor: shade(iron, 0.1) });
      bar(pb, [0.03, 0.47, -0.95], [0.1, 0.16, -0.95], 0.03, 0.03, iron);
    });
    m.anchor('hitch', [0, 0.56, -1.3]);
    m.anchor('handles', [0, 0.96, 1.24]);
    colMinMax(m, [-0.35, 0, -1.3], [0.35, 0.98, 1.3], 'prop');
    return { material: 'metal', breakable: false, interact: 'use', hitch: 'horse', mass_kg: 70, footprint_m: [0.7, 2.6] };
  },
});

// ---------------------------------------------------------------------------------------------

const bale = prop<Record<string, never>>({
  id: 'prop_yard_hay_bale',
  name: 'Hay bale',
  category: CAT,
  tags: ['farm', 'cover'],
  make(_o, rng, m) {
    addBody(m, (pb) => hayBale(pb, [0, 0, 0], rng));
    colMinMax(m, [-0.475, 0, -0.25], [0.475, 0.42, 0.25], 'cover_low');
    return { material: 'straw', breakable: false, mass_kg: 25, footprint_m: [0.95, 0.5] };
  },
});

const haystack = prop<{ radius: number }>({
  id: 'prop_yard_haystack',
  name: 'Haystack (hide in it)',
  category: CAT,
  tags: ['farm', 'cover', 'hiding'],
  make(o, rng, m) {
    const r = num(o.radius, 1.6, 0.8, 2.5);
    const c = vary(rng, PAL.hay, 0.05);
    const h = r * 1.0;
    addBody(m, (pb) => {
      tube(pb, r * 0.9, h, 9, [0, h / 2, 0], c, { radiusTop: r, top: false, bottom: false });
      tube(pb, r, r * 1.2, 9, [0, h + r * 0.6, 0], shade(c, 0.05), { radiusTop: r * 0.12, bottom: false, capColor: shade(c, 0.1) });
      // a pole sticking out the top and loose wisps around the foot
      cube(pb, [0.06, 0.6, 0.06], [0, h + r * 1.3, 0], PAL.woodWarm, { skip: ['ny'] });
      for (let i = 0; i < 5; i++) {
        const a = rng.range(0, Math.PI * 2);
        cube(pb, [0.4, 0.06, 0.3], [Math.sin(a) * (r + 0.1), 0.03, Math.cos(a) * (r + 0.1)], shade(c, -0.05), { rot: [0, a, 0] });
      }
      // a pitchfork leaning on it
      bar(pb, [r * 0.6, 0, -r * 0.95], [r * 0.4, 1.6, -r * 0.82], 0.035, 0.035, PAL.woodHoney);
      for (const d of [-0.05, 0, 0.05]) cube(pb, [0.012, 0.22, 0.012], [r * 0.38 + d, 1.75, -r * 0.81], PAL.steel);
    });
    m.anchor('hide', [0, 0.2, 0]);
    colMinMax(m, [-r * 0.7, 0, -r * 0.7], [r * 0.7, h + r * 0.6, r * 0.7], 'cover_high');
    return { material: 'straw', breakable: false, interact: 'use', hiding_spot: true, bullet_stop: false, concealment: true, footprint_m: [r * 2.2, r * 2.2] };
  },
});

const feedRack = prop<Record<string, never>>({
  id: 'prop_yard_feed_rack',
  name: 'Hay feed rack',
  category: CAT,
  tags: ['farm', 'horse'],
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    const L = 2.0;
    addBody(m, (pb) => {
      for (const s of [-1, 1]) {
        bar(pb, [(s * L) / 2, 0, -0.45], [(s * L) / 2, 1.4, -0.45], 0.08, 0.08, wood);
        bar(pb, [(s * L) / 2, 0, 0.45], [(s * L) / 2, 1.4, 0.45], 0.08, 0.08, wood);
      }
      // a V of slats on each side, hay in the middle
      for (const s of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          const x = -L / 2 + 0.15 + (i * (L - 0.3)) / 6;
          bar(pb, [x, 0.5, s * 0.05], [x, 1.35, s * 0.42], 0.04, 0.03, shade(wood, 0.05), ['ny']);
        }
        cube(pb, [L, 0.06, 0.06], [0, 1.35, s * 0.42], shade(wood, -0.1));
      }
      cube(pb, [L, 0.06, 0.16], [0, 0.48, 0], shade(wood, -0.15));
      block(pb, [L - 0.2, 0.55, 0.45], [0, 0.78, 0], vary(rng, PAL.hay, 0.05), { top: shade(PAL.hay, 0.1) });
      // trough beneath
      block(pb, [L, 0.3, 0.6], [0, 0.15, 0], shade(wood, -0.2), { top: shade(PAL.hay, -0.2) });
    });
    m.anchor('feed_1', [-0.5, 0.8, -0.6]);
    m.anchor('feed_2', [0.5, 0.8, 0.6]);
    colMinMax(m, [-L / 2 - 0.04, 0, -0.49], [L / 2 + 0.04, 1.4, 0.49], 'prop');
    return { material: 'wood', breakable: false, interact: 'use', feeds_horses: 2, footprint_m: [L, 1.0] };
  },
});

const saltLick = prop<Record<string, never>>({
  id: 'prop_yard_salt_lick',
  name: 'Salt lick on a post',
  category: CAT,
  tags: ['farm', 'horse', 'hunting'],
  make(_o, rng, m) {
    addBody(m, (pb) => {
      tube(pb, 0.16, 0.7, 6, [0, 0.35, 0], vary(rng, PAL.woodWarm, 0.05), { bottom: false, capColor: PAL.woodPale });
      block(pb, [0.24, 0.2, 0.24], [0, 0.8, 0], vary(rng, PAL.chalk, 0.03), { rot: [0, 0.3, 0], top: shade(PAL.chalk, 0.1) });
      cube(pb, [0.1, 0.05, 0.08], [0.06, 0.9, -0.05], PAL.paintPink, { rot: [0.2, 0.3, 0] });
      // trampled ground ring
      hdisc(pb, 0.6, 8, [0, 0.003, 0], vary(rng, PP.dirt, 0.04));
    });
    colMinMax(m, [-0.16, 0, -0.16], [0.16, 0.9, 0.16], 'prop');
    return { material: 'wood', breakable: false, interact: 'use', attracts: ['horse', 'deer', 'cattle'], footprint_m: [1.2, 1.2] };
  },
});

const scarePost = prop<Record<string, never>>({
  id: 'prop_yard_scare_post',
  name: 'Scare-post (skull, cans and a warning)',
  category: CAT,
  tags: ['roadside', 'shootable', 'sign'],
  budget: { tris: 400, reason: 'TURN BACK lettering plus two shootable cans.' },
  make(_o, rng, m) {
    const wood = woodTone(rng, true);
    const bone = vary(rng, PAL.paintCream, 0.03);
    addBody(m, (pb) => {
      post(pb, 0, 0, 1.9, 0.1, wood);
      cube(pb, [0.9, 0.08, 0.08], [0, 1.5, 0], shade(wood, -0.1));
      // a weather-bleached skull with horns
      block(pb, [0.2, 0.22, 0.12], [0, 1.95, -0.06], bone);
      cube(pb, [0.13, 0.2, 0.1], [0, 1.78, -0.08], bone);
      panel(pb, 0.05, 0.05, [-0.05, 2.0, -0.121], PAL.ink);
      panel(pb, 0.05, 0.05, [0.05, 2.0, -0.121], PAL.ink);
      for (const s of [-1, 1]) {
        bar(pb, [s * 0.1, 2.08, -0.06], [s * 0.32, 2.2, -0.06], 0.05, 0.05, shade(bone, -0.05));
        bar(pb, [s * 0.32, 2.2, -0.06], [s * 0.4, 2.36, -0.06], 0.035, 0.035, shade(bone, -0.1));
      }
      // warning board
      cube(pb, [0.6, 0.22, 0.03], [0, 1.15, -0.07], PAL.woodPale, { rot: [0, 0, 0.05] });
      pb.push([0, 1.15, -0.087], [0, 0, 0.05]);
      letter(pb, 'TURN BACK', 0.06, [0, 0, 0], PAL.signRed, 0.52);
      pb.pop();
    });
    const names: string[] = [];
    for (const [i, s] of [[1, -1], [2, 1]] as const) {
      const name = `can_${i}`;
      const x = s * 0.4;
      addPart(m, name, [x, 1.46, 0], (pb) => {
        rope(pb, [0, 0, 0], [0, -0.25, 0], PAL.rope, 0.01);
        pb.push([0, -0.37, 0]);
        tinCan(pb, [0, 0, 0], rng.fork(name));
        pb.pop();
      });
      names.push(name);
    }
    colMinMax(m, [-0.05, 0, -0.05], [0.05, 1.9, 0.05], 'prop');
    return {
      material: 'wood',
      breakable: true,
      interact: 'read',
      shootable_parts: names,
      part_meta: Object.fromEntries(names.map((n) => [n, { material: 'metal', mass_kg: 0.08, on_hit: 'swing' }])),
      footprint_m: [0.9, 0.2],
    };
  },
});

export const yard2Entries: KitEntry<any>[] = [fishRack, peltRack, chopping, woodpile, anvil, grindstone, plough, bale, haystack, feedRack, saltLick, scarePost];

