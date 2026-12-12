/**
 * Shooting feedback on screen (design/gunplay.md J.1, J.6, E.6, F.5):
 * - a crosshair whose gap is the real spread cone (bloom included), fading out as the sights come up;
 * - the honest-hit reticle pulse: 60 ms dot grow, white for a hit, gold for a kill, nothing on a miss;
 * - optional classic markers (cross body, diamond head, circle kill), off by default;
 * - the blocked-shot glyph in third person;
 * - the Gilded Hour's warm grade and vignette, and the Tick's ring pulse;
 * - a minimal weapon and ammunition read-out, only when the HUD feature is absent.
 * Plain DOM, transforms and opacity only, nothing that forces layout per frame.
 */
import type { WeaponHudState } from '../api';
import { CROSSHAIR } from '../tuning';

const CSS = `
#gp-root { position:absolute; inset:0; pointer-events:none; }
#gp-xhair { position:absolute; left:50%; top:50%; width:0; height:0; }
#gp-xhair .t { position:absolute; background:#fff8ea; box-shadow:0 0 1.5px #000c; }
#gp-xhair .h { width:${CROSSHAIR.armPx}px; height:2px; top:-1px; }
#gp-xhair .v { width:2px; height:${CROSSHAIR.armPx}px; left:-1px; }
#gp-dot { position:absolute; left:50%; top:50%; width:4px; height:4px; margin:-2px; border-radius:50%; background:#fff8ea; box-shadow:0 0 2px #000; }
#gp-pulse { position:absolute; left:50%; top:50%; width:10px; height:10px; margin:-5px; border-radius:50%; background:#fff; opacity:0; }
#gp-marker { position:absolute; left:50%; top:50%; width:22px; height:22px; margin:-11px; opacity:0; }
#gp-blocked { position:absolute; left:50%; top:50%; width:16px; height:16px; margin:-8px; border:2px solid #ff6a50; border-radius:50%; opacity:0; }
#gp-blocked:after { content:''; position:absolute; left:-2px; top:6px; width:16px; height:2px; background:#ff6a50; transform:rotate(-45deg); }
#gp-tick { position:absolute; left:50%; top:50%; width:44px; height:44px; margin:-22px; border:2px solid #ffd27a; border-radius:50%; opacity:0; }
#gp-gild { position:absolute; inset:0; opacity:0; background: radial-gradient(ellipse at center, rgba(255,226,168,0.10) 40%, rgba(120,70,10,0.55) 100%); mix-blend-mode:multiply; }
#gp-gild2 { position:absolute; inset:0; opacity:0; background: rgba(255,226,168,0.35); mix-blend-mode:multiply; }
#gp-ammo { position:absolute; right:22px; bottom:20px; text-align:right; font:600 15px/1.2 Georgia, serif; color:#fff3d6; text-shadow:0 1px 2px #000c; }
#gp-ammo .n { font-size:30px; }
#gp-ammo .r { opacity:0.75; font-size:16px; }
#gp-ammo .w { opacity:0.85; font-size:13px; letter-spacing:0.04em; }
#gp-ammo .rl { color:#ffcf7a; font-size:12px; }
#gp-flash { position:absolute; inset:0; opacity:0; box-shadow: inset 0 0 120px 30px rgba(200,40,20,0.7); }
`;

export interface CrosshairFrame {
  /** Spread cone half-angle, radians. */
  spreadRad: number;
  /** Vertical FOV of the world camera, degrees. */
  vfovDeg: number;
  /** 0..1 ADS progress (fades the crosshair in first person). */
  ads: number;
  firstPerson: boolean;
  drawn: boolean;
  blocked: boolean;
  /** 0..1 Gilded Hour grade. */
  gilded: number;
  dt: number;
}

export class ShootingHud {
  readonly root: HTMLDivElement;
  private readonly xhair: HTMLDivElement;
  private readonly arms: HTMLDivElement[] = [];
  private readonly dot: HTMLDivElement;
  private readonly pulse: HTMLDivElement;
  private readonly marker: HTMLDivElement;
  private readonly blocked: HTMLDivElement;
  private readonly tick: HTMLDivElement;
  private readonly gild: HTMLDivElement;
  private readonly gild2: HTMLDivElement;
  private readonly ammo: HTMLDivElement;
  private readonly flash: HTMLDivElement;
  private pulseT = 1;
  private pulseKill = false;
  private markerT = 1;
  private tickT = 1;
  private flashT = 1;
  private lastAmmo = '';
  classicMarkers = false;
  showAmmo = true;

  constructor(parent: HTMLElement) {
    const style = document.createElement('style');
    style.textContent = CSS + '\n#crosshair { visibility: hidden !important; }';
    document.head.appendChild(style);
    this.root = div(parent, 'gp-root');
    this.gild = div(this.root, 'gp-gild');
    this.gild2 = div(this.root, 'gp-gild2');
    this.flash = div(this.root, 'gp-flash');
    this.xhair = div(this.root, 'gp-xhair');
    for (const c of ['h', 'h', 'v', 'v']) { const a = div(this.xhair); a.className = `t ${c}`; this.arms.push(a); }
    this.dot = div(this.root, 'gp-dot');
    this.pulse = div(this.root, 'gp-pulse');
    this.marker = div(this.root, 'gp-marker');
    this.blocked = div(this.root, 'gp-blocked');
    this.tick = div(this.root, 'gp-tick');
    this.ammo = div(this.root, 'gp-ammo');
  }

  /** J.1: confirm in the frame the projectile resolves the hit. */
  hitConfirm(kind: 'body' | 'head' | 'kill'): void {
    this.pulseT = 0;
    this.pulseKill = kind === 'kill';
    if (this.classicMarkers) {
      this.markerT = 0;
      this.marker.innerHTML = kind === 'kill'
        ? '<svg width="22" height="22"><circle cx="11" cy="11" r="8" fill="none" stroke="#ffd27a" stroke-width="2.5"/></svg>'
        : kind === 'head'
          ? '<svg width="22" height="22"><path d="M11 2 L20 11 L11 20 L2 11 Z" fill="none" stroke="#fff" stroke-width="2.5"/></svg>'
          : '<svg width="22" height="22"><path d="M4 4 L9 9 M18 4 L13 9 M4 18 L9 13 M18 18 L13 13" stroke="#fff" stroke-width="2.5"/></svg>';
    }
  }

  /** The Tick: a thin ring pulse on the reticle. */
  tickPulse(): void { this.tickT = 0; }

  /** Directional edge flash when the player is hit (J.6), or a near-miss vignette pulse (weak). */
  edgeFlash(strength: number): void { this.flashT = 1 - Math.min(1, strength); }

  update(f: CrosshairFrame): void {
    // crosshair gap from the spread cone: pixels = tan(spread) / tan(vfov / 2) * half height
    const halfH = window.innerHeight / 2;
    const gap = Math.max(CROSSHAIR.minGapPx, (Math.tan(f.spreadRad) / Math.tan((f.vfovDeg * Math.PI) / 360)) * halfH);
    const a = CROSSHAIR.armPx;
    this.arms[0]!.style.transform = `translate(${-gap - a}px,0)`;
    this.arms[1]!.style.transform = `translate(${gap}px,0)`;
    this.arms[2]!.style.transform = `translate(0,${-gap - a}px)`;
    this.arms[3]!.style.transform = `translate(0,${gap}px)`;
    const show = f.drawn ? (f.firstPerson ? Math.max(0, 1 - f.ads * 1.6) : 1 - f.ads * 0.4) : 0;
    this.xhair.style.opacity = show.toFixed(2);
    this.dot.style.opacity = (f.drawn ? (f.firstPerson ? Math.max(0, 1 - f.ads * 1.4) : 1) : 0.6).toFixed(2);
    // reticle pulse (60 ms)
    this.pulseT += f.dt;
    const p = this.pulseT / CROSSHAIR.pulseS;
    if (p < 1.6) {
      const s = 0.6 + Math.min(1, p) * 1.2;
      this.pulse.style.opacity = (p < 1 ? 1 : Math.max(0, 1 - (p - 1) / 0.6)).toFixed(2);
      this.pulse.style.transform = `scale(${s.toFixed(2)})`;
      this.pulse.style.background = this.pulseKill ? '#ffc94a' : '#ffffff';
    } else this.pulse.style.opacity = '0';
    this.markerT += f.dt;
    this.marker.style.opacity = this.markerT < 0.25 ? (1 - this.markerT / 0.25).toFixed(2) : '0';
    this.blocked.style.opacity = f.blocked && f.drawn && !f.firstPerson ? '1' : '0';
    this.tickT += f.dt;
    this.tick.style.opacity = this.tickT < 0.18 ? (0.9 * (1 - this.tickT / 0.18)).toFixed(2) : '0';
    this.tick.style.transform = `scale(${(0.7 + this.tickT * 2).toFixed(2)})`;
    this.gild.style.opacity = f.gilded.toFixed(2);
    this.gild2.style.opacity = f.gilded.toFixed(2);
    this.flashT = Math.min(1, this.flashT + f.dt * 5);
    this.flash.style.opacity = (1 - this.flashT).toFixed(2);
  }

  /** Minimal weapon read-out (used only when the HUD feature does not provide one). */
  updateAmmo(s: WeaponHudState): void {
    if (!this.showAmmo || !s.weaponId) { if (this.lastAmmo !== '') { this.ammo.innerHTML = ''; this.lastAmmo = ''; } return; }
    const key = `${s.weaponId}|${s.loaded}|${s.capacity}|${s.reserve}|${s.reloading}|${s.ammoId}`;
    if (key === this.lastAmmo) return;
    this.lastAmmo = key;
    this.ammo.innerHTML = `<div class="w">${esc(s.name)}</div><span class="n">${s.loaded}</span><span class="r"> / ${s.reserve}</span>` +
      (s.reloading ? '<div class="rl">reloading</div>' : '');
  }

  setVisible(v: boolean): void { this.root.style.display = v ? '' : 'none'; }
}

function div(parent: HTMLElement, id?: string): HTMLDivElement {
  const d = document.createElement('div');
  if (id) d.id = id;
  parent.appendChild(d);
  return d;
}
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
