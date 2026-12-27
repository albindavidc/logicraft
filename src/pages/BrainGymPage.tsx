import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Layers,
  LayoutGrid,
  Search,
  X,
} from 'lucide-react';
import { useFilterStore } from '../store/useFilterStore';
import { useUserStore } from '../store/useUserStore';
import { ORDERED_PROBLEMS, PROBLEMS, getProblemDisplayNumber } from '../data/problems';
import { TOPICS } from '../data/topics';
import {
  getTopicOrderCode,
  groupTopicProblems,
  stripTopicPrefix,
  type ProblemSection,
} from '../utils/problemGrouping';
import ProblemSectionGroup from '../components/problems/ProblemSectionGroup';
import ProgressGaugeCard, { type ProgressSnapshot } from '../components/problems/ProgressGaugeCard';
import { cn } from '../utils/cn';
import type { Problem, Topic } from '../types';

type SectionScope = 'all' | 'types' | 'other' | string;

const CATEGORIES: Topic['category'][] = [
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
];

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'] as const;

const DIFFICULTY_TEXT: Record<string, string> = {
  Easy: 'text-emerald-400',
  Medium: 'text-amber-400',
  Hard: 'text-rose-400',
};

export default function BrainGymPage() {
  const {
    searchQuery,
    setSearchQuery,
    difficultyFilter,
    setDifficultyFilter,
    topicFilter,
    setTopicFilter,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
  } = useFilterStore();

  const { solvedProblems, attemptedProblems } = useUserStore();
  const navigate = useNavigate();
  const topAnchorRef = useRef<HTMLDivElement>(null);

  const [activeScope, setActiveScope] = useState<SectionScope>('all');
  const [collapsedKeys, setCollapsedKeys] = useState<Record<string, boolean>>({});
  const [searchAllTopics, setSearchAllTopics] = useState(false);

  const solvedSet = useMemo(() => new Set(solvedProblems), [solvedProblems]);
  const attemptedSet = useMemo(() => new Set(attemptedProblems), [attemptedProblems]);

  // Precompute problem counts per topic name
  const topicCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of PROBLEMS) {
      map[p.topic] = (map[p.topic] ?? 0) + 1;
    }
    return map;
  }, []);

  // Topics eligible for pagination (respects active category filter if user filtered from elsewhere)
  const navigableTopics = useMemo(() => {
    if (categoryFilter === 'All') return TOPICS;
    const filtered = TOPICS.filter((t) => t.category === categoryFilter);
    return filtered.length > 0 ? filtered : TOPICS;
  }, [categoryFilter]);

  // Determine the active topic for this single-topic page view
  const activeTopicIndex = useMemo(() => {
    if (topicFilter !== 'All') {
      const idx = navigableTopics.findIndex((t) => t.name === topicFilter);
      if (idx >= 0) return idx;
      const globalIdx = TOPICS.findIndex((t) => t.name === topicFilter);
      if (globalIdx >= 0) {
        return globalIdx;
      }
    }
    return 0;
  }, [topicFilter, navigableTopics]);

  const activeTopicList = useMemo(() => {
    if (
      topicFilter !== 'All' &&
      categoryFilter !== 'All' &&
      !navigableTopics.some((t) => t.name === topicFilter)
    ) {
      return TOPICS;
    }
    return navigableTopics;
  }, [topicFilter, categoryFilter, navigableTopics]);

  const activeTopic = activeTopicList[activeTopicIndex] ?? TOPICS[0];
  const prevTopic = activeTopicIndex > 0 ? activeTopicList[activeTopicIndex - 1] : null;
  const nextTopic =
    activeTopicIndex < activeTopicList.length - 1 ? activeTopicList[activeTopicIndex + 1] : null;

  // Next topic with at least 1 question (used in pending topic empty state)
  const nextAvailableTopic = useMemo(() => {
    for (let i = activeTopicIndex + 1; i < activeTopicList.length; i++) {
      if ((topicCounts[activeTopicList[i].name] ?? 0) > 0) return activeTopicList[i];
    }
    for (let i = 0; i < activeTopicIndex; i++) {
      if ((topicCounts[activeTopicList[i].name] ?? 0) > 0) return activeTopicList[i];
    }
    return null;
  }, [activeTopicIndex, activeTopicList, topicCounts]);

  // All problems belonging to the active topic (in canonical order)
  const activeTopicProblems = useMemo(() => {
    if (!activeTopic) return [];
    return ORDERED_PROBLEMS.filter((p) => p.topic === activeTopic.name);
  }, [activeTopic]);

  // Group ALL problems of the active topic to populate Type & Other tabs with accurate counts
  const fullGrouping = useMemo(() => {
    if (!activeTopic) {
      return { hasStructuredGroups: false, typeSections: [], otherSections: [], allSections: [] };
    }
    return groupTopicProblems(activeTopic.name, activeTopicProblems);
  }, [activeTopic, activeTopicProblems]);

  // Reset per-topic UI state when switching topics
  useEffect(() => {
    setActiveScope('all');
    setCollapsedKeys({});
    setSearchAllTopics(false);
  }, [activeTopic?.name]);

  // Disable cross-topic search mode automatically when query is cleared
  useEffect(() => {
    if (!searchQuery.trim() && searchAllTopics) {
      setSearchAllTopics(false);
    }
  }, [searchQuery, searchAllTopics]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesFilters = (problem: Problem) => {
    if (difficultyFilter !== 'All' && problem.difficulty !== difficultyFilter) return false;
    const isSolved = solvedSet.has(problem.id);
    if (statusFilter === 'Solved' && !isSolved) return false;
    if (statusFilter === 'Unsolved' && isSolved) return false;
    if (normalizedQuery) {
      const displayNum = String(getProblemDisplayNumber(problem.id));
      const matchesTitle = problem.title.toLowerCase().includes(normalizedQuery);
      const matchesTag = problem.tags?.some((t) => t.toLowerCase().includes(normalizedQuery));
      const matchesNumber = displayNum === normalizedQuery || `#${displayNum}` === normalizedQuery;
      const matchesStatement = problem.statement.toLowerCase().includes(normalizedQuery);
      if (!matchesTitle && !matchesTag && !matchesNumber && !matchesStatement) return false;
    }
    return true;
  };

  // Filtered problems within the active topic
  const filteredTopicProblems = useMemo(
    () => activeTopicProblems.filter(matchesFilters),
    [activeTopicProblems, difficultyFilter, statusFilter, solvedSet, normalizedQuery]
  );

  // Filtered grouping for rendering
  const filteredGrouping = useMemo(() => {
    if (!activeTopic) {
      return { hasStructuredGroups: false, typeSections: [], otherSections: [], allSections: [] };
    }
    return groupTopicProblems(activeTopic.name, filteredTopicProblems);
  }, [activeTopic, filteredTopicProblems]);

  // Cross-topic search matches count (so user can jump to global search if desired)
  const globalSearchMatches = useMemo(() => {
    if (!normalizedQuery) return [];
    return ORDERED_PROBLEMS.filter(matchesFilters);
  }, [normalizedQuery, difficultyFilter, statusFilter, solvedSet]);

  const otherTopicMatchesCount = useMemo(() => {
    if (!normalizedQuery || !activeTopic) return 0;
    return globalSearchMatches.filter((p) => p.topic !== activeTopic.name).length;
  }, [globalSearchMatches, normalizedQuery, activeTopic]);

  // Group global search results by topic when user activates "All Topics" search
  const globalMatchesByTopic = useMemo(() => {
    if (!searchAllTopics) return [];
    const map = new Map<string, Problem[]>();
    for (const problem of globalSearchMatches) {
      const arr = map.get(problem.topic);
      if (arr) arr.push(problem);
      else map.set(problem.topic, [problem]);
    }
    return Array.from(map.entries()).map(([topicName, problems], idx) => ({
      key: `search-topic-${idx}`,
      code: getTopicOrderCode(topicName, idx + 1),
      title: stripTopicPrefix(topicName),
      description: `${problems.length} matching ${problems.length === 1 ? 'problem' : 'problems'}`,
      kind: 'other' as const,
      order: idx,
      problems,
    }));
  }, [searchAllTopics, globalSearchMatches]);

  // Decide which sections are visible based on activeScope
  const visibleTypeSections = useMemo(() => {
    if (activeScope === 'other') return [];
    if (activeScope === 'all' || activeScope === 'types') return filteredGrouping.typeSections;
    return filteredGrouping.typeSections.filter((s) => s.key === activeScope);
  }, [activeScope, filteredGrouping.typeSections]);

  const visibleOtherSections = useMemo(() => {
    if (activeScope === 'types') return [];
    if (activeScope === 'all' || activeScope === 'other') return filteredGrouping.otherSections;
    return filteredGrouping.otherSections.filter((s) => s.key === activeScope);
  }, [activeScope, filteredGrouping.otherSections]);

  const visibleSectionKeys = useMemo(
    () => [...visibleTypeSections, ...visibleOtherSections].map((s) => s.key),
    [visibleTypeSections, visibleOtherSections]
  );

  const allVisibleCollapsed =
    visibleSectionKeys.length > 0 && visibleSectionKeys.every((k) => Boolean(collapsedKeys[k]));

  const handleToggleAllSections = () => {
    if (visibleSectionKeys.length === 0) return;
    if (allVisibleCollapsed) {
      setCollapsedKeys((prev) => {
        const next = { ...prev };
        for (const k of visibleSectionKeys) delete next[k];
        return next;
      });
    } else {
      setCollapsedKeys((prev) => {
        const next = { ...prev };
        for (const k of visibleSectionKeys) next[k] = true;
        return next;
      });
    }
  };

  const handleSelectTopic = (topic: Topic) => {
    setTopicFilter(topic.name);
    if (categoryFilter !== 'All' && topic.category !== categoryFilter) {
      setCategoryFilter('All');
    }
    topAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleScopeClick = (scope: SectionScope) => {
    setActiveScope((prev) => (prev === scope && scope !== 'all' ? 'all' : scope));
    // Ensure the selected section opens immediately
    if (scope !== 'all' && scope !== 'types' && scope !== 'other') {
      setCollapsedKeys((prev) => {
        const next = { ...prev };
        delete next[scope];
        return next;
      });
    }
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setDifficultyFilter('All');
    setStatusFilter('All');
    setActiveScope('all');
    setSearchAllTopics(false);
  };

  // Summary metrics for active topic & overall curriculum (for ProgressGaugeCard)
  const topicTotalCount = activeTopicProblems.length;

  const buildSnapshot = (label: string, list: Problem[]): ProgressSnapshot => {
    let solved = 0;
    let attempting = 0;
    const stats = {
      Easy: { solved: 0, total: 0 },
      Medium: { solved: 0, total: 0 },
      Hard: { solved: 0, total: 0 },
    };

    for (const p of list) {
      const bucket = stats[p.difficulty as 'Easy' | 'Medium' | 'Hard'];
      if (bucket) bucket.total += 1;
      if (solvedSet.has(p.id)) {
        solved += 1;
        if (bucket) bucket.solved += 1;
      } else if (attemptedSet.has(p.id)) {
        attempting += 1;
      }
    }

    return {
      label,
      solved,
      total: list.length,
      attempting,
      difficulties: [
        {
          key: 'Easy',
          label: 'Easy',
          solved: stats.Easy.solved,
          total: stats.Easy.total,
          color: '#14B8A6',
          trackColor: 'rgba(20, 184, 166, 0.16)',
          textClass: 'text-teal-400',
          activeBorderClass: 'border-teal-400/55',
          activeBgClass: 'bg-teal-500/12',
        },
        {
          key: 'Medium',
          label: 'Med.',
          solved: stats.Medium.solved,
          total: stats.Medium.total,
          color: '#F59E0B',
          trackColor: 'rgba(245, 158, 11, 0.16)',
          textClass: 'text-amber-400',
          activeBorderClass: 'border-amber-400/55',
          activeBgClass: 'bg-amber-500/12',
        },
        {
          key: 'Hard',
          label: 'Hard',
          solved: stats.Hard.solved,
          total: stats.Hard.total,
          color: '#F43F5E',
          trackColor: 'rgba(244, 63, 94, 0.16)',
          textClass: 'text-rose-400',
          activeBorderClass: 'border-rose-400/55',
          activeBgClass: 'bg-rose-500/12',
        },
      ],
    };
  };

  const topicSnapshot = useMemo(
    () => buildSnapshot(activeTopic?.name ?? 'Topic', activeTopicProblems),
    [activeTopic?.name, activeTopicProblems, solvedSet, attemptedSet]
  );

  const overallSnapshot = useMemo(
    () => buildSnapshot('All Curriculum', ORDERED_PROBLEMS),
    [solvedSet, attemptedSet]
  );

  const displayRange = useMemo(() => {
    if (activeTopicProblems.length === 0) return null;
    const first = getProblemDisplayNumber(activeTopicProblems[0].id);
    const last = getProblemDisplayNumber(activeTopicProblems[activeTopicProblems.length - 1].id);
    return first === last ? `#${first}` : `#${first}–#${last}`;
  }, [activeTopicProblems]);

  const typesTotalProblems = useMemo(
    () => fullGrouping.typeSections.reduce((sum, s) => sum + s.problems.length, 0),
    [fullGrouping.typeSections]
  );
  const otherTotalProblems = useMemo(
    () => fullGrouping.otherSections.reduce((sum, s) => sum + s.problems.length, 0),
    [fullGrouping.otherSections]
  );

  const visibleTypesSolved = useMemo(
    () =>
      visibleTypeSections.reduce(
        (sum, s) => sum + s.problems.filter((p) => solvedSet.has(p.id)).length,
        0
      ),
    [visibleTypeSections, solvedSet]
  );
  const visibleTypesCount = useMemo(
    () => visibleTypeSections.reduce((sum, s) => sum + s.problems.length, 0),
    [visibleTypeSections]
  );
  const visibleOtherSolved = useMemo(
    () =>
      visibleOtherSections.reduce(
        (sum, s) => sum + s.problems.filter((p) => solvedSet.has(p.id)).length,
        0
      ),
    [visibleOtherSections, solvedSet]
  );
  const visibleOtherCount = useMemo(
    () => visibleOtherSections.reduce((sum, s) => sum + s.problems.length, 0),
    [visibleOtherSections]
  );

  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    difficultyFilter !== 'All' ||
    statusFilter !== 'All' ||
    activeScope !== 'all';

  const topicOrderCode = activeTopic ? getTopicOrderCode(activeTopic.name, activeTopic.day) : '01';
  const cleanTopicName = activeTopic ? stripTopicPrefix(activeTopic.name) : 'Problems';
  const topicPositionPercent =
    activeTopicList.length > 0
      ? Math.round(((activeTopicIndex + 1) / activeTopicList.length) * 100)
      : 0;

  const isSectionComplete = (section: ProblemSection) =>
    section.problems.length > 0 && section.problems.every((p) => solvedSet.has(p.id));

  return (
    <motion.div
      ref={topAnchorRef}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="max-w-6xl mx-auto space-y-6 pb-14"
    >
      {/* 1. TOP TOPIC PAGINATION BAR (Prev / Jump Selector / Next Topic) */}
      <nav
        aria-label="Topic pagination"
        className="relative rounded-2xl border border-white/[0.08] bg-[#131720]/90 overflow-hidden"
      >
        <div className="px-3 sm:px-5 py-3 flex items-center justify-between gap-2 sm:gap-4">
          {/* Previous Topic */}
          <button
            type="button"
            disabled={!prevTopic}
            onClick={() => prevTopic && handleSelectTopic(prevTopic)}
            title={prevTopic ? `Previous: ${prevTopic.name}` : 'Already at the first topic'}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors border min-h-[40px]',
              prevTopic
                ? 'bg-white/[0.03] border-white/[0.09] text-slate-200 hover:bg-white/[0.07] hover:text-white hover:border-white/[0.18]'
                : 'bg-transparent border-white/[0.04] text-slate-600 cursor-not-allowed'
            )}
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span>Prev Topic</span>
          </button>

          {/* Center: Topic Jump Selector */}
          <div className="relative flex-1 max-w-md min-w-0">
            <label htmlFor="topic-jump-select" className="sr-only">
              Select topic page
            </label>
            <select
              id="topic-jump-select"
              value={activeTopic?.name ?? ''}
              onChange={(e) => {
                const chosen = activeTopicList.find((t) => t.name === e.target.value);
                if (chosen) handleSelectTopic(chosen);
              }}
              className="w-full appearance-none bg-[#0D0F14]/80 border border-white/[0.09] hover:border-white/[0.2] focus:border-[#00D4FF]/60 rounded-xl pl-3.5 pr-9 py-2 text-xs sm:text-sm font-medium text-white outline-none cursor-pointer truncate min-h-[40px] transition-colors"
            >
              {categoryFilter === 'All'
                ? CATEGORIES.map((cat) => (
                    <optgroup key={cat} label={cat} className="bg-[#0D0F14] text-slate-400">
                      {activeTopicList
                        .filter((t) => t.category === cat)
                        .map((t) => {
                          const count = topicCounts[t.name] ?? 0;
                          return (
                            <option
                              key={t.id}
                              value={t.name}
                              className="bg-[#131720] text-white"
                            >
                              {t.name} ({count})
                            </option>
                          );
                        })}
                    </optgroup>
                  ))
                : activeTopicList.map((t) => {
                    const count = topicCounts[t.name] ?? 0;
                    return (
                      <option key={t.id} value={t.name} className="bg-[#131720] text-white">
                        {t.name} ({count})
                      </option>
                    );
                  })}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Next Topic — Primary Top Action */}
          <button
            type="button"
            disabled={!nextTopic}
            onClick={() => nextTopic && handleSelectTopic(nextTopic)}
            title={nextTopic ? `Next: ${nextTopic.name}` : 'Already at the last topic'}
            className={cn(
              'inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors border min-h-[40px]',
              nextTopic
                ? 'bg-[#00D4FF]/15 border-[#00D4FF]/45 text-[#00D4FF] hover:bg-[#00D4FF]/25 hover:border-[#00D4FF]/70'
                : 'bg-transparent border-white/[0.04] text-slate-600 cursor-not-allowed'
            )}
          >
            <span>Next Topic</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </div>

        {/* Hairline curriculum page progress bar */}
        <div className="h-[2px] w-full bg-white/[0.05]">
          <div
            className="h-full bg-gradient-to-r from-[#00D4FF] to-[#7C3AED] transition-all duration-300"
            style={{ width: `${topicPositionPercent}%` }}
          />
        </div>
      </nav>

      {/* 2. TOPIC HEADER & PROGRESS GAUGE CARD */}
      <header className="px-1 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="font-mono tabular-nums text-slate-300">
              Topic {activeTopicIndex + 1} of {activeTopicList.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeTopic?.category}</span>
            <span aria-hidden="true">·</span>
            <span className={DIFFICULTY_TEXT[activeTopic?.difficulty ?? 'Easy']}>
              {activeTopic?.difficulty}
            </span>
            {displayRange && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{displayRange}</span>
              </>
            )}
          </div>

          <h1
            className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white flex items-baseline gap-3"
            style={{ textWrap: 'balance' }}
          >
            <span className="font-mono text-lg sm:text-2xl font-medium text-[#00D4FF]/90 tabular-nums shrink-0">
              {topicOrderCode}
            </span>
            <span>{cleanTopicName}</span>
          </h1>

          <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
            {fullGrouping.hasStructuredGroups
              ? `All ${topicTotalCount} problems on one page, organized into ${fullGrouping.typeSections.length} question types and ${fullGrouping.otherSections.length} additional practice groups.`
              : topicTotalCount > 0
                ? `Showing all ${topicTotalCount} ${topicTotalCount === 1 ? 'problem' : 'problems'} for this topic on one page.`
                : 'No questions have been added to this topic yet. Use Next Topic above to continue.'}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => navigate('/formulas')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-white/[0.1] bg-white/[0.03] hover:bg-white/[0.07] hover:border-white/[0.18] text-xs sm:text-sm font-medium text-slate-200 hover:text-white transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <BookOpen className="w-4 h-4 text-[#00D4FF]" />
              <span>View Equations</span>
            </button>
          </div>
        </div>

        {/* Right: Circular Open-Arc Progress Card (Easy / Med. / Hard) */}
        <ProgressGaugeCard
          topicSnapshot={topicSnapshot}
          overallSnapshot={overallSnapshot}
          activeDifficulty={difficultyFilter}
          hasActiveFilters={hasActiveFilters}
          onToggleDifficulty={(diff) =>
            setDifficultyFilter(difficultyFilter === diff ? 'All' : diff)
          }
          onResetFilters={handleClearFilters}
        />
      </header>

      {/* 3. INLINE FILTER TOOLBAR */}
      {topicTotalCount > 0 && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search in ${cleanTopicName}...`}
              aria-label="Search problems"
              className="w-full bg-[#131720] border border-white/[0.08] focus:border-[#00D4FF]/60 rounded-xl pl-10 pr-9 py-2 text-sm text-white placeholder:text-slate-500 outline-none transition-colors min-h-[40px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSearchAllTopics(false);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Segmented Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Difficulty segmented buttons */}
            <div
              role="group"
              aria-label="Filter by difficulty"
              className="inline-flex items-center p-1 rounded-xl bg-[#131720] border border-white/[0.07]"
            >
              {DIFFICULTIES.map((diff) => {
                const active = difficultyFilter === diff;
                return (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficultyFilter(diff)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors',
                      active
                        ? diff === 'Easy'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : diff === 'Medium'
                            ? 'bg-amber-500/15 text-amber-300'
                            : diff === 'Hard'
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'bg-white/10 text-white'
                        : 'text-slate-400 hover:text-white'
                    )}
                  >
                    {diff}
                  </button>
                );
              })}
            </div>

            {/* Status segmented buttons */}
            <div
              role="group"
              aria-label="Filter by status"
              className="inline-flex items-center p-1 rounded-xl bg-[#131720] border border-white/[0.07]"
            >
              {(['All', 'Unsolved', 'Solved'] as const).map((status) => {
                const active = statusFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors',
                      active ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white'
                    )}
                  >
                    {status}
                  </button>
                );
              })}
            </div>

            {/* Collapse / Expand All */}
            {visibleSectionKeys.length > 1 && !searchAllTopics && (
              <button
                type="button"
                onClick={handleToggleAllSections}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-white/[0.08] bg-[#131720] hover:bg-white/[0.05] text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0 transition-colors min-h-[38px]"
              >
                {allVisibleCollapsed ? (
                  <>
                    <ChevronsUpDown className="w-3.5 h-3.5" />
                    <span>Expand all</span>
                  </>
                ) : (
                  <>
                    <ChevronsDownUp className="w-3.5 h-3.5" />
                    <span>Collapse all</span>
                  </>
                )}
              </button>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs font-medium text-slate-400 hover:text-white whitespace-nowrap shrink-0 px-2 py-1.5 transition-colors"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      )}

      {/* Cross-topic search banner (shown only when user searches) */}
      {normalizedQuery && (otherTopicMatchesCount > 0 || searchAllTopics) && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl border border-white/[0.07] bg-[#131720]/70 text-xs">
          <span className="text-slate-300">
            {searchAllTopics ? (
              <>
                Showing <span className="font-mono font-semibold text-white">{globalSearchMatches.length}</span>{' '}
                matches for <span className="text-white">“{searchQuery.trim()}”</span> across all topics.
              </>
            ) : (
              <>
                <span className="font-mono font-semibold text-white">{otherTopicMatchesCount}</span> more{' '}
                {otherTopicMatchesCount === 1 ? 'match' : 'matches'} found in other topics.
              </>
            )}
          </span>
          <button
            type="button"
            onClick={() => setSearchAllTopics((prev) => !prev)}
            className="font-medium text-[#00D4FF] hover:underline whitespace-nowrap shrink-0"
          >
            {searchAllTopics ? `Back to ${cleanTopicName}` : 'Search all topics'}
          </button>
        </div>
      )}

      {/* 4. TYPES (T1 - T...) & OTHER PROBLEMS SEPARATE NAVIGATION STRIP */}
      {!searchAllTopics && fullGrouping.hasStructuredGroups && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#131720]/70 p-4 space-y-4">
          {/* Primary view switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleScopeClick('all')}
                className={cn(
                  'px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border',
                  activeScope === 'all'
                    ? 'bg-white text-[#0D0F14] border-white font-semibold'
                    : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.07]'
                )}
              >
                All <span className="font-mono tabular-nums opacity-75 ml-1">{topicTotalCount}</span>
              </button>

              {fullGrouping.typeSections.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleScopeClick('types')}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border',
                    activeScope === 'types'
                      ? 'bg-[#00D4FF]/15 border-[#00D4FF]/50 text-[#00D4FF]'
                      : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.07]'
                  )}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>
                    Types ({fullGrouping.typeSections[0].code}–
                    {fullGrouping.typeSections[fullGrouping.typeSections.length - 1].code})
                  </span>
                  <span className="font-mono tabular-nums opacity-75">{typesTotalProblems}</span>
                </button>
              )}

              {fullGrouping.otherSections.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleScopeClick('other')}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border',
                    activeScope === 'other'
                      ? 'bg-[#7C3AED]/20 border-[#A78BFA]/50 text-[#C4B5FD]'
                      : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.07]'
                  )}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Other Problems</span>
                  <span className="font-mono tabular-nums opacity-75">{otherTotalProblems}</span>
                </button>
              )}
            </div>

            {categoryFilter !== 'All' && (
              <button
                type="button"
                onClick={() => setCategoryFilter('All')}
                className="text-xs text-slate-400 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Category: {categoryFilter} · Show all
              </button>
            )}
          </div>

          {/* Dedicated Row A: Types T1–T... */}
          {(fullGrouping.typeSections.length > 0 || fullGrouping.otherSections.length > 0) && (
            <div className="border-t border-white/[0.06] pt-3.5 grid grid-cols-1 xl:grid-cols-12 gap-4">
              {fullGrouping.typeSections.length > 0 && (
                <div
                  className={cn(
                    'space-y-2',
                    fullGrouping.otherSections.length > 0 ? 'xl:col-span-8' : 'xl:col-span-12'
                  )}
                >
                  <div className="text-xs font-medium text-slate-400">
                    Types ({fullGrouping.typeSections[0].code}–
                    {fullGrouping.typeSections[fullGrouping.typeSections.length - 1].code})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {fullGrouping.typeSections.map((section) => {
                      const active = activeScope === section.key;
                      const done = isSectionComplete(section);
                      return (
                        <button
                          key={section.key}
                          type="button"
                          onClick={() => handleScopeClick(section.key)}
                          title={`${section.code}: ${section.title}`}
                          className={cn(
                            'px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border',
                            active
                              ? 'bg-[#00D4FF]/15 border-[#00D4FF]/55 text-[#00D4FF]'
                              : done
                                ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/15'
                                : 'bg-[#0D0F14]/65 border-white/[0.07] text-slate-300 hover:text-white hover:border-white/[0.18]'
                          )}
                        >
                          <span className="font-mono font-semibold">{section.code}</span>
                          <span className="font-mono tabular-nums text-[11px] opacity-70 ml-1.5">
                            {section.problems.length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Dedicated Row B: Other Problems */}
              {fullGrouping.otherSections.length > 0 && (
                <div
                  className={cn(
                    'space-y-2',
                    fullGrouping.typeSections.length > 0
                      ? 'xl:col-span-4 xl:border-l xl:border-white/[0.06] xl:pl-4'
                      : 'xl:col-span-12'
                  )}
                >
                  <div className="text-xs font-medium text-slate-400">Other Problems</div>
                  <div className="flex flex-wrap gap-1.5">
                    {fullGrouping.otherSections.map((section) => {
                      const active = activeScope === section.key;
                      const done = isSectionComplete(section);
                      return (
                        <button
                          key={section.key}
                          type="button"
                          onClick={() => handleScopeClick(section.key)}
                          title={section.title}
                          className={cn(
                            'px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors border',
                            active
                              ? 'bg-[#7C3AED]/20 border-[#A78BFA]/55 text-[#DDD6FE]'
                              : done
                                ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/15'
                                : 'bg-[#0D0F14]/65 border-white/[0.07] text-slate-300 hover:text-white hover:border-white/[0.18]'
                          )}
                        >
                          <span>{section.code}</span>
                          <span className="font-mono tabular-nums text-[11px] opacity-70 ml-1.5">
                            {section.problems.length}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 5. MAIN CONTENT AREA */}
      {searchAllTopics ? (
        /* Global search results grouped by topic */
        <div className="space-y-4">
          {globalMatchesByTopic.length > 0 ? (
            globalMatchesByTopic.map((section) => (
              <ProblemSectionGroup
                key={section.key}
                section={section}
                isExpanded={!collapsedKeys[section.key]}
                onToggleExpand={() =>
                  setCollapsedKeys((prev) => ({
                    ...prev,
                    [section.key]: !prev[section.key],
                  }))
                }
                solvedSet={solvedSet}
                attemptedSet={attemptedSet}
                onSelectProblem={(id) => navigate(`/problems/${id}`)}
              />
            ))
          ) : (
            <div className="rounded-2xl border border-white/[0.07] bg-[#131720]/70 px-6 py-14 text-center space-y-3">
              <p className="text-sm font-medium text-white">No problems match “{searchQuery}”.</p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2 rounded-xl border border-white/[0.12] bg-white/[0.04] text-xs font-medium text-slate-200 hover:bg-white/[0.08] transition-colors"
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      ) : topicTotalCount === 0 ? (
        /* Pending topic (0 questions added yet) */
        <div className="rounded-2xl border border-white/[0.08] bg-[#131720]/80 px-6 py-16 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/35 flex items-center justify-center text-rose-400">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 max-w-md">
            <h2 className="font-display text-lg font-semibold text-white">{activeTopic?.name}</h2>
            <p className="text-sm text-slate-400">
              Questions for this topic have not been added to the question bank yet.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {nextAvailableTopic && (
              <button
                type="button"
                onClick={() => handleSelectTopic(nextAvailableTopic)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#00D4FF]/15 border border-[#00D4FF]/45 text-xs sm:text-sm font-semibold text-[#00D4FF] hover:bg-[#00D4FF]/25 transition-colors"
              >
                <span>Skip to {stripTopicPrefix(nextAvailableTopic.name)}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/topics')}
              className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.1] text-xs sm:text-sm font-medium text-slate-200 hover:bg-white/[0.08] transition-colors"
            >
              Back to Curriculum
            </button>
          </div>
        </div>
      ) : filteredTopicProblems.length === 0 ? (
        /* Filters returned zero matches inside current topic */
        <div className="rounded-2xl border border-white/[0.07] bg-[#131720]/70 px-6 py-14 text-center space-y-3">
          <p className="text-sm font-medium text-white">
            No problems in {cleanTopicName} match your current filters.
          </p>
          <p className="text-xs text-slate-400">
            Adjust difficulty, status, or search text to see more questions.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="px-4 py-2 rounded-xl border border-[#00D4FF]/40 bg-[#00D4FF]/12 text-xs font-medium text-[#00D4FF] hover:bg-[#00D4FF]/20 transition-colors"
          >
            Reset filters
          </button>
        </div>
      ) : (
        /* Separated Content Bands: Question Types (T1 - T...) and Other Problems */
        <div className="space-y-10">
          {/* Band 1: Types (T1 - T...) */}
          {visibleTypeSections.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-white/[0.07]">
                <h2 className="font-display text-lg font-semibold text-white tracking-tight">
                  Question Types{' '}
                  <span className="font-mono text-sm font-medium text-[#00D4FF] ml-1">
                    {visibleTypeSections[0].code}
                    {visibleTypeSections.length > 1
                      ? `–${visibleTypeSections[visibleTypeSections.length - 1].code}`
                      : ''}
                  </span>
                </h2>
                <div className="text-xs text-slate-400 font-mono tabular-nums">
                  {visibleTypeSections.length}{' '}
                  {visibleTypeSections.length === 1 ? 'type' : 'types'} · {visibleTypesCount}{' '}
                  problems · {visibleTypesSolved} solved
                </div>
              </div>

              <div className="space-y-3.5">
                {visibleTypeSections.map((section) => (
                  <ProblemSectionGroup
                    key={section.key}
                    section={section}
                    isExpanded={!collapsedKeys[section.key]}
                    onToggleExpand={() =>
                      setCollapsedKeys((prev) => ({
                        ...prev,
                        [section.key]: !prev[section.key],
                      }))
                    }
                    solvedSet={solvedSet}
                    attemptedSet={attemptedSet}
                    onSelectProblem={(id) => navigate(`/problems/${id}`)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Band 2: Other Problems */}
          {visibleOtherSections.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-white/[0.07]">
                <h2 className="font-display text-lg font-semibold text-white tracking-tight">
                  {fullGrouping.hasStructuredGroups ? 'Other Problems' : `${cleanTopicName} Problems`}
                </h2>
                <div className="text-xs text-slate-400 font-mono tabular-nums">
                  {fullGrouping.hasStructuredGroups
                    ? `${visibleOtherSections.length} ${visibleOtherSections.length === 1 ? 'group' : 'groups'} · `
                    : ''}
                  {visibleOtherCount} {visibleOtherCount === 1 ? 'problem' : 'problems'} ·{' '}
                  {visibleOtherSolved} solved
                </div>
              </div>

              <div className="space-y-3.5">
                {visibleOtherSections.map((section) => (
                  <ProblemSectionGroup
                    key={section.key}
                    section={section}
                    isExpanded={!collapsedKeys[section.key]}
                    onToggleExpand={() =>
                      setCollapsedKeys((prev) => ({
                        ...prev,
                        [section.key]: !prev[section.key],
                      }))
                    }
                    solvedSet={solvedSet}
                    attemptedSet={attemptedSet}
                    onSelectProblem={(id) => navigate(`/problems/${id}`)}
                    hideHeaderCode={!fullGrouping.hasStructuredGroups}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. BOTTOM TOPIC CONTINUATION FOOTER */}
      <footer className="pt-4 border-t border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-3">
        <button
          type="button"
          disabled={!prevTopic}
          onClick={() => prevTopic && handleSelectTopic(prevTopic)}
          className={cn(
            'w-full sm:w-auto inline-flex items-center justify-center sm:justify-start gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors border min-h-[42px]',
            prevTopic
              ? 'bg-[#131720] border-white/[0.09] text-slate-200 hover:bg-white/[0.05] hover:text-white'
              : 'bg-transparent border-white/[0.04] text-slate-600 cursor-not-allowed'
          )}
        >
          <ChevronLeft className="w-4 h-4 shrink-0" />
          <span className="truncate">
            {prevTopic ? prevTopic.name : 'First topic'}
          </span>
        </button>

        <span className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
          Topic {activeTopicIndex + 1} / {activeTopicList.length}
        </span>

        <button
          type="button"
          disabled={!nextTopic}
          onClick={() => nextTopic && handleSelectTopic(nextTopic)}
          className={cn(
            'w-full sm:w-auto inline-flex items-center justify-center sm:justify-end gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors border min-h-[42px]',
            nextTopic
              ? 'bg-[#00D4FF]/15 border-[#00D4FF]/45 text-[#00D4FF] hover:bg-[#00D4FF]/25'
              : 'bg-transparent border-white/[0.04] text-slate-600 cursor-not-allowed'
          )}
        >
          <span className="truncate">
            {nextTopic ? nextTopic.name : 'Last topic'}
          </span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </footer>
    </motion.div>
  );
}
