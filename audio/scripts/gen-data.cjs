#!/usr/bin/env node
// Copies the sound-relevant parts of the design data into src/data/ so the audio package is
// self-contained:
//   data/weapons/weapons.json + ammo.json -> src/data/weapon_profiles.json
//   data/nature/ambient.json             -> src/data/ambient_palettes.json
// Run again (npm run data) whenever that data changes; a unit test fails if they drift.
const fs = require('fs');
const path = require('path');

function build(dataDir) {
  const w = JSON.parse(fs.readFileSync(path.join(dataDir, 'weapons.json'), 'utf8'));
  const a = JSON.parse(fs.readFileSync(path.join(dataDir, 'ammo.json'), 'utf8'));
  const cal = Object.fromEntries(a.calibers.map((c) => [c.id, c]));
  const ammo = Object.fromEntries(a.ammo.map((x) => [x.id, x]));
  return w.weapons.map((x) => {
    const c = cal[x.caliber_id] || {};
    const am = ammo[x.default_ammo_id] || {};
    const b = x.ballistics || {};
    const t = x.timings || {};
    const tags = x.tags || [];
    const propellant = c.propellant || (tags.includes('smokeless') ? 'smokeless' : tags.includes('black_powder') ? 'black_powder' : 'none');
    return {
      id: x.id,
      name: x.name,
      category: x.category,
      action_type: x.action_type,
      caliber_id: x.caliber_id ?? null,
      propellant,
      smoothbore: tags.includes('smoothbore'),
      tags,
      barrel_length_m: x.barrel_length_m ?? 0,
      muzzle_velocity_mps: b.muzzle_velocity_mps ?? 0,
      muzzle_energy_j: b.muzzle_energy_j ?? 0,
      recoil_impulse_ns: b.recoil_impulse_ns ?? 0,
      bullet_diameter_m: c.bullet_diameter_m ?? am.projectile_diameter_m ?? 0,
      charge_mass_kg: c.charge_mass_kg ?? 0,
      projectiles_per_shot: am.projectiles_per_shot ?? 1,
      capacity: x.capacity ?? 1,
      reload_type: x.reload_type ?? null,
      noise_radius_m: x.noise_radius_m ?? 0,
      cycle_s: t.cycle_s ?? null,
      min_shot_interval_s: t.min_shot_interval_s ?? null,
      fan_interval_s: t.fan_interval_s ?? null,
      da_interval_s: t.da_interval_s ?? null,
    };
  });
}

function buildAmbient(natureDir) {
  const a = JSON.parse(fs.readFileSync(path.join(natureDir, 'ambient.json'), 'utf8'));
  const recipes = Object.fromEntries(Object.entries(a.recipes).map(([k, v]) => [k, { description: v.description, gain_db: v.gain_db, pattern: v.pattern }]));
  const regions = a.regions.map((r) => ({
    id: r.id,
    layers: r.layers.map((l) => ({
      recipe: l.recipe,
      times: l.times,
      events_per_game_min: l.events_per_game_min ?? null,
      distance_m: l.distance_m ?? null,
      seasons: l.seasons ?? null,
      weather_mute: l.weather_mute ?? [],
    })),
  }));
  return { generated_from: 'data/nature/ambient.json', game_minutes_per_real_second: 0.5, recipes, regions };
}

module.exports = { build, buildAmbient };

if (require.main === module) {
  const dataDir = path.resolve(__dirname, '../../data/weapons');
  const out = path.resolve(__dirname, '../src/data/weapon_profiles.json');
  const profiles = build(dataDir);
  fs.writeFileSync(out, JSON.stringify({ generated_from: 'data/weapons/weapons.json + ammo.json', weapons: profiles }, null, 1) + '\n');
  console.log(`wrote ${profiles.length} weapon profiles to ${path.relative(process.cwd(), out)}`);
  const natureDir = path.resolve(__dirname, '../../data/nature');
  if (fs.existsSync(path.join(natureDir, 'ambient.json'))) {
    const amb = buildAmbient(natureDir);
    const out2 = path.resolve(__dirname, '../src/data/ambient_palettes.json');
    fs.writeFileSync(out2, JSON.stringify(amb, null, 1) + '\n');
    console.log(`wrote ${amb.regions.length} region palettes and ${Object.keys(amb.recipes).length} recipes to ${path.relative(process.cwd(), out2)}`);
  }
}
