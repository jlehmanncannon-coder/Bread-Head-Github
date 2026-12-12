/**
 * The range's on-screen tools (plain DOM): the weapon rack list, the tuning panel (multipliers a designer
 * wants while tuning) and the last-shot readout. Clicking the list or a slider releases pointer lock;
 * click the view again to look around.
 */
import type { Game } from '../../../game/game';
import type { Gunplay, ShotReport } from '../gunplay';
import type { WeaponListing } from '../catalog';

export interface LabPanel {
  setWeapon(id: string): void;
  toggle(): void;
  readout(r: ShotReport | null, gp: Gunplay): void;
}

const CSS = `
#gp-lab { position:absolute; top:10px; right:10px; width:300px; pointer-events:auto; font:12px/1.35 ui-monospace,Menlo,Consolas,monospace; color:#f3e8cf; }
#gp-lab .box { background:#1b140dd9; border:1px solid #6b5636; border-radius:4px; padding:7px 9px; margin-bottom:6px; }
#gp-lab h4 { margin:0 0 4px; font:600 12px Georgia,serif; letter-spacing:.06em; color:#ffd27a; text-transform:uppercase; }
#gp-lab .rack { max-height:210px; overflow:auto; }
#gp-lab .rack div { cursor:pointer; padding:1px 4px; border-radius:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
#gp-lab .rack div:hover { background:#3a2c1c; }
#gp-lab .rack div.on { background:#6b4a22; color:#fff; }
#gp-lab .rack .cat { color:#b9a47c; font-size:10px; margin-top:4px; cursor:default; }
#gp-lab label { display:flex; align-items:center; gap:6px; }
#gp-lab label span { width:92px; }
#gp-lab input[type=range] { flex:1; }
#gp-lab .v { width:36px; text-align:right; }
#gp-lab pre { margin:0; white-space:pre-wrap; }
#gp-lab .keys { color:#b9a47c; font-size:11px; }
`;

export function mountPanel(game: Game, gp: Gunplay, list: WeaponListing[], onPick: (id: string) => void): LabPanel {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const root = document.createElement('div');
  root.id = 'gp-lab';
  game.hud.appendChild(root);
  const stop = (e: Event) => e.stopPropagation();
  root.addEventListener('mousedown', stop);

  // rack
  const rackBox = el(root, 'div', 'box');
  el(rackBox, 'h4').textContent = 'Weapon rack';
  const rack = el(rackBox, 'div', 'rack');
  const rows = new Map<string, HTMLElement>();
  let lastCat = '';
  for (const w of list) {
    if (w.category !== lastCat) { el(rack, 'div', 'cat').textContent = w.category; lastCat = w.category; }
    const d = el(rack, 'div');
    d.textContent = w.name;
    d.title = `${w.id} (${w.actionType})`;
    d.onclick = () => onPick(w.id);
    rows.set(w.id, d);
  }
  el(rackBox, 'div', 'keys').textContent = ', . cycle  1-7 Draw Points  P refill/reset  O panel  V camera  Z Gilded Hour';

  // tuning
  const tuneBox = el(root, 'div', 'box');
  el(tuneBox, 'h4').textContent = 'Tuning';
  const T = gp.tuning;
  const slider = (label: string, key: keyof typeof T, min: number, max: number, apply: () => void) => {
    const l = el(tuneBox, 'label');
    el(l, 'span').textContent = label;
    const r = el(l, 'input') as HTMLInputElement;
    r.type = 'range'; r.min = String(min); r.max = String(max); r.step = '0.05'; r.value = String(T[key]);
    const v = el(l, 'span', 'v');
    v.textContent = T[key].toFixed(2);
    r.oninput = () => { T[key] = Number(r.value); v.textContent = T[key].toFixed(2); apply(); };
  };
  const mods = () => gp.applyTuning();
  const baseFov = game.cameraRig.settings.fov;
  slider('recoil ×', 'recoil', 0.2, 2, mods);
  slider('sway ×', 'sway', 0, 2.5, mods);
  slider('aim time ×', 'aimTime', 0.4, 2, mods);
  slider('hip FOV ×', 'fov', 0.7, 1.3, () => game.cameraRig.setFov(baseFov * T.fov));
  slider('look sens ×', 'sensitivity', 0.3, 2.5, () => undefined);
  slider('ADS sens ×', 'adsSensitivity', 0.3, 2, () => undefined);
  slider('shake ×', 'shake', 0, 2, () => undefined);
  slider('smoke ×', 'smoke', 0, 2, () => undefined);

  // readout
  const outBox = el(root, 'div', 'box');
  el(outBox, 'h4').textContent = 'Last shot';
  const pre = el(outBox, 'pre');
  let last = '';

  return {
    setWeapon(id) {
      for (const [k, d] of rows) d.classList.toggle('on', k === id);
      rows.get(id)?.scrollIntoView({ block: 'nearest' });
    },
    toggle() { root.style.display = root.style.display === 'none' ? '' : 'none'; },
    readout(r, g) {
      const s = g.stats();
      const h = g.hudState();
      const lat = g.latency.samples;
      const latTxt = lat.length ? `${lat[lat.length - 1]} steps (max ${Math.max(...lat.slice(-20))})` : '-';
      let t = `${h.name || '(nothing drawn)'}  ${h.loaded}/${h.capacity}  +${h.reserve}\n`;
      t += `spread ${(h.spread_rad * 180 / Math.PI).toFixed(2)}°  ads ${((g.player.out?.ads ?? 0) * 100).toFixed(0)}%\n`;
      t += `input→shot ${latTxt}\n`;
      if (r) {
        t += `v0 ${r.speedMps.toFixed(0)} m/s  σ ${r.spreadDeg.toFixed(2)}°  θ0 ${(r.zeroElevationRad * 1000).toFixed(2)} mrad\n`;
        if (r.hit) {
          const x = r.hit;
          t += `hit ${x.what}${x.zone ? ` [${x.zone}]` : ''} (${x.material}, ${x.outcome})\n`;
          t += `range ${x.distanceM.toFixed(1)} m  flight ${(x.flightS * 1000).toFixed(0)} ms\n`;
          t += `energy ${x.energyJ.toFixed(0)} J  speed ${x.speedMps.toFixed(0)} m/s\n`;
          t += `drop ${x.dropM.toFixed(2)} m  vs sight line ${x.poiM >= 0 ? '+' : ''}${x.poiM.toFixed(2)} m\n`;
        } else t += 'in flight / no impact yet\n';
      }
      t += `live ${s.live}  ballistics ${s.ballisticsMs.toFixed(3)} ms/step  smoke ${s.smoke}`;
      if (t !== last) { pre.textContent = t; last = t; }
    },
  };
}

function el(parent: HTMLElement, tag: string, cls?: string): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  parent.appendChild(e);
  return e;
}
