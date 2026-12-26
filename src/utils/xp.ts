import type { Problem } from '../types';

export type ProblemDifficulty = Problem['difficulty'];

export interface DifficultyXpReward {
  base: number;
  firstAttemptBonus: number;
}

export const XP_REWARDS: Record<ProblemDifficulty, DifficultyXpReward> = {
  Easy: { base: 10, firstAttemptBonus: 5 },
  Medium: { base: 25, firstAttemptBonus: 10 },
  Hard: { base: 50, firstAttemptBonus: 20 },
};

export interface XpTierMeta {
  difficulty: ProblemDifficulty;
  baseXp: number;
  firstAttemptBonus: number;
  ringClass: string;
  hoverBorderClass: string;
  textClass: string;
  glowStyle: string;
}

export const XP_TIERS: XpTierMeta[] = [
  {
    difficulty: 'Easy',
    baseXp: XP_REWARDS.Easy.base,
    firstAttemptBonus: XP_REWARDS.Easy.firstAttemptBonus,
    ringClass: 'border-[#34D399]',
    hoverBorderClass: 'hover:border-[#34D399]/45',
    textClass: 'text-[#34D399]',
    glowStyle: '0 0 10px rgba(52, 211, 153, 0.32)',
  },
  {
    difficulty: 'Medium',
    baseXp: XP_REWARDS.Medium.base,
    firstAttemptBonus: XP_REWARDS.Medium.firstAttemptBonus,
    ringClass: 'border-[#F59E0B]',
    hoverBorderClass: 'hover:border-[#F59E0B]/45',
    textClass: 'text-[#F59E0B]',
    glowStyle: '0 0 10px rgba(245, 158, 11, 0.32)',
  },
  {
    difficulty: 'Hard',
    baseXp: XP_REWARDS.Hard.base,
    firstAttemptBonus: XP_REWARDS.Hard.firstAttemptBonus,
    ringClass: 'border-[#F43F5E]',
    hoverBorderClass: 'hover:border-[#F43F5E]/45',
    textClass: 'text-[#F43F5E]',
    glowStyle: '0 0 10px rgba(244, 63, 94, 0.32)',
  },
];

export interface LevelDefinition {
  level: number;
  title: string;
  totalXpRequired: number;
}

export const LEVELS: LevelDefinition[] = [
  { level: 1, title: 'Beginner', totalXpRequired: 0 },
  { level: 2, title: 'Apprentice', totalXpRequired: 100 },
  { level: 3, title: 'Practitioner', totalXpRequired: 300 },
  { level: 4, title: 'Specialist', totalXpRequired: 700 },
  { level: 5, title: 'Advanced', totalXpRequired: 1500 },
  { level: 6, title: 'Expert', totalXpRequired: 3000 },
  { level: 7, title: 'Master', totalXpRequired: 6000 },
  { level: 8, title: 'Grandmaster', totalXpRequired: 12000 },
  { level: 9, title: 'Elite', totalXpRequired: 25000 },
  { level: 10, title: 'Legend', totalXpRequired: 50000 },
];

export interface LevelProgress {
  level: number;
  title: string;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpForNextLevel: number;
  xpRemaining: number;
  progressRatio: number; // 0..1 within current level band
  nextLevel: LevelDefinition | null;
  isMaxLevel: boolean;
}

export function getProblemXp(
  difficulty: ProblemDifficulty,
  isFirstAttempt = false
): { base: number; bonus: number; total: number } {
  const tier = XP_REWARDS[difficulty] ?? XP_REWARDS.Easy;
  const bonus = isFirstAttempt ? tier.firstAttemptBonus : 0;
  return {
    base: tier.base,
    bonus,
    total: tier.base + bonus,
  };
}

export function getLevelProgress(rawTotalXp: number): LevelProgress {
  const totalXp = Math.max(0, Math.floor(rawTotalXp || 0));

  let currentIndex = 0;
  for (let i = 0; i < LEVELS.length; i++) {
    if (totalXp >= LEVELS[i].totalXpRequired) {
      currentIndex = i;
    } else {
      break;
    }
  }

  const current = LEVELS[currentIndex];
  const next = LEVELS[currentIndex + 1] ?? null;

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      totalXp,
      currentLevelXp: current.totalXpRequired,
      nextLevelXp: null,
      xpIntoLevel: totalXp - current.totalXpRequired,
      xpForNextLevel: 0,
      xpRemaining: 0,
      progressRatio: 1,
      nextLevel: null,
      isMaxLevel: true,
    };
  }

  const xpForNextLevel = next.totalXpRequired - current.totalXpRequired;
  const xpIntoLevel = Math.max(0, totalXp - current.totalXpRequired);
  const xpRemaining = Math.max(0, next.totalXpRequired - totalXp);
  const progressRatio = Math.min(1, xpForNextLevel > 0 ? xpIntoLevel / xpForNextLevel : 0);

  return {
    level: current.level,
    title: current.title,
    totalXp,
    currentLevelXp: current.totalXpRequired,
    nextLevelXp: next.totalXpRequired,
    xpIntoLevel,
    xpForNextLevel,
    xpRemaining,
    progressRatio,
    nextLevel: next,
    isMaxLevel: false,
  };
}
