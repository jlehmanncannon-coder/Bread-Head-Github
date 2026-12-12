/** Multi-event renders: sequences, stress tests and verification scenes. */
import type { AudioEngine } from './engine/mixer';
import type { RenderOptions } from './engine/offline';
import { WEAPONS, shotInterval, fireKind } from './sounds/weaponProfile';
import { STRIDE_CHECKS } from './checks';

export interface Scene {
  name: string;
  family: string;
  seconds: number;
  kind?: 'sound' | 'check';
  opts?: RenderOptions;
  setup: (engine: AudioEngine, start: number) => void;
}

export const SCENES: Record<string, Scene> = {};
const add = (s: Scene) => (SCENES[s.name] = s);

// Distance versions of a pistol and a rifle (close, 60 m, 250 m, 800 m).
for (const wid of ['bellweather_arbiter', 'thackeray_m86_buffalo']) {
  for (const d of [60, 250, 800]) {
    add({
      name: `weapon_fire_distance__${wid}__${d}m`,
      family: 'firearms_distance',
      seconds: d / 343 + 3.2,
      setup: (e) => void e.play('weapon_fire', { weapon_id: wid }, { position: { x: 0, y: 1.6, z: -d }, seed: 7 }),
    });
  }
}
// Environments for one rifle.
for (const env of ['open_plain', 'canyon', 'forest', 'street', 'interior', 'cave'] as const) {
  add({
    name: `weapon_fire_env__${env}`,
    family: 'firearms_environment',
    seconds: 3.8,
    opts: { environment: env },
    setup: (e) => void e.play('weapon_fire', { weapon_id: 'thackeray_m73_homesteader' }, { position: { x: 3, y: 1.6, z: -8 }, seed: 3 }),
  });
}
// Slow motion at 0.3x (verification and listening).
add({
  name: 'slowmo_0p3__weapon_fire_arbiter',
  family: 'slow_motion',
  seconds: 4,
  opts: { timeScale: 0.3 },
  setup: (e) => void e.play('weapon_fire', { weapon_id: 'bellweather_arbiter' }, { seed: 1 }),
});
add({
  name: 'slowmo_1p0__weapon_fire_arbiter',
  family: 'slow_motion',
  seconds: 4,
  setup: (e) => void e.play('weapon_fire', { weapon_id: 'bellweather_arbiter' }, { seed: 1 }),
});

// Forty loud simultaneous voices: the mixer must never exceed full scale.
add({
  name: 'stress_forty_voices',
  family: 'checks',
  kind: 'check',
  seconds: 3.5,
  setup: (e) => {
    for (let i = 0; i < 40; i++) {
      const w = WEAPONS[i % WEAPONS.length];
      const id = fireKind(w) === 'firearm' ? w.id : 'pomfrey_express_double';
      e.play('weapon_fire', { weapon_id: id }, { position: { x: (i % 7) - 3, y: 1.6, z: -2 - (i % 5) }, seed: i + 1, priority: 50 + (i % 40) });
    }
  },
});

// "Fire six shots" sequences for a few weapons (the demo does this for every weapon).
for (const wid of ['bellweather_arbiter', 'bellweather_quickstep', 'thackeray_m73_homesteader', 'thackeray_m93_slide_scattergun', 'nordvik_side_gate', 'ostrander_m93']) {
  const w = WEAPONS.find((x) => x.id === wid)!;
  const iv = shotInterval(w) + 0.25;
  add({
    name: `six_shots__${wid}`,
    family: 'firearms_sequences',
    seconds: iv * 6 + 2.5,
    setup: (e, t0) => {
      for (let i = 0; i < 6; i++) {
        const t = t0 + i * iv;
        e.play('weapon_fire', { weapon_id: wid }, { when: t });
        const post = cycleEventFor(w.action_type);
        if (post) e.play(post, {}, { when: t + 0.12 });
      }
    },
  });
}

export function cycleEventFor(action: string): string | null {
  switch (action) {
    case 'lever':
      return 'lever_throw';
    case 'pump':
      return 'pump_cycle';
    case 'bolt':
      return 'bolt_open';
    case 'single_action_revolver':
      return 'hammer_cock';
    default:
      return null;
  }
}

// ---------------------------------------------------------------- rhythm and timing checks

for (const c of STRIDE_CHECKS) {
  add({
    name: `gait_rhythm__${c.gait}`,
    family: 'horses_rhythm',
    seconds: c.seconds,
    opts: { environment: 'interior' },
    setup: (e) => {
      const v = e.play('horse_gait', { gait: c.gait, stride_hz: c.strideHz, surface: 'stone', breath: false, duration: c.seconds - 0.5 }, { seed: 5 });
      v?.nodes.send?.gain.setValueAtTime(0, 0);
    },
  });
}
add({
  name: 'tick_grid__chain0',
  family: 'interface_timing',
  seconds: 4.2,
  setup: (e) => void e.play('gilded_tick_track', { chain: 0, duration: 4 }, { seed: 1 }),
});
add({
  name: 'tick_grid__137bpm',
  family: 'interface_timing',
  seconds: 4.2,
  setup: (e) => void e.play('gilded_tick_track', { interval_s: 60 / 137, duration: 4 }, { seed: 1 }),
});
add({
  name: 'music_crossfade__prairie_explore_to_combat',
  family: 'music_crossfade',
  seconds: 22,
  opts: { reservedSuspends: [9.6] },
  setup: (e) => {
    const v = e.play('music', { piece: 'prairie_ride', intensity: 0, all_tracks: true, crossfade_s: 3, duration: 21 }, { seed: 1 });
    const ctx = e.ctx as OfflineAudioContext;
    if (v && typeof ctx.suspend === 'function') {
      ctx.suspend(9.6).then(() => {
        v.update({ intensity: 2 });
        void ctx.resume();
      });
    }
  },
});

// A typical busy moment for performance notes: ambience, a galloping horse, music in combat,
// a dozen gunshots, impacts and footsteps over 10 s.
add({
  name: 'perf_typical_mix',
  family: 'checks',
  kind: 'check',
  seconds: 10,
  setup: (e, t0) => {
    e.play('ambience_region', { region: 'big_lonesome', time_of_day: 'day', duration: 10 });
    e.play('horse_gait', { gait: 'gallop', surface: 'dirt', duration: 10 }, { position: { x: 3, y: 1, z: -6 } });
    e.play('music', { piece: 'gunfight_ostinato', intensity: 2, duration: 10 });
    const guns = ['bellweather_arbiter', 'thackeray_m73_homesteader', 'kettleby_coach_gun', 'nordvik_side_gate'];
    for (let i = 0; i < 12; i++) {
      e.play('weapon_fire', { weapon_id: guns[i % 4] }, { when: t0 + 0.5 + i * 0.7, position: { x: (i % 5) * 8 - 16, y: 1.6, z: -20 - i * 6 } });
      e.play('bullet_impact', { material: ['wood', 'dirt', 'metal', 'stone'][i % 4] }, { when: t0 + 0.6 + i * 0.7, position: { x: 2, y: 1, z: -4 } });
    }
    for (let i = 0; i < 16; i++) e.play('footstep', { surface: 'boardwalk', pace: 'run' }, { when: t0 + i * 0.3, position: { x: -1, y: 0, z: -2 } });
  },
});
