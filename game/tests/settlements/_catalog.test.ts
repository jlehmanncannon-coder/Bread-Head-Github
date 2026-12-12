import { it } from 'vitest';
it('dump', async () => {
  const town: any = await import('../../../kit/src/areas/town/index.ts');
  const e = town.entries.find((x: any) => x.id === 'town_saloon');
  const m = e.build({ interior: true, width: 12, depth: 16 }, 3);
  console.log(JSON.stringify(m.meta, null, 0));
  console.log(Object.keys(m.parts), m.colliders.length, m.colliders.filter((c: any) => c.tag === 'door'));
  for (const [k, a] of Object.entries(m.anchors) as any) console.log(k, a.position.toArray());
  const st: any = await import('../../../kit/src/areas/props/index.ts');
  const ts = st.entries.find((x: any) => x.id === 'prop_street_town_limit_sign');
  console.log(JSON.stringify(ts.variants));
  const city: any = await import('../../../kit/src/areas/city/index.ts');
  console.log(JSON.stringify(city.BLOCK_DEFAULTS));
}, 120000);
