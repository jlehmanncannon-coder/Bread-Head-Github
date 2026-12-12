/**
 * MotorParams from data/systems/player.json (the systems designer's numbers). Every field falls back to
 * DEFAULT_MOTOR (the same table in code) when the file lacks it, so a data edit can never break movement.
 */
import { DEFAULT_MOTOR, type MotorParams, type SpeedTierId } from '../../sim/characterMotor';
import playerJson from '../../../../data/systems/player.json';

type Json = Record<string, unknown>;
const num = (v: unknown, d: number): number => (typeof v === 'number' && Number.isFinite(v) ? v : d);
const obj = (v: unknown): Json => (v && typeof v === 'object' ? (v as Json) : {});

export function motorParamsFromJson(json: unknown): MotorParams {
  const j = obj(json);
  const p: MotorParams = { ...DEFAULT_MOTOR, tiers: { ...DEFAULT_MOTOR.tiers }, fallPoints: DEFAULT_MOTOR.fallPoints.map((x) => [x[0], x[1]] as [number, number]) };
  const loco = obj(j.locomotion);
  const modes = Array.isArray(loco.modes) ? (loco.modes as Json[]) : [];
  for (const m of modes) {
    const id = m.id as SpeedTierId;
    if (!(id in p.tiers)) continue;
    const d = p.tiers[id];
    p.tiers[id] = { speed: num(m.speed_mps, d.speed), accelS: num(m.accel_s, d.accelS), stopS: num(m.stop_s, d.stopS), turnDps: num(m.turn_dps, d.turnDps) };
  }
  p.walkSpeed = p.tiers.walk.speed; p.jogSpeed = p.tiers.jog.speed; p.runSpeed = p.tiers.run.speed; p.sprintSpeed = p.tiers.sprint.speed;
  p.crouchSpeed = p.tiers.crouch.speed; p.aimSpeed = p.tiers.aim_walk.speed;
  p.groundAccel = p.runSpeed / p.tiers.run.accelS; p.groundDecel = p.runSpeed / p.tiers.run.stopS;
  p.standHeight = num(loco.height_m, p.standHeight); p.crouchHeight = num(loco.crouch_height_m, p.crouchHeight);
  const rev = obj(loco.reversal);
  p.pivotAngleDeg = num(rev.min_angle_deg, p.pivotAngleDeg); p.pivotTime = num(rev.pivot_s, p.pivotTime); p.pivotKeep = num(rev.keep_speed, p.pivotKeep);
  const sl = obj(loco.slopes);
  p.slopeFullDeg = num(sl.full_speed_max_deg, p.slopeFullDeg); p.slopeScaledDeg = num(sl.scaled_max_deg, p.slopeScaledDeg);
  p.slopeScaledMin = num(sl.scaled_min_mult, p.slopeScaledMin); p.slopeWalkDeg = num(sl.walk_only_max_deg, p.slopeWalkDeg);
  p.steepSlideSpeed = num(sl.slide_mps, p.steepSlideSpeed);

  const jump = obj(j.jump);
  const h = num(jump.max_height_m, 1.25);
  p.gravity = num(jump.rise_gravity_mps2, p.gravity);
  p.fallGravity = num(jump.fall_gravity_mps2, p.fallGravity);
  p.jumpSpeed = Math.sqrt(2 * p.gravity * h);
  p.minJumpHeight = num(jump.min_height_m, p.minJumpHeight);
  p.maxFallSpeed = num(jump.terminal_mps, p.maxFallSpeed);
  p.airControl = num(jump.air_control, p.airControl);
  p.airAccel = p.airControl * p.groundAccel;
  p.coyoteTime = num(jump.coyote_s, p.coyoteTime);
  p.jumpBuffer = num(jump.buffer_s, p.jumpBuffer);

  const cw = obj(j.cancel_windows);
  p.cancelBuffer = num(cw.buffer_s, p.cancelBuffer);
  const acts = obj(cw.actions);
  const win = (k: string): [number, number] | null => (Array.isArray(acts[k]) && (acts[k] as unknown[]).length === 2 ? (acts[k] as [number, number]) : null);
  const w = (k: string, set: (c: number, l: number) => void) => { const v = win(k); if (v) set(v[0], v[1]); };
  w('soft_landing', (_c, l) => { p.softLandTime = l; });
  w('hard_landing', (c, l) => { p.hardLandCommit = c; p.hardLandTime = l; });
  w('landing_roll', (c, l) => { p.landRollCommit = c; p.landRollTime = l; });
  w('vault', (c, l) => { p.vaultCommit = c; p.vaultTime = l; });
  w('climb', (c, l) => { p.climbCommit = c; p.climbTime = l; });
  w('slide', (c, l) => { p.slideCommit = c; p.slideTime = l; });
  w('dive_roll', (c, l) => { p.rollCommit = c; p.rollTime = l; });

  const man = obj(j.mantle);
  const vault = obj(man.vault), hop = obj(man.hop_up), climb = obj(man.climb);
  p.vaultKeep = num(vault.keep_speed, p.vaultKeep); p.vaultTime = num(vault.time_s, p.vaultTime);
  p.hopTime = num(hop.time_s, p.hopTime); p.climbTime = num(climb.time_s, p.climbTime);
  p.ladderSpeed = num(man.ladder_mps, p.ladderSpeed); p.ladderSlideSpeed = num(man.ladder_slide_mps, p.ladderSlideSpeed);

  const slide = obj(j.slide);
  p.slideStartSpeed = num(slide.start_mps, p.slideStartSpeed); p.slideEndSpeed = num(slide.end_mps, p.slideEndSpeed);
  p.slideTime = num(slide.time_s, p.slideTime); p.slideHeight = num(slide.capsule_m, p.slideHeight);
  p.slideSlopeDeg = num(slide.continue_slope_deg, p.slideSlopeDeg);

  const roll = obj(j.dive_roll);
  p.rollDistance = num(roll.distance_m, p.rollDistance); p.rollTime = num(roll.time_s, p.rollTime);

  const water = Array.isArray(j.water) ? (j.water as Json[]) : [];
  const band = (state: string) => water.find((b) => b.state === state);
  p.wadeDepth = num(band('normal')?.max_depth_m, p.wadeDepth);
  p.shallowWaterMult = num(band('normal')?.speed_mult, p.shallowWaterMult);
  p.deepWadeDepth = num(band('wade')?.max_depth_m, p.deepWadeDepth);
  p.swimDepth = num(band('deep_wade')?.max_depth_m, p.swimDepth);

  const fall = obj(j.fall);
  if (Array.isArray(fall.points) && (fall.points as unknown[]).every((x) => Array.isArray(x) && x.length === 2)) {
    p.fallPoints = (fall.points as [number, number][]).map((x) => [num(x[0], 0), num(x[1], 0)] as [number, number]);
  }
  p.rollWindow = num(fall.roll_window_s, p.rollWindow); p.rollBonus = num(fall.roll_bonus_m, p.rollBonus);
  p.waterSafeDepth = num(fall.water_depth_min_m, p.waterSafeDepth); p.waterSafeHeight = num(fall.water_safe_m, p.waterSafeHeight);
  p.tumbleFromHeight = num(fall.ragdoll_from_m, p.tumbleFromHeight);
  p.softLandMax = 2; p.hardLandMax = 4;
  return p;
}

/** Player tunables from the bundled data file. */
export const PLAYER_JSON = playerJson as unknown as Json;
export const PLAYER_MOTOR = motorParamsFromJson(playerJson);

/** Other numbers the feature reads from player.json. */
export function featureNumbers(json: unknown = playerJson) {
  const j = obj(json);
  const man = obj(j.mantle), cover = obj(j.cover), cam = obj(j.camera_on_foot), pools = obj(j.pools);
  const casts = Array.isArray(man.ledge_casts_m) ? (man.ledge_casts_m as number[]) : [0.6, 1.2, 2.2];
  return {
    vaultMin: num((obj(man.vault).h as number[] | undefined)?.[0], 0.5),
    vaultMax: num((obj(man.vault).h as number[] | undefined)?.[1], 1.2),
    vaultDepthMax: num(obj(man.vault).depth_max_m, 0.8),
    climbMax: num((obj(man.climb).h as number[] | undefined)?.[1], 2.2),
    ledgeCasts: casts,
    ledgeAhead: num(man.ledge_ahead_m, 0.7),
    ledgeAngleDeg: num(man.ledge_angle_deg, 30),
    shelterRange: num(cover.snap_range_m, 2.5),
    lowCoverMax: num(cover.low_cover_max_m, 1.2),
    camDistance: num(cam.distance_run_m, 3.2),
    camSprintDistance: num(cam.distance_sprint_m, 3.6),
    camFov: num(cam.fov_deg, 70),
    camSprintFov: num(cam.sprint_fov_boost_deg, 5),
    camSpring: num(cam.spring_s, 0.08),
    camRadius: num(cam.collision_radius_m, 0.25),
    camEaseOut: num(cam.ease_out_s, 0.4),
    headBobDefault: cam.head_bob === true,
    healthBase: num(obj(pools.health).base, 150),
  };
}
