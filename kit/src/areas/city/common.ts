import type { BlockInfo } from './block';

/** Standard meta for anything built on the block system. */
export function blockMeta(info: BlockInfo, type: string, extra: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    footprint_m: [r2(info.W), r2(info.D)],
    storeys: info.N,
    type,
    material: info.o.material,
    has_interior: info.o.interiorGround,
    roof_height_m: r2(info.roofY),
    ...extra,
  };
}

export function meta(
  type: string,
  footprint: [number, number],
  storeys: number,
  material: string,
  roofHeight: number,
  hasInterior = false,
  extra: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    footprint_m: [r2(footprint[0]), r2(footprint[1])],
    storeys,
    type,
    material,
    has_interior: hasInterior,
    roof_height_m: r2(roofHeight),
    ...extra,
  };
}

export const r2 = (v: number) => Math.round(v * 100) / 100;
