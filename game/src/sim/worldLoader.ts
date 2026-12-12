/**
 * Validation for WorldDef JSON (e.g. data/world/world.json).
 * Pure: takes an already-parsed object; fetching lives in the game layer.
 * Errors list every problem with a JSON path, e.g. `regions[3].palette.ground: expected "#rrggbb"`.
 */
import type { WorldDef } from './worldDef';

export class WorldDefError extends Error {
  constructor(public readonly issues: string[], source = 'WorldDef') {
    super(`${source} is invalid (${issues.length} problem${issues.length === 1 ? '' : 's'}):\n  - ${issues.slice(0, 40).join('\n  - ')}${issues.length > 40 ? `\n  ... and ${issues.length - 40} more` : ''}`);
    this.name = 'WorldDefError';
  }
}

type Obj = Record<string, unknown>;
const ID_RE = /^[a-z][a-z0-9_]*$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function validateWorldDef(input: unknown, source = 'WorldDef'): WorldDef {
  const issues: string[] = [];
  const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
  const num = (o: Obj, k: string, path: string, opt: { min?: number; max?: number; int?: boolean; optional?: boolean } = {}): void => {
    const v = o[k];
    if (v === undefined && opt.optional) return;
    if (typeof v !== 'number' || !Number.isFinite(v)) { issues.push(`${path}.${k}: expected a finite number, got ${JSON.stringify(v)}`); return; }
    if (opt.int && !Number.isInteger(v)) issues.push(`${path}.${k}: expected an integer, got ${v}`);
    if (opt.min !== undefined && v < opt.min) issues.push(`${path}.${k}: must be >= ${opt.min}, got ${v}`);
    if (opt.max !== undefined && v > opt.max) issues.push(`${path}.${k}: must be <= ${opt.max}, got ${v}`);
  };
  const str = (o: Obj, k: string, path: string, re?: RegExp, what?: string, optional = false): void => {
    const v = o[k];
    if (v === undefined && optional) return;
    if (typeof v !== 'string') { issues.push(`${path}.${k}: expected a string, got ${JSON.stringify(v)}`); return; }
    if (re && !re.test(v)) issues.push(`${path}.${k}: expected ${what ?? re.source}, got "${v}"`);
  };
  const points = (o: Obj, k: string, path: string, min: number): void => {
    const v = o[k];
    if (!Array.isArray(v)) { issues.push(`${path}.${k}: expected an array of [x, z] points`); return; }
    if (v.length < min) issues.push(`${path}.${k}: needs at least ${min} points, got ${v.length}`);
    v.forEach((p, i) => {
      if (!Array.isArray(p) || p.length !== 2 || !p.every((c) => typeof c === 'number' && Number.isFinite(c))) {
        issues.push(`${path}.${k}[${i}]: expected [x, z] numbers, got ${JSON.stringify(p)}`);
      }
    });
  };

  if (!isObj(input)) throw new WorldDefError(['root: expected a JSON object'], source);
  const w = input;
  if (w.format !== 'off_the_rails_world') issues.push(`format: expected "off_the_rails_world", got ${JSON.stringify(w.format)}`);
  if (w.version !== 1) issues.push(`version: expected 1, got ${JSON.stringify(w.version)}`);
  str(w, 'id', 'root', ID_RE, 'snake_case id');
  str(w, 'name', 'root');
  num(w, 'seed', 'root', { int: true });
  num(w, 'sea_level_m', 'root');
  if (!isObj(w.size_m)) issues.push('size_m: expected { x, z }');
  else { num(w.size_m, 'x', 'size_m', { min: 1 }); num(w.size_m, 'z', 'size_m', { min: 1 }); }

  const g = w.base_elevation;
  if (!isObj(g)) issues.push('base_elevation: expected an object');
  else {
    num(g, 'spacing_m', 'base_elevation', { min: 1 });
    num(g, 'cols', 'base_elevation', { min: 4, int: true });
    num(g, 'rows', 'base_elevation', { min: 4, int: true });
    if (!Array.isArray(g.heights_m)) issues.push('base_elevation.heights_m: expected an array of numbers');
    else {
      const expected = (g.cols as number) * (g.rows as number);
      if (g.heights_m.length !== expected) issues.push(`base_elevation.heights_m: expected cols*rows = ${expected} values, got ${g.heights_m.length}`);
      const bad = g.heights_m.findIndex((h) => typeof h !== 'number' || !Number.isFinite(h));
      if (bad >= 0) issues.push(`base_elevation.heights_m[${bad}]: expected a finite number, got ${JSON.stringify(g.heights_m[bad])}`);
    }
  }

  const regionIds = new Set<string>();
  if (!Array.isArray(w.regions) || w.regions.length === 0) issues.push('regions: expected a non-empty array');
  else w.regions.forEach((r, i) => {
    const p = `regions[${i}]`;
    if (!isObj(r)) { issues.push(`${p}: expected an object`); return; }
    str(r, 'id', p, ID_RE, 'snake_case id');
    if (typeof r.id === 'string') { if (regionIds.has(r.id)) issues.push(`${p}.id: duplicate id "${r.id}"`); regionIds.add(r.id); }
    str(r, 'name', p);
    points(r, 'polygon_m', p, 3);
    num(r, 'blend_m', p, { min: 0 });
    if (!isObj(r.noise)) issues.push(`${p}.noise: expected an object`);
    else {
      const n = r.noise, np = `${p}.noise`;
      num(n, 'amplitude_m', np, { min: 0 });
      num(n, 'wavelength_m', np, { min: 1 });
      num(n, 'octaves', np, { min: 1, max: 8, int: true });
      num(n, 'ridged', np, { min: 0, max: 1 });
      num(n, 'persistence', np, { min: 0, max: 1 });
      num(n, 'offset_m', np, { optional: true });
      num(n, 'warp_m', np, { optional: true, min: 0 });
      num(n, 'terrace_m', np, { optional: true, min: 0 });
      num(n, 'terrace_strength', np, { optional: true, min: 0, max: 1 });
    }
    if (!isObj(r.palette)) issues.push(`${p}.palette: expected an object`);
    else {
      const c = r.palette, cp = `${p}.palette`;
      for (const k of ['ground', 'ground_alt', 'high', 'steep']) str(c, k, cp, HEX_RE, '"#rrggbb"');
      str(c, 'snow', cp, HEX_RE, '"#rrggbb"', true);
      num(c, 'high_from_m', cp);
      num(c, 'snow_from_m', cp, { optional: true });
    }
    if (!isObj(r.scatter)) issues.push(`${p}.scatter: expected an object`);
    else {
      const s = r.scatter, sp = `${p}.scatter`;
      for (const k of ['trees_per_ha', 'rocks_per_ha', 'cacti_per_ha', 'shrubs_per_ha', 'grass_per_ha']) num(s, k, sp, { min: 0, max: 20000 });
      num(s, 'conifer_ratio', sp, { min: 0, max: 1 });
    }
  });
  str(w, 'default_region_id', 'root');
  if (typeof w.default_region_id === 'string' && regionIds.size && !regionIds.has(w.default_region_id)) {
    issues.push(`default_region_id: "${w.default_region_id}" does not match any region id`);
  }

  const splineIds = new Set<string>();
  if (!Array.isArray(w.splines)) issues.push('splines: expected an array (may be empty)');
  else w.splines.forEach((s, i) => {
    const p = `splines[${i}]`;
    if (!isObj(s)) { issues.push(`${p}: expected an object`); return; }
    str(s, 'id', p, ID_RE, 'snake_case id');
    if (typeof s.id === 'string') { if (splineIds.has(s.id)) issues.push(`${p}.id: duplicate id "${s.id}"`); splineIds.add(s.id); }
    if (s.kind !== 'river' && s.kind !== 'road' && s.kind !== 'rail') issues.push(`${p}.kind: expected "river" | "road" | "rail", got ${JSON.stringify(s.kind)}`);
    points(s, 'points_m', p, 2);
    num(s, 'width_m', p, { min: 0.5 });
    num(s, 'falloff_m', p, { min: 0 });
    num(s, 'depth_m', p, { optional: true, min: 0 });
    num(s, 'smoothing_m', p, { optional: true, min: 0 });
    const npts = Array.isArray(s.points_m) ? s.points_m.length : 0;
    for (const k of ['elevations_m', 'widths_m', 'depths_m']) {
      const v = s[k];
      if (v === undefined) continue;
      if (!Array.isArray(v) || v.length !== npts || !v.every((x) => typeof x === 'number' && Number.isFinite(x))) {
        issues.push(`${p}.${k}: expected ${npts} finite numbers (one per point)`);
      }
    }
  });

  if (w.plateaus !== undefined) {
    if (!Array.isArray(w.plateaus)) issues.push('plateaus: expected an array');
    else w.plateaus.forEach((q, i) => {
      const p = `plateaus[${i}]`;
      if (!isObj(q)) { issues.push(`${p}: expected an object`); return; }
      str(q, 'id', p, ID_RE, 'snake_case id');
      if (q.mode !== 'mesa' && q.mode !== 'pad') issues.push(`${p}.mode: expected "mesa" | "pad", got ${JSON.stringify(q.mode)}`);
      if (!Array.isArray(q.centre_m) || q.centre_m.length !== 2 || !q.centre_m.every((c) => typeof c === 'number')) issues.push(`${p}.centre_m: expected [x, z]`);
      num(q, 'radius_m', p, { min: 1 });
      num(q, 'edge_m', p, { min: 0 });
      num(q, 'elevation_m', p);
    });
  }
  if (w.lakes !== undefined) {
    if (!Array.isArray(w.lakes)) issues.push('lakes: expected an array');
    else w.lakes.forEach((l, i) => {
      const p = `lakes[${i}]`;
      if (!isObj(l)) { issues.push(`${p}: expected an object`); return; }
      str(l, 'id', p, ID_RE, 'snake_case id');
      points(l, 'polygon_m', p, 3);
      num(l, 'surface_m', p);
      num(l, 'depth_m', p, { min: 0 });
    });
  }

  if (!isObj(w.colors)) issues.push('colors: expected an object');
  else for (const k of ['shore', 'water_shallow', 'water_deep', 'road', 'rail_bed', 'river_bed']) str(w.colors, k, 'colors', HEX_RE, '"#rrggbb"');

  if (issues.length) throw new WorldDefError(issues, source);
  return input as unknown as WorldDef;
}

/**
 * Parse JSON text and validate. Accepts the engine's WorldDef format directly, or the world
 * agent's Territory schema (converted by territoryAdapter.ts). Throws WorldDefError.
 */
export function parseWorldDef(text: string, source = 'world.json', adapt?: (obj: unknown, source: string) => WorldDef | null): WorldDef {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch (e) {
    throw new WorldDefError([`not valid JSON: ${(e as Error).message}`], source);
  }
  const adapted = adapt ? adapt(parsed, source) : null;
  return validateWorldDef(adapted ?? parsed, source);
}
