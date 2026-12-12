import { it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { runCampaign } from '../../src/economy';
import { loadData } from '../helpers/data';
import { rules } from './fixtures';
it('probe', () => {
  const r = rules();
  const camp = loadData('systems/economy.json').camp;
  const progression = loadData('systems/progression.json');
  const out: string[] = [];
  for (let seed = 1; seed <= 12; seed++) {
    const rep = runCampaign({ rules: r, camp, progression, seed });
    out.push(`seed ${String(seed).padStart(2)} ` + rep.chapters.map((c) => `${c.chapter}:${(c.earned_c / 100).toFixed(0)}/${(c.wallet_end_c / 100).toFixed(0)}${c.in_band ? '' : '!'}`).join(' ') + ' | ' + rep.income.slice(0, 4).map((i) => `${i.reason} ${(i.c / 100).toFixed(0)}`).join(', ') + ' never ' + rep.never_bought.join(','));
  }
  writeFileSync('/tmp/claude-0/s/908304630804/scratchpad/eco.txt', out.join('\n') + '\n');
}, 600000);
