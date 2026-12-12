/**
 * The model lookup: kit entry id -> KitModel, with the stand-in as the fallback. Kit areas are loaded
 * lazily (dynamic import) so the feature installs fast; an area that fails to load (someone mid-edit)
 * only costs its models, which then fall back to stand-ins.
 */
import type { KitEntry, KitModel } from '@kit/core';
import { buildStandin } from './standins';
import type { BuildingPlan, PropPlan } from './types';

const AREAS = ['town', 'city', 'rural', 'rail', 'props', 'vehicles', 'interior'] as const;

export class Catalog {
  readonly entries = new Map<string, KitEntry<Record<string, unknown>>>();
  readonly failedAreas: string[] = [];
  /** Entry ids asked for but missing (stand-ins used instead). */
  readonly missing = new Set<string>();
  /** Ids that threw while building (stand-ins used instead). */
  readonly broken = new Map<string, string>();
  readonly used = new Map<string, number>();
  buildMs = 0;
  builds = 0;

  async load(): Promise<void> {
    const loaders: Record<string, () => Promise<{ entries: KitEntry<any>[] }>> = {
      town: () => import('@kit/areas/town'),
      city: () => import('@kit/areas/city'),
      rural: () => import('@kit/areas/rural'),
      rail: () => import('@kit/areas/rail'),
      props: () => import('@kit/areas/props'),
      vehicles: () => import('@kit/areas/vehicles'),
      interior: () => import('@kit/areas/interior'),
    };
    await Promise.all(AREAS.map(async (a) => {
      try {
        const mod = await loaders[a]!();
        for (const e of mod.entries) if (!this.entries.has(e.id)) this.entries.set(e.id, e);
      } catch (err) {
        this.failedAreas.push(a);
        console.warn(`[settlements] kit area ${a} failed to load; its models use stand-ins`, err);
      }
    }));
  }

  has(id: string): boolean { return this.entries.has(id); }

  /** Build any entry (kit or 'standin:<shape>'). Never throws. */
  build(entry: string, options: Record<string, unknown>, seed: number, fallback: () => KitModel): KitModel {
    const t0 = performance.now();
    let m: KitModel;
    try {
      if (entry.startsWith('standin:')) m = buildStandin(entry.slice(8), options, seed);
      else {
        const e = this.entries.get(entry);
        if (!e) { this.missing.add(entry); m = fallback(); }
        else m = e.build(options, seed);
      }
    } catch (err) {
      this.broken.set(entry, err instanceof Error ? err.message : String(err));
      m = fallback();
    }
    this.used.set(entry, (this.used.get(entry) ?? 0) + 1);
    this.buildMs += performance.now() - t0;
    this.builds++;
    return m;
  }

  building(b: BuildingPlan, o: { interior: boolean; lit: boolean }): KitModel {
    const options: Record<string, unknown> = { ...b.options, lit: o.lit };
    if ('interior' in options || b.entry.startsWith('town_')) options.interior = o.interior;
    if (b.entry === 'city_block' || b.entry === 'city_tenement') options.interiorGround = o.interior;
    return this.build(b.entry, options, b.seed, () => buildStandin(b.kind === 'house' ? 'box' : 'box', {
      w: b.w, d: b.d, storeys: Math.max(1, b.storeys), style: b.style, paint: (b.options.paint as string) ?? 'cream', signText: b.signText, roof: b.roof === 'flat' ? 'flat' : 'gable',
    }, b.seed));
  }

  prop(p: PropPlan): KitModel {
    return this.build(p.entry, p.options ?? {}, p.seed, () => buildStandin('kiosk', { w: 1, d: 1 }, p.seed));
  }
}
