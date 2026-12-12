/**
 * Fixed-timestep accumulator. The simulation always advances in `step` increments; rendering
 * interpolates between the previous and current sim state with `alpha`.
 */
export class FixedStepper {
  accumulator = 0;
  /** Total simulated time in seconds. */
  simTime = 0;
  /** Total fixed steps executed. */
  tick = 0;

  constructor(public readonly step = 1 / 60, public readonly maxStepsPerFrame = 8, public readonly maxFrameDt = 0.25) {}

  /**
   * Advance by a real frame delta, calling `stepFn` zero or more times.
   * Returns the number of steps run; `alpha` is then accumulator/step in [0,1).
   */
  advance(frameDt: number, stepFn: (dt: number, tick: number) => void): number {
    this.accumulator += Math.min(Math.max(frameDt, 0), this.maxFrameDt);
    let steps = 0;
    while (this.accumulator >= this.step && steps < this.maxStepsPerFrame) {
      stepFn(this.step, this.tick);
      this.accumulator -= this.step;
      this.simTime += this.step;
      this.tick++;
      steps++;
    }
    // spiral-of-death guard: drop the backlog we could not run
    if (steps === this.maxStepsPerFrame && this.accumulator >= this.step) this.accumulator = this.accumulator % this.step;
    return steps;
  }

  get alpha(): number { return this.accumulator / this.step; }
}
