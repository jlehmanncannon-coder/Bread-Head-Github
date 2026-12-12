/** The simulation runs at a fixed 60 Hz. Rules never read the wall clock. */
export const SIM_HZ = 60;
export const SIM_DT = 1 / SIM_HZ;

/** One game day lasts 48 real minutes. */
export const REAL_SECONDS_PER_GAME_DAY = 48 * 60;
export const GAME_SECONDS_PER_REAL_SECOND = 86400 / REAL_SECONDS_PER_GAME_DAY; // 30

/** Game time in game seconds since the start of day 0 at 00:00. */
export type GameTime = number;

export const gameDay = (t: GameTime): number => Math.floor(t / 86400);
export const hourOfDay = (t: GameTime): number => ((t % 86400) + 86400) % 86400 / 3600;
export const advance = (t: GameTime, realDt: number): GameTime => t + realDt * GAME_SECONDS_PER_REAL_SECOND;
export const gameDaysToRealSeconds = (days: number): number => days * REAL_SECONDS_PER_GAME_DAY;
export const isNight = (t: GameTime): boolean => {
  const h = hourOfDay(t);
  return h < 5.5 || h >= 19.5;
};
