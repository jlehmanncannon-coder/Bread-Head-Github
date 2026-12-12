/** Debug console (toggle with `): teleport, time of day, camera, FOV. Commands are data-free and easy to add. */
import type { Game } from './game';

export type Command = { help: string; run: (g: Game, args: string[]) => string };

export const COMMANDS: Record<string, Command> = {
  help: { help: 'list commands', run: () => Object.entries(COMMANDS).map(([k, c]) => `${k.padEnd(6)} ${c.help}`).join('\n') },
  tp: {
    help: 'tp <x> <z> [y]  teleport (world metres; y only for fly cam)',
    run: (g, a) => {
      const [x, z, y] = a.map(Number);
      if (!Number.isFinite(x) || !Number.isFinite(z)) return 'usage: tp <x> <z> [y]';
      g.teleport(x, z, Number.isFinite(y) ? y : undefined);
      return `teleported to ${x.toFixed(1)}, ${z.toFixed(1)}`;
    },
  },
  pos: { help: 'print player / camera position', run: (g) => { const p = g.player.transform.pos, c = g.cameraRig.pos; return `player ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${p.z.toFixed(1)}  camera ${c.x.toFixed(1)} ${c.y.toFixed(1)} ${c.z.toFixed(1)}`; } },
  time: { help: 'time <hours>  set time of day (0-24)', run: (g, a) => { const h = Number(a[0]); if (!Number.isFinite(h)) return 'usage: time <hours>'; g.clock.hours = ((h % 24) + 24) % 24; return `time ${g.clock.hours.toFixed(2)}`; } },
  daylen: { help: 'daylen <seconds>  real seconds per game day (0 = freeze)', run: (g, a) => { g.clock.dayLength_s = Math.max(0, Number(a[0]) || 0); return `day length ${g.clock.dayLength_s}s`; } },
  cam: { help: 'cam tp|fp|fly', run: (g, a) => { if (a[0] !== 'tp' && a[0] !== 'fp' && a[0] !== 'fly') return 'usage: cam tp|fp|fly'; g.setCameraMode(a[0]); return `camera ${a[0]}`; } },
  fly: { help: 'toggle fly camera', run: (g) => { g.setCameraMode(g.cameraRig.mode === 'fly' ? 'tp' : 'fly'); return `camera ${g.cameraRig.mode}`; } },
  speed: { help: 'speed <m/s>  fly-cam speed', run: (g, a) => { g.cameraRig.settings.flySpeed = Math.max(1, Number(a[0]) || 40); return `fly speed ${g.cameraRig.settings.flySpeed}`; } },
  fov: { help: 'fov <degrees>', run: (g, a) => { g.cameraRig.setFov(Number(a[0]) || 70); return `fov ${g.cameraRig.settings.fov}`; } },
  stats: { help: 'print engine stats as JSON', run: (g) => JSON.stringify(g.stats(), null, 1) },
};

export class DebugConsole {
  readonly el: HTMLDivElement;
  private input: HTMLInputElement;
  private log: HTMLPreElement;
  open = false;

  constructor(parent: HTMLElement, private game: Game) {
    this.el = document.createElement('div');
    this.el.id = 'console';
    this.log = document.createElement('pre');
    this.input = document.createElement('input');
    this.input.spellcheck = false;
    this.input.placeholder = 'help · tp 7000 6000 · time 18 · cam fly';
    this.el.append(this.log, this.input);
    parent.appendChild(this.el);
    this.input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.code === 'Enter') { this.exec(this.input.value); this.input.value = ''; }
      if (e.code === 'Backquote' || e.code === 'Escape') { e.preventDefault(); this.toggle(false); }
    });
    this.el.style.display = 'none';
  }

  toggle(open = !this.open): void {
    this.open = open;
    this.el.style.display = open ? 'block' : 'none';
    this.game.input.enabled = !open;
    if (open) { if (document.pointerLockElement) document.exitPointerLock(); setTimeout(() => this.input.focus(), 0); }
  }

  exec(line: string): string {
    const [name, ...args] = line.trim().split(/\s+/);
    if (!name) return '';
    const cmd = COMMANDS[name.toLowerCase()];
    let out: string;
    try { out = cmd ? cmd.run(this.game, args) : `unknown command "${name}" (try help)`; } catch (e) { out = String(e); }
    this.log.textContent = (`> ${line}\n${out}\n` + (this.log.textContent ?? '')).slice(0, 4000);
    return out;
  }
}
