/**
 * Looks for a figure: palette, which parts are shown (hat, moustache, vest...), build (girth, height).
 * Deterministic from a seed and a role.
 *
 * The colour tables below are the client's own PLACEHOLDER dressing (colour and part toggles on the rig's
 * own boxes). When the kit wardrobe's OUTFITS are wired (see wardrobe.ts), an outfit's body colours replace
 * these and its pieces are drawn on top.
 */
import * as THREE from 'three';
import { Rng, hashString } from '@rules/core';
import { GROUP, PALETTE_SLOTS, SLOT, type SlotName } from './crowd/rigParts';

export interface Looks {
  role: string;
  /** Hex colour per palette slot. */
  colors: Record<SlotName, string>;
  /** Linear RGB per slot, for the renderer. */
  linear: Float32Array;
  /** Group bits (crowd/rigParts GROUPS). */
  mask: number;
  /** Torso and hips width (x) and depth (z) scale. 1 is the rig. */
  girth: number;
  belly: number;
  /** Uniform figure scale. */
  height: number;
  /** Kit wardrobe outfit id when one was chosen. */
  outfit: string | null;
}

const SKIN = ['#f1c6a6', '#eab48c', '#d9a07a', '#c68a62', '#a86d4a', '#8a5638', '#6b4129', '#f4d3bd'];
const HAIR = ['#1f1a17', '#3b2618', '#6a3f22', '#8a5a2b', '#b5651d', '#d8b46a', '#9a9a9a', '#e8e4dc', '#4a2a1a'];
const EYES = ['#1c1c22', '#2a1d14', '#1d2633'];

interface RoleStyle {
  shirt: string[]; vest: string[]; pants: string[]; boots: string[]; hat: string[]; band: string[]; bandana: string[];
  pHat: number; pVest: number; pBandana: number; pMoustache: number; pHolster: number;
  girth: [number, number];
}

const ROLES: Record<string, RoleStyle> = {
  townsfolk: {
    shirt: ['#e9dcc0', '#f2efe6', '#b9cde0', '#c9b27a', '#d8d2c4', '#9fb39a', '#c98b7a', '#e6d7a8'],
    vest: ['#7b4a2b', '#3a2f2a', '#5b2a2f', '#3f4a3a', '#6d6a64', '#2f3646'],
    pants: ['#46658f', '#5a4632', '#4a4a4a', '#2c2c30', '#7d6a4f', '#3c4a5c'],
    boots: ['#5a3520', '#3a2416', '#2a2220'],
    hat: ['#b98a52', '#8a6238', '#6e6a62', '#2b2622', '#d9c7a0', '#5a4632'],
    band: ['#3b2618', '#1c1814', '#6e2a22'],
    bandana: ['#c8372d', '#2f4f8f', '#d9a441'],
    pHat: 0.8, pVest: 0.55, pBandana: 0.25, pMoustache: 0.5, pHolster: 0.1, girth: [0.94, 1.22],
  },
  rancher: {
    shirt: ['#a33a2e', '#6f8fb0', '#d9c7a0', '#8a5a3a'], vest: ['#6b4423', '#4a3a2a'],
    pants: ['#46658f', '#3c4a5c', '#6b5236'], boots: ['#5a3520', '#3a2416'],
    hat: ['#b98a52', '#d9c7a0', '#8a6238'], band: ['#3b2618'], bandana: ['#c8372d', '#2f4f8f', '#e0b33c'],
    pHat: 0.97, pVest: 0.5, pBandana: 0.7, pMoustache: 0.55, pHolster: 0.5, girth: [0.98, 1.2],
  },
  lawman: {
    shirt: ['#f2efe6', '#d8d2c4', '#c9c2b0'], vest: ['#1f1c1a', '#2a2522'], pants: ['#2c2c30', '#4a4a4a', '#3a3328'],
    boots: ['#1f1814'], hat: ['#1f1c1a', '#3a3328', '#6e6a62'], band: ['#8a6238', '#1c1814'], bandana: ['#1c1c22'],
    pHat: 1, pVest: 1, pBandana: 0.15, pMoustache: 0.75, pHolster: 1, girth: [1.0, 1.18],
  },
  outlaw: {
    shirt: ['#6e2a22', '#4a3a2a', '#6b6258', '#8a7a5a', '#2f3a2f'], vest: ['#1f1c1a', '#3b2618', '#2f2a26'],
    pants: ['#2c2c30', '#4a3a2a', '#5a4632'], boots: ['#2a1a10', '#3a2416'], hat: ['#2b2622', '#3b2618', '#5a4632'],
    band: ['#6e2a22', '#1c1814'], bandana: ['#8f1f1a', '#1c1c22', '#c8372d'],
    pHat: 0.95, pVest: 0.8, pBandana: 0.9, pMoustache: 0.65, pHolster: 1, girth: [0.92, 1.15],
  },
  agent: {
    shirt: ['#f4f2ec'], vest: ['#2e3036', '#3a3c44'], pants: ['#2e3036', '#3a3c44'], boots: ['#141416'],
    hat: ['#18181a', '#2e3036'], band: ['#4a4a52'], bandana: ['#18181a', '#5b1f2a'],
    pHat: 1, pVest: 1, pBandana: 1, pMoustache: 0.6, pHolster: 0.2, girth: [0.95, 1.12],
  },
  gentry: {
    shirt: ['#f4f2ec', '#ece4d4'], vest: ['#4a1f4f', '#1f3f2f', '#5b1f2a', '#2a2f4a'], pants: ['#6e6a64', '#4a4a52', '#2c2c30'],
    boots: ['#141416'], hat: ['#18181a', '#6e6a62'], band: ['#5b1f2a', '#18181a'], bandana: ['#d9c7a0', '#5b1f2a'],
    pHat: 0.9, pVest: 1, pBandana: 0.6, pMoustache: 0.8, pHolster: 0, girth: [1.05, 1.3],
  },
  gang: {
    shirt: ['#8a5a3a', '#c9b27a', '#6f8fb0', '#a33a2e', '#e9dcc0'], vest: ['#7b4a2b', '#3a2f2a', '#5b2a2f'],
    pants: ['#46658f', '#5a4632', '#3c4a5c'], boots: ['#5a3520', '#3a2416'], hat: ['#b98a52', '#8a6238', '#2b2622'],
    band: ['#3b2618', '#6e2a22'], bandana: ['#c8372d', '#2f4f8f', '#1c1c22'],
    pHat: 1, pVest: 0.8, pBandana: 0.8, pMoustache: 0.6, pHolster: 1, girth: [0.95, 1.2],
  },
};

/** Clothing role for a faction when none is given. */
export function roleForFaction(faction: string): string {
  switch (faction) {
    case 'law': case 'lawmen': case 'town_security': case 'railroad_guards': case 'company_police': return 'lawman';
    case 'outlaw': case 'outlaw_rival': case 'rival_gang': case 'bounty_hunters': return 'outlaw';
    case 'plunkett': case 'plunkett_agency': return 'agent';
    case 'gang': case 'player_gang': return 'gang';
    case 'gentry': return 'gentry';
    case 'rancher': return 'rancher';
    default: return 'townsfolk';
  }
}

const tint = (hex: string, k: number): string => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return `#${c.getHexString()}`;
};

/** Deterministic looks for (role, seed). */
export function makeLooks(role: string, seed: number): Looks {
  const st = ROLES[role] ?? ROLES.townsfolk!;
  const rng = new Rng((seed >>> 0) ^ hashString(`looks:${role}`));
  const skin = rng.pick(SKIN);
  const age = rng.next();
  const hair = age > 0.85 ? rng.pick(['#9a9a9a', '#e8e4dc']) : rng.pick(HAIR);
  const pants = rng.pick(st.pants);
  const colors: Record<SlotName, string> = {
    skin, shirt: rng.pick(st.shirt), vest: rng.pick(st.vest), pants, boots: rng.pick(st.boots),
    hat: rng.pick(st.hat), hatBand: rng.pick(st.band), bandana: rng.pick(st.bandana), belt: rng.pick(['#2f2016', '#3a2416', '#1c1814']),
    buckle: rng.pick(['#e0b33c', '#c0c0c8', '#b08a3a']), hair, eyes: rng.pick(EYES),
    skinShade: tint(skin, 0.86), trousers: pants, sleeves: '', cuffs: '',
  };
  colors.sleeves = colors.shirt;
  colors.cuffs = colors.vest;
  let mask = 0;
  const on = (g: number) => { mask |= 1 << g; };
  on(GROUP.body); on(GROUP.brows); on(GROUP.mouth);
  if (rng.chance(st.pHat)) on(GROUP.hat);
  if (rng.chance(0.9)) on(GROUP.hair);
  if (rng.chance(0.65)) on(GROUP.sideburns);
  if (rng.chance(st.pMoustache)) on(GROUP.moustache);
  if (rng.chance(st.pVest)) on(GROUP.vest);
  if (rng.chance(st.pBandana)) on(GROUP.bandana);
  if (rng.chance(st.pHolster)) on(GROUP.holster);
  const girth = rng.range(st.girth[0], st.girth[1]);
  const looks: Looks = {
    role, colors, linear: new Float32Array(PALETTE_SLOTS * 3), mask, girth,
    belly: girth * rng.range(0.98, 1.12), height: rng.range(0.95, 1.05), outfit: null,
  };
  refreshLinear(looks);
  return looks;
}

/** The player's looks: the rig's default palette, everything shown. */
export function playerLooks(): Looks {
  const looks = makeLooks('gang', 1893);
  return looks;
}

export function refreshLinear(l: Looks): void {
  const c = new THREE.Color();
  for (const [name, i] of Object.entries(SLOT) as [SlotName, number][]) {
    c.set(l.colors[name]);
    l.linear[i * 3] = c.r; l.linear[i * 3 + 1] = c.g; l.linear[i * 3 + 2] = c.b;
  }
}

/** Long johns, for when the trousers come down. */
export const LONG_JOHNS = '#c23b2e';
