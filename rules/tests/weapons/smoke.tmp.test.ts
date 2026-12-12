import { it } from 'vitest';
import { catalog } from './helpers';
import { rhythmTable, rhythmMarkdown } from '../../src/weapons';
it('smoke', () => { require('node:fs').writeFileSync('/tmp/claude-0/s/908304630804/scratchpad/rhythm.md', rhythmMarkdown(rhythmTable(catalog()))); });
