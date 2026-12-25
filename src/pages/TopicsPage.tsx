import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpenText,
  BrainCircuit,
  Calculator,
  CheckCircle2,
  ChevronRight,
  Search,
  SignalHigh,
  SignalLow,
  SignalMedium,
  Star,
  X,
} from 'lucide-react';
import { TOPICS } from '../data/topics';
import { PROBLEMS } from '../data/problems';
import { useUserStore } from '../store/useUserStore';
import { useFilterStore } from '../store/useFilterStore';
import { cn } from '../utils/cn';
import type { Topic } from '../types';


type Category = Topic['category'];
type Difficulty = Topic['difficulty'];

const CATEGORY_ORDER: Category[] = [
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
];


const DIFFICULTY_ORDER: Difficulty[] = ['Easy', 'Medium', 'Hard'];

const IMPORTANT_TOPIC_IDS = [
  // Quantitative Aptitude (7)
  't1',    // Percentages
  't4',    // Ratio & Proportions
  't46_m', // Average
  't14_m', // Probability
  't26_m', // Calendar
  't59_m', // Arithmetic Aptitude & Word Problems
  't9',    // Time & Work
  // Logical Reasoning (5)
  't29_m', // Recognising Patterns
  't49_m', // Alphabet Series
  't50_m', // Coding and Decoding
  't33_m', // Seating Arrangement
  't54_m', // Logical Puzzles
] as const;

const CATEGORY_META: Record<
  Category,
  {
    shortLabel: string;
    description: string;
    icon: typeof Calculator;
    accentText: string;
    accentBg: string;
    accentBorder: string;
    barBg: string;
    topGlow: string;
    hoverBorder: string;
  }
> = {
  'Quantitative Aptitude': {
    shortLabel: 'Quantitative',
    description: 'Arithmetic, algebra, geometry, data interpretation, and number systems',
    icon: Calculator,
    accentText: 'text-[#00D4FF]',
    accentBg: 'bg-[#00D4FF]/10',
    accentBorder: 'border-[#00D4FF]/30',
    barBg: 'bg-[#00D4FF]',
    topGlow: 'via-[#00D4FF]/45',
    hoverBorder: 'hover:border-[#00D4FF]/40',
  },
  'Logical Reasoning': {
    shortLabel: 'Logical',
    description: 'Patterns, syllogisms, deductions, arrangements, and analytical thinking',
    icon: BrainCircuit,
    accentText: 'text-[#F59E0B]',
    accentBg: 'bg-[#F59E0B]/10',
    accentBorder: 'border-[#F59E0B]/30',
    barBg: 'bg-[#F59E0B]',
    topGlow: 'via-[#F59E0B]/45',
    hoverBorder: 'hover:border-[#F59E0B]/40',
  },
  'Verbal Ability': {
    shortLabel: 'Verbal',
    description: 'Analogies, grammar fundamentals, sentence structure, and comprehension',
    icon: BookOpenText,
    accentText: 'text-[#A78BFA]',
    accentBg: 'bg-[#7C3AED]/15',
    accentBorder: 'border-[#A78BFA]/30',
    barBg: 'bg-[#8B5CF6]',
    topGlow: 'via-[#8B5CF6]/45',
    hoverBorder: 'hover:border-[#A78BFA]/40',
  },
};

const DIFFICULTY_META: Record<
  Difficulty,
  {
    label: string;
    icon: typeof SignalLow;
    textClass: string;
    barClass: string;
  }
> = {
  Easy: {
    label: 'Easy',
    icon: SignalLow,
    textClass: 'text-[#34D399]',
    barClass: 'bg-[#10B981]',
  },
  Medium: {
    label: 'Medium',
    icon: SignalMedium,
    textClass: 'text-[#FBBF24]',
    barClass: 'bg-[#F59E0B]',
  },
  Hard: {
    label: 'Hard',
    icon: SignalHigh,
    textClass: 'text-[#FB7185]',
    barClass: 'bg-[#F43F5E]',
  },
};

function stripTopicNumber(name: string): string {
  return name.replace(/^\d+\.\s*/, '');
}

export default function TopicsPage() {
  const navigate = useNavigate();
  const { solvedProblems, getTopicProgress } = useUserStore();
  const {
    setCategoryFilter,
    setDifficultyFilter,
    setTopicFilter,
    setStatusFilter,
    setSearchQuery,
  } = useFilterStore();

  const [selectedCategory, setSelectedCategory] = useState<'All' | Category>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'All' | Difficulty>('All');
  const [showPendingOnly, setShowPendingOnly] = useState(false);
  const [query, setQuery] = useState('');

  const solvedSet = useMemo(() => new Set(solvedProblems), [solvedProblems]);

  // Compute exact solved / total counts per topic name from PROBLEMS
  const topicStatsMap = useMemo(() => {
    const map = new Map<string, { total: number; solved: number }>();
    for (const topic of TOPICS) {
      map.set(topic.name, { total: 0, solved: 0 });
    }
    for (const problem of PROBLEMS) {
      const current = map.get(problem.topic);
      if (current) {
        current.total += 1;
        if (solvedSet.has(problem.id)) {
          current.solved += 1;
        }
      }
    }
    return map;
  }, [solvedSet]);

  const getEffectiveTopicProgress = (topic: Topic) => {
    const counts = topicStatsMap.get(topic.name);
    if (counts && counts.total > 0) {
      return {
        solved: counts.solved,
        total: counts.total,
        percent: Math.round((counts.solved / counts.total) * 100),
      };
    }
    const stored = getTopicProgress(topic.id);
    return { solved: 0, total: 0, percent: stored };
  };

  // Overall curriculum summary
  const summary = useMemo(() => {
    let completedModules = 0;
    let pendingModules = 0;
    let totalSolvedProblems = 0;
    let totalProblems = 0;

    for (const topic of TOPICS) {
      const counts = topicStatsMap.get(topic.name);
      const solved = counts?.solved ?? 0;
      const total = counts?.total ?? 0;
      totalSolvedProblems += solved;
      totalProblems += total;
      if (total === 0) {
        pendingModules += 1;
        continue;
      }
      const percent = Math.round((solved / total) * 100);
      if (percent >= 100) {
        completedModules += 1;
      }
    }

    const overallPercent =
      totalProblems > 0 ? Math.round((totalSolvedProblems / totalProblems) * 100) : 0;

    return {
      totalModules: TOPICS.length,
      completedModules,
      pendingModules,
      totalSolvedProblems,
      totalProblems,
      overallPercent,
    };
  }, [topicStatsMap]);

  // First uncompleted topic with available questions to surface as "Next"
  const activeTopicId = useMemo(() => {
    const next = TOPICS.find((topic) => {
      const counts = topicStatsMap.get(topic.name);
      if (!counts || counts.total === 0) return false;
      const percent = Math.round((counts.solved / counts.total) * 100);
      return percent < 100;
    });
    return next?.id ?? null;
  }, [topicStatsMap]);

  const normalizedQuery = query.trim().toLowerCase();

  // High-priority Important Topics grouped strictly into their respective categories
  const importantSections = useMemo(() => {
    const importantIdSet = new Set<string>(IMPORTANT_TOPIC_IDS);
    const importantTopics = TOPICS.filter((t) => importantIdSet.has(t.id)).sort(
      (a, b) => a.day - b.day
    );

    const visibleTopics = importantTopics.filter((t) => {
      const counts = topicStatsMap.get(t.name);
      const isPending = (counts?.total ?? 0) === 0;
      if (selectedCategory !== 'All' && t.category !== selectedCategory) return false;
      if (showPendingOnly && !isPending) return false;
      if (selectedDifficulty !== 'All' && t.difficulty !== selectedDifficulty) return false;
      if (normalizedQuery) {
        const cleanName = stripTopicNumber(t.name).toLowerCase();
        return (
          cleanName.includes(normalizedQuery) ||
          t.name.toLowerCase().includes(normalizedQuery) ||
          t.difficulty.toLowerCase().includes(normalizedQuery) ||
          t.category.toLowerCase().includes(normalizedQuery) ||
          'important priority'.includes(normalizedQuery) ||
          (isPending && 'pending missing no questions'.includes(normalizedQuery))
        );
      }
      return true;
    });

    const groups = CATEGORY_ORDER.map((category) => {
      const items = visibleTopics.filter((t) => t.category === category);
      return {
        category,
        meta: CATEGORY_META[category],
        items,
      };
    }).filter((g) => g.items.length > 0);

    let doneCount = 0;
    let pendingCount = 0;
    for (const t of visibleTopics) {
      const counts = topicStatsMap.get(t.name);
      if (!counts || counts.total === 0) {
        pendingCount += 1;
      } else if (Math.round((counts.solved / counts.total) * 100) >= 100) {
        doneCount += 1;
      }
    }

    return {
      totalCount: visibleTopics.length,
      doneCount,
      pendingCount,
      groups,
    };
  }, [selectedCategory, selectedDifficulty, showPendingOnly, normalizedQuery, topicStatsMap]);

  // Group filtered topics by Category -> Difficulty
  const categorySections = useMemo(() => {
    return CATEGORY_ORDER.filter(
      (cat) => selectedCategory === 'All' || cat === selectedCategory
    )
      .map((category) => {
        const allInCategory = TOPICS.filter((t) => t.category === category);
        const filteredInCategory = allInCategory.filter((t) => {
          const counts = topicStatsMap.get(t.name);
          const isPending = (counts?.total ?? 0) === 0;
          if (showPendingOnly && !isPending) return false;
          if (selectedDifficulty !== 'All' && t.difficulty !== selectedDifficulty) return false;
          if (normalizedQuery) {
            const cleanName = stripTopicNumber(t.name).toLowerCase();
            return (
              cleanName.includes(normalizedQuery) ||
              t.name.toLowerCase().includes(normalizedQuery) ||
              t.difficulty.toLowerCase().includes(normalizedQuery) ||
              t.category.toLowerCase().includes(normalizedQuery) ||
              (isPending && 'pending missing no questions'.includes(normalizedQuery))
            );
          }
          return true;
        });

        const difficultyGroups = DIFFICULTY_ORDER.map((difficulty) => {
          const items = filteredInCategory.filter((t) => t.difficulty === difficulty);
          const doneCount = items.filter((t) => {
            const counts = topicStatsMap.get(t.name);
            if (!counts || counts.total === 0) return false;
            return Math.round((counts.solved / counts.total) * 100) >= 100;
          }).length;
          const pendingCount = items.filter((t) => (topicStatsMap.get(t.name)?.total ?? 0) === 0).length;
          const minDay = items.length > 0 ? Math.min(...items.map((t) => t.day)) : 0;
          const maxDay = items.length > 0 ? Math.max(...items.map((t) => t.day)) : 0;
          const rangeLabel =
            items.length === 0
              ? ''
              : minDay === maxDay
                ? String(minDay).padStart(2, '0')
                : `${String(minDay).padStart(2, '0')}–${String(maxDay).padStart(2, '0')}`;
          return { difficulty, items, doneCount, pendingCount, rangeLabel };
        }).filter((g) => g.items.length > 0);

        let catSolved = 0;
        let catTotal = 0;
        let catDoneModules = 0;
        let catPendingModules = 0;
        for (const t of allInCategory) {
          const counts = topicStatsMap.get(t.name);
          const s = counts?.solved ?? 0;
          const tot = counts?.total ?? 0;
          catSolved += s;
          catTotal += tot;
          if (tot === 0) {
            catPendingModules += 1;
          } else if (Math.round((s / tot) * 100) >= 100) {
            catDoneModules += 1;
          }
        }

        const catMinDay = allInCategory.length > 0 ? Math.min(...allInCategory.map((t) => t.day)) : 0;
        const catMaxDay = allInCategory.length > 0 ? Math.max(...allInCategory.map((t) => t.day)) : 0;
        const rangeLabel =
          allInCategory.length === 0
            ? ''
            : `${String(catMinDay).padStart(2, '0')}–${String(catMaxDay).padStart(2, '0')}`;

        return {
          category,
          meta: CATEGORY_META[category],
          rangeLabel,
          totalModules: allInCategory.length,
          visibleModules: filteredInCategory.length,
          doneModules: catDoneModules,
          pendingModules: catPendingModules,
          solvedProblems: catSolved,
          totalProblems: catTotal,
          percent: catTotal > 0 ? Math.round((catSolved / catTotal) * 100) : 0,
          difficultyGroups,
        };
      })
      .filter((section) => section.visibleModules > 0);
  }, [selectedCategory, selectedDifficulty, showPendingOnly, normalizedQuery, topicStatsMap]);

  const handleOpenTopic = (topic: Topic) => {
    setCategoryFilter(topic.category);
    setTopicFilter(topic.name);
    setDifficultyFilter('All');
    setStatusFilter('All');
    setSearchQuery('');
    navigate('/problems');
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setShowPendingOnly(false);
    setQuery('');
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedDifficulty !== 'All' ||
    showPendingOnly ||
    query.trim().length > 0;

  return (
    <div className="max-w-7xl mx-auto pb-10 space-y-6">
      {/* Header & Compact Summary */}
      <header className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Master Curriculum
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Organized by subject category and difficulty tier. Select any module to jump straight
              into its problem set.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm shrink-0">
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-mono font-semibold text-white tabular-nums">
                {summary.completedModules}/{summary.totalModules}
              </span>
              <span className="text-slate-400">modules done</span>
            </div>
            <span className="hidden sm:inline text-white/15" aria-hidden="true">
              |
            </span>
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-mono font-semibold text-white tabular-nums">
                {summary.totalSolvedProblems}/{summary.totalProblems}
              </span>
              <span className="text-slate-400">problems solved</span>
            </div>
            <span className="hidden sm:inline text-white/15" aria-hidden="true">
              |
            </span>
            <div className="flex items-baseline gap-1.5 whitespace-nowrap">
              <span className="font-mono font-semibold text-[#00D4FF] tabular-nums">
                {summary.overallPercent}%
              </span>
              <span className="text-slate-400">overall</span>
            </div>
            {summary.pendingModules > 0 && (
              <>
                <span className="hidden sm:inline text-white/15" aria-hidden="true">
                  |
                </span>
                <button
                  type="button"
                  onClick={() => setShowPendingOnly((prev) => !prev)}
                  title="Filter to topics awaiting question bank entries"
                  className={cn(
                    'flex items-center gap-1.5 whitespace-nowrap px-2 py-0.5 rounded-md border transition-colors text-xs sm:text-sm',
                    showPendingOnly
                      ? 'bg-rose-500/20 border-rose-500/60 text-rose-300'
                      : 'bg-rose-500/[0.08] border-rose-500/35 text-rose-300 hover:bg-rose-500/15 hover:border-rose-400/60'
                  )}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                  <span className="font-mono font-semibold tabular-nums">
                    {summary.pendingModules}
                  </span>
                  <span className="font-normal text-rose-300/90">no Qs yet</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Hairline overall progress bar */}
        <div className="h-[3px] w-full bg-white/[0.06] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#00D4FF] via-[#8B5CF6] to-[#F59E0B] transition-all duration-500 ease-out"
            style={{ width: `${summary.overallPercent}%` }}
          />
        </div>
      </header>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Filter by category"
          className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-0.5 xl:pb-0"
        >
          <button
            role="tab"
            aria-selected={selectedCategory === 'All'}
            onClick={() => setSelectedCategory('All')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border',
              selectedCategory === 'All'
                ? 'bg-white/10 border-white/20 text-white'
                : 'bg-transparent border-white/[0.06] text-slate-400 hover:text-white hover:border-white/[0.14]'
            )}
          >
            All <span className="font-mono tabular-nums opacity-70 ml-1">{TOPICS.length}</span>
          </button>

          {CATEGORY_ORDER.map((category) => {
            const count = TOPICS.filter((t) => t.category === category).length;
            const meta = CATEGORY_META[category];
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border',
                  isSelected
                    ? cn(meta.accentBg, meta.accentBorder, meta.accentText)
                    : 'bg-transparent border-white/[0.06] text-slate-400 hover:text-white hover:border-white/[0.14]'
                )}
              >
                {meta.shortLabel}{' '}
                <span className="font-mono tabular-nums opacity-70 ml-1">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Difficulty Toggle + Search */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Filter by difficulty"
            className="flex items-center p-0.5 rounded-lg bg-[#131720] border border-white/[0.06]"
          >
            {(['All', ...DIFFICULTY_ORDER] as const).map((diff) => {
              const isActive = selectedDifficulty === diff;
              return (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={cn(
                    'px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors',
                    isActive
                      ? diff === 'Easy'
                        ? 'bg-[#10B981]/15 text-[#34D399]'
                        : diff === 'Medium'
                          ? 'bg-[#F59E0B]/15 text-[#FBBF24]'
                          : diff === 'Hard'
                            ? 'bg-[#F43F5E]/15 text-[#FB7185]'
                            : 'bg-white/10 text-white'
                      : 'text-slate-400 hover:text-white'
                  )}
                >
                  {diff}
                </button>
              );
            })}
          </div>

          <div className="relative flex-1 sm:w-56 sm:flex-none">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a module..."
              aria-label="Search curriculum modules"
              className="w-full bg-[#131720] border border-white/[0.08] focus:border-[#00D4FF]/60 rounded-lg pl-8 pr-8 py-1.5 text-xs text-white placeholder:text-slate-400 outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-medium text-slate-400 hover:text-white whitespace-nowrap shrink-0 px-1.5 py-1 transition-colors"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Important Topics Section */}
      {importantSections.groups.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          aria-labelledby="important-topics-heading"
          className="relative bg-gradient-to-br from-[#F59E0B]/[0.06] via-[#131720]/90 to-[#131720]/95 border border-[#F59E0B]/25 rounded-2xl overflow-hidden"
        >
          {/* Subtle top gold accent hairline */}
          <div
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F59E0B]/60 to-transparent"
            aria-hidden="true"
          />

          <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center border border-[#F59E0B]/35 bg-[#F59E0B]/12 text-[#FBBF24] shrink-0">
                <Star className="w-[18px] h-[18px] fill-[#F59E0B]/25" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <h2
                    id="important-topics-heading"
                    className="font-display text-base sm:text-lg font-semibold text-white tracking-tight truncate"
                  >
                    Important Topics
                  </h2>
                  <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#FBBF24] tabular-nums shrink-0">
                    {importantSections.totalCount} priority
                  </span>
                </div>
                <p className="text-xs text-slate-400 truncate sm:whitespace-normal">
                  Must-focus modules grouped by their respective category
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 tabular-nums shrink-0 sm:pl-4">
              <span className="text-white font-medium">
                {importantSections.doneCount}/{importantSections.totalCount}
              </span>
              <span className="font-sans">completed</span>
              {importantSections.pendingCount > 0 && (
                <span className="text-rose-400">· {importantSections.pendingCount} pending</span>
              )}
            </div>
          </div>

          <div
            className={cn(
              'px-4 sm:px-6 pb-5 grid grid-cols-1 gap-4',
              importantSections.groups.length > 1 ? 'lg:grid-cols-2' : 'lg:grid-cols-1'
            )}
          >
            {importantSections.groups.map((group) => {
              const CategoryIcon = group.meta.icon;

              return (
                <div
                  key={group.category}
                  className="rounded-xl bg-[#0D0F14]/45 border border-white/[0.06] p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 pb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <CategoryIcon className={cn('w-4 h-4 shrink-0', group.meta.accentText)} />
                      <h3 className={cn('text-xs font-semibold tracking-wide truncate', group.meta.accentText)}>
                        {group.category}
                      </h3>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                      {group.items.length} {group.items.length === 1 ? 'topic' : 'topics'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2.5">
                    {group.items.map((topic) => {
                      const { solved, total, percent } = getEffectiveTopicProgress(topic);
                      const isPending = total === 0;
                      const isCompleted = !isPending && percent >= 100;
                      const cleanName = stripTopicNumber(topic.name);
                      const dayLabel = String(topic.day).padStart(2, '0');
                      const diffMeta = DIFFICULTY_META[topic.difficulty];

                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => handleOpenTopic(topic)}
                          title={
                            isPending
                              ? `${topic.name} — Questions not yet added to the question bank`
                              : `Open ${topic.name} (${solved}/${total} solved)`
                          }
                          className={cn(
                            'group w-full text-left rounded-xl px-3 py-2.5 transition-all duration-150 border flex flex-col gap-2 focus:outline-none',
                            isPending
                              ? 'bg-gradient-to-br from-rose-500/[0.09] via-[#1A1F2E]/85 to-[#171A24] hover:from-rose-500/[0.15] hover:via-[#1E2233] hover:to-[#1B1F2E] border-rose-500/45 hover:border-rose-400/75 shadow-[inset_0_1px_0_0_rgba(244,63,94,0.22)] focus-visible:ring-2 focus-visible:ring-rose-500/60'
                              : cn(
                                  'bg-[#1A1F2E]/80 hover:bg-[#20263A] focus-visible:ring-2 focus-visible:ring-[#F59E0B]/60',
                                  isCompleted
                                    ? 'border-[#10B981]/35 hover:border-[#10B981]/60'
                                    : cn('border-white/[0.08]', group.meta.hoverBorder)
                                )
                          )}
                        >
                          <div className="flex items-center justify-between gap-2 min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={cn(
                                  'font-mono text-[11px] font-medium tabular-nums shrink-0',
                                  isPending ? 'text-rose-400/85' : 'text-slate-400'
                                )}
                              >
                                {dayLabel}
                              </span>
                              <span
                                className={cn(
                                  'text-[13px] font-medium truncate',
                                  isPending
                                    ? 'text-rose-100 group-hover:text-white'
                                    : 'text-slate-100 group-hover:text-white'
                                )}
                              >
                                {cleanName}
                              </span>
                            </div>
                            {isPending ? (
                              <AlertCircle className="w-3.5 h-3.5 text-rose-400/90 shrink-0" />
                            ) : isCompleted ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-transform duration-150 shrink-0" />
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <span className={cn('text-[10px] font-medium shrink-0', diffMeta.textClass)}>
                              {diffMeta.label}
                            </span>
                            {isPending ? (
                              <div className="flex-1 h-1 rounded-full border border-dashed border-rose-500/40 bg-rose-500/[0.08]" />
                            ) : (
                              <div className="flex-1 h-1 rounded-full bg-white/[0.08] overflow-hidden">
                                <div
                                  className={cn(
                                    'h-full rounded-full transition-all duration-300',
                                    isCompleted ? 'bg-[#10B981]' : group.meta.barBg
                                  )}
                                  style={{ width: `${percent}%` }}
                                />
                              </div>
                            )}
                            <span
                              className={cn(
                                'font-mono text-[11px] tabular-nums whitespace-nowrap shrink-0',
                                isPending
                                  ? 'text-rose-400'
                                  : isCompleted
                                    ? 'text-[#34D399]'
                                    : 'text-slate-400'
                              )}
                            >
                              {isPending ? 'No Qs yet' : isCompleted ? 'Done' : `${solved}/${total}`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      )}

      {/* Category Cards */}
      {categorySections.length > 0 ? (
        <div className="space-y-5">
          {categorySections.map((section, sectionIndex) => {
            const CategoryIcon = section.meta.icon;

            return (
              <motion.section
                key={section.category}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: sectionIndex * 0.05 }}
                aria-labelledby={`cat-heading-${sectionIndex}`}
                className="relative bg-[#131720]/85 border border-white/[0.07] rounded-2xl overflow-hidden"
              >
                {/* Crisp subtle category top hairline highlight */}
                <div
                  className={cn(
                    'absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent to-transparent',
                    section.meta.topGlow
                  )}
                  aria-hidden="true"
                />

                {/* Category Card Header */}
                <div className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'w-9 h-9 rounded-xl flex items-center justify-center border shrink-0',
                        section.meta.accentBg,
                        section.meta.accentBorder,
                        section.meta.accentText
                      )}
                    >
                      <CategoryIcon className="w-[18px] h-[18px]" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <h2
                          id={`cat-heading-${sectionIndex}`}
                          className="font-display text-base sm:text-lg font-semibold text-white tracking-tight truncate"
                        >
                          {section.category}
                        </h2>
                        {section.rangeLabel && (
                          <span
                            className={cn(
                              'font-mono text-[11px] font-medium px-2 py-0.5 rounded-md border tabular-nums shrink-0',
                              section.meta.accentBg,
                              section.meta.accentBorder,
                              section.meta.accentText
                            )}
                          >
                            {section.rangeLabel}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate sm:whitespace-normal">
                        {section.meta.description}
                      </p>
                    </div>
                  </div>

                  {/* Category Progress Summary */}
                  <div className="flex items-center gap-3.5 shrink-0 sm:pl-4">
                    <div className="text-left sm:text-right">
                      <div className="text-xs font-mono font-medium text-white tabular-nums">
                        {section.doneModules}/{section.totalModules}{' '}
                        <span className="font-sans text-slate-400 font-normal">modules</span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {section.solvedProblems}/{section.totalProblems} solved · {section.percent}%
                        {section.pendingModules > 0 && (
                          <span className="text-rose-400"> · {section.pendingModules} pending</span>
                        )}
                      </div>
                    </div>
                    <div className="w-20 sm:w-24 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-500 ease-out',
                          section.meta.barBg
                        )}
                        style={{ width: `${section.percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Difficulty Tier Sub-Groups */}
                <div className="px-4 sm:px-6 pb-5 space-y-4">
                  {section.difficultyGroups.map((group) => {
                    const diffMeta = DIFFICULTY_META[group.difficulty];
                    const DiffIcon = diffMeta.icon;

                    return (
                      <div
                        key={group.difficulty}
                        className="border-t border-white/[0.06] pt-3.5 space-y-2.5"
                      >
                        {/* Tier Header */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <DiffIcon className={cn('w-3.5 h-3.5 shrink-0', diffMeta.textClass)} />
                            <h3
                              className={cn(
                                'text-xs font-semibold tracking-wide',
                                diffMeta.textClass
                              )}
                            >
                              {diffMeta.label}
                            </h3>
                            <span className="text-xs text-slate-400 font-mono tabular-nums">
                              · {group.items.length}
                            </span>
                            {group.rangeLabel && (
                              <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                                ({group.rangeLabel})
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                            {group.doneCount}/{group.items.length} completed
                            {group.pendingCount > 0 && (
                              <span className="text-rose-400"> · {group.pendingCount} pending</span>
                            )}
                          </span>
                        </div>

                        {/* Compact Module Cards Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                          {group.items.map((topic) => {
                            const { solved, total, percent } = getEffectiveTopicProgress(topic);
                            const isPending = total === 0;
                            const isCompleted = !isPending && percent >= 100;
                            const isNext = !isPending && topic.id === activeTopicId && !isCompleted;
                            const cleanName = stripTopicNumber(topic.name);
                            const dayLabel = String(topic.day).padStart(2, '0');

                            return (
                              <button
                                key={topic.id}
                                type="button"
                                onClick={() => handleOpenTopic(topic)}
                                title={
                                  isPending
                                    ? `${topic.name} — Questions not yet added to the question bank`
                                    : `Open ${topic.name} (${solved}/${total} solved)`
                                }
                                className={cn(
                                  'group w-full text-left rounded-xl px-3 py-2.5 transition-all duration-150 border flex flex-col gap-2 focus:outline-none',
                                  isPending
                                    ? 'bg-gradient-to-br from-rose-500/[0.09] via-[#1A1F2E]/85 to-[#171A24] hover:from-rose-500/[0.15] hover:via-[#1E2233] hover:to-[#1B1F2E] border-rose-500/45 hover:border-rose-400/75 shadow-[inset_0_1px_0_0_rgba(244,63,94,0.22)] focus-visible:ring-2 focus-visible:ring-rose-500/60'
                                    : cn(
                                      'bg-[#1A1F2E]/70 hover:bg-[#20263A] focus-visible:ring-2 focus-visible:ring-[#00D4FF]/60',
                                      isCompleted
                                        ? 'border-[#10B981]/30 hover:border-[#10B981]/55'
                                        : isNext
                                          ? 'border-[#00D4FF]/45 hover:border-[#00D4FF]/70 ring-1 ring-[#00D4FF]/15'
                                          : cn('border-white/[0.06]', section.meta.hoverBorder)
                                    )
                                )}
                              >
                                {/* Row 1: Day index + Title + Affordance */}
                                <div className="flex items-center justify-between gap-2 min-w-0">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span
                                      className={cn(
                                        'font-mono text-[11px] font-medium tabular-nums shrink-0',
                                        isPending ? 'text-rose-400/85' : 'text-slate-400'
                                      )}
                                    >
                                      {dayLabel}
                                    </span>
                                    <span
                                      className={cn(
                                        'text-[13px] font-medium truncate',
                                        isPending
                                          ? 'text-rose-100 group-hover:text-white'
                                          : 'text-slate-100 group-hover:text-white'
                                      )}
                                    >
                                      {cleanName}
                                    </span>
                                  </div>
                                  {isPending ? (
                                    <AlertCircle className="w-3.5 h-3.5 text-rose-400/90 shrink-0" />
                                  ) : isCompleted ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 transition-transform duration-150 shrink-0" />
                                  )}
                                </div>

                                {/* Row 2: Thin Progress Bar + Tabular Stats */}
                                <div className="flex items-center gap-2.5">
                                  {isPending ? (
                                    <div className="flex-1 h-1 rounded-full border border-dashed border-rose-500/40 bg-rose-500/[0.08]" />
                                  ) : (
                                    <div className="flex-1 h-1 rounded-full bg-white/[0.08] overflow-hidden">
                                      <div
                                        className={cn(
                                          'h-full rounded-full transition-all duration-300',
                                          isCompleted ? 'bg-[#10B981]' : section.meta.barBg
                                        )}
                                        style={{ width: `${percent}%` }}
                                      />
                                    </div>
                                  )}
                                  <span
                                    className={cn(
                                      'font-mono text-[11px] tabular-nums whitespace-nowrap shrink-0',
                                      isPending
                                        ? 'text-rose-400'
                                        : isCompleted
                                          ? 'text-[#34D399]'
                                          : isNext
                                            ? 'text-[#00D4FF]'
                                            : 'text-slate-400'
                                    )}
                                  >
                                    {isPending
                                      ? 'No Qs yet'
                                      : isCompleted
                                        ? 'Done'
                                        : isNext && total > 0
                                          ? `Next · ${solved}/${total}`
                                          : `${solved}/${total}`}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#131720]/85 border border-white/[0.07] rounded-2xl px-6 py-12 text-center space-y-3">
          <p className="text-sm font-medium text-white">No modules match your current filters.</p>
          <p className="text-xs text-slate-400">
            Try switching category or difficulty, or clear your search query.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#00D4FF]/15 border border-[#00D4FF]/35 text-xs font-medium text-[#00D4FF] hover:bg-[#00D4FF]/25 transition-colors"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
