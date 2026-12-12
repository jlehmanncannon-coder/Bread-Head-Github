/**
 * Wires the rules package into the horse world: @rules/horse (stepHorse) as the driver and
 * @rules/genetics for coats and stats. Until they land the placeholder driver stays in place.
 */
import type { HorseWorld } from './horses';

export async function installRules(_w: HorseWorld): Promise<void> {
  // filled in when @rules/horse and @rules/genetics publish their index and README
}
