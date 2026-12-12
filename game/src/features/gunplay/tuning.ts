/**
 * Client-side tunables: presentation only (viewmodel placement, effect budgets, crosshair look).
 * Every gameplay number (spread, recoil, sway, timings, ballistics, damage, the Gilded Hour) lives in
 * the rules package and the data files; this file must never grow a second copy of those.
 */

export const FX = {
  /** J.3: global smoke cap, oldest recycled first. */
  smokeCap: 400,
  smokeLifeMin: 4,
  smokeLifeMax: 7,
  debrisCap: 600,
  sparkCap: 160,
  caseCap: 96,
  caseLife: 8,
  streakCap: 1024,
  decalCap: 256,
  /** Muzzle flash: 2 frames at 60 Hz. */
  flashS: 1 / 30,
  /** J.4: the player's own shots draw a faint streak this long (m) for one frame. */
  streakLenM: 8,
  streakAlpha: 0.3,
  /** Golden streak length in the Gilded Hour (F.5). */
  goldenLenM: 0.6,
};

/** First-person viewmodel placement (metres in camera space: +X right, +Y up, -Z forward). */
export const VIEWMODEL = {
  /** Hip position of the grip for one-handed and two-handed guns. */
  hipOneHanded: { x: 0.2, y: -0.19, z: -0.56 },
  hipTwoHanded: { x: 0.17, y: -0.17, z: -0.36 },
  /** Distance of the sight line in front of the eye when aimed (m); the `aim` anchor sits on the view axis here. */
  adsEyeRelief: { one_handed: 0.62, two_handed: 0.2 },
  /** Hip cant (radians about the bore) for the relaxed carry look. */
  hipCant: 0.06,
  /** Holstered: how far below the view the gun sits. */
  loweredDrop: 0.42,
  /** Idle sway (m and rad) and the walk bob. */
  idleAmp: 0.0025, idleHz: 0.35,
  bobAmp: 0.012, bobRoll: 0.012,
  /** Look-lag: the gun trails mouse movement a little (purely visual; the aim never lags). */
  lookLag: 0.035, lookLagMax: 0.06,
  /** Separate camera FOV for the viewmodel (degrees, vertical). */
  fov: 54,
};

/** Third-person presentation. */
export const THIRD_PERSON = {
  /** E.6 camera offsets (right, up, back) in m, hip and aimed. */
  hip: { right: 0.45, up: 0.25, back: 1.6 },
  ads: { right: 0.55, up: 0.2, back: 0.9 },
  /** The engine rig's closest orbit distance is 1.4 m; aiming pulls in to it and widens the shoulder. */
  adsZoomM: 1.4,
  adsShoulderM: 0.62,
  /** Eye-line origin: 0.15 m toward the weapon side of the eyes (E.6). */
  eyeSide: 0.15,
  /** Blocked-shot test length (m). */
  blockedTestM: 2,
};

export const CROSSHAIR = {
  /** Pixel gap at zero spread, and the minimum arm length. */
  minGapPx: 3,
  armPx: 7,
  /** J.1 reticle pulse. */
  pulseS: 0.06,
};
