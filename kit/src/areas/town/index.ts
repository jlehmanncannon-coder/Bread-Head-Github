import type { KitArea } from '../../core';
import { mainTypes } from './types_main';
import { shopTypes } from './types_shops';
import { civicTypes } from './types_civic';
import { homeTypes } from './types_homes';
import { demoEntries } from './demo';

export const entries: KitArea['entries'] = [...mainTypes, ...shopTypes, ...civicTypes, ...homeTypes, ...demoEntries];

/**
 * Entries allowed over the default budget (2,500 tris, 4,000 with interior), keyed by id or
 * `id:interior`. Each one says why in the area README.
 */
export const BUDGET_EXCEPTIONS: Record<string, number> = {
  // three storeys, ~30 windows and a two-tier gallery with railings
  town_hotel: 3600,
  'town_hotel:interior': 4600,
};
