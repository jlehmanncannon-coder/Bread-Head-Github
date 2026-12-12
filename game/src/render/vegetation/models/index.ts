/**
 * Registry of every vegetation model, with a generic fallback per kind so a species without a
 * model still renders (as a simple tree, bush or rock).
 */
import { PartBuilder } from '@kit/core/builder';
import { Rng } from '@kit/core/random';
import { SPECIES, type SpeciesDef } from '../species';
import { leafBox, trunk } from './kit';
import type { Lod, ModelSet, ModelSpec } from './types';
import { models as prairie } from './prairie';
import { models as rocks } from './rocks';
import { models as whisperpines } from './whisperpines';
import { models as hollerhorns } from './hollerhorns';
import { models as buttermilk } from './buttermilk';
import { models as hickory } from './hickory';
import { models as bayou } from './bayou';
import { models as scorch } from './scorch';
import { models as delta } from './delta';

export const MODELS: ModelSet = { ...prairie, ...rocks, ...whisperpines, ...hollerhorns, ...buttermilk, ...hickory, ...bayou, ...scorch, ...delta };

function fallback(sp: SpeciesDef): ModelSpec {
  return {
    build(b: PartBuilder, v: number, lod: Lod) {
      const H = sp.height, R = sp.radius;
      const k = 1 + (v - 1) * 0.08;
      if (sp.kind === 'tree') {
        if (lod < 2) trunk(b, R * 0.12, H * 0.45, '#6b4a30');
        leafBox(b, [R * 1.6 * k, H * 0.6, R * 1.6 * k], [0, H * 0.65, 0], '#5c8a3c');
      } else if (sp.kind === 'rock') {
        b.box([R * 1.6, H, R * 1.3], [0, H / 2, 0], '#b4b4b4', { rot: [0, v * 0.7, 0.1] });
      } else if (sp.kind === 'cactus') {
        b.box([R * 0.4, H, R * 0.4], [0, H / 2, 0], '#5e8c52');
      } else if (sp.kind === 'wood') {
        b.box([R * 2, H, H], [0, H / 2, 0], '#8a6a48');
      } else {
        leafBox(b, [R * 1.4 * k, H, R * 1.4 * k], [0, H / 2, 0], sp.kind === 'water' ? '#5a8a3a' : '#7a9a48');
      }
    },
  };
}

/** Build one variant of a species at one LOD into a fresh PartBuilder. */
export function buildModel(speciesIndex: number, variant: number, lod: Lod): PartBuilder {
  const sp = SPECIES[speciesIndex];
  const spec = MODELS[sp.id] ?? fallback(sp);
  const b = new PartBuilder();
  // same seed for every LOD, so a variant's mid and far models can follow the near one's silhouette
  const rng = new Rng((speciesIndex + 1) * 7919 + variant * 131);
  spec.build(b, variant, lod, rng);
  if (b.triangleCount === 0) fallback(sp).build(b, variant, lod, rng);
  return b;
}

export function hasModel(id: string): boolean { return id in MODELS; }
