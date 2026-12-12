/** The title card, the first-run controls telegram and the folded pocket map. */
import type { ControlsManager } from './controls/manager';
import { actionGlyph } from './ui/glyph';
import { h } from './ui/dom';
import { drawMap, type MapLayers } from './world/mapRender';
import type { MapData } from './world/mapData';
import type { CompassMarker } from './api';

const LINES = [
  'The Territory, 1893. Every man out here is running from something.\nCash Calloway is running from about forty million dollars.',
  'A sad cowboy. A loyal gang. A very polite detective agency.\nAnd a railroad fortune nobody asked for.',
];

/** A wanted-bill title card. Non-blocking: any input or a few seconds dismisses it. */
export function titleCard(controls: ControlsManager, onDone: () => void, seconds = 7): HTMLElement {
  const line = LINES[Math.floor(Math.random() * LINES.length)]!;
  const el = h('div.titlecard', { role: 'img', 'aria-label': 'Off the Rails' },
    h('div.bill.paper', null,
      h('div.bill-top', { text: 'THE TERRITORY · 1893' }),
      h('div.rule.double'),
      h('div.bill-title', null, 'OFF', h('span.of', { text: 'THE' }), 'RAILS'),
      h('div.rule.double'),
      h('div.bill-sub', null, ...line.split('\n').flatMap((l, i) => (i ? [h('br'), l] : [l]))),
      h('div.bill-press', null, actionGlyph(controls, 'menu_confirm', { showMode: false, index: 0 }), 'Press anything to begin'),
      h('div.bill-small', { text: 'No minimap. No regrets. The management accepts no responsibility for the agency.' })));
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    el.classList.add('out');
    window.removeEventListener('keydown', finish, true);
    window.removeEventListener('mousedown', finish, true);
    setTimeout(() => { el.remove(); onDone(); }, 900);
  };
  window.addEventListener('keydown', finish, true);
  window.addEventListener('mousedown', finish, true);
  setTimeout(finish, seconds * 1000);
  (el as HTMLElement & { finish?: () => void }).finish = finish;
  return el;
}

/** The first-run controls card, drawn as a telegram. It becomes the old #hint element. */
export function fillFirstRun(host: HTMLElement, controls: ControlsManager): void {
  const rows: [string, string][] = [
    ['move_y', 'Walk about'], ['look_x', 'Look'], ['sprint', 'Sprint'], ['jump', 'Jump, vault, climb'], ['crouch', 'Crouch'],
    ['use_mount', 'Use, mount'], ['palaver', 'Palaver (hold for the Brim Dial)'], ['aim', 'Aim'], ['fire', 'Fire'],
    ['toggle_camera', 'First or third person'], ['map', 'Map (hold for the pocket map)'], ['pause', 'Pause'],
  ];
  host.className = 'firstrun paper';
  host.replaceChildren(
    h('div.firstrun-head', null, h('span', { text: 'WESTERN TELEGRAPH CO.' }), h('span', { text: 'CONTROLS STOP' })),
    h('div.firstrun-body', null, ...rows.flatMap(([a, l]) => [actionGlyph(controls, a, { showMode: true }), h('span', { text: `${l.toUpperCase()} STOP` })])),
    h('div.firstrun-foot', { text: 'Shown once. Settings, Interface brings it back. Click the view to take the reins.' }));
}

/** The folded pocket map in the lower-left corner (hold M, or pinned in settings). */
export class PocketMap {
  readonly el: HTMLElement;
  private canvas: HTMLCanvasElement;
  private t = 0;
  constructor(private readonly data: MapData) {
    this.canvas = h('canvas', { width: 480, height: 400 });
    this.el = h('div.pocketmap.paper', { hidden: true }, this.canvas);
  }
  update(dt: number, show: boolean, player: { x: number; z: number; heading: number }, markers: CompassMarker[], waypoint: { x: number; z: number } | null, discovered: ReadonlySet<string>, ui: number, fonts: { display: string; text: string }): void {
    if (this.el.hidden === show) this.el.hidden = !show;
    if (!show) { this.t = 0; return; }
    this.t -= dt;
    if (this.t > 0) return;
    this.t = 0.25;
    const g = this.canvas.getContext('2d');
    if (!g) return;
    const layers: MapLayers = { roads: true, rails: true, pois: true, labels: true, regions: true };
    drawMap(g, this.data, { cx: player.x, cz: player.z, scale: 0.16 * 2, w: this.canvas.width, h: this.canvas.height }, { layers, discovered, markers, waypoint, player, ui: ui * 2, font: fonts, pocket: true });
  }
}
