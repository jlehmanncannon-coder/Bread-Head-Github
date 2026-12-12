import { PAL, drawText, shade } from '../../core';
import type { KitEntry } from '../../core';
import { bookRow, bx, cyl, decal, def, legs, part, ring, simpleChair, vary, woodOf } from './lib';

const CAT = 'furniture/law';

/** Pedestal desk; the sheriff sits at +Z facing -Z. One drawer is a part. */
const sheriffDesk = def({
  id: 'furn_sheriff_desk',
  name: "Sheriff's desk",
  category: CAT,
  defaults: { drawerOpen: 0 },
  variants: [{ id: 'open', name: 'Drawer open', options: { drawerOpen: 1 } }],
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodWarm, PAL.woodRed, PAL.woodHoney]);
    const W = 1.5, D = 0.75, H = 0.76;
    bx(b, [W, 0.05, D], [0, H - 0.025, 0], wood, { fc: { t: shade(wood, 0.06) } });
    for (const sx of [-1, 1]) {
      bx(b, [0.42, H - 0.05, D - 0.04], [sx * (W / 2 - 0.23), (H - 0.05) / 2, 0], shade(wood, -0.1));
      for (let i = 0; i < 3; i++) {
        if (sx > 0 && i === 2) continue;
        decal(b, 0.36, 0.18, [sx * (W / 2 - 0.23), 0.13 + i * 0.2, D / 2 - 0.015 + 0.0], shade(wood, 0.05), 'k');
        decal(b, 0.08, 0.025, [sx * (W / 2 - 0.23), 0.15 + i * 0.2, D / 2 - 0.01 + 0.0], PAL.brass, 'k');
      }
    }
    bx(b, [W - 0.9, 0.5, 0.02], [0, 0.45, -D / 2 + 0.04], shade(wood, -0.15), { skip: 'k' }); // modesty panel
    // top dressing: blotter, papers, mug, a tin star in a dish
    decal(b, 0.6, 0.4, [0, H + 0.002, 0.08], PAL.paintGreen, 't');
    bx(b, [0.21, 0.012, 0.28], [-0.5, H + 0.006, 0.05], PAL.paintWhite, { skip: 'b', rot: [0, 0.2, 0] });
    bx(b, [0.21, 0.012, 0.28], [-0.48, H + 0.018, 0.08], 0xd8c8a0, { skip: 'b', rot: [0, -0.1, 0] });
    cyl(b, 0.04, 0.09, 6, [0.55, H, 0.15], PAL.tin);
    bx(b, [0.07, 0.03, 0.07], [0.4, H + 0.015, -0.15], PAL.gold, { skip: 'b', rot: [0, 0.785, 0] });
    if (rng.chance(0.6)) bx(b, [0.1, 0.1, 0.06], [0.55, H + 0.05, -0.15], PAL.ink, { skip: 'b' }); // inkwell
    part(m, 'drawer', [W / 2 - 0.23, 0.53, D / 2 - 0.02], (p) => {
      p.box([0.36, 0.17, 0.6], [0, 0, -0.3], shade(wood, 0.05));
      p.box([0.08, 0.025, 0.02], [0, 0.02, 0.01], PAL.brass);
    }).position.z += o.drawerOpen * 0.35;
    m.anchor('chair', [0, 0, D / 2 + 0.25], [0, Math.PI, 0]);
    m.anchor('stand', [0, 0, -D / 2 - 0.5], [0, Math.PI, 0]);
    m.collider([0, H / 2, 0], [W, H, D], 'cover_low');
    return { material: 'wood', breakable: false, interact: 'loot', footprint_m: [W, D], note: 'Sheriff sits on +Z (chair anchor); the drawer faces him.' };
  },
});

/** Oak office swivel chair. The seat and back are a part that turns about Y. */
const swivelChair = def({
  id: 'furn_swivel_chair',
  name: 'Swivel office chair',
  category: CAT,
  defaults: { turn: 0 },
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm, PAL.woodRed]);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      b.push([Math.sin(a) * 0.16, 0.06, Math.cos(a) * 0.16], [0, a, 0]);
      bx(b, [0.05, 0.05, 0.32], [0, 0, 0], shade(wood, -0.2), { rot: [0.2, 0, 0] });
      b.pop();
      bx(b, [0.045, 0.04, 0.045], [Math.sin(a) * 0.3, 0.02, Math.cos(a) * 0.3], PAL.iron);
    }
    cyl(b, 0.04, 0.32, 6, [0, 0.06, 0], PAL.iron);
    const top = part(m, 'swivel', [0, 0.38, 0], (p) => {
      p.prism(0.07, 0.05, 6, [0, 0.025, 0], PAL.iron);
      p.box([0.46, 0.05, 0.44], [0, 0.07, 0], wood);
      p.box([0.42, 0.06, 0.05], [0, 0.48, 0.2], wood);
      for (const x of [-0.15, -0.05, 0.05, 0.15]) p.box([0.025, 0.33, 0.025], [x, 0.29, 0.2], shade(wood, 0.08));
      for (const sx of [-1, 1]) {
        p.box([0.05, 0.04, 0.36], [sx * 0.22, 0.29, 0.02], shade(wood, -0.1));
        p.box([0.03, 0.2, 0.03], [sx * 0.22, 0.18, -0.12], shade(wood, -0.1));
        p.box([0.03, 0.42, 0.03], [sx * 0.21, 0.28, 0.2], wood);
      }
    });
    top.rotation.y = o.turn;
    m.anchor('seat', [0, 0.47, 0]);
    m.collider([0, 0.445, 0], [0.48, 0.89, 0.48], 'prop');
    return { material: 'wood', breakable: true, interact: 'sit', mass_kg: 12, seat_height_m: 0.47, parts_note: 'swivel turns about Y (spin it for comedy).' };
  },
});

/** Cell front: bars across a width with a hinged door. Bullets pass between bars. */
const cellBars = def({
  id: 'furn_cell_bars',
  name: 'Jail cell bars with door (generator)',
  category: CAT,
  budget: 'large',
  defaults: { width: 3, height: 2.4, doorWidth: 0.9, doorAt: 0.5, doorOpen: 0 },
  variants: [
    { id: 'open', name: 'Door open', options: { doorOpen: 1.3 } },
    { id: 'narrow', name: '2 m wide', options: { width: 2 } },
  ],
  build({ o, rng, m, b }) {
    const W = Math.max(1.6, o.width), H = o.height, DW = o.doorWidth;
    const iron = vary(rng, PAL.ironDark, 0.06);
    const pitch = 0.13;
    const dx = Math.max(-W / 2 + DW / 2 + 0.1, Math.min(W / 2 - DW / 2 - 0.1, (o.doorAt - 0.5) * W));
    const d0 = dx - DW / 2, d1 = dx + DW / 2;
    // rails
    bx(b, [W, 0.08, 0.08], [0, H - 0.04, 0], iron);
    for (const [a, c] of [[-W / 2, d0], [d1, W / 2]] as const) {
      if (c - a < 0.05) continue;
      bx(b, [c - a, 0.06, 0.05], [(a + c) / 2, 0.15, 0], iron);
      bx(b, [c - a, 0.05, 0.05], [(a + c) / 2, H * 0.45, 0], iron);
      for (let x = a + 0.04; x < c - 0.02; x += pitch) bx(b, [0.025, H - 0.08, 0.025], [x, (H - 0.08) / 2, 0], iron, { skip: 't' });
      m.collider([(a + c) / 2, H / 2, 0], [c - a, H, 0.08], 'wall');
    }
    for (const x of [d0, d1]) bx(b, [0.06, H - 0.08, 0.07], [x, (H - 0.08) / 2, 0], iron, { skip: 't' });
    const door = part(m, 'door', [d0 + 0.03, 0, 0], (p) => {
      const w = DW - 0.06;
      p.box([w, 0.06, 0.05], [w / 2, 0.15, 0], iron);
      p.box([w, 0.05, 0.05], [w / 2, H * 0.45, 0], iron);
      p.box([w, 0.06, 0.05], [w / 2, H - 0.15, 0], iron);
      for (let x = 0.05; x < w - 0.02; x += pitch) p.box([0.025, H - 0.22, 0.025], [x, (H - 0.1) / 2, 0], iron);
      p.box([0.14, 0.18, 0.06], [w - 0.09, H * 0.45, -0.01], PAL.iron);
      p.box([0.02, 0.05, 0.01], [w - 0.09, H * 0.45, -0.045], PAL.ink);
      for (const y of [0.3, H - 0.3]) p.box([0.04, 0.1, 0.07], [0.0, y, 0], PAL.iron);
    });
    door.rotation.y = o.doorOpen;
    m.anchor('door', [dx, 0, 0]);
    m.anchor('lock', [d1 - 0.1, H * 0.45, -0.05]);
    m.collider([dx, H / 2, 0], [DW, H, 0.08], 'door');
    return {
      material: 'metal', breakable: false, interact: 'open', footprint_m: [W, 0.08], shoot_through: true,
      parts_note: 'door hinges about Y at its left post; opens toward -Z (outside of the cell) with positive rotation.',
      note: 'Colliders block movement; set shoot_through so bullets ignore them.',
    };
  },
});

const cellBunk = def({
  id: 'furn_cell_bunk',
  name: 'Cell bunk with bucket',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const L = 1.9, D = 0.7, H = 0.45;
    const iron = PAL.iron;
    bx(b, [L, 0.05, D], [0, H - 0.05, -D / 2], shade(PAL.woodWeathered, -0.1));
    bx(b, [L - 0.04, 0.08, D - 0.08], [0, H + 0.02, -D / 2], vary(rng, PAL.canvas, 0.05));
    bx(b, [0.9, 0.04, D - 0.06], [0.3, H + 0.075, -D / 2], vary(rng, rng.pick([PAL.paintNavy, PAL.woodGrey, PAL.paintRed]), 0.05), { skip: 'b' });
    bx(b, [0.35, 0.08, 0.45], [-L / 2 + 0.25, H + 0.1, -D / 2], PAL.paintCream, { skip: 'b' });
    for (const sx of [-1, 1]) {
      bx(b, [0.05, H - 0.07, 0.05], [sx * (L / 2 - 0.05), (H - 0.07) / 2, -D + 0.05], iron, { skip: 't' });
      bx(b, [0.015, 0.7, 0.015], [sx * (L / 2 - 0.08), H + 0.33, -D / 2 - 0.15], PAL.steel, { rot: [-0.55, 0, 0] });
    }
    bx(b, [L, 0.04, 0.06], [0, H - 0.05, -0.03], iron); // wall bracket
    // bucket
    cyl(b, 0.14, 0.26, 6, [L / 2 - 0.2, 0, -D - 0.25], PAL.tin, { rt: 0.16, cap: PAL.coal });
    bx(b, [0.3, 0.01, 0.01], [L / 2 - 0.2, 0.33, -D - 0.25], PAL.iron);
    m.anchor('seat', [0, H + 0.06, -D + 0.1], [0, 0, 0]);
    m.anchor('sleep', [0, H + 0.08, -D / 2], [0, -Math.PI / 2, 0]);
    m.collider([0, H / 2 + 0.03, -D / 2], [L, H + 0.06, D], 'cover_low');
    return { material: 'wood', breakable: false, interact: 'sleep', mount: 'wall', footprint_m: [L, D + 0.4] };
  },
});

/** Upright gun cabinet: glazed doors (parts) over a drawer. */
const gunCabinet = def({
  id: 'furn_gun_cabinet',
  name: 'Gun cabinet',
  category: CAT,
  defaults: { doorsOpen: 0 },
  variants: [{ id: 'open', name: 'Doors open', options: { doorsOpen: 1 } }],
  build({ o, rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark, PAL.woodWarm]);
    const W = 1.0, H = 2.0, D = 0.4;
    bx(b, [W, H, D], [0, H / 2, 0], wood, { skip: 'f' });
    decal(b, W - 0.08, H - 0.5, [0, 0.45 + (H - 0.5) / 2, -D / 2 + 0.06], PAL.velvet);
    bx(b, [W - 0.06, 0.4, 0.02], [0, 0.22, -D / 2 + 0.01], shade(wood, 0.06), { skip: 'k' });
    decal(b, 0.1, 0.03, [0, 0.25, -D / 2 - 0.002], PAL.brass);
    bx(b, [W - 0.08, 0.06, 0.2], [0, 0.48, -0.02], shade(wood, -0.25));
    for (let i = 0; i < 4; i++) {
      const x = -0.33 + i * 0.22;
      bx(b, [0.06, 0.03, 0.03], [x, 1.55, -0.08], shade(wood, -0.25));
      m.anchor(`slot_${i + 1}`, [x, 0.85, -0.02], [Math.PI / 2, 0, 0]);
    }
    bx(b, [W + 0.06, 0.08, D + 0.06], [0, H + 0.04, 0], shade(wood, -0.15));
    for (const sx of [-1, 1]) {
      const door = part(m, sx < 0 ? 'door_l' : 'door_r', [sx * W / 2, 0.45, -D / 2], (p) => {
        const dw = W / 2, dh = H - 0.47;
        p.box([0.05, dh, 0.03], [-sx * 0.025, dh / 2, -0.015], wood);
        p.box([0.05, dh, 0.03], [-sx * (dw - 0.025), dh / 2, -0.015], wood);
        p.box([dw - 0.1, 0.06, 0.03], [-sx * dw / 2, 0.03, -0.015], wood);
        p.box([dw - 0.1, 0.06, 0.03], [-sx * dw / 2, dh - 0.03, -0.015], wood);
        p.box([0.025, dh * 0.5, 0.005], [-sx * dw * 0.45, dh * 0.55, -0.02], 0xdff0f6, { rot: [0, 0, 0.35] });
        if (sx > 0) p.box([0.03, 0.06, 0.02], [-sx * (dw - 0.03), dh / 2, -0.04], PAL.brass);
      });
      door.rotation.y = -sx * o.doorsOpen * 1.6;
    }
    m.anchor('stand', [0, 0, -0.6], [0, Math.PI, 0]);
    m.collider([0, H / 2 + 0.04, 0], [W + 0.06, H + 0.08, D + 0.06], 'cover_high');
    return { material: 'wood', breakable: true, interact: 'loot', slots: 4, slot_note: 'slot_N: rifle upright, muzzle +Y, anchor at grip height.' };
  },
});

const keyRing = def({
  id: 'furn_key_ring_hook',
  name: 'Key ring on a hook',
  category: CAT,
  defaults: { hang: 1.5, keys: 3 },
  build({ o, rng, m, b }) {
    const y = o.hang;
    bx(b, [0.12, 0.16, 0.025], [0, y + 0.04, -0.0125], woodOf(rng));
    bx(b, [0.02, 0.02, 0.07], [0, y + 0.06, -0.05], PAL.ironDark);
    bx(b, [0.02, 0.04, 0.02], [0, y + 0.08, -0.08], PAL.ironDark);
    b.push([0, y - 0.03, -0.08], [Math.PI / 2 - 0.25, 0, 0]);
    ring(b, 0.07, 0, 8, 0.014, 0.014, PAL.ironDark);
    b.pop();
    const n = Math.max(1, Math.min(4, o.keys));
    for (let i = 0; i < n; i++) {
      const a = -0.5 + i * (1 / Math.max(1, n - 1));
      b.push([Math.sin(a) * 0.07, y - 0.1, -0.08], [0, 0, a * 0.6]);
      const c = i === 0 ? PAL.brass : PAL.iron;
      bx(b, [0.012, 0.12, 0.008], [0, -0.04, 0], c);
      bx(b, [0.04, 0.04, 0.008], [0, 0.03, 0], c);
      bx(b, [0.025, 0.012, 0.008], [0.015, -0.09, 0], c);
      b.pop();
    }
    m.collider([0, y, -0.05], [0.16, 0.3, 0.1], 'prop');
    return { material: 'metal', breakable: false, interact: 'loot', mount: 'wall', mass_kg: 0.4, note: 'Grabbing it unlocks the cells.' };
  },
});

/** Bank teller counter with a brass grille and arched windows. */
const tellerCage = def({
  id: 'furn_teller_cage',
  name: 'Bank teller cage (generator)',
  category: CAT,
  budget: 'large',
  defaults: { windows: 2 },
  variants: [{ id: 'three', name: 'Three windows', options: { windows: 3 } }, { id: 'one', name: 'One window', options: { windows: 1 } }],
  build({ o, rng, m, b }) {
    const n = Math.max(1, Math.min(4, o.windows));
    const ww = 1.2;
    const W = n * ww;
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark]);
    const brass = vary(rng, PAL.brass, 0.04);
    const H = 1.1;
    bx(b, [W, H, 0.6], [0, H / 2, 0], wood, { fc: { f: shade(wood, -0.05) } });
    bx(b, [W + 0.06, 0.05, 0.7], [0, H + 0.025, 0], PAL.stoneLight);
    for (let i = 0; i < n; i++) {
      const cx = -W / 2 + ww * (i + 0.5);
      decal(b, ww - 0.25, 0.6, [cx, 0.55, -0.302], shade(wood, 0.1));
      // grille
      const g0 = H + 0.05, gh = 1.0;
      for (const sx of [-1, 1]) {
        for (let k = 0; k < 3; k++) bx(b, [0.018, gh, 0.018], [cx + sx * (0.32 + k * 0.1), g0 + gh / 2, -0.1], brass, { skip: 'tb' });
        bx(b, [0.05, gh, 0.05], [cx + sx * (ww / 2 - 0.025), g0 + gh / 2, -0.1], shade(brass, -0.2), { skip: 'b' });
      }
      // arch window over the gap
      for (let k = 0; k < 5; k++) {
        const a = Math.PI * (k / 4);
        bx(b, [0.08, 0.03, 0.03], [cx + Math.cos(a) * 0.28, g0 + 0.55 + Math.sin(a) * 0.2, -0.1], brass, { rot: [0, 0, a + Math.PI / 2] });
      }
      bx(b, [0.6, 0.02, 0.03], [cx, g0 + 0.32, -0.1], brass);
      bx(b, [0.56, 0.008, 0.25], [cx, g0 + 0.004, -0.2], PAL.stoneLight); // money trough
      decal(b, 0.34, 0.08, [cx, g0 + 0.85, -0.12], PAL.ink);
      drawText(b, `${n - i}`, { height: 0.06, center: [cx, g0 + 0.85, -0.122], color: PAL.signGold });
      m.anchor(`customer_${n - i}`, [cx, 0, -0.7], [0, Math.PI, 0]);
      m.anchor(`teller_${n - i}`, [cx, 0, 0.7]);
    }
    bx(b, [W, 0.12, 0.08], [0, H + 1.1, -0.1], shade(brass, -0.25));
    m.collider([0, H / 2, 0], [W, H, 0.6], 'cover_low');
    m.collider([0, H + 0.6, -0.1], [W, 1.0, 0.08], 'wall', undefined, 'metal');
    return { material: 'wood', breakable: false, interact: 'shop', footprint_m: [W, 0.7], shoot_through_grille: true };
  },
});

/** Round vault door in a square steel frame. Door hinges on the left; the wheel spins on the door. */
const vaultDoor = def({
  id: 'furn_vault_door',
  name: 'Bank vault door',
  category: CAT,
  budget: 'large',
  defaults: { open: 0, wheel: 0 },
  variants: [{ id: 'open', name: 'Open', options: { open: 1.6 } }],
  build({ o, rng, m, b }) {
    const steel = vary(rng, PAL.steel, 0.04);
    const dark = shade(steel, -0.35);
    const S = 2.4, R = 0.95, cy = 1.15, T = 0.35;
    // frame: four blocks around a round opening (approximated by a dark octagon backing)
    bx(b, [S, 0.2, T], [0, 0.1, 0], dark);
    bx(b, [S, S - cy - R + 0.1, T], [0, cy + R + (S - cy - R + 0.1) / 2 - 0.05, 0], dark);
    bx(b, [(S - 2 * R) / 2, 2 * R, T], [-(R + (S - 2 * R) / 4), cy, 0], dark);
    bx(b, [(S - 2 * R) / 2, 2 * R, T], [R + (S - 2 * R) / 4, cy, 0], dark);
    b.push([0, cy, 0.1], [Math.PI / 2, 0, 0]);
    b.prism(R, 0.15, 12, [0, 0, 0], PAL.ironDark);
    b.pop();
    for (let i = 0; i < 4; i++) bx(b, [0.18, 0.18, 0.04], [(i % 2 ? 1 : -1) * (S / 2 - 0.14), i < 2 ? 0.34 : S - 0.12, -T / 2 - 0.02], steel, { skip: 'k' });
    drawText(b, 'TIME LOCK', { height: 0.07, center: [0, S - 0.12, -T / 2 - 0.005], color: PAL.gold });
    const door = part(m, 'door', [-R, cy, -T / 2], (p) => {
      p.push([R, 0, -0.12], [Math.PI / 2, 0, 0]);
      p.prism(R - 0.03, 0.24, 12, [0, 0, 0], steel);
      p.prism(R * 0.72, 0.03, 12, [0, -0.135, 0], shade(steel, 0.1));
      p.prism(0.12, 0.08, 8, [0, -0.17, 0], PAL.brass);
      p.pop();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        p.box([0.06, 0.06, 0.03], [R + Math.sin(a) * (R - 0.12), Math.cos(a) * (R - 0.12), -0.255], PAL.nickel);
      }
      p.box([0.12, 0.5, 0.12], [-0.02, 0.4, -0.08], dark);
      p.box([0.12, 0.5, 0.12], [-0.02, -0.4, -0.08], dark);
      p.box([0.2, 0.12, 0.02], [R, -0.45, -0.265], PAL.gold);
    });
    door.rotation.y = o.open;
    const wheel = part(m, 'wheel', [R, 0, -0.3], (p) => {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI;
        p.box([0.75, 0.04, 0.04], [0, 0, 0], PAL.brass, { rot: [0, 0, a] });
        for (const s of [-1, 1]) p.box([0.07, 0.07, 0.07], [Math.cos(a) * 0.38 * s, Math.sin(a) * 0.38 * s, 0], PAL.brass);
      }
      p.prism(0.07, 0.08, 8, [0, 0, 0], PAL.brass, { rot: [Math.PI / 2, 0, 0] });
    }, door);
    wheel.rotation.z = o.wheel;
    m.anchor('stand', [0.3, 0, -1.0], [0, Math.PI, 0]);
    m.anchor('wheel', [0, cy, -T / 2 - 0.3]);
    m.collider([-(S / 2 - (S - 2 * R) / 4), S / 2, 0], [(S - 2 * R) / 2, S, T], 'wall');
    m.collider([S / 2 - (S - 2 * R) / 4, S / 2, 0], [(S - 2 * R) / 2, S, T], 'wall');
    m.collider([0, cy, -T / 2 - 0.12], [2 * R, 2 * R, 0.24], 'door');
    return {
      material: 'metal', breakable: false, interact: 'open', footprint_m: [S, T + 0.3],
      parts_note: 'door hinges about Y at its left edge (positive opens toward -Z); wheel is a child of door, spins about Z.',
      note: 'Set into a 2.4 m wall opening. Dynamite-proof; the plot is not.',
    };
  },
});

/** A wall of safe-deposit boxes. One box (box_open) slides out as a part. */
const depositWall = def({
  id: 'furn_deposit_box_wall',
  name: 'Safe-deposit box wall',
  category: CAT,
  budget: 'large',
  defaults: { cols: 8, rows: 8, pulled: 0.3 },
  build({ o, rng, m, b }) {
    const C = o.cols, R = o.rows, cw = 0.24, rh = 0.18;
    const W = C * cw + 0.08, H = R * rh + 0.1;
    const brass = vary(rng, PAL.brass, 0.04);
    const base = 0.3;
    bx(b, [W, base, 0.5], [0, base / 2, -0.25], PAL.woodDark);
    bx(b, [W, H, 0.5], [0, base + H / 2, -0.25], shade(brass, -0.35), { skip: 'f' });
    decal(b, W, H, [0, base + H / 2, -0.5], shade(brass, -0.45));
    const pr = rng.int(1, R - 2), pc = rng.int(1, C - 2);
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (r === pr && c === pc) continue;
      const x = -W / 2 + 0.04 + (c + 0.5) * cw, y = base + 0.05 + (r + 0.5) * rh;
      decal(b, cw - 0.025, rh - 0.025, [x, y, -0.502], (r + c) % 2 ? brass : shade(brass, 0.08));
      decal(b, 0.02, 0.035, [x, y, -0.504], PAL.ink);
    }
    bx(b, [W + 0.08, 0.08, 0.56], [0, base + H + 0.04, -0.25], PAL.woodDark);
    const px = -W / 2 + 0.04 + (pc + 0.5) * cw, py = base + 0.05 + (pr + 0.5) * rh;
    decal(b, cw - 0.025, rh - 0.025, [px, py, -0.49], PAL.ink);
    part(m, 'box_open', [px, py, -0.5], (p) => {
      p.box([cw - 0.03, rh - 0.03, 0.45], [0, 0, 0.22], shade(brass, -0.15));
      p.box([cw - 0.025, rh - 0.025, 0.02], [0, 0, -0.005], brass);
      p.box([0.06, 0.02, 0.03], [0, 0, -0.03], PAL.ink);
    }).position.z -= o.pulled;
    m.anchor('stand', [0, 0, -1.0], [0, Math.PI, 0]);
    m.anchor('open_box', [px, py, -0.5]);
    m.collider([0, (base + H + 0.08) / 2, -0.25], [W + 0.08, base + H + 0.08, 0.56], 'cover_high');
    return { material: 'metal', breakable: false, interact: 'loot', mount: 'wall', boxes: C * R, footprint_m: [W, 0.56] };
  },
});

const ledgerDesk = def({
  id: 'furn_ledger_desk',
  name: "Clerk's standing ledger desk",
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodHoney, PAL.woodWarm, PAL.woodRed]);
    const W = 1.1, D = 0.6, H = 1.05;
    legs(b, W, D, H - 0.1, 0.06, shade(wood, -0.15), 0.03);
    bx(b, [W - 0.1, 0.03, D - 0.1], [0, 0.25, 0], shade(wood, -0.1));
    bookRow(b, rng, -W / 2 + 0.1, W / 2 - 0.1, 0.265, -0.15, 0.3, 0.28);
    bx(b, [W, 0.18, D], [0, H - 0.09, 0], wood);
    b.push([0, H + 0.05, 0], [0.18, 0, 0]);
    bx(b, [W + 0.04, 0.04, D + 0.04], [0, 0, 0], shade(wood, 0.06));
    bx(b, [0.6, 0.03, 0.42], [-0.05, 0.035, 0], PAL.paintCream);
    bx(b, [0.62, 0.02, 0.44], [-0.05, 0.01, 0], PAL.leatherDark);
    for (let i = 0; i < 6; i++) decal(b, 0.24, 0.008, [-0.2, 0.051, -0.15 + i * 0.055], PAL.ink, 't');
    for (let i = 0; i < 6; i++) decal(b, 0.24, 0.008, [0.1, 0.051, -0.15 + i * 0.055], i % 3 ? PAL.ink : PAL.signRed, 't');
    b.pop();
    bx(b, [W, 0.08, 0.1], [0, H + 0.12, D / 2 + 0.03], shade(wood, -0.1));
    bx(b, [0.06, 0.06, 0.06], [0.42, H + 0.19, D / 2 + 0.03], PAL.ink);
    bx(b, [0.005, 0.15, 0.005], [0.43, H + 0.27, D / 2 + 0.03], PAL.paintWhite, { rot: [0, 0, -0.3] });
    m.anchor('stand', [0, 0, -0.55], [0, Math.PI, 0]);
    m.collider([0, (H + 0.2) / 2, 0], [W + 0.04, H + 0.2, D + 0.04], 'cover_low');
    return { material: 'wood', breakable: true, interact: 'read', note: 'Standing desk, writing height 1.1 m.' };
  },
});

/** Raised judge's bench with a high-backed chair. The judge sits on the dais (anchor `judge`). */
const judgeBench = def({
  id: 'furn_judge_bench',
  name: "Judge's bench",
  category: CAT,
  budget: 'large',
  defaults: { width: 2.4 },
  build({ o, rng, m, b }) {
    const W = o.width;
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodDark]);
    const dais = 0.45;
    bx(b, [W + 0.6, dais, 1.6], [0, dais / 2, 0.4], shade(wood, -0.2));
    for (let s = 0; s < 2; s++) bx(b, [0.6, (s + 1) * 0.15, 0.3], [W / 2 + 0.6, ((s + 1) * 0.15) / 2, 0.7 - s * 0.3 + 0.3], shade(wood, -0.1));
    bx(b, [W, 1.35, 0.45], [0, 0.675, -0.2], wood);
    for (let i = 0; i < 3; i++) decal(b, W / 3 - 0.2, 0.8, [-W / 3 + i * (W / 3), 0.65, -0.426], shade(wood, 0.1));
    bx(b, [W + 0.1, 0.06, 0.6], [0, 1.38, -0.18], shade(wood, -0.15));
    // emblem: a gilt five-point-ish star on a roundel, our own
    b.push([0, 0.8, -0.43], [Math.PI / 2, 0, 0]);
    b.prism(0.16, 0.02, 10, [0, 0, 0], shade(wood, -0.3));
    b.pop();
    bx(b, [0.14, 0.14, 0.02], [0, 0.8, -0.445], PAL.gold, { rot: [0, 0, Math.PI / 4] });
    bx(b, [0.12, 0.12, 0.02], [0, 0.8, -0.448], PAL.gold);
    // gavel and block
    bx(b, [0.12, 0.03, 0.12], [0.4, 1.425, -0.25], PAL.woodDark);
    bx(b, [0.03, 0.03, 0.22], [0.55, 1.425, -0.25], PAL.woodHoney, { rot: [0, 0.4, 0] });
    bx(b, [0.11, 0.06, 0.06], [0.5, 1.44, -0.32], PAL.woodDark, { rot: [0, 0.4, 0] });
    // high-backed chair on the dais
    b.push([0, dais, 0.45]);
    simpleChair(b, shade(wood, -0.05), PAL.velvet, 'padded');
    bx(b, [0.5, 0.5, 0.06], [0, 1.15, 0.2], PAL.velvet);
    bx(b, [0.56, 0.08, 0.08], [0, 1.42, 0.2], shade(wood, -0.1));
    b.pop();
    m.anchor('judge', [0, dais + 0.47, 0.43]);
    m.anchor('stand', [0, dais, 0.6]);
    m.anchor('gavel', [0.5, 1.45, -0.32]);
    m.collider([0, 0.7, -0.2], [W, 1.41, 0.5], 'cover_high');
    m.collider([0, dais / 2, 0.5], [W + 0.6, dais, 1.4], 'floor');
    return {
      material: 'wood', breakable: false, interact: 'sit', seat_anchor: 'judge', footprint_m: [W + 1.2, 1.6], dais_height_m: dais,
      seat_note: 'The judge sits on a raised dais: anchor `judge` is at 0.92 m (0.45 m above the dais floor), so it is not named seat.',
    };
  },
});

const witnessStand = def({
  id: 'furn_witness_stand',
  name: 'Witness stand',
  category: CAT,
  defaults: {},
  build({ rng, m, b }) {
    const wood = woodOf(rng, [PAL.woodRed, PAL.woodWarm, PAL.woodDark]);
    const P = 0.12, W = 1.0, D = 0.9;
    bx(b, [W, P, D], [0, P / 2, 0], shade(wood, -0.2));
    bx(b, [W, 1.0, 0.06], [0, 0.5, -D / 2 + 0.03], wood);
    decal(b, W - 0.2, 0.55, [0, 0.5, -D / 2 - 0.002], shade(wood, 0.1));
    bx(b, [0.06, 1.0, D - 0.06], [-W / 2 + 0.03, 0.5, 0.03], wood);
    bx(b, [W + 0.06, 0.05, 0.14], [0, 1.02, -D / 2 + 0.03], shade(wood, -0.15));
    bx(b, [0.1, 0.05, 0.6], [-W / 2 + 0.03, 1.02, 0.03], shade(wood, -0.15));
    for (let i = 0; i < 4; i++) cyl(b, 0.02, 0.55, 4, [W / 2 - 0.03, P, -D / 2 + 0.1 + i * 0.22], shade(wood, -0.1));
    bx(b, [0.05, 0.04, D - 0.1], [W / 2 - 0.03, P + 0.57, 0], shade(wood, -0.15));
    bx(b, [0.16, 0.05, 0.22], [0.2, 1.07, -D / 2 + 0.03], PAL.leatherDark, { skip: 'b' }); // the Good Book
    bx(b, [0.14, 0.006, 0.2], [0.2, 1.097, -D / 2 + 0.03], PAL.gold, { skip: 'b' });
    b.push([0, P, 0.1]);
    simpleChair(b, wood, null, 'spindle');
    b.pop();
    m.anchor('seat', [0, P + 0.45, 0.08]);
    m.anchor('stand', [W / 2 + 0.4, 0, 0], [0, Math.PI / 2, 0]);
    m.collider([0, 0.52, 0], [W + 0.06, 1.04, D], 'cover_low');
    return { material: 'wood', breakable: false, interact: 'sit', seat_height_m: P + 0.45 };
  },
});

/** "DAYS SINCE LAST ROBBERY" board with a hang-on number card. */
const robberyBoard = def({
  id: 'furn_robbery_board',
  name: "Days-since-last-robbery board",
  category: CAT,
  budget: 'large',
  defaults: { days: -1, hang: 1.4 },
  variants: [{ id: 'zero', name: 'Zero days (again)', options: { days: 0 } }, { id: 'record', name: 'Record: 41', options: { days: 41 } }],
  build({ o, rng, m, b }) {
    const days = o.days >= 0 ? Math.floor(o.days) : rng.pick([0, 0, 1, 2, 3, 0, 7]);
    const y = o.hang;
    const W = 1.1, H = 0.8;
    const wood = woodOf(rng, [PAL.woodWarm, PAL.woodHoney]);
    bx(b, [W, H, 0.03], [0, y + H / 2, -0.015], vary(rng, PAL.paintGreen, 0.06), { skip: 'k' });
    for (const sy of [0, 1]) bx(b, [W + 0.06, 0.05, 0.05], [0, y + sy * H, -0.025], wood);
    for (const sx of [-1, 1]) bx(b, [0.05, H, 0.05], [sx * (W / 2 + 0.005), y + H / 2, -0.025], wood);
    drawText(b, 'DAYS SINCE', { height: 0.07, center: [0, y + H - 0.11, -0.032], color: PAL.chalk, maxWidth: W - 0.12 });
    drawText(b, 'LAST ROBBERY', { height: 0.07, center: [0, y + 0.1, -0.032], color: PAL.chalk, maxWidth: W - 0.12 });
    // number card on two nails
    bx(b, [0.46, 0.34, 0.012], [0, y + H / 2, -0.04], PAL.paintCream);
    for (const sx of [-1, 1]) bx(b, [0.015, 0.015, 0.03], [sx * 0.18, y + H / 2 + 0.15, -0.05], PAL.iron);
    drawText(b, String(days), { height: 0.24, center: [0, y + H / 2, -0.047], color: days === 0 ? PAL.signRed : PAL.ink, maxWidth: 0.4 });
    // chalk ledge with a stub of chalk
    bx(b, [W * 0.6, 0.03, 0.06], [0, y - 0.01, -0.06], wood);
    bx(b, [0.06, 0.015, 0.015], [0.2, y + 0.013, -0.06], PAL.chalk);
    m.anchor('number', [0, y + H / 2, -0.047]);
    m.collider([0, y + H / 2, -0.04], [W + 0.06, H + 0.05, 0.08], 'prop');
    return { material: 'wood', breakable: true, interact: 'read', mount: 'wall', days };
  },
});

export const lawEntries: KitEntry<any>[] = [
  sheriffDesk, swivelChair, cellBars, cellBunk, gunCabinet, keyRing, tellerCage, vaultDoor, depositWall, ledgerDesk,
  judgeBench, witnessStand, robberyBoard,
];
