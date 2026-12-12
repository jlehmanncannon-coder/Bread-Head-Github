/**
 * Features: how gameplay is added without editing the engine.
 *
 * Each feature lives in its own folder, src/features/<name>/, owned by one programmer, and exports
 * `feature: GameFeature` from src/features/<name>/feature.ts. The loader below discovers them, so
 * nobody edits a shared registry file.
 *
 *   ?features=gunplay,npc   install only these (plus what they require)
 *   ?features=none          the bare engine
 *   ?lab=gunplay            after installing, run that feature's test scene (its lab hook)
 *
 * A feature that fails to load or install is reported and skipped; it never takes the others down.
 */
import type { Game } from './game';

/**
 * Typed handles features publish for each other on `game.api`. Declare yours by augmentation:
 *
 *   declare module '../../game/features' { interface FeatureApis { gunplay?: GunplayApi } }
 */
// eslint-disable-next-line @typescript-eslint/no-empty-interface
export interface FeatureApis {}

export interface GameFeature {
  /** Must equal the folder name under src/features. */
  readonly name: string;
  /** Lower installs first. Default 100. */
  readonly order?: number;
  /** Features that must be installed before this one. */
  readonly requires?: string[];
  /** Register systems, components, actions, HUD elements and event handlers. */
  install(game: Game): void | Promise<void>;
  /**
   * Build this feature's test scene (a shooting range, a paddock, an obstacle course...), move the
   * player there, and resolve when it is ready. Publish helpers for automated checks on `window.__lab`.
   */
  lab?(game: Game, query: URLSearchParams): void | Promise<void>;
}

export interface FeatureReport {
  installed: string[];
  failed: { name: string; error: string }[];
  lab: string | null;
}

declare global {
  interface Window {
    /** Set by the loader; a lab may add its own fields (for scripts/lab.cjs --eval). */
    __lab?: { name: string; ready: boolean; error?: string; [key: string]: unknown };
    __features?: FeatureReport;
  }
}

const loaders = import.meta.glob<{ feature: GameFeature }>('../features/*/feature.ts');

export async function installFeatures(game: Game, query: URLSearchParams): Promise<FeatureReport> {
  const report: FeatureReport = { installed: [], failed: [], lab: query.get('lab') };
  const only = query.get('features');
  const wanted = only === null ? null : only === 'none' ? [] : only.split(',').filter(Boolean);
  if (wanted && report.lab && !wanted.includes(report.lab)) wanted.push(report.lab);

  const available = new Map<string, () => Promise<{ feature: GameFeature }>>();
  for (const [path, load] of Object.entries(loaders)) available.set(path.split('/').slice(-2)[0]!, load);

  const loaded = new Map<string, GameFeature>();
  const fail = (name: string, e: unknown) => {
    const error = e instanceof Error ? `${e.message}` : String(e);
    report.failed.push({ name, error });
    console.error(`[feature ${name}] ${e instanceof Error ? e.stack ?? e.message : String(e)}`);
  };
  const load = async (name: string): Promise<GameFeature | null> => {
    if (loaded.has(name)) return loaded.get(name)!;
    const loader = available.get(name);
    if (!loader) { fail(name, new Error('no such feature folder')); return null; }
    try {
      const mod = await loader();
      if (!mod.feature || mod.feature.name !== name) throw new Error(`feature.ts must export \`feature\` with name "${name}"`);
      loaded.set(name, mod.feature);
      for (const dep of mod.feature.requires ?? []) await load(dep);
      return mod.feature;
    } catch (e) { fail(name, e); return null; }
  };
  for (const name of wanted ?? [...available.keys()]) await load(name);

  const ordered = [...loaded.values()].sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.name.localeCompare(b.name));
  const done = new Set<string>();
  const install = async (f: GameFeature): Promise<boolean> => {
    if (done.has(f.name)) return game.features.includes(f.name);
    done.add(f.name);
    for (const dep of f.requires ?? []) {
      const d = loaded.get(dep);
      if (!d || !(await install(d))) { fail(f.name, new Error(`requires "${dep}", which is not installed`)); return false; }
    }
    try {
      await f.install(game);
      game.features.push(f.name);
      report.installed.push(f.name);
      return true;
    } catch (e) { fail(f.name, e); return false; }
  };
  for (const f of ordered) await install(f);

  if (report.lab) {
    window.__lab = { name: report.lab, ready: false };
    const f = loaded.get(report.lab);
    try {
      if (!f || !game.features.includes(report.lab)) throw new Error(`feature "${report.lab}" is not installed`);
      if (!f.lab) throw new Error(`feature "${report.lab}" has no lab`);
      await f.lab(game, query);
      window.__lab.ready = true;
    } catch (e) {
      fail(report.lab, e);
      window.__lab.error = e instanceof Error ? e.message : String(e);
      window.__lab.ready = true;
    }
  }
  window.__features = report;
  return report;
}
