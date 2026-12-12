// Compass bearing to a known settlement, and the map draws all 29 settlements and every rail line.
const hud = lab.hud;
const p = game.player.transform.pos;
const s = hud.data.settlements.find((x) => x.id === 'adequate');
const expected = ((Math.atan2(s.x - p.x, -(s.z - p.z)) * 180 / Math.PI) + 360) % 360;
// face it: camera yaw is the negative compass heading
game.cameraRig.yaw = -expected * Math.PI / 180;
hud.compass.rescan();
await sleep(1200);
const strip = document.querySelector('.compass-strip').getBoundingClientRect();
const marks = [...document.querySelectorAll('.compass-mark.k-settlement')].filter((m) => !m.hidden).map((m) => { const r = m.getBoundingClientRect(); return r.left + r.width / 2; });
const centre = strip.left + strip.width / 2;
const nearest = Math.min(...marks.map((x) => Math.abs(x - centre)));
const caption = document.querySelector('.compass-caption').textContent;
await shot('compass-adequate.png');
// turn 90 degrees right: the marker should sit 90 degrees left of centre
game.cameraRig.yaw = -(expected + 60) * Math.PI / 180;
await sleep(600);
const ppd = strip.width / 170;
const marks2 = [...document.querySelectorAll('.compass-mark.k-settlement')].filter((m) => !m.hidden).map((m) => { const r = m.getBoundingClientRect(); return (r.left + r.width / 2 - centre) / ppd; });
const world = await (await fetch('/@fs' + location.pathname.replace(/\/$/, '') + '/../data/world/world.json').catch(() => null))?.json?.().catch?.(() => null);
await lab.show('map');
await sleep(800);
const st = hud.map.lastStats;
await shot('map-fit.png');
return {
  heading: lab.heading(), expectedBearing: expected, describe: hud.describe('adequate'), markerOffsetPx: nearest, caption,
  after60: marks2.map((d) => Math.round(d * 10) / 10),
  map: { settlements: st.settlements, rails: st.rails, railIds: st.railIds, regions: st.regions, rivers: st.rivers, roads: st.roads, pois: st.pois, ms: Math.round(st.ms * 10) / 10 },
  dataCounts: { settlements: hud.data.settlements.length, rails: hud.data.rails.length, pois: hud.data.pois.length },
};
