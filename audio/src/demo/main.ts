/**
 * Demo soundboard: every event in the table with sliders for its parameters, plus panels for
 * weapons (fire six shots), horses (gait slider), ambience (region picker), the Gilded Hour
 * and the music player. Open with `npm run dev`; click "Start audio" (browsers need a gesture).
 */
import { createAudio, EVENT_LIST, WEAPONS, fireKind, shotInterval, cycleEventFor, PIECE_IDS, REGION_IDS, TIMES, WEATHERS, ENVIRONMENT_IDS, TickClock, MusicPlayer, type AudioEngine, type Voice, type EventDef, type SoundParams } from '../index';

let engine: AudioEngine;
let distance = 6;
const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...kids: Array<Node | string>): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const k of kids) e.append(k);
  return e;
};
const pos = (d = distance) => ({ x: d * 0.35, y: 1.6, z: -d });

function slider(label: string, min: number, max: number, step: number, value: number, onInput: (v: number) => void): HTMLLabelElement {
  const out = el('output', {}, String(value));
  const inp = el('input', { type: 'range', min: String(min), max: String(max), step: String(step), value: String(value) });
  inp.addEventListener('input', () => {
    out.textContent = inp.value;
    onInput(Number(inp.value));
  });
  return el('label', {}, label, inp, out);
}
function select(label: string, options: readonly string[], value: string, onChange: (v: string) => void): HTMLLabelElement {
  const s = el('select');
  for (const o of options) s.append(el('option', o === value ? { value: o, selected: '' } : { value: o }, o));
  s.addEventListener('change', () => onChange(s.value));
  return el('label', {}, label, s);
}

function globals(): void {
  const g = $('#globals');
  g.append(
    select('environment', ENVIRONMENT_IDS, 'open_plain', (v) => engine.setEnvironment(v as never, 0.8)),
    slider('source distance m', 0, 800, 1, distance, (v) => (distance = v)),
    slider('world time scale (Gilded Hour 0.3-0.7)', 0.3, 1, 0.05, 1, (v) => engine.setTimeScale(v)),
    slider('master', 0, 1.5, 0.05, 0.8, (v) => engine.master.gain.setTargetAtTime(v, engine.ctx.currentTime, 0.05)),
    el('span', { id: 'meter' }, 'voices 0'),
  );
}

function eventCard(def: EventDef): HTMLElement {
  const params: SoundParams = {};
  for (const p of def.params) params[p.name] = p.default;
  let voice: Voice | null = null;
  const card = el('div', { class: 'card' }, el('h3', {}, def.id), el('p', {}, def.description));
  for (const p of def.params) {
    if (p.name === 'distance' || p.name === 'environment') continue;
    if (p.type === 'number') card.append(slider(p.name + (p.unit ? ` (${p.unit})` : ''), p.min!, p.max!, p.step ?? (p.max! - p.min! > 20 ? 1 : 0.01), p.default as number, (v) => { params[p.name] = v; voice?.update({ [p.name]: v }); }));
    else if (p.type === 'enum') card.append(select(p.name, p.options!, String(p.default), (v) => { params[p.name] = v; voice?.update({ [p.name]: v }); }));
    else {
      const cb = el('input', { type: 'checkbox' });
      if (p.default) cb.setAttribute('checked', '');
      cb.addEventListener('change', () => (params[p.name] = cb.checked));
      card.append(el('label', {}, cb, p.name));
    }
  }
  const row = el('div', { class: 'row' });
  if (def.loop) {
    const b = el('button', {}, 'Start');
    b.addEventListener('click', () => {
      if (voice) {
        voice.stop();
        voice = null;
        b.textContent = 'Start';
        b.classList.remove('on');
      } else {
        voice = engine.play(def.id, { ...params }, { position: pos() });
        b.textContent = 'Stop';
        b.classList.add('on');
      }
    });
    row.append(b);
  } else {
    const b = el('button', {}, 'Play');
    b.addEventListener('click', () => engine.play(def.id, { ...params }, { position: pos() }));
    row.append(b);
  }
  card.append(row);
  return card;
}

function fireSix(id: string): void {
  const w = WEAPONS.find((x) => x.id === id)!;
  const iv = shotInterval(w) + 0.2;
  const t0 = engine.ctx.currentTime + 0.05;
  const post = cycleEventFor(w.action_type);
  for (let i = 0; i < 6; i++) {
    engine.play('weapon_fire', { weapon_id: id }, { position: pos(), when: t0 + i * iv });
    if (post && fireKind(w) === 'firearm') engine.play(post, {}, { position: pos(Math.max(0.5, distance)), when: t0 + i * iv + 0.12 });
  }
}

function weaponsPanel(main: HTMLElement): void {
  main.append(el('h2', {}, 'Firearms: every weapon in weapons.json'));
  const box = el('div', { class: 'weapons' });
  for (const w of WEAPONS) {
    const one = el('button', {}, 'fire');
    one.addEventListener('click', () => engine.play('weapon_fire', { weapon_id: w.id }, { position: pos() }));
    const six = el('button', {}, 'fire six shots');
    six.addEventListener('click', () => fireSix(w.id));
    box.append(el('div', { class: 'weapon' }, el('span', {}, w.name, el('br'), el('small', {}, `${w.caliber_id ?? w.action_type} · ${w.muzzle_energy_j} J · ${w.barrel_length_m} m`)), el('span', { class: 'row' }, one, six)));
  }
  main.append(box);
}

function horsePanel(main: HTMLElement): void {
  main.append(el('h2', {}, 'Horse: gait slider'));
  const card = el('div', { class: 'card' });
  const gaits = ['halt', 'walk', 'trot', 'canter', 'gallop'];
  let v: Voice | null = null;
  let surface = 'dirt';
  let speed = 0;
  const apply = (gi: number) => {
    if (gi === 0) {
      v?.stop();
      v = null;
      return;
    }
    const gait = gaits[gi];
    if (!v) v = engine.play('horse_gait', { gait, surface, speed }, { position: pos(Math.min(distance, 15)) });
    else v.update({ gait, surface, speed });
  };
  let gi = 0;
  card.append(
    slider('gait (halt, walk, trot, canter, gallop)', 0, 4, 1, 0, (x) => apply((gi = x))),
    slider('speed m/s (0 = reference)', 0, 17, 0.5, 0, (x) => { speed = x; if (gi) apply(gi); }),
    select('surface', ['dirt', 'grass', 'stone', 'planks', 'sand', 'mud', 'snow', 'water', 'gravel'], 'dirt', (x) => { surface = x; if (gi) apply(gi); }),
  );
  main.append(card);
}

function ambiencePanel(main: HTMLElement): void {
  main.append(el('h2', {}, 'Ambience: region, time of day, weather'));
  const card = el('div', { class: 'card' });
  const st = { region: 'big_lonesome', time_of_day: 'day', weather: 'clear' };
  let v: Voice | null = null;
  const restart = () => {
    if (!v) return;
    const old = v;
    v = engine.play('ambience_region', { ...st });
    old.stop(engine.ctx.currentTime + 0.5);
  };
  const b = el('button', {}, 'Start ambience');
  b.addEventListener('click', () => {
    if (v) {
      v.stop();
      v = null;
      b.textContent = 'Start ambience';
    } else {
      v = engine.play('ambience_region', { ...st });
      b.textContent = 'Stop ambience';
    }
  });
  card.append(
    select('region', REGION_IDS, st.region, (x) => { st.region = x; restart(); }),
    select('time', TIMES, st.time_of_day, (x) => { st.time_of_day = x; restart(); }),
    select('weather', WEATHERS, st.weather, (x) => { st.weather = x; restart(); }),
    el('div', { class: 'row' }, b),
  );
  main.append(card);
}

function gildedPanel(main: HTMLElement): void {
  main.append(el('h2', {}, 'The Gilded Hour'));
  const card = el('div', { class: 'card' }, el('p', {}, 'Slows the world (pitch and time stretch, 900 Hz lowpass), runs the Tick. Fire during it to hear the effect.'));
  let clock: TickClock | null = null;
  let chain = 0;
  let timer = 0;
  const b = el('button', {}, 'Enter the Hour');
  b.addEventListener('click', () => {
    if (clock) {
      clock = null;
      clearInterval(timer);
      engine.play('gilded_hour_exit');
      engine.setTimeScale(1);
      b.textContent = 'Enter the Hour';
      return;
    }
    engine.play('gilded_hour_enter');
    const start = engine.ctx.currentTime + 0.45;
    setTimeout(() => engine.setTimeScale(0.4), 400);
    clock = new TickClock(start, chain);
    // Schedule ticks ahead with exact `when`, exactly as the game should.
    timer = window.setInterval(() => {
      if (!clock) return;
      for (const t of clock.ticksUntil(engine.ctx.currentTime + 0.3)) engine.play('gilded_tick', {}, { when: t });
    }, 50);
    b.textContent = 'Leave the Hour';
  });
  const chainBtn = el('button', {}, 'on-tick hit (chain +1)');
  chainBtn.addEventListener('click', () => {
    chain = Math.min(6, chain + 1);
    clock?.setChain(chain);
    engine.play('gilded_chain', { chain });
  });
  const fire = el('button', {}, 'fire Arbiter');
  fire.addEventListener('click', () => engine.play('weapon_fire', { weapon_id: 'bellweather_arbiter' }, { position: pos() }));
  card.append(el('div', { class: 'row' }, b, chainBtn, fire));
  main.append(card);
}

function musicPanel(main: HTMLElement): void {
  main.append(el('h2', {}, 'Music player'));
  const card = el('div', { class: 'card' });
  const mp = new MusicPlayer(engine);
  let piece = PIECE_IDS[0];
  let intensity = 0;
  const b = el('button', {}, 'Play');
  b.addEventListener('click', () => {
    if (mp.piece) {
      mp.stop(1.5);
      mp.piece = null;
      b.textContent = 'Play';
    } else {
      mp.play(piece, intensity);
      b.textContent = 'Stop';
    }
  });
  card.append(
    select('piece', PIECE_IDS, piece, (x) => { piece = x; if (mp.piece) mp.play(piece, intensity); }),
    slider('intensity: explore 0, tension 1, combat 2, triumph 3', 0, 3, 0.05, 0, (x) => { intensity = x; mp.setIntensity(x, 2); }),
    el('div', { class: 'row' }, b),
  );
  main.append(card);
}

function build(): void {
  const main = $('#app');
  main.hidden = false;
  weaponsPanel(main);
  horsePanel(main);
  ambiencePanel(main);
  gildedPanel(main);
  musicPanel(main);
  const families = [...new Set(EVENT_LIST.map((e) => e.family))];
  for (const f of families) {
    main.append(el('h2', {}, f.replace('_', ' ')));
    const grid = el('div', { class: 'grid' });
    for (const def of EVENT_LIST.filter((e) => e.family === f)) grid.append(eventCard(def));
    main.append(grid);
  }
}

$('#start').addEventListener('click', async () => {
  const ctx = new AudioContext({ latencyHint: 'interactive' });
  await ctx.resume();
  engine = createAudio(ctx, { maxVoices: 40 });
  engine.setListener({ x: 0, y: 1.6, z: 0 }, { x: 0, y: 0, z: -1 });
  ($('#start') as HTMLButtonElement).disabled = true;
  globals();
  build();
  const meter = $('#meter');
  const frame = () => {
    engine.update();
    meter.textContent = `voices ${engine.activeVoiceCount} · played ${engine.stats.played} · stolen ${engine.stats.stolen}`;
    requestAnimationFrame(frame);
  };
  frame();
});
