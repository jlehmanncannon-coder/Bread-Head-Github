import { it } from 'vitest';
import * as THREE from 'three';
import { countMeshes, countTriangles } from '../../src/core';
import { entries } from '../../src/areas/props';
import { budgetOf } from '../../src/areas/props/util';

/** Prints a triangle / size table (set PROPS_STATS=1). Never fails. */
it('stats table', () => {
  if (!process.env.PROPS_STATS) return;
  const rows: string[] = [];
  for (const e of entries) {
    for (const v of [{ id: '', options: {} }, ...(e.variants ?? [])]) {
      const m = e.build(v.options as never, 1);
      m.root.updateWorldMatrix(true, true);
      const s = new THREE.Box3().setFromObject(m.root).getSize(new THREE.Vector3());
      const t = countTriangles(m.root);
      rows.push(`${(e.id + (v.id ? '.' + v.id : '')).padEnd(46)} ${String(t).padStart(6)} /${String(budgetOf(e.id)).padStart(5)} ${String(countMeshes(m.root)).padStart(4)}m  ${[s.x, s.y, s.z].map((n) => n.toFixed(2)).join(' x ')}${t > budgetOf(e.id) ? '  OVER' : ''}`);
    }
  }
  console.log(rows.join('\n'));
});
