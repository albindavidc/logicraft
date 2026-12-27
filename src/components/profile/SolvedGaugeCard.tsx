import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface SolvedCategoryStat {
  key: string;
  label: string;
  fullName: string;
  solved: number;
  total: number;
  color: string;
  trackColor: string;
  textClass: string;
  activeBorderClass: string;
}

interface SolvedGaugeCardProps {
  totalSolved: number;
  totalProblems: number;
  attemptingCount?: number;
  fallbackSubtitle?: string;
  categories: SolvedCategoryStat[];
  showCategorySolved: boolean;
}

const CX = 108;
const CY = 98;
const RADIUS = 82;
const STROKE_WIDTH = 4.5;
const START_ANGLE = 138; // Bottom-left (0° = 3 o'clock, 90° = 6 o'clock)
const TOTAL_SWEEP = 264; // Ends at 402° ≡ 42° (bottom-right), 96° opening at bottom
const SEGMENT_GAP_DEG = 9.5; // Crisp gap accounting for slim rounded caps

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

function useCountUp(target: number, active: boolean, durationMs = 850, reducedMotion = false) {
  const [value, setValue] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion) {
      setValue(target);
      return;
    }
    if (!active) {
      setValue(0);
      return;
    }
    if (target <= 0) {
      setValue(0);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out for crisp landing
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, active, durationMs, reducedMotion]);

  return value;
}

export default function SolvedGaugeCard({
  totalSolved,
  totalProblems,
  attemptingCount = 0,
  fallbackSubtitle,
  categories,
  showCategorySolved,
}: SolvedGaugeCardProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [ready, setReady] = useState(prefersReducedMotion);

  // Brief unified-ring pre-state before morphing into separated animated segments
  useEffect(() => {
    if (prefersReducedMotion) {
      setReady(true);
      return;
    }
    const timer = window.setTimeout(() => setReady(true), 240);
    return () => window.clearTimeout(timer);
  }, [prefersReducedMotion]);

  const animatedTotalSolved = useCountUp(totalSolved, ready, 900, prefersReducedMotion);
  const animatedAttempting = useCountUp(attemptingCount, ready, 700, prefersReducedMotion);

  const safeTotal = Math.max(totalProblems, 1);
  const gapTotal = Math.max(0, categories.length - 1) * SEGMENT_GAP_DEG;
  const usableSweep = Math.max(0, TOTAL_SWEEP - gapTotal);

  let cursor = START_ANGLE;
  const segments = categories.map((cat) => {
    const share = cat.total / safeTotal;
    const sweep = share * usableSweep;
    const start = cursor;
    const end = start + sweep;
    cursor = end + SEGMENT_GAP_DEG;

    const ratio = cat.total > 0 ? Math.min(1, cat.solved / cat.total) : 0;
    // Keep a small visible arc for 1+ solved so rounded linecaps render a crisp dot
    const progressSweep = cat.solved > 0 ? Math.max(0.25, ratio * sweep) : 0;
    const progressEnd = Math.min(end, start + progressSweep);

    return {
      ...cat,
      trackPath: describeArc(CX, CY, RADIUS, start, end),
      progressPath: cat.solved > 0 ? describeArc(CX, CY, RADIUS, start, progressEnd) : '',
      percent: cat.total > 0 ? Math.round((cat.solved / cat.total) * 100) : 0,
    };
  });

  const overallRatio = Math.min(1, totalSolved / safeTotal);
  const overallProgressEnd =
    totalSolved > 0 ? START_ANGLE + Math.max(0.3, overallRatio * TOTAL_SWEEP) : START_ANGLE;
  const unifiedTrackPath = describeArc(CX, CY, RADIUS, START_ANGLE, START_ANGLE + TOTAL_SWEEP);
  const overallProgressPath =
    totalSolved > 0 ? describeArc(CX, CY, RADIUS, START_ANGLE, overallProgressEnd) : '';

  const hasCategoryBreakdown =
    showCategorySolved && (totalSolved === 0 || categories.some((cat) => cat.solved > 0));

  const hoveredSegment = hasCategoryBreakdown
    ? segments.find((s) => s.key === hoveredKey) ?? null
    : null;

  const centerSolvedDisplay = !ready
    ? '—'
    : hoveredSegment
      ? hoveredSegment.solved
      : animatedTotalSolved;
  const centerTotalDisplay = !ready
    ? '—'
    : hoveredSegment
      ? hoveredSegment.total
      : totalProblems;
  const bottomLabel = !ready
    ? '— Attempting'
    : hoveredSegment
      ? `${hoveredSegment.percent}% of ${hoveredSegment.label}`
      : showCategorySolved
        ? `${animatedAttempting} Attempting`
        : fallbackSubtitle ?? 'Public total';

  return (
    <div className="relative h-full rounded-2xl border border-white/[0.07] bg-[#131720]/90 overflow-hidden px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col justify-center">
      {/* Subtle top hairline & ambient glow */}
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#00D4FF]/45 via-50% to-[#8B5CF6]/45"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-20 -left-16 w-48 h-48 rounded-full bg-[#00D4FF]/[0.05] blur-3xl pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute -top-20 right-6 w-40 h-40 rounded-full bg-[#8B5CF6]/[0.05] blur-3xl pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center sm:justify-around gap-4 sm:gap-6 lg:gap-8 h-full">
        {/* Compact Slim Radial Open-Arc Gauge */}
        <div className="relative flex items-center justify-center w-full max-w-[184px] sm:max-w-[190px] shrink-0 mx-auto sm:mx-0">
          <svg
            viewBox="0 0 216 186"
            className="w-full max-w-[178px] h-auto overflow-visible select-none"
            role="img"
            aria-label={`Problems solved: ${totalSolved} out of ${totalProblems}`}
          >
            {/* Unified neutral skeleton ring shown briefly on load before splitting */}
            <motion.path
              d={unifiedTrackPath}
              fill="none"
              stroke="rgba(148, 163, 184, 0.24)"
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              initial={false}
              animate={{ opacity: ready ? 0 : 1 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.38, ease: 'easeOut' }}
            />

            {hasCategoryBreakdown ? (
              segments.map((seg, idx) => {
                const isDimmed = hoveredKey !== null && hoveredKey !== seg.key;
                const isActive = hoveredKey === seg.key;
                // Subtle angular gather-to-split offset per segment for organic morph feel
                const initialRotation = (idx - 1) * -7;

                return (
                  <motion.g
                    key={seg.key}
                    className="cursor-pointer"
                    style={{
                      transformOrigin: `${CX}px ${CY}px`,
                      opacity: isDimmed ? 0.28 : 1,
                    }}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, rotate: initialRotation }
                    }
                    animate={{
                      opacity: ready ? (isDimmed ? 0.28 : 1) : 0,
                      rotate: ready ? 0 : initialRotation,
                    }}
                    transition={{
                      opacity: { duration: isDimmed || isActive ? 0.18 : 0.45, delay: ready ? idx * 0.06 : 0 },
                      rotate: { duration: 0.72, delay: idx * 0.07, ease: [0.22, 1, 0.36, 1] },
                    }}
                    onMouseEnter={() => ready && setHoveredKey(seg.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                  >
                    {/* Slim tinted category track */}
                    <motion.path
                      d={seg.trackPath}
                      fill="none"
                      stroke={seg.trackColor}
                      strokeWidth={isActive ? STROKE_WIDTH + 1.25 : STROKE_WIDTH}
                      strokeLinecap="round"
                      initial={prefersReducedMotion ? false : { pathLength: 0.35, opacity: 0 }}
                      animate={{
                        pathLength: ready ? 1 : 0.35,
                        opacity: ready ? 1 : 0,
                      }}
                      transition={{
                        pathLength: { duration: 0.65, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.35, delay: idx * 0.08 },
                      }}
                      className="transition-[stroke-width] duration-200"
                    />

                    {/* Bright animated progress arc */}
                    {seg.progressPath && (
                      <motion.path
                        d={seg.progressPath}
                        fill="none"
                        stroke={seg.color}
                        strokeWidth={isActive ? STROKE_WIDTH + 1.75 : STROKE_WIDTH}
                        strokeLinecap="round"
                        initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                        animate={{
                          pathLength: ready ? 1 : 0,
                          opacity: ready ? 1 : 0,
                        }}
                        transition={{
                          pathLength: {
                            duration: 0.9,
                            delay: 0.22 + idx * 0.12,
                            ease: [0.16, 1, 0.3, 1],
                          },
                          opacity: {
                            duration: 0.25,
                            delay: 0.22 + idx * 0.12,
                          },
                        }}
                        style={
                          isActive
                            ? { filter: `drop-shadow(0 0 7px ${seg.color})` }
                            : undefined
                        }
                        className="transition-[stroke-width,filter] duration-200"
                      />
                    )}
                  </motion.g>
                );
              })
            ) : (
              <g>
                <motion.path
                  d={unifiedTrackPath}
                  fill="none"
                  stroke="rgba(0, 212, 255, 0.17)"
                  strokeWidth={STROKE_WIDTH}
                  strokeLinecap="round"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: ready ? 1 : 0 }}
                  transition={{ duration: 0.45 }}
                />
                {overallProgressPath && (
                  <motion.path
                    d={overallProgressPath}
                    fill="none"
                    stroke="#00D4FF"
                    strokeWidth={STROKE_WIDTH}
                    strokeLinecap="round"
                    initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0 }}
                    animate={{
                      pathLength: ready ? 1 : 0,
                      opacity: ready ? 1 : 0,
                    }}
                    transition={{
                      pathLength: { duration: 0.95, delay: 0.15, ease: [0.16, 1, 0.3, 1] },
                      opacity: { duration: 0.25, delay: 0.15 },
                    }}
                  />
                )}
              </g>
            )}
          </svg>

          {/* Center Readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pt-1">
            <div className="flex items-baseline justify-center leading-none">
              <span
                className={cn(
                  'font-display text-[30px] sm:text-[34px] font-bold tracking-tight tabular-nums transition-colors duration-200',
                  ready ? 'text-white' : 'text-slate-400'
                )}
              >
                {centerSolvedDisplay}
              </span>
              <span className="font-mono text-xs sm:text-[13px] font-medium text-slate-400 tabular-nums ml-0.5">
                /{centerTotalDisplay}
              </span>
            </div>

            <div className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-200">
              {ready && (
                <motion.span
                  initial={prefersReducedMotion ? false : { scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex"
                >
                  <Check
                    className={cn(
                      'w-3.5 h-3.5 stroke-[2.6]',
                      hoveredSegment ? hoveredSegment.textClass : 'text-[#34D399]'
                    )}
                  />
                </motion.span>
              )}
              <span>{hoveredSegment ? hoveredSegment.label : 'Solved'}</span>
            </div>

            <div className="absolute bottom-[3px] inset-x-0 text-center text-[11px] font-medium text-slate-400 tabular-nums whitespace-nowrap">
              {bottomLabel}
            </div>
          </div>
        </div>

        {/* Right-Side Compact Stacked Category Tiles */}
        <div className="w-full sm:w-[144px] xl:w-[164px] shrink-0 grid grid-cols-3 sm:grid-cols-1 gap-2">
          {segments.map((seg, idx) => {
            const isActive = hoveredKey === seg.key;
            return (
              <motion.div
                key={seg.key}
                title={seg.fullName}
                initial={prefersReducedMotion ? false : { opacity: 0, x: 8 }}
                animate={{ opacity: ready ? 1 : 0.45, x: ready ? 0 : 8 }}
                transition={{
                  duration: 0.45,
                  delay: ready ? 0.1 + idx * 0.08 : 0,
                  ease: [0.22, 1, 0.36, 1],
                }}
                onMouseEnter={() => ready && hasCategoryBreakdown && setHoveredKey(seg.key)}
                onMouseLeave={() => setHoveredKey(null)}
                className={cn(
                  'rounded-lg bg-[#1A202E]/80 border border-white/[0.06] px-2.5 py-1.5 sm:px-3 sm:py-2 flex flex-col items-center justify-center text-center transition-all duration-200',
                  hasCategoryBreakdown && ready && 'cursor-pointer hover:bg-[#1F2738]',
                  isActive && seg.activeBorderClass
                )}
              >
                <span className={cn('text-[11px] font-semibold tracking-wide leading-tight', seg.textClass)}>
                  {seg.label}
                </span>
                <div className="mt-0.5 font-mono text-xs sm:text-[13px] font-bold tabular-nums leading-tight">
                  <span className="text-white">
                    {!ready ? '—' : hasCategoryBreakdown ? seg.solved : '—'}
                  </span>
                  <span className="text-slate-400 font-medium">/{seg.total}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
