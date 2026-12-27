import type { Problem } from '../../types';
import { TOPICS } from '../topics';
import { PERCENTAGES_PROBLEMS } from './percentages';
import { LEGACY_PROBLEMS } from './legacyProblems';

/**
 * Modular Topic Problem Registry
 *
 * Each migrated topic lives in its own file under `src/data/problems/<topic>.ts`
 * so questions can be maintained, reviewed, and updated independently.
 * Remaining topics (2–77) reside in `legacyProblems.ts` with their original IDs
 * preserved until migrated one file at a time.
 */
export const PROBLEM_MODULES: Record<string, Problem[]> = {
  '1. Percentages': PERCENTAGES_PROBLEMS,
};

/**
 * Unified list of all practice problems across all topics.
 * Exported from `src/data/problems` (barrel `index.ts`) for drop-in compatibility.
 */
export const PROBLEMS: Problem[] = [
  ...PERCENTAGES_PROBLEMS,
  ...LEGACY_PROBLEMS,
];

/**
 * Build canonical curriculum ordering starting from Topic 1 (Percentages)
 * so display numbering runs continuously (1..559) without changing internal IDs
 * or invalidating existing user progress / URLs.
 */
const topicOrderIndex = new Map<string, number>();
TOPICS.forEach((topic, idx) => {
  topicOrderIndex.set(topic.name, idx);
});

export const ORDERED_PROBLEMS: Problem[] = [...PROBLEMS].sort((a, b) => {
  const orderA = topicOrderIndex.get(a.topic) ?? Number.MAX_SAFE_INTEGER;
  const orderB = topicOrderIndex.get(b.topic) ?? Number.MAX_SAFE_INTEGER;
  if (orderA !== orderB) return orderA - orderB;
  return 0;
});

/**
 * Maps internal problem ID -> canonical sequential display number (1..PROBLEMS.length)
 * starting from Percentages (1..106), then Topic 2 (107..116), and so on.
 */
export const PROBLEM_NUMBER_MAP: ReadonlyMap<number, number> = (() => {
  const map = new Map<number, number>();
  ORDERED_PROBLEMS.forEach((problem, index) => {
    map.set(problem.id, index + 1);
  });
  return map;
})();

/**
 * Retrieve the canonical sequential display number for a problem ID.
 */
export function getProblemDisplayNumber(problemId: number): number {
  return PROBLEM_NUMBER_MAP.get(problemId) ?? problemId;
}

export { PERCENTAGES_PROBLEMS };

/**
 * Retrieve all problems belonging to a specific topic name.
 */
export function getProblemsByTopic(topicName: string): Problem[] {
  return PROBLEM_MODULES[topicName] ?? PROBLEMS.filter((p) => p.topic === topicName);
}

/**
 * Retrieve all problems assigned to a specific curriculum day number.
 */
export function getProblemsByDay(dayNumber: number): Problem[] {
  return PROBLEMS.filter((p) => p.dayNumber === dayNumber);
}
