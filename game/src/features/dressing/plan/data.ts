/**
 * The parts of data/world/world.json ("Territory" schema) that dressing reads. Pure types plus a
 * fallback that builds a minimal Territory from an engine WorldDef (placeholder worlds have rails
 * but no POIs or roads metadata).
 */
import type { WorldDef } from '../../../sim/worldDef';

export type XZ = [number, number];

export interface TStation { settlement: string | null; name: string; pos: XZ; chainage_m: number; platform_length_m?: number }
export interface TStructure {
  type: 'bridge' | 'trestle' | 'tunnel' | 'cutting' | 'embankment' | string;
  kind?: string; name: string; pos: XZ; chainage_m: number; length_m: number;
  crosses?: string; deck_elev_m?: number; max_height_m?: number; max_depth_m?: number; max_cover_m?: number;
}
export interface TRailLine {
  id: string; name: string; company: string; class: string; gauge_mm: number; double_track: boolean; private?: boolean;
  length_m: number; polyline: number[][];
  stations: TStation[]; structures: TStructure[];
  water_towers: { name: string; chainage_m: number; pos: XZ }[];
  sidings: { name: string; chainage_m: number; length_m: number }[];
  reversing_points?: XZ[];
}
export interface TRoad { id: string; name: string; type: string; width_m: number; connects?: string[]; polyline: number[][] }
export interface TCrossing { road: string; river: string; kind: 'bridge' | 'ford' | 'ferry' | string; pos: XZ; river_width_m: number; depth_m: number; name: string }
export interface TSettlement { id: string; name: string; region: string; centre: XZ; elev_m?: number; radius_m: number; pad_radius_m: number; population?: number; motto?: string; archetype?: string }
export interface TPoi { id: string; name: string; type: string; pos: XZ; elev_m?: number; region: string; description: string; tags?: string[] }
export interface TCompany { name: string; short: string; livery?: { primary: string; trim: string } }
export interface TRiver { id: string; name: string; polyline: number[][] }

export interface Territory {
  bounds: { x_min_m: number; x_max_m: number; z_min_m: number; z_max_m: number };
  rails: { companies: Record<string, TCompany>; lines: TRailLine[]; junctions?: { name: string; pos: XZ; lines: string[] }[] };
  roads: TRoad[];
  road_crossings: TCrossing[];
  settlements: TSettlement[];
  pois: TPoi[];
  rivers: TRiver[];
  cave_systems?: { id: string; name: string; anchor: XZ; entrances?: unknown[] }[];
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Accept the parsed world.json if it has the Territory shape, else null. */
export function asTerritory(raw: unknown): Territory | null {
  if (!isObj(raw) || !isObj(raw.rails) || !Array.isArray((raw.rails as Record<string, unknown>).lines)) return null;
  const r = raw as Record<string, unknown>;
  return {
    bounds: (r.bounds as Territory['bounds']) ?? { x_min_m: 0, x_max_m: 14000, z_min_m: 0, z_max_m: 12000 },
    rails: r.rails as Territory['rails'],
    roads: (r.roads as TRoad[]) ?? [],
    road_crossings: (r.road_crossings as TCrossing[]) ?? [],
    settlements: (r.settlements as TSettlement[]) ?? [],
    pois: (r.pois as TPoi[]) ?? [],
    rivers: (r.rivers as TRiver[]) ?? [],
    cave_systems: (r.cave_systems as Territory['cave_systems']) ?? [],
  };
}

/** A minimal Territory from an engine WorldDef: rails and roads only (placeholder worlds). */
export function territoryFromWorldDef(def: WorldDef): Territory {
  const lines: TRailLine[] = def.splines.filter((s) => s.kind === 'rail').map((s) => ({
    id: s.id, name: s.id, company: 'harrowgate_transcontinental', class: 'main', gauge_mm: 1435, double_track: false,
    length_m: 0, polyline: s.points_m.map((p, i) => [p[0], p[1], s.elevations_m?.[i] ?? 0]),
    stations: [], structures: [], water_towers: [], sidings: [],
  }));
  const roads: TRoad[] = def.splines.filter((s) => s.kind === 'road').map((s) => ({
    id: s.id, name: s.id, type: 'wagon_trail', width_m: s.width_m, polyline: s.points_m.map((p) => [p[0], p[1]]),
  }));
  return {
    bounds: { x_min_m: 0, x_max_m: def.size_m.x, z_min_m: 0, z_max_m: def.size_m.z },
    rails: { companies: { harrowgate_transcontinental: { name: 'Harrowgate Transcontinental', short: 'H.T.' } }, lines },
    roads, road_crossings: [], settlements: [], pois: [], rivers: [],
  };
}
