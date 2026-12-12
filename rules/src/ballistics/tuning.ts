/**
 * Ballistics tunables (design/gunplay.md B.1–B.9 and L.1). Mirrors the doc's master table; change numbers there first.
 */

/** B.1: fixed projectile tick, two substeps per 60 Hz game tick. */
export const PROJECTILE_HZ = 120;
export const SUBSTEP_S = 1 / PROJECTILE_HZ;
/** B.4: wind is sampled per projectile per 60 Hz tick, i.e. every second substep. */
export const WIND_SAMPLE_EVERY_SUBSTEPS = 2;
/** B.8 */
export const POOL_CAPACITY = 1024;
export const GRAVITY_MPS2 = 9.81;
/** B.2 */
export const RHO0_KGM3 = 1.225;
export const RHO_SCALE_H_M = 8500;
export const SPEED_OF_SOUND_MPS = 340;
export const BC_G1_TO_SI = 703.07;
/** B.2 reference drag curve: Mach breakpoints and Cd values (piecewise linear). */
export const CD_REF_MACH = [0.0, 0.8, 0.95, 1.05, 1.2, 1.5, 2.0, 3.0] as const;
export const CD_REF_CD = [0.2, 0.2, 0.3, 0.46, 0.55, 0.52, 0.46, 0.4] as const;
/** B.4 */
export const WIND_BASE_MAX_MPS = 8;
export const WIND_GUST_A1 = 0.3;
export const WIND_GUST_T1_S = 11;
export const WIND_GUST_A2 = 0.2;
export const WIND_GUST_T2_S = 4.3;
/** B.8 time to live, s. */
export const TTL_S = { pistol: 4, rifle: 8, arrow: 10, thrown: 10 } as const;
export const DESPAWN_SPEED_BULLET_MPS = 40;
export const DESPAWN_SPEED_ARROW_MPS = 4;
export const DESPAWN_BELOW_TERRAIN_M = 2;
export const DESPAWN_DISTANCE_FROM_PLAYER_M = 1600;
export const DESPAWN_PELLET_ENERGY_J = 20;
/** B.6 */
export const PEN_K = 2.0;
export const MAX_PENETRATED_SURFACES = 3;
export const OVERPEN_MIN_J = 150;
export const VOLUME_EXIT_MAX_M = 1.0;
export const PEN_DEFLECT_BASE_DEG = 1;
export const PEN_DEFLECT_PER_COST_DEG = 3;
/** B.7 */
export const RICOCHET_MAX = 1;
export const RICOCHET_MAX_HARDENED = 2;
export const RICOCHET_PROB_MAX = 0.9;
export const RICOCHET_FLATTEN_FRAC = 0.4;
export const RICOCHET_YAW_DEG = 5;
export const RICOCHET_SPEED_BASE = 0.5;
export const RICOCHET_SPEED_GAIN = 0.3;
/** B.9 / C.6: ropes are tested at an inflated radius. */
export const ROPE_TEST_RADIUS_M = 0.05;
/** C.6: one bullet or three pellets cut a rope. */
export const ROPE_PELLET_HITS_TO_CUT = 3;
/** E.3 / J.6 / K.6: a projectile passing within this distance of a figure is a near miss. */
export const NEAR_MISS_RADIUS_M = 1.5;
/** B.3: scoped weapons use this sight height regardless of the base sights. */
export const SCOPE_SIGHT_HEIGHT_M = 0.045;
/** B.6 block HP for the oil lamp / powder keg; destroyed kegs explode, lamps ignite. */
export const KEG_BLOCK_HP = 20;
/** Safety limit on interactions (hits, penetrations, ricochets) resolved within one substep. */
export const MAX_INTERACTIONS_PER_SUBSTEP = 8;
/** Maximum hits a WorldQuery may return per sweep. */
export const MAX_SWEEP_HITS = 16;
