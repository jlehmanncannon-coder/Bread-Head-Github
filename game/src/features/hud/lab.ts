/**
 * The interface lab (/?lab=hud): every element driven by fake data, three real Chapter 1 choices parsed from the
 * scripts, a Reflex card, each menu and the map. `window.__lab.show(name)` puts any named state on screen for
 * scripts; `?tour=1` (or a real, non-automated browser) cycles through everything on its own.
 */
import type { Game } from '../../game/game';
import type { Effect } from '@rules/core';
import type { Hud } from './hud';
import type { CoverReading, WantedReading } from './api';
import type { WeaponHudState } from '../gunplay/api';
import type { HorseHudState } from '../horse/api';
import { domStats } from './ui/dom';
import { refreshGlyphs } from './ui/glyph';
import { bearingTo, headingFromYaw } from './world/mapData';
import { findConflicts } from './controls/plan';

const scripts = import.meta.glob('../../../../story/missions/ch1/*.md', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;

const GANG = [
  { id: 'chr_captain', name: 'Captain', hunch: 22 }, { id: 'chr_lettie', name: 'Lettie', hunch: 8 }, { id: 'chr_pratt', name: 'Pratt', hunch: 46 },
  { id: 'chr_virgil', name: 'Virgil', hunch: 31 }, { id: 'chr_dee', name: 'Dee', hunch: 64, status: 'confidant' as const }, { id: 'chr_hen', name: 'Hen', hunch: 78 }, { id: 'chr_pip', name: 'Pip', hunch: 93 },
];

interface Fake {
  hp: number; st: number; nv: number; decency: number; cover: number; money: number; tier: number; bounty: number; trail: number;
  weapon: WeaponHudState; horse: HorseHudState | null; animate: boolean; polish: number;
}

export async function runLab(game: Game, query: URLSearchParams): Promise<void> {
  const hud = game.api.hud as unknown as Hud;
  const lab = window.__lab!;
  const f: Fake = {
    hp: 120, st: 70, nv: 55, decency: 18, cover: 64, money: 4217, tier: 2, bounty: 3500, trail: 45, polish: 58, animate: true,
    weapon: { weaponId: 'lab_revolver', name: 'Brackett Navy Six', loaded: 4, capacity: 6, reserve: 42, ammoId: 'ammo_44_round_nose', aiming: false, reloading: false, spread_rad: 0.012, gildedHour: { active: false, charge: 0.62 } },
    horse: { entityId: 0, name: 'Biscuit', gait: 'canter', speed_mps: 9, stamina: 640, maxStamina: 1000, fear: 22, bondLevel: 3 },
  };
  let mounted = false;
  hud.provide('health', () => ({ value: f.hp, max: 150, ceiling: 0.9 }));
  hud.provide('stamina', () => ({ value: f.st, max: 100 }));
  hud.provide('nerve', () => ({ value: f.nv, max: 100 }));
  hud.provide('decency', () => f.decency);
  hud.provide('money', () => f.money);
  hud.provide('cover', (): CoverReading => ({ value: f.cover, polish: f.polish, members: GANG.map((m) => ({ ...m })), inCamp: true }));
  hud.provide('wanted', (): WantedReading => ({ bounty_c: f.bounty, tier: f.tier, region: 'big_lonesome', trail: f.trail, agencyTier: 2 }));
  hud.provide('weapon', () => f.weapon);
  hud.provide('horse', () => (mounted ? f.horse : null));
  // the horse panel shows when mounted; the lab fakes "mounted" through the horse api only if it is absent
  if (!game.api.horse) (game.api as Record<string, unknown>).horse = { hud: () => f.horse, mountOf: () => (mounted ? 1 : null) };
  if (!game.api.characters) (game.api as Record<string, unknown>).characters = { playerId: game.player.id, status: () => null };

  // a place to look at: the default spawn, facing north-east toward Adequate
  const p = game.player.transform.pos;
  const adequate = hud.data?.settlements.find((s) => s.id === 'adequate');
  game.cameraRig.yaw = adequate ? -((bearingTo(p.x, p.z, adequate.x, adequate.z) + 25) * Math.PI) / 180 : 0;
  game.cameraRig.pitch = -0.08;
  hud.marker('lab_job', { x: p.x + 420, z: p.z - 900, kind: 'mission', label: 'Bottles and Manners' });
  hud.marker('lab_camp', { x: p.x - 1500, z: p.z + 600, kind: 'camp', label: 'Camp' });
  hud.setWaypoint({ x: p.x - 800, z: p.z - 1300 });
  hud.objective('Ride to Adequate and find Lettie at the bottle range.');

  // three real choices from the Chapter 1 scripts, parsed with the rules package's choice parser
  const { parseScriptChoices, writerEffectsToCore } = await import('@rules/dialogue/choiceParser');
  const want = ['ch1_where_have_you_been.excuse_tails', 'ch1_bottles_and_manners.where_learned', 'ch1_where_have_you_been.ledger'];
  const blocks: Awaited<ReturnType<typeof parseScriptChoices>>['blocks'] = [];
  for (const [file, load] of Object.entries(scripts)) {
    if (!/where_have_you_been|bottles_and_manners/.test(file)) continue;
    const r = parseScriptChoices(await load(), { file: file.split('/').pop()! });
    blocks.push(...r.blocks);
  }
  const choices = want.map((id) => blocks.find((b) => b.id === id)).filter((b): b is NonNullable<typeof b> => !!b);

  async function runChoice(i: number): Promise<string> {
    const b = choices[i];
    if (!b) return '';
    const opts = b.options.map((o) => ({ key: o.key, label: o.label, tag: o.tag }));
    // the ledger choice gains one locked option to show how a disabled option reads
    if (b.id.endsWith('.ledger')) opts.splice(2, 0, { key: 'x', label: 'Give fifty dollars.', tag: undefined, disabled: true, reason: 'You have fourteen dollars. Officially.' } as never);
    const key = await hud.choose(b.prompt, opts, { timer_s: b.timer_s, defaultKey: b.default, witnesses: b.witnesses });
    const o = b.options.find((x) => x.key === key);
    if (o) {
      const effects: Effect[] = writerEffectsToCore(o.effects, b.witnesses, { coverMode: 'meter', reason: o.label });
      for (const e of effects) game.api.rules?.apply(e);
      void playLines([o.line, ...o.reply]);
    }
    return key;
  }
  async function playLines(lines: string[]): Promise<void> {
    for (const l of lines) {
      const m = l.match(/^([A-Z][A-Z .'-]+):\s*(.*)$/);
      const text = (m ? m[2]! : l).replace(/^\((.*)\)$/, '$1');
      hud.subtitle({ speaker: m ? m[1]![0] + m[1]!.slice(1).toLowerCase() : undefined, text, seconds: 2.2 });
      await sleep(2300);
    }
  }

  // the reflex card driven by the rules' gauge model
  const { stepGauge, createGauge } = await import('@rules/coverstory/reflex');
  const reflexCfg = { window_s: 3, relaxed_window_mult: 1.5, urge_start_frac: 0.4, rise_pct_per_s_base: 18, rise_pct_per_s_per_tier: 10, wobble_amp_pct_per_tier: 6, wobble_hz: 1.3, stifle_push_pct_per_s: 45, breeding_line_frac: 0.75, success_time_below_s: 1.8, stifle_nerve_cost: 10 } as never;
  async function runReflex(opts: { freezeAt?: number; holdPattern?: (t: number) => boolean } = {}): Promise<string> {
    const card = hud.reflex({ urge: 'Your little finger is rising from the cup.', tier: 2, witnesses: [{ id: 'chr_pratt', sight: 'full' }, { id: 'chr_hen', sight: 'half' }, { id: 'chr_pip', sight: 'full' }] });
    let g = createGauge(2, reflexCfg);
    return new Promise((resolve) => {
      let last = performance.now();
      const tick = () => {
        const now = performance.now();
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const input = card.update(g.marker, 1 - g.t / g.windowS);
        if (opts.freezeAt !== undefined && g.t >= opts.freezeAt) { requestAnimationFrame(tick); return; }
        if (input.indulge) { card.close('indulged'); resolve('indulged'); return; }
        g = stepGauge(g, dt, input.stifleHeld || !!opts.holdPattern?.(g.t), reflexCfg);
        if (g.done) { card.close(g.success ? 'stifled' : 'failed'); resolve(g.success ? 'stifled' : 'failed'); return; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  const fibExcuses = [
    { key: 'ma_cooked_rich', text: 'My ma cooked for rich folks.', plausibility: 0.7 },
    { key: 'travelling_show', text: 'Saw it in a travellin’ show.', plausibility: 0.35 },
    { key: 'make_something', text: 'You want to make somethin’ of it?', plausibility: 0.3 },
  ];

  // animation of the fake vitals
  let t = 0;
  game.world.addSystem({
    name: 'hud_lab',
    frameUpdate(_g: Game, dt: number) {
      if (!f.animate) return;
      t += dt;
      f.hp = 75 + 70 * (0.5 + 0.5 * Math.sin(t * 0.7));
      f.st = 50 + 50 * Math.sin(t * 1.3);
      f.nv = 50 + 45 * Math.sin(t * 0.45 + 1);
    },
  });

  const tagged = (name: string) => { document.body.dataset.labShow = name; };
  async function closeAll(): Promise<void> {
    hud.closeMenus();
    while (hud.openChoice) { hud.openChoice.pick(Math.max(0, 0)); await sleep(520); }
    while (hud.openFib) { hud.openFib.pick(null); await sleep(450); }
    document.querySelectorAll('.reflex').forEach((r) => r.remove());
    for (const id of hud.prompts.ids()) hud.prompts.remove(id);
    hud.toasts.clear();
    hud.subtitle(null);
    mounted = false;
    await sleep(60);
  }
  const promptSets: Record<string, () => void> = {
    tap: () => { hud.prompt('lab_talk', { action: 'palaver', label: 'Palaver', priority: 5 }); hud.prompt('lab_pick', { action: 'use_mount', label: 'Pick up the bottle', priority: 3 }); },
    hold: () => { hud.prompt('lab_rob', { action: 'use_mount', label: 'Rob the strongbox', hold_s: 0.4, hostile: true, priority: 9, progress: () => (Math.sin(performance.now() / 400) * 0.5 + 0.5) }); },
    world: () => { const q = game.player.transform.pos; hud.prompt('lab_horse', { action: 'use_mount', label: 'Mount Biscuit', priority: 8, at: () => ({ x: q.x + 2.2, y: q.y + 1.5, z: q.z - 3.5 }) }); hud.prompt('lab_duck', { action: 'take_cover', label: 'Duck behind the trough', priority: 4 }); },
    disabled: () => { hud.prompt('lab_steal', { action: 'use_mount', label: 'Steal horse', hold_s: 0.4, hostile: true, disabledReason: 'Not while the sheriff is watching', priority: 9 }); },
  };

  const show = async (name: string): Promise<string> => {
    await closeAll();
    tagged(name);
    switch (name) {
      case 'core': f.weapon.aiming = false; mounted = false; break;
      case 'core-mounted': mounted = true; break;
      case 'core-gilded': f.weapon.gildedHour = { active: true, charge: 0.35 }; f.tier = 3; break;
      case 'prompt-tap': promptSets.tap!(); break;
      case 'prompt-hold': promptSets.hold!(); break;
      case 'prompt-world': promptSets.world!(); break;
      case 'prompt-disabled': promptSets.disabled!(); break;
      case 'choice-1': void runChoice(0); break;
      case 'choice-2': void runChoice(1); break;
      case 'choice-3': void runChoice(2); break;
      case 'reflex': void runReflex({ freezeAt: 1.2 }); break;
      case 'fib': void hud.fib(fibExcuses, { timer_s: 60, witnesses: ['chr_pratt', 'chr_hen'] }); break;
      case 'toasts':
        for (const e of [{ kind: 'money', cents: 420, reason: 'Found under a cushion' }, { kind: 'cover', delta: -3, reason: 'Pratt saw the napkin' }, { kind: 'decency', delta: 2 }, { kind: 'nerve', delta: 20 }, { kind: 'trail', region: 'big_lonesome', delta: 15 }] as Effect[]) game.api.rules?.apply(e);
        hud.toast('Lettie scratches a mark on her hat band.', { kind: 'info' });
        break;
      case 'banner': hud.banner('Big Lonesome', 'Tallgrass, cattle, and a great deal of sky.'); break;
      case 'subtitle': hud.subtitle({ speaker: 'Agent Wren', text: 'We have six men on the roof, Mr. Harrowgate, and a string quartet in the alley.', seconds: 30 }); break;
      case 'pocket': hud.store.set({ pocketMapPinned: true }); break;
      case 'title': hud.showTitle(60); break;
      case 'firstrun': hud.showFirstRun(true); break;
      case 'pause': hud.openMenu('front'); break;
      case 'map': hud.openMenu('map'); break;
      case 'journal': hud.openMenu('journal'); break;
      case 'satchel': hud.openMenu('satchel'); break;
      case 'horse': hud.openMenu('horse'); break;
      case 'settings': hud.openMenu('settings'); break;
      case 'settings-camera': hud.openMenu('settings'); pressUi('menu_details'); break;
      case 'settings-access': hud.openMenu('settings'); for (let i = 0; i < 3; i++) pressUi('menu_details'); break;
      case 'clear': break;
      default: return `unknown state ${name}`;
    }
    if (name !== 'pocket') hud.store.set({ pocketMapPinned: false });
    await sleep(350);
    return name;
  };

  /** Fake a UI press for one frame (scripts cannot press keys headlessly before pointer lock). */
  function pressUi(id: string): void {
    const ui = hud.controls.ui as unknown as { actions: Map<string, { pressed: boolean; held: boolean }> };
    const a = ui.actions.get(id);
    if (!a) return;
    a.pressed = true; a.held = true;
    hud.book.step(0.2);
    a.pressed = false; a.held = false;
  }

  const states = ['core', 'core-mounted', 'core-gilded', 'prompt-tap', 'prompt-hold', 'prompt-world', 'prompt-disabled', 'choice-1', 'choice-2', 'choice-3', 'reflex', 'fib', 'toasts', 'banner', 'subtitle', 'pocket', 'pause', 'map', 'journal', 'satchel', 'horse', 'settings', 'settings-camera', 'settings-access', 'title', 'firstrun'];

  Object.assign(lab, {
    states,
    show,
    hud,
    fake: f,
    setMounted: (on: boolean) => { mounted = on; },
    runChoice,
    runReflex,
    choiceIds: choices.map((c) => c.id),
    device: (d: 'kbm' | 'pad' | null, style?: 'xbox' | 'ps') => { hud.controls.force(d, style); return refreshGlyphs(hud.controls, hud.root); },
    /** Time of day and a camera direction for bright and dark backdrops. */
    scene: (kind: 'bright' | 'dark' | 'dusk') => { game.clock.hours = kind === 'bright' ? 12.5 : kind === 'dusk' ? 19.2 : 23.5; return game.clock.hours; },
    domWrites: () => domStats.writes,
    heading: () => headingFromYaw(game.cameraRig.yaw),
    conflicts: () => findConflicts(hud.controls.plan),
    pressUi,
    animate: (on: boolean) => { f.animate = on; },
  });

  if (query.get('tour') === '1' || (!navigator.webdriver && query.get('tour') !== '0')) void tour();
  async function tour(): Promise<void> {
    for (;;) for (const s of states) { await show(s); await sleep(s.startsWith('choice') ? 6000 : 3500); }
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
