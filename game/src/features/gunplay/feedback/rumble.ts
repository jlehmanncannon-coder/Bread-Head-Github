/**
 * Controller rumble (design/gunplay.md J.7) through the Gamepad API's dual-rumble actuator, where the
 * browser has one. Only used when the last input came from a pad; silently does nothing otherwise.
 */
interface Actuator { playEffect?(type: string, params: { duration: number; strongMagnitude: number; weakMagnitude: number; startDelay?: number }): Promise<unknown> }

export class Rumble {
  enabled = true;
  /** Set by the feature from the last-used device. */
  padActive = false;

  play(strong: number, weak: number, ms: number): void {
    if (!this.enabled || !this.padActive || typeof navigator.getGamepads !== 'function') return;
    for (const pad of navigator.getGamepads()) {
      if (!pad || !pad.connected) continue;
      const act = (pad as Gamepad & { vibrationActuator?: Actuator }).vibrationActuator;
      act?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp01(strong), weakMagnitude: clamp01(weak) })?.catch(() => undefined);
      return;
    }
  }

  /** J.7 shot: strong = clamp(impulse / 15, 0.2, 1), weak 0.6, 60 to 140 ms by impulse. */
  shot(impulseNs: number): void {
    const strong = Math.min(1, Math.max(0.2, impulseNs / 15));
    this.play(strong, 0.6, 60 + Math.min(80, Math.max(0, (impulseNs - 4) * 8)));
  }
  cycle(): void { this.play(0, 0.2, 30); }
  cock(): void { this.play(0, 0.15, 20); }
  insert(): void { this.play(0, 0.1, 20); }
  hit(): void { this.play(0, 0.25, 25); }
  kill(): void { this.play(0.2, 0.3, 40); }
  tick(): void { this.play(0, 0.15, 15); }
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
