/** Plain-DOM debug overlay. Text is rebuilt at most `hz` times per second. */
export class DebugOverlay {
  readonly el: HTMLPreElement;
  visible = true;
  private last = 0;
  constructor(parent: HTMLElement, private hz = 4) {
    this.el = document.createElement('pre');
    this.el.id = 'debug-overlay';
    parent.appendChild(this.el);
  }
  setVisible(v: boolean): void { this.visible = v; this.el.style.display = v ? 'block' : 'none'; }
  /** `lines` is only evaluated when the overlay refreshes. */
  update(now: number, lines: () => string[]): void {
    if (!this.visible || now - this.last < 1000 / this.hz) return;
    this.last = now;
    this.el.textContent = lines().join('\n');
  }
}
