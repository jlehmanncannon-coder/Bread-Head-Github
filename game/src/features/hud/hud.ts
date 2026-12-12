/**
 * The interface: owns the layers inside #hud, implements game.api.hud, and runs one cheap update per frame
 * that only writes to the DOM when a value changes.
 */
import * as THREE from 'three';
import type { Game } from '../../game/game';
import type { System } from '../../sim/entities';
import type { Effect } from '@rules/core';
import type {
  ChoiceOption, ChoiceSettings, CompassMarker, CompassReading, CrosshairState, FibExcuse, HudApi, HudSettingsApi, PromptOptions, ReflexCardView, ReflexHandle, Witness,
} from './api';
import type { WeaponHudState } from '../gunplay/api';
import type { HorseHudState } from '../horse/api';
import { ControlsManager } from './controls/manager';
import { gestureGlyphs } from './controls/glyphs';
import { SettingsStore, SUBTITLE_SCALE, type Settings } from './settings';
import { classCell, domStats, formatMoney, h } from './ui/dom';
import { refreshGlyphs } from './ui/glyph';
import { Compass } from './core/compass';
import { DamageIndicator, HorsePanel, Reticle, TopRight, Vitals, WeaponPanel, CoverPanel, type FrameCtx } from './core/panels';
import { Banner, Objective, Prompts, Subtitles, Toasts } from './core/messages';
import { effectLine } from './core/feed';
import { readCover, readNumber, readPool, readWanted } from './core/readings';
import { ChoiceView, FibView, ReflexView, witnessList } from './dialogue/dialogue';
import { Book, frontPage, journalPage, panelPage, satchelPage } from './menus/book';
import { settingsPage } from './menus/settingsPage';
import { MapPage } from './menus/mapPage';
import { PocketMap, PocketWheel, fillFirstRun, titleCard } from './screens';
import { bearingTo, buildMapData, distanceText, headingFromYaw, regionAt, settlementAt, type MapData } from './world/mapData';

type Slot = 'health' | 'stamina' | 'nerve' | 'weapon' | 'horse' | 'cover' | 'decency' | 'wanted' | 'compass' | 'money';

export const FONTS = { display: "'OTR Ultra', 'Rockwell Extra Bold', Georgia, serif", text: "'OTR Zilla', 'Rockwell', Georgia, serif" };

const REGION_LINES: Record<string, string> = {
  hollerhorn_mountains: 'Snow, mines, and men who will not stop talking about ore.',
  the_whisperpines: 'Very tall trees. Keep your voice down.',
  buttermilk_valley: 'Orchards, old money, and your mother’s friends.',
  hickory_hollows: 'Coal, moonshine, and a long memory.',
  big_lonesome: 'Tallgrass, cattle, and a great deal of sky.',
  the_scorch: 'Mesas, canyons, and a spa that did not work out.',
  mudcat_bayou: 'Stilts, gators, and an opinion about strangers.',
  the_gilded_delta: 'Industry, wealth, and the smell of both.',
};

export function injectFonts(): void {
  if (document.getElementById('otr-fonts')) return;
  const base = (import.meta.env?.BASE_URL ?? './').replace(/\/?$/, '/');
  const css = `
@font-face { font-family: 'OTR Ultra'; src: url('${base}ui/fonts/ultra-400.woff2') format('woff2'); font-weight: 400; font-display: swap; }
@font-face { font-family: 'OTR Zilla'; src: url('${base}ui/fonts/zillaslab-500.woff2') format('woff2'); font-weight: 400 600; font-display: swap; }
@font-face { font-family: 'OTR Zilla'; src: url('${base}ui/fonts/zillaslab-700.woff2') format('woff2'); font-weight: 700 900; font-display: swap; }`;
  document.head.append(Object.assign(document.createElement('style'), { id: 'otr-fonts', textContent: css }));
}

export class Hud implements HudApi, System<Game> {
  readonly name = 'hud';
  readonly root: HTMLElement;
  readonly controls: ControlsManager;
  readonly store: SettingsStore;
  readonly settings: HudSettingsApi;
  readonly data: MapData | null;
  readonly layers: Record<'world' | 'core' | 'prompts' | 'dialogue' | 'menus' | 'overlay', HTMLElement>;
  readonly compass: Compass;
  readonly vitals = new Vitals();
  readonly horse = new HorsePanel();
  readonly weapon = new WeaponPanel();
  readonly cover = new CoverPanel();
  readonly topRight = new TopRight();
  readonly reticle = new Reticle();
  readonly damage = new DamageIndicator();
  readonly toasts = new Toasts();
  readonly objectiveView = new Objective();
  readonly placard = new Banner();
  readonly subtitles = new Subtitles();
  readonly prompts: Prompts;
  readonly book: Book;
  readonly map: MapPage | null;
  readonly pocket: PocketMap | null;
  readonly wheel = new PocketWheel();
  private wheelPick: string | null = null;
  private providers = new Map<Slot, () => unknown>();
  private markers = new Map<string, CompassMarker>();
  private wp: { x: number; z: number } | null = null;
  private crosshairRead: (() => CrosshairState) | null = null;
  private choiceQueue: { prompt: string; options: ChoiceOption[]; settings: ChoiceSettings; resolve: (k: string) => void }[] = [];
  private choice: ChoiceView | null = null;
  private reflexes: ReflexView[] = [];
  private fibs: FibView[] = [];
  private visible = true;
  private t = 0;
  private place = { region: '', sub: '', settlement: '' };
  private placeT = 0;
  private discoverT = 0;
  readonly discovered = new Set<string>();
  private feedLen = 0;
  private feedLast: Effect | null = null;
  private mapHoldT = 0;
  private journalHoldT = 0;
  private glance = false;
  private wasLocked = false;
  private releasing = false;
  private uiScale = 1;
  private viewW = 1280;
  private viewH = 720;
  private compassWidth = 0;
  private fp = false;
  private panels = new Map<string, ReturnType<typeof panelPage>>();
  private reticleOn: (on: boolean) => void;
  private devKbm: (on: boolean) => void;
  private devPad: (on: boolean) => void;
  private hidden: (on: boolean) => void;
  private v3 = new THREE.Vector3();
  private firstRun: HTMLElement | null = null;
  private firstRunT = 0;
  private titleUp = false;
  private pendingBanner: [string, string] | null = null;
  /** Average and last update cost, milliseconds. */
  readonly perf = { last: 0, avg: 0, frames: 0 };
  private fpsMouseDy = 0;

  constructor(readonly game: Game, worldJson: Record<string, unknown> | null) {
    injectFonts();
    this.store = new SettingsStore(typeof localStorage !== 'undefined' ? localStorage : null);
    this.settings = { get: () => this.store.get(), set: (p) => this.store.set(p), on: (fn) => this.store.on(fn), preset: () => this.store.preset(), reset: () => this.store.reset() };
    this.controls = new ControlsManager(game, this.store);
    this.data = worldJson ? buildMapData(worldJson) : null;
    try { for (const id of JSON.parse(localStorage.getItem('otr.discovered.v1') ?? '[]') as string[]) this.discovered.add(id); } catch { /* none */ }

    this.root = game.hud;
    const layer = (n: string) => h('div.hud-layer', { cls: `l-${n}` });
    this.layers = { world: layer('world'), core: layer('core'), prompts: layer('prompts'), dialogue: layer('dialogue'), menus: layer('menus'), overlay: layer('overlay') };
    this.compass = new Compass(this.data);
    this.prompts = new Prompts(this.controls);
    this.layers.core.append(this.compass.el, this.topRight.el, this.cover.el, this.horse.el, this.vitals.el, this.weapon.el, this.reticle.el, this.damage.el, this.objectiveView.el);
    this.pocket = this.data ? new PocketMap(this.data) : null;
    if (this.pocket) this.layers.core.append(this.pocket.el);
    this.layers.prompts.append(this.prompts.el, this.toasts.el, this.placard.el, this.subtitles.el);
    this.layers.dialogue.append(this.wheel.el);
    this.book = new Book(this.controls);
    this.layers.menus.append(this.book.el);
    for (const l of Object.values(this.layers)) this.root.append(l);
    // the engine's placeholder hint line becomes the first-run telegram (same id)
    const hint = document.getElementById('hint');
    if (hint) { hint.replaceChildren(); hint.hidden = true; this.layers.overlay.append(hint); this.firstRun = hint; }

    this.reticleOn = classCell(this.root, 'hud-reticle-on');
    this.devKbm = classCell(this.root, 'dev-kbm');
    this.devPad = classCell(this.root, 'dev-pad');
    this.hidden = classCell(this.root, 'hud-off');

    // pages
    this.book.add(frontPage(this.controls, [
      { label: 'Resume', run: () => this.closeMenus() },
      { label: 'Map', run: () => this.openMenu('map') },
      { label: 'Journal', run: () => this.openMenu('journal') },
      { label: 'Satchel', run: () => this.openMenu('satchel') },
      { label: 'Settings', run: () => this.openMenu('settings') },
      { label: 'Back to the title card', run: () => { this.closeMenus(); this.showTitle(4); } },
    ], () => this.frontNote()));
    this.map = this.data ? new MapPage(this.data, this.controls, {
      player: () => this.playerState(), markers: () => [...this.markers.values()], waypoint: () => this.wp,
      setWaypoint: (p) => this.setWaypoint(p), discovered: this.discovered, ui: () => this.uiScale, fonts: FONTS,
    }) : null;
    if (this.map) this.book.add(this.map);
    this.book.add(journalPage(this.controls, [
      { id: 'jobs', title: 'Jobs', empty: 'No jobs on the books. The Captain will have opinions about that.' },
      { id: 'ledger', title: 'Ledger', empty: 'Cash, Known Take, the Kitty, dues and the family fortune drawn (and rising) go here. Virgil keeps a column for you. It is empty.' },
      { id: 'gang', title: 'The Gang', empty: 'Tintypes of the Grim Particulars, what each one suspects (in words, not numbers), confidants, and which of your stories they have heard too often.' },
      { id: 'character', title: 'Character', empty: 'Decency, standing in each region, Habits and Feats. You are, at present, Fair-to-Middling.' },
      { id: 'dime', title: 'Dime Novels', empty: 'The pulp versions of your exploits, embellished. None yet. Give them time.' },
      { id: 'letters', title: 'Letters', empty: 'Correspondence from the Plunkett National Detective Agency, and from Mother. Both are unopened.' },
      { id: 'maps', title: 'Maps', empty: 'Treasure maps, should you come by any honestly or otherwise.' },
    ]));
    this.book.add(satchelPage(this.controls, () => readNumber(this.read('money')), (c) => formatMoney(c)));
    for (const [id, title, sub, empty] of [
      ['horse', 'Horse', 'Your horse, in more detail than your horse would like.', 'No horse to speak of. The horse feature draws here.'],
      ['pedigree', 'Pedigree', 'Bloodlines, coats and temperaments, kept like a stud book.', 'The Pedigree book is blank. Breeding comes later.'],
    ] as const) { const p = panelPage(id, title, sub, empty); this.panels.set(id, p); this.book.add(p); }
    this.book.add(settingsPage(this.book, this.store, this.controls, { showHint: () => { this.closeMenus(); this.showFirstRun(true); }, toast: (t) => this.toast(t) }));
    this.book.onOpenChange = (open, page) => this.onBook(open, page);

    this.controls.onDevice(() => this.onDevice());
    this.controls.onBindings(() => refreshGlyphs(this.controls, this.root));
    this.store.on((s, changed) => this.applySettings(s, changed));
    document.addEventListener('pointerlockchange', () => this.onPointerLock());
    window.addEventListener('resize', () => this.layout());
    window.addEventListener('mousemove', (e) => { if (document.pointerLockElement) this.fpsMouseDy += e.movementY; });
    game.events.on('camera:mode', ({ mode }) => { this.fp = mode === 'fp'; });
    this.fp = game.cameraRig.mode === 'fp';
    game.events.on('figure:hit', (e) => {
      const id = game.api.characters?.playerId;
      if (id !== undefined && e.targetId === id) {
        const src = e.sourceId !== undefined ? game.world.entities.get(e.sourceId) : undefined;
        const from = src ? src.transform.pos : e.point;
        this.hurt(from, Math.min(1, e.damage / 40));
      }
    });
    this.applySettings(this.store.get(), Object.keys(this.store.get()) as (keyof Settings)[]);
    this.layout();
  }

  // ------------------------------------------------------------------ HudApi
  toast(text: string, options: { kind?: 'info' | 'good' | 'bad' | 'money' | 'cover' | 'decency'; seconds?: number; icon?: string } = {}): void {
    this.toasts.push(text, options);
  }
  prompt(id: string, options: PromptOptions): () => void { return this.prompts.set(id, options); }
  subtitle(line: { speaker?: string; text: string; seconds?: number } | null): void { this.subtitles.set(line); }
  objective(text: string | null): void { this.objectiveView.set(text); }
  banner(title: string, subtitle?: string): void { this.placard.set(title, subtitle); }
  setVisible(visible: boolean): void { this.visible = visible; }
  provide(slot: Slot, read: () => unknown): void { this.providers.set(slot, read); }
  marker(id: string, marker: CompassMarker | null): void {
    if (marker) this.markers.set(id, marker); else this.markers.delete(id);
    this.compass.rescan();
    this.map?.markDirty();
  }
  waypoint(): { x: number; z: number } | null { return this.wp; }
  setWaypoint(at: { x: number; z: number } | null): void {
    this.wp = at ? { x: at.x, z: at.z } : null;
    this.marker('__waypoint', this.wp ? { ...this.wp, kind: 'waypoint', label: 'Waypoint', onMap: false } : null);
    this.game.events.emit('hud:waypoint', this.wp ?? { x: null, z: null });
  }
  crosshair(read: (() => CrosshairState) | null): void { this.crosshairRead = read; }
  hurt(from: { x: number; z: number }, strength = 0.7): void {
    const p = this.playerState();
    if (!p) return;
    this.damage.add(bearingTo(p.x, p.z, from.x, from.z), strength);
  }
  choose(prompt: string, options: ChoiceOption[], settings: ChoiceSettings = {}): Promise<string> {
    if (!options.length) return Promise.resolve('');
    const s = { ...settings };
    if (s.timer_s && this.store.get().relaxedTimers) s.timer_s *= 1.5;
    return new Promise((resolve) => {
      this.choiceQueue.push({ prompt, options, settings: s, resolve });
      if (!this.choice) this.nextChoice();
    });
  }
  reflex(card: ReflexCardView): ReflexHandle {
    const mode = card.mode ?? (this.store.get().reflexMode === 'one_press' ? 'one_press' : 'gauge');
    const v = new ReflexView(this.controls, { ...card, mode });
    this.reflexes.push(v);
    this.layers.dialogue.append(v.el);
    this.controls.block('reflex', true);
    return v;
  }
  fib(excuses: FibExcuse[], options: { timer_s?: number; witnesses?: (string | Witness)[] } = {}): Promise<string | null> {
    const timer = (options.timer_s ?? 4) * (this.store.get().relaxedTimers ? 1.5 : 1);
    const v = new FibView(this.controls, excuses, timer, witnessList(options.witnesses));
    this.fibs.push(v);
    this.layers.dialogue.append(v.el);
    this.controls.block('fib', true);
    return v.result;
  }
  registerPanel(name: string, render: (root: HTMLElement) => void | (() => void), title?: string): void {
    let p = this.panels.get(name);
    if (!p) { p = panelPage(name, title ?? name[0]!.toUpperCase() + name.slice(1), '', ''); this.panels.set(name, p); this.book.add(p); }
    p.setRender(render);
  }
  busy(): boolean { return this.book.isOpen || !!this.choice || this.reflexes.length > 0 || this.fibs.length > 0; }
  device(): 'kbm' | 'pad' { return this.controls.device; }
  bindingText(action: string): string {
    const g = this.controls.gestures(action)[0];
    if (!g) return '';
    const { glyphs, mode } = gestureGlyphs(g, this.controls.padStyle);
    const names = glyphs.map((d) => d.label || ({ l: 'Left click', r: 'Right click', m: 'Middle click' } as Record<string, string>)[d.variant ?? ''] || d.kind);
    return `${mode === 'hold' ? 'hold ' : ''}${names.join(' + ')}`;
  }
  discover(poiId: string): void {
    if (this.discovered.has(poiId)) return;
    this.discovered.add(poiId);
    this.map?.markDirty();
    try { localStorage.setItem('otr.discovered.v1', JSON.stringify([...this.discovered])); } catch { /* fine */ }
  }

  // ------------------------------------------------------------------ menus
  openMenu(page: string): void {
    if (!this.book.has(page)) page = 'front';
    this.book.show(page);
  }
  closeMenus(): void { this.book.close(); }

  private onBook(open: boolean, page: string | null): void {
    const g = this.game;
    this.layers.menus.classList.toggle('open', open);
    this.controls.block('book', open);
    g.paused = open;
    if (open) {
      if (document.pointerLockElement) { this.releasing = true; document.exitPointerLock(); }
    } else if (!this.choice && !this.reflexes.length && !this.fibs.length) {
      try { g.input.requestLock(); } catch { /* needs a gesture; the next click will do */ }
    }
    g.events.emit('hud:menu', { page });
    domStats.writes++;
  }

  private onPointerLock(): void {
    const locked = !!document.pointerLockElement;
    if (!locked && this.wasLocked && !this.releasing && !this.book.isOpen) this.openMenu('front');
    if (!locked) this.releasing = false;
    this.wasLocked = locked;
    if (locked) this.dismissTitle();
  }

  private frontNote(): { head: string; text: string } {
    const r = this.game.api.rules;
    const day = r ? r.day + 1 : 1;
    const hour = r ? r.hour : this.game.clock.hours;
    const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
    const where = this.place.settlement || this.place.region || 'Somewhere in the Territory';
    const quips = ['A man could get used to this. That is the problem.', 'The agency has, presumably, also paused. They are like that.', 'Your horse is pretending not to watch you.', 'Somewhere, a Harrowgate board meeting is going badly. Good.'];
    return { head: `DAY ${day} · ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`, text: `${where}. ${quips[day % quips.length]}` };
  }

  // ------------------------------------------------------------------ dialogue queue
  private nextChoice(): void {
    const q = this.choiceQueue.shift();
    if (!q) { this.choice = null; this.controls.block('choice', false); return; }
    const v = new ChoiceView(this.controls, q.prompt, q.options, q.settings);
    this.choice = v;
    this.layers.dialogue.append(v.el);
    this.controls.block('choice', q.settings.blocking !== false);
    v.key.then(q.resolve);
  }
  /** Lab and tests: the open choice, if any. */
  get openChoice(): ChoiceView | null { return this.choice; }
  get openFib(): FibView | null { return this.fibs[0] ?? null; }

  // ------------------------------------------------------------------ settings and layout
  private applySettings(s: Readonly<Settings>, changed: (keyof Settings)[]): void {
    const g = this.game;
    const has = (...k: (keyof Settings)[]) => k.some((x) => changed.includes(x));
    const r = this.root.style;
    if (has('textScale')) r.setProperty('--t', String(s.textScale));
    if (has('subtitleSize', 'subtitleBackground')) { r.setProperty('--sub', String(SUBTITLE_SCALE[s.subtitleSize])); r.setProperty('--sub-bg', String(s.subtitleBackground)); }
    if (has('subtitles', 'subtitleSpeaker')) { this.subtitles.enabled = s.subtitles; this.subtitles.speakers = s.subtitleSpeaker; }
    if (has('palette')) { this.root.classList.remove('pal-orange_blue', 'pal-high_contrast'); if (s.palette !== 'standard') this.root.classList.add(`pal-${s.palette}`); }
    if (has('reduceMotion')) this.root.classList.toggle('reduce-motion', s.reduceMotion);
    if (has('uiScale')) this.layout();
    if (has('fov') && !(g.params.fov && s.fov === 70)) g.cameraRig.setFov(s.fov);
    if (has('invertY')) g.cameraRig.settings.invertY = s.invertY;
    if (has('mouseSensitivity', 'padSensitivity', 'padDeadzone')) this.controls.applyLook();
    if (has('toggleSprint', 'toggleCrouch', 'toggleAim', 'toggleWalk') && this.controls.plan) this.controls.apply();
    if (has('padGlyphs')) { this.controls.refreshPadStyle(); }
    if (has('exactValues', 'compass', 'vitals', 'pocketMapPinned')) domStats.writes++;
  }

  layout(): void {
    this.viewW = this.root.clientWidth || window.innerWidth;
    this.viewH = this.root.clientHeight || window.innerHeight;
    const auto = Math.max(0.7, Math.min(2, Math.min(this.viewW / 1280, this.viewH / 720) ** 0.8));
    this.uiScale = auto * this.store.get().uiScale;
    this.root.style.setProperty('--ui', this.uiScale.toFixed(3));
    this.compassWidth = 0; // relayout on next frame
    this.map?.markDirty();
  }

  private onDevice(): void {
    this.devKbm(this.controls.device === 'kbm');
    this.devPad(this.controls.device === 'pad');
    refreshGlyphs(this.controls, this.root);
    if (this.book.isOpen) this.book.refreshFoot();
    this.game.events.emit('hud:device', { device: this.controls.device, style: this.controls.padStyle });
  }

  // ------------------------------------------------------------------ title and first run
  showTitle(seconds = 7): void {
    if (this.titleUp) return;
    this.titleUp = true;
    const el = titleCard(this.controls, () => { this.titleUp = false; this.flushBanner(); }, seconds);
    this.layers.overlay.append(el);
  }
  private dismissTitle(): void {
    const el = this.layers.overlay.querySelector('.titlecard') as (HTMLElement & { finish?: () => void }) | null;
    el?.finish?.();
  }
  showFirstRun(force = false): void {
    if (!this.firstRun) return;
    let seen = false;
    try { seen = localStorage.getItem('otr.firstrun.v1') === '1'; } catch { /* fine */ }
    if (seen && !force) return;
    fillFirstRun(this.firstRun, this.controls);
    this.firstRun.hidden = false;
    this.firstRun.classList.remove('out');
    this.firstRunT = 0;
  }
  hideFirstRun(): void {
    if (!this.firstRun || this.firstRun.hidden) return;
    this.firstRun.classList.add('out');
    try { localStorage.setItem('otr.firstrun.v1', '1'); } catch { /* fine */ }
    const el = this.firstRun;
    setTimeout(() => { if (el.classList.contains('out')) el.hidden = true; }, 650);
  }
  private flushBanner(): void {
    if (this.pendingBanner) { this.placard.set(this.pendingBanner[0], this.pendingBanner[1], 5); this.pendingBanner = null; }
  }

  // ------------------------------------------------------------------ per frame
  read(slot: Slot): unknown {
    const p = this.providers.get(slot);
    if (p) { try { return p(); } catch { return null; } }
    const api = this.game.api;
    try {
      switch (slot) {
        case 'weapon': return api.gunplay?.hud() ?? null;
        case 'horse': return api.horse?.hud() ?? null;
        case 'health': {
          const c = api.characters;
          const st = c ? c.status(c.playerId) : null;
          return st ? { value: st.health, max: st.maxHealth } : null;
        }
        default: return null;
      }
    } catch { return null; }
  }

  playerState(): { x: number; z: number; heading: number } | null {
    const g = this.game;
    const rig = g.cameraRig;
    const p = rig.mode === 'fly' ? rig.pos : g.player?.transform.pos;
    if (!p) return null;
    return { x: p.x, z: p.z, heading: headingFromYaw(rig.yaw) };
  }

  private project = (w: { x: number; y: number; z: number }): { x: number; y: number } | null => {
    const g = this.game;
    const v = this.v3.set(w.x - g.origin.x, w.y, w.z - g.origin.z).project(g.cameraRig.camera);
    if (v.z > 1 || v.z < -1) return null;
    return { x: (v.x * 0.5 + 0.5) * this.viewW, y: (-v.y * 0.5 + 0.5) * this.viewH };
  };

  frameUpdate(_g: Game, dt: number): void {
    const t0 = performance.now();
    this.update(Math.min(dt, 0.1));
    const ms = performance.now() - t0;
    this.perf.last = ms;
    this.perf.avg = this.perf.frames ? this.perf.avg + (ms - this.perf.avg) * 0.05 : ms;
    this.perf.frames++;
  }

  /** Everything the HUD does in a frame. Public so checks can time it in isolation. */
  update(dt: number): void {
    this.t += dt;
    const g = this.game;
    const s = this.store.get();
    const ui = this.controls.ui;
    this.hidden(!this.visible);
    const pl = this.playerState();
    if (this.compassWidth !== Math.round((this.fp ? 470 : 600) * this.uiScale)) {
      this.compassWidth = Math.round((this.fp ? 470 : 600) * this.uiScale);
      this.compass.layout(this.compassWidth);
    }

    // ---- input that opens things (only while gameplay has the input)
    if (!this.controls.blocked && ui) {
      const kbm = this.controls.device === 'kbm';
      const a = g.actions;
      if (a.has('pause') && a.pressed('pause') && !g.consoleOpen) this.openMenu('front');
      // M: tap = map, hold = pocket map; J: tap = journal, hold = status glance (keyboard); pad uses View tap / hold
      const mHeld = kbm && this.controls.physicallyHeld('map');
      if (mHeld) this.mapHoldT += dt; else { if (kbm && this.mapHoldT > 0 && this.mapHoldT < 0.4) this.openMenu('map'); this.mapHoldT = 0; }
      const jHeld = kbm && this.controls.physicallyHeld('journal');
      if (jHeld) this.journalHoldT += dt; else { if (kbm && this.journalHoldT > 0 && this.journalHoldT < 0.4) this.openMenu('journal'); this.journalHoldT = 0; }
      if (!kbm && a.has('map') && a.pressed('map')) this.openMenu('map');
      if (!kbm && a.has('journal') && a.pressed('journal')) this.openMenu('journal');
      for (const [act, page] of [['satchel', 'satchel'], ['horse_panel', 'horse'], ['pedigree_book', 'pedigree']] as const) if (a.has(act) && a.pressed(act) && !g.consoleOpen) this.openMenu(page);
    } else { this.mapHoldT = 0; this.journalHoldT = 0; }
    this.glance = this.journalHoldT >= 0.4;
    if (this.firstRun && !this.firstRun.hidden) {
      this.firstRunT += dt;
      const moving = g.actions.has('move_y') && (Math.abs(g.actions.value('move_y')) + Math.abs(g.actions.value('move_x')) > 0.2);
      if (moving) this.firstRunT += dt * 3;
      if (this.firstRunT > 45) this.hideFirstRun();
    }

    // ---- the pad's pocket wheel: LB held with no weapon drawn
    {
      const armed = (this.read('weapon') as WeaponHudState | null)?.weaponId;
      const wantWheel = this.controls.device === 'pad' && !this.book.isOpen && !this.choice && !armed && g.actions.has('pocket_wheel') &&
        (this.wheel.open ? this.controls.physicallyHeld('pocket_wheel') : g.actions.held('pocket_wheel'));
      if (wantWheel) {
        this.wheel.show(true);
        this.controls.block('pocket', true);
        this.wheelPick = this.wheel.aim(this.controls.lastRaw.padAxes[2] ?? 0, this.controls.lastRaw.padAxes[3] ?? 0);
      } else if (this.wheel.open) {
        this.wheel.show(false);
        this.controls.block('pocket', false);
        if (this.wheelPick) this.controls.pulse(`pocket:${this.wheelPick}`);
        this.wheelPick = null;
      }
    }

    // ---- menus and modal layers
    this.book.step(dt);
    if (this.book.isOpen && this.book.page === 'map') this.map?.step(dt);
    if (this.choice) {
      const dy = this.fpsMouseDy;
      if (!this.choice.step(dt, { dy, locked: !!document.pointerLockElement })) { this.choice.el.remove(); this.nextChoice(); }
    }
    this.fpsMouseDy = 0;
    this.reflexes = this.reflexes.filter((r) => { const keep = r.step(dt); if (!keep) r.el.remove(); return keep; });
    this.fibs = this.fibs.filter((f) => { const keep = f.step(dt); if (!keep) f.el.remove(); return keep; });
    this.controls.block('reflex', this.reflexes.some((r) => !r.closed));
    this.controls.block('fib', this.fibs.length > 0);

    // ---- providers
    const hp = readPool(this.read('health'), 150);
    const st = readPool(this.read('stamina'));
    const nv = readPool(this.read('nerve'));
    const decency = readNumber(this.read('decency'));
    const weapon = this.read('weapon') as WeaponHudState | null;
    const horse = this.read('horse') as HorseHudState | null;
    const cover = readCover(this.read('cover'));
    const wanted = readWanted(this.read('wanted'));
    const money = readNumber(this.read('money'));
    const extra = (this.read('compass') as CompassReading | null)?.markers ?? [];
    const inCombat = !!weapon?.aiming || (wanted?.tier ?? 0) >= 2;
    const ctx: FrameCtx = { dt, t: this.t, fp: this.fp, glance: this.glance || (this.book.isOpen && this.book.page === 'front'), exact: s.exactValues, vitalsMode: s.vitals, inCombat };

    const mounted = (() => { const id = g.api.characters?.playerId; return id !== undefined && !!g.api.horse?.mountOf(id); })();
    this.vitals.update(ctx, hp, st, nv, decency);
    this.horse.update(horse, mounted, ctx.glance);
    this.weapon.update(ctx, weapon);
    this.cover.update(ctx, cover);
    this.topRight.update(ctx, wanted, money, decency, this.book.isOpen);
    if (pl) {
      const markers = extra.length ? [...this.markers.values(), ...extra] : [...this.markers.values()];
      const compassOn = s.compass === 'on' || (s.compass === 'auto' && (inCombat || ctx.glance || this.markers.size > 0));
      this.compass.update(dt, pl.heading, pl.x, pl.z, markers, this.fp, compassOn);
      this.damage.update(dt, pl.heading);
      this.pocket?.update(dt, s.pocketMapPinned || this.mapHoldT >= 0.4, pl, markers, this.wp, this.discovered, this.uiScale, FONTS);
      this.trackPlace(dt, pl.x, pl.z);
    }
    // reticle hand-off
    const ch = this.crosshairRead ? this.crosshairRead() : null;
    this.reticleOn(!!this.crosshairRead);
    this.reticle.update(ch, g.cameraRig.camera.fov, this.viewH, this.uiScale);
    // prompts: suppressed while anything modal is up
    this.prompts.update(dt, this.project, this.viewW, this.viewH, this.uiScale, this.fp, this.busy());
    this.toasts.update(dt);
    this.placard.update(dt);
    this.subtitles.update(dt);
    this.feed();
  }

  /** Region, subregion and settlement banners; POI discovery. */
  private trackPlace(dt: number, x: number, z: number): void {
    if (!this.data) return;
    this.placeT -= dt;
    if (this.placeT > 0) return;
    this.placeT = 0.3;
    const { region, sub } = regionAt(this.data, x, z);
    const town = settlementAt(this.data, x, z);
    const next = { region: region?.name ?? '', sub: sub?.name ?? '', settlement: town?.name ?? '' };
    const changed = next.region !== this.place.region || next.settlement !== this.place.settlement;
    if (changed) {
      let banner: [string, string] | null = null;
      if (town && next.settlement !== this.place.settlement) banner = [town.name, `“${town.motto}” · Pop. ${town.population.toLocaleString('en-US')}`];
      else if (region && next.region !== this.place.region) banner = [region.name, REGION_LINES[region.id] ?? ''];
      if (banner) { if (this.titleUp) this.pendingBanner = banner; else this.placard.set(banner[0], banner[1], 5); }
      this.game.events.emit('hud:place', { region: region?.id ?? null, subregion: sub?.id ?? null, settlement: town?.id ?? null });
    }
    this.place = next;
    this.discoverT -= 0.3;
    if (this.discoverT <= 0) {
      this.discoverT = 1;
      for (const p of this.data.pois) {
        if (this.discovered.has(p.id)) continue;
        if ((p.x - x) ** 2 + (p.z - z) ** 2 < 150 * 150) { this.discover(p.id); this.toast(`Noted on the map: ${p.name}`, { kind: 'info', icon: 'dot' }); }
      }
    }
  }

  /** New entries in the rules effect log become toasts. */
  private feed(): void {
    const log = this.game.api.rules?.log;
    if (!log) return;
    if (log.length === this.feedLen && log[log.length - 1] === this.feedLast) return;
    let start = 0;
    if (this.feedLast) {
      const i = log.lastIndexOf(this.feedLast);
      start = i >= 0 ? i + 1 : Math.max(0, log.length - 5);
    }
    for (let i = start; i < log.length; i++) {
      const line = effectLine(log[i]!);
      if (line) this.toasts.push(line.text, { kind: line.kind, icon: line.icon, why: line.why });
    }
    this.feedLen = log.length;
    this.feedLast = log[log.length - 1] ?? null;
  }

  /** For checks: distance and bearing text to a settlement. */
  describe(id: string): string {
    const s = this.data?.settlements.find((x) => x.id === id);
    const p = this.playerState();
    if (!s || !p) return '';
    return `${s.name} ${distanceText(Math.hypot(s.x - p.x, s.z - p.z))} at ${bearingTo(p.x, p.z, s.x, s.z).toFixed(1)}°`;
  }
}
