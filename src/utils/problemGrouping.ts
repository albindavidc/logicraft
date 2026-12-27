import type { Problem } from '../types';

export type GroupCategory = 'type' | 'other';

export interface ProblemSection {
  key: string;
  code: string;
  title: string;
  description: string;
  kind: GroupCategory;
  order: number;
  problems: Problem[];
}

export interface TopicGroupedProblems {
  hasStructuredGroups: boolean;
  typeSections: ProblemSection[];
  otherSections: ProblemSection[];
  allSections: ProblemSection[];
}

interface SectionMeta {
  title: string;
  description: string;
  code?: string;
  order?: number;
}

/**
 * Topic-specific labels for structured Type (T1–T...) and Other sections.
 * Future migrated topics can add their own entry here so Types and Other
 * Problems automatically render with rich titles and descriptions.
 */
const TOPIC_SECTION_META: Record<string, Record<string, SectionMeta>> = {
  '1. Percentages': {
    'type-1': {
      title: 'Basic Questions',
      description: 'Core percentages, fraction conversions, ratios, and linear equations',
    },
    'type-2': {
      title: 'Increase & Decrease of Percentage',
      description: 'Direct value changes, reverse percentage, and comparison chains',
    },
    'type-3': {
      title: 'Successive Percentage Change',
      description: 'Chained percentage shifts, equivalent discounts, and area or volume',
    },
    'type-4': {
      title: 'Increase & Decrease of Consumption',
      description: 'Constant expenditure, price-quantity balance, and budget adjustments',
    },
    'type-5': {
      title: 'Marks Scored & Maximum Marks',
      description: 'Passing thresholds and two-candidate score comparisons',
    },
    'type-6': {
      title: 'Venn Diagram',
      description: 'Two-set and three-set pass/fail overlaps and survey deductions',
    },
    'type-7': {
      title: 'Election Questions',
      description: 'Vote share, winning margins, voter turnout, and invalid ballots',
    },
    'type-8': {
      title: 'Population Growth & Depreciation',
      description: 'Compound annual growth, decay, and differential population shifts',
    },
    'type-9': {
      title: 'Miscellaneous Word Problems',
      description: 'Remainders, mixtures, income tax, and multi-step applications',
    },
    intro: {
      code: 'Intro',
      title: 'Introduction Concepts',
      description: 'Foundational percent-more versus percent-less comparisons',
      order: 1,
    },
    slides: {
      code: 'Slides',
      title: 'Core Slide Problems',
      description: 'Classic worked problems, unit conversions, and exam shortcuts',
      order: 2,
    },
    drills: {
      code: 'Drills',
      title: 'Quick Calculation Drills',
      description: 'Rapid mental math exercises and commutative symmetry practice',
      order: 3,
    },
    practice: {
      code: 'Practice',
      title: 'Additional Practice Set',
      description: 'Mixed reinforcement questions covering exam-level variations',
      order: 4,
    },
  },
};

const DEFAULT_OTHER_META: Record<string, SectionMeta> = {
  intro: {
    code: 'Intro',
    title: 'Introduction Concepts',
    description: 'Warm-up foundation questions for this topic',
    order: 1,
  },
  slides: {
    code: 'Slides',
    title: 'Core Slide Problems',
    description: 'Standard worked examples and shortcut applications',
    order: 2,
  },
  drills: {
    code: 'Drills',
    title: 'Quick Calculation Drills',
    description: 'Fast mental math and speed practice',
    order: 3,
  },
  practice: {
    code: 'Practice',
    title: 'Additional Practice Set',
    description: 'Extra mixed practice problems',
    order: 4,
  },
  misc: {
    code: 'Misc',
    title: 'Miscellaneous Problems',
    description: 'Mixed application problems for this topic',
    order: 5,
  },
};

const TYPE_TAG_REGEX = /^type-(\d+)$/i;

/**
 * Strip numeric prefix from a topic name (e.g. "1. Percentages" -> "Percentages").
 */
export function stripTopicPrefix(topicName: string): string {
  return topicName.replace(/^\d+\.\s*/, '');
}

/**
 * Extract numeric prefix from a topic name formatted as "01" / "12".
 */
export function getTopicOrderCode(topicName: string, fallbackDay: number): string {
  const match = topicName.match(/^(\d+)\./);
  const num = match ? parseInt(match[1], 10) : fallbackDay;
  return String(num).padStart(2, '0');
}

/**
 * Extract optional sub-level marker (e.g. "L1", "L2", "L3") from a problem title
 * while preserving the complete readable title.
 */
export function extractSubLabel(title: string): { subLabel: string | null; cleanTitle: string } {
  const typeMatch = title.match(/^T\d+-L(\d+):\s*(.+)$/i);
  if (typeMatch) {
    return {
      subLabel: `Level ${typeMatch[1]}`,
      cleanTitle: typeMatch[2].trim(),
    };
  }

  const introMatch = title.match(/^Intro:\s*(.+)$/i);
  if (introMatch) {
    return {
      subLabel: 'Concept',
      cleanTitle: introMatch[1].trim(),
    };
  }

  const slideMatch = title.match(/^(P-\d+(?:\([ivx]+\))?):\s*(.+)$/i);
  if (slideMatch) {
    return {
      subLabel: slideMatch[1],
      cleanTitle: slideMatch[2].trim(),
    };
  }

  const drillMatch = title.match(/^Quick Drill\s+(\d+):\s*(.+)$/i);
  if (drillMatch) {
    return {
      subLabel: `Drill ${drillMatch[1]}`,
      cleanTitle: drillMatch[2].trim(),
    };
  }

  const practiceMatch = title.match(/^Practice\s+(Q\.\d+):\s*(.+)$/i);
  if (practiceMatch) {
    return {
      subLabel: practiceMatch[1],
      cleanTitle: practiceMatch[2].trim(),
    };
  }

  return { subLabel: null, cleanTitle: title };
}

/**
 * Group a single topic's problems into:
 *   1. Types (`type-1` -> T1, `type-2` -> T2, ...)
 *   2. Other Problems (`intro`, `slides`, `drills`, `practice`, or uncategorized)
 *
 * Legacy topics without `type-*` or other structured tags stay cleanly inside a
 * single "All Problems" section so nothing is ever lost or mis-grouped.
 */
export function groupTopicProblems(topicName: string, problems: Problem[]): TopicGroupedProblems {
  const typeMap = new Map<string, ProblemSection>();
  const otherMap = new Map<string, ProblemSection>();
  const topicMeta = TOPIC_SECTION_META[topicName] ?? {};

  let sawStructuredTag = false;

  for (const problem of problems) {
    const firstTag = (problem.tags?.[0] ?? '').toLowerCase();
    const typeMatch = firstTag.match(TYPE_TAG_REGEX);

    if (typeMatch) {
      sawStructuredTag = true;
      const typeNum = parseInt(typeMatch[1], 10);
      const key = `type-${typeNum}`;
      if (!typeMap.has(key)) {
        const meta = topicMeta[key];
        typeMap.set(key, {
          key,
          code: `T${typeNum}`,
          title: meta?.title ?? `Type ${typeNum}`,
          description: meta?.description ?? `Practice problems for Type ${typeNum}`,
          kind: 'type',
          order: typeNum,
          problems: [],
        });
      }
      typeMap.get(key)!.problems.push(problem);
      continue;
    }

    if (firstTag && (topicMeta[firstTag] || DEFAULT_OTHER_META[firstTag])) {
      sawStructuredTag = true;
      const meta = topicMeta[firstTag] ?? DEFAULT_OTHER_META[firstTag];
      if (!otherMap.has(firstTag)) {
        otherMap.set(firstTag, {
          key: firstTag,
          code: meta.code ?? firstTag.charAt(0).toUpperCase() + firstTag.slice(1),
          title: meta.title,
          description: meta.description,
          kind: 'other',
          order: meta.order ?? 99,
          problems: [],
        });
      }
      otherMap.get(firstTag)!.problems.push(problem);
      continue;
    }

    // Fallback bucket for untagged / legacy items
    const fallbackKey = 'topic-set';
    if (!otherMap.has(fallbackKey)) {
      otherMap.set(fallbackKey, {
        key: fallbackKey,
        code: 'Set',
        title: 'Practice Problems',
        description: `All practice questions for ${stripTopicPrefix(topicName)}`,
        kind: 'other',
        order: 50,
        problems: [],
      });
    }
    otherMap.get(fallbackKey)!.problems.push(problem);
  }

  const typeSections = Array.from(typeMap.values()).sort((a, b) => a.order - b.order);
  const otherSections = Array.from(otherMap.values()).sort((a, b) => a.order - b.order);

  return {
    hasStructuredGroups: sawStructuredTag,
    typeSections,
    otherSections,
    allSections: [...typeSections, ...otherSections],
  };
}
