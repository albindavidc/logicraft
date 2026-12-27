import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface DifficultyProgressStat {
  key: 'Easy' | 'Medium' | 'Hard';
  label: string;
  solved: number;
  total: number;
  color: string;
  trackColor: string;
  textClass: string;
  activeBorderClass: string;
  activeBgClass: string;
}

export interface ProgressSnapshot {
  label: string;
  solved: number;
  total: number;
  attempting: number;
  difficulties: DifficultyProgressStat[];
}

interface ProgressGaugeCardProps {
  topicSnapshot: ProgressSnapshot;
  overallSnapshot: ProgressSnapshot;
  activeDifficulty: string;
  hasActiveFilters: boolean;
  onToggleDifficulty: (difficulty: 'Easy' | 'Medium' | 'Hard') => void;
  onResetFilters: () => void;
}

const CX = 104;
const CY = 98;
const RADIUS = 78;
const STROKE_WIDTH = 7.5;
const START_ANGLE = 138;
const TOTAL_SWEEP = 264;
const SEGMENT_GAP_DEG = 8;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const sweep = endAngle - startAngle;
  if (sweep <= 0) return '';
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${start.x.toFixed(3)} ${start.y.toFixed(3)} A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(3)} ${end.y.toFixed(3)}`;
}

function useAnimatedNumber(target: number, triggerKey: string, reducedMotion: boolean) {
  const [displayValue, setDisplayValue] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion || target <= 0) {
      setDisplayValue(target);
      return;
    }

    let rafId = 0;
    const duration = 620;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, triggerKey, reducedMotion]);

  return displayValue;
}

export default function ProgressGaugeCard({
  topicSnapshot,
  overallSnapshot,
  activeDifficulty,
  hasActiveFilters,
  onToggleDifficulty,
  onResetFilters,
}: ProgressGaugeCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [mode, setMode] = useState<'topic' | 'overall'>('topic');
  const [hoveredKey, setHoveredKey] = useState<'Easy' | 'Medium' | 'Hard' | null>(null);
  const [replayCount, setReplayCount] = useState(0);

  const snapshot = mode === 'topic' ? topicSnapshot : overallSnapshot;
  const nonEmptyDiffs = snapshot.difficulties.filter((d) => d.total > 0);
  const safeTotal = Math.max(snapshot.total, 1);

  const gapTotal = Math.max(0, nonEmptyDiffs.length - 1) * SEGMENT_GAP_DEG;
  const usableSweep = Math.max(0, TOTAL_SWEEP - gapTotal);

  let cursor = START_ANGLE;
  const segments = nonEmptyDiffs.map((diff) => {
    const share = diff.total / safeTotal;
    const sweep = share * usableSweep;
    const start = cursor;
    const end = start + sweep;
    cursor = end + SEGMENT_GAP_DEG;

    const ratio = diff.total > 0 ? Math.min(1, diff.solved / diff.total) : 0;
    const progressSweep = diff.solved > 0 ? Math.max(1.2, ratio * sweep) : 0;
    const progressEnd = Math.min(end, start + progressSweep);

    return {
      ...diff,
      trackPath: describeArc(CX, CY, RADIUS, start, end),
      progressPath: diff.solved > 0 ? describeArc(CX, CY, RADIUS, start, progressEnd) : '',
      percent: diff.total > 0 ? Math.round((diff.solved / diff.total) * 100) : 0,
    };
  });

  const unifiedTrackPath = describeArc(CX, CY, RADIUS, START_ANGLE, START_ANGLE + TOTAL_SWEEP);

  const focusedKey =
    hoveredKey ??
    (activeDifficulty === 'Easy' || activeDifficulty === 'Medium' || activeDifficulty === 'Hard'
      ? activeDifficulty
      : null);

  const focusedSegment = focusedKey ? segments.find((s) => s.key === focusedKey) ?? null : null;
  const focusedDiff = focusedKey
    ? snapshot.difficulties.find((d) => d.key === focusedKey) ?? null
    : null;

  const targetSolved = focusedDiff ? focusedDiff.solved : snapshot.solved;
  const targetTotal = focusedDiff ? focusedDiff.total : snapshot.total;
  const triggerKey = `${mode}-${snapshot.label}-${replayCount}-${focusedKey ?? 'all'}`;

  const animatedSolved = useAnimatedNumber(targetSolved, triggerKey, prefersReducedMotion);
  const animatedAttempting = useAnimatedNumber(
    snapshot.attempting,
    `${mode}-${snapshot.label}-${replayCount}`,
    prefersReducedMotion
  );

  const overallPercent =
    snapshot.total > 0 ? Math.round((snapshot.solved / snapshot.total) * 100) : 0;

  const bottomText = focusedDiff
    ? focusedDiff.total > 0
      ? `${Math.round((focusedDiff.solved / focusedDiff.total) * 100)}% of ${focusedDiff.label}`
      : `0 in ${focusedDiff.label}`
    : `${animatedAttempting} Attempting`;

  const handleResetAction = () => {
    if (hasActiveFilters) {
      onResetFilters();
    } else {
      setReplayCount((c) => c + 1);
    }
  };

  return (
    <aside
      aria-label="Problem solving progress"
      className="relative w-full lg:w-[368px] xl:w-[388px] shrink-0 rounded-2xl border border-white/[0.08] bg-[#131720]/90 p-4 space-y-3 overflow-hidden"
    >
      {/* Subtle top hairline accent */}
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00D4FF]/45 via-55% to-[#7C3AED]/45"
        aria-hidden="true"
      />

      {/* Header row: Title + Topic/All switcher + Reset action */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <h2 className="font-display text-sm sm:text-base font-semibold text-white tracking-tight">
            Progress
          </h2>
          <div
            role="tablist"
            aria-label="Progress scope"
            className="inline-flex items-center p-0.5 rounded-lg bg-[#0D0F14]/80 border border-white/[0.06]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'topic'}
              onClick={() => setMode('topic')}
              className={cn(
                'px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors',
                mode === 'topic' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              Topic
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'overall'}
              onClick={() => setMode('overall')}
              className={cn(
                'px-2 py-0.5 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors',
                mode === 'overall' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              All {overallSnapshot.total}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={handleResetAction}
          title={hasActiveFilters ? 'Reset filters' : 'Refresh progress animation'}
          aria-label={hasActiveFilters ? 'Reset filters' : 'Refresh progress animation'}
          className={cn(
            'inline-flex items-center justify-center w-8 h-8 rounded-lg transition-colors shrink-0',
            hasActiveFilters
              ? 'text-[#00D4FF] hover:bg-[#00D4FF]/12'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          )}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Inner body: Left Arc Gauge + Right 3 Stacked Difficulty Tiles */}
      <div className="grid grid-cols-[1fr_104px] sm:grid-cols-[1fr_112px] gap-2.5 items-stretch">
        {/* Left Arc Gauge Box */}
        <div className="relative rounded-xl bg-[#0D0F14]/65 border border-white/[0.06] flex items-center justify-center px-2 py-3 min-h-[168px]">
          <svg
            key={triggerKey}
            viewBox="0 0 208 182"
            className="w-full max-w-[168px] h-auto overflow-visible select-none"
            role="img"
            aria-label={`${snapshot.label}: ${snapshot.solved} of ${snapshot.total} solved (${overallPercent}%)`}
          >
            {segments.length === 0 ? (
              <path
                d={unifiedTrackPath}
                fill="none"
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth={STROKE_WIDTH}
                strokeLinecap="round"
              />
            ) : (
              segments.map((seg, idx) => {
                const isDimmed = focusedKey !== null && focusedKey !== seg.key;
                const isFocused = focusedKey === seg.key;

                return (
                  <g
                    key={seg.key}
                    className="cursor-pointer transition-opacity duration-200"
                    style={{ opacity: isDimmed ? 0.25 : 1 }}
                    onMouseEnter={() => setHoveredKey(seg.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                    onClick={() => onToggleDifficulty(seg.key)}
                  >
                    <path
                      d={seg.trackPath}
                      fill="none"
                      stroke={seg.trackColor}
                      strokeWidth={isFocused ? STROKE_WIDTH + 1.5 : STROKE_WIDTH}
                      strokeLinecap="round"
                      className="transition-[stroke-width] duration-200"
                    />
                    {seg.progressPath && (
                      <motion.path
                        d={seg.progressPath}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={isFocused ? STROKE_WIDTH + 1.5 : STROKE_WIDTH}
                        strokeLinecap="round"
                        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{
                          pathLength: {
                            duration: 0.65,
                            delay: idx * 0.08,
                            ease: [0.16, 1, 0.3, 1],
                          },
                          opacity: { duration: 0.2, delay: idx * 0.08 },
                        }}
                        style={
                          isFocused
                            ? { filter: `drop-shadow(0 0 6px ${seg.color})` }
                            : undefined
                        }
                      />
                    )}
                  </g>
                );
              })
            )}
          </svg>

          {/* Center Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-2">
            <div className="flex items-baseline justify-center leading-none">
              <span className="font-display text-[32px] font-bold tracking-tight text-white tabular-nums">
                {animatedSolved}
              </span>
              <span className="font-mono text-xs font-medium text-slate-400 tabular-nums ml-0.5">
                /{targetTotal}
              </span>
            </div>

            <span
              className={cn(
                'mt-1 text-xs font-medium transition-colors',
                focusedSegment ? focusedSegment.textClass : 'text-slate-200'
              )}
            >
              {focusedDiff ? focusedDiff.label : 'Solved'}
            </span>
          </div>

          {/* Bottom Arc Opening Subtitle */}
          <div className="absolute bottom-2.5 inset-x-0 text-center text-[11px] font-medium text-slate-400 tabular-nums pointer-events-none">
            {bottomText}
          </div>
        </div>

        {/* Right 3 Stacked Difficulty Tiles */}
        <div className="flex flex-col gap-2">
          {snapshot.difficulties.map((diff) => {
            const isActive = activeDifficulty === diff.key;
            const isHovered = hoveredKey === diff.key;
            const disabled = diff.total === 0;

            return (
              <button
                key={diff.key}
                type="button"
                disabled={disabled}
                onMouseEnter={() => !disabled && setHoveredKey(diff.key)}
                onMouseLeave={() => setHoveredKey(null)}
                onClick={() => onToggleDifficulty(diff.key)}
                title={
                  disabled
                    ? `No ${diff.key} problems`
                    : isActive
                      ? `Clear ${diff.key} filter`
                      : `Filter by ${diff.key}`
                }
                className={cn(
                  'flex-1 rounded-xl border px-2.5 py-2 flex flex-col items-center justify-center text-center transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00D4FF]/50',
                  disabled
                    ? 'bg-[#0D0F14]/45 border-white/[0.05] cursor-default opacity-80'
                    : isActive
                      ? cn(diff.activeBgClass, diff.activeBorderClass)
                      : isHovered
                        ? 'bg-[#1D2434] border-white/[0.15]'
                        : 'bg-[#0D0F14]/65 border-white/[0.06] hover:bg-[#192030] hover:border-white/[0.14]'
                )}
              >
                <span className={cn('text-[11px] font-semibold leading-tight', diff.textClass)}>
                  {diff.label}
                </span>
                <div className="mt-0.5 font-mono text-xs font-bold tabular-nums leading-tight">
                  {diff.total > 0 ? (
                    <>
                      <span className="text-white">{diff.solved}</span>
                      <span className="text-slate-400 font-medium">/{diff.total}</span>
                    </>
                  ) : (
                    <span className="text-slate-200">0</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
