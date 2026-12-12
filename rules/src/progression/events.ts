export interface SkillUnlockedEvent {
  habit: string;
  rank: number;
  reward: string;
}

export interface ChallengeProgressedEvent {
  feat: string;
  progress: number;
  target: number;
}

export interface ChallengeCompletedEvent {
  feat: string;
  category: string;
  reward: string;
}

declare module '../core/events' {
  interface RuleEvents {
    skill_unlocked: SkillUnlockedEvent;
    challenge_progressed: ChallengeProgressedEvent;
    challenge_completed: ChallengeCompletedEvent;
  }
}

export {};
