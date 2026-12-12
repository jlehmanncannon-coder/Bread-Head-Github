import { it } from 'vitest';
it('dump', async () => {
  const ids = ['rural_log_cabin','rural_bunkhouse','rural_stilt_shack','rural_sawmill','rural_boathouse','rural_stable_block','rural_small_barn','rural_cookhouse','rural_cider_press_shed','rural_lookout_tower','city_factory','city_grain_elevator','city_tenement','city_warehouse','city_mansion_townhouse','city_row_terrace','prop_camp_wall_tent','prop_street_town_limit_sign','prop_street_oil_lamp','prop_fence_corral','prop_fence_picket','prop_camp_laundry_line','prop_yard_headstone','prop_fence_cemetery_iron','prop_street_boardwalk','prop_street_hitching_rail','vehicle_buckboard','prop_yard_dock_segment','rail_streetcar_electric','prop_street_market_stall'];
  const all: any[] = [];
  for (const a of ['town','city','rural','rail','props','vehicles']) all.push(...(await import(`../../../kit/src/areas/${a}/index.ts`)).entries);
  for (const id of ids) {
    const e = all.find((x) => x.id === id);
    if (!e) { console.log('MISSING', id); continue; }
    const t0 = performance.now(); const m = e.build({}, 1); const ms = performance.now() - t0;
    console.log(id, ms.toFixed(1)+'ms', JSON.stringify(e.variants?.map((v: any) => v.options)), 'fp', JSON.stringify(m.meta.footprint_m), 'h', m.meta.height_m ?? m.meta.roof_height_m, 'anch', Object.keys(m.anchors).filter(k=>!k.startsWith('stairs')&&!k.startsWith('ladder')).join(','));
  }
  const town = (await import('../../../kit/src/areas/town/index.ts')).entries;
  let tot = 0; for (const e of town) { const t0 = performance.now(); e.build({ interior: false }, 2); tot += performance.now() - t0; }
  console.log('town avg build ms', (tot / town.length).toFixed(2));
}, 120000);
