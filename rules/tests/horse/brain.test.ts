import { describe, expect, it } from 'vitest';
import { EventBus, SIM_DT, type Vec3 } from '../../src/core';
import {
  boardAt,
  bondResist,
  cargoSlots,
  cartedVetBill,
  createHerd,
  dismountHorse,
  distinctiveness,
  emitHorseState,
  fetchHorse,
  flightDistance,
  followPlayer,
  hitchHorse,
  horseStatePayload,
  leadHorse,
  materializeHerd,
  mountHorse,
  onRiderRespawn,
  reinsGrabbed,
  referenceStats,
  resolveTack,
  reviveWithTonic,
  stepHerdFar,
  stepHerdNear,
  storeWeapon,
  stowBody,
  takeWeapon,
  teamPerformance,
  throwToControlS,
  transferLeap,
  valueC,
  whistleHorse,
  isReachable,
  loadInfo,
  type PlayerView,
} from '../../src/horse';
import { EAST, ride, rig, tackData, type Rig } from './helpers';

const player = (x: number, z = 0, facing = 0, vel: Vec3 = { x: 0, y: 0, z: 0 }): PlayerView => ({ pos: { x, y: 0, z }, vel, facing, onFoot: true });
const api = (r: Rig) => ({ stats: r.ctx.stats, tack: r.ctx.tack, gameTime: r.ctx.gameTime, bus: r.ctx.bus });

describe('whistle and recall (§d.1)', { timeout: 60_000 }, () => {
  it('in range and loaded: comes at gallop over 60 m, stops 2.5 m at the front-left and presents its left side', () => {
    const r = rig({ mounted: false });
    r.ctx.player = player(90, 0, 0);
    const res = whistleHorse(r.h, r.ctx);
    expect(res.outcome.result).toBe('coming');
    r.h = res.state;
    ride(r, {}, 30, (_rr, o) => o.cues.some((c) => c.type === 'arrived'));
    expect(r.outs.some((o) => o.gait === 'gallop')).toBe(true);
    const d = Math.hypot(r.h.pos.x - 90, r.h.pos.z);
    expect(d).toBeGreaterThan(1.5);
    expect(d).toBeLessThan(4.5);
    // player at the horse's left: heading = bearing to player + 90°
    const toPlayer = Math.atan2(90 - r.h.pos.x, -(0 - r.h.pos.z));
    expect(Math.abs(Math.sin(r.h.heading - (toPlayer + Math.PI / 2)))).toBeLessThan(0.2);
    expect(r.h.brain.mode).toBe('waiting');
  });
  it('out of range is always explained; ranges follow bond', () => {
    const r = rig({ mounted: false });
    r.ctx.player = player(120);
    const res = whistleHorse(r.h, r.ctx);
    expect(res.outcome).toMatchObject({ result: 'out_of_range', hud: 'recall_failed: out_of_range' });
    expect(res.outcome.line).toBeTruthy();
    const b1 = rig({ mounted: false, bondXp: 100 });
    b1.ctx.player = player(120);
    expect(whistleHorse(b1.h, b1.ctx).outcome.result).toBe('coming');
  });
  it('hitched: nickers and explains; cooldown 3 s adds nothing', () => {
    const r = rig({ mounted: false });
    r.ctx.player = player(50);
    r.h = hitchHorse(r.h, { x: 0, y: 0, z: 0 }).state;
    const a = whistleHorse(r.h, r.ctx);
    expect(a.outcome).toMatchObject({ result: 'hitched', nicker: true, hud: 'hitched' });
    expect(whistleHorse(a.state, r.ctx).outcome.result).toBe('cooldown');
  });
  it('no path: nicker and hint', () => {
    const r = rig({ mounted: false });
    r.ctx.player = player(50);
    r.ctx.nav = { nextWaypoint: () => null };
    expect(whistleHorse(r.h, r.ctx).outcome).toMatchObject({ result: 'no_path', nicker: true, hud: 'no_path' });
  });
  it('streamed out: spawns 120 to 180 m away on its side, arrival ≤ 20 s and guaranteed', () => {
    const r = rig({ mounted: false, bondXp: 1400, x: 500 });
    r.ctx.player = player(0, 0, -EAST);
    r.ctx.loaded = false;
    const res = whistleHorse(r.h, r.ctx);
    expect(res.outcome.result).toBe('coming_out_of_view');
    const sp = res.outcome.spawnAt!;
    expect(Math.hypot(sp.x, sp.z)).toBeGreaterThanOrEqual(120);
    expect(Math.hypot(sp.x, sp.z)).toBeLessThanOrEqual(180);
    expect(sp.x).toBeGreaterThan(0);
    expect(res.outcome.arrivalS).toBeLessThanOrEqual(20);
    r.h = res.state;
    r.ctx.loaded = true;
    ride(r, {}, res.outcome.arrivalS! + 5, (_rr, o) => o.cues.some((c) => c.type === 'arrived'));
    expect(r.t).toBeLessThanOrEqual(res.outcome.arrivalS! + 5);
  });
  it('whistle answered on the bus', () => {
    const bus = new EventBus();
    const seen: any[] = [];
    bus.on('horse.whistle_answered', (e) => seen.push(e));
    const r = rig({ mounted: false, ctx: { bus } });
    r.ctx.player = player(500);
    whistleHorse(r.h, r.ctx);
    expect(seen[0]).toMatchObject({ uid: 'h1', result: 'out_of_range' });
  });
});

describe('following, leading, waiting, hitching (§d.1, §d.2)', { timeout: 60_000 }, () => {
  it('follow: 4 m behind on the left; waits after the player stands 10 s', () => {
    const r = rig({ mounted: false });
    r.h = followPlayer(r.h).state;
    let px = 0;
    ride(r, (rr) => {
      px = Math.min(30, px + 1.5 * SIM_DT);
      rr.ctx.player = player(px, 0, EAST, { x: px < 30 ? 1.5 : 0, y: 0, z: 0 });
      return {};
    }, 25);
    expect(Math.hypot(r.h.pos.x - (30 - 4), r.h.pos.z - -1.5)).toBeLessThan(2);
    ride(r, {}, 12);
    expect(r.h.brain.mode).not.toBe('following');
  });
  it('lead by the rein: spring 1.8 m behind, capped at canter', () => {
    const r = rig({ mounted: false });
    r.h = leadHorse(r.h, true).state;
    let px = 0;
    ride(r, (rr) => {
      px += 5 * SIM_DT;
      rr.ctx.player = player(px, 0, EAST, { x: 5, y: 0, z: 0 });
      return {};
    }, 15);
    expect(px - r.h.pos.x).toBeLessThan(4);
    expect(r.outs.every((o) => o.gait !== 'gallop')).toBe(true);
  });
  it('waiting drift by bond: bond 0 up to 40 m after 60 s, bond 2+ within 6 m; hitched never drifts', () => {
    const maxDrift = (bondXp: number, hitch = false) => {
      const r = rig({ mounted: false, bondXp });
      r.ctx.player = player(10);
      if (hitch) r.h = hitchHorse(r.h, { x: 0, y: 0, z: 0 }).state;
      let m = 0;
      ride(r, (rr) => {
        m = Math.max(m, Math.hypot(rr.h.pos.x, rr.h.pos.z));
        return {};
      }, 400);
      return m;
    };
    const b0 = maxDrift(0);
    expect(b0).toBeGreaterThan(1);
    expect(b0).toBeLessThanOrEqual(41);
    expect(maxDrift(100)).toBeLessThanOrEqual(16);
    expect(maxDrift(300)).toBeLessThanOrEqual(6.5);
    expect(maxDrift(0, true)).toBeLessThan(0.01);
  });
  it('abandoned after 10 game minutes over 1.5 km away: back to the stable roster, never lost', () => {
    const r = rig({ mounted: false });
    r.ctx.player = player(2000);
    ride(r, {}, 25);
    expect(r.h.brain.mode).toBe('stabled');
    expect(r.outs.some((o) => o.cues.some((c) => c.type === 'abandoned'))).toBe(true);
  });
  it('rider in combat on foot: shelters 18 to 30 m away on the far side from threats', () => {
    const r = rig({ mounted: false, ctx: { combatActive: true, threats: [{ id: 'e1', pos: { x: 40, y: 0, z: 0 }, kind: 'enemy' }] } });
    r.ctx.player = player(0, 0, EAST);
    ride(r, {}, 15);
    expect(r.h.brain.mode).toBe('sheltering');
    const d = Math.hypot(r.h.pos.x, r.h.pos.z);
    expect(d).toBeGreaterThan(16);
    expect(d).toBeLessThan(32);
    expect(r.h.pos.x).toBeLessThan(0);
  });
  it('Stand Over at bond 5 when the rider is downed within 30 m', () => {
    const r = rig({ mounted: false, bondXp: 2500 });
    r.ctx.player = { ...player(20, 5), downed: true };
    ride(r, {}, 10);
    expect(r.h.brain.mode).toBe('standing_over');
    expect(Math.hypot(r.h.pos.x - 20, r.h.pos.z - 5)).toBeLessThan(1.2);
  });
});

describe('downed, never killed (§d.6, §d.8)', { timeout: 60_000 }, () => {
  it('owned horses go down at 0 HP (rider thrown), carted after 120 s, fetched at 50% HP and 0.3 energy; no bond lost', () => {
    const r = rig({ bondXp: 400 });
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 2);
    r.ctx.hits = [{ amount: 1000, kind: 'bullet' }];
    r.ctx.hardcore = true; // v1 ignores Hardcore: owned horses are never killed
    ride(r, {}, SIM_DT);
    r.ctx.hits = [];
    expect(r.h.brain.mode).toBe('downed');
    expect(r.outs.flatMap((o) => o.cues).some((c) => c.type === 'rider_thrown')).toBe(true);
    ride(r, {}, 121);
    expect(r.h.brain.mode).toBe('carted');
    const early = fetchHorse(r.h, { x: 0, y: 0, z: 0 }, 0, api(r));
    expect(early.ok).toBe(false);
    const paid = fetchHorse(r.h, { x: 0, y: 0, z: 0 }, 0, api(r), true);
    expect(paid.ok).toBe(true);
    expect(paid.state.hp).toBeCloseTo(140, 6);
    expect(paid.state.care.energy).toBe(0.3);
    expect(paid.state.bond.xp).toBe(400);
    ride(r, {}, 181);
    expect(fetchHorse(r.h, { x: 0, y: 0, z: 0 }, 0, api(r)).ok).toBe(true);
    expect(cartedVetBill({ ...api(r), stats: referenceStats({ market_value_usd: 600 }) })).toBe(30);
  });
  it('Get-Up Tonic in the window restores 40%; walking 200 m away carts it', () => {
    const r = rig({ mounted: false });
    r.ctx.player = player(5);
    r.ctx.hits = [{ amount: 1000, kind: 'bullet' }];
    ride(r, {}, SIM_DT);
    r.ctx.hits = [];
    const rev = reviveWithTonic(r.h, api(r));
    expect(rev.ok).toBe(true);
    expect(rev.state.hp).toBeCloseTo(112, 6);
    r.ctx.player = player(250);
    ride(r, {}, SIM_DT * 2);
    expect(r.h.brain.mode).toBe('carted');
  });
  it('unowned horses die', () => {
    const r = rig({ mounted: false });
    r.h.owned = false;
    r.ctx.hits = [{ amount: 1000, kind: 'bullet' }];
    ride(r, {}, SIM_DT);
    expect(r.h.brain.mode).toBe('dead');
  });
  it('HP bands: sore gallop × 0.9, lame capped at canter × 0.85 and no push; regen to 60% out of combat; bleeding −1 HP/s', () => {
    const sore = rig();
    sore.h.hp = 0.5 * 280;
    ride(sore, { moveHeld: true, gait: 'gallop', desiredHeading: EAST }, 10);
    expect(sore.h.speed).toBeCloseTo(14.25 * 0.9, 1);
    const lame = rig();
    lame.h.hp = 0.2 * 280;
    ride(lame, { moveHeld: true, gait: 'gallop', push: true, desiredHeading: EAST }, 10);
    expect(lame.h.gait).toBe('canter');
    expect(lame.h.speed).toBeCloseTo(6.8 * 0.85, 1);
    const hp0 = lame.h.hp;
    ride(lame, {}, 2);
    expect(lame.h.hp - hp0).toBeCloseTo(1.0, 1);
    const b = rig();
    b.ctx.hits = [{ amount: 100, kind: 'bullet' }];
    ride(b, {}, SIM_DT);
    b.ctx.hits = [];
    expect(b.h.injuries.bleeding).toBe(true);
    const h1 = b.h.hp;
    ride(b, {}, 10);
    expect(h1 - b.h.hp).toBeCloseTo(10, 0);
  });
});

describe('mounting and dismounting (§c.6)', { timeout: 60_000 }, () => {
  it('standard mount within 2 m: 0.6 s (stirrup multiplier applies)', () => {
    const r = rig({ mounted: false });
    const m = mountHorse(r.h, { pos: { x: 0, y: 0, z: -1.5 }, vel: { x: 0, y: 0, z: 0 }, facing: 0 }, api(r));
    expect(m.result).toMatchObject({ ok: true, variant: 'standard', side: 'left', durationS: 0.6 });
    r.h = m.state;
    ride(r, {}, 0.55);
    expect(r.h.rider.phase).toBe('mounting');
    ride(r, {}, 0.1);
    expect(r.h.rider.phase).toBe('mounted');
    const tap = resolveTack(tackData(), { stirrups: 'stirrup_tapadero' });
    expect(mountHorse(rig({ mounted: false }).h, { pos: { x: 0, y: 0, z: 1.5 }, vel: { x: 0, y: 0, z: 0 }, facing: 0 }, { ...api(r), tack: tap }).result.durationS).toBeCloseTo(0.69, 6);
  });
  it('rear vault from behind at bond 3 (0.5 s); drop-in from up to 3 m above (0.4 s); too far fails', () => {
    const r = rig({ mounted: false, bondXp: 700 });
    expect(mountHorse(r.h, { pos: { x: -1.8, y: 0, z: 0 }, vel: { x: 0, y: 0, z: 0 }, facing: EAST }, api(r)).result).toMatchObject({ variant: 'rear_vault', durationS: 0.5 });
    expect(mountHorse(r.h, { pos: { x: 0.5, y: 4.0, z: 0 }, vel: { x: 0, y: 0, z: 0 }, facing: 0 }, api(r)).result).toMatchObject({ variant: 'drop_in', durationS: 0.4 });
    expect(mountHorse(r.h, { pos: { x: 0.5, y: 5.0, z: 0 }, vel: { x: 0, y: 0, z: 0 }, facing: 0 }, api(r)).result.ok).toBe(false);
    expect(mountHorse(r.h, { pos: { x: 3, y: 0, z: 0 }, vel: { x: 0, y: 0, z: 0 }, facing: 0 }, api(r)).result).toMatchObject({ ok: false, reason: 'too_far' });
  });
  it('running mount keeps the horse speed (0.35 s); not above canter', () => {
    const r = rig({ mounted: false });
    r.h.speed = 3.8;
    r.h.anim.gait = 'trot';
    r.h.selectedGait = 'trot';
    const m = mountHorse(r.h, { pos: { x: -0.5, y: 0, z: -1.2 }, vel: { x: 5, y: 0, z: 0 }, facing: EAST }, api(r));
    expect(m.result).toMatchObject({ ok: true, variant: 'running', durationS: 0.35 });
    r.h = m.state;
    ride(r, {}, 0.3);
    expect(r.h.speed).toBeGreaterThan(3.5);
    ride(r, {}, 0.1);
    expect(r.h.rider.phase).toBe('mounted');
    const fast = rig({ mounted: false });
    fast.h.speed = 12;
    expect(mountHorse(fast.h, { pos: { x: 0, y: 0, z: -1.2 }, vel: { x: 12, y: 0, z: 0 }, facing: EAST }, api(fast)).result).toMatchObject({ ok: false, reason: 'horse_too_fast' });
  });
  it('mount can be interrupted by damage', () => {
    const r = rig({ mounted: false });
    r.h = mountHorse(r.h, { pos: { x: 0, y: 0, z: -1.5 }, vel: { x: 0, y: 0, z: 0 }, facing: 0 }, api(r)).state;
    ride(r, {}, 0.2);
    r.ctx.hits = [{ amount: 5, kind: 'bullet' }];
    const o = ride(r, {}, SIM_DT);
    expect(o.cues.some((c) => c.type === 'mount_interrupted')).toBe(true);
    expect(r.h.rider.phase).toBe('none');
  });
  it('dismount: tap at trot or slower 0.5 s; combat hop-off faces the camera; canter needs a bail-out (0.8 s)', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'walk', desiredHeading: EAST }, 2);
    expect(dismountHorse(r.h, 'tap', false, 0, api(r)).result).toMatchObject({ ok: true, variant: 'dismount', durationS: 0.5 });
    expect(dismountHorse(r.h, 'tap', true, 1.2, api(r)).result).toMatchObject({ variant: 'combat_hop', faceYaw: 1.2 });
    ride(r, { moveHeld: true, gait: 'gallop', desiredHeading: EAST }, 6);
    expect(dismountHorse(r.h, 'tap', false, 0, api(r)).result).toMatchObject({ ok: false, reason: 'too_fast' });
    const bail = dismountHorse(r.h, 'hold', false, 0, api(r));
    expect(bail.result).toMatchObject({ ok: true, variant: 'bail_out', durationS: 0.8 });
    r.h = bail.state;
    ride(r, {}, 0.85);
    expect(r.h.rider.phase).toBe('none');
    expect(r.h.brain.mode).toBe('waiting');
  });
  it('transfer leap: speed match within 3 m/s and gap ≤ 2.5 m', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'gallop', desiredHeading: EAST }, 8);
    expect(transferLeap(r.h, 12, 2, api(r)).result).toMatchObject({ ok: true, variant: 'transfer', durationS: 0.8 });
    expect(transferLeap(r.h, 9, 2, api(r)).result.ok).toBe(false);
    expect(transferLeap(r.h, 13, 3, api(r)).result.ok).toBe(false);
  });
  it('throw recovery: ragdoll ≥ 0.8 s, get-up 0.7 s (0.5 with input), capped at 2.5 s', () => {
    expect(throwToControlS(0.5, false)).toBeCloseTo(1.5, 9);
    expect(throwToControlS(0.5, true)).toBeCloseTo(1.3, 9);
    expect(throwToControlS(3, true)).toBe(2.5);
  });
  it('after a throw the horse recovers in 2 s and returns; at bond 0 it stops 10 m away', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'gallop', desiredHeading: EAST }, 6);
    r.ctx.lassoed = true;
    ride(r, {}, SIM_DT);
    r.ctx.lassoed = false;
    const thrownAt = { x: r.h.pos.x, y: 0, z: 0 };
    r.ctx.player = player(thrownAt.x, 0, EAST);
    ride(r, {}, 40, (_rr, o) => o.cues.some((c) => c.type === 'arrived'));
    expect(Math.hypot(r.h.pos.x - thrownAt.x, r.h.pos.z)).toBeCloseTo(10, -0.5);
  });
});

describe('cargo, storage and systems hooks (§i.5, INTERFACES)', { timeout: 60_000 }, () => {
  it('long-gun slots, reach 2 m, stowed body counts in the load', () => {
    const r = rig({ mounted: false, ctx: { tack: resolveTack(tackData(), { saddle: 'saddle_ranch_double_rig', saddlebags: 'bags_tooled_gunsmith' }) } });
    const ctx = api(r);
    const near = { x: 0, y: 0, z: 1.5 };
    expect(storeWeapon(r.h, 2, 'rifle_a', near, ctx).ok).toBe(true);
    expect(storeWeapon(r.h, 3, 'rifle_a', near, ctx).ok).toBe(false);
    expect(storeWeapon(r.h, 0, 'rifle_a', { x: 5, y: 0, z: 0 }, ctx).reason).toBe('unreachable');
    const s = storeWeapon(r.h, 0, 'rifle_b', near, ctx).state;
    expect(takeWeapon(s, 0, near).weaponId).toBe('rifle_b');
    const body = stowBody(r.h, 'npc_9', 80, near).state;
    expect(loadInfo(body, ctx).loadKg).toBeCloseTo(80 + (14 + 4.5), 6);
    expect(isReachable(body, { x: 0, y: 0, z: 3 })).toBe(false);
    expect(cargoSlots(ctx)).toBe(14);
  });
  it('horse.state payload with shine, coat_id, distinctiveness, value_c', () => {
    const bus = new EventBus();
    const seen: any[] = [];
    bus.on('horse.state', (e) => seen.push(e));
    const st = referenceStats({ coat_id: 'cream_chestnut', coat_finish: 'metallic', market_value_usd: 1800, coat_rarity_bits: 8 });
    const r = rig({ mounted: false, stats: st });
    emitHorseState(r.h, { stats: st, gameTime: 0, bus });
    expect(seen[0]).toMatchObject({ uid: 'h1', shine: 1, coat_id: 'cream_chestnut', value_c: 180000, winded: false });
    expect(valueC({ stats: st, gameTime: 0 })).toBe(180000);
    const plain = distinctiveness(r.h, { stats: referenceStats({ coat_rarity_bits: 1 }), gameTime: 0 });
    const rare = distinctiveness(r.h, { stats: st, gameTime: 0 });
    expect(rare).toBeGreaterThan(plain);
    expect(horseStatePayload(r.h, { stats: st, gameTime: 0 }).flags).toEqual([]);
  });
  it('bond_resist: R / 30', () => {
    const r = rig({ bondXp: 700 });
    expect(bondResist(r.h, { stats: r.ctx.stats, gameTime: 0 })).toBeCloseTo(0.5, 9);
    expect(bondResist(r.h, { stats: r.ctx.stats, gameTime: 0, tack: resolveTack(tackData(), { saddle: 'saddle_vaquero_big_horn' }) })).toBe(1);
  });
  it('reins grabbed stops and holds the horse; board_at stables it; on_rider_respawn waits in range or boards', () => {
    const r = rig();
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 3);
    r.h = reinsGrabbed(r.h, 'agent_7');
    ride(r, { moveHeld: true, gait: 'canter', desiredHeading: EAST }, 1.5);
    expect(r.h.speed).toBeLessThan(0.5);
    expect(boardAt(r.h, 'stable_adequate', 'agency')).toMatchObject({ boardedAt: { stableId: 'stable_adequate', paidBy: 'agency' } });
    const near = onRiderRespawn(r.h, { x: r.h.pos.x + 50, y: 0, z: 0 }, 's1', { stats: r.ctx.stats, gameTime: 0 });
    expect(near.brain.mode).toBe('waiting');
    const far = onRiderRespawn(r.h, { x: 5000, y: 0, z: 0 }, 's1', { stats: r.ctx.stats, gameTime: 0 });
    expect(far.brain.mode).toBe('stabled');
  });
});

describe('wagon teams (§j) and herds (§d.9)', { timeout: 60_000 }, () => {
  it('team speed = min(gallop × 0.6) capped by the vehicle; pull shortfall slows it; spooks add jerk', () => {
    const m = (id: string, gallop: number, pull: number, fear = 0) => ({ id, gallopMps: gallop, pullN: pull, fear });
    const t = teamPerformance('stagecoach', [m('a', 14, 600), m('b', 13, 600), m('c', 15, 600), m('d', 14, 600)], 1000);
    expect(t.topSpeedMps).toBeCloseTo(7.8, 6);
    const buck = teamPerformance('buckboard', [m('a', 18, 600)], 300);
    expect(buck.topSpeedMps).toBe(9);
    const heavy = teamPerformance('buckboard', [m('a', 14, 500)], 1000);
    expect(heavy.topSpeedMps).toBeCloseTo(8.4 * 0.5, 6);
    expect(teamPerformance('stagecoach', [m('a', 14, 600, 90)], 0).lateralJerk).toBeGreaterThan(0);
    expect(teamPerformance('buckboard', [m('a', 14, 1), m('b', 14, 1), m('c', 14, 1)], 0).reason).toBe('too_many');
  });
  it('far herd walks its route by time of day; near herd flees 300-500 m when a galloping rider comes within 150 m', () => {
    const route = [
      { x: 0, z: 0, kind: 'graze' as const },
      { x: 500, z: 0, kind: 'water' as const },
      { x: -400, z: 0, kind: 'bed' as const },
    ];
    let h = createHerd({ id: 'herd_lonesome_main', kind: 'family', size: 10, x: 0, z: 0, respawnDays: 2, seed: 3 });
    for (let i = 0; i < 600; i++) h = stepHerdFar(h, route, 7 * 3600, 1);
    expect(h.x).toBeGreaterThan(400);
    h = materializeHerd(h);
    expect(h.members.length).toBe(10);
    expect(h.members.filter((m) => m.role === 'stallion').length).toBe(1);
    const again = materializeHerd(h);
    expect(again.members.map((m) => m.seed)).toEqual(h.members.map((m) => m.seed));
    const cx = h.members.reduce((s, m) => s + m.x, 0) / 10;
    let fled = false;
    for (let i = 0; i < 60 * 60; i++) {
      const res = stepHerdNear(h, [{ id: 'p', x: cx - 140, z: 0, kind: 'player_gallop' }], SIM_DT);
      h = res.herd;
      if (res.cues.some((c) => c.type === 'flee')) fled = true;
    }
    expect(fled).toBe(true);
    const nx = h.members.reduce((s, m) => s + m.x, 0) / 10;
    expect(nx - cx).toBeGreaterThan(250);
    expect(flightDistance('player_crouch', false)).toBe(30);
    expect(flightDistance('player_walk', true)).toBe(90);
  });
});
