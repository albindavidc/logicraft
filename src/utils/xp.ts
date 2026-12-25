import type { Problem } from '../types';

export type ProblemDifficulty = Problem['difficulty'];

export const XP_REWARDS: Record<ProblemDifficulty, number> = {
  Easy: 300,
  Medium: 500,
  Hard: 700,
};

export interface XpTierMeta {
  difficulty: ProblemDifficulty;
  xp: number;
  ringClass: string;
  hoverBorderClass: string;
  textClass: string;
  glowStyle: string;
}

export const XP_TIERS: XpTierMeta[] = [
  {
    difficulty: 'Easy',
    xp: XP_REWARDS.Easy,
    ringClass: 'border-[#34D399]',
    hoverBorderClass: 'hover:border-[#34D399]/45',
    textClass: 'text-[#34D399]',
    glowStyle: '0 0 10px rgba(52, 211, 153, 0.35)',
  },
  {
    difficulty: 'Medium',
    xp: XP_REWARDS.Medium,
    ringClass: 'border-[#F59E0B]',
    hoverBorderClass: 'hover:border-[#F59E0B]/45',
    textClass: 'text-[#F59E0B]',
    glowStyle: '0 0 10px rgba(245, 158, 11, 0.35)',
  },
  {
    difficulty: 'Hard',
    xp: XP_REWARDS.Hard,
    ringClass: 'border-[#F43F5E]',
    hoverBorderClass: 'hover:border-[#F43F5E]/45',
    textClass: 'text-[#F43F5E]',
    glowStyle: '0 0 10px rgba(244, 63, 94, 0.35)',
  },
];

export function getProblemXp(difficulty: ProblemDifficulty): number {
  return XP_REWARDS[difficulty] ?? 300;
}
