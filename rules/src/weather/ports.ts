/**
 * What weather needs from outside. Weather is a pure function of (data, world seed, game time); the runtime only
 * needs to know where the listener (the player's camera) is, so it can place lightning and report the region.
 */

export interface WeatherListener {
  /** Listener position, m (+X east, +Z south). */
  x: number;
  z: number;
  /** Region id the listener stands in (data/world/world.json). */
  region: string;
  /** Ground wetness and dry grass at the listener, for grass-fire ignition (optional; default: the region's ground). */
  dryGrassAt?(x: number, z: number): boolean;
  /** Elevation of the listener, m (temperature lapse). */
  elevM?: number;
  /** The listener is inside the Grand Terminus urban sub-region (coal smog). */
  urban?: boolean;
}
