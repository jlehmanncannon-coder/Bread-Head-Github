// Writes every plan to JSON for the scratch plotter when SETTLEMENTS_DUMP is set. Otherwise skipped.
import { it } from 'vitest';
import { writeFileSync } from 'fs';
import { world } from './helpers';
import { planAll } from '../../src/features/settlements/plans';

it.skipIf(!process.env.SETTLEMENTS_DUMP)('dump plans', () => {
  const { raw, ctx } = world();
  const plans = planAll(raw, ctx);
  writeFileSync(process.env.SETTLEMENTS_DUMP!, JSON.stringify(plans));
  for (const p of plans) console.log(p.id, p.shape, 'b', p.buildings.length, 'props', p.props.length, 'ms', p.stats.planMs.toFixed(0), p.warnings.slice(0, 6).join(' | '));
}, 120000);
