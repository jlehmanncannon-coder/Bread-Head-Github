/**
 * The audio package's engine behind gunplay's SoundPort. Gunplay names what happened in its own words
 * (shot, mechanism cue, impact family, confirm); this maps them onto the audio event table
 * (audio/events.json) and passes the world position so distance, delay and air are the engine's job.
 * Unknown names are dropped silently (a cue with no sound is fine; a crash is not).
 */
import { createAudio, type AudioEngine } from '@audio/index';
import type { Vec3 } from '../../../sim/math';
import type { SoundParams, SoundPort } from './sound';

type Mapped = [id: string, params: SoundParams] | null;

/** gunplay cue (rules CueType, prefixed `weapon_`) -> audio event. */
function mapCue(cue: string, action: string): Mapped {
  switch (cue) {
    case 'hammer_cock': return ['hammer_cock', { action: action === 'double_action_revolver' ? 'double_action_revolver' : 'single_action_revolver' }];
    case 'cylinder_index': return ['cylinder_click', {}];
    case 'gate_open': return ['loading_gate', { state: 'open' }];
    case 'gate_close': return ['loading_gate', { state: 'close' }];
    case 'insert': return action === 'pump' || action === 'break_action' || action.includes('scatter') ? ['shell_insert', {}] : ['round_insert', { into: action.includes('revolver') ? 'cylinder' : action === 'lever' ? 'tube' : 'chamber' }];
    case 'lever_out': return ['lever_throw', { eject: true }];
    case 'pump_back': return ['pump_cycle', {}];
    case 'bolt_open': return ['bolt_open', { eject: true }];
    case 'bolt_close': return ['bolt_close', {}];
    case 'action_open': return ['break_open', { eject: true }];
    case 'action_close': return ['snap_shut', {}];
    case 'mag_in': return ['magazine_swap', {}];
    case 'dry_click': return ['dry_fire', {}];
    case 'draw': return ['draw', {}];
    case 'holster': return ['holster', {}];
    case 'string_draw': return ['bow_draw', {}];
    case 'string_release': return ['bow_release', {}];
    case 'throw': return ['thrown_whoosh', {}];
    case 'fuse_lit': return ['dynamite_fuse', {}];
    case 'melee_windup': return ['melee_swing', {}];
    case 'lasso_throw': return ['lasso_throw', {}];
    case 'muzzle_load': case 'phase': return action === 'muzzleloader' ? ['muzzle_load', {}] : null;
    default: return null;
  }
}

const IMPACT: Record<string, string> = {
  dirt: 'dirt', sand: 'sand', stone: 'stone', wood: 'wood', metal: 'metal', glass: 'glass', water: 'water', snow: 'snow', hay: 'straw', cloth: 'cloth', figure: 'flesh', rope: 'cloth',
};

export class PackageAudio implements SoundPort {
  readonly placeholder = false;
  private ctx: AudioContext;
  private engine: AudioEngine;
  /** Action type of each weapon id, for picking the right mechanism layer. */
  actionOf: (weaponId: string) => string = () => '';
  readonly counts: Record<string, number> = {};
  private opts = { position: { x: 0, y: 0, z: 0 } };

  constructor() {
    this.ctx = new AudioContext();
    this.engine = createAudio(this.ctx, { maxVoices: 32 });
  }

  resume(): void { if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => undefined); }

  listener(pos: Vec3, forward: Vec3): void {
    if (this.ctx.state !== 'running') return;
    this.engine.setListener(pos, forward);
    this.engine.update();
  }

  setTimeScale(scale: number): void { if (this.ctx.state === 'running') this.engine.setTimeScale(scale); }

  play(id: string, params: SoundParams, pos: Vec3 | null): void {
    const m = this.map(id, params);
    if (!m) return;
    this.counts[m[0]] = (this.counts[m[0]] ?? 0) + 1;
    if (this.ctx.state !== 'running') return;
    try {
      if (pos) { this.opts.position = pos; this.engine.play(m[0], m[1], this.opts); }
      else this.engine.play(m[0], m[1]);
    } catch { /* an id the table does not know: skip */ }
  }

  private map(id: string, p: SoundParams): Mapped {
    const weapon = typeof p.weapon === 'string' ? p.weapon : '';
    if (id === 'gun_shot') return weapon === 'crankworth_battery_gun' ? ['crank_gun_burst', { rounds: 1 }] : ['weapon_fire', { weapon_id: weapon }];
    if (id.startsWith('weapon_')) return id === 'weapon_sight_click' ? ['ui_tick', {}] : mapCue(id.slice(7), this.actionOf(weapon));
    if (id.startsWith('impact_')) {
      const fx = id.slice(7);
      if (fx === 'shatter') return ['bottle_shatter', { full: false }];
      return ['bullet_impact', { material: IMPACT[fx] ?? 'dirt', energy: typeof p.energy === 'number' ? p.energy : 500 }];
    }
    switch (id) {
      case 'target_glass': return ['bottle_shatter', { full: true }];
      case 'target_can': return ['tin_can_ping', {}];
      case 'target_gong': return ['target_gong', { size: 1 }];
      case 'target_hat': return ['hat_fly_off', {}];
      case 'target_plate': return ['target_gong', { size: 0.5 }];
      case 'hit_confirm': return ['hit_confirm', { zone: 'body' }];
      case 'hit_confirm_head': return ['hit_confirm', { zone: 'head' }];
      case 'kill_confirm': return ['kill_confirm', {}];
      case 'ricochet': return ['ricochet', {}];
      case 'bullet_crack': return ['bullet_crack', {}];
      case 'bullet_flyby': return ['bullet_whizz', {}];
      case 'gilded_tick': return ['gilded_tick', {}];
      case 'gilded_hour_enter': return ['gilded_hour_enter', {}];
      case 'gilded_hour_exit': return ['gilded_hour_exit', {}];
      case 'gilded_chain': return ['gilded_chain', { chain: typeof p.chain === 'number' ? p.chain : 1 }];
      default: return null;
    }
  }
}
