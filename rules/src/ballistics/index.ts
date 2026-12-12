/**
 * Ballistics area: the physical truth every shot rests on. Projectile pool and 120 Hz integrator (B.1, B.2, B.8),
 * sight zeroing (B.3), wind (B.4), swept hit detection through a WorldQuery port (B.9), penetration and ricochet
 * (B.6, B.7), rig hit geometry (C.2, C.4, C.5), events, and a scenario harness. See README.md.
 */
export * from './tuning';
export * from './materials';
export * from './drag';
export * from './data';
export * from './trajectory';
export * from './ports';
export * from './wind';
export * from './geometry';
export * from './store';
export * from './events';
export * from './sim';
export * from './harness';
