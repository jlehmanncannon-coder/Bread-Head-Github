import { loadData } from '../helpers/data';
import { buildAiData, type AiData } from '../../src/ai/data';

let cached: AiData | null = null;

/** Parsed and indexed AI data (cached per test file). */
export function aiData(): AiData {
  if (cached) return cached;
  cached = buildAiData({
    archetypes: loadData('ai/archetypes.json'),
    factions: loadData('ai/factions.json'),
    squads: loadData('ai/squads.json'),
    difficulty: loadData('ai/difficulty.json'),
    perception: loadData('ai/perception.json'),
    cover: loadData('ai/cover.json'),
    accuracy: loadData('ai/accuracy.json'),
    barks: loadData('ai/barks_hooks.json'),
    weapons: loadData('weapons/weapons.json'),
  });
  return cached;
}
