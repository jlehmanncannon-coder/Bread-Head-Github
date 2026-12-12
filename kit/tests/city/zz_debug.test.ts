import { it } from 'vitest';
import { countTriangles } from '../../src/core';
import { Ctx, addBlock } from '../../src/areas/city';
import { drawText, PartBuilder } from '../../src/core';
const out: string[] = [];
function t(label: string, o: any) { const c = new Ctx('x', 1); addBlock(c, o); out.push(label + ' ' + countTriangles(c.finish({}).root)); }
it('debug', () => {
  const base = { width: 28, depth: 22, storeys: 5, bays: 8, material: 'cast_iron', groundFloor: 'shop', signText: 'TUPPENNY & SONS  -  EVERYTHING, PROBABLY', friezeText: 'TUPPENNY & SONS EMPORIUM', parapetText: 'EST. 1851', cornerTower: 'both', partyWalls: false, fireEscape: 'back', chimneys: 4 };
  t('full', base);
  t('nosign', { ...base, signText: '' });
  t('nofrieze', { ...base, friezeText: '' });
  t('noparapet', { ...base, parapetText: '' });
  t('notower', { ...base, cornerTower: 'none' });
  t('party', { ...base, partyWalls: true });
  t('nofire', { ...base, fireEscape: 'none' });
  t('std4', { });
  t('std4 nofe', { fireEscape: 'none' });
  t('std4 notank', { waterTank: false });
  t('std4 nosign', { signText: '' });
  t('std4 noawn', { awning: false });
  t('std4 interior', { interiorGround: true });
  const p = new PartBuilder(); drawText(p, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', { height: 1, center: [0,0,0], color: 0 }); out.push('alphabet ' + p.triangleCount);
  require('fs').writeFileSync('/tmp/claude-0/s/908304630804/scratchpad/dbg.txt', out.join('\n'));
});
