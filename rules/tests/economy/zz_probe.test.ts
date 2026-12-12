import { it } from 'vitest';
import { rules } from './fixtures';
it('probe', () => {
  const r = rules();
  console.log('items', Object.keys(r.cat.items).length, 'shops', r.world.shops.length);
  const byType: Record<string, number> = {};
  for (const s of r.world.shops) byType[s.type] = (byType[s.type] ?? 0) + 1;
  console.log(byType);
  console.log(r.world.report);
  const unstocked = Object.values(r.cat.items).filter((i) => !r.world.stockedAt[i.item_id]).map((i) => i.item_id);
  console.log('unstocked', unstocked);
  console.log(JSON.stringify(r.cat.report, null, 0));
});
