import { it } from 'vitest';
import { rules } from './fixtures';
import { loadData } from '../helpers/data';
import { runCampaign, formatReport } from '../../src/economy/sim';
it('probe', () => {
  const r = runCampaign({ rules: rules(), camp: loadData('systems/economy.json').camp, progression: loadData('systems/progression.json') });
  console.log(formatReport(r));
}, 60000);
