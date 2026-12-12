import { it } from 'vitest';
import * as fs from 'node:fs';
it('dump', async () => {
  const out: string[] = [];
  for (const a of ['town', 'city', 'rural', 'rail', 'props', 'interior', 'vehicles']) {
    let mod: any;
    try { mod = await import(`../../../kit/src/areas/${a}/index.ts`); } catch (e) { out.push(`## ${a} FAILED ${e}`); continue; }
    out.push(`## ${a} (${mod.entries.length}) exports: ${Object.keys(mod).join(',')}`);
    for (const e of mod.entries) {
      let info = '';
      try {
        const m = e.build({}, 1);
        let tris = 0; m.root.traverse((o: any) => { if (o.geometry) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
        let meshes = 0; m.root.traverse((o: any) => { if (o.isMesh) meshes++; });
        const meta = JSON.stringify(m.meta).slice(0, 220);
        info = `tris=${tris} meshes=${meshes} anchors=${Object.keys(m.anchors).join('|')} meta=${meta}`;
      } catch (err) { info = 'BUILD FAIL ' + err; }
      out.push(`${e.id} | ${e.name} | ${e.category} | tags=${(e.tags ?? []).join(',')} | variants=${(e.variants ?? []).map((v: any) => v.id).join(',')} | ${info}`);
    }
  }
  fs.writeFileSync('/tmp/claude-0/s/908304630804/scratchpad/catalog.txt', out.join('\n'));
}, 120000);
