/**
 * What the interface needs from data/world/world.json (the Territory schema), in a compact form:
 * region polygons, water, rails by company, roads, settlements and points of interest. Pure; unit-tested.
 * Also the compass maths and region lookup.
 */
export type XZ = [number, number];

export interface MapRegion { id: string; name: string; level: 'region' | 'subregion'; parent: string | null; polygon: XZ[]; centroid: XZ; biome: string }
export interface MapLine { id: string; name: string; points: XZ[] }
export interface MapRail extends MapLine { company: string; cls: string }
export interface MapRoad extends MapLine { type: string }
export interface MapRiver extends MapLine { widths: number[] }
export interface MapSettlement { id: string; name: string; region: string; x: number; z: number; radius: number; population: number; motto: string; archetype: string; services: string[] }
export interface MapPoi { id: string; name: string; type: string; x: number; z: number; region: string; description: string }
export interface MapCompany { id: string; name: string; short: string; primary: string; trim: string; style: string }

export interface MapData {
  bounds: { x0: number; x1: number; z0: number; z1: number };
  title: string;
  regions: MapRegion[];
  rivers: MapRiver[];
  lakes: MapLine[];
  sea: XZ[];
  seaName: string;
  bayName: string;
  rails: MapRail[];
  companies: MapCompany[];
  roads: MapRoad[];
  settlements: MapSettlement[];
  pois: MapPoi[];
}

type Any = Record<string, unknown>;
const arr = (v: unknown): Any[] => (Array.isArray(v) ? (v as Any[]) : []);
const pts = (v: unknown): XZ[] => (Array.isArray(v) ? (v as number[][]).map((p) => [Number(p[0]), Number(p[1])] as XZ) : []);
const str = (v: unknown, d = ''): string => (typeof v === 'string' ? v : d);

export function centroid(poly: XZ[]): XZ {
  let a = 0, cx = 0, cz = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]!, [xj, zj] = poly[j]!;
    const f = xj * zi - xi * zj;
    a += f; cx += (xj + xi) * f; cz += (zj + zi) * f;
  }
  if (Math.abs(a) < 1e-9) {
    const n = poly.length || 1;
    return [poly.reduce((s, p) => s + p[0], 0) / n, poly.reduce((s, p) => s + p[1], 0) / n];
  }
  return [cx / (3 * a), cz / (3 * a)];
}

/** Build MapData from the parsed world.json object. Tolerates missing sections. */
export function buildMapData(world: Any): MapData {
  const b = (world.bounds ?? {}) as Any;
  const rails = (world.rails ?? {}) as Any;
  const coast = (world.coast ?? {}) as Any;
  const companies = Object.entries((rails.companies ?? {}) as Record<string, Any>).map(([id, c]) => ({
    id, name: str(c.name, id), short: str(c.short, id), primary: str((c.livery as Any | undefined)?.primary, '#222'), trim: str((c.livery as Any | undefined)?.trim, '#c9a227'), style: str(c.map_style),
  }));
  return {
    bounds: { x0: Number(b.x_min_m ?? 0), x1: Number(b.x_max_m ?? 14000), z0: Number(b.z_min_m ?? 0), z1: Number(b.z_max_m ?? 12000) },
    title: str((world.meta as Any | undefined)?.title, 'The Territory'),
    regions: arr(world.regions).map((r) => {
      const polygon = pts(r.polygon);
      return { id: str(r.id), name: str(r.name), level: r.level === 'subregion' ? 'subregion' : 'region', parent: (r.parent as string | null) ?? null, polygon, centroid: centroid(polygon), biome: str(r.biome) };
    }),
    rivers: arr(world.rivers).map((r) => ({ id: str(r.id), name: str(r.name), points: pts(r.polyline), widths: (Array.isArray(r.polyline) ? (r.polyline as number[][]).map((p) => Number(p[3] ?? 6)) : []) })),
    lakes: arr(world.lakes).map((l) => ({ id: str(l.id), name: str(l.name), points: pts(l.polygon) })),
    sea: pts(coast.sea_polygon),
    seaName: str(coast.sea_name, 'the sea'),
    bayName: str(coast.bay_name),
    rails: arr(rails.lines).map((l) => ({ id: str(l.id), name: str(l.name), company: str(l.company), cls: str(l.class), points: pts(l.polyline) })),
    companies,
    roads: arr(world.roads).map((r) => ({ id: str(r.id), name: str(r.name), type: str(r.type), points: pts(r.polyline) })),
    settlements: arr(world.settlements).map((s) => {
      const c = pts([s.centre])[0] ?? [0, 0];
      return { id: str(s.id), name: str(s.name), region: str(s.region), x: c[0], z: c[1], radius: Number(s.radius_m ?? 250), population: Number(s.population ?? 0), motto: str(s.motto), archetype: str(s.archetype), services: (s.services as string[] | undefined) ?? [] };
    }),
    pois: arr(world.pois).map((p) => {
      const c = pts([p.pos])[0] ?? [0, 0];
      return { id: str(p.id), name: str(p.name), type: str(p.type), x: c[0], z: c[1], region: str(p.region), description: str(p.description) };
    }),
  };
}

/** Simplify a polyline (Douglas-Peucker) for cheap drawing at low zoom. */
export function simplify(points: XZ[], tol: number): XZ[] {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack: [number, number][] = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, az] = points[a]!, [bx, bz] = points[b]!;
    const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz) || 1;
    let max = -1, idx = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, pz] = points[i]!;
      const d = Math.abs((px - ax) * dz - (pz - az) * dx) / len;
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol && idx > 0) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return points.filter((_, i) => keep[i]);
}

export function pointInPolygon(x: number, z: number, poly: XZ[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i]!, [xj, zj] = poly[j]!;
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/** The region (and subregion) containing a point. */
export function regionAt(data: MapData, x: number, z: number): { region: MapRegion | null; sub: MapRegion | null } {
  let region: MapRegion | null = null, sub: MapRegion | null = null;
  for (const r of data.regions) {
    if (!pointInPolygon(x, z, r.polygon)) continue;
    if (r.level === 'region' && !region) region = r;
    if (r.level === 'subregion' && !sub) sub = r;
  }
  return { region, sub };
}

export function settlementAt(data: MapData, x: number, z: number): MapSettlement | null {
  for (const s of data.settlements) if ((s.x - x) ** 2 + (s.z - z) ** 2 <= s.radius * s.radius) return s;
  return null;
}

// ---------- compass maths (degrees clockwise from north; north is -Z, east is +X) ----------

/** Camera yaw (radians, 0 looks north, positive turns toward west) to a compass heading in [0, 360). */
export function headingFromYaw(yaw: number): number {
  const d = (-yaw * 180) / Math.PI;
  return ((d % 360) + 360) % 360;
}

/** Bearing from one point to another, degrees clockwise from north, [0, 360). */
export function bearingTo(fx: number, fz: number, tx: number, tz: number): number {
  const d = (Math.atan2(tx - fx, -(tz - fz)) * 180) / Math.PI;
  return ((d % 360) + 360) % 360;
}

/** Signed difference bearing - heading in (-180, 180]. */
export function relBearing(bearing: number, heading: number): number {
  let r = (bearing - heading) % 360;
  if (r > 180) r -= 360;
  if (r <= -180) r += 360;
  return r;
}

export const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

/** "NW" for a heading. */
export function cardinal(heading: number): string {
  return CARDINALS[Math.round((((heading % 360) + 360) % 360) / 45) % 8]!;
}

/** Distance text: "340 m", "2.4 km". */
export function distanceText(m: number): string {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`;
}
