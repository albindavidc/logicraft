import { CheckCircle2, ChevronDown, ChevronRight, Circle, RotateCcw } from 'lucide-react';
import { getProblemDisplayNumber } from '../../data/problems';
import { extractSubLabel, type ProblemSection } from '../../utils/problemGrouping';
import { cn } from '../../utils/cn';

interface ProblemSectionGroupProps {
  section: ProblemSection;
  isExpanded: boolean;
  onToggleExpand: () => void;
  solvedSet: ReadonlySet<number>;
  attemptedSet: ReadonlySet<number>;
  onSelectProblem: (problemId: number) => void;
  hideHeaderCode?: boolean;
}

const DIFFICULTY_TEXT: Record<string, string> = {
  Easy: 'text-emerald-400',
  Medium: 'text-amber-400',
  Hard: 'text-rose-400',
};

export default function ProblemSectionGroup({
  section,
  isExpanded,
  onToggleExpand,
  solvedSet,
  attemptedSet,
  onSelectProblem,
  hideHeaderCode = false,
}: ProblemSectionGroupProps) {
  const solvedCount = section.problems.reduce(
    (sum, p) => (solvedSet.has(p.id) ? sum + 1 : sum),
    0
  );
  const totalCount = section.problems.length;
  const percent = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;
  const isComplete = totalCount > 0 && solvedCount === totalCount;
  const isType = section.kind === 'type';

  return (
    <section
      aria-labelledby={`section-heading-${section.key}`}
      className={cn(
        'rounded-2xl border bg-[#131720]/85 overflow-hidden transition-colors duration-200',
        isComplete ? 'border-emerald-500/30' : 'border-white/[0.08]'
      )}
    >
      {/* Section Header */}
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        className="w-full text-left px-4 sm:px-6 py-4 flex items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00D4FF]/60"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          {!hideHeaderCode && (
            <span
              className={cn(
                'inline-flex items-center justify-center rounded-lg font-mono text-xs font-semibold tabular-nums shrink-0 border min-w-[44px] h-9 px-2.5',
                isComplete
                  ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-300'
                  : isType
                    ? 'bg-[#00D4FF]/10 border-[#00D4FF]/30 text-[#00D4FF]'
                    : 'bg-[#7C3AED]/12 border-[#A78BFA]/25 text-[#C4B5FD]'
              )}
            >
              {section.code}
            </span>
          )}

          <div className="min-w-0 space-y-0.5">
            <h3
              id={`section-heading-${section.key}`}
              className="font-display text-sm sm:text-base font-semibold text-white tracking-tight truncate"
            >
              {section.title}
            </h3>
            <p className="text-xs text-slate-400 truncate">{section.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          {/* Compact progress meter */}
          <div className="hidden sm:flex items-center gap-3">
            <div className="w-20 h-1 rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-300',
                  isComplete ? 'bg-emerald-400' : isType ? 'bg-[#00D4FF]' : 'bg-[#A78BFA]'
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
            <span
              className={cn(
                'font-mono text-xs tabular-nums whitespace-nowrap min-w-[56px] text-right',
                isComplete ? 'text-emerald-400' : 'text-slate-300'
              )}
            >
              {solvedCount}/{totalCount}
            </span>
          </div>

          <span className="sm:hidden font-mono text-xs tabular-nums text-slate-300 whitespace-nowrap">
            {solvedCount}/{totalCount}
          </span>

          <ChevronDown
            className={cn(
              'w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0',
              isExpanded ? 'rotate-0' : '-rotate-90'
            )}
          />
        </div>
      </button>

      {/* Hairline-separated problem rows */}
      {isExpanded && (
        <div className="border-t border-white/[0.06] divide-y divide-white/[0.05]">
          {section.problems.map((problem) => {
            const isSolved = solvedSet.has(problem.id);
            const isAttempted = !isSolved && attemptedSet.has(problem.id);
            const displayNumber = getProblemDisplayNumber(problem.id);
            const { subLabel, cleanTitle } = extractSubLabel(problem.title);
            const isPercentages = problem.topic === '1. Percentages';
            const displayLabel = isPercentages
              ? String(displayNumber)
              : String(displayNumber).padStart(3, '0');

            return (
              <div
                key={problem.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectProblem(problem.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectProblem(problem.id);
                  }
                }}
                className="group w-full px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 sm:gap-5 hover:bg-white/[0.03] cursor-pointer transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#00D4FF]/60"
              >
                {/* Left: Status + Number + Title + Quiet unboxed meta */}
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                  <span
                    className="w-5 h-5 flex items-center justify-center shrink-0"
                    title={isSolved ? 'Solved' : isAttempted ? 'Attempted' : 'Not started'}
                    aria-label={isSolved ? 'Solved' : isAttempted ? 'Attempted' : 'Not started'}
                  >
                    {isSolved ? (
                      <CheckCircle2 className="w-[18px] h-[18px] text-emerald-400" />
                    ) : isAttempted ? (
                      <RotateCcw className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
                    )}
                  </span>

                  <span
                    className={cn(
                      'font-mono text-xs tabular-nums shrink-0 transition-colors',
                      isPercentages
                        ? 'text-slate-400 group-hover:text-slate-200 font-medium text-right w-7 sm:w-8'
                        : 'text-slate-500 group-hover:text-slate-300 w-8 sm:w-9'
                    )}
                  >
                    {displayLabel}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div
                      className={cn(
                        'text-sm font-medium truncate transition-colors',
                        isSolved
                          ? 'text-slate-200 group-hover:text-white'
                          : 'text-slate-100 group-hover:text-[#00D4FF]'
                      )}
                    >
                      {cleanTitle}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5 sm:hidden">
                      {subLabel && (
                        <>
                          <span>{subLabel}</span>
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                        </>
                      )}
                      <span className={DIFFICULTY_TEXT[problem.difficulty] ?? 'text-slate-400'}>
                        {problem.difficulty}
                      </span>
                      <span aria-hidden="true" className="text-slate-600">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">{problem.acceptanceRate}%</span>
                    </div>
                  </div>
                </div>

                {/* Right: Quiet unboxed desktop metadata + Affordance */}
                <div className="flex items-center gap-5 shrink-0">
                  {subLabel && (
                    <span className="hidden md:inline text-xs text-slate-400 whitespace-nowrap w-16 text-right">
                      {subLabel}
                    </span>
                  )}

                  <span
                    className={cn(
                      'hidden sm:inline text-xs font-medium whitespace-nowrap w-14 text-right',
                      DIFFICULTY_TEXT[problem.difficulty] ?? 'text-slate-400'
                    )}
                  >
                    {problem.difficulty}
                  </span>

                  <span className="hidden sm:inline font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap w-10 text-right">
                    {problem.acceptanceRate}%
                  </span>

                  <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-[#00D4FF] group-hover:translate-x-0.5 transition-all duration-150 shrink-0" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
