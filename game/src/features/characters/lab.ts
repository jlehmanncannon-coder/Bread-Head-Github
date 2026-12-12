/**
 * THE STREET LAB (/?lab=characters), on the prairie at the default spawn. The player looks north (-Z).
 *
 *   line-up      standing figures at 5, 10, 25 and 50 m, three per distance, dressed differently
 *   pen          thirty wandering townsfolk to the north-east (they run from gunfire)
 *   gallery      a row of six armed figures to the north-west, hit by script
 *   shooter      one hostile test shooter (off until `lab.shooter(true)`)
 *   patrol       one figure walking a square
 *
 * window.__lab helpers (for scripts/lab.cjs --eval): see the bottom of this file.
 */
import * as THREE from 'three';
import type { Game } from '../../game/game';
import type { Vec3 } from '../../sim/math';
import type { HitZone } from './api';
import type { Characters } from './characters';
import { ZONE_BOXES, BOX_STRIDE, ZONE_BOX_COUNT } from './zones';
import { ensureZones, updateMats } from './figure';

export async function buildLab(game: Game, query: URLSearchParams): Promise<void> {
  const c = game.api.characters as Characters;
  const P = { ...game.player.transform.pos };
  game.cameraRig.yaw = 0;
  game.cameraRig.pitch = -0.08;
  const ids: Record<string, number[]> = { lineup: [], pen: [], gallery: [], shooter: [], patrol: [] };
  const face = Math.PI; // facing +Z, toward the player
  const roles = ['townsfolk', 'rancher', 'lawman', 'outlaw', 'agent', 'gentry', 'gang', 'townsfolk', 'outlaw', 'townsfolk', 'lawman', 'gentry'];
  let k = 0;
  for (const d of [5, 10, 25, 50]) {
    for (const dx of [-1.6, 0, 1.6]) {
      const id = c.spawn({ at: { x: P.x + dx * (d / 10 + 0.6), z: P.z - d }, yaw: face, role: roles[k % roles.length], faction: roles[k % roles.length] === 'outlaw' ? 'outlaw' : 'civilian', seed: 100 + k, tags: ['lineup'] });
      c.addBrain(id, c.makeBrain('stand', { yaw: face, skittish: false }));
      ids.lineup!.push(id);
      k++;
    }
  }
  const pen = { x0: P.x + 14, x1: P.x + 30, z0: P.z - 24, z1: P.z - 8 };
  const penN = Number(query.get('pen') ?? 30);
  for (let i = 0; i < penN; i++) {
    const at = { x: pen.x0 + ((i * 7.31) % 16), z: pen.z0 + ((i * 3.77) % 16) };
    const id = c.spawn({ at, yaw: (i * 1.3) % 6.28, role: i % 7 === 3 ? 'rancher' : i % 11 === 5 ? 'gentry' : 'townsfolk', faction: 'civilian', seed: 1000 + i, tags: ['pen'] });
    c.addBrain(id, c.makeBrain('wander', { pen, hatChase: c.hatChance(id) }));
    ids.pen!.push(id);
  }
  for (let i = 0; i < 6; i++) {
    const id = c.spawn({ at: { x: P.x - 20 + i * 1.9, z: P.z - 12 }, yaw: face, role: i % 3 === 0 ? 'outlaw' : i % 3 === 1 ? 'lawman' : 'agent', faction: i % 3 === 0 ? 'outlaw' : i % 3 === 1 ? 'law' : 'plunkett', holding: i % 2 ? 'long' : 'pistol', seed: 500 + i, tags: ['gallery'] });
    c.addBrain(id, c.makeBrain('stand', { yaw: face, skittish: false }));
    ids.gallery!.push(id);
  }
  {
    const id = c.spawn({ at: { x: P.x - 5, z: P.z - 22 }, yaw: face, role: 'outlaw', faction: 'outlaw', profile: 'outlaw_gunhand', holding: 'pistol', seed: 777, name: 'Test Shooter', tags: ['shooter'] });
    c.addBrain(id, c.makeBrain('shooter', { active: query.get('shooter') === '1' }));
    ids.shooter!.push(id);
    if (game.api.gunplay) game.api.gunplay.equip(id, 'bellweather_arbiter');
  }
  {
    const route = [{ x: P.x + 6, z: P.z - 30 }, { x: P.x + 10, z: P.z - 30 }, { x: P.x + 10, z: P.z - 36 }, { x: P.x + 6, z: P.z - 36 }];
    const id = c.spawn({ at: route[0]!, role: 'lawman', faction: 'law', holding: 'long', seed: 900, tags: ['patrol'] });
    c.addBrain(id, c.makeBrain('patrol', { route, skittish: false }));
    ids.patrol!.push(id);
  }

  const status = (id: number) => c.status(id);
  /** Zone boxes of a figure now: { zone, c, axes, h } in world metres. */
  const zones = (id: number) => {
    const r = c.rec(id)!;
    updateMats(r.f, game.origin, c.frame);
    ensureZones(r.f, game.origin, c.frame);
    const out = [];
    for (let i = 0; i < ZONE_BOX_COUNT; i++) {
      const b = r.f.boxes, o = i * BOX_STRIDE;
      if (!(b[o + 12]! > 0)) continue;
      out.push({ zone: ZONE_BOXES[i]!.zone, bone: ZONE_BOXES[i]!.bone, c: [b[o], b[o + 1], b[o + 2]], ax: [b[o + 3], b[o + 4], b[o + 5]], ay: [b[o + 6], b[o + 7], b[o + 8]], az: [b[o + 9], b[o + 10], b[o + 11]], h: [b[o + 12], b[o + 13], b[o + 14]] });
    }
    return out;
  };
  const zoneCentre = (id: number, zone: HitZone): Vec3 => {
    const z = zones(id).find((q) => q.zone === zone);
    if (!z) throw new Error(`figure ${id} has no ${zone} right now`);
    return { x: z.c[0]!, y: z.c[1]!, z: z.c[2]! };
  };
  const fromPlayer = (p: Vec3): Vec3 => {
    const q = game.player.transform.pos;
    const v = new THREE.Vector3(p.x - q.x, p.y - (q.y + 1.5), p.z - q.z).normalize();
    return { x: v.x, y: v.y, z: v.z };
  };

  Object.assign(window.__lab!, {
    ids,
    /** Spawn n wandering figures in a ring around (x, z) (default: the pen). Returns ids. */
    spawn(n: number, opts: { x?: number; z?: number; radius?: number; role?: string; brain?: 'wander' | 'stand' } = {}) {
      const out: number[] = [];
      const cx = opts.x ?? (pen.x0 + pen.x1) / 2, cz = opts.z ?? (pen.z0 + pen.z1) / 2, rad = opts.radius ?? 8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + i * 0.37, rr = rad * Math.sqrt(((i * 0.618) % 1) + 0.05);
        const id = c.spawn({ at: { x: cx + Math.cos(a) * rr, z: cz + Math.sin(a) * rr }, yaw: a, role: opts.role ?? 'townsfolk', seed: 20000 + out.length + c.recs.size, tags: ['spawned'] });
        const box = { x0: cx - rad, x1: cx + rad, z0: cz - rad, z1: cz + rad };
        c.addBrain(id, c.makeBrain(opts.brain ?? 'wander', { pen: box, yaw: a }));
        out.push(id);
      }
      return out;
    },
    /** Hit figure `id` in `zone` with `energy` J from `dir` (default: from the player). Calls damage() directly. */
    hit(id: number, zone: HitZone, energy = 500, dir?: Vec3, extra: Record<string, unknown> = {}) {
      const point = zoneCentre(id, zone);
      return c.damage({ targetId: id, sourceId: c.playerId, zone, energy_j: energy, kind: 'bullet', point, direction: dir ?? fromPlayer(point), ...extra });
    },
    /** A real segment from the player's side through the centre of `zone`: sweep, then damage what it hit. */
    shoot(id: number, zone: HitZone, energy = 500, dir?: Vec3) {
      const point = zoneCentre(id, zone);
      const d = dir ?? fromPlayer(point);
      const a = { x: point.x - d.x * 6, y: point.y - d.y * 6, z: point.z - d.z * 6 }, b = { x: point.x + d.x * 2, y: point.y + d.y * 2, z: point.z + d.z * 2 };
      const hit = c.sweep(a, b, c.playerId);
      const st = hit ? c.damage({ targetId: hit.entityId, sourceId: c.playerId, zone: hit.zone, energy_j: energy, kind: 'bullet', point: hit.point, direction: d }) : null;
      return { hit, status: st };
    },
    sweep: (a: Vec3, b: Vec3, exclude?: number) => c.sweep(a, b, exclude),
    sweepAll: (a: Vec3, b: Vec3, exclude?: number) => c.sweepAll(a, b, exclude),
    kill: (id: number, dir?: Vec3) => c.kill(id, dir ?? fromPlayer(game.player.transform.pos), c.playerId),
    revive: (id: number) => c.revive(id),
    status,
    wounds: (id: number) => c.wounds(id),
    zones,
    shooter(on: boolean, period?: number) {
      const b = c.brains.get(ids.shooter![0]!)!;
      b.active = on;
      if (period) b.periodS = period;
      b.timerS = Math.min(b.timerS, b.periodS);
      return on;
    },
    drawCalls() {
      const s = game.stats();
      return { total: s.drawCalls, triangles: s.triangles, characters: c.renderStats(), wardrobePieceKinds: c.wardrobe.pieceKinds };
    },
    perf() {
      const t = game.world.timings;
      return {
        charactersFixedMs: c.fixedMs, charactersFrameMs: c.frameMs, crowdCpuMs: c.crowd.stats.cpuMs,
        avatarFrameMs: t.get('avatar.frame') ?? 0, movementFixedMs: t.get('character_movement.fixed') ?? 0, figures: c.recs.size,
      };
    },
    /** Point the camera: player stays; yaw/pitch in degrees. */
    look(yawDeg: number, pitchDeg = -5) { game.cameraRig.yaw = (yawDeg * Math.PI) / 180; game.cameraRig.pitch = (pitchDeg * Math.PI) / 180; },
    playerHealth: () => ({ health: c.health.health, cap: c.health.cap, flat: c.health.flatS, deaths: c.health.state.deaths }),
    looseHats: () => c.looseHats(),
    despawnAll(tag: string) { for (const r of [...c.recs.values()]) if (r.f.tags.has(tag)) c.despawn(r.f.id); },
  });
}
