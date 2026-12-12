/**
 * Deed types, built from the data files (doc 1.5: "id from `deeds` table in law.json / honor.json / cover.json").
 * The catalog is a lookup; consumers still read their own tunables from their own data.
 */
import type { DeedTag, DeedTypeInfo, Severity } from './types';

/** The parts of the data files the catalog reads. Pass the parsed JSON objects. */
export interface DeedCatalogData {
  honor?: { deeds: Record<string, { cover_category?: string }> };
  law?: { crimes: { id: string }[] };
  cover?: {
    slips: { id: string; category: string; tier: number }[];
    categories: Record<string, unknown>;
    lower_sources: { rough_act_per_witness: Record<string, number> };
  };
}

export type DeedCatalog = Record<string, DeedTypeInfo>;

/** Slip tier (1..3) to severity. */
export const tierToSeverity = (tier: number): Severity => (tier >= 3 ? 'major' : tier === 2 ? 'moderate' : 'minor');
export const severityToTier = (s: Severity): number => (s === 'major' ? 3 : s === 'moderate' ? 2 : 1);

/** Deed id for a slip from cover.json `slips` (doc example: `slip_latin`). */
export const slipDeedType = (slipId: string): string => `slip_${slipId}`;
/** Deed id for a rough act from cover.json `lower_sources.rough_act_per_witness`. */
export const roughDeedType = (act: string): string => `rough_${act}`;

/**
 * Cover deed types that are not slips or rough acts. Emitters use these ids.
 * Each maps to a Cover category (doc 6.3) and a default severity.
 */
export const COVER_DEED_TYPES: Record<string, { category: string; severity?: Severity; tags: DeedTag[] }> = {
  // Generic category deeds (a mission or system that wants "a Moderate learning deed" without a specific slip).
  cover_table: { category: 'table', severity: 'minor', tags: ['posh'] },
  cover_speech: { category: 'speech', severity: 'minor', tags: ['posh'] },
  cover_learning: { category: 'learning', severity: 'moderate', tags: ['posh'] },
  cover_taste: { category: 'taste', severity: 'moderate', tags: ['posh'] },
  cover_etiquette: { category: 'etiquette', severity: 'minor', tags: ['posh'] },
  cover_squeamish: { category: 'squeamish', severity: 'minor', tags: ['posh'] },
  cover_baron: { category: 'baron', severity: 'moderate', tags: ['posh', 'cruel'] },
  slip_posh_palaver: { category: 'posh_palaver', severity: 'minor', tags: ['posh', 'slip'] },
  // Recognition (doc 6.7): an NPC recognises him in front of the gang.
  recognition: { category: 'recognition', severity: 'moderate', tags: ['posh'] },
  // Money (doc 6.3.1). data.amount_c required.
  purchase: { category: 'money', severity: 'minor', tags: [] },
  kitty_contribution: { category: 'money', severity: 'minor', tags: ['gang_business'] },
  fresh_notes_spent: { category: 'money', severity: 'minor', tags: ['posh'] },
  // Agency (doc 6.3, 10.7). Flat values.
  agency_talking: { category: 'agency', tags: ['agency'] },
  agency_fleeing: { category: 'agency', tags: ['agency'] },
  agency_capture_witnessed: { category: 'agency', tags: ['agency'] },
  // Heirloom (doc 6.3): the watch glanced at (4) or found in a satchel search (30 flat).
  heirloom_glance: { category: 'heirloom', severity: 'minor', tags: ['posh'] },
  heirloom_found: { category: 'heirloom', tags: ['posh'] },
  // Formal wear seen (doc 6.3, 10.7): 12 flat per witness. Scrubbed status seen (bible 6.1/6.4).
  formal_wear_seen: { category: 'formal_wear', tags: ['posh'] },
  scrubbed_seen: { category: 'formal_wear', tags: ['posh'] },
  // D31: the horse's shine noticed in camp.
  horse_shine_seen: { category: 'taste', severity: 'minor', tags: ['posh'] },
  // Shared danger (doc 6.4): a hostile downed in a member's view on a job.
  hostile_downed: { category: 'rough', tags: ['violent', 'rough', 'gang_business'] },
};

/** Build the catalog from data. Pure; call once at load. */
export function buildDeedCatalog(data: DeedCatalogData): DeedCatalog {
  const cat: DeedCatalog = {};
  const add = (id: string, from: 'honor' | 'law' | 'cover', extra: Partial<DeedTypeInfo> = {}) => {
    const e = (cat[id] ??= { id, declaredIn: [], defaultTags: [] });
    if (!e.declaredIn.includes(from)) e.declaredIn.push(from);
    if (extra.defaultTags) for (const t of extra.defaultTags) if (!e.defaultTags.includes(t)) e.defaultTags.push(t);
    if (extra.coverCategory && !e.coverCategory) e.coverCategory = extra.coverCategory;
    if (extra.severity && !e.severity) e.severity = extra.severity;
    if (extra.crime) e.crime = true;
  };
  for (const [id, d] of Object.entries(data.honor?.deeds ?? {})) {
    add(id, 'honor', d.cover_category ? { coverCategory: d.cover_category, severity: 'minor' } : {});
  }
  for (const c of data.law?.crimes ?? []) {
    const tags: DeedTag[] = ['crime'];
    if (c.id.startsWith('robbery') || c.id === 'theft' || c.id === 'horse_theft') tags.push('robbery');
    if (c.id.startsWith('murder') || c.id === 'assault' || c.id === 'arson' || c.id === 'kidnapping') tags.push('violent');
    add(c.id, 'law', { crime: true, defaultTags: tags });
  }
  if (data.cover) {
    for (const s of data.cover.slips) {
      add(slipDeedType(s.id), 'cover', { coverCategory: s.category, severity: tierToSeverity(s.tier), defaultTags: ['posh', 'slip'] });
    }
    for (const act of Object.keys(data.cover.lower_sources.rough_act_per_witness)) {
      add(roughDeedType(act), 'cover', { coverCategory: 'rough', defaultTags: ['rough'] });
    }
    for (const [id, d] of Object.entries(COVER_DEED_TYPES)) {
      add(id, 'cover', { coverCategory: d.category, severity: d.severity, defaultTags: d.tags });
    }
  }
  // Honor ids that are robberies get the robbery tag too.
  for (const e of Object.values(cat)) {
    if (/^rob_|^robbery/.test(e.id) && !e.defaultTags.includes('robbery')) e.defaultTags.push('robbery');
  }
  return cat;
}
