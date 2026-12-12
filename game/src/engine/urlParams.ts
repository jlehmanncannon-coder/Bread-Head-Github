/** URL parameters for spawn, time and camera, so automated screenshots can be taken anywhere. */
export interface LaunchParams {
  /** Spawn position in world metres. */
  x: number | null; z: number | null;
  /** Fly-cam height above ground (only with cam=fly). */
  h: number | null;
  /** Time of day in hours. */
  time: number | null;
  /** Real seconds per game day; 0 freezes time. */
  dayLength: number | null;
  cam: 'tp' | 'fp' | 'fly' | null;
  /** Initial camera yaw/pitch in degrees. */
  yaw: number | null; pitch: number | null;
  fov: number | null;
  debug: boolean;
  /** 'placeholder' or a URL to a WorldDef JSON. */
  world: string | null;
  seed: number | null;
  workers: number | null;
  shadows: boolean;
}

export function parseLaunchParams(search: string): LaunchParams {
  const q = new URLSearchParams(search);
  const num = (k: string): number | null => {
    const v = q.get(k);
    if (v === null || v === '') return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };
  const cam = q.get('cam');
  return {
    x: num('x'), z: num('z'), h: num('h'), time: num('time'), dayLength: num('daylen'),
    cam: cam === 'tp' || cam === 'fp' || cam === 'fly' ? cam : null,
    yaw: num('yaw'), pitch: num('pitch'), fov: num('fov'),
    debug: q.get('debug') !== '0',
    world: q.get('world'), seed: num('seed'), workers: num('workers'),
    shadows: q.get('shadows') !== '0',
  };
}
