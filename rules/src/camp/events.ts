export interface CampUpgradedEvent {
  upgrade: string;
  tier: number;
  cost_c: number;
}

export interface ContributionMadeEvent {
  amount_c: number;
  kitty_c: number;
  /** Positive when the gift exceeded 1.2 x Known Take since the last one (Cover money rule 6.3.1). */
  excess_c: number;
}

export interface CampEventFired {
  id: string;
  day: number;
}

declare module '../core/events' {
  interface RuleEvents {
    camp_upgraded: CampUpgradedEvent;
    contribution_made: ContributionMadeEvent;
    camp_event: CampEventFired;
  }
}

export {};
