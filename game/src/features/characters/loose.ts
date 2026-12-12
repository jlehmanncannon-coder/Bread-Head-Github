/**
 * Loose objects: hats knocked off and guns knocked out of hands. A tiny rigid-body integrator against the
 * terrain height (no Rapier): gravity, air drag (hats float a little), bounce, roll to rest flat.
 * Cheap enough for dozens; they stop simulating once resting.
 */
import * as THREE from 'three';
import { Rng } from '@rules/core';
import type { Loose } from './figure';

const rng = new Rng(0x4a75);
const up = new THREE.Vector3(0, 1, 0);
const tmpQ = new THREE.Quaternion();
const tmpV = new THREE.Vector3();
const flatUp = new THREE.Quaternion();

export function makeLoose(kind: 'hat' | 'weapon', ownerId: number, pos: THREE.Vector3, q: THREE.Quaternion): Loose {
  return { kind, ownerId, pos: pos.clone(), vel: new THREE.Vector3(), q: q.clone(), spin: new THREE.Vector3(), resting: false, restS: 0, r: kind === 'hat' ? 0.06 : 0.04 };
}

/** Knock a loose object: along the push, plus a hop up, plus a random spin. */
export function kick(l: Loose, dir: THREE.Vector3, speed: number, upSpeed: number, spin: number): void {
  l.vel.addScaledVector(dir, speed);
  l.vel.y += upSpeed;
  l.spin.set(rng.range(-1, 1), rng.range(-1, 1), rng.range(-1, 1)).normalize().multiplyScalar(spin);
  l.resting = false;
  l.restS = 0;
}

export function stepLoose(l: Loose, dt: number, ground: (x: number, z: number) => number): void {
  if (l.resting) return;
  const drag = l.kind === 'hat' ? 1.4 : 0.2;
  l.vel.y -= 9.81 * dt;
  l.vel.multiplyScalar(Math.exp(-drag * dt));
  l.pos.addScaledVector(l.vel, dt);
  // spin
  const w = l.spin.length();
  if (w > 1e-4) {
    tmpQ.setFromAxisAngle(tmpV.copy(l.spin).divideScalar(w), w * dt);
    l.q.premultiply(tmpQ).normalize();
  }
  const g = ground(l.pos.x, l.pos.z);
  if (l.pos.y - l.r <= g) {
    l.pos.y = g + l.r;
    if (l.vel.y < 0) l.vel.y = -l.vel.y * (l.kind === 'hat' ? 0.25 : 0.3);
    l.vel.x *= 0.55; l.vel.z *= 0.55;
    l.spin.multiplyScalar(0.5);
    // settle flat: crown up or upside down, whichever is nearer
    const objUp = tmpV.copy(up).applyQuaternion(l.q);
    const target = objUp.y >= 0 ? up : tmpV.set(0, -1, 0);
    flatUp.setFromUnitVectors(objUp.clone(), target.clone());
    tmpQ.copy(l.q).premultiply(flatUp);
    l.q.slerp(tmpQ, 0.35);
    if (l.vel.lengthSq() < 0.05 && l.spin.lengthSq() < 0.5) {
      l.restS += dt;
      if (l.restS > 0.25) { l.q.copy(tmpQ); l.vel.set(0, 0, 0); l.spin.set(0, 0, 0); l.resting = true; }
    }
  }
}

/** Ray test against a loose hat: a sphere of the hat's size. Returns t (0..1) or -1. */
export function segmentVsLoose(l: Loose, ax: number, ay: number, az: number, bx: number, by: number, bz: number, radius: number): number {
  const dx = bx - ax, dy = by - ay, dz = bz - az;
  const fx = ax - l.pos.x, fy = ay - l.pos.y, fz = az - l.pos.z;
  const a = dx * dx + dy * dy + dz * dz;
  const b = 2 * (fx * dx + fy * dy + fz * dz);
  const c = fx * fx + fy * fy + fz * fz - radius * radius;
  const disc = b * b - 4 * a * c;
  if (disc < 0 || a < 1e-12) return -1;
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  return t >= 0 && t <= 1 ? t : c <= 0 ? 0 : -1;
}
