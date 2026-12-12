/**
 * Stable and breeding events (augmenting core RuleEvents). Names use the `horse.` namespace of docs/INTERFACES.md;
 * INTERFACES.md does not list these yet (it lists horse.tick_state, trampled, state, care, owned by the horse module).
 */
import type { KnowledgeStatus } from '../genetics';

declare module '../core/events' {
  interface RuleEvents {
    'horse.pairing_made': { sire_uid: string; dam_uid: string; key: string; attempt: number; fee_cents: number; p_conception: number; F: number; day: number };
    'horse.pairing_did_not_take': {
      sire_uid: string;
      dam_uid: string;
      key: string;
      reason: 'no_conception' | 'non_viable';
      non_viable_id: string | null;
      /** Both parents tested at the lethal locus: the horse doctor names the cause (§h.5). */
      doctor_explains: boolean;
      /** The live-foal guarantee granted a free rebooking. */
      rebooking_credit: boolean;
      day: number;
    };
    'horse.foal_born': { uid: string; sire_uid: string; dam_uid: string; sex: 'male' | 'female'; coat_key: string; coat_name: string; sport: boolean; F: number; day: number };
    'horse.foal_grew': { uid: string; from: string; to: string; day: number };
    'horse.sold': { uid: string; price_cents: number; venue: 'stable' | 'fair'; stable_id: string; buyer_bond_level: number; day: number };
    'horse.trait_discovered': { uid: string; locus: string; status: KnowledgeStatus; label?: string; carries: string[]; source: 'pedigree' | 'doctor' | 'observed'; day: number };
    'horse.show_placed': { event_id: string; uid: string; place: number; field: number; prize_cents: number; score: number; day: number };
  }
}

export {};
