/**
 * The dressing lab (/?lab=dressing): spawns beside a railway trestle over a river, with showcase spots
 * to jump between and counters for pieces, instances and draw calls on window.__lab.
 */
import type { Game } from '../../game/game';
import { pointAt } from './plan/rail';

export interface Spot { name: string; x: number; z: number; look: [number, number]; note: string }

/** Showcase spots derived from the plan, so they follow the world data. */
export function showcaseSpots(): Spot[] {
  const st = window.__dressing!;
  const plan = st.plan;
  const spots: Spot[] = [];
  const g = plan.ground;
  const besideSpan = (kind: string, prefer?: (n: string) => boolean): void => {
    const cands = plan.rail.spans.filter((s) => s.kind === kind || (kind === 'truss' && s.kind === 'swing'));
    const s = cands.find((c) => prefer?.(c.name)) ?? cands[0];
    if (!s) return;
    const c = plan.rail.centres[s.centre];
    const mid = pointAt(c, (s.s0 + s.s1) / 2);
    // stand off to one side, on dry ground, looking at the middle of the span
    for (const d of [60, 80, 45, 110]) for (const sg of [1, -1]) {
      const x = mid.x - mid.tz * d * sg + mid.tx * 25, z = mid.z + mid.tx * d * sg + mid.tz * 25;
      if (!g.wet(x, z) && g.clearance(x, z, 'rail') > 3) { spots.push({ name: kind, x, z, look: [mid.x, mid.z], note: s.name }); return; }
    }
  };
  besideSpan('timber_trestle', (n) => /Thistledown/.test(n));
  besideSpan('truss', (n) => /Dawdle/.test(n));
  besideSpan('viaduct');
  besideSpan('girder');
  besideSpan('pile_trestle');
  besideSpan('stone_arch');
  const t = plan.rail.tunnels[0];
  if (t) {
    const c = plan.rail.centres[t.centre];
    const q = pointAt(c, Math.max(0, t.s0 - 45));
    spots.push({ name: 'tunnel', x: q.x - q.tz * 8, z: q.z + q.tx * 8, look: [pointAt(c, t.s0).x, pointAt(c, t.s0).z], note: t.name });
  }
  const sign = plan.pieces.find((p) => p.kind === 'signpost');
  if (sign) spots.push({ name: 'signpost', x: sign.x + 5, z: sign.z + 5, look: [sign.x, sign.z], note: (sign.text ?? []).join(' / ') });
  const bridge = plan.pieces.find((p) => p.kind === 'road_bridge' && p.p?.style === 'covered');
  if (bridge) spots.push({ name: 'covered_bridge', x: bridge.x + 30, z: bridge.z + 30, look: [bridge.x, bridge.z], note: (bridge.text ?? [''])[0] });
  return spots;
}

export async function runLab(game: Game, query: URLSearchParams): Promise<void> {
  const st = window.__dressing;
  if (!st) throw new Error('dressing is not installed (dressing=0?)');
  const spots = showcaseSpots();
  const go = (name: string, mode: 'tp' | 'fly' = 'tp', h = 40): Spot | null => {
    const s = spots.find((p) => p.name === name) ?? null;
    if (!s) return null;
    const yaw = Math.atan2(-(s.look[0] - s.x), -(s.look[1] - s.z));
    game.cameraRig.yaw = yaw;
    game.cameraRig.pitch = mode === 'fly' ? -0.25 : -0.05;
    if (mode === 'fly') {
      game.setCameraMode('fly');
      game.teleport(s.x, s.z, game.terrain.height(s.x, s.z) + h);
    } else {
      if (game.cameraRig.mode === 'fly') game.setCameraMode('tp');
      game.teleport(s.x, s.z);
    }
    return s;
  };
  const start = query.get('spot') ?? 'timber_trestle';
  go(start, query.get('cam') === 'fly' ? 'fly' : 'tp', Number(query.get('h') ?? 40));
  const lab = window.__lab!;
  lab.spots = spots;
  lab.go = go;
  lab.count = () => {
    const s = game.api.dressing!.stats();
    return { ...s, pieces: st.plan.pieces.length, counts: game.api.dressing!.counts(), frameDrawCalls: game.stats().drawCalls, frameTriangles: game.stats().triangles };
  };
  lab.problems = () => st.plan.problems;
}
